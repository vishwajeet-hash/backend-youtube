const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./notes.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS video_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id TEXT,
      note TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // New event logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS event_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT,
      video_id TEXT,
      payload TEXT,
      response_status INTEGER,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = db;
