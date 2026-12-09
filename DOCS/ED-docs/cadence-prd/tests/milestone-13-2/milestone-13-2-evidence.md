# Phase 13, Milestone 13.2 — Frontend Proof-of-Work Verification Evidence

- **Milestone:** Part D — Phase 13, Milestone 13.2: On-Device Model Downloader, Per-Tier Model Selector & 4-Provider Settings Manager (`Phone` vs `Mac`)
- **Date:** 2026-12-09
- **Branch:** `feat/13.2-on-device-ai-settings-downloader`
- **All Modified `.tsx` Line Counts (Strictly `< 500` Lines):**
  - `src/ai/components/AiTierModelSelector.tsx`: `299` lines
  - `src/ai/components/BuiltInAiCoreModelsSection.tsx`: `165` lines
  - `src/ai/components/OnDeviceModelOptionRow.tsx`: `279` lines
  - `src/ai/components/OnDeviceModelManagerCard.tsx`: `417` lines
  - `src/ai/components/AiRoutingSettingsCard.tsx`: `454` lines
  - `src/screens/settings/SettingsScreen.tsx`: `316` lines

---

## 1. Phase 1 — Automated Static Checks, Native Kotlin Compile & Unit Tests

| Check | Command | Result |
| :--- | :--- | :--- |
| **TypeScript Type Check** | `npx tsc --noEmit` | **PASS** (`0` errors) |
| **Unit & Contract Tests** | `npm test` | **PASS** (`25/25` suites, `117/117` tests, `0` failed, `0` skipped — including `src/tests/localAiModule.spec.ts`, `src/tests/localModelSettings.spec.ts`, `src/tests/useSettingsStore.spec.ts`, `src/tests/aiFrontend.spec.ts`) |
| **ESLint** | `npx expo lint` | **PASS** (`0` errors, `0` warnings across all Milestone 13.2 files) |
| **Android Metro Export** | `npx expo export --platform android --output-dir /tmp/cadence-verify-export && rm -rf /tmp/cadence-verify-export` | **PASS** (`2,945` modules bundled, `0` errors) |
| **Native Kotlin Android Compile (Option B AICore TPU Upgrade)** | Isolated Android prebuild + `./gradlew :expo-local-ai:compileDebugKotlin --no-daemon` against `com.google.mlkit:genai-prompt:1.0.0` + `com.google.ai.edge.litertlm:litertlm-android:0.20.1` | **PASS** (`BUILD SUCCESSFUL in 22s`, `0` errors, `0` warnings; temp workspace deleted) |

---

## 2. Phase 3 — Defects Caught & Option B Pixel 11 Upgrades

1. **Inline Validation Button Alignment (`AiTierModelSelector.tsx`):**
   - **What Live Visual Audit Caught:** In screenshot `03`, when the empty custom model validation error rendered inside `Input`, `alignItems: "flex-end"` on `customRow` shifted the green `Save` button down beside the error copy instead of staying centered beside the text box.
   - **Root-Cause Fix:** Moved the label and inline validation message outside the horizontal `input + Save` row (`customBlock` + `customRow` with `alignItems: "center"`), re-captured screenshot `03` via live Fast Refresh confirming crisp center alignment, and re-ran all Phase 1 checks cleanly.
2. **Modular Component Size Guard (`OnDeviceModelManagerCard.tsx` & `BuiltInAiCoreModelsSection.tsx`):**
   - Split model option rows into `OnDeviceModelOptionRow.tsx` (`279L`), hardware-gated built-in TPU cards into `BuiltInAiCoreModelsSection.tsx` (`165L`), and download/import/delete orchestration into `src/ai/hooks/useOnDeviceModelManager.ts`, keeping every `.tsx` file strictly `< 500L` and locked down via `src/tests/localModelSettings.spec.ts`.
3. **Option B Upgrade — Real Phone Detection Banner & Pixel 11 Built-in Gemini Nano 4 TPU Profiles (`AiCoreBridge.kt` + `ExpoLocalAiModule.kt` + `BuiltInAiCoreModelsSection.tsx`):**
   - Upgraded `AiCoreBridge.kt` to probe and target all 4 Pixel 11 Android AICore TPU profiles via `ModelPreference.FULL`/`FAST` × `ModelReleaseStage.STABLE`/`PREVIEW` (`aicore:full`, `aicore:fast`, `aicore:full_preview`, `aicore:fast_preview`), query live `getBaseModelName()`, and support multimodal receipt vision via `ImagePart(bitmap)` (`generateWithAiCoreImageAsync`).
   - Added real detected phone model display (`formatAndroidDeviceName` + `formatDetectedDeviceHeadline`) so both Expo Go and native Android builds display the detected device (e.g., `Google Pixel 11 · 12 GB RAM`, `Google Pixel 9a · 8 GB RAM`, or `Android Emulator · Expo Go Preview`) alongside the personalized best-model banner and clear copy confirming full independence from Google AI Edge Gallery.
   - Strictly hardware-gated `BuiltInAiCoreModelsSection` and `aicore:*` Phone tier chips behind `aicoreModels.length > 0` so Eduardo's Pixel 11 sees all 4 built-in TPU profiles with 0 GB download while Monica's Pixel 9a and Expo Go never show unsupported AICore clutter.

---

## 3. Phase 2 — Live Android Emulator Verification (`Pixel_10_Pro` / `emulator-5554`)

Verified live against local NestJS backend (`PORT=3979`) connected to Supabase Cloud (`your-supabase-project-ref`) with **`13/13` companion backend HTTP & RLS checks PASS**:

| # | Screenshot | Visual & Functional Audit |
| :---: | :--- | :--- |
| `01` | [`screenshots/01-settings-4-provider-priority-light.png`](./screenshots/01-settings-4-provider-priority-light.png) | 4-provider AI Priority card showing **Phone First**, **Mac First**, **OpenAI First**, **Gemini First**, Local Only switch, and all 4 distinct tiers (**OpenAI Cloud**, **Google Gemini**, **Mac (Local Ollama)** `Online (4)`, **Phone (On-Device)** `App Build`) |
| `02` | [`screenshots/02-settings-phone-first-local-only.png`](./screenshots/02-settings-phone-first-local-only.png) | Tapping **Phone First** + **Local Only — Never Call Paid Cloud** ON moves Phone to `#1`, Mac to `#2`, displays active explanation copy, and switches OpenAI/Gemini badges to amber **`Paused`** |
| `03` | [`screenshots/03-settings-tier-model-validation.png`](./screenshots/03-settings-tier-model-validation.png) | Negative edge case: expanding **Mac (Local Ollama)** model picker shows auto-discovered Mac models (`gemma3:1b`, `gemma4:latest`, `qwen3.5:4b`) + curated presets, and tapping **Save** while empty displays aligned inline validation below the text box |
| `04` | [`screenshots/04-settings-tier-model-saved.png`](./screenshots/04-settings-tier-model-saved.png) | Saving custom model **`qwen3:8b`** updates the active tier header immediately and persists to Supabase `public.profiles.ai_tier_models` (reset back to Default cleanly afterward) |
| `05` | [`screenshots/05-settings-on-device-models-light.png`](./screenshots/05-settings-on-device-models-light.png) | **On-Device Phone AI Models** card (re-captured after Option B) showing the **Detected Device Banner** (`Android Emulator · Expo Go Preview`), **Best LiteRT-LM match: Gemma 4 E2B**, Google AI Edge Gallery independence copy, zero unsupported AICore clutter, **Gemma 4 E2B (~2.6 GB)** (`Recommended`), **Gemma 4 E4B (~3.7 GB)**, **Download in App**, **Open Model Page**, and **Import Downloaded `.litertlm` File** |
| `06` | [`screenshots/06-settings-setup-guide-expanded.png`](./screenshots/06-settings-setup-guide-expanded.png) | Expanding **Step-by-step setup guide** reveals all 3 plain-English setup steps cleanly with zero overlap or truncation |
| `07` | [`screenshots/07-settings-on-device-dark.png`](./screenshots/07-settings-on-device-dark.png) | Dark Mode contrast audit of **On-Device Phone AI Models** card; Light Mode + baseline profile (`OpenAI First`, `ai_local_only: false`, `ai_tier_models: {}`) restored cleanly afterward |
| `08` | [`screenshots/08-settings-phone-tier-presets-clean.png`](./screenshots/08-settings-phone-tier-presets-clean.png) | Option B hardware-gating verification: expanding **Phone (On-Device) → Preferred model** cleanly shows ONLY **`Use Default`**, **`Gemma 4 E4B`**, and **`Gemma 4 E2B`** (hiding built-in AICore chips on non-AICore devices while Pixel 11 dynamically injects its detected `Gemini Nano 4 [TPU]` profiles), with the detected-device banner cleanly aligned below |

- **`adb logcat -d -s ReactNativeJS:E AndroidRuntime:E`:** **`0` errors**
- **Teardown & Baseline Proof:** Eduardo's profile restored cleanly to `{"ai_provider_order":["openai","gemini","ollama","on_device"],"ai_local_only":false,"ai_tier_models":{},"theme_mode":"light"}` and temporary daemons stopped; **`0` leftover QA records**.
