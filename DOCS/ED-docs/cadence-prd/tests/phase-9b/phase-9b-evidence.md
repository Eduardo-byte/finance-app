# Proof-of-Work Evidence — Phase 9B (Part B2) Full-Parity Service-Backed AI Copilot UI

- **Date:** 2026-12-08
- **Branch:** `docs/verification-protocol-and-phase10-evidence` (branched off `develop`)
- **PRD Coverage:** Milestones `9B.1–9B.5` (Unified `<AiChatThread />` across AI Assistant Tab & Dashboard Modal, `<ModelSelectorBar />` with Active GA Models & `Auto (My Order)`, Configurable AI Provider Priority persisted in Supabase `public.profiles`, Universal Editable Draft Cards, Guided Choice/Next-Step Pills, `useRefreshOnAiMutation`, and Audit Hardening)
- **Device Verified:** Android Emulator `Pixel_10_Pro` (`emulator-5554`, `1280×2856`) running Expo Go + Metro (`:8081`) connected to live NestJS backend + live local Mac Ollama (`Online (3)`) + Supabase Cloud (`your-supabase-project-ref`)
- **Runtime Logcat Audit:** **`0` uncaught JS exceptions / RedBox crashes** (`adb logcat -d`)

---

## 1. Automated Verification Summary

- `npx tsc --noEmit` — **0 errors**
- `npm test` (`jest-expo`) — **16/16 suites, 68/68 tests passing (`0` failed, `0` skipped)**
- `npx expo lint` — **0 errors**
- Phase 9B automated regression suites:
  - `src/tests/aiFrontend.spec.ts` (universal draft fidelity, `<500`-line caps, zero deprecated models, `allocation_mode: "mine"`, clean error extraction, double-submit lock)
  - `src/tests/dedupeOptions.spec.ts` (non-string & case-insensitive pill deduplication)
  - `src/tests/useSettingsStore.spec.ts` & `src/tests/useThemeStore.spec.ts` (cloud `public.profiles` persistence, zero local storage, concurrent request-version & session-owner race guards)

---

## 2. Live Android Emulator (`Pixel_10_Pro`) Verification Matrix

| # | Screen / Component | Expected Behavior | Live Observed Result | Screenshot |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **`AI Assistant` Tab (`AiChatScreen` + `<AiChatThread />` + `<ModelSelectorBar />`)** | Displays active `Auto (My Order)` chip alongside GA model pills (`GPT-5.4 Nano`, `GPT-5.4 Mini`, etc. — zero retired models), calm GBP welcome copy, zero emojis, and clickable quick-action pills. | Rendered `Active model: Auto (My Order)`, green online dots on active chips, GBP calm welcome copy, and 4 quick-action pills (`Safe to Spend today`, `Create a budget`, `Check my debts`, `Simulate £1,200 sofa`). | [`01-ai-assistant-model-bar.png`](./screenshots/01-ai-assistant-model-bar.png) |
| 2 | **`Settings` — AI Provider Priority & Smart AI Insights (`public.profiles`)** | Shows live backend provider discovery (`OpenAI Cloud: Ready`, `Google Gemini: Ready`, `Local Ollama (Mac): Online (3)`), 3 priority presets (`OpenAI First`, `Local First (Mac On)`, `Gemini First`), and Up/Down ordering controls persisted directly in Supabase `public.profiles`. | All 3 presets, live `Online (3)` Mac Ollama detection, and numbered priority list rendered cleanly with zero horizontal clipping. | [`02-settings-ai-priority-order.png`](./screenshots/02-settings-ai-priority-order.png) |
| 3 | **Dashboard Floating AI Modal (`AppAiChatModal` — Parity Proof)** | Tapping Dashboard top-right Sparkles icon opens the exact same shared `<AiChatThread />` + `<ModelSelectorBar />` experience with close button and quick-action pills. | Identical UI, model bar, GBP welcome copy, and quick-action chips rendered cleanly inside the modal and dismissed back to Dashboard cleanly. | [`03-dashboard-ai-modal.png`](./screenshots/03-dashboard-ai-modal.png) |

---

## 3. Side-Effect Isolation & Teardown Proof

- **Unintended Cloud LLM Calls:** `0` (verified live `GET /ai/models` discovery, UI parity, and cloud profile persistence without sending chargeable prompts; backend `phase-9b` runner verified `POST /ai/confirm-action` end-to-end with `0` cloud LLM spend).
- **Leftover QA Records:** `0` (Settings and preferences remained in Eduardo's clean defaults).
- **`adb logcat` Exceptions:** `0` uncaught JS / RedBox errors.

---

## 4. Screenshot Gallery

- [`01-ai-assistant-model-bar.png`](./screenshots/01-ai-assistant-model-bar.png)
- [`02-settings-ai-priority-order.png`](./screenshots/02-settings-ai-priority-order.png)
- [`03-dashboard-ai-modal.png`](./screenshots/03-dashboard-ai-modal.png)
