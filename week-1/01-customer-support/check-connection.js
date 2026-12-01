// check-connection.js — one harmless prompt to confirm the API key and model work.
// Run it with: npm run check

import { ai, model } from "./gemini-client.js";

async function main() {
  try {
    const prompt = "Hello how are you?";
    const result = await ai.models.generateContent({ model, contents: prompt });

    console.log(result.text);
  } catch (error) {
    console.error("Gemini check failed:", error.message);
  }
}

main();
