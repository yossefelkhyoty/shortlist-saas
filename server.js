/**
 * Shortlist SaaS Server Entry Point
 * Hybrid: Supports both standalone Node.js and Serverless environments
 */

const http = require('http');
const config = require('./src/config/config');
const { handleRequest } = require('./src/app');
const { initStore } = require('./src/storage/scanStore');

// Safe init storage
initStore();

// Export handler for serverless platforms (Vercel)
module.exports = handleRequest;

// Only listen on a port when run directly (local / traditional server)
if (!process.env.VERCEL && require.main === module) {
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

  process.on('SIGTERM', () => {
    server.close(() => console.log('Process terminated'));
  });
}
