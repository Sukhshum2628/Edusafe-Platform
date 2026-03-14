const express = require("express");
const router = express.Router();
const drillController = require("../controllers/drillController");
const { authRequired, requireRole } = require("../middlewares/auth");

router.get("/drill-runs", authRequired, requireRole("admin"), drillController.listDrillRuns);
router.get("/drill-runs/:runId", authRequired, requireRole("admin"), drillController.getDrillRun);

const analyticsController = require("../controllers/analyticsController");
router.get("/analytics/heatmap", authRequired, requireRole("admin"), analyticsController.getRiskHeatmapData);

router.post("/emergency", authRequired, requireRole("admin"), drillController.triggerEmergency);

module.exports = router;
