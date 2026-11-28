/**
 * Shortlist SaaS Server Entry Point
 * Architecture: Clean, modular, production-ready
 */

const http = require('http');
const config = require('./src/config/config');
const { handleRequest } = require('./src/app');
const { initStore } = require('./src/storage/scanStore');

// Initialize local data storage
initStore();

// Create HTTP server
const server = http.createServer(handleRequest);

server.listen(config.PORT, () => {
  console.log(`====================================================`);
  console.log(`Shortlist SaaS Platform running at http://localhost:${config.PORT}`);
  console.log(`Environment: ${config.NODE_ENV}`);
  console.log(`Public directory: ${config.PUBLIC_DIR}`);
  console.log(`- Landing (EN): http://localhost:${config.PORT}/`);
  console.log(`- Landing (AR): http://localhost:${config.PORT}/ar.html`);
  console.log(`- Free Scan:   http://localhost:${config.PORT}/audit.html`);
  console.log(`- Workspace:   http://localhost:${config.PORT}/app.html`);
  console.log(`====================================================`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  server.close(() => console.log('Process terminated'));
});
