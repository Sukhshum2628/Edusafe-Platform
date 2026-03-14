const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const AttemptSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
        score: { type: Number, required: true, min: 0, max: 100 },
        answers: { type: [Number], default: [] },
        submittedAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);

AttemptSchema.index({ userId: 1, quizId: 1, createdAt: -1 });

module.exports = model("Attempt", AttemptSchema);
