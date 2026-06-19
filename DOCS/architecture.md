# 📜 Premium Finance App - Full Workspace Architecture & Master Blueprint ("The Bible")

Welcome to the absolute master architectural reference guide ("The Bible") for the dual-repository collaborative finance platform. This document serves as the onboarding guide, visual design system catalog, database mapping document, backend layered orchestration manual, and AI copilot engineering catalog.

---

## 🧭 1. System High-Level Design & Topology

The platform is designed as a collaborative, highly secure, private-first financial tracker built for individuals and linked couples. It bridges the gap between private spending isolation and proportional, bidirectionally synchronized joint finances.

```
       [ React Native Expo Mobile App ]
                      │
                      ▼ (REST HTTP Client + Authorization: Bearer JWT)
       [ NestJS Backend Microservice Engine ]
                      │
         ┌────────────┴────────────┐
         ▼                         ▼
   [ AI Copilot ]         [ Supabase DB Engine ]
 (Local-to-Cloud Fallback)  (Row-Level Security)
```

### 1.1 Core Value Proposition & Dynamic Features
1. **"Safe to Spend" Command Center**: Computes disposable income on the server-side:
   $$\text{Safe to Spend} = \text{Combined Balances} - \text{Active Category Budgets} - \text{Savings Goals Targets} - \text{Upcoming Monthly Bills}$$
2. **"Together" Shared Cockpit**: Once two users establish a bidirectional link, they gain a consolidated shared view. It shows total combined liquidity, joint savings pots, and a proportional "Who Paid What" split tracker (tracking balance contributions fairly without clinical "owes" or "debt-collector" terminology).
3. **Privacy Shield**: Financial transactions can be toggled as "Hide from partner" (`is_hidden = true`), completely isolating them from shared views and partner queries, even when connected.
4. **Dynamic Inline Seeding & Creation**: Allows seamless inline creation of categories and expense natures (such as `one-off`, `essential`, `extra`, `subscription`, `direct-debit`). Default natures are auto-seeded on signup.
5. **No-Blue Visual Analytics**: Double pie chart spending distributions grouped by Category and Nature, enforcing a strict modern neon brand identity with **strictly no blue colors**.

---

## 📂 2. Full Workspace Directory Tree (`tree -I "node_modules"`)

### 2.1 Backend Workspace Directory Tree (`finance-app-backend`)
```
finance-app-backend
├── DOCS
│   ├── AI-overview-logic.md             # Master AI orchestrator guide
│   ├── AI_ARCHITECTURE_GUIDE.md         # Layered AI architecture & fallbacks guide
│   ├── JWT_MASTER_GUIDE.md              # Auth token parsing & verification manual
│   ├── Rules.md                         # Workspace execution constraints
│   └── start-microservice.md            # Microservice spin-up walkthrough
├── package.json
├── nest-cli.json
├── tsconfig.json
├── src
│   ├── app.module.ts                    # Root module consolidating all dependencies
│   ├── main.ts                          # Bootstrap entry point (CORS configurations & port listening)
│   ├── auth
│   │   ├── auth.guard.ts                # Intercepts Bearer tokens and checks JWT validity
│   │   └── auth.module.ts
│   ├── controllers                      # Pure HTTP routing controllers (no database queries)
│   │   ├── accounts.controller.ts
│   │   ├── ai-chat.controller.ts
│   │   ├── analytics.controller.ts
│   │   ├── auth.controller.ts
│   │   ├── budgets.controller.ts
│   │   ├── categories.controller.ts
│   │   ├── dashboard.controller.ts
│   │   ├── database.controller.ts
│   │   ├── expense-natures.controller.ts
│   │   ├── transactions.controller.ts
│   │   └── user.controller.ts
│   ├── db
│   │   ├── supabase.connection.ts
│   │   └── supabase.service.ts          # Creates request-scoped Supabase client with user JWT
│   ├── exceptions
│   │   └── user.exception.ts
│   ├── mappers
│   │   └── user.mapper.ts               # Maps entity rows safely to structured DTOs
│   ├── middleware
│   │   └── request-logger.middleware.ts # Logs incoming REST endpoints and processing latency
│   ├── models
│   │   └── user.dto.ts
│   ├── module                           # Resolves dependency injections cleanly
│   │   ├── accounts.module.ts
│   │   ├── ai-chat.module.ts
│   │   ├── ai.module.ts
│   │   ├── analytics.module.ts
│   │   ├── budgets.module.ts
│   │   ├── categories.module.ts
│   │   ├── dashboard.module.ts
│   │   ├── expense-natures.module.ts
│   │   ├── supabase.module.ts
│   │   ├── transactions.module.ts
│   │   └── user.module.ts
│   ├── repositories                     # Centralized, request-scoped data-persistence layers
│   │   ├── accounts.repository.ts
│   │   ├── ai-chat.repository.ts        # Dynamic AI database fetches & mutations
│   │   ├── budgets.repository.ts
│   │   ├── categories.repository.ts
│   │   ├── expense-natures.repository.ts
│   │   ├── transactions.repository.ts
│   │   └── user.repository.ts
│   └── services                         # Modular domain business logic orchestrators
│       ├── accounts.service.ts
│       ├── ai
│       │   ├── models.ts                # AI Model definitions matrix
│       │   ├── prompts.ts               # System & Dashboard prompt compilers
│       │   ├── types.ts                 # TS typing & parameter parsing helpers
│       │   └── providers
│       │       ├── gemini-provider.service.ts
│       │       ├── ollama-provider.service.ts
│       │       └── openai-provider.service.ts
│       ├── ai-chat.service.ts           # Chat Turn manager (loops and fetches context)
│       ├── ai.service.ts                # Preferred provider and fallback router
│       ├── analytics.service.ts
│       ├── auth.service.ts
│       ├── budgets.service.ts
│       ├── categories.service.ts
│       ├── dashboard.service.ts
│       ├── expense-natures.service.ts
│       ├── transactions.service.ts
│       └── user.service.ts
└── supabase                             # Local database deployment & configuration
    ├── config.toml                      # Supabase local stack configuration
    └── migrations                       # Transactional database schema migrations
```

### 2.2 Frontend Workspace Directory Tree (`finance-app`)
```
finance-app
├── App.tsx                              # App component wrapping Theme and Navigation
├── app.json                             # Expo Configuration file
├── package.json
├── tsconfig.json
├── DOCS
│   ├── EXPO_CLEAN_SLATE_SETUP_GUIDE.md  # Detailed fresh-boot environment handbook
│   ├── PRD.md                           # Core Product Requirement Document
│   ├── architecture.md                  # Unified Master Architectural Reference (This Bible)
│   ├── production-deployment-guide.md   # Deployment Checklist to AppStore/PlayStore
│   └── supabase_migrations.md           # Migration tracker
├── src
│   ├── components                       # Clean UI components
│   │   ├── accounts                     # Savings goal modals & ledger balances
│   │   ├── dashboard                    # Safe to spend meters & horizontal carousels
│   │   ├── transactions                 # Quick addition panels & hidden toggles
│   │   └── ui                           # Standardized Buttons, Text, Screens, Containers
│   ├── hooks                            # Custom lifecycle hooks
│   ├── navigation                       # React Navigation layout routers
│   │   ├── AppNavigator.tsx             # Post-Auth Dashboard, Together, Ledger tabs
│   │   ├── AuthNavigator.tsx            # Login, Sign-up onboarding flows
│   │   └── RootNavigator.tsx            # Dynamic loading gates checking Zustand session tokens
│   ├── screens                          # Full view layouts
│   │   ├── AiChatScreen.tsx             # Interactive conversational thread with receipt rendering
│   │   ├── AnalyticsScreen.tsx          # Spending breakdown visualization with Dual Pie charts
│   │   ├── BudgetsScreen.tsx            # Set ceilings with real-time inline category creations
│   │   ├── DashboardScreen.tsx          # Fast cash flow summary & horizontal bill carousels
│   │   ├── LoginScreen.tsx
│   │   ├── SettingsScreen.tsx           # Invite links, dark theme sliders, workspace unlinking
│   │   ├── SignupScreen.tsx
│   │   ├── TogetherScreen.tsx           # Consolidated balance comparison dashboard
│   │   └── TransactionsScreen.tsx       # Ledger logs list with custom month date-filters
│   ├── services
│   │   ├── api.ts                       # Unified API wrapper & silent JWT refresher
│   │   └── supabase.ts                  # Direct client connections for local file caches
│   ├── store                            # Zustand lightweight reactive state stores
│   │   ├── useAuthStore.ts              # Session persistence & linked partner states
│   │   ├── useSettingsStore.ts          # App specific local settings
│   │   └── useThemeStore.ts             # Instantly updates and persists Theme choices
│   └── theme                            # Core Design Token guidelines
│       ├── colors.ts                    # Onyx-Mint-Coral & Carbon-Neon design tokens
│       ├── typography.ts                # Typography sizes and scale configurations
│       └── index.ts
```

---

## 🗄️ 3. Database Schema, Automations & Row-Level Security (RLS)

All database assets run on PostgreSQL, managed natively via Supabase under the `public` schema.

### 3.1 Entity-Relationship Diagram (ERD Model)
```
  ┌────────────────────────────────────────────────────────┐
  │                        PROFILES                        │
  │  Stores metadata linked to Supabase authentication    │
  └───────────┬────────────────────────────────┬───────────┘
              │ (1)                            │ (1)
              │                                │
              ▼ (N)                            ▼ (N)
  ┌───────────────────────┐        ┌───────────────────────┐
  │       ACCOUNTS        │        │      CATEGORIES       │
  │ Individual/Joint      │        │ Dynamic labels for    │
  │ liquidity balances    │        │ incoming/outgoing cash│
  └───────────┬───────────┘        └───────────┬───────────┘
              │ (1)                            │ (1)
              │                                │
              ▼ (N)                            ▼ (N)
  ┌────────────────────────────────────────────────────────┐
  │                      TRANSACTIONS                      │
  │ Core financial activities (income / expense records)   │
  └────────────────────────────────────────────────────────┘
```

* **Additional Collaborative Tables**:
  * `profile_shares` connects `sharer_id` and `shared_with_user_id` to establish bidirectional couples.
  * `saving_goals` (Savings Pots) tracks savings targets. If marked `is_shared = true`, both linked partners can view and interact with the pot.
  * `expense_natures` stores customized categorizations (`one-off`, `essential`, `extra`, `subscription`, `direct-debit`). New profiles automatically seed these default values on registration.

---

### 3.2 Real-Time Database Triggers & Automations

To ensure high performance and eliminate data synchronization delays, the database offloads calculations and integrity checks to transactional database triggers:

1. **New User Registration Auto-Seeding Trigger (`handle_new_user` & `seed_default_natures`)**:
   - Executes automatically on `INSERT` to the `auth.users` schema.
   - Creates a corresponding `public.profiles` record.
   - Automatically seeds standard expense natures (`one-off`, `essential`, `extra`, `recurring`, `direct-debit`, `subscription`) for the newly registered user.
2. **Ledger Balance Calculation Trigger (`update_account_balance`)**:
   - Executes `AFTER INSERT OR UPDATE OR DELETE` on `transactions`.
   - Aggregates income (+) and expenses (-) associated with the specific `account_id` and automatically updates `accounts.balance`.
3. **Automatic Share Bridge Trigger (`auto_populate_shared_user_id`)**:
   - Executes `BEFORE INSERT OR UPDATE` on `profile_shares`.
   - Checks `shared_with_email` case-insensitively against the `profiles` table to instantly map and populate `shared_with_user_id` once the partner registers.
4. **Case-Insensitive Category Deduplication Trigger (`prevent_duplicate_category`)**:
   - Executes `BEFORE INSERT OR UPDATE` on `categories`.
   - Enforces a unique case-insensitive constraint on category names per user.

---

### 3.3 RLS Policy Design & Recursion-Free Bypass Patterns

When evaluating complex RLS policies (such as checking partner status when accessing bank accounts), referencing the table directly from the policy can trigger **infinite recursion loops** (e.g., `accounts` policy reads `profile_shares`, which reads `profiles`, which triggers checking `accounts` again).

We bypass this recursion by wrapping partner queries in PostgreSQL **`security definer`** helper functions. These functions run with administrative bypass privileges (`SECURITY DEFINER`), ignoring active session RLS constraints to evaluate partner relationships securely:

```sql
-- 1. Checks if a bidirectional accepted share exists between two profiles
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

-- 2. Checks if user has access to a specific account (owner or linked partner)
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

#### Enforced Row-Level Security Rules:
* **`profiles`**: Owners can read and write to their own record.
* **`accounts`**:
  * Owners have full CRUD access if `accounts.user_id = auth.uid()`.
  * Accepted partners can read records if `public.is_profile_shared_with_user(user_id, auth.uid())` is true.
* **`transactions`**:
  * Access is allowed if `public.can_user_access_account(account_id, auth.uid())` is true.
  * If a transaction is toggled as private (`is_hidden = true`), access is strictly restricted to the creator (`transactions.user_id = auth.uid()`). This isolates private transactions from partner queries.

---

## 🏗️ 4. NestJS Backend Microservice Architecture

The backend is built as a modular NestJS application. It manages database proxies, calculates dashboard statistics, and coordinates AI fallback flows.

```
Controller Layer (HTTP Routing & Inputs)
       │
       ▼ (Business Logic & Flow Coordination)
  Service Layer (AiService, DashboardService, etc.)
       │
       ▼ (Pure Database Operations)
Repository Layer (AiChatRepository, AccountsRepository, etc.)
       │
       ▼ (User Token Session Context)
 Request-Scoped Supabase Connection with Native RLS
```

### 4.1 Strict Layered Pattern:
1. **Controllers (e.g., `AiChatController`, `DashboardController`)**:
   - Responsible strictly for HTTP operations: handling routes, parameters, authorization checks, and parsing input bodies.
   - **Constraint**: Must never query the database directly or execute raw business logic.
2. **Services (e.g., `AiChatService`, `DashboardService`)**:
   - Manage business logic, coordinates system workflows, and handle exceptions.
   - **Constraint**: Must never execute database queries directly.
3. **Repositories (e.g., `AiChatRepository`, `AccountsRepository`)**:
   - Exclusively manage database queries using the request-scoped Supabase client.
   - **Constraint**: Must never contain HTTP router logic or direct LLM configurations.

### 4.2 Bearer JWT Token Propagation (Supabase RLS on Backend)
To maintain a secure, zero-trust backend:
1. **`AuthGuard` (`src/auth/auth.guard.ts`)**: Intercepts the `Bearer` token from the HTTP `Authorization` header, validates the session, and attaches the `user` and `token` objects to the NestJS request context.
2. **`SupabaseService` (`src/db/supabase.service.ts`)**:
   - Registered with `{ scope: Scope.REQUEST }` (re-instantiated for every incoming request).
   - Injects the request context, extracts the bearer token, and instantiates a request-specific `SupabaseClient` containing the user's JWT:
     ```typescript
     this.clientInstance = createClient(supabaseUrl, supabaseKey, {
       global: { headers: { Authorization: `Bearer ${token}` } }
     });
     ```
   - When the Repository queries the database using this client, all requests are evaluated on Supabase under the user's active session, natively enforcing Row-Level Security.

---

## 🤖 5. AI Copilot, FALLBACK ORCHESTRATION & STATE-SYNC TURN LOOP

The application features an agentic AI Copilot that interprets user intents, fetches financial context, and triggers database mutations on behalf of the user.

```
                     [ User Message ]
                            │
                            ▼
               [ System Prompt Compiler ]
     (Retrieved Live Context, Formats, Strategic Emojis)
                            │
                            ▼
             [ AiService Fallback Chain Router ]
     ┌──────────────────────┼──────────────────────┐
     │ (1)                  │ (2)                  │ (3)
     ▼                      ▼                      ▼
[Ollama] ──────────────► [Gemini] ─────────────► [OpenAI]
(gemma3:1b - Free)  (2.5-flash-lite - $0.10) (4.1-nano - $0.05)
     │                      │                      │
     └──────────────────────┼──────────────────────┘
                            │
                            ▼
              [ Sequential Turn Loop (1-3) ]
  (Executes database mutations & updates in-memory caches)
                            │
                            ▼
               [ Interactive UI Receipts ]
```

### 5.1 Local-to-Cloud Fallback Orchestration
To optimize operating costs and maintain high availability, the `AiService` router enforces a local-first, multi-tier fallback chain:

| Tier | Provider | Model ID | Cost per 1M Input Tokens | Cost per 1M Output Tokens | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1 (Primary)** | Ollama (Local) | `gemma3:1b` | **$0.00 (Free)** | **$0.00 (Free)** | Cost-free local processing (offline-first). |
| **2 (Fallback)** | Google Gemini | `gemini-2.5-flash-lite` | **$0.10** | **$0.40** | High-speed cloud processing (Free Tier available). |
| **3 (Failover)** | OpenAI | `gpt-4.1-nano` | **$0.05** | **$0.40** | Fallback for cloud rate-limits and service disruptions. |

- *Note: `DashboardService` utilizes the same fallback chain to generate page-specific insights. If all providers are offline, it gracefully falls back to static calculation rules.*

### 5.2 Dynamic Categories In-Memory Cache Sync (State-Sync Turn-Loop)
When the AI executes sequential mutation actions in a single turn loop (e.g., [1] creating a new category, then [2] creating a budget cap for it in the same turn), the categories cache must stay in sync:
- When a new category is created in `AiChatRepository.executeAction(...)`, it is automatically pushed directly to the mutable local `categories` array.
- Because Javascript arrays are passed by reference, any subsequent sequential action in the loop instantly inherits the updated categories, resolving category IDs dynamically without throwing constraint exceptions.

### 5.3 Active Model Selector Matrix
The frontend AI console supports **14 model selectors** grouped by provider, allowing power users to target specific models:
- **Auto-Fallback (`default`)**: Routes requests through the automated local-to-cloud pipeline.
- **Ollama (`gemma3:1b`)**: Forces local execution.
- **OpenAI Models**: `gpt-4.1-nano` (budget-friendly classification), `gpt-5-nano` (translation and text sorting), `gpt-4o-mini` (fast lightweight chat pipeline), `gpt-5.4-nano` (intent router), `gpt-4.1-mini` (low-latency reasoning).
- **Google Gemini Models**: `gemini-2.5-flash-lite` (cheapest default), `gemini-3.1-flash-lite` (discounted compact processing), `gemini-2.5-flash` (multimodal processing), `gemini-3-flash-preview` (next-gen preview features), `gemini-3.5-flash` (advanced text formatting).

---

## 📱 6. React Native Mobile App Architecture

The frontend is built with React Native and Expo, utilizing a clean screen-and-components design.

### 6.1 State Management (Zustand Stores)
* **`useAuthStore.ts`**: Persists the session token, handles user login/registration, and tracks link states (`isLinked`, `partnerProfile`).
* **`useThemeStore.ts`**: Swaps and persists visual color schemes instantly.

### 6.2 Visual Theme Tokens (`src/theme/`)

The platform implements a premium visual theme with **strictly no blue colors** to preserve its distinct brand identity:

```typescript
export const lightColors = {
    background: '#F8FAFC',       // Slate Light
    surface: '#FFFFFF',          // Pure White
    textPrimary: '#0F172A',      // Slate Black
    primary: '#10B981',          // Mint Green Brand Accent
    danger: '#EF4444',           // Coral Orange Warning Accent
};

export const darkColors = {
    background: '#090D16',       // Obsidian Midnight Black
    surface: '#111827',          // Charcoal Dark Grey
    textPrimary: '#FFFFFF',      // Crisp White
    primary: '#10B981',          // Neon Mint Brand Accent
    danger: '#EF4444',           // Coral Red Warning Accent
};
```

### 6.3 Interface Layout Safety Guidelines
1. **Notch & Status-Bar Safety**: Handled globally in `AppScreen.tsx` using `react-native-safe-area-context`. Safe area padding is applied dynamically via `paddingTop: insets.top` on a single root wrapper to prevent double status-bar padding.
2. **Keyboard Adjustments**: Interactive forms use `KeyboardAvoidingView` with platform-specific configurations:
   ```typescript
   behavior={Platform.OS === 'ios' ? 'padding' : undefined}
   ```

---

## 🚀 7. Future Architectural Roadmap & Improvement Areas

While the current dual-repository workspace is highly optimized, the following areas present opportunities for future enhancements:

1. **Transactional Queue Workers**:
   - *Current State*: AI mutations and dashboard compilations are processed synchronously during HTTP request cycles.
   - *Proposed Upgrade*: Introduce a queue system (e.g., BullMQ with Redis) to offload heavy operations (such as processing complex bulk transactions or fetching LLM completions), reducing REST latency.
2. **Offline-First Synchronization**:
   - *Current State*: App state is loaded over the network, using Zustand for runtime state.
   - *Proposed Upgrade*: Implement a local database cache (e.g., WatermelonDB or Expo SQLite) with a synchronization protocol (like Supabase Realtime replication) to enable full offline CRUD support and background synchronization.
3. **Advanced Transaction Categorization Rules**:
   - *Current State*: Transactions are auto-categorized by matching exact string parameters case-insensitively.
   - *Proposed Upgrade*: Introduce a dedicated regex-based rule engine combined with a vector embedding database (e.g., pgvector) to automatically categorize transactions based on historical merchant notes.
4. **WebSocket-Based Real-Time Collaborative Sync**:
   - *Current State*: Partner link updates and split balance recalculations are triggered on-demand via REST queries.
   - *Proposed Upgrade*: Leverage Supabase Realtime Channels to push instant split balance notifications, budget warning alerts, and chat updates to linked partner devices.

---

## 🛠️ 8. Local Environment Bootstrapping Walkthrough

### Step 1: Launch Local Supabase Containers
Start the database engine (ensure Docker Desktop is running):
```bash
cd /Users/eduardobrito/Desktop/finance-app
supabase start
```
*This spins up PostgreSQL and automatically applies all database migration scripts located under `supabase/migrations/`.*

### Step 2: Launch the NestJS Backend
Start the NestJS backend in hot-reload watch mode:
```bash
cd /Users/eduardobrito/Desktop/finance-app-backend
npm install
npm run start:dev
```
*The terminal should output `Nest application successfully started` on `http://localhost:3000`.*

### Step 3: Configure Wi-Fi IP & Launch Frontend
1. Locate your computer's local Wi-Fi IPv4 address (e.g. `192.168.20.171`).
2. Update `/Users/eduardobrito/Desktop/finance-app/.env`:
   ```env
   EXPO_PUBLIC_BACKEND_URL=http://192.168.20.171:3000
   ```
3. Start the Metro Bundler:
   ```bash
   cd /Users/eduardobrito/Desktop/finance-app
   npm install
   npm run start
   ```
4. Scan the QR code in the terminal using Expo Go on your mobile device (connected to the same Wi-Fi network) or launch a simulator!
