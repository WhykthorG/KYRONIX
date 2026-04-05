import { randomUUID } from 'node:crypto';
import {
  deleteAuthUserAdmin,
  getAuditActorFromRequester,
  handleApiError,
  insertManualAuditLog,
  requirePermissionRequest,
  resetAuthUserPassword,
  sendJson,
} from '../../../server/supabaseAdminServer.js';
import { AUDIT_ACTIONS } from '../../../src/lib/auditLog.js';
import { PERMISSIONS } from '../../../src/lib/contracts/access.js';
import { dispatchNotificationEvent } from '../../../server/notificationsServer.js';
import { NOTIFICATION_EVENT_TYPES } from '../../../src/lib/contracts/notifications.js';
import { buildSystemJobResponseHeaders } from '../../../src/lib/contracts/systemEvents.js';

export default async function handler(req, res) {
  try {
    const requester = await requirePermissionRequest(req, PERMISSIONS.USERS_MANAGE);
    const auditActor = getAuditActorFromRequester(requester);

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
      await insertManualAuditLog({
        actor: auditActor,
        action: AUDIT_ACTIONS.UPDATE,
        entityTable: 'auth_users',
        recordId: userId,
        previousRecord: { id: userId },
        newRecord: { id: userId },
        metadata: {
          source: 'api/admin/users/[userId]',
          operation: 'password_reset',
          initiated_by: requester.user.email || null,
        },
      });

      try {
        const recipientEmail = user?.user?.email || user?.email || null;
        const requestId = randomUUID();

        const notificationDispatch = await dispatchNotificationEvent({
          actor: auditActor,
          eventType: NOTIFICATION_EVENT_TYPES.ACCESS_RESET,
          payload: {
            recipientEmail,
            recipientName: user?.user?.user_metadata?.full_name || user?.user_metadata?.full_name || null,
            recipientProfileType: null,
            actorName: requester.profile?.full_name || requester.user.email || null,
            actionRecordId: userId,
          },
          metadata: {
            source: 'api/admin/users/[userId]',
            initiated_by: requester.user.email || null,
            request_id: requestId,
          },
          secrets: {
            tempPassword: password,
          },
        });

        for (const [headerName, headerValue] of Object.entries(
          buildSystemJobResponseHeaders(notificationDispatch?.job)
        )) {
          res.setHeader(headerName, headerValue);
        }
      } catch (notificationError) {
        console.warn('[api/admin/users/[userId]] Falha ao despachar notificacao de redefinicao de acesso.', notificationError);
      }

      return sendJson(res, 200, { user });
    }

    if (req.method === 'DELETE') {
      await deleteAuthUserAdmin(userId);
      await insertManualAuditLog({
        actor: auditActor,
        action: AUDIT_ACTIONS.DELETE,
        entityTable: 'auth_users',
        recordId: userId,
        previousRecord: { id: userId },
        metadata: {
          source: 'api/admin/users/[userId]',
          initiated_by: requester.user.email || null,
        },
      });
      return sendJson(res, 200, { success: true });
    }

    res.setHeader('Allow', 'PUT, DELETE');
    return sendJson(res, 405, { error: 'Metodo nao permitido.' });
  } catch (error) {
    return handleApiError(res, error, { req });
  }
}
