# Public Portfolio Security Hardening & Pre-Release Checklist (Future Task)

**Status:** Deferred — keep both repositories **Private** while completing the main application roadmap (`DOCS/PRD.md`), then execute this checklist in full before switching `finance-app` and `finance-app-backend` to **Public** on GitHub for freelance portfolio use.

---

## 1. Backend Security Hardening (`finance-app-backend`)

### A. HTTP Security Headers, Strict CORS & Global Exception Sanitization
- Install `helmet` and `@nestjs/throttler` in `finance-app-backend`.
- **`src/main.ts`:**
  - Enable `app.use(helmet())` for standard HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, `X-DNS-Prefetch-Control`).
  - Tighten CORS to parse comma-separated `FRONTEND_URL` origins cleanly (never allowing `*` with `credentials: true`).
  - Register a global **`AllExceptionsFilter`** (`src/common/all-exceptions.filter.ts`) so unexpected 500 errors return sanitized `{ statusCode, message }` JSON without leaking internal stack traces, SQL column names, or third-party provider errors.

### B. Global & Per-Route Rate Limiting (`@nestjs/throttler`)
- **`src/app.module.ts`:**
  - Register `ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }])` and bind `ThrottlerGuard` as a global `APP_GUARD`.
- **`src/controllers/auth.controller.ts`:**
  - Apply strict brute-force limits: `POST /auth/login` (`10 req / 60s`), `POST /auth/signup` (`5 req / 60s`), `POST /auth/refresh` (`20 req / 60s`).
  - Validate input payloads cleanly (valid email format, non-empty password, minimum 8 characters on signup and password update).
- **`src/controllers/ai-chat.controller.ts`:**
  - Apply cost-protection rate limit (`20 req / 60s`) on `POST /ai/chat` and `POST /ai/confirm-action`.
- **`src/controllers/health.controller.ts`:**
  - Mark `GET /health` and `HEAD /health` with `@SkipThrottle()` so keep-alive monitors never trigger `429`.

### C. Configurable Public Signup Lock (`ALLOW_PUBLIC_SIGNUP`)
- **`src/services/auth.service.ts` & `.env.example`:**
  - When `process.env.ALLOW_PUBLIC_SIGNUP === 'false'`, `signUp()` immediately throws `ForbiddenException('Public signups are disabled on this instance.')` before calling Supabase Auth.
  - Defaults to enabled (`true`) when unset so open-source developers self-hosting locally can register cleanly, while your personal Render deployment sets `ALLOW_PUBLIC_SIGNUP=false`.

### D. Fail-Closed RLS Key Guard & Legacy `/db/query` Lockdown (or Removal)
- **`src/db/supabase.service.ts`:**
  - Explicitly reject `sb_secret_*` keys and JWTs carrying `"role": "service_role"` inside request-scoped `SupabaseService.getClient()`, guaranteeing user-facing queries can **never** silently bypass PostgreSQL RLS.
- **`src/controllers/database.controller.ts`:**
  - Once `SettingsScreen.tsx` is migrated fully onto `/household/*` REST endpoints (Phase 11), **delete `DatabaseController` (`POST /db/query`) and frontend `src/services/supabase.ts` proxy completely**.
  - If still needed before Phase 11, strictly allowlist only `['profile_shares', 'profiles']`, block `POST`/`DELETE` on `profiles`, validate all column names against `/^[a-zA-Z0-9_]+$/`, restrict `_or` to safe equality patterns, clamp `limit` to `1..100`, and return sanitized `BadRequestException` errors.

---

## 2. Frontend Security Hardening (`finance-app`)

- **`src/services/apiClient.ts`:**
  - Add a clean `15000ms` request timeout and ensure error messages never expose raw internal objects or stack traces.
- **`src/screens/LoginScreen.tsx` & `src/screens/SignupScreen.tsx`:**
  - Trim & validate email format and password length (`>= 8` characters on signup) via a shared tested validation helper (`src/utils/authValidation.ts` + `src/tests/authValidation.spec.ts`).
  - Stop logging user email addresses inside `AppLogger.auth(...)`.
- **`SECURITY.md` in BOTH `finance-app` and `finance-app-backend`:**
  - Document RLS architecture, integer-pence accounting, secret hygiene, self-hosting lockdown (`ALLOW_PUBLIC_SIGNUP=false`), and responsible disclosure.

---

## 3. Privacy & Live Infrastructure Anonymization (Both Repositories)

Before publishing publicly, scrub all personal identifiers and live infrastructure references across tracked files:
- **Live identifiers:**
  - Replace live Supabase Cloud project ref with `<your-supabase-project-ref>`.
  - Replace live Render hostname with `https://your-backend.onrender.com`.
  - Replace personal email addresses in docs/git-tracked files with `dev@example.com`.
- **Seed scripts, unit tests & docs:**
  - Replace personal names and weak local dev passwords in `finance-app-backend/supabase/seed.sql`, `test/scripts/seed-db.ts`, `test/unit/*.spec.ts`, and `DOCS/*.md` (both repos) with fictional portfolio personas (`Alex Taylor` / `alex@example.com`, `Sam Morgan` / `sam@example.com`) and `DemoPass123!`.
- **Automated Verification:**
  - Add `finance-app-backend/test/unit/security-hardening.spec.ts` covering `ALLOW_PUBLIC_SIGNUP=false`, input validation, fail-closed RLS key guard, `/db/query` lockdown, and `AllExceptionsFilter`.
  - Run full backend (`npm test && TZ=Europe/London npm test && npm run lint && npm run build`) and frontend (`npx tsc --noEmit && npm test && npm run lint`) gates + privacy regex scan across all tracked files.

---

## 4. Mandatory Manual Pre-Public Runbook (Run Before Flipping Repos to Public)

1. **Revoke Old Historical Keys (Mandatory):**
   - In **Google AI Studio** and **OpenAI Platform**, verify and delete the old Gemini and OpenAI API keys that were committed in `finance-app-backend` historical commit `e791345` (before `bc88105`).
2. **Purge Historical `.env` Commits from Git History (Both Repos):**
   ```bash
   brew install git-filter-repo

   # Run inside a fresh mirror or after backing up your local .env files!
   # 1. Copy local .env files somewhere safe outside the repos first
   # 2. Inside finance-app-backend:
   git filter-repo --invert-paths --path .env --force
   git remote add origin https://github.com/Eduardo-byte/finance-app-backend.git
   git push --force --all && git push --force --tags

   # 3. Inside finance-app:
   git filter-repo --invert-paths --path .env --force
   git remote add origin https://github.com/Eduardo-byte/finance-app.git
   git push --force --all && git push --force --tags

   # 4. Restore your local untracked .env files back into each folder
   ```
3. **Lock Down Your Personal Live Instance:**
   - **Render:** Add environment variable `ALLOW_PUBLIC_SIGNUP=false` and redeploy.
   - **Supabase Dashboard → Authentication → Sign In / Providers:** Toggle **"Allow new users to sign up"** **OFF**.
4. **Flip Both Repos to Public on GitHub** and double-check the rendered `README.md`, `SECURITY.md`, and Commit History tab!
