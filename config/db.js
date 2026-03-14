const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
    if (process.env.NODE_ENV !== 'test') {
        try {
            await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "edusafe" });
            console.log("MongoDB connected");
        } catch (e) {
            console.error("MongoDB connection error", e);
            process.exit(1);
        }
    }
};

module.exports = connectDB;
