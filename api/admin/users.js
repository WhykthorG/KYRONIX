import {
  createAuthUserAdmin,
  deleteAuthUserAdmin,
  getAuditActorFromRequester,
  deleteUserProfileAdmin,
  findAuthUserByEmail,
  findUserProfileAdmin,
  handleApiError,
  insertManualAuditLog,
  requirePermissionRequest,
  sendJson,
} from '../../server/supabaseAdminServer.js';
import { AUDIT_ACTIONS } from '../../src/lib/auditLog.js';
import { PERMISSIONS } from '../../src/lib/contracts/access.js';

export default async function handler(req, res) {
  try {
    const requester = await requirePermissionRequest(req, PERMISSIONS.USERS_MANAGE);
    const auditActor = getAuditActorFromRequester(requester);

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
      await insertManualAuditLog({
        actor: auditActor,
        action: AUDIT_ACTIONS.CREATE,
        entityTable: 'auth_users',
        recordId: user.id,
        newRecord: { id: user.id, email: user.email },
        metadata: {
          source: 'api/admin/users',
          initiated_by: requester.user.email || null,
        },
      });
      return sendJson(res, 201, { user });
    }

    if (req.method === 'DELETE') {
      const email = typeof req.query?.email === 'string' ? req.query.email.trim().toLowerCase() : '';
      const profileId = typeof req.query?.profileId === 'string' ? req.query.profileId : '';

      if (!email && !profileId) {
        return sendJson(res, 400, { error: 'Informe email ou profileId para excluir o usuario.' });
      }

      const profile = await findUserProfileAdmin({ profileId, email });

      if (profileId && !profile) {
        return sendJson(res, 404, { error: 'Perfil informado nao foi encontrado.' });
      }

      if (email && profileId && profile?.user_email !== email) {
        return sendJson(res, 409, { error: 'email e profileId referenciam usuarios diferentes.' });
      }

      const resolvedEmail = email || profile?.user_email || '';
      let authUser = null;
      if (resolvedEmail) {
        authUser = await findAuthUserByEmail(resolvedEmail);
      }

      if (authUser?.id) {
        await deleteAuthUserAdmin(authUser.id);
        await insertManualAuditLog({
          actor: auditActor,
          action: AUDIT_ACTIONS.DELETE,
          entityTable: 'auth_users',
          recordId: authUser.id,
          previousRecord: { id: authUser.id, email: authUser.email },
          metadata: {
            source: 'api/admin/users',
            initiated_by: requester.user.email || null,
          },
        });
      }

      const profileResult = await deleteUserProfileAdmin({
        profileId: profile?.id || profileId,
        email: resolvedEmail || null,
        auditActor,
      });

      return sendJson(res, 200, {
        success: true,
        authUserDeleted: Boolean(authUser?.id),
        profileDeleted: Boolean(profileResult?.profileDeleted),
      });
    }

    res.setHeader('Allow', 'GET, POST, DELETE');
    return sendJson(res, 405, { error: 'Metodo nao permitido.' });
  } catch (error) {
    return handleApiError(res, error, { req });
  }
}
