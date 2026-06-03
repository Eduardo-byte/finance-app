# Finance App: Architecture & Developer Onboarding Guide

Welcome to the **Finance App** development repository! This guide provides a comprehensive breakdown of the application architecture, technology stack, database schemas, Row-Level Security (RLS) rules, backend triggers, edge functions, and local development workflow. It is designed to get you onboarded and coding as quickly and safely as possible.

---

## 1. System Overview & Key Features

This application is a collaborative, automated, and insightful personal finance platform. It enables individual financial tracking while supporting seamless, full bidirectional **Link Accounts** partnership collaboration with built-in privacy protection.

### Key Features
1. **Date Selection**: Fully custom transaction date selection using a native date picker.
2. **Interactive Partner Link (App-Level / Settings)**: Users can invite partners via email directly on the **Settings Screen** to link their entire personal finance workspaces. 
   - Uses an interactive **Accept/Decline Invitation** system.
   - Once accepted, both users can see each other's bank accounts, view joint balances, collaborate on joint transactions, edit/delete transactions, share custom categories, and share expense natures dynamically.
3. **Privacy Controls ("Hide from partner")**: A toggle for transactions within shared accounts. If checked (`is_hidden = true`), the transaction is strictly invisible to the partner while remaining visible to the owner.
4. **Dynamic Categories**: Users can fetch categories dynamically from the database and create custom categories on the fly. These custom categories are automatically shared with their active partners.
5. **Dynamic Expense Natures**: Users can fetch expense natures dynamically from the database and create custom natures on the fly (e.g. `subscription`, `direct-debit`, `dynamic`). Natures are pre-populated with defaults upon registration and automatically shared with active partners.
6. **Double-Graph Spending Analytics**: Dynamic insights mapping monthly expenditures by both **Category** and **Nature of Expense** onto visual pie charts alongside key metrics (Net Balance, Total Income, Total Expense).

---

## 2. Technology Stack & Visual Design

### The "Onyx, Mint & Coral" Light Theme
The application incorporates a sleek, premium, high-contrast **Fintech Light Mode** brand theme designed for maximum legibility and professional aesthetic:
* **Backgrounds**: Soft Light Slate Grey (`#f8fafc`) and crisp Pure White (`#ffffff`).
* **Accent Green (Primary / Income / Success)**: Premium Mint Green (`#10b981`) for buttons, active navigation, and income growth trackers.
* **Accent Red (Expense / Decline / Delete)**: Vibrant Coral Crimson Red (`#ef4444`) for expense text, alert triggers, and deletions.
* **Neutral Texts**: Deep Slate Black (`#0f172a`) for headers and primary values; muted slate grey (`#64748b`) for secondary labels, dates, and details.
* **Tab Navigation**: Devices-aware layout (no hardcoded height overrides) preventing soft-key buttons or home indicator overlaps on all mobile layouts.
* **Analytics Graphs**: Fully custom-tailored category colors (from Mint Green, Slate Dark, Orange, Red, Gold, Teal, and Purple) featuring **strictly no blue**!

### Technology Stack
* **Framework**: React Native / Expo (v55.x)
* **Language**: TypeScript
* **State Management**: [Zustand](https://github.com/pmndrs/zustand) (primarily managing active authentication sessions, e.g., in `src/store/useAuthStore.ts`).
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

#### 5. `transactions`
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

#### 6. `budgets`
Tracks monthly spending limits for a specific category.
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `category_id` (uuid, Foreign Key): References `categories(id)`.
* `amount` (numeric)
* `month` (int): 1 to 12.
* `year` (int)
* `created_at` (timestamptz)

#### 7. `profile_shares`
Manages joint App-level collaboration and linking of profiles.
* `id` (uuid, Primary Key)
* `sharer_id` (uuid, Foreign Key): References `profiles(id)`.
* `shared_with_email` (text)
* `shared_with_user_id` (uuid, Foreign Key, nullable): References `profiles(id)`.
* `status` (text): 'pending' or 'accepted'.
* `created_at` (timestamptz)

#### 8. `recurring_transactions`
Templates to log upcoming automatic expenses or incomes.
* `id` (uuid, Primary Key)
* `user_id` (uuid, Foreign Key): References `profiles(id)`.
* `account_id` (uuid, Foreign Key): References `accounts(id)`.
* `category_id` (uuid, Foreign Key, nullable): References `categories(id)`.
* `amount` (numeric)
* `type` (text): 'income' or 'expense'.
* `expense_nature` (text, default 'recurring')
* `note` (text, nullable)
* `frequency` (text): 'daily', 'weekly', 'monthly', 'yearly'.
* `next_run_date` (date)
* `is_active` (boolean, default true)
* `created_at` (timestamptz)

---

### Database Automations (Triggers & Functions)

#### A. Automatic Profile Provisioning & Nature Seeding (`handle_new_user` & `seed_default_natures`)
When a user signs up via Supabase Auth, a profile entry is created in `profiles` and a set of default expense natures (`one-off`, `essential`, `extra`, `recurring`, `direct-debit`, `subscription`) are automatically seeded in `expense_natures`.
* **Trigger Table**: `auth.users` (After Insert)
* **Function**:
  ```sql
  create function public.handle_new_user()
  returns trigger as $$
  begin
    insert into public.profiles (id, email)
    values (new.id, new.email);
    
    perform public.seed_default_natures(new.id);
    return new;
  end;
  $$ language plpgsql security definer;
  ```

#### B. Dynamic Share ID Population (`auto_populate_shared_user_id`)
When User A inserts a record into `profile_shares` using User B's email, a database trigger automatically queries `profiles` and populates `shared_with_user_id` with User B's unique ID. This bridges existing accounts instantly.
* **Trigger Table**: `public.profile_shares` (Before Insert or Update)

#### C. Real-Time Balance Ledger Sync (`update_account_balance`)
Account balances are never manually calculated on insertion. Instead, a database-level trigger listens for any mutation on `transactions` and performs real-time arithmetic on the associated `accounts` balance.
* **Trigger Table**: `public.transactions` (After Insert or Update or Delete)

---

### Row-Level Security (RLS) Policy Design

Row-Level Security is enabled globally on all tables. This guarantees that user authentication scopes their query results safely, even when calling direct REST interfaces.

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

#### Custom Categories & Natures Permissions
* **Owner Access**: Complete CRUD access.
* **Partner Access**: Select/View access permitted if the creator is an active accepted partner (`public.are_users_partners(user_id, auth.uid())` is `true`). This links custom configurations dynamically between linked partners.

---

## 4. Supabase Edge Functions (Backend API)

All custom business logic, aggregations, and secured workflows are implemented using **Supabase Edge Functions** (Deno + TypeScript) in `supabase/functions/`.

### Active Edge Functions:

1. **`dashboard-stats`**
   * **Purpose**: Aggregates dashboard summaries (Net worth, monthly income, monthly expenses, and recent transaction streams). Features joint-partnership capabilities by removing explicit `user_id` filters, fully relying on RLS to compute joint-totals across all collaborative and individual transactions.
2. **`get-analytics`**
   * **Purpose**: Fetches monthly transactional spending. It returns two aggregated spending lists: `byCategory` and `byNature` (spending aggregated by expense natures), color-coded and sorted in descending order of expenditure. Colors are dynamically selected from a non-blue palette matching your premium branding.
3. **`manage-accounts`**
   * **Purpose**: Standardizes account creation and retrieval across owned and accepted shared accounts.
4. **`manage-budgets`**
   * **Purpose**: Secure CRUD gateway for monthly category limit budgets.
5. **`manage-categories`**
   * **Purpose**: Dynamic category insertion and listing.
6. **`manage-transactions`**
   * **Purpose**: Handles advanced validation rules for posting ledger entries. Integrates sharing and privacy flags natively.

---

## 5. Local Development Setup

To run this project on your machine, you must run a local instance of the backend using Supabase Local Development.

### Prerequisites
* **Docker Desktop**: Must be installed and running.
* **Node.js & npm**: For running the mobile expo application.
* **Homebrew**: (Recommended on macOS).

---

### Step-by-Step Backend Guide

#### Step 1: Start Docker Desktop
Ensure your local Docker Daemon is active.

#### Step 2: Install the Supabase CLI
Run the following brew command to set up the CLI globally on your Mac:
```bash
brew install supabase/tap/supabase
```

#### Step 3: Initialize & Start the Environment
In the root of the project (`/Users/eduardobrito/Desktop/finance-app`), run:
```bash
supabase start
```
This will:
* Spin up Docker containers for Postgres, Kong API Gateway, Studio, GoTrue auth, Inbucket, and Storage.
* Apply all SQL migrations found in `supabase/migrations/` sequentially.
* Output local API keys and URLs.

> **Local Studio Dashboard**: Once started, you can access the local Supabase dashboard interface at **`http://127.0.0.1:54323`** in your browser.

#### Step 4: Configure the Local Environment IP
To test on a physical mobile device or simulator on your local Wi-Fi, the app needs to find the local server.
1. Determine your computer's local Wi-Fi IPv4 address (e.g., `192.168.4.25`).
2. Open `.env` in the root of the project.
3. Set the variables using your specific IP:
   ```env
   #EXPO_PUBLIC_SUPABASE_URL=http://192.168.4.25:54321
   EXPO_PUBLIC_SUPABASE_URL=http://192.168.4.25:54321
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_local_anon_key_here
   ```

#### Step 5: Start the Mobile Client
Install dependencies and launch Expo:
```bash
npm install
npm run start
```
Scan the QR code with your Expo Go app (on iOS or Android) connected to the **same local Wi-Fi network**.

---

### Key Local CLI Commands
* **Stop Local Containers**: `supabase stop`
* **Create a New Migration**: `supabase migration new your_migration_name` (adds a file in `supabase/migrations/`).
* **Apply Fresh Migrations & Clear Local DB**: `supabase db reset`
* **Create a New Edge Function**: `supabase functions new your-function-name`

---

## 6. Going to Production

When the team is ready to push changes live to the production cloud:

1. **Create a Cloud Project**: Go to [supabase.com](https://supabase.com) and create a new project.
2. **Link CLI**: Link your local repository with your production project ID:
   ```bash
   supabase login
   supabase link --project-ref <your-production-project-id>
   ```
3. **Deploy Database Migrations**: Apply all local SQL schemas, triggers, and RLS policies to the cloud database:
   ```bash
   supabase db push
   ```
4. **Deploy Serverless Functions**: Upload Deno Edge Functions to Supabase's cloud network:
   ```bash
   supabase functions deploy
   ```
5. **Update Production `.env`**: Re-point the mobile app variables to your production Supabase API Endpoint and production Anon Key.

---

Happy coding! If you run into any local Docker database connection errors, run `supabase db reset` to clean slate your environment.
