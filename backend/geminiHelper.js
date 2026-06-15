const { GoogleGenAI } = require("@google/genai");
require('dotenv').config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Reusable function for your backend each time you want to ask Gemini a question
async function askGemini(prompt) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });
    return response.text;
  } catch (err) {
    console.error("Gemini API error:", err);
    throw err;
  }
}

module.exports = { askGemini };