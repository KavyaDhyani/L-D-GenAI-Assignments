// server.js — AI Career Research Assistant
// POST /career/analyze  →  { "success": true, "response": "<research + roadmap>" }

import express from "express";
import { agent, logToolCalls } from "./agent.js";

const app = express();
app.use(express.json()); // parses a JSON request body into req.body

const PORT = process.env.PORT || 3000;

// True only for real text: rejects undefined, non-strings (123, ["a"]) and "   ".
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

// The student's profile as the user message. The profile sits inside
// <student_profile> markers so it is clearly data; an empty skills list is
// written out as a beginner instead of an empty line.
function buildUserMessage({
  targetRole,
  currentSkills,
  experienceLevel,
  location,
}) {
  const skills =
    currentSkills.length > 0 ? currentSkills.join(", ") : "None yet (Beginner)";

  return `
<student_profile>

Target Role: ${targetRole}

Current Skills: ${skills}

Experience Level: ${experienceLevel}

Target Location: ${location}

</student_profile>

Based on the above student profile:

1. Research current industry requirements for the target role in the specified location and experience level.
2. Compare the researched requirements with the student's existing skills.
3. Identify skill gaps and prioritize them.
4. Create a practical four-week learning roadmap.
5. Recommend relevant projects.

Follow your system instructions and provide the final answer using all six required sections.
`;
}

app.post("/career/analyze", async (req, res) => {
  // `?? {}` protects us when the request has no JSON body at all.
  const body = req.body ?? {};
  const { targetRole, currentSkills, experienceLevel, location } = body;

  // Validate BEFORE invoking the agent, so invalid input never costs an API call.
  // An empty skills array is allowed: [].every(...) is true.
  const requiredTextFields = ["targetRole", "experienceLevel", "location"];

  for (const field of requiredTextFields) {
    if (!isNonEmptyString(body[field])) {
      return res.status(400).json({
        success: false,
        message: `${field} must be a non-empty string`,
      });
    }
  }

  if (!Array.isArray(currentSkills) || !currentSkills.every(isNonEmptyString)) {
    return res.status(400).json({
      success: false,
      message: "currentSkills must be an array of non-empty strings",
    });
  }

  try {
    const result = await agent.invoke({
      messages: [
        {
          role: "user",
          content: buildUserMessage({
            targetRole,
            currentSkills,
            experienceLevel,
            location,
          }),
        },
      ],
    });

    // Log actual tool calls
    logToolCalls(result.messages);

    // Extract the final message. It must be the model's answer (type "ai"):
    // if the run ended on a tool message, its text would be raw web results,
    // which must never be sent to the client.
    const finalMessage = result.messages?.at(-1);

    const finalText = finalMessage?.type === "ai" ? finalMessage.text.trim() : "";

    if (!finalText) {
      return res.status(502).json({
        success: false,
        message: "Agent returned an empty response",
      });
    }

    // Return only the final answer text, never result.messages
    return res.status(200).json({
      success: true,
      response: finalText,
    });
  } catch (error) {
    console.error("Career analysis failed:", error);

    return res.status(502).json({
      success: false,
      message: "Career analysis failed. Please try again later.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Career research API running on http://localhost:${PORT}`);
});
