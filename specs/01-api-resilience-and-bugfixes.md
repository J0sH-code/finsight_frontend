# Spec 01: Frontend API Resilience & UI Bugfixes

**Status:** planned (`planned` | `approved` | `waits verification`)
**Last modified on:** 2026-12-01

**Goal:** Surface backend errors in the UI and replace hardcoded placeholder values and unsafe math in existing dashboard components.

## Scope & Work Items

### 1. Surface API Errors & Load Failures (`src/App.tsx`)
- Add an inline error banner/toast state in `App.tsx` that displays `ApiError.message` (the backend `note`) when `loadAllData`, `handleAdd*`, or `handleDelete*` fail, instead of only calling `console.error`.
- Show a retryable error state if initial `fetchAppData(currentUser)` returns `null` so the user does not see an unexplained empty dashboard when the backend is unreachable.

### 2. Dynamic Header User Display (`src/components/Header.tsx`, `src/App.tsx`)
- Pass `user: User` to `Header` and render `user.username` and `user.email` in the user card instead of hardcoded `"Alex Jensen"` and `"Premium Tier"`.

### 3. Dynamic Categories & Top Category Card (`src/components/ExpensesDashboard.tsx`, `src/components/IncomeDashboard.tsx`, `src/App.tsx`)
- **`ExpensesDashboard.tsx`**:
  - Accept `categories: Category[]` from `App.tsx` to populate both the filter dropdown and the "Log New Expense" category `<select>` (instead of the hardcoded 5-item array).
  - Compute the "Top Expenditure category" card (category name and percentage of `sumExpenses`) dynamically from `expenses` (handle empty state cleanly instead of hardcoded `"Food & Dining"` / `26%`).
- **`IncomeDashboard.tsx`**:
  - Guard `totalIncome === 0` in the earning breakdown percentage calculation.
  - Replace `alert("Simulating detail insights analysis: ...")` with navigation to the `insights` tab (or remove the placeholder button).

### 4. Budget Math Guards (`src/components/BudgetsOverview.tsx`)
- Guard `b.limit <= 0` in `filteredBudgets`, `getStatusColor`, `getProgressColorClass`, and progress-bar width calculations to prevent `NaN`/`Infinity`.
- Replace hardcoded `activeDrilldownBudget.spent / 16` ("Avg. Daily Spent") with `Math.max(1, new Date().getDate())`.

### 5. Clean Up Stale Comments
- Remove obsolete `// TODO: App should fetch ...` comments in `ExpensesDashboard.tsx`, `IncomeDashboard.tsx`, and `BudgetsOverview.tsx` that predate API convergence.

## Acceptance Criteria & Verification
1. `npm run lint` (`tsc --noEmit`) and `npm run build` pass with zero errors.
2. With an empty account (0 expenses, 0 incomes, 0 budgets), no `NaN` values or `"Alex Jensen"` placeholder text appear.
3. Simulated backend failure on load or mutation renders a visible, dismissible error message containing the `ApiError` message.
