# Assignment 05 — AI Smart Expense Assistant

An Express backend with a LangChain agent that answers natural-language questions about one simulated month of spending (INR). All numbers come from four custom tools that do the calculations in plain JavaScript; the model only chooses the tools and writes the answer. No web search is used.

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
npm run check   # test the calculations and the tools directly (no AI call)
npm start       # start the API
npm run dev     # start with auto-restart on file changes
```

## Custom tools

| Name | Input | Output |
| --- | --- | --- |
| `get_total_expenses` | `{}` | Total spent this month |
| `get_category_expenses` | `{ "category": string }` | That category's total, or a not-found result |
| `get_expense_breakdown` | `{}` | Spending grouped by category |
| `get_budget_status` | `{ "proposedAmount"?: positive number }` | Budget, total and remaining balance; with `proposedAmount`, the balance after that purchase |

Every real tool execution is logged in the terminal with the tool name and its input.

## Endpoint

### `POST /expenses/chat`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | required, not blank |

Responses:

| Status | When | Body |
| --- | --- | --- |
| 200 | Answer generated | `{ "success": true, "response": "Shopping is your highest spending category at INR 5,500 ..." }` |
| 400 | Missing, blank or non-string prompt | `{ "success": false, "message": "prompt must be a non-empty string" }` |
| 502 | Agent or model failed, or returned no text | `{ "success": false, "message": "Expense assistant is temporarily unavailable" }` |

Example:

```bash
curl -X POST http://localhost:3000/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Where am I spending the most money and how much budget is left?"}'
```

## Reference values

| Category | Amount (INR) |
| --- | ---: |
| Food | 2,200 |
| Travel | 1,800 |
| Shopping | 5,500 |
| Entertainment | 2,200 |
| Utilities | 1,800 |
| **Total** | **13,500** |
| **Remaining budget** (of 20,000) | **6,500** |

## Test requests

| # | Scenario | Body | Expected |
| --- | --- | --- | --- |
| 1 | Total | `{"prompt":"How much have I spent?"}` | 200, INR 13,500 |
| 2 | One category | `{"prompt":"How much did I spend on food?"}` | 200, INR 2,200 |
| 3 | Highest category | `{"prompt":"Which category is highest?"}` | 200, shopping (INR 5,500) |
| 4 | Remaining budget | `{"prompt":"How much budget remains?"}` | 200, INR 6,500 |
| 5 | Proposed purchase | `{"prompt":"Can I spend another INR 8,000?"}` | 200, no: exceeds the budget by INR 1,500 |
| 6 | Suggestions | `{"prompt":"How can I reduce expenses?"}` | 200, suggestions based on the actual breakdown |
| 7 | Unknown category | `{"prompt":"How much did I spend on rent?"}` | 200, no recorded rent category |
| 8 | Combined | `{"prompt":"Where am I spending the most money and how much budget is left?"}` | 200, shopping INR 5,500 and INR 6,500 left (two tool calls) |
| 9 | Blank prompt | `{"prompt":"   "}` | 400 |
| 10 | Missing prompt | `{}` | 400 |

## Screenshots

Postman results for the ten test requests above.

### 1. Total spent (200)
![1. Total spent](screenshots/01-total.png)

### 2. Food spending (200)
![2. Food spending](screenshots/02-food.png)

### 3. Highest category (200)
![3. Highest category](screenshots/03-highest-category.png)

### 4. Remaining budget (200)
![4. Remaining budget](screenshots/04-remaining-budget.png)

### 5. Can I spend another INR 8,000? (200)
![5. Can I spend another INR 8,000?](screenshots/05-spend-8000.png)

### 6. Suggestions to reduce expenses (200)
![6. Suggestions to reduce expenses](screenshots/06-reduce-expenses.png)

### 7. Unknown category: rent (200)
![7. Unknown category: rent](screenshots/07-rent-unknown.png)

### 8. Combined: highest category and budget left (200)
![8. Combined: highest category and budget left](screenshots/08-combined.png)

### 9. Blank prompt (400)
![9. Blank prompt](screenshots/09-blank-prompt.png)

### 10. Missing prompt (400)
![10. Missing prompt](screenshots/10-missing-prompt.png)

## Tool execution logs

Terminal output while running tests 1-8. Each line is printed inside a tool's function, with the tool name and its input:

| Line(s) | Test | Tool call |
| --- | --- | --- |
| 1 | 1. Total | `get_total_expenses {}` |
| 2 | 2. Food | `get_category_expenses {"category":"food"}` |
| 3 | 3. Highest category | `get_expense_breakdown {}` |
| 4 | 4. Remaining budget | `get_budget_status {}` |
| 5 | 5. Spend INR 8,000 more | `get_budget_status {"proposedAmount":8000}` (JavaScript works out the overspend) |
| 6 | 6. Reduce expenses | `get_expense_breakdown {}` |
| 7 | 7. Rent | `get_category_expenses {"category":"rent"}` (not found) |
| 8-9 | 8. Combined | `get_expense_breakdown {}`, then `get_budget_status {}` (two tools) |

![Tool execution log](screenshots/tool-execution-log.png)
