# Assignment 04 — AI University Helpdesk Agent

An Express backend with a LangChain agent that answers students' questions about university policies. University facts come only from a custom tool, `get_university_information`, which looks up a topic in the (fictional) university data. The tool is a plain JavaScript function wrapped with LangChain's `tool()` helper and a Zod schema. No web search is used.

## Setup

```bash
npm install
cp .env.example .env   # then put your real Gemini API key in .env
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini API key (never commit it) |
| `GEMINI_MODEL` | Model id, e.g. `gemini-3.5-flash-lite` |
| `PORT` | Optional, defaults to 3000 |

## Run

```bash
npm run check   # test the lookup function and the tool directly (no AI call)
npm start       # start the API
npm run dev     # start with auto-restart on file changes
```

## Custom tool

| Name | Input | Output |
| --- | --- | --- |
| `get_university_information` | `{ "topic": string }` | The matching policy, or a not-found result |

Known topics: attendance, examination, fees, library, assignments, scholarship. Every real tool execution is logged in the terminal.

## Endpoint

### `POST /helpdesk/chat`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | required, not blank |

Responses:

| Status | When | Body |
| --- | --- | --- |
| 200 | Answer generated | `{ "success": true, "response": "The library is open from 8 AM to 10 PM ..." }` |
| 400 | Missing, blank or non-string prompt | `{ "success": false, "message": "prompt must be a non-empty string" }` |
| 502 | Agent or model failed, or returned no text | `{ "success": false, "message": "Helpdesk service is temporarily unavailable" }` |

Example:

```bash
curl -X POST http://localhost:3000/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What happens if my attendance is 70%?"}'
```

## Test requests

| # | Scenario | Body | Expected |
| --- | --- | --- | --- |
| 1 | Library at 9 PM | `{"prompt":"Can I enter the library at 9 PM?"}` | 200, yes (open 8 AM to 10 PM) |
| 2 | Fee deadline | `{"prompt":"When must I pay fees?"}` | 200, December 5 |
| 3 | 70% attendance | `{"prompt":"Is 70% attendance enough?"}` | 200, below the required 75% |
| 4 | Two topics | `{"prompt":"When are exams and fees due?"}` | 200, exams December 15 and fees December 5 (two tool calls) |
| 5 | Missing information | `{"prompt":"What is the hostel Wi-Fi password?"}` | 200, information not available (the agent may skip the tool: hostel is not a known topic) |
| 6 | Scholarship | `{"prompt":"Am I guaranteed a scholarship with 9.2 CGPA?"}` | 200, eligible to apply, not guaranteed |
| 7 | Paraphrase | `{"prompt":"What time does the library close?"}` | 200, 10 PM |
| 8 | Blank prompt | `{"prompt":"   "}` | 400 |
| 9 | Missing prompt | `{}` | 400 |

## Screenshots

<!-- Add a Postman screenshot for each test above (no API keys visible). -->

## Tool execution logs

<!-- Add terminal screenshots showing the tool's execution log for tests 1-4, 6 and 7. -->
