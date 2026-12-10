# Frontend Completed Tasks Log

## 2026-11-30 — Live Supabase Cloud Environment Configuration Update

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/.env` with the live Supabase Cloud public configuration variables (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SUPABASE_JWKS_URL`) while keeping secret keys strictly on the backend and keeping `EXPO_PUBLIC_BACKEND_URL` unchanged.

### Why It Was Changed

- To keep the frontend environment aligned with the newly migrated live Supabase Cloud project (`https://your-supabase-project-ref.supabase.co`) while preserving the backend-gateway architecture (Rule 8).

### How It Works

- Expo loads the live public `EXPO_PUBLIC_SUPABASE_*` environment variables on startup, while all API, authentication, and database requests continue routing through `EXPO_PUBLIC_BACKEND_URL` to the NestJS backend connected to live Supabase Cloud.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on the frontend (configuration-only `.env` update; no frontend TypeScript/React components were modified). Existing frontend test suite was executed to verify zero regressions.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint` (`expo lint`): Loaded all updated `EXPO_PUBLIC_*` environment variables and passed with 0 errors (5 pre-existing warnings in untouched files).

### Frontend Impact

- Environment configuration updated cleanly with public keys only (`SUPABASE_SECRET_KEY` is strictly excluded from frontend `.env`). No UI screens or API contracts changed.

### How to Test This in the Frontend

1. Make sure the NestJS backend is running with the updated live Supabase `.env` (`cd /Users/eduardobrito/Desktop/finance-app-backend && npm run start:dev`).
2. Start Expo with cache cleared (`cd /Users/eduardobrito/Desktop/finance-app && npx expo start -c`) so the updated `.env` is bundled.
3. Open the app on your device/simulator and sign in on the **Login** screen using one of the seeded household accounts.
4. Confirm the **Dashboard** loads live balances and safe-to-spend data from Supabase Cloud without errors.
5. Open **Money Hub** → **Accounts**, **Budgets**, and **Categories** to confirm your personal account, `Lloyds Joint Current` (£3,000), `Groceries` (£400), `Dining Out` (£200), default **Expense Natures**, and default **Account Types** all render cleanly, and your partner's private account is not shown.
6. Test an edge case by adding and then deleting a small transaction on your personal account, confirming the balance recalculates automatically via the live backend/database trigger.
7. Test the error state by signing out and entering a wrong password on the **Login** screen, confirming an error alert displays gracefully.

### Notes / Limitations

- All client traffic continues to route through `EXPO_PUBLIC_BACKEND_URL` (`http://192.168.1.60:3000`); when you later deploy the NestJS backend to Render or another cloud host, update `EXPO_PUBLIC_BACKEND_URL` accordingly.


---

## 2026-11-30 — Backend Render Start Fix (Frontend Verification Record)

### What Was Changed

- Backend deployment startup fix (`package.json` `start`/`start:prod` → `node dist/main`, `tsconfig.build.json` `rootDir: ./src` + `incremental: false`, and `src/main.ts` binding `0.0.0.0`). No frontend code files were modified.

### Why It Was Changed

- To resolve the Render startup crash (`MODULE_NOT_FOUND`) so the frontend can communicate with the live cloud NestJS backend.

### How It Works

- Once deployed on Render, the NestJS API listens on `0.0.0.0:$PORT`, passes Render health checks (`GET /`), and serves all REST/AI endpoints to the Expo mobile client when `EXPO_PUBLIC_BACKEND_URL` points to the Render URL.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend-only deployment fix; frontend code untouched).

### Tests Run

```bash
# Verified backend build, start, unit tests, and lint:
cd /Users/eduardobrito/Desktop/finance-app-backend
npm run build && npm run build && npm test && npm run lint
```

### Verification Result

- Backend repeat build, `npm run start` HTTP 200 health check, Jest (8/8 suites, 51/51 tests), and ESLint (0 errors) all passed.

### Frontend Impact

- None directly on frontend source code; enables connecting `EXPO_PUBLIC_BACKEND_URL` to the live Render backend once pushed.

### How to Test This in the Frontend

1. Push the backend changes to `main` and confirm Render reports **Live**.
2. Set `EXPO_PUBLIC_BACKEND_URL` in `/Users/eduardobrito/Desktop/finance-app/.env` to your live Render HTTPS URL and restart Expo (`npx expo start -c`).
3. Open the app, sign in on the **Login** screen, and verify the **Dashboard** and **Money Hub** load live accounts, budgets, and categories cleanly.
4. Test an edge case by adding and deleting a small test transaction and verifying account balances update cleanly via the live Render + Supabase stack.
5. Test an error state by trying an invalid password on the **Login** screen and confirming a user-friendly error message displays.

### Notes / Limitations

- Wait for Render to complete the redeploy after pushing `main` before switching `EXPO_PUBLIC_BACKEND_URL` from your local IP to the Render URL.


---

## 2026-11-30 — Backend Keep-Alive Blueprint Saved (No Frontend Changes)

### What Was Changed

- Created `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/keep_alive.md` documenting the planned Render + Supabase free-tier keep-alive architecture for future implementation.

### Why It Was Changed

- To record the free-tier quota constraints, GitHub Actions 60-day auto-disable caveat, and full NestJS `HealthModule` implementation spec for later use.

### How It Works

- Documentation-only task; no frontend or backend application code changed.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/keep_alive.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (documentation-only task).

### Tests Run

```bash
# Documentation-only task; no source code changes to test.
```

### Verification Result

- Confirmed `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/keep_alive.md` was created cleanly with no exposed secrets.

### Frontend Impact

- None.

### How to Test This in the Frontend

1. No UI change occurred in this task — existing screens (**Login**, **Dashboard**, **Money Hub**, **Transactions**, **Analytics**) behave unchanged.
2. After `DOCS/keep_alive.md` is implemented later, open the app after 20+ minutes of inactivity and verify the **Dashboard** loads immediately without a 30–60s cold-start delay or Supabase paused error.

### Notes / Limitations

- Saved for a future session as requested.


---

## 2026-11-30 — Rebuild Master PRD (`DOCS/PRD.md`) With Couples Features & Local-First AI Spec

### What Was Changed

- Expanded `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` with the Local-First AI model selector spec (`Auto Local-First`, Pixel 11 `AICore` + `AI Edge Gemma 4 E2B/E4B`, Mac `Ollama Gemma 4 E2B/E4B/12B` & `Llama 3.2 3B`, 4 active non-deprecated Gemini cloud tiers [`gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-4-hydrogen`, `gemini-4-neon`], and 4 active non-deprecated OpenAI cloud tiers [`gpt-5.4-nano`, `gpt-5.4-mini`, `gpt-5.4`, `gpt-5.4-pro`], removing retiring legacy models), complete couples finance workflows, and checkbox Milestones `9–20`.

### Why It Was Changed

- To align on the exact product scope, frontend model chips, and milestone order in `DOCS/PRD.md` before coding any feature changes.

### How It Works

- Specification-only update; no React Native or TypeScript code was altered.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (documentation/PRD update only).

### Tests Run

```bash
# Documentation-only task; no source code changes to test.
```

### Verification Result

- Confirmed `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` renders cleanly with all milestone checkboxes intact.

### Frontend Impact

- None yet (prepares Milestones `9–20` for sequential implementation).

### How to Test This in the Frontend

1. Review `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` Section 4.3 (Frontend Model Selector) and Section 6 (Milestones `9–20`).
2. Open the mobile app and confirm existing navigation, **Dashboard**, **Money Hub**, and **AI Assistant** behavior remains unchanged since no runtime code was modified.

### Notes / Limitations

- Waiting for user confirmation before planning and implementing the first unchecked milestone.


---

## 2026-11-30 — Restructure `DOCS/PRD.md` Into Phased Baby-Steps Format (`Parts A–E`, `Phases 0–9`)

### What Was Changed

- Reorganized `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` to match the exact structure of `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/example-prd.md` (8 sections, ASCII architecture diagram, `Rule F1–F14`, SQL DDL + zero-deprecation AI model matrix, vertical slice file tree, and **Parts A–E / Phases 0–9** separating Backend-First tasks from Frontend Wiring and Local-First AI tasks).

### Why It Was Changed

- To adopt the cleaner phased baby-steps PRD format from `example-prd.md`.

### How It Works

- Specification-only update; no React Native / TypeScript files modified.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (documentation-only update).

### Tests Run

```bash
# Documentation-only task; no source code changes to test.
```

### Verification Result

- Confirmed `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` renders cleanly with all phased milestone checkboxes (`Phases 0–9`).

### Frontend Impact

- None yet (runtime behavior unchanged).

### How to Test This in the Frontend

1. Review `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` alongside `example-prd.md` to confirm the phased layout (`Parts A–E`, `Phases 0–9`).
2. Open the mobile app and confirm existing screens behave identically since no application code was altered.

### Notes / Limitations

- Waiting for user confirmation before planning **Phase 1 — Milestone 1.1**.


---

## 2026-11-30 — Organize Frontend `.env` Multi-Profile Backend & Live Render Config

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/.env` to set active `EXPO_PUBLIC_BACKEND_URL=http://192.168.1.50:3000` (current Mac mini Wi-Fi) while keeping commented Home/Office profiles for Mac mini, MacBook Pro, and Live Cloud Render, plus live public Supabase Cloud variables.

### Why It Was Changed

- Resolved the connection hang caused by pointing `EXPO_PUBLIC_BACKEND_URL` at an unreachable office IP (`192.168.1.60:3000`).

### How It Works

- Allows 1-line switching between Mac mini, MacBook Pro (Home/Office), and Live Render while keeping live public Supabase config active.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (`.env` configuration only).

### Tests Run

```bash
curl -s -m 2 -w "HTTP %{http_code}\n" http://192.168.1.50:3000/
git -C /Users/eduardobrito/Desktop/finance-app check-ignore .env
```

### Verification Result

- Confirmed local backend responds `HTTP 200` on `192.168.1.50:3000` and `.env` is gitignored.

### Frontend Impact

- Unblocks live API calls from Expo emulator and physical phone after `npx expo start -c`.

### How to Test This in the Frontend

1. Run `npx expo start -c` in `/Users/eduardobrito/Desktop/finance-app`.
2. Open on Android emulator or phone; if stuck on an old cached session, tap the **Settings** gear → **Sign Out** and sign in fresh against live Supabase.
3. Verify **Dashboard** and **Money Hub** load live accounts (`HSBC Main`, `Lloyds Joint Current`), budgets, and categories cleanly.

### Notes / Limitations

- Remember to update the commented Render URL if your deployed Render service has a custom suffix.


---

## 2026-11-30 — Create Daily Command Cheatsheet (`DOCS/COMMANDS.md`)

### What Was Changed

- Added `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` covering daily Expo, NestJS, Ollama, Supabase CLI, `adb`, test/lint/build, Render, and EAS commands.

### Why It Was Changed

- Requested single-file developer command reference across both workspaces.

### How It Works

- Documentation-only reference; zero code modified.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (documentation only).

### Tests Run

```bash
# Verified local Ollama models & health
ollama list
```

### Verification Result

- Confirmed `DOCS/COMMANDS.md` created with zero exposed secrets.

### Frontend Impact

- None.

### How to Test This in the Frontend

1. Use the startup commands in `DOCS/COMMANDS.md` (`npx expo start -c`), open the app, and verify **Dashboard** loads live Supabase data (`£3,000` balance, `£2,400` Safe-to-Spend).
2. In **AI Assistant**, test **Auto-Fallback** (or pre-warm Ollama via `ollama run gemma3:1b "hi"` before selecting `Local Ollama` until Phase 7 increases the 10s Ollama timeout).

### Notes / Limitations

- Increasing Ollama's hardcoded 10s timeout and wiring `gemma4:e4b ⇄ gemma4:e2b` is planned in Phase 7 (`Milestone 7.1`).


---

## 2026-11-30 — Update Frontend `.env` to Mac mini Wi-Fi IP (`192.168.1.50`)

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/.env` active `EXPO_PUBLIC_BACKEND_URL` from Ethernet (`192.168.1.50:3000`) to Wi-Fi (`http://192.168.1.50:3000`), keeping Ethernet commented below it.

### Why It Was Changed

- Mac mini Ethernet (`192.168.0.x`) and Wi-Fi (`10.10.10.x`) are on separate subnets, preventing the phone on Wi-Fi from reaching the backend.

### How It Works

- Mobile phone requests now route over the shared `10.10.10.x` Wi-Fi subnet directly to NestJS on `0.0.0.0:3000`.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (`.env` IP update only).

### Tests Run

```bash
curl -s -m 2 -w " HTTP %{http_code}\n" http://192.168.1.50:3000/
```

### Verification Result

- Confirmed `http://192.168.1.50:3000/` returns `Hello World! HTTP 200`.

### Frontend Impact

- Unblocks physical phone login over local Wi-Fi.

### How to Test This in the Frontend

1. Run `REACT_NATIVE_PACKAGER_HOSTNAME=192.168.1.50 npx expo start -c` (or `npx expo start --tunnel -c`) in `/Users/eduardobrito/Desktop/finance-app`.
2. Open Expo Go on your phone, sign in on the **Login** screen, and confirm **Dashboard** loads live balances cleanly.

### Notes / Limitations

- Confirm phone VPN is off if LAN access is blocked.


---

## 2026-11-30 — Add Active Localtunnel Backend URL to Frontend `.env`

### What Was Changed

- Added `EXPO_PUBLIC_BACKEND_URL=https://loud-ghosts-listen.loca.lt` at the top of `/Users/eduardobrito/Desktop/finance-app/.env` while keeping every Mac mini, MacBook Pro, and Render profile commented and intact.

### Why It Was Changed

- Enables the physical phone and Android emulator to reach local NestJS (`localhost:3000`) over HTTPS without UniFi LAN blocking.

### How It Works

- Verified `https://loud-ghosts-listen.loca.lt/` returns `Hello World! HTTP 200` for Android's `okhttp/4.12.0` User-Agent.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/.env`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (`.env` update only).

### Tests Run

```bash
curl -s -m 8 -H "User-Agent: okhttp/4.12.0" -w "\nHTTP %{http_code}\n" https://loud-ghosts-listen.loca.lt/
```

### Verification Result

- Confirmed `Hello World! HTTP 200`.

### Frontend Impact

- Unblocks Login and live API requests on both physical phone and Android emulator after `npx expo start --tunnel -c`.

### How to Test This in the Frontend

1. Run `npx expo start --tunnel -c` in `/Users/eduardobrito/Desktop/finance-app`.
2. Open on your physical Android phone (QR) and/or Android emulator (`a`), sign in on **Login**, and verify **Dashboard** and **Money Hub** load live data cleanly.

### Notes / Limitations

- Leave `npx localtunnel --port 3000` running in its terminal while developing; if restarted, update the new `loca.lt` URL in `.env`.



---

## 2026-11-30 — Document Fixed Localtunnel Subdomain & Restart Matrix in `COMMANDS.md`

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` to add **Terminal 3 (Optional)** with the fixed-subdomain command (`npx localtunnel --port 3000 --subdomain ed-finance-dev`), zero-tunnel alternatives (Render live URL, Tailscale, USB `adb reverse`), a **When Do You Actually Need to Restart?** cheat table, and clearer `en0`/`en1` interface labels for Mac mini vs MacBook Pro.

### Why It Was Changed

- So you do not need to change `.env` every time `localtunnel` restarts, and to make it immediately clear when NestJS, `localtunnel`, or Expo actually need restarting.

### How It Works

- `localtunnel --subdomain ed-finance-dev` requests a stable `https://ed-finance-dev.loca.lt` URL forwarding to `localhost:3000`, which keeps working transparently across NestJS hot-reloads and manual restarts.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (documentation-only update).

### Tests Run

- Reviewed updated Markdown sections in `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` for accuracy and formatting.

### Verification Result

- Passed (no application code modified).

### Frontend Impact

- Documentation only; streamlines physical phone testing workflows.

### How to Test This in the Frontend

1. Open `/Users/eduardobrito/Desktop/finance-app/DOCS/COMMANDS.md` and follow **Terminal 1** (`npm run start:dev`), **Terminal 3** (`npx localtunnel --port 3000 --subdomain ed-finance-dev`), and **Terminal 2** (`npx expo start --tunnel -c`).
2. Confirm `EXPO_PUBLIC_BACKEND_URL=https://ed-finance-dev.loca.lt` is set in `/Users/eduardobrito/Desktop/finance-app/.env`.
3. Open Expo Go on your physical phone, sign in on the **Login** screen, and verify the **Dashboard** loads live balances cleanly.
4. Make any minor save to a backend `.ts` file (so NestJS auto-reloads) and pull-to-refresh on the **Dashboard** without touching `localtunnel` or Expo — confirm data still loads with zero errors.

### Notes / Limitations

- If another `localtunnel` user happens to hold `ed-finance-dev`, pick any unique subdomain string or use Tailscale / your live Render URL.



---

## 2026-11-30 — Phase 1, Milestone 1.1: Backend Secret Redaction, Stateless Auth Clients & Dead Route Removal (Frontend Regression Check)

### What Was Changed

- Backend security hardening in `finance-app-backend` (Milestone 1.1): masked sensitive headers (`authorization`, `cookie`, `set-cookie`, `x-api-key`) and body fields (`password`, `access_token`, `refresh_token`) in `RequestLoggerMiddleware`, enforced `persistSession: false` + `autoRefreshToken: false` across all server-side Supabase clients, and removed the unused template `GET /all` route.
- Marked Milestone 1.1 complete (`[x]`) in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend source code changes were needed.

### Why It Was Changed

- Protects household credentials/JWTs in backend logs, guarantees session isolation between Eduardo and Monica during concurrent logins/refreshes, and eliminates a dead backend route.

### How It Works

- Redaction only clones values sent to the logger and never alters live HTTP headers or JSON responses returned to the mobile app, so `useAuthStore`, `apiClient`, `DashboardScreen`, `MoneyHubScreen`, and `SettingsScreen` behave identically.

### Files Created

- None in `finance-app` (backend tests created in `finance-app-backend/test/unit/`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend-only security hardening; full frontend typecheck, Jest, and lint suites re-verified).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Confirmed zero references to `/all` or `getAllUsers` in `finance-app/src`. Auth login, token refresh, profile settings, dashboard, and money hub contracts are 100% preserved.

### How to Test This in the Frontend

1. Keep your NestJS backend (`npm run start:dev`) terminal open alongside your phone (Expo Go) or Android emulator.
2. Sign out from **Settings** (if logged in) and sign back in on the **Login** screen with your account.
3. Confirm **Dashboard**, **Money Hub**, and **Settings** load all balances, categories, and profile settings normally with zero errors.
4. Check the NestJS terminal logs for `POST /auth/login` and `GET /dashboard/summary`: confirm `password`, `authorization`, `access_token`, and `refresh_token` are printed as `"[REDACTED]"` while `userId` still shows your email.
5. Test an invalid password on **Login** (error state) and confirm the app shows an error message while the backend log still redacts the password.
6. Sign back in, open **Settings**, save a change to **Payday Day** or **Minimum Safe Buffer**, and confirm it persists across reloads (`PUT /user/profile` & `GET /user/profile`).

### Notes / Limitations

- Next queued milestone in `DOCS/PRD.md`: **Phase 1, Milestone 1.2** (`HealthModule` `/health` & `/health/db` keep-alive endpoints).



---

## 2026-11-30 — Phase 1, Milestone 1.2: Backend `HealthModule` (`/health` & `/health/db`) (Frontend Regression Check)

### What Was Changed

- Added backend `HealthModule` (`GET /health` with 6-hour throttled Supabase ping and `GET /health/db` direct readiness probe) and excluded health routes from `RequestLoggerMiddleware` in `finance-app-backend`.
- Marked Milestone 1.2 complete (`[x]`) in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend source files needed changes.

### Why It Was Changed

- Keeps the Render Free Tier backend and Supabase Free Tier database warm and responsive so the mobile app avoids 30–60s cold-start hangs or 7-day database auto-pauses.

### How It Works

- Additive public routes on the backend only; all existing mobile endpoints (`/auth/*`, `/dashboard/*`, `/accounts`, `/transactions`, `/budgets`, `/savings`, `/categories`, `/analytics`, `/ai/*`, `/user/profile`) remain untouched.

### Files Created

- None in `finance-app`.

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend-only health endpoints; full frontend verification gate re-run).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Zero regressions; improves real-world mobile responsiveness once connected to Render + an external `/health` monitor.

### How to Test This in the Frontend

1. Visit `/health` twice in a browser (confirm 1st call returns `"database":"connected","dbChecked":true` and 2nd returns `"database":"cached","dbChecked":false`) and visit `/health/db` (confirm `"database":"connected"`).
2. Confirm the NestJS terminal logs stay quiet during `/health` checks.
3. Open the Finance App in Expo Go or Android emulator, sign in or pull-to-refresh **Dashboard**, and navigate across **Money Hub** and **Transactions** to confirm live balances and data continue loading smoothly.

### Notes / Limitations

- Next queued task in `DOCS/PRD.md`: **Phase 1, Milestone 1.3** (UTC/BST month-boundary & payday `0`-days bug fix).



---

## 2026-11-30 — Phase 1, Milestone 1.2: Backend `HealthModule` (`/health` & `/health/db`) (Frontend Regression Check)

### What Was Changed

- Implemented `HealthModule` (`GET /health` with 6-hour throttled Supabase ping and `GET /health/db` readiness check) in `finance-app-backend`, excluded `/health` and `/health/*path` from `RequestLoggerMiddleware`, and marked Milestone 1.2 `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend source files required changes.

### Why It Was Changed

- Eliminates 30–60 second Render Free Tier cold starts and prevents Supabase Free Tier 7-day inactivity pauses so the mobile app stays fast and responsive whenever Eduardo or Monica open it.

### How It Works

- Additive public backend endpoints (`GET /health`, `GET /health/db`) keep Render and Supabase warm without touching any authenticated mobile endpoints or logging noise.

### Files Created

- None in `finance-app` (backend slice and tests created in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend-only keep-alive slice; full frontend regression suite verified).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Zero breaking changes; improves future cold-start UX when connected to the Render backend with an external `/health` monitor.

### How to Test This in the Frontend

1. Open the Finance App on your phone (Expo Go) or Android emulator and confirm **Dashboard**, **Money Hub**, **Transactions**, and **Analytics** load cleanly with no errors.
2. Open `<your-active-backend-url>/health` in a browser (e.g. `http://127.0.0.1:3000/health` or your active tunnel/Render URL): confirm first visit shows `"database":"connected","dbChecked":true`, and refreshing shows `"database":"cached","dbChecked":false`.
3. Open `<your-active-backend-url>/health/db` and confirm it shows `"status":"ok","database":"connected"`.
4. Pull to refresh **Dashboard** in the mobile app and check your NestJS terminal to verify normal API calls still log cleanly (with redacted secrets) while `/health` pings stay silent.

### Notes / Limitations

- Next queued milestone in `DOCS/PRD.md`: **Phase 1, Milestone 1.3** (Fix UTC/BST month-boundary bug & payday `0`-days bug).



---

## 2026-11-30 — Phase 1, Milestone 1.3: Backend UTC/BST Month-Boundary, Payday `0`-Days & Unlinked `partnerName` Fixes (Frontend Regression Check)

### What Was Changed

- Backend fixes in `finance-app-backend` (Milestone 1.3): introduced `src/utils/date.util.ts` (`getUtcMonthBounds`) across `TransactionsRepository`, `AnalyticsService`, `DashboardSummaryService`, and `DashboardService`; fixed `calculatePaydayMetrics` to return `daysUntilPayday = 0` (`paydayProgress = 1`) on payday itself; fixed `partnerDebt.partnerName` to return `null` when unlinked.
- Marked Milestone 1.3 `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend code modifications were needed.

### Why It Was Changed

- Fixes off-by-one UK BST month filtering in **Transactions**, **Analytics**, and **Dashboard**, fixes payday countdown showing `30`/`31 days left` on payday itself, and prevents unlinked single users from seeing a placeholder `"Couple Ledger"` card.

### How It Works

- `DashboardScreen.tsx` already guards the Couple Ledger card on `data.partnerDebt && data.partnerDebt.partnerName` and renders `daysUntilPayday` + `paydayProgress` directly from `GET /dashboard/summary`.

### Files Created

- None in `finance-app` (backend helper created in `finance-app-backend/src/utils/date.util.ts`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend calculation fixes; full frontend regression suite re-verified).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Improved runtime accuracy on **Dashboard**, **Transactions**, and **Analytics** with zero breaking API contract changes.

### How to Test This in the Frontend

1. Open the Finance App on your phone (Expo Go) or Android emulator.
2. Open **Settings**, temporarily set **Payday Day** to today's day of the month, save, and go back to **Dashboard**: verify **Payday countdown** reads **`0 days left`** with a full 100% progress bar, then restore your real payday day and confirm the countdown updates accurately.
3. Open **Transactions** and **Analytics** and browse across months (including 1st-of-month and end-of-month dates): verify transactions stay inside their exact calendar month.
4. On **Dashboard**, verify the **Couple Ledger** card shows your real linked partner name (`Monica`), and hides cleanly if an account has no linked partner.

### Notes / Limitations

- Completes all of **Phase 1** (`Milestones 1.1–1.3`). Next up: **Phase 2, Milestone 2.1** (Couples RLS & Schema Migration).



---

## 2026-11-30 — Phase 2, Milestone 2.1: Couples RLS & Household Signup Migration (Frontend Regression Check)

### What Was Changed

- Pushed forward Supabase migration `20261130164739_couples_rls_and_household_signup_fixes.sql` to live Supabase Cloud (`23/23` migrations synced), hardening `public.transactions` private-scope RLS on joint accounts, enabling household partner split allocation writes on `public.transaction_allocations` without circular recursion, fixing `public.account_types` partner `SELECT` visibility, and updating `handle_new_user()` to auto-provision personal households.
- Marked Milestone 2.1 `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend code changes required.

### Why It Was Changed

- Enforces the strict privacy shield for `scope = 'private'` items on joint accounts, allows upcoming partner split writes under RLS, and fixes partner custom account type reads.

### How It Works

- All mobile API requests continue passing through NestJS with user-scoped JWTs (`SupabaseService`), now protected by non-recursive PostgreSQL RLS policies verified live for both Eduardo and Monica.

### Files Created

- None in `finance-app` (SQL migration and unit tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (database RLS migration; full frontend regression suite verified).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Zero breaking changes; partner custom account types now appear across partners and private transactions on joint accounts stay hidden from the other partner.

### How to Test This in the Frontend

1. Sign in as **Eduardo** in Expo Go or Android emulator and create a small `£1.00` **Private** (`scope = 'private'`) test expense on **Lloyds Joint Current**.
2. Sign out in **Settings** and sign in as **Monica**: verify **Dashboard** and **Transactions** load cleanly with no errors and do **not** display Eduardo's private joint transaction.
3. Add a temporary custom account type under **Money Hub → Categories & Types** on one partner's account, switch to the other partner, and confirm it is visible via RLS.
4. Clean up the temporary test transaction and custom account type and confirm balances restore to normal.

### Notes / Limitations

- Next queued task in `DOCS/PRD.md`: **Phase 2, Milestone 2.2** (`HouseholdModule` & partner repository filter updates).



---

## 2026-11-30 — Phase 2, Milestone 2.2: Backend `HouseholdModule` & Unlocked Partner Repository Filters (Frontend Regression Check)

### What Was Changed

- Implemented `HouseholdModule` (`GET /household`, `POST /household/invite`, `POST /household/accept`, `POST /household/cancel`, `DELETE /household/unlink`) in `finance-app-backend` and unlocked partner RLS filters in `CategoriesRepository.getAll`, `TransactionsRepository.update`/`delete`, and `SavingsRepository.update`.
- Marked Milestone 2.2 `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend files were edited (Settings UI wiring is scheduled in Phase 5, Milestone 5.2).

### Why It Was Changed

- Immediately lets partners view shared categories, co-edit/delete shared transactions on joint accounts, and contribute to shared saving goals in existing screens, while preparing the canonical `/household` API for Phase 5.

### How It Works

- Existing frontend services (`CategoriesService.getAll`, `TransactionsService.update`/`delete`, `SavingsService.update`) automatically benefit from the unlocked backend repositories governed by Milestone 2.1's verified PostgreSQL RLS policies.

### Files Created

- None in `finance-app` (backend slice & tests created in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend vertical slice & repository updates; full frontend regression suite re-verified).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Positive UX upgrade with zero breaking changes: Monica now sees Eduardo's shared categories in **Money Hub** and **Transactions**, can edit/delete shared transactions on **Lloyds Joint Current**, and can contribute to Eduardo's shared saving goals.

### How to Test This in the Frontend

1. Sign in as **Monica** in Expo Go or the Android emulator and open **Money Hub → Categories & Types**: verify Eduardo's shared **Groceries** and **Dining Out** categories now appear.
2. Sign in as **Eduardo**, add a temporary `£2.00` **Shared** expense on **Lloyds Joint Current**, then switch to **Monica** and verify Monica can edit its note and delete it cleanly (restoring the joint balance).
3. As **Eduardo**, create a temporary **Shared** saving goal in **Money Hub → Savings**, switch to **Monica**, contribute/update its saved amount, verify it persists cleanly, then clean up the temporary goal as Eduardo.

### Notes / Limitations

- Next queued task in `DOCS/PRD.md`: **Phase 2, Milestone 2.3** (Atomic `TransactionsService` Partner Splits, Payer Defaults & Refunds).



---

## 2026-11-30 — Phase 2, Milestone 2.3: Atomic Backend Partner Splits, Payer Defaults & Refund Netting (Frontend Regression Check)

### What Was Changed

- Backend & database upgrade in `finance-app-backend` (Milestone 2.3): pushed migration `20261130171406_refund_trigger_and_atomic_allocations_rpc.sql`, added `src/utils/transaction-splits.util.ts`, upgraded `TransactionsService`/`TransactionsRepository` to set `created_by_id`, resolve joint vs personal `paid_by_id`, and atomically persist/scale/replace `transaction_allocations`, and implemented `type = 'refund'` netting in `DashboardSummaryService` and `AnalyticsService`.
- Marked Milestone 2.3 `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`. No frontend source files required edits (split/payer/refund UI controls are scheduled in Phase 6, Milestone 6.1).

### Why It Was Changed

- Ensures every expense or refund added from the mobile app automatically produces accurate integer-penny `transaction_allocations` (including 50/50 joint-account defaults and deterministic odd-penny splits), fixes **Dashboard** / **Analytics** expense tracking for newly added transactions, and supports refund netting.

### How It Works

- Existing `TransactionsService.create` and `TransactionsService.update` calls from `TransactionForm.tsx` work unchanged while automatically populating `created_by_id`, `paid_by_id`, and atomic `transaction_allocations` on the backend.

### Files Created

- None in `finance-app` (migration, utility, and unit tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required on frontend (backend engine upgrade; full frontend regression gate re-verified).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: Passed (0 errors).
- `npm test`: Passed (6/6 suites, 19/19 tests).
- `npm run lint`: Passed (0 errors, 5 pre-existing warnings in untouched files).

### Frontend Impact

- Positive runtime upgrade with zero breaking changes: expenses added on **Lloyds Joint Current** now immediately reflect 50/50 splits in **Dashboard** (`My Share`) and **Analytics** (`My Share` vs `Household`/`Combined`) with `£0` personal Couple Ledger debt.

### How to Test This in the Frontend

1. Sign in as **Eduardo** in Expo Go or the Android emulator and add a temporary `£10.01` expense on **Lloyds Joint Current** under **Groceries** via **Transactions → +**.
2. Check **Dashboard** (confirm **Expenses** reflects Eduardo's `£5.01` share while **Couple Ledger** stays settled) and **Analytics** (toggle **My Share** `£5.01` vs **Combined** `£10.01`).
3. Edit the transaction amount from `£10.01` to `£20.00`, confirm it saves cleanly and updates **Dashboard** (`£10.00`) and **Analytics** (`£20.00`), then delete the temporary test transaction to restore balances.

### Notes / Limitations

- Completes all of **Phase 2** (`Milestones 2.1–2.3`). Next queued task: **Phase 3, Milestone 3.1** (Database Migration for Transfers & Settlement Account Links).



---

## 2026-12-01 — Merge Forward-Looking Financial Planning, Forecasting & Debt Management Spec Into Master `DOCS/PRD.md`

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` with the complete 10-point repository audit, gap analysis, conflict resolution, additive SQL schema, API contract proposal, strict 5-tab frontend integration plan (<500L/file), unified Phases 0–14 roadmap (preserving Phases 0–2 `[x]` and Local-First AI Phases 12–13), effort estimates, and Section 19 deterministic acceptance scenario fixtures.

### Why It Was Changed

- Merges all new forward-looking financial planning requirements (Payday-cycle Safe-to-Spend v2, Agreed Responsibility vs Reimbursable Splits, Financial Calendar, Debt & 0% Balance Transfer Simulator, Emergency Fund Resilience, 24-Month Forecasting, Isolated What-If Scenarios, Temporary Holiday Budgets, HSBC/Chase/Revolut Statement Imports, Factual Analytics, Calm Alerts, and Deterministic AI Planning Tools) into one unified master PRD without competing plans.

### How It Works

- Documentation & planning deliverable only; no frontend or backend source files modified prior to user approval.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- None required (documentation-only update).

### Tests Run

- Verified arithmetic parity of all Section 19 acceptance fixtures and confirmed all existing 5-tab navigation constraints and <500-line rules are preserved.

### Verification Result

- Passed (zero application code modified).

### Frontend Impact

- None yet (specification-only; maps every upcoming capability cleanly into the existing 5-tab navigation shell).

### How to Test This in the Frontend

1. Review `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` (especially Section 2.4 Conflict Resolutions, Section 5.2 5-Tab Frontend Mapping, Section 6 Unified Roadmap, and Section 7.2 Acceptance Scenario numbers).
2. Confirm the existing app continues working normally on your phone/emulator while awaiting confirmation to begin **Phase 3, Milestone 3.1**.

### Notes / Limitations

- Ready to draft the implementation plan for **Phase 3, Milestone 3.1** (Transfers, Settlements, Account Purposes & Responsibility Modes migration) once you approve this unified PRD.


---

## 2026-12-01 — Phase 3, Milestone 3.1: Backend Schema Migration for Transfers, Settlements, Account Purposes & Responsibility Modes (Frontend Compatibility Verified)

### What Was Changed

- Applied backend migration `20261201114500_transfers_settlements_account_purposes_responsibility.sql` adding transfer, responsibility mode, pending/posted status, account purpose, credit/overdraft limit, institution, and settlement extension columns plus upgraded balance trigger and RLS policies.
- Disambiguated PostgREST `transactions → accounts` embeds (`accounts!account_id(name)`) on backend endpoints consumed by the Expo frontend (`GET /transactions`, `GET /dashboard/summary`), preserving existing response keys while adding `transfer_to_account`.
- Checked off **Milestone 3.1** in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.

### Why It Was Changed

- To lay the database foundation for internal transfers, agreed-responsibility vs reimbursable-split couple expenses, pending transactions, and account classification while guaranteeing zero regression on existing mobile screens.

### How It Works

- All existing mobile screens continue calling the same REST endpoints with unchanged JSON shapes; the new additive fields (`account_purpose`, `responsibility_type`, `status`, `transfer_to_account_id`, `transfer_to_account`) are available immediately for Phases 10–11 UI integration.

### Files Created

- None in frontend repo (backend migration + unit tests created in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified existing frontend test suite (`6/6` suites, `19/19` tests) plus backend migration & transfer tests (`15/15` suites, `120/120` tests) and `7/7` live Supabase Cloud HTTP smoke tests.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **6/6 suites, 19/19 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero breaking changes on existing Expo screens; `Dashboard`, `Transactions`, and `Money Hub → Accounts` continue loading live data cleanly after the new `transfer_to_account_id` FK was added in Supabase Cloud.

### How to Test This in the Frontend

1. Start the local NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch the Expo Finance App logged in as **Eduardo**.
2. Visit the **Dashboard** tab and confirm balances, Safe to Spend, and **Recent Transactions** (with account names) load immediately without errors.
3. Visit the **Transactions** tab and confirm existing transactions show their account names and categories cleanly.
4. Visit **Money Hub → Accounts** and confirm all accounts (`HSBC Main`, `Lloyds Joint Current`, etc.) show accurate `£` balances.
5. Create a small test expense (e.g., `£5.00`), check that the account balance drops by `£5.00`, then delete the test expense and confirm the balance restores exactly.

### Notes / Limitations

- Transfer, responsibility-mode, pending-status, and account-purpose UI pickers are scheduled for **Phases 10–11** after the backend deterministic engines finish.


---

## 2026-12-01 — Phase 3, Milestone 3.2: Backend `SettlementsModule` & Agreed-Responsibility Debt Guard (Frontend Compatibility Verified)

### What Was Changed

- Added backend `SettlementsModule` (`GET /settlements`, `POST /settlements`, `DELETE /settlements?id=`) supporting optional verified bank balance transfers (`from_account_id → to_account_id`) and exact reversal on delete.
- Updated `DashboardSummaryService` so ONLY `responsibility_type = 'reimbursable_split'` expenses/refunds accrue Couple Ledger debt (`Rule F3` — agreed household bills accrue `£0.00` partner debt).
- Checked off **Milestone 3.2** in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.

### Why It Was Changed

- Guarantees couples dividing bills by agreed responsibility do not accrue false debts in the mobile Dashboard while providing the exact REST endpoints `SettleUpModal.tsx` will consume in Phase 10.

### How It Works

- `GET /dashboard/summary` continues returning the exact same `partnerDebt: { netOwedToMe, partnerName }` contract expected by `DashboardScreen.tsx`, now strictly honoring `responsibility_type === 'reimbursable_split'` and recorded `settlements`.

### Files Created

- None in frontend repo (backend vertical slice + unit tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified frontend regression suite (`6/6` suites, `19/19` tests) alongside backend `settlements.service.spec.ts` + `transactions-splits.spec.ts` (`16/16` suites, `129/129` tests) and `4/4` live Supabase Cloud HTTP smoke tests.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **6/6 suites, 19/19 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero breaking changes; **Dashboard** displays accurate `partnerDebt` immediately and existing **Transactions** and **Money Hub** screens operate normally.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch the Expo Finance App logged in as **Eduardo**.
2. Open the **Dashboard** tab and confirm balances, Safe to Spend, and Monica's Couple Ledger summary load cleanly with no error banner.
3. Log a personal expense (e.g., `£10.00` on `HSBC Main`) from **Transactions**, return to **Dashboard**, confirm your partner debt figure stays unchanged (`£0.00` impact), then delete the test expense and confirm balances restore.
4. Open **Money Hub → Accounts** and confirm all balances remain accurate.

### Notes / Limitations

- Interactive `SettleUpModal.tsx` and the `Responsibility Mode` toggle on `TransactionForm.tsx` will be built in **Phases 10–11**.


---

## 2026-12-01 — Phase 3, Milestone 3.3: Transfers Exclusion, Non-Spendable Account Protection & Joint Top-Up API (Frontend Compatibility Verified)

### What Was Changed

- Added backend Safe-to-Spend account eligibility protection (`account-eligibility.util.ts`) so `emergency_fund`, `credit_card`, `investment`, `savings`, and credit/overdraft limits are never counted as disposable cash in `GET /dashboard/summary`.
- Verified `type = 'transfer'` and `type = 'settlement'` exclusion across Dashboard & Analytics, fixed `my_share` personal income fallback in Analytics, and exposed optional `GET /household/joint-topup` (`equal`, `percentage`, `fixed`).
- Checked off **Milestone 3.3** (completing all of **Phase 3**) in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.

### Why It Was Changed

- Protects users from accidentally spending emergency savings or credit/overdraft limits via Safe to Spend, keeps Analytics free of transfer double-counting, and delivers the backend contract for `JointTopUpCard.tsx`.

### How It Works

- Existing Expo screens consume the same `GET /dashboard/summary` and `GET /analytics` endpoints with improved deterministic filtering and zero breaking schema changes.

### Files Created

- None in frontend repo (backend utility, service/controller additions, and unit tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified frontend regression suite (`6/6` suites, `19/19` tests) alongside backend `transfers-and-joint-topup.spec.ts` (`17/17` suites, `140/140` tests) and `3/3` live Supabase Cloud smoke checks.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **6/6 suites, 19/19 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero breaking changes; **Dashboard** Safe to Spend now strictly protects non-spending accounts (`savings`, `credit_card`, `emergency_fund`, `investment`) and **Analytics** `My Share` mode accurately displays personal income while excluding transfers.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch the Expo Finance App logged in as **Eduardo**.
2. Go to **Money Hub → Accounts** and add a temporary `£500.00` **savings** account.
3. Return to the **Dashboard** tab and pull-to-refresh — confirm your overall net balance rises by `£500.00` while **Safe to Spend** stays unchanged (confirming savings are protected).
4. Delete the temporary savings account in **Money Hub → Accounts** and verify balances restore cleanly.
5. Open the **Analytics** tab and toggle **My Share**, **Household**, and **Combined** to confirm charts load cleanly with accurate totals.

### Notes / Limitations

- Optional `JointTopUpCard.tsx` and account-purpose selector pills will be wired into the mobile UI in **Phase 10**.


---

## 2026-12-01 — Phase 4, Milestone 4.1: Backend `income_sources` & UK Payday-Cycle Engine (Frontend Compatibility Verified)

### What Was Changed

- Applied backend migration `20261201143500_income_sources_and_payday_cycle_preferences.sql` adding `profiles.payday_weekend_adjustment`, `profiles.reporting_cycle_mode`, and `public.income_sources` with strict partner-salary privacy RLS.
- Added deterministic UK weekend & England/Wales bank-holiday-aware `PaydayCycleUtil` wired into `DashboardSummaryService` and exposed `GET/POST/PUT/DELETE /income-sources` + `GET /income-sources/cycle` + expanded `PUT /user/profile`.
- Checked off **Milestone 4.1** in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.

### Why It Was Changed

- Powers payday-to-payday spending cycles (`4th → 4th` with optional UK working-day shifts), multiple income sources, and strict partner-salary privacy (`Rule F4`) while keeping existing mobile screens 100% compatible.

### How It Works

- `DashboardScreen.tsx` and `SettingsScreen.tsx` continue calling `GET /dashboard/summary` and `GET/PUT /user/profile` seamlessly while backend payday calculations now route through `PaydayCycleUtil`.

### Files Created

- None in frontend repo (backend migration, util, module, and tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified frontend regression suite (`6/6` suites, `19/19` tests) alongside backend `payday-cycle.util.spec.ts` + `income-sources.service.spec.ts` (`19/19` suites, `154/154` tests) and `5/5` live Supabase Cloud HTTP/RLS smoke checks.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **6/6 suites, 19/19 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero breaking changes; **Settings** payday/buffer persistence and **Dashboard** payday countdown continue working seamlessly.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch the Expo Finance App logged in as **Eduardo**.
2. Open **Settings**, update your **Payday Day** (e.g., to `4`) and save — confirm the save succeeds without errors.
3. Return to **Dashboard** and pull-to-refresh — confirm the **Days Until Payday** countdown reflects the updated payday cleanly.
4. Restore your original payday day in **Settings** and confirm the Dashboard updates back accurately.

### Notes / Limitations

- Frontend pickers for weekend/bank-holiday adjustment, Payday vs Calendar cycle mode, and Income Sources management are scheduled for **Phases 10.2 & 11.1**.


---

## 2026-12-01 — Phase 4, Milestone 4.2: Backend Shared Budgets & Temporary Holiday Budget Overrides (Frontend Compatibility Verified)

### What Was Changed

- Applied backend migration `20261201163500_shared_budgets_and_temporary_budget_plans.sql` adding `is_shared` & `expense_kind` + partner RLS to `public.budgets` and creating `public.temporary_budget_plans` + `public.temporary_budget_items`.
- Upgraded `BudgetsModule` (`GET/POST/PUT /budgets`) for shared couple budgets and built `TemporaryBudgetsModule` (`GET/POST/PUT/DELETE /temporary-budgets`, `GET /temporary-budgets/:id/affordability`) passing Section 19 exact-penny holiday checks (`£1,213.27` & `£613.27`) without modifying standard monthly budgets (`Rule F11`).
- Checked off **Milestone 4.2** in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.

### Why It Was Changed

- Enables shared couple budgets and non-destructive holiday month affordability planning while preserving 100% compatibility with the current `BudgetsTab.tsx` screen.

### How It Works

- Existing mobile `BudgetsService` calls hit the upgraded NestJS `/budgets` endpoints seamlessly; Phase 10, Milestone 10.4 will add the Shared toggle and Holiday Override Planner UI on top of `/temporary-budgets`.

### Files Created

- None in frontend repo (backend migration, util, module, and tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified frontend regression suite (`6/6` suites, `19/19` tests) alongside backend `temporary-budgets.service.spec.ts` (`20/20` suites, `162/162` tests) and `4/4` live Supabase Cloud HTTP/RLS smoke checks.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **6/6 suites, 19/19 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero breaking changes; **Money Hub → Budgets** loads and updates standard monthly budgets cleanly while respecting shared vs personal RLS boundaries.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch the Expo Finance App logged in as **Eduardo**.
2. Open **Money Hub → Budgets** and confirm existing budgets load cleanly without error banners.
3. Edit a budget amount temporarily, verify the updated value persists after pull-to-refresh, and restore the original amount.
4. Sign in as **Monica** and open **Money Hub → Budgets** to verify personal budgets (`is_shared = false`) remain hidden while shared budgets appear cleanly.

### Notes / Limitations

- Interactive UI for Shared budget toggling and the Holiday / Temporary Month Override Planner is scheduled for **Phase 10, Milestone 10.4**.


---

## 2026-12-01 — Phase 4, Milestone 4.3: Backend Safe-to-Spend v2 Engine & Section 19 Acceptance Parity (Frontend Compatibility Verified)

### What Was Changed

- Upgraded backend `GET /dashboard/summary?view=personal|household&cycle=payday|calendar` with deterministic Safe-to-Spend v2 (`safe-to-spend.util.ts`): 5 distinct metrics (`availableCashToday`, `committedBeforePayday`, `safeToSpendToday`, `projectedBeforePayday`, `projectedAfterPayday`), expandable `safeToSpendBreakdown[]`, strict Personal vs Household isolation (`Rule F4`), zero double-counting (`Rule F8`), and factual `liquidityMetrics` + calm deterministic insights replacing the arbitrary `budgetHealth` score.
- Verified **Section 19 Exact-Penny Acceptance Checks 1–4 & 7–8** (`£866.73`, `£1,573.27`, `£873.27`, `£373.27`, `£1,213.27`, `£613.27`) and checked off **Milestone 4.3** (completing all of **Phase 4**) in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`.

### Why It Was Changed

- Delivers accurate, explainable Safe-to-Spend math for both Personal and Household views while eliminating slow blocking LLM calls on Dashboard load.

### How It Works

- Existing `DashboardScreen.tsx` continues consuming `GET /dashboard/summary` with 100% backwards-compatible fields (`safeToSpend`, `totalBalance`, `safeToSpendBalance`, `monthlyIncome`, `monthlyExpenses`, `insights`, `partnerDebt`), while all v2 fields are ready for **Phase 10, Milestone 10.1**.

### Files Created

- None in frontend repo (backend engine, service/controller upgrades, and TDD acceptance suite added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified frontend regression suite (`6/6` suites, `19/19` tests) alongside backend `safe-to-spend-acceptance.spec.ts` (`21/21` suites, `167/167` tests) and `5/5` live Supabase Cloud smoke checks.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **6/6 suites, 19/19 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero breaking changes; **Dashboard** loads faster with calm, factual deterministic insights and accurate deduplicated Safe-to-Spend calculations.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch the Expo Finance App logged in as **Eduardo**.
2. Open **Dashboard** and pull-to-refresh — verify fast loading, accurate **Safe to Spend**, **Total Balance**, and **Days Until Payday**, and calm emoji-free **Insights** cards.
3. Add a small test expense on **Transactions**, return to **Dashboard**, confirm **Safe to Spend** updates accurately, then delete the test expense and confirm full restoration.

### Notes / Limitations

- Interactive `Personal ⇄ Household` toggle and tap-to-expand Safe-to-Spend derivation UI will be added in **Phase 10, Milestone 10.1**.


---

## 2026-12-02 — Configure Expo EAS Live Deployment & Automatic OTA Update Pipeline

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/eas.json` to bind explicit `"environment"` targets (`development`, `preview`, `production`) to each EAS build profile so cloud builds and Over-the-Air updates always inject the matching `expo.dev` environment variables.
- Created `/Users/eduardobrito/Desktop/finance-app/.github/workflows/eas-update.yml` so every push to `main` (and optional manual `workflow_dispatch`) automatically publishes an Over-the-Air update via `eas update --branch preview --environment preview --auto --non-interactive` using the `EXPO_TOKEN` repository secret.
- Created `/Users/eduardobrito/Desktop/finance-app/src/utils/checkOtaUpdate.ts` (`checkAndApplyOtaUpdate`) and called it safely on startup in `/Users/eduardobrito/Desktop/finance-app/App.tsx` so installed preview/production apps automatically fetch and reload new OTA updates without ever blocking offline launches or dev mode.
- Added `/Users/eduardobrito/Desktop/finance-app/src/tests/otaUpdate.spec.ts` (5 unit tests).

### Why It Was Changed

- Enables the Expo mobile app to run live against Render + Supabase Cloud on physical phones and stay automatically up to date on every push to `main` without reinstalling `.apk` files for JS/UI changes.

### How It Works

- Once the Android `.apk` (`eas build --platform android --profile preview`) is installed once on a phone, it listens to the `preview` EAS channel. Every push to `main` triggers GitHub Actions to bundle and upload the new JS bundle to `expo.dev`, and `checkAndApplyOtaUpdate()` applies it on the next app launch.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/.github/workflows/eas-update.yml`
- `/Users/eduardobrito/Desktop/finance-app/src/utils/checkOtaUpdate.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/otaUpdate.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/eas.json`
- `/Users/eduardobrito/Desktop/finance-app/App.tsx`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Added `src/tests/otaUpdate.spec.ts` verifying dev/disabled skip guards, no-op when up to date, immediate fetch + reload when an update is available, graceful offline error handling, and `eas.json` / GitHub Actions workflow configuration.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app && npx tsc --noEmit && npm test && npm run lint
eas config --profile preview --platform android --non-interactive
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **7/7 suites, 24/24 tests passed**.
- Frontend ESLint (`expo lint`): **0 errors** (5 pre-existing warnings).
- `eas config --profile preview` validated `eas.json` & `app.json` cleanly (and flagged that `preview` cloud env vars need `Plain text` visibility on `expo.dev`).

### Frontend Impact

- Zero change in local development behavior (`__DEV__` skips OTA checks). Installed preview/production builds now automatically pull live OTA updates pushed to `main`.

### How to Test This in the Frontend

1. On **expo.dev → finance-app → Environment variables**, ensure your `EXPO_PUBLIC_BACKEND_URL` (`https://your-backend.onrender.com`) and `EXPO_PUBLIC_SUPABASE_*` variables have **`preview`** ticked and **Visibility = `Plain text`**.
2. Commit and push both `finance-app-backend` (to update Render) and `finance-app` (to trigger the first GitHub Actions **EAS OTA Update (Preview)** workflow) to `main`.
3. Run `eas build --platform android --profile preview` once inside `/Users/eduardobrito/Desktop/finance-app`, scan the resulting QR code on your Android phone, and install the `.apk`.
4. Open the installed app, sign in as **Eduardo**, and verify **Dashboard**, **Transactions**, and **Money Hub** load live data from Render + Supabase Cloud even on mobile data (off home Wi-Fi).
5. To test automatic OTA updates: make a tiny visible copy change in `finance-app`, push to `main`, wait ~1 minute for the GitHub Action to turn green, reopen the installed app on your phone, and confirm it automatically reloads with your new change — no `.apk` reinstall needed.
6. Test an offline edge case: turn on Airplane Mode and open the installed app to confirm `checkAndApplyOtaUpdate()` fails silently and never blocks app startup.

### Notes / Limitations

- Native module additions (such as Phase 13's Pixel 11 Kotlin local AI module) or `app.json` version bumps require running a fresh `eas build --platform android --profile preview` once to update the native APK shell.


---

## 2026-12-02 — Fix `finance-app` `npm ci` Peer Dependency Conflict for EAS Build & GitHub Actions

### What Was Changed

- Pinned `devDependencies["react-test-renderer"]` from `^19.2.7` to `19.2.0` in `/Users/eduardobrito/Desktop/finance-app/package.json` to match Expo SDK 55's pinned `react@19.2.0`.
- Removed duplicate test-only `jest` and `jest-expo` entries from runtime `dependencies`, keeping single clean entries (`"jest": "~29.7.0"`, `"jest-expo": "~55.0.19"`) in `devDependencies`.
- Regenerated `/Users/eduardobrito/Desktop/finance-app/package-lock.json` cleanly and verified the exact EAS Build command `npm ci --include=dev` exits with code `0`.

### Why It Was Changed

- EAS Build (`4e80a739`) and GitHub Actions run strict `npm ci --include=dev`, which failed with `ERESOLVE` because `react-test-renderer@^19.2.7` requires `peer react@"^19.2.7"` while the app uses `react@19.2.0`.

### How It Works

- All runtime and dev peer dependencies now resolve cleanly under strict `npm ci --include=dev` on both EAS Build cloud workers and GitHub Actions `ubuntu-latest` runners.

### Files Created

- None

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/package.json`
- `/Users/eduardobrito/Desktop/finance-app/package-lock.json`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Verified all existing frontend unit tests (`7/7` suites, `24/24` tests) continue passing after lockfile regeneration.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npm ci --include=dev
npx tsc --noEmit
npm test
npm run lint
```

### Verification Result

- `npm ci --include=dev`: **PASS (exit code 0, zero ERESOLVE conflicts)**.
- `npx tsc --noEmit`: **0 errors**.
- Jest: **7/7 suites, 24/24 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Unblocks EAS Build Android `.apk` creation and GitHub Actions automatic Over-the-Air updates; zero runtime UI changes.

### How to Test This in the Frontend

1. Commit and push `package.json` and `package-lock.json` in `finance-app` to `main`.
2. Open your **GitHub → Actions** tab and confirm **EAS OTA Update (Preview)** passes the `Install dependencies` (`npm ci`) and `Publish OTA update` steps cleanly with a green checkmark.
3. Run `eas build --platform android --profile preview` in `/Users/eduardobrito/Desktop/finance-app` and verify the `Install dependencies` phase succeeds and produces a downloadable Android `.apk` link/QR code on `expo.dev`.
4. Install the `.apk` on your phone, open the app, sign in as **Eduardo**, and verify **Dashboard**, **Transactions**, and **Money Hub** load live data from Render + Supabase Cloud cleanly.

### Notes / Limitations

- Remember to commit both `package.json` and `package-lock.json` before running `eas build` so EAS uploads the fixed lockfile.


---

## 2026-12-02 — Brand Identity (`Cadence`), Custom Generated App Icon Set, Dynamic `.env` Expo Config & Portfolio-Grade GitHub `README.md`

### What Was Changed

- Generated a custom obsidian-and-emerald minimalist geometric **`Cadence`** icon set across all 6 platform assets in `assets/` (`icon.png` 1024x1024 RGB, `android-icon-foreground.png` 1024x1024 alpha-matted RGBA centered in Android's safe zone, `android-icon-background.png` 1024x1024 `#091119` RGB, `android-icon-monochrome.png` 432x432 white silhouette RGBA, `splash-icon.png` 1024x1024, and `favicon.png` 48x48).
- Created `/Users/eduardobrito/Desktop/finance-app/app.config.js` wrapping `app.json` so `EXPO_PUBLIC_APP_NAME`, `EXPO_PUBLIC_APP_ICON`, `EXPO_PUBLIC_ANDROID_ICON_FOREGROUND`, `EXPO_PUBLIC_ANDROID_ICON_BACKGROUND`, `EXPO_PUBLIC_ANDROID_ICON_MONOCHROME`, and `EXPO_PUBLIC_ICON_BG_COLOR` can be overridden via `.env` locally or EAS Environment Variables at build time while preserving `slug: "finance-app"`, `android.package: "com.edbrito.financeapp"`, `extra.eas.projectId`, and `updates.url`.
- Updated `app.json` defaults (`"name": "Cadence"`, `"backgroundColor": "#091119"`) and documented all branding variables in `.env.example`.
- Added `/Users/eduardobrito/Desktop/finance-app/src/utils/appBranding.ts` (`getAppName`, `getRemoteBrandIconUrl` with strict `https:` validation) and updated `/Users/eduardobrito/Desktop/finance-app/src/screens/LoginScreen.tsx` (185 lines) to display the Cadence logo badge and configured brand name above `"Welcome Back"`.
- Added `/Users/eduardobrito/Desktop/finance-app/src/tests/appBranding.spec.ts` (5 unit tests covering default fallback, env override, HTTPS URI validation, dynamic `app.config.js` resolution, and invalid hex color guards).
- Authored a senior-engineer, portfolio-ready `/Users/eduardobrito/Desktop/finance-app/README.md` with centered app icon header, tech badges, Mermaid architecture diagram, OTA workflow overview, setup instructions, and zero personal data or secrets.

### Why It Was Changed

- Replaces the stock Expo placeholder icon and generic `finance-app` label with a polished, recognizable product identity (`Cadence`) that can be renamed or re-themed via `.env` / EAS Environment Variables, and prepares both GitHub repositories with professional senior-developer documentation.

### How It Works

- Expo CLI and EAS Build automatically execute `app.config.js` with `app.json` as base config and inject any `EXPO_PUBLIC_APP_*` overrides from `.env` or EAS cloud environments. At runtime inside the mobile bundle, `getAppName()` and `getRemoteBrandIconUrl()` use static `process.env.EXPO_PUBLIC_*` defaults so Metro reliably inlines overrides into OTA and APK bundles.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/app.config.js`
- `/Users/eduardobrito/Desktop/finance-app/src/utils/appBranding.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/appBranding.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app/README.md`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/app.json`
- `/Users/eduardobrito/Desktop/finance-app/.env.example`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/LoginScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/assets/icon.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/android-icon-foreground.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/android-icon-background.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/android-icon-monochrome.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/splash-icon.png`
- `/Users/eduardobrito/Desktop/finance-app/assets/favicon.png`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Added `src/tests/appBranding.spec.ts` (5 tests verifying `getAppName`, strict `https:` checking in `getRemoteBrandIconUrl`, dynamic `app.config.js` defaults/overrides, invalid hex rejection, and EAS identity preservation).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx expo config --type public --json
EXPO_PUBLIC_APP_NAME="Cadence Family" npx expo config --type public --json
npx tsc --noEmit
npm test
npm run lint
```

### Verification Result

- Expo dynamic config: Default resolves `"name": "Cadence"`, `"backgroundColor": "#091119"`, all 4 Android adaptive icon layers, `"slug": "finance-app"`, and `"package": "com.edbrito.financeapp"`; env override resolves `"name": "Cadence Family"`.
- Privacy/secret scan across READMEs and config: **CLEAN** (zero personal names, live project refs, or secrets).
- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors**, **0 new warnings** (5 pre-existing warnings).

### Frontend Impact

- Sign In screen immediately shows the new **Cadence** emerald-on-obsidian icon and dynamic app name (delivers via OTA on push to `main`). Home-screen icon and Android launcher app label update after running one fresh `eas build --platform android --profile preview`.

### How to Test This in the Frontend

1. **Test inside the running app immediately (local or via OTA):**
   - Run `npx expo start` in `finance-app` (or push to `main` and reopen your installed preview app after the GitHub Action completes).
   - Sign out from **Settings** (or open on a fresh launch) to view the **Sign In** screen.
   - Verify the new dark obsidian-and-emerald **`C`** Cadence logo badge and **"Cadence"** title appear cleanly above **"Welcome Back"** in both dark and light modes (tap the sun/moon toggle top-right to verify contrast in both themes).
2. **Test `.env` name customization:**
   - Add `EXPO_PUBLIC_APP_NAME=My Finance` to your local `.env` (or in **expo.dev → Environment variables → `preview`** with `Plain text` visibility) and restart `npx expo start -c` — confirm the Sign In screen title updates to **"My Finance"** automatically without editing code. Remove the line to revert to **`Cadence`**.
3. **Test the new Android home-screen icon & launcher label:**
   - Commit your changes in `finance-app`, run `eas build --platform android --profile preview` once, and install the resulting `.apk` on your Android phone.
   - Confirm the home-screen app icon shows the crisp emerald **`C`** mark centered cleanly inside Android's circle/rounded-square icon mask with no clipping, and the label underneath reads **`Cadence`** (or whatever `EXPO_PUBLIC_APP_NAME` you set in `expo.dev`).
4. **Test the GitHub presentation:**
   - Push both repos to GitHub and open `finance-app` and `finance-app-backend` in your browser — confirm the centered Cadence icon, tech badges, rendered Mermaid architecture diagrams, and setup tables display cleanly with zero personal details.

### Notes / Limitations

- Android's launcher icon and home-screen name are baked natively into the `.apk`, so changing `EXPO_PUBLIC_APP_NAME` or icon files requires one `eas build --platform android --profile preview` to update the launcher (whereas the Sign In screen header updates instantly via OTA).


---

## 2026-12-02 — Phase 5, Milestone 5.1 Frontend Compatibility Check (`planned_events`, Shared Recurring Bills & Pay Endpoint)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 5, Milestone 5.1** added `public.planned_events`, `transactions.linked_planned_event_id`, shared recurring bill RLS (`is_shared`, `responsibility_type`, `event_type`), `PUT /transactions/recurring`, and `POST /transactions/recurring/:id/pay`.
- Confirmed zero breaking contract changes in `BillsTab.tsx` or any existing mobile service/store.

### Why It Was Changed

- Guarantees existing recurring bill management in the live mobile app stays 100% compatible while backend Calendar & Reconciliation endpoints roll out ahead of **Phase 11, Milestone 11.1** (`BillsAndCalendarTab.tsx`).

### How It Works

- `GET /transactions/recurring` continues returning the same recurring bill array shape (now ordered by `next_run_date` and automatically including shared household bills via PostgreSQL RLS), while new `PUT /transactions/recurring` and `POST /transactions/recurring/:id/pay` endpoints are ready for Milestone 11.1 UI integration.

### Files Created

- None (backend-only milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and ESLint suites alongside backend tests.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; existing **Money Hub → Bills** tab works cleanly against the upgraded backend and shows recurring bills sorted by upcoming due date.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and open **Money Hub → Bills**.
2. Verify all recurring bills load cleanly ordered by due date with no blank states or API error alerts.
3. Add and remove a small temporary recurring bill (e.g., `£5.00`) and pull-to-refresh **Dashboard** to confirm Safe-to-Spend reflects and restores cleanly.
4. Confirm in your partner's session that private recurring bills remain hidden.

### Notes / Limitations

- Interactive **Edit Bill**, **Share with Partner**, and one-tap **Mark Paid** controls will be wired into **Money Hub → Bills & Calendar** during **Phase 11, Milestone 11.1**.


---

## 2026-12-02 — Phase 5, Milestone 5.2 Frontend Compatibility Check (`CalendarModule` Events & Reconciliation API)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 5, Milestone 5.2** introduced `CalendarModule` (`GET/POST/PUT/DELETE /calendar/events` and `POST /calendar/events/:id/reconcile`).
- Confirmed zero breaking changes to existing mobile services, stores, or screens.

### Why It Was Changed

- Ensures the live **Cadence** mobile app stays 100% green as Phase 5 calendar endpoints ship ahead of **Phase 11, Milestone 11.1** (`BillsAndCalendarTab.tsx`).

### How It Works

- All new routes are strictly additive under `/calendar/*`; existing `/dashboard/*`, `/transactions/*`, `/accounts/*`, and `/budgets/*` contracts remain completely unchanged.

### Files Created

- None (backend-only milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and ESLint verification gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; ready for **Phase 11, Milestone 11.1** (`BillsAndCalendarTab.tsx`) to wire into `/calendar/events` and `/calendar/events/:id/reconcile`.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and navigate across **Dashboard**, **Money Hub → Bills**, and **Transactions**.
2. Confirm balances, recurring bills, and recent transactions load cleanly with zero error banners.
3. Add and delete a small `£5.00` test expense on **Transactions**, pull-to-refresh **Dashboard**, and confirm Safe-to-Spend updates and restores cleanly.

### Notes / Limitations

- Interactive calendar views and one-tap event reconciliation UI will be built in **Phase 11, Milestone 11.1**.


---

## 2026-12-02 — Phase 5, Milestone 5.3 Frontend Compatibility Check (`GET /calendar/projection` Daily Balance Engine)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 5, Milestone 5.3** added `GET /calendar/projection?from=&to=&view=personal|household` and extracted shared spendable-cash calculation in `safe-to-spend.util.ts`.
- Confirmed zero breaking changes to existing screens or mobile API clients.

### Why It Was Changed

- Ensures the live **Cadence** mobile app remains regression-free upon completing **Phase 5** ahead of **Phase 11, Milestone 11.1** (`BillsAndCalendarTab.tsx`).

### How It Works

- All existing Dashboard, Accounts, Bills, and Transactions API payloads remain 100% backwards compatible, while `/calendar/projection` is now live and parity-verified with Dashboard `availableCashToday`.

### Files Created

- None (backend-only milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and ESLint verification suite.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; ready for **Phase 11, Milestone 11.1** to display daily projected balances and low-buffer/negative warnings.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard** — verify **Safe to Spend** and **Total Balance** load accurately with zero error banners.
2. Browse **Money Hub → Accounts** and **Money Hub → Bills** to verify accounts and recurring bills remain intact.

### Notes / Limitations

- Interactive Calendar daily balance timeline UI will be built in **Phase 11, Milestone 11.1**.


---

## 2026-12-02 — Phase 6, Milestone 6.1 Frontend Compatibility Check (`debts` & `debt_payments` Schema Migration)

### What Was Changed

- Verified full frontend compatibility after applying backend **Phase 6, Milestone 6.1** migration (`public.debts`, `public.debt_payments`, `can_access_debt()`, and `planned_events.debt_id` FK) on Supabase Cloud.
- Confirmed zero breaking changes to any existing mobile service, store, or screen.

### Why It Was Changed

- Ensures the live **Cadence** mobile app continues operating without regressions as Phase 6 Debt & Credit tables roll out ahead of **Phase 11, Milestone 11.2** (`DebtsTab.tsx`).

### How It Works

- All new tables and constraints are additive; existing tables and REST contracts remain completely unchanged.

### Files Created

- None (backend schema milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran full frontend TypeScript, Jest, and ESLint verification gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; ready for **Phase 6, Milestones 6.2–6.3** (`DebtsModule` & 0% Balance Transfer Simulator) and **Phase 11, Milestone 11.2** (`DebtsTab.tsx`).

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and browse **Dashboard**, **Money Hub → Accounts**, and **Transactions**.
2. Pull-to-refresh **Dashboard** and confirm balances and Safe-to-Spend load cleanly with zero error banners after the live database migration.

### Notes / Limitations

- Interactive Debt & Credit UI (`DebtsTab.tsx` and 0% Balance Transfer simulator modal) will be built in **Phase 11, Milestone 11.2**.


---

## 2026-12-03 — Phase 6, Milestone 6.2 Frontend Compatibility Check (`DebtsModule` & Safe-to-Spend / Calendar Wiring)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 6, Milestone 6.2** added `DebtsModule` (`/debts/*`), wired unpaid pre-payday debt commitments and `debtSummary` into `DashboardSummaryService`, and wired debt repayments/promo/completion milestones into `CalendarService`.
- Confirmed zero breaking changes to existing mobile services, stores, or screens.

### Why It Was Changed

- Guarantees the live **Cadence** mobile app continues operating cleanly while backend debt calculation endpoints roll out ahead of **Phase 11, Milestone 11.2** (`DebtsTab.tsx`).

### How It Works

- All new `/debts/*` endpoints and the `debtSummary` object on `/dashboard/summary` are strictly additive, leaving existing screen payloads intact.

### Files Created

- None (backend-only milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and ESLint verification gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; ready for **Phase 11, Milestone 11.2** (`DebtsTab.tsx`) and **Phase 10, Milestone 10.1** (Dashboard quick resilience strip displaying `debtSummary`).

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard** — verify balances, **Safe to Spend**, and **Monthly Expenses** render accurately with zero error banners.
2. Navigate through **Money Hub → Accounts**, **Money Hub → Bills**, and **Transactions** to confirm smooth operation with zero regressions.

### Notes / Limitations

- Dedicated **Debts** sub-tab UI (`DebtsTab.tsx`) and payment modal will be implemented in **Phase 11, Milestone 11.2**.


---

## 2026-12-03 — Phase 6, Milestone 6.3 Frontend Compatibility Check (`POST /debts/simulate-balance-transfer`)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 6, Milestone 6.3** added the read-only `POST /debts/simulate-balance-transfer` endpoint and completed all of **Phase 6**.
- Confirmed zero breaking changes to any existing mobile service, store, or screen.

### Why It Was Changed

- Ensures the live **Cadence** mobile app remains 100% regression-free as Phase 6 wraps up ahead of **Phase 11, Milestone 11.2** (`DebtsTab.tsx` & Balance Transfer Simulator modal).

### How It Works

- `POST /debts/simulate-balance-transfer` is strictly additive and read-only (`mutatedRealData: false`); all existing app endpoints are untouched.

### Files Created

- None (backend-only milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and ESLint verification gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; ready for **Phase 11, Milestone 11.2** to expose the interactive 0% Balance Transfer Simulator modal inside **Money Hub → Debts**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub → Accounts**, **Money Hub → Bills**, and **Transactions**.
2. Confirm all balances and views render cleanly with zero API errors.

### Notes / Limitations

- Interactive 0% Balance Transfer Simulator UI modal will be built in **Phase 11, Milestone 11.2**.



---

## 2026-12-03 — Phase 7, Milestone 7.1 Frontend Compatibility Check (`SavingsModule` v2 & Emergency Fund Resilience)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 7, Milestone 7.1** applied `20261203191500_savings_resilience_and_contributions.sql` on Supabase Cloud, added `GET /savings/resilience`, `GET /savings/:id/contributions`, `POST /savings/:id/contribute`, and `POST /savings/:id/withdraw` (strictly as internal `type: 'transfer'` bank movements), and exposed `emergencyFundMonths` + `savingsResilienceSummary` on `GET /dashboard/summary`.
- Confirmed zero breaking changes to `SavingsTab.tsx`, `DashboardScreen.tsx`, or any existing frontend service/store.

### Why It Was Changed

- Guarantees the live **Cadence** mobile app continues functioning seamlessly against the upgraded `saving_goals` schema and `DashboardSummaryService` payload while preparing the API surface for **Phase 11, Milestone 11.1** (Savings Resilience & Contribute/Withdraw UI).

### How It Works

- All new `saving_goals` columns have safe defaults (`goal_type = 'general'`, `monthly_contribution_minor = 0`, `priority = 3`, `is_protected = false`) and all new `GET /dashboard/summary` resilience properties are strictly additive, so existing mobile screens ignore unknown fields cleanly.

### Files Created

- None (backend schema & API milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions across **Dashboard**, **Money Hub → Savings**, **Money Hub → Accounts**, **Transactions**, and **Analytics**. Dedicated Emergency Fund coverage runway, Protected/Allocated/Unallocated breakdown, and Contribute/Withdraw transfer modals will be wired in **Phase 11, Milestone 11.1**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard** — verify all balances, **Safe to Spend**, and monthly totals load cleanly with zero error banners.
2. Open **Money Hub → Savings** — verify your existing saving goals load cleanly, create a quick temporary saving goal, update its current amount, and delete it to confirm backwards compatibility with the live `saving_goals` v2 migration.
3. Open **Transactions** and **Money Hub → Accounts** to confirm smooth operation with zero API or layout errors.

### Notes / Limitations

- Dedicated **Savings Resilience** cards (Emergency Fund months coverage, Protected/Allocated/Unallocated bars, and Contribute/Withdraw transfer sheet) are scheduled in **Phase 11, Milestone 11.1**.



---

## 2026-12-04 — Phase 7, Milestone 7.2 Frontend Compatibility Check (`ForecastModule` 24-Month Deterministic Cash Flow Engine)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 7, Milestone 7.2** added `ForecastModule` (`GET /forecast?months=24&view=personal|household&mode=optimistic|expected|conservative&include_daily=true|false`) and verified **PRD Section 19 Acceptance Checks 5 & 6** both in unit tests and live against Supabase Cloud.
- Confirmed zero breaking changes to any existing mobile screen, service, or store.

### Why It Was Changed

- Keeps **Cadence** 100% regression-free as the deterministic forecasting engine lands ahead of **Phase 11, Milestone 11.6** (`ForecastView.tsx` inside `AnalyticsScreen.tsx`).

### How It Works

- `GET /forecast` is a brand-new, read-only, strictly additive endpoint; all existing routes and response shapes remain untouched.

### Files Created

- None (backend forecasting engine milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions across **Dashboard**, **Money Hub**, **Transactions**, and **Analytics**. The interactive 3/6/12/24-month forecast view (`ForecastView.tsx`) with Optimistic / Expected / Conservative toggles and tap-to-inspect monthly derivations will be built in **Phase 11, Milestone 11.6**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics**.
2. Confirm every tab loads cleanly with your live balances and zero API errors or layout issues.

### Notes / Limitations

- Visual **24-Month Forecast** charts and derivation inspection sheets are scheduled in **Phase 11, Milestone 11.6**.



---

## 2026-12-04 — Phase 7, Milestone 7.3 Frontend Compatibility Check (`ScenariosModule` Isolated What-If Simulator — Completes Phase 7)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 7, Milestone 7.3** applied `20261204131500_financial_scenarios.sql` on Supabase Cloud, added `ScenariosModule` (`GET/POST/PUT/DELETE /scenarios`, `POST /scenarios/simulate`, `POST /scenarios/:id/convert`) supporting all 13 scenario templates + `composite`, and completed all of **Phase 7**.
- Confirmed zero breaking changes to any existing mobile screen, service, or store.

### Why It Was Changed

- Ensures **Cadence** stays 100% regression-free as Phase 7 finishes and prepares the full What-If simulator API for **Phase 11, Milestone 11.6** (`WhatIfSimulatorView.tsx`).

### How It Works

- All `/scenarios` endpoints and `public.financial_scenarios` are strictly additive; existing screens and API payloads are completely untouched.

### Files Created

- None (backend schema & simulator milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions across **Dashboard**, **Money Hub**, **Transactions**, and **Analytics**. The interactive **What-If Simulator** tab (`WhatIfSimulatorView.tsx`) with all 13 preset templates and explicit conversion dialog will be built in **Phase 11, Milestone 11.6**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics**.
2. Confirm every tab loads cleanly with live balances and zero error banners.

### Notes / Limitations

- Interactive **What-If Simulator** UI is scheduled in **Phase 11, Milestone 11.6**.



---

## 2026-12-04 — Phase 8, Milestone 8.1 Frontend Compatibility Check (`statement_imports` Schema & Local UK Bank Parser Registry)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 8, Milestone 8.1** applied `20261204145500_statement_imports_schema.sql` (`statement_imports` & `statement_import_rows` with `UNIQUE (account_id, file_hash)` and RLS) on Supabase Cloud and built the 100% local Node `StatementParserRegistry` for **HSBC UK**, **Chase UK**, **Revolut UK**, and **Generic UK CSV**.
- Confirmed zero breaking changes to any existing mobile screen, service, or store.

### Why It Was Changed

- Keeps **Cadence** 100% regression-free as Phase 8 lays the foundation for local privacy-preserving UK bank statement imports (`Rule F12`) ahead of **Phase 11, Milestone 11.4** (`StatementImportModal.tsx`).

### How It Works

- The new tables and local parser modules are strictly additive on the backend; all existing mobile endpoints and schemas remain untouched.

### Files Created

- None (backend schema & local parser registry milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions across **Dashboard**, **Money Hub**, **Transactions**, and **Analytics**. The interactive **Statement Import & Reconciliation Modal** (`StatementImportModal.tsx`) for HSBC, Chase, and Revolut CSV/PDF files will be wired in **Phase 11, Milestone 11.4**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics**.
2. Confirm every tab loads cleanly with live balances and zero error banners.

### Notes / Limitations

- Interactive bank statement upload & review queue UI is scheduled in **Phase 11, Milestone 11.4**.



---

## 2026-12-04 — Phase 8, Milestone 8.2 Frontend Compatibility Check (Deterministic Statement Classifier & Deduplication Engine)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 8, Milestone 8.2** added `merchant-normalizer.util.ts` and `statement-classifier.util.ts` (7-stage deterministic merchant normalization, category suggestion, salary/refund/recurring/planned-event detection, HSBC/Chase/Revolut transfer & credit-card repayment mirror deduplication, `review_required` flagging, and balance reconciliation).
- Confirmed zero breaking changes to any existing mobile screen, service, or store.

### Why It Was Changed

- Ensures **Cadence** remains 100% regression-free as Phase 8 completes its core classification engine ahead of **Milestone 8.3 (`ImportsModule` API)** and **Phase 11, Milestone 11.4 (`StatementImportModal.tsx`)**.

### How It Works

- Pure backend classification utilities; no existing mobile API contract or schema was altered.

### Files Created

- None (backend classification & deduplication engine milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions across **Dashboard**, **Money Hub**, **Transactions**, and **Analytics**. The mobile review queue (`StatementImportModal.tsx`) will display these classifications, duplicate badges, `review_required` filters, and balance reconciliation banners in **Phase 11, Milestone 11.4**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics**.
2. Confirm every tab renders cleanly with live balances and zero API errors.

### Notes / Limitations

- Interactive statement import review UI is scheduled in **Phase 11, Milestone 11.4**.



---

## 2026-12-07 — Phase 8, Milestone 8.3 Frontend Compatibility Check (`ImportsModule` Review Queue & Idempotent Confirm API — Completes Phase 8)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 8, Milestone 8.3** exposed `GET /imports`, `POST /imports/parse`, `GET /imports/:id`, `PATCH /imports/:id/rows/:rowId`, `POST /imports/:id/confirm`, and `DELETE /imports/:id`, raised Express body limit to `15mb`, added raw-statement log redaction, and completed all of **Phase 8**.
- Confirmed zero breaking changes to any existing mobile screen, service, or store.

### Why It Was Changed

- Ensures **Cadence** stays 100% regression-free as Phase 8 finishes and confirms the complete `/imports` API contract is ready for **Phase 11, Milestone 11.4** (`StatementImportModal.tsx`).

### How It Works

- All `/imports` endpoints are strictly additive; existing routes and response contracts remain untouched.

### Files Created

- None (backend review queue & confirmation API milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions across **Dashboard**, **Money Hub**, **Transactions**, and **Analytics**. The interactive **Statement Import & Reconciliation Modal** (`StatementImportModal.tsx`) for HSBC, Chase, and Revolut CSV/PDF files will wire directly into `/imports` in **Phase 11, Milestone 11.4**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, and **Analytics**.
2. Confirm every tab loads cleanly with live balances and zero error banners.

### Notes / Limitations

- Interactive UK bank statement upload & review UI is scheduled in **Phase 11, Milestone 11.4**.



---

## 2026-12-07 — Phase 9, Milestone 9.1 Frontend Compatibility Check (`AnalyticsService` v2 Cash-Flow Breakdowns & Factual Insights)

### What Was Changed

- Verified full frontend compatibility after backend **Phase 9, Milestone 9.1** upgraded `GET /analytics` with additive v2 fields (`period`, `fixedVsVariable`, `essentialVsDiscretionary`, `topMerchants`, `cashFlowSummary`, `netFinancialPosition`, `recurringTrend`, and 7 factual `insights[]`) plus optional `cycle_mode=calendar|payday` while keeping `byCategory`, `byNature`, and `summary` 100% backwards compatible.
- Confirmed zero breaking changes to `AnalyticsScreen.tsx` or any other mobile screen/service.

### Why It Was Changed

- Ensures the live **Cadence** mobile **Analytics** tab continues working seamlessly while preparing the complete Analytics v2 API for **Phase 11, Milestone 11.5** (`SpendingAnalyticsView.tsx`).

### How It Works

- Existing `AnalyticsScreen.tsx` consumes `byCategory`, `byNature`, and `summary` unchanged, ignoring the additive v2 breakdowns until Milestone 11.5 wires them into dedicated UI cards.

### Files Created

- None (backend analytics upgrade milestone)

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Re-ran the full frontend TypeScript, Jest, and Expo ESLint regression gates.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### Frontend Impact

- Zero regressions; **Analytics** renders live category/nature charts and summary cards cleanly. Dedicated Fixed vs Variable, Essential vs Discretionary, Top Merchants, Payday/Calendar switcher, and factual insight cards ship in **Phase 11, Milestone 11.5**.

### How to Test This in the Frontend

1. Launch **Cadence** signed into your account and open the **Analytics** tab.
2. Switch between **Combined**, **My Share**, and **Household**, switch between **Category** and **Nature**, and browse previous/current months — confirm all charts and totals load cleanly with zero errors.
3. Pull-to-refresh **Dashboard** and **Transactions** to confirm zero regressions.

### Notes / Limitations

- New Analytics v2 visual cards (`SpendingAnalyticsView.tsx`) are scheduled in **Phase 11, Milestone 11.5**.



---

## 2026-12-07 — Reorganize Frontend & Backend Into Domain Folders + Dedicated `src/ai/` Main Folder

### What Was Changed

- **Frontend (`finance-app/src/`) — 29 files reorganized into clean domain folders with zero runtime/UI changes:**
  - **Dedicated `src/ai/` main folder** (mirroring backend `src/ai/`):
    - `src/ai/components/{AccountDraftCard.tsx, TransactionDraftCard.tsx, AiFloatingButton.tsx, AiHeaderButton.tsx, AppAiChatModal.tsx, PageAiInsight.tsx}` (moved the 4 AI widgets cleanly out of `src/components/ui/`)
    - `src/ai/screens/AiChatScreen.tsx`
    - `src/ai/services/aiChat.ts`
    - `src/ai/types/ai.ts`
  - **Domain-organized Screens, Services & Components:**
    - `src/screens/{auth, dashboard, money-hub, transactions, analytics, settings}/...`
    - `src/services/{core, accounts, analytics, budgets, categories, dashboard, savings, transactions, user}/...`
    - `src/components/ui/` now strictly holds pure design-system primitives (`AmountText`, `AppBadge`, `AppButton`, `AppCard`, `AppIconButton`, `AppProgressBar`, `AppScreen`, `AppSectionHeader`, `AppText`, `Button`, `EmptyState`, `Input`, `ListRow`, `StatCard`).
    - `src/components/{dashboard, money-hub, transactions}/...` preserved cleanly for upcoming Phases 10–11 modularization.
  - Updated all relative imports across `App.tsx`, `src/navigation/`, `src/screens/`, `src/components/`, `src/ai/`, `src/services/`, `src/store/`, and `src/tests/`.
- **Backend (`finance-app-backend/src/`) — 115 files reorganized into Option A (`ed-project-backend`) one-subfolder-per-domain layout + dedicated `src/ai/` main folder** (`controllers/`, `services/`, `providers/`, `repositories/`, `core/`, `module/`).

### Why It Was Changed

- Keeps `src/components/ui/` strictly reusable design primitives, groups screens and API services cleanly by domain ahead of Phases 10–11 UI work, and isolates all existing and future Local-First AI screens, modals, draft cards, services, and types inside one top-level `src/ai/` folder matching the backend.

### How It Works

- Pure file-move and import-path refactor — zero navigation route changes, zero Expo config changes (`App.tsx`, `index.ts`, `app.json`, `app.config.js`, `assets/` untouched), and zero API contract changes.

### Files Created

- Domain folders under `finance-app/src/{ai, screens, services}/` (and matching backend folders under `finance-app-backend/src/`).

### Files Modified

- Rewrote imports across `finance-app/{App.tsx, src}/` (29 files moved, 143 imports updated) and `finance-app-backend/{src, test}/` (115 files moved).
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend_architecture.md`

### Tests Added or Updated

- Updated frontend test import paths (`src/tests/*.spec.ts`) and re-ran full TypeScript, Jest, and Expo ESLint suites.

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **8/8 suites, 29/29 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings in untouched logic).

### Frontend Impact

- Zero visual or behavioral regressions; run `npx expo start -c` once to clear Metro's cached file-path map after the folder moves.

### How to Test This in the Frontend

1. Start the NestJS backend (`cd /Users/eduardobrito/Desktop/finance-app-backend && npm run start:dev`) and clear Metro cache when launching Expo (`cd /Users/eduardobrito/Desktop/finance-app && npx expo start -c`).
2. Open **Cadence** on your Android phone or emulator and sign in on the **Login** screen (`src/screens/auth/LoginScreen.tsx`) if not already authenticated.
3. Visit every main tab and verify zero missing-module errors and normal live data rendering:
   - **Dashboard** (`src/screens/dashboard/DashboardScreen.tsx`): check balances, Safe-to-Spend, payday countdown, and Couple Ledger; pull-to-refresh.
   - **Money Hub** (`src/screens/money-hub/MoneyHubScreen.tsx`): switch across **Accounts**, **Budgets**, **Bills**, **Categories**, and **Savings**.
   - **Transactions** (`src/screens/transactions/TransactionsScreen.tsx`): browse transactions and tap **+** to verify `TransactionForm` opens cleanly.
   - **Analytics** (`src/screens/analytics/AnalyticsScreen.tsx`): toggle **Combined / My Share / Household** and confirm charts render cleanly.
   - **Settings** (`src/screens/settings/SettingsScreen.tsx`): confirm profile settings and dark/light theme toggle work.
4. **Verify Dedicated `src/ai/` Components & Screen**: tap the AI button in the header or floating action button to open `AppAiChatModal` / `AiChatScreen`, send a test question (e.g., `"How much have I spent this month?"`), and confirm the AI response renders cleanly.

### Notes / Limitations

- Ready to build **Phase 9, Milestone 9.2 (`AlertsModule`)** and **Phases 10–13** directly inside this clean domain + `src/ai/` architecture.



---

## 2026-12-07 — Fix `LoginScreen.tsx` Relative Asset `require()` Path & Add Relative-Path Regression Guard

### What Was Changed

- Updated `LOCAL_BRAND_ICON` in `/Users/eduardobrito/Desktop/finance-app/src/screens/auth/LoginScreen.tsx` from `require("../../assets/icon.png")` to `require("../../../assets/icon.png")` after moving `LoginScreen.tsx` into `src/screens/auth/`.
- Added permanent Jest regression test `/Users/eduardobrito/Desktop/finance-app/src/tests/assetPaths.spec.ts` verifying every relative `import` and `require()` across `App.tsx`, `index.ts`, and `src/` resolves to a real file on disk.

### Why It Was Changed

- TypeScript does not type-check static `require("...png")` asset paths, so moving `LoginScreen.tsx` one directory deeper caused Android Metro bundling to fail on `../../assets/icon.png`.

### How It Works

- `LoginScreen.tsx` now resolves `../../../assets/icon.png` directly to `/assets/icon.png`, and `assetPaths.spec.ts` statically guards every relative import and `require()` across the app during `npm test`.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/src/tests/assetPaths.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/src/screens/auth/LoginScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Added or Updated

- Added `src/tests/assetPaths.spec.ts` verifying 100% of relative `import` and `require()` targets resolve on disk (`9/9` suites, `30/30` tests).

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
npx expo export --platform android --no-bytecode # Metro full Android bundle verification
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **9/9 suites, 30/30 tests passed** (including `assetPaths.spec.ts`).
- `expo lint`: **0 errors** (5 pre-existing warnings).
- **Full Metro Android Bundle (`npx expo export --platform android`)**: **PASS** (`2808` modules bundled, `assets/icon.png` resolved cleanly).

### Frontend Impact

- Restores clean Android/iOS Metro bundling on `npm run start` / Expo Go immediately.

### How to Test This in the Frontend

1. Press **`r`** in your running Expo terminal (or restart with `npx expo start -c`).
2. Confirm Metro finishes bundling for **Pixel_10_Pro** (`Android Bundled ... index.ts`) with zero red-screen resolution errors.
3. Verify the **Cadence** brand icon displays cleanly on the **Login** screen and that **Dashboard**, **Money Hub**, **Transactions**, **Analytics**, **Settings**, and **AI Assistant** all load normally.



---

## 2026-12-07 — Backend DTOs & Mappers Batch 1 Compatibility Verification (`ValidationPipe` + 9 Core Domains)

### What Was Changed

- Verified full frontend compatibility after backend **DTOs & Mappers Batch 1** installed `class-validator` + `class-transformer`, enabled global `ValidationPipe({ whitelist: true, transform: true })`, and added strict DTOs + pure Mappers for `auth`, `user`, `household`, `accounts`, `account-types`, `categories`, `expense-natures`, `health`, and `database` (`/db/query`).
- Confirmed exact compatibility with every live mobile payload — including `PUT /accounts` & `PUT /categories` body `id` fields and `src/services/core/supabase.ts`'s `/db/query` default payload (`limit: 0`, `order: null`, `data: null`).

### Why It Was Changed

- Hardens core backend endpoints against malformed inputs and mass assignment while guaranteeing zero regressions on the live **Cadence** mobile app.

### How It Works

- All existing mobile JSON contracts remain 100% preserved; malformed inputs now receive clean HTTP `400` validation errors before reaching Supabase.

### Files Created

- None in frontend repo (all DTOs, Mappers, and `ValidationPipe` unit tests added in `finance-app-backend`).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run & Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Frontend Jest: **9/9 suites, 30/30 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).
- Backend live smoke checks (`PORT=3978`): **7/7 PASS** including `supabase.ts` default `/db/query` and all Batch 1 endpoints.

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and open **Cadence** on your **Pixel_10_Pro** emulator or phone.
2. In **Settings**, confirm **Payday Day**, **Minimum Safe Buffer**, and **Partner Link** load cleanly and saving a buffer update succeeds.
3. Sign out and test logging in with a malformed email (confirm clean error message), then sign back in normally.
4. Open **Money Hub → Accounts** and **Categories** (all 3 sub-tabs: Categories, Natures, Account Types) and confirm loading, editing, and saving work with zero errors.



---

## 2026-12-07 — Backend DTOs & Mappers Batch 2 Compatibility Verification (7 Core Ledger & Planning Domains)

### What Was Changed

- Verified full frontend compatibility after backend **DTOs & Mappers Batch 2** added runtime-validated DTOs (`src/models/*.dto.ts`) and pure Mappers (`src/mappers/<domain>/`) for **`transactions`** (+ `recurring` & `pay`), **`budgets`**, **`temporary-budgets`**, **`savings`** (+ `contribute`/`withdraw`/`resilience`), **`settlements`**, **`income-sources`**, and **`calendar`**.
- Explicitly validated live mobile payloads including `TransactionForm` create/edit, `BillsTab` recurring creation, `BudgetsTab` updates/deletes, and `SavingsTab` quick-contribute (`...selectedGoal` spread with `user_id`/`created_at` stripped cleanly).

### Why It Was Changed

- Secures all core ledger and financial planning endpoints against invalid inputs and mass assignment while keeping the live **Cadence** mobile app 100% compatible.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **0 errors**; Frontend Jest: **9/9 suites (`30/30` tests passed)**; `expo lint`: **0 errors** (5 pre-existing warnings).
- Backend live smoke checks (`PORT=3977`): **19/19 PASS** (all 11 Batch 2 `GET` routes `200`, all 8 invalid `POST` payloads cleanly rejected with `400`).

### How to Test This in the Frontend

1. Restart NestJS (`npm run start:dev`) and open **Cadence** on your **Pixel_10_Pro** emulator or phone.
2. In **Transactions**, add a temporary `£1.00` expense, edit its note, and delete it (confirming balance restores).
3. In **Money Hub → Bills**, **Budgets**, and **Savings**, verify existing items load cleanly, test a quick-contribute on a temporary saving pot (and delete the temporary pot), and confirm zero error alerts appear.



---

## 2026-12-07 — Backend DTOs & Mappers Batch 3 Compatibility Verification (Final 7 Domains & `src/ai/`)

### What Was Changed

- Verified full frontend compatibility after backend **DTOs & Mappers Batch 3** completed 100% (`23/23`) DTO and pure Mapper coverage across **`debts`**, **`forecast`**, **`scenarios`**, **`imports`**, **`dashboard`**, **`analytics`**, and **`src/ai/`** (`src/ai/models/ai-chat.dto.ts` + `src/ai/mappers/ai-chat.mapper.ts`).
- Confirmed exact payload compatibility for `DashboardService`, `AnalyticsService`, `AiChatService.chat`, `TransactionDraftCard`, and `AccountDraftCard` (`confirm-action`).

### Tests Run & Verification Result

- `npx tsc --noEmit`: **0 errors**; Frontend Jest: **9/9 suites (`30/30` tests passed)**; `expo lint`: **0 errors** (5 pre-existing warnings).
- Backend live smoke checks (`PORT=3976`): **15/15 PASS** (all 8 Batch 3 `GET` routes `200`, all 7 malformed requests cleanly rejected with `400`).

### How to Test This in the Frontend

1. Restart NestJS (`npm run start:dev`) and open **Cadence** on your **Pixel_10_Pro** emulator or phone.
2. Pull-to-refresh **Dashboard** and verify balances, Safe-to-Spend, and Couple Ledger load cleanly.
3. Open **Analytics** and toggle **Combined / My Share / Household** across months.
4. Open **AI Assistant**, send a question (e.g., `"What is my balance?"`), and confirm the AI chat and draft card workflow respond cleanly with zero validation errors.



---

## 2026-12-07 — Phase 9, Milestone 9.2 Frontend Compatibility Check (Configurable Calm `AlertsModule`)

### What Was Changed

- No frontend code changes required for this backend-only milestone (`AlertsModule` adds strictly additive `GET/PUT /alerts/preferences`, `GET /alerts`, and `POST /alerts/:id/dismiss` endpoints backed by `alert_preferences` and `financial_alerts` on live Supabase Cloud).
- Re-verified full frontend TypeScript, Jest, and ESLint gates and ticked off **Milestone 9.2** (`32/54 [x]`) in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`, completing 100% of **Part B (Backend Phases 1–9)**.

### Why It Was Changed

- Confirms zero regression to the live **Cadence** mobile app before beginning **Part C (Modular Frontend Integration)** in **Phase 10, Milestone 10.1**.

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Jest: **9/9 suites, 30/30 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `/Users/eduardobrito/Desktop/finance-app-backend`) and launch **Cadence** (`npm run start` in `/Users/eduardobrito/Desktop/finance-app`) on your Android emulator (`Pixel_10_Pro`) or phone.
2. Sign in and pull-to-refresh **Dashboard**, **Money Hub** (`Accounts`, `Budgets`, `Bills`, `Savings`), **Transactions**, **Analytics**, and **Settings** — confirm all live balances and records render normally with zero crashes or error banners.
3. The user-facing **Calm Alerts Banner** (with one-tap dismiss) and **Calm Alert Preferences** controls (`90/60/30/7`-day promo notices, bill lead time, low-balance threshold, and toggles) will be wired directly into these endpoints in **Phase 10, Milestones 10.1 & 10.2**.



---

## 2026-12-07 — Phase 9B, Milestone 9B.1 Frontend Compatibility Check & PRD Update (Configurable AI Provider Priority & `GET /ai/models`)

### What Was Changed

- Updated `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` to add **Part B2 — Phase 9B (Milestones 9B.1–9B.4)** ahead of Part C (Full-Parity Service-Backed AI Copilot, Universal Draft Confirmation, Guided Choices/Next-Steps, Configurable AI Provider Priority in Settings, and Unified Modular Frontend Chat UI) and ticked off **Milestone 9B.1** `[x]`.
- Verified full frontend TypeScript, Jest, and ESLint regression gates after backend `AiService` routing, `GET /ai/models`, `providerOrder` support, and GBP `£` calm prompt updates (zero breaking changes to existing frontend code).

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Jest: **9/9 suites, 30/30 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### How to Test This in the Frontend

1. Run the NestJS backend (`npm run start:dev` in `finance-app-backend`) and open **Cadence** (`npm run start` in `finance-app`) on your Android emulator (`Pixel_10_Pro`) or physical phone.
2. Open the **AI Assistant** tab and ask `"What is my balance?"` using **Auto-Fallback** — verify the reply comes back cleanly (routing **OpenAI → Gemini → Local Ollama** by default), reports balances in **GBP (`£`)** with zero `$` symbols, and uses calm plain-English copy without emojis.
3. Pull-to-refresh **Dashboard**, **Money Hub**, **Transactions**, **Analytics**, and **Settings** to confirm zero regressions. *(The Settings **AI Provider Priority Order** picker and live `GET /ai/models` chips arrive in Milestone **9B.4**.)*



---

## 2026-12-07 — Phase 9B, Milestone 9B.2 Frontend Compatibility Check (Service-Backed Full-Parity AI Read Tools & UUID Context)

### What Was Changed

- Backend-only AI tool upgrade wiring all 19 real NestJS domain Services into `AiToolExecutorService` and fixing UUID blindness in `AiChatMapper`; zero breaking changes to existing frontend code.
- Ticked off **Milestone 9B.2** `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` and re-verified full frontend TypeScript, Jest, and ESLint gates.

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Jest: **9/9 suites, 30/30 tests passed**.
- `expo lint`: **0 errors** (5 pre-existing warnings).

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and open **Cadence** (`npm run start` in `finance-app`).
2. Open the **AI Assistant** tab and ask:
   - `"What is my Safe to Spend today?"` — confirm it matches your Dashboard balance using the real `DashboardSummaryService` rather than guessing.
   - `"What does my 24-month forecast look like?"` or `"Simulate a £1,200 sofa purchase"` — confirm it cites deterministic GBP (`£`) projections without touching real accounts/budgets.
3. Confirm **Dashboard**, **Money Hub**, **Transactions**, **Analytics**, and **Settings** continue working smoothly.



---

## 2026-12-07 — Fix Duplicate Account Type Key Redbox (`AccountsTab.tsx`) & Shared Expense Nature Deduplication (`TransactionForm.tsx`)

### What Was Changed

- Created shared pure helper `/Users/eduardobrito/Desktop/finance-app/src/utils/dedupeOptions.ts` exporting `dedupeAccountTypeNames()` and `dedupeNamedOptions()` to case-insensitively deduplicate household-shared option rows (preferring the signed-in user's own row on collision while keeping unique partner custom options once).
- Updated `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/AccountsTab.tsx` to render account type pills from `dedupeAccountTypeNames(accountTypes)` with unique lowercase keys (`key={t.toLowerCase()}`), eliminating the React duplicate-key Console Error (`bank`, `cash`, `credit_card`, `investment`, `isa`, `savings`) when household partners both have seeded default account types, and merged the duplicate `react-native` import.
- Updated `/Users/eduardobrito/Desktop/finance-app/src/components/transactions/TransactionForm.tsx` to reuse `dedupeNamedOptions()` instead of an inline deduplication loop.
- Added `/Users/eduardobrito/Desktop/finance-app/src/tests/dedupeOptions.spec.ts` (3 tests).

### Why It Was Changed

- Linked household partners can read each other's `account_types` rows under PostgreSQL RLS (`12` total seeded rows across both partners). `AccountsTab.tsx` mapped `accountTypes.map((t) => t.name)` directly with `key={t}`, causing duplicate React keys and duplicate type pills in the New/Edit Account modal.

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/src/utils/dedupeOptions.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/dedupeOptions.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/src/components/money-hub/AccountsTab.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/components/transactions/TransactionForm.tsx`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Jest: **10/10 suites, 33/33 tests passed**.
- `expo lint`: **0 errors** (pre-existing warnings reduced from 5 to 3).

### How to Test This in the Frontend

1. Reload **Cadence** in Expo Go (`r` in Metro terminal or shake device → Reload) on your Android emulator (`Pixel_10_Pro`) or phone.
2. Open the **Money Hub** tab → **Accounts** sub-tab.
3. Tap **Add Account** (or tap an existing account to edit it) and check the **Type** buttons:
   - Confirm **zero** redbox / Console Error popups (`Encountered two children with the same key, 'bank'` is completely gone).
   - Confirm each account type (`bank`, `cash`, `credit_card`, `investment`, `isa`, `savings`, plus any unique custom type) appears exactly **once** and can be tapped/selected normally.
4. Open **Transactions** → **Add Transaction** and confirm the **Expense Nature** chips also appear once each without duplicates.



---

## 2026-12-07 — Phase 9B, Milestone 9B.3 Frontend Compatibility Check (1:1 Service-Backed AI Write Actions & Universal Draft Envelope)

### What Was Changed

- Backend-only AI write/action parity upgrade: ripped out all raw Supabase queries from `AiChatRepository`, routed all 51 write/action tools strictly through the 15 real NestJS domain Services under 100% universal confirmation drafts (`Rule F17`), preserved full legacy flat field compatibility for existing `TransactionDraftCard` and `AccountDraftCard`, and fixed all 3 emulator screenshot issues (Personal view default matching Dashboard, GBP simulation adapter, and anti-ghost-confirm guard).
- Ticked off **Milestone 9B.3** `[x]` in `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md` and re-verified full frontend TypeScript, Jest, and ESLint gates.

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
```

### Verification Result

- `npx tsc --noEmit`: **0 errors**.
- Jest: **10/10 suites, 33/33 tests passed**.
- `expo lint`: **0 errors** (3 pre-existing warnings).

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev` in `finance-app-backend`) and launch **Cadence** on `Pixel_10_Pro` or your phone.
2. Open **AI Assistant** and ask `"What is my Safe to Spend today?"` — verify the Personal Safe to Spend figure matches your **Dashboard** to the exact penny (`+£2,649.00` instead of Household `£4,149.00`).
3. Ask `"Simulate buying a £1,200 sofa over 12 months at 0%"` — verify it returns projected GBP (`£`) cash/debt deltas directly on Turn 1 without ghost `"tap Confirm below"` text and without mutating real data.
4. *(The Universal Editable Draft Card for budgets/debts/goals/deletes, `nextSteps` pills, fixed `AppAiChatModal`, Settings AI Provider Priority Order, and live auto-refresh ship right next in **Milestone 9B.4**.)*



---

## 2026-12-07 — Phase 9B, Milestone 9B.4: Unified Modular Frontend Copilot (`<500` Lines), Universal Editable Draft Card, Choice/Next-Step Pills, Configurable AI Priority Order in Settings, Live Model Picker Buttons & Auto-Refresh (Completes 100% of Phase 9B!)

### What Was Changed

- **Active Section 4.2 Model Catalog & Typed AI Client:**
  - Upgraded `/Users/eduardobrito/Desktop/finance-app/src/ai/types/ai.ts` removing all deprecated models (`gemma3:1b`, `gpt-4.1*`, `gpt-4o-mini`, `gemini-2.5-*`, `gemini-3.1-flash-lite`) and adding the active Section 4.2 catalog (`Auto (My Order)`, 4 OpenAI GA, 4 Gemini GA, 4 Mac Local Ollama) plus full types (`AiActionDraft`, `AiConfirmedActionReceipt`, `AiChoiceOption`, `AiModelsDiscoveryResponse`, `AI_PROVIDER_ORDER_PRESETS`) with zero emojis.
  - Upgraded `/Users/eduardobrito/Desktop/finance-app/src/ai/services/aiChat.ts` with `getModels()` (`GET /ai/models`), typed `chat()` forwarding `providerOrder`, and typed `confirmAction()`.
- **Persistent AI Settings & Live App Refresh Bus:**
  - Extended `/Users/eduardobrito/Desktop/finance-app/src/store/useSettingsStore.ts` to persist `aiProviderOrder` (default `['openai', 'gemini', 'ollama']`) and `selectedAiModelId` (default `'auto'`) in `SecureStore`, with `setAiProviderOrder()`, `moveAiProvider(index, 'up' | 'down')`, and `setSelectedAiModelId()`.
  - Created `/Users/eduardobrito/Desktop/finance-app/src/store/useFinanceRefreshStore.ts` (`triggerRefresh(domain?)`) and subscribed `DashboardScreen.tsx` to `refreshVersion` so confirming any AI draft immediately reloads Dashboard balances and Safe-to-Spend.
- **Modular AI Copilot UI (`<500` Lines Per File, Zero Emojis, GBP `£`):**
  - Created `/Users/eduardobrito/Desktop/finance-app/src/ai/components/ModelSelectorBar.tsx` (live `GET /ai/models` tappable buttons with availability indicator dots).
  - Created `/Users/eduardobrito/Desktop/finance-app/src/ai/components/UniversalActionDraftCard.tsx` (handles all 51 backend actions — budgets, debts, savings, bills, calendar, categories, scenarios, alerts, updates, and red-accent `ShieldAlert` destructive delete/convert confirmations with dynamic inline Edit/Done form).
  - Created `/Users/eduardobrito/Desktop/finance-app/src/ai/components/ActionReceiptCard.tsx` (unified green confirmation receipt for every confirmed action, permanently fixing the broken receipt display).
  - Created `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AiMessageBubble.tsx` and `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AiChatThread.tsx` (single shared chat core rendering drafts, receipts, clickable `choices[]`, clickable `nextSteps[]`, `providerUsed · modelUsed` attribution, starter prompts, and clean NestJS error messages).
  - Created `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AiRoutingSettingsCard.tsx` and mounted it in `SettingsScreen.tsx` (one-tap presets `OpenAI First`, `Local First (Mac On)`, `Gemini First` + custom Up/Down priority controls + live backend provider readiness badges).
  - Upgraded `TransactionDraftCard.tsx` (Date, Type badge, 3-way Privacy Scope `Household | Shared | Private`, native `Alert.alert`, zero emojis) and `AccountDraftCard.tsx` (Joint 50/50 switch, native `Alert.alert`, zero emojis).
  - Refactored `AiChatScreen.tsx` (`777 → 97` lines) and `AppAiChatModal.tsx` (`704 → 104` lines) onto the shared `<AiChatThread />` so drafts, choices, next-steps, model buttons, and receipts work 100% identically in both the AI tab and the Dashboard/floating modal.
  - Cleaned the AI tab header title in `AppNavigator.tsx` (`"AI Assistant"`, zero emoji).
- Updated `src/tests/useSettingsStore.spec.ts`, added `src/tests/aiFrontend.spec.ts` (including a permanent `<500` line guard on every `.tsx` file under `src/ai/`), and ticked off **Milestone 9B.4** `[x]` in `DOCS/PRD.md`.

### Why It Was Changed

- Completes **100% of Part B2 — Phase 9B**, fixing every frontend AI gap (broken `AppAiChatModal` dropping drafts/choices, missing universal draft card for budgets/debts/deletes, broken confirmation receipts, outdated model list, unconfigurable provider fallback order, and stale Dashboard after AI actions).

### Files Created

- `/Users/eduardobrito/Desktop/finance-app/src/store/useFinanceRefreshStore.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/ModelSelectorBar.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/UniversalActionDraftCard.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/ActionReceiptCard.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AiMessageBubble.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AiChatThread.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AiRoutingSettingsCard.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/aiFrontend.spec.ts`

### Files Modified

- `/Users/eduardobrito/Desktop/finance-app/src/ai/types/ai.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/services/aiChat.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/store/useSettingsStore.ts`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/TransactionDraftCard.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AccountDraftCard.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/screens/AiChatScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/ai/components/AppAiChatModal.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/settings/SettingsScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/screens/dashboard/DashboardScreen.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/navigation/AppNavigator.tsx`
- `/Users/eduardobrito/Desktop/finance-app/src/tests/useSettingsStore.spec.ts`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/PRD.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/frontend-completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app/DOCS/completed-tasks.md`
- `/Users/eduardobrito/Desktop/finance-app-backend/DOCS/backend-completed-tasks.md`

### Tests Run

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx tsc --noEmit && npm test && npm run lint
npx expo export --platform android --output-dir /tmp/cadence-android-check && rm -rf /tmp/cadence-android-check
cd /Users/eduardobrito/Desktop/finance-app-backend && npm test
```

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **11/11 suites, 38/38 tests passed** (including `<500`-line guard across every `.tsx` file in `src/ai/`).
- Frontend ESLint (`expo lint`): **0 errors** (0 warnings in all `src/ai/` files; only 2 pre-existing repo warnings left).
- Full Android Metro Export: **2816 modules bundled cleanly** (`assets/icon.png` resolved, zero bundler errors).
- Backend Jest regression: **41/41 suites, 288/288 tests passed**.

### How to Test This in the Frontend

1. Start the NestJS backend (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro or `npm run start` in `finance-app`) on `Pixel_10_Pro` or your phone.
2. **Test Settings AI Provider Priority Order:**
   - Tap the **Settings** cog icon from the Dashboard header.
   - Scroll to the new **AI Provider Priority** card: verify default order is `1. OpenAI Cloud -> 2. Google Gemini -> 3. Local Ollama (Mac)` with live status badges (`Ready` / `Online` / `Offline`).
   - Tap **Local First (Mac On)** or use the **Up / Down** arrows to reorder, close Settings, reopen Settings (or restart the app), and confirm your chosen order persists. Switch back to **OpenAI First** if desired.
3. **Test Model Picker Buttons & Full-Parity Drafts in AI Assistant Tab:**
   - Open the **AI Assistant** tab and scroll the top **Model Selector Bar** (`Auto (My Order)`, `GPT-5.4 Mini`, `Gemini 3.8 Flash`, `Ollama Gemma 4 E4B`, plus any live-discovered Mac Ollama tags). Tap a model chip to talk directly to that model or stay on `Auto (My Order)`.
   - Tap the starter pill **"Safe to Spend today"** — verify it matches your Dashboard Personal Safe to Spend (`+£2,649.00`) and displays the model name under the message plus clickable **next-step pills**.
   - Type `"Create a budget"` (missing details) — verify the AI asks calmly and shows clickable **choice buttons** for your real categories instead of guessing.
   - Tap a category and give an amount (e.g. `"£300 for December 2026"`) — verify **`UniversalActionDraftCard`** renders with **Cancel / Edit / Confirm** buttons! Tap **Edit** to tweak the amount, tap **Confirm**, and verify a green **`ActionReceiptCard`** appears with contextual **next-step pills**!
   - Now ask `"Delete that budget"` — verify a **red-accent destructive confirmation card** (`Confirm Destructive Action` / `Confirm Delete`) appears before anything is deleted; tap **Confirm Delete** and verify it removes cleanly.
4. **Test Fixed Dashboard AI Modal & Live Auto-Refresh:**
   - Go back to **Dashboard** and tap the top **AI sparkle icon** (opens `AppAiChatModal`).
   - Ask `"Add a £10 coffee expense from HSBC"` — verify `TransactionDraftCard` now renders cleanly inside the modal (previously missing!), tap **Confirm**, close the modal, and confirm your **Dashboard** balance & Safe-to-Spend automatically refreshed without needing to pull-to-refresh! (Delete the test expense afterward via chat or Transactions.)

### Notes / Limitations

- **100% of Part B2 — Phase 9B (Milestones 9B.1–9B.4) is now complete!**
- Next roadmap milestone starts **Part C (Modular Frontend Integration)** — **Phase 10, Milestone 10.1**: Modular `DashboardScreen.tsx` (`<500` lines) with `SafeToSpendHeroCard`, `ResilienceSummaryRow`, `CoupleLedgerCard`, `CalmAlertsBanner`, and Personal ⇄ Household switcher!


---

## 2026-12-07 — Migrate All User AI & UI Preferences from Local Storage to Supabase (`public.profiles`)

### What Was Changed

- **Zero Local Storage for User Settings:**
  - Completely removed `expo-secure-store` from `src/store/useSettingsStore.ts`. (Only `useAuthStore.ts` retains `SecureStore` strictly for the Supabase Auth JWT session token required to authenticate on app restart.)
  - Updated `src/services/user/user.ts` with full `UserProfileResponse` and `ProfilePayload` typings for `show_ai_insights`, `ai_provider_order`, `selected_ai_model_id`, and `theme_mode`.
  - Refactored `src/store/useSettingsStore.ts` so `loadSettings()` hydrates directly from Supabase `GET /user/profile` (`public.profiles`), and `setAiInsights()`, `setAiProviderOrder()`, `moveAiProvider()`, and `setSelectedAiModelId()` optimistically update and persist immediately to Supabase `PUT /user/profile` (with automatic state rollback + `Alert.alert` on error).
  - Updated `src/store/useThemeStore.ts` so `toggleTheme()` persists `theme_mode` (`'light' | 'dark'`) to Supabase `PUT /user/profile` when signed in (with rollback on error), and hydrates from `public.profiles.theme_mode` on login.
  - Updated `App.tsx` to hydrate settings from Supabase once auth session resolves and call `resetSettings()` on sign-out, and wired `SettingsScreen.tsx` to hydrate the store whenever profile settings refresh.
- **Automated Regression Protection:**
  - Rewrote `src/tests/useSettingsStore.spec.ts` and `src/tests/useThemeStore.spec.ts` against `UserService` (`GET/PUT /user/profile`), including rollback coverage.
  - Added a permanent static guard in `src/tests/aiFrontend.spec.ts` forbidding `expo-secure-store`, `SecureStore`, `AsyncStorage`, or `localStorage` in `useSettingsStore.ts` and `useThemeStore.ts`.

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **11/11 suites passed (43/43 tests)**.
- Frontend ESLint (`npx expo lint`): **0 errors**.
- Android Metro Export: **2,816 modules bundled cleanly**.
- Backend Jest + ESLint + `nest build` + **6/6 live Supabase Cloud HTTP checks** against `GET/PUT /user/profile` all passed.

### How to Test This in the Frontend

1. Run the NestJS backend (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro).
2. Open **Settings**, toggle **Smart AI Insights**, and change **AI Provider Priority** (e.g., tap **Local First** or move providers Up/Down).
3. Tap the Dashboard **Dark Mode** toggle and select a model chip inside **AI Assistant**.
4. Check your row in **Supabase Dashboard → Table Editor → `public.profiles`**: verify `show_ai_insights`, `ai_provider_order`, `selected_ai_model_id`, and `theme_mode` updated immediately in Postgres.
5. Sign out and sign back in (or completely reload the app) and verify every toggle, provider order, selected model, and theme loads back identically from Supabase.


---

## 2026-12-07 — Harmonize Green (`choices`) & Grey (`nextSteps`) AI Chat Pills Without Duplicates

### What Was Changed

- Added pure client-side deduplication helper `src/ai/utils/pillDedupe.ts` (`dedupeChatPills`) mirroring the backend mapper: keeps green direct-answer `choices` pills and grey secondary `nextSteps` pills working cleanly side-by-side while removing exact or prefix-paraphrased duplicates (e.g., `"HSBC Main"` vs `"Use HSBC Main"`) and hiding competing grey pills while a confirmation draft card is pending.
- Updated `src/ai/components/AiMessageBubble.tsx` to render deduplicated green `choices` and grey `nextSteps`.
- Added unit tests in `src/tests/aiFrontend.spec.ts` covering duplicate account removal, complementary amount + alternative preservation, and pending draft suppression.

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **11/11 suites passed (44/44 tests)** (all `.tsx` files under `src/ai/` strictly `<500` lines).
- Frontend ESLint (`npx expo lint`): **0 errors**.
- Android Metro Export: **2,817 modules bundled cleanly**.

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and reload **Cadence** (`r` in Metro).
2. Open **AI Assistant** and send `"Log me a coffee"` — confirm only one clean green row of account choices appears (`HSBC Main`, `Lloyds Joint Current`), with zero duplicate grey `"Use HSBC Main"` buttons.
3. Tap **HSBC Main** — verify the green quick-amount pills (`£2.50`, `£3.00`, `£4.00`) appear together with distinct grey alternative/follow-up pills (`Use a different amount`, `Make it a dining out expense`, etc.).
4. Tap an amount — verify the editable draft card appears cleanly without competing grey pills below it until you confirm.


---

## 2026-12-07 — Phase 9B, Milestone 9B.4 100% Closure (Full-Parity `TransactionDraftCard` & 8-Screen Live AI Auto-Refresh)

### What Was Changed

- **Full-Parity Modular `TransactionDraftCard` (`<500` Lines):**
  - Created `src/ai/components/TransactionDraftEditFields.tsx` (381 lines) and refactored `src/ai/components/TransactionDraftCard.tsx` (416 lines) to display and edit **Type (`Expense | Income | Transfer | Refund`)**, **Amount**, **Description**, **Date**, **Account** (exact UUID chips), **Transfer-To Account** (shown for transfers), **Category** (text + chips), **Paid By** (self + partner when linked), **Responsibility (`Personal | Agreed | Split`)**, **Split (`100% Mine | 50/50 Split`)**, and **3-way Privacy Scope (`Household | Shared | Private`)**, forwarding all fields cleanly on `Confirm`.
- **Full-App Live Auto-Refresh After AI Confirmation:**
  - Created reusable hook `src/hooks/useRefreshOnAiMutation.ts` (19 lines) wrapping `useFinanceRefreshStore`.
  - Wired `useRefreshOnAiMutation` across **all 8 data screens/tabs**: `DashboardScreen`, `TransactionsScreen`, `AnalyticsScreen`, `AccountsTab`, `BudgetsTab`, `CategoriesTab`, `BillsTab`, and `SavingsTab`.
- **Automated Guards:**
  - Added permanent regression guard in `src/tests/aiFrontend.spec.ts` verifying all 8 screens/tabs subscribe to `useRefreshOnAiMutation` and every `.tsx` file under `src/ai/` remains strictly `<500` lines.

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **11/11 suites passed (45/45 tests)**.
- Frontend ESLint (`npx expo lint`): **0 errors**.
- Android Metro Export: **2,819 modules bundled cleanly**.
- Backend Jest (default TZ & `TZ=Europe/London`): **41/41 suites passed (292/292 tests)**; ESLint **0/0**; `nest build` clean.

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and reload **Cadence** (`r` in Metro).
2. **Test Full-Parity Transaction Draft Editing:**
   - Open **AI Assistant** and send `"Log a £20 coffee from HSBC"`.
   - On the `TransactionDraftCard`, tap **Edit** and verify all controls appear: **Type** (`Expense | Income | Transfer | Refund`), **Account** chips, **To Account** (when switching to `Transfer`), **Category** chips, **Date**, **Paid By** (if partner linked), **Responsibility** (`Personal | Agreed | Split`), **Split** (`100% Mine | 50/50 Split`), and **Privacy Scope** (`Household | Shared | Private`).
   - Switch to `Transfer` and confirm **To Account** picker appears; switch back to `Expense`, tap **Done** to see the updated badges in preview mode, and tap **Confirm** (or **Reject**).
3. **Test Full-App Live Auto-Refresh:**
   - Open **Transactions** (or **Money Hub → Budgets / Accounts / Savings** or **Analytics**), open the in-page AI modal, confirm a new expense or budget, close the modal, and verify the visible list/charts refresh immediately without pulling to refresh or changing tabs.


---

## 2026-12-08 — Phase 9B, Milestone 9B.5: Pre-Part-C Audit Bug-Fix & Hardening Pass

### What Was Changed

- **Clean NestJS Error Messages & Chat Hardening:**
  - Fixed `src/services/core/apiClient.ts` to extract `error.response.data.message` (joining `ValidationPipe` arrays) **before** generic `data.error` (`"Bad Request"`).
  - Updated `src/ai/components/AiChatThread.tsx` to display the real backend error message on failed draft confirmation, lock `submitPrompt` synchronously via `isSubmittingRef` against double-tap duplicate sends, use unique counter-suffixed message IDs, include confirmed receipt summaries in chat history, and clear `choices: null` on draft confirm/reject.
- **Draft Card Edit Fidelity (`TransactionDraftCard`, `UniversalActionDraftCard`, `AccountDraftCard`):**
  - Updated `src/ai/components/TransactionDraftEditFields.tsx` (391 lines) & `src/ai/components/TransactionDraftCard.tsx` (439 lines) to use canonical `allocation_mode: "mine" | "equal_split"`, preserve `type: "saving"` drafts, clear `transferToAccountId` when `From Account` matches it, omit stale legacy top-level fields and stale `transfer_to_account_id`/`category_id` on confirm.
  - Updated `src/ai/components/UniversalActionDraftCard.tsx` (450 lines) to clear stale `category_id` when `category_name` is edited on `create_budget`, validate non-numeric edits cleanly, and label `convert_scenario` as **"Confirm Conversion"** (check icon) instead of **"Confirm Delete"** (trash icon).
  - Updated `src/ai/components/AccountDraftCard.tsx` (390 lines) & `src/ai/types/ai.ts` to sync `account_purpose` & `included_in_safe_to_spend` automatically when editing account `Type`.
- **Supabase Preference Race Guards, Cache Isolation & Polish:**
  - Hardened `src/store/useSettingsStore.ts` and `src/store/useThemeStore.ts` with monotonic session-generation and per-field mutation sequence counters (blocking post-logout re-hydration and out-of-order rollbacks) plus clean error alerts on theme failure; disabled preset/Up/Down buttons in `AiRoutingSettingsCard.tsx` while saving.
  - Scoped `src/ai/components/PageAiInsight.tsx` cache by `userId` with `clearPageAiInsightCache()` called on logout and removed all 4 legacy emojis from fallback copy; added defensive string guards in `src/ai/utils/pillDedupe.ts`; synced `<StatusBar>` to `isDarkMode` in `App.tsx`.
- **Tests & PRD:** Expanded `src/tests/api.spec.ts`, `src/tests/useSettingsStore.spec.ts`, `src/tests/useThemeStore.spec.ts`, and `src/tests/aiFrontend.spec.ts`, and ticked **Milestone 9B.5** `[x]` in `DOCS/PRD.md`.

### Verification Result

- Frontend TypeScript (`npx tsc --noEmit`): **0 errors**.
- Frontend Jest: **11/11 suites passed (48/48 tests)** — every `.tsx` file under `src/ai/` strictly `<500` lines.
- Frontend ESLint (`npx expo lint`): **0 errors**.
- Android Metro Export: **2,819 modules bundled cleanly**.
- Backend Jest (default TZ & `TZ=Europe/London`): **41/41 suites (294/294 tests)**, ESLint **0/0**, `nest build` clean, **4/4 live Supabase Cloud smoke checks passed**.

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and reload **Cadence** (`r` in Metro).
2. **Test Edited AI Transaction & Budget Drafts:**
   - In **AI Assistant**, send `"Log a £12 coffee from HSBC"`, tap **Edit**, switch **Account** or **Category** (or toggle **Split → 50/50 Split**), tap **Confirm**, and verify the saved transaction in **Transactions** has your exact edited Account, Category, and Payer.
   - Ask `"Create a £200 Groceries budget for February 2027"`, tap **Edit**, change **Category** to `Dining Out`, tap **Confirm**, and confirm it saves under **Dining Out** (not Groceries).
3. **Test Real Error Messages & Duplicate Budget Guard:**
   - Try creating a duplicate budget for a category that already has one in that month — verify the alert displays the real server explanation (`"You already have a budget for this category in that month..."`) instead of `"Bad Request"`.
4. **Test Account Types & Expense Natures Edit/Delete:**
   - In **Money Hub → Categories**, switch to **Natures** and **Account Types**, create a test entry, edit it, and delete it — verify zero `404` errors.
5. **Test Rapid Taps & Theme Sync:**
   - In **Settings → AI Provider Priority**, tap Up/Down quickly and verify buttons disable briefly while saving so order never jumps back; toggle Dark Mode and confirm the status bar icons adapt cleanly.


---

## 2026-12-08 — Live Supabase UK Couples Demo Seed Verification Record (Eduardo & Monica)

### What Was Changed

- Backend live cloud database (`your-supabase-project-ref`) was cleanly reset and populated via authenticated API calls (`finance-app-backend/test/scripts/seed-couples-demo.mjs`) with rich UK Couples (`£` GBP) data for both **Eduardo** and **Monica** across all 24 domains (preserving both logins, profiles, and linked household untouched).

### How to Test This in the Frontend

1. Restart the NestJS backend (`npm run start:dev`) and reload **Cadence** (`r` in Metro).
2. Log in as **Eduardo** (`primary-member@example.com`): verify Dashboard (`£3,204.27` Personal Safe to Spend, `+£50.00` owed by Monica), Money Hub (7 accounts incl. Lloyds Joint 50/50, budgets, bills, 4 savings goals), Transactions (agreed bills, 50/50 splits, transfer, refund, private gift), Analytics (Nov & Dec trends), and AI Assistant (alerts, debts, 0% promo countdown, emergency fund 6.01 months, 24-month forecast, holiday budget).
3. Log in as **Monica** (`partner-member@example.com`): verify her Personal Safe to Spend (`£1,205.50`), symmetrical Couple Ledger (`-£50.00`), and strict RLS privacy shield (neither partner can view the other's private gift).


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.1: Modular Dashboard Cockpit v2 (<500 Lines)

### What Was Changed

- **Git Branching Workflow Setup:** Created `develop` off `main` and active feature branch `feat/10.1-dashboard-cockpit-v2` off `develop` across both repositories.
- **Typed Domain Services (`finance-app/src/services/`):**
  - Updated `src/services/dashboard/dashboard.ts` with full typed `DashboardSummaryResponse` interfaces and `view` (`personal | household`) + `cycle` (`payday | calendar`) query serialization.
  - Created `src/services/alerts/alerts.ts` (`getAlerts`, `dismissAlert`, `getPreferences`, `updatePreferences`).
  - Created `src/services/settlements/settlements.ts` (`getAll`, `create`, `delete`).
  - Created `src/services/household/household.ts` (`getHousehold`, `getJointTopUp`, `invitePartner`, `acceptInvite`, `cancelInvite`, `unlinkPartner`).
- **Shared Formatters & Cockpit Hook:**
  - Created `src/utils/formatters.ts` (`formatGbp`, `formatShortDateUtc`, `formatMonthYearUtc`, `daysUntilUtcDate`) for consistent UK `£` formatting and UTC-safe dates without UK BST day drift.
  - Created `src/hooks/useDashboardCockpit.ts` with parallel secondary fetches (`Promise.allSettled`), monotonic request-sequence guards (preventing stale Personal/Household view overwrites), optimistic alert dismissal with rollback, and clean error/retry handling.
- **Modular Dashboard Components (`src/components/dashboard/`, every `.tsx` strictly `<500` lines, zero emojis):**
  - `DashboardHeader.tsx` (193 lines) — full first-name greeting (`Hello, Eduardo` from `UserService.getProfile()` fixing legacy `Hello, Edbri...` truncation) + **Personal ⇄ Household** segmented switcher.
  - `SafeToSpendHeroCard.tsx` (424 lines) — status badge (`Healthy | Watch | Risk`), primary `Safe to Spend Today` figure, 4 companion metrics (`Available Cash`, `Committed`, `Before Payday`, `After Payday`), payday countdown bar, ring-fenced savings note, and expandable `"How this is calculated"` derivation rows.
  - `CalmAlertsBanner.tsx` (215 lines) — active calm notices (`action_needed | notice | info`) with expand toggle and 1-tap `Dismiss` wired to `POST /alerts/:id/dismiss`.
  - `ResilienceSummaryRow.tsx` (321 lines) — replaces the removed arbitrary `Budget Health Score (0–100)` with deterministic **Active Debt**, **Emergency Fund (months)**, **Upcoming Milestones / 0% Promo Expiry**, and repeated emergency-withdrawal notice.
  - `CoupleLedgerCard.tsx` (163 lines) + `SettleUpModal.tsx` (467 lines) — symmetrical partner ledger with `"Settle Up"` modal wired to `POST /settlements` (direction switcher, pre-filled amount, optional payer/recipient bank account pickers, inline validation, and live refresh).
  - `JointTopUpCard.tsx` (183 lines) — shows joint account balance, monthly joint bills, and recommended partner top-up split when joint accounts exist.
  - `DashboardActivitySection.tsx` (342 lines) — zero-emoji Upcoming Bills carousel, tappable Smart Insights cards (opening AI chat), and type-aware Recent Transactions (`income`, `expense`, `transfer`, `refund`, `settlement`).
- **Refactored Screen (`src/screens/dashboard/DashboardScreen.tsx`, 638 → 299 lines):** Clean composition shell with Error + Retry screen, pull-to-refresh, `useFocusEffect`, and `useRefreshOnAiMutation`.
- **Tests & Verification:**
  - Added `src/tests/dashboardV2.spec.ts` (service contracts, GBP/UTC formatters, `<500`-line cap, zero emojis, zero `Budget Health Score`, `useRefreshOnAiMutation`, error/retry state).
  - Frontend: `npx tsc --noEmit` (0 errors), Jest **12/12 suites (54/54 tests)**, `npx expo lint` (0 errors), Android Metro **2,832 modules**.
  - Backend regression: **41/41 suites (295/295 tests)** + **8/8 live Cloud HTTP contract checks** against Eduardo's seeded Supabase Cloud data.

### How to Test This in the Frontend (Human User Guide)

1. Ensure the backend is running (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro on your Android emulator/phone).
2. **Check Greeting & Header:** Confirm the header displays your full name (`Hello, Eduardo` or `Hello, Monica`) instead of a truncated 5-letter email prefix, with zero emojis anywhere on the Dashboard.
3. **Test Personal ⇄ Household Switcher:**
   - Start in **Personal** view: verify `Safe to Spend Today` shows `£3,204.27` alongside `Available Cash` (`£4,560.70`), `Committed` (`£1,106.43`), `Before Payday` (`£3,454.27`), and `After Payday` (`£6,654.27`).
   - Tap **"How this is calculated"** inside the hero card and verify the 11 step-by-step calculation rows expand and collapse cleanly.
   - Switch to **Household** view: verify `Household Safe to Spend` updates smoothly to `£4,118.27` and switches back to `Personal` without flickering or stale data.
4. **Test Calm Notices & Dismiss:**
   - Scroll to **Calm Notices**: verify the top 3 active notices show with a `"Show all 8 notices"` toggle.
   - Tap the `X` dismiss button on one notice and verify it disappears immediately and stays dismissed after pulling down to refresh.
5. **Test Financial Resilience (No Budget Health Score):**
   - Scroll to **Financial Resilience** and confirm the old `Budget Health Score (0–100)` is gone, replaced by **Active Debt** (`£3,558.00`), **Emergency Fund** (`6.0 mo`), and the **0% Promo Expiry** card (`Barclaycard`).
6. **Test Couple Ledger & Settle Up Modal:**
   - On the **Couple Ledger** card (`Monica owes you £50.00`), tap **Settle Up**.
   - Verify the modal defaults to `Monica paid me` with `50.00` pre-filled; try changing to a partial settlement (e.g., `10.00`) or leaving `Ledger only` selected, add a note, and tap **Confirm Settlement**. Confirm the Couple Ledger updates immediately to `£40.00`!
7. **Test Joint Account Top-Up, Insights & AI Auto-Refresh:**
   - Check the **Joint Account Top-Up** card shows `Lloyds Joint Current` balance (`£1,345.00`) and coverage status.
   - Tap a **Smart Insight** card to open the AI modal with that prompt, or confirm a test transaction in **AI Assistant**, return to Dashboard, and verify the figures refresh automatically without manual pull-to-refresh.
8. **Test Error & Retry State:**
   - Temporarily turn off the backend (or airplane mode) on a cold reload and verify the screen shows `"Couldn't load your dashboard"` with a working **Try Again** button instead of spinning forever.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.2: Modular SettingsScreen (<500 Lines), HouseholdService, Payday Cycle & Calm Alert Preferences

### What Was Changed

- **Branching:** Created `feat/10.2-settings-household-alerts` off `develop` across both repositories.
- **Navigation Header Fix (`src/navigation/AppNavigator.tsx`):** Fixed the legacy `"Settings Cog ⚙️"` stack title to clean `"Settings"` and removed the redundant in-body `"Settings"` heading inside `SettingsScreen.tsx`.
- **Modular Settings Components (`src/components/settings/`, every `.tsx` strictly `<500` lines, zero emojis, zero `supabase.from()`):**
  - `PaydaySettingsCard.tsx` (373 lines) — configures Payday Day (`1–31`), Minimum Safe Buffer (`£`), **Weekend & UK Bank Holiday Shift** (`previous_working_day`, `next_working_day`, `none`), and **Reporting Cycle Mode** (`Payday to Payday` vs `Calendar Month`) via `PUT /user/profile`, triggering `useFinanceRefreshStore` on save.
  - `AlertPreferencesCard.tsx` (329 lines) — wired to `GET/PUT /alerts/preferences` with selectable `90d / 60d / 30d / 7d` 0% promo expiry notice chips (enforcing at least one selected), upcoming bill reminder days (`0–60`), low balance threshold (`£`), and 4 calm notification switches (`Overdraft Risk`, `Loan Completion`, `Missed Savings`, `Annual Expenses`), triggering `useFinanceRefreshStore` on save.
  - `HouseholdSettingsCard.tsx` (391 lines) — eliminated all 7 direct `supabase.from("profile_shares" | "profiles")` queries (`Rule 8`), replacing them 100% with `HouseholdService` (`getHousehold`, `invitePartner`, `acceptInvite`, `cancelInvite`, `unlinkPartner`), including a new Cancel action on pending sent invites and live refresh on accept/unlink.
  - `SecuritySettingsCard.tsx` (120 lines) — isolated password update card with length (`>= 6`) and confirmation validation.
- **Refactored Screen (`src/screens/settings/SettingsScreen.tsx`, 629 → 279 lines):** Clean composition shell with parallel `Promise.allSettled` loading (`UserService.getProfile`, `HouseholdService.getHousehold`, `AlertsService.getPreferences`), pull-to-refresh, inline retry notice on load errors, and zero legacy emojis.
- **Tests & Verification:**
  - Added `src/tests/settingsV2.spec.ts` verifying profile & alert-preference DTO contracts plus permanent `<500`-line, zero-`supabase.from()`, zero-emoji, and clean-header guards.
  - Frontend: `npx tsc --noEmit` (0 errors), Jest **13/13 suites (57/57 tests)**, `npx expo lint` (0 errors), Android Metro **2,836 modules**.
  - Backend: **41/41 suites (295/295 tests)** + **5/5 live Supabase Cloud round-trip HTTP checks** (`GET/PUT /user/profile`, `GET/PUT /alerts/preferences`, `GET /household`).

### How to Test This in the Frontend (Human User Guide)

1. Ensure the backend is running (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro).
2. Tap the **Settings** gear icon in the top-right corner of the Dashboard:
   - **Check Header & Copy:** Verify the navigation bar says cleanly **`Settings`** (not `"Settings Cog ⚙️"`), there is no duplicate `"Settings"` heading below it, and there are **zero emojis** anywhere on the screen.
3. **Test Payday & Reporting Cycle Settings:**
   - Scroll to **Payday & Reporting Cycle**: confirm your current live settings load (`Payday Day: 25`, `Minimum Safe Buffer: 250`, `Payday to Payday`, `Previous working day`).
   - Change **Reporting Cycle Mode** to **Calendar Month** (or switch weekend shift to **Next working day**), tap **Save Payday Settings**, confirm the `"Payday settings saved"` alert, navigate back to **Dashboard**, and confirm it refreshes cleanly; then change it back and save again.
4. **Test Calm Alert Preferences (`90/60/30/7`-day Promo Notices):**
   - Scroll to **Calm Alert Preferences**: verify `[90 days, 60 days, 30 days, 7 days]` are highlighted, `Upcoming Bill Reminder` shows `14`, and `Low Balance Warning Threshold` shows `250`.
   - Try tapping all 4 promo chips off — verify the app blocks removing the last threshold with `"Keep at least one 0% promo expiry reminder selected."`.
   - Toggle one switch (e.g., `Annual & Irregular Expenses`) or adjust bill notice days, tap **Save Alert Preferences**, pull down to refresh Settings, and confirm your change persisted in Supabase Cloud.
5. **Test Partner Household Sharing (`HouseholdService`):**
   - Scroll to **Partner Household Sharing**: as Eduardo, confirm it cleanly displays **Linked Partner Account — Monica** (`partner-member@example.com`) without any green circle or people emojis.
   - *(Optional, on a non-linked test account)* Verify sending an invite shows it under **Pending Sent Invitations** with a **Cancel** button, and receiving an invite shows **Accept** / **Decline**.
6. **Test Security & Pull-to-Refresh:**
   - Under **Security**, enter a short password like `123` and tap **Update Password** to verify friendly inline validation (`"Your new password must be at least 6 characters long."`).
   - Pull down at the top of Settings to confirm smooth refresh across Profile, Alert Preferences, and Household status.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.3: Upgrade `AccountsTab.tsx` & `CategoriesTab.tsx`

### What Was Changed

- **Branching:** Created `feat/10.3-accounts-categories-v2` off `develop` across both repositories.
- **Full-Stack Category Classification Defaults (Backend + Migration):**
  - Added idempotent SQL migration `finance-app-backend/supabase/migrations/20261208140000_category_classification_defaults.sql` adding `default_expense_kind` (`'fixed' | 'variable'`) and `default_priority` (`'essential' | 'discretionary'`) to `public.categories`.
  - Updated `CreateCategoryDto`, `UpdateCategoryDto`, `CategoriesMapper` (also removing non-existent `color` column), and `dto-mappers-batch1.spec.ts`.
- **Typed Frontend Services & Shared Helpers:**
  - Upgraded `src/services/accounts/accounts.ts` (`AccountPurpose`, `AccountInstitution`, `AccountRecord`, full `AccountPayload`) and `src/services/categories/categories.ts` (`CategoryType`, `CategoryExpenseKind`, `CategoryPriority`, `CategoryRecord`).
  - Added `src/utils/accountMetrics.ts` mirroring backend Safe-to-Spend eligibility to compute **Liquid Spendable** vs **Total Net Worth** & **Protected** balances cleanly in integer pence.
  - Added reusable `src/components/ui/ChipOptionGroup.tsx` (86 lines).
- **Upgraded `AccountsTab.tsx` (383 lines) & `AccountFormModal.tsx` (461 lines) — zero emojis:**
  - Added **Liquid Spendable vs Total Net Worth** summary cards header at top.
  - Enhanced account rows with purpose icons, UK institution badges (`HSBC`, `Chase`, `Revolut`, `Lloyds`, `Monzo`, `Other`), **`Joint 50/50`** badge, **`Safe to Spend` / `Protected`** badge, and credit/overdraft limit subtitles.
  - Upgraded create/edit modal with Account Purpose selector (`Spending`, `Savings`, `Emergency Fund`, `Credit Card`, `Investment`), Institution selector, Safe-to-Spend switch (automatically locked off for `Credit Card`), Joint `50/50` switch, Credit Limit / Overdraft Limit (`£` → integer pence), and `useFinanceRefreshStore` trigger.
- **Upgraded `CategoriesTab.tsx` (479 lines) & `CategoryItemModal.tsx` (413 lines) — zero emojis:**
  - Fixed legacy `...radius` style spread bug on the 3 sub-toggle buttons (`borderRadius: radius.sm`).
  - Added **Income / Expense** category type toggle (plus `All | Expense | Income` filter pills) and **Fixed / Variable** + **Essential / Discretionary** default selectors for expense categories.
  - Added **Shared by Partner** read-only section (badged `Partner`) showing partner-owned categories, expense natures, and account types visible via RLS instead of filtering them out.
- **Tests & Verification:**
  - Added `src/tests/accountsAndCategories.spec.ts` covering service payloads, Liquid Spendable vs Net Worth calculations, `<500`-line cap, zero emojis, zero `...radius` spread, and `useRefreshOnAiMutation`.
  - Frontend: `npx tsc --noEmit` (0 errors), Jest **14/14 suites (61/61 tests)**, `npx expo lint` (0 errors), Android Metro **2,840 modules**.
  - Backend: **41/41 suites (295/295 tests)**, ESLint 0/0, `nest build` clean, **4/4 live Cloud contract checks**.

### How to Test This in the Frontend (Human User Guide)

1. **Apply the 5-line SQL migration first** in Supabase Dashboard → SQL Editor (file: `finance-app-backend/supabase/migrations/20261208140000_category_classification_defaults.sql`):
   ```sql
   ALTER TABLE public.categories
     ADD COLUMN IF NOT EXISTS default_expense_kind TEXT NOT NULL DEFAULT 'variable'
       CHECK (default_expense_kind IN ('fixed', 'variable')),
     ADD COLUMN IF NOT EXISTS default_priority TEXT NOT NULL DEFAULT 'discretionary'
       CHECK (default_priority IN ('essential', 'discretionary'));
   ```
2. Restart the NestJS backend (`npm run start:dev`) and reload **Cadence** (`r` in Metro).
3. **Test `Money Hub → Accounts`:**
   - Confirm the top header displays **Liquid Spendable** alongside **Total Net Worth** (showing `Marcus Emergency Fund` & `Barclaycard 0% Promo` ring-fenced from spendable cash).
   - Verify your 5 accounts show clean purpose icons, institution badges (`HSBC`, `Chase`, `Lloyds`), **`Joint 50/50`** on `Lloyds Joint Bills`, and **`Protected`** on `Marcus Emergency Fund` and `Barclaycard 0% Promo` — with zero emojis.
   - Tap `+ Account` (or tap an existing account): test switching **Account Purpose** (`Credit Card` locks **Include in Safe to Spend** off and shows **Credit Limit (£)**; `Spending` shows **Agreed Overdraft Limit (£)**), select a UK institution, toggle **Joint Account (50/50)**, save, and confirm both Money Hub and Dashboard update automatically.
4. **Test `Money Hub → Categories`:**
   - Switch between **Categories**, **Natures**, and **Account Types** and confirm clean rounded sub-toggle styling (no `...radius` warning/glitch) and zero emojis.
   - Test the **`All | Expense | Income`** filter pills.
   - Tap `+ Category`, choose **Income**, create e.g. `"Side Hustle"`, tap it again to confirm it stays **Income** (no longer overwritten to `expense`).
   - Tap an **Expense** category (e.g. `Council Tax` or `Groceries`), set **Fixed / Essential** or **Variable / Essential**, save, and confirm its subtitle badge updates (`Fixed • Essential`) and persists across pull-to-refresh.
   - *(With a partner-created category)* Sign in as **Monica**, add a category, then view **Categories** as **Eduardo** to confirm it appears cleanly under **Shared by Partner** with a read-only `Partner` badge.


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.4: Upgrade `BudgetsTab.tsx` With Month/Year Switcher, Duplicate Prevention, Shared Budgets & Holiday Override Planner

### What Was Changed

- **Branching:** Created `feat/10.4-budgets-holiday-planner` off `develop` across both repositories.
- **Typed Frontend Services & Helpers (`finance-app`):**
  - Upgraded `src/services/budgets/budgets.ts` to serialize `month` & `year` on `GET /budgets` and send `is_shared` & `expense_kind` on create/update.
  - Created `src/services/budgets/temporaryBudgets.ts` wired to `GET/POST/PUT/DELETE /temporary-budgets` and `GET /temporary-budgets/:id/affordability`.
  - Created `src/utils/budgetMetrics.ts` (safe `stepMonthYear` Dec↔Jan rollovers, refund-netted integer-pence `calculateBudgetUsage` excluding transfers/settlements, and `summarizeBudgetsTotals`) and `src/utils/holidayPlanForm.ts` (holiday plan form initialization, UK presets, and validation).
- **Modular Budgets & Holiday Planner Components (every `.tsx` strictly `<500` lines, zero emojis):**
  - `BudgetsTab.tsx` (364 lines) — top **Monthly Budgets | Holiday Plans** switcher, stale-request sequence protection on rapid month stepping, error/retry banner, `useFocusEffect`, and `useRefreshOnAiMutation`.
  - `MonthlyBudgetsControls.tsx` (192 lines) — `< December 2026 >` Month/Year switcher (`Current` badge), `All | Personal | Shared` scope filter pills, and **Unified Allocation** summary progress bar.
  - `BudgetCardItem.tsx` (171 lines) — clear Month/Year (`Dec 2026`), `Shared | Personal`, and `Fixed | Variable` badges, refund-netted spent/limit/remaining figures, and status indicator (`On Track | Near Limit | Over Budget`).
  - `BudgetFormModal.tsx` (417 lines) — target month header pill, category duplicate guard filtering out categories already budgeted in the selected month, auto-defaulting `Fixed | Variable` from category `default_expense_kind`, `Personal | Shared Household` scope toggle, inline `409 Conflict` server error display, and `useFinanceRefreshStore` trigger.
  - `HolidayPlansSection.tsx` (420 lines) — displays temporary/holiday monthly plans with live affordability (`Safe Holiday Budget`, `Planned Holiday Spend`, `Headroom Left`, `Savings + Buffer Kept`), expandable `"How this is calculated"` breakdown, and explicit `"standard monthly budgets stay unchanged"` reassurance.
  - `HolidayPlanModal.tsx` (470 lines) + `HolidayPlanItemRow.tsx` (238 lines) — full creator/editor/deleter for dated holiday & temporary override plans with 1-tap UK presets (`Groceries (away)`, `Fuel (reduced)`, `Airport Parking`, `Travel & Flights`, `Accommodation`, `Car Rental`, `Holiday Spending`, `Bills While Away`), `Replaces standard category` toggle + category picker, savings/buffer inputs, and optional income/fixed overrides.
- **Tests & Verification:**
  - Added `src/tests/budgetsAndHoliday.spec.ts` covering `BudgetsService`, `TemporaryBudgetsService`, month rollovers, refund netting, `<500`-line cap, zero emojis, `month`/`year` query wiring, and `useRefreshOnAiMutation`.
  - Frontend: `npx tsc --noEmit` (0 errors), Jest **15/15 suites (65/65 tests)**, `npx expo lint` (0 errors), Android Metro **2,849 modules**.
  - Backend: **41/41 suites (295/295 tests)** + **4/4 live Cloud contract checks** (`GET /budgets?month=12&year=2026`, `GET /budgets?month=11&year=2026`, `GET /temporary-budgets`, `GET /temporary-budgets/:id/affordability`).

### How to Test This in the Frontend (Human User Guide)

1. Start the backend (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro).
2. Open **Money Hub → Budgets**:
   - **Test Month / Year Switcher & Duplicate Fix:** Confirm the switcher starts on **December 2026 (`Current`)** showing only December's 5 budgets (each badged **`Dec 2026`**) — not November's mixed in. Tap **`<`** to step to **November 2026** and verify November's separate 5 budgets and November spending load cleanly, then step back to December.
   - **Test Unified Allocation & Scope Filters:** Check the **Unified Allocation** progress bar at the top, then tap **`Personal`** and **`Shared`** filter pills to verify the list and unified progress bar update immediately.
   - **Test Create/Edit Budget & Duplicate Prevention:** Tap **`+ Budget`** for December 2026 — confirm categories that already have a December budget are excluded from the picker (and editing any existing card lets you toggle **`Personal` vs `Shared Household`** and **`Fixed` vs `Variable`** without emojis).
3. **Test Holiday / Override Planner:**
   - Tap **`Holiday Plans (1)`** at the top of Budgets.
   - Verify **`December Festive & Family Break`** displays with **`Affordable`**, **`Safe Holiday Budget £1,628.00`**, **`Planned Holiday Spend £225.00`**, and **`Headroom Left £1,403.00`**.
   - Tap **"How this is calculated"** to expand all 11 step-by-step affordability breakdown rows.
   - Tap **`+ Holiday Plan`** (or **Edit** on the existing plan), tap a quick UK preset chip like **`+ Airport Parking`** or **`+ Car Rental`**, enter a `£` amount, save, and confirm the live affordability card recalculates immediately while your **Monthly Budgets** tab stays 100% unchanged!


---

## 2026-12-08 — Part C, Phase 10, Milestone 10.5: Upgrade `SavingsTab.tsx` With Emergency Fund Coverage & Resilience Breakdown *(Completes Phase 10 — 5/5 Milestones)*

### What Was Changed

- **Branching:** Created `feat/10.5-savings-resilience-ui` off `develop` across both repositories.
- **Typed Service & Pure Helpers (`finance-app`):**
  - Upgraded `src/services/savings/savings.ts` wiring `GET /savings/resilience?view=personal|household`, `GET /savings/:id/contributions`, `POST /savings/:id/contribute`, and `POST /savings/:id/withdraw` alongside full typed CRUD payloads (`goal_type`, `priority`, `monthly_contribution`, `target_date`, `is_protected`, `is_shared`, `linked_account_id`).
  - Created `src/utils/savingsMetrics.ts` with goal types (`Emergency Fund`, `Holiday`, `Vehicle`, `Annual MOT`, `Christmas`, `House Deposit`, `General`, `Custom`), priority levels (`P1`–`P5`), withdrawal reasons (`goal_transfer`, `emergency_use`, `ordinary_spending_cover`), nullish-safe `computeGoalProgress`, and form state/validation helpers.
- **Modular Savings Components (every `.tsx` strictly `<500` lines, zero emojis, zero `autoColor` red progress bars):**
  - `SavingsTab.tsx` (296 lines) — Personal ⇄ Household resilience view toggle, error/retry banner, stale-request protection, `useFocusEffect`, and `useRefreshOnAiMutation`.
  - `SavingsResilienceCard.tsx` (338 lines) — **Emergency Fund Coverage (months)** headline card (`3-month` & `6-month` target status vs essential monthly costs), **Protected vs Allocated vs Unallocated** 3-bucket savings partition, **Monthly Savings Pace** (`Planned` vs `Actual Net`), and calm **Repeated Emergency Fund Withdrawals** warning banner.
  - `SavingGoalCard.tsx` (406 lines) — positive non-danger progress bar (`color={achieved ? colors.success : goal.color || colors.primary}` — fixing the legacy red bar at ≥90%), goal type / `Protected` / `Shared` / `P1–P5` / `£/mo` badges, estimated months to target, **Contribute** & **Withdraw** buttons, and collapsible lazy-loaded **Recent Transfers** history (`GET /savings/:id/contributions`).
  - `SavingGoalModal.tsx` (489 lines) — full create/edit/delete modal with strict nullish guards (`String(goal.target_amount ?? 0)`), Goal Type & Priority pickers, Monthly Target (`£/mo`), Target Date, Linked Account selector, `Protected` & `Shared Household` switches, accent colour swatches, and `useFinanceRefreshStore` trigger.
  - `SavingTransferModal.tsx` (354 lines) — internal-transfer Contribute (`POST /savings/:id/contribute`) & Withdraw (`POST /savings/:id/withdraw`) modal with optional bank account selector, Withdrawal Reason picker (`Planned Goal Use | True Emergency | Everyday Spending Cover`), balance cap validation, and `useFinanceRefreshStore` trigger.
- **Tests & Verification:**
  - Added `src/tests/savingsV2.spec.ts` verifying all `/savings` endpoints, nullish-safe progress calculations, `<500`-line cap, zero emojis, zero `autoColor` on savings bars, and `useRefreshOnAiMutation`.
  - Frontend: `npx tsc --noEmit` (0 errors), Jest **16/16 suites (68/68 tests)**, `npx expo lint` (0 errors), Android Metro **2,854 modules**.
  - Backend: **41/41 suites (295/295 tests)** + **4/4 live Cloud contract checks** (`GET /savings`, `GET /savings/resilience?view=personal`, `GET /savings/resilience?view=household`, `GET /savings/:id/contributions`).

### How to Test This in the Frontend (Human User Guide)

1. Start the backend (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro).
2. Open **Money Hub → Savings**:
   - **Test Emergency Fund Coverage & Resilience Card:** Verify **Personal** view displays **`6.0 mo`** Emergency Fund coverage, **`Protected £4,200.00`**, **`Allocated £1,630.00`**, **`Unallocated £0.00`**, and **`Month net +£150.00`**. Tap **Household** at the top and verify coverage switches smoothly to **`9.4 mo`** (`Total savings £8,230.00`), then switch back to **Personal**.
   - **Test Positive Progress Bars (No Red at ≥90%) & Zero Emojis:** Inspect all 4 goal cards (`House Deposit ISA`, `Emergency Fund (6 Months)`, `Summer Portugal Holiday`, `Annual MOT & Car Fund`) — confirm clean type/priority/`Protected`/`Shared` badges and zero emojis. Try creating or editing a test goal to 95% or 100% funded and verify the progress bar stays positive green/accent (never red) and shows `Goal achieved` with a checkmark icon.
   - **Test Contribute & Withdraw Internal Transfers + History:**
     - Tap **Contribute** on a goal (e.g. `Annual MOT & Car Fund`), enter `£20`, keep `Goal ledger only` (or choose an account), add a note, and tap **Confirm Deposit** — verify the goal balance and Monthly Net Savings update immediately.
     - Tap the **History** (clock) icon on that goal card to expand **Recent Transfers** and see your logged deposit immediately.
     - Tap **Withdraw**, select a **Reason for Withdrawal** (`Planned Goal Use`, `True Emergency`, or `Everyday Spending Cover`), enter `£20`, and tap **Confirm Withdrawal** — verify the balance updates cleanly without inflating consumption spending on Dashboard.
   - **Test Goal Edit Nullish Safety:** Tap the edit pencil icon on any goal, update its **Goal Type**, **Priority (`P1–P5`)**, or **Monthly Target (`£/mo`)**, save, and confirm changes persist after switching tabs and returning.


---

## 2026-12-08 — Mandatory Verification & Proof-of-Work Evidence Protocol + Full PRD Phases 0–10 Live Evidence Suite

### What Was Changed

- **Protocol & Guardrails Adopted (`AGENTS.md` + `DOCS/verification-protocol.md`):**
  - Updated [`AGENTS.md`](../AGENTS.md) and created [`DOCS/verification-protocol.md`](./verification-protocol.md) enforcing the mandatory 4-phase Verification & Proof-of-Work Evidence Protocol tailored to Expo 55 / React Native (`Pixel_10_Pro` Android emulator via `adb`, `tsc`, `jest-expo`, `expo lint`, `expo export --platform android`, `<500`-line & zero-emoji guards, runtime `logcat` audit, and `DOCS/ED-docs/cadence-prd/tests/<milestone>/` artifacts).
- **Full PRD Frontend Proof-of-Work Evidence Suite (`DOCS/ED-docs/cadence-prd/tests/`):**
  - Created master index [`DOCS/ED-docs/cadence-prd/tests/README.md`](./ED-docs/cadence-prd/tests/README.md) linking all shipped frontend evidence folders plus the companion backend 10-phase evidence index (`160/160` live checks passed):
    - **`phase-0-to-2/`** (`phase-0-to-2-evidence.md` + 4 live `Pixel_10_Pro` screenshots): Transactions feed with `Private`/`Shared` badges, Analytics `My Share` (`-£335.30`) & `Household` (`-£483.00`) matching backend to the exact penny, and Money Hub `Bills` baseline.
    - **`phase-9b/`** (`phase-9b-evidence.md` + 3 live `Pixel_10_Pro` screenshots): `AI Assistant` tab (`Auto (My Order)`, active GA models, quick-action chips), `Settings` AI Provider Priority (`OpenAI Cloud: Ready`, `Google Gemini: Ready`, `Local Ollama (Mac): Online (3)`), and Dashboard floating AI modal parity.
    - **`phase-10/`** (`phase-10-evidence.md` + 12 live `Pixel_10_Pro` screenshots): Dashboard Cockpit v2 Personal (`£3,204.27`), Expandable Safe-to-Spend Calculation Breakdown (all 10 penny lines), Calm Notices + Couple Ledger (`£50.00`) + Joint Top-Up (`£1,345.00`), Settings Payday/Cycle (`25`, `£250`, `90/60/30/7`), Settings Alerts & Linked Partner (`Monica`), Money Hub Accounts (`£5,233.20` Liquid / `£9,618.20` Net Worth), Categories, Budgets (`£609.30 of £1,270.00`), Holiday Plans (`December Festive & Family Break`, `£1,628.00`), Savings Resilience (`6.0 mo` EF, `£4,200` Protected / `£1,630` Allocated), Dashboard Error/Retry negative state (`502` recovery banner), and spotless Dark Mode (with Light Mode restored cleanly afterward).
- **Tests & Automated Gates:**
  - Frontend: `npx tsc --noEmit` (**`0` errors**), `npm test` (**`16/16` suites, `68/68` tests**), `npx expo lint` (**`0` errors**), `npx expo export --platform android` (**`2,854` modules, `0` errors**), `adb logcat` runtime audit (**`0` uncaught JS exceptions / RedBox crashes**).
  - Backend companion: `npm run lint` (`0/0`), `npm run build` (`0`), `npm test && TZ=Europe/London npm test` (**`41/41` suites, `295/295` tests**), and **`160/160` live HTTP + Supabase Cloud RLS checks PASSED (`0` failed, `0` leftover QA records)**.

### How to Test the Changes on the Frontend as a Software User and Human

1. **Inspect the Saved Proof-of-Work Gallery & Reports:**
   - Open `finance-app/DOCS/ED-docs/cadence-prd/tests/README.md` to browse `phase-0-to-2`, `phase-9b`, and `phase-10` reports and view all 19 saved `Pixel_10_Pro` screenshots directly inside `screenshots/`.
2. **Verify Live on Your Phone or Android Emulator (`Pixel_10_Pro`):**
   - Start `finance-app-backend` (`npm run start:dev`), start your tunnel if using one (`npx localtunnel --port 3020 --subdomain ...`), and open **Cadence** logged in as **Eduardo** (`primary-member@example.com`).
   - **Dashboard:** Check **Safe to Spend Today (`£3,204.27`)**, tap **How this is calculated** to confirm the 10-line breakdown matches to the penny, scroll to **Calm Notices (8 active)**, **Couple Ledger (`Monica owes you £50.00`)**, and **Joint Account Top-Up (`£1,345.00`)**, and tap the Moon icon in the header to test **Dark Mode** and switch back to **Light Mode**.
   - **Settings (top-right gear):** Verify **AI Provider Priority** (`OpenAI First / Local First / Gemini First`), **Payday (`25`, `£250`, `Payday to Payday`, `Previous working day`)**, **Calm Alert Preferences (`90/60/30/7` days)**, and **Linked Partner Account (`Monica`)** load cleanly from Supabase Cloud.
   - **AI Assistant & Dashboard AI Modal:** Open the **AI Assistant** tab and also tap the Dashboard Sparkles icon — verify both show `Auto (My Order)`, active model chips (zero retired models), calm GBP copy, and quick-action pills.
   - **Money Hub:** Tap across **Accounts**, **Budgets** (`December 2026` + **Holiday Plans (1)** `December Festive & Family Break`), **Bills**, **Savings** (`6.0 mo` Emergency Fund Coverage), and **Categories** to confirm live numbers, smooth scrolling, and zero console errors.
   - **Transactions & Analytics:** Confirm `Private` and `Shared` badges appear on **Transactions**, and switch **Analytics** between `Combined`, `My Share`, and `Household` to watch totals update immediately.


---

## 2026-12-08 — Part C, Phase 11, Milestone 11.1: Modular Financial Calendar, Recurring Bills & Income Sources UI

### What Was Changed

- **Branch:** `feat/11.1-financial-calendar-and-bills` (off `develop`).
- **Typed Services & BST-Safe Calendar Utilities:**
  - Created `src/services/calendar/calendar.ts` (`getEvents`, `getProjection`, `createEvent`, `updateEvent`, `deleteEvent`, `reconcileEvent`) and `src/services/income/incomeSources.ts` (`getAll`, `getCycleWindow`, `create`, `update`, `delete`).
  - Upgraded `src/services/transactions/recurring.ts` with typed `update(...)` (`PUT /transactions/recurring`) and `pay(...)` (`POST /transactions/recurring/:id/pay`).
  - Created `src/utils/calendarMetrics.ts` providing UK BST-safe local ISO date formatting (eliminating the legacy `Date.toISOString()` `-1` day timezone shift), UK Monday-first calendar grid generation, all 13 event types, low-buffer/negative day tone classifiers, recurring monthly-equivalent normalization, and form validation builders.
- **Modular `<500`-Line Zero-Emoji UI (`MoneyHubScreen` + `Calendar` Tab):**
  - Created `src/hooks/useCalendarAndBills.ts` (wired with `useFocusEffect`, `useRefreshOnAiMutation`, `useFinanceRefreshStore`, and stale-request protection).
  - Created `BillsAndCalendarTab.tsx` (`268` lines), `CalendarProjectionView.tsx` (`400` lines), `CalendarMonthGrid.tsx` (`230` lines), `CalendarEventRow.tsx` (`307` lines), `RecurringAndIncomeSections.tsx` (`312` lines), `PlannedEventModal.tsx` (`429` lines), `RecurringBillModal.tsx` (`391` lines), and `IncomeSourceModal.tsx` (`385` lines).
  - Updated `MoneyHubScreen.tsx` (`202` lines) to wire `BillsAndCalendarTab` under the `Calendar` sub-tab and removed the legacy `💼` briefcase emoji from the `Money Hub` header; kept `BillsTab.tsx` as a thin compatibility re-export.
- **Verification & Proof-of-Work Evidence (`DOCS/ED-docs/cadence-prd/tests/milestone-11-1/`):**
  - Added `src/tests/calendarAndBills.spec.ts` (including a regression guard after Phase 2 visual inspection caught a faint Android default black border on the leading blank weekday cell in `CalendarMonthGrid.tsx`).
  - **Phase 1 Gates:** `npx tsc --noEmit` (`0` errors), Jest **`17/17` suites (`73/73` tests)**, `npx expo lint` (`0` errors), `npx expo export --platform android` (`2,865` modules, `0` errors), backend Jest **`41/41` suites (`295/295` tests)**.
  - **Phase 2 Live `Pixel_10_Pro` Verification:** Captured and visually audited **8 PNG screenshots** (`Month` Personal & Household, `Week`, `Timeline`, negative validation state, `Bills (4)`, `Income (2)`, Dark Mode), verified live planned-event creation without mutating bank balance (`£3,876.20` unchanged), verified `0` uncaught JS exceptions in `adb logcat`, and confirmed `0` leftover QA rows after cleanup.

### How to Test the Changes on the Frontend as a Software User and Human

1. Start the backend (`npm run start:dev` in `finance-app-backend`) and reload **Cadence** (`r` in Metro).
2. Open the **Money Hub** tab as **Eduardo** (`primary-member@example.com`):
   - Confirm the header cleanly reads **Money Hub** (zero emoji) and tap the **Calendar** sub-tab.
   - **Test Monthly / Weekly / Timeline Views & Personal ⇄ Household Scope:**
     - On **Month**, confirm the UK Monday-first grid (`Mon–Sun`), daily projected balance labels (`£4.6k` etc.), and the projection summary card (`Opening £4,560.70`, `Lowest Point £3,911.47`, `Ending £9,611.47`). Tap any day to view that day's events and end-of-day projected balance below the grid.
     - Toggle **Personal** → **Household** at the top and watch the opening, lowest, and ending balances update live to include joint/household items (`£5,233.20` → `£10,283.97`). Switch back to **Personal**.
     - Tap **Week** to inspect the 7-day breakdown (`In / Out / Projected EOD`), then tap **Timeline** to view all upcoming scheduled bills, loan repayments, and income chronologically.
   - **Test Planned Event Validation, Creation & 1-Tap Reconcile:**
     - Tap **+ Planned Event**, leave the title blank, and tap **Add Event** — verify a calm red validation message appears (`Please enter a name for this planned event.`).
     - Enter a test event (e.g., `Car Wash`, `£15`, today's date, `One-Off`) and tap **Add Event** — verify it appears on the calendar and lowers your projected balance by `£15` **without** changing today's real bank balance on the Accounts tab.
     - Tap **Mark Paid** on your test event to reconcile it 1-to-1 (or tap the trash icon to delete it cleanly).
   - **Test Recurring Bills & Income Sources:**
     - Tap **Bills (4)** to check your normalized monthly bill commitment (`£387.00/mo`), edit a bill's date/frequency (`+ Bill` or pencil icon), or tap **Pay Now**.
     - Tap **Income (2)** to inspect **Eduardo Primary Salary** (`+£2,850.00`, `Primary`) and **Side Consulting Retainer** (`+£350.00`, `Household`), and tap **+ Income** to test adding or editing an income schedule.
   - **Test Dark Mode:** Tap the Moon icon on the Dashboard header, return to **Money Hub → Calendar**, and confirm crisp dark-mode contrast with zero clipped text.


---

## 2026-12-08 — Phase 11, Milestone 11.1B: Local Ollama Chat Reliability, Reply/Error Guards & PRD Roadmap Updates

### What Was Changed

- **Empty-Reply & Actionable Error Guards (`src/ai/utils/chatResponseGuard.ts`, `src/ai/components/AiChatThread.tsx`):**
  - Added pure helpers `resolveAssistantReply()` (guarantees an empty assistant chat bubble can never render even if an upstream model omits `reply`) and `formatAiChatErrorMessage()` (displays actionable backend error messages such as the HTTP `503` uninstalled local Ollama model hint while preserving calm offline fallback copy for raw network/500 transport errors).
  - Replaced `console.error` with `console.warn` on handled chat errors in `AiChatThread.tsx` so expected user-facing error bubbles (e.g. choosing an uninstalled local model) never trigger an intrusive dev LogBox banner over the bottom tab bar.
- **Regression Tests (`src/tests/aiFrontend.spec.ts`):**
  - Added unit tests covering `resolveAssistantReply()`, `formatAiChatErrorMessage()`, and `AiChatThread.tsx` wiring while keeping every `src/ai/*.tsx` file strictly `<500` lines with zero emojis.
- **PRD Updates (`DOCS/PRD.md`):**
  - Added and marked `[x] Milestone 11.1B` directly under `Milestone 11.1` without reopening completed `Phase 9B` or renumbering `11.2–11.6`.
  - Added `Milestone 11.7` (Biometric Sign-In & App Unlock via `expo-local-authentication`) and upgraded Part D (`Phase 13`, Milestones `13.1–13.5`) for Pixel 11 + Monica's Pixel 9a (LiteRT-LM without requiring AICore), Phone vs Mac 4-provider Settings priority with per-tier presets & custom model inputs, direct in-app model download / browser / import setup paths, and `super_admin` vs `user` BYOK governance.
- **Live Android Proof-of-Work Evidence:**
  - Committed 3 visually audited `Pixel_10_Pro` screenshots and evidence report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-1b/` and updated `DOCS/ED-docs/cadence-prd/tests/README.md`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`17/17` suites, `74/74` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors)
- `npx expo export --platform android`: **PASS** (`2,866` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Android Verification:** 3 screenshots visually audited (`01-installed-ollama-models-first.png`, `02-gemma4-latest-live-gbp-replies.png`, `03-uninstalled-model-honest-503-error.png`), `0` uncaught JS exceptions in `adb logcat`, `0` leftover QA records.

### How to Test the Changes on the Frontend as a Software User and Human

1. Make sure your local NestJS backend has been rebuilt (`npm run build`) and restarted so the new Milestone 11.1B backend code is active, and confirm Ollama is running on your Mac.
2. Open Cadence in Expo Go (or Android emulator) and tap the **AI Assistant** tab at the bottom.
3. Scroll the top model chip strip to the **Ollama** chips and confirm your **installed local models** (`Ollama Gemma 4 12B`, `Ollama qwen3.5:4b`, `Ollama gemma4:latest`, `Ollama gemma3:1b`) appear **first with green dots**, ahead of uninstalled models (`Ollama Gemma 4 E4B`, `Ollama Gemma 4 E2B`, `Ollama Llama 3.2 3B`) with grey dots.
4. Select **`Ollama gemma4:latest`**, type **`hello`**, and send. Verify a complete, plain-English assistant message renders cleanly (no blank grey bubble).
5. Ask **`What are my bank balances?`** and confirm `gemma4:latest` returns your real GBP (`£`) account balances clearly with clickable follow-up suggestions.
6. Select **`Ollama qwen3.5:4b`** or **`Ollama Gemma 4 12B`** and send a greeting; confirm the model responds cleanly within the 2-minute local inference timeout without crashing.
7. **Test the negative error state:** Tap an uninstalled grey-dot model (**`Ollama Gemma 4 E4B`**) and send **`hello`**. Confirm the pink error bubble directly tells you that `gemma4:e4b` is not installed on your Mac, lists your installed models, and gives the `ollama pull gemma4:e4b` command — without any LogBox banner covering the bottom navigation tabs.
8. Switch back to **`Auto (My Order)`** and verify your active model chip saves cleanly.


---

## 2026-12-08 — Phase 11, Milestone 11.2: Debt Management & 0% Balance Transfer Simulator (`DebtsTab.tsx` + `BalanceTransferModal.tsx`)

### What Was Changed

- **Typed Debt Service, Formatters & Hook (`src/services/debts/debts.ts`, `src/utils/debtFormatting.ts`, `src/hooks/useDebtsHub.ts`):**
  - Built `DebtsService` strictly via `apiClient` (`Rule 8` — zero `supabase.from()`) covering `GET/POST/PUT/DELETE /debts`, `GET /debts/summary`, `GET /debts/:id`, `POST /debts/:id/payments`, `POST /debts/:id/mark-paid`, and `POST /debts/simulate-balance-transfer`.
  - Added deterministic formatting, Revolving vs Fixed-Term grouping, 0% promo countdown severity helpers, UK `YYYY-MM-DD` validation, and `validateAndBuildDebtPayload()`.
  - Built `useDebtsHub` with `Personal ⇄ Household` switching, `Active | Paid Off | All` filtering, error/retry state, and `useRefreshOnAiMutation` live AI sync.
- **Modular Debts UI (`src/components/money-hub/`, every `.tsx` strictly `<455` lines, zero emojis):**
  - `DebtsTab.tsx`, `DebtPortfolioSummaryCard.tsx`, `DebtCardItem.tsx`, `DebtFormModal.tsx`, `DebtPaymentModal.tsx`, `BalanceTransferModal.tsx`, and `BalanceTransferResultsCard.tsx`.
  - Updated `MoneyHubScreen.tsx` with the new **`Debts`** sub-tab (`CreditCard` icon) inside a horizontally scrollable 6-tab capsule bar (`minWidth: 74`, `minHeight: 48dp`).
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/debtsAndTransfer.spec.ts` and updated `src/tests/aiFrontend.spec.ts` (`useDebtsHub.ts` AI-refresh check).
  - Committed 8 visually audited `Pixel_10_Pro` screenshots and evidence report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-2/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`18/18` suites, `79/79` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 11.2 files)
- `npx expo export --platform android`: **PASS** (`2,876` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Verification:** 8 visually audited screenshots (`Light`, `Cards`, `Household`, `0% Balance Transfer Simulator Options 1–4`, `Unconfirmed Assumptions`, `Add Debt Validation Error`, `Record Payment Modal`, `Dark Mode`), `0` uncaught JS exceptions in `adb logcat`, plus live backend `phase-6` verification (`13/13` PASS, `0` leftover QA debts).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence on your phone or Android emulator and tap **Money Hub** on the bottom navigation bar.
2. In the scrollable top sub-tab strip, tap **Debts** (next to Calendar and Savings).
3. Review the **Personal Liabilities** summary card (`£3,558.00` total, monthly commitments, estimated remaining interest, and Revolving vs Fixed-Term breakdown), the amber **0% Promotional Deadlines Ahead** alert card (`Barclaycard 0% Balance Transfer` showing `£825.00/mo needed to clear`), and **Upcoming Payoff Milestones** showing `+£/mo` disposable income recovered when each debt finishes.
4. Scroll down to inspect **Revolving Credit** (credit utilization bar, promo countdown warning, and `Record Payment`, `0% Sim`, `Paid Off`, Edit, Delete buttons) and **Fixed-Term & Instalments** (`Monzo Personal Loan` paid-off progress bar and completion date).
5. Tap **Personal** ⇄ **Household** at the top and tap the **Active / Paid Off / All** filter pills to confirm the view updates smoothly.
6. Tap **0% Transfer Simulator** (or **0% Sim** on `Barclaycard 0% Balance Transfer`), adjust the transfer fee `%` or tap a term preset (`12m / 18m / 24m / 30m 0%`), and tap **Run 0% Transfer Comparison**. Confirm all 4 options appear side-by-side (0% Transfer, Keep Current Path, Pay Off From Savings with Emergency Fund check, Pay Off From Monthly Income) plus the amber **Unconfirmed Assumptions (Simulation Only)** callout box.
7. **Test the negative validation case:** Tap **+ Add Debt**, scroll down and tap **Save Debt** without typing a creditor name — confirm a clear red error box (`"Enter a creditor or lender name."`) appears without crashing.
8. Create a temporary test debt (e.g. `Test Card`, `£300`, `24.9% APR`), tap **Record Payment** on it to record a `£50` overpayment (confirming the balance drops to `£250`), tap **Paid Off** to move it to **Paid Off** history, then tap the trash icon to delete it cleanly.
9. Toggle **Dark Mode** from the Dashboard moon icon and return to **Money Hub → Debts** to confirm high-contrast Dark Mode readability.



---

## 2026-12-08 — Phase 11, Milestone 11.3: Modular `TransactionForm.tsx` & `TransactionsScreen.tsx` (<500 Lines) With Splits, Transfers, Refunds & Responsibilities

### What Was Changed

- **Typed Transactions Service, Pure Helpers & Custom Hooks (`src/services/transactions/transactions.ts`, `src/utils/transactionFormatting.ts`, `src/hooks/useTransactionsLedger.ts`, `src/hooks/useTransactionForm.ts`):**
  - Expanded `TransactionsService` with full typed support for `TransactionType` (`expense | income | transfer | refund`), `ResponsibilityType` (`personal | agreed_responsibility | reimbursable_split`), `AllocationMode` (`mine | equal_split | partner | custom`), `TransactionScope` (`shared | household | private`), `TransactionStatus` (`posted | pending`), `paid_by_id`, `allocations`, and `transfer_to_account_id`.
  - Built deterministic helpers in `transactionFormatting.ts`: BST-safe local `YYYY-MM-DD` formatting/parsing (`formatLocalYmd`, `parseYmdToLocalDate`), `Rule F5` monthly summary calculation (excluding `transfer` rows and netting `refund` rows cleanly against expenses), UTC-safe date-section grouping, 9-pill filtering + full-text search, and `validateAndBuildTransactionPayload()` (enforcing `>= £0.01`, destination != source on transfers, private-cannot-split guard, and exact integer-pence custom split math).
  - Extracted `useTransactionsLedger.ts` (day-1 clamped month stepper, loading/error/retry state, search/filter state) and `useTransactionForm.ts` (fixing the legacy async-account form wipe bug by excluding `accounts` from the reset effect, loading linked partner via `HouseholdService.getHousehold()`, and triggering `useFinanceRefreshStore.getState().triggerRefresh("transactions")` on create/update/delete).
- **Modular Transaction UI (`src/components/transactions/` & `src/screens/transactions/TransactionsScreen.tsx`, every `.tsx` strictly `<380` lines, zero emojis, zero `$`, zero `supabase.from()`):**
  - Created `CoupleSplitSelector.tsx` (`249` lines), `TransferFields.tsx` (`205` lines), `AccountCategoryPickers.tsx` (`349` lines), `TransactionFilterBar.tsx` (`129` lines), and `TransactionRowItem.tsx` (`244` lines).
  - Refactored `TransactionForm.tsx` from `755` lines down to `350` lines (with auto-scroll to top on inline validation error) and `TransactionsScreen.tsx` from `580` lines down to `377` lines (fixing the double top safe-area gap and preserving `useRefreshOnAiMutation`).
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/transactionsV2.spec.ts` covering service CRUD, BST date safety, `Rule F5` summaries, filters, validation edge cases, and structural guards.
  - Marked `[x] Milestone 11.3` in `DOCS/PRD.md` and committed 8 visually audited `Pixel_10_Pro` screenshots + evidence report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-3/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`19/19` suites, `86/86` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 11.3 files)
- `npx expo export --platform android`: **PASS** (`2,883` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Verification:** 8 visually audited screenshots (`Flush Light Ledger`, `Transfers Filter`, `New Transaction Top`, `Empty Amount Validation Auto-Scroll`, `Couple Splits & GBP Accounts`, `Transfer Mode Same-Account Guard`, `Live Persisted Pending Split + Refund`, `Flush Dark Mode`), `0` uncaught JS exceptions in `adb logcat`, live create → edit → delete teardown (`0` leftover QA rows), and backend `phase-3` live verification (`9/9` PASS, `0` leftover QA records).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence on your phone or Android emulator and tap the **Transactions** tab at the bottom.
2. Check the top summary strip under the month selector (`December 2026`): confirm **Income**, **Expenses**, and **Net Balance** show clean UK GBP (`£`) totals with a footnote underneath whenever transfers are excluded or refunds are netted (e.g. `3 internal transfers excluded · £32.50 in refunds netted`).
3. Scroll through your ledger rows and verify distinct icons and badges:
   - **Transfers** show a teal double-arrow icon, `From Account → To Account` subtitle, and neutral `£` amount labeled `Transfer`.
   - **Refunds** show a teal circular arrow icon and positive `+£` credit labeled `Refund`.
   - Each row clearly displays its 3-way privacy badge (**Shared**, **Household**, or **Private**), plus **Pending** and **Agreed** / **Split** chips when applicable.
4. Type a merchant, category, or account name into the search bar and tap across the horizontal filter pills (**All**, **Expenses**, **Income**, **Transfers**, **Refunds**, **Pending**, **Shared**, **Household**, **Private**) to confirm instant filtering.
5. Tap the green **`+`** button to open **New Transaction** and verify:
   - The 4-way type bar (**Expense | Income | Transfer | Refund**) at the top, UK `£` balances on every account (no `$` anywhere), `Status` (**Posted | Pending**), and 3-way `Privacy Scope` (**Shared | Household | Private**).
   - **Test negative validation #1:** Scroll down and tap **Save Transaction** without entering an amount — confirm the sheet smoothly scrolls back to the top and displays the red banner `"Enter a valid amount of at least £0.01."`.
   - **Test Transfer mode & negative validation #2:** Tap **Transfer**, confirm **From Account** and **To Account** pickers appear with GBP balances, then tap the same account in both lists — confirm a red border and `"Destination account must be different from the source account."` warning appear immediately.
   - **Test Couple Responsibility & Splits:** Switch back to **Expense**, enter an amount (e.g. `£12.00`), type a note, choose **Pending**, scroll to **Couple Responsibility & Splits**, tap **Reimbursable Split** (confirm it auto-selects `50 / 50` and shows Monica's name under `Paid By` and `Cost Split`), and also tap **Custom £** to preview the live auto-calculated partner remainder.
   - Save the test transaction, verify it appears under **Today** with `Pending` and `Split` pills, tap it to open **Edit Transaction**, then tap the red trash icon and confirm **Delete** so no test data is left behind.
6. Switch to **Dark Mode** via the moon icon on Dashboard and return to **Transactions** to confirm crisp readability across the header, cards, badges, and modal.



---

## 2026-12-08 — Phase 11, Milestone 11.4: UK Bank Statement Import & Reconciliation Modal (`StatementImportModal.tsx`)

### What Was Changed

- **Expo SDK 55 Native File Support (`package.json`):**
  - Installed `expo-document-picker` and `expo-file-system` (using the modern SDK 55 `File(uri).base64()` API — works natively in Expo Go SDK 55 with zero custom native rebuild).
- **Typed Statement Imports Service, Pure Helpers & Hook (`src/services/imports/imports.ts`, `src/utils/statementImportFormatting.ts`, `src/hooks/useStatementImport.ts`):**
  - Built `ImportsService` strictly via `apiClient` (`Rule 8`) covering `GET /imports`, `POST /imports/parse`, `GET /imports/:id`, `PATCH /imports/:id/rows/:rowId`, `POST /imports/:id/confirm`, and `DELETE /imports/:id`.
  - Added deterministic formatting & validation helpers (`inferInstitutionFromAccount`, `inferFileFormatFromName`, `formatConfidencePercent`, `filterImportRows`, `recomputeReconciliationCounts`, `validateParseRequest`).
  - Built `useStatementImport` orchestrating the 3-step `upload` → `review` → `confirmed` flow, supporting both native CSV/PDF file uploads and a **Paste CSV Text** fallback, recent draft resume/discard, live row-level `PATCH` updates with real-time reconciliation count recomputation, unresolved `review_required` confirmation guard, and `useFinanceRefreshStore` auto-refresh on confirmation.
- **Modular Import UI (`src/components/imports/`, every `.tsx` strictly `<475` lines, zero emojis, zero `supabase.from()`):**
  - Created `StatementUploadStep.tsx` (`437` lines), `ReconciliationBanner.tsx` (`234` lines), `ImportRowEditorCard.tsx` (`398` lines), and `StatementImportModal.tsx` (`405` lines).
  - Wired entry points cleanly into `TransactionsScreen.tsx` (`419` lines — top-bar `Import` pill) and `AccountsTab.tsx` (`471` lines — top banner + per-account `Import` pills pre-selecting that account and bank format).
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/statementImport.spec.ts` (including regression tests for `formatConfidencePercent` after live Phase 2 verification caught `55` scaling to `5500%`).
  - Marked `[x] Milestone 11.4` in `DOCS/PRD.md` and committed 8 visually audited `Pixel_10_Pro` screenshots + evidence report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-4/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`20/20` suites, `91/91` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 11.4 files)
- `npx expo export --platform android`: **PASS** (`2,901` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Verification:** 8 visually audited screenshots (`Accounts Entry`, `Transactions Entry`, `Upload Modal`, `Empty File Validation Auto-Scroll`, `Live Native Android Chase UK CSV Reconciliation Banner`, `Row Manual Editor`, `Unresolved Review Confirm Guard`, `Dark Mode`), real Android file upload + `PATCH` + `DELETE` teardown (`0` leftover QA imports), `0` uncaught JS exceptions in `adb logcat`, plus backend `phase-8` live verification (`13/13` PASS, `0` leftover QA records).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence on your phone or Android emulator and check both import entry points:
   - Tap **Money Hub → Accounts** and confirm the `"Import Bank Statement (HSBC, Chase, Revolut CSV / PDF)"` strip appears above your accounts, plus an **Import** pill on each account card.
   - Tap **Transactions** and confirm the **Import** button appears in the top bar next to the AI sparkle icon.
2. Tap **Import** on **Chase Everyday** (or open from **Transactions** and select **Chase Everyday**): confirm **Chase UK** automatically highlights under **UK Bank Format**, and read the local-parsing privacy note confirming zero third-party AI upload.
3. **Test negative validation #1:** Scroll down and tap **Parse Statement** without picking a file — confirm the sheet scrolls back to the top and shows the red error banner `"Choose a CSV or PDF bank statement file before continuing."`.
4. **Upload a real CSV or PDF statement** (tap **Choose CSV or PDF Statement** to pick an HSBC UK, Chase UK, or Revolut UK file from your device, OR tap **Paste CSV Text** to paste sample CSV rows) and tap **Parse Statement**.
5. On the **Review Statement** screen:
   - Check the top **Reconciliation Banner** showing Opening Balance, Net Rows, Closing Balance, penny-exact match (or discrepancy), and counts (`Ready`, `Needs Review`, `Duplicates`, `Transfers`, `Debt Payments`).
   - Tap the filter pills (**All**, **Needs Review**, **Ready**, **Duplicates**, **Skipped**) to filter the parsed rows.
   - **Test negative validation #2:** If any row is flagged `Review Required`, tap **Confirm Import** without toggling `"Skip remaining review items"` — confirm the red banner stops accidental confirmation and guides you clearly.
   - Tap any row to expand the **Manual Row Editor**: edit the Merchant name, switch **Row Type** (`Expense | Income | Refund | Transfer | Debt Payment`), choose a Category / linked Transfer Account / linked Debt, and tap **Mark Ready** or **Skip Row** to confirm the row status and ready count update immediately.
6. Choose your **Privacy Scope** (`Shared | Household | Private`) and either tap **Confirm Import** to post your real bank statement safely (with automatic duplicate prevention) or tap **Discard Draft** if you were only testing with sample rows.
7. Toggle **Dark Mode** from Dashboard and open **Transactions → Import** to confirm crisp Dark Mode contrast.



---

## 2026-12-08 — Phase 11, Milestone 11.4B: Dynamic Universal UK Bank PDF Parser Engine (All UK Banks CSV & PDF)

### What Was Changed

- **Backend Dynamic PDF Table Engine (`finance-app-backend`, branch `feat/11.4-statement-import-reconciliation`):**
  - Upgraded `src/utils/statement-parsers/pdf-text-extractor.util.ts` to preserve per-page visual row fragments and horizontal PDF coordinates (`visualPages: PdfVisualLine[][]`) alongside plain `text` (`100%` local in Node, zero external AI upload).
  - Created `src/utils/statement-parsers/dynamic-pdf-table.util.ts` (`detectTableColumns`, `parseDynamicBankPdf`): dynamically measures table header column bounds (`Paid out / Money out / Debit / Withdrawals`, `Paid in / Money in / Credit / Deposits`, `Amount`, `Balance`) with kerning tolerance, handles split-column tables (HSBC, Lloyds, Barclays, NatWest, Santander, Nationwide), stacked 3-line & single-line signed tables (Chase UK, Monzo, Starling, Revolut), international FX description lines (e.g. `USD 24.00 @ 1.3157`), overdraft `D`/`DR` suffixes, multi-page carry-forward balances, and running-balance delta sign solving.
  - Upgraded `GenericCsvStatementParser` (`generic_csv`) to support **`['csv', 'pdf']`** so any UK bank PDF works automatically under `Auto-Detect` or `Other Bank`.
  - Wired `HsbcUkStatementParser`, `ChaseUkStatementParser`, `GenericCsvStatementParser`, and `StatementParserRegistry` onto the shared dynamic engine and added anonymized unit tests in `test/unit/statement-parsers.spec.ts`.
- **Frontend Copy Alignment (`finance-app`):**
  - Updated `src/utils/statementImportFormatting.ts` and `src/components/imports/StatementUploadStep.tsx` to display `"Other Bank"` (instead of `"Generic CSV"`) and `"Supports HSBC, Chase, Revolut & any UK bank CSV or PDF up to 10 MB"`.

### Tests Run & Verification Result

- **Backend Phase 1:** `npm run lint` (`0` errors, `0` warnings) · `npm run build` (`0` errors) · `npm test && TZ=Europe/London npm test` (**41/41 suites, 303/303 tests passed, 0 skipped**).
- **Frontend Phase 1:** `npx tsc --noEmit` (`0`) · `npm test` (**20/20 suites, 91/91 tests**) · `npx expo lint` (`0`) · Android Metro bundle (`2,901` modules, `0` errors).
- **Live Real-PDF Simulator Verification (`Pixel_10_Pro` + `PORT=3979`):**
  - Uploaded real 6-page HSBC UK PDF natively via Android Files picker → **`Opening & closing balances match to the penny`** (`86` rows, `0p` diff, `12 Transfers`, `2 Debt Payments` auto-detected) — identical `0p` result in universal `Other Bank` mode.
  - Uploaded real 2-page Chase UK PDF natively via Android Files picker → **`Opening & closing balances match to the penny`** (`8` rows, `0p` diff, `Payment` / `Transfer` / `Purchase` types extracted) — identical `0p` result in universal `Other Bank` mode.
  - Both temporary drafts discarded (`Remaining unconfirmed drafts: 0`), temporary emulator Downloads deleted, `adb logcat` (`0` JS errors), and backend `phase-8` live suite (**13/13 PASS**, `0` leftover QA imports, `0` external AI calls).

### How to Test the Changes on the Frontend as a Software User and Human

1. Rebuild and restart your local NestJS backend (`cd finance-app-backend && npm run build && npm run start:prod`) so your phone hits the new dynamic PDF parser engine.
2. Open Cadence and tap **Transactions → Import** (or **Money Hub → Accounts → Import** on any account).
3. Notice the **UK Bank Format** chips now show **Auto-Detect | HSBC UK | Chase UK | Revolut UK | Other Bank** (supporting CSV **and** PDF from any UK bank).
4. Tap **Choose CSV or PDF Statement** and select a real bank PDF from your device — such as an **HSBC UK** multi-page PDF, a **Chase UK** PDF, or a PDF from **Monzo / Starling / Lloyds / Barclays / NatWest / Santander** — then tap **Parse Statement**.
5. Confirm the **Reconciliation Banner** turns green with **`Opening & closing balances match to the penny`**, displaying your exact Opening Balance, Net Rows, Closing Balance, and parsed row counts (`Ready`, `Needs Review`, `Transfers`, `Debt Payments`).
6. Expand any row flagged `Review Required` to edit its Merchant, Type (`Expense | Income | Refund | Transfer | Debt Payment`), or Category/Transfer/Debt link, then either **Confirm Import** for real or **Discard Draft** to clean up without changing your accounts.



---

## 2026-12-08 — Phase 11, Milestone 11.5: Upgrade `AnalyticsScreen.tsx` Spending & Factual Insights View (`SpendingAnalyticsView.tsx` <500 Lines)

### What Was Changed

- **Typed Analytics V2 Service, Formatting Helpers & Hook (`src/services/analytics/analytics.ts`, `src/utils/analyticsFormatting.ts`, `src/hooks/useSpendingAnalytics.ts`):**
  - Replaced legacy `Promise<any>` in `AnalyticsService.getAnalytics` with full strongly-typed `AnalyticsV2Response` matching backend `AnalyticsV2Result` 1:1 (`period`, `summary`, `byCategory`, `byNature`, `fixedVsVariable`, `essentialVsDiscretionary`, `topMerchants`, `cashFlowSummary`, `netFinancialPosition`, `recurringTrend`, `insights`) and forwarded `cycle_mode` (`calendar | payday`) via `URLSearchParams`.
  - Built `createClampedMonthDate()` and `stepAnalyticsMonth()` clamping every calendar month step to day `1` so stepping across the 29th–31st never skips February or 30-day months, plus `formatExclusivePeriodWindow()` (converting exclusive UTC `endDate` to inclusive UK ranges like `"25 Nov – 23 Dec 2026"`), `formatSpendVsAverageCopy()`, `getRecurringDirectionMeta()`, and `getInsightSeverityMeta()`.
  - Built `useSpendingAnalytics` with one-time cloud preference hydration (`reporting_cycle_mode` and `payday_day` from `UserService.getProfile()`), monotonic stale-response guarding, pull-to-refresh, and clean error/retry handling.
- **3-Mode `AnalyticsScreen.tsx` & Modular `<430`-Line Components (`src/screens/analytics/AnalyticsScreen.tsx`, `src/components/analytics/`):**
  - Refactored `AnalyticsScreen.tsx` from `583` lines down to **`192` lines**, keeping `useRefreshOnAiMutation` directly wired, removing the legacy header emoji, fixing the double top safe-area gap (`withSafeArea={false}`, `containerStyle={{ paddingTop: 0 }}`), and adding the **3-mode top switcher** (`Spending & Cash Flow` | `24-Month Forecast` | `What-If Simulator`).
  - Created `SpendingAnalyticsView.tsx` (`424` lines), `AnalyticsCashFlowCard.tsx` (`390` lines — Income, Spending, Net Cash Flow, Monthly Debt Repayments, Actual Net Savings vs Planned Target, Spend vs Trailing Average trend, Recurring Commitments trend, Net Financial Position), `AnalyticsSplitBreakdownCard.tsx` (`220` lines — Fixed vs Variable & Essential vs Discretionary dual bars), `AnalyticsCategoryChartCard.tsx` (`296` lines — fixed invalid `...radius` spread → `borderRadius: radius.sm` and stable string keys), `AnalyticsMerchantsAndInsightsCard.tsx` (`323` lines — Top Merchants with `"Show all"` toggle + calm, explainable factual anomaly cards with zero emojis and zero health scores), and `AnalyticsModePreviewCard.tsx` (`150` lines — Milestone 11.6 switcher placeholders).
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/analyticsV2.spec.ts` covering query serialization, 31st-of-month February/leap-year clamping, UK date window formatting, zero-spend comparison copy, theme-safe severity tones, and structural guardrails (`<500` lines, zero emojis, zero `...radius`, zero `supabase.from()`, zero `budgetHealth`, `useRefreshOnAiMutation` preserved).
  - Marked `[x] Milestone 11.5` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and saved 9 visually audited `Pixel_10_Pro` screenshots + report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-5/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`21/21` suites, `96/96` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 11.5 files)
- `npx expo export --platform android`: **PASS** (`2,909` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Verification:** 9 visually audited screenshots (`Spending & Cash Flow Top`, `Spending Mix & Donut Chart`, `Top Merchants & Factual Insights`, `Calendar Month + My Share`, `Empty Future Month February 2027`, `24-Month Forecast Mode`, `What-If Simulator Mode`, `Dark Mode Top`, `Dark Mode Chart & Insights`), `0` uncaught JS exceptions in `adb logcat`, plus backend `phase-9` live verification (`13/13` PASS, `0` leftover QA alerts).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence on your phone or Android emulator and tap the **Analytics** tab on the bottom bar.
2. Confirm the top of the screen sits cleanly beneath the **Analytics** title with zero blank gap, zero emojis, and shows the **3-mode top switcher**: **Spending & Cash Flow**, **24-Month Forecast**, and **What-If Simulator**.
3. On **Spending & Cash Flow**:
   - Check the **Calendar Month | Payday Cycle** toggle: confirm **Payday Cycle** displays your active UK payday date range from Settings (e.g. `25 Nov – 23 Dec 2026`), and switching to **Calendar Month** shows the `< December 2026 >` stepper with `1 Dec – 31 Dec 2026`.
   - Tap **Combined**, **My Share**, and **Household** and confirm Income, Spending, Net Cash Flow, Monthly Debt Repayments, Actual Net Savings (vs your monthly target), Cash Flow trend vs your trailing average, Recurring Commitments trend, and Net Financial Position all recalculate cleanly.
   - Scroll down to inspect the **Spending Mix** bars (**Fixed vs Variable** and **Essential vs Discretionary**), switch **By Category | By Nature** on the Donut chart, tap **Show all merchants** under **Top Merchants**, and read the **Factual Insights & Patterns** cards including their `"Why you are seeing this"` explanations.
4. **Test an edge case (month stepping & empty period):** Switch to **Calendar Month** and tap **`>`** forward twice into a future empty month (e.g. `February 2027`). Confirm the stepper moves month-by-month smoothly without skipping February, shows the `"This month"` quick-reset button, displays calm empty-period copy (`"No spending recorded in this period yet..."`), and jumps right back when you tap **This month**.
5. Tap **24-Month Forecast** and **What-If Simulator** in the top switcher to inspect their Milestone 11.6 preview cards, then tap **Back to Spending & Cash Flow**.
6. Toggle **Dark Mode** via the moon icon on Dashboard and return to **Analytics** to verify crisp Dark Mode contrast across cards, charts, progress bars, merchants, and insight cards.



---

## 2026-12-08 — Phase 11, Milestone 11.6: 24-Month Cash Flow Forecast & What-If Simulator Views (`ForecastView.tsx` & `WhatIfSimulatorView.tsx` <500 Lines)

### What Was Changed

- **Typed Forecast & Scenarios Services (`src/services/forecast/forecast.ts`, `src/services/scenarios/scenarios.ts`):**
  - Built `ForecastService.getForecast({ months, view, mode, start_date })` strictly via `apiClient` (`Rule 8`) matching Phase 7 `ForecastResult` 1:1.
  - Built `ScenariosService` (`getAll`, `getById`, `create`, `update`, `delete`, isolated `simulate`, and explicit `{ confirm: true }` `convert`) matching Phase 7 `ScenariosController` 1:1.
- **Pure Chart Geometry, Milestone Helpers, 13 Preset Templates & Custom Hooks (`src/utils/forecastFormatting.ts`, `src/utils/scenarioTemplates.ts`, `src/hooks/useCashflowForecast.ts`, `src/hooks/useWhatIfSimulator.ts`):**
  - Built deterministic SVG trajectory math (`buildSvgLineGeometry` with positive-data zero clamping, exact `dataMin`/`dataMax` labels, Safe Buffer reference lines, shortage dot highlighting, and dual-series Baseline vs Scenario overlays).
  - Defined all **13 PRD What-If preset templates** (`Sofa`, `Vehicle`, `Phone Finance`, `Personal Loan`, `Credit Payoff`, `Balance Transfer`, `Asset Sale`, `Savings Change`, `Holiday`, `Salary Increase`, `Income Loss`, `Unexpected Repair`, `Debt Consolidation`) with integer-pence (`*_minor`) & basis-points (`*_bps`) serialization, form round-trip parsing, and plain-English validation.
  - Built `useCashflowForecast` and `useWhatIfSimulator` with monotonic request-sequence guards, auto-resimulation on view/mode/horizon changes, and `useFinanceRefreshStore.getState().triggerRefresh("calendar")` after explicit conversion.
- **Modular Forecast & What-If UI Wired Into `AnalyticsScreen.tsx` (Every `.tsx` Strictly `<500` Lines, Zero Emojis, Zero `supabase.from()`):**
  - Created `ForecastView.tsx` (`345L`), `ForecastSummarySections.tsx` (`421L`), `ForecastTrajectoryCard.tsx` (`369L`), `ForecastMonthDetailModal.tsx` (`451L`), `WhatIfSimulatorView.tsx` (`480L`), `SavedScenariosCard.tsx` (`181L`), `ScenarioEditorModal.tsx` (`452L` with `keyboardShouldPersistTaps="handled"` & auto-scroll error banner), `ScenarioTemplateFields.tsx` (`96L`), `ScenarioComparisonCard.tsx` (`432L`), and `ScenarioConvertDialog.tsx` (`249L`).
  - Wired `ForecastView` and `WhatIfSimulatorView` directly into `AnalyticsScreen.tsx` (`253L`, preserving `useRefreshOnAiMutation`) and deleted the temporary Milestone 11.5 `AnalyticsModePreviewCard.tsx` placeholder.
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/forecastAndWhatIf.spec.ts` (`22/22` suites, `100/100` tests PASS), marked `[x] Milestone 11.6` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and saved 9 visually audited `Pixel_10_Pro` screenshots + report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-6/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`22/22` suites, `100/100` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 11.6 files)
- `npx expo export --platform android`: **PASS** (`2,924` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Verification:** 9 visually audited screenshots (`24M Personal Expected Forecast`, `SVG Trajectory & Loan-Completion Jumps`, `Jul 2027 Per-Month Derivation Sheet`, `12M Household Conservative Forecast`, `13 Preset Templates & Saved Scenarios`, `Scenario Editor Date Validation Auto-Scroll`, `Isolated Scenario vs Baseline Overlay Comparison`, `Explicit Convert to Planned Events Confirmation Dialog`, `Dark Mode Trajectory & Jumps`), `0` uncaught JS exceptions in `adb logcat`, plus backend `phase-7` live verification (`14/14` PASS, `0` leftover QA goals/scenarios).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence on your phone or Android emulator and tap the **Analytics** tab.
2. Tap **24-Month Forecast** in the 3-mode top switcher:
   - Toggle **Personal | Household**, **3M | 6M | 12M | 24M**, and **Optimistic | Expected | Conservative** and watch the safe-buffer banner, projected ending balances (`Spendable Balance`, `Total Savings`, `Total Debt`, `Net Worth`), and SVG curve update live.
   - Inside the **Trajectory** card, switch between **Balance**, **Savings**, **Debt**, and **Net Worth** to inspect each curve and the dashed **Safe Buffer** reference line.
   - Scroll to **Loan-Completion Disposable Jumps** to see when your loans finish and how much extra monthly disposable income frees up (`+£127.23/mo`, `+£185.00/mo`).
   - Tap any row under **Month-by-Month Projection** (for example **Jul 2027**) to open the **Per-Month Derivation Sheet** showing the exact `+` / `-` / `=` waterfall from opening cash to closing cash.
3. Tap **What-If Simulator** in the top switcher:
   - Verify all **13 Preset Templates** (`Sofa`, `Vehicle`, `Phone Finance`, `Personal Loan`, `Credit Payoff`, `Balance Transfer`, `Asset Sale`, `Savings Change`, `Holiday`, `Salary Increase`, `Income Loss`, `Unexpected Repair`, `Debt Consolidation`) appear cleanly.
   - **Test negative validation:** Tap **Sofa**, enter an invalid date (e.g. `2027-01-01bad`) in **Purchase Date** (or clear **Scenario Name**), and tap **Save & Compare** — confirm the sheet scrolls smoothly to the top with a clear red error banner and does not save invalid data.
   - Close the modal and tap **Compare** on any saved scenario (or create a quick preview via **Quick Preview Without Saving**): confirm the **Isolated What-If preview** badge, Baseline vs Scenario delta tiles, dual-line **Scenario vs Baseline Curve** (`Spendable Balance | Net Worth`), and **Unconfirmed Assumptions** callout box.
   - Tap **Convert to Planned Events** on a saved scenario to inspect the explicit **`Convert to Planned Events?`** dialog listing every exact Planned Event or Debt that would be created — tap **Cancel** if you only want to inspect without changing real data, or **Confirm & Convert** when you genuinely want to commit a scenario.
4. Toggle **Dark Mode** from the Dashboard and return to **Analytics → 24-Month Forecast** and **What-If Simulator** to confirm crisp Dark Mode legibility.



---

## 2026-12-08 — Phase 11, Milestone 11.7: Biometric Sign-In & App Unlock (`expo-local-authentication` + Secure Session Restore)

### What Was Changed

- **Native Biometrics Dependency & App Config (`package.json`, `app.json`):**
  - Installed Expo SDK 55 `expo-local-authentication` (compatible with Expo Go SDK 55, Pixel 11 / Pixel 9a Android BiometricPrompt, and iOS Face ID / Touch ID with automatic device PIN/pattern fallback).
  - Configured the `expo-local-authentication` plugin and `ios.infoPlist.NSFaceIDUsageDescription` in `app.json`.
- **Hardware-Backed Biometric Vault & Auth Store (`src/services/auth/biometricAuth.ts`, `src/store/useAuthStore.ts`):**
  - Built `biometricAuth.ts` storing ONLY the encrypted Supabase `refresh_token` + user metadata (`cadence_biometric_vault_v1`) in `expo-secure-store` (zero plaintext passwords ever stored).
  - Enforced a strict verification gate: `unlockAndExchangeBiometricSession()` verifies `LocalAuthentication.authenticateAsync({ disableDeviceFallback: false })` BEFORE reading the vault or calling `POST /auth/refresh`, automatically rotates single-use GoTrue refresh tokens back into the vault, clears stale vaults on `401` expiry, and wipes any prior user's vault if a different user signs in on the same device.
  - Extended `useAuthStore` with biometric capability state, first-sign-in opt-in prompt trigger (`fromPasswordLogin: true`), `enableBiometricSignIn`, `disableBiometricSignIn`, `setAppLockEnabled`, `signInWithBiometrics`, `unlockAppWithBiometrics`, `lockAppIfEnabled`, and `forgetDeviceBiometrics` while keeping `useSettingsStore` and `useThemeStore` 100% cloud-backed.
- **Modular Biometric UI Across Login, Settings & App Root (Every `.tsx` Strictly `<500` Lines, Zero Emojis):**
  - Updated `LoginScreen.tsx` (`383L`) with a 1-tap **"Sign in with Fingerprint / Face"** card showing the saved account email, a `"Forget device"` link, and seamless email/password fallback on cancel, hardware failure, or expired session.
  - Created `BiometricEnrollPromptModal.tsx` (`166L`) prompting eligible first-time password sign-ins to enable biometric sign-in after verifying biometrics once.
  - Created `BiometricLockOverlay.tsx` (`194L`) locking the app on cold launch or background resume (`>= 3` second grace window in `App.tsx` so opening the Android file picker during bank statement import never spuriously locks mid-task), with a **"Sign In With Password Instead"** fallback.
  - Created `BiometricSecuritySection.tsx` (`326L`) inside `SecuritySettingsCard.tsx` (`130L`) with live hardware status detection, **Biometric Sign-In** and **Lock App on Launch & Resume** switches, inline guidance banners, and a **"Forget This Device"** confirmation dialog.
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/biometricAuth.spec.ts` (`23/23` suites, `105/105` tests PASS), marked `[x] Milestone 11.7` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and committed 4 visually audited `Pixel_10_Pro` screenshots + evidence report under `DOCS/ED-docs/cadence-prd/tests/milestone-11-7/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`23/23` suites, `105/105` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 11.7 files)
- `npx expo export --platform android`: **PASS** (`2,931` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` & Backend Auth Verification:** 4 visually audited screenshots (`Settings → Security Light`, `Unenrolled Fingerprint Guard`, `Forget This Device Dialog`, `Dark Mode Security`), `0` uncaught JS exceptions in `adb logcat`, live `POST /auth/refresh` verified (`HTTP 201` rotated token → `HTTP 200` `/user/profile`; invalid token → `HTTP 401`), plus `phase-0-to-2` live suite (`22/22` PASS, `0` leftover QA records).

### How to Test the Changes on the Frontend as a Software User and Human

1. **Test on your real Pixel 11 / Pixel 9a (with Fingerprint / Face Unlock enrolled in Android Settings):**
   - Open Cadence and sign in with your email and password on **Login**.
   - Immediately after signing in, confirm the **"Enable Fingerprint / Face Sign-In?"** modal appears explaining that zero passwords are saved — tap **Enable** and verify with your fingerprint, face, or device PIN.
   - Open **Settings → Security**: confirm the green status pill shows **`Fingerprint ready on this device`** (or Face Unlock), **Biometric Sign-In** is ON showing `Active for <your email>`, and optionally switch on **Lock App on Launch & Resume**.
   - **Test background-resume lock:** With **Lock App on Launch & Resume** ON, send Cadence to the background for at least 4 seconds, then reopen it — confirm the branded **Unlock Cadence** screen appears and unlocks cleanly with your fingerprint/face/PIN (or falls back smoothly if you tap **Sign In With Password Instead**).
   - **Test 1-tap returning Sign-In:** Tap **Log Out** in Settings. On **Login**, confirm the prominent **"Sign in with Fingerprint"** button appears with `"Saved for <your email>"`. Tap it once, touch your fingerprint sensor, and confirm you sign straight back into your Dashboard without typing your email or password.
   - **Test cancel & Forget This Device:** Log out, tap **Sign in with Fingerprint**, cancel the prompt — confirm a calm message appears and your email/password fields work right away. Sign back in, open **Settings → Security**, and tap **Forget This Device** → confirm the alert clears your saved biometric token while keeping your cloud account safe.
2. **Test on a device or emulator without biometrics enrolled:**
   - Open **Settings → Security**, confirm the status banner honestly explains that biometrics are not enrolled yet, tap **Biometric Sign-In** to see the calm amber guidance banner without any crash, and toggle **Dark Mode** from Dashboard to verify Dark Mode contrast.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.1: Create Expo Native Local AI Module (`modules/expo-local-ai`)

### What Was Changed

- **Native Kotlin Expo SDK 55 Module (`modules/expo-local-ai/`):**
  - Created `package.json`, `expo-module.config.json`, `android/build.gradle`, `android/src/main/AndroidManifest.xml`, and `app.plugin.js` (registered in `app.json`) automatically configuring `android.minSdkVersion=26`, `android.kotlinVersion=2.3.0` (aligned with `kotlin-gradle-plugin` so Expo SDK 55 compiles LiteRT-LM 0.20.1's Kotlin 2.4 metadata cleanly), and optional Pixel GPU OpenCL `<uses-native-library android:required="false" />` declarations (`libOpenCL.so`, `libOpenCL-pixel.so`, `libvndksupport.so`).
  - Built 4 focused Kotlin classes under `modules/expo-local-ai/android/src/main/java/expo/modules/localai/`:
    - `DeviceCapabilityInspector.kt`: Reads `ActivityManager.MemoryInfo` (`totalRamGb`, `availableRamGb`), maps `>= 11.0 GB` RAM (Pixel 11 reporting ~11.2–11.8 GB) to `"gemma-4-e4b"` and `< 11.0 GB` (Monica's 8 GB Pixel 9a) to `"gemma-4-e2b"`, scans `<filesDir>/cadence-models/` for installed `.litertlm` / `.task` files, and enforces canonical path-traversal-safe deletion.
    - `LiteRtLmRuntime.kt`: Wraps **Google AI Edge LiteRT-LM (`com.google.ai.edge.litertlm:litertlm-android:0.20.1`)** off the UI thread (`Mutex` + `Dispatchers.IO`) with automatic GPU-to-CPU backend fallback, reusable `Engine` lifecycle, text generation, multimodal `Content.ImageFile` receipt-vision readiness, and clean native memory release.
    - `AiCoreBridge.kt`: Wraps optional **Android AICore / ML Kit GenAI Prompt API (`com.google.mlkit:genai-prompt:1.0.0`)** behind defensive runtime guards so Pixel 11 exposes built-in Gemini Nano when available while Monica's Pixel 9a, emulators, older Android devices, iOS, Web, and Expo Go cleanly report `aicoreAvailable: false` (`aicoreStatus: "unavailable"`) with zero crashes.
    - `ExpoLocalAiModule.kt`: Exposes coroutine-backed Expo `AsyncFunction`s (`getDeviceCapabilitiesAsync`, `listInstalledModelsAsync`, `getModelsDirectoryAsync`, `loadModelAsync`, `generateTextAsync`, `generateWithImageAsync`, `generateWithAiCoreAsync`, `unloadModelAsync`, `deleteModelAsync`) and `OnDestroy` cleanup.
- **Typed JS/TS Bridge & App Facade (`modules/expo-local-ai/index.ts`, `src/ai/services/localAiModule.ts`):**
  - Used `requireOptionalNativeModule("ExpoLocalAi")` so Expo Go SDK 55, iOS, Web, and Jest never crash when the native binary is absent, returning deterministic fallback capabilities (`nativeModuleAvailable: false`) and throwing a friendly `LocalAiUnavailableError` if inference is invoked without a native Android build.
  - Added `src/ai/services/localAiModule.ts` with `CURATED_ON_DEVICE_MODELS`, `resolveRecommendedOnDeviceModel`, `inferLocalModelKeyFromFileName`, `buildTier1OnDeviceFallbackOrder` (Pixel 11: `gemma-4-e4b → gemma-4-e2b → aicore`; Pixel 9a: `gemma-4-e2b → gemma-4-e4b`), and `describeOnDeviceRuntimeStatus`.
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/localAiModule.spec.ts` (`24/24` suites, `111/111` tests PASS), marked `[x] Milestone 13.1` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and committed 4 audited `Pixel_10_Pro` screenshots + Gradle Kotlin compilation proof under `DOCS/ED-docs/cadence-prd/tests/milestone-13-1/`.

### Tests Run & Verification Result

- `npx expo-modules-autolinking search --platform android --json`: **PASS** (`expo-local-ai` linked cleanly, `0` duplicates)
- Isolated Android Prebuild + `./gradlew :expo-local-ai:compileDebugKotlin --no-daemon` against live Google Maven `litertlm-android:0.20.1` + `genai-prompt:1.0.0`: **PASS** (`BUILD SUCCESSFUL`, `0` errors, `0` warnings)
- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`24/24` suites, `111/111` tests, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 13.1 files)
- `npx expo export --platform android`: **PASS** (`2,931` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` Expo Go Verification:** 4 visually audited screenshots (`Dashboard Light`, `AI Assistant Light`, `Settings Light`, `Dashboard Dark`), `0` uncaught JS exceptions in `adb logcat`, `0` unexpected `4xx`/`5xx` backend responses.

### How to Test the Changes on the Frontend as a Software User and Human

1. **Test Expo Go compatibility today (on your phone or Android emulator):**
   - Start Cadence in **Expo Go SDK 55** as usual (`npx expo start`).
   - Open **Dashboard**, tap **AI Assistant**, open **Settings** (top-right gear icon), and toggle **Light ⇄ Dark Mode**.
   - Confirm everything loads smoothly with zero red error screens or crashes — even though Expo Go does not include custom native Android C++/Kotlin code, the new `modules/expo-local-ai` bridge falls back cleanly without interrupting your daily app usage.
2. **Note about seeing On-Device AI buttons in the UI (coming next in Milestones 13.2–13.4):**
   - Milestone 13.1 delivers the underlying Android native engine and capability detector (`modules/expo-local-ai`). No new visible buttons were added to Settings or Chat yet.
   - In **Milestone 13.2** (the very next task), **Settings → AI Provider Priority** will display your phone's detected RAM (`12 GB` on Pixel 11 recommending **Gemma 4 E4B**; `8 GB` on Monica's Pixel 9a recommending **Gemma 4 E2B**), live AICore status badge, and 1-tap in-app model downloader — and once you install an **EAS Android development or preview build** (`eas build --platform android --profile preview`), your phone will execute LiteRT-LM and optional AICore natively on-device!


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.2 (+ Option B Polish): On-Device Model Downloader, Per-Tier Model Selector, Detected Device Banner & Pixel 11 Built-in Gemini Nano 4 TPU Profiles

### What Was Changed

- **4-Provider Cloud-Backed Settings Store (`src/ai/types/ai.ts`, `src/services/user/user.ts`, `src/store/useSettingsStore.ts`):**
  - Split **Phone (`on_device`)** and **Mac (`ollama`)** into distinct providers with 4 quick presets (**Phone First**, **Mac First**, **OpenAI First**, **Gemini First**), up/down reordering, **"Local Only — Never Call Paid Cloud"** toggle (`ai_local_only`), and per-tier model overrides (`ai_tier_models`), persisted 100% per-user in Supabase `public.profiles` via `PUT /user/profile` (zero local storage for user preferences) so Eduardo (Pixel 11) and Monica (Pixel 9a) configure their phones independently.
- **Native Pixel 11 Built-in Gemini Nano 4 [TPU] Upgrade (`modules/expo-local-ai/android/src/main/java/expo/modules/localai/AiCoreBridge.kt`, `ExpoLocalAiModule.kt`, `modules/expo-local-ai/index.ts`, `src/ai/services/localAiModule.ts`):**
  - Upgraded `AiCoreBridge.kt` to probe and target all 4 **Android AICore** TPU profiles via `com.google.mlkit:genai-prompt:1.0.0` (`ModelPreference.FULL` / `FAST` × `ModelReleaseStage.STABLE` / `PREVIEW` → `aicore:full`, `aicore:fast`, `aicore:full_preview`, `aicore:fast_preview`), query live `getBaseModelName()`, and support multimodal receipt vision via `ImagePart(bitmap)` (`generateWithAiCoreImageAsync`).
  - Added real Android phone detection (`formatAndroidDeviceName` + `formatDetectedDeviceHeadline`) so both Expo Go and native Android builds display the detected phone model and personalized best-model banner (e.g., `Google Pixel 11 · 12 GB RAM`, `Google Pixel 9a · 8 GB RAM`, or `Android Emulator · Expo Go Preview`), plus clear copy confirming Cadence runs completely independently of Google AI Edge Gallery.
- **Resumable Local Model Downloader & File Importer (`src/ai/services/localModelDownloader.ts`, `src/ai/hooks/useOnDeviceModelManager.ts`):**
  - Integrated verified ungated Hugging Face LiteRT-LM downloads for **Gemma 4 E2B (~2.6 GB)** and **Gemma 4 E4B (~3.7 GB)** using `expo-file-system/legacy` (`createDownloadResumable`) with live progress tracking, pause/resume, cancel + `.part` cleanup, minimum-size verification, `expo-document-picker` `.litertlm`/`.task` import with extension validation, and path-traversal-safe deletion.
- **Modular Settings UI (Every `.tsx` Strictly `< 500` Lines, Zero Emojis):**
  - Upgraded `AiRoutingSettingsCard.tsx` (`454L`) with 4 presets, the **Local Only — Never Call Paid Cloud** switch (displaying `Paused` badges on OpenAI/Gemini when ON), 4 distinct provider rows, and `<AiTierModelSelector />` (`299L`) under every tier supporting curated presets, auto-discovered installed local/Mac models, dynamically injected built-in Pixel TPU chips (strictly on AICore-capable phones), and custom model name inputs.
  - Built `OnDeviceModelManagerCard.tsx` (`417L`), `BuiltInAiCoreModelsSection.tsx` (`165L`, strictly hardware-gated to `aicoreModels.length > 0` so Eduardo's Pixel 11 shows all 4 built-in TPU profiles with 0 GB download while Monica's Pixel 9a and Expo Go never see unsupported AICore UI), and `OnDeviceModelOptionRow.tsx` (`279L`), wired cleanly into `SettingsScreen.tsx` (`316L`).
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/localModelSettings.spec.ts` and updated `localAiModule.spec.ts`, `useSettingsStore.spec.ts`, and `aiFrontend.spec.ts` (`25/25` suites, `117/117` tests PASS), re-compiled Kotlin natively with Gradle (`BUILD SUCCESSFUL in 22s`, `0` warnings), marked `[x] Milestone 13.2` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and committed 8 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-13-2/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`25/25` suites, `117/117` tests, `0` failed, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 13.2 files)
- `npx expo export --platform android`: **PASS** (`2,945` modules bundled, `0` errors)
- Isolated Android Prebuild + `./gradlew :expo-local-ai:compileDebugKotlin --no-daemon`: **PASS** (`BUILD SUCCESSFUL in 22s`, `0` errors, `0` warnings)
- **Live `Pixel_10_Pro` & Companion Backend Verification:** 8 visually audited screenshots (`4-Provider Priority Light`, `Phone First + Local Only`, `Inline Empty Custom Model Validation`, `Custom Tier Model Saved`, `Detected Device Banner & On-Device Models Card Light`, `Expanded Setup Guide`, `Dark Mode On-Device Models`, `Clean Hardware-Gated Phone Tier Presets`), `0` uncaught JS exceptions in `adb logcat`, plus `13/13` live backend HTTP & cross-partner RLS checks PASS (`0` leftover QA records).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open Cadence and tap the **Settings** gear icon in the top-right corner of the Dashboard.
2. **Test 4-Provider Priority & Local Only:**
   - In **AI Provider Priority**, tap **Phone First**, **Mac First**, **OpenAI First**, and **Gemini First** — confirm the 4 numbered cards (**Phone (On-Device)**, **Mac (Local Ollama)**, **OpenAI Cloud**, **Google Gemini**) reorder immediately, and try moving any tier with the up/down arrows.
   - Switch **Local Only — Never Call Paid Cloud** ON — confirm the description updates to explain that OpenAI and Gemini are skipped and both cloud badges change to amber **`Paused`**. Pull down to refresh Settings to verify your choices stay saved in the cloud (and sign in as Monica on Pixel 9a to verify her settings stay completely independent from yours!).
3. **Test Per-Tier Model Selector (Hardware-Gated Phone Presets + Custom Model Name):**
   - Under **Phone (On-Device)**, tap **Preferred model** to expand it:
     - On **Expo Go** or **Monica's Pixel 9a**: confirm you only see clean LiteRT-LM choices (**Use Default**, **Gemma 4 E4B**, **Gemma 4 E2B**) with zero unsupported AICore clutter.
     - On **Eduardo's Pixel 11** (once built as a native Android APK): confirm your detected **Gemini Nano 4 Full [TPU]** / **Fast [TPU]** / **Preview [TPU]** chips automatically appear right alongside Gemma 4 E4B and E2B!
   - Under **Mac (Local Ollama)** (or any tier), tap **Save** with an empty custom field to verify the red plain-English helper message appears cleanly below the box; then type any custom model name (for example `qwen3:8b`) and tap **Save**, pull to refresh to confirm it persists, and tap **Use Default** to return to the guided default.
4. **Test Detected Device Banner, Built-in Pixel TPU & All 3 LiteRT-LM Setup Paths:**
   - Scroll to **On-Device Phone AI Models** and check the top **Detected Phone Banner**: confirm it displays your real phone name (e.g. `Google Pixel 11`, `Google Pixel 9a`, or `Android Emulator · Expo Go Preview`), your personalized best-model match, and a calm note confirming you can uninstall Google AI Edge Gallery anytime because Cadence talks directly to Android AICore and runs LiteRT-LM inside Cadence itself.
   - On **Eduardo's Pixel 11 (native build)**: confirm the **Built-in on your Pixel (0 GB download)** section lists your available **Gemini Nano 4 Full [TPU]**, **Fast [TPU]**, and **Preview [TPU]** profiles with 1-tap **"Use this model"** selection (and stays completely hidden on Monica's Pixel 9a and Expo Go).
   - **Path 1 (In-App Download):** On Wi-Fi, tap **Download in App** on Gemma 4 E2B or E4B to watch the live progress bar and test **Pause**, **Resume**, **Cancel**, or **Delete** once finished.
   - **Path 2 (Browser + Import):** Tap **Open Model Page** to open the official Hugging Face model page in Chrome, or tap **Import Downloaded `.litertlm` File** (trying a non-model file like a PDF shows a clear plain-English message; selecting a `.litertlm` file imports it right into Cadence).
   - **Path 3 (Setup Guide & Dark Mode):** Tap **Step-by-step setup guide** to read all 3 plain-English steps, then switch to **Dark Mode** from the Dashboard and reopen Settings to confirm crisp readability.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.3: Wire Tier-1 On-Device Inference & Two-Layer Free Local Fallback Into `AiChatService`

### What Was Changed

- **Tier-1 On-Device Inference & Two-Layer Free Local Fallback (`src/ai/services/localAi.ts`, `src/services/localAi.ts`, `src/ai/services/aiChat.ts`):**
  - Built `buildRoutingSegments()` splitting any 4-provider order into true contiguous client (`on_device`) vs server (`ollama`/`openai`/`gemini`) segments so **`Phone First`** tries `Phone → Mac → OpenAI → Gemini`, **`Mac First`** genuinely tries `Mac → Phone → OpenAI → Gemini` (via `strictProviderOrder: true`) before ever touching paid cloud APIs, and **`Local Only`** strictly drops OpenAI & Gemini everywhere.
  - Built `resolveTier1CandidateChain()` enforcing RAM-aware Tier-1 internal fallback (**Pixel 11:** user override → installed `Gemma 4 E4B` → installed `Gemma 4 E2B` → ready `Gemini Nano 4 Full / Fast / Preview [TPU]`; **Pixel 9a:** installed `Gemma 4 E2B` → optional `Gemma 4 E4B`, cleanly skipping unavailable AICore).
  - Built `runOnDeviceChat()` orchestrating privacy-safe NestJS context (`POST /ai/local/context`), on-device LiteRT-LM or Pixel 11 AICore TPU inference, and NestJS interpretation (`POST /ai/local/interpret`) for multi-turn deterministic read/simulation tools (up to 3 turns) and 100% Human-in-the-Loop editable Draft Confirmation Cards (`POST /ai/confirm-action`), plus graceful offline-mode replies when disconnected.
  - Wired `AiChatService.chat()` cleanly through `executeRoutedAiChat()` while keeping explicit Phone chips 100% honest (zero silent paid cloud billing when a model isn't downloaded or when running in Expo Go).
- **Hardware-Gated Phone Model Chips in `ModelSelectorBar` & `AiChatThread` (Strictly `< 500` Lines, Zero Emojis):**
  - Extended `AiModelOption` (`src/ai/types/ai.ts`), added the `Smartphone` icon (`lucide-react-native`) in `ModelSelectorBar.tsx` (`126L`), and upgraded `AiChatThread.tsx` (`436L`) to merge `buildOnDeviceModelOptions(capabilities)` right after `Auto (My Order)` — showing detected Pixel 11 `Gemini Nano 4 [TPU]` chips strictly on AICore hardware while hiding AICore cleanly on Monica's Pixel 9a & Expo Go — and passing `aiLocalOnly` + `aiTierModels` on every chat request.
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/localAiRouting.spec.ts` (`26/26` suites, `126/126` tests PASS), marked `[x] Milestone 13.3` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and committed 5 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-13-3/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`26/26` suites, `126/126` tests, `0` failed, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 13.3 files)
- `npx expo export --platform android`: **PASS** (`2,946` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` & Companion Backend Verification:** 5 visually audited screenshots (`ModelSelectorBar Hardware-Gated Phone Chips Light`, `Explicit Phone Chip Expo Go Honesty Guard`, `Live Phone First -> Mac Ollama gemma4:latest Fallback (£3,154.27, £0 cloud spend)`, `Local Only Blocking Direct GPT-5.4 Mini Chip`, `Dark Mode AI Assistant`), `0` uncaught JS exceptions in `adb logcat`, plus `12/12` live backend HTTP, Draft Parity & Cross-Partner RLS checks PASS (`0` leftover QA records).

### How to Test the Changes on the Frontend as a Software User and Human

1. Open **Cadence** and tap the **AI Assistant** tab (or open the Copilot modal from Dashboard).
2. **Verify Hardware-Gated Phone Chips in the Top Model Bar:**
   - On **Expo Go** or **Monica's Pixel 9a**: confirm you see **`Auto (My Order)`**, **`Phone Gemma 4 E2B`**, and **`Phone Gemma 4 E4B`** with phone icons — and **zero** unsupported AICore chips.
   - On **Eduardo's Pixel 11** (installed Android APK build): confirm your detected **`Gemini Nano 4 Full [TPU]`** and **`Fast [TPU]`** chips automatically appear right after **`Auto (My Order)`** alongside Gemma 4 E4B/E2B.
3. **Test Explicit Phone Chip Honesty:**
   - In Expo Go (or on a phone without that `.litertlm` downloaded yet), tap **`Phone Gemma 4 E2B`** and tap **`Safe to Spend today`**. Confirm Cadence shows a clear plain-English message explaining what's needed instead of silently calling OpenAI/Gemini behind your back.
4. **Test Live Two-Layer Free Local Fallback (`Phone First` → `Mac Ollama`):**
   - Open **Settings → AI Provider Priority**, tap **Phone First**, return to **AI Assistant**, select **`Auto (My Order)`**, and tap **`Safe to Spend today`**.
   - In Expo Go, confirm Cadence smoothly falls over to your local **Mac Ollama (`gemma4:latest`)** and replies with your exact live GBP Safe to Spend figure (`£0.00` cloud spend). On a native Android APK with a phone model or Pixel 11 TPU ready, confirm it answers straight on your phone and produces editable Draft Confirmation Cards for any write request (such as `"Log £12 at Tesco on HSBC"`).
5. **Test Strict `Local Only` Protection & Dark Mode:**
   - Switch **Local Only — Never Call Paid Cloud** ON in **Settings**, return to **AI Assistant**, scroll the model bar to **`GPT-5.4 Mini`**, and send any question — confirm Cadence blocks paid cloud immediately with `"Local Only mode is enabled. Paid cloud providers are blocked in your Settings."`, then verify **Dark Mode** contrast cleanly.


---

## 2026-12-09 — Part D, Phase 13, Milestone 13.4: Multimodal Receipt Photo Scanner (`AiChatScreen` & `TransactionsScreen`)

### What Was Changed

- **Native Image Picker & Biometric Lock Grace (`package.json`, `app.json`, `src/services/auth/biometricAuth.ts`):**
  - Installed Expo SDK 55 `expo-image-picker` and configured the `"expo-image-picker"` plugin in `app.json` with plain UK English camera & photo library permission strings.
  - Added `runWithBackgroundLockSuspended` in `biometricAuth.ts` so photographing a receipt in the Android Camera app never spuriously triggers the Biometric Lock Overlay mid-capture.
- **Hybrid 4-Tier Receipt Vision Service (`src/ai/services/receiptScanner.ts`, `src/ai/services/aiChat.ts`):**
  - Built `pickReceiptImage("camera" | "gallery")` with calm permission-denied handling and `scanReceiptHybrid()` honoring your 4-provider order & `Local Only` switch:
    - **Tier 1 (Phone On-Device Vision on Android APK):** Runs `LiteRT-LM` (`loadModel({ enableVision: true })` + `generateWithImage`) or Pixel 11 Built-in `Gemini Nano 4 [TPU]` (`generateWithAiCoreImage`) locally and sends ONLY the extracted JSON text (`rawExtractionJson`) to `POST /ai/receipt/scan` so the receipt photo never leaves your phone.
    - **Tier 2/3 Fallback:** Falls over cleanly to Mac Ollama Gemma 4 vision → Gemini 3.8 Flash / OpenAI vision via `POST /ai/receipt/scan`, strictly blocking paid cloud when **Local Only** is ON.
- **Modular Receipt Scanner UI Across Both Screens (Strictly `< 500` Lines, Zero Emojis):**
  - Built `ReceiptCaptureOptions.tsx` (`188L`) and `ReceiptScannerModal.tsx` (`391L`) supporting both `"transactions"` mode (renders your editable `<TransactionDraftCard />` directly inside the modal and refreshes the ledger via `useFinanceRefreshStore` on Confirm) and `"chat"` mode (inserts the scanned receipt + editable `<TransactionDraftCard />` straight into the AI conversation).
  - Upgraded `TransactionsScreen.tsx` (`459L`) with a clean two-row header preserving spacious `< Month Year >` navigation plus symmetrical **`Scan Receipt`** & **`Import Statement`** buttons, and upgraded `AiChatThread.tsx` (`498L`) with an accessible `Camera` icon button beside the chat input dock.
- **Tests & Proof-of-Work Evidence:**
  - Added `src/tests/receiptScanner.spec.ts` (`27/27` suites, `132/132` tests PASS), marked `[x] Milestone 13.4` in `DOCS/PRD.md`, updated `DOCS/ED-docs/cadence-prd/tests/README.md`, and committed 6 visually audited `Pixel_10_Pro` screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-13-4/`.

### Tests Run & Verification Result

- `npx tsc --noEmit`: **PASS** (`0` errors)
- `npm test`: **PASS** (`27/27` suites, `132/132` tests, `0` failed, `0` skipped)
- `npx expo lint`: **PASS** (`0` errors, `0` warnings in Milestone 13.4 files)
- `npx expo export --platform android`: **PASS** (`2,953` modules bundled, `0` errors)
- **Live `Pixel_10_Pro` & Companion Backend Verification:** 6 visually audited screenshots (`TransactionsScreen Scan Receipt + Import Bar`, `ReceiptScannerModal Capture Light`, `Real Tesco Express £5.55 Preview`, `Live Mac Ollama gemma4:latest Vision -> Editable TransactionDraftCard with 50/50 Split`, `AiChatScreen Camera Button Light`, `Dark Mode ReceiptScannerModal`), `0` uncaught JS exceptions in `adb logcat`, plus `7/7` live backend multimodal vision & Cross-Partner RLS checks PASS (`0` leftover QA records).

### How to Test the Changes on the Frontend as a Software User and Human

1. **Test from Transactions:**
   - Open **Cadence → Transactions** and tap **`Scan Receipt`** beside **`Import Statement`**.
   - Tap **Take Receipt Photo** (to photograph a real till receipt) or **Choose From Gallery** (to pick a saved receipt photo).
   - Optionally type a split hint like `"Split 50/50 with Monica"`, then tap **`Scan Receipt`**.
   - Confirm the merchant, GBP (`£`) total, date, suggested category, account, and couple split appear inside the editable **`DRAFT TRANSACTION`** card — tap **Edit** to tweak any field, **Reject** to cancel without saving, or **Confirm** to post it live to your ledger!
2. **Test from AI Assistant:**
   - Open **Cadence → AI Assistant** and tap the **Camera** icon to the left of the message box.
   - Choose or photograph a receipt and tap **Scan Receipt** — confirm the assistant drops the scanned summary and editable **`DRAFT TRANSACTION`** card right into your chat thread.
3. **Test Privacy, Local Only & Dark Mode:**
   - Toggle **Local Only — Never Call Paid Cloud** in **Settings** to confirm receipt vision skips paid cloud cleanly, and switch to **Dark Mode** from the Dashboard to verify crisp contrast across the scanner modal.


---

## 2026-12-09 — Phase 13, Milestone 13.5: Public Multi-User AI Governance, Super Admin Role, Encrypted BYOK & Direct LAN Ollama

### What Was Changed
- **Typed BYOK & Direct Phone-to-LAN Ollama Layer (`src/ai/services/aiCredentials.ts`):**
  - Added `AiCredentialsService` calling NestJS `/ai/credentials` (`GET`, `PUT`, `POST /test`, `DELETE /:provider`) — zero direct `supabase.from()` calls and zero local storage.
  - Added `isPrivateLanOllamaUrl`, `normalizeOllamaBaseUrl`, `testDirectLanOllama` (probes `<url>/api/tags` directly from the phone over Wi-Fi with a 3.5s timeout), and `runDirectLanOllamaChat` (multi-turn `/ai/local/context` → `<url>/api/chat` → `/ai/local/interpret` with 1:1 Draft Card parity).
- **Hybrid Router & Store Integration:**
  - Extended `src/services/user/user.ts` with read-only `role?: "super_admin" | "user"` and updated `src/store/useSettingsStore.ts` to hydrate `userRole` and `personalOllamaLanUrl` from Supabase and clear both cleanly on `resetSettings()`.
  - Updated `src/ai/services/localAi.ts`, `src/ai/services/aiChat.ts`, `src/ai/services/receiptScanner.ts`, `src/ai/utils/chatResponseGuard.ts`, and `src/ai/components/AiChatThread.tsx` (`486L`) so a saved `direct_lan` Personal Ollama URL executes straight from the user's phone over home Wi-Fi in both direct and hybrid `Auto` routing.
- **Modular Settings UI (`< 500` lines, zero emojis):**
  - Built `src/ai/components/AiCredentialsSettingsCard.tsx` (`347L`) and `src/ai/components/AiCredentialProviderRow.tsx` (`218L`) and mounted them in `src/screens/settings/SettingsScreen.tsx` (`320L`), featuring the role status banner, masked key previews, instant input clearing on save, 1-tap **Test Connection**, and **Remove** confirmation alerts.
- **Unit & Guardrail Tests (`src/tests/aiGovernanceByok.spec.ts`):**
  - Added tests covering private LAN URL classification, SSRF metadata rejection, direct LAN `/api/tags` probe and multi-turn chat, hybrid `direct_lan` segment routing, store role hydration/reset, `< 500`-line limits, zero emojis, and zero `supabase.from()`.

### Tests & Verification Results
- **Phase 1 Automated Gate:** `npx tsc --noEmit` (`0` errors), `npm test` (**28/28 suites, 139/139 tests passed**), `npx expo lint` (`0` errors), Android Metro export (`2,956` modules, `0` errors).
- **Phase 2 Live Android Emulator (`Pixel_10_Pro` / `emulator-5554`):** Verified 4 live screenshots under `DOCS/ED-docs/cadence-prd/tests/milestone-13-5/screenshots/` covering Light & Dark Mode rendering, `Super Admin · Managed AI Included` banner, SSRF metadata blocking, empty OpenAI validation, saving & live 1-tap testing direct LAN Ollama (`Connected directly on your home Wi-Fi (4 models ready)`), and Delete confirmation (`0` uncaught JS exceptions in `adb logcat`, `0` backend `5xx` errors, `0` leftover credentials in Supabase Cloud).

### How to Test the Changes on the Frontend as a Software User and Human
1. Open Cadence signed in as **Eduardo** (or **Monica**) and open **Settings** from the top-right gear button on your Dashboard.
2. Scroll to **AI Keys & Access**: verify you see **`Super Admin · Managed AI Included`** with three panels (**OpenAI API Key**, **Google Gemini API Key**, and **Personal Ollama URL**).
3. **Verify Security & Validation:**
   - Tap **Save** under **OpenAI API Key** while empty — confirm it calmly tells you to paste your key first.
   - Enter `http://169.254.169.254/latest/meta-data` in **Personal Ollama URL** and tap **Save** — confirm it blocks the unsafe address inline.
4. **Verify Direct Home Wi-Fi Ollama & 1-Tap Test:**
   - Enter your local Ollama URL (e.g. `http://192.168.1.50:11434` on your Pixel on home Wi-Fi, or `http://10.0.2.2:11434` on the Android emulator) and tap **Save**.
   - Confirm the badge switches to **`Direct Home Wi-Fi`** and tap **Test Connection** — confirm it reports how many models are ready right over your Wi-Fi.
   - Tap the red trash button and confirm **Remove** — confirm the URL disappears cleanly and the badge returns to **`Not set`**.
5. **Verify Dark Mode & Privacy:** Toggle Dark Mode on the Dashboard and re-open **Settings → AI Keys & Access** to confirm crisp contrast; if you test saving a personal OpenAI/Gemini key, confirm the text field clears immediately and only a masked preview is ever shown again.


---

## 2026-12-09 — Phase 14, Milestone 14.1: Docs Cleanup, Legacy Archival & AI Guide Consolidation

### What Was Changed
- **Deleted Obsolete Docs:** Removed `DOCS/supabase_migrations.md` (obsolete Edge Function proxy doc) and `DOCS/EXPO_CLEAN_SLATE_SETUP_GUIDE.md` (obsolete port `54321` local clean-slate doc).
- **Archived Legacy Maps:** Moved `DOCS/rebuild_map.md` → `DOCS/archive/rebuild_map.md` and `DOCS/APP_CONCEPT_AND_ARCHITECTURE_MAP.md` → `DOCS/archive/APP_CONCEPT_AND_ARCHITECTURE_MAP.md` with archive headers so root `DOCS/` stays clean while preserving history.
- **Marked Milestone 14.1 `[x]`** in `DOCS/PRD.md` alongside backend consolidation of `AI_ARCHITECTURE_GUIDE.md`.

### Tests & Verification Results
- Verified `0` broken references across source, tests, and active docs.
- `npx tsc --noEmit` (`0` errors), `npm test` (**28/28 suites, 139/139 tests passed**), `npx expo lint` (`0` errors).

### How to Test the Changes on the Frontend as a Software User and Human
1. Since Milestone 14.1 modifies documentation only (zero runtime source files touched), launch Cadence on your phone or Android emulator and verify all 5 main tabs (**Dashboard**, **AI Assistant**, **Money Hub**, **Transactions**, **Analytics**) and **Settings** continue operating identically.
2. Inspect `finance-app/DOCS/` and `finance-app/DOCS/archive/` to verify obsolete guides are removed and historical maps are neatly archived.


---

## 2026-12-09 — Phase 14, Milestones 14.2 & 14.3: Core Docs Sync, Dead-Code Cleanup, Quality Guardrails & Release `v1.1.0`

### What Was Changed
- **Milestone 14.2 — Documentation Sync:**
  - Rewrote `DOCS/frontend_architecture.md`, `DOCS/architecture.md`, `DOCS/production-deployment-guide.md` (correcting user-JWT RLS trust model, documenting `AI_CREDENTIALS_ENCRYPTION_KEY` on Render, `v1.1.0` EAS APK build vs GitHub OTA workflow), and `DOCS/USER_SETUP_GUIDE.md` to 100% match shipped `v1.1.0` features.
- **Milestone 14.3 — Dead-Code Cleanup, Zero-Warning Lint & `v1.1.0` Release Bump:**
  - Deleted verified unused dead files `src/ai/components/AiFloatingButton.tsx` and `src/components/money-hub/BillsTab.tsx`.
  - Cleaned up the final `expo lint` warning in `src/services/core/apiClient.ts` (`create as createAxios`) achieving **`0` errors, `0` warnings**.
  - Bumped release version to **`1.1.0`** in `app.json`, `package.json`, and `src/screens/settings/SettingsScreen.tsx` footer (`Cadence v1.1.0`) so `runtimeVersion.policy: "appVersion"` cleanly isolates `v1.1.0` native builds from `v1.0.0`.
  - Added permanent automated full-app guardrail suite `src/tests/phase14QualityGuards.spec.ts` proving every `.tsx` file is `< 500` lines (max `489` lines), `0` emojis across `.tsx`, `0` `supabase.from()`, `0` `AsyncStorage`/`localStorage`, and `v1.1.0` version parity.
  - Marked Milestones `14.2` & `14.3` `[x]` in `DOCS/PRD.md` (**100% of Master PRD complete**).

### Tests & Verification Results
- `npx tsc --noEmit`: **`0` errors**
- `npm test`: **`29/29` suites, `143/143` tests passed** (0 failed, 0 skipped)
- `npx expo lint`: **`0` errors, `0` warnings**
- `npx expo export --platform android`: **`2,956` modules bundled, `0` errors**

### How to Test the Changes on the Frontend as a Software User and Human
1. Build and install the **`Cadence v1.1.0`** Android preview APK (`npx eas-cli build --platform android --profile preview`) on **Eduardo's Pixel 11** and **Monica's Pixel 9a** (or preview JS updates instantly in Expo Go).
2. Open **Settings**: verify the bottom footer displays **`Cadence v1.1.0`**, **Security** unlocks with your fingerprint/face, **On-Device Phone AI Models** detects your exact phone model & RAM (and built-in Gemini Nano 4 TPU on Pixel 11), and **AI Keys & Access** shows **`Super Admin · Managed AI Included`**.
3. Walk through all 5 tabs (**Dashboard**, **AI Assistant** with Receipt Camera, **Money Hub** with Calendar/Debts/Savings/Budgets, **Transactions** with Statement Import & Receipt Scanner, and **Analytics** with 24-Month Forecast & What-If Simulator) in both Light and Dark Mode to verify everything runs smoothly end-to-end.


---

## 2026-12-09 — Fix EAS Android `:app:assembleRelease` Build (`Kotlin 2.3.0` × `react-native-gesture-handler`)

### What Was Changed
- Updated `modules/expo-local-ai/app.plugin.js` to add an idempotent `withGestureHandlerKotlin23Compat` Android prebuild step (`patchGestureHandlerKotlinSource`) that patches `node_modules/react-native-gesture-handler/android/src/main/java/com/swmansion/gesturehandler/react/RNGestureHandlerModule.kt:173` (`it.rootView.rootViewTag == rootViewTag` → `it.rootView.getRootViewTag() == rootViewTag`).
- Preserved `react-native-gesture-handler@~2.30.0` (exact Expo SDK 55 version — zero Expo Go drift, zero extra npm packages).
- Added unit regression test in `src/tests/localAiModule.spec.ts` validating both patching and idempotency.

### Why It Was Changed
- `modules/expo-local-ai/app.plugin.js` requires Kotlin `2.3.0` to read `litertlm-android:0.20.1` Kotlin 2.4 metadata. Under Kotlin `2.3.0`, `react-native-gesture-handler@2.30.1` failed `:react-native-gesture-handler:compileReleaseKotlin` on EAS Build because local variable `val rootViewTag` shadowed `ReactRootView.rootViewTag` (`Function invocation 'getRootViewTag()' expected`).

### Tests & Verification Results
- **Full Real Local Android Release Build:** Ran `npx expo prebuild --platform android --clean` followed by `./android/gradlew -p android :app:assembleRelease --no-daemon`: **`BUILD SUCCESSFUL` across all `738` Gradle tasks**, producing signed **`app-release.apk` (`130 MB`)** with `:react-native-gesture-handler:compileReleaseKotlin`, `:expo-local-ai:compileReleaseKotlin`, `:expo-image-picker`, `:expo-local-authentication`, CMake, DEX, LintVital, and native `.so` packaging all passing cleanly.
- **Automated Frontend Checks:** `npx tsc --noEmit` (`0` errors), `npm test` (`29/29` suites, `144/144` tests passed), `npx expo lint` (`0` errors, `0` warnings).

### How to Test the Changes on the Frontend as a Software User and Human
1. Push `develop` and `main` (`git push origin develop main`) and re-run `npx eas-cli build --platform android --profile preview` inside `finance-app`.
2. Confirm the EAS Android build completes cleanly and provides the `Cadence v1.1.0` APK download link/QR code.
3. Install the `v1.1.0` APK on Eduardo's Pixel 11 and Monica's Pixel 9a, open **Settings**, confirm **`Cadence v1.1.0`**, test gesture navigation across all 5 tabs, and verify **Biometric Unlock**, **Receipt Photo Scanner**, and **On-Device Phone AI** all run smoothly.


---

## 2026-12-09 — Production Security Hardening, `expo-doctor` 20/20 & Public Portfolio Readiness

### What Was Changed
- **Removed Legacy `/db/query` Proxy:** Created typed `src/services/auth/auth.ts` (`AuthService.updatePassword`), migrated `SecuritySettingsCard.tsx` to `AuthService.updatePassword` via `apiClient` (`15s` request timeout), removed email logging from `useAuthStore.ts`, deleted legacy `src/services/core/supabase.ts` & `src/tests/supabase.spec.ts`, and added `src/tests/authService.spec.ts`.
- **Expo SDK 55 Alignment (`expo-doctor` 20/20):** Ran `npx expo install --fix` and installed `expo-system-ui` (aligning `expo ~55.0.32`, `react-native 0.83.10`, `expo-updates ~55.0.33`, `expo-secure-store`, `expo-constants`, `expo-linear-gradient`, `react-native-svg`, `jest-expo`, `@types/jest`).
- **Public Portfolio Readiness:** Added `SECURITY.md`, added `modules/*/android/build/` to `.gitignore`, removed personal bank statement PDFs and WhatsApp screenshot from `DOCS/`, and anonymized all tracked personal emails, live infra hostnames, and LAN IPs across `DOCS/` and `AGENTS.md`.

### Tests & Verification Results
- `npx --yes expo-doctor`: **`20/20 checks passed. No issues detected!`**
- `npx tsc --noEmit`: **`0` errors** · `npm test`: **`29/29` suites passed** · `npx expo lint`: **`0` errors, `0` warnings**
- **Full Clean Local Android Release Build (`gradlew :app:assembleRelease`):** **`BUILD SUCCESSFUL` (`738/738` tasks executed, `131 MB` `app-release.apk`)** on upgraded React Native `0.83.10` + Expo `55.0.32` + `expo-system-ui` + `modules/expo-local-ai`.
- Tracked-file privacy regex scan: **`0` personal email/live-infra/bank-PDF matches**.

### How to Test the Changes on the Frontend as a Software User and Human
1. Push `develop` and `main` on both repositories, then run `npx eas-cli build --platform android --profile preview` inside `finance-app`.
2. Download and install the built **`Cadence v1.1.0`** APK on your Pixel 11 and Pixel 9a.
3. Verify login, biometric unlock, **Settings → Security → Change Password**, **Settings → AI Keys & Access**, **Settings → On-Device Phone AI Models**, **Receipt Scanner**, and smooth Light/Dark system bar styling (`expo-system-ui`) across all 5 tabs.


---

## 2026-12-10 — PRD Expansion: Added Part F (Phases 15–20) Post-Launch Audit, Financial Correctness & Multilingual Roadmap

### What Was Changed
- Updated [`DOCS/PRD.md`](./PRD.md) header status/date and appended **Part F: Post-Launch Real-World Audit, Financial Correctness, Multilingual AI/UI & Hardening (Phases 15–20)**:
  - **Phase 15 (`15.1`–`15.3`):** AI Chat Android keyboard obstruction fix, `120s` local AI timeout override, Mac local Ollama default alignment to `gemma4:latest` + direct-LAN discovery, and Money Hub tab-bar vertical stretch fix (`15.1`); manual & AI recurring bills persistence + removing duplicate scope/shared toggles (`15.2`); Calendar virtual bill editing and unified 1-tap Income Receipt reconciliation into account balances & Analytics (`15.3`).
  - **Phase 16 (`16.1`–`16.2`):** Interest-inclusive contractual debt balance semantics (zero double-counted APR), unknown-APR & final-instalment support, and like-for-like progress percentages.
  - **Phase 17 (`17.1`–`17.2`):** Authoritative server-side UUID→Name sanitizer across all AI tiers (including choice pills & tapped user bubbles) and multilingual AI Copilot (`en-GB` & European Portuguese `pt-PT`) preserving GBP (`£`) math & language-neutral tool contracts.
  - **Phase 18 (`18.1`–`18.4`):** Full App UX Simplification — clean flat Money Hub & unified Income/Bills/Calendar (`18.1`), simplified plain-English Dashboard metrics & stale/cross-scope alert fix (`18.2`), redesigned useful Analytics removing triple-stacked filter clutter (`18.3`), and Android keyboard-safe forms + cross-screen refresh QA (`18.4`).
  - **Phase 19 (`19.1`–`19.2`):** Safe scoped `seed-couples-demo.mjs` with dry-run & synthetic public fixtures, `test:services` script fix, `AGENTS.md` Expo 55 sync, blocking CI quality gates on `.github/workflows/eas-update.yml`, comprehensive isolated API/RLS scenario audit, and strictly gitignored local-only household reconciliation tooling.
  - **Phase 20 (`20.1`–`20.3`):** Full-app `en-GB` / `pt-PT` localisation persisted in Supabase `profiles`, Pixel 11 AICore `STABLE` `model.download()` activation & focus refresh, and public portfolio `README.md` refresh for both repos.
- Preserved strict public-repository privacy hygiene: zero real personal family balances, lender names, or private emails added to `DOCS/PRD.md`.

### Tests & Verification Results
- Privacy scan across updated `DOCS/PRD.md`: **`0` personal email, private lender, or real household balance leaks**.
- Frontend verification suite (`npx tsc --noEmit`, `npm test`, `npx expo lint`): **100% passing**.

### How to Test the Changes on the Frontend as a Software User and Human
1. Open [`DOCS/PRD.md`](./PRD.md) locally in your editor or on GitHub (`Eduardo-byte/finance-app`).
2. Scroll past **Phase 14** to **PART F: POST-LAUNCH REAL-WORLD AUDIT, FINANCIAL CORRECTNESS, MULTILINGUAL AI/UI & HARDENING** and verify **Phases 15 through 20** (Milestones `15.1`–`20.3`) appear cleanly as unchecked roadmap items with zero private personal financial numbers exposed.


---

## 2026-12-10 — Milestone 15.1: AI Chat Android Keyboard Fix, `120s` Local AI Timeout, Mac Ollama `gemma4:latest` Default & Money Hub Tab-Bar Stretch Fix

### What Was Changed
- **AI Chat Android Keyboard Fix (`src/hooks/useKeyboardHeight.ts`, `src/ai/components/AiChatThread.tsx`, `src/ai/components/AiChatInputDock.tsx`, `src/ai/components/AppAiChatModal.tsx`, `app.json`):**
  - Created `useKeyboardHeight` + `computeAndroidKeyboardLift()` tracking synchronous `onLayout` height-shrink vs OS `adjustResize` and Android 15/16 edge-to-edge `insets.bottom`, rendering a plain `<View>` on Android (avoiding React Native 0.83's `KeyboardAvoidingView` `paddingBottom: 0` clobber) and `<KeyboardAvoidingView>` on iOS.
  - Extracted `AiChatInputDock.tsx` (keeping `AiChatThread.tsx` at 442 lines `< 500`) with bottom gesture-bar safe-area protection when the tab bar hides, auto-scroll on keyboard open, and `"softwareKeyboardLayoutMode": "resize"` in `app.json`.
  - Upgraded `AiHeaderButton` to `44×44dp` and added explicit accessibility labels on Dashboard and Money Hub header buttons.
- **`120s` Local AI Request Timeout (`src/ai/services/aiChat.ts`, `src/ai/services/aiCredentials.ts`):**
  - Exported `AI_CHAT_REQUEST_TIMEOUT_MS = 120000` and passed `{ timeout: 120000 }` on `/ai/chat` and `/ai/receipt/scan` (and direct-LAN Ollama turns) while keeping `15s` timeouts on normal REST endpoints.
- **Mac Local Ollama Default (`gemma4:latest`) & Direct-LAN Discovery (`src/ai/types/ai.ts`, `src/ai/services/aiCredentials.ts`, `src/ai/utils/aiModelDiscovery.ts`, `src/ai/components/AiRoutingSettingsCard.tsx`, `src/ai/components/AiChatThread.tsx`):**
  - Aligned default Ollama presets and `DEFAULT_MODELS` to `gemma4:latest`, prioritized `gemma4:latest` in `pickLanOllamaModel()`, added `discoverDirectLanOllamaModels()` and `mergeProviderStatusWithDirectLan()` so phones on home Wi-Fi discover Mac models directly even when connected to Render, and prevented `"Checking"` from getting stuck if `/ai/models` fails.
- **Money Hub Horizontal Tab-Bar Stretch Fix (`src/screens/money-hub/MoneyHubScreen.tsx`):** Added `flexGrow: 0, flexShrink: 0` on the horizontal capsule `<ScrollView>`.
- **Unit Tests & PRD:** Added `src/tests/useKeyboardHeight.spec.tsx` + `src/types/react-test-renderer.d.ts`, expanded `src/tests/aiFrontend.spec.ts` and `src/tests/aiGovernanceByok.spec.ts`, and checked off Milestone 15.1 in `DOCS/PRD.md`.

### Tests & Verification Results
- `npx tsc --noEmit`: **`0` errors**
- `npm test`: **`30/30` suites, `146/146` tests passed**
- `npx expo lint`: **`0` errors, `0` warnings**
- `npx expo export --platform android`: **`2964` modules bundled (`0` errors)**
- Live Android Emulator (`Pixel_10_Pro` / `emulator-5554`): 6 visually inspected screenshots saved under [`DOCS/ED-docs/cadence-prd/tests/milestone-15-1/screenshots/`](./ED-docs/cadence-prd/tests/milestone-15-1/milestone-15-1-evidence.md) proving Light & Dark keyboard lift on AI Assistant tab, Dashboard AI modal keyboard lift, live `gemma4:latest` reply completing in `17.4s`–`23.0s`, compact Money Hub tab bar, and Settings `Default (gemma4:latest)` + `Online (4)`. `0` logcat JS errors, `qaProfilesLeft = 0`, `qaAccountsLeft = 0`.

### How to Test the Changes on the Frontend as a Software User and Human
1. Pull `develop` and run the app in Expo Go or your dev build on your Android phone (or Android emulator).
2. Open the **AI Assistant** tab and tap the typing box: confirm the text input, camera button, and green Send button lift cleanly **above** your on-screen keyboard so you can read every word you type (test both **Light Mode** and **Dark Mode**).
3. Tap the sparkle **AI Copilot** button in the top-right corner of **Dashboard**, tap the typing box inside the modal, and confirm the text input also sits cleanly above your keyboard.
4. Select **`Ollama Gemma 4`** in the AI Assistant model selector bar and send a question like *"What is my balance?"*: confirm local `gemma4:latest` completes cleanly without timing out after 15 seconds.
5. Open **Settings → AI Provider Priority → Mac (Local Ollama)** and expand **Preferred model**: confirm it shows **`Default (gemma4:latest)`**, **`Gemma 4 (Latest)`**, custom placeholder **`e.g. gemma4:latest`**, and **`Online (4)`** when your Mac Ollama is reachable (or direct over your home Wi-Fi when a Personal LAN URL is set).
6. Open **Money Hub → Calendar → Bills** and confirm the top horizontal tab bar stays compact with zero oversized grey stretching.
