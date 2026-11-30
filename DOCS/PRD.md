# PRD: Finance App — Couples Household Cashflow & Local-First AI Copilot

**Status:** Active Master Roadmap / Ready for Phased Execution  
**Updated:** 2026-11-30  
**Author:** Eduardo Brito (Household Finance Architecture for Eduardo & Monica)  
**Reference Docs:**
- `DOCS/USER_SETUP_GUIDE.md` — End-user onboarding, couples splitting, and household cashflow workflows
- `DOCS/architecture.md` — High-level full-stack architecture across `finance-app` and `finance-app-backend`
- `DOCS/frontend_architecture.md` — React Native / Expo 55 screen, component, store, and service registry
- `DOCS/production-deployment-guide.md` — Supabase Cloud + Render + Expo EAS deployment runbook
- `../finance-app-backend/DOCS/backend_architecture.md` — NestJS 11 controller, service, repository, and middleware registry
- `../finance-app-backend/DOCS/DATABASE_SCHEMA_GUIDE.md` — PostgreSQL 17 tables, minor-unit columns, triggers, and RLS policies
- `../finance-app-backend/DOCS/AI_ARCHITECTURE_GUIDE.md` — ReAct agent loop, tool registry, draft interception, and model routing
- `../finance-app-backend/DOCS/keep_alive.md` — Render & Supabase Free-Tier health & keep-alive blueprint
- `../finance-app-backend/DOCS/Rules.md` — Mandatory Global Development Protocol & Engineering Rules

---

## 1. Overview & Architecture

### 1.1 The Core Problem
While the foundational v1 rebuild (5 bottom tabs, `MoneyHubScreen`, NestJS API, and live Supabase Cloud `your-supabase-project-ref`) is live, a full line-by-line codebase audit revealed critical gaps preventing the app from functioning as a complete daily financial driver for **Eduardo & Monica**:

1. **Broken Couples Split & Allocation Pipeline:** `DashboardSummaryService` and `AnalyticsService` compute Monthly Expenses, Remaining Reserved Budgets, Couple Debt (*"Who owes whom"*), and `My Share` / `Household` charts strictly from `public.transaction_allocations`. Yet neither manual `POST /transactions` nor AI `POST /ai/confirm-action` currently writes rows to `transaction_allocations`, `TransactionForm.tsx` lacks Payer/Split UI, and the RLS policy on `transaction_allocations` blocks inserting a partner's 50% split row.
2. **Missing Core Couples Banking Workflows:** There is **no "Settle Up" UI or endpoint** to clear Couple Ledger debt (`public.settlements`), **no Account-to-Account Transfer** type (causing monthly `HSBC Main` / `Monzo Private` → `Lloyds Joint Current` top-ups to fake-inflate Income and Expenses), **no Monthly Payday Joint Top-Up Calculator**, **no Shared Household Budgets**, and **partner collaboration is blocked** by `.eq('user_id', userId)` filters and disconnected `profile_shares` ↔ `households` linking.
3. **Cloud-Dependent & Retiring AI Models Instead of Local-First Hardware:** The AI engine currently defaults to cloud OpenAI first, ships retiring models in `src/types/ai.ts` (`gemini-2.5-*`, `gpt-4o-mini`, `gpt-4.1*`), drops confirmation drafts in `AppAiChatModal`, strips record UUIDs from prompt context (breaking `update_*`/`delete_*` tools), and does not leverage Eduardo's local AI hardware (**Pixel 11** with Android AICore & Google AI Edge Gallery, **Mac mini**, and **MacBook Pro** running Ollama).

### 1.2 The Solution
We are upgrading our **existing 5-tab mobile app and NestJS backend**—without inventing unnecessary screens—into a rock-solid, mathematically deterministic **Couples Financial Cockpit** powered by a **3-Tier Local-First AI Engine**:

1. **Backend-First Couples Financial Engine (Part B):** Fix household linking, RLS policies, atomic minor-unit (`amount_minor`) partner allocations, Refunds, Settlements, Transfers, Shared Household Budgets, frequency-normalized Recurring Bills, and Keep-Alive health probes on the backend first—verified with table-driven Jest unit tests.
2. **Modular Frontend Couples Wiring (Part C):** Wire all existing screens and `MoneyHubScreen` tabs (<500 lines per `.tsx` file) to expose Payer & Split controls, 1-tap Settle Up, Account Transfers, Joint Top-Up Calculator, `"Include in Safe-to-Spend"` toggles, Income Categories, Shared Budgets, and Shared Savings Pots.
3. **3-Tier Local-First AI Copilot (Part D):** Route AI requests locally first—**Tier 1: Pixel 11 On-Device NPU (`Android AICore` + `Google AI Edge Gallery / LiteRT-LM` `gemma-4-e4b ⇄ gemma-4-e2b`)** $\rightarrow$ **Tier 2: Local Ollama on Mac mini / MacBook Pro (`gemma4:e4b ⇄ gemma4:e2b` + Llamas)** $\rightarrow$ **Tier 3: Live Cloud API Safety Net (`gemini-3.8-flash` $\rightarrow$ `gpt-5.4-mini`)**—with strict human-in-the-loop draft confirmation cards across every mutation.

### 1.3 Target Architecture
```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                   Expo 55 Mobile Client (iOS / Android / Pixel 11)               │
│  • 5 Core Tabs: Dashboard | AI Assistant | Money Hub | Transactions | Analytics  │
│  • Tier-1 On-Device AI (Pixel 11): Android AICore ⇄ AI Edge LiteRT (Gemma4 E2B/4B)│
└──────────────────────┬───────────────────────────────────────────┬───────────────┘
                       │ HTTPS REST + Bearer JWT (apiClient.ts)    │ Local LAN / Tailscale
                       ▼                                           ▼ (Direct or via Backend)
┌──────────────────────────────────────────────────────────┐  ┌────────────────────┐
│          finance-app-backend (NestJS 11 / Render)        │  │  Mac mini / MBP    │
│  • Controllers ──► Services ──► Repositories             │─▶│  Local Ollama      │
│  • Deterministic Couples Math (Integer Pence / Minor)    │  │  • gemma4:e4b ⇄ e2b│
│  • HealthModule (/health 6h DB heartbeat, /health/db)    │  │  • gemma4:12b      │
│  • AiChatService (5-Turn ReAct + Mandatory Draft Cards)  │  │  • llama3.2:3b     │
└──────────────┬───────────────────────────────────┬───────┘  └────────────────────┘
               │ Request-Scoped Publishable Key    │ Tier-3 Cloud Fallback (API Keys)
               │ + Caller JWT (Strict RLS)         ▼
               ▼                        ┌──────────────────────────────────────────┐
┌────────────────────────────────────┐  │  Live Cloud LLMs (Zero Deprecated IDs)   │
│  Supabase Cloud PostgreSQL 17      │  │  • Gemini: 3.5-flash-lite | 3.8-flash*   │
│  Project: your-supabase-project-ref     │  │            4-hydrogen     | 4-neon       │
│  • households & household_members  │  │  • OpenAI: gpt-5.4-nano   | gpt-5.4-mini*│
│  • accounts & account_members      │  │            gpt-5.4        | gpt-5.4-pro  │
│  • transactions & allocations      │  └──────────────────────────────────────────┘
│  • settlements & transfers         │
│  • budgets, bills & saving_goals   │
└────────────────────────────────────┘
```

---

## 2. Core Goals & Scope Boundaries

### In Scope
- **Couples Accounting Completeness:** Atomic `transaction_allocations` (`100% Mine`, `50/50`, `100% Partner`, `Custom £`), `paid_by_id` debt tracking, `Refund` netting, `Settlements` (`GET/POST/DELETE /settlements`), `Transfers` (`from_account_id` $\rightarrow$ `to_account_id`), and a **Monthly Payday Joint Top-Up Calculator**.
- **Household Collaboration & Privacy:** NestJS `HouseholdModule` replacing `SettingsScreen`'s raw `/db/query` calls; syncing `profile_shares`, `households`, `household_members`, and `account_members`; enforcing strict `scope = 'private'` invisibility even on shared accounts.
- **Money Hub Full Parity:** `"Include in Safe-to-Spend"` account toggle, Income + Expense categories, Month-filtered Shared Household Budgets, Recurring Bills with due-date picker + `"Mark Paid"` + frequency-normalized Safe-to-Spend, and Shared Savings Pots with Contribute/Withdraw.
- **Local-First AI & Active Model Selector:** Multi-host Mac Ollama (`gemma4:e4b ⇄ gemma4:e2b` + `gemma4:12b` + `llama3.2:3b`), Pixel 11 `Android AICore` + `Google AI Edge Gallery` (`gemma-4-e2b` / `gemma-4-e4b`), 4 non-deprecated Gemini models, 4 non-deprecated OpenAI models, multimodal receipt scanning, and removal of all retiring 2026/2027 models.
- **Free-Tier Keep-Alive & Docs Alignment:** `HealthModule` (`/health` + `/health/db`) preventing Render 15-min idle sleep and Supabase 7-day pause, plus full cleanup of `DOCS/` across both repositories.

### Scope Sequencing (Approved Baby-Steps Sequence)
1. **Part A (Phase 0):** Core Rebuild, Couples DB Foundation & Live Supabase/Render Migration $\rightarrow$ **100% Complete & Verified!**
2. **Part B (Phases 1–4 — Backend & Database First):** Complete security hardening, keep-alive health routes, RLS fixes, `HouseholdModule`, atomic `transaction_allocations`, `SettlementsModule`, `Transfers`, and Shared Budgets/Bills/Savings APIs with unit tests before touching UI screens.
3. **Part C (Phases 5–6 — Frontend Couples Wiring):** Modularize >500-line screens and wire Dashboard Settle-Up, Joint Top-Up Calculator, Transaction Splits/Transfers/Refunds, and all 5 Money Hub tabs.
4. **Part D (Phases 7–8 — Local-First AI & Pixel 11 On-Device):** Upgrade backend & frontend AI routing/models/drafts first (Phase 7), then add the native Expo Android AICore / LiteRT-LM bridge and receipt scanner for Pixel 11 (Phase 8).
5. **Part E (Phase 9 — Documentation & E2E Audit):** Consolidate all `DOCS/` files so 100% of documentation matches shipped code.

### Explicit Boundaries
- **No Unnecessary Top-Level Tabs:** Keep the clean **5-tab shell** (`Dashboard`, `AI Assistant`, `Money Hub`, `Transactions`, `Analytics` + header `Settings`). All new features integrate into existing tabs and focused modals.
- **AI Never Computes Totals:** All financial balances, budget remainders, split shares, and debts are computed exclusively in deterministic TypeScript / SQL.
- **Strict GBP (`£`) Standard:** Every UI label, chart, draft card, and AI system prompt uses Great British Pounds (`£`).

---

## 3. Mandatory Governance & Correctness Rules

### 3.1 Global Development Protocol Rules
1. **Never Code Without Prior Implementation Plan:** Always present an implementation plan and obtain user approval before writing or editing code.
2. **One Task at a Time:** Implement one milestone/sub-task at a time, run tests & linters, update docs and completed-task logs, and **stop to ask for confirmation**.
3. **Mandatory Confirmation Footer:** End every completed task response with:  
   `Confirm if you want me to move to the next task.`
4. **Completed Tasks Logs (Human Frontend Walkthrough Required):**
   - Backend log: `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
   - Frontend log: `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
   - Master log: `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`  
   Every entry **must** explain step-by-step how to test the change in the frontend as a human user (happy path, loading/empty states, edge cases, and error states) and **never** log secrets/keys/passwords.
5. **Frontend Component Size Cap:** No `.tsx` file may exceed **500 lines**. Split large screens/modals into `src/components/<domain>/` and `src/hooks/`.
6. **Backend Layering & Test Placement:** Strict `Controller ──► Service ──► Repository` in NestJS; unit tests live in `finance-app-backend/test/unit/*.spec.ts` (never inside `src/`). Both `npm run lint` and `npm run build` must pass with zero errors.

### 3.2 Couples Financial & Local-First AI Technical Rules (Non-Negotiables)
1. **Rule F1 — Integer Minor-Unit Truth (`bigint` Pence):** Store and sum all monetary math in integer pence (`balance_minor`, `amount_minor`, `settlements.amount_minor`). Convert to decimal `£` (`minor / 100`) only at presentation boundaries.
2. **Rule F2 — Atomic Allocation Conservation:** Every `expense` or `refund` row must atomically create/update `transaction_allocations` in the same operation such that $\sum \text{allocation.amount\_minor} = \text{transaction.amount\_minor}$. Odd-penny remainders on 50/50 splits (e.g. `£10.01` $\rightarrow$ `501p` + `500p`) assign the extra `1p` deterministically to the payer/creator.
3. **Rule F3 — Payer & Couple Debt Rule:**
   - Personal account payment (`is_joint = false`): `paid_by_id` defaults to account owner; partner's allocated share accrues to Couple Ledger debt.
   - Joint account payment (`is_joint = true`): `paid_by_id = null`; funded from the shared pool with zero personal debt added on 50/50 splits.
4. **Rule F4 — Transfers & Refunds Segregation:**
   - **Transfers** (`type = 'transfer'`) move money between two accounts (`from_account_id` $\rightarrow$ `to_account_id`) with net worth impact `£0.00` and are **strictly excluded** from Monthly Income, Monthly Expenses, and Analytics spending charts.
   - **Refunds** (`type = 'refund'`) credit the account balance and **subtract** from the linked category's monthly spend and partner allocations rather than counting as Income.
5. **Rule F5 — Strict `scope = 'private'` Shield:** Any transaction with `scope = 'private'` (`is_hidden = true`) must be invisible to the partner in PostgreSQL RLS (including on joint accounts), REST responses, Analytics, and partner AI context.
6. **Rule F6 — Canonical Household Synchronization:** Inviting, accepting, or unlinking a partner must atomically update `profile_shares`, `households`, `household_members`, and joint `account_members` together—never leaving half-linked state.
7. **Rule F7 — Frequency-Normalized Safe-to-Spend (No Double Counting):** Safe-to-Spend normalizes recurring bills to the active cycle (`weekly × 52 / 12`, `yearly / 12`) and skips bills already marked/matched as paid in the current cycle so paid bills are never subtracted twice.
8. **Rule F8 — UTC Date Boundaries & Payday Zero:** Construct all month/cycle date filters with `Date.UTC(...)` (preventing BST `UTC+1` midnight shifts into the prior month), and return `daysUntilPayday = 0` when today is payday.
9. **Rule F9 — 3-Tier Local-First AI Routing:** `Auto (Local-First)` always attempts **Pixel 11 On-Device (`AICore` / `AI Edge`)** $\rightarrow$ **Mac Ollama (`Mac mini` $\rightarrow$ `MacBook Pro`)** $\rightarrow$ **Cloud (`gemini-3.8-flash` $\rightarrow$ `gpt-5.4-mini`)**, using a fast `1.5s–2s` reachability probe on local Ollama hosts so offline Macs never stall chat responses.
10. **Rule F10 — Mutual `Gemma 4 E4B ⇄ E2B` Fallback:** On both Ollama and Pixel 11 AI Edge, if `E4B` (`gemma4:e4b` / `gemma-4-e4b`) is requested and not pulled/loaded, automatically try `E2B` (`gemma4:e2b` / `gemma-4-e2b`), and vice versa before falling back to cloud.
11. **Rule F11 — Zero Deprecated Cloud Models:** Never expose retiring models (`gemini-2.5-*` [Dec 1, 2026], `gpt-5-nano` [Dec 11, 2026], `gpt-4o-mini` / `gpt-4.1*` [Jan 14, 2027], `gemini-3.6-flash` [Jan 28, 2027], `gemini-3.1-flash-lite` [May 7, 2027]). Only active GA models are permitted.
12. **Rule F12 — 100% Human-in-the-Loop AI Mutations:** No AI tool may directly insert, update, or delete database rows during `/ai/chat`. Every mutation tool returns a structured `Draft` (`needsConfirmation: true`) rendered as an interactive confirmation card in both `AiChatScreen` and `AppAiChatModal`, executed only via `POST /ai/confirm-action`.
13. **Rule F13 — UUID-Complete AI Prompt Context:** `formatSystemContext` must include exact record `id` UUIDs on accounts, categories, transactions, budgets, recurring bills, and saving goals so `update_*` and `delete_*` drafts never hallucinate IDs.
14. **Rule F14 — Zero Secret Logging & Request-Scoped RLS:** `RequestLoggerMiddleware` must redact `Authorization` headers and password fields; `SUPABASE_CLIENT` must set `persistSession: false`; all user data queries must run through `SupabaseService` (`SUPABASE_PUBLISHABLE_KEY` + user Bearer JWT).

---

## 4. Database Schema Additions & Active AI Model Matrix

### 4.1 Planned Additive SQL Schema Upgrades (`supabase/migrations/`)
Existing 16 tables in live project `your-supabase-project-ref` remain intact; new capabilities are added via clean forward migrations:

```sql
-- 1. Support Account-to-Account Transfers & Refund Links on transactions
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS transfer_to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS linked_recurring_id UUID REFERENCES public.recurring_transactions(id) ON DELETE SET NULL;

-- 2. Support Optional Account Balance Movement on Partner Settlements
ALTER TABLE public.settlements
  ADD COLUMN IF NOT EXISTS to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS note TEXT;

-- 3. Support Shared Household Budgets alongside Personal Budgets
ALTER TABLE public.budgets
  ADD COLUMN IF NOT EXISTS is_shared BOOLEAN NOT NULL DEFAULT false;

-- 4. Track Per-Partner Contributions on Shared Saving Goals
CREATE TABLE IF NOT EXISTS public.saving_goal_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES public.saving_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  amount_minor BIGINT NOT NULL, -- positive = contribution, negative = withdrawal
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Fix RLS Policies for Couples Collaboration & Privacy Shield
-- • transactions: enforce (is_hidden = false AND scope <> 'private') for non-owners on joint accounts
-- • transaction_allocations: allow household partners to insert/update split allocations on accessible transactions
-- • account_types: fix partner SELECT policy to check household member user_ids (not household_ids)
```

### 4.2 Active AI Model Matrix (Backend Defaults + Frontend Selector Chips)

| Tier / Group | Chip Label on Frontend | `provider` | Exact `model` ID | Role / Tier |
| :--- | :--- | :--- | :--- | :--- |
| **Smart Default** | `Auto (Local-First)` | `auto` | `default` | Pixel 11 $\rightarrow$ Mac Ollama (`E4B ⇄ E2B`) $\rightarrow$ `gemini-3.8-flash` $\rightarrow$ `gpt-5.4-mini` |
| **Pixel 11 On-Device** | `Pixel AICore (On-Device)` | `on-device` | `aicore` | Android system NPU foundational model on Pixel 11 |
| **Pixel 11 On-Device** | `AI Edge Gemma 4 E2B` | `ai-edge` | `gemma-4-e2b` | Downloaded AI Edge Gallery `.litertlm` Effective 2B (`E2B ⇄ E4B`) |
| **Pixel 11 On-Device** | `AI Edge Gemma 4 E4B` | `ai-edge` | `gemma-4-e4b` | Downloaded AI Edge Gallery `.litertlm` Effective 4B (`E4B ⇄ E2B`) |
| **Mac Local Ollama** | `Ollama Gemma 4 E2B` | `ollama` | `gemma4:e2b` | Fast local Effective 2B on Mac mini / MBP (`E2B ⇄ E4B` fallback) |
| **Mac Local Ollama** | `Ollama Gemma 4 E4B` | `ollama` | `gemma4:e4b` | **Local Ollama Default** — Effective 4B (`E4B ⇄ E2B` fallback) |
| **Mac Local Ollama** | `Ollama Gemma 4 12B` | `ollama` | `gemma4:12b` | Desktop-grade local Gemma 4 on Mac mini / MBP |
| **Mac Local Ollama** | `Ollama Llama 3.2 3B` | `ollama` | `llama3.2:3b` | Compact local Meta Llama option (+ dynamic `/ai/models` discovery) |
| **Gemini Cloud (1/4)** | `Gemini 3.5 Flash-Lite` | `gemini` | `gemini-3.5-flash-lite` | **Cheapest** active GA Gemini model |
| **Gemini Cloud (2/4)** | `Gemini 3.8 Flash` | `gemini` | `gemini-3.8-flash` | **Lower-Middle (Gemini Default)** fast agentic model |
| **Gemini Cloud (3/4)** | `Gemini 4 Hydrogen` | `gemini` | `gemini-4-hydrogen` | **Upper-Middle** Gemini 4 Flash-generation model |
| **Gemini Cloud (4/4)** | `Gemini 4 Neon` | `gemini` | `gemini-4-neon` | **Best** Gemini 4 deep reasoning model |
| **OpenAI Cloud (1/4)** | `GPT-5.4 Nano` | `openai` | `gpt-5.4-nano` | **Cheapest** active GA OpenAI model |
| **OpenAI Cloud (2/4)** | `GPT-5.4 Mini` | `openai` | `gpt-5.4-mini` | **Lower-Middle (OpenAI Default)** (`gpt-5.4-mini-2026-03-17`) |
| **OpenAI Cloud (3/4)** | `GPT-5.4` | `openai` | `gpt-5.4` | **Upper-Middle** flagship non-Pro model |
| **OpenAI Cloud (4/4)** | `GPT-5.4 Pro` | `openai` | `gpt-5.4-pro` | **Best** maximum-reasoning OpenAI model |

---

## 5. Target Full-Stack Vertical Slice Layout

```
finance-app-backend/
  src/
    controllers/
      health.controller.ts              # (Phase 1) GET /health (6h DB ping) & GET /health/db
      household.controller.ts           # (Phase 2) Partner invite, accept, cancel, unlink & status
      settlements.controller.ts         # (Phase 3) GET/POST/DELETE /settlements + Joint Top-Up calc
      accounts.controller.ts            # Existing + safe-to-spend & joint ownership visibility
      transactions.controller.ts        # Existing + splits, transfers, refunds & recurring PUT/post
      budgets.controller.ts             # Existing + month/year filter & shared household budgets
      savings.controller.ts             # Existing + shared pot contributions & withdrawals
      categories.controller.ts          # Existing + shared partner categories & income types
      ai-chat.controller.ts             # Existing + GET /ai/models local host discovery
    services/
      health.service.ts                 # (Phase 1) 6h throttled Supabase heartbeat
      household.service.ts              # (Phase 2) Atomic profile_shares + households + members sync
      settlements.service.ts            # (Phase 3) Debt clearing + Payday Joint Top-Up calculator
      dashboard-summary.service.ts      # Upgraded: payday=0 fix, frequency bills, transfer/refund rules
      analytics.service.ts              # Upgraded: UTC bounds, transfer exclusion, refund netting
      ai.service.ts                     # Upgraded: Multi-host Mac Ollama (E4B⇄E2B) -> Cloud fallback
      ai-chat.service.ts                # Upgraded: UUID context, 100% draft interception, £ prompts
    repositories/
      health.repository.ts              # (Phase 1) Minimal head:true ping on households
      household.repository.ts           # (Phase 2) Household & partner DB queries
      settlements.repository.ts         # (Phase 3) Settlements & balance adjustments
      transactions.repository.ts        # Upgraded: Atomic transaction + allocations + transfer writes
  test/
    unit/
      health.service.spec.ts            # (Phase 1) Heartbeat throttling & 503 readiness tests
      household.service.spec.ts         # (Phase 2) Partner invite/accept/unlink sync tests
      transactions-splits.spec.ts       # (Phase 2) 100%, 50/50, odd-penny, partner & refund tests
      settlements.service.spec.ts       # (Phase 3) Settle-up & Joint Top-Up calculator tests
      ai-routing-fallback.spec.ts       # (Phase 7) Multi-host Ollama E4B⇄E2B -> Gemini -> OpenAI tests

finance-app/
  modules/
    expo-local-ai/                      # (Phase 8) Android AICore & AI Edge LiteRT-LM native module
  src/
    services/
      household.ts                      # (Phase 5) Replaces raw supabase.from() in SettingsScreen
      settlements.ts                    # (Phase 5) Settle-up & Joint Top-Up API client
      localAi.ts                        # (Phase 8) On-device Pixel 11 inference & model manager
    components/
      dashboard/
        CoupleLedgerCard.tsx            # (Phase 5) Extracted <500L: Who-owes-whom + SettleUpModal
        JointTopUpCard.tsx              # (Phase 5) Extracted <500L: Payday joint transfer calculator
      transactions/
        TransactionForm.tsx             # (Phase 6) Refactored <500L container
        CoupleSplitSelector.tsx         # (Phase 6) Payer + 100%/50-50/Partner/Custom £ split UI
        TransferFields.tsx              # (Phase 6) From Account -> To Account selector
        TransactionFilterBar.tsx        # (Phase 6) Search, account, category, payer & scope chips
      ai/
        ModelSelectorBar.tsx            # (Phase 7) Shared Local/Gemini/OpenAI chip bar + host badge
        TransactionDraftCard.tsx        # (Phase 7) Upgraded with Account, Date, Payer & Split controls
        GenericActionDraftCard.tsx      # (Phase 7) Confirmation card for budget/bill/goal/settlement
```

---

## 6. Phased Milestones (Baby Steps Plan)

The roadmap is strictly partitioned into **5 Parts (Phases 0–9)**:
- **Part A (Phase 0):** Completed Foundation (`[x]`)
- **Part B (Phases 1–4):** Backend, Database & Financial Engine Tasks *(completed & unit-tested first)*
- **Part C (Phases 5–6):** Frontend Couples Workflows & Modular UI Wiring *(<500 lines per file)*
- **Part D (Phases 7–8):** Local-First AI Overhaul & Pixel 11 On-Device NPU Integration
- **Part E (Phase 9):** Documentation Consolidation & Full E2E Parity Verification

---

### PART A: COMPLETED V1 FOUNDATION (Already Live)

#### 🟢 Phase 0: Core Rebuild, Couples Schema Foundation & Live Cloud Deployment
- [x] **Milestone 0.1: Transaction Privacy Scope & Profile Settings Schema**
  - Added `transactions.scope` (`'private' | 'shared' | 'household'`), `sync_transaction_hidden_and_scope` trigger, and `profiles.payday_day` / `minimum_safe_buffer`.
- [x] **Milestone 0.2: 5-Tab Navigation Shell & Modular `MoneyHubScreen`**
  - Built `Dashboard`, `AI Assistant`, `Money Hub` (`AccountsTab`, `BudgetsTab`, `BillsTab`, `SavingsTab`, `CategoriesTab`), `Transactions`, and `Analytics` + header `Settings`.
- [x] **Milestone 0.3: Initial Backend AI ReAct Loop & Draft Confirmation Endpoint**
  - Implemented `AiToolRegistry`, `AiActionRouter`, `POST /ai/chat`, `POST /ai/confirm-action`, `TransactionDraftCard`, and `AccountDraftCard`.
- [x] **Milestone 0.4: Absolute Couples Schema & `DashboardSummaryService`**
  - Created `households`, `household_members`, `account_members`, `transaction_allocations`, and `settlements` with `bigint` minor units, minor-unit sync triggers, and `test/unit/financial-calculations.spec.ts`.
- [x] **Milestone 0.5: Analytics Filter Modes (`my_share` | `household` | `combined`)**
  - Implemented `GET /analytics` filter modes and segmented chart controls in `AnalyticsScreen.tsx`.
- [x] **Milestone 0.6: Live Supabase Cloud (`your-supabase-project-ref`) & Render Production Setup**
  - Migrated all 22 SQL migrations + `seed.sql` to live Supabase Cloud, separated `SUPABASE_PUBLISHABLE_KEY` (RLS) vs `SUPABASE_SECRET_KEY`, and fixed Render `dist/main` boot on `0.0.0.0`.

---

### PART B: BACKEND, DATABASE & COUPLES FINANCIAL ENGINE (Immediate Focus)

*Goal: Lock down security, keep-alive uptime, RLS policies, and 100% accurate couples backend APIs + unit tests before modifying UI screens.*

#### 🔵 Phase 1: Security Hardening, Core Date/Payday Fixes & Keep-Alive Health System
- [x] **Milestone 1.1: Redact Logged Secrets, Fix `SUPABASE_CLIENT` Session Isolation & Remove Dead Route**
  - Mask `authorization` headers and `password` body fields in `src/middleware/request-logger.middleware.ts`.
  - Add `auth: { persistSession: false, autoRefreshToken: false }` in `src/db/supabase.connection.ts` so `/auth/login` never contaminates the singleton server client.
  - Remove broken template `GET /all` (`users` table) route in `src/controllers/user.controller.ts`.
  - Add unit tests verifying secret redaction and client config.
- [x] **Milestone 1.2: Implement `HealthModule` (`/health` & `/health/db`) per `DOCS/keep_alive.md`**
  - Create `src/repositories/health.repository.ts`, `src/services/health.service.ts`, `src/controllers/health.controller.ts`, and `src/module/health.module.ts`.
  - `GET /health`: returns instant `HTTP 200` liveness JSON and triggers a tiny `head: true` Supabase ping at most once every 6 hours (`HEALTH_DB_PING_INTERVAL_MS`) so a single 10–14 min daytime external monitor (`07:00–23:59 UTC`) keeps both Render and Supabase awake within free-tier quotas.
  - `GET /health/db`: runs an immediate DB readiness probe (`200` vs `503`).
  - Exclude `'health'` and `'health/*path'` (Express 5 syntax) from `RequestLoggerMiddleware` in `src/app.module.ts`.
  - Add unit test suite `test/unit/health.service.spec.ts`.
- [x] **Milestone 1.3: Fix UTC/BST Month-Boundary Bug & Payday `0`-Days Bug**
  - Replace local-timezone `new Date(year, month - 1, 1).toISOString()` with `new Date(Date.UTC(...)).toISOString()` in `src/repositories/transactions.repository.ts` and `src/services/analytics.service.ts`.
  - Fix `calculatePaydayMetrics` in `src/services/dashboard-summary.service.ts` so `daysUntilPayday` returns `0` (not `30`) on payday itself, and return `partnerName: null` when no partner is linked.
  - Add unit tests in `test/unit/dashboard-summary.service.spec.ts` covering BST boundaries, payday day, and unlinked single-user state.

---

#### 🔵 Phase 2: Canonical Household Sync, RLS Privacy Fixes & Atomic Partner Allocations
*Goal: Make partner linking, shared permissions, and expense split allocations work atomically end-to-end.*

- [ ] **Milestone 2.1: Couples RLS & Schema Migration (`transactions`, `transaction_allocations`, `account_types`, `households`)**
  - Write a new Supabase SQL migration in `supabase/migrations/` and push to live cloud:
    - Fix `"Members can read visible transactions"` RLS on `public.transactions` to enforce `(user_id = auth.uid() OR (is_hidden = false AND scope <> 'private'))`.
    - Update `public.transaction_allocations` RLS write policy so an authenticated household member can insert/update/delete allocation rows for both partners on accessible household transactions.
    - Fix `public.account_types` partner `SELECT` policy to check household member `user_id`s instead of `household_id`s.
    - Update `handle_new_user()` so new signups automatically get a personal `households` + `household_members` row.
- [ ] **Milestone 2.2: Implement NestJS `HouseholdModule` & Unlock Partner Repository Filters**
  - Create `src/controllers/household.controller.ts`, `src/services/household.service.ts`, `src/repositories/household.repository.ts`, and `src/module/household.module.ts`:
    - `GET /household`: returns current partner profile, pending incoming/outgoing invites, and household ID.
    - `POST /household/invite`, `POST /household/accept`, `POST /household/cancel`, `DELETE /household/unlink`: atomically synchronizes `profile_shares`, merges/separates `households` + `household_members`, and triggers `account_members` updates on joint accounts.
  - Remove overly restrictive `.eq('user_id', userId)` filters in `CategoriesRepository.getAll`, `TransactionsRepository.update/delete` (for joint accounts), and `SavingsRepository.update` (for `is_shared = true` goals), relying on verified RLS + household ownership checks.
  - Add `test/unit/household.service.spec.ts`.
- [ ] **Milestone 2.3: Atomic `TransactionsService` Partner Splits, Payer Defaults & Refunds**
  - Upgrade `POST /transactions` and `PUT /transactions` in `TransactionsService` / `TransactionsRepository`:
    - Always populate `created_by_id = userId`.
    - Resolve `paid_by_id`: `null` when paid from a joint account (`is_joint = true`) unless explicitly overridden; `userId` (or specified partner UUID) on personal accounts.
    - Atomically insert/replace `public.transaction_allocations` supporting `allocation_mode: 'mine' | 'equal_split' | 'partner' | 'custom'` with deterministic odd-penny handling (`Rule F2`).
    - Support `type = 'refund'`: credits account balance and nets off category spend & partner allocations in `DashboardSummaryService` and `AnalyticsService`.
  - Add comprehensive unit tests in `test/unit/transactions-splits.spec.ts`.

---

#### 🔵 Phase 3: Couples Settlements, Account-to-Account Transfers & Joint Top-Up Calculator API
*Goal: Let partners clear Couple Ledger debt, move money between personal/joint/savings accounts without polluting spending stats, and calculate monthly payday joint contributions.*

- [ ] **Milestone 3.1: Database Migration for Transfers & Settlement Account Links**
  - Add `transfer_to_account_id` and `linked_recurring_id` to `public.transactions`, plus `to_account_id` and `note` to `public.settlements`.
  - Update `update_account_balance()` trigger so:
    - `type = 'transfer'` subtracts `amount` from `account_id` and adds `amount` to `transfer_to_account_id` (and reverses cleanly on `UPDATE`/`DELETE`).
    - `type = 'refund'` adds `amount` back to `account_id`.
- [ ] **Milestone 3.2: Implement NestJS `SettlementsModule` (`GET/POST/DELETE /settlements`)**
  - Create `src/controllers/settlements.controller.ts`, `src/services/settlements.service.ts`, `src/repositories/settlements.repository.ts`, and `src/module/settlements.module.ts`.
  - Support recording full or partial settlements (`from_user_id`, `to_user_id`, `amount_minor`, optional `from_account_id` & `to_account_id` to move bank balances atomically, `note`).
  - Add `test/unit/settlements.service.spec.ts`.
- [ ] **Milestone 3.3: Transfers Filtering & Monthly Payday Joint Top-Up Calculator Endpoint**
  - Ensure `DashboardSummaryService` and `AnalyticsService` exclude `type = 'transfer'` from Monthly Income, Monthly Expenses, and category pie charts.
  - Expose `GET /household/joint-topup` computing total monthly joint obligations (`Joint Recurring Bills + Shared Household Budgets + Shared Saving Targets`) and each partner's required transfer into the joint account (50/50 default or custom split).

---

#### 🔵 Phase 4: Shared Household Budgets, Recurring Bills Engine & Collaborative Savings APIs
*Goal: Upgrade Money Hub backend domains so budgets, recurring bills, and savings goals work natively across a two-person household.*

- [ ] **Milestone 4.1: Shared Household Budgets & Month/Year Filtering (`BudgetsModule`)**
  - Add `is_shared boolean DEFAULT false` to `public.budgets` + partner RLS `SELECT/UPDATE` policy when `is_shared = true`.
  - Upgrade `GET /budgets?month=&year=` to filter by cycle and return computed `spent_minor` + pacing status (`on_track | warning | over_budget`) using unified allocation math matching `DashboardSummaryService`.
- [ ] **Milestone 4.2: Recurring Bills `PUT`, `"Mark Paid"` & Frequency-Normalized Safe-to-Spend**
  - Add `PUT /transactions/recurring` and `POST /transactions/recurring/:id/pay` (creates the linked transaction with `linked_recurring_id` and advances `next_run_date` by `daily | weekly | monthly | yearly`), plus partner RLS visibility for bills on joint accounts.
  - Upgrade `DashboardSummaryService` to normalize non-monthly bill frequencies (`Rule F7`) and skip bills already paid in the current cycle.
- [ ] **Milestone 4.3: Collaborative Savings Contributions & Withdrawals (`SavingsModule`)**
  - Create `public.saving_goal_contributions` table + RLS for shared goals.
  - Add `POST /savings/:id/contribute` and `POST /savings/:id/withdraw` (optionally linked to a bank `account_id` transfer) and return per-partner contribution totals (`Eduardo £X · Monica £Y`) + monthly required saving pace from `target_date`.

---

### PART C: FRONTEND COUPLES WORKFLOWS & MODULAR UI WIRING (<500 Lines Per File)

*Goal: Wire all Part B backend capabilities into clean, component-driven Expo screens with zero files over 500 lines.*

#### 🟣 Phase 5: Dashboard Cockpit, Couple Settle-Up, Joint Top-Up & Partner Settings Wiring
- [ ] **Milestone 5.1: Refactor `DashboardScreen.tsx` (<500 Lines) + Error/Retry State & Greeting Fix**
  - Extract hero and widget sections into `src/components/dashboard/` so `DashboardScreen.tsx` stays well under 500 lines.
  - Add proper error state + **Retry** button on API failure (eliminating the infinite `"Connecting to secure vault..."` spinner) and fix the 5-character name truncation (`"Hello, Eduardo"`).
- [ ] **Milestone 5.2: Couple Ledger `"Settle Up"` Modal & History Drawer (`CoupleLedgerCard.tsx`)**
  - Hide Couple Ledger card when unlinked; when linked, add a **"Settle Up"** button opening `SettleUpModal` (pre-filled with exact amount owed, optional From/To accounts, and settlement history list) wired to `src/services/settlements.ts`.
- [ ] **Milestone 5.3: Monthly Payday Joint Top-Up Calculator Card (`JointTopUpCard.tsx`)**
  - Display monthly joint obligation breakdown on Dashboard / Money Hub and allow logging each partner's personal $\rightarrow$ joint transfer in 1 tap.
- [ ] **Milestone 5.4: Refactor `SettingsScreen.tsx` (<500 Lines) Onto `HouseholdService`**
  - Replace all direct `supabase.from("profile_shares" | "profiles")` calls in `SettingsScreen.tsx` with `src/services/household.ts` (`Rule 8` compliance), add `"Cancel Invite"` on pending invites, prevent self/duplicate invites, and fix the duplicate `"Settings Cog"` header.

---

#### 🟣 Phase 6: Modular Transactions (Splits / Transfers / Refunds) & Money Hub Full Parity
- [ ] **Milestone 6.1: Modularize `TransactionForm.tsx` & `TransactionsScreen.tsx` (<500 Lines) With Splits, Transfers & Refunds**
  - Split `TransactionForm.tsx` into `CoupleSplitSelector.tsx`, `TransferFields.tsx`, and `AccountCategoryPickers.tsx` (replacing `$` with `£` and fixing iOS `DateTimePicker` behavior).
  - Add 4 entry tabs (`Expense`, `Income`, `Transfer`, `Refund`), **Payer Selector** (`Me`, `Partner`, `Joint`), **Split Mode** (`100% Mine`, `50/50`, `100% Partner`, `Custom £`), and **3-Way Privacy Scope** (`Shared`, `Household`, `Private`).
  - Add `TransactionFilterBar.tsx` (text search + account, category, payer, scope, and type filter chips) to `TransactionsScreen.tsx`, and fix the misleading `"Shared"` badge on personal accounts.
- [ ] **Milestone 6.2: Upgrade `AccountsTab.tsx` & `CategoriesTab.tsx`**
  - `AccountsTab.tsx`: add **"Include in Safe-to-Spend"** switch (for ISAs/Savings), `"Joint 50/50"` badge on joint accounts, and Liquid Cash vs Total Net Worth header.
  - `CategoriesTab.tsx`: add **Expense / Income** type toggle on create/edit (`Salary`, `Bonus`), display shared partner categories, and fix `{ ...radius }` style spread bug.
- [ ] **Milestone 6.3: Upgrade `BudgetsTab.tsx` With Month Selector & Shared Household Budgets**
  - Add Month/Year switcher, **Personal vs Shared Household Budget** toggle, unified allocation progress bars matching Dashboard, and pacing status badges (`On Track`, `Watch`, `Over Budget`).
- [ ] **Milestone 6.4: Upgrade `BillsTab.tsx` With Due-Date Picker, Edit & `"Mark Paid"`**
  - Add billing date picker, frequency selector (`weekly`, `monthly`, `yearly`), Edit modal, due-date & account badges on each row, and **"Mark Paid"** button wired to `POST /transactions/recurring/:id/pay`.
- [ ] **Milestone 6.5: Upgrade `SavingsTab.tsx` With Shared Pots, Target Date & Contribute/Withdraw**
  - Add **"Shared with Partner"** switch, `target_date` picker + monthly saving target hint, **Withdraw** modal alongside **Contribute** (with optional bank account transfer), and per-partner contribution badges.

---

### PART D: LOCAL-FIRST AI ENGINE & PIXEL 11 ON-DEVICE NPU

*Goal: Prioritize free, private local inference across Pixel 11, Mac mini, and MacBook Pro (`Gemma 4 E4B ⇄ E2B` + Llamas), backed by active non-deprecated Gemini & OpenAI cloud models.*

#### 🟠 Phase 7: Multi-Host Local Ollama (`gemma4:e4b ⇄ e2b`), 4+4 Active Cloud Models & AI Safety Overhaul
- [ ] **Milestone 7.1: Multi-Host Ollama Probing, `E4B ⇄ E2B` Mutual Fallback & Active Cloud Defaults (`AiService`)**
  - Update `src/services/ai/models.ts` defaults: Ollama `gemma4:e4b` (fallback `gemma4:e2b`), Gemini `gemini-3.8-flash`, OpenAI `gpt-5.4-mini`.
  - Upgrade `OllamaProviderService` to probe configured local endpoints (`OLLAMA_MAC_MINI_URL` $\rightarrow$ `OLLAMA_MBP_URL` $\rightarrow$ `OLLAMA_URL`) with a fast `1.5s` health check, use `/api/chat`, automatically cross-fallback `gemma4:e4b ⇄ gemma4:e2b` if one tag isn't pulled, and expose `GET /ai/models` listing live reachable local Gemma/Llama tags.
  - Upgrade `AiService` so `Auto (Local-First)` runs **Local Ollama (`E4B ⇄ E2B`) $\rightarrow$ `gemini-3.8-flash` $\rightarrow$ `gpt-5.4-mini`**, and graceful fallback triggers if a directly selected local host is offline.
  - Add `test/unit/ai-routing-fallback.spec.ts`.
- [ ] **Milestone 7.2: Fix AI Context UUIDs, GBP Prompts & 100% Draft Interception (`AiChatService`)**
  - Include exact record `id` UUIDs in `formatSystemContext` (`Rule F13`) so `update_*` and `delete_*` actions never hallucinate IDs.
  - Convert all 14+ mutation tools (including new `create_transfer`, `create_settlement`, `create_recurring_transaction` with `account_id`/`type`, `update_*`, `delete_*`) to return confirmation drafts (`Rule F12`) instead of mutating Supabase directly.
  - Fix `confirmTransactionDraft` to preserve `date`, keep `paid_by_id = null` on joint accounts, and atomically write `transaction_allocations` (`Rule F2`).
  - Enforce **`£` GBP** across `src/services/ai/prompts.ts` (`Rule F8`) and fix multi-turn `role` mapping in Gemini/OpenAI/Ollama providers.
- [ ] **Milestone 7.3: Update Frontend Model Selector (Remove Deprecated Models + Persist Selection)**
  - Update `src/types/ai.ts` (`Rule F11`): remove all retiring models (`gemini-2.5-*`, `gpt-4o-mini`, `gpt-4.1*`, `gpt-5-nano`) and configure the active chips from Section 4.2 (`Auto Local-First`, Pixel On-Device chips, Mac Ollama `Gemma 4 E2B`, `Gemma 4 E4B`, `Gemma 4 12B`, `Llama 3.2 3B`, 4 Gemini GA chips, and 4 OpenAI GA chips).
  - Persist selected default model and custom Mac mini / MBP Ollama URLs in `useSettingsStore.ts` + `SettingsScreen.tsx`.
- [ ] **Milestone 7.4: Modularize `AiChatScreen.tsx` & `AppAiChatModal.tsx` (<500 Lines) + Full Draft Cards**
  - Extract shared chat UI & `ModelSelectorBar.tsx` so both `AiChatScreen.tsx` and `AppAiChatModal.tsx` are under 500 lines and **both** render `TransactionDraftCard`, `AccountDraftCard`, `GenericActionDraftCard`, and `choices`.
  - Upgrade `TransactionDraftCard.tsx` with Account, Date, Payer, and Split (`100%` / `50/50` / `Partner`) controls, and fix the confirmation receipt `type` bug so green receipts always render.

---

#### 🟠 Phase 8: Pixel 11 On-Device AI (`Android AICore` + `Google AI Edge Gallery / LiteRT-LM`) & Receipt Vision
*Goal: Run Gemma 4 E2B/E4B & system Nano directly on the Pixel 11's Tensor NPU for zero-latency, offline-capable AI logging and receipt scanning.*

- [ ] **Milestone 8.1: Create Expo Native Local AI Module (`modules/expo-local-ai`)**
  - Build a clean Kotlin Expo Module wrapping **Android AICore** and **Google AI Edge / LiteRT-LM** (`.litertlm` / MediaPipe GenAI runtime) with safe no-op fallbacks on iOS, Web, and Expo Go.
- [ ] **Milestone 8.2: Pixel 11 AI Edge Gallery Model Discovery & Settings Manager**
  - Add on-device status & model file picker/verifier in `SettingsScreen` detecting `AICore` availability and downloaded **AI Edge Gallery** models (`gemma-4-e4b` and `gemma-4-e2b`) on Pixel 11, enforcing `E4B ⇄ E2B` mutual fallback (`Rule F10`).
- [ ] **Milestone 8.3: Wire Tier-1 On-Device Inference Into `AiChatService` (`src/services/localAi.ts`)**
  - Fetch privacy-safe user financial context from NestJS, execute the JSON ReAct prompt locally on Pixel 11 NPU when `Auto (Local-First)` or an On-Device chip is active, display resulting Draft Confirmation Cards, and commit confirmed actions via `POST /ai/confirm-action` (seamlessly falling back to Mac Ollama $\rightarrow$ Cloud if on-device inference is unavailable).
- [ ] **Milestone 8.4: Multimodal Receipt Photo Scanner (`AiChatScreen` & `TransactionsScreen`)**
  - Add camera/gallery receipt capture extracting merchant, date, `£` total, suggested category, and couple split via Gemma 4 E2B/E4B / Gemini 3.8 Flash vision straight into an editable `TransactionDraftCard`.

---

### PART E: DOCUMENTATION CONSOLIDATION & FINAL PARITY AUDIT

#### 🟡 Phase 9: Clean Up Obsolete Docs, Sync Architecture Guides & Full E2E Verification
- [ ] **Milestone 9.1: Delete Foreign/Obsolete Docs & Merge Duplicate AI Guides**
  - Delete foreign `finance-app-backend/DOCS/JWT_MASTER_GUIDE.md` and obsolete `finance-app/DOCS/supabase_migrations.md` & `EXPO_CLEAN_SLATE_SETUP_GUIDE.md`; archive `rebuild_map.md` & `APP_CONCEPT_AND_ARCHITECTURE_MAP.md`; merge `AI-overview-logic.md` into `AI_ARCHITECTURE_GUIDE.md`.
- [ ] **Milestone 9.2: Sync All Living Architecture, Schema, Deployment & User Guides**
  - Update `DATABASE_SCHEMA_GUIDE.md` (all tables, columns, triggers, RLS), `backend_architecture.md`, `frontend_architecture.md`, `architecture.md`, `production-deployment-guide.md`, `USER_SETUP_GUIDE.md`, and `Rules.md` to 100% match shipped code.
- [ ] **Milestone 9.3: Final UI Polish, Dead-Code Cleanup & Full-Stack Regression Suite**
  - Remove dead frontend files (`AiFloatingButton.tsx`, duplicate `dashboard/StatCard.tsx`, legacy `Button.tsx`), persist Dark Mode in `useThemeStore.ts`, fix remaining double headers, verify every `.tsx` file is <500 lines, and pass 100% of backend + frontend test, lint, and build checks.

---

## 7. Verification & Mathematical Parity Testing Protocol

For every baby-step milestone:
1. **Minor-Unit Conservation Check:** Verify $\sum \text{transaction\_allocations.amount\_minor} = \text{transactions.amount\_minor}$ across `100% Mine`, `50/50` (including odd-penny amounts like `£10.01`), `100% Partner`, and `Custom £` splits.
2. **Couple Debt & Settlement Parity:** Verify paying `£50.00` split `50/50` from `HSBC Main` increases `netOwedToMe` by `+£25.00`, paying from `Lloyds Joint Current` adds `£0.00` debt, and logging a `£25.00` Settlement resets `netOwedToMe` to `£0.00`.
3. **Transfer & Refund Isolation:** Confirm transferring `£700.00` from `HSBC Main` $\rightarrow$ `Lloyds Joint Current` updates both balances by `±£700.00` while changing Monthly Income and Monthly Expenses by `£0.00`.
4. **Privacy Shield Verification:** Confirm a `scope = 'private'` transaction created by Eduardo never appears in Monica's `/transactions`, `/dashboard/summary`, `/analytics`, or AI prompt context—even on a joint account.
5. **Local-First Failover Benchmark:** Verify that when Mac mini / MBP Ollama is unreachable, the `1.5s` probe fails over cleanly to `gemini-3.8-flash` / `gpt-5.4-mini` without throwing `HTTP 500`.
6. **Zero Regression Gate:** Run `npm test && npm run lint && npm run build` on `finance-app-backend` and `npx tsc --noEmit && npm test && npm run lint` on `finance-app` before marking any checkbox `[x]`.

---

## 8. Edge Cases & Resilience

- **Mac mini & MacBook Pro Powered Off / Away from Home:** Fast `1.5s` AbortController probe on Ollama endpoints prevents hanging requests and transparently routes to Pixel 11 On-Device NPU or Cloud (`gemini-3.8-flash` $\rightarrow$ `gpt-5.4-mini`).
- **Missing One Gemma 4 Edge Variant (`E4B` vs `E2B`):** Both Ollama and Pixel 11 AI Edge check model availability and automatically swap `E4B ⇄ E2B` before escalating to cloud APIs.
- **Odd-Penny Couple Splits (`£0.01` Rounding):** Deterministic integer division (`Math.floor(amountMinor / 2)` + remainder `amountMinor % 2` assigned to payer/creator) prevents constraint trigger `verify_transaction_allocations_total` failures.
- **UK Summer Time (`BST` / `UTC+1`) Month Transitions:** All month/cycle start & end timestamps use `Date.UTC` so transactions on the 1st of the month at `00:15 BST` never leak into the previous month's totals.
- **Render & Supabase Free-Tier Idle Limits:** Daytime `GET /health` pings (`07:00–23:59 UTC`, ~527 Render hrs/mo < 750 limit) keep Render warm while the 6-hour throttled `head: true` DB heartbeat keeps Supabase well inside its 7-day auto-pause window.
