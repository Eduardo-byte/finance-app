# Phase 11, Milestone 11.3 — Frontend Android Emulator Verification & Proof-of-Work Evidence

- **Milestone:** Phase 11, Milestone 11.3 — Modular `TransactionForm.tsx` & `TransactionsScreen.tsx` (<500 Lines) With Splits, Transfers, Refunds & Responsibilities
- **Executed:** 2026-12-08 (`21:50–22:01 UTC`)
- **Branch:** `feat/11.3-modular-transactions-splits-transfers` (branched off `develop` on both repos)
- **Device:** Android Emulator `Pixel_10_Pro` (`emulator-5554`, `1280×2856`) running Expo Go against live local NestJS backend (`PORT=3979`) + Supabase Cloud (`your-supabase-project-ref`)

---

## Phase 1 — Automated Static Checks & Unit Tests (`finance-app`)

| Gate | Command | Result |
| :--- | :--- | :--- |
| TypeScript | `npx tsc --noEmit` | **PASS** (`0` errors) |
| Unit & Guard Tests | `npm test` | **PASS** (`19/19` suites, `86/86` tests, `0` skipped — includes `transactionsV2.spec.ts` covering `Rule F5`, BST-safe dates, validation edge cases, `<500`-line cap, zero-emoji, zero-`supabase.from()`, zero-`$`, async-account reset safety, and `useRefreshOnAiMutation` wiring) |
| Expo Lint | `npx expo lint` | **PASS** (`0` errors, `0` warnings in all Milestone 11.3 files) |
| Android Production Bundle | `npx expo export --platform android` | **PASS** (`2,883` modules bundled, `0` errors) |

### Component Line Count Compliance (`<500` Lines Cap)
- `TransactionsScreen.tsx`: `377` lines *(down from `580`)*
- `TransactionForm.tsx`: `350` lines *(down from `755`)*
- `AccountCategoryPickers.tsx`: `349` lines
- `CoupleSplitSelector.tsx`: `249` lines
- `TransactionRowItem.tsx`: `244` lines
- `TransferFields.tsx`: `205` lines
- `TransactionFilterBar.tsx`: `129` lines

---

## Phase 2 — Live `Pixel_10_Pro` UI & Live Backend Verification

- **Runtime Log Audit (`adb logcat -d -s ReactNativeJS:E AndroidRuntime:E`):** **`0` uncaught JS exceptions / RedBox / FATAL errors**.
- **Backend Server Log Audit (`PORT=3979`):** **`0` unexpected `4xx` / `5xx` responses** during the entire Android UI walkthrough.
- **Live Cloud Create → Edit → Delete Teardown Proof:** Created temporary `QA_11_3_Coffee_Split` (`£12.00`, `Pending`, `Shared`, `Reimbursable Split`, `50 / 50`), verified live persistence (`Expenses` updated from `-£576.80` → `-£588.80` and row displayed `Shared`, `Pending`, and `Split` badges), opened **Edit Transaction**, confirmed fields loaded intact, deleted via confirmation alert, and confirmed `Expenses` returned cleanly to `-£576.80` with **`0` leftover `QA_11_3` records**.
- **Live Backend Contract Re-Verification (`phase-3` runner):** **`9/9` PASS**, `TEARDOWN_PROOF: {"status":"CLEANED","leftoverQaAccounts":0,"leftoverQaTransactions":0,"leftoverQaSettlements":0}`.

### Phase 3 Self-Corrections Caught During Phase 1 & Live Walkthrough
1. **Modal State Hook Extraction (`<500`-line cap):** Initial modular `TransactionForm.tsx` measured `726` lines with inline state and data fetching; extracted `src/hooks/useTransactionForm.ts` (`467` lines), reducing `TransactionForm.tsx` to `350` lines.
2. **Double Top Safe-Area Gap (`TransactionsScreen.tsx`):** Initial screenshot audit revealed an unnecessary blank band between React Navigation's native `"Transactions"` header and the month stepper caused by `AppScreen`'s default top inset; set `withSafeArea={false}` + `containerStyle={{ paddingTop: 0 }}` and locked with a unit test.
3. **Validation Auto-Scroll & Transfer Arrow Polish:** Added `scrollViewRef.current?.scrollTo({ y: 0, animated: true })` in `TransactionForm.tsx` whenever `formError` triggers so tapping **Save Transaction** at the bottom immediately brings the red inline validation banner into view, and upgraded transfer subtitles from `->` to `→`.

---

## Visually Audited Screenshots (`screenshots/`)

| # | Screenshot | Verified Behavior |
| :---: | :--- | :--- |
| 1 | [`01-transactions-ledger-light.png`](./screenshots/01-transactions-ledger-light.png) | **Flush Transactions Ledger (Light):** Clean top header with zero double safe-area gap, Month stepper (`December 2026`), `Rule F5` summary bar (`+£350.00` Income, `-£576.80` Expenses, `-£226.80` Net Balance, `"3 internal transfers excluded · £32.50 in refunds netted"`), Search bar, 9 filter pills, live AI insight card, and distinct `Transfer` (`HSBC Current → Marcus Emergency Fund`, `£150.00 Transfer`), `Expense`, and `Refund` rows with `Private` / `Household` scope badges. |
| 2 | [`02-transactions-filtered-transfers.png`](./screenshots/02-transactions-filtered-transfers.png) | **Transfers Filter Pill:** Tapping `Transfers` filters cleanly to internal transfers (`Early December emergency top-up` & `December 0% promo repayment`) with `INCOME +£0.00`, `EXPENSES -£0.00`, `NET BALANCE +£0.00`, and `"3 internal transfers excluded"`. |
| 3 | [`03-new-transaction-form-top.png`](./screenshots/03-new-transaction-form-top.png) | **New Transaction Modal (Top):** 4-way segmented type selector (`Expense \| Income \| Transfer \| Refund`), `Amount (£)`, `Note`, local UK `Date` (`Tue, 8 Dec 2026`), `Status` (`Posted \| Pending`), 3-way `Privacy Scope` (`Shared \| Household \| Private`), and filtered `Category` chips with `+ New` quick-add. |
| 4 | [`04-new-transaction-validation-error.png`](./screenshots/04-new-transaction-validation-error.png) | **Negative Case #1 — Empty Amount Guard & Auto-Scroll:** Tapping `Save Transaction` at the bottom with an empty amount smoothly scrolls back to top and surfaces the red `AlertCircle` banner `"Enter a valid amount of at least £0.01."` without crashing or mutating cloud state. |
| 5 | [`05-new-transaction-couple-splits.png`](./screenshots/05-new-transaction-couple-splits.png) | **GBP Account Pickers & Couple Responsibility / Splits:** GBP (`£`) balances across all accounts (zero `$`), **Couple Responsibility & Splits** card showing `Reimbursable Split` active with live helper copy (`"Updates the Couple Ledger balance between you and Monica..."`), `Paid By: Me \| Monica \| Joint Pool` (real partner name from `/household`), and `Cost Split: 100% Mine \| 50 / 50 \| 100% Monica \| Custom £`. |
| 6 | [`06-new-transaction-transfer-mode.png`](./screenshots/06-new-transaction-transfer-mode.png) | **Negative Case #2 — Transfer Mode & Same-Account Guard:** Dedicated `From Account` / `To Account` pickers with `Joint` badges and `£` balances; selecting the same account (`Lloyds Joint Bills`) highlights the destination border red with `"Destination account must be different from the source account."`. |
| 7 | [`07-live-persisted-split-pending.png`](./screenshots/07-live-persisted-split-pending.png) | **Live Cloud Create Persistence + Refund Row:** Newly created `QA_11_3_Coffee_Split` (`-£12.00`) persisted to Supabase Cloud with `Shared`, amber `Pending`, and `Split` badges (updating Expenses to `-£588.80`), alongside live `Amazon Returned Cable Refund` (`+£32.50 Refund` teal badge). Cleaned up immediately via Edit → Delete afterward (`0` leftover QA rows). |
| 8 | [`08-transactions-dark-mode.png`](./screenshots/08-transactions-dark-mode.png) | **Flush Dark Mode Parity:** High-contrast dark slate surfaces, flush header, readable search/filter pills, tinted dark icon rings for Transfer/Expense/Refund, and crisp badge contrast with zero visual clipping. |
