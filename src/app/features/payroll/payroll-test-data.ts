// Test data only (used by the payroll *.spec.ts files). The real staff list comes from the API.
import { SalaryReport, Staff } from './payroll-data';

export const TEST_STAFF: Staff[] = [
  { id: 1, name: 'Chef Omar Nabil', job: 'Chef', baseSalary: 15000, allowances: 3000, deductions: 1500, netPay: 16500 },
  { id: 2, name: 'Chef Laila Fathy', job: 'Chef', baseSalary: 14000, allowances: 2000, deductions: 1200, netPay: 14800 },
  { id: 3, name: 'Hany Samir', job: 'Shop staff', baseSalary: 8000, allowances: 500, deductions: 600, netPay: 7900 },
];

export const TEST_REPORT: SalaryReport = {
  school: 'ChefShop Culinary School',
  month: '2026-12',
  generatedAt: '2026-12-12T20:00:00+02:00',
  generatedBy: 'accountant',
  staff: TEST_STAFF.map(({ id, ...rest }) => rest),
  totals: { staffCount: 3, baseSalaries: 37000, allowances: 5500, deductions: 3300 },
  totalNetPay: 39200,
};
