// helpdesk-tool.js — a normal JavaScript lookup, then the same lookup wrapped as
// a LangChain tool the agent can call (brief: Steps 2-3).
//
// The model never runs this code itself: it only sees the tool's name,
// description and schema, and LangChain runs the function on the server when
// the model asks for it.

import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { universityInformation } from "./university-data.js";

// Plain lookup, no AI. Trim + lowercase so "  LIBRARY " matches "library".
// Exact match on purpose: the agent's instructions list the exact topic names.
// An unknown topic is not an error, just a not-found result with the same shape.
export function getUniversityInformation(topic) {
  const normalisedTopic = topic.trim().toLowerCase()
  const result = universityInformation.find(
    item => item.topic.toLowerCase() === normalisedTopic
  )

  if(result){
    return{
      found : true,
      topic : result.topic,
      information : result.information
    }
  
  }

  return{
    found : false,
    topic : normalisedTopic,
    information : `No information found on ${normalisedTopic}`
  }

}

// The same lookup as a LangChain tool. Zod checks the input TYPE (topic must be
// a string) before the function runs; whether the topic EXISTS is the lookup's
// job. The log line runs only when the tool really executes.
export const universityInfoTool = tool(
  async ({ topic }) => {

    console.log(`[TOOL EXECUTED] Searching university information: ${topic}`);

    const result = getUniversityInformation(topic);

    return JSON.stringify(result);
  },
  {
    name: "get_university_information",

    description:
      "Retrieves official university information about a specific topic. Use this tool whenever a user asks about university-related information. Only search for topics available in the university information database.",

    schema: z.object({
      // Built from the data itself, so the listed topics can never drift from it.
      topic: z.string().describe(
        `The exact university information topic to look up. One of: ${universityInformation.map(item => item.topic).join(", ")}.`
      )
    })
  }
);
