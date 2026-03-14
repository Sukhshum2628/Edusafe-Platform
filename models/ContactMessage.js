const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const ContactMessageSchema = new Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true },
        subject: { type: String, default: 'No Subject' },
        message: { type: String, required: true }
    },
    { timestamps: true }
);

module.exports = model("ContactMessage", ContactMessageSchema);
