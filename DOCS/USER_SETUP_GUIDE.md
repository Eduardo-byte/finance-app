# 🚀 Couples Premium Financial Setup & Mastery Guide

This guide is designed to help you and your partner configure, populate, and master your Premium AI Financial Copilot application from a fresh, empty database slate. It details how the absolute couples' model handles your money, how to set up your accounts and settings, and how to utilize daily logging, split expenses, and settlements to achieve perfect financial clarity.

---

## 🗺️ How the Couples Model Works (Absolute Model)

Traditional couples' apps loosely merge everything into a single view. This app implements an **absolute, ID-based payment and allocation model** sitting on top of strict PostgreSQL Row-Level Security (RLS). 

There are four primary questions the backend answers for every transaction:
1. **Who entered the transaction?** (`created_by_id`)
2. **Where did the money leave from?** (`account_id` / personal vs joint accounts)
3. **Who personally funded it?** (`paid_by_id` / `null` for joint accounts)
4. **Whose spending ledger does it debit?** (`transaction_allocations` table)

By decoupling **funding** (who paid) from **allocations** (who benefits), the app calculates real-time net couples' debt, Safe-to-Spend assets, and customized analytics without any relative string assumptions or reference-flipping bugs.

---

## 🏦 Step 1: Initialize Your Financial Accounts

To begin, you and your partner should link your financial cards and cash assets. 
1. Open the **Money Hub** tab.
2. Select the **Accounts** segment.
3. Tap **+ Account** (or the Add icon).
4. Enter your account details:
   - **Personal Account**: (e.g. *HSBC Current*, *Monzo Private*). Keep `is_joint = false`. You are the 100% owner of this account.
   - **Joint Account**: (e.g. *Joint Lloyds Current*, *Household Cash Pot*). Toggle **`is_joint = true`**. This automatically creates an account member registry where both you and your partner own exactly **50%** of the balance.
5. **Safe-to-Spend Toggle**: Choose whether this account's funds represent disposable cashflow. Saving pots or investment accounts should have **Included in Safe-to-Spend** toggled **off**.

---

## 📊 Step 2: Set Up Categories & Monthly Budgets

Next, establish your spending categories and set category limits for the month.
1. Open **Money Hub** $\rightarrow$ **Categories** segment.
2. Tap **+ Category** to add custom tags (e.g., *Groceries*, *Dining Out*, *Utilities*, *Rent*).
3. Open **Money Hub** $\rightarrow$ **Budgets** segment.
4. Tap **+ Budget** to assign monthly spending caps to specific categories.
5. **Remaining Reserved Budgets**:
   The backend Safe-to-Spend formula utilizes your **Unspent Budgets** rather than your raw total budgets to avoid double-counting.
   $$\text{Remaining Budget} = \max(0, \text{Budget Amount} - \text{Category Spent To Date})$$
   As you spend, the reserved portion shrinks, releasing Safe-to-Spend liquid balance in real-time.

---

## ⚙️ Step 3: Configure Payday & Fallback Buffer

Customize your personal cash flow calendar and fallback buffer in settings.
1. Tap the **Settings Cog icon** in the top-right corner of the Dashboard.
2. Configure:
   - **Payday Day**: Enter the numerical day of the month your salary arrives (e.g., `25` or `10`). This activates the cockpit's horizontal **Payday Countdown Progress Bar**.
   - **Minimum Safe Buffer**: Set your untouchable cash fallback reserve (e.g., `£300`). This amount is strictly subtracted from your liquid spending balance so you never overdraw.

---

## ✍️ Step 4: Daily Logging, Split Allocations & Payer Rules

When logging expenses, the app enforces strict absolute rules to determine funding and allocations:

### **Payer Funding Rules**
- **Personal Account Payment**: If an expense is funded from a personal account, `paid_by_id` must be set to the *account owner's UUID*.
- **Joint Account Payment**: If funded from a joint account, `paid_by_id` is set to **`NULL`**. No individual contribution debt is created because both partners already jointly own the funding source.

### **Allocation Slicing Rules**
- **Single User Allocation**: 100% of the transaction amount is allocated to the beneficiary user's UUID.
- **Equal Split (50/50)**: The transaction cost is split exactly in half, inserting two equal allocation records under both user UUIDs. For odd pennies (e.g. £10.01), one user is assigned £5.01 and the other £5.00, keeping the ledger perfectly balanced down to the penny.

---

## 🤝 Step 5: Settlements (How to Clear Debt back to £0.00)

As you and your partner log transactions, the Dashboard will render an interactive, contextual **Couple Ledger Card**:
- 🟢 **Monica owes you £15.00** (Success variant)
- 🟡 **You owe Monica £25.00** (Warning variant)
- 🤝 **You and Monica are all settled up!** (Neutral settled variant)

The net balance is computed deterministically in minor units (pennies) using this absolute formula:
$$\text{netOwedToMe} = \text{expenseContributionBalance} + \text{settlementsPaidByMeToPartner} - \text{settlementsPaidByPartnerToMe}$$

### **Clearing Your Balance**
If you owe your partner £20.00 and transfer it to them via bank transfer, you must record a settlement transaction to clear the balance back to zero:
1. Tap **+ Transaction** or ask the **AI Assistant** to settle.
2. Select **`type = 'settlement'`** (or have the AI draft a settlement).
3. Set **Payer (From)** = *You* and **Recipient (To)** = *Your Partner*.
4. Enter the amount (e.g. `20.00`).
5. Upon confirmation, the backend adds £20.00 to your paid settlements, instantly bringing your net debt card back to **All Settled Up! 🤝**

---

## 📈 Step 6: Master Scoped Analytics Distributions

The **Analytics Cockpit** allows you to analyze spending from three distinct absolute viewpoints:

1. **My Share**:
   - Sums strictly your personal footprint (100% of your personal expenses + 50% of split household expenses). Perfect for tracking your individual net cash flow.
2. **Household**:
   - Sums the complete cost of joint or split transactions (where allocations exist for multiple members). Ideal for evaluating the shared cost of living.
3. **Combined**:
   - Sums all visible transactions, counting split items exactly once at full value. Ideal for analyzing the total portfolio expenditure.

To toggle scopes, simply tap the **Combined**, **My Share**, or **Household** badges at the top of your Analytics tab. The native pie charts and micro progress lists will refresh instantly!

---
*Created on 2026-07-31 — Master Couples Finance System Active*
