# Finance App: Full Workspace Architecture & Onboarding Guide

Welcome to the **Finance App** workspace! This document serves as the absolute master onboarding blueprint and architectural catalog. It provides a production-grade breakdown of the entire dual-repository ecosystem (`finance-app-backend` and `finance-app` frontend), details database schemas and RLS bypass patterns, maps NestJS microservices and routes, details the local-first AI copilot logic with cloud fallback hierarchies, and defines the local development workflow.

---

## 🧭 Quick Navigator (Table of Contents)
*   **[1. System Overview & Key Features](#1-system-overview--key-features)**
    *   [1.1 Core App Features](#11-core-app-features)
*   **[2. Technology Stack & Design System](#2-technology-stack--design-system)**
    *   [2.1 Dynamic Dual-Theme System](#21-dynamic-dual-theme-system)
    *   [2.2 Fluid Mobile Layout Safety](#22-fluid-mobile-layout-safety)
*   **[3. Database Schema & SQL Logic](#3-database-schema--sql-logic)**
    *   [3.1 Entity-Relationship Diagram (Mental Model)](#31-entity-relationship-diagram-mental-model)
    *   [3.2 Database Table Catalog](#32-database-table-catalog)
    *   [3.3 Database Triggers & Automations](#33-database-triggers--automations)
    *   [3.4 Row-Level Security (RLS) Policy Design & Recursion Bypasses](#34-row-level-security-rls-policy-design--recursion-bypasses)
*   **[4. NestJS Backend Microservice Architecture](#4-nestjs-backend-microservice-architecture)**
    *   [4.1 Token Forwarding & Request-Scoped Client Lifecycle](#41-token-forwarding--request-scoped-client-lifecycle)
    *   [4.2 REST Controllers Catalog](#42-rest-controllers-catalog)
*   **[5. AI Copilot & Fallback Orchestration](#5-ai-copilot--fallback-orchestration)**
    *   [5.1 Local-to-Cloud Fallback Chain & Pricing Matrix](#51-local-to-cloud-fallback-chain--pricing-matrix)
    *   [5.2 Structured Prompt Construction](#52-structured-prompt-construction)
    *   [5.3 Autonomous AI CRUD Actions (Function Calling)](#53-autonomous-ai-crud-actions-function-calling)
*   **[6. React Native Mobile App Architecture](#6-react-native-mobile-app-architecture)**
    *   [6.1 Screen Directory (src/screens/)](#61-screen-directory-srcscreens)
    *   [6.2 Zustand Global State Stores (src/store/)](#62-zustand-global-state-stores-srcstore)
*   **[7. Frontend Services & API Configurations](#7-frontend-services--api-configurations)**
    *   [7.1 Unified HTTP Network Client (src/services/api.ts)](#71-unified-http-network-client-srcservicesapits)
    *   [7.2 Active Model Selector Matrix (14 Selectors)](#72-active-model-selector-matrix-14-selectors)
*   **[8. Local Development Setup](#8-local-development-setup)**
    *   [8.1 Prerequisites](#81-prerequisites)
    *   [8.2 Step-by-Step Environment Setup](#82-step-by-step-environment-setup)

---

## 1. System Overview & Key Features

This application is an automated, collaborative, and insightful personal + couple finance cockpit. It bridges the gap between private individual budgeting and bidirectionally linked couple ledgers.

### 1.1 Core App Features
1. **Adaptive Date Selection**: Integrates custom date selection widgets wrapping a native date picker (`@react-native-community/datetimepicker`) with automated timezone synchronization.
2. **"Safe to Spend" Command Center**: Dynamically calculates and displays disposable cash flow on the dashboard. The calculation is computed on the server side:
   $$\text{Safe to Spend} = \text{Combined Balances} - \text{Active Category Budgets} - \text{Savings Goals Targets} - \text{Upcoming Monthly Bills}$$
3. **Budget Health Score**: Computes a dynamic rating (0–100) on the backend indicating the user's spending pacing compared to active category budget thresholds.
4. **"Accounts & Together" Finance Cockpit**: Standardizes asset tracking across both solo and collaborative contexts. The tab adjusts dynamically based on your connection state:
   - **Accounts Cockpit (Solo)**: Displays personal connected bank accounts, credit cards, cash wallets, and custom-styled savings pots. Includes a call-to-action (CTA) card to invite or link a partner.
   - **Together Cockpit (Linked)**: Triggered once a bidirectional profile share is accepted. It displays a combined shared balance, inline bank account management, joint savings pots, and a "Who Paid What" split ledger (comparing expense contributions proportionally without debt-scoring or owes text).
5. **Privacy Shield**: Enforces 100% data isolation for any transaction toggled as "Hide from partner" (`is_hidden = true`), ensuring it remains completely invisible to the partner even when viewing joint accounts.
6. **Dynamic Category Inline Creation**: Users can fetch categories from the database and create them on the fly. On the **Budgets** tab, categories can be created inline directly within the "Set Budget" form, automatically syncing and pre-selecting without breaking the user's focus.
7. **Dynamic Expense Natures**: Allows creation and classification of transactions by natures (e.g., `one-off`, `essential`, `extra`, `subscription`, `direct-debit`). Default natures are auto-seeded on signup and are automatically shared between partners.
8. **Double-Graph Spending Analytics**: The analytics view displays dual pie charts showing expenditures grouped by **Category** and **Nature of Expense** utilizing custom-themed colors with **strictly no blue** colors.

---

## 2. Technology Stack & Design System

The app utilizes a premium, high-contrast, modern visual palette configured to run fluidly on both iOS and Android.

### 2.1 Dynamic Dual-Theme System
* **Light Theme ("Onyx, Mint & Coral")**:
  * **Backgrounds**: Soft Light Slate Grey (`#f8fafc`) and crisp Pure White cards (`#ffffff`) to create an elegant sense of depth.
  * **Accents**: Deep Slate Black (`#0f172a`) text, Mint Green (`#10b981`) brand-green buttons, and Coral Coral (`#ef4444`) warnings.
* **Dark Theme ("Carbon & Neon")**:
  * **Backgrounds**: Rich Obsidian Midnight Black (`#090d16`) with Charcoal-Black card cells (`#111827`) and thin Slate Dark (`#1e293b`) borders.
  * **Accents**: Primary text in crisp white (`#ffffff`), and secondary text in muted silver (`#94a3b8`).

### 2.2 Fluid Mobile Layout Safety
* **Notch & Device Safety**: Governed globally by `AppScreen.tsx`. It uses `useSafeAreaInsets` from `react-native-safe-area-context` to safely handle physical notches and home indicator offsets dynamically on various screen shapes.
* **Double Padding Prevention**: To avoid double status bar margins, `AppScreen.tsx` switches containers dynamically. If a screen layout requires custom list offsets, safe area padding is handled manually via `paddingTop: insets.top` rather than stacking multiple nested safety wrappers.
* **Keyboard Adjustments**: Wraps interactive forms in `KeyboardAvoidingView` using platform-specific offsets:
  ```typescript
  behavior={Platform.OS === 'ios' ? 'padding' : undefined}
  ```
* **Custom Charting**: Implements `react-native-gifted-charts` for dashboard and analytics. Standardized colors avoid blue to enforce a distinct neon-mint-coral branding look.

---

## 3. Database Schema & SQL Logic

All data tables are housed under the PostgreSQL `public` schema in Supabase. Migration scripts manage the schema in sequential, transactional batches under `supabase/migrations/`.

### 3.1 Entity-Relationship Diagram (Mental Model)
```
  [profiles] <── (1:N) ──> [accounts] <── (1:N) ──> [transactions]
      │                        
      ├─ (1:1) ─> [profile_shares] <─ (1:1) ─ [profiles]
      │                        
      ├─ (1:N) ─> [categories] <─── (Shared via active share partnership)
      ├─ (1:N) ─> [saving_goals] <─ (Shared goals/pots track)
      │
      └─ (1:N) ─> [expense_natures] <─ (Shared via active share partnership)
```

### 3.2 Database Table Catalog

#### 3.2.1 `profiles`
Stores metadata linked to Supabase Auth.
* `id` (`uuid`, Primary Key): References `auth.users(id) ON DELETE CASCADE`.
* `email` (`text`, unique)
* `first_name` (`text`, nullable)
* `last_name` (`text`, nullable)
* `created_at` (`timestamp with time zone`): Default `timezone('utc'::text, now())`.

#### 3.2.2 `accounts`
Stores individual and shared asset balances.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `user_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `name` (`text`): e.g., "Checking Account", "Cash Wallet", "Savings Pot".
* `type` (`text`): Allowed values: `'cash'`, `'bank'`, `'credit'`.
* `balance` (`numeric`): Default `0.00`. Auto-calculated via transaction triggers.
* `created_at` (`timestamp with time zone`): Default `now()`.

#### 3.2.3 `categories`
Categories used for grouping income and expenses.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `user_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `name` (`text`): e.g., "Groceries", "Rent", "Salary".
* `type` (`text`): Allowed values: `'income'`, `'expense'`.
* `icon` (`text`, nullable)
* `created_at` (`timestamp with time zone`): Default `now()`.
* *Constraints*: Unique case-insensitive category names per user.

#### 3.2.4 `expense_natures`
Custom dynamic categorization of transaction structures.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `user_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `name` (`text`): e.g., "one-off", "essential", "extra", "subscription", "direct-debit".
* `created_at` (`timestamp with time zone`): Default `now()`.

#### 3.2.5 `budgets`
Category-specific limits for designated months.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `user_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `category_id` (`uuid`, Foreign Key): References `categories(id) ON DELETE CASCADE`.
* `amount` (`numeric`): Budget ceiling.
* `month` (`text`): Formatted as `'YYYY-MM'` (e.g., `'2026-06'`).
* `created_at` (`timestamp with time zone`): Default `now()`.

#### 3.2.6 `saving_goals` (Savings Pots)
Individual or joint savings goals.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `user_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `name` (`text`): e.g., "Emergency Fund", "New Car".
* `target_amount` (`numeric`): Total goal target.
* `current_amount` (`numeric`): Saved balance, defaults to `0.00`.
* `target_date` (`date`, nullable)
* `icon` (`text`, nullable)
* `color` (`text`, nullable)
* `is_shared` (`boolean`): Default `false`. If `true`, visible to linked partners.
* `created_at` (`timestamp with time zone`): Default `now()`.

#### 3.2.7 `transactions`
The transaction ledger containing all financial activities.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `user_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `account_id` (`uuid`, Foreign Key): References `accounts(id) ON DELETE CASCADE`.
* `category_id` (`uuid`, Foreign Key, nullable): References `categories(id) ON DELETE SET NULL`.
* `amount` (`numeric`): Positive absolute transactional value.
* `type` (`text`): Allowed values: `'income'`, `'expense'`.
* `expense_nature` (`text`, nullable): Standard or custom nature string.
* `is_hidden` (`boolean`): Default `false`. Hides transaction from partner.
* `date` (`date`): Transaction execution date.
* `note` (`text`, nullable)
* `created_at` (`timestamp with time zone`): Default `now()`.

#### 3.2.8 `profile_shares`
Stores couple-linking connections and statuses.
* `id` (`uuid`, Primary Key): Default `gen_random_uuid()`.
* `sharer_id` (`uuid`, Foreign Key): References `profiles(id) ON DELETE CASCADE`.
* `shared_with_email` (`text`): Case-insensitive.
* `shared_with_user_id` (`uuid`, Foreign Key, nullable): References `profiles(id) ON DELETE CASCADE`.
* `status` (`text`): Allowed values: `'pending'`, `'accepted'`.
* `created_at` (`timestamp with time zone`): Default `now()`.

---

### 3.3 Database Triggers & Automations

1. **Automatic Profile Seeding Triggers**:
   - **Functions**: `public.handle_new_user()` and `public.seed_default_natures()`.
   - **Mechanism**: Triggered on `insert` on the `auth.users` system table. Automatically populates the `public.profiles` table with user credentials, and triggers the dynamic insertion of default expense natures (`one-off`, `essential`, `extra`, `recurring`, `direct-debit`, `subscription`) inside `expense_natures` mapped to the new user.
2. **Dynamic Share Bridge Trigger**:
   - **Function**: `public.auto_populate_shared_user_id()`.
   - **Mechanism**: Triggered `before insert or update` on `profile_shares`. If `shared_with_user_id` is null, it performs a case-insensitive query on `profiles.email` using `shared_with_email` to instantly link the users' IDs.
3. **Real-Time Ledger Balance Sync Trigger**:
   - **Function**: `public.update_account_balance()`.
   - **Mechanism**: Triggered `after insert or update or delete` on `transactions`. Aggregates income (+) and expenses (-) belonging to the associated `account_id` and writes the calculated sum back to `accounts.balance` automatically.
4. **Case-Insensitive Category Deduplication Trigger**:
   - **Function**: `public.prevent_duplicate_category()`.
   - **Mechanism**: Triggered `before insert or update` on `categories`. Triggers an exception if the user tries to insert a category name that matches an existing category case-insensitively (e.g., rejecting "groceries" if "Groceries" is present).

---

### 3.4 Row-Level Security (RLS) Policy Design & Recursion Bypasses

To check cross-profile partner status within an RLS policy, querying `profile_shares` directly can trigger infinite recursion loops (e.g., `accounts` policy queries `profile_shares`, which triggers check on `profiles`, which triggers checking `accounts` again). 

We solve this by defining PostgreSQL **`security definer`** wrapper functions. These functions execute with administrative privileges (`SECURITY DEFINER`) and bypass the current session's RLS policies to evaluate permission logic:

```sql
-- 1. Evaluates if user A has a share with user B
CREATE OR REPLACE FUNCTION public.is_profile_shared_with_user(sharer_id uuid, viewer_id uuid)
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profile_shares
        WHERE (sharer_id = $1 AND shared_with_user_id = $2 AND status = 'accepted')
           OR (sharer_id = $2 AND shared_with_user_id = $1 AND status = 'accepted')
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Checks if two users are confirmed partners
CREATE OR REPLACE FUNCTION public.are_users_partners(user_id_1 uuid, user_id_2 uuid)
RETURNS boolean AS $$
BEGIN
    RETURN public.is_profile_shared_with_user($1, $2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Verifies if a user has access to a specific account
CREATE OR REPLACE FUNCTION public.can_user_access_account(account_id uuid, user_id uuid)
RETURNS boolean AS $$
DECLARE
    owner_id uuid;
BEGIN
    SELECT user_id INTO owner_id FROM public.accounts WHERE id = $1;
    IF owner_id = $2 THEN
        RETURN true;
    END IF;
    RETURN public.is_profile_shared_with_user(owner_id, $2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

#### Row-Level Security (RLS) Rules:
* **`profiles`**: Owner read/write.
* **`accounts`**:
  * Owner has full CRUD if `accounts.user_id = auth.uid()`.
  * Partners have read access via `public.is_profile_shared_with_user(user_id, auth.uid())`.
* **`transactions`**:
  * Insert: Allowed if `public.can_user_access_account(account_id, auth.uid())` is true.
  * Select/Update/Delete: Allowed if `public.can_user_access_account(account_id, auth.uid())` is true and `is_hidden = false` (or `transactions.user_id = auth.uid()` to view hidden files).
* **`saving_goals`**:
  * Owner has full CRUD.
  * Partners can view shared pots if `is_shared = true` AND `public.are_users_partners(user_id, auth.uid())` is true.

---

## 4. NestJS Backend Microservice Architecture

The backend is built as a modular **NestJS** microservice. Rather than using standard edge functions, it consolidates database proxies, statistics calculations, and AI model fallbacks into structured, typed REST endpoints.

```
Incoming Request (Bearer JWT)
       │
  [AuthGuard] (Extracts & verifies token with Supabase Auth)
       │
  [SupabaseService] (Instantiates Request-Scoped Supabase Client with User JWT)
       │
       ├─> DatabaseController (`/db/query`) ───> Executes client queries natively with RLS
       ├─> DashboardController (`/dashboard`) ─> Compiles stats & invokes AI insights
       └─> AiChatController (`/ai`) ───────────> Executes 3-tier fallback LLM agent
```

### 4.1 Token Forwarding & Request-Scoped Client Lifecycle
To maintain zero-trust security on server-side requests:
1. **The AuthGuard (`src/auth/auth.guard.ts`)**: Extracts the `Bearer` token from the HTTP `Authorization` header, validates it using Supabase, and attaches the `user` and `token` object directly to the NestJS `Request` context.
2. **Request-Scoped Supabase Client (`src/db/supabase.service.ts`)**:
   - Registered with `@Injectable({ scope: Scope.REQUEST })`.
   - Injects the active `Request` object and extracts `request.token`.
   - Instantiates a fresh `SupabaseClient` with the user's active JWT:
     ```typescript
     createClient(supabaseUrl, supabaseKey, {
       global: { headers: { Authorization: `Bearer ${token}` } }
     })
     ```
   - This ensures all operations executed by the backend are tracked in PostgreSQL under the authenticated user's session, respecting RLS.

---

### 4.2 REST Controllers Catalog

| Controller Prefix | Route Path | HTTP Method | Guard | Request Body / Query Params | Purpose / Service Call |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`/auth`** | `/auth/refresh` | `POST` | None | None | Silent JWT refresh on token expiration. |
| **`/db`** | `/db/query` | `POST` | `Auth` | `query`, `table`, `method`, `args` | **Generic Query Proxy**: Executes queries using the user's request-scoped client. |
| **`/dashboard`**| `/dashboard/stats` | `GET` | `Auth` | None | Compiles "Safe to Spend" metrics, budget health, upcoming bills, and page insights. |
| **`/analytics`**| `/analytics` | `GET` | `Auth` | `month` | Groups and colors expenditures by Category and Nature of Expense. |
| **`/ai`** | `/ai/chat` | `POST` | `Auth` | `message`, `modelId` (optional) | Core conversational thread copilot with tool execution capability. |
| | `/ai/models` | `GET` | `Auth` | None | Lists available AI model configurations. |
| **`/accounts`** | `/accounts` | `GET` | `Auth` | None | Fetches all accounts (owned + partner shared). |
| | `/accounts` | `POST` | `Auth` | Account details payload | Creates a new financial account. |
| | `/accounts` | `PUT` | `Auth` | Account payload, `?id=uuid` | Updates account details (name, type, balance). |
| | `/accounts` | `DELETE`| `Auth` | `?id=uuid` | Deletes an account. |
| **`/transactions`**| `/transactions` | `GET` | `Auth` | `?limit=50&month=YYYY-MM` | Fetches ledger transactions with hide-from-partner checks. |
| | `/transactions` | `POST` | `Auth` | Transaction payload | Creates a ledger record and updates account balance. |
| | `/transactions` | `PUT` | `Auth` | Transaction payload, `?id=uuid` | Updates a ledger record. |
| | `/transactions` | `DELETE`| `Auth` | `?id=uuid` | Deletes a ledger record. |
| **`/categories`**| `/categories` | `GET` | `Auth` | None | Fetches categories. |
| | `/categories` | `POST` | `Auth` | Category payload | Creates a custom category. |
| **`/expense-natures`**| `/expense-natures`| `GET` | `Auth` | None | Fetches default and custom expense natures. |
| | `/expense-natures`| `POST` | `Auth` | Nature payload | Creates a custom expense nature. |
| **`/budgets`** | `/budgets` | `GET` | `Auth` | `?month=YYYY-MM` | Fetches budget ceilings. |
| | `/budgets` | `POST` | `Auth` | Budget payload | Creates a category budget ceiling. |
| **`/user`** | `/user/profile` | `GET` | `Auth` | None | Fetches user profile metadata. |

---

## 5. AI Copilot & Fallback Orchestration

The application features a modular, private-first AI copilot. All system prompts are decoupled from execution logic inside `src/services/ai/prompts.ts` to ensure clean, structured management.

```
         Conversational Request
                   │
         [Ollama Local Gemma 3] (11434 / Free)
                   │  (If offline/unavailable)
                   ▼
         [Google Gemini Flash Lite] (Cheapest Cloud / $0.10 / 1M or Free Tier)
                   │  (If rate-limit/API fail)
                   ▼
         [OpenAI GPT-5 Nano] (Cheapest Cloud Input / $0.05 / 1M)
```

### 5.1 Local-to-Cloud Fallback Chain & Pricing Matrix
To control operating costs and maintain privacy, the backend uses a strict local-to-cloud fallback chain managed inside `AiService` (`src/services/ai.service.ts`):

1. **Ollama (`gemma3:1b` / Free)**:
   - **Cost**: $0.00 / free.
   - **Host**: Runs locally on `http://localhost:11434`.
   - **Action**: Handled as the primary agent. If the local container is online and responding, it processes the request.
2. **Google Gemini (`gemini-2.5-flash-lite` / Cheap Fallback)**:
   - **Cost**: $\$0.10$ per 1M input tokens, $\$0.40$ per 1M output tokens (also available via Google AI Studio's Free Tier / $0.00).
   - **Action**: Secondary operational baseline. If Ollama fails, times out, or returns a 500/connection error, the client fails over silently.
3. **OpenAI (`gpt-5-nano` / Secondary Failover)**:
   - **Cost**: $\$0.05$ per 1M input tokens, $\$0.40$ per 1M output tokens.
   - **Action**: Secondary failover gate. Triggered if both Ollama and Gemini APIs encounter downtime or rate-limits.

---

### 5.2 Structured Prompt Construction
* **System Prompt Core (`buildSystemPrompt`)**: Combines the user's financial profile, partner connection state, list of accounts, recent spending metrics, and custom categories into a single context block.
* **Dashboard Insights Prompt (`buildDashboardInsightsPrompt`)**: Focuses on generating 1-sentence warnings on financial tabs (Analytics, Budgets, Accounts, Ledger). It enforces a strict one-sentence limit rule so insights do not overwhelm mobile dashboards.

---

### 5.3 Autonomous AI CRUD Actions (Function Calling)
The AI agent operates with functional capability. It converts user messages into JSON payloads to trigger transactional actions on categories, budgets, and transactions directly on the database (located inside `src/services/ai/actions.ts`):

```typescript
export interface AiActionPayload {
  action: 'create_transaction' | 'create_category' | 'create_budget';
  parameters: Record<string, any>;
}
```

* **Interactive Receipt Render**: When the AI successfully creates a category or transaction, the client intercepts the execution payload inside `AiChatScreen.tsx` and renders a beautiful inline interactive confirmation card instead of a standard text box.

---

## 6. React Native Mobile App Architecture

The Expo application (`/finance-app`) is structured around modular screens and persistent Zustand state stores.

### 6.1 Screen Directory (`src/screens/`)

1. **`DashboardScreen`**:
   - Displays the "Safe to Spend" hero layout with dynamic balances.
   - Includes the "Budget Health" circular indicator.
   - Renders a horizontal carousel of upcoming monthly bills and dynamic AI-generated coach insights.
2. **`TogetherScreen`**:
   - Rebranded "Accounts" tab using a `Wallet` icon.
   - Displays combined couple balance, list of connected banks, and savings pots.
   - Features custom savings pots modal CRUD (creating, editing targets, current balances, and theme colors).
   - Shows split progress ledger bars comparison.
   - Incorporates a beautiful Settings-link layout card for unlinked users to share invitations.
3. **`TransactionsScreen`**:
   - Ledger log with custom month filters and category badges.
   - Form controls to add/edit transactions with quick "Hide from partner" toggles.
4. **`AnalyticsScreen`**:
   - Dual pie charts tracking category spending and natures breakdown.
   - Configured with the strict "no blue" color palette and themed center hole.
5. **`AiChatScreen`**:
   - Dialogue console supporting 14 active model selectors.
   - Renders receipt cards for AI actions.
6. **`SettingsScreen`**:
   - Workspace unlinking, pending invitations checklist, security configurations, and dark mode toggles.
7. **`LoginScreen` / `SignupScreen`**:
   - Clean, safe-area padded registration form wizard.

---

### 6.2 Zustand Global State Stores (`src/store/`)

State is managed via **Zustand** stores, leveraging persistent storage where appropriate.

#### 6.2.1 `useAuthStore.ts` (Authentication & Session Persistence)
Manages user credentials, access tokens, and session persistence using Expo's standard key-value storage.
* **State Variables**:
  * `user`: Profile metadata.
  * `session`: Current authentication session.
  * `token`: Active JWT access token.
  * `partnerProfile`: Connected partner metadata.
  * `isLinked`: Boolean indicating couple link state.
* **Actions**:
  * `signIn(email, password)`: Authenticates user, stores JWT.
  * `signUp(email, password, metadata)`: Executes user registration.
  * `signOut()`: Triggers clean-up and resets session storage.
  * `fetchPartnerStatus()`: Syncs profile shares bidirectionally.

#### 6.2.2 `useThemeStore.ts` (Adaptive Visual System)
Tracks theme preferences and persists choices locally.
* **State Variables**:
  * `theme`: Current layout mode: `'light'` or `'dark'`.
* **Actions**:
  * `toggleTheme()`: Swaps between `'light'` and `'dark'` instantly.
  * `setTheme(theme)`: Sets the current theme.

---

## 7. Frontend Services & API Configurations

The frontend optimizes network communications using clean abstractions and comprehensive TypeScript typing.

### 7.1 Unified HTTP Network Client (`src/services/api.ts`)
Rather than depending on third-party HTTP clients, the app uses a native, high-performance client wrapper called `callEdgeFunction`. It performs legacy edge function URL mapping, processes error recovery, and handles automated session refreshing:

* **Automated Silent JWT Refresh**:
  If a network request returns a `401 Unauthorized` response:
  1. The client intercepts the error.
  2. Invokes `/auth/refresh` on the backend silently.
  3. Updates the active JWT token inside `useAuthStore.ts`.
  4. Retries the failed original request with the new access token.
  5. If the refresh failover fails, it signs out the user safely.

---

### 7.2 Active Model Selector Matrix (14 Selectors)
The `MODELS` constant inside `src/types/ai.ts` defines 14 model selectors available on the AI dialogue console, grouped by provider:

1. **Auto-Fallback (`default`)**: Default option; routes request through the local-to-cloud pipeline.
2. **Local Ollama (`gemma3:1b`)**: Runs locally for offline processing.
3. **OpenAI Models**:
   - `gpt-5-nano` (translation and text sorting)
   - `gpt-4.1-nano` (budget-friendly large context classification)
   - `gpt-4o-mini` (fast lightweight chat pipeline)
   - `gpt-5.4-nano` (intent extraction router utility)
   - `gpt-4.1-mini` (low-latency reasoning)
4. **Google Gemini Models**:
   - `gemini-2.5-flash-lite` (cheapest operational default)
   - `gemini-3.1-flash-lite` (discounted compact processing)
   - `gemini-2.5-flash` (fast multimodal processing)
   - `gemini-3-flash-preview` (testing next-gen preview features)
   - `gemini-3.5-flash` (advanced deep text formatting)

---

## 8. Local Development Setup

Follow these steps to launch the entire development environment on your machine.

### 8.1 Prerequisites
* **Docker Desktop**: Installed and running.
* **Node.js (v18+) & npm (v9+)**.
* **Supabase CLI**:
  ```bash
  brew install supabase/tap/supabase
  ```

---

### 8.2 Step-by-Step Environment Setup

#### Step 1: Initialize the Local Supabase Database
1. Open Docker Desktop.
2. Navigate to the frontend directory (`/Users/eduardobrito/Desktop/finance-app`) and start Supabase:
   ```bash
   supabase start
   ```
   *Note: This starts PostgreSQL and Docker containers, and runs all migration scripts located under `supabase/migrations/` automatically.*

#### Step 2: Boot the NestJS Backend Microservice
1. Open a new terminal and navigate to the backend service:
   ```bash
   cd /Users/eduardobrito/Desktop/finance-app-backend
   ```
2. Copy the example environment file and configure variables:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies and start the backend in hot-reload mode:
   ```bash
   npm install
   ```
   ```bash
   npm run start:dev
   ```
   *The console should output `Nest application successfully started` on `http://localhost:3000`.*

#### Step 3: Configure the Frontend IP Address
1. Find your computer's local Wi-Fi IPv4 address (do **not** use `127.0.0.1` or `localhost`, as physical mobile devices or simulators will fail to reach it).
2. Open `/Users/eduardobrito/Desktop/finance-app/.env` and update the backend URL:
   ```env
   EXPO_PUBLIC_BACKEND_URL=http://192.168.1.100:3000
   ```

#### Step 4: Launch the Mobile App Metro Bundler
1. Navigate to the frontend directory:
   ```bash
   cd /Users/eduardobrito/Desktop/finance-app
   ```
2. Install dependencies and boot the Metro server:
   ```bash
   npm install
   ```
   ```bash
   npm run start
   ```
3. Open **Expo Go** on your physical iOS/Android phone (connected to the same Wi-Fi network) and scan the QR code printed in the terminal, or launch an emulator.
