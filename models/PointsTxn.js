const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const PointsTxnSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        points: { type: Number, required: true },
        reason: { type: String, required: true }, // e.g., first_attempt_quiz, high_score, drill_participation
        refType: { type: String, enum: ["quiz", "drill", "system"], default: "system" },
        refId: { type: Schema.Types.ObjectId, default: null }
    },
    { timestamps: true }
);
PointsTxnSchema.index({ userId: 1, createdAt: -1 });

module.exports = model("PointsTxn", PointsTxnSchema);
