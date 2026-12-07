// server.js — AI Shopping Advisor and Market Comparison Agent
// POST /shopping/chat  →  { "success": true, "response": "<answer>" }

import express from "express";
import { agent } from "./agent.js";
import { logToolCalls } from "./product-tools.js";

const app = express();
app.use(express.json()); // parses a JSON request body into req.body

const PORT = process.env.PORT || 3000;

// True only for real text: rejects undefined, non-strings (123, ["a"]) and "   ".
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

app.post("/shopping/chat", async (req, res) => {
  // `?? {}` protects us when the request has no JSON body at all.
  const { prompt } = req.body ?? {};

  // Reject a missing, blank or non-string prompt BEFORE any model call.
  if (!isNonEmptyString(prompt)) {
    return res.status(400).json({ success: false, message: "prompt must be a non-empty string" });
  }

  try {
    // One agent run: the model may call several tools (store and web) before answering.
    const result = await agent.invoke({ messages: [{ role: "user", content: prompt }] });
    logToolCalls(result.messages);

    // Use the last message only if it is the model's answer (not a tool result).
    const finalMessage = result.messages?.at(-1);
    const finalText = finalMessage?.type === "ai" ? finalMessage.text.trim() : "";

    if (!finalText) {
      return res.status(502).json({ success: false, message: "Agent returned an empty response" });
    }

    // Only the final text goes back: never the raw message history.
    return res.status(200).json({ success: true, response: finalText });
  } catch (error) {
    // Log the real error for us; send the client a generic message.
    console.error("Shopping advisor failed:", error);
    return res.status(502).json({ success: false, message: "Shopping advisor is temporarily unavailable" });
  }
});

app.listen(PORT, () => {
  console.log(`Shopping advisor API running on http://localhost:${PORT}`);
});
