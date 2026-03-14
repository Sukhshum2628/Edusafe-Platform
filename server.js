/*
  EduSafe Backend
  Refactored server.js using modular architecture.
*/

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const compression = require("compression");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
require("dotenv").config();

// Imports
const connectDB = require("./config/db");
const socketHandler = require("./sockets/socketHandler");

// CONFIGURATION
const PORT = process.env.PORT || 5000;

// EXPRESS APP INITIALIZATION
const app = express();
app.use(compression());

// CORS: allow configured origins or all in development
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['*'];
app.use(cors({
  origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  credentials: true
}));

app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 600 }));

// DATABASE CONNECTION
connectDB();

// SOCKET.IO SETUP (Optional for Cloud Functions)
let io;
const httpServer = http.createServer(app);

// Only initialize Socket.IO if we are NOT in a Cloud Function context
// Firebase Cloud Functions/Google Cloud Run environment usually has K_SERVICE or FIREBASE_CONFIG
if (!process.env.K_SERVICE && !process.env.FIREBASE_CONFIG) {
  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
      methods: ["GET", "POST"]
    }
  });

  // Initialize Socket Handlers
  socketHandler(io);
}

// API ROUTES
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", version: "firebase-cloud-functions-migration" });
});

app.get("/", (_req, res) => {
  res.send("EduSafe Backend Running ✅. Firebase Cloud Functions Mode.");
});

const authRoutes = require("./routes/authRoutes");
const drillRoutes = require("./routes/drillRoutes");
const moduleRoutes = require("./routes/moduleRoutes");
const adminRoutes = require("./routes/adminRoutes");
const quizRoutes = require("./routes/quizRoutes");
const studentDrillRoutes = require("./routes/studentDrillRoutes");
const gamificationRoutes = require("./routes/gamificationRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// ROUTE MOUNTING
app.use("/api/auth", authRoutes);
app.use("/api/admin/drills", drillRoutes);
app.use("/api/admin/modules", moduleRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", quizRoutes);
app.use("/api", studentDrillRoutes);
app.use("/api", gamificationRoutes);
app.use("/api", notificationRoutes);

// START SERVER (Only if running directly, not as a Cloud Function)
if (require.main === module || (!process.env.K_SERVICE && !process.env.FIREBASE_CONFIG)) {
  const server = httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    if (io) console.log("Socket.IO initialized");
  });
}

module.exports = app;