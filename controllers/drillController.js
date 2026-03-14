const Drill = require("../models/Drill");
const DrillAssignment = require("../models/DrillAssignment");
const DrillRun = require("../models/DrillRun");
const DrillEvent = require("../models/DrillEvent");
const { rtdb } = require("../firebaseAdmin");
// const { sendPushToUser } = require("../services/notificationService"); // TODO: Extract service

exports.createDrill = async (req, res) => {
    try {
        const { name, description, hazardType, steps } = req.body || {};
        if (!name || !hazardType) return res.status(400).json({ error: "name and hazardType are required" });
        const drill = await Drill.create({ name, description: description || "", hazardType, steps: Array.isArray(steps) ? steps : [], createdBy: req.user.id });
        return res.json({ ok: true, id: drill._id.toString() });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Create drill failed" });
    }
};

exports.updateDrill = async (req, res) => {
    try {
        const update = {};
        for (const k of ["name", "description", "hazardType", "steps"]) if (k in req.body) update[k] = req.body[k];
        const drill = await Drill.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
        if (!drill) return res.status(404).json({ error: "Drill not found" });
        return res.json(drill);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Update drill failed" });
    }
};

exports.publishDrill = async (req, res) => {
    try {
        const drill = await Drill.findById(req.params.id);
        if (!drill) return res.status(404).json({ error: "Drill not found" });
        drill.status = "published";
        drill.version = (drill.version || 0) + 1;
        await drill.save();
        return res.json({ ok: true, id: drill._id.toString(), status: drill.status, version: drill.version });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Publish failed" });
    }
};

exports.listDrills = async (_req, res) => {
    try {
        const drills = await Drill.find({}).sort({ createdAt: -1 }).lean();
        return res.json(drills);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "List drills failed" });
    }
};

exports.getDrill = async (req, res) => {
    try {
        const drill = await Drill.findById(req.params.id).lean();
        if (!drill) return res.status(404).json({ error: "Drill not found" });
        return res.json(drill);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Fetch drill failed" });
    }
};

exports.deleteDrill = async (req, res) => {
    try {
        const deletedDrill = await Drill.findByIdAndDelete(req.params.id);
        if (!deletedDrill) return res.status(404).json({ error: "Drill not found" });
        res.json({ ok: true, id: deletedDrill._id });
    } catch (e) {
        console.error("Failed to delete drill:", e);
        return res.status(500).json({ error: "Failed to delete drill" });
    }
};

exports.assignDrill = async (req, res) => {
    try {
        const { userIds } = req.body || {};
        if (!Array.isArray(userIds) || userIds.length === 0) return res.status(400).json({ error: "userIds[] required" });
        const drill = await Drill.findById(req.params.id).lean();
        if (!drill) return res.status(404).json({ error: "Drill not found" });

        // Logic for bulk assignment
        const ops = userIds.map((uid) => ({ updateOne: { filter: { userId: uid, drillId: drill._id }, update: { $setOnInsert: { userId: uid, drillId: drill._id, assignedAt: new Date(), status: "assigned" } }, upsert: true } }));
        if (ops.length) await DrillAssignment.bulkWrite(ops, { ordered: false });

        // Notification logic logic (commented out until service is ready)
        /*
        for (const uid of userIds) {
          await sendPushToUser(uid, { title: "New drill assigned", body: drill.name, data: { route: "DrillDetail", drillId: String(drill._id) } });
        }
        */
        return res.json({ ok: true, count: userIds.length });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Assign failed" });
    }
};

exports.listDrillRuns = async (req, res) => {
    try {
        const filter = {};
        if (req.query.drillId) filter.drillId = req.query.drillId;
        const runs = await DrillRun.find(filter).populate('userId', 'name email').populate('drillId', 'name').sort({ startedAt: -1 }).lean();
        res.json(runs);
    } catch (e) {
        console.error("Failed to fetch drill runs:", e);
        return res.status(500).json({ error: "Failed to fetch drill runs" });
    }
};

exports.getDrillRun = async (req, res) => {
    try {
        const run = await DrillRun.findById(req.params.runId).populate('userId', 'name email').populate('drillId', 'name').lean();
        if (!run) return res.status(404).json({ error: "Drill run not found" });
        const events = await DrillEvent.find({ runId: req.params.runId }).sort({ ts: 1 }).lean();
        res.json({ run, events });
    } catch (e) {
        console.error("Failed to fetch drill run details:", e);
        return res.status(500).json({ error: "Failed to fetch drill run details" });
    }
};

exports.triggerEmergency = async (req, res) => {
    try {
        const { hazardType, instructions } = req.body;
        const payload = {
            hazardType: hazardType || "general",
            instructions: instructions || "Follow safety protocols.",
            triggeredAt: new Date().toISOString(),
            triggeredBy: req.user.id
        };

        // 1. Write to Firebase RTDB for Production/Cloud Functions
        try {
            await rtdb.ref("emergency/active").set(payload);
            console.log("[RTDB] Emergency alert written");
        } catch (err) {
            console.warn("[RTDB] Failed to write emergency alert (might be in local dev without Firebase):", err.message);
        }

        // 2. Emit via Socket.IO for Local Development (if available)
        const io = req.app.get("io");
        if (io) {
            io.emit("emergency:alert", payload);
            console.log("[Socket] Emergency alert emitted");
        }

        return res.json({ ok: true, message: "Emergency broadcast sent", payload });
    } catch (e) {
        console.error("Failed to trigger emergency:", e);
        return res.status(500).json({ error: "Failed to trigger emergency" });
    }
};

