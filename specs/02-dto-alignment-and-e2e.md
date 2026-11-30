# Spec 02: DTO Alignment, Unit Tests & E2E Smoke Verification

**Status:** planned (`planned` | `approved` | `waits verification`)
**Last modified on:** 2026-12-01

**Goal:** Consume server-side `TransactionResponse` DTOs, refresh asset history on ledger mutations, add frontend handler unit tests, and verify the full stack end-to-end.
**Prerequisite:** `finsight/specs/02-dto-cleanup-and-integration-tests.md` and `specs/01-api-resilience-and-bugfixes.md` completed.

## Scope & Work Items

### 1. Consume `TransactionResponse[]` Directly (`src/handlers/data.ts`, `src/handlers/income.ts`)
- Update `fetchAppData()` and `refreshTransactions()` in `src/handlers/data.ts` to type `GET /income/{userId}` and `GET /expense/{userId}` as `Transaction[]` directly.
- Delete `convertRawIncome`, `convertRawExpense`, `statusForDate`, and `NameFor` from `src/handlers/data.ts`.
- Remove the stale raw-entity comment in `src/handlers/income.ts`.

### 2. Refresh `assetHistory` on Ledger Mutations (`src/handlers/data.ts`, `src/App.tsx`)
- Include `api<AssetHistory[]>(\`/assets/history/${user.id}\`)` in `refreshTransactions()` (or a unified `refreshLedger()`) and update `setAssetHistory` in `App.tsx` after income/expense add/delete so `AssetsDashboard` stays in sync without a page reload.

### 3. Handler Unit Tests (Vitest)
- Add `vitest` as a devDependency and `"test": "vitest run"` in `package.json`.
- Add unit tests covering:
  - `src/handlers/api.ts`: `Authorization: Bearer` header injection, `StatusResponse` envelope unwrapping + `localStorage` token storage, raw `GET` pass-through, `ApiError` throwing backend `note`, non-JSON error fallback.
  - `src/handlers/expense.ts`: `adjustBudgetsForExpense` status (`On Track`, `At Risk`, `Completed`) and note transitions.

### 4. Full-Stack E2E Smoke Checklist (Live Postgres + `:8080` + `:3000`)
Verify in browser against running backend and PostgreSQL:
1. Sign up new user -> JWT stored in `localStorage['finsight_jwt']` -> reload page -> `/auth/me` restores session.
2. Default categories load; creating an expense with a new category auto-creates it via `POST /category`.
3. Create budget -> add expense -> `spent` increases while `limit` remains constant -> delete expense -> `spent` returns to 0.
4. Add and delete income -> `AssetsDashboard` reflects updated derived savings.
5. Sign out -> clears `finsight_jwt` and returns to `AuthScreen`.

## Acceptance Criteria & Verification
1. `npm run lint`, `npm test`, and `npm run build` all pass.
2. All 5 E2E smoke checklist steps pass against the running backend and PostgreSQL.
