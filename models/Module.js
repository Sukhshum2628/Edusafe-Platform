const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const ModuleSchema = new Schema(
    {
        title: { type: String, required: true },
        hazardType: { type: String, enum: ["earthquake", "fire", "flood", "medical", "cyclone", "landslide", "tsunami"], required: true },
        content: { type: String, default: "" }, // markdown or simple HTML
        published: { type: Boolean, default: false },
        quizId: { type: Schema.Types.ObjectId, ref: "Quiz", default: null }
    },
    { timestamps: true }
);

module.exports = model("Module", ModuleSchema);
