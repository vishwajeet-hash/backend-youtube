const { google } = require("googleapis");
const logEvent = require("../helper/logEvent");

// Setup OAuth client
const oauth2Client = new google.auth.OAuth2(
  process.env.CLIENT_ID,
  process.env.CLIENT_SECRET,
  "http://localhost:5000/api/youtube/callback"
);

// Helper: set credentials from saved tokens (for now, keep in memory)
let userTokens = null;

function setTokens(tokens) {
  userTokens = tokens;
  oauth2Client.setCredentials(tokens);
}

// =============== API FUNCTIONS ===============

// Fetch all top-level comments for a video
exports.getComments = async (req, res) => {
  try {
    const { videoId } = req.params;
    if (!userTokens) return res.status(401).json({ error: "Not authenticated" });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    const response = await youtube.commentThreads.list({
      part: "snippet,replies",
      videoId,
      maxResults: 20, // fetch first 20
    });
    logEvent("get_comments", videoId, { videoId }, 200);
    res.json(response.data.items);
  } catch (err) {
    logEvent("get_comments", videoId, { error: err.message }, 500);
    res.status(500).json({ error: err.message });
  }
};

// Get video details
exports.getVideoDetails = async (req, res) => {
  try {
    const videoId = req.params.id;
    if (!userTokens) return res.status(401).json({ error: "Not authenticated" });

    oauth2Client.setCredentials(userTokens);
    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    const response = await youtube.videos.list({
      part: "snippet,statistics",
      id: videoId,
    });
    logEvent("get_video_details", videoId, { videoId }, 200);
    res.json(response.data.items[0]);
  } catch (err) {
    logEvent("get_video_details", videoId, { error: err.message }, 500);
    res.status(500).json({ error: err.message });
  }
};

// Post a top-level comment
exports.addComment = async (req, res) => {
  try {
    const { videoId, text } = req.body;
    if (!userTokens) return res.status(401).json({ error: "Not authenticated" });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    const response = await youtube.commentThreads.insert({
      part: "snippet",
      requestBody: {
        snippet: {
          videoId,
          topLevelComment: {
            snippet: { textOriginal: text },
          },
        },
      },
    });
    logEvent("add_comment", videoId, { text }, 200);

    res.json(response.data);
  } catch (err) {
    logEvent("add_comment", videoId, { text, error: err.message }, 500);    
    res.status(500).json({ error: err.message });
  }
};

// Reply to a comment
exports.replyToComment = async (req, res) => {
  try {
    const { parentId, text } = req.body;
    if (!userTokens) return res.status(401).json({ error: "Not authenticated" });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    const response = await youtube.comments.insert({
      part: "snippet",
      requestBody: {
        snippet: {
          parentId,
          textOriginal: text,
        },
      },
    });
    logEvent("reply_comment", null, { parentId, text }, 200);
    res.json(response.data);
  } catch (err) {
    logEvent("reply_comment", null, { parentId, text, error: err.message }, 500);
    res.status(500).json({ error: err.message });
  }
};

// Delete a comment
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    if (!userTokens) return res.status(401).json({ error: "Not authenticated" });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    await youtube.comments.delete({ id: commentId });
    res.json({ message: "Comment deleted" });
    logEvent("delete_comment", null, { commentId }, 200);
  } catch (err) {
    logEvent("delete_comment", null, { commentId, error: err.message }, 500);
    res.status(500).json({ error: err.message });
  }
};

// Update video title & description
exports.updateVideo = async (req, res) => {
  try {
    const { videoId, title, description } = req.body;
    if (!userTokens) return res.status(401).json({ error: "Not authenticated" });

    const youtube = google.youtube({ version: "v3", auth: oauth2Client });

    const response = await youtube.videos.update({
      part: "snippet",
      requestBody: {
        id: videoId,
        snippet: {
          title,
          description,
          categoryId: "22", // People & Blogs (default)
        },
      },
    });

    res.json(response.data);
    logEvent("update_video", videoId, { title, description }, 200);
  } catch (err) {
    logEvent("update_video", videoId, { title, description, error: err.message }, 500);
    res.status(500).json({ error: err.message });
  }
};

// Save OAuth tokens after login
exports.setUserTokens = (tokens) => {
  setTokens(tokens);
  logEvent("set_tokens", null, { tokenSet: true }, 200);
};
