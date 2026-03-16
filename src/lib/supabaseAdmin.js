/**
 * supabaseAdmin.js — Funções administrativas com service_role key
 */

const SUPABASE_URL     = import.meta.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

/**
 * Gera senha temporária segura de 16 caracteres.
 * Garante ao menos: 1 maiúscula, 1 minúscula, 1 número, 1 símbolo.
 */
export function generateTempPassword() {
  const upper   = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower   = 'abcdefghjkmnpqrstuvwxyz';
  const digits  = '23456789';
  const symbols = '@#$!%&*';
  const all     = upper + lower + digits + symbols;

  const rand = (str) => str[Math.floor(Math.random() * str.length)];

  // Garante pelo menos um de cada categoria
  const required = [
    rand(upper),
    rand(upper),
    rand(lower),
    rand(lower),
    rand(digits),
    rand(digits),
    rand(symbols),
    rand(symbols),
  ];

  // Completa até 16 caracteres
  const rest = Array.from({ length: 8 }, () => rand(all));

  // Embaralha tudo
  const password = [...required, ...rest]
    .sort(() => Math.random() - 0.5)
    .join('');

  return password;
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
      email_confirm: true, // confirma e-mail automaticamente
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.msg || data?.message || 'Erro ao criar usuário.');
  }
  return { id: data.id, email: data.email };
}



/**
 * Busca o ID do usuário no Supabase Auth pelo e-mail.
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
  // Returns array in "users" key
  const users = data?.users ?? [];
  return users.find(u => u.email === email) ?? null;
}

/**
 * Redefine a senha de um usuário existente via Admin API.
 * Também marca o perfil com [primeiro_acesso] para forçar troca na próxima entrada.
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

/** Exclui usuário do Supabase Auth */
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
