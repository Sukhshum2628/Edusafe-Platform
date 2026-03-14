const PointsTxn = require("../models/PointsTxn");
const UserBadge = require("../models/UserBadge");
const User = require("../models/User");

exports.awardPoints = async (userId, points, reason, ref) => {
    if (!points || points === 0) return;
    try {
        await PointsTxn.create({
            userId,
            points,
            reason,
            refType: ref?.type || "system",
            refId: ref?.id || null
        });
        await User.findByIdAndUpdate(userId, { $inc: { points } });
    } catch (e) {
        console.error("Error awarding points:", e);
    }
};

exports.grantBadgeOnce = async (userId, code, name, description) => {
    try {
        await UserBadge.create({ userId, code, name, description });
    } catch (e) {
        // Duplicate badge expected
    }
};
