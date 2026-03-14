const mongoose = require('mongoose');
require('dotenv').config();

const { Schema, model } = mongoose;

// Define Schemas exactly as in server.js to ensure compatibility
const StepSchema = new Schema({
    id: { type: String, required: true },
    type: { type: String, required: true },
    verificationType: { type: String, enum: ["manual", "ai_vision", "geolocation", "timer", "motion", "displacement", "audit_photo"], default: "manual" },
    verificationConfig: {
      minDuration: { type: Number, default: 0 },
      minDistanceMeters: { type: Number, default: 0 },
      motionThreshold: { type: Number, default: 0 },
      challengeText: { type: Boolean, default: false }
    },
    verificationPrompt: { type: String, default: "" },
    content: { type: Schema.Types.Mixed, default: {} },
    jump: { type: Schema.Types.Mixed, default: null },
    durationSec: { type: Number, default: 0 },
    notify: { type: Boolean, default: false }
}, { _id: false });

const DrillSchema = new Schema({
    name: { type: String, required: true },
    description: { type: String, default: "" },
    hazardType: { type: String, required: true },
    steps: { type: [StepSchema], default: [] },
    status: { type: String, default: "draft" },
    musterPointZoneId: { type: Schema.Types.ObjectId, ref: 'Zone', default: null },
}, { timestamps: true });

const Drill = model("Drill", DrillSchema);

async function refineDrills() {
    if (!process.env.MONGO_URI) {
        console.error("❌ MONGO_URI missing.");
        process.exit(1);
    }

    try {
        await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "edusafe" });
        console.log("✅ MongoDB Connected.");

        const drills = await Drill.find({});
        console.log(`🔎 Analyzing ${drills.length} drills...`);

        for (const drill of drills) {
            let modified = false;
            console.log(`\nProcessing: ${drill.name} (${drill.hazardType})`);

            for (const step of drill.steps) {
                // Skip non-action steps (info, delay, etc.)
                if (step.type !== 'action') continue;

                const originalType = step.verificationType;
                const title = (step.content.title || "").toLowerCase();
                const text = (step.content.text || "").toLowerCase();

                // --- 1. AI VISION Logic ---
                // Visual inspection tasks
                if (
                    (title.includes('locate') || title.includes('find') || title.includes('inspect') || title.includes('check')) &&
                    (text.includes('photo') || text.includes('image') || text.includes('camera'))
                ) {
                    if (step.verificationType !== 'ai_vision') {
                        step.verificationType = 'ai_vision';
                        // Keep existing prompt if set, otherwise set default
                        if (!step.verificationPrompt) {
                             if (text.includes('extinguisher')) step.verificationPrompt = "Is there a fire extinguisher in the image?";
                             else if (text.includes('gauge')) step.verificationPrompt = "Is the pressure gauge needle in the green zone?";
                             else if (text.includes('crack')) step.verificationPrompt = "Are there visible cracks in the wall or ceiling?";
                             else if (text.includes('outlet')) step.verificationPrompt = "Is there a power outlet or power strip in the image?";
                             else if (text.includes('kit')) step.verificationPrompt = "Is there a First Aid Kit in the image?";
                             else if (text.includes('bottle')) step.verificationPrompt = "Is there a water bottle in the image?";
                             else step.verificationPrompt = "Does the image show the required item?";
                        }
                        modified = true;
                        console.log(`   👉 Step '${step.id}': Upgraded to AI_VISION`);
                    }
                }

                // --- 2. MOTION / ACCELEROMETER Logic ---
                // Physical actions: Drop, PASS technique (motion)
                else if (title.includes('drop') || title.includes('pass technique')) {
                    if (step.verificationType !== 'motion') {
                        step.verificationType = 'motion';
                        step.verificationConfig.motionThreshold = 1.5; // Moderate shake/drop
                        step.verificationConfig.minDuration = 2;
                        modified = true;
                        console.log(`   👉 Step '${step.id}': Upgraded to MOTION`);
                    }
                }

                // --- 3. DISPLACEMENT / GPS Logic ---
                // Moving to a new location
                else if (title.includes('evacuate') || title.includes('proceed to') || text.includes('muster point')) {
                    if (step.verificationType !== 'displacement') {
                        step.verificationType = 'displacement';
                        step.verificationConfig.minDistanceMeters = 20; // Reasonable indoor/campus distance
                        modified = true;
                        console.log(`   👉 Step '${step.id}': Upgraded to DISPLACEMENT`);
                    }
                }

                // --- 4. STILLNESS / DURATION Logic ---
                // "Hold On" or "Wait"
                else if (title.includes('hold on') || title.includes('wait')) {
                    // Since 'stillness' is not in Schema enum, we use 'manual' + minDuration
                    // The backend checks for stillness (low G-force) in 'manual' mode if sensors are active.
                    // Or we could use 'timer' if we strictly just want time.
                    // User requested "stillness + duration".
                    // Best fit within schema: 'manual' with Duration config.
                    
                    if (step.verificationType !== 'manual' || step.verificationConfig.minDuration < 10) {
                        step.verificationType = 'manual';
                        step.verificationConfig.minDuration = 60; // Standard Drop & Cover time
                        modified = true;
                        console.log(`   👉 Step '${step.id}': Upgraded to MANUAL (Duration 60s)`);
                    }
                }
            }

            if (modified) {
                drill.markModified('steps');
                await drill.save();
                console.log(`   ✅ Saved updates for "${drill.name}"`);
            } else {
                console.log(`   - No changes needed.`);
            }
        }

    } catch (error) {
        console.error("❌ Refinement failed:", error);
    } finally {
        await mongoose.disconnect();
        console.log("🔌 Disconnected.");
    }
}

refineDrills();
