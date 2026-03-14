const mongoose = require('mongoose');
const { Schema, model } = mongoose;

// Step: Defines a single step within a drill, which can be informational, a question, etc.
const StepSchema = new Schema(
    {
        id: { type: String, required: true },
        type: { type: String, enum: ["info", "question", "action", "delay", "branch"], required: true },
        verificationType: { type: String, enum: ["manual", "ai_vision", "geolocation", "motion"], default: "manual" },
        verificationPrompt: { type: String, default: "" },
        verificationConfig: { type: Schema.Types.Mixed, default: {} },
        content: { type: Schema.Types.Mixed, default: {} },
        jump: { type: Schema.Types.Mixed, default: null }, // { cases: [{ when: { eq: { path, value } }, to }], default }
        durationSec: { type: Number, default: 0 },
        notify: { type: Boolean, default: false }
    },
    { _id: false }
);

const DrillSchema = new Schema(
    {
        name: { type: String, required: true },
        description: { type: String, default: "" },
        hazardType: { type: String, enum: ["earthquake", "fire", "flood", "medical", "cyclone", "landslide", "tsunami"], required: true },
        steps: { type: [StepSchema], default: [] },
        status: { type: String, enum: ["draft", "published"], default: "draft" },
        version: { type: Number, default: 1 },
        musterPointZoneId: { type: Schema.Types.ObjectId, ref: 'Zone', default: null },
        createdBy: { type: Schema.Types.ObjectId, ref: "User", default: null }
    },
    { timestamps: true }
);
DrillSchema.index({ status: 1, updatedAt: -1 });

module.exports = model("Drill", DrillSchema);
