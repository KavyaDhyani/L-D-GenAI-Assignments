// server.js — AI University Helpdesk Agent
// POST /helpdesk/chat  →  { "success": true, "response": "<answer>" }

import express from "express";
import { agent } from "./agent.js";

const app = express();
app.use(express.json()); // parses a JSON request body into req.body

const PORT = process.env.PORT || 3000;

// True only for real text: rejects undefined, non-strings (123, ["a"]) and "   ".
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

app.post("/helpdesk/chat", async (req, res) => {
  // `?? {}` protects us when the request has no JSON body at all.
  const { prompt } = req.body ?? {};

  // Reject a missing, blank or non-string prompt BEFORE any model call.
  if (!isNonEmptyString(prompt)) {
    return res.status(400).json({
      success: false,
      message: "prompt must be a non-empty string",
    });
  }

  try {
    // One agent run: the model may call the tool several times before answering.
    const result = await agent.invoke({
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const finalMessage = result.messages?.at(-1);

    // Ensure the last message is an AI message
    if (!finalMessage || finalMessage.type !== "ai") {
      return res.status(502).json({
        success: false,
        message: "Agent did not return a valid answer",
      });
    }

    // Extract and validate the final answer
    const finalText = finalMessage.text?.trim();

    if (!finalText) {
      return res.status(502).json({
        success: false,
        message: "Agent returned an empty response",
      });
    }

    // Send successful response
    return res.status(200).json({
      success: true,
      response: finalText,
    });
  } catch (error) {
    // Log the real error for us; send the client a generic message.
    console.error("Helpdesk agent failed:", error);

    return res.status(502).json({
      success: false,
      message: "Helpdesk service is temporarily unavailable",
    });
  }
});

app.listen(PORT, () => {
  console.log(`University helpdesk API running on http://localhost:${PORT}`);
});
