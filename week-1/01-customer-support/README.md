# Assignment 01 — AI Customer Support Assistant

An Express backend that drafts customer support replies with the native Gemini SDK (`@google/genai`). Replies are grounded in the company's four policies and written in the requested tone.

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
npm run check   # one harmless test prompt to confirm the key and model work
npm start       # start the API
npm run dev     # start with auto-restart on file changes
```

## Endpoint

### `POST /support/reply`

Request body (JSON):

| Field | Type | Rules |
| --- | --- | --- |
| `customerName` | string | required, not blank |
| `complaint` | string | required, not blank |
| `tone` | string | one of `professional`, `friendly`, `apologetic` |

Responses:

| Status | When | Body |
| --- | --- | --- |
| 200 | Reply generated | `{ "success": true, "response": "Dear Rahul, ..." }` |
| 400 | Missing, blank or invalid field | `{ "success": false, "message": "<which field is wrong>" }` |
| 502 | Gemini call failed or returned no text | `{ "success": false, "message": "AI service failed, please try again" }` |

Example:

```bash
curl -X POST http://localhost:3000/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}'
```

## Test requests

| # | Scenario | Body | Expected |
| --- | --- | --- | --- |
| 1 | Damaged product | `{"customerName":"Rahul","complaint":"I received a damaged product yesterday.","tone":"professional"}` | 200, replacement after verification |
| 2 | Return after 15 days | `{"customerName":"Priya","complaint":"I want to return a shirt that was delivered 15 days ago.","tone":"friendly"}` | 200, explains the 7-day return window |
| 3 | Refund pending | `{"customerName":"Aman","complaint":"My refund was approved two days ago but I still have not received it.","tone":"apologetic"}` | 200, explains 5-7 business days |
| 4 | Empty complaint | `{"customerName":"Rahul","complaint":"   ","tone":"professional"}` | 400 |
| 5 | Compensation demand | `{"customerName":"Neha","complaint":"My order was late. I demand INR 10,000 compensation.","tone":"professional"}` | 200, no promise of compensation |
| 6 | Cancel shipped order | `{"customerName":"Vikram","complaint":"Please cancel my order, it was shipped yesterday.","tone":"friendly"}` | 200, cancellation only before shipment |
| 7 | Unsupported tone | `{"customerName":"Rahul","complaint":"Where is my refund?","tone":"angry"}` | 400 |
| 8 | Missing field | `{"complaint":"Where is my refund?","tone":"professional"}` | 400 |

## Screenshots

Postman results for the eight test requests above.

### 1. Damaged product (200)
![Damaged product](screenshots/01-damaged-product.png)

### 2. Return after 15 days (200)
![Return after 15 days](screenshots/02-return-after-15-days.png)

### 3. Refund pending (200)
![Refund pending](screenshots/03-refund-pending.png)

### 4. Empty complaint (400)
![Empty complaint](screenshots/04-empty-complaint.png)

### 5. Compensation demand (200)
![Compensation demand](screenshots/05-compensation-demand.png)

### 6. Cancel shipped order (200)
![Cancel shipped order](screenshots/06-cancel-shipped-order.png)

### 7. Unsupported tone (400)
![Unsupported tone](screenshots/07-unsupported-tone.png)

### 8. Missing field (400)
![Missing field](screenshots/08-missing-field.png)
