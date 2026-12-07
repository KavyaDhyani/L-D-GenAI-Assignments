// llm-client.js — ONE reusable LangChain chat model (same setup as assignments 02-04).

import "dotenv/config"; // loads the values from .env into process.env
import { ChatGoogle } from "@langchain/google";

// Fail fast if config is missing (we check the keys exist, never print them).
if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
  throw new Error("GEMINI_API_KEY and GEMINI_MODEL must be set in .env (see .env.example)");
}

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.2, // low: answers should stick closely to the tool results
  maxOutputTokens: 2048,
  maxRetries: 2
});
