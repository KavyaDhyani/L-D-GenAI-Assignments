// expense-data.js — the simulated month from the assignment brief.
//
// All amounts are numbers in INR. The four tools only READ this data: none of
// them may change it (no push, no sort, no reassigning amounts).

export const CURRENCY = "INR";

export const expenses = [
  { id: 1, category: "food", amount: 450 },
  { id: 2, category: "travel", amount: 1200 },
  { id: 3, category: "shopping", amount: 2500 },
  { id: 4, category: "food", amount: 800 },
  { id: 5, category: "entertainment", amount: 1500 },
  { id: 6, category: "travel", amount: 600 },
  { id: 7, category: "food", amount: 950 },
  { id: 8, category: "shopping", amount: 3000 },
  { id: 9, category: "utilities", amount: 1800 },
  { id: 10, category: "entertainment", amount: 700 }
];

export const monthlyBudget = 20000;
