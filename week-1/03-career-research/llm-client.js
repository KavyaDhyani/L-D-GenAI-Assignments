// llm-client.js — ONE reusable LangChain chat model (same setup as assignment 02).

import "dotenv/config"; // loads the values from .env into process.env
import { ChatGoogle } from "@langchain/google";

// Fail fast if config is missing (we check the keys exist, never print them).
if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL || !process.env.TAVILY_API_KEY) {
  throw new Error("GEMINI_API_KEY, GEMINI_MODEL and TAVILY_API_KEY must be set in .env (see .env.example)");
}

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.5,
  maxOutputTokens: 4096, // raised from 2048 in 02: six sections plus a four-week roadmap is long
  maxRetries: 2
});
