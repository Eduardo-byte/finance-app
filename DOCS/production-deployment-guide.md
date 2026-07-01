# 🌐 Finance App Ecosystem: Live Production Deployment & Migration Guide

This guide details the complete, step-by-step instructions to deploy the entire **Finance App Ecosystem** to live production. It bridges local developer containers to robust cloud platforms, ensuring database synchronizations, secure backend routing, and native mobile compilation remain unified.

---

## 🧭 Quick Navigator (Table of Contents)

- **[Live Production Architecture Blueprint](#live-production-architecture-blueprint)**
  - [Server-to-Server Trust Model](#server-to-server-trust-model)
- **[Section 1: Migrating Supabase to Cloud Production](#-section-1-migrating-supabase-to-cloud-production)**
  - [Option A: The Supabase CLI Pipeline (Highly Recommended)](#option-a-the-supabase-cli-pipeline-highly-recommended)
  - [Option B: The Supabase SQL Editor Pipeline (Fallback)](#option-b-the-supabase-sql-editor-pipeline-fallback)
  - [Step 5: Post-Database Deployment Actions](#step-5-post-database-deployment-actions)
- **[Section 2: Deploying NestJS Backend to Render](#️-section-2-deploying-nestjs-backend-to-render)**
  - [Step 1: Connect your Repository to Render](#step-1-connect-your-repository-to-render)
  - [Step 2: Configure Web Service Parameters](#step-2-configure-web-service-parameters)
  - [Step 3: Populate Production Environment Variables on Render](#step-3-populate-production-environment-variables-on-render)
- **[Section 3: Deploying Frontend Live on Expo / EAS](#-section-3-deploying-frontend-live-on-expo--eas)**
  - [Step 1: Log in and link EAS CLI](#step-1-log-in-and-link-eas-cli)
  - [Step 2: Injecting Environment Variables at Build-Time](#step-2-injecting-environment-variables-at-build-time)
  - [Step 3: Trigger the Native Standalone Android Compilation (EAS Build)](#step-3-trigger-the-native-standalone-android-compilation-eas-build)
  - [Step 4: Over-the-Air Live Releases (EAS Update)](#step-4-over-the-air-live-releases-eas-update)
- **[Section 4: Production Coordination Checklist](#-section-4-production-coordination-checklist)**

---

## 🗺️ Live Production Architecture Blueprint

In production, the architecture shifts from a single-machine local setup to a secure, decoupled cloud-hosted network:

```
                      [ Physical Mobile Client (iOS/Android) ]
                                         │
                                         │ HTTPS Requests (REST/AI)
                                         ▼
                     [ Render NestJS Production Web Service ]
                                         │
                                         ├───────────────────────────────┐
                      HTTPS Calls (REST) │                               │ Secure SDK Calls (TLS)
                                         ▼                               ▼
                      [ Google Gemini & OpenAI Clouds ]    [ Supabase Production PostgreSQL Cloud ]
```

### Server-to-Server Trust Model

1. **The Client Gateway:** The compiled React Native client only communicates with the NestJS Web Service on Render (using `EXPO_PUBLIC_BACKEND_URL`).
2. **The Database Protection:** Direct client queries to the PostgreSQL database are blocked. NestJS communicates with Supabase Cloud using your high-privilege `service_role` token, acting as a highly secure, request-scoped intermediary.
3. **Automatic RLS Verification:** User active JWTs are verified by the NestJS `AuthGuard` before performing proxy query compiles or rest execution.

---

## 🗄️ Section 1: Migrating Supabase to Cloud Production

To migrate your local PostgreSQL structure (including tables, constraints, active schemas, triggers, and RLS policies) to Supabase Cloud, follow these options.

### Option A: The Supabase CLI Pipeline (Highly Recommended)

Using the Supabase CLI is the most secure and automated way to migrate since it evaluates and executes all sequential migrations under version control.

#### Step 1: Install and Authenticate the Supabase CLI

```bash
# Install Supabase CLI globally on your system
npm install -g supabase

# Authenticate your terminal
supabase login
```

#### Step 2: Create your Live Supabase Project

1. Log in to [supabase.com](https://supabase.com) and access your dashboard.
2. Click **New Project**, choose an organization, name your project (e.g., `Finance App Production`), and configure a secure database password.
3. Select your hosting region and click **Create New Project**.
4. Retrieve your **Project Reference ID** (found in Project Settings > General) and your **Database Password**.

#### Step 3: Link your Local Repository to the Cloud

Navigate to the backend repository where your migration files are stored:

```bash
cd /Users/eduardobrito/Desktop/finance-app-backend

# Link your local CLI workspace to your live cloud project
supabase link --project-ref YOUR_PRODUCTION_PROJECT_REF_ID
```

_Note: The terminal will prompt you to enter the Database Password you created during Step 2._

#### Step 4: Push migrations to Cloud Production

Run the push command to apply all migrations in `supabase/migrations/` sequentially on the cloud database:

```bash
supabase db push
```

_Expected CLI Output:_

```text
Applying migration 20260531223613_initial_schema.sql...
Applying migration 20260531223906_transaction_triggers.sql...
...
Applying migration 20260604040000_case_insensitive_category_dedup.sql...
✔ Live Database is up to date with your migration schemas!
```

---

### Option B: The Supabase SQL Editor Pipeline (Fallback)

If you cannot use the CLI, you can manually run the SQL scripts:

1. Open your live project in the [Supabase Dashboard](https://supabase.com).
2. Go to the **SQL Editor** tab and click **New Query**.
3. Locate your migration files inside the `supabase/migrations/` directory on your machine.
4. **Copy and paste them into the SQL editor sequentially** (starting with `20260531223613_initial_schema.sql`, then triggers, then sharing policies).
5. Click **Run** for each migration query.

---

### Step 5: Post-Database Deployment Actions

Once tables are created, you must sync some crucial settings in Supabase Auth:

1. **Register User Signup Trigger:** Go to **Auth Settings** > **Webhooks** or ensure that the trigger function `handle_new_user()` is successfully linked to your `auth.users` on `INSERT` event. Pushing migrations automatically handles this database-level trigger connection.
2. **Disable Email Confirmations (Optional for testing):** If you wish to allow mock accounts to log in instantly without checking email inbox verifications:
   - Go to **Auth Settings** > **Providers** > **Email**.
   - Toggle **"Confirm Email"** to **Off** and save changes.

---

## ⚙️ Section 2: Deploying NestJS Backend to Render

Render is the ideal platform to host your high-performance NestJS microservice. It natively supports Node.js builds, auto-reloads on GitHub commits, and provides secure environment managers.

### Step 1: Connect your Repository to Render

1. Log in to [render.com](https://render.com) and access your dashboard.
2. Click **New** > **Web Service**.
3. Connect your GitHub account and select your **`finance-app-backend`** repository.

### Step 2: Configure Web Service Parameters

Configure the service deployment configuration fields exactly as follows:

- **Name:** `finance-app-backend`
- **Region:** Choose a region geographically close to your database/users.
- **Branch:** `main` (or your active release branch)
- **Runtime:** `Node`
- **Build Command:**
  ```bash
  npm install && npm run build
  ```
- **Start Command:**
  ```bash
  npm run start:prod
  ```
- **Instance Type:** Select **Free** (or a paid starter tier if you wish to prevent cold-starts/sleeping services).

---

### Step 3: Populate Production Environment Variables on Render

Click the **Environment** tab on your Render Web Service dashboard and add the following keys. Do **NOT** use local hostnames or dev keys in production!

| Key                       | Suggested Value                     | Description                                                                                                                                                                                                                                              |
| ------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                    | `10000`                             | Render binds dynamically, but defining `10000` is standard.                                                                                                                                                                                              |
| `FRONTEND_URL`            | `https://your-app-distribution`     | Set this to your live frontend URL or leave empty to default.                                                                                                                                                                                            |
| `SUPABASE_URL`            | `https://your-ref.supabase.co`      | Find your **Project URL** in Supabase Settings > API.                                                                                                                                                                                                    |
| `SUPABASE_KEY`            | `your_live_service_role_secret_key` | **CRITICAL:** Use your secure **`service_role` secret key** (found in Supabase API settings). This key bypasses RLS on the server so NestJS can compile complex math stats securely, while protecting individual accounts under backend JWT auth guards. |
| `MAGIC_LINK_REDIRECT_URL` | `https://your-frontend-redirect`    | Redirect callback URL for magic logins.                                                                                                                                                                                                                  |
| `GEMINI_API_KEY`          | `AI_STUDIO_KEY`                     | Your live Google AI Studio API key.                                                                                                                                                                                                                      |
| `GEMINI_MODEL`            | `gemini-2.5-flash-lite`             | Recommended fallback default model (gemini-2.5-flash-lite).                                                                                                                                                                                              |
| `OPENAI_API_KEY`          | `sk-proj-...`                       | Your live OpenAI API key (for secondary fallback).                                                                                                                                                                                                       |
| `OPENAI_MODEL`            | `gpt-5-nano`                        | Recommended secondary failover default model (gpt-5-nano).                                                                                                                                                                                               |
| `OLLAMA_URL`              | `http://your-ollama-host`           | Keep unpopulated or set if you run a private, hosted GPU instance.                                                                                                                                                                                       |

_Click **Save Changes** and Render will trigger its initial deployment build pipeline. Once compiled, you will receive a permanent live URL, such as:_ `https://finance-app-backend.onrender.com`

---

## 📱 Section 3: Deploying Frontend Live on Expo / EAS

Since compiled React Native applications run directly as binaries on iOS/Android, we must compile our code with our **live backend Render URL** bundled right inside the app package.

### Step 1: Log in and link EAS CLI

Run the logout and link setup:

```bash
cd /Users/eduardobrito/Desktop/finance-app
npx eas-cli logout
npx eas-cli login
npx eas-cli project:init
```

---

### Step 2: Injecting Environment Variables at Build-Time

During an EAS Build in the cloud, Expo's remote compilation servers need access to your production variables. **Since local `.env` files are ignored by git, EAS offers two secure mechanisms to handle this:**

#### Method A: Setting Variables in `eas.json` (Recommended for public vars)

You can directly declare your production URL in your `eas.json` file inside the build profiles under the `"env"` block. This ensures that when EAS compiles the binary, it correctly hardcodes the Render URL into the code:

```json
{
  "cli": {
    "version": ">= 20.1.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "channel": "development"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "android": {
        "buildType": "apk"
      },
      "env": {
        "EXPO_PUBLIC_BACKEND_URL": "https://finance-app-backend.onrender.com"
      }
    },
    "production": {
      "autoIncrement": true,
      "channel": "production",
      "env": {
        "EXPO_PUBLIC_BACKEND_URL": "https://finance-app-backend.onrender.com"
      }
    }
  }
}
```

#### Method B: Setting Variables via Expo Dashboard Secrets (Recommended for secure keys)

If you prefer not to commit endpoints to git, configure them via the dashboard:

1. Log in to [expo.dev](https://expo.dev) and click your **finance-app** project.
2. Go to **Project Settings** > **Credentials** > **Secrets**.
3. Click **Create Secret**.
4. Set the **Name** to `EXPO_PUBLIC_BACKEND_URL` and the **Value** to your Render backend URL (e.g. `https://finance-app-backend.onrender.com`).
5. Click **Create**.
   _EAS Build will dynamically inject this variable during remote compilation._

---

### Step 3: Trigger the Native Standalone Android Compilation (EAS Build)

Run the native compiler to generate your standalone installer package (`.apk`):

```bash
npx eas-cli build -p android --profile preview
```

1. Select your logged-in username as the owner.
2. Allow EAS to generate an Android Keystore.
3. EAS will upload the bundle, queue the builder, and compile the native code in the cloud.
4. Download the generated `.apk` link on your tablets or share the live QR code!

---

### Step 4: Over-the-Air Live Releases (EAS Update)

If you need to patch code, adjust layouts, or fix critical bugs _after_ the user has installed your app, you do **NOT** need to trigger a slow 15-minute native compilation or resubmit to app stores. **EAS Update lets you deploy instant releases directly to physical devices:**

```bash
# Push an OTA release straight to live users
npx eas-cli update --branch production --message "Fixed analytics UI chart and verified RLS"
```

_When your live users open their app, the client gateway will check for updates, silently pull the bundle, and apply the fixes instantly!_

---

## 🔄 Section 4: Production Coordination Checklist

Use this checklist to ensure all production connections remain functional during setup:

- [ ] **Supabase Migrations Pushed:** Live database matches exactly with the trigger functions (`on_transaction_change`, `prevent_duplicate_category`).
- [ ] **Email Auth Configured:** Email confirmations disabled or custom redirect URLs added.
- [ ] **Render Web Service Running:** Verify that logs display `Nest application successfully started`.
- [ ] **CORS Configured correctly:** Your Render backend allows credentials from your live domains.
- [ ] **Service Role Key Secure:** `SUPABASE_KEY` on Render uses the server-only `service_role` secret.
- [ ] **`eas.json` Env Key Verified:** `EXPO_PUBLIC_BACKEND_URL` matches your Render domain and starts with `https://`.
- [ ] **Local IP Removed from Production Builds:** Confirm that no `192.168.x.xx` dev references are present in compiled production bundles.
