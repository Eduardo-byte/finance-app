# Cadence — Full-Stack Ecosystem Architecture Guide

> **Version:** `v1.1.0` · **Currency & Locale:** UK GBP (`£`), `Europe/London` (BST/GMT safe) · **Users:** Personal & Linked Couples (`Eduardo` & `Monica` as `super_admin`; multi-user public ready via `'user'` role + BYOK).

---

## 1. High-Level System Architecture

Cadence separates presentation, deterministic UK financial engines, encrypted AI governance, and PostgreSQL persistence cleanly across two repositories:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  Cadence Mobile App (`finance-app` — Expo 55 / React Native 0.83.6)       │
│  • 5-Tab Shell + Settings Stack + Hardware Biometric Lock                  │
│  • Tier-1 On-Device AI (`modules/expo-local-ai`: LiteRT-LM + Pixel TPU)    │
│  • Direct Phone-to-LAN Home Wi-Fi Ollama (`http://192.168.x.x:11434`)      │
└───────────────────┬───────────────────────────────────────┬────────────────┘
                    │ HTTPS REST + Supabase Bearer JWT      │ Local Wi-Fi (direct_lan)
                    ▼                                       ▼
┌─────────────────────────────────────────────┐   ┌──────────────────────────┐
│  Cadence API (`finance-app-backend`)        │   │ User's Personal LAN PC   │
│  NestJS 11 · TypeScript 5.7 (Render)        │   │ (Ollama Gemma 4 Models)  │
│  • 25 Controllers / 23 Domain Services      │   └──────────────────────────┘
│  • Deterministic Integer-Pence Engines      │
│  • AI ReAct + Draft Interception + Vision   │
│  • super_admin vs BYOK AES-256-GCM Guard    │
└───────────┬─────────────────────┬───────────┘
            │ Request-Scoped JWT  │ Outbound HTTPS (Owner or User BYOK)
            ▼                     ▼
┌───────────────────────┐   ┌────────────────────────────────────────────────┐
│ Supabase Cloud PG 17  │   │ OpenAI (`gpt-5.4-mini`) · Gemini (`3.8-flash`) │
│ • 29 Tables / 37 Migs │   │ Owner Mac Ollama (super_admin) / User HTTPS    │
│ • Strict RLS & RPCs   │   └────────────────────────────────────────────────┘
└───────────────────────┘
```

---

## 2. Core Engineering Pillars

1. **Request-Scoped PostgreSQL RLS (Zero Bypass):** Every request extracts the caller's Supabase Bearer JWT inside `AuthGuard` and builds a user-scoped client via `SupabaseService`. Linked household partners share household-scoped data while `scope = 'private'` items and `public.user_ai_credentials` remain strictly invisible to everyone except their owner.
2. **Integer-Pence & UTC Date Integrity:** Financial math executes in integer minor units (`bigint` / pence) and `Date.UTC` calendar windows to eliminate floating-point drift and UK BST/GMT off-by-one shifts.
3. **1:1 AI Service Parity & Human-in-the-Loop Safety:** Every AI read and confirmed write executes through real NestJS domain Services. Zero AI mutations write directly to PostgreSQL — every write returns an editable Confirmation Draft Card requiring explicit tap-to-confirm (`POST /ai/confirm-action`).
4. **Two-Layer Free Local AI + Multi-User Governance:** Supports 4 user-ordered tiers (**Phone On-Device** via LiteRT-LM / Pixel 11 Gemini Nano 4 TPU, **Mac / Personal Ollama**, **OpenAI**, **Google Gemini**) with a hard **Local Only** toggle and `super_admin` vs `'user'` encrypted BYOK governance so public sign-ups never consume owner API quota.
5. **Cloud-Synced Preferences:** Every user setting (theme, AI routing order, Local Only, per-tier models, payday cycle, buffer, alert thresholds) persists in Supabase `public.profiles` — zero preference data is trapped in mobile local storage.

---

## 3. Repository Deep-Dive Links

- **Master Product Spec & Roadmap:** [`DOCS/PRD.md`](./PRD.md)
- **Frontend Architecture (`finance-app`):** [`DOCS/frontend_architecture.md`](./frontend_architecture.md)
- **Backend Architecture (`finance-app-backend`):** `../finance-app-backend/DOCS/backend_architecture.md`
- **Database Schema & Migrations (29 Tables / 37 Migrations):** `../finance-app-backend/DOCS/DATABASE_SCHEMA_GUIDE.md`
- **AI Orchestration, On-Device & BYOK Governance:** `../finance-app-backend/DOCS/AI_ARCHITECTURE_GUIDE.md`
- **Production Deployment Guide (Supabase + Render + EAS `v1.1.0`):** [`DOCS/production-deployment-guide.md`](./production-deployment-guide.md)
- **End-User Setup Guide:** [`DOCS/USER_SETUP_GUIDE.md`](./USER_SETUP_GUIDE.md)
- **Proof-of-Work Verification Matrix:** [`DOCS/ED-docs/cadence-prd/tests/README.md`](./ED-docs/cadence-prd/tests/README.md)
