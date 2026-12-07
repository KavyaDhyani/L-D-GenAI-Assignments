// expense-tools.js — the four functions wrapped as four independent tools (brief: Step 4)
//
// The model reads all four descriptions and decides which tool(s) a question
// needs, sometimes two in a row. Each tool logs its name and input when it
// really runs, and returns compact JSON for the model to read.

import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { expenses, CURRENCY } from "./expense-data.js";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus
} from "./expense-functions.js";

// Built from the data, so the description always lists the real categories.
const KNOWN_CATEGORIES = [...new Set(expenses.map((item) => item.category))].join(", ");

function logToolCall(name, input) {
  console.log(`[TOOL] ${name} ${JSON.stringify(input)}`);
}

export const totalExpensesTool = tool(
  async (input) => {
    logToolCall("get_total_expenses", input);
    return JSON.stringify({ total: getTotalExpenses(), currency: CURRENCY });
  },
  {
    name: "get_total_expenses",
    description: "Returns the total amount spent this month across all categories. Use it for questions about overall spending.",
    schema: z.object({})
  }
);

export const categoryExpensesTool = tool(
  async (input) => {
    logToolCall("get_category_expenses", input);
    return JSON.stringify({ ...getCategoryExpenses(input.category), currency: CURRENCY });
  },
  {
    name: "get_category_expenses",
    description: "Returns how much was spent in ONE named category, or found: false if that category has no recorded expenses.",
    schema: z.object({
      category: z.string().describe(`The spending category to look up. Recorded categories: ${KNOWN_CATEGORIES}.`)
    })
  }
);

export const expenseBreakdownTool = tool(
  async (input) => {
    logToolCall("get_expense_breakdown", input);
    return JSON.stringify({ ...getExpenseBreakdown(), currency: CURRENCY });
  },
  {
    name: "get_expense_breakdown",
    description: "Returns spending grouped by every category, sorted from highest to lowest, plus the highest category. Use it to compare categories, find where most money goes, or base saving suggestions on real data.",
    schema: z.object({})
  }
);

export const budgetStatusTool = tool(
  async (input) => {
    logToolCall("get_budget_status", input);
    return JSON.stringify(getBudgetStatus(input.proposedAmount));
  },
  {
    name: "get_budget_status",
    description: "Returns the monthly budget, total spent and remaining balance. When the user asks whether they can afford or spend an extra amount, pass it as proposedAmount to get the balance after that purchase and how far it would exceed the budget.",
    schema: z.object({
      proposedAmount: z.number().positive().optional()
        .describe("An extra amount in INR the user is thinking of spending. Leave it out for a plain budget question.")
    })
  }
);
