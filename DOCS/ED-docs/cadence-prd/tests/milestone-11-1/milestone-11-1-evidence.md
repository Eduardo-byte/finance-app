# Proof-of-Work Evidence — Phase 11, Milestone 11.1: Financial Calendar, Recurring Bills & Income Sources UI

- **Date:** 2026-12-08
- **Branch:** `feat/11.1-financial-calendar-and-bills` (branched off `develop`)
- **PRD Coverage:** Milestone `11.1` (`BillsAndCalendarTab.tsx` <500 lines, Monthly / Weekly / Chronological Financial Calendar showing all 13 event types, daily projected balances & low-buffer/negative highlights, Income Sources manager, Recurring Bills editor fixing UK BST local-date off-by-one shift, `"Add Planned Event"` modal without premature posted transactions, 1-tap `"Mark Paid / Reconcile"`, and removing legacy briefcase emoji from `MoneyHubScreen.tsx`)
- **Device Verified:** Android Emulator `Pixel_10_Pro` (`emulator-5554`, `1280×2856`) running Expo Go + Metro (`:8081`) connected to local NestJS (`:3020`) + Supabase Cloud (`your-supabase-project-ref`)
- **Runtime Logcat Audit:** **`0` uncaught JS exceptions / RedBox crashes** (`adb logcat -d`)

---

## 1. Automated Static Checks, Tests & Architectural Guardrails (Phase 1)

| Gate | Command | Result |
| :--- | :--- | :--- |
| **TypeScript Typecheck** | `npx tsc --noEmit` | **PASS (`0` errors)** |
| **Frontend Jest Suite** | `npm test` (`jest-expo`) | **PASS (`17/17` suites, `73/73` tests, `0` failed, `0` skipped)** |
| **ESLint / Expo Lint** | `npx expo lint` | **PASS (`0` errors, `0` new warnings)** |
| **Android Bundle Export** | `npx expo export --platform android` | **PASS (`2,865` modules, `0` errors)** |
| **Backend Regression Gate** | `npm test && TZ=Europe/London npm test` | **PASS (`41/41` suites, `295/295` tests)** |
| **`<500`-Line & Hygiene Guards** | Verified in `src/tests/calendarAndBills.spec.ts` | **PASS (every file `<500` lines, `0` emojis, `0` `supabase.from()`, `0` `.toISOString()` date shifts, `useRefreshOnAiMutation` wired)** |

### Modular File Size Audit (`<500` Lines Enforced)
- `MoneyHubScreen.tsx` (`202`), `BillsAndCalendarTab.tsx` (`268`), `CalendarMonthGrid.tsx` (`230`), `CalendarProjectionView.tsx` (`400`), `CalendarEventRow.tsx` (`307`), `RecurringAndIncomeSections.tsx` (`312`), `PlannedEventModal.tsx` (`429`), `RecurringBillModal.tsx` (`391`), `IncomeSourceModal.tsx` (`385`), `useCalendarAndBills.ts` (`274`)

---

## 2. Live Android Emulator (`Pixel_10_Pro`) UI Verification Matrix (Phase 2)

| # | Flow / Scenario | Type | Live Observed Result | Screenshot |
| :---: | :--- | :---: | :--- | :--- |
| 1 | **Monthly UK Calendar Grid (Personal, Light Mode)** | Happy | Zero-emoji `Money Hub` header + `Calendar` sub-tab. `Opening £4,560.70`, `Lowest Point £3,911.47 (22 Dec)`, `Ending £9,611.47`, green safety-buffer banner (`£250.00`), Monday-first UK grid (`Mon..Sun`) with daily projected balances (`£4.6k..£4.1k`) and event dots. | [`01-calendar-month-personal.png`](./screenshots/01-calendar-month-personal.png) |
| 2 | **Monthly UK Calendar Grid (Household, Dark Mode)** | Happy + Scope | Switching to `Household` immediately updated live cloud projection (`Opening £5,233.20`, `Lowest Point £4,583.97 (22 Dec)`, `Ending £10,283.97`, daily `£5.2k..£4.7k`). | [`02-calendar-month-household.png`](./screenshots/02-calendar-month-household.png) |
| 3 | **Weekly 7-Day Projection Breakdown** | Happy | `7 Dec – 13 Dec` 7-day strip displaying daily `In £0.00 • Out £0.00` and `Projected EOD £4,560.70` with today indicator (`8 Dec • Today`). | [`03-calendar-week-view.png`](./screenshots/03-calendar-week-view.png) |
| 4 | **Chronological Timeline View** | Happy | Chronological event cards showing Lucide icons by type, status badges (`Planned`, `Private`), `Scheduled` tag, and exact GBP amounts (`Monzo Personal Loan Payment -£127.23`, `Side Consulting Retainer +£350.00`). | [`04-calendar-timeline-view.png`](./screenshots/04-calendar-timeline-view.png) |
| 5 | **Planned Event Modal — Empty-Title Negative Validation** | Negative | Submitting empty form displayed calm red inline validation banner (`Please enter a name for this planned event.`), BST-safe `2026-12-08`, all 13 event-type chips, and non-mutating balance info notice. | [`05-planned-event-validation-error.png`](./screenshots/05-planned-event-validation-error.png) |
| 6 | **Planned Event End-to-End Persistence & Non-Mutating Balance** | Happy + Invariant | Created `__QA_11_1_MOT` (`£15.00`) through the modal → verified `QA_EVENT_CREATED_COUNT: 1` in Supabase Cloud, live calendar lowest/ending balance dropped by exactly `£15.00` (`£3,911.47 -> £3,896.47`), while live HSBC account balance stayed strictly unchanged (`£3,876.20`). Cleaned up cleanly afterward (`0` leftover). | Verified in live run & DB |
| 7 | **Recurring Bills Manager (`Bills (4)`)** | Happy | Displays normalized `Estimated monthly commitment £387.00/mo`, all 4 recurring bills (`Octopus Energy £115`, `Virgin Media £42`, `PureGym £35`, `Council Tax £195`), next due dates, `Pay Now` pills, and Edit/Delete actions. | [`06-recurring-bills-manager.png`](./screenshots/06-recurring-bills-manager.png) |
| 8 | **Income Sources Manager (`Income (2)`)** | Happy | Displays `Eduardo Primary Salary (+£2,850.00 • Day 25 monthly • Next 24 Dec • [Primary])` and `Side Consulting Retainer (+£350.00 • Day 15 monthly • Next 15 Dec • [Household])` with `+ Income` and edit actions. | [`07-income-sources-manager.png`](./screenshots/07-income-sources-manager.png) |
| 9 | **Dark Mode Theme & Visual Polish Audit** | Edge / Theme | Clean `#0F172A` surface contrast, readable green/slate balance hierarchy, zero clipping, zero horizontal overflow, and Light Mode restored cleanly afterward. | [`08-calendar-dark-mode.png`](./screenshots/08-calendar-dark-mode.png) |

---

## 3. Defects Caught & Fixed During Live Verification (Phase 3 Self-Correction)

1. **Android Default Black Border on Leading Blank Grid Cell:** Visual audit of the first `01-calendar-month-personal.png` capture revealed that the leading blank Monday placeholder cell in `CalendarMonthGrid.tsx` reused `styles.dayCell` (`borderWidth: 1` without `borderColor`), causing Android to render a faint black square border.
   - **Root-Cause Fix:** Split blank cells onto `styles.blankCell` (`borderWidth: 0`) and set `borderColor: "transparent"` on `styles.dayCell`.
   - **Regression Lock:** Added an explicit assertion in `src/tests/calendarAndBills.spec.ts` checking `styles.blankCell` and `borderColor: "transparent"`, re-ran Phase 1 gates (`17/17` suites, `73/73` tests), and re-captured & visually confirmed spotless Light and Dark monthly calendar grids (`01`, `02`, `08`).

---

## 4. Verified Teardown & Runtime Proof (`0 Leftover` QA Data)

```json
{
  "status": "CLEANED",
  "leftoverQaPlannedEvents": 0,
  "leftoverQaTransactions": 0,
  "hsbcBalanceRestored": true,
  "adbLogcatUncaughtExceptions": 0
}
```

---

## 5. Screenshot Gallery

- [`01-calendar-month-personal.png`](./screenshots/01-calendar-month-personal.png)
- [`02-calendar-month-household.png`](./screenshots/02-calendar-month-household.png)
- [`03-calendar-week-view.png`](./screenshots/03-calendar-week-view.png)
- [`04-calendar-timeline-view.png`](./screenshots/04-calendar-timeline-view.png)
- [`05-planned-event-validation-error.png`](./screenshots/05-planned-event-validation-error.png)
- [`06-recurring-bills-manager.png`](./screenshots/06-recurring-bills-manager.png)
- [`07-income-sources-manager.png`](./screenshots/07-income-sources-manager.png)
- [`08-calendar-dark-mode.png`](./screenshots/08-calendar-dark-mode.png)
