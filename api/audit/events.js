import {
  createApiError,
  getAuditActorFromRequester,
  handleApiError,
  insertAuditEventLog,
  requireAuthenticatedRequest,
  sendJson,
} from '../../server/supabaseAdminServer.js';
import {
  resolveClientAuditEventRequest,
} from '../../src/lib/auditLog.js';

function normalizeRecordId(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed || null;
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      throw createApiError('Metodo nao permitido.', {
        statusCode: 405,
        code: 'METHOD_NOT_ALLOWED',
      });
    }

    const requester = await requireAuthenticatedRequest(req);
    const eventType = normalizeRecordId(req.body?.eventType);

    const auditActor = getAuditActorFromRequester(requester);
    const { definition, recordId, metadata } = resolveClientAuditEventRequest({
      eventType,
      requester,
      metadata: req.body?.metadata,
    });

    await insertAuditEventLog({
      actor: auditActor,
      eventType,
      recordId,
      newRecord: {
        event_type: eventType,
        record_id: recordId,
      },
      metadata: {
        ...metadata,
        source: metadata?.source || 'api/audit/events',
      },
    });

    return sendJson(res, 201, {
      success: true,
      eventType,
      entityTable: definition.entityTable,
      recordId,
    });
  } catch (error) {
    if (error?.statusCode === 405) {
      res.setHeader('Allow', 'POST');
    }

    return handleApiError(res, error, { req });
  }
}
