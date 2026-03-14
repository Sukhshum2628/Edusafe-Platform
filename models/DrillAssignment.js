const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const DrillAssignmentSchema = new Schema(
    {
        drillId: { type: Schema.Types.ObjectId, ref: "Drill", required: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        assignedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ["assigned", "started", "completed"], default: "assigned" }
    },
    { timestamps: true }
);
DrillAssignmentSchema.index({ userId: 1, drillId: 1 }, { unique: true });

module.exports = model("DrillAssignment", DrillAssignmentSchema);
