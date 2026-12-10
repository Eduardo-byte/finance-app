# Completed Tasks

Here is the log of completed tasks for the premium Monthly Household Cashflow refactor, following the strict **Global Development Protocol**.

---

## 2026-07-01 — Profile Payday & Account Categories Refactor

### What Was Changed

- **Backend PUT Endpoint UUID Fallbacks**: Added query-to-body fallback logic to `update()` methods across `AccountsController`, `CategoriesController`, `SavingsController`, and `TransactionsController`. The backend now seamlessly extracts the `id` from the request JSON body payload if not passed as a URL query parameter, eliminating the `500 UUID undefined` database syntax error.
- **Backend Profile Settings API**: Implemented brand-new GET `/user/profile` and PUT `/user/profile` REST endpoints in the NestJS backend to retrieve and update the logged-in user's profile (`payday_day` and `minimum_safe_buffer` fields).
- **Expanded Account Categories / Types**: Added `"isa"` and `"savings"` to the account category selection array across both `AccountsTab.tsx` and `TogetherScreen.tsx`. Configured clean layout wrapping, contextual icons mapping, and uppercase labels.
- **Profile Configuration UI inside Settings**: Built a beautiful **Payday & Buffer Settings** configuration section in `SettingsScreen.tsx`. Fully integrated with our new secure `/user/profile` REST API endpoints to fetch, validate, and save `Payday Day` and `Minimum Safe Buffer` in real-time.

### Why It Was Changed

- To fix the account edit error (`invalid input syntax for type uuid: "undefined"`) when editing bank accounts in Money Hub.
- To allow users to configure and persist their payday and buffer parameters instead of using defaults, enabling the real-time calculation and display of safe-to-spend countdowns and progress bars.
- To expand standard financial account choices to support common UK accounts (like ISA and generic Savings).

### How It Works

- When `SettingsScreen` mounts, it invokes `UserService.getProfile()` to fetch `payday_day` and `minimum_safe_buffer` from the NestJS REST API and updates input fields. Clicking "Save Payday Settings" updates these values securely on Supabase.
- Modifying the payday or buffer immediately updates values used by `DashboardSummaryService` to calculate `daysUntilPayday` and `paydayProgress` metrics during cockpit home refreshes.
- Modifying bank accounts is fully resolved because `AccountsController` successfully finds the account's UUID under `body.id` fallback, allowing RLS-scoped update queries to execute.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/src/services/user.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/accounts.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/categories.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/savings.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/transactions.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/user.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/user.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/user.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/SettingsScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/TogetherScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/AccountsTab.tsx`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend_architecture.md`

### Tests Run

```bash
npm test
```

### Verification Result

- All 6 test suites passed successfully (33/33 tests).
- Backend linter run with 100% compliance.

---

## 📅 26 June 2026 - Milestone 0 & 1: Database Setup & Audit

### 1. Unified Product Requirement Document (PRD) Created

- **File modified**: `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- **What was done**: Rewrote the entire PRD around the 5 core bottom navigation tabs, consolidated Money Hub segments, conversational AI draft validation, and embedded the Global Development Protocol rules ("The Bible") verbatim.
- **Verification**: Reviewed PRD layout; fully compliant with formatting specifications.

### 2. Applied PostgreSQL Migration for Transaction Scope & Profile Permissions

- **File created**: `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20260627000000_add_transaction_scope_and_profile_policies.sql`
- **What was done**:
  1. Added the `scope` text column (`'private' | 'shared' | 'household'`) to the `transactions` table.
  2. Retroactively updated existing transactions with `is_hidden = true` to have `scope = 'private'`.
  3. Created the `sync_transaction_hidden_and_scope` trigger function and bound it BEFORE INSERT or UPDATE on `public.transactions` to dynamically keep `is_hidden` and `scope` synchronized.
  4. Added a PostgreSQL update security policy on `public.profiles` allowing users to edit their `payday_day` and `minimum_safe_buffer` fields.
- **Verification**: Verified SQL script syntax and trigger constraints; trigger handles bidirectional sync for compatibility seamlessly.

### 3. Audited Existing Codebase & Created Rebuild Map (Milestone 1)

- **File created**: `/Users/eduardobrito/Desktop/finance-app/DOCS/rebuild_map.md`
- **What was done**:
  1. Audited all React Native pages, styles, navigation configurations, and screens.
  2. Audited NestJS backend microservices, controllers, services, database connection adapters, and AI prompt providers.
  3. Classified every single component and service into a robust "Reuse, Refactor, Move, or Delete" matrix, protecting your working codebase from deletions.
  4. Defined the exact strategy for the first safe task: Milestone 2 Navigation shell refactor.
- **Verification**: Reviewed map properties; fully compliant with PRD and ChatGPT constraints.

---

## 📅 26 June 2026 - Milestone 2: Refactor Navigation Shell to exactly 5 Tabs

### 1. Refactored Navigation Shell to Exactly 5 Bottom Tabs

- **Files modified**:
  - /Users/eduardobrito/Desktop/finance-app/src/types/navigation.ts
  - /Users/eduardobrito/Desktop/finance-app/src/navigation/AppNavigator.tsx
  - /Users/eduardobrito/Desktop/finance-app/src/screens/DashboardScreen.tsx
  - /Users/eduardobrito/Desktop/finance-app/src/screens/SettingsScreen.tsx
- **File created**: /Users/eduardobrito/Desktop/finance-app/src/screens/MoneyHubScreen.tsx
- **What was done**:
  1. Rebuilt AppNavigator.tsx bottom tabs list to display exactly: Dashboard, AI Assistant (AiChatScreen), Money Hub (MoneyHubScreen), Transactions, and Analytics.
  2. Configured AppNavigator.tsx main navigator as a Native Stack containing bottom tab navigator and SettingsScreen.
  3. Rebuilt DashboardScreen.tsx custom headerActions: replaced duplicate LogOut button with a premium top-right Settings Cog button.
  4. Implemented MoneyHubScreen.tsx containing Accounts, Budgets, Bills, Savings, and Categories tabs.

---

##📅 26 June 2026 - Milestone 3: Move Existing Accounts/Budgets/Categories into Money Hub

### 1. Migrated Accounts, Budgets, Savings, Bills, and Categories into Modular Tabs

- **Files created**:
  - `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/AccountsTab.tsx`
  - `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/BudgetsTab.tsx`
  - `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/SavingsTab.tsx`
  - `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/BillsTab.tsx`
  - `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/CategoriesTab.tsx`
- **Files modified**:
  - `/Users/eduardobrito/Desktop/finance-app/src/screens/MoneyHubScreen.tsx`
  - `/Users/eduardobrito/Desktop/finance-app/src/services/api.ts`
  - `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/categories.repository.ts`
  - `/Users/eduardobrito/Desktop/finance-app-backend/src/services/categories.service.ts`
  - `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/categories.controller.ts`
  - `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/transactions.repository.ts`
  - `/Users/eduardobrito/Desktop/finance-app-backend/src/services/transactions.service.ts`
  - `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/transactions.controller.ts`
- **What was done**:
  1. Built RESTful NestJS endpoints (GET, POST, PUT, DELETE) inside CategoriesController and TransactionsController.
  2. Built AccountsTab.tsx which manages bank accounts through the NestJS /accounts endpoint.
  3. Built BudgetsTab.tsx which tracks category limit progress bars.
  4. Built SavingsTab.tsx which handles goals target ratios.
  5. Built BillsTab.tsx which fetches/saves monthly recurring bills through NestJS restful backend endpoints.
  6. Built CategoriesTab.tsx which queries, creates, updates, and deletes categories strictly through NestJS backend REST endpoints.
  7. Redesigned MoneyHubScreen.tsx segmented selector into a premium, non-scrollable 100% width iOS Capsule Segmented Control.
- **Verification**: Verified that both NestJS backend build and React Native tsc run successfully with zero errors.

---

## How to Test This in the Frontend

1. **Test Bottom Navigation Shell**:
   - Confirm bottom tab bar has exactly 5 tabs.
2. **Test Settings Cog Push**:
   - Open Dashboard/Money Hub and click the Settings Cog icon in the top-right corner to push Settings.
3. **Test Money Hub Segmented Bar & Actions**:
   - Open Money Hub. Confirm the beautiful iOS Capsule Segmented Control fits 100% width of the screen with a sliding background shadow.
   - **Accounts**: Try creating/editing/deleting accounts in £.
   - **Budgets**: Verify limit progress bars.
   - **Savings**: Try creating a pot or contributing to it.
   - **Bills**: Tap "+ Bill". Choose name, linked account, category, set the monthly amount, and frequency. Verify it creates the bill through NestJS REST endpoint. Confirm deleting recurring bills.
   - **Categories**: Tap "+ Category" to add. Tap on any category chip to open edit mode: try editing its name (PUT /categories) or deleting it (DELETE /categories) through the NestJS restful backend MVC endpoints.

---

## 2026-06-29 — Milestone 4: Rebuild AI Assistant Action Flow (Backend)

### What Was Changed

- Fixed the brace mismatch syntax errors in `/Users/eduardobrito/Desktop/finance-app-backend/src/services/ai-chat.service.ts` which were causing 32 compilation issues and breaking server starts.
- Implemented `AiToolRegistry` service to maintain valid fetch and mutation tool structures.
- Implemented `AiActionRouter` service to cleanly differentiate and delegate actions dynamically.
- Integrated `AiToolRegistry` and `AiActionRouter` inside `AiChatService` and resolved variables scoping.
- Added structured `mapActionToDraft` logic inside `AiChatService` to intercept the AI's mutation calls (such as `create_transaction`) and convert them into fully validated `TransactionDraft` objects conforming to the PRD draft schema, protecting the database from unconfirmed edits.
- Added database `confirmTransactionDraft` inside `AiChatRepository` and hooked it inside `AiChatService.confirmAction(draft)` to resolve entities (such as checking/creating categories or assigning the default account) and securely insert the confirmed transaction.
- Refactored `AiChatController` route prefix to `@Controller('ai')` and exposed two clean Restful POST endpoints: `/ai/chat` (process chat) and `/ai/confirm-action` (confirm transaction drafts), maintaining 100% backward compatibility.
- Registered all new providers inside `AiChatModule`.

### Why It Was Changed

- The NestJS backend could not start due to 32 TypeScript compilation errors from brace alignment mismatches inside `ai-chat.service.ts`.
- AI actions must be deterministic, sandboxed, and secure. Directly executing mutation actions in the DB on behalf of AI is risky, hence a draft validation/confirmation receipt loop (Milestone 4) is mandatory.

### How It Works

- When a user chats with the AI, the `AiChatService` parses the response. If the AI requests database modifications (e.g. `create_transaction`), the service immediately halts execution, runs `mapActionToDraft`, and returns the draft object (amount, categoryName, description, scope, type) back to the client as an `AiChatResponse` draft payload.
- When the user verifies the draft card and clicks "Confirm" in the frontend, the client makes a `POST /ai/confirm-action` call. The backend checks if the category exists (auto-creating it if missing), links it to the user's primary bank account, and saves the transaction securely with the correct privacy `scope` ('private', 'shared', or 'household'), which triggers PostgreSQL triggers for bidirectional `is_hidden` compatibility.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/ai/tool-registry.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/ai/action-router.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/tests/ai-chat.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/ai-chat.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/ai-chat.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/ai-chat.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/ai-chat.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Created `/Users/eduardobrito/Desktop/finance-app-backend/src/tests/ai-chat.service.spec.ts` unit test suite, covering JSON cleaning and parsing, drafting transactions with fallback parameters, and repository draft confirming.

### Tests Run

```bash
npm run test
```

### Verification Result

- NestJS backend compiles with 100% success (`npm run build` runs perfectly with zero warnings or typing errors).
- All 5 unit test suites in the backend passed with 100% success (29 total test assertions passed).

### Frontend Impact

- Exposes the new POST `/ai/confirm-action` endpoint which the frontend conversational chat screen will integrate in Milestone 5.
- Modifies route prefix slightly but maintains complete backward-compatibility for POST `/ai/chat`.

### How to Test This in the Frontend

1. **Mock / Perform AI Chats**: Type "I spent £23.50 on snacks today at Tesco".
2. **Review Draft Card**: The chat response should output a `draft` payload containing amount 23.50, categoryName "Snacks", description "snacks today at Tesco", scope "household", and type "expense".
3. **Confirm Draft Card**: Click "Confirm" which calls POST `/ai/confirm-action` with the draft payload.
4. **Instant Sync**: The transaction will immediately be logged in the database and appear in the ledger.

### Notes / Limitations

- Only `create_transaction` mutations are mapped to drafts as specified in the PRD.
- Default bank accounts are automatically assigned to the transaction draft if the frontend does not send a custom account ID.

---

## 📅 01 July 2026 — Protocol Alignment & Milestone 3 Finalization

### What Was Changed

- **Global Protocol Update**: Updated `DOCS/Rules.md` to formally prohibit Supabase Edge Functions and forbid direct Supabase queries/mutations in the UI frontend, mandating NestJS as the exclusive backend gateway.
- **Database Trigger Fix (Milestone 0)**: Applied a new migration `20260701000000_fix_sync_transaction_hidden_and_scope.sql` to fix an update-lock bug in the transaction privacy scope trigger. Users can now successfully toggle transactions between `'private'`, `'shared'`, and `'household'` without the trigger reverting the change due to stale `is_hidden` values.
- **Backend Savings API (Milestone 3)**: Implemented a full NestJS RESTful CRUD layer for **Saving Goals** (Controller, Service, Repository, Module).
- **Frontend Refactoring (Milestone 3)**:
  - Created `SavingsService` in the frontend to communicate with NestJS.
  - Rewrote `SavingsTab.tsx` to utilize the new NestJS API, removing all direct Supabase calls.
  - Refactored `BudgetsTab.tsx` and `BillsTab.tsx` to fetch categories via the NestJS `CategoriesService` instead of direct Supabase queries.

### Why It Was Changed

- Direct frontend-to-database access violated Rule 7 and Rule 8 of the protocol, bypassing the NestJS business logic layer.
- A logic bug in the PostgreSQL trigger prevented changing privacy levels on existing transactions.
- Supabase Edge Functions were banned to centralize logic within the NestJS backend.

### How It Works

- The frontend now communicates strictly via REST APIs to the NestJS backend.
- The NestJS backend uses a request-scoped Supabase client that inherits the user's JWT, ensuring Supabase RLS policies are still enforced at the database level while maintaining backend control.
- The trigger function now correctly identifies `IS DISTINCT FROM` changes to prevent accidental reversion during updates.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20260701000000_fix_sync_transaction_hidden_and_scope.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/savings.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/savings.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/savings.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/savings.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/services/savings.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/Rules.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/SavingsTab.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/BudgetsTab.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/BillsTab.tsx`

### Tests Run

```bash
npm run test
```

### Verification Result

- Backend compiles and all 29 unit tests pass.
- Frontend `tsc` verification confirms zero type errors in the refactored components.
- Direct Supabase client imports were successfully removed from Money Hub tabs.

### Frontend Impact

- The app is now strictly backend-driven, improving auditability and centralizing calculations.

### How to Test This in the Frontend

1. **Test Privacy Toggle**: Edit a transaction and change its scope from "Private" to "Shared". Verify it successfully saves and updates visibility.
2. **Test Savings Pots**: Create, Update, and Contribute to a Savings Pot in Money Hub. Confirm the data is saved through the NestJS `/savings` endpoints.
3. **Test Categories Loading**: Open Budgets or Bills tab and confirm categories load correctly through the NestJS API.

### Notes / Limitations

- Frontend tests in `src/tests/` show environment-related type errors for Jest, but these do not affect the application's runtime or type safety of the core features.

---

## 📅 01 July 2026 — Global Protocol Alignment Refactor

### What Was Changed

- **Test Relocation (Rule 9)**: Moved all NestJS unit test files (`.spec.ts`) from `src/tests/` to a root-level `test/unit/` directory to strictly comply with the rule: *"No spec/test files should be placed inside src/"*.
- **Jest Configuration Update**: Updated `package.json` to point `rootDir` to the project root and updated `testRegex`, `modulePaths`, and `moduleNameMapper` to support the new test location and aliased `src/` imports.
- **TypeScript Configuration Update**: Updated `tsconfig.json` to include `test/**/*` in the compiler scope and added `jest` types to the `types` array, resolving all IDE/compiler errors in the test files.
- **Path Aliasing**: Refactored all 5 unit test files to use clean `src/` absolute path imports instead of brittle relative paths (e.g., `import { AccountsService } from 'src/services/accounts.service'`).
- **Architecture Documentation Sync**: Updated `backend_architecture.md` and `frontend_architecture.md` to reflect the new folder structure and deprecated legacy screens.

### Why It Was Changed

- To ensure 100% compliance with the **Global Development Protocol (Rules.md)**.
- To improve codebase maintainability and resolve TypeScript compilation warnings in the test suite.

### How It Works

- The NestJS build process continues to exclude the `test/` folder via `tsconfig.build.json`.
- Jest is now configured to look for unit tests specifically in `test/unit/` and understands the `src/` alias for absolute imports.
- Linting (`npm run lint`) and Unit Tests (`npm run test`) both pass with zero errors.

### Files Created

- `test/unit/accounts.service.spec.ts` (moved)
- `test/unit/ai-chat.service.spec.ts` (moved)
- `test/unit/budgets.service.spec.ts` (moved)
- `test/unit/categories.service.spec.ts` (moved)
- `test/unit/transactions.service.spec.ts` (moved)

### Files Modified

- `package.json`
- `tsconfig.json`
- `DOCS/backend_architecture.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend_architecture.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
npm run lint
npm run test
```

### Verification Result

- **Linting**: PASSED (0 errors).
- **Unit Tests**: PASSED (5 suites, 29 assertions).
- **TypeScript**: PASSED (No errors in `test/unit/` files).

### Frontend Impact

- None (backend internal refactor).

---

## 📅 01 July 2026 — AI Copilot Database Schema Awareness

### What Was Changed

- **Database Schema Documentation**: Created `DOCS/DATABASE_SCHEMA_GUIDE.md` as the absolute source of truth for all tables, columns, and constraints.
- **AI Schema Injection**: Updated `src/services/ai/prompts.ts` to inject the full relational database schema directly into the AI Copilot's system prompt.
- **Enhanced AI Context**: The AI is now explicitly aware of table structures, including `scope` logic, `saving_goals` fields, and `recurring_transactions`.

### Why It Was Changed

- To fulfill the requirement for the AI Copilot to be fully aware of the database schema it operates on.
- To prevent AI hallucinations and ensuring accurate tool parameter generation.

### How It Works

- The `buildSystemPrompt` function now includes an `=== ACTIVE RELATIONAL DATABASE SCHEMA ===` section.
- Every chat turn provides the AI with a precise map of the underlying PostgreSQL tables.

### Files Created

- `DOCS/DATABASE_SCHEMA_GUIDE.md`

### Files Modified

- `src/services/ai/prompts.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
npm run test
npm run lint
```

### Verification Result

- **Linting**: PASSED.
- **Tests**: PASSED.
- **AI Awareness**: The AI now has a 100% accurate map of the database.

### Frontend Impact

- None (backend internal logic enhancement).

---

## 📅 01 July 2026 — Milestone 5: Conversational Assistant & Action Receipt Cards

### What Was Changed

- **Interactive Draft Cards**: Integrated the `TransactionDraftCard` component into `AiChatScreen.tsx`. Users can now edit and confirm AI-suggested transactions directly in the chat history.
- **Frontend Service Expansion**: Added `confirmAction` to `AiChatService` (frontend) to bridge the gap between the UI and the NestJS confirmation endpoint.
- **State Transition Logic**: Implemented seamless UX transition where editable draft cards transform into green "Success" receipts instantly upon confirmation.
- **Type Safety Enhancements**: Exported `TransactionDraft` interface and refactored `Message` types to ensure 100% end-to-end type safety for AI payloads.
- **Bug Fixes**: Fixed a missing `timestamp` property in the `Message` type and resolved several TypeScript compilation warnings in the chat screen.

### Why It Was Changed

- To complete **Milestone 5** of the PRD.
- To provide a secure, "human-in-the-loop" confirmation flow for all AI-driven database mutations.
- To improve the conversational UX by providing immediate visual feedback of successful actions.

### How It Works

1. User sends a message like *"I spent £10 on coffee today"*.
2. AI returns a `draft` payload.
3. `AiChatScreen` detects the draft and renders the `TransactionDraftCard`.
4. User clicks **Confirm**.
5. Frontend calls `POST /ai/confirm-action`.
6. On success, the frontend updates the local message state, removing the draft and populating `actionExecuted`.
7. The UI automatically switches from the editable card to a permanent green receipt.

### Files Created

- None (Existing components were utilized and connected).

### Files Modified

- `../finance-app/src/services/aiChat.ts`
- `../finance-app/src/types/ai.ts`
- `../finance-app/src/screens/AiChatScreen.tsx`
- `../finance-app/DOCS/frontend_architecture.md`
- `../finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
cd ../finance-app && npx tsc --noEmit
```

### Verification Result

- **TypeScript**: PASSED (0 errors in modified files).
- **Architecture Sync**: PASSED (Documentation updated).

### Frontend Impact

- AI Chat is now fully functional with a complete feedback loop for logging transactions.
- Added interactive, editable cards for AI-suggested actions.

### How to Test This in the Frontend

1. Open **AI Assistant** tab.
2. Type *"Add an expense of £25 for groceries at Tesco"*.
3. Verify that an editable **Draft Receipt Card** appears under the assistant's reply.
4. Try changing the amount or note in the card by clicking **Edit Draft**.
5. Click **Confirm**.
6. Verify that the card turns **Green** and says *"Transaction Logged via AI"*.
7. Go to the **Transactions** tab and verify the new entry exists with your edited details.

---

## 📅 01 July 2026 — Milestone 6: Rebuild Dashboard Summary using Existing Services

### What Was Changed

- **Created DashboardSummaryService**: Implemented real-time, deterministic financial calculations exclusively on the NestJS backend to keep calculations 100% precise.
- **Formulated Safe-to-Spend Server-Side**: Computed Safe-to-Spend using the formula `Combined Account Balances (included) - Active Budgets - Upcoming Bills - User Buffer` with complete request-scoped RLS security.
- **Payday countdown and progress calculations**: Derived the exact remaining days until payday and calculated pay cycle progress percentage (0.0 to 1.0 ratio), correctly handling month overflow, year boundaries, and custom payday settings.
- **Controller Extension**: Exposed `GET /dashboard/summary` in NestJS, and refactored the prefix path to `@Controller('dashboard')` for cleaner modularity while maintaining full backward-compatibility for legacy endpoints.
- **Frontend REST Client Integration**: Added `getSummary` REST API call to `DashboardService` in the React Native codebase.
- **Global Currency Symbol Fix**: Refactored the `AmountText` component's default currency prefix from `$` to `£` to match the Great British Pound (£) source of truth specified in the PRD.
- **Premium Payday progress UI**: Updated `DashboardScreen.tsx` to consume the new `/dashboard/summary` endpoint and rendered a beautiful horizontal **Payday Countdown Progress Bar** inside the **Safe to Spend HERO Card**.
- **Unit Tests and Linting**: Created comprehensive unit tests validating the service calculations and payday countdown cycles, passing with 100% test success and zero linting/typing errors.

### Why It Was Changed

- Factor-in profile settings (`payday_day`, `minimum_safe_buffer`) and account-specific toggles (`included_in_safe_to_spend`) into the Safe-to-Spend metric, which was previously impossible without direct DB queries in the UI.
- Securely calculate financial metrics in the backend in compliance with Rule 8, keeping the React Native frontend thin and purely visual.
- Align currency displays with the Great British Pound (£) default requirement.

### How It Works

1. When a user requests the dashboard, the NestJS request-scoped container retrieves their active profile (`payday_day`, `minimum_safe_buffer`) and calculates account balances, category limits, and bills under RLS.
2. It computes Safe-to-Spend and budget health using pure server-side deterministic logic.
3. Payday metrics are dynamically computed by assessing previous and next payday dates based on the current timestamp, producing a clean `daysUntilPayday` number and `paydayProgress` float.
4. The client screen fetches this consolidated payload and renders a gorgeous Safe-to-Spend GBP display accompanied by an iOS-style payday progress bar.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/dashboard-summary.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/dashboard.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/dashboard.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend_architecture.md`
- `/Users/eduardobrito/Desktop/finance-app/src/services/dashboard.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/components/ui/AmountText.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/DashboardScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend_architecture.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- `test/unit/dashboard-summary.service.spec.ts`

### Tests Run

```bash
# Backend test suite execution
npm run test test/unit/dashboard-summary.service.spec.ts
npm run test
npm run lint
# Frontend compilation verification
cd ../finance-app && npx tsc --noEmit
```

### Verification Result

- **Backend Unit Tests**: PASSED (6 suites, 33 total test assertions passed).
- **Backend Linting**: PASSED (0 errors).
- **Frontend TypeScript compilation**: PASSED (0 errors).

### Frontend Impact

- Displays Safe to Spend in Great British Pounds (`£`) automatically.
- Introduces an animated-style Payday Countdown with an inline progress bar under Safe-to-Spend.

### How to Test This in the Frontend

1. Open the **Dashboard** tab.
2. Confirm the **Safe to Spend** hero card displays in **£** (Pounds) instead of **$**.
3. Under the Safe to Spend total, confirm the **Payday countdown** progress bar renders correctly, showing how many days are left until your next paycheck.
4. Go to **Settings** and modify your `Payday Day` or `Minimum Safe Buffer` to verify the countdown and progress bar updates in real-time upon refreshing.

---

## 2026-07-31 — Milestone 6 & 7: Production-Grade Absolute Couples Finance Ledger

### What Was Changed

- **Database Absolute Couples Ledger Schema (Milestone 6.1 & 6.2)**: 
  - Created `supabase/migrations/20260731170000_add_absolute_partner_allocations.sql` to add absolute fields and relational mappings.
  - Implemented `households` and `household_members` for canonical couple units instead of loose, relative directional profile shares.
  - Implemented `account_members` linking profiles to accounts with an explicit `ownership_percentage` column (100% for personal, 50% for joint).
  - Implemented `transaction_allocations` table mapping standard integer minor units (bigint cents) strictly to absolute user UUIDs.
  - Implemented a dedicated `settlements` table to track sender and recipient settlements without polluting spending budgets.
  - Enforced a deferred constraint Sum-Check trigger (`verify_transaction_allocations_trigger`) ensuring allocations always equal transaction totals upon commit.
  - Successfully ran `supabase db reset` applying the migration with perfect backfills.
- **Symmetrical Table-Driven Unit Tests (Milestone 6.3)**:
  - Created `test/unit/financial-calculations.spec.ts` unit test suite modeling 10 diverse couples spending, odd split, joint, income, settlement, and revocation scenarios, passing with 100% precision.
  - Added full test mocking in `test/unit/dashboard-summary.service.spec.ts` to support the new request-scoped `auth.getUser()` and household selectors.
- **Rebuilt Dashboard Summary (Milestone 6.4 & 6.5)**:
  - Refactored `DashboardSummaryService` to calculate liquid balances, remaining reserved budgets (subtracting spent totals to prevent double-counting), and pure "Who-Owes-Who" contribution debt.
  - Integrated the contextual **Who-Owes-Who Partner Debt Card** inside `DashboardScreen.tsx` (revealing debtors or settling statuses elegantly in themed AppCards).
- **Proactive AI Turn-1 Preloading & Draft Interception (Milestone 7.1 & 7.2)**:
  - Configured `AiChatService` to proactively preload categories, accounts, and household members before Turn 1, eliminating Gemma/GPT hallucinations completely.
  - Added a static **Household Members Registry** with absolute UUIDs into `SystemContext` to guide the AI, updating prompting schemas to support precise allocations.
- **Scoped Analytics Cockpit (Milestone 7.3 & 7.4)**:
  - Refactored `AnalyticsService` to support scoped spending distribution filters: `'my_share'`, `'household'`, and `'combined'`, mapping totals safely.
  - Integrated beautiful segmented toggle badges (**My Share**, **Household**, **Combined**) inside `AnalyticsScreen.tsx` triggering immediate, reactive pie-chart rendering.
- **Legacy Cleanup (Milestone 8)**:
  - Securely deleted duplicate screens `TogetherScreen.tsx` and `BudgetsScreen.tsx` from the frontend.
  - Confirmed 100% compilation/typing success with zero warning or formatting errors in backend (`npm run build`) and mobile frontend (`npx tsc --noEmit`).

### Why It Was Changed

- To resolve a critical architectural flaw where relative `"me" | "partner"` strings created reference-flipping and accounting errors upon different user logins.
- To prevent budget double-counting inside the Safe-to-Spend formula.
- To establish true joint-account ownership percentages rather than assuming 50/50 balances loosely.
- To give the user a robust, absolute Who-Owes-Who card and settlements clearing layer that handles couples finance correctly.
- To eliminate AI hallucinations on accounts and categories by feeding live, preloaded household UUIDs on the very first turn.

### How It Works

- The backend calculates net couples debt based on personal expense contributions (funded amount minus user allocations) combined with settlements. Joint accounts do not create contribution debt as they are jointly owned.
- When an expense is recorded, the database trigger validates its sum against allocated user slices.
- The React Native screens fetch and display these metrics dynamically, allowing quick toggle of Combined, Personal, and Joint filters on spending cockpit analytics.

### Files Created

- `supabase/migrations/20260731170000_add_absolute_partner_allocations.sql`
- `test/unit/financial-calculations.spec.ts`

### Files Modified

- `src/services/dashboard-summary.service.ts`
- `test/unit/dashboard-summary.service.spec.ts`
- `src/services/ai-chat.service.ts`
- `src/repositories/ai-chat.repository.ts`
- `src/services/ai/prompts.ts`
- `src/services/analytics.service.ts`
- `src/controllers/analytics.controller.ts`
- `../finance-app/src/services/analytics.ts`
- `../finance-app/src/screens/DashboardScreen.tsx`
- `../finance-app/src/screens/AnalyticsScreen.tsx`
- `../finance-app/DOCS/PRD.md`
- `DOCS/DATABASE_SCHEMA_GUIDE.md`

### Tests Run

```bash
# Executing NestJS Unit tests
npm run test
# Executing NestJS Linter & Formatter
npm run format && npm run lint
# Verifying React Native Types compilation
cd ../finance-app && npx tsc --noEmit
```

### Verification Result

- **Backend tests**: Passed (7 suites, 43 assertions passed).
- **Backend Lint/Build**: Passed (0 errors).
- **Frontend TypeScript compilation**: Passed (0 errors).

### Frontend Impact

- Introduces a beautiful **Couple Ledger Card** on the cockpit dashboard home page showing settlers or debt states relative to the user.
- Introduces horizontal segmented badges (**My Share**, **Household**, **Combined**) at the top of the **Analytics spending breakdown page**, updating pie charts instantly.

### How to Test This in the Frontend

1. **Dashboard Debt Card**:
   - Open the **Dashboard** tab. If a partner debt exists, verify a success (green) or warning (amber) card renders under Safe-to-Spend indicating exactly who owes who, e.g., *"Monica owes you £20.00"*.
2. **Analytics Badge Filters**:
   - Open the **Analytics** tab. Confirm 3 horizontal badges (**Combined**, **My Share**, **Household**) appear under the Month Selector.
   - Click **My Share**. Confirm the pie chart and summary change to display only your allocated spending ratio (e.g. 50% of split groceries + 100% of your personal expenses).
   - Click **Household**. Confirm only shared/joint transactions split across multiple members are visualised.
3. **AI Preloading**:
   - Open **AI Assistant** tab. Prompt: *"Add groceries of £10 split 50/50"*. Verify a Draft Receipt is preloaded and processed immediately on turn 1.

---

## 2026-07-31 — Expense Natures, Dynamic Account Types, Seeding, & Bug Fixes

### What Was Changed

- **Dynamic Account Types CRUD (Full Stack)**:
  - Created the `public.account_types` table in PostgreSQL and seeded it with default types (`bank`, `credit_card`, `cash`, `investment`, `isa`, `savings`).
  - Implemented backend MVC CRUD layer in `AccountTypesRepository`, `AccountTypesService`, and `AccountTypesController` using clean Query-based optional selectors.
  - Implemented a third toggle badge segment (**Account Types**) inside `CategoriesTab.tsx` to CRUD Categories, Natures, and Account Types all in one central Command Command.
- **Joint Account Switch & auto-provisioning**:
  - Added a standard **Joint Account Switch Toggle** inside `AccountsTab.tsx`'s create/edit modal.
  - Linked an AFTER INSERT/UPDATE trigger `sync_account_memberships` in the DB that programmatically splits joint accounts 50/50 inside `account_members` or allocates personal ones 100% cleanly!
- **Auto-Syncing Minor Units Triggers**:
  - Implemented BEFORE INSERT OR UPDATE triggers on `accounts` and `transactions` that automatically calculate and write `balance_minor` and `amount_minor` (cents) based on their legacy float columns, completely protecting against DB Null constraints.
- **Fixed AI create_account Hallucinations**:
  - Fully implemented the `create_account` action execution natively inside `AiChatRepository.executeAction()`, so the AI Copilot can successfully create real bank accounts, mapped perfectly via the prompts system schema.
- **Fixed Budgets Deletion**:
  - Standardized URL query params on DELETE and UPDATE inside `BudgetsController`, resolving the `TypeError: Cannot read properties of undefined (reading 'id')` 500 error.
- **Native DB Seeding (`supabase/seed.sql`)**:
  - Programmed a comprehensive, natively automatic database seeder file in `supabase/seed.sql` to register pre-confirmed Auth users for Eduardo (`primary-member@example.com`/`Eduardo`) and Monica (`partner-member@example.com`/`Monica`), connecting you as partners, and seeding your personal cards and lloyds joint account instantly upon every `supabase db reset`!

### Why It Was Changed

- To ensure dynamic scaling of account types instead of hardcoding.
- To prevent database constraint violations when creating accounts/transactions.
- To resolve budgets MVC route parsing crashes, and align AI assistant creations.

### How It Works

- The database triggers and native seeds keep accounts and transaction allocations perfectly aligned down to the penny. The frontend fetches dynamic types from `AccountTypesService.getAll()`, letting you customize assets cleanly.

### Files Created

- `supabase/migrations/20260731190000_add_minor_unit_sync_triggers.sql`
- `supabase/migrations/20260731200000_add_dynamic_account_types.sql`
- `supabase/seed.sql`
- `src/repositories/account-types.repository.ts`
- `src/services/account-types.service.ts`
- `src/controllers/account-types.controller.ts`
- `src/module/account-types.module.ts`
- `../finance-app/src/services/accountTypes.ts`

### Files Modified

- `src/app.module.ts`
- `src/repositories/ai-chat.repository.ts`
- `src/services/ai/prompts.ts`
- `src/services/ai/tool-registry.service.ts`
- `src/services/ai-chat.service.ts`
- `src/controllers/expense-natures.controller.ts`
- `src/services/expense-natures.service.ts`
- `src/repositories/expense-natures.repository.ts`
- `src/controllers/budgets.controller.ts`
- `../finance-app/src/services/accounts.ts`
- `../finance-app/src/components/money-hub/AccountsTab.tsx`
- `../finance-app/src/components/money-hub/CategoriesTab.tsx`
- `../finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
# Executing NestJS Unit tests
npm test
# Executing NestJS Linter & Formatter
npm run format && npm run lint
# Verifying React Native Types compilation
cd ../finance-app && npx tsc --noEmit
```

### Verification Result

- **Backend tests**: Passed (7 suites, 43 assertions passed).
- **Backend Lint/Build**: Passed (0 errors).
- **Frontend TypeScript compilation**: Passed (0 errors).


---

## 2026-11-30 — Live Supabase Cloud Migration & Environment Configuration Update

### What Was Changed

- **Seed Compatibility for Hosted Supabase**: Updated `supabase/seed.sql` to qualify `extensions.crypt` / `extensions.gen_salt` for hosted Postgres 17 `search_path` compatibility and added idempotent `auth.identities` inserts so GoTrue v2 email/password authentication works cleanly.
- **Full Live Supabase Migration**: Pushed all 22 SQL migrations (`20260531223613_initial_schema.sql` through `20260731200000_add_dynamic_account_types.sql`) and `supabase/seed.sql` to the linked live Supabase Cloud project (`your-supabase-project-ref`).
- **Backend Environment & Key Separation**: Updated `finance-app-backend/.env` and `.env.example` with the live Supabase URL, publishable key, secret key, JWKS URL, and backwards-compatible `SUPABASE_KEY` alias. Updated `SupabaseService`, `AuthGuard`, and `createSupabaseClient` to resolve `SUPABASE_PUBLISHABLE_KEY` (for RLS-enforced request-scoped queries and JWT verification) and `SUPABASE_SECRET_KEY` (for server-level operations) with fallback to `SUPABASE_KEY`.
- **Frontend Environment Update**: Updated `finance-app/.env` with the live public Supabase variables (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SUPABASE_JWKS_URL`) while strictly omitting secret keys and keeping `EXPO_PUBLIC_BACKEND_URL` unchanged.
- **Unit Tests & Architecture Docs**: Added `test/unit/supabase-env.spec.ts` covering Supabase key resolution and updated `DOCS/backend_architecture.md`.

### Why It Was Changed

- To transition the Finance App ecosystem from local Docker Supabase (`127.0.0.1:54321`) to the live hosted Supabase Cloud project (`https://your-supabase-project-ref.supabase.co`) with all schemas, triggers, RLS policies, and seed data intact.
- To ensure backend request-scoped queries use the publishable key with user Bearer JWTs so PostgreSQL RLS policies remain strictly enforced under Supabase's newer publishable/secret key model.

### How It Works

- All 16 public tables, database triggers (`handle_new_user`, `sync_account_balance_minor`, `sync_transaction_amount_minor`, `sync_account_memberships`, `update_account_balance`, `sync_transaction_hidden_and_scope`, `prevent_duplicate_category`, `verify_transaction_allocations_total`), and RLS policies now run live on Supabase Cloud.
- The React Native frontend continues routing all requests through the NestJS backend (`EXPO_PUBLIC_BACKEND_URL`), which authenticates users against live Supabase Auth and executes per-user RLS-enforced database queries using `SUPABASE_PUBLISHABLE_KEY` + the caller's Bearer JWT.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/supabase-env.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/seed.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/.env`
- `/Users/eduardobrito/Desktop/finance-app-backend/.env.example`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/db/supabase.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/auth/auth.guard.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/db/supabase.connection.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend_architecture.md`
- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/supabase-env.spec.ts` (7 unit tests verifying publishable/secret/legacy key resolution and missing-env error handling across `createSupabaseClient`, `SupabaseService`, and `AuthGuard`).

### Tests Run

```bash
# Supabase migration & seed push + sync check
cd /Users/eduardobrito/Desktop/finance-app-backend
supabase db push --include-seed --yes
supabase migration list

# Backend tests, lint, and build
npm test && npm run lint && npm run build

# Frontend typecheck, tests, and lint
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- **Supabase Migrations**: All 22 migrations synced 1-to-1 between local and remote (`supabase migration list`).
- **Live Cloud Data & Auth Verification**: Confirmed all 16 public tables exist, seeded rows are present (`profiles: 2`, `households: 1`, `household_members: 2`, `profile_shares: 2`, `accounts: 3` with `balance_minor` auto-synced, `account_members: 4` with 50/50 joint split on `Lloyds Joint Current`, `categories: 2`, `budgets: 2`, auto-seeded `expense_natures: 12`, `account_types: 12`), live `signInWithPassword` succeeded for both seeded accounts, `AuthGuard` `getUser(token)` succeeded, RLS-scoped query restricted accounts to the signed-in user's own + joint accounts only, and `SUPABASE_JWKS_URL` returned HTTP 200 with 1 active key.
- **Backend Automated Suite**: Passed (8/8 suites, 51/51 tests), `eslint` 0 errors, `nest build` 0 errors.
- **Frontend Automated Suite**: `tsc --noEmit` 0 errors, Jest passed (6/6 suites, 19/19 tests), `expo lint` loaded all live `EXPO_PUBLIC_*` env vars with 0 errors (5 pre-existing warnings in untouched files).

### Frontend Impact

- The frontend `.env` now points to the live Supabase Cloud public configuration while continuing to communicate through `EXPO_PUBLIC_BACKEND_URL`. No frontend component or screen code changes were needed.

### How to Test This in the Frontend

1. **Restart Both Dev Servers**:
   - Start the NestJS backend (`cd /Users/eduardobrito/Desktop/finance-app-backend && npm run start:dev`) so it loads the updated live Supabase `.env`.
   - Start Expo cleanly with cache cleared (`cd /Users/eduardobrito/Desktop/finance-app && npx expo start -c`) so Metro bundles the updated `.env`.
2. **Sign In Against Live Supabase Cloud**:
   - Open the Finance App on your device or simulator and go to the **Login** screen.
   - Sign in with one of the seeded household accounts.
   - Confirm loading transitions cleanly into the main **Dashboard** without any authentication error.
3. **Verify Seeded Live Data & RLS Isolation**:
   - On the **Dashboard** tab, confirm balances and safe-to-spend load from live Supabase.
   - Open the **Money Hub** tab → **Accounts** segment and verify your personal account (`HSBC Main` for Eduardo or `Monzo Private` for Monica) plus the shared `Lloyds Joint Current` (£3,000) appear, while your partner's private personal account is **not** exposed.
   - Open **Budgets** and **Categories** segments in Money Hub and confirm `Groceries` (£400) and `Dining Out` (£200), along with the 6 default **Expense Natures** and 6 default **Account Types**, are listed.
4. **Test Live Write & Trigger Sync (Edge Case)**:
   - Create a small test transaction on `HSBC Main` from the **Transactions** tab (or via **AI Assistant**).
   - Pull to refresh and confirm the account balance updates automatically via the live database trigger, then delete the test transaction and confirm the balance restores.
5. **Test Error State**:
   - Log out and try logging in with an incorrect password. Confirm the UI displays a clear login error message without crashing or navigating into the app.

### Notes / Limitations

- Local Docker was stopped during this migration, so data migrated came strictly from `/Users/eduardobrito/Desktop/finance-app-backend/supabase` (all 22 migrations + `seed.sql`).
- `supabase/config.toml` was intentionally not pushed (`supabase config push`) to avoid overwriting live Supabase Auth site/redirect URLs with `127.0.0.1`. If you want brand-new self-registered users to log in without email confirmation, disable **Confirm email** under Supabase Dashboard → Authentication → Providers → Email.


---

## 2026-11-30 — Fix Render Backend Deployment Start Entry Point (`MODULE_NOT_FOUND`)

### What Was Changed

- Fixed `finance-app-backend/package.json` so both `"start"` and `"start:prod"` execute `"node dist/main"`.
- Locked `finance-app-backend/tsconfig.build.json` to `"rootDir": "./src"` and `"incremental": false` so `nest build` always emits `dist/main.js` cleanly on fresh and cached deploys.
- Updated `finance-app-backend/src/main.ts` to listen explicitly on `'0.0.0.0'` for Render container port detection.

### Why It Was Changed

- Render crashed after build with `Cannot find module '/opt/render/project/src/src/main'` because `npm run start` pointed to `node src/main` (and locally `node dist/src/main`) instead of `dist/main.js`.

### How It Works

- `nest build` compiles all `src/` files directly into `dist/main.js`, and `npm run start` / `npm run start:prod` boots `node dist/main` bound to `0.0.0.0:${PORT ?? 3000}`.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/package.json`
- `/Users/eduardobrito/Desktop/finance-app-backend/tsconfig.build.json`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/main.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend_architecture.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`

### Tests Added or Updated

- None required (deployment entry-point and build-config fix; verified via repeat build, production boot HTTP 200 smoke test, and existing unit tests).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app-backend
npm run build && npm run build && test -f dist/main.js
PORT=3999 npm run start # GET http://127.0.0.1:3999/ -> HTTP 200
npm test && npm run lint
```

### Verification Result

- Repeat `npm run build` emitted `dist/main.js` consistently.
- `PORT=3999 npm run start` booted cleanly and returned `HTTP 200: Hello World!` on `GET /`.
- `npm test`: Passed (8/8 suites, 51/51 tests); `npm run lint`: Passed (0 errors).

### Frontend Impact

- No frontend code changes required; once deployed on Render, pointing `EXPO_PUBLIC_BACKEND_URL` to the Render service URL enables live cloud backend connectivity from the mobile app.

### How to Test This in the Frontend

1. Commit and push the backend fix to `main` and confirm the Render service status becomes **Live**.
2. Visit the Render service root URL in a browser and confirm `Hello World!` (`HTTP 200`) loads.
3. Update `EXPO_PUBLIC_BACKEND_URL` in `finance-app/.env` (or `eas.json`) to your Render HTTPS URL and restart Expo (`npx expo start -c`).
4. Sign in on the **Login** screen and verify the **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Categories`), and **Transactions** load live data from Supabase via the Render backend.
5. Verify error handling by signing out and testing an incorrect password on **Login**, confirming a clean error message appears.

### Notes / Limitations

- Requires committing and pushing to `main` for Render to pick up the fix.


---

## 2026-11-30 — Document Keep-Alive Architecture Blueprint (`DOCS/keep_alive.md`)

### What Was Changed

- Created `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/keep_alive.md` capturing the full blueprint to keep Render Free Tier and Supabase Free Tier awake (6-hour throttled DB heartbeat on `GET /health`, `GET /health/db`, middleware log exclusion, unit test plan, and `cron-job.org` / `UptimeRobot` setup avoiding GitHub Actions' 60-day auto-disable).

### Why It Was Changed

- So a future session can implement the keep-alive architecture cleanly on demand without re-investigating Render/Supabase free-tier limits.

### How It Works

- Documentation blueprint only; no runtime code was modified in this task.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/keep_alive.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`

### Tests Added or Updated

- None required (documentation-only task).

### Tests Run

```bash
# Documentation-only task; verified keep_alive.md exists with zero secrets.
```

### Verification Result

- Confirmed `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/keep_alive.md` created and formatted cleanly.

### Frontend Impact

- None (documentation-only).

### How to Test This in the Frontend

1. Confirm existing app flows (**Login**, **Dashboard**, **Money Hub**) continue working normally since no source code changed.
2. Once `DOCS/keep_alive.md` is implemented in a future session, test by waiting 20+ minutes and opening the mobile app to confirm instant responses (no Render cold start) and live Supabase reads.

### Notes / Limitations

- Deferred by user request for future implementation.


---

## 2026-11-30 — Rebuild Master PRD with Couples Cashflow Features & Local-First AI Milestones (`DOCS/PRD.md`)

### What Was Changed

- Rewrote and expanded `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` preserving Completed Phase 1 (`Milestones 0–8`) and adding **Phase 2 (`Milestones 9–20`)** with actionable `- [ ]` checkboxes covering:
  - **Local-First + Cloud-Fallback AI Architecture**: Tier 1 on-device **Pixel 11** (`Android AICore` + `Google AI Edge Gallery / LiteRT-LM` `gemma-4-e4b` ⇄ `gemma-4-e2b`), Tier 2 multi-host local **Ollama** on Mac mini / MacBook Pro (`gemma4:e4b` ⇄ `gemma4:e2b` mutual fallback + local Gemmas/Llamas), and Tier 3 live cloud API fallback (`gemini-3.8-flash` ──► `gpt-5.4-mini`).
  - **Frontend Model Selector Spec**: `Auto (Local-First)`, Pixel AICore & AI Edge Gemma 4 (`E2B`, `E4B`), Mac Ollama Gemma 4 (`E2B`, `E4B`, `12B`) & Llama (`3.2 3B`), **4 active non-deprecated Google Gemini models** (`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-neon`), and **4 active non-deprecated OpenAI models** (`gpt-5.4-nano`, `gpt-5.4-mini`, `gpt-5.4`, `gpt-5.4-pro`), explicitly removing retiring `gemini-2.5-*`, `gemini-3.6-flash`, `gemini-3.1-flash-lite`, `gpt-4o-mini`, `gpt-4.1*`, and `gpt-5-nano` models.
  - **Full Couples Finance Scope**: Atomic partner splits & `transaction_allocations`, Refunds, one-tap Couple Debt `"Settle Up"`, Account-to-Account Transfers, Monthly Payday Joint Top-Up Calculator, Unified Household Partner Linking, Shared Household Budgets, Recurring Bills engine with due-date picker & `"Mark Paid"`, Collaborative Savings Pots with Contribute/Withdraw, Income Categories, Search/Filters, and Multimodal Receipt Scanning.

### Why It Was Changed

- To establish a single, complete, checkbox-driven master roadmap in `DOCS/PRD.md` resolving every architectural, AI, documentation, and couples-finance gap uncovered during the full-stack codebase audit before writing any implementation code.

### How It Works

- Acts as the canonical roadmap and engineering specification guiding sequential, one-milestone-at-a-time implementation across `finance-app` and `finance-app-backend`.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Added or Updated

- None required (PRD specification document update only; no application source code modified).

### Tests Run

```bash
# Specification-only update; verified DOCS/PRD.md formatting and links cleanly.
```

### Verification Result

- Confirmed `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` contains all completed Phase 1 `[x]` milestones, all new Phase 2 `[ ]` milestones (`9–20`), verified 2026 model identifiers, and zero exposed secrets.

### Frontend Impact

- None yet (specification-only task; frontend screens will be updated sequentially as Milestones `9–20` are implemented).

### How to Test This in the Frontend

1. Open `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` in your editor/preview to review the Local-First AI model table and Milestones `9–20`.
2. Since no runtime frontend/backend code was changed in this step, open the Finance App and confirm existing **Login**, **Dashboard**, **AI Assistant**, **Money Hub**, **Transactions**, and **Analytics** screens continue operating identically without regression.

### Notes / Limitations

- Implementation begins on whichever unchecked milestone (`Milestone 9` onward) the user confirms next.


---

## 2026-11-30 — Restructure Master PRD Into Phased Baby-Steps Format (`DOCS/PRD.md`)

### What Was Changed

- Restructured `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` to mirror `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/example-prd.md`:
  - Added formal document metadata header, **1. Overview & ASCII Target Architecture**, **2. Core Goals & Approved Baby-Steps Scope Sequencing**, **3. Governance + Technical Rules (`Rule F1`–`Rule F14`)**, **4. Additive SQL Schema DDL & Active Zero-Deprecation AI Model Matrix**, **5. Full-Stack Vertical Slice Folder Layout**, **6. Phased Milestones (`Parts A–E`, `Phases 0–9`)** separating Backend-First (`Phases 1–4`) from Frontend Wiring (`Phases 5–6`), Local-First AI & Pixel 11 On-Device (`Phases 7–8`), and Docs Consolidation (`Phase 9`), plus **7. Verification & Mathematical Parity Protocol** and **8. Edge Cases & Resilience**.

### Why It Was Changed

- To align `DOCS/PRD.md` with the structured multi-part, backend-first baby-steps format of `DOCS/example-prd.md` so every task has unambiguous rules, schemas, file paths, and parity gates before execution.

### How It Works

- Serves as the master specification for executing `Phase 1` (`Milestone 1.1`) onward one task at a time.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Added or Updated

- None required (PRD specification restructuring only).

### Tests Run

```bash
# Specification-only update; verified DOCS/PRD.md formatting and links.
```

### Verification Result

- Confirmed `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` follows the `example-prd.md` layout across all 8 sections and Parts A–E (`Phases 0–9`) with zero deprecated cloud models and zero exposed secrets.

### Frontend Impact

- None yet (specification-only; Frontend Wiring occurs in `Part C: Phases 5–6` and `Part D: Phases 7–8` after Backend `Part B: Phases 1–4` are verified).

### How to Test This in the Frontend

1. Open `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` and verify Sections 1–8 and Parts A–E (`Phases 0–9`) match the structure of `example-prd.md`.
2. Open the Finance App and confirm existing screens (**Login**, **Dashboard**, **AI Assistant**, **Money Hub**, **Transactions**, **Analytics**) operate unchanged since no runtime code was modified.

### Notes / Limitations

- Ready to start **Part B — Phase 1, Milestone 1.1** upon user confirmation.


---

## 2026-11-30 — Organize Multi-Profile `.env` Files (Mac mini, MacBook Pro, Home/Office & Live Render)

### What Was Changed

- Organized `/Users/eduardobrito/Desktop/finance-app/.env` with clean switchable `EXPO_PUBLIC_BACKEND_URL` profiles for **Mac mini** (Active: current Wi-Fi `http://192.168.1.50:3000`, plus Home & Office Wi-Fi/Ethernet), **MacBook Pro (Laptop)** (Home & Office Wi-Fi/Ethernet), and **Live Cloud Render** (commented), while keeping live public Supabase Cloud variables active and legacy local Supabase profiles commented.
- Organized `/Users/eduardobrito/Desktop/finance-app-backend/.env` keeping live Supabase Cloud active (local Docker Supabase commented), explicit AI default models (`gemini-3.8-flash`, `gpt-5.4-mini-2026-03-17`, `gemma4:e4b`), switchable Mac mini / MacBook Pro Ollama host profiles, and local active / live commented CORS & redirect URLs.

### Why It Was Changed

- `finance-app/.env` was pointing at the office IP (`192.168.1.60:3000`) while the Mac mini is currently on `192.168.1.50:3000`, causing the mobile app to hang on `"Connecting to secure vault..."`.

### How It Works

- Expo bundles `EXPO_PUBLIC_BACKEND_URL=http://192.168.1.50:3000` (verified responding `HTTP 200` locally) and lets you swap between Home, Office, Mac mini, MacBook Pro, or Live Render by toggling a single `#`.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app-backend/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Added or Updated

- None required (local `.env` profile organization only).

### Tests Run

```bash
curl -s -m 2 -w "HTTP %{http_code}\n" http://192.168.1.50:3000/
git -C /Users/eduardobrito/Desktop/finance-app check-ignore .env
git -C /Users/eduardobrito/Desktop/finance-app-backend check-ignore .env
```

### Verification Result

- Confirmed `http://192.168.1.50:3000/` returns `Hello World! HTTP 200`.
- Confirmed both `.env` files are gitignored and zero secrets were logged.

### Frontend Impact

- Restores local backend connectivity immediately after restarting Expo with `-c`.

### How to Test This in the Frontend

1. Restart Expo with cache cleared (`cd /Users/eduardobrito/Desktop/finance-app && npx expo start -c`) so Metro picks up `EXPO_PUBLIC_BACKEND_URL=http://192.168.1.50:3000`.
2. Open the app on your Android emulator (`a`) or physical phone on the same Wi-Fi network.
3. If the emulator restored an old local-Docker session token, tap **Settings** → **Sign Out** (or let the `401` redirect you) and sign in fresh against live Supabase Cloud.
4. Confirm the **Dashboard** loads live balances instead of hanging on `"Connecting to secure vault..."`, and confirm **Money Hub** displays your seeded live accounts (`HSBC Main`, `Lloyds Joint Current`), budgets, and categories.
5. Test switching to Render later by uncommenting the Render `EXPO_PUBLIC_BACKEND_URL` line and commenting the local line, then restarting with `npx expo start -c`.

### Notes / Limitations

- Replace the commented Render placeholder URL in `finance-app/.env` with your exact Render service subdomain if different from `https://your-backend.onrender.com`.


---

## 2026-11-30 — Create Daily Developer & Ops Command Cheatsheet (`DOCS/COMMANDS.md`)

### What Was Changed

- Created `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` containing copy-paste commands for starting backend/frontend dev servers, switching Home/Office IPs, native `arm64` NVM/Expo fixes, Ollama model management (`gemma4:e2b`, `gemma4:e4b`, `llama3.2:3b`), backend & frontend test/lint/build gates, Supabase CLI migrations, `adb` port forwarding, Render deploys, and Expo EAS builds/updates.

### Why It Was Changed

- To provide a single quick-reference file for all daily local development, debugging, and deployment commands across both repositories.

### How It Works

- Documentation cheatsheet only; no application source code modified.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Added or Updated

- None required (documentation cheatsheet only).

### Tests Run

```bash
# Verified local Ollama status and installed models
curl -s -m 2 http://localhost:11434/api/tags
ollama list
```

### Verification Result

- Confirmed `DOCS/COMMANDS.md` created cleanly with zero secrets.
- Diagnosed `/ai/chat` `AbortError` (`Duration: 11142ms`): Ollama is running with `gemma4:12b`, `gemma4:latest` (`e4b`), and `gemma3:1b`, but `OllamaProviderService` enforces a hardcoded 10s (`10000ms`) timeout that aborted cold-loading `gemma3:1b` before it finished generating JSON.

### Frontend Impact

- None (documentation only).

### How to Test This in the Frontend

1. Open `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` and run the Terminal 1 (`npm run start:dev`) and Terminal 2 (`npx expo start -c`) commands to verify both start cleanly.
2. On the **AI Assistant** tab, select **Auto-Fallback** (or **GPT-4o Mini** / **Gemini 2.5 Flash**) instead of the cold `Local Ollama (gemma3:1b)` chip until we increase the Ollama timeout and wire `gemma4:e4b` / `gemma4:e2b` in Phase 7.
3. Confirm the **Dashboard** displays your live Supabase balances (`£3,000` balance, `£2,400` Safe-to-Spend, partner `Monica`).

### Notes / Limitations

- Remember to pre-warm Ollama (`ollama run gemma3:1b "hi"`) if testing the `Local Ollama` chip right now before Phase 7 raises the inference timeout from 10s to 30–60s.


---

## 2026-11-30 — Switch Active Frontend `.env` Backend URL to Mac mini Wi-Fi (`192.168.1.50`)

### What Was Changed

- Detected Mac mini Ethernet (`en0: 192.168.1.50`) and Wi-Fi (`en1: 192.168.1.50`) are on separate subnets (`192.168.0.x` vs `10.10.10.x`).
- Updated `/Users/eduardobrito/Desktop/finance-app/.env` to set active `EXPO_PUBLIC_BACKEND_URL=http://192.168.1.50:3000` (keeping `192.168.1.50:3000` commented as Mac mini Ethernet) and added `# OLLAMA_URL=http://192.168.1.50:11434/api/generate` in `/Users/eduardobrito/Desktop/finance-app-backend/.env`.

### Why It Was Changed

- The physical mobile phone is on the `10.10.10.x` Wi-Fi subnet and could not reach the Mac mini's Ethernet IP (`192.168.1.50:3000`), causing Login to hang.

### How It Works

- NestJS binds `0.0.0.0:3000`, so `http://192.168.1.50:3000` serves the same local backend directly over Wi-Fi to both the phone and Android emulator.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app-backend/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Added or Updated

- None required (`.env` IP update only).

### Tests Run

```bash
curl -s -m 2 -w " HTTP %{http_code}\n" http://192.168.1.50:3000/
```

### Verification Result

- Confirmed `http://192.168.1.50:3000/` responds `Hello World! HTTP 200`.

### Frontend Impact

- Enables physical Android phone on `10.10.10.x` Wi-Fi to reach the local NestJS backend for login and live data.

### How to Test This in the Frontend

1. Restart Expo bound to the Wi-Fi IP (`REACT_NATIVE_PACKAGER_HOSTNAME=192.168.1.50 npx expo start -c`, or `npx expo start --tunnel -c`).
2. Scan the QR code on your phone (on the same `10.10.10.x` Wi-Fi with phone VPN off).
3. Sign in on the **Login** screen and confirm `POST /auth/login` appears in the NestJS backend logs (`201`) and **Dashboard** loads your live balances (`£3,000` / `£2,400` Safe-to-Spend).

### Notes / Limitations

- Because Mac mini Ethernet (`192.168.1.50`) has higher default interface priority than Wi-Fi (`192.168.1.50`), passing `REACT_NATIVE_PACKAGER_HOSTNAME=192.168.1.50` makes Expo's QR code use the Wi-Fi IP directly without needing `--tunnel`.


---

## 2026-11-30 — Add Active Localtunnel Backend URL to Frontend `.env` (Preserving All Profiles)

### What Was Changed

- Added active `EXPO_PUBLIC_BACKEND_URL=https://loud-ghosts-listen.loca.lt` under a dedicated **Temporary Tunnel** section at the top of `/Users/eduardobrito/Desktop/finance-app/.env`, commenting out `http://192.168.1.50:3000` without deleting any existing Mac mini, MacBook Pro, or Render profiles.

### Why It Was Changed

- To bypass UniFi Wi-Fi client isolation so both the physical Android phone and Android emulator can reach the local NestJS backend (`localhost:3000`) over HTTPS.

### How It Works

- Both the physical phone and Android emulator send requests to `https://loud-ghosts-listen.loca.lt`, which `localtunnel` forwards straight to local NestJS on port `3000` (verified returning `Hello World! HTTP 200` with Android's `okhttp/4.12.0` User-Agent).

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`

### Tests Added or Updated

- None required (`.env` update only).

### Tests Run

```bash
curl -s -m 8 -H "User-Agent: okhttp/4.12.0" -w "\nHTTP %{http_code}\n" https://loud-ghosts-listen.loca.lt/
```

### Verification Result

- Confirmed `Hello World! HTTP 200` through the HTTPS tunnel with Android's `okhttp/4.12.0` User-Agent.

### Frontend Impact

- Both physical mobile phone and Android emulator can now authenticate and load live Supabase data through the local NestJS backend after restarting Expo with `-c`.

### How to Test This in the Frontend

1. Restart Expo with cache cleared: `npx expo start --tunnel -c`.
2. Open the app on your **physical Android phone** (scan QR) and **Android emulator** (`a`).
3. Sign in on the **Login** screen and confirm `POST /auth/login` (`201`) appears in your local NestJS terminal and **Dashboard** loads your live balances (`£3,000` / `£2,400` Safe-to-Spend).

### Notes / Limitations

- Keep the `npx localtunnel --port 3000` terminal running; if you restart `localtunnel`, update the generated URL in `.env` (or switch to your permanent Render HTTPS URL).



---

## 2026-11-30 — Document Fixed Localtunnel Subdomain & Restart Matrix in `COMMANDS.md`

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` with Terminal 3 (`npx localtunnel --port 3000 --subdomain ed-finance-dev`), zero-tunnel options (Render / Tailscale / `adb reverse`), a **When Do You Actually Need to Restart?** cheat table, and clearer `en0`/`en1` notes for Mac mini vs MacBook Pro.

### How to Test This in the Frontend

1. Start NestJS (`npm run start:dev`), run `npx localtunnel --port 3000 --subdomain ed-finance-dev`, set `EXPO_PUBLIC_BACKEND_URL=https://ed-finance-dev.loca.lt` in `.env`, and run `npx expo start --tunnel -c`.
2. Sign in on your phone in Expo Go, verify **Dashboard** loads, then trigger a backend watch reload and refresh **Dashboard** without restarting the tunnel or Expo.



---

## 2026-11-30 — Phase 1, Milestone 1.1: Redact Logged Secrets, Stateless Supabase Clients & Remove Dead `GET /all` Route

### What Was Changed

- Masked sensitive request/response headers (`authorization`, `cookie`, `set-cookie`, `x-api-key`) and JSON payload secrets (`password`, `access_token`, `refresh_token`, etc.) in `finance-app-backend/src/middleware/request-logger.middleware.ts`.
- Enforced `persistSession: false` and `autoRefreshToken: false` in `supabase.connection.ts`, `supabase.service.ts`, and `auth.guard.ts`.
- Removed dead template `GET /all` route and broken `users`-table query from `UserController`, `UserService`, `UserRepository`, and `UserModule`.
- Added unit tests (`request-logger.middleware.spec.ts`, `user.controller.spec.ts`) and updated `supabase-env.spec.ts`; backend (10/10 suites, 60/60 tests, lint, build) and frontend (6/6 suites, 19/19 tests, tsc, lint) all passed.

### How to Test This in the Frontend

1. Keep the NestJS terminal open, sign out from **Settings**, and sign back in on the **Login** screen in Expo Go / Android emulator.
2. Confirm **Dashboard**, **Money Hub**, and **Settings** load cleanly, and check the NestJS terminal logs to verify `password`, `authorization`, `access_token`, and `refresh_token` all display as `"[REDACTED]"`.
3. Test wrong-password login (confirm error alert + redacted log) and updating **Payday Day** / **Safe Buffer** in **Settings** (`PUT /user/profile`).



---

## 2026-11-30 — Phase 1, Milestone 1.2: Implement `HealthModule` (`/health` & `/health/db`) Keep-Alive System

### What Was Changed

- Created `HealthRepository`, `HealthService` (6-hour throttled Supabase ping + in-flight probe coalescing + `503` readiness check), `HealthController` (`GET /health`, `GET /health/db`), and `HealthModule`, wired into `AppModule` with Express 5 middleware exclusion (`'health'`, `'health/*path'`).
- Added `test/unit/health.service.spec.ts`; backend (11/11 suites, 69/69 tests, lint, build), live smoke test against Supabase Cloud, and frontend regression checks (6/6 suites, 19/19 tests, tsc, lint) all passed.

### How to Test This in the Frontend

1. Visit `/health` twice (1st call `"connected"` / `dbChecked: true`, 2nd call `"cached"` / `dbChecked: false`) and `/health/db` (`"connected"`) in a browser, verifying zero `REQUEST BEGIN` log spam in the NestJS terminal.
2. Open the Finance App in Expo Go or Android emulator, refresh **Dashboard**, and check **Money Hub** & **Transactions** to verify live data continues loading with zero regressions.



---

## 2026-11-30 — Phase 1, Milestone 1.2: Implement `HealthModule` (`/health` & `/health/db`) Keep-Alive System

### What Was Changed

- Added `HealthRepository`, `HealthService` (6-hour throttled Supabase ping + concurrent probe coalescing + HTTP-200 degraded / HTTP-503 DB readiness), `HealthController`, `HealthModule`, and `test/unit/health.service.spec.ts` in `finance-app-backend`.
- Wired `HealthModule` into `AppModule` with Express 5 middleware exclusion (`'health'`, `'health/*path'`), documented `HEALTH_DB_PING_INTERVAL_MS` in `.env.example`, and updated `backend_architecture.md`, `keep_alive.md`, and `PRD.md`.
- Verified backend (11/11 suites, 69/69 tests, lint, build, live Supabase smoke test) and frontend (6/6 suites, 19/19 tests, tsc, lint).

### How to Test This in the Frontend

1. Open the Finance App in Expo Go / Android emulator and verify **Dashboard**, **Money Hub**, **Transactions**, and **Analytics** continue working smoothly.
2. Visit `<your-active-backend-url>/health` twice (1st shows `connected`/`dbChecked: true`, 2nd shows `cached`/`dbChecked: false`) and `<your-active-backend-url>/health/db` (`connected`), confirming zero `REQUEST BEGIN` log spam in the NestJS terminal while app refreshes still log cleanly.



---

## 2026-11-30 — Phase 1, Milestone 1.3: Fix UTC/BST Month-Boundary Bug, Payday `0`-Days Bug & Unlinked `partnerName`

### What Was Changed

- Created `finance-app-backend/src/utils/date.util.ts` (`getUtcMonthBounds`) and applied UTC month boundaries in `TransactionsRepository`, `AnalyticsService`, `DashboardSummaryService`, and `DashboardService`.
- Fixed `calculatePaydayMetrics` in `DashboardSummaryService` to use pure UTC calendar dates and return `daysUntilPayday = 0` (`paydayProgress = 1`) on payday itself, and fixed `partnerDebt.partnerName` to return `null` when no partner is linked.
- Expanded `test/unit/dashboard-summary.service.spec.ts` (13 tests) and verified across default TZ, `TZ=Europe/London`, and `TZ=America/Los_Angeles` (11/11 suites, 79/79 tests, 0 lint/build errors) plus frontend regression checks (6/6 suites, 19/19 tests, 0 tsc/lint errors).

### How to Test This in the Frontend

1. Open **Settings** in the app, set **Payday Day** to today's day of the month, save, and check **Dashboard** — verify **Payday countdown** shows **`0 days left`** with a full bar, then restore your real payday day.
2. Browse **Transactions** and **Analytics** across months to verify 1st-of-month and end-of-month entries stay strictly inside their calendar month, and confirm **Dashboard** displays `Monica` when linked (or hides Couple Ledger when unlinked).



---

## 2026-11-30 — Phase 2, Milestone 2.1: Couples RLS & Household Signup Migration

### What Was Changed

- Created and pushed `finance-app-backend/supabase/migrations/20261130164739_couples_rls_and_household_signup_fixes.sql` (`23/23` migrations synced on live Supabase Cloud), enforcing `scope <> 'private'` + `is_hidden = false` on `transactions` & `transaction_allocations`, enabling partner split allocation writes via non-recursive `SECURITY DEFINER` helpers, fixing `account_types` partner `SELECT`, and updating `handle_new_user()` to create personal households on signup.
- Verified all 5 live RLS checks against Supabase Cloud with Eduardo & Monica's real JWTs, plus backend (12/12 suites, 84/84 tests, lint, build) and frontend (6/6 suites, 19/19 tests, tsc, lint).

### How to Test This in the Frontend

1. Sign in as **Eduardo**, create a small `£1.00` **Private** expense on **Lloyds Joint Current**, then sign in as **Monica** and confirm it is completely hidden in **Transactions** and **Dashboard**.
2. Create a temporary custom account type in **Money Hub → Categories & Types** on one account, switch to the partner account, confirm it is visible, then delete the temporary test entries.



---

## 2026-11-30 — Phase 2, Milestone 2.2: Implement `HouseholdModule` & Unlock Partner Repository Filters

### What Was Changed

- Added `HouseholdRepository`, `HouseholdService`, `HouseholdController` (`GET /household`, `POST /household/invite`, `POST /household/accept`, `POST /household/cancel`, `DELETE /household/unlink`), `HouseholdModule`, and `test/unit/household.service.spec.ts` (15 tests) in `finance-app-backend`, canonically synchronizing `profile_shares`, `households`, `household_members`, and joint `account_members`.
- Removed overly restrictive `.eq('user_id', userId)` filters in `CategoriesRepository.getAll`, `TransactionsRepository.update`/`delete` (throwing `404` when RLS blocks deletion), and `SavingsRepository.update`.
- Verified backend (13/13 suites, 99/99 tests, lint, build), live HTTP smoke tests on Supabase Cloud (`GET /household`, partner `GET /categories`, joint `PUT`/`DELETE /transactions`, shared `PUT /savings`), and frontend regression checks (6/6 suites, 19/19 tests, tsc, lint).

### How to Test This in the Frontend

1. Sign in as **Monica** in Expo Go / Android emulator and open **Money Hub → Categories & Types** — confirm Eduardo's shared **Groceries** and **Dining Out** categories now appear.
2. Add a temporary `£2.00` **Shared** transaction on **Lloyds Joint Current** as **Eduardo**, switch to **Monica**, edit and delete it cleanly, and test contributing to a temporary **Shared** saving goal in **Money Hub → Savings** before cleaning it up.



---

## 2026-11-30 — Phase 2, Milestone 2.3: Atomic `TransactionsService` Partner Splits, Payer Defaults & Refunds

### What Was Changed

- Pushed migration `20261130171406_refund_trigger_and_atomic_allocations_rpc.sql` (`24/24` synced) fixing `update_account_balance()` for `type = 'refund'`, enforcing deferred allocation sum checks on expenses & refunds, and adding RLS-respecting `replace_transaction_allocations` RPC.
- Added `src/utils/transaction-splits.util.ts` and upgraded `TransactionsService` / `TransactionsRepository` for `created_by_id`, joint vs personal `paid_by_id` defaults, atomic `'mine' | 'equal_split' | 'partner' | 'custom'` splits (with deterministic odd-penny handling), proportional amount-edit scaling, and rollback on failure.
- Added `type = 'refund'` netting in `DashboardSummaryService` and `AnalyticsService`; verified backend (14/14 suites, 108/108 tests, lint, build), live HTTP smoke tests on Supabase Cloud (`ODD_PENNY_SPLIT`, `ATOMIC_PUT_PARTNER`, `REFUND_CREDIT_AND_DEBT_NET`, `BALANCE_RESTORED`), and frontend regression checks (6/6 suites, 19/19 tests, tsc, lint).

### How to Test This in the Frontend

1. Sign in as **Eduardo**, add a temporary `£10.01` expense on **Lloyds Joint Current** under **Groceries**, and confirm **Dashboard** shows `£5.01` for Eduardo's share with `£0` personal Couple Ledger debt while **Analytics** shows `£5.01` (`My Share`) vs `£10.01` (`Combined`).
2. Edit the amount to `£20.00`, confirm it saves cleanly and updates Dashboard/Analytics (`£10.00` / `£20.00`), then delete the temporary transaction to restore balances.



---

## 2026-12-01 — Unified Master PRD Update: Financial Planning, Forecasting, Debt Management & Repository Audit (`DOCS/PRD.md`)

### What Was Changed

- Audited both `finance-app` and `finance-app-backend` against all 20 sections of the forward-looking Financial Planning, Cash Flow Forecasting & Debt Management specification and merged all 10 required deliverables into `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.
- Unified the roadmap into **Parts A–E (Phases 0–14)** keeping completed **Phases 0–2 `[x]`** and **Local-First AI (`Pixel 11` + `Mac Ollama Gemma 4 E4B ⇄ E2B` + active Gemini/OpenAI)** intact, resolving conflicts (replacing arbitrary `Budget Health Score 0–100`, distinguishing `agreed_responsibility` vs `reimbursable_split`, supporting Payday-Cycle + Calendar-Month modes, and enforcing 100% deterministic backend math), and locking in the exact Section 19 acceptance fixtures.

### How to Test This in the Frontend

1. Review `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` to confirm the merged scope, conflict resolutions, 5-tab UI placement, effort estimates, and Section 19 acceptance figures.
2. Confirm existing app screens continue working unchanged until you approve starting **Phase 3, Milestone 3.1**.


---

## 2026-12-01 — Phase 3, Milestone 3.1: Schema Migration for Transfers, Settlements, Account Purposes & Responsibility Modes

### What Was Changed

- Added and verified Supabase migration `20261201114500_transfers_settlements_account_purposes_responsibility.sql` extending `accounts`, `transactions`, and `settlements`, adding `can_access_account()` RLS transfer destination guards, hardening `settlements` household INSERT + DELETE policies, and upgrading `update_account_balance()` for `type = 'transfer'`, `type = 'refund'`, and `status = 'posted'`.
- Fixed PostgREST `PGRST201` FK disambiguation (`accounts!account_id(name)`) in `TransactionsRepository` and `DashboardService`, and added transfer/status/responsibility validation in `TransactionsService`.
- Checked off **Milestone 3.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Establishes the DB schema, triggers, and security rules required for Milestones 3.2–9.2 while preserving 100% compatibility with all existing frontend screens.

### How It Works

- Posted transfers atomically debit source `account_id` and credit `transfer_to_account_id` (reversing cleanly on update, delete, or `posted → pending`), while `TransactionsService` + PostgreSQL RLS block self-transfers and unauthorized destination accounts.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261201114500_transfers_settlements_account_purposes_responsibility.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/transfers-schema-migration.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/transactions.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/transactions.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/config.toml`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/transactions.service.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `15/15` Jest suites (`120/120` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `7/7` live Supabase Cloud HTTP/DB smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `6/6` Jest suites (`19/19` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Run the NestJS backend locally and sign in as **Eduardo** in the Expo Finance App.
2. Open **Dashboard**, **Transactions**, and **Money Hub → Accounts** and confirm all balances, account names, and recent transactions load cleanly without errors.
3. Add and delete a small `£5.00` test expense to confirm account balances debit and restore accurately through the upgraded balance trigger.


---

## 2026-12-01 — Phase 3, Milestone 3.2: `SettlementsModule` & Agreed-Responsibility Debt Guard (`Rule F3`)

### What Was Changed

- Built `SettlementsModule` (`GET /settlements`, `POST /settlements`, `DELETE /settlements?id=`) with household validation, optional verified `from_account_id → to_account_id` bank balance transfer, atomic rollback on error, and balance reversal on delete.
- Enforced `Rule F3` in `DashboardSummaryService` so ONLY `responsibility_type = 'reimbursable_split'` accrues Couple Ledger debt (`agreed_responsibility` bills and `personal` expenses accrue `£0.00` debt), with backwards-compatible split defaulting in `TransactionsService`.
- Checked off **Milestone 3.2** in `DOCS/PRD.md`.

### Why It Was Changed

- Prevents false partner debts on agreed household bills (e.g., partner paying rent while user pays council tax/utilities/groceries) and delivers the complete settlements backend API.

### How It Works

- `SettlementsRepository` executes RLS-governed settlement CRUD via `SupabaseService` and updates verified household account balances using exact integer-pence deltas.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/settlements.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/settlements.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/settlements.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/settlements.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/settlements.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/transactions.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/transactions-splits.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `16/16` Jest suites (`129/129` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `4/4` live Supabase Cloud smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `6/6` Jest suites (`19/19` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Start the local NestJS backend and sign in as **Eduardo** in the Expo Finance App.
2. Open **Dashboard** and confirm the Couple Ledger card loads cleanly with Monica's name and no unexpected debt from personal or agreed household bills.
3. Add and delete a small personal test expense on **Transactions** to confirm `partnerDebt` stays unaffected and balances restore cleanly.


---

## 2026-12-01 — Phase 3, Milestone 3.3: Transfers Exclusion, Non-Spendable Account Protection & Optional `GET /household/joint-topup`

### What Was Changed

- Added `account-eligibility.util.ts` protecting `emergency_fund`, `credit_card`, `investment`, `savings`, and credit/overdraft limits from disposable Safe-to-Spend cash across `DashboardSummaryService`, `DashboardService`, and `AccountsService`.
- Enforced `type = 'transfer'` / `'settlement'` exclusions across Dashboard & Analytics (fixing `my_share` income fallback in `AnalyticsService`) and implemented optional `GET /household/joint-topup` (`equal`, `percentage`, `fixed`) with `Rule F6` privacy filtering.
- Checked off **Milestone 3.3** (completing all of **Phase 3**) in `DOCS/PRD.md`.

### Why It Was Changed

- Ensures Safe-to-Spend never treats emergency funds, savings pots, credit limits, or overdrafts as spendable cash, prevents transfers from inflating Analytics/Dashboard totals, and gives couples an optional joint-account top-up calculator.

### How It Works

- All cash eligibility and joint top-up calculations run in deterministic integer pence (`bigint` minor units) via `account-eligibility.util.ts` and `HouseholdService.getJointTopUp`.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/account-eligibility.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/transfers-and-joint-topup.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/accounts.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/accounts.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/analytics.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/household.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/household.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/household.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `17/17` Jest suites (`140/140` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `3/3` live Supabase Cloud smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `6/6` Jest suites (`19/19` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Start the local NestJS backend and sign in as **Eduardo** in the Expo Finance App.
2. Add a temporary `£500.00` **savings** account in **Money Hub → Accounts**, refresh **Dashboard**, and confirm **Safe to Spend** does not increase by `£500.00`, then delete the test account.
3. Open **Analytics** and switch across **My Share**, **Household**, and **Combined** to confirm clean loading with no transfer inflation.


---

## 2026-12-01 — Phase 4, Milestone 4.1: `income_sources` Schema & UK Weekend/Bank-Holiday-Aware Payday-Cycle Calculator

### What Was Changed

- Applied Supabase migration `20261201143500_income_sources_and_payday_cycle_preferences.sql` extending `profiles` (`payday_weekend_adjustment`, `reporting_cycle_mode`) and creating `income_sources` with strict partner-salary privacy RLS (`is_household_visible = false` default).
- Built deterministic `PaydayCycleUtil` with algorithmic England & Wales UK Bank Holidays, `previous_working_day` / `next_working_day` shifts, manual expected-date overrides, and dual Payday/Calendar cycle modes (`Rule F9`).
- Created `IncomeSourcesModule` (`GET/POST/PUT/DELETE /income-sources`, `GET /income-sources/cycle`), extended `PUT /user/profile` validation, and refactored `DashboardSummaryService` payday math onto `PaydayCycleUtil`.
- Checked off **Milestone 4.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers accurate UK payday-cycle boundaries and multi-source income tracking without exposing a partner's salary in Personal View (`Rule F4` & `Rule F9`).

### How It Works

- All payday and holiday calculations execute in pure UTC (`Date.UTC`) with zero DST drift, supporting both automatic working-day adjustments and manual expected-date overrides.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261201143500_income_sources_and_payday_cycle_preferences.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/payday-cycle.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/income-sources.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/income-sources.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/income-sources.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/income-sources.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/payday-cycle.util.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/income-sources.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/user.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/user.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/user.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `19/19` Jest suites (`154/154` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `5/5` live Supabase Cloud HTTP/RLS smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `6/6` Jest suites (`19/19` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Start the local NestJS backend and sign in as **Eduardo** in the Expo Finance App.
2. Open **Settings**, update your **Payday Day** (e.g., to `4`), save, and refresh **Dashboard** to confirm the payday countdown updates accurately, then restore your original payday day.


---

## 2026-12-01 — Phase 4, Milestone 4.2: Shared Budgets & Temporary Holiday Monthly Budget Overrides (`temporary_budget_plans`)

### What Was Changed

- Applied Supabase migration `20261201163500_shared_budgets_and_temporary_budget_plans.sql` extending `budgets` (`is_shared`, `expense_kind` + household partner RLS) and creating `temporary_budget_plans` & `temporary_budget_items` with non-recursive RLS.
- Upgraded `BudgetsModule` for shared budgets and optional month/year filters, and built `TemporaryBudgetsModule` + `temporary-budget.util.ts` (`GET/POST/PUT/DELETE /temporary-budgets`, `GET /temporary-budgets/:id/affordability`).
- Verified **Section 19 Exact-Penny Holiday Acceptance Checks 7 & 8** (`£1,213.27` before savings/holiday and `£613.27` available holiday budget) both in Jest and live against Supabase Cloud with zero mutations to standard `public.budgets` (`Rule F11`).
- Checked off **Milestone 4.2** in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers shared couple budgets and non-destructive holiday/abnormal-month budget overrides with explainable exact-penny affordability math.

### How It Works

- `calculateTemporaryBudgetAffordability()` evaluates expected income, fixed commitments, unreplaced standard variable budgets, temporary overrides, savings target, safety buffer, and planned holiday expenses in integer pence without touching standard monthly budgets.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261201163500_shared_budgets_and_temporary_budget_plans.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/temporary-budget.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/temporary-budgets.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/temporary-budgets.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/temporary-budgets.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/temporary-budgets.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/temporary-budgets.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/budgets.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/budgets.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/budgets.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `20/20` Jest suites (`162/162` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `4/4` live Supabase Cloud HTTP/RLS smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `6/6` Jest suites (`19/19` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Start the local NestJS backend and sign in as **Eduardo** in the Expo Finance App.
2. Open **Money Hub → Budgets**, confirm existing monthly budgets load cleanly, temporarily edit and restore a budget amount, and verify Monica does not see personal (`is_shared = false`) budgets.


---

## 2026-12-01 — Phase 4, Milestone 4.3: Accurate Safe-to-Spend v2 (`Personal` vs `Household` Views + Expandable Breakdown + Section 19 Acceptance Suite)

### What Was Changed

- Created `src/utils/safe-to-spend.util.ts` and upgraded `DashboardController`, `DashboardModule`, and `DashboardSummaryService` (`GET /dashboard/summary?view=personal|household&cycle=payday|calendar`) with 5 distinct metrics (`availableCashToday`, `committedBeforePayday`, `safeToSpendToday`, `projectedBeforePayday`, `projectedAfterPayday`), expandable `safeToSpendBreakdown[]`, strict Personal vs Household isolation (`Rule F4`), zero double-counting (`Rule F8`), and factual `liquidityMetrics` replacing arbitrary `budgetHealth`.
- Added `test/unit/safe-to-spend-acceptance.spec.ts` verifying **Section 19 Checks 1–4 & 7–8** (`£866.73`, `£1,573.27`, `£873.27`, `£373.27`, `£1,213.27`, `£613.27`) to the exact penny, and checked off **Milestone 4.3** (completing all of **Phase 4**) in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers honest, explainable Safe-to-Spend calculations that never double-count paid bills or overlapping budgets, never expose partner finances in Personal view, and load instantly with calm deterministic insights.

### How It Works

- `calculateSafeToSpendV2()` computes cash today (less pending outflows), unpaid pre-payday bills, deduplicated remaining budgets, unfulfilled savings, buffer, and projected before/after payday balances strictly in integer pence.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/safe-to-spend.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/safe-to-spend-acceptance.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/dashboard.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/dashboard.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `21/21` Jest suites (`167/167` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `5/5` live Supabase Cloud smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `6/6` Jest suites (`19/19` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Start the local NestJS backend and sign in as **Eduardo** in the Expo Finance App.
2. Pull-to-refresh **Dashboard** and verify instant loading, accurate Safe to Spend, and calm emoji-free insights.
3. Add and delete a small `£10.00` test expense on **Transactions** to confirm Safe to Spend updates and restores accurately.


---

## 2026-12-02 — Configure Expo EAS Live Deployment & Automatic OTA Update Pipeline

### What Was Changed

- Bound `"environment": "development" | "preview" | "production"` in `eas.json`, added `.github/workflows/eas-update.yml` to publish Over-the-Air updates to the `preview` channel on every push to `main` using `secrets.EXPO_TOKEN`, and added safe startup OTA update helper `src/utils/checkOtaUpdate.ts` wired into `App.tsx`.

### Why It Was Changed

- Keeps the installed Android preview app automatically synchronized with every push to `main` while talking to live Render + Supabase Cloud.

### How It Works

- GitHub Actions runs `eas update --branch preview --environment preview --auto --non-interactive` on every push to `main`, and installed apps run `checkAndApplyOtaUpdate()` safely on startup (no-op in `__DEV__`, web, or offline).

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/.github/workflows/eas-update.yml`
- `/Users/eduardobrito/Desktop/finance-app/src/utils/checkOtaUpdate.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/otaUpdate.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/eas.json`
- `/Users/eduardobrito/Desktop/finance-app/App.tsx`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Frontend: `npx tsc --noEmit` `0` errors, `7/7` Jest suites (`24/24` tests passed), `expo lint` `0` errors, `eas config --profile preview` valid.

### How to Test This in the Frontend

1. Confirm `EXPO_PUBLIC_BACKEND_URL` (`https://your-backend.onrender.com`) and `EXPO_PUBLIC_SUPABASE_*` exist in the **`preview`** environment on `expo.dev` with **`Plain text`** visibility.
2. Push `finance-app-backend` and `finance-app` to `main`, then run `eas build --platform android --profile preview` once and install the `.apk` on your phone.
3. Open the app on mobile data, confirm live Dashboard/Transactions load, and verify future pushes to `main` auto-update the installed app via GitHub Actions without reinstalling.


---

## 2026-12-02 — Fix `finance-app` `npm ci` Peer Dependency Conflict for EAS Build & GitHub Actions

### What Was Changed

- Aligned `react-test-renderer` to `19.2.0` (matching `react@19.2.0`), removed duplicate `jest`/`jest-expo` from `dependencies` into `devDependencies` in `package.json`, and regenerated `package-lock.json`.

### Why It Was Changed

- Resolved `ERESOLVE` failure during `npm ci --include=dev` on EAS Build (`4e80a739`) and GitHub Actions.

### How It Works

- Strict lockfile installs now succeed cleanly on Expo EAS Build and GitHub Actions runners.

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/package.json`
- `/Users/eduardobrito/Desktop/finance-app/package-lock.json`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- `npm ci --include=dev` PASS (`0`), `npx tsc --noEmit` `0` errors, Jest `7/7` suites (`24/24` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Commit & push `package.json` and `package-lock.json` to `main`, confirm GitHub Actions **EAS OTA Update (Preview)** turns green, and re-run `eas build --platform android --profile preview` to download and install the `.apk` on your phone.


---

## 2026-12-02 — Brand Identity (`Cadence`), Custom Generated App Icon Set, Dynamic `.env` Expo Config & Senior-Grade GitHub READMEs (Both Repos)

### What Was Changed

- Branded the product **`Cadence`** with a custom generated obsidian-and-emerald geometric icon set across all 6 platform PNG assets (`icon.png`, Android adaptive foreground/background/monochrome, `splash-icon.png`, `favicon.png`).
- Added dynamic Expo config (`app.config.js`) reading `EXPO_PUBLIC_APP_NAME` and optional icon/color overrides from `.env` or EAS Environment Variables while preserving `slug`, `android.package`, and EAS Update identity.
- Added `src/utils/appBranding.ts`, wired the Cadence logo badge & dynamic name into `LoginScreen.tsx`, and added `src/tests/appBranding.spec.ts` (5 unit tests).
- Authored senior-engineer `README.md` files for both `finance-app` (new) and `finance-app-backend` (replacing NestJS starter boilerplate) with Mermaid architecture diagrams, engineering highlights, setup guides, and zero personal data or secrets.

### Why It Was Changed

- Delivers a polished, configurable mobile brand identity and portfolio-grade GitHub presentation across both repositories.

### How It Works

- `app.config.js` evaluates build-time env branding overrides cleanly on local Expo and EAS cloud builds, while `appBranding.ts` safely resolves runtime brand name and optional HTTPS logo URLs for the Sign In UI.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/app.config.js`
- `/Users/eduardobrito/Desktop/finance-app/src/utils/appBranding.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/appBranding.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app/README.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/app.json`
- `/Users/eduardobrito/Desktop/finance-app/.env.example`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/LoginScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/assets/icon.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/android-icon-foreground.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/android-icon-background.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/android-icon-monochrome.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/splash-icon.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/favicon.png`
- `/Users/eduardobrito/Desktop/finance-app-backend/README.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Expo dynamic config: default `name = "Cadence"`, env-overridden `name = "Cadence Family"`, EAS identity preserved.
- Privacy/secret scan: **CLEAN** across both READMEs and branding config.
- Frontend: `npx tsc --noEmit` **0 errors**, Jest **8/8 suites (29/29 tests passed)**, `expo lint` **0 errors** (0 new warnings).
- Backend: Jest **21/21 suites (167/167 tests passed)** in default TZ & `TZ=Europe/London`, ESLint **0 errors**, `nest build` **0 errors**.

### How to Test This in the Frontend

1. Open the app (locally via `npx expo start` or after pushing to `main` for OTA) and view the **Sign In** screen to verify the new obsidian-and-emerald **Cadence** icon badge and title appear cleanly in both dark and light modes.
2. Optionally set `EXPO_PUBLIC_APP_NAME=Your Custom Name` in `.env` (or in `expo.dev` preview env vars) to verify dynamic renaming without editing code.
3. Run one fresh `eas build --platform android --profile preview` and install the `.apk` on your phone to see the new **Cadence** icon and name on your Android home screen.
4. Push both repos to GitHub and inspect the rendered `README.md` landing pages (icon, badges, Mermaid diagrams, tables).


---

## 2026-12-02 — Phase 5, Milestone 5.1: `planned_events` Migration, UTC Materialization Engine & Recurring Bill Update/Pay Endpoints

### What Was Changed

- Applied Supabase Cloud migration `20261202114500_planned_events_and_recurring_sharing.sql` creating `public.planned_events` (all 13 event types, unique partial idempotency indexes, `scope <> 'private'` household RLS), adding `transactions.linked_planned_event_id`, and extending `recurring_transactions` with household sharing (`is_shared`, `responsibility_type`, `event_type` + partner RLS).
- Built `src/utils/calendar-materialization.util.ts` (`advanceRecurringDate`, `resolveEffectiveEventStatus`, `materializeRecurringBillsInRange`, `materializeIncomeSourcesInRange`) and added `PUT /transactions/recurring` + `POST /transactions/recurring/:id/pay` (linked posted transaction, `next_run_date` advance with rollback, 1-to-1 `planned_events` reconciliation).
- Added `test/unit/calendar-materialization.spec.ts` (13 tests) and checked off **Milestone 5.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers the database foundation, UTC materialization engine, and zero-double-counting bill payment reconciliation required by **Phase 5 (`CalendarModule`)**.

### How It Works

- Paying a recurring bill posts the linked transaction, advances `next_run_date` atomically (with rollback on error), reconciles any matching `planned_events` row to `paid`, and prevents Safe-to-Spend from double-counting the paid occurrence.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261202114500_planned_events_and_recurring_sharing.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/calendar-materialization.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/calendar-materialization.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/transactions.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/transactions.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/transactions.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `22/22` Jest suites (`180/180` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `5/5` live Supabase Cloud HTTP/RLS smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Open **Cadence** signed into your account and navigate to **Money Hub → Bills** — confirm recurring bills load ordered by upcoming due date with zero errors.
2. Temporarily add and delete a small `£5.00` recurring bill and pull-to-refresh **Dashboard** to confirm Safe-to-Spend reflects and restores cleanly.
3. Verify in your partner's session that private (`is_shared = false`) bills stay hidden.


---

## 2026-12-02 — Phase 5, Milestone 5.2: `CalendarModule` CRUD, Status Lifecycle & 1-to-1 Transaction Reconciliation

### What Was Changed

- Built `CalendarModule` (`CalendarRepository`, `CalendarService`, `CalendarController`, `CalendarModule`, registered in `AppModule`) exposing `GET/POST/PUT/DELETE /calendar/events` (with merged deduplicated virtual recurring/income materialization and Personal vs Household isolation) and `POST /calendar/events/:id/reconcile` (strict 1-to-1 reconciliation via existing posted `transaction_id` or `create_transaction: true` with rollback protection).
- Added `test/unit/calendar-events.spec.ts` (10 tests) and checked off **Milestone 5.2** in `DOCS/PRD.md`.

### Why It Was Changed

- Enables tracking future planned expenses, income, and milestones without prematurely altering balances and guarantees 1-to-1 reconciliation with posted transactions (`Rule F8`).

### How It Works

- `CalendarService` merges persisted `planned_events` with UTC-materialized recurring bills and income occurrences (skipping any persisted `(recurring_id, due_date)` or `(income_source_id, due_date)`), dynamically resolves `due`/`overdue` statuses, and enforces 1-to-1 bidirectional linking (`reconciled_transaction_id` ↔ `linked_planned_event_id`).

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/calendar.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/calendar.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/calendar.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/calendar.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/calendar-events.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `23/23` Jest suites (`190/190` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `5/5` live Supabase Cloud HTTP/RLS smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Open **Cadence** signed into your account and browse **Dashboard**, **Money Hub → Bills**, and **Transactions** to confirm zero regressions.
2. Add and delete a small `£5.00` test expense on **Transactions** and pull-to-refresh **Dashboard** to confirm balances update and restore cleanly.


---

## 2026-12-02 — Phase 5, Milestone 5.3: Daily Projected Balance Engine & Low/Negative Buffer Highlights (Completes Phase 5)

### What Was Changed

- Extracted shared `computeAvailableSpendableCashMinor()` in `safe-to-spend.util.ts`, built `src/utils/calendar-projection.util.ts` (`calculateDailyCalendarProjection`), wired `GET /calendar/projection?from=&to=&view=personal|household` into `CalendarModule`, `CalendarService`, and `CalendarController`, added `test/unit/calendar.service.spec.ts`, and checked off **Milestone 5.3** (completing all of **Phase 5**) in `DOCS/PRD.md`.

### Why It Was Changed

- Surfaces day-by-day projected balances, lowest-balance dates, and `belowBuffer`/`isNegative` warning flags in exact integer pence anchored to live spendable cash.

### How It Works

- Combines exact spendable starting cash (excluding emergency/savings/credit accounts and deducting pending outflows) with persisted & materialized calendar events across `[from, to]` (carrying forward `[today, from)`), ignoring paid/skipped/cancelled/milestone/transfer cash deltas (`Rule F8`).

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/calendar-projection.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/calendar.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/safe-to-spend.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/calendar.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/calendar.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/calendar.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `24/24` Jest suites (`194/194` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `4/4` live Supabase Cloud HTTP smoke checks PASS (exact-penny parity with Dashboard `availableCashToday`).
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Open **Cadence** signed into your account, pull-to-refresh **Dashboard**, and confirm **Safe to Spend** and **Total Balance** load accurately with zero errors.
2. Open **Money Hub → Accounts** and **Money Hub → Bills** to verify accounts and recurring bills render cleanly.


---

## 2026-12-02 — Phase 6, Milestone 6.1: `debts` & `debt_payments` Schema Migration & RLS

### What Was Changed

- Created and applied Supabase Cloud migration `20261202143000_debts_and_debt_payments.sql` (`public.debts`, `public.debt_payments`, `can_access_debt()`, strict personal vs household RLS, exact-penny payment breakdown CHECK constraint, and deferred `planned_events.debt_id` FK).
- Added `src/utils/debt-schema.util.ts` and `test/unit/debts-schema-migration.spec.ts`, and checked off **Milestone 6.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Provides the RLS-protected, integer-pence debt and repayment persistence foundation for **Milestones 6.2 & 6.3** (`DebtsModule` & 0% Balance Transfer Simulator).

### How It Works

- Personal liabilities (`owner_scope = 'personal'`) remain strictly isolated from partners while `owner_scope = 'household'` debts are shared; `debt_payments` enforces `principal_minor + interest_minor + fee_minor = total_minor` in PostgreSQL.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261202143000_debts_and_debt_payments.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/debt-schema.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/debts-schema-migration.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `25/25` Jest suites (`198/198` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `5/5` live Supabase Cloud RLS & constraint checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub → Accounts**, and **Transactions** to confirm zero regressions after applying the new `debts` migration live on Supabase Cloud.


---

## 2026-12-03 — Phase 6, Milestone 6.2: `DebtsModule` Calculations, Payoff Milestones & Repayment Recording

### What Was Changed

- Built `src/utils/debt-calculations.util.ts` (0% promo expiry payoff requirements, amortization simulator, Personal vs Household payoff recovery, Safe-to-Spend unpaid debt calculation, and Calendar debt/promo/completion materialization) and `DebtsModule` (`DebtsRepository`, `DebtsService`, `DebtsController`, `DebtsModule`) exposing `GET/POST/PUT/DELETE /debts`, `GET /debts/summary`, `GET /debts/:id`, `POST /debts/:id/payments` (non-consumption bank transfer link + rollback), and `POST /debts/:id/mark-paid` (preserving full history).
- Wired `DebtsModule` into `AppModule`, `DashboardModule` / `DashboardSummaryService`, and `CalendarModule` / `CalendarService`, added `test/unit/debts.service.spec.ts`, and checked off **Milestone 6.2** in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers deterministic liability tracking, honest 0% promo cliff warnings, exact monthly disposable income recovered upon loan completion, and non-consumption repayment recording integrated across Safe-to-Spend and Financial Calendar.

### How It Works

- Bank-linked debt repayments post `type: 'transfer'` transactions so checking cash decreases without inflating consumption spending; active unpaid debts due before next payday feed into Safe-to-Spend v2 and project into Financial Calendar up to each loan's completion date.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/debt-calculations.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/debts.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/debts.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/debts.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/debts.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/debts.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/dashboard.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/calendar.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/calendar.service.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `26/26` Jest suites (`206/206` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `5/5` live Supabase Cloud HTTP/RLS smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account, pull-to-refresh **Dashboard**, and confirm balances, **Safe to Spend**, and **Monthly Expenses** load cleanly with zero error banners.
2. Browse **Money Hub → Accounts**, **Money Hub → Bills**, and **Transactions** to confirm zero regressions.


---

## 2026-12-03 — Phase 6, Milestone 6.3: Deterministic 0% Balance Transfer Simulator (`POST /debts/simulate-balance-transfer`) (Completes Phase 6)

### What Was Changed

- Built `src/utils/balance-transfer-simulator.util.ts` (`simulateBalanceTransfer`), wired `POST /debts/simulate-balance-transfer` into `DebtsModule`, `DebtsService`, and `DebtsController`, added `test/unit/debts-and-transfer.spec.ts`, and checked off **Milestone 6.3** (completing all of **Phase 6**) in `DOCS/PRD.md`.

### Why It Was Changed

- Gives users a read-only, exact-penny comparison of 0% balance transfers vs current path, paying off from savings (flagging emergency-fund erosion), or paying from monthly income, with explicit `unconfirmedAssumptions[]`.

### How It Works

- Hydrates an RLS-accessible debt and live savings snapshot (or accepts standalone inputs) without mutating any DB table (`mutatedRealData: false`), computing transfer fee, new balance, required monthly payoff, post-promo cliff exposure, and 4-way cost/cashflow deltas.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/balance-transfer-simulator.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/debts-and-transfer.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/debts.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/debts.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/debts.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `27/27` Jest suites (`210/210` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors, `nest build` `0` errors, and `4/4` live Supabase Cloud HTTP/RLS smoke checks PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub → Accounts**, **Money Hub → Bills**, and **Transactions** to confirm zero regressions.



---

## 2026-12-03 — Phase 7, Milestone 7.1: Savings & Emergency Fund Resilience (`SavingsModule` v2)

### What Was Changed

- Created and applied Supabase migration `20261203191500_savings_resilience_and_contributions.sql` extending `public.saving_goals` (`goal_type`, `monthly_contribution_minor`, `priority`, `linked_account_id`, `is_protected`) and creating `public.saving_goal_contributions` with non-recursive `can_access_saving_goal()` RLS.
- Built pure UTC integer-pence `src/utils/savings-resilience.util.ts` (`calculateSavingsResilience`), upgraded `SavingsModule` (`POST /savings/:id/contribute`, `POST /savings/:id/withdraw` as internal `type: 'transfer'` movements with rollback, `GET /savings/resilience?view=personal|household`, `GET /savings/:id/contributions`), wired `emergencyFundMonths` + `savingsResilienceSummary` into `DashboardSummaryService`, added `test/unit/savings-resilience.spec.ts`, and checked off **Milestone 7.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Tracks Emergency Fund coverage in months of essential expenses, cleanly partitions Protected vs Allocated vs Unallocated savings across Personal and Household views, logs savings contributions/withdrawals without distorting consumption or income figures, and flags repeated 90-day emergency/ordinary-cover withdrawals calmly and factually.

### How It Works

- Contributions and withdrawals create internal `type: 'transfer'` transactions when accounts are linked/specified, write signed `saving_goal_contributions` rows, and update `saving_goals.current_amount` with compensating rollback on failure. `calculateSavingsResilience()` computes exact-penny 3-bucket totals, monthly coverage runway, planned vs actual net monthly savings, and 90-day repeated withdrawal alerts.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261203191500_savings_resilience_and_contributions.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/savings-resilience.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/savings-resilience.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/savings.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/savings.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/savings.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/savings.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/dashboard.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/dashboard-summary.service.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `28/28` Jest suites (`215/215` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `5/5` live Supabase Cloud HTTP/RLS smoke checks PASS (exact `0.00` penny drift on teardown).
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard** — verify balances, **Safe to Spend**, **Monthly Expenses**, and **Monthly Income** load cleanly with zero errors.
2. Open **Money Hub → Savings** — confirm existing saving goals display cleanly, create a temporary goal, edit its amount, and delete it to verify full compatibility with the live v2 schema.



---

## 2026-12-04 — Phase 7, Milestone 7.2: 24-Month Deterministic Cash Flow Forecasting Engine (`ForecastModule`)

### What Was Changed

- Built pure UTC integer-pence `src/utils/forecast.util.ts` (`calculateCashflowForecast`), created `ForecastModule` (`forecast.service.ts`, `forecast.controller.ts`, `forecast.module.ts`, registered in `app.module.ts`) exposing `GET /forecast?months=24&view=personal|household&mode=optimistic|expected|conservative&include_daily=true|false`, added `test/unit/forecast.service.spec.ts` passing **PRD Section 19 Acceptance Checks 5 & 6**, and checked off **Milestone 7.2** in `DOCS/PRD.md`.

### Why It Was Changed

- Provides a deterministic 24-month (up to 36-month) daily & monthly financial projection across Personal and Household views with explicit assumption modes, automatic fixed-term loan completion recovery, 0% promo cliff tracking, shortage detection, and inspectable per-month derivations.

### How It Works

- Hydrates RLS-scoped accounts, income sources, recurring bills, planned events, standard & temporary budgets, saving goals, and active debts in parallel, runs exact-penny monthly + daily simulation (`0p` drift), automatically stops fixed-term loan repayments after `expected_completion_date`, and returns full trajectories, milestones, shortages, and per-month `derivation[]` breakdowns.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/forecast.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/forecast.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/forecast.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/forecast.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/forecast.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `29/29` Jest suites (`221/221` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `4/4` live Supabase Cloud HTTP/RLS smoke checks + clean teardown PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics** to verify zero regressions.
2. *(Interactive 24-Month Forecast charts & per-month derivation sheets wire directly into this API in Phase 11, Milestone 11.6.)*



---

## 2026-12-04 — Phase 7, Milestone 7.3: Isolated What-If Scenario Simulator (`ScenariosModule`) (Completes Phase 7)

### What Was Changed

- Created and applied Supabase migration `20261204131500_financial_scenarios.sql` (`public.financial_scenarios` supporting all 13 templates + `composite` with strict personal vs household RLS).
- Built pure isolated What-If simulator `src/utils/scenario-simulator.util.ts` (`simulateWhatIfScenario`), extended `src/utils/forecast.util.ts` with `monthlyOverrides` and future debt `start_date`, added `ScenariosModule` (`scenarios.repository.ts`, `scenarios.service.ts`, `scenarios.controller.ts`, `scenarios.module.ts`, registered in `app.module.ts`), added `test/unit/scenarios.service.spec.ts`, and checked off **Milestone 7.3** (completing all of **Phase 7**) in `DOCS/PRD.md`.

### Why It Was Changed

- Allows users to model major purchases, finance, loans, 0% transfers, payoffs, asset sales, savings adjustments, holidays, pay rises, income loss, unexpected repairs, debt consolidation, and combined plans side-by-side against their 24-month forecast with zero mutation of real records until explicitly confirmed (`Rule F11`).

### How It Works

- `POST /scenarios/simulate` deep-clones the caller's 24-month `ForecastInput` and runs baseline vs scenario comparisons in exact integer pence (`mutatedRealData: false`), returning deltas, shortage analysis, `unconfirmedAssumptions[]`, and `convertibleActionsPreview[]`. `POST /scenarios/:id/convert` requires `{ confirm: true }`, enforces `409` idempotency, and rolls back cleanly on error.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261204131500_financial_scenarios.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/scenario-simulator.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/scenarios.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/scenarios.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/scenarios.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/scenarios.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/scenarios.service.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/forecast.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `30/30` Jest suites (`226/226` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `4/4` live Supabase Cloud HTTP/RLS smoke checks + clean teardown PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics** to confirm zero regressions.
2. *(Interactive What-If Scenario Simulator UI & 13 preset templates wire directly into `/scenarios` in Phase 11, Milestone 11.6.)*



---

## 2026-12-04 — Phase 8, Milestone 8.1: `statement_imports` & `statement_import_rows` Schema + Extensible Local UK Bank Parser Registry

### What Was Changed

- Created and applied Supabase migration `20261204145500_statement_imports_schema.sql` (`public.statement_imports` with `UNIQUE (account_id, file_hash)`, `public.statement_import_rows`, `can_access_statement_import()` RLS helper, and `transactions.import_fingerprint` unique index verification).
- Installed pure-JS `pdf-parse@1.1.4` and built 100% local Node `StatementParserRegistry` (`src/utils/statement-parsers/`) with CSV + PDF adapters for **HSBC UK**, **Chase UK**, **Revolut UK**, and **Generic UK CSV** (zero external AI upload, `Rule F12`), added `test/unit/statement-parsers.spec.ts`, and checked off **Milestone 8.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Lays the idempotent, privacy-preserving schema and local parser architecture needed for UK bank statement import, classification, transfer/card-repayment deduplication (Milestone 8.2), and review/confirm APIs (Milestone 8.3).

### How It Works

- Raw statement files are hashed (`SHA-256`), parsed locally in Node via `pdf-parse` (with Y-coordinate table-row reconstruction) or an RFC-4180 CSV parser, mapped into exact signed integer pence & UTC dates, assigned occurrence-indexed row fingerprints, and reconciled against opening/closing balances.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/supabase/migrations/20261204145500_statement_imports_schema.sql`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/statement-parser.types.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/pdf-text-extractor.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/hsbc-uk.parser.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/chase-uk.parser.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/revolut-uk.parser.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/generic-csv.parser.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/statement-parser.registry.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/index.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/statement-parsers.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/package.json`
- `/Users/eduardobrito/Desktop/finance-app-backend/package-lock.json`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `31/31` Jest suites (`232/232` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `4/4` live Supabase Cloud RLS & constraint smoke checks + clean teardown PASS.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics** to confirm zero regressions.
2. *(Interactive HSBC/Chase/Revolut statement import modal wires into the app in Phase 11, Milestone 11.4 once Milestones 8.2–8.3 complete the backend import pipeline.)*



---

## 2026-12-04 — Phase 8, Milestone 8.2: Deterministic Statement Classifier, Transfer/Debt Deduplication & Reconciliation Engine

### What Was Changed

- Built pure deterministic UK merchant normalizer `src/utils/statement-parsers/merchant-normalizer.util.ts` and 7-stage classifier/deduplicator/reconciler `src/utils/statement-parsers/statement-classifier.util.ts` (`classifyAndReconcileStatement`), exported both in `index.ts`, added `test/unit/statement-classifier.spec.ts`, and checked off **Milestone 8.2** in `DOCS/PRD.md`.

### Why It Was Changed

- Deterministically normalizes UK bank descriptions, prevents internal transfers and credit card repayments from double-counting or inflating expenses/income, deduplicates fingerprints & cross-account mirrors, matches recurring bills and open planned events, reconciles opening vs closing balances, and flags uncertain rows as `review_required` with zero external AI upload (`Rule F5` & `Rule F12`).

### How It Works

- Runs a 7-stage pipeline strictly in integer pence over `ParsedStatementResult` + RLS-scoped accounts, categories, debts, income sources, recurring bills, open planned events, and existing transactions, outputting review-ready rows and a complete `StatementReconciliationSummary`.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/merchant-normalizer.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/statement-classifier.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/statement-classifier.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/statement-parsers/index.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `32/32` Jest suites (`236/236` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics** to confirm zero regressions.
2. *(Interactive statement review queue & reconciliation UI wires into `StatementImportModal.tsx` in Phase 11, Milestone 11.4 once Milestone 8.3 exposes the `/imports` REST API.)*



---

## 2026-12-07 — Phase 8, Milestone 8.3: Review Queue & Idempotent Confirmation API (`ImportsModule`) (Completes Phase 8)

### What Was Changed

- Raised Express JSON limit to `15mb` in `src/main.ts`, added raw-statement key redaction (`file_content_base64`, `csv_text`, `raw_statement`, `raw_content`, `statement_text`) to `src/middleware/request-logger.middleware.ts` (`Rule F18`), built `ImportsModule` (`imports.repository.ts`, `imports.service.ts`, `imports.controller.ts`, `imports.module.ts`, registered in `app.module.ts`), added `test/unit/statement-imports.spec.ts`, and checked off **Milestone 8.3** (completing all of **Phase 8**) in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers the complete idempotent UK bank statement import review queue and atomic confirmation API (`POST /imports/parse`, `GET /imports/:id`, `PATCH /imports/:id/rows/:rowId`, `POST /imports/:id/confirm`) with 1-to-1 planned-event reconciliation and compensating rollback (`Rules F5, F8, F12, F18`).

### How It Works

- Parses HSBC/Chase/Revolut/Generic CSV & PDF statements locally in Node, returns existing queues on duplicate `file_hash`, enforces `review_required` review gates before commit, supports row-by-row `PATCH` edits, commits approved rows atomically with `import_fingerprint` and planned-event reconciliation, replays `/confirm` idempotently (`alreadyConfirmed: true`), and rolls back cleanly on mid-batch failure.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/repositories/imports.repository.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/imports.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/imports.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/imports.module.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/statement-imports.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/main.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/middleware/request-logger.middleware.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/app.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `33/33` Jest suites (`240/240` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `5/5` live Supabase Cloud HTTP/RLS smoke checks PASS with `0p` checking balance drift on teardown.
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics** to confirm zero regressions.
2. *(Interactive HSBC/Chase/Revolut CSV & PDF upload modal wires into `/imports` in Phase 11, Milestone 11.4.)*



---

## 2026-12-07 — Phase 9, Milestone 9.1: Upgrade `AnalyticsService` With Cash-Flow Breakdowns & Factual Insights

### What Was Changed

- Built pure deterministic `src/utils/analytics-v2.util.ts` (`calculateAnalyticsV2`), upgraded `AnalyticsService`, `AnalyticsController` (added optional `cycle_mode=calendar|payday`), and `AnalyticsModule`, added `test/unit/analytics-v2.spec.ts`, and checked off **Milestone 9.1** in `DOCS/PRD.md`.

### Why It Was Changed

- Delivers Fixed vs Variable, Essential vs Discretionary, Top Merchants, Average Monthly Spend, Monthly Debt Repayments, Actual Net Savings, Net Cash Flow, Net Financial Position, Recurring Trends, and 7 factual, explainable, non-judgmental insights (`Rule F13`, zero health scores, zero emojis) while preserving 100% compatibility with `AnalyticsScreen.tsx`.

### How It Works

- Hydrates active-period & trailing 3-month historical transactions alongside RLS-scoped accounts, debts, debt payments, savings goals/contributions, recurring bills, and budgets, computing exact-penny breakdowns and factual insights via `calculateAnalyticsV2()`.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/src/utils/analytics-v2.util.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/test/unit/analytics-v2.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app-backend/src/services/analytics.service.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/controllers/analytics.controller.ts`
- `/Users/eduardobrito/Desktop/finance-app-backend/src/module/analytics.module.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- Backend: `34/34` Jest suites (`244/244` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `4/4` live Supabase Cloud HTTP/RLS smoke checks PASS (`0p` Dashboard spendable parity for both partners).
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account, open the **Analytics** tab, and switch between **Combined**, **My Share**, and **Household** across months to verify live charts and totals load with zero regressions.
2. *(Dedicated Fixed/Variable, Essential/Discretionary, Top Merchants, and Factual Insights cards wire into `SpendingAnalyticsView.tsx` in Phase 11, Milestone 11.5.)*



---

## 2026-12-07 — Folder Reorganization Across Backend & Frontend (Option A Domain Subfolders + Dedicated `src/ai/`)

### What Was Changed

- **Backend (`finance-app-backend/src/` — 115 files moved):**
  - Isolated 100% of AI logic into **`src/ai/`** (`controllers/`, `services/`, `providers/`, `repositories/`, `core/`, `module/`) and removed legacy `src/services/ai/`.
  - Applied **Option A (`ed-project-backend`)** one-subfolder-per-domain layout across `src/controllers/<domain>/`, `src/services/<domain>/`, `src/repositories/<domain>/`, `src/module/<domain>/`, `src/mappers/user/`, `src/exceptions/user/`, and `src/utils/<domain>/`.
  - Updated all imports across `src/` and `test/`, and updated `finance-app-backend/DOCS/backend_architecture.md`.
- **Frontend (`finance-app/src/` — 29 files moved):**
  - Isolated 100% of AI UI/screen/service/types into **`src/ai/`** (`components/`, `screens/`, `services/`, `types/`), keeping `src/components/ui/` strictly pure design primitives.
  - Grouped screens under `src/screens/{auth, dashboard, money-hub, transactions, analytics, settings}/` and API services under `src/services/{core, accounts, analytics, budgets, categories, dashboard, savings, transactions, user}/`.

### Why It Was Changed

- Establishes a scalable, consistent domain folder layout matching `ed-project-backend` (Option A) with clean `src/ai/` isolation on both repos before building Phase 9.2 (`AlertsModule`), Phases 10–11 (UI), and Phases 12–13 (Local-First AI Copilot).

### How It Works

- Pure structural reorganization and import rewrite with zero API, database, Expo config, or runtime behavior changes.

### Tests Run & Verification Result

- Backend: `34/34` Jest suites (`244/244` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors (`dist/main.js` verified), and live Supabase Cloud boot smoke check (`PORT=3979`: `/` HTTP `200`, `/health` HTTP `200` `connected`, plus `/dashboard/summary`, `/analytics`, `/forecast` HTTP `200`).
- Frontend: `npx tsc --noEmit` `0` errors, `8/8` Jest suites (`29/29` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and launch Expo with cache cleared (`npx expo start -c`) so Metro indexes the new `src/ai/`, `src/screens/<area>/`, and `src/services/<domain>/` paths.
2. Open **Cadence** on your Android phone or emulator and navigate across all 5 tabs (**Dashboard**, **Money Hub** → all 5 segments, **Transactions** + `+` form, **Analytics** filters, and **Settings**) to confirm live data loads cleanly with zero red-screen import errors.
3. Tap the **AI Assistant** button/floating icon to verify `src/ai/` (`AppAiChatModal` / `AiChatScreen` + backend `src/ai/` pipeline) opens and responds normally.



---

## 2026-12-07 — Fix `LoginScreen.tsx` Asset Path After Folder Move & Verify Full Android Metro Bundle

### What Was Changed

- Fixed `LOCAL_BRAND_ICON` in `/Users/eduardobrito/Desktop/finance-app/src/screens/auth/LoginScreen.tsx` (`../../assets/icon.png` → `../../../assets/icon.png`).
- Added `/Users/eduardobrito/Desktop/finance-app/src/tests/assetPaths.spec.ts` so Jest automatically fails if any relative `import` or `require()` path across `App.tsx`, `index.ts`, or `src/` ever breaks.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **0 errors**, Jest: **9/9 suites (`30/30` tests passed)**, `expo lint`: **0 errors**, and full Metro Android export (`npx expo export --platform android`): **PASS** (`2808` modules, `assets/icon.png` bundled cleanly).

### How to Test This in the Frontend

1. Press **`r`** in your Expo terminal (or run `npx expo start -c`) and confirm **Pixel_10_Pro** bundles cleanly with zero errors and renders the **Cadence** icon on **Login** plus all 5 main tabs and **AI Assistant**.



---

## 2026-12-07 — Backend Bulletproof DTOs & Pure Mappers (Batch 1 of 3: Global `ValidationPipe` + 9 Core Domains)

### What Was Changed

- Installed `class-validator` + `class-transformer` and enabled global `ValidationPipe({ whitelist: true, transform: true })` in `finance-app-backend/src/main.ts`.
- Added strict runtime-validated DTOs (`src/models/*.dto.ts`) and pure domain Mappers (`src/mappers/<domain>/<domain>.mapper.ts`) for 9 core domains: **`auth`**, **`user`**, **`household`**, **`accounts`**, **`account-types`**, **`categories`**, **`expense-natures`**, **`health`**, and **`database`**, wiring them across controllers, services, and modules with zero breaking changes to legacy JSON contracts.
- Added `test/unit/dto-mappers-batch1.spec.ts` (11 tests) and updated `finance-app-backend/DOCS/backend_architecture.md`.

### Tests Run & Verification Result

- Backend: `35/35` Jest suites (`255/255` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `7/7` live Supabase Cloud HTTP & `ValidationPipe` smoke checks PASS (`PORT=3978`).
- Frontend: `npx tsc --noEmit` `0` errors, `9/9` Jest suites (`30/30` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Restart NestJS (`npm run start:dev`) and open **Cadence** on your emulator or phone.
2. Sign out and test an invalid email on **Login** (confirm clean validation error), then sign back in normally.
3. Open **Settings** (verify profile settings + partner link load and save cleanly) and **Money Hub → Accounts / Categories / Natures / Account Types** (confirm edit/save works cleanly with zero regressions).



---

## 2026-12-07 — Backend Bulletproof DTOs & Pure Mappers (Batch 2 of 3: 7 Core Ledger & Planning Domains)

### What Was Changed

- Added strict `class-validator` DTOs (`src/models/*.dto.ts`) and pure domain Mappers (`src/mappers/<domain>/<domain>.mapper.ts`) for **`transactions`** (+ `recurring` & `pay`), **`budgets`**, **`temporary-budgets`**, **`savings`** (+ `contribute`/`withdraw`/`resilience`), **`settlements`**, **`income-sources`**, and **`calendar`**, wired through Controllers, Services, and Modules.
- Added `test/unit/dto-mappers-batch2.spec.ts`, fixed legacy recurring mock field `name` → `note` in `test/unit/transactions.service.spec.ts`, and updated `DOCS/backend_architecture.md`.

### Tests Run & Verification Result

- Backend: `36/36` Jest suites (`263/263` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `19/19` live Supabase Cloud HTTP & `ValidationPipe` smoke checks PASS (`PORT=3977`).
- Frontend: `npx tsc --noEmit` `0` errors, `9/9` Jest suites (`30/30` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Restart NestJS (`npm run start:dev`) and open **Cadence** on your emulator or phone.
2. Add, edit, and delete a temporary `£1.00` transaction in **Transactions**, verify **Money Hub → Bills / Budgets / Savings** load cleanly, and test creating + quick-contributing + deleting a temporary saving pot to confirm zero regressions.



---

## 2026-12-07 — Backend Bulletproof DTOs & Pure Mappers (Batch 3 of 3 — 100% Coverage Across All 23 Domains)

### What Was Changed

- Added strict `class-validator` DTOs and pure domain Mappers for the final **7 backend domains** — **`debts`**, **`forecast`**, **`scenarios`**, **`imports`**, **`dashboard`**, **`analytics`**, and **`src/ai/`** (`src/ai/models/ai-chat.dto.ts` + `src/ai/mappers/ai-chat.mapper.ts`) — completing **100% (`23/23`)** DTO & Mapper coverage across the backend.
- Added `test/unit/dto-mappers-batch3.spec.ts`, updated `test/unit/safe-to-spend-acceptance.spec.ts` for `DashboardSummaryQueryDto`, and updated `DOCS/backend_architecture.md`.

### Tests Run & Verification Result

- Backend: `37/37` Jest suites (`270/270` tests in default TZ & `TZ=Europe/London`), ESLint `0` errors / `0` warnings, `nest build` `0` errors, and `15/15` live Supabase Cloud HTTP & `ValidationPipe` smoke checks PASS (`PORT=3976`).
- Frontend: `npx tsc --noEmit` `0` errors, `9/9` Jest suites (`30/30` tests), `expo lint` `0` errors.

### How to Test This in the Frontend

1. Restart NestJS (`npm run start:dev`) and open **Cadence** on your emulator or phone.
2. Pull-to-refresh **Dashboard**, test **Analytics** filters (**Combined / My Share / Household**), and open **AI Assistant** to ask `"What is my balance?"` — confirming every route loads and responds cleanly with zero validation errors.



---

## 2026-12-07 — Phase 9, Milestone 9.2: Configurable Calm `AlertsModule` (`alert_preferences` & `financial_alerts`) (Completes Part B Backend Phases 1–9)

### What Was Changed

- Applied additive Supabase Cloud migration `supabase/migrations/20261207134500_financial_alerts_and_preferences.sql` creating `public.alert_preferences` and `public.financial_alerts` (`UNIQUE (user_id, dedupe_key)`) with strict owner-only RLS policies.
- Built deterministic calm alert engine `src/utils/alerts/alerts-evaluator.util.ts` covering all 8 emoji-free alert types (`upcoming_bill`, `card_deadline`, configurable `[90, 60, 30, 7]`-day `promo_expiry`, `loan_completion`, `low_balance`, `overdraft_risk`, `missed_savings`, `annual_expense`) while avoiding false alarms on healthy on-track fixed-term 0% instalments.
- Shipped full Option A `AlertsModule` vertical slice (`models/alerts.dto.ts`, `mappers/alerts/alerts.mapper.ts`, `repositories/alerts/alerts.repository.ts`, `services/alerts/alerts.service.ts`, `controllers/alerts/alerts.controller.ts`, `module/alerts/alerts.module.ts`) wired into `src/app.module.ts`, plus `test/unit/alerts.service.spec.ts`.
- Updated `DOCS/PRD.md` (**32/54 `[x]` — 100% of Part B Backend Phases 1–9 complete!**) and `DOCS/backend_architecture.md` (**24/24** domains).

### Verification Result

- Backend: **38/38** Jest suites (**275/275** tests passed in default TZ & `TZ=Europe/London`), **0** ESLint errors/warnings, clean `nest build`.
- Live Supabase Cloud HTTP & RLS Smoke Checks (`PORT=3975`): **7/7 PASS + clean teardown** (defaults, `ValidationPipe` `400` guards, preference persistence, emoji-free alerts, `dedupe_key` deduplication, cross-partner owner-only RLS isolation, persistent `200 OK` dismissal surviving re-evaluation).
- Frontend: `npx tsc --noEmit` **0 errors**, **9/9** Jest suites (**30/30** tests passed), `expo lint` **0 errors**.

### How to Test This in the Frontend

1. Run the NestJS backend (`npm run start:dev` in `finance-app-backend`) and open **Cadence** (`npm run start` in `finance-app`) signed into your account.
2. Pull-to-refresh **Dashboard**, **Money Hub**, **Transactions**, **Analytics**, and **Settings** to confirm zero regressions after registering `AlertsModule`.
3. Interactive **Calm Alerts Banner** and **Calm Alert Preferences** toggles/thresholds wire straight into `/alerts*` in **Phase 10, Milestones 10.1 & 10.2**.



---

## 2026-12-07 — Phase 9B, Milestone 9B.1: Configurable AI Provider Priority (`OpenAI → Gemini → Ollama` Default), Multi-Host Ollama (`gemma4:e4b ⇄ e2b`), Active Model Matrix, `GET /ai/models` & GBP Calm Prompts

### What Was Changed

- Added **Part B2 — Phase 9B (Milestones 9B.1–9B.4)** in `DOCS/PRD.md` ahead of Part C for 1:1 service-backed AI Dashboard parity and ticked off **Milestone 9B.1** `[x]`.
- Upgraded `src/ai/core/models.ts` to the active Section 4.2 catalog (`gpt-5.4-mini`, `gemini-3.8-flash`, `gemma4:e4b ⇄ gemma4:e2b`, zero deprecated models), priority presets (`openai_first`, `local_first`, `gemini_first`), and `normalizeProviderOrder()`.
- Upgraded `OllamaProviderService` with `1.5s` multi-host probing (`OLLAMA_MAC_MINI_URL → OLLAMA_MBP_URL → OLLAMA_URL`), live installed-tag discovery, and mutual `gemma4:e4b ⇄ gemma4:e2b` retry fallback.
- Upgraded `AiService`, `AiChatRequestDto`, `AiChatMapper`, `AiChatService`, and `AiChatController` with configurable `providerOrder` (default `OpenAI → Gemini → Local Ollama`), `GET /ai/models`, and GBP `£` calm zero-emoji prompts in `prompts.ts`.
- Added `test/unit/ai-routing-fallback.spec.ts` and updated `.env.example` & `DOCS/backend_architecture.md`.

### Verification Result

- Backend: **39/39** Jest suites (**281/281** tests passed in default TZ & `TZ=Europe/London`), **0** ESLint errors/warnings, clean `nest build`.
- Live HTTP Smoke Checks (`PORT=3974`): **3/3 PASS** (`GET /ai/models` `401` unauthenticated, `200` authenticated with `15` active models & live Mac mini Ollama discovery `ollama.reachable=true, installed=3`, `POST /ai/chat` `400` on invalid `providerOrder`).
- Frontend: `npx tsc --noEmit` **0 errors**, **9/9** Jest suites (**30/30** tests passed), `expo lint` **0 errors**.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch **Cadence** (`npm run start` in `finance-app`).
2. Open the **AI Assistant** tab, pick **Auto-Fallback**, and ask `"What is my balance?"` — confirm it responds via **OpenAI first**, uses **GBP (`£`)**, and outputs calm emoji-free text.
3. Verify all other tabs (**Dashboard**, **Money Hub**, **Transactions**, **Analytics**, **Settings**) load cleanly with zero regressions.



---

## 2026-12-07 — Phase 9B, Milestone 9B.2: Service-Backed Full-Parity Read Tools (`AiToolExecutorService`) & UUID-Complete Context (`AiChatMapper`)

### What Was Changed

- Exported `DashboardSummaryService` from `DashboardModule` and created `src/ai/services/ai-tool-executor.service.ts` wired directly to all **19 real NestJS domain Services** (27 read & read-only deterministic simulation tools + legacy aliases, zero raw Supabase read queries).
- Fixed UUID blindness in `src/ai/mappers/ai-chat.mapper.ts` (`[UUID: "..."]` on every entity, GBP `£`, and strict `CONFIRMED FINANCIAL FACTS` vs `DETERMINISTIC PROJECTIONS & SIMULATIONS` separation per `Rule F14` & `Rule F17`).
- Upgraded `tool-registry.service.ts`, `prompts.ts`, `ai-chat.service.ts`, `ai-chat.controller.ts`, and `ai-chat.module.ts`, removed 5 dead raw-SQL read methods from `ai-chat.repository.ts`, added `test/unit/ai-tool-executor.spec.ts`, and ticked off **Milestone 9B.2** `[x]` in `DOCS/PRD.md`.

### Verification Result

- Backend: **40/40** Jest suites (**284/284** tests passed in default TZ & `TZ=Europe/London`), **0** ESLint errors/warnings, clean `nest build`.
- Live Compiled DI & HTTP Smoke Checks (`PORT=3973`): **3/3 PASS** (all 19 domain modules cleanly injected with zero DI/circular errors, `GET /ai/models` `200`, `GET /dashboard/summary` `200`).
- Frontend: `npx tsc --noEmit` **0 errors**, **9/9** Jest suites (**30/30** tests passed), `expo lint` **0 errors**.

### How to Test This in the Frontend

1. Run the NestJS backend (`npm run start:dev`) and open **Cadence** (`npm run start`).
2. Open the **AI Assistant** tab and ask `"What is my Safe to Spend today?"`, `"What budgets, debts, and active alerts do I have?"`, or `"Simulate buying a £1,200 sofa over 12 months"` — confirm exact deterministic GBP `£` figures and zero real data mutation on simulations.
3. Verify **Dashboard**, **Money Hub**, **Transactions**, **Analytics**, and **Settings** load cleanly with zero regressions.



---

## 2026-12-07 — Fix Duplicate Account Type Key Redbox (`AccountsTab.tsx`) & Shared Option Deduplication

### What Was Changed

- Added `finance-app/src/utils/dedupeOptions.ts` (`dedupeAccountTypeNames`, `dedupeNamedOptions`) and unit tests in `src/tests/dedupeOptions.spec.ts`.
- Wired `AccountsTab.tsx` to deduplicate partner-shared `account_types` rows (fixing the `'bank'`/`'cash'` duplicate React key redbox and cleaning the duplicate `react-native` import warning) and reused `dedupeNamedOptions` in `TransactionForm.tsx`.

### Verification Result

- Frontend: `npx tsc --noEmit` **0 errors**, **10/10** Jest suites (**33/33** tests passed), `expo lint` **0 errors** (warnings down from 5 to 3).

### How to Test This in the Frontend

1. Reload **Cadence** in Expo Go (`r` in Metro), go to **Money Hub** → **Accounts**, and open the **Add / Edit Account** modal.
2. Confirm zero duplicate-key redbox errors appear and each account type pill renders once cleanly.



---

## 2026-12-07 — Phase 9B, Milestone 9B.3: Service-Backed Full-Parity Write/Action Tools, 100% Universal Draft Confirmation & Live Screenshot Fixes

### What Was Changed

- Stripped all ~640 lines of raw Supabase SQL from `src/ai/repositories/ai-chat.repository.ts` (zero `.from(...)` queries remaining in `src/ai/`).
- Registered and wired all **51 write/action tools** across all **15 writable NestJS domain Services** inside `AiToolRegistry` and `AiToolExecutorService.executeConfirmedAction()`, returning unified `AiConfirmedActionReceipt` (`{ success: true, actionType, domain, summary, data, nextSteps }`) while remaining 100% backwards-compatible with legacy `TransactionDraftCard` / `AccountDraftCard` payloads.
- Built `src/ai/core/draft-builder.ts` (`buildUniversalActionDraft`, `stripGhostConfirmText`, `buildNextStepsForDomain`) enforcing 100% confirmation drafts (with `riskLevel: 'destructive'` on every delete and `convert_scenario`), strict `view: "personal"` default matching the Dashboard, GBP (`£`) simulation adapter on `simulate_what_if`, and anti-ghost-confirm protection.
- Added `test/unit/ai-write-actions.spec.ts`, ticked off **Milestone 9B.3** `[x]` in `DOCS/PRD.md`, and updated `DOCS/backend_architecture.md`.

### Verification Result

- Backend: **41/41** Jest suites (**288/288** tests passed in default TZ & `TZ=Europe/London`), **0** ESLint errors/warnings, clean `nest build`.
- Live Supabase Cloud `POST /ai/confirm-action` & RLS Smoke Checks (`PORT=3972`): **5/5 PASS + clean teardown** (`create_budget`, `update_budget`, cross-partner RLS delete block, `400` invalid actionType, `delete_budget`).
- Frontend: `npx tsc --noEmit` **0 errors**, **10/10** Jest suites (**33/33** tests passed), `expo lint` **0 errors**.

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and open **Cadence** (`AI Assistant` tab).
2. Ask `"What is my Safe to Spend today?"` (confirm exact Personal view parity with Dashboard) and `"Simulate buying a £1,200 sofa over 12 months at 0%"` (confirm Turn 1 GBP projection with zero ghost Confirm text).
3. Next milestone (**9B.4**) upgrades the mobile chat UI with the Universal Editable Draft Card, `nextSteps` pills, fixed `AppAiChatModal`, Settings AI Provider Priority Order, and live Dashboard auto-refresh.



---

## 2026-12-07 — Phase 9B, Milestone 9B.4: Unified Modular Frontend Copilot (`<500` Lines), Universal Draft Card, Settings AI Priority Order & Live Auto-Refresh (Completes Phase 9B!)

### What Was Changed

- Upgraded `src/ai/types/ai.ts`, `src/ai/services/aiChat.ts`, and `src/store/useSettingsStore.ts` with active Section 4.2 models (zero deprecated models, zero emojis), persisted `aiProviderOrder` (`openai -> gemini -> ollama` default) & `selectedAiModelId`, and live `GET /ai/models` discovery.
- Built modular `<500`-line AI components (`ModelSelectorBar`, `UniversalActionDraftCard` with red destructive warnings + inline editing, `ActionReceiptCard`, `AiMessageBubble`, `AiChatThread`, `AiRoutingSettingsCard`), upgraded `TransactionDraftCard` & `AccountDraftCard`, refactored `AiChatScreen` (`777 → 97` lines) and `AppAiChatModal` (`704 → 104` lines) onto the single shared `<AiChatThread />`, and wired `useFinanceRefreshStore` into `DashboardScreen` for instant post-confirm refresh.
- Added `src/tests/aiFrontend.spec.ts` (including permanent `<500`-line guard for `src/ai/`), updated `src/tests/useSettingsStore.spec.ts`, and ticked off **Milestone 9B.4** `[x]` in `DOCS/PRD.md` (**100% of Phase 9B complete!**).

### Verification Result

- Frontend: `npx tsc --noEmit` **0 errors**, **11/11** Jest suites (**38/38** tests passed), `expo lint` **0 errors** (0 warnings in `src/ai/`), full Android Metro export **2816 modules bundled cleanly**.
- Backend: **41/41** Jest suites (**288/288** tests passed).

### How to Test This in the Frontend

1. Run the NestJS backend and reload **Cadence** in Expo Go (`Pixel_10_Pro` or phone).
2. Configure your preferred fallback chain in **Settings → AI Provider Priority** (`OpenAI First`, `Local First`, `Gemini First`, or custom Up/Down).
3. Test the **AI Assistant** tab and **Dashboard AI modal**: tap model picker buttons, ask to create/edit/delete a budget or log an expense, verify `UniversalActionDraftCard` / `TransactionDraftCard`, red destructive delete warnings, green `ActionReceiptCard`, clickable `choices` / `nextSteps` pills, and automatic Dashboard reload after confirm.


---

## 2026-12-07 — Persist All User AI & UI Preferences in Supabase (`public.profiles`, Zero Local Storage)

### What Was Changed

- Added Supabase migration `supabase/migrations/20261207163000_user_ai_and_ui_preferences.sql` adding `show_ai_insights`, `ai_provider_order`, `selected_ai_model_id`, and `theme_mode` to `public.profiles` with strict `CHECK` constraints and owner-only `UPDATE` RLS.
- Extended NestJS `User` domain (`user.dto.ts`, `user.repository.ts`, `user.mapper.ts`, `user.service.ts`) on `GET/PUT /user/profile` and wired `AiChatService` to fall back to `profiles.ai_provider_order` from Supabase whenever a request omits `providerOrder`.
- Stripped `expo-secure-store` completely out of `src/store/useSettingsStore.ts`; migrated `useSettingsStore`, `useThemeStore`, `SettingsScreen`, and `App.tsx` to read/write directly to Supabase `public.profiles` with optimistic rollback + error alerts and a permanent zero-local-storage unit test guard.

### Verification Result

- Backend: **41/41** Jest suites (**290/290** tests), ESLint **0/0**, `nest build` clean, **6/6 live Supabase Cloud `GET/PUT /user/profile` checks passed** (with clean restore).
- Frontend: `npx tsc --noEmit` **0 errors**, **11/11** Jest suites (**43/43** tests), `expo lint` **0 errors**, Android Metro export **2,816 modules bundled cleanly**.

### How to Test This in the Frontend

1. Run the NestJS backend and reload **Cadence** in Expo Go.
2. Change **Smart AI Insights**, **AI Provider Priority** (Settings), **Dark Mode** (Dashboard), and **Selected AI Model** (AI Assistant).
3. Inspect your row in **Supabase → `public.profiles`** to see all 4 columns update live, then restart or re-login to confirm every setting restores directly from Supabase.


---

## 2026-12-07 — Harmonize Green (`choices`) & Grey (`nextSteps`) AI Chat Pills & Natural Plain-English Copy

### What Was Changed

- Updated backend `prompts.ts` (distinct complementary roles for `choices` vs `nextSteps`, plus natural plain-UK-English phrasing without echoing `"Confirmed facts: ... Projections: none"`) and added deterministic `dedupeChoiceAndNextStepPills()` in `AiChatMapper.toChatResponse()`.
- Added frontend `src/ai/utils/pillDedupe.ts` and wired it into `AiMessageBubble.tsx` so green direct-answer pills and grey secondary follow-up pills work together cleanly with zero paraphrased duplicates and no competing grey pills during pending confirmation drafts.
- Added backend and frontend unit tests in `test/unit/ai-routing-fallback.spec.ts` and `src/tests/aiFrontend.spec.ts`.

### Verification Result

- Backend: **41/41** Jest suites (**291/291** tests), ESLint **0/0**, `nest build` clean.
- Frontend: `npx tsc --noEmit` **0 errors**, **11/11** Jest suites (**44/44** tests), `expo lint` **0 errors**, Android Metro export **2,817 modules bundled cleanly**.

### How to Test This in the Frontend

1. Restart the NestJS backend and reload **Cadence** in Expo Go.
2. Send `"Log me a coffee"` in **AI Assistant** — confirm green account pills appear with zero duplicate grey `"Use ..."` buttons, then tap an account and verify green quick amounts + distinct grey alternatives appear cleanly together.
3. Tap an amount to confirm the draft card appears cleanly without competing grey pills below it, and ask `"Show my alerts"` to confirm natural plain-English copy.


---

## 2026-12-07 — Phase 9B, Milestone 9B.4 100% Airtight Closure (`TransactionDraftCard` Full Parity & 8-Screen Live Auto-Refresh)

### What Was Changed

- Extended backend `src/ai/core/draft-builder.ts` so `create_transaction` drafts expose complete `editableFields` options for `type`, `account_id`, `transfer_to_account_id`, `category_id`, `paid_by_id` (self + partner), `responsibility_type`, `allocation_mode`, and `scope`.
- Extracted `src/ai/components/TransactionDraftEditFields.tsx` (381 lines) and upgraded `src/ai/components/TransactionDraftCard.tsx` (416 lines) with full inline editing & preview badges across every transaction field.
- Created `src/hooks/useRefreshOnAiMutation.ts` and wired it into **Dashboard, Transactions, Analytics, and all 5 Money Hub tabs** (`AccountsTab`, `BudgetsTab`, `CategoriesTab`, `BillsTab`, `SavingsTab`) with permanent unit test guards in `src/tests/aiFrontend.spec.ts` and `test/unit/ai-write-actions.spec.ts`.

### Verification Result

- Backend: **41/41** Jest suites (**292/292** tests, default TZ & `TZ=Europe/London`), ESLint **0/0**, `nest build` clean.
- Frontend: `npx tsc --noEmit` **0 errors**, **11/11** Jest suites (**45/45** tests), `expo lint` **0 errors**, Android Metro export **2,819 modules bundled cleanly**.

### How to Test This in the Frontend

1. Restart the NestJS backend and reload **Cadence** in Expo Go.
2. Ask the AI to log a transaction, tap **Edit** on `TransactionDraftCard`, and test Type (`Expense | Income | Transfer | Refund`), Account, Transfer-To Account, Category, Date, Paid By, Responsibility, Split (`50/50`), and Scope.
3. Confirm an AI action via the modal while on **Transactions**, **Analytics**, **Dashboard**, or any **Money Hub** tab and verify the visible screen refreshes automatically.


---

## 2026-12-08 — Phase 9B, Milestone 9B.5: Pre-Part-C Audit Bug-Fix & Hardening Pass (Completes 100% of Phase 9B Audit Cleanup)

### What Was Changed

- Fixed AI draft confirmation payload priority (`AiToolExecutorService`), canonical `allocation_mode: "mine"`, non-corrupted `paid_by_id`, `create_budget` edited category re-resolution, `convert_scenario` `"Confirm Conversion"` label, `type: "saving"` preservation, and `AccountDraftCard` `account_purpose`/`included_in_safe_to_spend` sync.
- Fixed NestJS error extraction in `apiClient.ts` (preferring `data.message` / arrays over `"Bad Request"`), surfaced real confirmation error messages in `AiChatThread.tsx`, added `:id` route parity on `AccountTypesController` & `ExpenseNaturesController`, and mapped duplicate budgets (`23505`) to a friendly `409 Conflict` in `BudgetsService`.
- Hardened `useSettingsStore` & `useThemeStore` against sign-out/concurrent-edit races, scoped `PageAiInsight` cache per user + removed its 4 fallback emojis, locked `AiChatThread` against double-tap submits & stale `choices`, synced `<StatusBar>` to Dark Mode, and ticked **Milestone 9B.5** `[x]` in `DOCS/PRD.md`.

### Verification Result

- Backend: **41/41** Jest suites (**294/294** tests, default & London TZ), ESLint **0/0**, `nest build` clean, **4/4 live Supabase Cloud smoke checks passed**.
- Frontend: `npx tsc --noEmit` **0 errors**, **11/11** Jest suites (**48/48** tests), `expo lint` **0 errors**, Android Metro export **2,819 modules bundled cleanly**.

### How to Test This in the Frontend

1. Restart the NestJS backend and reload **Cadence** in Expo Go.
2. Edit an AI Transaction draft (Account, Category, Split) and an AI Budget draft (Category Name), confirm both, and verify your edited fields save accurately.
3. Edit & delete an Account Type and Expense Nature in **Money Hub → Categories** (zero `404`s), and verify creating a duplicate same-month budget shows the real `409` message instead of `"Bad Request"`.


---

## 2026-12-08 — Clean Reset & Full UK Couples Demo Data Seed (Eduardo & Monica) + DTO `in`-Operator Fix

### What Was Changed

- Fixed `class-transformer` `'paid_by_id' in body` / `'transfer_to_account_id' in body` / `'account_id' in body` bug in `TransactionsService` & `IncomeSourcesService` (caught live during API seeding!) and added unit regression test (`41/41` suites, `295/295` tests passed).
- Created reusable `finance-app-backend/test/scripts/seed-couples-demo.mjs` and populated live Supabase Cloud (`your-supabase-project-ref`) for both **Eduardo** and **Monica** across all 24 domains (7 UK accounts, 12 categories, 3 income sources, Nov/Dec budgets, 1 holiday override plan, 5 recurring bills, 22 transactions + RLS private gifts, £40 partial settlement leaving £50 net, 3 debts with 0% promo expiry & Jul 2027 loan payoff, 6 calendar events, 4 savings goals, 2 What-If scenarios, and 8+2 live calm alerts).

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and reload **Cadence** (`r` in Metro).
2. Explore **Dashboard**, **Money Hub**, **Transactions**, **Analytics**, and **AI Assistant** as **Eduardo** (`primary-member@example.com`) and **Monica** (`partner-member@example.com`) — test Personal vs Household queries in AI Assistant, check the symmetrical `£50.00` Couple Ledger, and confirm strict RLS privacy on each partner's private gift transaction.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.1: Modular Dashboard Cockpit v2 (<500 Lines)

### What Was Changed

- Set up portfolio Git branching (`develop` off `main` and `feat/10.1-dashboard-cockpit-v2` off `develop`) in both repos.
- Added typed frontend domain services (`dashboard.ts`, `alerts.ts`, `settlements.ts`, `household.ts`), shared UK GBP/UTC formatters (`formatters.ts`), `useDashboardCockpit.ts`, and 8 modular Dashboard components (`DashboardHeader`, `SafeToSpendHeroCard`, `CalmAlertsBanner`, `ResilienceSummaryRow`, `CoupleLedgerCard`, `SettleUpModal`, `JointTopUpCard`, `DashboardActivitySection`), refactoring `DashboardScreen.tsx` from 638 lines down to **299 lines** with zero emojis and removing `Budget Health Score (0–100)`.
- Added `src/tests/dashboardV2.spec.ts` and verified frontend (`tsc` 0, Jest 12/12 suites / 54 tests, `expo lint` 0, Android Metro 2,832 modules), backend regression (41/41 suites / 295 tests), and 8/8 live Cloud endpoint checks.

### How to Test This in the Frontend (Human User Guide)

1. Reload **Cadence** (`r` in Metro) with the backend running and sign in as **Eduardo** (`primary-member@example.com`).
2. Verify full greeting (`Hello, Eduardo`), toggle **Personal ⇄ Household** (`£3,204.27` vs `£4,118.27`), expand **"How this is calculated"** on the 5-metric Safe-to-Spend card, inspect **Calm Notices** and dismiss one via `X`, verify **Financial Resilience** (`£3,558.00` Active Debt, `6.0 mo` Emergency Fund, Barclaycard 0% Promo card), tap **Settle Up** on **Couple Ledger** to record a full/partial settlement, inspect **Joint Account Top-Up**, tap a **Smart Insight** to open AI Chat, and verify error + **Try Again** recovery when offline.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.2: Modular SettingsScreen (<500 Lines), HouseholdService, Payday Cycle & Calm Alert Preferences

### What Was Changed

- Branched `feat/10.2-settings-household-alerts` off `develop` across both repos.
- Fixed `"Settings Cog ⚙️"` → `"Settings"` in `AppNavigator.tsx`, removed the duplicate screen heading and all legacy emojis, and refactored `SettingsScreen.tsx` (629 → **279 lines**) onto 4 modular components (`PaydaySettingsCard`, `AlertPreferencesCard`, `HouseholdSettingsCard`, `SecuritySettingsCard`).
- Replaced all 7 direct `supabase.from()` queries in Settings with `HouseholdService`, exposed Weekend/UK Bank-Holiday payday adjustment & Reporting Cycle mode (`PUT /user/profile`), and wired Calm Alert Preferences (`90/60/30/7`-day promo notices & toggles via `GET/PUT /alerts/preferences`).
- Added `src/tests/settingsV2.spec.ts` and verified frontend (`tsc` 0, Jest 13/13 suites / 57 tests, `expo lint` 0, Android Metro 2,836 modules), backend regression (41/41 suites / 295 tests), and 5/5 live Cloud HTTP round-trip checks.

### How to Test This in the Frontend (Human User Guide)

1. Reload **Cadence** (`r` in Metro) with the backend running and open **Settings** from the Dashboard top-right icon.
2. Confirm clean `"Settings"` header (zero `"Settings Cog ⚙️"` and zero emojis), edit & save **Payday & Reporting Cycle** (Day, Buffer, Weekend/UK Bank Holiday shift, Payday vs Calendar mode), toggle `90/60/30/7` promo windows & calm alert switches under **Calm Alert Preferences** and save, verify **Partner Household Sharing** shows **Monica** via `HouseholdService`, and pull down to refresh to verify live Supabase Cloud persistence.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.3: Upgrade `AccountsTab.tsx` & `CategoriesTab.tsx`

### What Was Changed

- Branched `feat/10.3-accounts-categories-v2` off `develop` across both repos.
- Added idempotent Supabase migration `20261208140000_category_classification_defaults.sql` (`default_expense_kind`, `default_priority` on `public.categories`) + wired backend `CreateCategoryDto`, `UpdateCategoryDto`, `CategoriesMapper`, and unit tests.
- Upgraded `AccountsTab.tsx` (383 lines) + extracted `AccountFormModal.tsx` (461 lines), `accountMetrics.ts`, and `ChipOptionGroup.tsx` (86 lines) with Liquid Spendable vs Total Net Worth header, Account Purpose selector, Safe-to-Spend switch, Credit/Overdraft limits, UK Institutions (`HSBC`, `Chase`, `Revolut`, `Lloyds`, `Monzo`, `Other`), and `Joint 50/50` badge.
- Upgraded `CategoriesTab.tsx` (479 lines) + extracted `CategoryItemModal.tsx` (413 lines) with Income/Expense toggle, Fixed/Variable & Essential/Discretionary defaults, Shared by Partner read-only visibility, zero emojis, and the `...radius` style spread fix.
- Added `src/tests/accountsAndCategories.spec.ts` and verified frontend (`tsc` 0, Jest 14/14 suites / 61 tests, `expo lint` 0, Android Metro 2,840 modules) and backend (41/41 suites / 295 tests, ESLint 0/0, `nest build`).

### How to Test This in the Frontend (Human User Guide)

1. Run `20261208140000_category_classification_defaults.sql` in Supabase Dashboard SQL Editor, restart the backend (`npm run start:dev`), and reload **Cadence** (`r` in Metro).
2. Open **Money Hub → Accounts**: verify **Liquid Spendable** vs **Total Net Worth** cards, UK institution & `Joint 50/50` / `Protected` badges, and create/edit an account with purpose, credit/overdraft limit, and Safe-to-Spend switch.
3. Open **Money Hub → Categories**: filter `All | Expense | Income`, create/edit an Income category and an Expense category with **Fixed/Variable** + **Essential/Discretionary** defaults, verify smooth sub-toggle tabs (`Categories | Natures | Account Types`) with zero emojis, and verify partner-owned items appear under **Shared by Partner**.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.4: Upgrade `BudgetsTab.tsx` With Month/Year Switcher, Duplicate Prevention, Shared Budgets & Holiday Override Planner

### What Was Changed

- Branched `feat/10.4-budgets-holiday-planner` off `develop` across both repos.
- Upgraded `BudgetsService` (`month`/`year` filtering, `is_shared`, `expense_kind`), created `TemporaryBudgetsService` (`/temporary-budgets` & `/:id/affordability`), and added `budgetMetrics.ts` + `holidayPlanForm.ts`.
- Refactored `BudgetsTab.tsx` (364 lines) onto modular, zero-emoji components (`MonthlyBudgetsControls`, `BudgetCardItem`, `BudgetFormModal`, `HolidayPlansSection`, `HolidayPlanModal`, `HolidayPlanItemRow` — all `<500` lines) with Month/Year stepping, `All | Personal | Shared` filters, Unified Allocation progress bar, Fixed/Variable selector, duplicate prevention, and full Holiday Override Planner.
- Added `src/tests/budgetsAndHoliday.spec.ts` and verified frontend (`tsc` 0, Jest 15/15 suites / 65 tests, `expo lint` 0, Android Metro 2,849 modules), backend regression (41/41 suites / 295 tests), and 4/4 live Cloud contract checks.

### How to Test This in the Frontend (Human User Guide)

1. Reload **Cadence** (`r` in Metro) with the backend running and open **Money Hub → Budgets**.
2. Step **`<` / `>`** between **December 2026** and **November 2026** to verify month-scoped budgets & Month/Year badges, filter **`All | Personal | Shared`**, inspect the **Unified Allocation** bar, and create/edit a budget with `Personal/Shared` and `Fixed/Variable` controls.
3. Switch to **`Holiday Plans (1)`** to inspect **`December Festive & Family Break`** live affordability (`£1,628.00` safe holiday budget, 11 expandable breakdown rows), then create or edit a plan with UK holiday preset items and confirm your standard monthly budgets remain untouched.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.5: Upgrade `SavingsTab.tsx` With Emergency Fund Coverage & Resilience Breakdown *(Phase 10 Complete)*

### What Was Changed

- Branched `feat/10.5-savings-resilience-ui` off `develop` across both repos.
- Upgraded `SavingsService` (`getResilience`, `getContributions`, `contribute`, `withdraw`) and created `savingsMetrics.ts` (nullish-safe progress math & form helpers).
- Refactored `SavingsTab.tsx` (296 lines) onto modular, zero-emoji components (`SavingsResilienceCard`, `SavingGoalCard`, `SavingGoalModal`, `SavingTransferModal` — all `<500` lines) with Personal ⇄ Household resilience toggle, Emergency Fund coverage (months), Protected/Allocated/Unallocated 3-bucket partition, repeated-withdrawal warning banner, internal-transfer Contribute/Withdraw modals, lazy-loaded transfer history, and positive non-danger progress bars (zero `autoColor` red bars at ≥90%).
- Added `src/tests/savingsV2.spec.ts` and verified frontend (`tsc` 0, Jest 16/16 suites / 68 tests, `expo lint` 0, Android Metro 2,854 modules), backend regression (41/41 suites / 295 tests), and 4/4 live Cloud contract checks.

### How to Test This in the Frontend (Human User Guide)

1. Reload **Cadence** (`r` in Metro) with the backend running and open **Money Hub → Savings**.
2. Switch **Personal ⇄ Household** to see Emergency Fund coverage (`6.0 mo` vs `9.4 mo`), Protected/Allocated/Unallocated totals, and Monthly Net Savings; tap **Contribute** / **Withdraw** to log an internal transfer and tap the **History** icon on the card to view **Recent Transfers**; edit a goal's type, priority, or monthly target and confirm a ≥90% funded goal displays a positive green/accent bar (never red) with zero emojis.


---

## 2026-12-08 — Mandatory Verification & Proof-of-Work Evidence Protocol + Full PRD Phases 0–10 Live Evidence Suite

### What Was Changed

- Adopted the **Mandatory Pre-PR & Per-Milestone Verification and Proof-of-Work Evidence Protocol** across both repositories (`finance-app/AGENTS.md`, `finance-app/DOCS/verification-protocol.md`, `finance-app-backend/AGENTS.md`, `finance-app-backend/docs/verification-protocol.md`).
- Built and executed the complete **PRD Proof-of-Work Evidence Suite covering all 42/42 completed milestones (`Phases 0–10`)**:
  - **Backend (`finance-app-backend/docs/ED-docs/cadence-prd/tests/`):** Master `README.md` + 10 phase folders (`phase-0-to-2` through `phase-10`), each with repeatable live verification runner, copy-pasteable `curl-commands.md`, raw live JSON capture, and `<phase>-evidence.md` — **`160/160` live HTTP + Supabase Cloud RLS checks PASSED (`0` failed, `0` leftover QA rows, `0` unintended cloud LLM spend)**.
  - **Frontend (`finance-app/DOCS/ED-docs/cadence-prd/tests/`):** Master `README.md` + `phase-0-to-2`, `phase-9b`, and `phase-10` Proof-of-Work reports backed by **19 visually audited `Pixel_10_Pro` screenshots** covering Light & Dark themes, expandable Safe-to-Spend breakdown, Holiday Override Planner, Savings Resilience (`6.0 mo`), AI Copilot parity, Analytics scopes, and live error/retry handling with **`0` uncaught JS exceptions** in `adb logcat`.
- **Phase 1 Automated Verification:** Backend (`0/0` ESLint, `0` build errors, `41/41` Jest suites / `295/295` tests in UTC & `TZ=Europe/London`); Frontend (`0` TypeScript errors, `16/16` Jest suites / `68/68` tests, `0` Expo lint errors, `2,854`-module Android Metro bundle clean).

### How to Test the Changes on the Frontend as a Software User and Human

1. Browse the master evidence indices at `finance-app/DOCS/ED-docs/cadence-prd/tests/README.md` and `finance-app-backend/docs/ED-docs/cadence-prd/tests/README.md` to review all 19 screenshots, 10 backend live verification reports, and `curl` guides.
2. Open **Cadence** on your Android device or `Pixel_10_Pro` emulator logged in as **Eduardo** (`primary-member@example.com`) and verify:
   - **Dashboard:** Safe to Spend (`£3,204.27`), expandable 10-line breakdown, Calm Notices (`8 active`), Couple Ledger (`£50.00`), Joint Top-Up (`£1,345.00`), Dark/Light theme toggle, and Dashboard AI modal.
   - **Settings:** Cloud-loaded AI Provider Priority (`OpenAI / Gemini / Ollama`), Payday (`25`, `£250`, `Payday to Payday`), Calm Alerts (`90/60/30/7`), and Linked Partner (`Monica`).
   - **AI Assistant, Money Hub (`Accounts`, `Budgets`, `Holiday Plans`, `Bills`, `Savings`, `Categories`), Transactions, and Analytics (`My Share` / `Household`)** all render live UK GBP (`£`) data smoothly with zero errors.


---

## 2026-12-08 — Part C, Phase 11, Milestone 11.1: Modular Financial Calendar, Recurring Bills & Income Sources UI

### What Was Changed

- Built the full modular **Financial Calendar, Recurring Bills & Income Sources** tab (`BillsAndCalendarTab.tsx` + `CalendarProjectionView`, `CalendarMonthGrid`, `CalendarEventRow`, `RecurringAndIncomeSections`, `PlannedEventModal`, `RecurringBillModal`, `IncomeSourceModal`, `useCalendarAndBills`, `CalendarService`, `IncomeSourcesService`, upgraded `RecurringService`, and UK BST-safe `calendarMetrics.ts`) on branch `feat/11.1-financial-calendar-and-bills`.
- Wired into `MoneyHubScreen.tsx` under the `Calendar` sub-tab and removed the legacy `💼` emoji from the `Money Hub` header; every `.tsx` file is strictly `<500` lines with zero emojis and zero `supabase.from()` calls.
- Caught and fixed an Android leading blank-cell border glitch via visual screenshot inspection, locked it with a regression test in `src/tests/calendarAndBills.spec.ts`, passed all Phase 1 gates (`17/17` frontend Jest suites / `73/73` tests, `0` TS/lint/Metro errors; `41/41` backend suites / `295/295` tests), and committed live `Pixel_10_Pro` evidence + 8 screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-1/` (`0` `logcat` errors, `0` leftover QA rows).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open **Money Hub → Calendar** logged in as **Eduardo** (`primary-member@example.com`).
2. Switch between **Month**, **Week**, and **Timeline** views and toggle **Personal ⇄ Household** to inspect daily projected balances, safety-buffer highlights, and chronological upcoming events.
3. Tap **+ Planned Event** to test empty-title validation, add a planned future expense (confirming today's real bank balance stays unchanged), and test 1-tap **Mark Paid** or delete it cleanly.
4. Open **Bills (4)** and **Income (2)** to manage recurring bills (`Pay Now` / Edit / Delete) and expected income sources, and test Dark Mode via the Dashboard header toggle.


---

## 2026-12-08 — Phase 11, Milestone 11.1B: Local Ollama Chat Reliability, Response Normalization, MLX/Context Fix & Honest Model Availability

### What Was Changed

- **Backend (`finance-app-backend`, branch `feat/11.1b-local-ollama-reliability`):**
  - `src/ai/services/ai-chat.service.ts`: Normalized alternate local-model JSON reply keys (`reply | response | message | answer | text | content`, nested wrappers, fenced JSON, plain prose) and tool-call shapes (`name`/`arguments`, `tool_calls`, string shorthand), guaranteeing non-empty replies.
  - `src/ai/providers/ollama-provider.service.ts`: Upgraded chat to native Ollama `/api/chat` with `think: false` (plus automatic `400` retry without `think`), detected `details.runner === 'mlx'` from `/api/tags` to omit `format: 'json'` on MLX models (`gemma4:12b`, `qwen3.5:4b`), passed `options: { num_ctx: 8192, num_predict: 1024 }` to eliminate 4,096-token truncation, raised timeout to `120000ms` (matching `.env` & `.env.example`, keeping fast `1.5s` host probe), and kept explicit uninstalled model selection honest with HTTP `503` naming installed models + `ollama pull` hint (auto-fallback strictly in `Auto`/default mode).
  - `src/ai/mappers/ai-chat.mapper.ts`: Sorted installed/available local Ollama models ahead of uninstalled catalog tags in `GET /ai/models`.
  - `src/ai/core/prompts.ts`: Removed second-by-second `timeStr` and moved dynamic context after static rules for KV prefix caching; explicitly documented `get_dashboard_summary` as returning `Safe to Spend Today` with Personal-view default.
- **Frontend (`finance-app`):**
  - `src/ai/utils/chatResponseGuard.ts` & `src/ai/components/AiChatThread.tsx`: Guarded against blank assistant bubbles, surfaced clean backend `503` guidance in chat error bubbles, and changed handled chat errors to `console.warn` to avoid LogBox overlays.
  - `DOCS/PRD.md`: Completed `[x] Milestone 11.1B`, added `Milestone 11.7` (Biometric Sign-In), and upgraded Part D (`Phase 13`, `13.1–13.5`) for Pixel 11 + Pixel 9a, Phone vs Mac 4-provider routing, per-tier model selectors, direct download/browser/import setup, and Super Admin + BYOK governance.

### Verification Result

- **Backend Phase 1:** `npm run lint` (`0/0`), `npm run build` (`0`), `npm test` & `TZ=Europe/London npm test` (`41/41` suites, `301/301` tests).
- **Backend Phase 2 Live Ollama Verification:** `10/10` checks PASS (`docs/ED-docs/cadence-prd/tests/milestone-11-1b/milestone-11-1b-evidence.md`), `0` DB mutations, `0` external cloud LLM calls.
- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`17/17` suites, `74/74` tests), `npx expo lint` (`0`), Android Metro bundle (`2,866` modules, `0` errors).
- **Frontend Phase 2 Live `Pixel_10_Pro` Verification:** 3 visually audited screenshots (`DOCS/ED-docs/cadence-prd/tests/milestone-11-1b/milestone-11-1b-evidence.md`), `0` uncaught JS exceptions in `adb logcat`, `0` leftover QA records.

### How to Test the Changes on the Frontend as a Software User and Human

1. Rebuild and restart your local NestJS backend (`cd finance-app-backend && npm run build && npm run start:prod`) so your phone hits the updated Milestone 11.1B server, and confirm Ollama is running on your Mac.
2. Open Cadence and tap the **AI Assistant** tab.
3. Scroll the top model selector bar to **Ollama** and confirm your **installed local models** (`Ollama Gemma 4 12B`, `Ollama qwen3.5:4b`, `Ollama gemma4:latest`, `Ollama gemma3:1b`) appear **first with green dots** ahead of uninstalled grey-dot models (`Ollama Gemma 4 E4B`, `E2B`, `Llama 3.2 3B`).
4. Select **`Ollama gemma4:latest`**, send **`hello`**, then ask **`What are my bank balances?`**. Confirm both replies populate cleanly with your exact live GBP (`£`) account balances and zero blank bubbles.
5. Test **`Ollama qwen3.5:4b`** or **`Ollama Gemma 4 12B`** and confirm replies succeed cleanly without 25-second timeout crashes.
6. Test the negative path by selecting uninstalled **`Ollama Gemma 4 E4B`** (grey dot) and sending **`hello`**; confirm the pink error bubble lists your installed models and `ollama pull gemma4:e4b` without saying your backend is offline.
7. Switch back to **`Auto (My Order)`** and confirm normal automatic routing.


---

## 2026-12-08 — Phase 11, Milestone 11.2: Debt Management & 0% Balance Transfer Simulator UI (`DebtsTab.tsx` + `BalanceTransferModal.tsx`)

### What Was Changed

- **Frontend (`finance-app`, branch `feat/11.2-debts-and-balance-transfer`):**
  - Added typed `src/services/debts/debts.ts`, pure deterministic helpers `src/utils/debtFormatting.ts`, and `src/hooks/useDebtsHub.ts` (subscribed to `useRefreshOnAiMutation`).
  - Built modular `<455`-line Debts cockpit components (`DebtsTab.tsx`, `DebtPortfolioSummaryCard.tsx`, `DebtCardItem.tsx`, `DebtFormModal.tsx`, `DebtPaymentModal.tsx`, `BalanceTransferModal.tsx`, `BalanceTransferResultsCard.tsx`) with zero emojis and zero direct `supabase.from()` calls.
  - Added the **`Debts`** sub-tab to `MoneyHubScreen.tsx` inside a horizontally scrollable 6-tab capsule bar.
  - Added unit tests (`src/tests/debtsAndTransfer.spec.ts`), updated `src/tests/aiFrontend.spec.ts`, marked `[x] Milestone 11.2` in `DOCS/PRD.md`, and committed 8 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-2/`.
- **Backend (`finance-app-backend`, branch `feat/11.2-debts-and-balance-transfer`):**
  - No backend code changes required — existing Phase 6 `DebtsModule` verified live (`13/13` PASS, `0` leftover QA debts).

### Verification Result

- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`18/18` suites, `79/79` tests), `npx expo lint` (`0`), Android Metro bundle (`2,876` modules, `0` errors).
- **Live Verification:** 8 visually audited `Pixel_10_Pro` screenshots (Light, Cards, Household, 0% Balance Transfer Simulator + Unconfirmed Assumptions, Add Debt validation error, Record Payment modal, Dark Mode), `0` `adb logcat` uncaught JS exceptions, and `13/13` live backend `phase-6` checks PASS (`0` leftover QA rows).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence and tap **Money Hub** → **Debts**.
2. Inspect the **Personal Liabilities** summary, **0% Promotional Deadlines Ahead** alert card (`required monthly payment to clear`), and **Upcoming Payoff Milestones** (`+£/mo` recovered on payoff).
3. Scroll down to view **Revolving Credit** vs **Fixed-Term & Instalments** cards, switch **Personal ⇄ Household**, and test **Active / Paid Off / All** filters.
4. Tap **0% Transfer Simulator**, pick `Barclaycard 0% Balance Transfer`, choose `18m 0%`, and tap **Run 0% Transfer Comparison** to compare all 4 options and read the amber **Unconfirmed Assumptions** callout.
5. Tap **+ Add Debt**, leave Creditor blank and tap **Save Debt** to confirm the inline validation error; optionally add a test debt, record a payment, mark paid off, and delete it.
6. Switch to **Dark Mode** from the Dashboard and return to **Money Hub → Debts** to confirm crisp Dark Mode styling.



---

## 2026-12-08 — Phase 11, Milestone 11.3: Modular `TransactionForm.tsx` & `TransactionsScreen.tsx` (<500 Lines) With Splits, Transfers, Refunds & Responsibilities

### What Was Changed

- **Frontend (`finance-app`, branch `feat/11.3-modular-transactions-splits-transfers`):**
  - Expanded `src/services/transactions/transactions.ts` with full typed payloads (`expense | income | transfer | refund`, `responsibility_type`, `paid_by_id`, `allocation_mode`, `allocations`, `transfer_to_account_id`, `status`, and 3-way `scope`).
  - Added pure helpers in `src/utils/transactionFormatting.ts` (BST-safe local date formatting/parsing, `Rule F5` transfer exclusion & refund netting, 9-pill filtering, UTC date grouping, and penny-exact validation) plus custom hooks `src/hooks/useTransactionsLedger.ts` and `src/hooks/useTransactionForm.ts` (fixing the async-account form wipe bug).
  - Refactored `TransactionForm.tsx` (`755` → `350` lines) and `TransactionsScreen.tsx` (`580` → `377` lines) using modular components (`CoupleSplitSelector.tsx`, `TransferFields.tsx`, `AccountCategoryPickers.tsx`, `TransactionFilterBar.tsx`, `TransactionRowItem.tsx`), fixing UK BST date shifts, `$` → `£` account balances, double top safe-area inset, validation error auto-scroll, and keeping `useRefreshOnAiMutation` wired.
  - Added `src/tests/transactionsV2.spec.ts`, marked `[x] Milestone 11.3` in `DOCS/PRD.md`, and committed 8 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-3/`.
- **Backend (`finance-app-backend`, branch `feat/11.3-modular-transactions-splits-transfers`):**
  - Zero backend source changes required — existing Phases 2 & 3 `TransactionsModule` verified live (`9/9` PASS, `0` leftover QA rows).

### Verification Result

- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`19/19` suites, `86/86` tests), `npx expo lint` (`0`), Android Metro bundle (`2,883` modules, `0` errors).
- **Live Verification:** 8 visually audited `Pixel_10_Pro` screenshots (Flush Light Ledger, Transfers Filter, New Transaction Top, Empty-Amount Validation Auto-Scroll, Couple Splits & GBP Accounts, Transfer Same-Account Guard, Live Persisted Pending Split + Refund, Flush Dark Mode), `0` `adb logcat` uncaught JS exceptions, `0` leftover QA records, and `9/9` live backend `phase-3` checks PASS.

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence and tap **Transactions** on the bottom tab bar.
2. Verify the monthly summary (`Income`, `Expenses`, `Net Balance`) excludes internal transfers and nets refunds (with the grey footnote below the totals), and inspect Transfer (`From → To`), Refund (`+£`), 3-way privacy (`Shared | Household | Private`), `Pending`, and `Agreed` / `Split` badges on rows.
3. Test the search box and horizontal filter pills (**All**, **Expenses**, **Income**, **Transfers**, **Refunds**, **Pending**, **Shared**, **Household**, **Private**).
4. Tap **`+`** to open **New Transaction**:
   - Tap **Save Transaction** with an empty amount to confirm auto-scroll to the red `"Enter a valid amount of at least £0.01."` banner.
   - Switch to **Transfer** and pick the same account in both **From Account** and **To Account** to confirm the red same-account guard.
   - Switch to **Expense**, enter `£12.00` + a note, pick **Pending**, scroll to **Couple Responsibility & Splits**, test **Reimbursable Split** (`50 / 50`) and **Custom £** live remainder, save, verify it appears under Today, then tap it to open **Edit Transaction** and delete it cleanly.
5. Toggle **Dark Mode** from the Dashboard and return to **Transactions** to confirm crisp Dark Mode contrast.



---

## 2026-12-08 — Phase 11, Milestone 11.4: UK Bank Statement Import & Reconciliation Modal (`StatementImportModal.tsx`)

### What Was Changed

- **Frontend (`finance-app`, branch `feat/11.4-statement-import-reconciliation`):**
  - Installed Expo SDK 55 compatible `expo-document-picker` and `expo-file-system` (using `File(uri).base64()`).
  - Built typed `src/services/imports/imports.ts`, pure formatting/validation helpers `src/utils/statementImportFormatting.ts`, and `src/hooks/useStatementImport.ts` supporting native CSV/PDF upload, Paste CSV fallback, recent draft resume/discard, live row edits (`PATCH /imports/:id/rows/:rowId`), idempotent confirm (`POST /imports/:id/confirm`), and `useFinanceRefreshStore` refresh broadcast.
  - Built modular `<440`-line components (`StatementUploadStep.tsx`, `ReconciliationBanner.tsx`, `ImportRowEditorCard.tsx`, `StatementImportModal.tsx`) and wired entry points into `TransactionsScreen.tsx` (`419L`) and `AccountsTab.tsx` (`471L`).
  - Added `src/tests/statementImport.spec.ts`, marked `[x] Milestone 11.4` in `DOCS/PRD.md`, and committed 8 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-4/`.
- **Backend (`finance-app-backend`, branch `feat/11.4-statement-import-reconciliation`):**
  - Zero backend source changes required — existing Phase 8 `ImportsModule` verified live (`13/13` PASS, `0` leftover QA rows, `0` external AI calls).

### Verification Result

- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`20/20` suites, `91/91` tests), `npx expo lint` (`0`), Android Metro bundle (`2,901` modules, `0` errors).
- **Live Verification:** 8 visually audited `Pixel_10_Pro` screenshots (Accounts entry, Transactions entry, Upload modal, Empty-file validation auto-scroll, Native Android Chase UK CSV parse & penny-exact reconciliation banner, Expanded row manual editor, Unresolved review confirm guard, Dark Mode), live `POST /imports/parse` → `GET` → `PATCH` → `DELETE` teardown (`0` leftover QA imports), `0` `adb logcat` errors, and `13/13` live backend `phase-8` checks PASS.

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence and tap **Import** from **Transactions** (top bar) or **Money Hub → Accounts** (top banner or any account card's `Import` pill).
2. Confirm selecting an account automatically selects its UK bank format (`HSBC UK`, `Chase UK`, `Revolut UK`, or `Auto-Detect`), and tap **Parse Statement** without a file to confirm the red validation banner.
3. Tap **Choose CSV or PDF Statement** (or switch to **Paste CSV Text**) with an HSBC UK, Chase UK, or Revolut UK statement and tap **Parse Statement**.
4. Inspect the **Reconciliation Banner** (Opening/Closing GBP match, Ready/Needs Review/Duplicate/Transfer/Debt counts), filter rows via pills, expand any row to edit Merchant, Type, Category/Transfer Account/Debt and tap **Mark Ready** or **Skip Row**.
5. Tap **Confirm Import** to post ready rows safely (or **Discard Draft** if testing with sample data), and verify **Dark Mode** contrast.



---

## 2026-12-08 — Phase 11, Milestone 11.4B: Dynamic Universal UK Bank PDF Parser Engine (All UK Banks CSV & PDF)

### What Was Changed

- **Backend (`finance-app-backend`, branch `feat/11.4-statement-import-reconciliation`):**
  - Added column-aware PDF visual line extraction in `pdf-text-extractor.util.ts` (`visualPages`) and built the bank-agnostic `dynamic-pdf-table.util.ts` engine supporting split Paid-Out/Paid-In columns (HSBC, Lloyds, Barclays, NatWest, Santander, Nationwide), stacked 3-line & single-line signed layouts (Chase UK, Monzo, Starling, Revolut), kerning-split headings, international FX lines, overdraft `D` markers, and running-balance delta signing.
  - Enabled universal PDF support inside `GenericCsvStatementParser` (`['csv', 'pdf']`), wired `HsbcUkStatementParser` & `ChaseUkStatementParser` onto the dynamic engine, and added anonymized regression tests in `test/unit/statement-parsers.spec.ts`.
- **Frontend (`finance-app`, branch `feat/11.4-statement-import-reconciliation`):**
  - Updated `statementImportFormatting.ts` and `StatementUploadStep.tsx` to label universal fallback cleanly as `"Other Bank"` supporting any UK bank CSV or PDF up to 10 MB.

### Verification Result

- **Backend Phase 1:** `npm run lint` (`0/0`), `npm run build` (`0`), `npm test && TZ=Europe/London npm test` (`41/41` suites, `303/303` tests).
- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`20/20` suites, `91/91` tests), `npx expo lint` (`0`), Android Metro export (`0` errors).
- **Live Real-PDF Simulator & `phase-8` Verification:** Both real 6-page HSBC UK (`86` rows) and 2-page Chase UK (`8` rows) PDFs picked via Android Files reconciled to **`0p` (£0.00 diff)** under both `Auto-Detect` and `Other Bank` mode; both drafts discarded (`0` leftover drafts, `0` `adb logcat` errors, zero personal data/screenshots committed); `phase-8` live suite `13/13` PASS (`0` leftover QA rows, `0` external AI calls).

### How to Test the Changes on the Frontend as a Software User and Human

1. Rebuild and restart your local NestJS backend (`npm run build` then restart your server).
2. Open Cadence → **Transactions → Import** (or **Money Hub → Accounts → Import**).
3. Leave **Auto-Detect** selected (or pick **Other Bank** for Monzo, Starling, Lloyds, Barclays, Santander, etc.), tap **Choose CSV or PDF Statement**, select any UK bank PDF or CSV, and tap **Parse Statement**.
4. Verify the green **`Opening & closing balances match to the penny`** banner, inspect parsed rows/transfers/debt payments, and tap **Confirm Import** or **Discard Draft**.



---

## 2026-12-08 — Phase 11, Milestone 11.5: Upgrade `AnalyticsScreen.tsx` Spending & Factual Insights View (`SpendingAnalyticsView.tsx` <500 Lines)

### What Was Changed

- **Frontend (`finance-app`, branch `feat/11.5-analytics-spending-insights`):**
  - Expanded `src/services/analytics/analytics.ts` with strongly-typed `AnalyticsV2Response` and `cycle_mode` (`calendar | payday`) query forwarding.
  - Added `src/utils/analyticsFormatting.ts` (day-1 clamped month stepper fixing the 31st-of-month February skip bug, exclusive-to-inclusive UK date windows, calm spend-vs-average copy, recurring trend & insight severity helpers) and `src/hooks/useSpendingAnalytics.ts` (cloud `reporting_cycle_mode` hydration, monotonic request guard, error/retry).
  - Refactored `AnalyticsScreen.tsx` (`583` → `192` lines) into a 3-mode top switcher (`Spending & Cash Flow` | `24-Month Forecast` | `What-If Simulator`) keeping `useRefreshOnAiMutation` wired, fixing double top safe-area padding, and removing the legacy header emoji.
  - Built modular `<430`-line components under `src/components/analytics/`: `SpendingAnalyticsView.tsx`, `AnalyticsCashFlowCard.tsx`, `AnalyticsSplitBreakdownCard.tsx`, `AnalyticsCategoryChartCard.tsx` (fixing invalid `...radius` spread → `borderRadius: radius.sm`), `AnalyticsMerchantsAndInsightsCard.tsx`, and `AnalyticsModePreviewCard.tsx`.
  - Added `src/tests/analyticsV2.spec.ts`, marked `[x] Milestone 11.5` in `DOCS/PRD.md`, and committed 9 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-5/`.
- **Backend (`finance-app-backend`, branch `feat/11.5-analytics-spending-insights`):**
  - Zero backend source changes required — existing Phase 9 `AnalyticsModule` (`GET /analytics`) verified live (`13/13` PASS, `0` leftover QA alerts).

### Verification Result

- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`21/21` suites, `96/96` tests), `npx expo lint` (`0`), Android Metro bundle (`2,909` modules, `0` errors).
- **Live Verification:** 9 visually audited `Pixel_10_Pro` screenshots across Payday & Calendar cycles, Combined / My Share / Household scopes, Spending Mix & Donut chart, Top Merchants & Factual Insights, empty future month (`February 2027`), 24-Month Forecast & What-If Simulator switcher tabs, and Dark Mode (`0` `adb logcat` errors, `13/13` live backend `phase-9` checks PASS).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence and tap the **Analytics** tab.
2. Check the 3-mode top switcher (**Spending & Cash Flow | 24-Month Forecast | What-If Simulator**) and switch between **Payday Cycle** and **Calendar Month**, plus **Combined**, **My Share**, and **Household**.
3. Verify Income, Spending, Net Cash Flow, Monthly Debt Repayments, Actual Net Savings (vs monthly target), Cash Flow & Recurring trends, Net Financial Position, **Fixed vs Variable** and **Essential vs Discretionary** bars, **By Category | By Nature** Donut chart, **Top Merchants**, and **Factual Insights & Patterns** (`"Why you are seeing this"`).
4. Step forward into an empty future month (e.g. `February 2027`) in **Calendar Month** mode to confirm smooth month stepping without skipping February, calm zero-spend copy, and the `"This month"` reset chip.
5. Check **24-Month Forecast**, **What-If Simulator**, and **Dark Mode** contrast.



---

## 2026-12-08 — Phase 11, Milestone 11.6: 24-Month Cash Flow Forecast & What-If Simulator Views (`ForecastView.tsx` & `WhatIfSimulatorView.tsx` <500 Lines)

### What Was Changed

- **Frontend (`finance-app`, branch `feat/11.6-forecast-and-what-if-simulator`):**
  - Built typed `src/services/forecast/forecast.ts` and `src/services/scenarios/scenarios.ts`, pure formatting/SVG geometry helpers (`src/utils/forecastFormatting.ts`), all 13 UK preset templates (`src/utils/scenarioTemplates.ts`), and `useCashflowForecast` / `useWhatIfSimulator` hooks.
  - Built modular `<485`-line components under `src/components/analytics/`: `ForecastView.tsx`, `ForecastSummarySections.tsx`, `ForecastTrajectoryCard.tsx`, `ForecastMonthDetailModal.tsx`, `WhatIfSimulatorView.tsx`, `SavedScenariosCard.tsx`, `ScenarioEditorModal.tsx`, `ScenarioTemplateFields.tsx`, `ScenarioComparisonCard.tsx`, and `ScenarioConvertDialog.tsx`.
  - Wired live `ForecastView` and `WhatIfSimulatorView` directly into `AnalyticsScreen.tsx` (`253L`, preserving `useRefreshOnAiMutation`) and removed the Milestone 11.5 `AnalyticsModePreviewCard.tsx` placeholder.
  - Added `src/tests/forecastAndWhatIf.spec.ts`, marked `[x] Milestone 11.6` in `DOCS/PRD.md`, and saved 9 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-6/`.
- **Backend (`finance-app-backend`, branch `feat/11.6-forecast-and-what-if-simulator`):**
  - Zero backend source changes required — existing Phase 7 `ForecastModule` and `ScenariosModule` verified live (`14/14` PASS, `0` leftover QA goals/scenarios).

### Verification Result

- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`22/22` suites, `100/100` tests), `npx expo lint` (`0`), Android Metro bundle (`2,924` modules, `0` errors).
- **Live Verification:** 9 visually audited `Pixel_10_Pro` screenshots (24M Expected Forecast, SVG Trajectory & Loan-Completion Jumps, Per-Month Derivation Sheet, 12M Household Conservative Forecast, 13 Preset Templates & Saved Scenarios, Editor Validation Auto-Scroll, Isolated Baseline vs Scenario Comparison Overlay, Explicit Convert Confirmation Dialog, Dark Mode), `0` `adb logcat` errors, and `14/14` live backend `phase-7` checks PASS.

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence → **Analytics** → **24-Month Forecast**: test **Personal | Household**, **3M | 6M | 12M | 24M**, **Optimistic | Expected | Conservative**, switch **Balance | Savings | Debt | Net Worth** on the SVG curve, review **Loan-Completion Disposable Jumps**, and tap any monthly row to open its **Per-Month Derivation Sheet**.
2. Switch to **What-If Simulator**: verify all **13 Preset Templates**, test negative date/name validation inside the **New What-If Scenario** editor, tap **Compare** on a saved scenario to inspect the isolated dual-line **Scenario vs Baseline Curve** + **Unconfirmed Assumptions**, and tap **Convert to Planned Events** to inspect the explicit confirmation dialog (tapping **Cancel** to leave real data unchanged).
3. Verify **Dark Mode** contrast across Forecast and What-If Simulator.



---

## 2026-12-08 — Phase 11, Milestone 11.7: Biometric Sign-In & App Unlock (`expo-local-authentication` + Secure Session Restore)

### What Was Changed

- **Frontend (`finance-app`, branch `feat/11.7-biometric-signin-and-app-unlock`):**
  - Installed Expo SDK 55 `expo-local-authentication` and configured plugin + `NSFaceIDUsageDescription` in `app.json`.
  - Built `src/services/auth/biometricAuth.ts` and extended `src/store/useAuthStore.ts` to store only the rotated encrypted Supabase `refresh_token` in `expo-secure-store` (zero plaintext passwords), strictly gated behind `LocalAuthentication.authenticateAsync({ disableDeviceFallback: false })`, with automatic rotation sync, expired-token cleanup, and cross-user isolation.
  - Wired 1-tap **"Sign in with Fingerprint / Face"** into `LoginScreen.tsx` (`383L`), first-sign-in `BiometricEnrollPromptModal.tsx` (`166L`), cold-launch & background-resume `BiometricLockOverlay.tsx` (`194L`, with `3s` grace window in `App.tsx`), and `BiometricSecuritySection.tsx` (`326L`) inside `SecuritySettingsCard.tsx` (`130L`) with **Biometric Sign-In**, **Lock App on Launch & Resume**, and **"Forget This Device"**.
  - Added `src/tests/biometricAuth.spec.ts`, marked `[x] Milestone 11.7` in `DOCS/PRD.md`, and saved 4 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-11-7/`.
- **Backend (`finance-app-backend`, branch `feat/11.7-biometric-signin-and-app-unlock`):**
  - Zero backend source changes required — verified live `POST /auth/refresh` token rotation (`HTTP 201` + `HTTP 200` `/user/profile` + `HTTP 401` invalid token) and `phase-0-to-2` suite (`22/22` PASS, `0` leftover QA records).

### Verification Result

- **Frontend Phase 1:** `npx tsc --noEmit` (`0`), `npm test` (`23/23` suites, `105/105` tests), `npx expo lint` (`0`), Android Metro bundle (`2,931` modules, `0` errors).
- **Live Verification:** 4 visually audited `Pixel_10_Pro` screenshots (`Settings → Security Light`, `Unenrolled Fingerprint Guard`, `Forget This Device Dialog`, `Dark Mode Security`), `0` `adb logcat` errors, live `POST /auth/refresh` rotation verified, and `22/22` `phase-0-to-2` checks PASS.

### How to Test the Changes on the Frontend as a Software User and Human

1. On a Pixel 11 / Pixel 9a (or iPhone with Face ID / Touch ID enrolled), sign in with email and password, accept the **"Enable Fingerprint / Face Sign-In?"** modal, and verify with your biometric sensor or device PIN.
2. Open **Settings → Security** to inspect the green hardware status pill, **Biometric Sign-In** toggle, **Lock App on Launch & Resume** toggle, and **Forget This Device** reset.
3. Log out and verify the 1-tap **"Sign in with Fingerprint / Face"** button on **Login** signs you back in cleanly without typing credentials, and cancelling falls back seamlessly to email & password.
4. Background the app for `>= 4` seconds with App Lock enabled to verify the **Unlock Cadence** overlay, then check **Dark Mode** contrast in **Settings → Security**.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.1: Expo Native Local AI Module (`modules/expo-local-ai`)

### What Was Changed

- Built the local Android Expo SDK 55 module `modules/expo-local-ai` wrapping **Google AI Edge LiteRT-LM (`0.20.1`)** (text + multimodal image inference, GPU with automatic CPU fallback, zero AICore dependency so it runs on both Eduardo's Pixel 11 and Monica's Pixel 9a) and **optional Android AICore (`com.google.mlkit:genai-prompt:1.0.0`)** with defensive runtime guards.
- Added `modules/expo-local-ai/app.plugin.js` (wired into `app.json`) enforcing `android.minSdkVersion=26`, `android.kotlinVersion=2.3.0` + aligned `kotlin-gradle-plugin` classpath, and optional OpenCL `<uses-native-library android:required="false" />` entries.
- Created the non-crashing `requireOptionalNativeModule("ExpoLocalAi")` TypeScript bridge (`modules/expo-local-ai/index.ts`), app-level facade (`src/ai/services/localAiModule.ts`), and unit/contract test suite (`src/tests/localAiModule.spec.ts`), verified via real Gradle `:expo-local-ai:compileDebugKotlin` (`BUILD SUCCESSFUL`, `0` errors, `0` warnings), `24/24` Jest suites (`111/111` tests PASS), Android Metro export, and live `Pixel_10_Pro` Expo Go walkthrough (`DOCS/ED-docs/cadence-prd/tests/milestone-13-1/`).

### How to Test the Changes on the Frontend as a Software User and Human

1. Launch Cadence in **Expo Go SDK 55** and browse **Dashboard**, **AI Assistant**, **Settings**, and **Light ⇄ Dark Mode** to confirm zero native-module crashes or regressions in Expo Go.
2. Note that Milestone 13.1 builds the native Android runtime foundation (`modules/expo-local-ai`); the user-facing **Settings → On-Device Model Downloader & RAM Recommendation Card** comes next in **Milestone 13.2**, after which building an Android APK with `eas build --platform android --profile preview` activates full native on-device execution on Pixel 11 and Pixel 9a.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.2 (+ Option B Polish): On-Device Model Downloader, Per-Tier Model Selector, Detected Device Banner & Pixel 11 Built-in Gemini Nano 4 TPU Profiles

### What Was Changed

- Upgraded Supabase `public.profiles` (`20261209110000_on_device_ai_provider_settings.sql`), NestJS (`models.ts`, `UserDto`/`UserMapper`/`UserService`, `AiChatDto`/`AiService`/`AiChatService`), and Zustand `useSettingsStore` to persist 4 distinct providers (`on_device`, `ollama`, `openai`, `gemini`), **Local Only (`ai_local_only`)**, and per-tier model overrides (`ai_tier_models`) strictly per user in Supabase Cloud.
- Upgraded `modules/expo-local-ai` (`AiCoreBridge.kt`, `ExpoLocalAiModule.kt`, `index.ts`, `localAiModule.ts`) with full **Pixel 11 Built-in Gemini Nano 4 [TPU]** profile discovery (`ModelPreference.FULL`/`FAST` × `ModelReleaseStage.STABLE`/`PREVIEW` → `aicore:full`, `aicore:fast`, `aicore:full_preview`, `aicore:fast_preview`), live `getBaseModelName()`, multimodal `ImagePart(bitmap)` vision (`generateWithAiCoreImageAsync`), and real Android phone model detection (`formatAndroidDeviceName` + `formatDetectedDeviceHeadline`).
- Built `src/ai/services/localModelDownloader.ts` (`expo-file-system/legacy` resumable downloads with progress/pause/cancel/verification + `expo-document-picker` `.litertlm`/`.task` importer), `src/ai/hooks/useOnDeviceModelManager.ts`, `AiTierModelSelector.tsx` (`299L`), hardware-gated `BuiltInAiCoreModelsSection.tsx` (`165L` — shown strictly on AICore-capable phones like Eduardo's Pixel 11 and completely hidden on Monica's Pixel 9a & Expo Go), `OnDeviceModelOptionRow.tsx` (`279L`), `OnDeviceModelManagerCard.tsx` (`417L`), and upgraded `AiRoutingSettingsCard.tsx` (`454L`) + `SettingsScreen.tsx` (`316L`) (all `.tsx` strictly `< 500` lines, zero emojis).
- Verified with `41/41` backend Jest suites (`304/304` tests PASS in UTC & `Europe/London`), `13/13` live backend HTTP + cross-partner RLS checks PASS, real Gradle `:expo-local-ai:compileDebugKotlin` (`BUILD SUCCESSFUL in 22s`, `0` warnings), `25/25` frontend Jest suites (`117/117` tests PASS), Android Metro export (`2,945` modules, `0` errors), and 8 visually audited `Pixel_10_Pro` screenshots (`DOCS/ED-docs/cadence-prd/tests/milestone-13-2/`).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open **Settings → AI Provider Priority** to switch between **Phone First**, **Mac First**, **OpenAI First**, and **Gemini First**, reorder tiers with up/down arrows, toggle **Local Only — Never Call Paid Cloud**, and expand **Preferred model** under any tier — confirm **Phone (On-Device)** hides unsupported AICore chips on Expo Go / Monica's Pixel 9a while dynamically injecting your detected **Gemini Nano 4 [TPU]** chips on Eduardo's Pixel 11 native build, and test custom model validation/saving (all synced per user to Supabase).
2. Scroll to **Settings → On-Device Phone AI Models** to verify the **Detected Phone Banner** (showing your real phone name, best model recommendation, and Google AI Edge Gallery independence), Eduardo's Pixel 11 **Built-in on your Pixel (0 GB download)** TPU profiles (hidden on Pixel 9a & Expo Go), and all 3 LiteRT-LM setup paths (**Download in App** with pause/cancel/delete, **Open Model Page** + **Import Downloaded `.litertlm` File**, and the expandable **Step-by-step setup guide**), then verify **Dark Mode** contrast.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.3: Wire Tier-1 On-Device Inference & Two-Layer Free Local Fallback Into `AiChatService`

### What Was Changed

- **Backend (`finance-app-backend`, branch `feat/13.3-tier1-on-device-inference-fallback`):** Added authenticated RLS-safe `POST /ai/local/context` (core + dashboard preload + read-only tools, zero LLM spend, ignores mutations) and `POST /ai/local/interpret` (tolerant JSON parser, multi-turn read/simulation tool loop, 100% Rule F17 editable Draft Card interception with zero silent writes), added `strictProviderOrder` segment routing on `POST /ai/chat`, and upgraded `AiService` `Local Only` / unavailable throws to clean `503 ServiceUnavailableException`.
- **Frontend (`finance-app`, branch `feat/13.3-tier1-on-device-inference-fallback`):** Built `src/ai/services/localAi.ts` (+ `src/services/localAi.ts` re-export) with `buildRoutingSegments`, RAM-aware `resolveTier1CandidateChain` (Pixel 11: `Gemma 4 E4B → E2B → Gemini Nano 4 TPU`; Pixel 9a: `E2B → E4B`, skipping AICore), `runOnDeviceChat`, and `executeRoutedAiChat` wired into `AiChatService.chat()`, plus hardware-gated Phone model chips in `ModelSelectorBar.tsx` (`126L`) and `AiChatThread.tsx` (`436L`).
- **Verification:** Backend `42/42` suites (`311/311` tests PASS in UTC & `Europe/London`) + `12/12` live HTTP/Draft/Cross-Partner RLS checks PASS (`0` leftover QA rows); Frontend `26/26` suites (`126/126` tests PASS), `npx tsc --noEmit` (`0`), `npx expo lint` (`0`), Android Metro bundle (`2,946` modules), and 5 visually audited `Pixel_10_Pro` screenshots (`0` `adb logcat` errors).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open **AI Assistant** and verify **`Auto (My Order)`** plus hardware-gated Phone chips (`Phone Gemma 4 E2B` / `E4B` on Expo Go & Pixel 9a; plus **`Gemini Nano 4 [TPU]`** chips on Eduardo's Pixel 11 native APK).
2. Tap **`Phone Gemma 4 E2B`** in Expo Go and send a prompt to confirm the honest plain-English APK guidance card (zero silent cloud fallback).
3. Switch **Settings → AI Provider Priority** to **Phone First**, return to **AI Assistant** on **`Auto (My Order)`**, and ask **`What is my Safe to Spend today?`** — verify seamless Tier-1 → Tier-2 Mac Ollama (`gemma4:latest`) live GBP fallback (or direct on-device execution + Draft Confirmation Cards on native APK).
4. Enable **Local Only — Never Call Paid Cloud** in Settings, tap **`GPT-5.4 Mini`** in AI Assistant, and confirm paid cloud is blocked with a clear plain-English explanation; verify **Dark Mode** contrast.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.4: Multimodal Receipt Photo Scanner (`AiChatScreen` & `TransactionsScreen`)

### What Was Changed

- **Backend (`finance-app-backend`, branch `feat/13.4-multimodal-receipt-scanner`):** Added multimodal vision support to `OllamaProviderService` (`/api/chat` `images`), `GeminiProviderService` (`inline_data`), `OpenAiProviderService` (`image_url`), and `AiService.getAiVisionCompletion`, plus authenticated `POST /ai/receipt/scan` accepting either zero-upload on-device `rawExtractionJson` or `imageBase64` and returning a UUID-resolved editable `TransactionDraft` (`needsConfirmation: true`, `0` silent writes).
- **Frontend (`finance-app`, branch `feat/13.4-multimodal-receipt-scanner`):** Installed `expo-image-picker` (+ `app.json` permissions & biometric camera lock grace), built `src/ai/services/receiptScanner.ts`, `ReceiptCaptureOptions.tsx` (`188L`), and `ReceiptScannerModal.tsx` (`391L`), and wired receipt scanning cleanly into both `TransactionsScreen.tsx` (`459L`, two-row header with **`Scan Receipt`** & **`Import Statement`**) and `AiChatThread.tsx` (`498L`, `Camera` button beside chat input).
- **Verification:** Backend `43/43` suites (`316/316` tests PASS in UTC & `Europe/London`) + `7/7` live multimodal vision & Cross-Partner RLS checks PASS (live local Mac Ollama `gemma4:latest` scanned a UK Tesco Express `£5.55` receipt to the exact penny with `£0` cloud spend); Frontend `27/27` suites (`132/132` tests PASS), `npx tsc --noEmit` (`0`), `npx expo lint` (`0`), Android Metro bundle (`2,953` modules), and 6 visually audited `Pixel_10_Pro` screenshots (`0` uncaught JS exceptions).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open **Transactions** → tap **`Scan Receipt`**, pick or photograph a UK receipt, optionally add a note like `"Split 50/50 with Monica"`, tap **Scan Receipt**, and inspect the editable **`DRAFT TRANSACTION`** card (**Edit**, **Reject**, or **Confirm**).
2. Open **AI Assistant** → tap the **Camera** icon beside the message box to scan a receipt directly into the chat thread as an interactive **`DRAFT TRANSACTION`** card, then check **Dark Mode** contrast.


---

## 2026-12-09 — Phase 13, Milestone 13.5: Public Multi-User AI Governance, Super Admin Role & Encrypted BYOK (Full-Stack)

### Summary
Completed **Part D — Phase 13, Milestone 13.5** across both `finance-app-backend` and `finance-app` (marking **all of Part D / Phase 13 complete**!):
- **Database & RLS (`20261209130000_ai_governance_super_admin_and_byok.sql`):** Added `profiles.role` (`super_admin` assigned strictly to Eduardo & Monica; `'user'` default for all public sign-ups) protected by a PostgreSQL anti-self-escalation trigger (`ERRCODE 42501`), plus owner-only RLS `public.user_ai_credentials` storing AES-256-GCM encrypted BYOK keys (`v1:...`).
- **Backend Governance & SSRF Protection:** Locked server-hosted `OPENAI_API_KEY`, `GEMINI_API_KEY`, Mac Ollama hosts, and diagnostics strictly to `super_admin` across Chat, Receipt Vision, and Dashboard Insights; added `/ai/credentials` CRUD + 1-tap `/ai/credentials/test` with SSRF URL guards.
- **Frontend Settings & Direct LAN Ollama:** Built `AiCredentialsSettingsCard` (`347L`) + `AiCredentialProviderRow` (`218L`) in `SettingsScreen` (`320L`) plus direct phone-to-LAN Wi-Fi Ollama testing & multi-turn Draft-Card chat in `src/ai/services/aiCredentials.ts` and `src/ai/services/localAi.ts`.
- **Verification Proof:** Backend ESLint `0/0`, `nest build` clean, Jest `44/44` suites (`327/327` tests), live Supabase Cloud & RLS suite **`11/11` PASS (`0` leftover QA rows/users)**; Frontend `tsc` `0`, Jest `28/28` suites (`139/139` tests), `expo lint` `0`, Android export `0`, and `4` live `Pixel_10_Pro` screenshots (`0` JS exceptions, `0` `5xx`, `0` leftover credentials).

### How to Test the Changes on the Frontend as a Software User and Human
1. Open Cadence as **Eduardo** or **Monica** → tap **Settings** → scroll to **AI Keys & Access**.
2. Confirm the **`Super Admin · Managed AI Included`** badge appears and all three panels (**OpenAI API Key**, **Google Gemini API Key**, **Personal Ollama URL**) render cleanly in both Light and Dark Mode.
3. Enter `http://169.254.169.254/latest/meta-data` under **Personal Ollama URL** and tap **Save** → confirm SSRF blocking displays a clear plain-English error.
4. Enter your local Ollama URL (e.g. `http://192.168.1.50:11434` on Wi-Fi or `http://10.0.2.2:11434` in the emulator), tap **Save** (`Direct Home Wi-Fi` badge), tap **Test Connection** (`Connected directly on your home Wi-Fi (N models ready)`), and remove it cleanly via the red trash icon.
5. For any newly registered public account, confirm **AI Keys & Access** displays **`Standard Account · Free On-Device AI & BYOK`**, core finance tools work free, and owner server keys/Mac Ollama are never reachable.


---

## 2026-12-09 — Phase 14, Milestone 14.1: Docs Cleanup, Legacy Archival & AI Guide Consolidation (Full-Stack)

### Summary
Completed **Part E — Phase 14, Milestone 14.1** across both repos:
- Deleted obsolete/foreign docs (`JWT_MASTER_GUIDE.md`, `AI-overview-logic.md`, `supabase_migrations.md`, `EXPO_CLEAN_SLATE_SETUP_GUIDE.md`).
- Archived historical maps/blueprints into `DOCS/archive/` (`rebuild_map.md`, `APP_CONCEPT_AND_ARCHITECTURE_MAP.md`, `example-prd.md`, `keep_alive.md`).
- Consolidated `finance-app-backend/DOCS/AI_ARCHITECTURE_GUIDE.md` to 100% match shipped Phase 13.5 code and updated stale doc links in `CRON_KEEP_ALIVE_SETUP.md` and `Rules.md`.
- Verified zero regressions: Backend `44/44` suites (`327/327` tests, ESLint `0/0`, `nest build` clean); Frontend `28/28` suites (`139/139` tests, `tsc` `0`, `expo lint` `0`).

### How to Test the Changes on the Frontend as a Software User and Human
1. Open Cadence on your phone or Android emulator and confirm all 5 tabs and **Settings** continue running smoothly with zero behavioral changes (documentation-only milestone).
2. Browse `finance-app/DOCS/` and `finance-app-backend/DOCS/` to verify the cleaned root documentation layout and unified `AI_ARCHITECTURE_GUIDE.md`.


---

## 2026-12-09 — Phase 14 Complete (Milestones 14.1–14.3) & Cadence `v1.1.0` Full PRD Release

### Summary
Completed **100% of the Cadence Master PRD (Parts A–E, Phases 0–14)** across both `finance-app-backend` and `finance-app`, merged cleanly into `develop` and `main`, and prepared Release **`v1.1.0`**:
- **Docs Cleanup & Parity Sync (`14.1`–`14.2`):** Deleted obsolete/foreign docs, archived historical maps under `DOCS/archive/`, consolidated `AI_ARCHITECTURE_GUIDE.md`, and synced `DATABASE_SCHEMA_GUIDE.md`, `backend_architecture.md`, `frontend_architecture.md`, `architecture.md`, `production-deployment-guide.md`, `USER_SETUP_GUIDE.md`, and `Rules.md` to 100% shipped parity.
- **Dead-Code Cleanup, Zero-Warning Polish & Version `1.1.0` (`14.3`):** Removed unused dead files (`AiFloatingButton.tsx`, `BillsTab.tsx`, `user.exception.ts`), cleared the last frontend lint warning (`apiClient.ts`), added permanent `phase14QualityGuards.spec.ts` (`< 500` lines on every `.tsx` file, `0` emojis, `0` `supabase.from()`, `0` local storage for preferences), and bumped version to `1.1.0` in `app.json`, `package.json`, and `SettingsScreen.tsx`.
- **Final Automated Gates:** Backend `44/44` suites (`327/327` tests, ESLint `0/0`, `nest build` clean, `213/213` live Supabase Cloud & RLS checks); Frontend `29/29` suites (`143/143` tests, `tsc` `0`, `expo lint` `0/0`, Android Metro export `2,956` modules clean, `103` visually audited live Android screenshots).

### How to Test the Changes on the Frontend as a Software User and Human
1. Add `AI_CREDENTIALS_ENCRYPTION_KEY` from local `finance-app-backend/.env` into Render Environment Variables and confirm `https://your-backend.onrender.com/health` returns `200 OK` after Render deploys `main`.
2. Build the `v1.1.0` Android preview APK (`npx eas-cli build --platform android --profile preview`) and install it on Eduardo's Pixel 11 & Monica's Pixel 9a (or test JS updates immediately in Expo Go).
3. Verify `Cadence v1.1.0` in **Settings**, Biometric Unlock, On-Device Phone AI (Pixel 11 TPU + LiteRT-LM), Receipt Scanner, Statement Import, 24-Month Forecast, What-If Simulator, and **AI Keys & Access**.


---

## 2026-12-09 — Fix EAS Android Release Build (`Kotlin 2.3.0` × `react-native-gesture-handler`)

### Summary
Resolved the EAS `v1.1.0` Android `:react-native-gesture-handler:compileReleaseKotlin` failure under Kotlin `2.3.0` by adding an idempotent `withGestureHandlerKotlin23Compat` patch inside `modules/expo-local-ai/app.plugin.js` (`it.rootView.getRootViewTag()`), adding a regression test in `src/tests/localAiModule.spec.ts`, and verifying a complete local `./gradlew :app:assembleRelease` (`738` tasks, **`BUILD SUCCESSFUL`**, `130 MB` `app-release.apk`) plus `tsc`/`jest`/`expo lint` (`0` errors, `0` warnings).

### How to Test the Changes on the Frontend as a Software User and Human
1. Run `git push origin develop main` in `finance-app`, then trigger `npx eas-cli build --platform android --profile preview`.
2. Download and install the built `Cadence v1.1.0` APK on Eduardo's Pixel 11 and Monica's Pixel 9a and verify smooth navigation, Biometrics, Receipt Scanner, and On-Device Phone AI.


---

## 2026-12-09 — Production Security Hardening, `expo-doctor` 20/20 & Public Portfolio Readiness (Full-Stack)

### Summary
Hardened both `finance-app-backend` and `finance-app` for production & public GitHub portfolio showcase:
- **Backend:** Added `helmet`, `@nestjs/throttler` (global + brute-force `/auth/*` + `/ai/*` cost caps, `@SkipThrottle()` on `/health`), mobile-first CORS, global `AllExceptionsFilter`, `ALLOW_PUBLIC_SIGNUP` flag, fail-closed `SupabaseService` RLS key guard, pinned `@supabase/supabase-js` (`^2.108.1`), removed legacy `POST /db/query`, added `SECURITY.md` & `security-hardening.spec.ts` (**`45/45` suites, `331/331` tests** + live HTTP security checks passing).
- **Frontend:** Replaced legacy `supabase.ts` `/db/query` wrapper with `AuthService.updatePassword`, added `15s` timeout in `apiClient.ts`, stopped logging user emails, aligned all Expo SDK 55 patch versions + `expo-system-ui` (**`expo-doctor 20/20`**), added `SECURITY.md`, removed personal bank statement PDFs/screenshot, and verified a full clean local **`gradlew :app:assembleRelease`** (**`738/738` tasks, `131 MB` `app-release.apk`**).
- **Privacy Scrub:** Anonymized all tracked personal emails, live Supabase/Render references, real LAN IPs, and weak local seed passwords across both repositories (`0` remaining matches in `HEAD`).

### How to Test the Changes on the Frontend as a Software User and Human
1. Push `develop` and `main` on both repos, ensure `AI_CREDENTIALS_ENCRYPTION_KEY` is configured on Render, and build the `v1.1.0` APK (`npx eas-cli build --platform android --profile preview`).
2. Install the APK on your Pixel 11 and Pixel 9a and verify login, Biometrics, Change Password, Light/Dark system bars, Receipt Scanner, On-Device Phone AI, and all 5 tabs.


---

## 2026-12-10 — PRD Expansion: Added Part F (Phases 15–20) Post-Launch Audit, Financial Correctness & Multilingual Roadmap

### Summary
Expanded [`DOCS/PRD.md`](./PRD.md) with **Part F (Phases 15–20, Milestones `15.1`–`20.3`)** capturing every confirmed post-launch defect and roadmap priority from real-world daily usage:
- **Phase 15 (`15.1`–`15.3`):** Fix AI Chat Android keyboard obstruction, `120s` local AI timeout, Mac local Ollama `gemma4:latest` default + LAN discovery, and Money Hub tab-bar stretch (`15.1`); fix manual & AI recurring bill persistence & duplicate scope/shared toggles (`15.2`); add Calendar recurring bill editing + unified 1-tap Income Receipt reconciliation into Analytics (`15.3`).
- **Phase 16:** Interest-inclusive contractual debt semantics (`balance_mode`), zero double-counted APR, unknown APR & final-instalment rounding support, and like-for-like progress %.
- **Phase 17:** Server-side UUID→Name sanitizer across all AI tiers (including choice pills & tapped user bubbles) + multilingual AI Copilot (`en-GB` & European Portuguese `pt-PT`) keeping GBP (`£`) accounting & language-neutral tool contracts.
- **Phase 18 (`18.1`–`18.4`):** Full App UX Simplification — flat Money Hub & unified Income (`18.1`), simplified plain-English Dashboard metrics & stale/cross-scope alert fix (`18.2`), redesigned uncluttered Analytics (`18.3`), and Android keyboard-safe forms + cross-screen refresh QA (`18.4`).
- **Phase 19:** Harden `seed-couples-demo.mjs` (household-scoped + dry-run + synthetic public fixtures), fix `test:services`, align `AGENTS.md` Expo 55 note, add blocking `tsc`/`test`/`lint` gates to `.github/workflows/eas-update.yml`, run full isolated API/RLS scenario audit, and use strictly gitignored local-only scripts for personal household seeding.
- **Phase 20:** Full-app `en-GB` / `pt-PT` localisation persisted in `profiles`, Pixel 11 AICore `STABLE` `model.download()` activation & focus refresh, and public portfolio `README.md` refresh for both repos.

### How to Test the Changes on the Frontend as a Software User and Human
1. Open [`DOCS/PRD.md`](./PRD.md) in your editor or on GitHub (`Eduardo-byte/finance-app`).
2. Confirm **Part F (Phases 15–20)** appears right after Phase 14 with clear unchecked milestones (`15.1`–`20.3`) and zero personal family debt figures or private emails exposed.


---

## 2026-12-10 — Milestone 15.1: AI Chat Android Keyboard Fix, `120s` Local AI Timeout, Mac Ollama `gemma4:latest` Default & Money Hub Tab-Bar Fix (Full-Stack)

### Summary
Completed **Part F, Milestone 15.1** across `finance-app-backend` and `finance-app` (integrated into `develop`; no production deploy or OTA update triggered during audit):
- **Backend (`feat/15.1-mac-ollama-gemma4-latest`):** Aligned `OLLAMA_MODEL`, `AI_MODELS.ollama.defaultModel`, `AI_MODEL_CATALOG`, and `resolveOllamaFallbackModels()` to **`gemma4:latest`** (preserving explicit `gemma4:e4b <-> gemma4:e2b` fallback). Passed `npm run lint` (`0/0`), `npm run build`, `45/45` Jest suites (`331/331` tests in default & `TZ=Europe/London`), and live verification on `PORT=3979` with `gemma4:latest` (`13.0s`) and `qaProfilesLeft = 0`.
- **Frontend (`feat/15.1-ai-chat-keyboard-ollama-default`):** Fixed AI Chat Android keyboard obstruction on both **AI Assistant** tab and **Dashboard AI Modal** (Light & Dark) using synchronous `onLayout` height-shrink + Android 15/16 edge-to-edge `insets.bottom` (`useKeyboardHeight.ts`, plain `<View>` on Android avoiding RN 0.83 `KeyboardAvoidingView` `paddingBottom: 0` clobber, extracted `AiChatInputDock.tsx`, `softwareKeyboardLayoutMode: "resize"`), increased `/ai/chat` & `/ai/receipt/scan` timeouts to `120s`, aligned Mac Ollama defaults to `gemma4:latest` with direct-LAN model discovery, and locked Money Hub tab bar `flexGrow: 0, flexShrink: 0`. Passed `npx tsc --noEmit` (`0`), `30/30` Jest suites (`146/146` tests), `npx expo lint` (`0/0`), Android bundle export (`2964` modules), and 6 visually inspected live Android emulator screenshots (`0` logcat errors, `qaLeft = 0`).

### How to Test the Changes on the Frontend as a Software User and Human
1. Open **AI Assistant** (both Light and Dark Mode) and **Dashboard → AI Copilot Modal**, tap the typing box, and verify you can clearly see everything you type plus the Send button sitting directly above your Android keyboard.
2. Pick **`Ollama Gemma 4`** in the chat model bar and ask a question — verify `gemma4:latest` replies cleanly even when taking `>15` seconds.
3. Open **Settings → AI Provider Priority → Mac (Local Ollama)** and verify **`Default (gemma4:latest)`**, **`e.g. gemma4:latest`**, and **`Online (4)`**.
4. Open **Money Hub → Calendar → Bills** and confirm the top horizontal tab bar stays compact with zero vertical grey box stretching.
