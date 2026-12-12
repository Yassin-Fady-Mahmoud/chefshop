# ChefShop – Member 4 (Budget + Monitoring)

## Budget page now uses the Laravel API
- `features/budget/budget.service.ts` no longer uses localStorage. It calls:
  - `GET /api/budget/entries`: the list of entries
  - `GET /api/budget/summary`: totals and income/expenses/profit per department, **calculated by the server**
  - `POST /api/budget/entries` and `DELETE /api/budget/entries/{id}`
- After every add or delete, the totals and both charts are reloaded from the server.
- Errors from the server (401, 403, 422, server down) show as a red message on the page.
- The page looks the same as in Milestone 1.

## LogRocket (monitoring)
Code: `src/app/core/monitoring/`. It starts from `src/main.ts`, in the browser only.

What it records:
- Every session (clicks, page changes), console errors and network calls to the API
- Each session is tagged with the logged-in **username + role**
- Custom event **"Budget Entry Added"** (with department and type)

Privacy: everything typed into inputs is hidden in the recordings. Request and response bodies of `/login`, `/register` and `/profile` are never sent, because they contain passwords and card data.

### Turn it on
1. Create a free account at https://logrocket.com and create a project called **chefshop**.
2. Copy the App ID (looks like `abc123/chefshop`) into `src/app/core/monitoring/logrocket.config.ts`.
3. `npm install`, then `ng serve`, and use the app for a few minutes.

### The 3 metrics (LogRocket → Metrics → New metric, all added to one dashboard "ChefShop")
| # | Metric | How to build it | Why |
|---|---|---|---|
| 1 | **Page load time** | Metric type *Page load time*, URL contains `localhost:4200` | Shows how fast the API-backed pages load |
| 2 | **Network error rate** | *Network request* → URL contains `/api/`, status code ≥ 400, shown as % of sessions | Catches failed calls between Angular and Laravel (401/403/422/500) |
| 3 | **Budget entries added** | *Custom event* = `Budget Entry Added`, count per day, split by `department` | Shows how much the budget feature is used |

## Tests
`ng test`. The budget service and component tests use a fake server (`HttpTestingController`): loading, totals, add, remove, the cookie being sent, and 422/403 messages.
