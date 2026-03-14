/**
 * Firebase Cloud Functions Entry Point
 * Exports the Express app from server.js as a Cloud Function
 */
const { onRequest } = require("firebase-functions/v2/https");
const app = require("./server");

// Export the Express app as 'api'
exports.api = onRequest({
  region: "us-central1", // You can change this to your preferred region
  memory: "512MiB",     // Sufficient for Express + Mongoose
  timeoutSeconds: 60,
  cors: true           // Enable CORS at the function level
}, app);
