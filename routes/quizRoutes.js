const express = require("express");
const router = express.Router();
const quizController = require("../controllers/quizController");
const { authRequired, requireRole } = require("../middlewares/auth");

// Student Routes

router.get("/quizzes/:id", authRequired, quizController.getQuiz);
router.post("/quizzes/:id/submit", authRequired, quizController.submitQuiz);

// Admin Routes
router.post("/admin/quizzes", authRequired, requireRole("admin"), quizController.createQuiz);
router.get("/admin/quizzes", authRequired, requireRole("admin"), quizController.listQuizzes);
router.get("/admin/quizzes/:id", authRequired, requireRole("admin"), quizController.getQuizAdmin);
router.put("/admin/quizzes/:id", authRequired, requireRole("admin"), quizController.updateQuiz);
router.delete("/admin/quizzes/:id", authRequired, requireRole("admin"), quizController.deleteQuiz);

module.exports = router;
