# Cadence — User Setup & Everyday Guide (Personal & Couples UK Finance)

Welcome to **Cadence (`v1.1.0`)** — your calm UK GBP (`£`) personal and couples financial cockpit. This guide walks through setting up your accounts, budgets, bills, debts, forecasts, biometrics, and local-first AI in plain English.

---

## 1. Personal vs. Household Views & Privacy
- **Personal View:** Shows strictly your own balances, your allocated share of shared expenses, your personal debts, and your private items — never inflated by your partner's private accounts or separate debts.
- **Household View:** Combines shared and joint finances across both linked partners while keeping each partner's `Private` transactions and personal API keys strictly hidden from the other.
- **Linking Partners:** Open **Settings → Household Sharing**, invite your partner by email, and have them tap **Accept** in their own Settings.

---

## 2. Setting Up Accounts, Payday & Buffer
1. **Accounts (`Money Hub → Accounts`):** Add your current accounts, savings pots, emergency fund, and credit cards (`HSBC`, `Chase`, `Revolut`, `Lloyds`, `Monzo`, or custom).
   - Set **Account Purpose** (`Spending`, `Savings`, `Emergency Fund`, `Credit Card`, `Investment`) so Cadence automatically protects emergency savings and credit limits from being treated as spendable cash.
   - Toggle **Joint Account** on shared accounts (e.g., joint current account) for automatic 50/50 ownership.
2. **Payday & Cycle (`Settings → Payday & Cash Flow`):**
   - Choose **Payday Cycle** (e.g., 25th of the month with optional UK weekend/bank-holiday adjustment) or **Calendar Month**.
   - Set your **Minimum Safe Buffer** (e.g., `£300`) — subtracted from **Safe to Spend Today** so you never dip into overdraft.

---

## 3. Daily Transactions, Splits, Receipt Scanning & Statement Imports
- **Manual Entry (`Transactions → +`):** Log **Expense**, **Income**, **Transfer** (moves cash between your own accounts without inflating spend), or **Refund** (nets cleanly against category spend and partner balances).
  - **Couple Responsibility Modes:** Choose **Personal**, **Agreed Responsibility** (household bill you agreed to cover — adds `£0.00` partner debt), or **Reimbursable Split** (splits 50/50 or custom pence and updates your Couple Ledger until settled via **Dashboard → Settle Up**).
- **Scan Receipt (`Transactions → Scan Receipt` or Camera button in `AI Assistant`):** Snap or pick a UK receipt photo. Cadence extracts the merchant, UK date, `£` total, category, and optional couple split straight into an editable confirmation card — nothing is saved until you tap **Confirm**.
- **Import Bank Statements (`Transactions → Import Statement` or `Money Hub → Accounts`):** Upload CSV or PDF statements from **HSBC UK**, **Chase UK**, **Revolut UK**, or other UK banks, review automatic duplicate detection & reconciliation balances, edit any row, and confirm idempotently.

---

## 4. Budgets, Holiday Plans, Calendar, Debts & Savings
- **Budgets & Holiday Overrides (`Money Hub → Budgets`):** Set monthly category caps (Safe to Spend reserves only what's *unspent*). For a holiday month, add a **Temporary Holiday Plan** so you adjust groceries, fuel, and holiday spend without overwriting your regular monthly budgets.
- **Financial Calendar & Bills (`Money Hub → Calendar`):** Switch between **Month**, **Week**, and **Timeline** to see daily projected balances across bills, paydays, annual renewals (e.g., car MOT), and loan completion dates. Mark bills paid with one tap.
- **Debts & 0% Balance Transfer Simulator (`Money Hub → Debts`):** Track credit cards (with 0% promo expiry countdowns and `90/60/30/7`-day reminders) and fixed-term loans. Open **Simulate 0% Transfer** to compare transfer fee vs interest saved before applying.
- **Savings & Emergency Resilience (`Money Hub → Savings`):** Track personal and shared pots, record deposits/withdrawals, and monitor your **Emergency Fund Runway** in months of essential living costs.

---

## 5. Analytics, 24-Month Forecast & What-If Simulator
Open the **Analytics** tab and switch across three modes:
1. **Spending & Cash Flow:** Category, merchant, fixed/variable, and essential/discretionary breakdowns across Payday or Calendar cycles (`Combined`, `My Share`, `Household`).
2. **24-Month Forecast:** Toggle `3 / 6 / 12 / 24 Months` and `Optimistic | Expected | Conservative` to spot upcoming cash shortages and exact monthly disposable jumps when loans finish. Tap any month for its exact derivation.
3. **What-If Simulator:** Pick from 13 UK templates (e.g., £1,200 sofa at 0%, salary change, holiday, baby/childcare, car finance) to overlay scenario impact safely without touching your real accounts — and only tap **Convert to Planned Events** if you decide to commit.

---

## 6. Biometric Unlock, On-Device Phone AI & BYOK Keys (`Settings`)
- **Security (`Settings → Security`):** Enable **Biometric Sign-In** and **App Unlock** (fingerprint / face unlock backed by hardware Keystore; never stores your password) plus password updates.
- **AI Provider Priority (`Settings → AI Provider Priority`):** Pick **Phone First**, **Mac First**, **OpenAI First**, or **Gemini First**, choose your preferred model per tier, and optionally enable **Local Only — Never Call Paid Cloud**.
- **On-Device Phone AI (`Settings → On-Device Phone AI Models`):** On the installed Android APK build, Cadence detects your phone model & RAM automatically (`Gemma 4 E4B` for 12+ GB Pixel 11 + built-in **Gemini Nano 4 [TPU]**; `Gemma 4 E2B` for 8 GB Pixel 9a) and lets you download or import `.litertlm` models directly inside the app.
- **AI Keys & Access (`Settings → AI Keys & Access`):**
  - `Super Admin` accounts include owner-managed AI automatically.
  - Standard accounts get all core finance tools and On-Device Phone AI 100% free, and can privately add their own encrypted **OpenAI** or **Google Gemini** API key or a **Personal Ollama URL** (private home Wi-Fi IPs connect straight from your phone; public servers require `https://`) with 1-tap **Test Connection**.
