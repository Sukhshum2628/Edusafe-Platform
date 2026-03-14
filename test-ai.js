const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');
// axios is already imported at the top of the file if it exists, otherwise we keep the one below
// Actually, checking the previous file content, axios WAS imported. 
// I will remove this specific line to fix the SyntaxError.

const API_URL = 'http://localhost:5000/api';
const TEST_IMAGE_PATH = path.join(__dirname, 'test-image.jpg');
let imageGenerated = false;

// 100x100 White JPEG (Base64)
const VALID_JPEG_BASE64 = '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCABkAGQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqGhcWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooA//9k=';

function ensureImage() {
  if (fs.existsSync(TEST_IMAGE_PATH)) {
    console.log("   📸 Using existing 'test-image.jpg' found in directory.");
    return;
  }
  console.log("   🖼️  Generating local sample image (100x100 JPEG)...");
  fs.writeFileSync(TEST_IMAGE_PATH, Buffer.from(VALID_JPEG_BASE64, 'base64'));
  imageGenerated = true;
}

async function runTest() {
  try {
    console.log("--- EduSafe AI Feature Test ---\n");

    // 0. Ensure we have an image
    ensureImage();

    // 1. Auth as Admin
    console.log("1. Authenticating Admin...");
    let token;
    try {
        await axios.post(`${API_URL}/auth/register`, {
            email: "ai_tester@edusafe.com", 
            password: "password123", 
            name: "AI Tester", 
            role: "admin", 
            adminSetupKey: "edusafe_admin_2024"
        });
    } catch (e) { /* Ignore if exists */ }

    const login = await axios.post(`${API_URL}/auth/login`, { 
        email: "ai_tester@edusafe.com", 
        password: "password123" 
    });
    token = login.data.token;
    console.log("   ✅ Logged in.\n");

    // 2. Test Drill Generation (Intent-Based)
    console.log("2. Testing AI Drill Generation (Intents)...");
    const prompt = "A chemical spill in the chemistry lab";
    console.log(`   Prompt: "${prompt}"`);
    
    const genRes = await axios.post(`${API_URL}/admin/drills/generate`, {
        prompt,
        hazardType: "fire" // approximating chemical spill as fire/hazmat
    }, { headers: { Authorization: `Bearer ${token}` } });

    console.log("   ✅ Generation Success!");
    console.log(`   Drill Name: ${genRes.data.name}`);
    console.log(`   Steps Generated: ${genRes.data.steps.length}`);
    const firstStep = genRes.data.steps[0];
    console.log(`   First Step Verification: ${firstStep.verificationType} (Config: ${JSON.stringify(firstStep.verificationConfig)})`);
    console.log("");

    // 3. Create & Publish Drill
    console.log("3. Creating and Publishing Drill for Vision Test...");
    // Ensure the generated steps are used
    const createRes = await axios.post(`${API_URL}/admin/drills`, {
        name: genRes.data.name,
        description: genRes.data.description,
        hazardType: genRes.data.hazardType,
        steps: genRes.data.steps
    }, { headers: { Authorization: `Bearer ${token}` } });
    
    const drillId = createRes.data.id;
    await axios.post(`${API_URL}/admin/drills/${drillId}/publish`, {}, { headers: { Authorization: `Bearer ${token}` } });
    console.log("   ✅ Drill Published.\n");

    // 4. Start Drill Run
    console.log("4. Starting Drill Run...");
    const startRes = await axios.post(`${API_URL}/drills/${drillId}/start`, {}, { headers: { Authorization: `Bearer ${token}` } });
    const runId = startRes.data.runId;
    const stepId = startRes.data.step.id; // Get ID of the first step
    console.log(`   ✅ Run Started (ID: ${runId})\n`);

    // 5. Test AI Vision Verification
    console.log(`5. Testing AI Vision on Step "${stepId}"...`);
    console.log("   Sending sample image to Gemini...");
    
    const form = new FormData();
    form.append('image', fs.createReadStream(TEST_IMAGE_PATH));

    try {
        const verifyRes = await axios.post(`${API_URL}/runs/${runId}/step/${stepId}/verify`, form, {
            headers: {
                Authorization: `Bearer ${token}`,
                ...form.getHeaders()
            }
        });
        console.log("   ✅ API Response:", verifyRes.data);
        if (verifyRes.data.ok) {
            console.log("   🎉 SUCCESS: AI verified the image!");
        } else {
            console.log("   ⚠️  PARTIAL SUCCESS: AI processed image but rejected it (Expected for random image).");
        }
    } catch (error) {
        console.error("   ❌ Verification Failed:", error.response ? error.response.data : error.message);
    }

  } catch (err) {
    console.error("\n❌ Test Failed:", err.response ? err.response.data : err.message);
  } finally {
      if (imageGenerated && fs.existsSync(TEST_IMAGE_PATH)) fs.unlinkSync(TEST_IMAGE_PATH);
  }
}

runTest();
