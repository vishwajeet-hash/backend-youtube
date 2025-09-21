const db = require("../models/db");

function logEvent(eventType, videoId, payload, responseStatus) {
  db.run(
    `INSERT INTO event_logs (event_type, video_id, payload, response_status) VALUES (?, ?, ?, ?)`,
    [eventType, videoId, JSON.stringify(payload), responseStatus],
    (err) => {
      if (err) console.error("Error logging event:", err.message);
    }
  );
}

module.exports = logEvent;
