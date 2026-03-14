const mongoose = require('mongoose');
require('dotenv').config();

const { Schema, model } = mongoose;

// Minimal Schema Definitions for Maintenance
const DrillSchema = new Schema({
    name: { type: String, required: true },
    hazardType: { type: String },
    steps: [{
        id: String,
        type: String,
        verificationType: { type: String, default: "manual" },
        verificationPrompt: { type: String, default: "" },
        content: Schema.Types.Mixed
    }],
}, { timestamps: true });
const Drill = model("Drill", DrillSchema);

async function runMaintenance() {
    if (!process.env.MONGO_URI) {
        console.error("❌ MONGO_URI missing in .env");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "edusafe" });
        console.log("✅ MongoDB Connected.");

        // 1. Deduplicate "Chemical Spill Drill"
        console.log("\n🧹 Checking for duplicate 'Chemical Spill' drills...");
        const chemicalDrills = await Drill.find({ name: { $regex: /Chemical Spill/i } }).sort({ createdAt: -1 });

        if (chemicalDrills.length > 1) {
            console.log(`   Found ${chemicalDrills.length} copies. Keeping the most recent one.`);
            const [latest, ...duplicates] = chemicalDrills;
            const duplicateIds = duplicates.map(d => d._id);
            
            const deleteRes = await Drill.deleteMany({ _id: { $in: duplicateIds } });
            console.log(`   ✅ Deleted ${deleteRes.deletedCount} duplicates.`);
            console.log(`   Ref: Kept drill ID ${latest._id}`);
        } else {
            console.log("   No duplicates found.");
        }

        // 2. Upgrade Existing Drills to use AI Vision
        console.log("\n🚀 Upgrading existing drills to AI Vision...");
        const allDrills = await Drill.find({});
        let upgradeCount = 0;

        for (const drill of allDrills) {
            let modified = false;

            // Strategy: Map common keywords in step titles/text to AI prompts
            // Only upgrade if currently 'manual'
            if (!drill.steps || !Array.isArray(drill.steps)) continue;

            for (const step of drill.steps) {
                if (step.type === 'action' && step.verificationType === 'manual') {
                    const text = JSON.stringify(step.content).toLowerCase();
                    
                    if (drill.hazardType === 'fire' && (text.includes('extinguisher') || text.includes('fire'))) {
                        step.verificationType = 'ai_vision';
                        step.verificationPrompt = "Is there a fire extinguisher in the image?";
                        modified = true;
                    } 
                    else if (drill.hazardType === 'earthquake' && (text.includes('cover') || text.includes('table') || text.includes('desk'))) {
                        step.verificationType = 'ai_vision';
                        step.verificationPrompt = "Is there a sturdy table or desk in the image?";
                        modified = true;
                    }
                    else if (drill.hazardType === 'medical' && (text.includes('kit') || text.includes('aid'))) {
                        step.verificationType = 'ai_vision';
                        step.verificationPrompt = "Is there a First Aid Kit in the image?";
                        modified = true;
                    }
                    else if (text.includes('evacuate') || text.includes('exit')) {
                         step.verificationType = 'ai_vision';
                         step.verificationPrompt = "Is there a clear exit path or exit sign in the image?";
                         modified = true;
                    }
                }
            }

            if (modified) {
                // Mongoose doesn't auto-detect changes in mixed/nested arrays easily sometimes, so we markModified
                drill.markModified('steps');
                await drill.save();
                console.log(`   ✨ Upgraded drill: "${drill.name}"`);
                upgradeCount++;
            }
        }

        if (upgradeCount === 0) {
            console.log("   All drills are already up-to-date or no matches found.");
        } else {
            console.log(`   ✅ Upgraded ${upgradeCount} drills.`);
        }

    } catch (error) {
        console.error("❌ Maintenance failed:", error);
    } finally {
        await mongoose.disconnect();
        console.log("\n🔌 Disconnected.");
    }
}

runMaintenance();
