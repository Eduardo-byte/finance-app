# PRD: Finance App - Personal Household Spending Coach

## Objective
Build a simple but powerful household spending app for personal use between me and my wife.

The main goal is to make daily expense logging effortless using natural language and AI-assisted categorisation, while keeping all financial calculations deterministic, safe, and accurate in the backend. All amounts are strictly tracked in Great British Pounds (£).

The app should help us answer these questions every day:
- What did we spend?
- Where did the money go?
- Are we spending too much in any category?
- Are we spending faster than usual?
- What should we be careful with this week?
- How much can we safely spend until payday or month end?

AI should help us log transactions, create budgets, answer questions, and explain spending patterns in plain English. However, AI must never be the source of truth for financial calculations. All totals, balances, warnings, budgets, and analytics must come from backend TypeScript logic and database queries.

---

## ⚠️ CRITICAL LOGGING RULE (MUST ALWAYS FOLLOW)
You **MUST ALWAYS** update the task log file `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md` immediately upon completing **any task or milestone**, detailing exactly what was done, files created/modified, how it was verified, and explicit testing instructions in the frontend. 

**This logging must occur before requesting user confirmation or marking any milestone complete.**

---

## 🛠️ The Strict Process (For every milestone)
Any AI implementing these milestones must be **100% compliant** with the strict development and testing rules located at:
👉 `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/Rules.md`

For each milestone, the AI must follow these exact steps:
1. **Auditing & Reusing**: Inspect the current screens, services, repositories, and DB tables. Do not delete working code without clear reasons. Adapt and move existing screens/logic into the 5-tab structure.
2. **Test-Driven Backend**: Before writing or applying service changes, write automated unit tests under `/Users/eduardobrito/Desktop/finance-app-backend/test/` to verify correctness. No spec/test files should be placed inside `src/`.
3. **Modular Frontend**: No React Native file may exceed **500 lines of JSX**. Split large files into reusable components under `components/` or custom hooks.
4. **Integration & Verification**: Connect frontend endpoints to backend, verify calling contracts, and run `npm run build` to ensure 100% TS compilation success.
5. **Human Review**: Update `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md` and request user confirmation before starting the next milestone.

---

## 🔒 Application-Level Privacy & Scope Rules
*   **`scope` Source of Truth**: `scope` is the main truth (`'private' | 'shared' | 'household'`). `is_hidden` is legacy/backward compatibility.
    - If `scope = 'private'`, `is_hidden` must be true.
    - If `scope = 'shared'` or `'household'`, `is_hidden` must be false.
*   **Viewer Modes**: Every dashboard, analytics, and AI context request must explicitly know the viewer mode (`personal_view`, `partner_shared_view`, `household_view`).
*   **Safe Contexts**: AI context must always be built from the current authenticated user's allowed view. Never build AI context from raw database rows. Always use privacy-safe domain services.


---

## 🤖 AI Draft Schema & Action Loop Limits
*   **Action Loop Cap**: Max 3 tool/action loops per user message.
*   **Confirmation Receipt**: The AI never writes directly to the database. It requests a draft creation. The backend returns a draft payload, and the frontend captures it to display an interactive confirmation card.
*   **Invalid JSON**: If JSON is invalid, fail safely and ask for clarification.

### Structured Response Schema:
```typescript
interface AiChatResponse {
  reply: string;
  actions?: Array<{ tool: string; parameters: any }>;
  draft?: TransactionDraft;
}

interface TransactionDraft {
  amount: number; // strictly tracked in £
  merchant?: string;
  description: string;
  categoryId?: string;
  categoryName: string;
  accountId?: string;
  type: 'income' | 'expense' | 'transfer' | 'saving' | 'debt_payment' | 'refund';
  scope: 'private' | 'shared' | 'household';
  confidence: number;
  needsConfirmation: true;
}
```


---

## 🏁 Rebuild Milestones

- [x] **Milestone 0**: **Database Scope Expansion & Trigger Sync**
  - [x] 0.1 Add `scope` text column (`'private' | 'shared' | 'household'`) to the `transactions` table.
  - [x] 0.2 Implement a BEFORE INSERT/UPDATE PostgreSQL trigger to keep `is_hidden = true` and `scope = 'private'` fully in sync.
  - [x] 0.3 Add profile RLS policies allowing updates to `payday_day` and `minimum_safe_buffer`.

- [x] **Milestone 1**: **Audit Current App Structure & Produce Rebuild Map**
  - [x] 1.1 Inspect current React Native navigation & screens (Dashboard, Together, Budgets, AI Chat, Transactions, Analytics, Settings).
  - [x] 1.2 Inspect NestJS backend modules, controllers, services, and repositories.
  - [x] 1.3 Produce a clean Rebuild Map detailing what code can be reused, refactored, moved, or deleted.

- [x] **Milestone 2**: **Refactor Navigation Shell to exactly 5 Tabs**
  - [x] 2.1 Refactor navigation to show exactly: Dashboard, AI Assistant, Money Hub, Transactions, Analytics.
  - [x] 2.2 Remove Settings from bottom tab bar and push it elegantly behind a top-right Cog button on Dashboard/Money Hub headers.
  - [x] 2.3 Verify tab navigation and screen headers load correctly with the theme.

- [x] **Milestone 3**: **Move Existing Accounts/Budgets/Categories into Money Hub**
  - [x] 3.1 Create unified `MoneyHubScreen.tsx` with 5 clear, modular sub-components: AccountsTab, BudgetsTab, BillsTab, SavingsTab, CategoriesTab.
  - [x] 3.2 Adapt and move the accounts logic and modals from `TogetherScreen` into AccountsTab.
  - [x] 3.3 Move budgets UI and creation logic from `BudgetsScreen` into BudgetsTab.
  - [x] 3.4 Ensure each component is clean and strictly under the 500-line layout constraints.

- [ ] **Milestone 4**: **Rebuild AI Assistant Action Flow (Backend)**
  - [ ] 4.1 Implement backend `AiToolRegistry` and `AiActionRouter` allowing the LLM to request actions (max 3 loops).
  - [ ] 4.2 Enforce structured `AiChatResponse` schema output for transaction drafts, ensuring the LLM never performs direct mutations.
  - [ ] 4.3 Create POST `/ai/confirm-action` endpoint to apply and save validated draft transaction parameters.

- [ ] **Milestone 5**: **Conversational Assistant & Action Receipt Cards (Frontend)**
  - [ ] 5.1 Refactor AI Chat interface to catch and parse structural JSON response drafts.
  - [ ] 5.2 Build interactive `TransactionDraftCard` with editable Amount, Category, Private/Shared switch, and Edit/Confirm buttons.
  - [ ] 5.3 Connect Confirm button to POST `/ai/confirm-action` and verify the transaction appears instantly in the ledger.

- [ ] **Milestone 6**: **Rebuild Dashboard Summary using Existing Services**
  - [ ] 6.1 Create `DashboardSummaryService` and endpoint GET `/dashboard/summary` in NestJS.
  - [ ] 6.2 Implement backend "Safe to Spend" formula: Combined Balances - Active Budgets - Upcoming Bills.
  - [ ] 6.3 Update `DashboardScreen.tsx` frontend to consume this payload and render a gorgeous Safe-to-Spend hero card.

- [ ] **Milestone 7**: **Rebuild Analytics Spending Intelligence & Warnings**
  - [ ] 7.1 Create `SpendingIntelligenceService` and endpoint GET `/analytics/spending` in NestJS.
  - [ ] 7.2 Implement aggregated mathematical totals by category/merchant and warning alerts.
  - [ ] 7.3 Redesign `AnalyticsScreen.tsx` around these backend insights, rendering spending breakdowns and simple warning cards.

- [ ] **Milestone 8**: **Clean Up Duplicated & Legacy Screens**
  - [ ] 8.1 Delete legacy screens (`TogetherScreen.tsx`, old budgets screen files) once 100% feature parity is confirmed.
  - [ ] 8.2 Run `npm run build` on both frontend and backend to verify zero compilation/typing errors.

---

## 📊 Core User Journeys
1. **AI Expense Logging**: User types "tesco £23.50 nappies milk snacks" -> AI returns draft card -> User confirms -> saved to DB -> Dashboard updates.
2. **Financial Breakdown Query**: User asks "where did we spend most this month?" -> AI requests spending aggregates -> Backend computes totals -> AI responds in plain English.
3. **Private Logging**: User marks a transaction draft as `private` -> visible only to that user -> hidden from partner dashboard, analytics, and partner's AI context.

