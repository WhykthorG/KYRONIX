import {
  createAuthUserAdmin,
  findAuthUserByEmail,
  handleApiError,
  requireAdminRequest,
  sendJson,
} from '../../server/supabaseAdminServer.js';

export default async function handler(req, res) {
  try {
    await requireAdminRequest(req);

    if (req.method === 'GET') {
      const email = typeof req.query?.email === 'string' ? req.query.email.trim().toLowerCase() : '';

      if (!email) {
        return sendJson(res, 400, { error: 'O parametro email e obrigatorio.' });
      }

      const user = await findAuthUserByEmail(email);
      return sendJson(res, 200, { user });
    }

    if (req.method === 'POST') {
      const email = req.body?.email?.trim()?.toLowerCase();
      const password = req.body?.password;

      if (!email || !password) {
        return sendJson(res, 400, { error: 'Email e password sao obrigatorios.' });
      }

      const existing = await findAuthUserByEmail(email);
      if (existing) {
        return sendJson(res, 409, { error: 'Este e-mail ja esta cadastrado no sistema.' });
      }

      const user = await createAuthUserAdmin(email, password);
      return sendJson(res, 201, { user });
    }

    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Metodo nao permitido.' });
  } catch (error) {
    return handleApiError(res, error);
  }
}
