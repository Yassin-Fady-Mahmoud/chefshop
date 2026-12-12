// One money movement in a department (same fields as the Laravel API)
export interface BudgetEntry {
  id: number;
  department: Department;
  type: 'income' | 'expense';
  description: string;
  amount: number;
}

export type Department = 'Kitchen' | 'Catering' | 'Store';
export const DEPARTMENTS: Department[] = ['Kitchen', 'Catering', 'Store'];

// One row of GET /api/budget/summary
export interface DepartmentTotals {
  department: Department;
  income: number;
  expenses: number;
  profit: number;
}

// GET /api/budget/summary (calculated by the server)
export interface BudgetSummary {
  totals: { income: number; expenses: number; balance: number };
  byDepartment: DepartmentTotals[];
}

// Shown until the server answers
export const EMPTY_SUMMARY: BudgetSummary = {
  totals: { income: 0, expenses: 0, balance: 0 },
  byDepartment: DEPARTMENTS.map(department => ({ department, income: 0, expenses: 0, profit: 0 })),
};
