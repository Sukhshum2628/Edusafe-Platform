const express = require('express');
const router = express.Router();
const { authRequired } = require('../middlewares/auth');
const UserBadge = require('../models/UserBadge');
const User = require('../models/User');

// GET /api/me/badges
router.get('/me/badges', authRequired, async (req, res) => {
    try {
        const badges = await UserBadge.find({ userId: req.user.id }).sort({ grantedAt: -1 });
        res.json(badges);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/me/points
router.get('/me/points', authRequired, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('points');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ points: user.points || 0 });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/leaderboard
router.get('/leaderboard', authRequired, async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 20;
        const leaders = await User.find({ role: 'student' })
            .sort({ points: -1 })
            .limit(limit)
            .select('name points avatar');

        // Add rank
        const leaderboard = leaders.map((l, index) => ({
            _id: l._id,
            name: l.name,
            points: l.points,
            rank: index + 1,
            avatar: l.avatar
        }));

        res.json(leaderboard);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
