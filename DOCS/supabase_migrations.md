# Supabase Management & Migration Guide

This guide explains how to manage your local Supabase environment, create new backend logic (Edge Functions), and eventually migrate your project to production.

---

## 1. Creating a New Edge Function

Edge Functions are where your backend logic lives. To create a new one:

### Step 1: Generate the Function
In the project root, run:
```bash
npx supabase functions new function-name
```
This creates `supabase/functions/function-name/index.ts`.

### Step 2: Write Logic
Edit the `index.ts` file. You can use standard TypeScript/Deno and the Supabase JS client.

### Step 3: Local Testing
Restart your Supabase environment so the local API gateway recognizes the new folder:
```bash
npx supabase stop
npx supabase start
```
Your app can now call this function using the IP address configured in your `.env`.

---

## 2. Managing the Local Database

### Creating Tables
Instead of using the UI, always use migrations so your schema is version-controlled:
1. Create a new migration: `npx supabase migration new name_of_migration`
2. Add your SQL to the new file in `supabase/migrations/`.
3. Apply changes: `npx supabase db reset`

---

## 3. Migration to Production (Live Supabase)

When you are ready to take your app live, follow these steps:

### Step 1: Create Live Project
Create a new project at [supabase.com](https://supabase.com).

### Step 2: Link Projects
Link this local folder to your cloud project:
```bash
npx supabase login
npx supabase link --project-ref your-live-project-id
```

### Step 3: Push Database Schema
Push all your local tables, triggers, and functions to the live DB:
```bash
npx supabase db push
```

### Step 4: Deploy Edge Functions
Deploy your backend code to the Supabase cloud:
```bash
npx supabase functions deploy
```

### Step 5: Update Frontend
Update your mobile app's `.env` file with the production URL and Anon Key found in your Supabase Dashboard (Settings > API).

---

## 4. Useful Local Commands
- **Start Supabase**: `npx supabase start`
- **Stop Supabase**: `npx supabase stop`
- **Reset Database (Wipe Data)**: `npx supabase db reset`
- **View Local Studio (UI)**: `http://127.0.0.1:54323`
