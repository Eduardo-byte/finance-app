# PRD: Personal Finance Organization App

## 1. Overview
A mobile application for personal finance management, built with React Native (Expo Go) for Android. The app helps users track their income, expenses, accounts, and budgets using a component-driven architecture.

## 2. Target Audience
Individuals who want a simple yet powerful way to organize their daily finances and track their net worth.

## 3. Key Features
- **Authentication**: Email/password sign-up and login via Supabase Auth.
- **Account Management**: Support for multiple accounts (Bank, Cash, Credit Cards).
- **Transaction Tracking**: 
  - Add/Edit/Delete income and expenses.
  - Classify expenses by nature (One-off, Recurring, Essential, Extra).
  - Link transactions to accounts and categories.
- **Dashboard**: High-level financial overview (Total balance, monthly stats).
- **Categories**: Organize transactions into groups.
- **Budgets**: Set monthly limits per category.

## 4. Technical Stack
- **Frontend**: React Native, Expo SDK 55, TypeScript (TSX).
- **State Management**: Zustand.
- **Navigation**: React Navigation (Bottom Tabs + Native Stack).
- **Icons**: Lucide React Native.
- **Backend/DB**: Supabase (PostgreSQL), Edge Functions.
- **Architecture**: Component-driven development (rules in `ai-rules.md`).

## 5. Success Criteria
- Secure user authentication.
- Real-time balance updates via DB triggers.
- Ability to classify a "One-off" expense (like a TV purchase) separately from essential ones.
- Clean, modular code structure with no files exceeding 500 lines.
