import { randomUUID } from 'node:crypto';
import {
  createServiceRoleClient,
  handleApiError,
  requirePermissionRequest,
  sendJson,
} from '../../server/supabaseAdminServer.js';
import {
  getSystemExportDataset,
  SYSTEM_EXPORT_FORMATS,
} from '../../src/lib/contracts/systemExport.js';
import { buildSystemJobResponseHeaders } from '../../src/lib/contracts/systemEvents.js';
import { PERMISSIONS } from '../../src/lib/contracts/access.js';
import { buildSystemExportFile } from '../../server/systemExportServer.js';

export default async function handler(req, res) {
  try {
    const requester = await requirePermissionRequest(req, PERMISSIONS.SYSTEM_EXPORT);

    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return sendJson(res, 405, { error: 'Metodo nao permitido.' });
    }

    const format = typeof req.query?.format === 'string'
      ? req.query.format.trim().toLowerCase()
      : SYSTEM_EXPORT_FORMATS.XLSX;
    const datasetKey = typeof req.query?.dataset === 'string'
      ? req.query.dataset.trim()
      : '';

    if (![SYSTEM_EXPORT_FORMATS.XLSX, SYSTEM_EXPORT_FORMATS.CSV].includes(format)) {
      return sendJson(res, 400, { error: 'Formato de exportacao invalido.' });
    }

    if (datasetKey && !getSystemExportDataset(datasetKey)) {
      return sendJson(res, 400, { error: 'Dataset de exportacao invalido.' });
    }

    if (format === SYSTEM_EXPORT_FORMATS.CSV && !datasetKey) {
      return sendJson(res, 400, { error: 'Exportacao CSV exige um dataset especifico.' });
    }

    const serviceClient = createServiceRoleClient();
    const requestId = randomUUID();
    const exportFile = await buildSystemExportFile({
      serviceClient,
      format,
      datasetKey: datasetKey || null,
      requestedBy: requester.user.email || null,
      requestId,
    });

    res.status(200);
    res.setHeader('Content-Type', exportFile.contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', `attachment; filename="${exportFile.filename}"`);
    for (const [headerName, headerValue] of Object.entries(buildSystemJobResponseHeaders(exportFile.job))) {
      res.setHeader(headerName, headerValue);
    }
    res.end(exportFile.body);
  } catch (error) {
    return handleApiError(res, error, { req });
  }
}
