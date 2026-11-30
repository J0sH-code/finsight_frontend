# FinSight Frontend (`finsight_frontend/`)

## Verification

- **Typecheck**: `npm run lint` (`tsc --noEmit`).
- **Build**: `npm run build` (`vite build`).
- **Dev server**: `npm run dev` (serves `:3000` and proxies `/api` to `VITE_API_ORIGIN` or `http://localhost:8080`).

## Invariants & Gotchas

- **Single API client**: Route all HTTP calls through `src/handlers/api.ts`; never call bare `fetch('/api/...')` from components.
- **Auth & envelope**: `api()` attaches `Authorization: Bearer <token>` from `localStorage['finsight_jwt']`, unwraps `StatusResponse` envelopes on mutations (saving any returned `token`, resolving `record`), passes `GET` payloads through raw, and throws `ApiError` carrying the backend `note`.
- **Sign & date conventions**: `Transaction.amount` is positive for income and negative for expenses; backend `NewTransactionPayload` always sends positive `amount` and `yyyy-MM-dd` dates. Backend `month` params are `1–12`.
- **Category bridge**: Backend endpoints require `categoryId` (UUID), while UI displays category names. `src/App.tsx` owns the bidirectional map and `ensureCategory()` auto-creates missing categories via `POST /category`.
- **Vite HMR guard**: Keep `DISABLE_HMR` handling in `vite.config.ts` untouched.
- **AI scope & visual theme**: AI chat and insights (`src/mockData.ts`) remain mock-fed until Spec 04. Preserve the warm editorial palette (`#f7f1de`, `#faf3e0`, `#804e22`, `#596246`, `#1e1c10`, `#d6c3b6`).
- **Spec metadata**: Whenever editing a file in `specs/`, update `Last modified on:` (`YYYY-MM-DD`) and `Status:` (`planned` | `approved` | `waits verification`).

## Context Pointers

- **UI error surfacing, hardcoded widgets, or division-by-zero guards**: read `specs/01-api-resilience-and-bugfixes.md`.
- **Consuming `TransactionResponse` DTOs, asset history refresh, unit tests, or E2E**: read `specs/02-dto-alignment-and-e2e.md`.
- **Edit flows, month/year selector, search wiring, or account settings UI**: read `specs/03-phase2-ux-completion.md`.
- **Replacing mock AI chat/insights with live endpoints**: read `specs/04-phase3-ai-integration.md`.
- **Cross-repo API contract**: read `../API_MAPPING_RESULTS.md`.
