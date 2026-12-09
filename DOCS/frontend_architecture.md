# Cadence — Frontend Architecture Guide (`finance-app`)

> **Stack:** Expo 55 · React Native 0.83.6 · React 19.2 · TypeScript 5.9 · React Navigation 7 · Zustand · `lucide-react-native` · Custom Native Kotlin Expo Module (`modules/expo-local-ai`) · Jest (`28` suites, `139` tests).

---

## 1. Architectural Philosophy & Guardrails

- **Backend-Driven Precision:** All deterministic UK GBP (`£`) calculations (Safe to Spend, Payday Cycles, Partner Splits, Debt Amortization, 24-Month Forecast, What-If Deltas, Statement Reconciliation) run on the NestJS backend (`finance-app-backend`). The UI renders verified server figures and handles calm loading, empty, and error/retry states.
- **Strict `< 500`-Line Modularity:** Every `.tsx` screen and component stays strictly under `500` lines (largest component: `489` lines). Pages compose focused feature cards, modals, and hooks.
- **Zero Direct Database Queries (`Rule 8`):** Zero `supabase.from()` calls exist anywhere in `src/`. Every domain call goes through typed modules under `src/services/<domain>/` using `apiClient` (`src/services/core/apiClient.ts`).
- **Zero Local Storage for User Preferences:** `useSettingsStore` and `useThemeStore` persist every user setting (`theme_mode`, `show_ai_insights`, `ai_provider_order`, `ai_local_only`, `ai_tier_models`, `selected_ai_model_id`) directly in Supabase `public.profiles` via `GET/PUT /user/profile`. Only auth tokens / biometric unlock credentials use hardware-backed `expo-secure-store`.
- **Calm UK Fintech Copy & Zero Emojis:** All UI copy addresses `"you"` plainly in GBP (`£`) with `lucide-react-native` icons exclusively (`0` emojis across all `.tsx` components).
- **Live Cross-Tab Sync:** Financial screens wire `useRefreshOnAiMutation` (`src/store/useFinanceRefreshStore.ts`) so confirming any AI Draft Card immediately refreshes affected tabs.

---

## 2. Navigation Shell (5-Tab Architecture + Settings Stack)

Managed in `src/navigation/AppNavigator.tsx` and `src/navigation/AuthNavigator.tsx`:
1. **Dashboard** (`src/screens/dashboard/DashboardScreen.tsx`) — Personal/Household cockpit, Safe to Spend breakdown, Payday Countdown, Couple Ledger + Settle Up, Savings Resilience, Calm Alerts, header Theme toggle, Settings gear, and AI Assistant modal launcher.
2. **AI Assistant** (`src/ai/screens/AiChatScreen.tsx`) — Unified `<AiChatThread />` with `<ModelSelectorBar />`, Receipt Photo Scanner trigger, editable Confirmation Draft Cards, and receipts.
3. **Money Hub** (`src/screens/money-hub/MoneyHubScreen.tsx`) — Segmented hub composing `AccountsTab`, `BudgetsTab` (+ Temporary Holiday Plans), `BillsAndCalendarTab` (`Month | Week | Timeline` + Recurring Bills + Income Sources), `DebtsTab` (+ 0% Balance Transfer Simulator), `SavingsTab` (+ Emergency Fund Resilience & Contributions), and `CategoriesTab` (+ Account Types & Expense Natures).
4. **Transactions** (`src/screens/transactions/TransactionsScreen.tsx`) — Full 4-type ledger (`Expense | Income | Transfer | Refund`), Couple Responsibilities & Splits, 3-way Privacy, Pending/Posted status, **Scan Receipt** & **Import Statement** (HSBC / Chase / Revolut / Generic CSV & PDF) triggers.
5. **Analytics** (`src/screens/analytics/AnalyticsScreen.tsx`) — 3-mode switcher: **Spending & Cash Flow** (`SpendingAnalyticsView`), **24-Month Forecast** (`ForecastView` + `ForecastMonthDetailModal`), and **What-If Simulator** (`WhatIfSimulatorView` + 13 UK templates + saved scenarios).
- **Stack Screen — Settings** (`src/screens/settings/SettingsScreen.tsx`) — Account info, Smart AI Insights toggle, `AiRoutingSettingsCard` (4-provider priority + `Local Only` + per-tier models), `AiCredentialsSettingsCard` (`super_admin` vs `'user'` + encrypted BYOK & Personal Ollama URL), `OnDeviceModelManagerCard` (RAM detection, Pixel 11 Gemini Nano 4 TPU, 3 LiteRT-LM setup paths), `PaydaySettingsCard`, `AlertPreferencesCard`, `HouseholdSettingsCard`, `SecuritySettingsCard` (Biometric Sign-In/Unlock + Password Update).

---

## 3. Folder Structure Registry

```text
finance-app/
├── App.tsx                         # Root session bootstrap, biometric lock gate, navigation
├── app.json / eas.json             # Expo 55 config (v1.1.0), plugins, EAS preview/prod profiles
├── modules/expo-local-ai/          # Custom native Kotlin Expo Module (LiteRT-LM + Pixel AICore TPU)
└── src/
    ├── ai/
    │   ├── components/             # AiChatThread, ModelSelectorBar, Draft Cards, ReceiptScannerModal,
    │   │                           # AiRoutingSettingsCard, AiCredentialsSettingsCard, OnDeviceModelManagerCard
    │   ├── hooks/                  # useOnDeviceModelManager
    │   ├── screens/                # AiChatScreen
    │   ├── services/               # aiChat, aiCredentials (BYOK + direct LAN Ollama), localAi,
    │   │                           # localAiModule, localModelDownloader, receiptScanner
    │   ├── types/                  # Shared AI model, draft, and routing contracts
    │   └── utils/                  # chatResponseGuard, pillDedupe
    ├── components/
    │   ├── accounts/               # Shared account sub-components
    │   ├── analytics/              # SpendingAnalyticsView, ForecastView, WhatIfSimulatorView, modals
    │   ├── auth/                   # BiometricLockOverlay, BiometricOptInModal
    │   ├── dashboard/              # SafeToSpendCard, CoupleLedgerCard, SettleUpModal, AlertsPanel
    │   ├── imports/                # StatementImportModal, UploadStep, ReconciliationReview, RowEditor
    │   ├── money-hub/              # AccountsTab, BudgetsTab, BillsAndCalendarTab, DebtsTab, SavingsTab, CategoriesTab + modals
    │   ├── settings/               # PaydaySettingsCard, AlertPreferencesCard, HouseholdSettingsCard, SecuritySettingsCard
    │   ├── transactions/           # TransactionForm, filters, split/responsibility controls
    │   └── ui/                     # AppScreen, AppCard, AppButton, AppText, AmountText, AppProgressBar
    ├── hooks/                      # useRefreshOnAiMutation, useBiometricLock, shared hooks
    ├── navigation/                 # AppNavigator, AuthNavigator
    ├── screens/                    # Route-level screen containers
    ├── services/                   # 19 typed REST service domains + core/apiClient.ts
    ├── store/                      # useAuthStore, useSettingsStore, useThemeStore, useFinanceRefreshStore
    ├── theme/                      # Light & Dark tokens (emerald/mint primary + slate palette)
    ├── types/                      # Shared domain TypeScript interfaces
    ├── utils/                      # Formatting, logger, biometric helpers
    └── tests/                      # 28 Jest suites (139 tests) covering logic, stores & guardrails
```
