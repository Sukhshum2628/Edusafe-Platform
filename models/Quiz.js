const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const QuizSchema = new Schema(
    {
        title: { type: String, required: true },
        questions: [
            {
                q: { type: String, required: true },
                options: { type: [String], required: true },
                correctIndex: { type: Number, required: true }
            }
        ]
    },
    { timestamps: true }
);

module.exports = model("Quiz", QuizSchema);
