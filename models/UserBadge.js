const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const UserBadgeSchema = new Schema(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        code: { type: String, required: true }, // e.g., first_quiz, quiz_ace, drill_participant
        name: { type: String, required: true },
        description: { type: String, default: "" },
        grantedAt: { type: Date, default: Date.now }
    },
    { timestamps: true }
);
UserBadgeSchema.index({ userId: 1, code: 1 }, { unique: true });

module.exports = model("UserBadge", UserBadgeSchema);
