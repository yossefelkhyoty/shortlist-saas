/**
 * Application Configuration
 */
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '../../');

module.exports = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  PUBLIC_DIR: path.join(ROOT_DIR, 'public'),
  DATA_DIR: path.join(ROOT_DIR, 'data'),
  SCANS_FILE: path.join(ROOT_DIR, 'data', 'scans.json'),
  MAX_PERSISTED_SCANS: 100,
  DEFAULT_LANGUAGE: 'ar',
  SUPPORTED_MARKETS: ['Egypt', 'UAE', 'Saudi Arabia', 'US', 'UK', 'Global']
};
