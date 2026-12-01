// llm-client.js — ONE reusable LangChain chat model for the whole app.
//
// LangChain wraps the provider behind a common chat-model interface. Instead of
// ai.models.generateContent({ model, contents }) from 01, we call llm.invoke(input).

import "dotenv/config"; // loads the values from .env into process.env
import { ChatGoogle } from "@langchain/google";

// Fail fast if config is missing (we check the key exists, never print it).
if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
  throw new Error("GEMINI_API_KEY and GEMINI_MODEL must be set in .env (see .env.example)");
}

export const llm = new ChatGoogle({
  model: process.env.GEMINI_MODEL,
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.5,      // moderate: varied wording, fairly consistent scores
  maxOutputTokens: 2048, // room for all six sections, including the improved answer
  maxRetries: 2
});
