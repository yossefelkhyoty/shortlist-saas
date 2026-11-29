/**
 * Application Configuration
 * Compatible with local Node.js and Serverless (Vercel / AWS Lambda)
 */
const path = require('path');
const os = require('os');

const ROOT_DIR = path.resolve(__dirname, '../../');
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

// In serverless environments, only /tmp is writable
const DATA_DIR = isServerless ? path.join(os.tmpdir(), 'shortlist_data') : path.join(ROOT_DIR, 'data');
const SCANS_FILE = path.join(DATA_DIR, 'scans.json');

module.exports = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_SERVERLESS: isServerless,
  PUBLIC_DIR: path.join(ROOT_DIR, 'public'),
  DATA_DIR,
  SCANS_FILE,
  MAX_PERSISTED_SCANS: 100,
  LEAD_WEBHOOK_URL: process.env.LEAD_WEBHOOK_URL || '',
  DEFAULT_LANGUAGE: 'ar',
  SUPPORTED_MARKETS: ['Egypt', 'UAE', 'Saudi Arabia', 'US', 'UK', 'Global']
};
