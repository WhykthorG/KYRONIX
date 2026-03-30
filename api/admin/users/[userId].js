import {
  deleteAuthUserAdmin,
  handleApiError,
  requireAdminRequest,
  resetAuthUserPassword,
  sendJson,
} from '../../../server/supabaseAdminServer.js';

export default async function handler(req, res) {
  try {
    await requireAdminRequest(req);

    const userId = typeof req.query?.userId === 'string' ? req.query.userId : '';
    if (!userId) {
      return sendJson(res, 400, { error: 'userId e obrigatorio.' });
    }

    if (req.method === 'PUT') {
      const password = req.body?.password;
      if (!password) {
        return sendJson(res, 400, { error: 'A nova senha e obrigatoria.' });
      }

      const user = await resetAuthUserPassword(userId, password);
      return sendJson(res, 200, { user });
    }

    if (req.method === 'DELETE') {
      await deleteAuthUserAdmin(userId);
      return sendJson(res, 200, { success: true });
    }

    res.setHeader('Allow', 'PUT, DELETE');
    return sendJson(res, 405, { error: 'Metodo nao permitido.' });
  } catch (error) {
    return handleApiError(res, error);
  }
}
