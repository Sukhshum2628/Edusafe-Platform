const express = require("express");
const router = express.Router();
const moduleController = require("../controllers/moduleController");
const { authRequired, requireRole } = require("../middlewares/auth");

router.post("/", authRequired, requireRole("admin"), moduleController.createModule);
router.get("/", authRequired, requireRole("admin"), moduleController.listModules);
router.get("/:id", authRequired, requireRole("admin"), moduleController.getModule);
router.put("/:id", authRequired, requireRole("admin"), moduleController.updateModule);
router.delete("/:id", authRequired, requireRole("admin"), moduleController.deleteModule);
router.post("/:id/publish", authRequired, requireRole("admin"), moduleController.publishModule);

module.exports = router;
