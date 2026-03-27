/**
 * supabaseAdmin.js — Funções administrativas com service_role key
 *
 * ⚠️  AVISO DE SEGURANÇA IMPORTANTE ⚠️
 * ─────────────────────────────────────────────────────────────────────────────
 * A service_role key usada aqui BYPASSA todas as políticas RLS do Supabase.
 * Como é prefixada com VITE_, ela É INCLUÍDA no bundle JavaScript de produção
 * e PODE SER VISTA por qualquer pessoa que inspecione o código do site.
 *
 * SOLUÇÃO RECOMENDADA PARA PRODUÇÃO:
 *   Mova estas funções para uma Supabase Edge Function (serverless).
 *   O frontend chama a Edge Function via fetch, e a Edge Function usa a
 *   service_role key de forma segura no servidor.
 *
 * ACEITÁVEL PARA DESENVOLVIMENTO/TCC:
 *   Em ambiente controlado (escola interna, sem acesso público), o risco é
 *   menor. Mas nunca suba a service_role key para o GitHub.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const SUPABASE_URL     = import.meta.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

// Aviso em desenvolvimento se a chave estiver exposta
if (import.meta.env.DEV && SERVICE_ROLE_KEY) {
  console.warn(
    '[supabaseAdmin] ⚠️ A VITE_SUPABASE_SERVICE_ROLE_KEY está configurada. ' +
    'Ela será incluída no bundle de produção. Para produção real, use uma Edge Function.'
  );
}

/**
 * Gera senha temporária segura de 16 caracteres.
 * Garante ao menos: 2 maiúsculas, 2 minúsculas, 2 números, 2 símbolos.
 */
export function generateTempPassword() {
  const upper   = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower   = 'abcdefghjkmnpqrstuvwxyz';
  const digits  = '23456789';
  const symbols = '@#$!%&*';
  const all     = upper + lower + digits + symbols;

  const rand = (str) => str[Math.floor(Math.random() * str.length)];

  const required = [
    rand(upper), rand(upper),
    rand(lower), rand(lower),
    rand(digits), rand(digits),
    rand(symbols), rand(symbols),
  ];

  const rest = Array.from({ length: 8 }, () => rand(all));

  return [...required, ...rest]
    .sort(() => Math.random() - 0.5)
    .join('');
}

/**
 * Cria usuário no Supabase Auth com senha definida pelo admin.
 * Retorna { id, email }
 */
export async function createAuthUser(email, password) {
  if (!SERVICE_ROLE_KEY) {
    throw new Error(
      'VITE_SUPABASE_SERVICE_ROLE_KEY não está no .env.local.\n' +
      'Acesse Supabase → Settings → API → service_role key.'
    );
  }

  // Pre-check to avoid ugly 422 network errors in the browser console
  const existing = await getAuthUserByEmail(email);
  if (existing) {
    throw new Error('Este e-mail já está cadastrado no sistema.');
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'apikey':        SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({
      email,
      password,
      email_confirm: true,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    const msg = data?.msg || data?.message || 'Erro ao criar usuário.';
    // Traduz erros comuns do Supabase
    if (msg.includes('already registered')) throw new Error('Este e-mail já está cadastrado no sistema.');
    throw new Error(msg);
  }
  return { id: data.id, email: data.email };
}

/**
 * Busca o usuário no Supabase Auth pelo e-mail.
 */
export async function getAuthUserByEmail(email) {
  if (!SERVICE_ROLE_KEY) return null;

  const res = await fetch(
    `${SUPABASE_URL}/auth/v1/admin/users?email=${encodeURIComponent(email)}`,
    {
      headers: {
        'apikey':        SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
      },
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const users = data?.users ?? [];
  return users.find(u => u.email === email) ?? null;
}

/**
 * Redefine a senha de um usuário existente via Admin API.
 */
export async function resetUserPassword(userId, newPassword) {
  if (!SERVICE_ROLE_KEY) {
    throw new Error('VITE_SUPABASE_SERVICE_ROLE_KEY não está no .env.local.');
  }

  const res = await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, {
    method: 'PUT',
    headers: {
      'Content-Type':  'application/json',
      'apikey':        SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ password: newPassword }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.msg || data?.message || 'Erro ao redefinir senha.');
  }
  return data;
}

/**
 * Exclui usuário do Supabase Auth.
 */
export async function deleteAuthUser(userId) {
  if (!SERVICE_ROLE_KEY) return;
  await fetch(`${SUPABASE_URL}/auth/v1/admin/users/${userId}`, {
    method: 'DELETE',
    headers: {
      'apikey':        SERVICE_ROLE_KEY,
      'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
    },
  });
}
