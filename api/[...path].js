/**
 * Catch-all Vercel Serverless Function for /api/*
 */
const { handleRequest } = require('../src/app');

module.exports = (req, res) => {
  handleRequest(req, res);
};
