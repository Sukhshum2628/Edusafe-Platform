const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const DrillRunSchema = new Schema(
    {
        drillId: { type: Schema.Types.ObjectId, ref: "Drill", required: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        status: { type: String, enum: ["active", "completed", "canceled", "expired"], default: "active" },
        currentStepId: { type: String, default: null },
        progress: {
            completedStepIds: { type: [String], default: [] }
        },
        startedAt: { type: Date, default: Date.now },
        endedAt: { type: Date, default: null },
        meta: { type: Schema.Types.Mixed, default: {} }
    },
    { timestamps: true }
);
DrillRunSchema.index({ userId: 1, status: 1, createdAt: -1 });
DrillRunSchema.index({ drillId: 1, createdAt: -1 });

module.exports = model("DrillRun", DrillRunSchema);
