# Cadence — Live Production Deployment & Release Guide (`v1.1.0`)

> **Production Stack:**
> - **Database:** Supabase Cloud (`your-supabase-project-ref`, PostgreSQL 17, 37 migrations)
> - **Backend API:** Render Web Service (`https://your-backend.onrender.com`, deploys from `main`)
> - **Mobile App:** Expo 55 / EAS Build (`projectId: 42e5fada-b5f5-4192-aae3-fe760a0f336e`, owner `edbrito`)
> - **Keep-Alive:** `cron-job.org` hitting `GET /health` every 14 mins (`07:00–23:59 Europe/London` — see `finance-app-backend/DOCS/CRON_KEEP_ALIVE_SETUP.md`)

---

## 1. Security & Trust Architecture in Production

1. **Client-to-Backend Gateway:** The mobile app calls ONLY your NestJS backend (`EXPO_PUBLIC_BACKEND_URL`) with the signed-in user's Supabase Bearer JWT (`Authorization: Bearer <jwt>`).
2. **User-JWT RLS Enforcement (Zero `service_role` Bypass):** NestJS creates a request-scoped Supabase client using `SUPABASE_PUBLISHABLE_KEY` + the caller's JWT. PostgreSQL Row-Level Security (RLS) enforces Personal vs Household privacy and owner-only `user_ai_credentials` natively on every query.
3. **Encrypted BYOK Secrets:** User-supplied OpenAI & Gemini API keys are encrypted at rest with **AES-256-GCM** using `AI_CREDENTIALS_ENCRYPTION_KEY` on Render — never returned in plaintext and never shared with partners.

---

## 2. Step 1 — Supabase Cloud Migrations (`finance-app-backend`)

Whenever new SQL migrations are added under `finance-app-backend/supabase/migrations/`:

```bash
cd /Users/eduardobrito/Desktop/finance-app-backend
supabase login
supabase link --project-ref your-supabase-project-ref
supabase db push --dry-run
supabase db push --remote --yes
supabase migration list
```

---

## 3. Step 2 — Render Backend Environment & Deploy (`finance-app-backend`)

Render auto-deploys whenever commits are pushed to **`main`**.

### Required Render Environment Variables
| Variable | Purpose |
| :--- | :--- |
| `PORT` | `3000` (or Render default `10000`) |
| `SUPABASE_URL` | `https://your-supabase-project-ref.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase project publishable/anon key (used for RLS-enforced user JWT clients) |
| `SUPABASE_ANON_KEY` | Same publishable/anon key if referenced by legacy health/auth utilities |
| `FRONTEND_URL` | Allowed CORS origin(s) for web/dev clients |
| `AI_CREDENTIALS_ENCRYPTION_KEY` | **Required (Milestone 13.5):** 64-hex-char secret used for AES-256-GCM BYOK encryption (copy the value from your local `finance-app-backend/.env` so local and production ciphertexts match!) |
| `OPENAI_API_KEY` | Owner-managed OpenAI key (locked strictly to `super_admin`) |
| `OPENAI_MODEL` | `gpt-5.4-mini-2026-03-17` (default `gpt-5.4-mini`) |
| `GEMINI_API_KEY` | Owner-managed Gemini key (locked strictly to `super_admin`) |
| `GEMINI_MODEL` | `gemini-3.8-flash` |
| `OLLAMA_URL` *(optional)* | HTTPS tunnel URL to owner home Mac Ollama (locked strictly to `super_admin`) |

### Post-Deploy Health Check
```bash
curl -s https://your-backend.onrender.com/health
curl -s https://your-backend.onrender.com/health/db
```

---

## 4. Step 3 — Native Android APK Build vs. Over-the-Air (OTA) Updates (`finance-app`)

### When You MUST Run `eas build` (New Native APK — e.g. `v1.1.0`)
Because `app.json` uses `"runtimeVersion": { "policy": "appVersion" }`, bump `"version"` (e.g. `1.0.0` → `1.1.0`) and run **one** native APK build whenever native plugins or Kotlin code change (such as `v1.1.0` adding **Biometrics**, **Receipt Camera Picker**, and **`modules/expo-local-ai` LiteRT-LM + Pixel 11 Gemini Nano 4 TPU**):

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx eas-cli whoami
npx eas-cli build --platform android --profile preview
```

Once EAS finishes building, open the download link on **Eduardo's Pixel 11** and **Monica's Pixel 9a** to install the `v1.1.0` APK.

### Day-to-Day JS-Only Updates (Automatic GitHub OTA — Zero Reinstall!)
After `v1.1.0` is installed, any JS/TypeScript UI or bug-fix merge to **`main`** automatically runs `.github/workflows/eas-update.yml`:
```bash
eas update --branch preview --environment preview --auto --non-interactive
```
Both installed phones receive the update automatically on next app launch (or restart) — or you can trigger it manually from **GitHub → Actions → EAS OTA Update (Preview) → Run workflow** or locally via `npx eas-cli update --branch preview --environment preview --message "your note"`.

### Testing Instantly in Expo Go (Without Waiting for APK Build)
To test all JS screens immediately in **Expo Go** over Wi-Fi against Render (note: native Biometrics, Camera Receipt native module, and On-Device Phone AI require the installed `v1.1.0` APK):
```bash
cd /Users/eduardobrito/Desktop/finance-app
EXPO_PUBLIC_BACKEND_URL=https://your-backend.onrender.com npx expo start --clear
```
Or publish straight to the EAS `preview` channel so Expo Go / preview clients pull the latest bundle immediately:
```bash
npx eas-cli update --branch preview --environment preview --message "Release v1.1.0"
```
