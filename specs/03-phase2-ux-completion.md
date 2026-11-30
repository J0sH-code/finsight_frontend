# Spec 03: Phase 2 Product UX Completion

**Status:** planned (`planned` | `approved` | `waits verification`)
**Last modified on:** 2026-12-01

**Goal:** Wire remaining Phase 2 backend capabilities (edit flows, real month/year filtering, search, and account settings) into the UI.
**Cross-repo pairing:** Coordinate with `finsight/specs/03-phase2-api-enhancements.md`.
**Prerequisite:** `specs/02-dto-alignment-and-e2e.md` completed.

## Scope & Work Items

### 1. Expense & Income Editing (`src/types.ts`, `src/handlers/expense.ts`, `src/handlers/income.ts`, Dashboards)
- Add `UpdateTransactionPayload` (optional `amount`, `title`, `note`, `date`, `categoryId`, required `userId`) to `src/types.ts`.
- Add `updateExpense(expenseId, payload)` (`PUT /expense/{expenseId}`) and `updateIncome(incomeId, payload)` (`PUT /income/{incomeId}`).
- Add an Edit action button alongside Delete in `ExpensesDashboard.tsx` and `IncomeDashboard.tsx` (inline row editor or modal), refreshing ledger + budgets + asset history on save.

### 2. Budget Editing (`src/handlers/budget.ts`, `src/components/BudgetsOverview.tsx`, `src/App.tsx`)
- Add `updateBudget(budgetId, payload)` (`PUT /budget/{budgetId}`).
- Add an "Edit Limit / Note" form inside the `BudgetsOverview.tsx` drilldown view and update `budgets` state from the returned `Budget`.

### 3. Shared Month & Year Selector (`src/App.tsx`, `src/handlers/data.ts`, Dashboards)
- Lift `selectedMonth` (`1–12`) and `selectedYear` state into `App.tsx`, defaulting to the current month/year.
- Update `fetchAppData(user, month, year)` and `refreshTransactions(user, month, year)` to query `/expense/{userId}?month&year`, `/income/{userId}?month&year`, and `/budget/{userId}/month?month&year`.
- Replace the hardcoded `"October 2023"` / `"September 2023"` `<select>` controls in `ExpensesDashboard.tsx` and `IncomeDashboard.tsx` with real month/year selectors bound to `App.tsx` state.

### 4. Header Search Wiring (`src/App.tsx`, `src/components/Header.tsx`, Dashboards)
- Pass `searchQuery` state from `Header` into `ExpensesDashboard`, `IncomeDashboard`, and `BudgetsOverview` to filter visible rows/cards (resetting on tab switch).

### 5. Account Settings UI (`src/handlers/user.ts`, `src/components/Header.tsx`, `src/components/AuthScreen.tsx`)
- Create `src/handlers/user.ts` with `changePassword` (`PATCH /user/new_password`), `changeEmail` (`PATCH /user/new_email`), and `deleteAccount` (`DELETE /user/{id}`).
- Add an Account Settings modal opened from the `Header` user card (email update, password update, delete account with confirmation that clears JWT and logs out).
- Align `AuthScreen.tsx` cosmetic signup fields (`avatar`, `startingWealth`, `tier`) with the backend Option A/B decision in `finsight/specs/03-phase2-api-enhancements.md`.

## Acceptance Criteria & Verification
1. `npm run lint`, `npm test`, and `npm run build` pass.
2. Users can edit expenses, incomes, and budgets, switch months/years, search from the header, update email/password, and delete their account end-to-end.
