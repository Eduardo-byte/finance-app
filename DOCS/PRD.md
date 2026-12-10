# PRD: Finance App — Forward-Looking Financial Planning, Couples Cash Flow, Forecasting, Debt Management & Local-First AI Copilot

**Status:** Active Unified Master PRD (Parts A–E Complete — v1.1.0 Shipped; Part F Phases 15–20 Active)  
**Updated:** 2026-12-10  
**Author:** Eduardo Brito (Personal & Couples Financial Planning Architecture for Eduardo & Monica)  
**Reference Docs:**
- `DOCS/USER_SETUP_GUIDE.md` — End-user onboarding, couples splitting, and household cashflow workflows
- `DOCS/architecture.md` — High-level full-stack architecture across `finance-app` and `finance-app-backend`
- `DOCS/frontend_architecture.md` — React Native / Expo 55 screen, component, store, and service registry
- `DOCS/production-deployment-guide.md` — Supabase Cloud + Render + Expo EAS deployment runbook
- `DOCS/COMMANDS.md` — Daily developer startup, tunnel, testing, and deployment commands
- `../finance-app-backend/DOCS/backend_architecture.md` — NestJS 11 controller, service, repository, and middleware registry
- `../finance-app-backend/DOCS/DATABASE_SCHEMA_GUIDE.md` — PostgreSQL 17 tables, minor-unit columns, triggers, and RLS policies
- `../finance-app-backend/DOCS/AI_ARCHITECTURE_GUIDE.md` — ReAct agent loop, tool registry, draft interception, and model routing
- `../finance-app-backend/DOCS/keep_alive.md` & `CRON_KEEP_ALIVE_SETUP.md` — Render & Supabase Free-Tier health & keep-alive setup
- `../finance-app-backend/DOCS/Rules.md` — Mandatory Global Development Protocol & Engineering Rules

---

## 1. Vision, Context & Core Questions Answered

### 1.1 Objective
Evolve our live React Native (Expo 55) + NestJS 11 + Supabase Cloud PostgreSQL 17 app beyond historical expense tracking into a **comprehensive, deterministic, forward-looking financial planning system** for individuals and couples with separate or mixed finances.

> **Core Principle:** The application should not merely tell you where your money went—it must tell you **where your finances are going**, without unnecessary anxiety, without arbitrary health scores, and without AI-generated arithmetic.

### 1.2 Questions the Application Must Answer Immediately (Deterministically)
Every answer below is calculated exclusively in deterministic backend TypeScript / SQL using integer minor units (pence), never LLM mental math:
1. How much money do I actually have available today?
2. How much can I safely spend before my next payday?
3. Which bills have already been paid, and which bills are still outstanding?
4. How much of my balance is committed to future expenses?
5. Can I afford a holiday or a significant purchase (e.g., sofa, car, phone)?
6. Can I save my target amount this month?
7. How much outstanding debt do I have, and when will each commitment end?
8. How much monthly disposable income will I recover when a loan finishes?
9. Should I repay a debt early or retain my emergency savings?
10. What happens if I transfer a credit card balance to another 0% interest card?
11. What will my financial position look like in **3, 6, 12, and 24 months**?
12. Am I genuinely experiencing financial difficulties, or do I simply have several manageable financial commitments?

### 1.3 Target Full-Stack Architecture
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                    Expo 55 Mobile Client (iOS / Android / Pixel 11)                    │
│  • Preserved 5-Tab Shell: Dashboard | AI Assistant | Money Hub | Transactions | Analytics
│  • Header: Settings (Household, Payday/Cycle, Calm Alerts, Local AI Host Manager)      │
│  • Tier-1 On-Device AI (Pixel 11): Android AICore ⇄ AI Edge LiteRT (Gemma 4 E2B / E4B) │
└──────────────────────────┬─────────────────────────────────────────────┬───────────────┘
                           │ HTTPS REST + Bearer JWT (apiClient.ts)      │ LAN / Tailscale
                           ▼                                             ▼
┌─────────────────────────────────────────────────────────────────┐  ┌───────────────────┐
│               finance-app-backend (NestJS 11 / Render)          │  │ Mac mini / MBP    │
│  • Strict Layered Slices: Controller ──► Service ──► Repository │─▶│ Local Ollama      │
│  • Deterministic Financial Engines (Integer Pence / Minor):     │  │ • gemma4:e4b ⇄ e2b│
│    - Payday-Cycle Safe-to-Spend v2 (Expandable Breakdown)       │  │ • gemma4:12b      │
│    - Financial Calendar & Planned-Event Reconciliation          │  │ • llama3.2:3b     │
│    - Debt Management & 0% Balance Transfer Simulator            │  └───────────────────┘
│    - 24-Month Cash Flow Forecast & Isolated What-If Scenarios   │
│    - Temporary Holiday Budget Override Calculator               │  Tier-3 Cloud Safety
│    - UK Statement Importer (HSBC / Chase / Revolut — Local Only)│          ▼
│    - Calm Financial Alerts & Factual Analytics                  │ ┌────────────────────┐
│  • HealthModule (/health 6h DB heartbeat, /health/db)           │ │ Active Cloud LLMs  │
│  • AiChatService (5-Turn ReAct + Planning Tools + Draft Cards)  │ │ (Zero Deprecated)  │
└──────────────────────────┬──────────────────────────────────────┘ │ • Gemini 3.5/3.8/4 │
                           │ Request-Scoped Publishable Key + JWT   │ • OpenAI GPT-5.4*  │
                           ▼ (Strict PostgreSQL RLS)                └────────────────────┘
┌─────────────────────────────────────────────────────────────────┐
│             Supabase Cloud PostgreSQL 17 (your-supabase-project-ref) │
│  • Existing 16 Tables (24 Migrations Synced): households,       │
│    accounts, account_members, transactions, allocations,        │
│    settlements, budgets, recurring, saving_goals, categories    │
│  • Planned Additive Tables: income_sources, planned_events,     │
│    debts, debt_payments, temporary_budget_plans/items,          │
│    saving_goal_contributions, financial_scenarios,              │
│    statement_imports/rows, financial_alerts, alert_preferences  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Repository Audit, Gap Analysis & PRD Conflict Resolution (Deliverables 1–3 & 10)

### 2.1 Assessment of Currently Implemented Functionality (As of 2026-12-01)
| Domain | Current Shipped State | Verification Status |
| :--- | :--- | :--- |
| **Core Stack & Cloud** | Expo 55 (5 bottom tabs + Settings), NestJS 11 (`Controller → Service → Repository`), Supabase Cloud PostgreSQL 17 (`24/24` migrations), Render deployment (`0.0.0.0`) + `cron-job.org` keep-alive. | Live & Verified |
| **Security & Observability** | `RequestLoggerMiddleware` secret redaction (`Authorization`, cookies, passwords, JWTs), stateless server Supabase clients (`persistSession: false`), `HealthModule` (`/health` 6h DB ping + `/health/db`), dead `GET /all` removed. | **Phase 1 `[x]`** |
| **Date & Payday Math** | Shared UTC month-boundary helper (`src/utils/date.util.ts`) across transactions/analytics/dashboard, `daysUntilPayday = 0` on payday itself, `partnerName: null` when unlinked. | **Phase 1 `[x]`** |
| **Couples RLS & Household Sync** | Non-recursive `SECURITY DEFINER` helpers, strict `scope <> 'private'` shield on `transactions` & `transaction_allocations` (including joint accounts), fixed `account_types` partner `SELECT`, `handle_new_user()` household provisioning, `HouseholdModule` (`/household` invite/accept/cancel/unlink), unlocked partner repository filters. | **Phase 2 `[x]`** |
| **Atomic Splits & Refunds** | `replace_transaction_allocations` `SECURITY INVOKER` RPC, `created_by_id` + joint/personal `paid_by_id` defaults, `'mine' | 'equal_split' | 'partner' | 'custom'` with deterministic odd-penny assignment, `type = 'refund'` credit balance trigger + Dashboard/Analytics netting. | **Phase 2 `[x]`** (108 backend + 19 frontend tests passing) |

### 2.2 Feature Gap Analysis (Complete vs. Partial vs. Missing)
| Capability Area | Status | What Already Exists | Exact Remaining Gap |
| :--- | :--- | :--- | :--- |
| **Personal vs Household Separation** | `Partial` | `households`, `account_members`, `transaction_allocations`, `scope = 'private'`, Analytics `my_share / household / combined`. | No Personal ⇄ Household toggle on Dashboard; no distinction between **Agreed Financial Responsibility** (zero partner debt) vs **Reimbursable Shared Expenses** (`responsibility_type`); personal view must strictly exclude partner's salary & partner-owned debts. |
| **Payday-Based Planning** | `Partial` | `profiles.payday_day`, `daysUntilPayday`, `nextPaydayDate`. | Cash flow & budgets still aggregate by calendar month only; no `income_sources` (multiple incomes, expected vs received), no weekend/UK bank-holiday adjustment, no payday-cycle opening/closing balances. |
| **Accurate Safe-to-Spend Engine** | `Partial` | Basic formula (`safeToSpendBalance - remainingReservedBudgets - totalRecurring - minimumSafeBuffer`). | Double-counts bills inside budgeted categories; doesn't normalize weekly/yearly bills or skip already-paid bills; omits debt payments, pending transactions & unfulfilled savings targets; lacks 5 separate metrics + expandable derivation breakdown. |
| **Transfers & Settlements** | `Missing` | `public.settlements` table exists; `AnalyticsService` skips `'transfer'`. | No `transfer_to_account_id` column/trigger, no `SettlementsModule` (`GET/POST/DELETE /settlements`), no internal savings transfer / credit-repayment double-count protection. |
| **Financial Calendar & Planned Events** | `Missing` | `recurring_transactions` list only. | No `planned_events` model (`planned | due | paid | overdue | cancelled | skipped`), no Month/Week/Timeline calendar with daily running balance, no low/negative buffer highlighting, no planned-to-posted transaction reconciliation. |
| **Debt & Credit Management** | `Missing` | Accounts have generic `type = 'credit_card'`. | No `debts` / `debt_payments` domain differentiating revolving vs fixed-term liabilities, promo 0% APR expiry dates, required monthly payoff before promo end, loan completion date & recovered monthly disposable income, early settlement, or principal-vs-consumption accounting. |
| **0% Balance Transfer Simulator** | `Missing` | None. | No simulator calculating transfer fee, new balance, required monthly payment before promo expiry, total cost, cash-flow/savings impact, or comparison vs paying from savings/income with explicit unconfirmed-approval warning. |
| **Savings & Emergency Fund Resilience** | `Partial` | `saving_goals` table + CRUD + partner update RLS. | No goal categories (`emergency_fund`, `holiday`, `vehicle`, `annual_mot`, `christmas`, `house_deposit`), no `is_protected` emergency fund flag, no months-of-coverage metric, no `saving_goal_contributions` transfer log, no repeated-emergency-withdrawal warning. |
| **24-Month Deterministic Forecast Engine** | `Missing` | None. | No 24-month daily/monthly projection engine (optimistic/expected/conservative) incorporating balances, income, bills, planned events, debt payoff stops, promo deadlines, and savings with calculation traceability. |
| **What-If Financial Simulator** | `Missing` | None. | No isolated `financial_scenarios` simulator for sofa/car/phone/loan/credit-payoff/balance-transfer/holiday/salary-change/job-loss/repair/consolidation compared against baseline with explicit confirm-to-convert. |
| **Holiday / Temporary Monthly Budgets** | `Missing` | Standard `budgets` table only. | No `temporary_budget_plans` / `temporary_budget_items` overrides protecting standard monthly budgets while computing safe holiday allocation. |
| **UK Bank Statement Import (HSBC/Chase/Revolut)** | `Missing` | None. | No local CSV/PDF importer pipeline with merchant normalization, internal transfer / refund / salary / recurring / credit-repayment detection, duplicate fingerprinting, opening/closing balance reconciliation, and manual review queue. |
| **Financial Analytics & Factual Insights** | `Partial` | Category & nature pie charts + 3 scopes. | Missing Fixed vs Variable, Essential vs Discretionary, Merchant breakdown, Monthly Debt Repayments, Actual Net Savings, Net Position trends, factual anomaly detection; currently shows an arbitrary `Budget Health Score (0–100)`. |
| **Financial Alerts** | `Missing` | None. | No configurable calm alerts (`90/60/30/7`-day promo expiry, upcoming bills, card deadlines, loan completion, low projected balance, overdraft risk, missed savings, annual expenses). |
| **Local-First AI Financial Copilot** | `Partial` | 5-turn ReAct loop + partial Draft Cards. | Retiring cloud models still listed; lacks Mac Ollama multi-host (`gemma4:e4b ⇄ e2b`), Pixel 11 On-Device (`AICore`/`AI Edge`), UUID context, 100% draft interception, and deterministic financial planning read tools. |

### 2.3 Existing Financial Calculation Errors & Architectural Risks Identified
1. **Bill + Budget Double Counting:** `DashboardSummaryService` subtracts both `remainingReservedBudgets` and `totalRecurring`; any recurring bill in a budgeted category is deducted twice.
2. **Unnormalized & Already-Paid Recurring Bills:** `totalRecurring` sums raw `recurring_transactions.amount` regardless of frequency (`weekly`/`yearly`) and does not exclude bills already paid in the current cycle.
3. **Missing Account Purpose & Credit/Overdraft Guardrails:** `accounts` relies on a single `included_in_safe_to_spend` boolean with no `account_purpose` (`spending | savings | emergency_fund | credit_card | overdraft`) or explicit exclusion of credit limits / overdraft limits / emergency savings from disposable cash.
4. **Agreed Responsibility Treated as Partner Debt:** Any personal-account expense with a partner allocation currently adds to `Couple Ledger` debt (`expenseContributionBalanceMinor`). When one partner pays rent (`£1,200`) and the other pays bills/groceries (`£710.73` + `£600`) by mutual agreement, zero debt should be created unless explicitly marked `reimbursable_split`.
5. **Arbitrary Financial Health Score (`0–100`):** `DashboardSummaryService` computes `budgetHealth = round((1 - spentRatio) * 100)`, which gives misleading panic/confidence signals and violates the factual, explainable insights requirement.
6. **Calendar-Month Hardcoding:** `DashboardSummaryService` anchors monthly metrics to `YYYY-MM-01` rather than supporting the user's payday-to-payday cycle (`e.g., 4th → 4th`).
7. **Frontend Size Cap & Legacy Direct DB Calls:** `DashboardScreen.tsx` (635 lines), `SettingsScreen.tsx` (624 lines — still calls `supabase.from("profile_shares")`), `TransactionsScreen.tsx`, `AnalyticsScreen.tsx`, and `AiChatScreen.tsx` exceed the 500-line component rule and require modular refactoring.
8. **AI Hallucination & Privacy Risks:** Without deterministic planning tools, asking the AI *"Can I afford £800 for a holiday?"* or *"What happens when my loan ends in July?"* risks LLM math hallucinations; additionally, bank statement imports must **never** transmit raw statements to external cloud AI providers.

### 2.4 Conflicts & Redundancies Resolved With the Existing PRD (Deliverable 10)
1. **Replaced Arbitrary `Budget Health Score (0–100)`:** Removed from target Dashboard UX; replaced with deterministic **Safe-to-Spend Breakdown**, **Emergency Fund Coverage (months)**, and factual budget pacing badges.
2. **Upgraded Couple Accounting Model (No Forced Debt or Forced Equal Pooling):** Added `responsibility_type` (`personal | agreed_responsibility | reimbursable_split`) so couples with separate salaries and divided bills never accrue unwanted partner debt; kept `JointTopUpCard` optional (supporting fixed £ or % contributions, displayed only if the couple uses a joint account).
3. **Upgraded Calendar-Month-Only Engine to Dual Cycle (`Payday Cycle` + `Calendar Month`):** Payday-based cycle becomes a first-class mode alongside calendar-month reporting, sharing UTC date safety (`Rule F8`).
4. **Replaced Automatic LLM Dashboard Insights:** Dashboard insights are now **100% deterministic, instant, and factual** (zero LLM dependency to load Dashboard); AI Copilot stays interactive and calls deterministic backend services for all planning calculations.
5. **Unified Recurring Bills Into Financial Calendar:** Old Milestone 4.2 (`BillsTab` `"Mark Paid"` + frequency normalization) merges cleanly into **Phase 5 (Financial Calendar & Planned Events)** so recurring bills, income, debt repayments, and one-off future expenses share ONE reconciliation model with zero duplication.

---

## 3. Mandatory Governance & Financial Correctness Rules

### 3.1 Global Development Protocol Rules
1. **Never Code Without Prior Implementation Plan:** Always present an implementation plan and obtain explicit approval before modifying source code.
2. **One Task at a Time (TDD for Financial Math):** Implement one milestone/sub-task at a time, write tests first for financial calculations, run tests + linters + builds, update docs & completed-tasks logs, and **stop to ask for confirmation**.
3. **Mandatory Confirmation Footer:** End every completed task response with `Confirm if you want me to move to the next task.`
4. **Completed Tasks Logs (Human Frontend Walkthrough Required):** Update `finance-app-backend/DOCS/backend-completed-tasks.md`, `finance-app/DOCS/frontend-completed-tasks.md`, and `finance-app/DOCS/completed-tasks.md` on every task with step-by-step frontend verification instructions and zero secrets.
5. **Frontend Cap & Navigation:** No `.tsx` file may exceed **500 lines**. Keep the existing **5 bottom tabs** (`Dashboard`, `AI Assistant`, `Money Hub`, `Transactions`, `Analytics` + header `Settings`); do not add unnecessary top-level tabs.
6. **Backend Layering & Test Placement:** Strict `Controller ──► Service ──► Repository` in NestJS; unit tests live in `finance-app-backend/test/unit/*.spec.ts` (never inside `src/`).

### 3.2 Financial, Privacy & Local-First AI Non-Negotiables (`Rule F1–F20`)
1. **Rule F1 — Integer Minor-Unit Truth (`bigint` Pence):** Store and sum all monetary math in integer pence (`*_minor`) with explicit rounding rules; convert to `£` only at presentation boundaries.
2. **Rule F2 — Atomic Allocation Conservation:** Every `expense` or `refund` atomically maintains `transaction_allocations` summing exactly to `amount_minor`; odd-penny remainders on 50/50 splits go deterministically to payer/creator.
3. **Rule F3 — Four-Way Couple Accounting Distinction:** Strictly distinguish **(1) Agreed Financial Responsibility** (`agreed_responsibility`, `£0` partner debt), **(2) Actual Payment Responsibility** (`paid_by_id` personal vs `null` joint), **(3) Reimbursable Shared Expenses** (`reimbursable_split`, accrues Couple Ledger debt), and **(4) Explicit Settlements** (`public.settlements`).
4. **Rule F4 — Strict Personal vs Household View Isolation:** Personal view **never** includes the partner's salary, partner-owned accounts, or partner-owned debts unless the user explicitly toggles **Household View**.
5. **Rule F5 — Transfers, Savings Movements, Refunds & Debt Repayments Segregation:**
   - Internal **Transfers** (including HSBC/Chase/Revolut movements and savings deposits/withdrawals) have `£0` income/expense impact.
   - **Refunds** credit the account and subtract from category spend & partner allocations (never Income).
   - **Credit Card / Loan Principal Repayments** update debt balances and cash flow without double-counting card purchases as new consumption expenditure.
6. **Rule F6 — Strict `scope = 'private'` Shield:** Private transactions and accounts remain invisible to the partner in PostgreSQL RLS (even on joint accounts), REST APIs, Analytics, Forecasts, and AI context.
7. **Rule F7 — Canonical Household Synchronization:** Partner invite/accept/cancel/unlink atomically syncs `profile_shares`, `households`, `household_members`, and joint `account_members`.
8. **Rule F8 — Zero Double-Counting Safe-to-Spend & Reconciliation:** Never subtract already-paid bills, never subtract the same commitment in both a recurring/planned event and a budget reservation, never treat emergency savings / credit limits / overdraft limits / unreceived expected income as disposable cash today, and reconcile planned events to real transactions 1-to-1.
9. **Rule F9 — UTC Date Boundaries & Payday-Cycle Precision:** Construct all calendar & payday-cycle bounds in UTC (`Date.UTC`), return `daysUntilPayday = 0` on payday itself, and support weekend/UK bank-holiday payday shifts where configured.
10. **Rule F10 — Honest Debt & Balance Transfer Modeling:** Differentiate revolving credit from fixed-term instalments; never assume minimum card payments clear promotional balances before expiry; automatically stop fixed-term loan repayments after completion date in forecasts; explicitly flag unconfirmed credit approvals in balance transfer simulations.
11. **Rule F11 — Isolated Scenarios & Non-Destructive Temporary Budgets:** What-If scenarios never mutate real financial tables until explicitly converted; temporary holiday monthly overrides never alter standard monthly budgets.
12. **Rule F12 — Idempotent, Privacy-Preserving Bank Statement Imports:** Statement imports (HSBC, Chase, Revolut PDF/CSV) enforce idempotent fingerprinting, reconcile opening/closing balances, require user review before committing, flag uncertain rows as `review_required`, and **never** transmit raw bank statements to external AI providers.
13. **Rule F13 — Factual, Non-Judgmental Insights & Calm Alerts:** Avoid arbitrary financial health scores; evaluate liquidity, interest cost, commitments, and resilience factually; having multiple 0% instalment plans does not automatically indicate distress.
14. **Rule F14 — Deterministic Math Only (Zero AI Arithmetic):** All planning, Safe-to-Spend, debt, transfer, holiday, and 24-month forecast answers are computed in deterministic backend services; the AI Copilot retrieves them via authorized read tools, explains assumptions, distinguishes facts from projections, and never requires cloud AI for core app functionality.
15. **Rule F15 — Configurable Multi-Tier AI Routing, Phone + Mac Split & Mutual `Gemma 4 E4B ⇄ E2B` Fallback:** `Auto` mode follows each user's configurable Settings provider priority order (`public.profiles.ai_provider_order`), splitting **Phone On-Device (`on_device`)** and **Mac Local Ollama (`ollama`)** into distinct selectable tiers alongside **OpenAI** and **Gemini** (Phase 9B ships `OpenAI / Gemini / Mac Ollama`; Phase 13 adds `Phone On-Device` with `Phone First` & `Mac First` presets plus an optional **"Local Only — Never Call Paid Cloud"** guard). Local tiers execute two layers of free internal fallback before ever touching paid cloud: **Tier 1 Phone** (`RAM-aware Gemma 4 E4B ⇄ E2B` via LiteRT-LM on both Pixel 11 and Pixel 9a, plus optional Android AICore on Pixel 11) → **Tier 2 Mac Ollama** (`1.5s` multi-host reachability probe `Mac mini → MacBook Pro → OLLAMA_URL`, `120s` inference timeout, `gemma4:e4b ⇄ gemma4:e2b` → installed local tags) → **Tier 3 Paid Cloud**. Direct model chips remain strictly honest (never silently spending cloud quota or hijacking an explicitly selected model).
16. **Rule F16 — Zero Deprecated Cloud Models:** Only active GA models are permitted (never expose retiring `gemini-2.5-*`, `gpt-5-nano`, `gpt-4o-mini`, `gpt-4.1*`, `gemini-3.6-flash`, `gemini-3.1-flash-lite`).
17. **Rule F17 — 100% Human-in-the-Loop AI Mutations & UUID-Complete Context:** Every AI mutation tool returns a confirmation draft (`needsConfirmation: true`) executed only via `POST /ai/confirm-action`; `formatSystemContext` always includes exact UUIDs so updates/deletes never hallucinate IDs.
18. **Rule F18 — Zero Secret Logging & Request-Scoped RLS:** `RequestLoggerMiddleware` redacts auth headers, cookies, passwords, and tokens; `SUPABASE_CLIENT` sets `persistSession: false, autoRefreshToken: false`; all user queries run through RLS-scoped `SupabaseService`; never log raw statement data.

---

## 4. Database Schema Extensions & Active AI Model Matrix (Deliverable 4)

### 4.1 Additive Forward SQL Schema Extensions (`supabase/migrations/`)
All 16 existing tables and 24 synced migrations in `your-supabase-project-ref` remain intact. New domains are introduced strictly via non-destructive forward migrations with PostgreSQL RLS and `bigint` minor-unit columns:

```sql
-- A. Profile Payday-Cycle & Income Preferences (Phase 4)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS payday_weekend_adjustment TEXT NOT NULL DEFAULT 'none', -- 'none' | 'previous_working_day' | 'next_working_day'
  ADD COLUMN IF NOT EXISTS reporting_cycle_mode TEXT NOT NULL DEFAULT 'payday';    -- 'payday' | 'calendar'

-- B. Account Classification & Credit/Overdraft Guardrails (Phase 3)
ALTER TABLE public.accounts
  ADD COLUMN IF NOT EXISTS account_purpose TEXT NOT NULL DEFAULT 'spending',       -- 'spending' | 'savings' | 'emergency_fund' | 'credit_card' | 'investment'
  ADD COLUMN IF NOT EXISTS credit_limit_minor BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS overdraft_limit_minor BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS institution TEXT;                                       -- 'hsbc' | 'chase' | 'revolut' | 'lloyds' | 'monzo' | 'other'

-- C. Transactions Extensions: Transfers, Reconciliation, Responsibility & Idempotent Imports (Phases 3, 5, 6, 8)
ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS transfer_to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS linked_recurring_id UUID REFERENCES public.recurring_transactions(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS linked_planned_event_id UUID,
  ADD COLUMN IF NOT EXISTS linked_debt_id UUID,
  ADD COLUMN IF NOT EXISTS responsibility_type TEXT NOT NULL DEFAULT 'personal',   -- 'personal' | 'agreed_responsibility' | 'reimbursable_split'
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'posted',                  -- 'pending' | 'posted'
  ADD COLUMN IF NOT EXISTS merchant_normalized TEXT,
  ADD COLUMN IF NOT EXISTS import_fingerprint TEXT;                                -- UNIQUE (account_id, import_fingerprint) WHERE import_fingerprint IS NOT NULL

-- D. Settlements Extensions (Phase 3)
ALTER TABLE public.settlements
  ADD COLUMN IF NOT EXISTS to_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS note TEXT;

-- E. Budgets Extensions (Phase 4)
ALTER TABLE public.budgets
  ADD COLUMN IF NOT EXISTS is_shared BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS expense_kind TEXT NOT NULL DEFAULT 'variable';          -- 'fixed' | 'variable'

-- F. Income Sources (Phase 4)
CREATE TABLE IF NOT EXISTS public.income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  expected_amount_minor BIGINT NOT NULL CHECK (expected_amount_minor > 0),
  frequency TEXT NOT NULL DEFAULT 'monthly',                                       -- 'weekly' | 'biweekly' | 'monthly' | 'yearly'
  payday_day INT NOT NULL CHECK (payday_day BETWEEN 1 AND 31),
  weekend_adjustment TEXT NOT NULL DEFAULT 'none',
  next_expected_date DATE NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  is_household_visible BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- G. Financial Calendar / Planned Events (Phase 5)
CREATE TABLE IF NOT EXISTS public.planned_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  recurring_id UUID REFERENCES public.recurring_transactions(id) ON DELETE SET NULL,
  debt_id UUID,
  reconciled_transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'income' | 'direct_debit' | 'standing_order' | 'bill' | 'credit_card_payment' | 'loan_repayment' | 'planned_shopping' | 'fuel' | 'holiday' | 'one_off' | 'savings_contribution' | 'promo_expiry' | 'loan_completion'
  direction TEXT NOT NULL DEFAULT 'outflow',                                       -- 'inflow' | 'outflow' | 'transfer' | 'milestone'
  amount_minor BIGINT NOT NULL DEFAULT 0 CHECK (amount_minor >= 0),
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned',                                          -- 'planned' | 'due' | 'paid' | 'overdue' | 'cancelled' | 'skipped'
  responsibility_type TEXT NOT NULL DEFAULT 'personal',
  scope TEXT NOT NULL DEFAULT 'shared',
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- H. Debt & Credit Management (Phase 6)
CREATE TABLE IF NOT EXISTS public.debts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  linked_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  creditor TEXT NOT NULL,
  debt_type TEXT NOT NULL,            -- 'credit_card' | 'personal_loan' | 'vehicle_finance' | 'interest_free_instalment' | 'bnpl' | 'family_loan' | 'overdraft' | 'other'
  repayment_structure TEXT NOT NULL,  -- 'revolving' | 'fixed_term'
  owner_scope TEXT NOT NULL DEFAULT 'personal', -- 'personal' | 'household'
  original_amount_minor BIGINT NOT NULL CHECK (original_amount_minor >= 0),
  outstanding_balance_minor BIGINT NOT NULL CHECK (outstanding_balance_minor >= 0),
  apr_bps INT NOT NULL DEFAULT 0 CHECK (apr_bps >= 0),                             -- e.g. 2490 = 24.90%
  promo_apr_bps INT DEFAULT NULL CHECK (promo_apr_bps IS NULL OR promo_apr_bps >= 0),
  promo_expiry_date DATE,
  min_monthly_payment_minor BIGINT NOT NULL DEFAULT 0 CHECK (min_monthly_payment_minor >= 0),
  agreed_monthly_payment_minor BIGINT NOT NULL DEFAULT 0 CHECK (agreed_monthly_payment_minor >= 0),
  payment_day INT CHECK (payment_day BETWEEN 1 AND 31),
  expected_completion_date DATE,
  early_settlement_minor BIGINT,
  transfer_fee_bps INT DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',                                           -- 'active' | 'paid_off' | 'transferred' | 'closed'
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.debt_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  debt_id UUID NOT NULL REFERENCES public.debts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  payment_date DATE NOT NULL,
  total_minor BIGINT NOT NULL CHECK (total_minor > 0),
  principal_minor BIGINT NOT NULL CHECK (principal_minor >= 0),
  interest_minor BIGINT NOT NULL DEFAULT 0 CHECK (interest_minor >= 0),
  fee_minor BIGINT NOT NULL DEFAULT 0 CHECK (fee_minor >= 0),
  payment_kind TEXT NOT NULL DEFAULT 'scheduled',                                  -- 'scheduled' | 'overpayment' | 'partial' | 'settlement' | 'balance_transfer'
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- I. Savings Resilience & Contributions Log (Phase 7)
ALTER TABLE public.saving_goals
  ADD COLUMN IF NOT EXISTS goal_type TEXT NOT NULL DEFAULT 'general',              -- 'emergency_fund' | 'holiday' | 'general' | 'vehicle' | 'annual_mot' | 'christmas' | 'house_deposit' | 'custom'
  ADD COLUMN IF NOT EXISTS monthly_contribution_minor BIGINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS priority INT NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS linked_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_protected BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.saving_goal_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID NOT NULL REFERENCES public.saving_goals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL,
  amount_minor BIGINT NOT NULL,                                                    -- positive = contribution, negative = withdrawal
  reason_kind TEXT NOT NULL DEFAULT 'goal_transfer',                               -- 'goal_transfer' | 'emergency_use' | 'ordinary_spending_cover'
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- J. Temporary Holiday / Event Monthly Budget Overrides (Phase 4 & 7)
CREATE TABLE IF NOT EXISTS public.temporary_budget_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  cycle_start DATE NOT NULL,
  cycle_end DATE NOT NULL,
  safety_buffer_minor BIGINT NOT NULL DEFAULT 0,
  savings_contribution_minor BIGINT NOT NULL DEFAULT 0,
  expected_income_override_minor BIGINT,
  is_shared BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active',                                           -- 'draft' | 'active' | 'archived'
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.temporary_budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.temporary_budget_plans(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  label TEXT NOT NULL,
  item_kind TEXT NOT NULL DEFAULT 'override_expense',                              -- 'override_expense' | 'holiday_expense' | 'travel_fixed_bill'
  planned_amount_minor BIGINT NOT NULL CHECK (planned_amount_minor >= 0),
  planned_date DATE,
  replaces_standard_category BOOLEAN NOT NULL DEFAULT false
);

-- K. Isolated What-If Financial Scenarios (Phase 7)
CREATE TABLE IF NOT EXISTS public.financial_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  scenario_type TEXT NOT NULL, -- 'purchase' | 'vehicle' | 'phone_finance' | 'personal_loan' | 'credit_payoff' | 'balance_transfer' | 'asset_sale' | 'savings_change' | 'holiday' | 'salary_change' | 'income_loss' | 'unexpected_repair' | 'debt_consolidation' | 'composite'
  assumptions_mode TEXT NOT NULL DEFAULT 'expected',                               -- 'optimistic' | 'expected' | 'conservative'
  parameters_json JSONB NOT NULL,
  owner_scope TEXT NOT NULL DEFAULT 'personal',
  converted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- L. UK Bank Statement Imports (HSBC / Chase / Revolut — Phase 8)
CREATE TABLE IF NOT EXISTS public.statement_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  institution TEXT NOT NULL,                                                       -- 'hsbc' | 'chase' | 'revolut' | 'generic_csv'
  file_format TEXT NOT NULL,                                                       -- 'csv' | 'pdf'
  file_hash TEXT NOT NULL,
  opening_balance_minor BIGINT,
  closing_balance_minor BIGINT,
  reconciled_balance_diff_minor BIGINT,
  status TEXT NOT NULL DEFAULT 'review',                                           -- 'review' | 'confirmed' | 'cancelled'
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (account_id, file_hash)
);

CREATE TABLE IF NOT EXISTS public.statement_import_rows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  import_id UUID NOT NULL REFERENCES public.statement_imports(id) ON DELETE CASCADE,
  row_index INT NOT NULL,
  tx_date DATE NOT NULL,
  raw_description TEXT NOT NULL,
  merchant_normalized TEXT,
  amount_minor BIGINT NOT NULL,
  suggested_type TEXT NOT NULL,                                                    -- 'expense' | 'income' | 'refund' | 'transfer' | 'debt_payment'
  suggested_category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  suggested_transfer_account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  suggested_debt_id UUID REFERENCES public.debts(id) ON DELETE SET NULL,
  confidence_score INT NOT NULL DEFAULT 0,                                         -- 0..100
  row_status TEXT NOT NULL DEFAULT 'ready',                                        -- 'ready' | 'review_required' | 'duplicate' | 'skipped' | 'committed'
  fingerprint TEXT NOT NULL,
  committed_transaction_id UUID REFERENCES public.transactions(id) ON DELETE SET NULL
);

-- M. Configurable Calm Financial Alerts (Phase 9)
CREATE TABLE IF NOT EXISTS public.alert_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  promo_expiry_notice_days INT[] NOT NULL DEFAULT ARRAY[90, 60, 30, 7],
  upcoming_bill_notice_days INT NOT NULL DEFAULT 3,
  low_balance_threshold_minor BIGINT NOT NULL DEFAULT 10000,                       -- £100 default
  notify_overdraft_risk BOOLEAN NOT NULL DEFAULT true,
  notify_loan_completion BOOLEAN NOT NULL DEFAULT true,
  notify_missed_savings BOOLEAN NOT NULL DEFAULT true,
  notify_annual_expenses BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS public.financial_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL, -- 'upcoming_bill' | 'card_deadline' | 'promo_expiry' | 'loan_completion' | 'low_balance' | 'overdraft_risk' | 'missed_savings' | 'annual_expense'
  dedupe_key TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info',                                           -- 'info' | 'notice' | 'action_needed'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  trigger_date DATE NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_dismissed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  UNIQUE (user_id, dedupe_key)
);
```

### 4.2 Active AI Model Matrix (Backend Defaults + Frontend Selector Chips)

| Tier / Group | Chip Label on Frontend | `provider` | Exact `model` ID | Role / Tier |
| :--- | :--- | :--- | :--- | :--- |
| **Smart Default** | `Auto (My Order)` | `auto` | `default` | Follows user Settings priority order (`OpenAI / Gemini / Mac Ollama`; adds `Phone On-Device` with `Phone First` & `Mac First` presets + optional `Local Only` guard in Ph 13) |
| **Phone On-Device (Ph 13)** | `Pixel AICore (On-Device)` | `on-device` | `aicore` | Optional Android system NPU model on supported Pixels (Pixel 11; safely skipped on Pixel 9a) |
| **Phone On-Device (Ph 13)** | `AI Edge Gemma 4 E2B` | `ai-edge` | `gemma-4-e2b` | On-device LiteRT-LM `.litertlm` Effective 2B — **recommended for 8 GB Pixel 9a** & lightweight Pixel 11 fallback (`E2B ⇄ E4B`, zero AICore required) |
| **Phone On-Device (Ph 13)** | `AI Edge Gemma 4 E4B` | `ai-edge` | `gemma-4-e4b` | On-device LiteRT-LM `.litertlm` Effective 4B — **recommended for 12+ GB Pixel 11** (`E4B ⇄ E2B`, zero AICore required) |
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

## 5. API Contract Proposal & Frontend Navigation Integration (Deliverables 5 & 6)

### 5.1 Backend REST API Surface (All Authenticated via `AuthGuard` + RLS, Except Public `/health*`)
| Domain Slice | Endpoints | Core Deterministic Contract |
| :--- | :--- | :--- |
| **Health** *(Done)* | `GET /health`, `GET /health/db` | 6h throttled Supabase ping + direct DB readiness (`200`/`503`). |
| **Household** *(Done)* | `GET /household`, `POST /household/{invite,accept,cancel}`, `DELETE /household/unlink`, *(Ph 3)* `GET /household/joint-topup` | Canonical partner sync + optional fixed/percentage joint contribution breakdown. |
| **Settlements** *(Ph 3)* | `GET /settlements`, `POST /settlements`, `DELETE /settlements?id=` | Full/partial Couple Ledger clearing with optional bank balance transfer. |
| **Income Sources & Dashboard v2** *(Ph 4)* | `GET/POST/PUT/DELETE /income-sources`, `GET /dashboard/summary?view=personal\|household&cycle=payday\|calendar` | Returns `availableCashToday`, `committedBeforePayday`, `safeToSpendToday`, `projectedBeforePayday`, `projectedAfterPayday`, `cycleWindow`, expandable `safeToSpendBreakdown[]`, `debtSummary`, `emergencyFundMonths`, `upcomingMilestones[]`, and `partnerDebt`. |
| **Budgets & Holiday Overrides** *(Ph 4)* | `GET/POST/PUT/DELETE /budgets?month=&year=&cycle=`, `GET/POST/PUT/DELETE /temporary-budgets`, `GET /temporary-budgets/:id/affordability` | Standard monthly/payday budgets (personal/shared) + non-destructive temporary holiday overrides returning safe holiday budget after fixed bills, savings & safety buffer. |
| **Financial Calendar** *(Ph 5)* | `GET/POST/PUT/DELETE /calendar/events`, `POST /calendar/events/:id/reconcile`, `GET /calendar/projection?from=&to=&view=personal\|household` | Month/week/timeline events (`planned \| due \| paid \| overdue \| cancelled \| skipped`), 1-to-1 reconciliation to posted transactions, daily projected balance curve & buffer warnings. |
| **Debts & Balance Transfer** *(Ph 6)* | `GET/POST/PUT/DELETE /debts`, `POST /debts/:id/payments`, `POST /debts/:id/mark-paid`, `GET /debts/summary?view=personal\|household`, `POST /debts/simulate-balance-transfer` | Revolving vs fixed-term schedules, required payment to clear 0% promo before expiry, completion dates & monthly disposable recovered, and balance-transfer vs savings/income comparison with explicit unconfirmed-approval flags. |
| **Savings Resilience** *(Ph 7)* | `GET/POST/PUT/DELETE /savings`, `POST /savings/:id/{contribute,withdraw}`, `GET /savings/resilience?view=personal\|household` | Emergency fund months coverage (vs essential monthly expenses), Protected vs Allocated vs Unallocated cash savings, net monthly savings, and repeated emergency-withdrawal alert detection. |
| **24-Month Forecast & What-If** *(Ph 7)* | `GET /forecast?months=24&view=personal\|household&mode=optimistic\|expected\|conservative`, `GET/POST/PUT/DELETE /scenarios`, `POST /scenarios/simulate`, `POST /scenarios/:id/convert` | Daily/monthly 24-month projections with auto-stopped paid-off loans, milestone markers, per-month formula trace, isolated scenario deltas, and explicit confirmation to convert scenario into planned events. |
| **UK Bank Imports** *(Ph 8)* | `POST /imports/parse` (CSV/PDF for `hsbc`, `chase`, `revolut`), `GET /imports/:id`, `PATCH /imports/:id/rows/:rowId`, `POST /imports/:id/confirm` | Local-only parser (zero raw statement upload to external AI), merchant normalization, internal transfer / refund / salary / recurring / credit-repayment classification, opening/closing balance check, idempotent commit. |
| **Analytics v2 & Alerts** *(Ph 9)* | `GET /analytics?view=personal\|household\|combined&cycle=payday\|calendar`, `GET/PUT /alerts/preferences`, `GET /alerts`, `POST /alerts/:id/dismiss` | Fixed vs Variable, Essential vs Discretionary, Merchant spend, Net Savings, Cash Flow trends, factual anomaly insights, and configurable calm alerts (`90/60/30/7`-day promo expiry, low balance, loan completion). |
| **Local-First AI Copilot** *(Ph 9B & 13)* | `POST /ai/chat`, `POST /ai/confirm-action`, `GET /ai/models` | 1:1 Dashboard parity via real NestJS domain Services (zero raw Supabase mutations in AI), UUID-complete context, 100% universal draft confirmation (incl. destructive delete warnings), clickable choices & next-step buttons, plus Pixel 11 / Mac Ollama / Cloud fallback. |

### 5.2 Frontend Integration Plan (Respecting the 5-Tab Navigation Shell — Every `.tsx` < 500 Lines)
Zero new bottom tabs are added; every capability fits naturally into the existing navigation structure:
- **Tab 1 — `Dashboard`:** Personal ⇄ Household pill; Safe-to-Spend Hero Card with tap-to-expand formula breakdown (`Available Cash Today`, `Committed`, `Safe to Spend Today`, `Before Payday`, `After Payday`); Quick Resilience Strip (`Emergency Fund X.X mos`, `Total Debt`, `Next Milestone`); Calm Alerts banner; `CoupleLedgerCard` (Settle Up); Upcoming Calendar Events preview; Recent Transactions.
- **Tab 2 — `AI Assistant`:** Shared `ModelSelectorBar` + planning prompt suggestions + `TransactionDraftCard` / `GenericActionDraftCard` + receipt scanner.
- **Tab 3 — `Money Hub`** *(horizontally scrollable capsule pills)*:
  1. `Accounts` — Account purpose (`Spending`, `Savings`, `Emergency Fund`, `Credit Card`), Safe-to-Spend switch, Joint 50/50 badge, `"Import Bank Statement"` shortcut.
  2. `Budgets` — Standard Monthly/Payday Budgets (Personal/Shared) + **Holiday / Temporary Month Plans** sub-section.
  3. `Calendar & Bills` *(upgraded `BillsTab`)* — Month / Week / Chronological views with daily projected balances, low-buffer warnings, Recurring Bills, Income Sources, and `"Add Planned Event"` / `"Reconcile / Mark Paid"` actions.
  4. `Debts` *(new Money Hub sub-tab)* — Active liabilities grouped by Revolving vs Fixed-Term, 0% Promo Expiry countdowns, Payoff Dates & Monthly Income Recovered, Record Payment / Mark Paid Off, and **0% Balance Transfer Simulator** modal.
  5. `Savings` — Emergency Fund coverage card, Protected / Allocated / Unallocated breakdown, Contribute / Withdraw (internal transfer), and withdrawal-pattern notice.
  6. `Categories` — Expense/Income categories, Fixed/Variable & Essential/Discretionary defaults, Account Types.
- **Tab 4 — `Transactions`:** Modular `TransactionForm` (`Expense`, `Income`, `Transfer`, `Refund`, `Responsibility` vs `Reimbursable Split` vs `Private`, Payer/Split selector) + `TransactionFilterBar` + **`StatementImportModal`** (HSBC / Chase / Revolut upload, balance reconciliation banner, row-by-row review queue).
- **Tab 5 — `Analytics`:** Top segmented switcher inside Analytics (`Spending & Cash Flow` | `24-Month Forecast` | `What-If Simulator`):
  - `Spending & Cash Flow`: Personal / Household / Combined, Fixed vs Variable, Essential vs Discretionary, Top Merchants, Net Savings, Factual Insights.
  - `24-Month Forecast`: Optimistic / Expected / Conservative selector, 3/6/12/24-month balance/savings/debt/net-worth chart, loan-completion jumps, tap-to-inspect calculation breakdown.
  - `What-If Simulator`: Saved scenarios list, preset templates (Holiday, Sofa, Car, Loan, Credit Payoff, Balance Transfer, Salary Change, Repair Bill), baseline vs scenario diff table, explicit `"Convert to Planned Events"` button.
- **Header `Settings`:** Household partner sync (`HouseholdService`), Payday Day & Weekend/Bank-Holiday rules, Reporting Cycle default (`Payday` vs `Calendar`), Calm Alert Preferences, Local AI Host & Pixel 11 On-Device Manager.

---

## 6. Unified Phased Roadmap, Dependencies & Effort Estimates (Deliverables 8 & 9)

The roadmap merges all existing and new milestones into ONE sequential execution plan (**Parts A–E, Phases 0–14**) with zero competing plans:
- **Part A (Phases 0–2):** Completed V1 + Security + Couples Core (`[x]` **DONE**)
- **Part B (Phases 3–9):** Backend Deterministic Financial Planning, Forecasting, Debt & Statement Import Engines *(~20–27 dev days total, TDD-first)*
- **Part C (Phases 10–11):** Modular Frontend Integration *(<500L per file, 5-tab shell preserved, ~9–11 dev days)*
- **Part D (Phases 12–13):** Local-First AI Financial Copilot & Pixel 11 On-Device NPU *(~6–8 dev days)*
- **Part E (Phase 14):** Documentation Consolidation, Section 19 Full Acceptance Parity & Polish *(~1–2 dev days)*

---

### PART A: COMPLETED FOUNDATION & COUPLES CORE (Already Live)

#### 🟢 Phase 0: Core Rebuild, Couples Schema Foundation & Live Cloud Deployment — *Done*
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
  - Migrated base SQL migrations + `seed.sql` to live Supabase Cloud, separated `SUPABASE_PUBLISHABLE_KEY` (RLS) vs `SUPABASE_SECRET_KEY`, and fixed Render `dist/main` boot on `0.0.0.0`.

#### 🟢 Phase 1: Security Hardening, Keep-Alive Health System & UTC/Payday Fixes — *Done*
- [x] **Milestone 1.1:** Redacted logged secrets (`RequestLoggerMiddleware`), stateless Supabase auth clients, removed dead `GET /all` route.
- [x] **Milestone 1.2:** Implemented `HealthModule` (`/health` 6h DB heartbeat + `/health/db`) with Express 5 logger exclusion & `cron-job.org` setup.
- [x] **Milestone 1.3:** Fixed UTC/BST month-boundary bugs (`date.util.ts`), `daysUntilPayday = 0` on payday itself, and `partnerName: null` when unlinked.

#### 🟢 Phase 2: Canonical Household Sync, Couples RLS & Atomic Partner Allocations — *Done*
- [x] **Milestone 2.1:** Pushed Couples RLS & signup household migration (`20261130164739`) with non-recursive `SECURITY DEFINER` helpers and strict `scope <> 'private'` shield.
- [x] **Milestone 2.2:** Built `HouseholdModule` (`/household` invite/accept/cancel/unlink) and unlocked partner RLS filters in `Categories`, `Transactions`, and `Savings` repositories.
- [x] **Milestone 2.3:** Pushed refund balance trigger & `replace_transaction_allocations` RPC (`20261130171406`); upgraded `TransactionsService` for `created_by_id`, payer defaults, atomic odd-penny partner splits, and `type = 'refund'` netting in Dashboard & Analytics.

---

### PART B: BACKEND DETERMINISTIC FINANCIAL PLANNING ENGINE (TDD-First)

#### 🟢 Phase 3: Transfers, Settlements, Responsibility Modes & Account Classification — *Done*
- [x] **Milestone 3.1: Schema Migration for Transfers, Settlements, Account Purposes & Responsibility Modes**
  - Add `transfer_to_account_id`, `linked_recurring_id`, `responsibility_type` (`personal | agreed_responsibility | reimbursable_split`), `status` (`pending | posted`), `merchant_normalized`, and `import_fingerprint` to `public.transactions`.
  - Add `account_purpose`, `credit_limit_minor`, `overdraft_limit_minor`, `institution` to `public.accounts`, and `to_account_id`, `note` to `public.settlements`.
  - Update `update_account_balance()` trigger so `type = 'transfer'` debits `account_id` and credits `transfer_to_account_id` (reversing cleanly on `UPDATE`/`DELETE`) while keeping `type = 'refund'` crediting `account_id`.
- [x] **Milestone 3.2: `SettlementsModule` & Agreed-Responsibility Debt Guard (`Rule F3`)**
  - Create `src/controllers/settlements.controller.ts`, `src/services/settlements.service.ts`, `src/repositories/settlements.repository.ts`, and `src/module/settlements.module.ts` (`GET/POST/DELETE /settlements` with optional `from_account_id` → `to_account_id` transfer).
  - Update `DashboardSummaryService` so ONLY `responsibility_type = 'reimbursable_split'` accrues Couple Ledger debt (while `agreed_responsibility` bills like rent/utilities/groceries create `£0` debt!).
  - Add `test/unit/settlements.service.spec.ts`.
- [x] **Milestone 3.3: Transfers Exclusion & Optional Joint Top-Up Calculator (`GET /household/joint-topup`)**
  - Enforce `type = 'transfer'` exclusion across Dashboard & Analytics (`Rule F5`), protect `emergency_fund` / `credit_card` / `overdraft_limit_minor` from being counted as disposable spending cash, and expose optional `GET /household/joint-topup` supporting fixed £ or % contributions.

#### 🟢 Phase 4: Payday-Cycle Engine, Multiple Income Sources, Safe-to-Spend v2 & Holiday Budget Overrides — *Done*
- [x] **Milestone 4.1: `income_sources` Schema & Payday-Cycle Calculator (UK Weekend/Bank-Holiday Aware)**
  - Create `public.income_sources` + profile `payday_weekend_adjustment` & `reporting_cycle_mode` migration and `IncomeSourcesModule` (`GET/POST/PUT/DELETE /income-sources`).
  - Build deterministic `PaydayCycleUtil` computing exact payday-to-payday cycle bounds (e.g., `4th → 4th` with optional `previous_working_day` / `next_working_day` adjustments & manual expected-date overrides) alongside calendar-month mode (`Rule F9`).
- [x] **Milestone 4.2: Shared Budgets & Temporary Holiday Monthly Budget Overrides (`temporary_budget_plans`)**
  - Add `is_shared` & `expense_kind` (`fixed | variable`) to `public.budgets` + partner RLS; create `public.temporary_budget_plans` and `public.temporary_budget_items` + `TemporaryBudgetsModule`.
  - Compute temporary month affordability (e.g., Holiday abroad month overriding standard UK groceries/fuel while preserving fixed bills, savings target & safety buffer — **never modifying standard monthly budgets**).
- [x] **Milestone 4.3: Accurate Safe-to-Spend v2 (`Personal` vs `Household` Views + Expandable Breakdown)**
  - Upgrade `GET /dashboard/summary?view=personal|household&cycle=payday|calendar`:
    - Strict Personal vs Household isolation (`Rule F4`: never include partner salary or partner bills in Personal view).
    - Zero double-counting (`Rule F8`): skip already-paid bills, never double-count recurring bills inside budgeted categories, exclude emergency savings / credit limits / overdrafts / unreceived income from today's cash.
    - Return 5 distinct metrics (`availableCashToday`, `committedBeforePayday`, `safeToSpendToday`, `projectedBeforePayday`, `projectedAfterPayday`) plus an expandable `safeToSpendBreakdown[]` array explaining every line item.
    - Replace arbitrary `budgetHealth` score with factual liquidity/budget pacing metrics.
  - Add TDD suite `test/unit/safe-to-spend-acceptance.spec.ts` passing **Section 19 Acceptance Checks 1–4 & 7–8** to the exact penny (`£866.73`, `£1,573.27`, `£873.27`, `£373.27`, `£1,213.27`, `£613.27`).

#### 🔵 Phase 5: Financial Calendar & Planned Events Reconciliation Engine *(Est. 3–4 days | Depends on: Phase 4)*
- [x] **Milestone 5.1: `planned_events` Migration & Recurring/Income Materialization**
  - Create `public.planned_events` table + RLS (`scope <> 'private'`, household visibility) + `linked_planned_event_id` FK on `public.transactions`.
  - Upgrade recurring bills (`PUT /transactions/recurring`, `POST /transactions/recurring/:id/pay`) so recurring bills, expected salaries, debt payments, and one-off future expenses project cleanly into `CalendarModule`.
- [x] **Milestone 5.2: `CalendarModule` CRUD, Status Lifecycle & 1-to-1 Transaction Reconciliation**
  - Expose `GET/POST/PUT/DELETE /calendar/events` supporting statuses (`planned | due | paid | overdue | cancelled | skipped`) and future planned expenses without prematurely creating posted transactions.
  - Implement `POST /calendar/events/:id/reconcile` (links a planned event to a real posted transaction and marks it `paid` so it is never counted twice).
- [x] **Milestone 5.3: Daily  Projected Balance Engine & Low/Negative Buffer Highlights**
  - Expose `GET /calendar/projection?from=&to=&view=personal|household` returning day-by-day scheduled events, end-of-day projected balance, and `belowBuffer` / `isNegative` warning flags.
  - Add `test/unit/calendar.service.spec.ts`.

#### 🔵 Phase 6: Debt & Credit Management + 0% Balance Transfer Simulator *(Est. 3–4 days | Depends on: Phase 3 & 5)*
- [x] **Milestone 6.1: `debts` & `debt_payments` Schema Migration & RLS**
  - Create `public.debts` and `public.debt_payments` with full support for revolving (`credit_card`, `overdraft`) vs fixed-term (`personal_loan`, `vehicle_finance`, `interest_free_instalment`, `bnpl`, `family_loan`, `other`) liabilities, personal vs household `owner_scope`, `apr_bps`, `promo_apr_bps`, `promo_expiry_date`, `min_monthly_payment_minor`, `agreed_monthly_payment_minor`, `expected_completion_date`, and `early_settlement_minor`.
- [x] **Milestone 6.2: `DebtsModule` Calculations, Payoff Milestones & Repayment Recording**
  - Build `DebtsController`, `DebtsService`, `DebtsRepository`, `DebtsModule`:
    - Calculate total outstanding liabilities, monthly debt commitments, remaining repayment months, estimated interest cost, **required monthly payment to clear 0% promotional balance before expiry** (never assuming minimum payment clears it!), upcoming promotional deadlines, and **monthly disposable income recovered when each debt finishes**.
    - Implement `POST /debts/:id/payments` (partial, overpayment, settlement — updates `outstanding_balance_minor` and links bank cash flow without counting principal repayment as new consumption spend) and `POST /debts/:id/mark-paid` (retains full historical record).
    - Wire debt payments due before payday into Safe-to-Spend v2 and Financial Calendar.
- [x] **Milestone 6.3: Deterministic 0% Balance Transfer Simulator (`POST /debts/simulate-balance-transfer`)**
  - Calculate transfer fee, new outstanding balance, required monthly payment to clear before new promo expiry, total estimated cost, savings impact, and monthly cash-flow delta.
  - Compare transferring vs paying off from savings or monthly income, and explicitly return `unconfirmedAssumptions[]` (never assuming credit card approval!).
  - Add `test/unit/debts-and-transfer.spec.ts`.

#### 🔵 Phase 7: Savings Resilience, 24-Month Deterministic Forecasting Engine & What-If Simulator *(Est. 3–4 days | Depends on: Phases 4, 5 & 6)*
- [x] **Milestone 7.1: Savings & Emergency Fund Resilience (`SavingsModule` v2)**
  - Push migration adding `goal_type`, `monthly_contribution_minor`, `priority`, `linked_account_id`, `is_protected` on `saving_goals` + `saving_goal_contributions` table.
  - Implement `POST /savings/:id/contribute` & `POST /savings/:id/withdraw` (logged as internal transfers — never expense/income!) and `GET /savings/resilience?view=personal|household` computing **Emergency Fund Coverage (months)** vs essential monthly expenses, Protected vs Allocated vs Unallocated savings, planned vs actual net monthly savings, and repeated emergency-withdrawal detection.
- [x] **Milestone 7.2: 24-Month Deterministic Cash Flow Forecasting Engine (`ForecastModule`)**
  - Build `ForecastService` supporting daily & monthly projections for **at least 24 months** (`optimistic | expected | conservative` explicit assumption modes, `personal | household` views).
  - Incorporate current balances, expected income, recurring & planned expenses, variable spending baselines, savings contributions, debt repayments, promo expiry dates, and **automatically stop fixed-term loan repayments after completion date**.
  - Return per-month projected balances, savings, debt, net financial position, monthly disposable income, potential cash shortages, significant milestones, and an inspectable `derivation` breakdown per month.
  - Add TDD suite `test/unit/forecast.service.spec.ts` verifying **Section 19 Acceptance Checks 5 & 6** (Aug 2027 disposable income `+£127.23` in Personal view vs `+£227.23` in Household view!).
- [x] **Milestone 7.3: Isolated What-If Scenario Simulator (`ScenariosModule`)**
  - Create `public.financial_scenarios` migration + `ScenariosModule` (`GET/POST/PUT/DELETE /scenarios`, `POST /scenarios/simulate`, `POST /scenarios/:id/convert`).
  - Support all 13 scenario types (sofa/purchase, vehicle, mobile finance, personal loan, credit payoff, balance transfer, asset sale, savings adjustment, holiday, salary increase, income loss, unexpected repair, debt consolidation) compared side-by-side against the baseline 24-month forecast without mutating real records until explicit conversion confirmation.
  - Add `test/unit/scenarios.service.spec.ts`.

#### 🔵 Phase 8: UK Bank Statement Import & Reconciliation (`HSBC`, `Chase`, `Revolut` PDF/CSV) *(Est. 4–5 days | Depends on: Phases 3, 5 & 6)*
- [x] **Milestone 8.1: `statement_imports` & `statement_import_rows` Schema + Extensible Parser Registry**
  - Create migration with `UNIQUE (account_id, file_hash)` and `transactions.import_fingerprint` for 100% idempotency (`Rule F12`).
  - Build an extensible `StatementParserRegistry` with concrete adapters for **HSBC UK**, **Chase UK**, and **Revolut UK** (CSV + PDF text extraction locally in Node — **zero raw statement upload to external AI**).
- [x] **Milestone 8.2: Deterministic Classifier, Transfer/Debt Deduplication & Reconciliation Engine**
  - Normalize merchant names, suggest categories, detect salaries/income, refunds, recurring bills, **internal transfers across HSBC/Chase/Revolut** (preventing fake income/expense inflation), **credit card repayments** (preventing card statement + checking repayment double-counting), and duplicate fingerprints.
  - Reconcile statement opening vs closing balances and flag low-confidence rows as `review_required`.
- [x] **Milestone 8.3: Review Queue & Idempotent Confirmation API (`ImportsModule`)**
  - Expose `POST /imports/parse`, `GET /imports/:id`, `PATCH /imports/:id/rows/:rowId`, and `POST /imports/:id/confirm` (atomically commits approved rows and reconciles matching planned events).
  - Add `test/unit/statement-imports.spec.ts` with anonymized HSBC/Chase/Revolut CSV & PDF fixtures.

#### 🔵 Phase 9: Financial Analytics v2 & Calm Configurable Financial Alerts *(Est. 2–3 days | Depends on: Phases 4, 6 & 7)*
- [x] **Milestone 9.1: Upgrade `AnalyticsService` With Cash-Flow Breakdowns & Factual Insights**
  - Add Fixed vs Variable, Essential vs Discretionary, Top Merchants, Average Monthly Spend, Monthly Debt Repayments, Actual Net Savings, Net Cash Flow, Net Financial Position, and Recurring Expense change trends.
  - Generate factual, explainable, non-judgmental insights (`Rule F13`): frequent pre-payday low balance, overdraft usage, repeated emergency-savings withdrawals, rising recurring commitments, upcoming 0% promo expiries, category spikes above historical average, and savings-target shortfall risk.
- [x] **Milestone 9.2: Configurable Calm `AlertsModule` (`alert_preferences` & `financial_alerts`)**
  - Push migration and build `AlertsModule` (`GET/PUT /alerts/preferences`, `GET /alerts`, `POST /alerts/:id/dismiss`).
  - Deterministically evaluate upcoming bills, card payment deadlines, configurable **90 / 60 / 30 / 7-day 0% promo expiry** notices, loan completions, low/negative projected balances, overdraft risk, missed savings, and annual expenses with deduplicated `dedupe_key`.
  - Add `test/unit/alerts.service.spec.ts`.

---

### PART B2: FULL-PARITY SERVICE-BACKED AI FINANCIAL COPILOT & INTERACTIVE CHAT UX *(Promoted Ahead of Part C)*

> **Architectural Rule (1:1 Dashboard Parity):** The AI layer (`src/ai/`) must **never** bypass domain services by writing raw SQL directly to Supabase. Every read and write tool executes through the exact same NestJS domain Services (`DashboardSummaryService`, `AccountsService`, `AccountTypesService`, `CategoriesService`, `ExpenseNaturesService`, `TransactionsService`, `BudgetsService`, `TemporaryBudgetsService`, `IncomeSourcesService`, `CalendarService`, `DebtsService`, `SavingsService`, `SettlementsService`, `HouseholdService`, `UserService`, `ForecastService`, `ScenariosService`, `AnalyticsService`, `AlertsService`) so all DTOs, mappers, integer-pence rules, balance triggers, couple splits, and RLS policies stay 100% identical to manual dashboard actions.

#### 🟣 Phase 9B: Full-Parity Service-Backed AI Copilot, Universal Drafts & Guided Interactive Chat *(Est. 4–5 days | Depends on: Phases 1–9)*
- [x] **Milestone 9B.1: Configurable Provider Priority (`OpenAI → Gemini → Ollama` Default), Multi-Host Ollama (`gemma4:e4b ⇄ e2b`), Active Cloud Matrix, `GET /ai/models` & GBP Calm Prompt Foundation (`AiService`)**
  - Upgrade `src/ai/core/models.ts` to the active Section 4.2 catalog (`gemma4:e4b ⇄ gemma4:e2b`, `gemma4:12b`, `llama3.2:3b`, 4 Gemini GA with `gemini-3.8-flash` default, 4 OpenAI GA with `gpt-5.4-mini` default; zero deprecated models per `Rule F16`).
  - Upgrade `OllamaProviderService` & `AiService` so `Auto` mode executes the user's requested `providerOrder` (defaulting to **`openai → gemini → ollama`**, overridable per-request from Settings or via `AI_PROVIDER_ORDER` env, e.g. `ollama → openai → gemini` or `gemini → openai → ollama`), while direct model/provider chips route straight to the chosen model. Whenever `ollama` runs, probe `OLLAMA_MAC_MINI_URL → OLLAMA_MBP_URL → OLLAMA_URL` (`1.5s` timeout) with mutual `gemma4:e4b ⇄ gemma4:e2b` fallback.
  - Expose authenticated `GET /ai/models` returning the active catalog, default/supported provider priority presets, and live Mac Ollama host reachability & installed tags; update `.env.example`, fix `$` → `£` GBP & calm zero-emoji prompt defaults, and add `test/unit/ai-routing-fallback.spec.ts`.
- [x] **Milestone 9B.2: Service-Backed Full-Parity Read Tools (`AiToolExecutorService`) & UUID-Complete Context (`AiChatMapper`)**
  - Rip out all raw Supabase read queries from `AiChatRepository` and introduce `AiToolExecutorService` wired to real NestJS Services covering **every domain**: `get_dashboard_summary` (Safe-to-Spend v2), `get_accounts`, `get_account_types`, `get_categories`, `get_expense_natures`, `get_transactions`, `get_budgets`, `get_temporary_budgets`, `get_recurring_bills`, `get_income_sources`, `get_calendar_events`, `get_calendar_projection`, `get_debts`, `get_debt_summary`, `simulate_balance_transfer`, `get_saving_goals`, `get_savings_resilience`, `get_settlements`, `get_household`, `get_forecast`, `get_scenarios`, `simulate_what_if`, `get_analytics`, `get_alerts`, and `get_alert_preferences`.
  - Fix `AiChatMapper` UUID blindness so every entity formatted into system context carries its exact stable UUID (`Rule F17`), enforcing facts-vs-projections separation and Personal/Household RLS isolation (`Rule F4` & `Rule F14`).
  - Add comprehensive unit tests verifying every service-backed read tool and UUID context formatting.
- [x] **Milestone 9B.3: Service-Backed Full-Parity Write/Action Tools, 100% Universal Draft Confirmation, Guided Slot-Filling & Next-Step Buttons (`AiChatService` + `ConfirmAction`)**
  - Rip out **all** raw Supabase mutation queries from `AiChatRepository` (`confirmTransactionDraft`, `confirmAccountDraft`, `executeAction`) and route **100% of write/delete/action tools** through real NestJS domain Services across every domain: Accounts (CRUD), Account Types (CRUD), Categories (CRUD), Expense Natures (CRUD), Transactions (create/update/delete expenses, income, transfers, refunds, couple splits & responsibility modes), Budgets (CRUD + shared), Temporary/Holiday Budgets (CRUD), Recurring Bills (CRUD + pay), Income Sources (CRUD), Calendar Planned Events (CRUD + reconcile/mark paid), Debts (CRUD + record payment + mark paid off), Savings (CRUD + contribute + withdraw), Settlements (create/delete), Scenarios (create/update/delete + convert with confirm), Alerts (dismiss + update preferences), and User Payday/Buffer preferences.
  - Enforce **100% Human-in-the-Loop Draft Interception (`Rule F17`)**: every mutation returns a unified `AiActionDraft` envelope (`actionType`, `title`, `summary`, `riskLevel: 'normal' | 'destructive'`, `editableFields[]`, `payload`, `needsConfirmation: true`) confirmed strictly via `POST /ai/confirm-action` (red-flagged destructive confirmation for all deletes & scenario conversions).
  - Enforce **Guided Multi-Turn Clarification & Next-Step Chips**: whenever required parameters are missing or ambiguous, the AI never guesses — it asks concisely and returns clickable `choices[]` populated from the user's real records; after every response or confirmation, it returns contextual `nextSteps[]` action chips.
  - Fix `actionExecuted` / `actionsExecuted` response receipts and add full unit + live HTTP/RLS smoke tests.
- [x] **Milestone 9B.4: Unified Modular Frontend Copilot (`<500` Lines), Universal Editable Draft Card, Choice/Next-Step Pills, Configurable AI Priority Order in Settings, Model Picker Buttons & Live Auto-Refresh**
  - Refactor `AiChatScreen.tsx` (777 lines) and `AppAiChatModal.tsx` (704 lines) onto one shared modular `<AiChatThread />` + `<ModelSelectorBar />` (tappable buttons to pick `Auto (My Order)` or talk directly to any specific OpenAI / Gemini / Ollama model) + `<UniversalActionDraftCard />` + upgraded `<TransactionDraftCard />` (Account, Date, Payer, Responsibility, Split, Transfer, Refund) + `<ActionReceiptCard />` so **every file stays `<500` lines** and both the AI tab and Dashboard/floating modal support drafts, choices, next-step pills, model buttons, and receipts identically.
  - Update `src/ai/types/ai.ts`, `useSettingsStore.ts`, `useThemeStore.ts`, and `SettingsScreen.tsx` with active Section 4.2 models (fetching live `GET /ai/models`), a configurable **AI Provider Fallback Order** selector (presets: `OpenAI → Gemini → Local` default, `Local → OpenAI → Gemini`, `Gemini → OpenAI → Local`, plus custom Up/Down ordering persisted directly in Supabase `public.profiles` via `GET/PUT /user/profile` alongside `show_ai_insights`, `selected_ai_model_id`, and `theme_mode` — zero local storage for user preferences), GBP `£` calm zero-emoji copy, and clean NestJS error messages.
  - Add a shared refresh store (`useFinanceRefreshStore`) triggered on every `POST /ai/confirm-action` success so Dashboard, Money Hub, Transactions, and Analytics automatically refresh live data immediately after any AI mutation.
- [x] **Milestone 9B.5: Pre-Part-C Audit Bug-Fix & Hardening Pass (AI Draft Fidelity, Clean Errors, Route Parity & Preference Race Guards)**
  - **Fix AI Draft Confirmation & Clobbered Edits (`TransactionDraftCard`, `UniversalActionDraftCard`, `AccountDraftCard`, `AiToolExecutorService`):**
    - Give `payload` priority over stale top-level legacy fields in `AiToolExecutorService.executeConfirmedAction()`, stop `draft-builder.ts` from emitting `payerId: ""` (which corrupted personal AI transactions to `paid_by_id: null` Joint Pool), clear stale `transfer_to_account_id` when switching off `transfer`, clear stale `transferToAccountId` if `From` and `To` accounts match, and preserve `type: "saving"` drafts so saving goal deposits route cleanly to `SavingsService.contribute`.
    - Replace invalid `allocation_mode: "single_user"` with canonical `"mine"` across `TransactionDraftCard`, `TransactionDraftEditFields`, `draft-builder.ts`, and `AiToolExecutorService`.
    - Clear stale `category_id` when `category_name` is edited on `create_budget` in `UniversalActionDraftCard` + `AiToolExecutorService`; label `convert_scenario` confirmation clearly (`"Confirm Conversion"` with a non-trash icon instead of `"Confirm Delete"`); sync `account_purpose` & `included_in_safe_to_spend` when editing account `Type` in `AccountDraftCard`.
  - **Fix Clean NestJS Errors, Duplicate Budgets `409` & Account-Type / Expense-Nature `404`s:**
    - Fix `apiClient.ts` to read `error.response.data.message` (joining `ValidationPipe` string arrays) **before** `data.error`, and display the real error message in `AiChatThread.tsx` on draft confirmation failures.
    - Fix `PUT/DELETE` URL mismatch between frontend (`accountTypes.ts`, `expenseNatures.ts`) and backend (`account-types.controller.ts`, `expense-natures.controller.ts` supporting both `:id` param and `?id=` query).
    - Map Postgres `23505` duplicate budget violations in `BudgetsService.create()` to a friendly `409 Conflict` telling you to edit that month's existing budget instead (and update `prompts.ts` to prefer `update_budget` when a budget already exists for that category and month).
  - **Fix Preference Sync Races, Chat Double-Submit & Account-Switch Cache Leak:**
    - Add request-version / session-owner guards to `useSettingsStore.ts` & `useThemeStore.ts` (so sign-out or concurrent taps can never re-hydrate stale settings or roll back newer edits; disable Up/Down buttons while saving and alert cleanly on theme save failure).
    - Add a synchronous ref lock in `AiChatThread.tsx` against rapid double-tap sends, clear `choices: null` on draft confirm/reject, guard `pillDedupe.ts` against non-string entries, clear `PageAiInsight.tsx` cache on logout (and remove its 4 fallback emojis), and sync `<StatusBar>` to `isDarkMode`.

---

### PART C: MODULAR FRONTEND INTEGRATION (<500 Lines Per File, 5-Tab Shell Preserved, Zero Emojis & Live Auto-Refresh)

> **Frontend Unification Rule:** Every milestone in Part C wires its new domain services cleanly under `src/services/<domain>/`, subscribes its views to `useFinanceRefreshStore` (so AI-confirmed mutations immediately update the screen), replaces legacy emojis with `lucide-react-native` icons, and keeps every `.tsx` file strictly `<500` lines.

#### 🟣 Phase 10: Dashboard Cockpit v2, Settings & Money Hub Core Wiring *(Est. 4–5 days | Depends on: Phases 3, 4, 7 & 9)*
- [x] **Milestone 10.1: Modular `DashboardScreen.tsx` (<500 Lines) With Safe-to-Spend Breakdown, Calm Alerts, Couple Settlements & Personal/Household Views**
  - Create typed frontend services `src/services/alerts/alerts.ts`, `src/services/settlements/settlements.ts`, and `src/services/household/household.ts` (plus update `src/services/dashboard/dashboard.ts` for `GET /dashboard/summary?view=personal|household`).
  - Extract components into `src/components/dashboard/`: `SafeToSpendHeroCard.tsx` (5 separate metrics + expandable derivation breakdown), `ResilienceSummaryRow.tsx` (Total Debt, Emergency Fund months, Upcoming Milestones), `CoupleLedgerCard.tsx` (+ `SettleUpModal.tsx` wired to `POST /settlements`), `CalmAlertsBanner.tsx` (wired to `GET /alerts` & `POST /alerts/:id/dismiss`), and optional `JointTopUpCard.tsx` (wired to `GET /household/joint-topup`).
  - Add **Personal ⇄ Household** view switcher, remove arbitrary `Budget Health Score (0–100)` & legacy emojis, add error/retry state, subscribe to `useFinanceRefreshStore`, and fix greeting truncation.
- [x] **Milestone 10.2: Refactor `SettingsScreen.tsx` (<500 Lines) Onto `HouseholdService`, Payday & Calm Alerts**
  - Replace all direct `supabase.from()` calls with `src/services/household/household.ts` (`Rule 8`), add Payday Day + Weekend/UK Bank-Holiday adjustment + Reporting Cycle Mode (`Payday` vs `Calendar`), add Calm Alert Preferences (`90/60/30/7`-day promo notices via `GET/PUT /alerts/preferences`), remove legacy emojis, and fix duplicate `"Settings Cog"` header.
- [x] **Milestone 10.3: Upgrade `AccountsTab.tsx` & `CategoriesTab.tsx`**
  - `AccountsTab`: Account purpose selector (`Spending`, `Savings`, `Emergency Fund`, `Credit Card`, `Investment`), Safe-to-Spend switch, credit/overdraft limit fields, institution selector (`HSBC`, `Chase`, `Revolut`, `Lloyds`, `Monzo`), Joint `50/50` badge, Liquid Spendable vs Total Net Worth header, and `useFinanceRefreshStore` subscription.
  - `CategoriesTab`: Income/Expense toggle, Fixed/Variable & Essential/Discretionary defaults, shared partner categories visibility, and style spread fix.
- [x] **Milestone 10.4: Upgrade `BudgetsTab.tsx` With Month/Payday Switcher, Duplicate Prevention, Shared Budgets & Holiday Override Planner**
  - **Duplicate Budget Guard & Month Visibility Fix:** Pass `month` & `year` to `GET /budgets` with a Month/Year switcher (defaulting to current month) and clear month/year badges on each card so past/future months never masquerade as duplicates; map Postgres `23505` duplicate violations in `BudgetsService.create()` to a friendly `409 Conflict` directing users to edit the existing month's budget; update `prompts.ts` so the AI proposes `update_budget` instead of `create_budget` when a budget already exists for that category and month.
  - Add Personal vs Shared toggle, Fixed vs Variable expense kind selector, unified allocation progress bars, `useFinanceRefreshStore` subscription, and **Holiday / Temporary Monthly Budget Plan** creator/editor (`src/services/budgets/temporaryBudgets.ts` wired to `/temporary-budgets` & `/:id/affordability`: dated groceries, airport parking, travel, fuel, accommodation, car rental, holiday spending money, bills still paid while away, and calculated safe holiday allocation without altering standard budgets).
- [x] **Milestone 10.5: Upgrade `SavingsTab.tsx` With Emergency Fund Coverage & Resilience Breakdown**
  - Wire `GET /savings/resilience`, `GET /savings/:id/contributions`, `POST /savings/:id/contribute`, and `POST /savings/:id/withdraw` in `src/services/savings/savings.ts`.
  - Add **Emergency Fund Coverage (months)** card, Protected vs Allocated vs Unallocated savings breakdown, goal type (`Emergency`, `Holiday`, `Vehicle`, `Annual MOT`, `Christmas`, `House Deposit`, `Custom`), priority & monthly contribution target, Contribute/Withdraw internal-transfer modals, `useFinanceRefreshStore` subscription, repeated-withdrawal warning banner, nullish guards on goal edit amounts, and non-danger positive progress bar styling (fixing legacy red bar at ≥90% goal completion).

#### 🟣 Phase 11: Financial Calendar, Debts, Balance Transfer Simulator, Imports & Forecast/What-If UI *(Est. 5–6 days | Depends on: Phases 5, 6, 7 & 8)*
- [x] **Milestone 11.1: Financial Calendar & Recurring Bills (`BillsAndCalendarTab.tsx` <500 Lines)**
  - Upgrade `BillsTab` into **Monthly / Weekly / Chronological** Financial Calendar showing all 13 event types, daily end-of-day projected balances, low-buffer / negative balance date highlights, Income Sources manager, Recurring Bills editor (fixing UK BST local-date off-by-one shift), `"Add Planned Event"` modal (without creating premature posted transactions), and 1-tap `"Reconcile / Mark Paid"`.
- [x] **Milestone 11.1B: Local Ollama Chat Reliability, Response Normalization & Honest Model Availability**
  - Normalize local-model JSON reply key variants (`reply`, `response`, `message`, `answer`, `text`, `content`, nested wrappers, and plain prose) in `AiChatService` and guard `AiChatThread` so empty assistant chat bubbles can never render.
  - Upgrade `OllamaProviderService` chat calls to native `/api/chat` (`system`/`history`/`user` messages) with `think: false` (plus automatic one-time retry without `think` on older Ollama `400` responses) to eliminate slow hidden-thinking latency on Gemma 4.
  - Keep explicit local model selection honest: sort actually installed Mac Ollama models ahead of uninstalled catalog tags in `GET /ai/models`, return a clean `503 ServiceUnavailableException` naming installed models + `ollama pull` command when a user explicitly picks an uninstalled local model (surfaced directly in the frontend chat error bubble), and apply automatic installed-tag fallback strictly in `Auto`/default mode.
- [x] **Milestone 11.2: Debt Management & 0% Balance Transfer Simulator (`DebtsTab.tsx` + `BalanceTransferModal.tsx`)**
  - Add `Debts` sub-tab in `MoneyHubScreen`: Revolving vs Fixed-Term list, 0% Promo Expiry countdown badges & required monthly payoff before expiry, payoff completion dates & monthly disposable income recovered, `"Record Payment"` (partial/overpayment/settlement) & `"Mark Paid Off"`, and interactive **0% Balance Transfer Simulator** comparing transfer vs savings/income payoff with explicit unconfirmed-assumption callouts.
- [x] **Milestone 11.3: Modular `TransactionForm.tsx` & `TransactionsScreen.tsx` (<500 Lines) With Splits, Transfers, Refunds & Responsibilities**
  - Split `TransactionForm` into `CoupleSplitSelector.tsx`, `TransferFields.tsx`, and `AccountCategoryPickers.tsx`: support `Expense | Income | Transfer | Refund`, **Responsibility Mode** (`Personal | Agreed Responsibility | Reimbursable Split`), Payer (`Me | Partner | Joint`), Split Mode (`100% Mine | 50/50 | 100% Partner | Custom £`), pending/posted status, and 3-way privacy scope (`Shared | Household | Private`), plus `TransactionFilterBar.tsx` (fixing legacy async-account form wipe, UK BST `-1` day date shift, `$`→`£` balance display, missing positive-amount guard, and transfer/refund row styling).
- [x] **Milestone 11.4: UK Bank Statement Import & Reconciliation Modal (`StatementImportModal.tsx`)**
  - Add CSV/PDF statement upload entry point in `TransactionsScreen` & `AccountsTab` supporting **HSBC**, **Chase**, and **Revolut**; show opening/closing balance reconciliation banner, duplicate badges, `review_required` filter, manual row-by-row type/category/transfer/debt editor, and idempotent confirm button.
- [x] **Milestone 11.5: Upgrade `AnalyticsScreen.tsx` Spending & Factual Insights View (`SpendingAnalyticsView.tsx` <500 Lines)**
  - Refactor `AnalyticsScreen.tsx` into a 3-mode top switcher (`Spending & Cash Flow` | `24-Month Forecast` | `What-If Simulator`) and wire `SpendingAnalyticsView.tsx`: Personal/Household/Combined, Payday vs Calendar cycle, Fixed vs Variable, Essential vs Discretionary, Top Merchants, Monthly Debt Repayments, Actual Net Savings, Cash Flow trends, and factual explainable anomaly cards (fixing legacy `...radius` style spread and 31st-of-month stepper skipping February).
- [x] **Milestone 11.6: 24-Month Cash Flow Forecast & What-If Simulator Views (`ForecastView.tsx` & `WhatIfSimulatorView.tsx` <500 Lines)**
  - `ForecastView.tsx`: 3/6/12/24-month Optimistic / Expected / Conservative selector, Personal vs Household toggle, Balance / Savings / Debt / Net Worth trajectory, loan-completion disposable jumps, potential shortage badges, and tap-to-inspect per-month derivation sheet.
  - `WhatIfSimulatorView.tsx`: Saved scenarios list, comparison view against baseline, preset templates (Sofa, Vehicle, Phone Finance, Personal Loan, Credit Payoff, Balance Transfer, Asset Sale, Savings Change, Holiday, Salary Increase, Income Loss, Unexpected Repair, Debt Consolidation), and explicit `"Convert to Planned Events"` confirmation dialog.
- [x] **Milestone 11.7: Biometric Sign-In & App Unlock (`expo-local-authentication` + Secure Session Restore)**
  - Add hardware-backed **Fingerprint / Face Unlock** (Android BiometricPrompt on Pixel 11 & Pixel 9a; iOS Face ID / Touch ID; automatic device PIN/pattern fallback) via `expo-local-authentication` paired with `expo-secure-store` (only releasing the encrypted Supabase refresh token after biometric verification — zero plaintext passwords stored).
  - Add 1-tap **"Sign in with Fingerprint / Face"** directly on `LoginScreen` (so returning users never have to re-type email and password), an optional biometric lock screen on cold launch / background resume, an **"Enable Biometric Sign-In"** prompt after first password sign-in, a **Security → Biometric Sign-In** toggle + **"Forget this device"** reset in `SettingsScreen`, and seamless fallback to email & password on hardware/cancelled auth.

---

### PART D: ANDROID ON-DEVICE AI (PIXEL 11 & PIXEL 9A) & MULTIMODAL RECEIPT VISION

> **Note:** Former **Phase 12 (Multi-Host Local Ollama, Active Cloud Matrix, Deterministic AI Tools, 100% Universal Draft Confirmation & Modular Copilot UI)** was promoted and expanded into **Part B2 — Phase 9B (Milestones 9B.1–9B.4)** ahead of Part C so the AI Copilot achieves 1:1 service-backed dashboard parity immediately across all 24 backend domains.

#### 🟠 Phase 13: Android On-Device AI (Pixel 11 & Pixel 9a — `LiteRT-LM / AI Edge` + Optional `AICore`) & Receipt Vision *(Est. 3–4 days | Depends on: Phase 9B & Part C)*
- [x] **Milestone 13.1: Create Expo Native Local AI Module (`modules/expo-local-ai`)**
  - Build a clean Kotlin Expo Module wrapping **Google AI Edge / LiteRT-LM** (`.litertlm` / MediaPipe GenAI runtime — runs natively on **both Pixel 11 and Monica's Pixel 9a** via GPU/CPU/NPU with **zero AICore dependency**) plus **optional Android AICore** (automatically detected and used on supported Pixels like Pixel 11, cleanly skipped on Pixel 9a, iOS, Web, and Expo Go).
  - Expose device capability checks (`totalRamGb`, `recommendedModel: 'gemma-4-e4b' | 'gemma-4-e2b'`, `aicoreAvailable`, `installedLocalModels`).
- [x] **Milestone 13.2: On-Device Model Downloader, Per-Tier Model Selector & 4-Provider Settings Manager (`Phone` vs `Mac`)**
  - Split **Phone (`on_device`)** and **Mac (`ollama`)** into distinct selectable providers in `SettingsScreen` (`Phone First: Phone → Mac → OpenAI → Gemini`, `Mac First: Mac → Phone → OpenAI → Gemini`, `OpenAI First`, `Gemini First`, plus optional **"Local Only — Never Call Paid Cloud"** switch), saved per-user in Supabase `profiles.ai_provider_order` so Eduardo (Pixel 11) and Monica (Pixel 9a) configure their phones independently.
  - **Per-Tier Model Selector (Presets + Custom Model Name Input):** Under every tier in the priority list (**Phone**, **Mac Ollama**, **OpenAI**, **Gemini**), let users pick from plain-English curated presets (including auto-discovered installed local models) **or** type a custom model name in an optional text input (persisted per user in Supabase) so non-technical users get guided defaults while power users can target any new model without waiting for an app update.
  - Display detected device RAM, AICore status badge, and RAM-appropriate model recommendation (`Gemma 4 E2B` for 8 GB Pixel 9a; `Gemma 4 E4B` for 12+ GB Pixel 11).
  - Provide **3 frictionless setup paths** right inside Settings:
    1. **1-Tap Direct In-App Model Download** (`expo-file-system` resumable download with live progress bar, pause/cancel, file verification, and delete/free-space button);
    2. **"Open Model Page in Browser"** button (when a gated license acceptance is required) paired with an **"Import Downloaded `.litertlm` File"** picker;
    3. **Plain-English step-by-step setup guide** right inside Settings whenever direct download is unavailable.
- [x] **Milestone 13.3: Wire Tier-1 On-Device Inference & Two-Layer Free Local Fallback Into `AiChatService` (`src/services/localAi.ts`)**
  - Fetch privacy-safe user financial context & deterministic tool results from NestJS, execute prompts locally on the phone when `Phone First` or an On-Device chip is active, display editable Draft Confirmation Cards, and commit confirmed actions via `POST /ai/confirm-action`.
  - Enforce **two layers of free local fallback before ever touching paid cloud**:
    - **Tier 1 (Phone On-Device):** RAM-aware internal fallback (`Pixel 11: Gemma 4 E4B → Gemma 4 E2B → AICore`; `Pixel 9a: Gemma 4 E2B → optional E4B`, skipping unavailable AICore cleanly);
    - **Tier 2 (Mac Ollama):** fast `1.5s` LAN/tunnel probe (`Mac mini → MacBook Pro → OLLAMA_URL`, `120s` timeout, installed-first fallback);
    - **Tier 3 (Paid Cloud):** OpenAI → Gemini safety net only when both local tiers fail/are unreachable (or stop honestly with a helpful prompt if **"Local Only"** is enabled).
- [x] **Milestone 13.4: Multimodal Receipt Photo Scanner (`AiChatScreen` & `TransactionsScreen`)**
  - Add camera/gallery receipt capture extracting merchant, date, `£` total, suggested category, and couple split via Gemma 4 E2B/E4B / Gemini 3.8 Flash vision straight into an editable `TransactionDraftCard`.
- [x] **Milestone 13.5: Public Multi-User AI Governance, Super Admin Role & BYOK (`super_admin` vs `user`)**
  - Add `role` (`'super_admin' | 'user'`, default `'user'`) on `public.profiles` (assigned to Eduardo & Monica as `super_admin`) plus a strictly owner-RLS-protected `user_ai_credentials` table storing optional user-supplied cloud keys encrypted at rest (`AES-256-GCM`, never logged, never returned in plaintext after save — masked preview + `"Remove key"` only).
  - Lock server-hosted `OPENAI_API_KEY`, `GEMINI_API_KEY`, server Mac Ollama hosts, and admin diagnostics strictly to `super_admin` so public users never consume owner API quota or reach the owner's home Mac.
  - Give all public users 100% access to core finance tools, free On-Device Phone AI, **Bring Your Own Key (BYOK)** inputs for OpenAI & Gemini, an optional **Personal Ollama URL** field (SSRF-safe: direct phone-to-LAN for private `192.168.x.x` / local IPs, HTTPS-only through backend), and a 1-tap **"Test Connection"** button verifying each saved key or URL immediately.

---

### PART E: DOCUMENTATION CONSOLIDATION, ACCEPTANCE PARITY & POLISH

#### 🟡 Phase 14: Docs Cleanup, Full Section 19 Acceptance Suite & Production Polish *(Est. 1–2 days | Depends on: Phases 10–13)*
- [x] **Milestone 14.1:** Delete obsolete/foreign docs (`JWT_MASTER_GUIDE.md`, `supabase_migrations.md`, `EXPO_CLEAN_SLATE_SETUP_GUIDE.md`), archive legacy maps, merge `AI-overview-logic.md` into `AI_ARCHITECTURE_GUIDE.md`.
- [x] **Milestone 14.2:** Sync `DATABASE_SCHEMA_GUIDE.md`, `backend_architecture.md`, `frontend_architecture.md`, `architecture.md`, `production-deployment-guide.md`, `USER_SETUP_GUIDE.md`, and `Rules.md` to 100% match shipped code.
- [x] **Milestone 14.3:** Dead-code cleanup, verify every `.tsx` file is `<500` lines and zero local storage is used for user preferences (already persisted in Supabase `public.profiles`), and pass 100% of unit, integration, and Section 19 acceptance suites across both repos.

---

### PART F: POST-LAUNCH REAL-WORLD AUDIT, FINANCIAL CORRECTNESS, MULTILINGUAL AI/UI & HARDENING

> **Stability & Public Privacy Rule:** Every milestone in Part F prioritises real-world daily reliability and exact penny-level financial accuracy over new feature sprawl. Because both repositories are public portfolio projects, **zero real personal financial balances, lender account numbers, or private family bills** may ever be committed to GitHub — all committed fixtures, seeds, and evidence remain strictly synthetic/anonymized, while personal household reconciliation runs exclusively through gitignored local-only scripts.

#### 🔴 Phase 15: AI Chat Usability, Mac Ollama `gemma4:latest` Alignment, Recurring Bills Persistence, Calendar Editing & Unified Income Reconciliation *(Est. 2–3 days | Priority 1 — Broken Daily Flows)*
- [x] **Milestone 15.1: AI Chat Android Keyboard Fix, `120s` Local AI Timeout, Mac Ollama `gemma4:latest` Default & Money Hub Tab-Stretch Fix** *(Completed 2026-12-10)*
  - **Fix AI Chat Android Keyboard Obstruction:** Add a clean `useKeyboardHeight` hook + update `AiChatThread.tsx`, `AiChatScreen.tsx`, `AppAiChatModal.tsx`, `MainTabs` (`tabBarHideOnKeyboard: true` on Android), and `app.json` (`"softwareKeyboardLayoutMode": "resize"`) so the typing input & Send button always stay clearly visible **above** the Android soft keyboard (in both the AI tab and Dashboard AI modal, Light & Dark mode), auto-scrolling the conversation when the keyboard opens.
  - **Fix `15s` Local AI Timeout Abort:** Pass `{ timeout: 120000 }` on `POST /ai/chat` and `POST /ai/receipt/scan` inside `src/ai/services/aiChat.ts` so local Mac Ollama (`gemma4:latest` / `gemma4:12b`) and vision calls never fail mid-reply with `ECONNABORTED` while keeping `15s` timeouts on normal REST routes.
  - **Align Mac Local Ollama Default Model to `gemma4:latest` & Direct-LAN Discovery:** Switch backend (`OLLAMA_MODEL` in `.env` & `.env.example`, `AI_MODELS.ollama.defaultModel`, `AI_MODEL_CATALOG`, `resolveOllamaFallbackModels`) and frontend (`AI_TIER_MODEL_PRESETS.ollama`, `DEFAULT_MODELS`, `AiRoutingSettingsCard.tsx`, `AiChatThread.tsx`, `pickLanOllamaModel()` + `discoverDirectLanOllamaModels()` in `src/ai/services/aiCredentials.ts`) to **`gemma4:latest`** and discover your Mac's live home Wi-Fi models directly even when connected to Render (keeping `gemma-4-e4b` / `gemma-4-e2b` strictly for Android on-device LiteRT-LM).
  - **Fix Money Hub Horizontal Tab-Bar Vertical Stretch:** Lock `flexGrow: 0, flexShrink: 0` on `MoneyHubScreen.tsx`'s horizontal capsule `<ScrollView>` so it never stretches into a giant vertical grey box while loading or on short tabs.
  - Update backend and frontend unit tests and verify live on `emulator-5554` (including soft keyboard visibly open above the AI input box and live `gemma4:latest` chat reply).
- [ ] **Milestone 15.2: Fix Manual & AI Recurring Bill Persistence (`recurring_transactions` Contract & Dedicated AI Draft Builder)**
  - Resolve the schema/DTO/mapper mismatch where `CreateRecurringDto`, `TransactionsMapper`, and `validateAndBuildRecurringBillPayload()` pass a non-existent `scope` column into `public.recurring_transactions` (and clean up the duplicate overlapping `Visibility Scope` + `Shared Household Bill` controls inside `RecurringBillModal.tsx`) so both manual Money Hub creation and editing succeed against live Supabase.
  - Add a dedicated `create_recurring_transaction` / `update_recurring_transaction` draft builder in `src/ai/core/draft-builder.ts` exposing an authoritative Account selector (matching `account_id NOT NULL` in PostgreSQL, stopping generic `payload.id = account_id` pollution, and resolving upcoming `next_run_date` cleanly so recurring bills never default to a past date) so AI-created bills never fail confirm validation.
  - Ensure cancelled/inactive recurring subscriptions (`is_active = false`) retain historical records cleanly while generating **zero** current or future calendar occurrences, Safe-to-Spend deductions, or forecast commitments.
  - Add backend unit + live HTTP/Supabase regression tests and Android emulator verification covering manual & AI recurring bill creation, editing, payment, and cancellation.
- [ ] **Milestone 15.3: Calendar Virtual Event Editing & Unified Income Receipt Reconciliation**
  - Upgrade `CalendarEventRow.tsx` and `BillsAndCalendarTab.tsx` so recurring bills materialized on the Calendar (`isVirtual: true`, `recurring_id`) expose an edit action clearly distinguishing editing the recurring series vs creating/adjusting a single occurrence — giving AI-created and manual recurring bills identical edit capabilities without weakening RLS permissions.
  - Establish **one crystal-clear, unified Income flow**: regular monthly salaries live in `Income` (`income_sources`, projecting onto Calendar & Forecast as **Expected** without inflating actual cash), and 1-tap **"Mark Received"** on both expected calendar income occurrences (`income_source_id`) and `IncomeSourcesSection.tsx` creates/links a single posted income transaction on the chosen destination account, updates account balance and Analytics **exactly once**, marks that month reconciled (zero double-counting), preserves partner income privacy, and keeps **Transactions → + Income** clearly labeled for one-off received money (refunds, gifts, side income).

#### 🟠 Phase 16: Financial Correctness — Interest-Inclusive Debt Agreements & Accurate Progress Math *(Est. 2–3 days | Depends on: Phase 15)*
- [ ] **Milestone 16.1: Debt Balance Semantics Migration & Calculation Engine (`DebtsModule`)**
  - Add explicit balance semantics on `public.debts` (forward-only, legacy-safe migration): `balance_mode` (`'principal'` | `'interest_inclusive_contractual'`), optional `total_contractual_repayment_minor`, optional `final_instalment_minor`, and nullable `apr_bps` when a lender's APR or post-promo standard rate is unknown.
  - Update `calculateDebtMetrics()` in `src/utils/debts/debt-calculations.util.ts` and `forecast.util.ts`:
    - When `balance_mode = 'interest_inclusive_contractual'` (e.g., UK Hire Purchase / fixed-term agreements entered by remaining contractual payments), **never** compound `apr_bps` a second time on top of already-scheduled interest, and never display `£0.00` remaining interest when interest is embedded inside contractual payments.
    - Never fabricate unknown APRs, repayment terms, or settlement quotes; distinguish confirmed settlement quotes from user-entered early settlement estimates.
    - Support exact rounding and different final instalments for 0% interest-free instalment agreements (zero generated interest).
    - Compute like-for-like repayment progress percentages (never comparing original financed principal directly against an interest-inclusive remaining balance).
- [ ] **Milestone 16.2: Debt Forms, Cards, Promo Warnings & Independent Math Regression Suite**
  - Upgrade `DebtFormModal.tsx`, `DebtCardItem.tsx`, `debtFormatting.ts`, and `ForecastView.tsx` to expose `balance_mode`, optional unknown APR, final instalment, clear principal vs contractual balance labels, and 0% promotional deadline required-monthly-payment warnings (never assuming minimum monthly payments clear a 0% balance before expiry).
  - Add independent financial calculation unit & live verification tests covering fixed-term loans, interest-inclusive HP agreements, 0% promotional credit cards with unknown post-promo APR, and 0% fixed instalments with final-payment rounding.

#### 🟣 Phase 17: AI Reliability (Zero UUID Leaks) & Multilingual AI Copilot (`en-GB` & `pt-PT`) *(Est. 2–3 days | Depends on: Phase 15)*
- [ ] **Milestone 17.1: Authoritative Server-Side Entity Label Sanitizer Across All AI Tiers**
  - Add a deterministic server-side sanitizer in `AiChatService` (applied to both `processChat()` and `interpretLocalResponse()`) and defensive frontend guards in `AiMessageBubble.tsx` / `AiChatThread.tsx` / `UniversalActionDraftCard.tsx` that resolve any raw UUID appearing in `choices[].text`, `choices[].value` (preventing tapping a choice pill from displaying a raw UUID inside the user's own chat bubble!), `nextSteps[].text`, draft summaries, or generic field labels back to authoritative human-readable entity names (`HSBC Current Account`, `Groceries`, etc.) while keeping exact UUIDs in internal action payloads.
  - Verify zero raw UUIDs surface across Phone on-device models, local/LAN Ollama, Gemini, and OpenAI.
- [ ] **Milestone 17.2: Multilingual AI Assistant (`en-GB` & European Portuguese `pt-PT`)**
  - Upgrade `src/ai/core/prompts.ts`, `draft-builder.ts`, and local/cloud parsing utilities so the AI Copilot automatically detects the user's language (`en-GB` or European Portuguese `pt-PT`, including natural mixed PT/EN phrasing) and responds naturally in that language — preserving proper account/merchant names without mistranslation.
  - Add deterministic locale-aware amount parsing (`£2,440.50`, `£2.440,50`, `2440.50 GBP`, `2440,50 libras` → exact GBP integer pence; **never** treating Portuguese language as EUR currency or guessing ambiguous formats) and natural-language EN/PT date resolution (`on the 17th`, `dia 17`, `todos os meses no dia 17`, `amanhã`, `próxima sexta-feira`) in `Europe/London` timezone.
  - Keep tool names, DTO keys, enums, UUIDs, and financial math 100% language-neutral while localizing AI confirmation draft titles, summaries, buttons, clarifications, and error messages; test live against actual local Ollama models as well as cloud providers.

#### 🔵 Phase 18: Full App UX Simplification — Money Hub, Dashboard Metrics, Analytics & Keyboard-Safe Forms *(Est. 3–4 days | Depends on: Phase 15)*
- [ ] **Milestone 18.1: Simplify Money Hub & Unify Income / Bills / Calendar**
  - Redesign `MoneyHubScreen.tsx` (preserving the 5-tab bottom shell and `<500`-line component rule) to eliminate the confusing nested tab maze inside `BillsAndCalendarTab.tsx` where **Income** and **Bills** were buried two levels deep under **Calendar**.
  - Present clean, immediately discoverable access to **Accounts**, **Income**, **Bills**, **Debts & Finance**, **Savings**, **Budgets**, **Calendar**, and **Categories** with plain everyday UK labels, obvious creation/editing actions, and one clear Income workflow (regular salaries in Income/Calendar with 1-tap **"Mark Received"**, one-off money in Transactions).
- [ ] **Milestone 18.2: Simplify Dashboard Metrics & Fix Stale / Cross-Scope Calm Alerts**
  - Replace confusing, overlapping Dashboard hero metrics (`Available Cash`, `Committed`, `Before Payday`, `After Payday`, `Safe to Spend Today`) with **3 crystal-clear everyday UK numbers** a non-accountant understands in 3 seconds: **In Your Spending Accounts Now**, **Still to Pay Before Payday** (tappable list of unpaid bills/debts left), and **Safe to Spend Until Payday** (with a simple 1-line transparent formula `In Bank − Left to Pay − Buffer = Safe to Spend`, keeping projected post-payday cash as a clearly labeled optional preview).
  - Fix stale past-date and wrong-scope Calm Notices (`AlertsService` + `CalmAlertsBanner.tsx`) so yesterday's expired low-balance notices auto-clear and **Household** notices never leak into **Personal** view.
- [ ] **Milestone 18.3: Simplify & Redesign Analytics So It Is Immediately Useful**
  - Remove the cluttered triple-stacked filter bars above the fold (`Spending & Cash Flow / Forecast / What-If` + `Calendar Month / Payday Cycle` + `Combined / My Share / Household`) so the user immediately sees clear, useful financial answers without scrolling past controls.
  - Surface a clean **Money In / Money Out / Left Over** summary (with a helpful prompt if an expected salary hasn't been marked received yet), clean visual **Where Your Money Went** category & top merchant bars, simple **Fixed Bills vs Everyday Spending** split, **Actual Savings Added**, and clean, uncluttered access to **24-Month Forecast** and **What-If Simulator**.
- [ ] **Milestone 18.4: Full Cross-Screen Mutation Refresh, Android Keyboard-Safe Forms & Live Emulator QA**
  - Fix `AppScreen.tsx` Android keyboard avoidance (`Platform.OS === 'android'` currently passes `behavior={undefined}`), audit every financial mutation across all screens for `useFinanceRefreshStore` / `useRefreshOnAiMutation` coverage (zero stale balances or duplicate submits), and verify accessible touch targets (`>= 44×44dp`), zero clipping/overflow, and cohesive Light & Dark mode styling live on `emulator-5554`.

#### 🟢 Phase 19: Database Seed Safety, CI Release Gates, Backend API Audit & Private Household Seeding *(Est. 2–3 days | Depends on: Phases 15–18)*
- [ ] **Milestone 19.1: Harden Seed Tooling, Fix `test:services`, Sync Docs & Protect EAS OTA Workflow**
  - Refactor `finance-app-backend/test/scripts/seed-couples-demo.mjs` to eliminate unrestricted `.delete().not('id', 'is', null)` table wipes: add explicit environment & target-household guards, scoped cleanup strictly limited to the target test household, a `--dry-run` preview mode, pre-cleanup backup export, idempotent upsert behaviour, and 100% synthetic public fixtures.
  - Fix the broken `"test:services"` script path in `finance-app-backend/package.json` (`test/scripts/test-all.ts`), align `finance-app/AGENTS.md` Expo SDK 55 reference (removing stale `v56.0.0` header), and add blocking quality gates (`npx tsc --noEmit`, `npm test`, `npx expo lint`) to `.github/workflows/eas-update.yml` so broken financial changes can never auto-publish OTA updates.
- [ ] **Milestone 19.2: Comprehensive API/RLS/Scenario Verification Suite & Private Local-Only Household Reconciliation**
  - Execute a full endpoint inventory, HTTP/RLS cross-household & partner-privacy isolation matrix, calendar boundary matrix (Feb/leap year/31st/UK BST/GMT/payday shifts), network-retry idempotency checks, and realistic financial reconciliation scenarios against an **isolated test household** (zero destructive runs against live household data), recording proof-of-work evidence under `DOCS/ED-docs/cadence-prd/tests/`.
  - Provide a strictly **gitignored local-only** household reconciliation script (never committed to public GitHub) supporting dry-run reconciliation, explicit discrepancy reporting between manual totals and itemised bills, and honest missing-value flags (never inventing unknown balances, dates, or APRs) to seed Eduardo & Monica's real UK household cleanly.

#### 🟡 Phase 20: Full-App Localisation (`en-GB` & `pt-PT`), Pixel 11 AICore Activation & Public Portfolio Polish *(Est. 3–4 days | Depends on: Phases 17–19)*
- [ ] **Milestone 20.1: Clean Extensible App Localisation (`en-GB` & European Portuguese `pt-PT`)**
  - Implement a centralized, typed i18n architecture (`en-GB` and European Portuguese `pt-PT` — using authentic Portugal terminology such as `ordenado`, `despesas`, `contas`, `poupanças`, `prestações`, never Brazilian Portuguese) covering navigation, screen titles, forms, validation errors, confirmation modals, empty states, Settings, Calendar, Debts, and Analytics.
  - Persist `language` preference (`auto | en-GB | pt-PT`) in Supabase `public.profiles` via `GET/PUT /user/profile` (zero local storage for preferences), supporting device locale auto-detection and manual override while always preserving GBP (`£`) currency formatting.
- [ ] **Milestone 20.2: Pixel 11 Android AICore `STABLE` In-App Activation & Ready-First Model UX**
  - Extend `modules/expo-local-ai` (`AiCoreBridge.kt` & `ExpoLocalAiModule.kt`) with `downloadAiCoreModelAsync` calling `model.download()` (and optional automatic activation when tapping a `DOWNLOADABLE` Pixel TPU profile), add a 1-tap **"Activate on TPU"** action in `BuiltInAiCoreModelsSection.tsx`, refresh `LocalAiModuleService.getCapabilities()` on screen focus in `AiChatThread.tsx`, and sort ready (green) on-device models ahead of undownloaded models in `ModelSelectorBar.tsx`.
- [ ] **Milestone 20.3: Public Portfolio `README.md` Refresh (Both Repos)**
  - Upgrade both root `README.md` front pages (`finance-app-backend` & `finance-app`) with accurate shipped metrics, architecture diagrams, 6 verified Obsidian & Emerald Dark Mode Cadence app screenshots, fixed cross-repo GitHub links (replacing broken relative `../finance-app*` links), and Author/Portfolio links to Eduardo Brito's live CV & portfolio (`https://ed-cv-project.onrender.com/`).

---

## 7. Testing Strategy & Mandatory Financial Acceptance Fixtures (Deliverable 7)

### 7.1 Test Pyramid & TDD Policy
- **Unit Tests (`finance-app-backend/test/unit/*.spec.ts`):** Pure TDD coverage for integer-pence math, Safe-to-Spend double-count prevention, payday-cycle weekend adjustments, debt amortization & 0% promo deadlines, balance transfer comparisons, 24-month forecasts, isolated What-If deltas, HSBC/Chase/Revolut parsers, and alert deduplication.
- **RLS & Integration Tests:** Verify cross-user isolation (Eduardo vs Monica), `scope = 'private'` invisibility, Personal vs Household view boundary (partner salary & partner debt excluded in Personal view), idempotent statement import re-runs, and atomic RPC rollbacks.
- **Frontend Regression & Component Tests (`finance-app/src/tests/`):** Verify loading, empty, error/retry, offline, and accessibility states for every new view & modal.
- **Zero Regression Gate Before Checking Any Milestone `[x]`:**
  - Backend: `npm test && TZ=Europe/London npm test && npm run lint && npm run build`
  - Frontend: `npx tsc --noEmit && npm test && npm run lint`

### 7.2 Mandatory Deterministic Acceptance Scenario (Test Fixtures Only — Never Hardcode in Production)
All values below live strictly in `test/unit/` fixtures to prove end-to-end correctness of **Phases 4, 6 & 7**:

| Fixture Input | Value | Minor Units |
| :--- | :--- | :--- |
| Personal monthly income | `£2,440.00` | `244,000p` |
| Monthly household bills paid by user (`agreed_responsibility`, `£0` partner debt) | `£710.73` | `71,073p` |
| Personal recurring commitments (includes personal loan `£127.23/mo` ending July 2027) | `£156.00` | `15,600p` |
| Partner-paid rent (`agreed_responsibility`, excluded from Personal view) | `£1,200.00` | `120,000p` |
| Current savings / Monthly savings target | `£3,800.00` / `£500.00` | `380,000p` / `50,000p` |
| Standard monthly groceries / Standard monthly fuel | `£600.00` / `£100.00` | `60,000p` / `10,000p` |
| Separate partner-owned credit ending July 2027 | `£100.00/mo` | `10,000p` |

**Mandatory Expected Outputs (Exact Penny Assertions):**
1. **Standard Month — Personal View:**
   - Total personal fixed commitments = **`£866.73`** (`86,673p`)
   - Disposable income before groceries & fuel = **`£1,573.27`** (`157,327p`)
   - Available after standard groceries (`£600`) & fuel (`£100`) = **`£873.27`** (`87,327p`)
   - Available after monthly savings target (`£500`) = **`£373.27`** (`37,327p`)
   - Partner debt accrued from partner's `£1,200` rent or user's `£710.73` agreed household bills = **`£0.00`**
2. **24-Month Forecast — Post-Loan Completion (August 2027):**
   - **Personal View:** Monthly disposable income increases by exactly **`+£127.23`** (`+12,723p`) — excludes partner's `£100` credit!
   - **Household View:** Monthly disposable income increases by exactly **`+£227.23`** (`+22,723p`) — reflects both commitments finishing!
3. **Temporary Holiday Month Override (Standard Monthly Budgets Unchanged):**
   - Temporary inputs: Groceries & nappies `£270.00`, Fuel `£40.00`, Other planned expenses `£50.00`, Fixed commitments `£866.73`, Savings contribution `£500.00`, Safety buffer `£100.00` (no other outstanding expenses).
   - Available before savings & holiday expenditure = **`£1,213.27`** (`121,327p`).
   - Available holiday budget after `£500` savings & `£100` safety buffer = **`£613.27`** (`61,327p`).

---

## 8. Edge Cases & Resilience

- **Internal Transfers & Card Repayments:** Moving money between HSBC, Chase, Revolut, or Savings accounts never inflates income/expenses; paying a credit card bill from a checking account reduces debt & checking cash without double-counting the underlying card transactions as new consumption spend.
- **Repeated Emergency Savings Withdrawals:** Moving cash from an `emergency_fund` account back to a spending account is not income; repeated withdrawals tagged or detected as covering ordinary monthly shortfalls surface a factual resilience alert.
- **0% Promotional Expiry Cliffs:** Revolving credit cards never assume minimum payments clear balances before promo expiry; `DebtsService` explicitly computes the required monthly payoff before `promo_expiry_date` and schedules `90 / 60 / 30 / 7`-day advance alerts.
- **Unconfirmed Assumptions in Simulators:** Balance transfer and What-If scenarios always label unconfirmed assumptions (e.g., future credit card approval, estimated variable spend) and never touch real tables unless explicitly confirmed.
- **UK BST/DST & Payday Weekend Shifts:** All calendar/payday bounds compute in `Date.UTC` (`Rule F9`); `payday_day = 31` clamps cleanly to Feb 28/29 and optional weekend/bank-holiday adjustment shifts expected payday dates deterministically.
- **Offline / Away-from-Home Local AI & Free-Tier Hosting:** Fast `1.5s` Ollama probe fails over transparently to Pixel 11 On-Device or active Cloud LLMs without blocking core deterministic screens; `cron-job.org` daytime `/health` pings (`07:00–23:59` UK) keep Render and Supabase awake within free-tier quotas.
- **Interest-Inclusive Contractual Debt Balances:** Hire Purchase and fixed-term agreements entered using remaining contractual payments (`balance_mode = 'interest_inclusive_contractual'`) never have APR applied a second time, never report misleading `£0.00` interest when scheduled interest is embedded, and compute progress like-for-like.
- **Multilingual Locale Parsing Without Currency Drift:** Switching AI or UI language between English (`en-GB`) and European Portuguese (`pt-PT`) accepts both `£2,440.50` and `£2.440,50` / `2440,50 libras` formats while strictly keeping household accounting in GBP (`£`) integer pence.
- **Public Repository Privacy Hygiene:** All committed test fixtures, seed scripts, PRDs, and verification evidence use strictly anonymized synthetic UK figures; real personal household seed/reconciliation scripts remain strictly gitignored and local-only.
