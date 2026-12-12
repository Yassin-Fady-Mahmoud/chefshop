# ChefShop – Member 3 (Student fees + Staff payroll)

## Fees page now uses the Laravel API
- `features/fees/fees.service.ts` no longer uses localStorage. It calls:
  - `GET /api/fees`: invoices + totals (**billed / collected / outstanding, calculated by the server**)
  - `GET /api/fees/students`: the students for the "Create invoice" form (admin + accountant)
  - `POST /api/fees`, `POST /api/fees/{id}/pay`, `DELETE /api/fees/{id}`
- A student only gets **their own** invoices. The server filters the list and answers 403 for anyone else's invoice.
- "Mark paid" sets the payment date **on the server**.

## Payroll page now uses the Laravel API
- `features/payroll/payroll.service.ts` calls `/api/payroll/staff` (list, add, change allowances/deductions, remove).
- Net pay and the total are **calculated by the server**.
- **Download JSON** asks the server for `GET /api/payroll/report?month=YYYY-MM`. The server builds the report and
  the browser only saves it as `salary-report-YYYY-MM.json`.

## Messages
Every success or error message comes from the server's response (401, 403, 404, 422, server down),
shown in a green or red box at the top of the page.

## Tests
`ng test`: the fees and payroll specs use a fake server (`HttpTestingController`): loading, totals from the server,
create, mark paid, the JSON report, the cookie being sent, and 403/422 messages.

## Try it
- `accountant / acc123` → Fees (create an invoice, mark paid) → Payroll (change an allowance, download the report)
- `student / stud123` → Fees → only Sam Student's 2 invoices, no buttons
- Extra demo students: `mona / stud123`, `karim / stud123`
