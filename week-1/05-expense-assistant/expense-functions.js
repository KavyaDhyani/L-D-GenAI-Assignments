// expense-functions.js — the business logic: plain JavaScript, no AI (brief: Steps 2-3).
//
// Every number the assistant reports must come from these four functions.
// Gemini never does the arithmetic: same data in, same numbers out, every time.
//
// Each function takes the list as an optional LAST parameter that defaults to
// the real data. Normal calls just use the default; check-functions.js can pass
// an empty list [] to test the empty-data case without touching the real data.

import { expenses, monthlyBudget, CURRENCY } from "./expense-data.js";

// Total spending: adds every amount (the 0 start value makes [] give 0).
export function getTotalExpenses(list = expenses) {
  return list.reduce((sum, item) => sum + item.amount, 0);
}

// One category's total. Unknown categories return found: false plus the
// categories that do exist (not "INR 0": no record is not the same as zero).
export function getCategoryExpenses(category, list = expenses) {

  category = category.trim().toLowerCase()

  const result = list.filter((item) => item.category.toLowerCase() === category);

  const categories = [...new Set(list.map((item) => item.category))]

  if(result.length === 0){
    return {
      found : false,
      category,
      message : "No recorded category",
      categories
    }
  }
  
  const total = getTotalExpenses(result)

  return {
    found : true,
    category,
    total
  }
}

// Spending grouped by category: amounts are ADDED per category, then sorted
// largest first (a new array, so the real data is never reordered).
export function getExpenseBreakdown(list = expenses) {
  
  const totals = list.reduce((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + item.amount
    return acc
  }, {})

  const categories = Object.entries(totals).map(([category, total]) => ({category, total})).sort((a, b) => b.total - a.total)

  return {
    categories, highestCategory : categories[0] ?? null
  }
}

// Budget status. proposedAmount is optional: when given, JavaScript (not the
// model) works out the balance after that purchase and how far over it goes.
export function getBudgetStatus(proposedAmount, list = expenses) {
  const totalSpent = getTotalExpenses(list)
  const remaining = monthlyBudget - totalSpent

  const status = { budget : monthlyBudget, totalSpent, remaining, currency : CURRENCY }

  if (proposedAmount !== undefined) {
    const remainingAfterPurchase = remaining - proposedAmount
    status.proposedAmount = proposedAmount
    status.remainingAfterPurchase = remainingAfterPurchase
    status.canAfford = remainingAfterPurchase >= 0
    status.exceedsBudgetBy = Math.max(0, -remainingAfterPurchase)
  }

  return status
}
