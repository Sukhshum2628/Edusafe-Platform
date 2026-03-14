const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_SETUP_KEY = process.env.ADMIN_SETUP_KEY;

function signToken(user) {
    return jwt.sign({ sub: user._id.toString(), role: user.role }, JWT_SECRET, { expiresIn: "7d" });
}

exports.register = async (req, res) => {
    try {
        const { email, password, name, role } = req.body || {};
        if (!email || !password) return res.status(400).json({ error: "email and password are required" });
        if (String(password).length < 6) return res.status(400).json({ error: "password must be at least 6 chars" });

        let finalRole = role || "student";
        if (finalRole === "admin") {
            if (!ADMIN_SETUP_KEY || req.body.adminSetupKey !== ADMIN_SETUP_KEY) {
                return res.status(403).json({ error: "Invalid adminSetupKey" });
            }
        }

        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ error: "Email already registered" });

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({ email, passwordHash, name, role: finalRole });
        return res.json({ ok: true, id: user._id.toString() });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Registration failed" });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) return res.status(400).json({ error: "email and password are required" });
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ error: "Invalid credentials" });
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return res.status(401).json({ error: "Invalid credentials" });
        const token = signToken(user);
        return res.json({ token, user: { id: user._id, email: user.email, role: user.role, name: user.name } });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Login failed" });
    }
};
