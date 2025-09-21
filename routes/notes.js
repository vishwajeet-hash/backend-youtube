const express = require("express");
const db = require("../models/db");
const router = express.Router();
const logEvent = require("../helper/logEvent");

// Add note
router.post("/", (req, res) => {
  const { videoId, note } = req.body;
  db.run(
    "INSERT INTO video_notes (video_id, note) VALUES (?, ?)",
    [videoId, note],
    function (err) {
      if (err) {
        logEvent("add_note", videoId, { note, error: err.message }, 500);
        return res.status(500).json({ error: err.message });
      }

      logEvent("add_note", videoId, { note }, 200);
      res.json({ id: this.lastID, videoId, note });
    }
  );
});

// Get notes
router.get("/:videoId", (req, res) => {
  const videoId = req.params.videoId;
  db.all(
    "SELECT * FROM video_notes WHERE video_id = ?",
    [videoId],
    (err, rows) => {
      if (err) {
        logEvent("get_notes", videoId, { error: err.message }, 500);
        return res.status(500).json({ error: err.message });
      }

      logEvent("get_notes", videoId, { count: rows.length }, 200);
      res.json(rows);
    }
  );
});

// Delete note
router.delete("/:id", (req, res) => {
  const noteId = req.params.id;
  db.run(
    "DELETE FROM video_notes WHERE id = ?",
    [noteId],
    function (err) {
      if (err) {
        logEvent("delete_note", null, { noteId, error: err.message }, 500);
        return res.status(500).json({ error: err.message });
      }

      logEvent("delete_note", null, { noteId }, 200);
      res.json({ message: "Note deleted" });
    }
  );
});

module.exports = router;
