/**
 * Audit API Controller
 */
const { parseJsonBody, sendJson, sendError } = require('../utils/httpUtils');
const { evaluateBusiness } = require('../services/auditEngine');
const scanStore = require('../storage/scanStore');
const config = require('../config/config');

async function forwardLead(audit) {
  if (!config.LEAD_WEBHOOK_URL || typeof fetch !== 'function') return;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
  try {
    await fetch(config.LEAD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'shortlist_scan',
        id: audit.id,
        createdAt: audit.createdAt,
        businessName: audit.businessName,
        website: audit.website,
        category: audit.category,
        city: audit.city,
        country: audit.country,
        email: audit.email,
        score: audit.score,
        promptsWon: audit.promptsWon,
        totalPrompts: audit.totalPrompts,
        topCompetitor: (audit.competitors && audit.competitors[0] && audit.competitors[0].name) || ''
      }),
      signal: controller ? controller.signal : undefined
    });
  } catch (err) {
    // A webhook failure must never block the scan result.
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function handleCreateScan(req, res) {
  try {
    const payload = await parseJsonBody(req);
    if (!payload.businessName || !payload.city) {
      return sendError(res, 400, 'businessName and city are required fields');
    }

    const audit = evaluateBusiness(payload);
    scanStore.saveScan(audit);
    await forwardLead(audit);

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
