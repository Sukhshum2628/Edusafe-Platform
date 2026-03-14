/*
  EduSafe Seeder (Expanded & Detailed)
  - Creates a default admin and student.
  - Adds multiple, elaborated drills for every disaster scenario.
  - Integration of AI Vision prompts for realistic training.
*/
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// ---- Models ----
const { Schema, model } = mongoose;

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["student", "teacher", "admin"], default: "student" },
  name: String,
  points: { type: Number, default: 0 },
  campusBounds: { northEast: { lat: Number, lng: Number }, southWest: { lat: Number, lng: Number } }
}, { timestamps: true });
const User = model("User", UserSchema);

const QuizSchema = new Schema({
  title: { type: String, required: true },
  questions: [{
    q: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true },
  }],
}, { timestamps: true });
const Quiz = model("Quiz", QuizSchema);

const ModuleSchema = new Schema({
  title: { type: String, required: true },
  hazardType: { type: String, enum: ["earthquake", "fire", "flood", "medical", "cyclone", "landslide", "tsunami"], required: true },
  content: { type: String, default: "" },
  published: { type: Boolean, default: false },
  quizId: { type: Schema.Types.ObjectId, ref: "Quiz", default: null },
}, { timestamps: true });
const Module = model("Module", ModuleSchema);

const DrillSchema = new Schema({
    name: { type: String, required: true },
    hazardType: { type: String, enum: ["earthquake", "fire", "flood", "medical", "cyclone", "landslide", "tsunami"], required: true },
    description: { type: String, default: "" },
    steps: [{
        id: { type: String, required: true },
        type: { type: String, enum: ["info", "question", "action", "delay", "branch"], required: true },
        verificationType: { type: String, enum: ["manual", "ai_vision", "geolocation"], default: "manual" },
        verificationPrompt: { type: String, default: "" },
        content: { type: Schema.Types.Mixed, default: {} }
    }],
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    musterPointZoneId: { type: Schema.Types.ObjectId, ref: 'Zone', default: null },
}, { timestamps: true });
const Drill = model("Drill", DrillSchema);

const ZoneSchema = new Schema({
    name: { type: String, required: true },
    type: { type: String, enum: ['muster_point', 'danger_zone'], required: true },
    center: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    radiusMeters: { type: Number, required: true, min: 1 },
}, { timestamps: true });
const Zone = model('Zone', ZoneSchema);

// ---- Main Seeder Function ----
async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    console.error("🔴 Missing MONGO_URI in .env file.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "edusafe" });
    console.log("✅ MongoDB connected for seeding.");

    console.log("- Clearing old data...");
    await User.deleteMany({});
    await Quiz.deleteMany({});
    await Module.deleteMany({});
    await Drill.deleteMany({});
    await Zone.deleteMany({});
    
    // 1. Users
    const adminPassHash = await bcrypt.hash("admin123", 10);
    const studentPassHash = await bcrypt.hash("student123", 10);
    await User.create({ email: "admin@test.com", passwordHash: adminPassHash, name: "Admin User", role: "admin" });
    await User.create({ email: "student@test.com", passwordHash: studentPassHash, name: "Student User", role: "student" });
    
    // 2. Zones
    const musterZone = await Zone.create({
      name: "Main Campus Field", type: "muster_point", center: { type: "Point", coordinates: [77.2090, 28.6139] }, radiusMeters: 100
    });

    // 3. Modules and Quizzes
    const eqQuiz = await Quiz.create({
      title: "Earthquake Survival Mastery",
      questions: [
        { q: "If indoors during shaking, what is your first action?", options: ["Run outside", "Drop, Cover, and Hold On", "Stand in a doorway"], correctIndex: 1 },
        { q: "After shaking stops, what is the biggest danger?", options: ["Aftershocks/debris", "Loud noises", "Dust"], correctIndex: 0 }
      ]
    });
    await Module.create({
      title: "Earthquake Preparedness",
      hazardType: "earthquake",
      content: "Drop, Cover, and Hold On is the most effective way to protect yourself.",
      quizId: eqQuiz._id,
      published: true
    });

    const fireQuiz = await Quiz.create({
        title: "Fire Safety Basics",
        questions: [
            { q: "What does PASS stand for?", options: ["Pull, Aim, Squeeze, Sweep", "Push, Aim, Squeeze, Sweep", "Pull, Arm, Shoot, Sweep"], correctIndex: 0 },
            { q: "Where is the primary muster point?", options: ["Cafeteria", "Main Campus Field", "Library"], correctIndex: 1 }
        ]
    });
    await Module.create({
        title: "Fire Safety Protocols",
        hazardType: "fire",
        content: "Know your exits. Use the PASS technique for extinguishers.",
        quizId: fireQuiz._id,
        published: true
    });

    // =========================================================================
    // EARTHQUAKE SCENARIOS
    // =========================================================================
    
    // Drill 1: Immediate Response (Drop, Cover, Hold)
    await Drill.create({
      name: "Earthquake: Immediate Response",
      hazardType: "earthquake",
      description: "Practice the Drop, Cover, and Hold On technique to protect yourself during ground shaking.",
      status: "published",
      steps: [
        { 
          id: "eq1_1", type: "info", 
          content: { title: "Scenario Begins", text: "You feel the ground shaking violently. Objects are falling from shelves. Do not run outside." } 
        },
        { 
          id: "eq1_2", type: "action", 
          content: { title: "DROP", text: "Drop to your hands and knees immediately. This prevents you from being knocked over." } 
        },
        { 
          id: "eq1_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a sturdy table or desk in the image?",
          content: { title: "COVER (Find Shelter)", text: "Look for a sturdy table or desk to crawl under. Take a photo of the table you would use for shelter." } 
        },
        { 
          id: "eq1_4", type: "action", 
          content: { title: "HOLD ON", text: "Simulate holding onto the table leg with one hand while protecting your head with the other. Hold for 60 seconds." } 
        }
      ]
    });

    // Drill 2: Post-Quake Damage Inspection
    await Drill.create({
      name: "Earthquake: Damage Inspection",
      hazardType: "earthquake",
      description: "After the shaking stops, assess the building for structural damage before evacuating.",
      status: "published",
      steps: [
        { id: "eq2_1", type: "info", content: { title: "Shaking Stops", text: "The shaking has stopped. Take a moment to look around. Be careful of broken glass." } },
        { 
          id: "eq2_2", type: "action", verificationType: "ai_vision", verificationPrompt: "Are there visible cracks in the wall or ceiling?",
          content: { title: "Inspect Walls", text: "Check the nearest wall for deep cracks. If you see major X-shaped cracks, evacuation is urgent. Take a photo of the wall condition." } 
        },
        { 
          id: "eq2_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a clear path to the exit without heavy debris?",
          content: { title: "Check Exit Path", text: "Ensure your path to the door is clear of heavy debris. Take a photo of the doorway." } 
        },
        { 
          id: "eq2_4", type: "action", 
          content: { title: "Evacuate", text: "Proceed to the designated muster point. Do not use elevators." } 
        }
      ]
    });

    // =========================================================================
    // FIRE SCENARIOS
    // =========================================================================

    // Drill 1: Fire Extinguisher Hunt
    await Drill.create({
      name: "Fire Safety: Equipment Check",
      hazardType: "fire",
      description: "Locate and verify the condition of fire safety equipment in your vicinity.",
      status: "published",
      steps: [
        { id: "fs1_1", type: "info", content: { title: "Emergency", text: "A small fire has started in a trash can. You need to find a fire extinguisher immediately." } },
        { 
          id: "fs1_2", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a fire extinguisher in the image?",
          content: { title: "Locate Extinguisher", text: "Find the nearest fire extinguisher. It should be mounted on a wall or in a cabinet. Take a photo of it." } 
        },
        { 
          id: "fs1_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Is the pressure gauge needle in the green zone?",
          content: { title: "Check Pressure", text: "Look closely at the gauge. The needle must be in the green zone. Take a close-up photo of the gauge." } 
        },
        { 
          id: "fs1_4", type: "action", 
          content: { title: "PASS Technique", text: "Simulate the motion: Pull the pin, Aim at base of fire, Squeeze handle, Sweep side to side." } 
        }
      ]
    });

    // Drill 2: Electrical Fire Response
    await Drill.create({
      name: "Fire: Electrical Hazard",
      hazardType: "fire",
      description: "How to respond to an electrical fire where water cannot be used.",
      status: "published",
      steps: [
        { id: "fe1_1", type: "info", content: { title: "Scenario", text: "You see sparks and smoke coming from a computer power strip." } },
        { 
          id: "fe1_2", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a power outlet or power strip in the image?",
          content: { title: "Identify Source", text: "Locate the power source. Do not touch the burning device. Take a photo of the power outlet/switch (from a safe distance)." } 
        },
        { id: "fe1_3", type: "info", content: { title: "CRITICAL WARNING", text: "NEVER use water on an electrical fire. It causes electrocution." } },
        { 
          id: "fe1_4", type: "action", 
          content: { title: "Cut Power", text: "If safe, switch off the main circuit breaker. If not, evacuate immediately." } 
        }
      ]
    });

    // =========================================================================
    // MEDICAL SCENARIOS
    // =========================================================================

    // Drill 1: First Aid Kit Readiness
    await Drill.create({
      name: "Medical: First Aid Kit Audit",
      hazardType: "medical",
      description: "Verify that you have access to a complete First Aid Kit.",
      status: "published",
      steps: [
        { id: "med1_1", type: "info", content: { title: "Preparation", text: "In an emergency, knowing where supplies are is vital." } },
        { 
          id: "med1_2", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a First Aid Kit or box in the image?",
          content: { title: "Find the Kit", text: "Locate your nearest First Aid Kit. Take a photo of the box/bag." } 
        },
        { 
          id: "med1_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Are there bandages or gauze in the image?",
          content: { title: "Check Bandages", text: "Open the kit. Find the bandages or gauze rolls. Take a photo to verify stock." } 
        },
        { 
          id: "med1_4", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there an antiseptic bottle or wipe in the image?",
          content: { title: "Check Antiseptic", text: "Find the antiseptic liquid or wipes (e.g., Dettol, Alcohol swabs). Take a photo." } 
        }
      ]
    });

    // Drill 2: Severe Bleeding Control
    await Drill.create({
      name: "Medical: Severe Bleeding",
      hazardType: "medical",
      description: "Learn how to apply pressure and use a tourniquet for severe bleeding.",
      status: "published",
      steps: [
        { id: "bld1_1", type: "info", content: { title: "Scenario", text: "A student has a deep cut on their arm and is bleeding heavily." } },
        { id: "bld1_2", type: "action", content: { title: "Apply Pressure", text: "Use a clean cloth or gauze. Press directly on the wound with both hands. Push hard." } },
        { 
          id: "bld1_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a cloth, belt, or tourniquet in the image?",
          content: { title: "Prepare Tourniquet", text: "If bleeding doesn't stop, find a tourniquet or a makeshift one (belt, tie, cloth). Take a photo of the item you will use." } 
        },
        { id: "bld1_4", type: "info", content: { title: "Apply Tourniquet", text: "Place it 2 inches above the wound. Tighten until bleeding stops. Mark the time." } }
      ]
    });

    // =========================================================================
    // FLOOD SCENARIOS
    // =========================================================================

    // Drill 1: Emergency Go-Bag Prep
    await Drill.create({
      name: "Flood: Go-Bag Preparation",
      hazardType: "flood",
      description: "Prepare a 'Go-Bag' for rapid evacuation during a flood warning.",
      status: "published",
      steps: [
        { id: "fld1_1", type: "info", content: { title: "Warning", text: "Flood waters are rising. You have 10 minutes to pack essential items." } },
        { 
          id: "fld1_2", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a water bottle in the image?",
          content: { title: "Pack Water", text: "Hydration is key. Find a water bottle and place it in your bag. Take a photo of the water bottle." } 
        },
        { 
          id: "fld1_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a flashlight in the image?",
          content: { title: "Pack Light", text: "Power might go out. Find a flashlight or headlamp. Take a photo of it." } 
        },
        { 
          id: "fld1_4", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a jacket or raincoat in the image?",
          content: { title: "Pack Warmth", text: "It will be cold and wet. Find a raincoat or warm jacket. Take a photo." } 
        }
      ]
    });

    console.log("✅ Seeding complete with 7 comprehensive drills!");
  } catch (error) {
    console.error("🔴 Error during seeding:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected.");
  }
}

seedDatabase();