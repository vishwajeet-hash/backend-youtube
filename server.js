const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const youtubeRoutes = require("./routes/youtube");
const notesRoutes = require("./routes/notes");
const logsRouter = require("./routes/logs");
app.use("/api/youtube", youtubeRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/logs", logsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
