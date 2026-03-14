const express = require("express");
const router = express.Router();
const drillController = require("../controllers/drillController");
const { authRequired, requireRole } = require("../middlewares/auth");

// Admin routes
router.post("/", authRequired, requireRole("admin"), drillController.createDrill);
router.get("/", authRequired, requireRole("admin"), drillController.listDrills);
router.get("/:id", authRequired, requireRole("admin"), drillController.getDrill);
router.put("/:id", authRequired, requireRole("admin"), drillController.updateDrill);
router.delete("/:id", authRequired, requireRole("admin"), drillController.deleteDrill);
router.post("/:id/publish", authRequired, requireRole("admin"), drillController.publishDrill);
router.post("/:id/assign", authRequired, requireRole("admin"), drillController.assignDrill);

// Drill Runs (Admin view)
router.get("/runs", authRequired, requireRole("admin"), drillController.listDrillRuns); // Note: path is relative to /api/admin/drills if mounted there, or /api/admin
// Wait, the original path was /api/admin/drill-runs. I'll stick to a clean structure in server.js
// If I mount this router at /api/admin/drills, then this would be /runs

module.exports = router;
