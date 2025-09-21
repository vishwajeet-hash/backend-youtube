// routes/logs.js
const express = require("express");
const db = require("../models/db"); // your SQLite DB
const router = express.Router();

// Get recent logs (latest 50)
router.get("/", (req, res) => {
  db.all(
    "SELECT * FROM event_logs ORDER BY created_at DESC LIMIT 50",
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

module.exports = router;
