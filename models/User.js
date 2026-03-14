const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const UserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["student", "teacher", "admin"], default: "student" },
    name: String,
    points: { type: Number, default: 0 },
    campusBounds: {
      northEast: { lat: Number, lng: Number },
      southWest: { lat: Number, lng: Number }
    }
  },
  { timestamps: true }
);

module.exports = model("User", UserSchema);
