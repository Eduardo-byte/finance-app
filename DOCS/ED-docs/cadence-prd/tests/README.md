# Cadence Frontend — Master PRD Proof-of-Work Evidence Index (Phases 0–13.2)

- **Updated:** 2026-12-09
- **Completed PRD Scope Covered:** All shipped frontend milestones across **Part A (`Phases 0–2`)**, **Part B2 (`Phase 9B` AI Copilot)**, **Part C (`Phase 10` `10.1–10.5` + `Phase 11` `11.1–11.7`)**, and **Part D (`Phase 13` `13.1–13.2`)**
- **Automated Gate (`finance-app`):** `npx tsc --noEmit` (`0` errors) · Jest **`25/25` suites (`117/117` tests)** · `npx expo lint` (`0` errors) · Android Metro bundle (`2,945` modules, `0` errors) · Expo Android autolinking + real Gradle `:expo-local-ai:compileDebugKotlin` (`BUILD SUCCESSFUL`, `0` warnings)
- **Live Android Emulator Gate (`Pixel_10_Pro` / `emulator-5554`):** **88 visually verified live screenshots** across Light & Dark themes, happy + error/retry negative states, and **`0` uncaught JS exceptions** in `adb logcat`

---

## Per-Phase Frontend Proof-of-Work Matrix

| Phase Folder | PRD Milestones Covered | Live Screenshots | Runtime Audit | Evidence Report |
| :--- | :--- | :---: | :---: | :--- |
| **`phase-0-to-2`** | Part A (`0.1–2.3`) — 5-Tab Shell, Transactions, Analytics (`My Share` / `Household`), Bills Baseline | `4` PNGs | `0` JS errors | [`phase-0-to-2-evidence.md`](./phase-0-to-2/phase-0-to-2-evidence.md) |
| **`phase-9b`** | Part B2 (`9B.1–9B.5`) — Unified `<AiChatThread />`, `<ModelSelectorBar />`, Cloud AI Provider Priority (`public.profiles`), Dashboard AI Modal Parity | `3` PNGs | `0` JS errors | [`phase-9b-evidence.md`](./phase-9b/phase-9b-evidence.md) |
| **`phase-10`** | Part C (`10.1–10.5`) — Dashboard Cockpit v2, Settings/Household/Alerts, Accounts & Categories v2, Budgets & Holiday Override Planner, Savings Resilience (`6.0 mo`), Error/Retry & Dark Mode | `12` PNGs | `0` JS errors | [`phase-10-evidence.md`](./phase-10/phase-10-evidence.md) |
| **`milestone-11-1`** | Part C (`11.1`) — Financial Calendar (`Month \| Week \| Timeline`), Daily Projected Balances, All 13 Event Types, Planned Event Modal & Validation, Recurring Bills (`Pay Now`), Income Sources & Dark Mode | `8` PNGs | `0` JS errors | [`milestone-11-1-evidence.md`](./milestone-11-1/milestone-11-1-evidence.md) |
| **`milestone-11-1b`** | Part C (`11.1B`) — Local Ollama Chat Reliability, Installed-First Model Chips, Zero Blank Bubbles (`gemma4:latest` Live GBP Facts) & Honest `503` Uninstalled-Model Error Bubble | `3` PNGs | `0` JS errors | [`milestone-11-1b-evidence.md`](./milestone-11-1b/milestone-11-1b-evidence.md) |
| **`milestone-11-2`** | Part C (`11.2`) — Debt Management (`DebtsTab`), Revolving vs Fixed-Term Grouping, 0% Promo Deadlines, Payoff Milestones, Record Payment / Mark Paid Off & Interactive 0% Balance Transfer Simulator | `8` PNGs | `0` JS errors | [`milestone-11-2-evidence.md`](./milestone-11-2/milestone-11-2-evidence.md) |
| **`milestone-11-3`** | Part C (`11.3`) — Modular `TransactionsScreen` & `TransactionForm` (<500L), 4-Type Switcher (`Expense \| Income \| Transfer \| Refund`), Couple Responsibilities & Splits, 3-Way Privacy, Pending/Posted, Transfer Exclusion & Refund Netting | `8` PNGs | `0` JS errors | [`milestone-11-3-evidence.md`](./milestone-11-3/milestone-11-3-evidence.md) |
| **`milestone-11-4`** | Part C (`11.4`) — UK Bank Statement Import & Reconciliation Modal (`HSBC UK`, `Chase UK`, `Revolut UK` CSV/PDF), Native File Picker + CSV Paste, Balance Reconciliation Banner, Review Queue & Manual Row Editor, Idempotent Confirm | `8` PNGs | `0` JS errors | [`milestone-11-4-evidence.md`](./milestone-11-4/milestone-11-4-evidence.md) |
| **`milestone-11-5`** | Part C (`11.5`) — Refactored `AnalyticsScreen` 3-Mode Top Switcher (`Spending & Cash Flow \| 24-Month Forecast \| What-If Simulator`) & Modular `SpendingAnalyticsView` (<500L), Payday vs Calendar Cycle, `Combined \| My Share \| Household`, Debt Repayments, Actual Net Savings, Fixed/Variable & Essential/Discretionary Mix, Top Merchants & Factual Explainable Insights | `9` PNGs | `0` JS errors | [`milestone-11-5-evidence.md`](./milestone-11-5/milestone-11-5-evidence.md) |
| **`milestone-11-6`** | Part C (`11.6`) — `ForecastView` (`3/6/12/24M`, `Optimistic \| Expected \| Conservative`, `Personal \| Household`, Balance/Savings/Debt/Net Worth SVG Trajectory, Loan-Completion Disposable Jumps, Shortage Badges, Per-Month Derivation Sheet) & `WhatIfSimulatorView` (13 UK Preset Templates, Saved Scenarios CRUD, Isolated Baseline vs Scenario Overlay, Explicit `"Convert to Planned Events"` Dialog) | `9` PNGs | `0` JS errors | [`milestone-11-6-evidence.md`](./milestone-11-6/milestone-11-6-evidence.md) |
| **`milestone-11-7`** | Part C (`11.7`) — Hardware-Backed Biometric Sign-In & App Unlock (`expo-local-authentication` + `expo-secure-store` Refresh-Token Rotation), 1-Tap `LoginScreen` Biometric Sign-In, First-Sign-In Opt-In Modal, Cold-Launch & Background-Resume Lock Overlay (`3s` Picker Grace Window), and `Settings → Security` Biometric Toggles + `"Forget This Device"` | `4` PNGs | `0` JS errors | [`milestone-11-7-evidence.md`](./milestone-11-7/milestone-11-7-evidence.md) |
| **`milestone-13-1`** | Part D (`13.1`) — Native Kotlin Expo Local AI Module (`modules/expo-local-ai`) wrapping Google AI Edge LiteRT-LM (`0.20.1`, text + multimodal vision, GPU→CPU fallback) & Optional Android AICore (`com.google.mlkit:genai-prompt:1.0.0`), RAM-Aware Device Capability Checks (`totalRamGb`, `recommendedModel`, `aicoreAvailable`, `installedLocalModels`), `app.plugin.js` (`minSdkVersion=26`, `kotlinVersion=2.3.0`, OpenCL libs), Real Gradle `:expo-local-ai:compileDebugKotlin` Proof & Safe Expo Go Fallback | `4` PNGs | `0` JS errors | [`milestone-13-1-evidence.md`](./milestone-13-1/milestone-13-1-evidence.md) |
| **`milestone-13-2`** | Part D (`13.2` + Option B) — 4-Provider Settings Manager (`Phone` vs `Mac` vs `OpenAI` vs `Gemini`), **Local Only — Never Call Paid Cloud** Switch, Per-Tier Model Selector (Curated Presets + Auto-Discovered Local Models + Custom Model Name Input persisted in Supabase `profiles.ai_tier_models`), Real Detected Phone & RAM Recommendation Banner, Hardware-Gated Pixel 11 **Built-in Gemini Nano 4 [TPU]** (`Full`/`Fast` × `Stable`/`Preview` + `ImagePart` vision, hidden on Pixel 9a & Expo Go), Google AI Edge Gallery Independence, and 3 Frictionless LiteRT-LM Setup Paths (`expo-file-system/legacy` Resumable Download + Open Model Page / `.litertlm` Importer + Plain-English Setup Guide) | `8` PNGs | `0` JS errors | [`milestone-13-2-evidence.md`](./milestone-13-2/milestone-13-2-evidence.md) |

---

## Companion Backend Proof-of-Work Index

All 12 backend PRD phases (`phase-0-to-2`, `phase-3`, `phase-4`, `phase-5`, `phase-6`, `phase-7`, `phase-8`, `phase-9`, `phase-9b`, `phase-10`, `milestone-11-4`, `milestone-13-2` — **`183/183` live HTTP & Supabase Cloud RLS checks PASSED, `0` failed, `0` leftover QA rows**) are committed under:

- `finance-app-backend/docs/ED-docs/cadence-prd/tests/README.md`

Protocol reference: [`DOCS/verification-protocol.md`](../../../verification-protocol.md)
