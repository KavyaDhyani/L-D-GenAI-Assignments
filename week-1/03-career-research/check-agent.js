// check-agent.js — run the agent once and print what it returns: the message
// sequence (human → ai tool call → tool result → ai answer), the tool calls,
// and the final answer.
// Run it with: npm run check

import { agent, logToolCalls } from "./agent.js";

async function main() {
  try {
    const prompt =
      "If i want to prepare as an ML Engineer Intern, what kind of projects should i make?";

    // 1. Invoke the agent: the input is message state, not a plain string
    const response = await agent.invoke({
      messages : [
        {
            role: "user",
            content: prompt,
        }
      ]
    });

    // 2. Print the message sequence
    console.log("\n========== MESSAGE SEQUENCE ==========");

    response.messages.forEach((message, index) => {
      console.log(`Message ${index + 1}: ${message.type}`);
    });

    // 3. Log tool calls
    console.log("\n========== TOOL CALLS ==========");
    logToolCalls(response.messages);

    // 4. Print the final answer
    console.log("\n========== FINAL ANSWER ==========");

    const finalMessage = response.messages.at(-1);

    console.log(finalMessage.text);
  } catch (error) {
    console.error("Agent execution failed:", error);
  }
}

main();
