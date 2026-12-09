# Security Policy — Cadence Mobile App (`finance-app`)

## Security Architecture

- **Backend-Only Database Access (`Rule 8`):** Zero direct `supabase.from()` queries exist in the mobile app. All reads, mutations, and password updates route through typed services under `src/services/` via `apiClient` (`15s` timeout, automatic Supabase Bearer JWT attachment, and silent refresh-token rotation).
- **Hardware-Backed Auth & Biometrics:** Active sessions and optional biometric refresh tokens live strictly inside OS hardware-backed `expo-secure-store` (Android Keystore / iOS Keychain) — user passwords are never persisted locally.
- **Zero Local Storage for Preferences:** All user settings (`theme_mode`, `ai_provider_order`, `ai_local_only`, `ai_tier_models`, payday/buffer/alert settings) persist inside Supabase `public.profiles` protected by PostgreSQL RLS.
- **Zero Plaintext BYOK Key Retention:** Personal OpenAI and Google Gemini API keys entered in **Settings → AI Keys & Access** are transmitted over HTTPS, encrypted at rest with AES-256-GCM on the backend, cleared from component state immediately on save, and never displayed again (masked preview + permanent delete only).
- **On-Device & Direct Home Wi-Fi AI Privacy:** Tier-1 On-Device models (`LiteRT-LM` / Pixel `Gemini Nano 4 [TPU]`) run locally on device hardware with zero cloud upload; private LAN Ollama URLs (`192.168.x.x` / `localhost`) are contacted directly from the phone over Wi-Fi and never dialed from the cloud server.

## Secret Hygiene
Never commit `.env`, API keys, or personal bank statement PDFs/screenshots. Public `EXPO_PUBLIC_*` variables contain only non-secret API/Supabase URLs and publishable keys.

## Reporting a Vulnerability
Please report security issues privately via GitHub Security Advisories rather than opening a public issue.
