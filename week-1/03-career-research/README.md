# Assignment 03 — AI Career Research Assistant

An Express backend with a LangChain agent (`createAgent`) that uses Tavily web search to research current job requirements for a target role and location, compares them with a student's skills, and returns a four-week learning roadmap with project ideas and the source URLs it actually retrieved.

## Setup

```bash
npm install
cp .env.example .env   # then put your real Gemini and Tavily keys in .env
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini API key (never commit it) |
| `GEMINI_MODEL` | Model id, e.g. `gemini-3.5-flash-lite` |
| `TAVILY_API_KEY` | Tavily search API key (never commit it) |
| `PORT` | Optional, defaults to 3000 |

## Run

```bash
npm run check   # run the agent once and print its message sequence
npm start       # start the API
npm run dev     # start with auto-restart on file changes
```

An agent request searches the web and writes a long answer, so expect 10-30 seconds per request.

## Endpoint

### `POST /career/analyze`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `targetRole` | string | required, not blank |
| `currentSkills` | array of strings | required; every item a non-empty string; an empty array is allowed (beginner) |
| `experienceLevel` | string | required, not blank |
| `location` | string | required, not blank |

Responses:

| Status | When | Body |
| --- | --- | --- |
| 200 | Analysis generated | `{ "success": true, "response": "1. Current market requirements ..." }` |
| 400 | Missing or invalid field | `{ "success": false, "message": "<what is wrong>" }` |
| 502 | Agent or model failed, or returned no text | `{ "success": false, "message": "AI service failed, please try again" }` |

The response contains: current market requirements from search, existing strengths, skill gaps and priorities, a four-week roadmap, project recommendations, and the source URLs retrieved by search.

Example:

```bash
curl -X POST http://localhost:3000/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}'
```

## Test requests

| # | Scenario | Body | Expected |
| --- | --- | --- | --- |
| 1 | Frontend role, React skills | `{"targetRole":"Frontend Developer","currentSkills":["HTML","CSS","JavaScript","React"],"experienceLevel":"Fresher","location":"India"}` | 200, frontend-specific roadmap |
| 2 | Backend role, Node.js skills | `{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"India"}` | 200, backend-specific roadmap |
| 3 | AI Engineer, no AI skills | `{"targetRole":"AI Engineer","currentSkills":[],"experienceLevel":"Fresher","location":"India"}` | 200, beginner-friendly plan |
| 4 | Different location | `{"targetRole":"Backend Developer","currentSkills":["JavaScript","Node.js","Express","MongoDB"],"experienceLevel":"Fresher","location":"Germany"}` | 200, research about Germany |
| 5 | Search failure | Same body as test 2, with the server started as `TAVILY_API_KEY=wrong npm start` | Clear disclosure that search failed, no invented market data |
| 6 | Missing target role | `{"currentSkills":["React"],"experienceLevel":"Fresher","location":"India"}` | 400 |
| 7 | Skills not an array | `{"targetRole":"Frontend Developer","currentSkills":"React","experienceLevel":"Fresher","location":"India"}` | 400 |
| 8 | Skill that isn't a string | `{"targetRole":"Frontend Developer","currentSkills":["React",5],"experienceLevel":"Fresher","location":"India"}` | 400 |

## Screenshots

<!-- Add a Postman screenshot for each test above (no API keys visible). -->

## Tool execution logs

<!-- Add a terminal screenshot showing the logged Tavily calls for tests 1-4. -->
