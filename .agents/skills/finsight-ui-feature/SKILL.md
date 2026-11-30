---
name: finsight-ui-feature
description: >-
  Use when adding or wiring a FinSight frontend feature, API handler,
  TypeScript payload or response type, or dashboard component.
---

# FinSight UI Feature Runbook

Follow this sequence to wire frontend features in `finsight_frontend/` cleanly against the Spring Boot backend.

## Steps

1. **Confirm backend contract**: Inspect the target backend controller/DTO (or `specs/` / `../API_MAPPING_RESULTS.md`) to verify route, HTTP method, query params, and response shape.
2. **Update types**: Mirror wire responses and request payloads in `src/types.ts`.
3. **Add/update handlers**: Place HTTP calls in `src/handlers/*.ts` routed exclusively through `api()` in `src/handlers/api.ts`.
   - Send positive `amount` and `yyyy-MM-dd` dates in payloads; use `1–12` for `month` query params.
   - Keep `Transaction.amount` signed (`+` income, `-` expense) and let `ApiError` propagate so callers can surface the backend `note`.
4. **Wire state & UI**: Update `src/App.tsx` and `src/components/*.tsx`:
   - Use the category ID ↔ name bridge (`ensureCategory`) for category-scoped payloads.
   - Surface `ApiError` messages to the user and guard zero/empty denominators (`limit <= 0`, `totalIncome === 0`).
   - Preserve the warm editorial palette (`#f7f1de`, `#faf3e0`, `#804e22`, `#596246`, `#1e1c10`, `#d6c3b6`) and keep AI mock data untouched unless implementing Spec 04.
5. **Verify**: Run `npm run lint` (`tsc --noEmit`), `npm test` (if configured in `package.json`), and `npm run build`.

## Completion Criteria

- All HTTP traffic goes through `src/handlers/api.ts` and types match `src/types.ts`.
- `npm run lint` and `npm run build` (plus `npm test` when present) pass with zero errors.
