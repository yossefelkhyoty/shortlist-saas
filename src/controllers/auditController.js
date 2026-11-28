/**
 * Audit API Controller
 */
const { parseJsonBody, sendJson, sendError } = require('../utils/httpUtils');
const { evaluateBusiness } = require('../services/auditEngine');
const scanStore = require('../storage/scanStore');

async function handleCreateScan(req, res) {
  try {
    const payload = await parseJsonBody(req);
    if (!payload.businessName || !payload.city) {
      return sendError(res, 400, 'businessName and city are required fields');
    }

    const audit = evaluateBusiness(payload);
    scanStore.saveScan(audit);

    return sendJson(res, 200, { success: true, audit });
  } catch (err) {
    return sendError(res, 500, 'Failed to process audit: ' + err.message);
  }
}

function handleListScans(req, res) {
  try {
    const scans = scanStore.getAllScans();
    return sendJson(res, 200, { success: true, count: scans.length, scans });
  } catch (err) {
    return sendError(res, 500, 'Failed to retrieve scans: ' + err.message);
  }
}

function handleGetScanById(req, res, scanId) {
  try {
    const scan = scanStore.getScanById(scanId);
    if (!scan) {
      return sendError(res, 404, 'Scan not found');
    }
    return sendJson(res, 200, { success: true, scan });
  } catch (err) {
    return sendError(res, 500, 'Failed to retrieve scan: ' + err.message);
  }
}

module.exports = {
  handleCreateScan,
  handleListScans,
  handleGetScanById
};
