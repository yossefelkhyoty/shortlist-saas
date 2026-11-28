/**
 * Local Scan Repository / Store
 */
const fs = require('fs');
const config = require('../config/config');

function initStore() {
  if (!fs.existsSync(config.DATA_DIR)) {
    fs.mkdirSync(config.DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(config.SCANS_FILE)) {
    fs.writeFileSync(config.SCANS_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

function getAllScans() {
  initStore();
  try {
    const raw = fs.readFileSync(config.SCANS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function getScanById(id) {
  const scans = getAllScans();
  return scans.find(s => s.id === id) || null;
}

function saveScan(scan) {
  initStore();
  const scans = getAllScans();
  scans.unshift(scan);
  if (scans.length > config.MAX_PERSISTED_SCANS) {
    scans.length = config.MAX_PERSISTED_SCANS;
  }
  fs.writeFileSync(config.SCANS_FILE, JSON.stringify(scans, null, 2), 'utf-8');
  return scan;
}

module.exports = {
  initStore,
  getAllScans,
  getScanById,
  saveScan
};
