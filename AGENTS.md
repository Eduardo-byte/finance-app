# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

---

# AGENTS.md — Cadence Frontend (`finance-app`)

## Stack & Guardrails
- **Framework:** Expo 55 + React Native 0.83.6 + React 19.2 + TypeScript (`5.9.x`) + React Navigation 7 (`MainTabs` 5-tab shell preserved + `Settings` stack screen).
- **State & Persistence:** Zustand (`useAuthStore` strictly for auth JWT in `expo-secure-store`; `useSettingsStore`, `useThemeStore`, and all user preferences persist directly in Supabase `public.profiles` via `GET/PUT /user/profile` — **zero local storage for user preferences**).
- **Data Access (`Rule 8`):** All domain data flows strictly through typed services under `src/services/<domain>/` calling the NestJS backend via `apiClient` (`src/services/core/apiClient.ts`). Never call `supabase.from(...)` directly from screens or components.
- **UI Standards:** Calm UK GBP (`£`) personal/couples fintech copy addressed to `"you"`, `lucide-react-native` icons exclusively (**zero emojis**), every `.tsx` file strictly **`< 500` lines**, and `useRefreshOnAiMutation` wired on all financial screens/tabs.
- **Git Workflow:** Branch milestone work off `develop` (`feat/<milestone>-<slug>`), integrate via PR into `develop`, and cut Phase release PRs from `develop` → `main`.

---

## Mandatory Pre-PR & Per-Milestone Verification and Proof-of-Work Evidence Protocol

Full specification: [`DOCS/verification-protocol.md`](DOCS/verification-protocol.md).

No task, milestone, or Pull Request is considered complete until **both** automated checks **and** live end-to-end verification pass and are committed as repeatable evidence under `DOCS/ED-docs/cadence-prd/tests/<milestone>/`:

1. **Phase 1 — Automated Static Checks & Tests (`finance-app`):**
   - `npx tsc --noEmit` (`0` errors)
   - `npm test` (`jest-expo` — `0` failed, `0` skipped, including `<500`-line, zero-emoji, zero-`supabase.from()`, and contract guards)
   - `npx expo lint` (`0` errors)
   - `npx expo export --platform android --output-dir /tmp/cadence-verify-export && rm -rf /tmp/cadence-verify-export` (`0` Metro bundle errors)
2. **Phase 2 — Live Android Emulator UI Verification (`Pixel_10_Pro` / `emulator-5554` via `adb`):**
   - Run the app against live Metro + local NestJS backend (`finance-app-backend`) connected to Supabase Cloud (`your-supabase-project-ref`).
   - Verify all happy paths plus **at least 2 negative/edge cases** (validation errors, empty/filtered states, modal dialogs, Personal ⇄ Household switching, Light & Dark themes) and end-to-end cloud persistence.
   - Audit runtime logs (`adb logcat` / Metro) for **`0` uncaught JS exceptions / RedBox errors** and backend logs for **`0` unexpected `4xx`/`5xx`** responses.
   - Check mobile layout for zero horizontal overflow, zero clipping/overlap, and accessible touch targets (`>= 44×44dp`), saving numbered PNG screenshots under `DOCS/ED-docs/cadence-prd/tests/<milestone>/screenshots/`.
   - Clean up any temporary QA records created during testing and record **`0` leftover** verification proof.
3. **Phase 3 — Self-Correction Loop:**
   - Any defect uncovered during Phase 1 or Phase 2 must be fixed at root cause, locked down with a regression test, documented in the evidence report, and re-verified from Phase 1. Stop and report blockers/logs/screenshots if unresolved after 3 attempts.
4. **Phase 4 — Evidence Folder & Completed Tasks Logs:**
   - Commit `DOCS/ED-docs/cadence-prd/tests/<milestone>/<milestone>-evidence.md` and `screenshots/01-...png`, `02-...png`, etc.
   - Update `DOCS/frontend-completed-tasks.md` and `DOCS/completed-tasks.md` with exact verification results and a plain-English **"How to Test the Changes on the Frontend as a Software User and Human"** guide.
