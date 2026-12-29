require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./config/db");
const reportRoutes = require("./routes/reports");

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Requests from tools such as curl/Thunder Client may not send an Origin header.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error(`CORS blocked this origin: ${origin}`));
  },
  methods: ["GET", "POST", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "x-owner-token"],
}));
app.use(express.json({ limit: "20kb" }));

app.get("/", (_req, res) => res.json({ success: true, message: "L&F backend is running." }));
app.get("/api/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ success: true, api: "ok", database: "connected" });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(503).json({ success: false, api: "ok", database: "disconnected" });
  }
});
app.use("/api/reports", reportRoutes);

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  if (err.message && err.message.startsWith("CORS blocked")) {
    return res.status(403).json({ success: false, message: "This frontend origin is not allowed by the backend CORS configuration." });
  }
  return res.status(500).json({ success: false, message: "Unexpected server error." });
});

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    const connection = await db.getConnection();
    await connection.ping();
    connection.release();
    console.log("MySQL Database Connected Successfully!");
  } catch (error) {
    console.error("MySQL connection failed:", error.message);
    process.exit(1);
  }

  app.listen(PORT, () => console.log(`L&F backend listening at http://localhost:${PORT}`));
}

start();
