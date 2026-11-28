/**
 * Application Router
 */
const auditController = require('../controllers/auditController');
const fixController = require('../controllers/fixController');
const staticController = require('../controllers/staticController');
const { sendError } = require('../utils/httpUtils');

function route(req, res, parsedUrl) {
  const { pathname } = parsedUrl;
  const method = req.method;

  // API Routes
  if (pathname === '/api/scan' && method === 'POST') {
    return auditController.handleCreateScan(req, res);
  }

  if (pathname === '/api/scans' && method === 'GET') {
    return auditController.handleListScans(req, res);
  }

  if (pathname.startsWith('/api/scan/') && method === 'GET') {
    const scanId = pathname.replace('/api/scan/', '').trim();
    return auditController.handleGetScanById(req, res, scanId);
  }

  if (pathname === '/api/generate-fix' && method === 'POST') {
    return fixController.handleGenerateFix(req, res);
  }

  // Health check endpoint
  if (pathname === '/api/health' && method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ status: 'healthy', timestamp: new Date().toISOString() }));
  }

  // Fallback 404 for unmatched /api requests
  if (pathname.startsWith('/api/')) {
    return sendError(res, 404, 'Endpoint not found');
  }

  // Serve static files (HTML, CSS, JS, Images)
  return staticController.serveStatic(req, res, pathname);
}

module.exports = {
  route
};
