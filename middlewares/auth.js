const jwt = require("jsonwebtoken");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

function authRequired(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: "Missing token" });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = { id: decoded.sub, role: decoded.role };
        next();
    } catch (e) {
        return res.status(401).json({ error: "Invalid token" });
    }
}

function requireRole(role) {
    return (req, res, next) => {
        if (!req.user || req.user.role !== role) return res.status(403).json({ error: "Forbidden" });
        next();
    };
}

module.exports = { authRequired, requireRole };
