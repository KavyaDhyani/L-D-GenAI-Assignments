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

Postman results for the eight test requests above.

### 1. Frontend role, React skills (200)
![Frontend role, React skills](screenshots/01-frontend-react.png)

### 2. Backend role, Node.js skills (200)
![Backend role, Node.js skills](screenshots/02-backend-node.png)

### 3. AI Engineer, no AI skills (200)
![AI Engineer, no AI skills](screenshots/03-ai-engineer-no-skills.png)

### 4. Different location: Germany (200)
![Backend role in Germany](screenshots/04-backend-germany.png)

### 5. Search failure (200, failure disclosed, no sources)
![Search failure](screenshots/05-search-failure.png)

### 6. Missing target role (400)
![Missing target role](screenshots/06-missing-target-role.png)

### 7. Skills not an array (400)
![Skills not an array](screenshots/07-skills-not-array.png)

### 8. Skill that isn't a string (400)
![Skill that isn't a string](screenshots/08-skill-not-string.png)

## Tool execution logs

Terminal output from `logToolCalls()`, showing the real `tavily_search` call the agent made for each request.

### 1. Frontend, India
![Tool call for test 1](screenshots/01-terminal-frontend.png)

### 2. Backend, India
![Tool call for test 2](screenshots/02-terminal-backend.png)

### 3. AI Engineer, India
![Tool call for test 3](screenshots/03-terminal-ai-engineer.png)

### 4. Backend, Germany
![Tool call for test 4](screenshots/04-terminal-germany.png)

### 5. Search failure (invalid Tavily key)
The Tavily library logs the 401 response; the agent still called the tool, received the error and disclosed it in the answer.

![Tool call for test 5](screenshots/05-terminal-search-failure.png)
