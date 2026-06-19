# Supabase Database Schema & Migrations Guide

This guide explains how to manage your local Supabase PostgreSQL database environment, create new schema migrations under version control, and apply database-level updates.

---

## 🧭 Quick Navigator (Table of Contents)
*   **[1. Backend Logic Architecture (NestJS vs. Edge Functions)](#1-backend-logic-architecture-nestjs-vs-edge-functions)**
*   **[2. Managing the Local Database Schema](#2-managing-the-local-database-schema)**
    *   [Step 1: Generate a New Migration File](#step-1-generate-a-new-migration-file)
    *   [Step 2: Add Database SQL Logic](#step-2-add-database-sql-logic)
    *   [Step 3: Reset or Apply Schema Changes Locally](#step-3-reset-or-apply-schema-changes-locally)
*   **[3. Pushing Database Changes to Production](#3-pushing-database-changes-to-production)**
    *   [Step 1: Create Your Live Project](#step-1-create-your-live-project)
    *   [Step 2: Link Your Local Folder to the Cloud](#step-2-link-your-local-folder-to-the-cloud)
    *   [Step 3: Push Database Schema to Production](#step-3-push-database-schema-to-production)
*   **[4. Useful Local Database Commands](#4-useful-local-database-commands)**

---

## 1. Backend Logic Architecture (NestJS vs. Edge Functions)

In this ecosystem, **Supabase Edge Functions are NOT used**. All backend logic, AI fallbacks, data processing, and APIs have been fully migrated to a modular **NestJS Microservice** (`finance-app-backend`). 

The mobile application communicates exclusively with the NestJS backend via a fetch proxy (`callEdgeFunction`), which translates legacy Edge Function paths to modern NestJS REST endpoints (e.g., mapping `ai-chat` to `/ai/chat` and `dashboard-stats` to `/dashboard/stats`). 

Therefore, you should never deploy or create Supabase Edge Functions. Instead, any new API endpoints, REST controllers, or service logic must be created inside the NestJS backend repository.

---

## 2. Managing the Local Database Schema

To ensure the PostgreSQL database schema remains version-controlled and synchronized across development machines, always use SQL migration scripts managed by the Supabase CLI.

### Step 1: Generate a New Migration File
In your terminal, navigate to either the frontend or backend root workspace where Supabase is initialized:
```bash
# Generate a new timestamped migration file under supabase/migrations/
supabase migration new name_of_your_migration
```
This creates a blank file under `supabase/migrations/<timestamp>_name_of_your_migration.sql`.

### Step 2: Add Database SQL Logic
Open the newly created SQL file and write your PostgreSQL logic. This includes:
* `CREATE TABLE` and table modifications.
* Creating helper functions (including `SECURITY DEFINER` functions to bypass policy recursion loops).
* Defining custom Row-Level Security (RLS) rules (`ALTER TABLE name ENABLE ROW LEVEL SECURITY`).
* Setting up triggers (`CREATE TRIGGER`).

### Step 3: Reset or Apply Schema Changes Locally
To apply all local migration files sequentially and reset your local database state:
```bash
# This applies all migrations sequentially from scratch and wipes local mock data
supabase db reset
```

---

## 3. Pushing Database Changes to Production

When you are ready to take your local database changes live to Supabase Cloud production:

### Step 1: Create Your Live Project
Create a production project at [supabase.com](https://supabase.com) and secure your database password.

### Step 2: Link Your Local Folder to the Cloud
Link your workspace repository to the production project:
```bash
# Authenticate the CLI with your Supabase account
supabase login

# Link workspace to the project ref
supabase link --project-ref your-live-production-project-id
```

### Step 3: Push Database Schema to Production
Push your migration files to apply the entire PostgreSQL schema, functions, triggers, and RLS policies sequentially to the production cloud database:
```bash
supabase db push
```

---

## 4. Useful Local Database Commands

*   **Start Local Containers**: `supabase start` (spins up local Docker containers on port 54321)
*   **Start Local Containers (With specific path if nested)**: `supabase start`
*   **Stop Local Containers**: `supabase stop`
*   **Reset Local Database Schema**: `supabase db reset`
*   **View Local Studio UI**: Access `http://127.0.0.1:54323` in your browser to view tables, mock data, and logs.
