> **Archived Historical Document (Phase 14.1):** Kept for historical reference only. See the active architecture guides and `DOCS/PRD.md` for current shipped behavior.

# 🗺️ Premium Finance App - Concept & Master Architecture Map

This document outlines the core business concept, technical architecture, and database design of your Premium AI-powered Finance Application. It maps both the backend and frontend systems, detail the agentic AI logic, and proposes a robust architectural path for couple/partner-based transactional segregation.

---

## 🧭 1. Core Product & Business Concept

The application is designed as an **Elite AI Financial Copilot for Individuals and Couples** aiming for absolute financial clarity, cashflow safety, and strategic wealth accumulation.

### 💡 Core Product Pillars:
1. **The "Safe-To-Spend" Paradigm**: Traditional budgeting is often rigid and failure-prone. The app calculates "Safe-to-Spend" cash in real-time, helping users avoid overdrafts and make worry-free spending decisions.
   $$\text{Safe-To-Spend} = \text{Total Balance} - \text{Active Monthly Budgets} - \text{Upcoming Bills} - \text{Minimum Safe Buffer}$$
2. **"Human-In-The-Loop" Agentic Actions**: The AI copilot does not write directly to the user's database. This prevents model hallucinations from causing accounting errors. Instead, the AI prepares "Draft Receipts" that require human confirmation.
3. **Privacy-first Partner Workspace**: Partners can bi-directionally link their profiles, allowing them to view each other's shared and joint accounts/transactions while keeping their private accounts and transactions fully segregated.

---

## 🏗️ 2. High-Level Technical Architecture

The platform acts as a secure "middleman" between the mobile application and the PostgreSQL database.

```
┌─────────────────────────────────┐
│        Mobile Frontend          │ (React Native / Expo / TypeScript)
└────────────────┬────────────────┘
                 │ HTTP (JWT Bearer Token)
                 ▼
┌─────────────────────────────────┐
│         NestJS Backend          │ (Request-Scoped Controller ──► Service ──► Repository)
└────────────────┬────────────────┘
                 │ Token Scoped Queries (Natively Enforcing RLS)
                 ▼
┌─────────────────────────────────┐
│        Supabase Database        │ (PostgreSQL / Row-Level Security)
└─────────────────────────────────┘
```

### Architectural Separation of Concerns:
* **Controller Layer** (`src/controllers/`): Strictly maps HTTP endpoints and forwards validated request bodies/headers. It has **zero business logic**.
* **Service Layer** (`src/services/`): The business brain. It manages data aggregation, AI orchestration, and transaction draft conversion.
* **Repository Layer** (`src/repositories/`): The data access layer. By injecting a request-scoped `SupabaseService`, every SQL query automatically propagates the current user's authenticated JWT to PostgreSQL, natively enforcing RLS.

---

## 🔒 3. Database Schema & RLS Policies

The database is powered by PostgreSQL inside Supabase, utilizing strict Row-Level Security (RLS) to enforce absolute multi-tenant and partner isolation.

### 📋 Core Tables:

#### 1. `public.profiles`
Represents application users.
* **Columns**:
  * `id`: `uuid` (Primary Key, references `auth.users(id)` on delete cascade)
  * `email`: `text` (User's login email)
  * `payday_day`: `int` (The monthly day of salary arrival, defaults to `1`)
  * `minimum_safe_buffer`: `numeric` (The user's absolute fallback reserve, defaults to `0`)
* **RLS Policies**:
  * `Users view own or partner profiles`: Allows select access if `auth.uid() = id` OR if there is an accepted record in `profile_shares` connecting the user and the profile owner.
  * `Users can update own profile`: Allows update access strictly if `auth.uid() = id`.

#### 2. `public.accounts`
Represents cash accounts, bank accounts, or credit cards.
* **Columns**:
  * `id`: `uuid` (Primary Key)
  * `user_id`: `uuid` (References `public.profiles(id)` on delete cascade)
  * `name`: `text` (e.g., "HSBC Current")
  * `type`: `text` (e.g., "bank", "cash", "credit")
  * `balance`: `numeric` (Current cash balance)
  * `included_in_safe_to_spend`: `boolean` (Whether to include this in the Safe-to-Spend liquid assets)
* **RLS Policies**:
  * `Users can manage own accounts`: Allows full CRUD if `auth.uid() = user_id`.
  * `Partners can view shared accounts`: Allows select access if there is an accepted share in `profile_shares` between `auth.uid()` and the account owner.

#### 3. `public.transactions`
Represents individual expense or income events.
* **Columns**:
  * `id`: `uuid` (Primary Key)
  * `user_id`: `uuid` (References `public.profiles(id)` on delete cascade)
  * `account_id`: `uuid` (References `public.accounts(id)` on delete cascade)
  * `category_id`: `uuid` (References `public.categories(id)` on delete cascade)
  * `amount`: `numeric` (Transaction monetary value)
  * `type`: `text` (`income` or `expense`)
  * `date`: `date` (Transaction timestamp)
  * `note`: `text` (Memo/Description)
  * `scope`: `text` (`private`, `shared`, or `household`. Defaults to `household`)
  * `is_hidden`: `boolean` (Enables soft-hiding, defaults to `false`)
* **RLS Policies**:
  * `Users can manage own transactions`: Allows full CRUD if `auth.uid() = user_id`.
  * `Partners can view shared transactions`: Allows select access if the transaction's `scope` is NOT `private` AND there is an accepted share in `profile_shares`.

#### 4. `public.profile_shares`
Represents the bidirectional link requests and partnerships between users.
* **Columns**:
  * `id`: `uuid` (Primary Key)
  * `sharer_id`: `uuid` (References `public.profiles(id)` on delete cascade)
  * `shared_with_email`: `text` (The email of the invited partner)
  * `shared_with_user_id`: `uuid` (References `public.profiles(id)` on delete cascade, updated when the partner signs up or accepts)
  * `status`: `text` (`pending` or `accepted`, defaults to `pending`)
* **RLS Policies**:
  * Evaluates claims using `auth.jwt() ->> 'email'` and `auth.uid()` to prevent recursion. Permits participants to view and update relevant invitation statuses.

---

## 🧠 4. Agentic AI & Orchestration Logic

The backend features a robust **ReAct (Reasoning and Action)** execution loop capped at a maximum of 5 turns to prevent infinite token consumption.

### 🔄 The reasoning loop inside `src/services/ai-chat.service.ts`:

1. **Context Assembly**: Compiles the current state (accounts, budgets, transactions, recurring bills, and savings goals) into a structured `SystemContext`.
2. **LLM Inference**: Calls the model using `AiService` (which implements a **Quality-First fallback chain**: OpenAI `gpt-4.1-nano` ──► Gemini `gemini-2.5-flash-lite` ──► Local Ollama `gemma3:1b`).
3. **Intent Parsing**: Safely cleans and parses the model's raw JSON output.
4. **Action Execution / Draft Interception**:
   * **Fetch Action**: Queries the DB on behalf of the AI and **loops back to step 1** with fresh data in the context.
   * **Mutation Action (e.g. `create_transaction`)**: Instantly intercepts the action, runs `mapActionToDraft` to map categories, accounts, and amounts, and **stops the loop immediately**, returning a `draft` payload with `needsConfirmation: true` to the mobile frontend.

```
       [User Chat Message]
               │
               ▼
   ┌───────────────────────┐
   │ Context Assembly      │ ◄─────────────────────────┐
   └───────────┬───────────┘                           │
               │                                       │
               ▼                                       │ (turn < 5)
   ┌───────────────────────┐                           │
   │ LLM Inference         │                           │
   └───────────┬───────────┘                           │
               │                                       │
               ▼                                       │
   ┌───────────────────────┐   Yes (Fetch Action)      │
   │ Action Requested?     ├───────────────────────────┘
   └───────────┬───────────┘
               │ No / Mutation Action
               ▼
   ┌───────────────────────┐
   │ Draft Interception    │ ──► [Returns Draft Receipt Card to UI]
   └───────────────────────┘
```

---

## 📱 5. Frontend Mobile Architecture & Integration

The mobile client is built on **React Native (Expo)** with a clean TypeScript architecture.

### 📦 Key Components:
* **State Management (`Zustand`)**:
  * `useAuthStore.ts`: Manages user login, session, and Supabase JWT tokens.
  * `useSettingsStore.ts`: Persists user-specific settings, such as whether to display AI Page Insights.
* **HTTP Client (`apiClient.ts`)**:
  * Powered by `axios`.
  * **Request Interceptor**: Automatically injects the user's active Supabase Access Token (`access_token`) in the `Authorization: Bearer` header on every request.
  * **Response Interceptor (Silent Token Refresh)**: If a request fails with a `401 Unauthorized`, the interceptor blocks the queue, calls the NestJS `/auth/refresh` endpoint with the `refresh_token`, saves the new session, and transparently retries the failed request.
* **UI Primivites (`src/components/ui/`)**:
  * Utilizes design-tokens-driven wrappers such as `AppScreen` for safe area and scroll management, and `AmountText` for precise, currency-formatted rendering.

---

## ⚖️ 6. The Split-Salary & Partner-Expense Separation Solution

The user pointed out a critical product requirement: **"Everything is merged together, but that is not the goal. We have separate salaries, separate expenses, and potentially joint accounts. I should be able to log an expense that belongs to my partner, and vice versa."**

Here is the exact architectural and implementation plan we propose to solve this:

### Step 1: Database Migration (Attribution Columns)
Add `paid_by_id` (who swiped the card) and `belongs_to` (whose money is being spent) columns to the `transactions` table.

```sql
-- Migration: Add attribution fields to transactions
ALTER TABLE public.transactions
ADD COLUMN paid_by_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
ADD COLUMN belongs_to text CHECK (belongs_to IN ('me', 'partner', 'split_50_50')) DEFAULT 'me' NOT NULL;

-- Automatically populate existing transactions
UPDATE public.transactions SET paid_by_id = user_id;
```

### Step 2: Refactoring Dashboard Calculations (`DashboardSummaryService`)
Update `getDashboardSummary` to calculate metrics based on ownership:

```typescript
// Inside DashboardSummaryService:
const userId = currentUser.id;

// Total Balance: includes personal accounts and 50% of joint accounts
const personalBalance = personalAccounts.reduce((acc, curr) => acc + Number(curr.balance), 0);
const jointBalance = jointAccounts.reduce((acc, curr) => acc + (Number(curr.balance) * 0.5), 0);
const totalBalance = personalBalance + jointBalance;

// Expenses: includes transactions paid by me, or belonging to me, or split 50/50
const myExpenses = transactions.reduce((acc, tx) => {
  if (tx.paid_by_id === userId && tx.belongs_to === 'me') {
    return acc + tx.amount;
  } else if (tx.belongs_to === 'split_50_50') {
    return acc + (tx.amount * 0.5);
  } else if (tx.paid_by_id !== userId && tx.belongs_to === 'partner') {
    // Partner paid for an expense that belongs to them (Ignore)
    return acc;
  }
  return acc;
}, 0);
```

### Step 3: Who-Owes-Who Calculation
Create a new endpoint `/dashboard/debts` or include it in `/dashboard/summary` to calculate inter-partner balances.
* If **You** paid for an expense where `belongs_to = 'partner'`, your partner owes you the full amount.
* If **You** paid for an expense where `belongs_to = 'split_50_50'`, your partner owes you 50%.
* The backend sums these up to show a single, clear balance: **"Eduardo owes Monica £20"** or **"Monica owes Eduardo £15"**.

### Step 4: AI Copilot Update
Modify `src/services/ai/prompts.ts` to instruct the AI to ask for or identify "payer" and "belonging" intents:
```typescript
// Prompts.ts updates:
"type": "create_transaction",
"parameters": {
  "amount": number,
  "type": "expense" | "income",
  "category_name": "string",
  "account_name": "string",
  "paid_by_email": "string (optional, defaults to creator)",
  "belongs_to": "me" | "partner" | "split_50_50"
}
```
This enables you to say: *"Ok Gemma, log a coffee of 5 quid that I bought for Monica"* and the AI will prepare a draft with `belongs_to: 'partner'`, correctly adding £5 to Monica's debt to you!
