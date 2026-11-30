# Spec 04: Phase 3 — AI Insights & Co-Pilot Integration

**Status:** planned (`planned` | `approved` | `waits verification`)
**Last modified on:** 2026-12-01

**Goal:** Replace all mock AI data and hardcoded analytics charts with live backend AI endpoints and real ledger derivations.
**Cross-repo pairing:** Depends on `finsight/specs/04-phase3-ai-service.md`.
**Prerequisite:** `specs/03-phase2-ux-completion.md` completed.

## Scope & Work Items

### 1. AI Handler Module (`src/handlers/ai.ts`)
- `fetchSavingsInsights(month, year)` -> `GET /insights/savings?month&year`
- `fetchBudgetOptimizations(month, year)` -> `GET /insights/optimizations?month&year`
- `fetchMonthlySummary(month, year)` / `refreshMonthlySummary(month, year)` -> `GET` / `POST /insights/summary`
- `fetchChatMessages()` / `sendChatMessage(text)` -> `GET` / `POST /chat/messages`

### 2. De-Mock `App.tsx`, `SpendingAnalysis.tsx`, and `Header.tsx`
- **`App.tsx`**:
  - Remove `INITIAL_CHAT_MESSAGES`, `POTENTIAL_SAVINGS`, `BUDGET_OPTIMIZATIONS` imports (and delete `src/mockData.ts` once no imports remain).
  - Remove hardcoded `totalAssetsValue`/`totalLiabilitiesValue` and keyword-matching `setTimeout` bot replies; load AI data per user and send chat prompts to `sendChatMessage`.
- **`SpendingAnalysis.tsx`**:
  - Replace hardcoded KPIs (`+12.4%`, `Dining & Food`, `$5,100.00`), static weekly bar chart, static SVG spline, and hardcoded `activeSubscriptions` array with real `expenses`/`budgets` aggregations and live AI endpoint data.
  - Wire "Generate New Analysis" to `refreshMonthlySummary(selectedMonth, selectedYear)`.
- **`Header.tsx`**:
  - Populate notifications from real `At Risk` / `Completed` (over-limit) budgets and latest AI insight instead of hardcoded notification items.

### 3. Resilient Loading & Degraded States
- **`SpendingAnalysis.tsx` & `AIAssistantChat.tsx`**:
  - Show per-card loading skeletons while insights load and a pending indicator while waiting for a chat reply.
  - If AI endpoints return `503` or time out, render a non-blocking degraded notice inside the AI panel so core ledger tabs remain unaffected.

## Acceptance Criteria & Verification
1. `npm run lint`, `npm test`, and `npm run build` pass.
2. `src/mockData.ts` is removed and zero hardcoded mock AI arrays remain in `src/`.
3. Disabling/failing AI endpoints degrades only the Insights/Chat panel without breaking app boot or ledger CRUD.
