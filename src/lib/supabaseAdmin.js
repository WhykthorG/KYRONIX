import { supabase } from '@/lib/supabase';

const DEFAULT_ADMIN_API_BASE = '/api/admin';
const ADMIN_API_BASE =
  import.meta.env.VITE_ADMIN_API_BASE_URL || DEFAULT_ADMIN_API_BASE;

/**
 * Gera senha temporaria forte de 16 caracteres.
 * Garante ao menos: 2 maiusculas, 2 minusculas, 2 numeros, 2 simbolos.
 */
export function generateTempPassword() {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$!%&*';
  const all = upper + lower + digits + symbols;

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

async function getAccessToken() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;

  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Sessao expirada. Entre novamente para continuar.');
  }

  return token;
}

async function adminRequest(path, options = {}) {
  const token = await getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    ...(options.headers || {}),
  };

  const response = await fetch(`${ADMIN_API_BASE}${path}`, {
    ...options,
    headers,
  });

  const raw = await response.text();
  let payload = null;

  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error ||
      payload?.message ||
      'Falha ao executar operacao administrativa.';
    throw new Error(message);
  }

  return payload;
}

export async function createAuthUser(email, password) {
  const payload = await adminRequest('/users', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  return payload?.user ?? payload;
}

export async function getAuthUserByEmail(email) {
  const payload = await adminRequest(`/users?email=${encodeURIComponent(email)}`, {
    method: 'GET',
  });

  return payload?.user ?? null;
}

export async function resetUserPassword(userId, newPassword) {
  const payload = await adminRequest(`/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify({ password: newPassword }),
  });

  return payload?.user ?? payload;
}

export async function deleteAuthUser(userId) {
  return adminRequest(`/users/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}
