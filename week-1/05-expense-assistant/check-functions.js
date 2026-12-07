// check-functions.js — test the calculations and the tools WITHOUT any AI (brief: Step 3)
// Run it with: npm run check
// No API call happens here, so it's free and instant.

import { expenses } from "./expense-data.js";
import {
  getTotalExpenses,
  getCategoryExpenses,
  getExpenseBreakdown,
  getBudgetStatus
} from "./expense-functions.js";
import {
  totalExpensesTool,
  categoryExpensesTool,
  expenseBreakdownTool,
  budgetStatusTool
} from "./expense-tools.js";

// Prints PASS or FAIL for one value, so you can compare against the brief's
// reference table at a glance.
function check(label, actual, expected) {
  const result = actual === expected ? "PASS" : "FAIL";
  console.log(`${result}  ${label}: got ${actual}, expected ${expected}`);
}

async function main() {
  console.log("--- Part A: reference table ---");
  check("total", getTotalExpenses(), 13500);
  check("food", getCategoryExpenses("food").total, 2200);
  check("travel", getCategoryExpenses("travel").total, 1800);
  check("shopping", getCategoryExpenses("shopping").total, 5500);
  check("entertainment", getCategoryExpenses("entertainment").total, 2200);
  check("utilities", getCategoryExpenses("utilities").total, 1800);
  check("remaining budget", getBudgetStatus().remaining, 6500);
  check("highest category", getExpenseBreakdown().highestCategory.category, "shopping");

  console.log("\n--- Part B: edge cases ---");
  console.log("unknown 'rent':", getCategoryExpenses("rent"));
  check("messy '  FOOD '", getCategoryExpenses("  FOOD ").total, 2200);
  check("empty total", getTotalExpenses([]), 0);
  console.log("empty breakdown:", getExpenseBreakdown([]));
  check("8000 exceeds by", getBudgetStatus(8000).exceedsBudgetBy, 1500);
  check("5000 fits", getBudgetStatus(5000).canAfford, true);
  check("6500 fits exactly", getBudgetStatus(6500).canAfford, true);

  console.log("\n--- Part C: tools (no AI) ---");
  console.log(await totalExpensesTool.invoke({}));
  console.log(await categoryExpensesTool.invoke({ category: "food" }));
  console.log(await expenseBreakdownTool.invoke({}));
  console.log(await budgetStatusTool.invoke({ proposedAmount: 8000 }));
  try {
    await budgetStatusTool.invoke({ proposedAmount: -500 });
  } catch (error) {
    console.log("proposedAmount -500 rejected by Zod:", error.message.split("\n")[0]);
  }

  console.log("\nstarter data order unchanged:", expenses.map((item) => item.id).join(","));
}

main();
