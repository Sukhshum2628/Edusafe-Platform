
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function test() {
  try {
    // 1. Login as student
    console.log("Logging in...");
    const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
      email: "student@test.com",
      password: "student123"
    });
    const token = loginRes.data.token;
    console.log("Login successful. Token acquired.");

    // 2. Get published drills
    console.log("Fetching drills...");
    const drillsRes = await axios.get(`${BASE_URL}/drills/published`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const drills = drillsRes.data;
    console.log(`Found ${drills.length} drills.`);

    if (drills.length === 0) {
      console.log("❌ No drills found. Seed data might be missing or not published.");
      return;
    }

    const firstDrill = drills[0];
    console.log(`Attempting to start drill: ${firstDrill.name} (ID: ${firstDrill._id})`);
    console.log(`Drill has ${firstDrill.steps.length} steps.`);

    // 3. Start drill
    const startRes = await axios.post(`${BASE_URL}/drills/${firstDrill._id}/start`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("Start response:", JSON.stringify(startRes.data, null, 2));

    if (!startRes.data.step) {
      console.log("❌ ERROR: 'step' is null in response!");
    } else {
      console.log("✅ SUCCESS: Drill started with a valid step.");
    }

  } catch (e) {
    console.error("Error:", e.response ? e.response.data : e.message);
  }
}

test();
