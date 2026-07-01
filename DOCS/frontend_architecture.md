# 📱 Premium Finance App - Frontend Architecture Bible

This document is the absolute master reference for the **finance-app** repository (React Native / Expo). It explains every directory, subfolder, and file, detailing the "Why" and "How" of the system's construction.

---

## 🧭 1. Architectural Philosophy: Modular & Backend-Driven

The frontend is designed to be **thin, visual, and secure**. 

### Why this pattern?
*   **Zero Business Logic in UI**: All financial calculations (Safe to Spend, Budget Health, Analytics Aggregates) are calculated by the NestJS backend to ensure 100% precision. The frontend only *renders* the results.
*   **Modular Components**: UI is split into tiny, reusable pieces (<500 lines each) for maximum readability and speed.
*   **Centralized State**: We use Zustand for lightweight global state (Auth, Theme, Settings) without the boilerplate of Redux.
*   **Security**: The UI never queries the database directly. It communicates strictly via REST to the NestJS gateway.

---

## 📂 2. Full Folder & File Registry

### 📁 `src/` (The Core Source)

#### 📁 `src/screens/` (The Page Layouts)
The top-level views matching the app's 5-tab shell.
*   **`DashboardScreen.tsx`**: The home cockpit. Consumes the `/dashboard/summary` endpoint.
*   **`AiChatScreen.tsx`**: The assistant portal. Handles conversational JSON responses and confirms transaction drafts.
*   **`MoneyHubScreen.tsx`**: A unified 5-segment view for Accounts, Budgets, Bills, Savings, and Categories.
*   **`TransactionsScreen.tsx`**: The main financial ledger with advanced filtering.
*   **`AnalyticsScreen.tsx`**: Renders double-chart spending insights (Category vs Nature).
*   **`TogetherScreen.tsx`**: (LEGACY) Managed shared partner link views. Features migrated to Money Hub.
*   **`SettingsScreen.tsx`**: App configuration, dark mode toggles, and partner link invites.
*   **`LoginScreen.tsx` / `SignupScreen.tsx`**: User onboarding.

#### 📁 `src/components/` (The UI Building Blocks)
Organized by feature to prevent file bloat.
*   **`ui/`**: Standard design tokens.
    *   `AppButton.tsx`, `AppCard.tsx`, `AppProgressBar.tsx`, `AmountText.tsx`, etc.
*   **`money-hub/`**: Specific sub-tabs for the Money Hub.
    *   `AccountsTab.tsx`, `BudgetsTab.tsx`, `SavingsTab.tsx`, `BillsTab.tsx`, `CategoriesTab.tsx`.
*   **`ai/`**: Assistant-specific UI.
    *   `TransactionDraftCard.tsx`: The interactive receipt for confirming AI logs.

#### 📁 `src/services/` (The API Connectors)
The only layer allowed to make network calls.
*   **`apiClient.ts`**: The Axios engine. Automatically attaches the user's JWT token to every request.
*   **Feature Services**: `accounts.ts`, `budgets.ts`, `savings.ts`, `transactions.ts`, `user.ts` (manages profile payday & buffer settings), etc. These provide typed methods for calling the backend.

#### 📁 `src/store/` (The Brain)
*   **`useAuthStore.ts`**: Persists the session token and user profile using `expo-secure-store`.
*   **`useThemeStore.ts`**: Manages the dark/light mode states.

#### 📁 `src/navigation/` (The Router)
*   **`AppNavigator.tsx`**: Defines the 5-Tab bar and the header configuration (including the Settings Cog).
*   **`AuthNavigator.tsx`**: Manages the onboarding flow.

#### 📁 `src/theme/` (The Brand Identity)
*   Enforces the "strictly no blue" rule. Uses neon mint (`#10B981`) and slate colors.

#### 📁 `src/types/` (The Contracts)
Defines shared TypeScript interfaces for navigation params and AI response schemas.

---

## 🚀 3. Developer Onboarding: How it fits together

1.  **UI Action**: User taps "Add Transaction".
2.  **Service Call**: Screen calls `TransactionsService.create(payload)`.
3.  **API Client**: `apiClient.ts` wraps the payload and adds the `Authorization: Bearer <TOKEN>` header.
4.  **Wait**: The UI shows a loading state (`isLoading`).
5.  **Sync**: Once the backend returns a 200 OK, the UI updates the local state and refreshes the balances.

---
*Last Updated: 2026-07-01 (Milestone 6 Complete)*
