/**
 * Firebase Admin SDK - Realtime Database access
 * Used for emergency alerts and live tracking (replaces Socket.IO in production)
 */
const admin = require("firebase-admin");

// Initialize with default credentials (auto-detected in Cloud Functions)
if (!admin.apps.length) {
  admin.initializeApp();
}

const rtdb = admin.database();

module.exports = { admin, rtdb };
