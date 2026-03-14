const mongoose = require('mongoose');

const SensorSampleSchema = new mongoose.Schema({
    t: { type: Number, required: true }, // ms since session start
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    z: { type: Number, required: true }
}, { _id: false });

const VerificationSessionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    drillRunId: { type: mongoose.Schema.Types.ObjectId, ref: 'DrillRun', required: true },
    stepId: { type: String, required: true },

    // Lifecycle
    status: { type: String, enum: ['active', 'finalized', 'expired'], default: 'active' },
    startedAt: { type: Date, default: Date.now },
    endedAt: Date,

    // Anti-Spoofing & Metadata
    clientBaseline: {
        tiltX: Number,
        tiltY: Number,
        avgG: Number
    },
    deviceInfo: { type: Object }, // e.g. "iPhone 13, iOS 16"

    // Evidence
    // We cap this array size in application logic to prevent Mongo doc overflow
    sensorData: [SensorSampleSchema],

    // Verdict
    result: {
        verdict: { type: String, enum: ['PASS', 'FAIL', 'PENDING'] },
        confidence: Number,
        reasonCode: String,
        humanReadable: String,
        diagnostics: Object
    }
}, { timestamps: true });

// Auto-expire sessions after 24h to keep DB clean
VerificationSessionSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

module.exports = mongoose.model('VerificationSession', VerificationSessionSchema);
