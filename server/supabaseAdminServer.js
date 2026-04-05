import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import {
  buildAuditEventLogEntry,
  buildAuditLogEntry,
  getAuditActorFromRequester,
} from '../src/lib/auditLog.js';
import { hasPermission } from '../src/lib/contracts/access.js';
import {
  buildObservabilityLogEntry,
  createObservabilityTraceId,
  OBSERVABILITY_EVENT_TYPES,
} from '../src/lib/contracts/observability.js';

const ALLOWED_ADMIN_ROLES = ['administrador', 'coordenador', 'secretario'];
const DEFAULT_STORAGE_BUCKET = process.env.VITE_STORAGE_BUCKET || 'project-wg-files';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function getConfig() {
  return {
    supabaseUrl: getEnv('VITE_SUPABASE_URL'),
    supabaseAnonKey: getEnv('VITE_SUPABASE_ANON_KEY'),
    serviceRoleKey: getEnv('SUPABASE_SERVICE_ROLE_KEY'),
  };
}

function normalizeTenantId(value) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return UUID_PATTERN.test(trimmed) ? trimmed.toLowerCase() : null;
}

function resolveTenantIdFromUser(user = null) {
  return normalizeTenantId(
    user?.app_metadata?.tenant_id
    || user?.user_metadata?.tenant_id
    || user?.app_metadata?.tenantId
    || user?.user_metadata?.tenantId
    || null,
  );
}

function buildAuditHeaders(auditActor) {
  if (!auditActor) return {};

  return {
    'x-audit-actor-id': auditActor.actor_user_id || '',
    'x-audit-actor-email': auditActor.actor_email || '',
    'x-audit-actor-name': auditActor.actor_name || '',
    'x-audit-actor-profile-type': auditActor.actor_profile_type || '',
    'x-tenant-id': auditActor.actor_tenant_id || '',
  };
}

export function createServiceRoleClient(auditActor = null) {
  const { supabaseUrl, serviceRoleKey } = getConfig();
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: buildAuditHeaders(auditActor),
    },
  });
}

export function createRequestScopedClient(req) {
  const token = getBearerToken(req);
  if (!token) {
    const error = new Error('Token de autenticacao ausente.');
    error.statusCode = 401;
    throw error;
  }

  const { supabaseUrl, supabaseAnonKey } = getConfig();
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });
}

function getBearerToken(req) {
  const header = req?.headers?.authorization || req?.headers?.Authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim();
}

function createJson(res, statusCode, payload) {
  res.status(statusCode).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function createApiError(
  message,
  {
    statusCode = 500,
    code = 'ADMIN_API_ERROR',
    details = null,
    traceId = randomUUID(),
    cause = null,
  } = {},
) {
  const error = cause instanceof Error ? cause : new Error(message);
  error.message = message;
  error.statusCode = statusCode;
  error.code = code;
  error.traceId = traceId;
  error.details = details;
  if (cause) {
    error.cause = cause;
  }
  return error;
}

function normalizeApiError(error) {
  if (error?.statusCode && error?.code && error?.traceId) {
    return error;
  }

  return createApiError(error?.message || 'Erro interno do servidor.', {
    statusCode: error?.statusCode || 500,
    code: error?.code || 'ADMIN_API_ERROR',
    details: error?.details || null,
    traceId: error?.traceId || randomUUID(),
    cause: error instanceof Error ? error : null,
  });
}

async function resolveRequester(
  token,
  { requireAdminRole = false, requiredPermission = null } = {},
) {
  const { supabaseUrl, supabaseAnonKey } = getConfig();
  const authClient = createClient(supabaseUrl, supabaseAnonKey);

  const { data: userData, error: userError } = await authClient.auth.getUser(token);
  if (userError || !userData?.user?.email) {
    const error = new Error('Sessao invalida ou expirada.');
    error.statusCode = 401;
    throw error;
  }

  const scopedClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const { data: profile, error: profileError } = await scopedClient
    .from('user_profiles')
    .select('profile_type, status, full_name')
    .eq('user_email', userData.user.email)
    .maybeSingle();

  if (profileError) {
    const error = new Error('Nao foi possivel validar o perfil do operador.');
    error.statusCode = 500;
    throw error;
  }

  if (
    requireAdminRole
    && (!profile?.profile_type || !ALLOWED_ADMIN_ROLES.includes(profile.profile_type))
  ) {
    const error = new Error('Voce nao tem permissao para executar operacoes administrativas.');
    error.statusCode = 403;
    throw error;
  }

  if (requiredPermission && !hasPermission(profile?.profile_type, requiredPermission)) {
    const error = new Error('Voce nao tem permissao para executar esta operacao.');
    error.statusCode = 403;
    throw error;
  }

  if (profile?.status && !['ativo', 'pendente'].includes(profile.status)) {
    const error = new Error(
      requireAdminRole
        ? 'Seu perfil nao esta habilitado para operacoes administrativas.'
        : 'Seu perfil nao esta habilitado para registrar eventos auditaveis.',
    );
    error.statusCode = 403;
    throw error;
  }

  return {
    user: userData.user,
    profile,
    tenantId: resolveTenantIdFromUser(userData.user),
  };
}

function adminHeaders(serviceRoleKey) {
  return {
    'Content-Type': 'application/json',
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
  };
}

async function adminFetch(path, options = {}) {
  const { supabaseUrl, serviceRoleKey } = getConfig();
  const response = await fetch(`${supabaseUrl}${path}`, {
    ...options,
    headers: {
      ...adminHeaders(serviceRoleKey),
      ...(options.headers || {}),
    },
  });

  const raw = await response.text();
  let payload = null;

  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const error = new Error(
      payload?.msg
      || payload?.message
      || payload?.error
      || 'Falha na API administrativa do Supabase.',
    );
    error.statusCode = response.status;
    throw error;
  }

  return payload;
}

export async function requireAdminRequest(req) {
  const token = getBearerToken(req);
  if (!token) {
    const error = new Error('Token de autenticacao ausente.');
    error.statusCode = 401;
    throw error;
  }

  return resolveRequester(token, { requireAdminRole: true });
}

export async function requireAuthenticatedRequest(req) {
  const token = getBearerToken(req);
  if (!token) {
    const error = new Error('Token de autenticacao ausente.');
    error.statusCode = 401;
    throw error;
  }

  return resolveRequester(token, { requireAdminRole: false });
}

export async function requirePermissionRequest(req, permission) {
  const token = getBearerToken(req);
  if (!token) {
    const error = new Error('Token de autenticacao ausente.');
    error.statusCode = 401;
    throw error;
  }

  return resolveRequester(token, { requiredPermission: permission });
}

export async function findAuthUserByEmail(email) {
  const payload = await adminFetch(`/auth/v1/admin/users?email=${encodeURIComponent(email)}`, {
    method: 'GET',
  });

  const users = payload?.users ?? [];
  return users.find((user) => user.email === email) ?? null;
}

export async function createAuthUserAdmin(email, password) {
  const serviceClient = createServiceRoleClient();
  const { data, error } = await serviceClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error || !data?.user) {
    const err = new Error(error?.message || 'Falha ao criar usuario de autenticacao.');
    err.statusCode = error?.status || 500;
    throw err;
  }

  return { id: data.user.id, email: data.user.email };
}

export async function insertManualAuditLog({
  actor = null,
  action,
  entityTable,
  recordId,
  previousRecord = null,
  newRecord = null,
  metadata = {},
}) {
  const serviceClient = createServiceRoleClient(actor);
  const entry = buildAuditLogEntry({
    action,
    entityTable,
    recordId,
    actor,
    previousRecord,
    newRecord,
    metadata,
  });

  const { error } = await serviceClient.from('audit_logs').insert(entry);

  if (error) {
    const err = new Error(error.message || 'Falha ao registrar auditoria.');
    err.statusCode = 500;
    throw err;
  }

  return { success: true };
}

export async function insertAuditEventLog({
  actor = null,
  eventType,
  recordId = null,
  previousRecord = null,
  newRecord = null,
  metadata = {},
}) {
  const serviceClient = createServiceRoleClient(actor);
  const entry = buildAuditEventLogEntry({
    actor,
    eventType,
    recordId,
    previousRecord,
    newRecord,
    metadata,
  });

  const { error } = await serviceClient.from('audit_logs').insert(entry);

  if (error) {
    const err = new Error(error.message || 'Falha ao registrar evento de auditoria.');
    err.statusCode = 500;
    throw err;
  }

  return { success: true };
}

export async function insertObservabilityLog({
  actor = null,
  eventType,
  traceId = null,
  channel = null,
  level = null,
  message,
  operation = null,
  source = null,
  route = null,
  context = {},
}) {
  const serviceClient = createServiceRoleClient(actor);
  const entry = buildObservabilityLogEntry({
    actor,
    eventType,
    traceId: traceId || createObservabilityTraceId(),
    channel,
    level,
    message,
    operation,
    source,
    route,
    context,
  });

  const { error } = await serviceClient.from('observability_logs').insert(entry);

  if (error) {
    const err = new Error(error.message || 'Falha ao registrar observabilidade.');
    err.statusCode = 500;
    throw err;
  }

  return { success: true, traceId: entry.trace_id };
}

export async function deleteStorageFiles(paths = [], { bucket = DEFAULT_STORAGE_BUCKET } = {}) {
  const normalizedPaths = [...new Set(
    (Array.isArray(paths) ? paths : [])
      .filter((path) => typeof path === 'string')
      .map((path) => path.trim())
      .filter(Boolean),
  )];

  if (normalizedPaths.length === 0) {
    return { success: true, deletedCount: 0 };
  }

  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.storage.from(bucket).remove(normalizedPaths);

  if (error) {
    throw createApiError(error.message || 'Falha ao remover arquivos do storage.', {
      statusCode: 500,
      code: 'STORAGE_CLEANUP_FAILED',
      details: {
        bucket,
        paths: normalizedPaths,
      },
    });
  }

  return {
    success: true,
    deletedCount: normalizedPaths.length,
  };
}

export async function resetAuthUserPassword(userId, password) {
  return adminFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
  });
}

export async function deleteAuthUserAdmin(userId) {
  const serviceClient = createServiceRoleClient();
  const { error } = await serviceClient.auth.admin.deleteUser(userId);
  if (error) {
    const err = new Error(error.message || 'Falha ao excluir usuario de autenticacao.');
    err.statusCode = error.status || 500;
    throw err;
  }

  return { success: true };
}

export async function findUserProfileAdmin({ profileId = null, email = null }) {
  if (!profileId && !email) {
    const error = new Error('profileId ou email e obrigatorio para localizar o perfil.');
    error.statusCode = 400;
    throw error;
  }

  const serviceClient = createServiceRoleClient();
  let query = serviceClient
    .from('user_profiles')
    .select('id, user_email')
    .limit(1);

  query = profileId ? query.eq('id', profileId) : query.eq('user_email', email);

  const { data, error } = await query.maybeSingle();
  if (error) {
    const err = new Error(error.message || 'Falha ao localizar perfil do usuario.');
    err.statusCode = 500;
    throw err;
  }

  return data ?? null;
}

export async function deleteUserProfileAdmin({ profileId = null, email = null, auditActor = null }) {
  const profile = await findUserProfileAdmin({ profileId, email });

  if (!profile) {
    return { success: false, profileDeleted: false, profile: null };
  }

  if (profileId && email && profile.user_email !== email) {
    const error = new Error('email e profileId referenciam usuarios diferentes.');
    error.statusCode = 409;
    throw error;
  }

  const serviceClient = createServiceRoleClient(auditActor);
  const { error } = await serviceClient.from('user_profiles').delete().eq('id', profile.id);

  if (error) {
    const err = new Error(error.message || 'Falha ao excluir perfil do usuario.');
    err.statusCode = 500;
    throw err;
  }

  return { success: true, profileDeleted: true, profile };
}

export async function handleApiError(res, error, options = {}) {
  const normalizedError = normalizeApiError(error);

  console.error(
    `[admin-api][${normalizedError.code}][${normalizedError.traceId}] ${normalizedError.message}`,
    normalizedError.cause || normalizedError,
  );

  if (!options.skipObservability) {
    try {
      const requester = options.requester || await (async () => {
        try {
          return await requireAuthenticatedRequest(options.req);
        } catch {
          return null;
        }
      })();

      await insertObservabilityLog({
        actor: requester ? getAuditActorFromRequester(requester) : null,
        eventType: OBSERVABILITY_EVENT_TYPES.BACKEND_API_ERROR,
        traceId: normalizedError.traceId,
        message: normalizedError.message,
        operation: options.operation || `${options.req?.method || 'UNKNOWN'} ${options.req?.url || ''}`.trim(),
        source: options.source || options.req?.url || 'handleApiError',
        route: options.req?.url || null,
        context: {
          code: normalizedError.code,
          status_code: normalizedError.statusCode,
          details: normalizedError.details,
          method: options.req?.method || null,
        },
      });
    } catch (observabilityError) {
      console.warn('[observability] Falha ao registrar log de erro de backend.', observabilityError);
    }
  }

  return createJson(res, normalizedError.statusCode, {
    error: normalizedError.message || 'Erro interno do servidor.',
    code: normalizedError.code,
    traceId: normalizedError.traceId,
    ...(normalizedError.details ? { details: normalizedError.details } : {}),
  });
}

export function sendJson(res, statusCode, payload) {
  return createJson(res, statusCode, payload);
}

export { getAuditActorFromRequester };
