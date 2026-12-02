<p align="center">
  <img src="./assets/icon.png" alt="Cadence app icon" width="96" height="96" />
</p>

<h1 align="center">Cadence — Mobile Client</h1>

<p align="center">
  <strong>Calm, deterministic personal &amp; couples financial cockpit built with Expo React Native, TypeScript, and Zustand.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-55-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo 55" />
  <img src="https://img.shields.io/badge/React_Native-0.83-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React Native 0.83" />
  <img src="https://img.shields.io/badge/React-19.2-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19.2" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/Supabase-Auth_PKCE-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase Auth" />
  <img src="https://img.shields.io/badge/EAS-CI%2FCD_OTA-10B981?style=flat-square&logo=expo&logoColor=white" alt="EAS OTA" />
</p>

---

## Overview

**Cadence** is a cross-platform mobile finance application designed around real-world payday-to-payday cashflow rather than backward-looking spreadsheets. It serves both individual budgeting and couples/household money management with strict separation between personal funds, joint accounts, agreed household bills, and reimbursable partner splits.

This repository contains the **Expo React Native mobile client**. It pairs with the companion NestJS deterministic financial engine in **[finance-app-backend](../finance-app-backend)**.

---

## System Architecture

```mermaid
flowchart LR
    Mobile["Cadence Mobile Client (Expo 55 / React Native)"]
    Store["Zustand State + Expo SecureStore"]
    API["NestJS 11 Financial API"]
    DB["Supabase PostgreSQL 17 (Row-Level Security)"]
    AI["Multi-Tier AI Engine (Local Ollama / Cloud Fallback)"]
    CI["GitHub Actions + EAS Update (OTA)"]

    Mobile <--> Store
    Mobile -->|"HTTPS + Bearer JWT"| API
    API -->|"Request-Scoped RLS Queries"| DB
    API -->|"Structured Financial Context"| AI
    CI -->|"Zero-Reinstall JS Bundle Push"| Mobile
```

---

## Core Engineering Highlights

- **Five-Tab Modular Cockpit:** Clean navigation across `Dashboard`, `Money Hub` (Accounts, Budgets, Bills, Savings), `Transactions`, `Analytics`, and `AI Assistant` with `Settings` accessible from the header.
- **Payday-Cycle Safe-to-Spend Clarity:** Presents real liquid spendable cash after committed upcoming obligations, distinct from savings, emergency reserves, and debt balances.
- **Couples & Shared Household Support:** Supports personal accounts, 50/50 joint accounts, partner linking, and deterministic couple ledger balances without leaking private partner income or private accounts.
- **Dynamic `.env`-Driven Branding (`app.config.js`):** Wraps `app.json` so the display name (`EXPO_PUBLIC_APP_NAME`) and icon asset paths can be customized per environment or fork locally and in EAS Build without modifying app identity (`slug` or Android package).
- **Automated OTA Delivery Pipeline:** Every push to `main` triggers [`.github/workflows/eas-update.yml`](./.github/workflows/eas-update.yml) to publish a signed JS update bundle to EAS Update, while [`src/utils/checkOtaUpdate.ts`](./src/utils/checkOtaUpdate.ts) checks, fetches, and applies updates automatically on app launch.
- **Token Security & Strict Client Boundaries:** Authentication sessions are persisted exclusively in `expo-secure-store` (never plain AsyncStorage). No database secrets or `service_role` keys ever touch the client bundle.
- **Obsidian & Emerald Design System:** Adaptive dark and light themes (`src/theme/`) built on consistent spacing, typography, radius, and semantic color tokens.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 55, React Native 0.83, React 19.2 |
| Language | TypeScript 5.9 (`strict: true`) |
| Navigation | React Navigation 7 (Bottom Tabs + Native Stack) |
| State & Persistence | Zustand 5, Expo SecureStore |
| Networking & Auth | Axios (with JWT interceptors), Supabase JS v2 |
| Visualization & Icons | `react-native-gifted-charts`, `react-native-svg`, `lucide-react-native` |
| Delivery & Updates | EAS Build (Android APK / iOS), `expo-updates`, GitHub Actions |
| Quality Gates | Jest (`jest-expo`), TypeScript (`tsc --noEmit`), ESLint (`eslint-config-expo`) |

---

## Project Structure

```text
finance-app/
├── .github/workflows/
│   └── eas-update.yml        # Automated OTA publish on push to main
├── assets/                   # 1024x1024 app icon, Android adaptive layers, splash, favicon
├── src/
│   ├── components/           # Reusable UI primitives and feature components
│   ├── hooks/                # Custom React hooks
│   ├── navigation/           # Auth stack and 5-tab main navigator
│   ├── screens/              # Dashboard, MoneyHub, Transactions, Analytics, AI Chat, Settings
│   ├── services/             # Typed API clients (Axios) and Supabase Auth client
│   ├── store/                # Zustand stores (auth, theme, settings)
│   ├── tests/                # Jest unit tests (API, stores, OTA updates, branding, logging)
│   ├── theme/                # Design tokens (colors, spacing, typography, radius, shadows)
│   ├── types/                # Shared TypeScript domain and navigation contracts
│   └── utils/                # OTA update checker, branding resolver, structured logger
├── app.config.js             # Dynamic Expo config reading branding overrides from env
├── app.json                  # Base Expo manifest and EAS Update configuration
├── eas.json                  # EAS Build profiles (development, preview, production)
└── .env.example              # Environment variable template
```

---

## Getting Started

### Prerequisites

- **Node.js 22+** (or 24 LTS) and `npm`
- A running instance of the companion **NestJS Backend** (`finance-app-backend`)
- A **Supabase** project (local via Supabase CLI or hosted cloud)

### 1. Install Dependencies

```bash
npm ci
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your local or hosted values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `EXPO_PUBLIC_BACKEND_URL` | Yes | Base URL of the NestJS API (use LAN IPv4 for physical devices, HTTPS for cloud) |
| `EXPO_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase public anon key (safe for client; data protected by RLS) |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase publishable key |
| `EXPO_PUBLIC_SUPABASE_JWKS_URL` | Yes | Supabase Auth JWKS URL |
| `EXPO_PUBLIC_APP_NAME` | No | Overrides the app display name (default: `Cadence`) |
| `EXPO_PUBLIC_APP_ICON` | No | Overrides the icon asset path or HTTPS URL at build time |
| `EXPO_PUBLIC_ANDROID_ICON_FOREGROUND` | No | Overrides Android adaptive icon foreground layer |
| `EXPO_PUBLIC_ICON_BG_COLOR` | No | Overrides Android adaptive icon background hex color (default: `#091119`) |
| `EXPO_PUBLIC_APP_ICON_URL` | No | Optional HTTPS logo URL for the Sign In header |

### 3. Run Locally

```bash
npx expo start
```

Press `a` for Android emulator, `i` for iOS simulator, or scan the QR code with Expo Go / a development build.

---

## Quality Gates & Testing

Run the full frontend verification suite before opening a PR or publishing an update:

```bash
npx tsc --noEmit   # Strict TypeScript type-checking
npm test           # Jest unit test suite
npm run lint       # Expo ESLint checks
```

---

## Builds & Over-the-Air (OTA) Updates

1. **Native Binary Build (required only for native plugin, icon, app name, or `version` changes):**
   ```bash
   eas build --platform android --profile preview
   ```
2. **Instant JavaScript / UI Updates (OTA):**
   Push to `main` (automated via GitHub Actions using `EXPO_TOKEN`), or publish manually:
   ```bash
   eas update --branch preview --environment preview --auto
   ```
   Installed apps automatically download and apply compatible OTA bundles on next launch.

---

## Security & Privacy Principles

- **Zero Secrets in Client Code:** Only public `EXPO_PUBLIC_*` configuration is bundled into the mobile app; all privileged database and AI provider credentials live strictly on the backend.
- **Database-Enforced Authorization:** Client route guards improve UX only; all read/write boundaries are enforced server-side via verified Supabase JWTs and PostgreSQL Row-Level Security.
- **Safe URI Handling:** Optional remote branding URLs are validated strictly to `https://` before rendering.
