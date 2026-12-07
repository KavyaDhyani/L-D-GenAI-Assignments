# L&D GenAI Assignments

Backend assignments for the AI Engineering course, built with Node.js, Express, Gemini and LangChain.

## Week 1

Six independent Express APIs, from a single Gemini SDK call to a multi-tool agent with web search. The briefs and the shared rules are in [week-1/README.md](week-1/README.md).

| # | Assignment | Endpoint | Main concept | Code |
| --- | --- | --- | --- | --- |
| 01 | AI Customer Support Assistant | `POST /support/reply` | Gemini SDK | [01-customer-support](week-1/01-customer-support) |
| 02 | AI Interview Feedback System | `POST /interview/evaluate` | LangChain | [02-interview-evaluator](week-1/02-interview-evaluator) |
| 03 | AI Career Research Assistant | `POST /career/analyze` | Tavily search agent | [03-career-research](week-1/03-career-research) |
| 04 | AI University Helpdesk Agent | `POST /helpdesk/chat` | Custom tool | [04-university-helpdesk](week-1/04-university-helpdesk) |
| 05 | AI Smart Expense Assistant | `POST /expenses/chat` | Multiple custom tools | [05-expense-assistant](week-1/05-expense-assistant) |
| 06 | AI Shopping Advisor | `POST /shopping/chat` | Custom tools + Tavily | [06-shopping-advisor](week-1/06-shopping-advisor) |

Each assignment folder has its own README with setup, run commands, endpoint documentation, test requests, Postman screenshots and (for agents) terminal logs of the real tool calls.

## Running an assignment

```bash
cd week-1/04-university-helpdesk      # any assignment folder
npm install
cp .env.example .env                  # add your own API keys
npm start                             # http://localhost:3000
```

Required environment variables: `GEMINI_API_KEY` and `GEMINI_MODEL` for all assignments, plus `TAVILY_API_KEY` for 03 and 06. Real `.env` files are git-ignored and never committed.

## Shared API conventions

- Success: HTTP 200 with `{ "success": true, "response": "..." }`
- Invalid input: HTTP 400 with `{ "success": false, "message": "..." }`, checked before any model call
- Model or agent failure, or an empty answer: HTTP 502 with `{ "success": false, "message": "..." }`
- Agents return only the final answer text, never the raw tool calls or tool results.
