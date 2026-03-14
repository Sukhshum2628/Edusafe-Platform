const { GoogleGenerativeAI } = require("@google/generative-ai");
const axios = require('axios');
require("dotenv").config();

async function checkModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("❌ Error: GEMINI_API_KEY is missing in .env file");
    return;
  }

  console.log("Checking available Gemini models...");

  try {
    // We'll use a direct REST call to ensure we see exactly what the API returns
    // for the v1beta endpoint used by the SDK.
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );

    const models = response.data.models || [];
    const chatModels = models.filter(m => 
      m.supportedGenerationMethods && 
      m.supportedGenerationMethods.includes("generateContent")
    );

    if (chatModels.length === 0) {
      console.log("⚠️  No models found that support 'generateContent'.");
      console.log("Full list:", models.map(m => m.name));
    } else {
      console.log("\n✅ Available Models for generateContent:");
      chatModels.forEach(m => {
        console.log(`- ${m.name.replace('models/', '')}`);
        console.log(`  (Version: ${m.version}, Display Name: ${m.displayName})`);
      });
    }

  } catch (error) {
    console.error("❌ Error listing models:", error.response ? error.response.data : error.message);
  }
}

checkModels();
