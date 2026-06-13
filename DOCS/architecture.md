# Finance App: Architecture & Developer Onboarding Guide

Welcome to the **Finance App** development repository! This guide provides a comprehensive breakdown of the application architecture, technology stack, database schemas, Row-Level Security (RLS) rules, backend triggers, edge functions, and local development workflow. It is designed to get you onboarded and coding as quickly and safely as possible.

---

## 1. System Overview & Key Features

This application is a collaborative, automated, and insightful personal finance command center designed to act as a unified portal for personal + couple finance. It is private where needed, collaborative where useful, and smart enough to show exactly what's coming next.

### Key Features
1. **Date Selection**: Fully custom transaction date selection using a native date picker.
2. **"Safe to Spend" Command Center**: Calculates and displays your actual disposable cash flow after factoring in upcoming monthly bills, active category budgets, and savings goals.
3. **Budget Health Score**: Generates a dynamic health signal (out of 100) indicating how consistently you are sticking to your monthly category budgets.
4. **Interactive "Accounts & Together" Finance Cockpit**: Standardizes asset tracking across both solo and collaborative contexts. When single, lists personal Connected Bank Accounts and Savings Pots (rebranded as the "Accounts Cockpit"). Once bidirectionally linked via Settings or directly from the screen's CTA sharing action, couples share a unified couple-handshake workspace (the "Together Cockpit"):
   - **Combined Shared Balance**: Sums all shared account balances automatically.
   - **Connected Bank Accounts Management**: Inline management of cash, credit, and bank accounts (Add, Edit, Delete, Share) directly from the cockpit. Sharing an account initiates full-workspace profile linking.
   - **Savings Pots Creator (CRUD)**: A unified modal allowing users to create, fully edit (targets, theme colors, current balance values), and delete savings goals/pots with confirmation safety alerts.
   - **"Who Paid What" split ledger**: A comparison progress bar showing the proportion of shared expenses paid by each partner (with no debt-scoring or owes text).
   - **Privacy Shield**: Full assurance that any transaction toggled as "Hide from partner" stays 100% invisible to the partner.
5. **Dynamic Categories & Inline Creation**: Users can fetch categories dynamically from the database and create custom categories on the fly. On the **Budgets** tab, they can also trigger inline category creation directly inside the Set Budget form, dynamically inserting and pre-selecting new categories without leaving their current workflow. These custom categories are automatically shared with active partners.
6. **Dynamic Expense Natures**: Users can fetch expense natures dynamically from the database and create custom natures on the fly (e.g. `subscription`, `direct-debit`, `dynamic`). Natures are pre-populated with defaults upon registration and automatically shared with active partners.
7. **Double-Graph Spending Analytics**: Dynamic insights mapping monthly expenditures by both **Category** and **Nature of Expense** onto visual pie charts alongside key metrics (Net Balance, Total Income, Total Expense).

---

## 2. Technology Stack & Visual Design

### Dynamic Dual-Theme System (Light Mode & Dark Mode)
The application incorporates a sleek, premium, high-contrast visual design that adapts dynamically to either **Light Mode (Default)** or **Dark Mode** on the fly via a global toggle:
* **The "Onyx, Mint & Coral" Light Theme**:
  * Soft Light Slate Grey backgrounds (`#f8fafc`) and crisp Pure White cards (`#ffffff`) for outstanding depth.
  * Deep Slate Black (`#0f172a`) text and brand-green accents (`#10b981`).
* **The "Carbon & Neon" Dark Theme**:
  * Rich Obsidian Midnight Black backgrounds (`#090d16`) with Charcoal-Black card cells (`#111827`) and thin Slate Dark (`#1e293b`) borders.
  * Primary text in crisp white (`#ffffff`) and secondary text in muted silver (`#94a3b8`).
* **Adaptive Navigation**: Devices-aware layout (no hardcoded height overrides) preventing soft-key buttons or home indicator overlaps on both iOS and Android layouts.
* **Analytics Graphs**: Fully custom-tailored category colors (from Mint Green, Slate Dark, Orange, Red, Gold, Teal, and Purple) featuring **strictly no blue** and a dynamically themed center hole.

### Technology Stack
* **Framework**: React Native / Expo (v55.x)
* **Language**: TypeScript
* **State Management**: [Zustand](https://github.com/pmndrs/zustand) (managing sessions via `useAuthStore.ts` and themes via `useThemeStore.ts`).
* **Icons**: `lucide-react-native`
* **Charting**: `react-native-gifted-charts` for dashboard and analytics views.
* **Date Picker**: `@react-native-community/datetimepicker`
* **Network / API Clients**: Axios & Supabase JS client (`@supabase/supabase-js`).

---

## 3. Database Schema & SQL Logic

All tables exist under the `public` schema in PostgreSQL. Version control is maintained through migrations located in `supabase/migrations/`.

### Entity-Relationship Diagram (Mental Model)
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

---

### Database Tables

#### 1. `profiles`
Stores metadata for authenticated users. Synced automatically with Supabase Auth users.
* `id` (uuid, Primary Key): References `auth.users(id)`.
* `email` (text)
* `first_name` (text, nullable)
* `last_name` (text, nullable)
* `created_at` (timestamptz)

#### 2. `accounts`
Stores individual or collaborative financial balances.
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `name` (text): e.g., "Main Checking", "Cash Wallet", "Savings".
* `type` (text): 'cash', 'bank', 'credit'.
* `balance` (numeric, default 0): Dynamically updated by triggers.
* `created_at` (timestamptz)

#### 3. `categories`
Categorizes transactions (scoped per user or shared with partners).
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `name` (text): e.g., "Groceries", "Rent", "Salary".
* `type` (text): 'income' or 'expense'.
* `icon` (text, nullable)
* `created_at` (timestamptz)

#### 4. `expense_natures`
Stores custom dynamic expense natures (scoped per user or shared with partners).
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `name` (text): e.g., "one-off", "essential", "extra", "subscription", "direct-debit".
* `created_at` (timestamptz)

#### 5. `saving_goals`
Manages joint and individual savings goals/pots.
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `name` (text): e.g., "Emergency Fund", "Holiday Portugal".
* `target_amount` (numeric)
* `current_amount` (numeric, default 0)
* `target_date` (date, nullable)
* `icon` (text, nullable)
* `color` (text, nullable)
* `is_shared` (boolean, default false)
* `created_at` (timestamptz)

#### 6. `transactions`
The ledger containing all financial records.
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `account_id` (uuid, Foreign Key): References `accounts(id)`.
* `category_id` (uuid, Foreign Key, nullable): References `categories(id)`.
* `amount` (numeric): Positive absolute value.
* `type` (text): 'income' or 'expense'.
* `expense_nature` (text, nullable): References any dynamic nature string.
* `is_hidden` (boolean, default false): Controls joint-account visibility.
* `date` (date)
* `note` (text, nullable)
* `created_at` (timestamptz)

#### 7. `profile_shares`
Manages joint App-level collaboration and linking of profiles.
* `id` (uuid, Primary Key)
* `sharer_id` (uuid, Foreign Key): References `profiles(id)`.
* `shared_with_email` (text)
* `shared_with_user_id` (uuid, Foreign Key, nullable): References `profiles(id)`.
* `status` (text): 'pending' or 'accepted'.
* `created_at` (timestamptz)

---

### Database Automations (Triggers & Functions)

#### A. Automatic Profile Provisioning & Nature Seeding (`handle_new_user` & `seed_default_natures`)
When a user signs up via Supabase Auth, a profile entry is created in `profiles` and a set of default expense natures (`one-off`, `essential`, `extra`, `recurring`, `direct-debit`, `subscription`) are automatically seeded in `expense_natures`.

#### B. Dynamic Share ID Population (`auto_populate_shared_user_id`)
When User A inserts a record into `profile_shares` using User B's email, a database trigger automatically queries `profiles` and populates `shared_with_user_id` with User B's unique ID. This bridges existing accounts instantly.

#### C. Real-Time Balance Ledger Sync (`update_account_balance`)
Account balances are never manually calculated on insertion. Instead, a database-level trigger listens for any mutation on `transactions` and performs real-time arithmetic on the associated `accounts` balance.

#### D. Case-Insensitive Category Deduplication (`prevent_duplicate_category`)
To prevent database bloating and duplicate categories, a database-level trigger intercepts insertions on the `categories` table and rejects duplicate category names case-insensitively for any given user (e.g. preventing "Rent" if "rent" already exists).

---

### Row-Level Security (RLS) Policy Design

To prevent infinite loops and recursive executions during policy checks (e.g. querying `accounts` checking `profile_shares` which queries `accounts` again), we implement PostgreSQL `security definer` wrapper functions:
1. `public.is_profile_shared_with_user(sharer_id uuid, viewer_id uuid)`: returns boolean.
2. `public.are_users_partners(user_id_1 uuid, user_id_2 uuid)`: returns boolean.
3. `public.can_user_access_account(account_id uuid, user_id uuid)`: returns boolean.

These wrappers bypass RLS context inside their queries, fully breaking policy-checking recursion loops.

#### Accounts Permissions
* **Owner Access**: Complete CRUD access if `accounts.user_id = auth.uid()`.
* **Collaborator Access**: Select/View access permitted if `public.is_profile_shared_with_user(user_id, auth.uid())` is `true`.

#### Transactions Permissions (Fully Collaborative Workspace)
* **Select/View**: Users can view transactions if they have access to the associated account and the transaction is not hidden.
* **Collaborative Write/Insert**: Users can insert transactions into any account they have access to.
* **Collaborative Edit/Update**: Users can edit and update categories, notes, and amounts on any transactions belonging to accounts they have access to.
* **Collaborative Delete**: Users can delete transactions belonging to accounts they have access to.

#### Saving Goals Permissions
* **Owner Access**: Complete CRUD access.
* **Partner Access**: Select/View access permitted if `is_shared = true` AND `public.are_users_partners(user_id, auth.uid())` is `true`.

---

## 4. NestJS Backend Microservice (REST Controllers & Services)

The backend is built following a modular, decoupled **NestJS** architecture, rather than Deno edge functions. It handles authentication, secure proxy query validations, statistical aggregations, and orchestrates the multi-tier AI model fallback hierarchy.

### Core Controllers & Routers:

1. **`DatabaseController` (`/db/query`)**
   * **Purpose**: Secure client query proxy gateway. Receives chain query parameters from the React Native client's mock Supabase wrapper (`src/services/supabase.ts`), performs server-side schema verification, and executes the queries using a request-scoped Supabase client.
2. **`DashboardController` (`/dashboard/stats`)**
   * **Purpose**: Computes "Safe to Spend" disposable income and aggregates monthly income, monthly expenses, budget health scores, and upcoming bills.
   * **Page-Specific AI Insights**: Prompts the AI (using a 1-sentence limit rule) to generate contextual coach warnings dynamically mapped to your frontend tabs (Accounts, Budgets, Transactions, and Analytics).
3. **`AiChatController` (`/ai/chat`)**
   * **Purpose**: Core conversational thread copilot. Features a **Local-to-Cloud fallback pipeline** (trying Local Ollama `gemma3:1b` for 5 seconds, falling back to Google Gemini `gemini-3.1-flash-lite`, and failing over to OpenAI `gpt-4o-mini`).
   * **Autonomous CRUD Actions**: Converts user messages into actionable JSON payloads to execute CRUD actions on categories, budgets, and transactions directly on the database.
4. **`AnalyticsController` (`/analytics`)**
   * **Purpose**: Groups and color-codes spending by Category and Nature of Expense, outputting structured non-blue charting coordinates for the client's dual pie charts.
5. **`AuthController` (`/auth/refresh`)**
   * **Purpose**: Intercepts stale 401 client calls and executes silent session refreshes without logging out the active user session.

---

## 5. React Native Screen Structure & Navigation

The mobile application is structured around a central Tab Navigator (`AppNavigator.tsx`) wrapping 5 premium dashboard screens, and an authentication stack (`AuthNavigator.tsx`) for Login and Sign Up.

### Screen Directory (`src/screens/`)

1. **DashboardScreen (`DashboardScreen.tsx`)**:
   - The primary command center containing the "Safe to Spend" hero panel, "Budget Health" score bar, a carousel of upcoming bills, smart insights list, and recent transactions.

2. **Accounts & TogetherScreen (`TogetherScreen.tsx`)**:
   - Rebranded as the **"Accounts"** tab with a high-end **`Wallet`** icon.
   - The title dynamically adapts to the link state: **"Accounts Cockpit"** for solo users or **"Together Cockpit"** for linked couples.
   - Includes:
     - Combined joint account balance tracker (visible to couples).
     - Connected Bank Accounts inline management (CRUD).
     - Pots / Savings Goals dynamic unified Create/Edit/Delete CRUD modals, allowing modifications to pot names, target amounts, current saved balances, theme colors, and couple-sharing switches.
     - Joint ledger spending comparative split progress bar (without Splitwise owes-debt messaging, visible to couples).
     - Beautiful "Link Partner Workspace" CTA card displayed to unlinked users with single-tap invitation triggers.
     - Profile sharing triggers for full bidirectional workspace linking.

3. **TransactionsScreen (`TransactionsScreen.tsx`)**:
   - The main historical ledger showing category-specific transactions with inline editing via `TransactionForm.tsx` and custom month selectors.

4. **AnalyticsScreen (`AnalyticsScreen.tsx`)**:
   - Dual pie charts tracking monthly spending breakdowns by both Category and Nature of Expense, utilizing custom brand colors with zero blue elements.

5. **SettingsScreen (`SettingsScreen.tsx`)**:
   - System controls for changing passwords, unlinking workspaces, viewing pending profile share invites, and logging out.

6. **Login & Signup Screens (`LoginScreen.tsx` / `SignupScreen.tsx`)**:
   - Form wizards for authentication with integrated safe area padding and dark-mode toggles.

7. **AI Chat Cockpit (`AiChatScreen.tsx`)**:
   - A dedicated tab showing a premium conversational thread where users can query accounts and instruct the local Gemma 3 model to perform database insertions (like categories and transactions) with real-time inline receipt cards.

---

## 6. Local Development Setup

To run this project on your machine, you must launch three local instances: a local Supabase PostgreSQL container, the NestJS backend microservice, and the Metro Expo mobile bundler.

### Prerequisites
* **Docker Desktop**: Installed and running.
* **Node.js (v18+) & npm** (v9+).
* **Supabase CLI** (installed via Homebrew: `brew install supabase/tap/supabase` or npm).

---

### Step-by-Step Environment Setup

#### Step 1: Initialize the Supabase Local DB
1. Open Docker Desktop.
2. In the root of the frontend folder (`/Users/eduardobrito/Desktop/finance-app`), start the Supabase database instance:
   ```bash
   supabase start
   ```
   *Note: This spins up PostgreSQL on port 54321, applying all migration scripts automatically.*

#### Step 2: Boot the NestJS Backend (`finance-app-backend`)
1. Open a new terminal window and navigate to the backend service:
   ```bash
   cd /Users/eduardobrito/Desktop/finance-app-backend
   ```
2. Install npm modules and configure your `.env` file from `.env.example`.
3. Start the NestJS hot-reload developer server:
   ```bash
   npm run start:dev
   ```
   *The console will print `Nest application successfully started` on `http://localhost:3000`.*

#### Step 3: Configure the Mobile Client IP Environment (`.env`)
1. Find your computer's local network Wi-Fi IPv4 address (e.g., `192.168.4.25`).
2. Open `/Users/eduardobrito/Desktop/finance-app/.env` and configure `EXPO_PUBLIC_BACKEND_URL`:
   ```env
   # Set to your computer's local Wi-Fi IP address (do NOT use 127.0.0.1 or localhost)
   EXPO_PUBLIC_BACKEND_URL=http://192.168.4.25:3000
   ```

#### Step 4: Start the Mobile Metro Bundler
1. In the frontend folder (`/Users/eduardobrito/Desktop/finance-app`), boot up Expo:
   ```bash
   npm install
   npm run start
   ```
2. Open **Expo Go** on your physical phone (connected to the **same Wi-Fi network** as your computer) and scan the QR code displayed in your terminal.
