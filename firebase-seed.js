/**
 * EduSafe Firebase Seeder
 * Populates Firestore and Firebase Authentication with initial data.
 * Requires serviceAccountKey.json in the project root.
 */
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://edusafe-613b7-default-rtdb.firebaseio.com"
});

const db = admin.firestore();
const auth = admin.auth();

async function seed() {
  console.log('🚀 Starting Firebase Seeding...');

  // 1. Create Users in Auth and Firestore
  const users = [
    { email: 'admin@test.com', password: 'admin123', name: 'Admin User', role: 'admin' },
    { email: 'student@test.com', password: 'student123', name: 'Student User', role: 'student' }
  ];

  for (const u of users) {
    try {
      console.log(`- Creating user: ${u.email}`);
      const userRecord = await auth.createUser({
        email: u.email,
        password: u.password,
        displayName: u.name
      });

      await db.collection('users').doc(userRecord.uid).set({
        email: u.email,
        name: u.name,
        role: u.role,
        points: 0,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (e) {
      if (e.code === 'auth/email-already-exists') {
        console.log(`  (User ${u.email} already exists)`);
      } else {
        console.error(`  Error creating ${u.email}:`, e.message);
      }
    }
  }

  // 2. Seed Zones
  console.log('- Seeding Zones...');
  const zoneRef = await db.collection('zones').add({
    name: "Main Campus Field",
    type: "muster_point",
    center: { lat: 28.6139, lng: 77.2090 },
    radiusMeters: 100
  });

  // 3. Seed Quizzes
  console.log('- Seeding Quizzes...');
  // Earthquake Quiz
  const quiz1Ref = await db.collection('quizzes').add({
    title: "Earthquake Survival Mastery",
    questions: [
      { q: "If indoors during shaking, what is your first action?", options: ["Run outside", "Drop, Cover, and Hold On", "Stand in a doorway"], correctAnswer: 1 },
      { q: "After shaking stops, what is the biggest danger?", options: ["Aftershocks/debris", "Loud noises", "Dust"], correctAnswer: 0 }
    ],
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  // Fire Quiz
  const quiz2Ref = await db.collection('quizzes').add({
    title: "Fire Safety & Evacuation",
    questions: [
      { q: "What should you do if your clothes catch fire?", options: ["Run fast", "Stop, Drop, and Roll", "Wave your arms"], correctAnswer: 1 },
      { q: "When escaping a fire, how should you move?", options: ["Stay low to the ground", "Run upright rapidly", "Jump out windows"], correctAnswer: 0 },
      { q: "Should you use an elevator during a fire evacuation?", options: ["Yes, it's faster", "No, always use stairs", "Only if it's empty"], correctAnswer: 1 }
    ],
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  // Weather Quiz
  const quiz3Ref = await db.collection('quizzes').add({
    title: "Severe Weather Protocols",
    questions: [
      { q: "During a tornado warning, where is the safest place?", options: ["Next to a window", "In a car", "Interior room on the lowest floor"], correctAnswer: 2 },
      { q: "What is the difference between a watch and a warning?", options: ["Watch means conditions are possible; Warning means it is happening or imminent.", "Warning is possible; Watch is happening.", "They mean the same thing."], correctAnswer: 0 }
    ],
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  // 4. Seed Modules
  console.log('- Seeding Modules...');
  await db.collection('modules').add({
    title: "Earthquake Preparedness",
    hazardType: "earthquake",
    content: "Drop, Cover, and Hold On is the most effective way to protect yourself during an earthquake. If you are inside, stay inside. If you are outside, stay outside.",
    quizId: quiz1Ref.id,
    published: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('modules').add({
    title: "Fire Evacuation Basics",
    hazardType: "fire",
    content: "Knowing your evacuation routes is critical. Always check doors for heat before opening them. Once outside, proceed immediately to the designated muster point and do not re-enter the building.",
    quizId: quiz2Ref.id,
    published: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('modules').add({
    title: "Tornado & Severe Weather Safety",
    hazardType: "weather",
    content: "In the event of a tornado, put as many walls between you and the outside as possible. Avoid windows, doors, and outside walls. Protect your head and neck with your arms, a mattress, or blankets.",
    quizId: quiz3Ref.id,
    published: true,
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  // 5. Seed Drills
  console.log('- Seeding Drills...');
  await db.collection('drills').add({
    name: "Earthquake: Immediate Response",
    hazardType: "earthquake",
    description: "Practice the Drop, Cover, and Hold On technique.",
    status: "published",
    musterPointZoneId: zoneRef.id,
    steps: [
      { 
        id: "eq1_1", type: "info", 
        content: { title: "Scenario Begins", text: "You feel the ground shaking violently." } 
      },
      { 
        id: "eq1_2", type: "action", 
        content: { title: "DROP", text: "Drop to your hands and knees immediately." } 
      },
      { 
        id: "eq1_3", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a sturdy table in the image?",
        content: { title: "COVER", text: "Take a photo of a sturdy table you would hide under." } 
      }
    ],
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('drills').add({
    name: "Fire Evacuation Drill",
    hazardType: "fire",
    description: "Evacuate the building and assemble at the designated muster point.",
    status: "published",
    musterPointZoneId: zoneRef.id,
    steps: [
      { 
        id: "fire_1", type: "info", 
        content: { title: "Fire Alarm", text: "The fire alarm is sounding. Remain calm." } 
      },
      { 
        id: "fire_2", type: "action", verificationType: "ai_vision", verificationPrompt: "Is there a clear exit sign or door?",
        content: { title: "Locate Exit", text: "Quickly locate and take a photo of the nearest exit route." } 
      },
      { 
        id: "fire_3", type: "action", verificationType: "gps",
        content: { title: "Evacuate", text: "Proceed to the Main Campus Field Muster Point." } 
      }
    ],
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  await db.collection('drills').add({
    name: "Severe Weather Shelter-in-Place",
    hazardType: "weather",
    description: "Quickly move to an interior, windowless area during a severe storm warning.",
    status: "published",
    musterPointZoneId: zoneRef.id,
    steps: [
      { 
        id: "weather_1", type: "info", 
        content: { title: "Tornado Warning", text: "A severe weather warning has been issued for your area." } 
      },
      { 
        id: "weather_2", type: "action", verificationType: "sensor_stillness",
        content: { title: "Shelter", text: "Move to an interior corridor and hold perfectly still for 15 seconds to simulate taking cover." } 
      }
    ],
    createdAt: admin.firestore.FieldValue.serverTimestamp()
  });

  console.log('✅ Seeding Complete!');
  process.exit(0);
}

seed().catch(err => {
  console.error('🔴 Seeding Failed:', err);
  process.exit(1);
});
