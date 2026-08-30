const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Ensure history file exists
if (!fs.existsSync(HISTORY_FILE)) {
  fs.writeFileSync(HISTORY_FILE, JSON.stringify([]), 'utf8');
}

function getHistory() {
  try {
    const data = fs.readFileSync(HISTORY_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading history file:', err);
    return [];
  }
}

function getHistoryById(id) {
  const history = getHistory();
  return history.find((item) => item.id === id);
}

function saveHistory(entry) {
  const history = getHistory();
  const newItem = {
    id: entry.id || 'gen_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    createdAt: new Date().toISOString(),
    topic: entry.topic,
    subject: entry.subject || 'General Academic',
    docType: entry.docType,
    pointCount: entry.pointCount,
    tone: entry.tone || 'Academic',
    items: entry.items || []
  };

  // Add to beginning of array
  history.unshift(newItem);
  // Keep last 50 items
  const trimmedHistory = history.slice(0, 50);

  fs.writeFileSync(HISTORY_FILE, JSON.stringify(trimmedHistory, null, 2), 'utf8');
  return newItem;
}

function deleteHistory(id) {
  let history = getHistory();
  history = history.filter((item) => item.id !== id);
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2), 'utf8');
  return true;
}

module.exports = {
  getHistory,
  getHistoryById,
  saveHistory,
  deleteHistory
};
