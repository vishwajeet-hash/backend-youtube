const express = require("express");
const { google } = require("googleapis");
const {
  getVideoDetails,
  addComment,
  replyToComment,
  deleteComment,
  updateVideo,
  setUserTokens,
  getComments
} = require("../controllers/youtubeController");

const router = express.Router();

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const REDIRECT_URI = "http://localhost:5000/api/youtube/callback";

const oauth2Client = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

// Step 1: Get auth URL
router.get("/auth", (req, res) => {
  const scopes = ["https://www.googleapis.com/auth/youtube.force-ssl"];
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: scopes,
  });
  res.json({ url });
});

// Step 2: Callback (exchange code for tokens)
router.get("/callback", async (req, res) => {
  const { code } = req.query;
  const { tokens } = await oauth2Client.getToken(code);
  setUserTokens(tokens);
  res.json({ message: "Authentication successful. You can now use the dashboard." });
});

// Video endpoints
router.get("/video/:id", getVideoDetails);
router.post("/comment", addComment);
router.post("/reply", replyToComment);
router.delete("/comment/:commentId", deleteComment);
router.put("/video", updateVideo);
router.get("/comments/:videoId", getComments);

module.exports = router;
