/**
 * Vercel Serverless Function Handler
 */
const { handleRequest } = require('../src/app');

module.exports = (req, res) => {
  handleRequest(req, res);
};
