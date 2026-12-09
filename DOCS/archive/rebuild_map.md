> **Archived Historical Document (Phase 14.1):** Kept for historical reference only. See the active architecture guides and `DOCS/PRD.md` for current shipped behavior.

# Existing App Rebuild Map

This document is the complete audit and structural reorganization map for the transition of the finance app into a **Personal Household Spending Coach** using a clean 5-tab structure, a unified Money Hub, conversational AI drafts, and robust backend TypeScript calculations.

---

## 📱 1. Frontend Navigation & Screens Reorganization

| Current Screen / Component | Size & Lines | Rebuild Classification | Target Destination (5-Tab structure) | Action & Refactoring Details                                                                                                                                                                               |
| :------------------------- | :----------- | :--------------------- | :----------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppNavigator.tsx`         | ~100 lines   | **Refactor**           | Frontend Core Shell                  | Redesign to show exactly 5 bottom tabs: **Dashboard, AI Assistant, Money Hub, Transactions, Analytics**. Settings is removed from the bottom bar.                                                          |
| `DashboardScreen.tsx`      | ~425 lines   | **Upgrade**            | Tab 1: Dashboard                     | Consume NestJS `GET /dashboard/summary` instead of `'dashboard-stats'`. Render hero "Safe to Spend" (£) card, payday progress bar, and top warning cards. Show top-right Settings Cog icon in the header.  |
| `AiChatScreen.tsx`         | ~380 lines   | **Upgrade**            | Tab 2: AI Assistant                  | Rename screen to `AiAssistantScreen.tsx`. Rebuild UI to capture and parse `TransactionDraft` and `BudgetDraft` JSON payloads and display visual interactive "Draft Confirmation Receipts".                 |
| `TogetherScreen.tsx`       | ~1120 lines  | **Split & Migrate**    | Tab 3: Money Hub + Settings Cog      | **Split this heavy file**: Move bank accounts code into `AccountsTab`, move savings pots goals into `SavingsTab`, and move profile partner email sharing forms into `SettingsScreen` (under the Cog icon). |
| `BudgetsScreen.tsx`        | ~660 lines   | **Migrate**            | Tab 3: Money Hub (Budgets)           | Move budgets list, Spent vs Limit gauges, and Create/Edit budget modals into `BudgetsTab` inside Money Hub. Keep file size under 500 lines.                                                                |
| `TransactionsScreen.tsx`   | ~400 lines   | **Upgrade**            | Tab 4: Transactions                  | Keep ledger but add premium dropdown filters (Account, Category, Person, Type, Scope, Merchant, Month/Year). Render manual add/edit transaction modals.                                                    |
| `AnalyticsScreen.tsx`      | ~350 lines   | **Upgrade**            | Tab 5: Analytics                     | Fetch aggregates from NestJS `GET /analytics/spending` instead of `'get-analytics'`. Render category pie charts and MoM trends.                                                                            |
| `SettingsScreen.tsx`       | ~250 lines   | **Move & Refactor**    | Pushed via Settings Cog Icon         | Move Settings screen out of bottom tab bar. Push via Native Stack when Cog is clicked. Consolidate workspace linking invite forms here.                                                                    |

---

## ⚙️ 2. Backend Services & REST Controllers Upgrade

- **`DashboardService` (`/dashboard/summary`)**:
  - **Calculation Correction**: Fix all hardcoded `$` symbols in text/insights alerts to Great British Pounds (`£`).
  - **Safe-to-Spend logic**: Ensure combined balances minus active budgets and monthly bills are evaluated server-side.
  - **Controller**: Expose GET `/dashboard/summary` in NestJS returning deterministic stats.
- **`AnalyticsService` (`/analytics/spending`)**:
  - Expose GET `/analytics/spending` aggregate outputs (category breakdowns, store totals, MoM deltas, and bad habits alerts).
- **`AiService` & `AiChatController` (`/ai/chat`, `/ai/confirm-action`)**:
  - **No Direct DB mutations**: Implement `AiToolRegistry` and `AiActionRouter` in the backend.
  - System prompt must return `AiChatResponse` JSON format with `draft` parameters instead of writing straight to DB.
  - Implement POST `/ai/confirm-action` to apply validated draft properties.

---

## 🔒 3. Supabase Schema & Security Audit

- **`public.transactions`**: Verified that `scope` column (`'private' | 'shared' | 'household'`) and trigger function `sync_transaction_hidden_and_scope` are active on the database.
- **`public.profiles`**: Verified payday config updates are active under update RLS policies.
- **Domain Filters**: Ensure that all calculated stats (Dashboard, Analytics, Money Hub, AI context) utilize custom service repositories that filter private rows based on viewer mode (`personal_view`, `partner_shared_view`, `household_view`).

---

## 🚀 4. Reuse vs Rebuild Matrix

### ✅ REUSE (Keep As-Is)

- Supabase OAuth, authentication stores (`useAuthStore`), and user session handling.
- Theme variables, spacing constants, colors, typography (`src/theme/index.ts`).
- Database connection engines (`supabase.connection.ts`, `supabase.service.ts`).
- LLM AI completion engines (Ollama, Gemini, and OpenAI fallback providers).

### 🔄 REFACTOR (Reorganize & Adapt)

- Split `TogetherScreen` into modular sub-tab components under `src/components/money-hub/`.
- Move `BudgetsScreen` as a modular sub-tab under `src/components/money-hub/`.
- Shift Settings screen layout and link Cog icon headers in the Stack navigator.

### 🆕 UPGRADE / REBUILD (New implementation)

- `AiToolRegistry` and `AiActionRouter` backend layers.
- `GET /dashboard/summary` and `GET /analytics/spending` Restful endpoints in NestJS.
- Interactive frontend receipt components (`TransactionDraftCard` & `BudgetDraftCard`).

---

## 🎯 Proposed First Implementation Task: Navigation Shell

In line with ChatGPT's advice and your PRD Milestones:
👉 **Task 1 (Milestone 2)**: Rebuild `/Users/eduardobrito/Desktop/finance-app/src/navigation/AppNavigator.tsx` to display exactly 5 navigation tabs. Remove the Settings and Together tabs from the bottom nav. Add a beautiful Settings Cog icon in the top-right header of Dashboard and Money Hub to push Settings cleanly via Native Stack.
