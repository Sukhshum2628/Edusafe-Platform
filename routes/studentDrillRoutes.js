const express = require("express");
const router = express.Router();
const studentDrillController = require("../controllers/studentDrillController");
const { authRequired } = require("../middlewares/auth");
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

// Mounted at /api
router.get("/drills/published", authRequired, studentDrillController.getPublishedDrills);
router.post("/drills/:id/start", authRequired, studentDrillController.startDrill);
router.post("/runs/:runId/verify-location", authRequired, studentDrillController.verifyLocation);
router.post("/runs/:runId/step/:stepId/complete", authRequired, studentDrillController.completeStep);
router.post("/runs/:runId/step/:stepId/verify-action", authRequired, studentDrillController.verifyStepAction);

router.post("/runs/:runId/step/:stepId/verify", authRequired, upload.single('image'), studentDrillController.verifyStepAI);

router.post("/runs/:runId/location", authRequired, studentDrillController.updateLocation);

module.exports = router;
