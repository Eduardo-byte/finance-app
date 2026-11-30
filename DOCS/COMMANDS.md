# Finance App — Daily Developer & Ops Command Cheatsheet

Quick copy-paste reference for running, testing, debugging, and deploying both **`finance-app`** (Expo React Native) and **`finance-app-backend`** (NestJS + Supabase Cloud + Render + Local Ollama).

---

## 1. Daily Development Startup (2 Terminals — or 3 When Using a Tunnel)

### Terminal 1 — NestJS Backend (`finance-app-backend`)
```bash
cd /Users/eduardobrito/Desktop/finance-app-backend
npm run start:dev
```
- **Verify backend is alive:**
  ```bash
  curl http://127.0.0.1:3000/
  # Expected: Hello World!
  ```
- **Code changes (`.ts`):** Auto-reloads automatically (`nest start --watch`) — **no manual restart needed**.
- **`.env` or `npm install` changes:** Press `Ctrl + C`, then run `npm run start:dev` again.

### Terminal 2 — Expo Mobile Frontend (`finance-app`)
```bash
cd /Users/eduardobrito/Desktop/finance-app
npx expo start -c
```
- Press **`a`** → Opens on your Android Emulator (`Pixel_10_Pro`).
- Scan QR code in **Expo Go** → Opens on your physical phone (works over direct LAN at home; use `--tunnel` + Terminal 3 on isolated office Wi-Fi).
- **Clear cache after ANY `.env` change:** Always use **`npx expo start -c`** (or `npx expo start --tunnel -c`).

### Terminal 3 (Optional) — Backend Tunnel for Physical Phone on Office / Isolated Wi-Fi
Only needed when your physical phone cannot reach your Mac's local IP directly (e.g., office UniFi VLAN isolation):
```bash
# Fixed subdomain so your URL stays the same across restarts:
npx localtunnel --port 3000 --subdomain ed-finance-dev
# URL: https://ed-finance-dev.loca.lt
```
- Put `EXPO_PUBLIC_BACKEND_URL=https://ed-finance-dev.loca.lt` in `/Users/eduardobrito/Desktop/finance-app/.env` once, then restart Expo with `npx expo start --tunnel -c`.
- **Fallback (random URL if subdomain is taken):** `npx localtunnel --port 3000`
- **Zero-tunnel alternatives:**
  - Point `EXPO_PUBLIC_BACKEND_URL` to your **live Render URL** when not editing local backend code.
  - Install **Tailscale** (free) on Mac + phone for a permanent static private IP (`http://100.x.y.z:3000`) that works across office VLANs, 5G, and local Ollama.
  - Or connect Android via USB and run `adb reverse tcp:3000 tcp:3000` (see Section 7).

### Alternate Expo Startup Modes
```bash
# Works on physical phone even across different Wi-Fi / 5G / router isolation:
npx expo start --tunnel -c

# Start offline if Expo CLI login/network check fails:
npx expo start --offline -c
```

### When Do You Actually Need to Restart?

| What Changed | NestJS Backend (`start:dev`) | Backend Tunnel (`localtunnel`) | Expo (`expo start`) |
|---|---|---|---|
| Edited backend `.ts` code | **No** (auto-reloads on save) | **No** | **No** |
| Edited backend `.env` or installed npm package | **Yes** (`Ctrl + C` → `npm run start:dev`) | **No** (keeps forwarding to `:3000`) | **No** |
| Edited frontend `.ts` / `.tsx` code | **No** | **No** | **No** (Fast Refresh) |
| Edited frontend `.env` (changed URL) | **No** | **No** | **Yes** (`Ctrl + C` → `npx expo start --tunnel -c`) |
| `localtunnel` crashed or Mac slept | **No** | **Yes** (re-run same `--subdomain` command) | **No** (unless URL changed) |

---

## 2. Find Your Mac's Current Local IP (When Switching Home ↔ Office)

```bash
# Interface en0 (Ethernet on Mac mini / Wi-Fi on MacBook Pro)
ipconfig getifaddr en0

# Interface en1 (Wi-Fi on Mac mini / USB Ethernet on MacBook Pro)
ipconfig getifaddr en1
```
Update `EXPO_PUBLIC_BACKEND_URL=http://<YOUR_IP>:3000` in `/Users/eduardobrito/Desktop/finance-app/.env`, then restart Expo with `npx expo start -c`.

---

## 3. Native Apple Silicon (`arm64`) Node & Expo Login Fixes

```bash
# Reload shell so NVM activates native arm64 Node v24.22.3
source ~/.zshrc

# Verify Node is native arm64 (prevents Expo "git --help exited with code 1")
which node && node -v && file "$(which node)"

# Fix expired Expo CLI login ("UnexpectedServerData: No returned query result")
cd /Users/eduardobrito/Desktop/finance-app
npx expo logout
npx expo login
npx expo whoami
```

---

## 4. Local Ollama AI Commands (Mac mini / MacBook Pro)

```bash
# Check currently installed local models
ollama list

# Check which models are currently loaded in RAM/GPU
ollama ps

# Pull Gemma 4 Edge models (E2B & E4B) + Llama 3.2 3B
ollama pull gemma4:e2b
ollama pull gemma4:e4b
ollama pull llama3.2:3b

# Pre-warm a model in memory (prevents cold-load timeouts on first chat)
ollama run gemma4:e4b "hello"

# Test local Ollama HTTP endpoint
curl http://localhost:11434/api/tags

# Serve Ollama so other LAN devices (Laptop / Pixel / Backend) can reach it
OLLAMA_HOST=0.0.0.0:11434 ollama serve
```

---

## 5. Testing, Linting & Building (Before Every Commit)

### Backend (`finance-app-backend`)
```bash
cd /Users/eduardobrito/Desktop/finance-app-backend

# Run Jest unit tests
npm test

# Run ESLint (must pass with 0 errors)
npm run lint

# Format code with Prettier
npm run format

# Build production bundle (emits dist/main.js)
npm run build

# Test production boot locally (exact command Render runs)
PORT=3999 npm run start

# All-in-one backend verification gate
npm test && npm run lint && npm run build
```

### Frontend (`finance-app`)
```bash
cd /Users/eduardobrito/Desktop/finance-app

# TypeScript type-check
npx tsc --noEmit

# Run Jest tests
npm test

# Run Expo linter
npm run lint

# Fix Expo SDK 55 dependency patch mismatches (optional)
npx expo install --fix

# All-in-one frontend verification gate
npx tsc --noEmit && npm test && npm run lint
```

---

## 6. Supabase CLI Commands (Live Project `your-supabase-project-ref`)

Run from `/Users/eduardobrito/Desktop/finance-app-backend`:

```bash
cd /Users/eduardobrito/Desktop/finance-app-backend

# Check local vs remote migration sync status
supabase migration list

# Create a new SQL migration file
supabase migration new <descriptive_migration_name>

# Preview migrations before pushing to live cloud (safe dry run)
supabase db push --dry-run

# Push pending migrations to live Supabase Cloud
supabase db push

# Push migrations AND run supabase/seed.sql (only when seeding fresh/idempotent data)
supabase db push --include-seed
```

---

## 7. Android Device & Emulator (`adb`) Shortcuts

```bash
# List connected emulators and USB phones
adb devices

# Forward USB-connected Android phone ports directly to your Mac (bypasses Wi-Fi!)
adb reverse tcp:8081 tcp:8081
adb reverse tcp:3000 tcp:3000
```

---

## 8. Deploy to Production (Render Backend + Expo EAS Mobile)

### Deploy Backend to Render (Auto-deploys on GitHub `main` push)
```bash
cd /Users/eduardobrito/Desktop/finance-app-backend
git status
git add .
git commit -m "your commit message"
git push origin main
```

### Build & Update Mobile App via Expo EAS
```bash
cd /Users/eduardobrito/Desktop/finance-app

# Log in to EAS
npx eas-cli login

# Compile standalone Android APK (preview profile)
npx eas-cli build -p android --profile preview

# Push instant Over-The-Air JS/UI update (no APK rebuild needed)
npx eas-cli update --branch production --message "describe your update"
```
