# PRD: Finance App - Analytics, Sharing & Automation

## Objective
Transform the finance app into a collaborative, automated, and insightful platform by implementing Date Selection, Analytics, Recurring Expenses, and Shared Accounts with Privacy Controls. All while maintaining the existing clean architecture and not breaking the current data flow.

## The Strict Process (For every milestone)
For each new feature set, we will follow these exact steps:
1. **Frontend UI/UX**: Build or update the necessary React Native (Expo) components using `lucide-react-native` and existing UI standards.
2. **Backend Schema/RLS**: Create Supabase SQL migrations for any new tables or altered schemas. Ensure RLS policies are airtight.
3. **Edge Functions**: Create or update Deno Edge Functions to handle the logic securely.
4. **Integration & Testing**: Connect the frontend to the backend, run local tests, and ensure everything functions without regressions.
5. **Review & Move On**: Check off the milestone in the PRD once verified.

## Milestones

- [x] **Milestone 1**: **Date Selection**
  - Install `@react-native-community/datetimepicker`.
  - Update `TransactionForm.tsx` to include a dynamic date picker UI instead of hardcoded dates.
  - Verify that past and future dates are saved correctly in the database.

- [x] **Milestone 2**: **Database Schema & RLS for Sharing**
  - Create migration for `account_shares` table (id, account_id, shared_with_email, shared_with_user_id, status).
  - Add `is_hidden` column (boolean, default false) to `transactions` table.
  - Create `recurring_transactions` table (account_id, category_id, amount, frequency, next_run_date, is_active).
  - Update RLS policies for `accounts` and `transactions` to allow access for shared users (owner OR shared user) while respecting `is_hidden`.

- [x] **Milestone 3**: **Backend API Updates & Shared UI**
  - Refactor `manage-accounts` Edge Function to remove explicit `.eq('user_id', user.id)` and rely on the new RLS policies.
  - Refactor `manage-transactions` Edge Function to support shared transactions.
  - Add "Hide from partner" privacy toggle to `TransactionForm.tsx`.
  - Build UI in `TogetherScreen` or `SettingsScreen` to manage account sharing and workspace linking (invite by email).

- [x] **Milestone 4**: **Dynamic Categories & Manual Recurring**
  - Implement dynamic category fetching from the database.
  - Add UI in `TransactionForm` to create new categories on the fly.
  - Categorize recurring expenses like "Subscriptions" and "Direct Debits" as selectable categories rather than automated cron jobs.

- [x] **Milestone 5**: **Analytics & Insights**
  - Create `get-analytics` Edge Function to aggregate monthly spending by category.
  - Install a charting library (e.g., `react-native-chart-kit` or `react-native-gifted-charts`).
  - Build `AnalyticsScreen.tsx` with pie charts for category breakdown and bar charts for monthly trends.
  - Integrate the new screen into the main App navigation.

## Success Criteria
- [x] All 5 milestones are marked as complete.
- [x] Users can pick custom dates for every transaction.
- [x] Graphical insights show where the money went (spending by category).
- [x] Subscriptions and direct debits are handled via custom categories.
- [x] Account sharing works securely, allowing partners to collaborate while keeping specific transactions private via the "Hide" toggle.
- [x] Codebase remains clean, modular, and following the 500-line limit per file.
