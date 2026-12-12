// Test data only (used by the fees *.spec.ts files). The real invoices come from the API.
import { FeeTotals, Invoice, Student } from './fees-data';

export const TEST_INVOICES: Invoice[] = [
  { id: 1, studentUsername: 'student', studentName: 'Sam Student', module: 'Pastry Basics', amount: 4500, dueDate: '2026-10-01', status: 'paid', paidOn: '2026-09-28' },
  { id: 2, studentUsername: 'student', studentName: 'Sam Student', module: 'Knife Skills', amount: 3000, dueDate: '2026-12-01', status: 'unpaid', paidOn: null },
  { id: 3, studentUsername: 'mona', studentName: 'Mona Hassan', module: 'Italian Cuisine', amount: 5200, dueDate: '2026-11-15', status: 'unpaid', paidOn: null },
  { id: 4, studentUsername: 'karim', studentName: 'Karim Adel', module: 'Food Safety', amount: 2500, dueDate: '2026-10-20', status: 'paid', paidOn: '2026-10-18' },
];

export const TEST_TOTALS: FeeTotals = { billed: 15200, paid: 7000, outstanding: 8200 };

export const TEST_STUDENTS: Student[] = [
  { username: 'karim', name: 'Karim Adel' },
  { username: 'mona', name: 'Mona Hassan' },
  { username: 'student', name: 'Sam Student' },
];
