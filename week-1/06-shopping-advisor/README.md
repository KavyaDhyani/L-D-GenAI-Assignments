# Assignment 06 — AI Shopping Advisor and Market Comparison Agent

An Express backend with one LangChain agent that combines three custom store tools (catalogue lookup, filtering, stock) with Tavily web search for external price research. Store facts come only from the fictional catalogue; web search is used only for online prices or comparisons, and its source links are included in the answer.

## Setup

```bash
npm install
cp .env.example .env   # then put your real Gemini and Tavily API keys in .env
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini API key (never commit it) |
| `GEMINI_MODEL` | Model id, e.g. `gemini-3.5-flash-lite` |
| `TAVILY_API_KEY` | Tavily API key for web search (never commit it) |
| `PORT` | Optional, defaults to 3000 |

## Run

```bash
npm run check   # test the business rules and the custom tools directly (no AI call)
npm start       # start the API
npm run dev     # start with auto-restart on file changes
```

## Tools

| Name | Type | Input | Output |
| --- | --- | --- | --- |
| `search_product` | Custom | `{ "productName": string }` | Store price, category, RAM and stock, or not found |
| `filter_products` | Custom | `{ "category": string, "maxPrice"?: number >= 0, "minRamGB"?: positive integer }` | Matching products sorted by price, with stock (out-of-stock items included and flagged) |
| `check_stock` | Custom | `{ "productName": string }` | Units in stock and whether it is available |
| `tavily_search` | External (Tavily) | `{ "query": string }` | Web results with source links, for online prices and specifications |

Business rules (in JavaScript, not the model): names and categories are matched case-insensitively; `maxPrice` is inclusive; RAM is read from strings like `"16GB"`, and products without RAM (accessories) never satisfy a RAM requirement. Every tool call is logged in the terminal with its input.

## Endpoint

### `POST /shopping/chat`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `prompt` | string | required, not blank |

Responses:

| Status | When | Body |
| --- | --- | --- |
| 200 | Answer generated | `{ "success": true, "response": "I recommend the ASUS Vivobook ..." }` |
| 400 | Missing, blank or non-string prompt | `{ "success": false, "message": "prompt must be a non-empty string" }` |
| 502 | Agent or model failed, or returned no text | `{ "success": false, "message": "Shopping advisor is temporarily unavailable" }` |

Example:

```bash
curl -X POST http://localhost:3000/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}'
```

## Test requests

| # | Scenario | Body | Expected |
| --- | --- | --- | --- |
| 1 | Store price | `{"prompt":"Price of MacBook Air?"}` | 200, INR 90,000 (store lookup only) |
| 2 | Budget filter | `{"prompt":"Laptops under or equal to INR 60,000?"}` | 200, Lenovo, ASUS and Dell, with Dell shown as out of stock |
| 3 | Availability | `{"prompt":"Is Dell Inspiron available?"}` | 200, out of stock |
| 4 | Recommendation | `{"prompt":"Recommend an available 16GB laptop within INR 60,000"}` | 200, ASUS Vivobook |
| 5 | Online comparison | `{"prompt":"Compare ASUS Vivobook with online prices"}` | 200, store price + online prices with source links, comparison marked approximate |
| 6 | Laptop + accessories | `{"prompt":"Laptop and accessories within INR 60,000"}` | 200, both categories looked up, combined suggestion within budget |
| 7 | General question | `{"prompt":"What is an operating system?"}` | 200, direct answer, no tools |
| 8 | API example | `{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}` | 200, ASUS Vivobook (Dell matches but is out of stock) |
| 9 | Blank prompt | `{"prompt":"   "}` | 400 |
| 10 | Missing prompt | `{}` | 400 |

## Screenshots

Postman results for the ten test requests above.

### 1. Store price of MacBook Air (200)
![1. Store price of MacBook Air](screenshots/01-macbook-price.png)

### 2. Laptops up to INR 60,000 (200)
![2. Laptops up to INR 60,000](screenshots/02-laptops-within-60000.png)

### 3. Is Dell Inspiron available? (200)
![3. Is Dell Inspiron available?](screenshots/03-dell-availability.png)

### 4. Recommend an available 16GB laptop (200)
![4. Recommend an available 16GB laptop](screenshots/04-recommend-16gb.png)

### 5. Compare ASUS Vivobook with online prices (200)
![5. Compare ASUS Vivobook with online prices](screenshots/05-compare-online.png)

### 6. Laptop and accessories within INR 60,000 (200)
![6. Laptop and accessories within INR 60,000](screenshots/06-laptop-and-accessories.png)

### 7. General question: operating system (200)
![7. General question: operating system](screenshots/07-general-question.png)

### 8. API example: student laptop (200)
![8. API example: student laptop](screenshots/08-api-example.png)

### 9. Blank prompt (400)
![9. Blank prompt](screenshots/09-blank-prompt.png)

### 10. Missing prompt (400)
![10. Missing prompt](screenshots/10-missing-prompt.png)

## Tool execution logs

Terminal output while running tests 1-8: every tool the agent called, with its input. Store questions use only the store tools; web search runs only for the online comparison:

| Test | Tool calls |
| --- | --- |
| 1. MacBook Air price | `search_product` |
| 2. Laptops up to INR 60,000 | `filter_products` (laptop, maxPrice 60000) |
| 3. Dell availability | `check_stock` |
| 4. Available 16GB laptop | `filter_products` (laptop, maxPrice 60000, minRamGB 16) |
| 5. Online comparison | `search_product`, then `tavily_search` (store + web) |
| 6. Laptop and accessories | `filter_products` twice (laptop, accessories) |
| 7. Operating system | none (answered directly) |
| 8. API example | `filter_products` (laptop, minRamGB 16, maxPrice 60000) |

![Tool execution log](screenshots/tool-execution-log.png)
