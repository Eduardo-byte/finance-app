# Milestone 13.5 Evidence — Public Multi-User AI Governance, Super Admin Role & BYOK

- **Branch:** `feat/13.5-super-admin-ai-governance-byok`
- **Verification Date:** 2026-12-09
- **Device Tested:** Android Emulator `Pixel_10_Pro` (`emulator-5554`) against live Metro (`PORT=8089`) and local compiled NestJS backend (`PORT=3979`) connected to Supabase Cloud (`your-supabase-project-ref`)

## Phase 1 — Automated Static Checks & Tests (`finance-app`)
- `npx tsc --noEmit`: **0 errors**
- `npm test` (`jest-expo`): **28/28 test suites passed, 139/139 tests passed, 0 failed, 0 skipped** (including `src/tests/aiGovernanceByok.spec.ts` validating private LAN URL classification, SSRF metadata blocking, direct phone-to-LAN Ollama probe & multi-turn chat, hybrid router `direct_lan` segment routing, `useSettingsStore` role hydration/reset, `< 500`-line limits, zero emojis, and zero `supabase.from()` calls).
- `npx expo lint`: **0 errors**
- `npx expo export --platform android`: **0 bundle errors** (`2,956` modules bundled cleanly).

## Component Line Counts & Guardrails
- `src/ai/components/AiCredentialsSettingsCard.tsx`: **347 lines** (`< 500`, zero emojis, zero `supabase.from()`)
- `src/ai/components/AiCredentialProviderRow.tsx`: **218 lines** (`< 500`, zero emojis, zero `supabase.from()`)
- `src/ai/components/AiChatThread.tsx`: **486 lines** (`< 500`, zero emojis, zero `supabase.from()`)
- `src/screens/settings/SettingsScreen.tsx`: **320 lines** (`< 500`, zero emojis, zero `supabase.from()`)

## Phase 2 — Live Android Emulator Walkthrough & Screenshots
All 4 numbered screenshots were visually audited for layout polish, zero horizontal overflow, readable contrast, and `>= 44×44dp` touch targets:

1. [`screenshots/01-settings-ai-keys-super-admin-light.png`](./screenshots/01-settings-ai-keys-super-admin-light.png) — **Settings → AI Keys & Access (Light Mode):** Displays `Super Admin · Managed AI Included` emerald status banner plus **OpenAI API Key**, **Google Gemini API Key**, and **Personal Ollama URL** panels (`Not set` badges, clean inputs, `Save` & `Test Connection` controls).
2. [`screenshots/02-settings-ollama-ssrf-validation.png`](./screenshots/02-settings-ollama-ssrf-validation.png) — **Negative Case #1 (SSRF Metadata URL Blocked):** Entering `http://169.254.169.254/latest/meta-data` and tapping **Save** surfaces the exact plain-English backend rejection inline: *"Cloud metadata or link-local IP addresses are blocked for security reasons."*
3. [`screenshots/03-settings-ollama-lan-saved-tested.png`](./screenshots/03-settings-ollama-lan-saved-tested.png) — **Negative Case #2 + Direct LAN Happy Path:** Tapping **Save** on an empty OpenAI key shows *"Paste your OpenAI API Key before saving."* inline; saving `http://10.0.2.2:11434` displays the **`Direct Home Wi-Fi`** pill + `Remove` icon button, clears the draft input, and 1-tap **Test Connection** probes Ollama directly from the phone (`GET /api/tags`) returning **`Connected directly on your home Wi-Fi (4 models ready).`**
4. [`screenshots/04-settings-ai-keys-dark.png`](./screenshots/04-settings-ai-keys-dark.png) — **Remove Confirmation + Dark Mode Contrast Audit:** Confirmed `Remove Personal Ollama URL?` alert permanently deleted the saved credential (status restored to `Not set`), then verified full **AI Keys & Access** card contrast and readability in Dark Mode before restoring Light Mode.

## Runtime & Teardown Audit
- `adb logcat -d -s ReactNativeJS:E AndroidRuntime:E`: **`0` uncaught JS exceptions / RedBox errors**
- Local backend (`PORT=3979`) logs: **`0` unexpected `5xx` errors**
- Live Supabase Cloud check (`public.user_ai_credentials`): **`LEFTOVER_CREDENTIALS_COUNT: 0`**; Eduardo's profile restored cleanly (`theme_mode: "light"`, `role: "super_admin"`).
