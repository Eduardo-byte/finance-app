# Phase 11, Milestone 11.6 — Frontend Android Emulator Verification & Proof-of-Work Evidence

- **Milestone:** Phase 11, Milestone 11.6 — 24-Month Cash Flow Forecast & What-If Simulator Views (`ForecastView.tsx` & `WhatIfSimulatorView.tsx` <500 Lines)
- **Executed:** 2026-12-08 (`23:01–23:18 UTC`)
- **Branch:** `feat/11.6-forecast-and-what-if-simulator` (branched off `develop` on both repos)
- **Device:** Android Emulator `Pixel_10_Pro` (`emulator-5554`, `1280×2856`) running Expo Go SDK 55 against live local NestJS backend (`PORT=3979`) + Supabase Cloud (`your-supabase-project-ref`)

---

## Phase 1 — Automated Static Checks & Unit Tests (`finance-app`)

| Gate | Command | Result |
| :--- | :--- | :--- |
| TypeScript | `npx tsc --noEmit` | **PASS** (`0` errors) |
| Unit & Guard Tests | `npm test` | **PASS** (`22/22` suites, `100/100` tests, `0` skipped — includes `forecastAndWhatIf.spec.ts` covering `ForecastService`, `ScenariosService` CRUD/simulate/convert `{ confirm: true }`, compact GBP formatting, loan-completion jump extraction, SVG chart geometry across positive/negative/flat/dual-overlay datasets, all 13 PRD preset templates + GBP/APR minor-unit conversion + negative validation, `<500`-line cap, zero emojis, zero `...radius`, zero `supabase.from()`, and `AnalyticsScreen` wiring) |
| Expo Lint | `npx expo lint` | **PASS** (`0` errors, `0` warnings in all Milestone 11.6 files) |
| Android Production Bundle | `npx expo export --platform android` | **PASS** (`2,924` modules bundled, `0` errors) |

### Component Line Count Compliance (`<500` Lines Cap)
- `WhatIfSimulatorView.tsx`: `480` lines
- `ScenarioEditorModal.tsx`: `452` lines
- `ForecastMonthDetailModal.tsx`: `451` lines
- `ScenarioComparisonCard.tsx`: `432` lines
- `ForecastSummarySections.tsx`: `421` lines
- `ForecastTrajectoryCard.tsx`: `369` lines
- `ForecastView.tsx`: `345` lines
- `AnalyticsScreen.tsx`: `253` lines
- `ScenarioConvertDialog.tsx`: `249` lines
- `SavedScenariosCard.tsx`: `181` lines
- `ScenarioTemplateFields.tsx`: `96` lines

---

## Phase 2 — Live `Pixel_10_Pro` UI & Live Backend Verification

- **Runtime Log Audit (`adb logcat -d -s ReactNativeJS:E AndroidRuntime:E`):** **`0` uncaught JS exceptions / RedBox / FATAL errors**.
- **Live 24-Month Forecast Verification:** Confirmed live `GET /forecast` rendering for Eduardo across `Personal` (`24M Expected`: Spendable `£34,218.36`, Savings `£20,030.00`, Debt `£0.00`, Net Worth `£54,248.36`), `Household` (`12M Conservative`: Spendable `£15,432.36`, Savings `£17,980.00`, Debt `£0.00`, Net Worth `£33,412.36`), Loan-Completion Disposable Jumps (`Monzo Personal Loan paid off +£127.23/mo` in `Jul 2027`, `Barclaycard 0% Balance Transfer paid off +£185.00/mo` in `Sept 2027`), and the tap-to-inspect **Per-Month Derivation Sheet** (`Jul 2027 Breakdown`).
- **Live What-If Simulator Verification:** Verified all **13 Preset Templates**, live `Saved Scenarios (2)` (`Family Car Upgrade (£180/mo 36m)` and `New Living Room Sofa (£1,200 @ 0% 12m)`), 1-tap negative form validation with auto-scroll to top, isolated side-by-side **Scenario vs Baseline** dual-line SVG overlay (`Avg Monthly Disposable -£196.87`, Unconfirmed Assumptions box), and the explicit **`Convert to Planned Events?`** confirmation dialog listing exact entries before cancelling cleanly (zero real records modified).
- **Live Backend Contract Re-Verification (`phase-7` runner):** **`14/14` PASS**, `TEARDOWN_PROOF: {"status":"CLEANED","leftoverQaSavingGoals":0,"leftoverQaScenarios":0}`.

### Phase 3 Self-Corrections Caught During Live Walkthrough
1. **Non-Negative SVG Trajectory Axis Floor & Data Labels (`src/utils/forecastFormatting.ts`, `ForecastTrajectoryCard.tsx`):** Live screenshot auditing of `01-forecast-24m-expected.png` caught that 8% visual padding pushed `rawMin` below `£0` (`Low: -£2.5k`) and rendered a dashed zero line overlapping the Safe Buffer line even though every projected balance was strictly positive (`£8.4k–£34.2k`). Added `dataMin`/`dataMax` for exact `High:`/`Low:` labels and clamped `rawMin = Math.max(0, rawMin)` whenever all inputs are non-negative, locked with unit tests in `src/tests/forecastAndWhatIf.spec.ts`, and visually re-verified (`High: £34.2k · Low: £8.4k` with zero overlapping red line).
2. **1-Tap Modal Submission While Keyboard Is Open (`ScenarioEditorModal.tsx`):** Live form testing revealed that tapping `Save & Compare` while a field held keyboard focus required a second tap due to default `ScrollView` keyboard dismissal. Added `keyboardShouldPersistTaps="handled"` to `ScenarioEditorModal`'s `ScrollView` and verified 1-tap validation + auto-scroll cleanly in `06-what-if-editor-validation.png`.

---

## Visually Audited Screenshots (`screenshots/`)

| # | Screenshot | Verified Behavior |
| :---: | :--- | :--- |
| 1 | [`01-forecast-24m-expected.png`](./screenshots/01-forecast-24m-expected.png) | **24-Month Forecast Top (Light, Personal, 24M, Expected):** Clean 3-mode top switcher, `Personal \| Household`, `3M \| 6M \| 12M \| 24M`, `Optimistic \| Expected \| Conservative`, calm `"No cash shortages projected over 24 months"` banner, `Projected Position After 24 Months` tiles (`£34,218.36` Balance, `£20,030.00` Savings, `£0.00` Debt, `£54,248.36` Net Worth), and `Balance \| Savings \| Debt \| Net Worth` metric tabs (`High: £34.2k · Low: £8.4k`). |
| 2 | [`02-forecast-milestones-and-months.png`](./screenshots/02-forecast-milestones-and-months.png) | **SVG Trajectory, Loan-Completion Jumps & Monthly Rows:** Smooth emerald area curve (`Dec 2026` → `Nov 2028`) above amber dashed `Safe Buffer (£250.00)` line, both **Loan-Completion Disposable Jumps** (`Monzo Personal Loan +£127.23/mo` in `Jul 2027` and `Barclaycard 0% Balance Transfer +£185.00/mo` in `Sept 2027`), and tappable monthly rows. |
| 3 | [`03-forecast-month-derivation-sheet.png`](./screenshots/03-forecast-month-derivation-sheet.png) | **Tap-to-Inspect Per-Month Derivation Sheet (`Jul 2027 Breakdown`):** Full step-by-step mathematical waterfall (`Opening £13,516.09`, `Expected Income +£3,200.00`, `Fixed Bills -£387.00`, `Debt Repayments -£312.23`, `Variable -£960.00`, `Savings -£600.00`, `Closing £14,456.86`), safe-buffer badge, and 4 closing snapshot tiles. |
| 4 | [`04-forecast-conservative-household.png`](./screenshots/04-forecast-conservative-household.png) | **Household + 12M + Conservative Recalculation:** Recalculates cleanly to `100% income, +15% variable buffer`, `Projected Position After 12 Months` (`£15,432.36` Spendable, `£17,980.00` Savings, `£0.00` Debt, `£33,412.36` Net Worth), and `12-Month Trajectory` (`High: £15.4k · Low: £8.9k`). |
| 5 | [`05-what-if-presets-and-saved.png`](./screenshots/05-what-if-presets-and-saved.png) | **What-If Simulator Top — All 13 Preset Templates & Saved Scenarios:** Clean 4-row grid showing all 13 PRD presets (`Sofa`, `Vehicle`, `Phone Finance`, `Personal Loan`, `Credit Payoff`, `Balance Transfer`, `Asset Sale`, `Savings Change`, `Holiday`, `Salary Increase`, `Income Loss`, `Unexpected Repair`, `Debt Consolidation`) plus `Saved Scenarios (2)` with `Compare`, Edit, and Delete actions. |
| 6 | [`06-what-if-editor-validation.png`](./screenshots/06-what-if-editor-validation.png) | **Negative Case — Scenario Editor Validation & Auto-Scroll:** Entering an invalid `Purchase Date` and tapping `Save & Compare` auto-scrolls to top displaying the crisp red error banner `"Enter Purchase Date (YYYY-MM-DD) as YYYY-MM-DD (for example 2027-02-01)."` without hitting the server. |
| 7 | [`07-what-if-comparison-vs-baseline.png`](./screenshots/07-what-if-comparison-vs-baseline.png) | **Isolated Scenario vs Baseline Comparison:** Live comparison of `Family Car Upgrade (£180/mo 36m)` showing `Avg Monthly Disposable -£196.87`, dual-line SVG overlay (`Scenario` emerald solid vs `Baseline` dashed grey), `Spendable Balance \| Net Worth` toggle, **Unconfirmed Assumptions** callout box, and **`Convert to Planned Events`** button. |
| 8 | [`08-what-if-convert-confirm-dialog.png`](./screenshots/08-what-if-convert-confirm-dialog.png) | **Explicit `"Convert to Planned Events?"` Confirmation Dialog:** Displays amber warning banner and exact preview (`ITEMS TO BE CREATED (1): Family Car Upgrade (£180/mo 36m) Finance · New Debt · £180.00/mo · 6.90% APR · £6,500.00`) with `Cancel` and `Confirm & Convert` buttons (cancelled cleanly with zero real records mutated). |
| 9 | [`09-forecast-whatif-dark-mode.png`](./screenshots/09-forecast-whatif-dark-mode.png) | **Dark Mode Contrast Parity:** High-contrast dark slate surfaces, glowing emerald trajectory gradient (`High: £15.4k · Low: £8.9k`), amber Safe Buffer dashed line, readable green Loan-Completion badges, and crisp monthly projection rows. |
