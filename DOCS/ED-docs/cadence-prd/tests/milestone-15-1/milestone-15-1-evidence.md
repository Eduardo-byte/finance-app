# Milestone 15.1 — Frontend Verification Evidence (`AI Chat Android Keyboard, 120s Local AI Timeout, Mac Ollama gemma4:latest & Money Hub Tab Bar`)

**Date:** 2026-12-10
**Branch:** `feat/15.1-ai-chat-keyboard-ollama-default` (integrated into `develop`)
**Device Tested Live:** Android Emulator `Pixel_10_Pro` (`emulator-5554`, API 36 edge-to-edge) connected to Metro (`:8082`) and isolated compiled backend (`PORT=3979`) + live local Mac Ollama (`gemma4:latest`) using an isolated synthetic QA user.

---

## Phase 1 — Automated Static Checks & Tests

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **PASS** — `0` errors |
| `npm test` (`jest-expo`) | **PASS** — `30/30` suites, `146/146` tests passed, `0` skipped |
| `npx expo lint` | **PASS** — `0` errors, `0` warnings |
| `npx expo export --platform android` | **PASS** — `2964` modules bundled cleanly (`0` errors) |
| Guardrails (`phase14QualityGuards.spec.ts`) | **PASS** — every `.tsx` strictly `< 500` lines (`AiChatThread.tsx`: 442 lines, `AiChatInputDock.tsx`: 135 lines, `AiRoutingSettingsCard.tsx`: 470 lines), `0` emojis, `0` `supabase.from()`, `0` local storage for preferences |

---

## Phase 2 — Live Android Emulator UI Verification & Visual Screenshots

All 6 screenshots were captured live on `emulator-5554` with an isolated synthetic QA user (`Alex QA`, `£1,000.00` Main Current Account — zero real user data touched or captured) and visually inspected pixel-by-pixel:

1. **[`screenshots/01-ai-chat-keyboard-light.png`](./screenshots/01-ai-chat-keyboard-light.png)** — **AI Assistant Tab (Light Mode) with Full Gboard QWERTY Keyboard Open:** Camera button, `"What is my balance?|"` text input, and green Send button sit cleanly above the open keyboard with crisp 12dp bottom padding, zero clipping, and zero obstruction.
2. **[`screenshots/02-ai-chat-gemma4-live-reply.png`](./screenshots/02-ai-chat-gemma4-live-reply.png)** — **Live `Ollama Gemma 4` (`gemma4:latest`) Reply Completing Beyond Old 15s Timeout:** Selected `Ollama Gemma 4` (green dot) in the model selector bar; live local `gemma4:latest` generation completed cleanly in **`17.4s`–`23.0s`** (previously aborted at `15.0s` with `ECONNABORTED`) displaying `1:24 PM · gemma4:latest`.
3. **[`screenshots/03-dashboard-ai-modal-keyboard.png`](./screenshots/03-dashboard-ai-modal-keyboard.png)** — **Dashboard Financial Copilot `<Modal>` with Full Gboard QWERTY Keyboard Open:** Input box (`"Safe to spend check|"`) and Send button sit cleanly above the keyboard with zero double-padding and zero overlap.
4. **[`screenshots/04-money-hub-bills-tabbar-compact.png`](./screenshots/04-money-hub-bills-tabbar-compact.png)** — **Money Hub → Calendar → Bills Tab-Bar Compactness:** Horizontal segmented tab bar remains compact (`flexGrow: 0, flexShrink: 0`) with zero vertical grey stretch box.
5. **[`screenshots/05-settings-ollama-default-light.png`](./screenshots/05-settings-ollama-default-light.png)** — **Settings → AI Provider Priority → Mac (Local Ollama) Expanded:** Displays green **`Online (4)`** badge, **`Default (gemma4:latest)`**, **`Gemma 4 (Latest)`** chip, dynamically discovered Mac models (`qwen3.5:4b`, `gemma3:1b`), and **`e.g. gemma4:latest`** custom placeholder.
6. **[`screenshots/06-ai-chat-keyboard-dark.png`](./screenshots/06-ai-chat-keyboard-dark.png)** — **AI Assistant Tab (Dark Mode) with Full Gboard QWERTY Keyboard Open:** `"Dark mode keyboard test|"` input box and Send button sit cleanly above the keyboard in Dark Mode with crisp contrast.

### Runtime Log & Teardown Audit
- `adb logcat -d -s ReactNativeJS:E AndroidRuntime:E`: **`0` uncaught JS exceptions / RedBox / FATAL errors**.
- Isolated backend (`:3979`) logs: **`0` unexpected `4xx`/`5xx` responses** (only intentional negative `401` and `503` verification tests).
- Teardown verification: **`qaProfilesLeft = 0`, `qaAccountsLeft = 0`**, Expo Go cleared cleanly after test runs.

---

## Phase 3 — Self-Correction Loop Catches (Caught Live on Emulator)

1. **RN 0.83 `KeyboardAvoidingView` Clobbered `paddingBottom` to `0` on Android:** Passing `enabled={Platform.OS === "ios"}` on `<KeyboardAvoidingView behavior="padding">` still ran `StyleSheet.compose(style, { paddingBottom: 0 })` inside React Native 0.83, wiping out our Android keyboard lift on the AI Assistant tab. Fixed at root cause by rendering a plain `<View>` on Android and `<KeyboardAvoidingView>` only on iOS, locked down with a regression assertion in `src/tests/useKeyboardHeight.spec.tsx`.
2. **Android 15/16 Edge-to-Edge `keyboardHeight` Excludes System Nav Bar Inset (`~24dp`) & `tabBarHideOnKeyboard` Timing:** Measuring `measureInWindow` before `tabBarHideOnKeyboard` finished hiding the tab bar left the input clipped by the bottom nav inset. Replaced async `measureInWindow` with synchronous `onLayout` height-shrink comparison (`computeAndroidKeyboardLift`) + `insets.bottom` handling for edge-to-edge tabs vs `SafeAreaView` modals — visually verified pixel-perfect in both `01` (Light Tab), `03` (Modal), and `06` (Dark Tab).
3. **Gesture Bar Overlap & Accessible Header Touch Targets:** Added `needsBottomInsetGuard` on `AiChatInputDock` for compact floating/hardware toolbars when the tab bar hides, bumped `AiHeaderButton` from `38x32` to `44x44dp`, and added explicit `accessibilityLabel`s (`Open AI Copilot`, `Toggle theme`, `Open app settings`) on Dashboard and Money Hub header actions.
