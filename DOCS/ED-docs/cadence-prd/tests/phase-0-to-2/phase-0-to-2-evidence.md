# Proof-of-Work Evidence — Part A (Phases 0–2) Shipped Mobile Shell & Baseline Screens

- **Date:** 2026-12-08
- **Branch:** `docs/verification-protocol-and-phase10-evidence` (branched off `develop`)
- **PRD Coverage:** Milestones `0.1–0.6`, `1.1–1.3`, `2.1–2.3` (5-Tab Navigation Shell, Transactions Feed with Privacy & Couple Split Badges, Analytics Segmented Scopes `Combined | My Share | Household`, and Money Hub `Bills` Baseline)
- **Device Verified:** Android Emulator `Pixel_10_Pro` (`emulator-5554`, `1280×2856`) running Expo Go + Metro (`:8081`) connected to live NestJS backend (`finance-app-backend`) + Supabase Cloud (`your-supabase-project-ref`)
- **Runtime Logcat Audit:** **`0` uncaught JS exceptions / RedBox crashes** (`adb logcat -d`)

---

## 1. Automated Verification Summary

- `npx tsc --noEmit` — **0 errors**
- `npm test` (`jest-expo`) — **16/16 suites, 68/68 tests passing (`0` failed, `0` skipped)**
- `npx expo lint` — **0 errors**
- `npx expo export --platform android` — **0 Metro bundle errors (`2,854` modules)**
- Baseline test suites covering Part A infrastructure: `api.spec.ts`, `supabase.spec.ts`, `useAuthStore.spec.ts`, `logger.spec.ts`, `appBranding.spec.ts`, `assetPaths.spec.ts`, `otaUpdate.spec.ts`

---

## 2. Live Android Emulator (`Pixel_10_Pro`) Verification Matrix

| # | Screen / Flow | Expected Behavior | Live Observed Result | Screenshot |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **5-Tab Bottom Shell & Transactions Feed** | Displays monthly Income/Expenses/Net header (`£`), search/filter pills (`All \| Income \| Expenses \| Shared \| Hidden`), privacy/shared row badges (`Private`, `Shared`), and Eduardo's private `Secret Anniversary Gift` visible to owner only. | Rendered `December 2026` (`+£350.00`, `-£609.30`, `-£259.30`), `Early December emergency... [Private]`, `Pret Coffee & Croissant [Shared]`, `Secret Anniversary Gift [Private]`. | [`01-transactions-feed.png`](./screenshots/01-transactions-feed.png) |
| 2 | **Analytics — `My Share` Filter Mode** | Switches segmented filter to `My Share` and updates Income / Expenses / Net totals deterministically matching backend `GET /analytics?filter=my_share`. | Rendered `My Share` active in Dark Mode with exact penny match to backend (`+£350.00` income, `-£335.30` expenses, `+£14.70` net). | [`02-analytics-my-share.png`](./screenshots/02-analytics-my-share.png) |
| 3 | **Analytics — `Household` Filter Mode** | Switches segmented filter to `Household` and updates totals deterministically matching backend `GET /analytics?filter=household`. | Rendered `Household` active in Dark Mode with exact penny match to backend (`+£0.00` income, `-£483.00` expenses, `-£483.00` net). | [`03-analytics-household.png`](./screenshots/03-analytics-household.png) |
| 4 | **Money Hub — `Bills` Sub-Tab Baseline** | Lists live recurring bills from backend (`Octopus Energy`, `Virgin Media`, `PureGym`, `Council Tax`) ahead of Phase 11.1 Financial Calendar upgrade. | All 4 recurring bills rendered cleanly with zero horizontal overflow and responsive `+ Bill` / delete controls. | [`04-money-hub-bills-baseline.png`](./screenshots/04-money-hub-bills-baseline.png) |

---

## 3. Observations & Upcoming Phase 11 Backlog Notes

- Visual audit confirmed legacy emojis (`💼` in `MoneyHubScreen.tsx`, `📈` in `AnalyticsScreen.tsx`, `📅` in `BillsTab.tsx`) remain strictly in un-refactored Part A screens slated for **Phase 11 (`11.1`, `11.3`, `11.5`)** modular upgrades; all Phase 9B and Phase 10 refactored components strictly enforce zero emojis via automated Jest guards.

---

## 4. Teardown & Runtime Proof

- **Leftover QA Records:** `0` (read-only UI verification against Eduardo's clean seeded Supabase Cloud household).
- **`adb logcat` Exceptions:** `0` uncaught JavaScript / RedBox / FATAL crashes.

---

## 5. Screenshot Gallery

- [`01-transactions-feed.png`](./screenshots/01-transactions-feed.png)
- [`02-analytics-my-share.png`](./screenshots/02-analytics-my-share.png)
- [`03-analytics-household.png`](./screenshots/03-analytics-household.png)
- [`04-money-hub-bills-baseline.png`](./screenshots/04-money-hub-bills-baseline.png)
