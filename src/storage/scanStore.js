/**
 * Local Scan Repository / Store
 * Resilient to read-only filesystems (Vercel / Lambda) with in-memory fallback
 */
const fs = require('fs');
const config = require('../config/config');

// In-memory fallback if filesystem is read-only
let memoryScans = [];

function initStore() {
  try {
    if (!fs.existsSync(config.DATA_DIR)) {
      fs.mkdirSync(config.DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(config.SCANS_FILE)) {
      fs.writeFileSync(config.SCANS_FILE, JSON.stringify([], null, 2), 'utf-8');
    }
  } catch (err) {
    // Filesystem read-only or restricted (e.g. serverless) - silently fallback to memory
  }
}

function getAllScans() {
  initStore();
  try {
    if (fs.existsSync(config.SCANS_FILE)) {
      const raw = fs.readFileSync(config.SCANS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    // Ignore read error, use memory fallback
  }
  return memoryScans;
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
  memoryScans = scans;

  try {
    fs.writeFileSync(config.SCANS_FILE, JSON.stringify(scans, null, 2), 'utf-8');
  } catch (err) {
    // Write failed on read-only FS - saved in memoryScans safely
  }
  return scan;
}

module.exports = {
  initStore,
  getAllScans,
  getScanById,
  saveScan
};
