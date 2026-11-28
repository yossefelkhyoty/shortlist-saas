/**
 * Static File Serving Controller
 */
const fs = require('fs');
const path = require('path');
const config = require('../config/config');
const { MIME_TYPES } = require('../utils/httpUtils');

function serveStatic(req, res, pathname) {
  let safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[\/\\])+/, '');
  
  // Clean URL rewriting
  if (safePath === '/' || safePath === '\\') safePath = '/index.html';
  if (safePath === '/ar' || safePath === '/ar/') safePath = '/ar.html';
  if (safePath === '/audit' || safePath === '/audit/') safePath = '/audit.html';
  if (safePath === '/app' || safePath === '/app/') safePath = '/app.html';

  let filePath = path.join(config.PUBLIC_DIR, safePath);

  // If path has no extension, try appending .html
  if (!path.extname(filePath) && fs.existsSync(filePath + '.html')) {
    filePath += '.html';
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      const notFoundPath = path.join(config.PUBLIC_DIR, '404.html');
      if (fs.existsSync(notFoundPath)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        return fs.createReadStream(notFoundPath).pipe(res);
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': config.NODE_ENV === 'production' ? 'public, max-age=3600' : 'no-cache'
    });
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
}

module.exports = {
  serveStatic
};
