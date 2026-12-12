// One invoice for one student (same shape as the Laravel FeeInvoiceResource)
export interface Invoice {
  id: number;
  studentUsername: string;
  studentName: string;
  module: string;
  amount: number;
  dueDate: string;          // 'YYYY-MM-DD'
  status: 'unpaid' | 'paid';
  paidOn: string | null;    // set by the server when marked paid
}

// What the "Create invoice" form sends
export interface NewInvoice {
  studentUsername: string;
  module: string;
  amount: number;
  dueDate: string;
}

// Totals calculated by the server
export interface FeeTotals {
  billed: number;
  paid: number;
  outstanding: number;
}

export interface Student {
  username: string;
  name: string;
}

export const EMPTY_TOTALS: FeeTotals = { billed: 0, paid: 0, outstanding: 0 };

// Milestone 2: invoices and students come from the Laravel API (/api/fees).
// Only the module list for the form stays here (the server checks it too).
export const MODULES = ['Pastry Basics', 'Italian Cuisine', 'Knife Skills', 'Food Safety'];
