# 🚀 Finance App Ecosystem: Complete Architectural & Developer Onboarding Guide

Welcome to the **Finance App Ecosystem**! This guide is a comprehensive, production-grade manual designed for engineers, system architects, and onboarding developers. It details the product philosophy, frontend/backend logic, database automations, Supabase schemas, and the multi-tier AI agent system.

---

## 🗺️ Table of Contents
1. [🎯 Core Value Proposition & Business Logic](#-core-value-proposition--business-logic)
2. [📱 Frontend Architecture & State Flow](#-frontend-architecture--state-flow)
3. [⚙️ NestJS Backend Services & Rest Controllers](#-nestjs-backend-services--rest-controllers)
4. [🗄️ Database Schema, Automations & Row-Level Security (RLS)](#-database-schema-automations--row-level-security-rls)
5. [🤖 Multi-tier AI Orchestration & Natural Language Agents](#-multi-tier-ai-orchestration--natural-language-agents)
6. [🔐 Authentication, Silent Session Refresh, and Security Guards](#-authentication-silent-session-refresh-and-security-guards)
7. [🛠️ Onboarding Developer Setup & Metro Compilation Guide](#-onboarding-developer-setup--metro-compilation-guide)

---

## 🎯 Core Value Proposition & Business Logic

This app is designed as an elegant, collaborative financial command center for **individuals and couples** who want to co-manage money without sacrificing privacy or dealing with debt-scoring anxiety.

### 🌟 Core Design Principles
*   **The "Together but Private" Paradigm:** Rather than exposing every single purchase to your partner, users have complete agency. Every transaction can be toggled using **"Hide from partner"**. Joint budgets and combined balances aggregate shared data while completely masking private expenses.
*   **Split Ledger without Debt Anxiety:** Instead of traditional preachy debt-scoring mechanics ("Who owes who what"), we use a collaborative split progress bar. It measures contribution ratios visually (e.g., * HSBC Account vs HSBC Joint Account) and guides couples to manage money collaboratively.
*   **Sophisticated Disposable Income Tracking ("Safe to Spend"):** Traditional banking apps only show current balances, leading to accidental overspending. This app calculates a user's **Safe to Spend** balance dynamically:
    $$\text{Safe to Spend} = \text{Total Assets} - \text{Monthly Category Budgets} - \text{Active Subscriptions/Recurring Bills}$$
    This acts as a true real-time indicator of liquid disposable income.

---

## 📱 Frontend Architecture & State Flow

The frontend is a modular, high-performance **Expo (React Native) TypeScript application**. It uses a clean visual style with a custom-engineered UI primitive framework.

### 📁 Codebase Directory Structure
```
finance-app/
├── App.tsx                     # Application Bootstrapper
├── index.ts                    # Native Entrypoint
├── src/
│   ├── components/
│   │   ├── ui/                 # Design System Primitives (AppText, AppCard, AppButton, AmountText)
│   │   └── transactions/       # Feature-specific form components (TransactionForm)
│   ├── navigation/             # AuthNavigator, AppNavigator, RootNavigator
│   ├── screens/                # Core Screens (Dashboard, Transactions, Budgets, Analytics, Together)
│   ├── services/               # API Callers and Supabase Query Proxy wrapper
│   ├── store/                  # Zustand Global Stores (Auth, Theme, Settings)
│   └── theme/                  # Design Tokens (Colors, Typography, Spacing, Shadows, Radius)
```

### 🧠 Client-Side State Management (Zustand)
The application avoids heavy context providers in favor of focused, reactive **Zustand stores**:
*   `useAuthStore.ts`: Manages the user session, loading states, and persists user state across reloads with `expo-secure-store`.
*   `useThemeStore.ts`: Manages color token configurations (Light vs. Dark mode) synced with the device preferences.
*   `useSettingsStore.ts`: Manages app settings, specifically toggling **"Smart AI Insights"** on or off.

### 🛡️ The Supabase Query Proxy Wrapper (`src/services/supabase.ts`)
Instead of pulling in the heavy `@supabase/supabase-js` bundle and making direct database queries from the mobile device (which bypasses custom backend guardrails), the client uses a **mock Supabase Query Builder**:
```typescript
// Symmetrical Chaining on the Client:
const { data } = await supabase.from('transactions')
    .select('*, categories(name)')
    .eq('type', 'expense')
    .order('date', { ascending: false });
```
#### Under the Hood:
This custom query builder compiles all chain parameters (`table`, `method`, `filters`, `select`, `order`, `limit`) and encodes them as a JSON payload, POSTing them to the backend at `/db/query`. The backend parses this query, instantiates a request-scoped Supabase client with the user's active session token, executes the query, and returns the result. This keeps your database secure behind NestJS, while maintaining an elegant development API on React Native.

#### 🚀 Pure REST Endpoints Refactoring (Option A)
To achieve absolute separation of concerns, frontend screen components (such as `TransactionForm.tsx`) are progressively refactored to hit pure, dedicated REST endpoints (e.g. `accounts`, `categories`, and `expense-natures`) using the decoupled `callEdgeFunction()` client wrapper. This completely removes any direct query building (like `.from('accounts').select('*')`) from screen-level codes, keeping table structures and logical queries isolated in the NestJS backend controllers and services.

---

## ⚙️ NestJS Backend Services & Rest Controllers

The backend is built using **NestJS** following a decoupled modular architecture. It exposes REST controllers and orchestrates database transactions through requests authorized by your JSON Web Token (JWT).

### 📁 Backend Codebase Layout
```
finance-app-backend/
├── src/
│   ├── app.module.ts           # Global Application Bootstrapper
│   ├── main.ts                 # Bootstrap server with CORS configurations
│   ├── controllers/            # REST API endpoints (Database, Auth, Accounts, Analytics, AI)
│   ├── services/               # Main logical core services (AiService, AiChatService, DashboardService)
│   ├── module/                 # NestJS dependency Injection bindings (AccountsModule, AiModule)
│   └── db/                     # Supabase database clients & connection pools
```

### 📡 Core REST Endpoints & Controller Routers
*   `DatabaseController` (`/db/query`): A generic, highly secure gateway. It accepts client-side query payloads, executes validation checks, and proxies the query to Supabase.
*   `DashboardController` (`/dashboard/stats`): Aggregates user balances, computes active monthly expenses and income, and generates dynamic insights.
*   `AiChatController` (`/ai/chat`): Accepts messages, conversations history, preferred models, and returns structured Copilot answers.
*   `AuthController` (`/auth/login`, `/auth/signup`, `/auth/refresh`): Communicates with Supabase GoTrue authentication endpoints, logging users in and managing active session tokens.
*   `ExpenseNaturesController` (`/expense-natures`): Exposes standard `GET` and `POST` REST routes to fetch and managedynamic expense natures.

---

## 🗄️ Database Schema, Automations & Row-Level Security (RLS)

This ecosystem relies heavily on database triggers, constraints, foreign keys, and Row-Level Security (RLS) policies within PostgreSQL/Supabase.

### 📊 Schema Relationship Blueprint
```
                           ┌───────────────────────┐
                           │       profiles        │
                           └───────────┬───────────┘
                                       │
                ┌──────────────────────┼──────────────────────┐
                ▼                      ▼                      ▼
    ┌──────────────────────┐┌──────────────────────┐┌──────────────────────┐
    │       accounts       ││      categories      ││    profile_shares    │
    └───────────┬──────────┘└──────────┬───────────┘└──────────────────────┘
                │                      │
                ▼                      ▼
    ┌──────────────────────────────────────────────┐
    │                 transactions                 │
    └──────────────────────────────────────────────┘
```

### 🗄️ SQL Tables and Constraints
1.  `profiles`: Extends the basic auth table, containing basic parameters (`id`, `email`, `first_name`, `last_name`).
2.  `accounts`: Users can create checking, savings, card, or investment pots (`id`, `name`, `type`, `balance`, `user_id`).
3.  `categories`: Highly dynamic categories (`id`, `name`, `type`, `user_id`). It prevents duplicate categories case-insensitively using triggers.
4.  `transactions`: The core transactions ledger (`id`, `amount`, `type`, `note`, `date`, `category_id`, `account_id`, `user_id`, `is_hidden`).
5.  `budgets`: Monthly categories limits (`id`, `category_id`, `amount`, `month`, `year`).
6.  `saving_goals`: Saving targets (`id`, `name`, `target_amount`, `current_amount`, `target_date`).
7.  `recurring_transactions`: Upcoming recurring bills / subscriptions (`id`, `amount`, `frequency`, `note`, `next_run_date`, `is_active`).
8.  `profile_shares`: Manages partner invites and joint account statuses. Contains the partner sharing status (`id`, `sharer_id`, `shared_with_email`, `shared_with_user_id`, `status` - *pending/accepted/rejected*).

### ⚡ Database Automation Triggers (Supabase Migrations)
The database has custom PostgreSQL triggers to automate math calculations and keep state unified:
*   **Balance Sync Trigger (`on_transaction_change`)**: Whenever a transaction is logged, updated, or deleted, a database trigger automatically recalculates the linked account balance based on the transaction value:
    $$\text{New Balance} = \text{Current Balance} \pm \text{Transaction Amount}$$
*   **Category Deduplication Constraint**: Case-insensitive trigger ensures that if an AI tries to auto-create "Starbucks" when "starbucks" already exists, it matches the existing category instead of bloating the DB.

### 🔐 Supabase Row-Level Security (RLS) & Joint Account Sharing Policies
Every single database table has active Row-Level Security (RLS) enabled. By default, users can only read and write records where `user_id = auth.uid()`.

However, to support joint account sharing without complex syncing scripts, we implement **Joint Account Sharing Policies**:
```sql
-- RLS Policy allowing users to view transactions shared with them:
CREATE POLICY "Allow select shared transactions" ON transactions
FOR SELECT USING (
    user_id = auth.uid() 
    OR 
    user_id IN (
        SELECT sharer_id FROM profile_shares 
        WHERE shared_with_user_id = auth.uid() AND status = 'accepted'
        UNION
        SELECT shared_with_user_id FROM profile_shares
        WHERE sharer_id = auth.uid() AND status = 'accepted'
    )
);
```
Whenever two users link their accounts via `profile_shares`, this policy triggers immediately, allowing both users to collaboratively view and co-track balances, while maintaining individual security!

---

## 🤖 Multi-tier AI Orchestration & Natural Language Agents

The application implements a custom-engineered **Local-to-Cloud fallback chain** and an autonomous action executing AI Agent.

### 🛡️ Multi-tier Fallback Flow (AiService)
The backend `AiService` automatically routes user prompts through a 3-tier hierarchy:
```
                [User Prompt Received]
                           │
                           ▼
          [1. Local Ollama (gemma3:1b)] ───► Response Ok? (5s limit)
                           │
                   (Fetch Failed/Timeout)
                           │
                           ▼
     [2. Google Gemini (gemini-3.1-flash-lite)] ───► Response Ok? (8s limit)
                           │
                     (Failed/Abort)
                           │
                           ▼
        [3. OpenAI Cloud (gpt-4o-mini)] ───► Success Response
```
*   **Gemini 3.1 Flash-Lite Optimization:** We default our cloud fallback to `gemini-3.1-flash-lite` because it responds in under **500ms** at half the cost of GPT-4o Mini, and completely avoids the 8-second NestJS timeout abortion error caused by Gemini 3.5's native reasoning/thinking delays.

### 🚀 Autonomous CRUD Actions (The AI Agent)
Instead of a simple conversational chatbot, our `AiChatService` converts the LLM into an autonomous **JSON Action Executing Router**. The AI evaluates conversations, extracts intents, and can return structured CRUD Actions:

```json
{
  "reply": "🏋️ I have updated your Gym category budget to $120.00!",
  "action": {
    "type": "update_budget",
    "parameters": {
      "id": "budget-99",
      "amount": 120
    }
  }
}
```

The AI can dynamically request the following operations, which the NestJS backend automatically parses, validates, and executes directly against the Supabase database:
*   `create_transaction` / `update_transaction` / `delete_transaction`
*   `create_category`
*   `create_budget` / `update_budget` / `delete_budget`
*   `create_saving_goal` / `update_saving_goal` / `delete_saving_goal`
*   `create_recurring_transaction` / `update_recurring_transaction` / `delete_recurring_transaction`

### 🩹 Parsing Cleanliness (`cleanAndParseJson` helper)
To avoid crashes when the LLM wraps its response in Markdown tags (e.g. ` ```json { ... } ``` `), we implement a robust parsing helper:
```typescript
private cleanAndParseJson(text: string): any {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
    }
    throw err;
  }
}
```
This guarantees that **JSON parse operations never crash your backend.**

---

## 🔐 Authentication, Silent Session Refresh, and Security Guards

Every single transaction-based endpoint on the NestJS backend is protected by the `AuthGuard` using standard HTTP Bearer token validation against Supabase GoTrue.

### 🔄 Silent Auto-Session Refresh & Request Retry
Mobile clients suffer from constant network switching and token expirations. To prevent ugly crash alerts and preserve a premium user experience, the client API gateway (`src/services/api.ts`) implements a **Silent Refresh & Retry Interceptor**:

```
Client request made with expired token
              │
              ▼
    NestJS returns 401 Unauthorized
              │
              ▼
[API Interceptor intercepts 401]
              │
              ▼
Calls backend `/auth/refresh` silently using refresh token
              │
              ├──► Succeeded? ──► Set new session inside store ──► Retries request silently
              │
              └──► Failed? ─────► Call signOut() ──► Send user to Login Screen
```

This ensures that active users never face sudden log-outs or interrupting connection pop-ups!

---

## 🛠️ Onboarding Developer Setup & Metro Compilation Guide

Follow these steps to spin up the local development environment on your machine:

### 1️⃣ Prerequisite Installations
Ensure you have the following tools installed on your operating system:
*   **Node.js** (v18.x or later)
*   **npm** (v9.x or later) or **yarn**
*   **Docker** (required if running local Supabase or local Ollama)
*   **Expo Go** application downloaded on your mobile device (iOS App Store or Android Play Store)

---

### 2️⃣ Backend Local Setup (`finance-app-backend`)
1.  Navigate to your backend repository directory:
    ```bash
    cd /path/to/finance-app-backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your environment file. Duplicate `.env.example` to create `.env` and populate your API credentials:
    ```env
    PORT=3000
    FRONTEND_URL=http://localhost:5173
    SUPABASE_URL=http://127.0.0.1:54321
    SUPABASE_KEY=your_supabase_anon_or_service_key
    MAGIC_LINK_REDIRECT_URL=http://localhost:5173/auth/callback
    GEMINI_API_KEY=your_google_ai_studio_api_key
    GEMINI_MODEL=gemini-3.1-flash-lite
    OPENAI_API_KEY=your_openai_api_key
    OPENAI_MODEL=gpt-4o-mini
    OLLAMA_URL=http://localhost:11434/api/generate
    OLLAMA_MODEL=gemma3:1b
    ```
4.  Boot up the NestJS developer server:
    ```bash
    npm run start:dev
    ```
    *The server will boot and display `Nest application successfully started` on `http://localhost:3000`.*

---

### 3️⃣ Frontend Local Setup (`finance-app`)
1.  Open a new terminal window and navigate to the frontend directory:
    ```bash
    cd /path/to/finance-app
    ```
2.  Install the required mobile npm modules:
    ```bash
    npm install
    ```
3.  Configure your environment. Copy `.env.example` to create `.env`:
    ```env
    # Set to your computer's local network IP address (do not use localhost or 127.0.0.1 for mobile devices)
    EXPO_PUBLIC_BACKEND_URL=http://192.168.x.xx:3000
    ```
    *Note: Due to the mobile client's secure **Supabase Query Proxy Wrapper (`src/services/supabase.ts`)**, all queries are proxied via NestJS. Therefore, your mobile device does NOT need to communicate with or configure `EXPO_PUBLIC_SUPABASE_URL` (port 54321). It only needs access to your NestJS server on `EXPO_PUBLIC_BACKEND_URL` (port 3000).*
4.  Launch the Metro bundler:
    ```bash
    npm run start
    ```
5.  **Scan the QR Code:** Open the camera app on your phone, scan the QR code displayed in the terminal window, and open with the **Expo Go** application. Your mobile device and your computer must be connected to the same Wi-Fi network.

---

### 🛠️ Developer Compilation Troubleshooting Tips
*   **Metro Bundler Stuck / Reset Cache:** If compilation gets stuck or displays bundle resolve errors, stop the bundler with `Ctrl+C` and restart it clearing Metro's cache:
    ```bash
    npm run start -- --clear
    ```
*   **Backend Connection Failures (`Network Request Failed`):** Mobile devices running Expo Go cannot resolve `localhost` or `127.0.0.1`. You **must** populate `EXPO_PUBLIC_BACKEND_URL` with your computer's actual local IPv4 address (e.g., `http://192.168.1.150:3000`). Find your IP using `ifconfig` (macOS/Linux) or `ipconfig` (Windows).

---

Congratulations! You have completed the architecture tour. You are now equipped with the deepest understanding of the ecosystem. Happy coding! 🚀
