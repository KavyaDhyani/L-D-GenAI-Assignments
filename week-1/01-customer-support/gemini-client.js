// gemini-client.js — ONE reusable Gemini client for the whole app.
//
// check-connection.js and server.js both import from here, so the client is
// created once (not on every request) and the config lives in one place.

import "dotenv/config"; // loads the values from .env into process.env
import { GoogleGenAI } from "@google/genai";

// Fail fast if config is missing. We check that the key EXISTS but never
// print it (keys must not end up in logs or screenshots).
if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_MODEL) {
  throw new Error("GEMINI_API_KEY and GEMINI_MODEL must be set in .env (see .env.example)");
}

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
export const model = process.env.GEMINI_MODEL;
