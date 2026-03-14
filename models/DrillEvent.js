const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const DrillEventSchema = new Schema(
    {
        runId: { type: Schema.Types.ObjectId, ref: "DrillRun", required: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", default: null },
        type: {
            type: String,
            enum: [
                "run.started",
                "step.viewed",
                "step.completed",
                "input",
                "error",
                "run.canceled",
                "muster.reached"
            ],
            required: true
        },
        stepId: { type: String, default: null },
        payload: { type: Schema.Types.Mixed, default: {} },
        ts: { type: Date, default: Date.now },
        client: { type: Schema.Types.Mixed, default: {} }
    },
    { timestamps: true }
);
DrillEventSchema.index({ runId: 1, ts: 1 });
DrillEventSchema.index({ runId: 1, userId: 1 });

module.exports = model("DrillEvent", DrillEventSchema);
