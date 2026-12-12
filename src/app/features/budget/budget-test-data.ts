import { BudgetEntry, BudgetSummary } from './budget-data';

// Fake server answers for the unit tests (same numbers as the Laravel seeder)
export const TEST_ENTRIES: BudgetEntry[] = [
  { id: 1, department: 'Kitchen', type: 'income', description: 'Ready meals sold', amount: 18000 },
  { id: 2, department: 'Kitchen', type: 'expense', description: 'Ingredients', amount: 9500 },
  { id: 3, department: 'Kitchen', type: 'expense', description: 'Gas and electricity', amount: 2200 },
  { id: 4, department: 'Catering', type: 'income', description: 'Wedding event', amount: 25000 },
  { id: 5, department: 'Catering', type: 'expense', description: 'Event ingredients', amount: 11000 },
  { id: 6, department: 'Catering', type: 'expense', description: 'Transport', amount: 3000 },
  { id: 7, department: 'Store', type: 'income', description: 'Knife kits and uniforms', amount: 14000 },
  { id: 8, department: 'Store', type: 'expense', description: 'Stock purchase', amount: 8000 },
];

export const TEST_SUMMARY: BudgetSummary = {
  totals: { income: 57000, expenses: 33700, balance: 23300 },
  byDepartment: [
    { department: 'Kitchen', income: 18000, expenses: 11700, profit: 6300 },
    { department: 'Catering', income: 25000, expenses: 14000, profit: 11000 },
    { department: 'Store', income: 14000, expenses: 8000, profit: 6000 },
  ],
};
