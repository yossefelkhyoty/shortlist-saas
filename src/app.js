/**
 * Core Application Definition & Middleware
 */
const { route } = require('./routes/router');

function handleRequest(req, res) {
  // WHATWG URL parsing (Modern, standards-compliant)
  const host = req.headers.host || 'localhost';
  const parsedUrl = new URL(req.url, `http://${host}`);

  // CORS Preflight Handler
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }

  // Dispatch to router
  route(req, res, parsedUrl);
}

module.exports = {
  handleRequest
};
