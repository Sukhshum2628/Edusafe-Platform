const express = require('express');
const router = express.Router();
const { authRequired } = require('../middlewares/auth');
const User = require('../models/User');

// POST /api/me/push-tokens
router.post('/me/push-tokens', authRequired, async (req, res) => {
    try {
        const { token, platform } = req.body;
        if (!token) return res.status(400).json({ error: 'Token is required' });

        // In a real app, you might start the token in a separate device array
        // For now, we'll just acknowledge it or store it on the user model if needed.
        // Assuming user model has a pushTokens field or we might need to add it.
        // For MVP, we'll just log it and return success to stop the 404.

        console.log(`[Push Token] User ${req.user.id}: ${token} (${platform})`);

        // Optional: Update user if 'pushToken' field exists
        // await User.findByIdAndUpdate(req.user.id, { pushToken: token });

        res.json({ ok: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// GET /api/me/notifications/unread
router.get('/me/notifications/unread', authRequired, async (req, res) => {
    try {
        // Mock response for now as we don't have a Notification model yet
        // real implementation would query Notification.find({ userId: req.user.id, read: false })
        res.json([]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
