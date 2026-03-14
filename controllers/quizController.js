const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");
const Module = require("../models/Module");
const User = require("../models/User");
const PointsTxn = require("../models/PointsTxn");
const UserBadge = require("../models/UserBadge");

async function awardPoints(userId, points, reason, ref) {
    if (!points || points === 0) return;
    await PointsTxn.create({ userId, points, reason, refType: ref?.type || "system", refId: ref?.id || null });
    await User.findByIdAndUpdate(userId, { $inc: { points } });
}

async function grantBadgeOnce(userId, code, name, description) {
    try {
        await UserBadge.create({ userId, code, name, description });
    } catch (e) {
        // Duplicate badge
    }
}

exports.createQuiz = async (req, res) => {
    try {
        const { title, questions } = req.body || {};
        if (!title || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ error: "title and questions[] are required" });
        }
        const quiz = await Quiz.create({ title, questions });
        return res.json({ ok: true, id: quiz._id.toString() });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Create quiz failed" });
    }
};

exports.listQuizzes = async (_req, res) => {
    try {
        const quizzes = await Quiz.find({}).sort({ createdAt: -1 }).lean();
        return res.json(quizzes);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "List quizzes failed" });
    }
};

exports.getQuizAdmin = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).lean();
        if (!quiz) return res.status(404).json({ error: "Quiz not found" });
        return res.json(quiz);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Fetch quiz failed" });
    }
};

exports.updateQuiz = async (req, res) => {
    try {
        const { title, questions } = req.body || {};
        const updatedQuiz = await Quiz.findByIdAndUpdate(req.params.id, { title, questions }, { new: true, runValidators: true });
        if (!updatedQuiz) return res.status(404).json({ error: "Quiz not found" });
        return res.json(updatedQuiz);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Update quiz failed" });
    }
};

exports.deleteQuiz = async (req, res) => {
    try {
        const deletedQuiz = await Quiz.findByIdAndDelete(req.params.id);
        if (!deletedQuiz) return res.status(404).json({ error: "Quiz not found" });
        await Module.updateMany({ quizId: deletedQuiz._id }, { $set: { quizId: null } });
        return res.json({ ok: true, id: deletedQuiz._id });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Delete quiz failed" });
    }
};

// Student API
exports.getQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).lean();
        if (!quiz) return res.status(404).json({ error: "Quiz not found" });
        const safe = {
            _id: quiz._id,
            title: quiz.title,
            questions: quiz.questions.map((q) => ({ q: q.q, options: q.options }))
        };
        return res.json(safe);
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Fetch quiz failed" });
    }
};

exports.submitQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).lean();
        if (!quiz) return res.status(404).json({ error: "Quiz not found" });
        const answers = Array.isArray(req.body?.answers) ? req.body.answers : [];
        const total = quiz.questions.length || 0;
        if (total === 0) return res.status(400).json({ error: "Quiz has no questions" });
        let correct = 0;
        for (let i = 0; i < total; i++) {
            const a = answers[i];
            if (typeof a === "number" && a === quiz.questions[i].correctIndex) correct++;
        }
        const score = Math.round((correct / total) * 100);
        const [priorQuizCount, priorOverallCount] = await Promise.all([
            Attempt.countDocuments({ userId: req.user.id, quizId: quiz._id }),
            Attempt.countDocuments({ userId: req.user.id })
        ]);
        const attempt = await Attempt.create({ userId: req.user.id, quizId: quiz._id, score, answers });
        let pointsToAward = 0;
        if (priorQuizCount === 0) pointsToAward += 20;
        if (score >= 80) pointsToAward += 30;
        const ref = { type: "quiz", id: quiz._id };
        if (pointsToAward > 0) await awardPoints(req.user.id, pointsToAward, "quiz_submission", ref);
        if (priorOverallCount === 0) await grantBadgeOnce(req.user.id, "first_quiz", "First Quiz", "Completed your first quiz.");
        if (score >= 80) await grantBadgeOnce(req.user.id, "quiz_ace", "Quiz Ace", "Scored 80% or higher on a quiz.");
        return res.json({ ok: true, score, attemptId: attempt._id.toString(), correct, total, awardedPoints: pointsToAward });
    } catch (e) {
        console.error(e);
        return res.status(500).json({ error: "Submit failed" });
    }
};
