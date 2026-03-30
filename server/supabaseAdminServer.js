import { createClient } from '@supabase/supabase-js';

const ALLOWED_ADMIN_ROLES = ['administrador', 'coordenador', 'secretario'];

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

function getBearerToken(req) {
  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim();
}

function createJson(res, statusCode, payload) {
  res.status(statusCode).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

async function resolveRequester(token) {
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
    .select('profile_type, status')
    .eq('user_email', userData.user.email)
    .maybeSingle();

  if (profileError) {
    const error = new Error('Nao foi possivel validar o perfil do operador.');
    error.statusCode = 500;
    throw error;
  }

  if (!profile?.profile_type || !ALLOWED_ADMIN_ROLES.includes(profile.profile_type)) {
    const error = new Error('Voce nao tem permissao para executar operacoes administrativas.');
    error.statusCode = 403;
    throw error;
  }

  if (profile.status && !['ativo', 'pendente'].includes(profile.status)) {
    const error = new Error('Seu perfil nao esta habilitado para operacoes administrativas.');
    error.statusCode = 403;
    throw error;
  }

  return {
    user: userData.user,
    profile,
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
      payload?.msg || payload?.message || 'Falha na API administrativa do Supabase.'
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

  return resolveRequester(token);
}

export async function findAuthUserByEmail(email) {
  const payload = await adminFetch(`/auth/v1/admin/users?email=${encodeURIComponent(email)}`, {
    method: 'GET',
  });

  const users = payload?.users ?? [];
  return users.find((user) => user.email === email) ?? null;
}

export async function createAuthUserAdmin(email, password) {
  const payload = await adminFetch('/auth/v1/admin/users', {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
    }),
  });

  return { id: payload.id, email: payload.email };
}

export async function resetAuthUserPassword(userId, password) {
  const payload = await adminFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
  });

  return payload;
}

export async function deleteAuthUserAdmin(userId) {
  await adminFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });

  return { success: true };
}

export function handleApiError(res, error) {
  const statusCode = error?.statusCode || 500;
  return createJson(res, statusCode, {
    error: error.message || 'Erro interno do servidor.',
  });
}

export function sendJson(res, statusCode, payload) {
  return createJson(res, statusCode, payload);
}
