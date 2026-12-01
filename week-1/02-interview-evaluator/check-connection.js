// check-connection.js — one test invoke to confirm the API key and model work.
// Run it with: npm run check

import { llm } from "./llm-client.js";

async function main() {
  try {
    const prompt = "Hello how are you?";
    const result = await llm.invoke(prompt); // an AIMessage object, not a string

    // .text always gives a plain string; .content can be an array of blocks.
    console.log(result.text);
  } catch (error) {
    console.error("Model check failed:", error.message);
  }
}

main();
