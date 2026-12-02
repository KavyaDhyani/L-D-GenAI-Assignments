// check-tool.js — test the lookup and the tool WITHOUT any AI (brief: Steps 2 and 4)
// Run it with: npm run check
// No API call happens here, so it's free and instant.

import { getUniversityInformation, universityInfoTool } from "./helpdesk-tool.js";

async function main() {
  // Part A — Test the plain lookup function
  console.log("\n--- Part A: Plain function tests ---");

  console.log("Existing topic:", getUniversityInformation("library"));

  console.log(
    "Messy input:",
    getUniversityInformation("  LIBRARY ")
  );

  console.log(
    "Unknown topic:",
    getUniversityInformation("hostel")
  );

  // Part B — Test the LangChain tool
  console.log("\n--- Part B: Tool tests ---");

  try {
    const response = await universityInfoTool.invoke({
      topic: "fees"
    });

    console.log("Valid topic:", response);
  } catch (error) {
    console.error("Valid topic error:", error.message);
  }

  try {
    const response = await universityInfoTool.invoke({
      topic: "wifi"
    });

    console.log("Unknown topic:", response);
  } catch (error) {
    console.error("Unknown topic error:", error.message);
  }

  // Invalid type — Zod should reject this before the callback executes
  try {
    const response = await universityInfoTool.invoke({
      topic: 123
    });

    console.log("Invalid type:", response);
  } catch (error) {
    console.error("Invalid type rejected:", error.message);
  }
}

main();
