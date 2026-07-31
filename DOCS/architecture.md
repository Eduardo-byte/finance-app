# 📜 Project Architecture Master Guide ("The Bible")

This document serves as the absolute reference guide for the full-stack architecture of the Finance App ecosystem. It covers both the **NestJS Backend** and the **React Native Frontend**, detailing folder structures, design patterns, and the reasoning behind each architectural decision.

---

## 🧭 1. System Overview

The project is split into two primary repositories to ensure clear separation of concerns, scalability, and independent deployment cycles.

1.  **Backend (`finance-app-backend`)**: A robust NestJS microservice that acts as the secure gateway to the database and external AI providers.
2.  **Frontend (`finance-app`)**: A premium React Native (Expo) mobile application designed for personal and collaborative household spending tracking.

### 🔗 Communication Pattern
The Frontend communicates with the Backend via a **RESTful API** using **JSON** payloads. Security is enforced through **Bearer JWT tokens** passed in the `Authorization` header, which the backend uses to propagate user identity and enforce **Row-Level Security (RLS)** in the database.

---

## ⚙️ 2. Backend Architecture (`finance-app-backend`)

The backend follows an enterprise-grade **Controller-Service-Repository** pattern to ensure testability, maintainability, and security.

### 📂 Folder Structure Breakdown

```text
finance-app-backend
├── src/
│   ├── auth/           # Authentication logic and JWT Guards.
│   ├── controllers/    # HTTP layer. Handles routing and request/response formatting.
│   ├── db/             # Supabase connection management and request-scoped services.
│   ├── exceptions/     # Custom NestJS HTTP exceptions.
│   ├── mappers/        # Logic to map database rows to clean DTOs.
│   ├── middleware/     # Global logic like request logging and latency tracking.
│   ├── models/         # TypeScript DTOs (Data Transfer Objects).
│   ├── module/         # NestJS modules grouping features (Accounts, Budgets, etc.).
│   ├── repositories/   # Pure database access. Only place allowed to query Supabase.
│   ├── services/       # Business logic layer. Orchestrates data flow and rules.
│   ├── tests/          # Unit tests for services and logic.
│   ├── utils/          # Generic utility functions (e.g., custom logger).
│   └── main.ts         # Backend entry point and global configuration.
├── supabase/
│   └── migrations/     # SQL scripts defining schema, triggers, and RLS policies.
└── test/
    └── scripts/        # Local maintenance and integration testing scripts.
```

### 🧠 Why this structure?

1.  **Separation of Concerns**: Controllers only handle "Web" concerns. Services handle "Business" rules. Repositories handle "Data" storage. This makes the code extremely easy to navigate and test.
2.  **Request-Scoped Security**: The `SupabaseService` is request-scoped, meaning it creates a unique DB client for every request using the user's actual JWT. This ensures that the backend never "sees" data it shouldn't, as Supabase enforces RLS automatically.
3.  **Modular Feature Set**: By using NestJS Modules, we can turn features on or off and manage dependency injection cleanly.

---

## 📱 3. Frontend Architecture (`finance-app`)

The frontend is a modular React Native application built on the **Expo** framework, following a component-driven design system.

### 📂 Folder Structure Breakdown

```text
finance-app
├── src/
│   ├── components/     # UI building blocks.
│   │   ├── money-hub/  # Specialized feature tabs (Accounts, Budgets, etc.).
│   │   ├── dashboard/  # Stats cards and summary components.
│   │   └── ui/         # Reusable design tokens (Buttons, Inputs, AppText).
│   ├── hooks/          # Custom React hooks for shared logic.
│   ├── navigation/     # Navigators (Auth, App, Root) managing the 5-Tab shell.
│   ├── screens/        # Full-page layouts and view logic.
│   ├── services/       # REST API clients (Talking exclusively to NestJS).
│   ├── store/          # Zustand state management (Auth, Theme, Settings).
│   ├── theme/          # Design system tokens (Onyx-Mint-Coral palette).
│   ├── types/          # Global TypeScript interfaces and navigation types.
│   └── utils/          # Frontend-specific utilities (e.g., formatting).
├── assets/             # Images, icons, and fonts.
└── App.tsx             # Root component wrapping providers and navigators.
```

### 🧠 Why this structure?

1.  **Atomic Component Design**: By splitting UI into `ui/` (generic) and feature-specific folders (like `money-hub/`), we keep files small (<500 lines) and highly reusable.
2.  **Centralized API Access**: All network requests go through the `services/` layer. Direct Supabase calls are forbidden in the UI to ensure the NestJS backend remains the "source of truth".
3.  **Lightweight State**: Zustand provides a fast, boilerplate-free way to manage global state like user sessions and theme preferences without the complexity of Redux.
4.  **Brand Integrity**: The `theme/` folder enforces a strict visual identity with **strictly no blue colors**, using neon mint and coral accents.

---

## 🚀 4. Developer Onboarding: How it fits together

When a user interacts with the app (e.g., creating a transaction):

1.  **Frontend**: The user fills a form in a `Screen`. The screen calls a `Service` (e.g., `TransactionsService.create`).
2.  **API Call**: The service uses `apiClient` to send a POST request with the user's JWT to the **Backend**.
3.  **Backend Controller**: `TransactionsController` receives the request, validates the body, and calls `TransactionsService`.
4.  **Backend Service**: The service applies business rules and calls `TransactionsRepository`.
5.  **Repository & DB**: The repository uses the request-scoped Supabase client to insert the record. **Supabase RLS** verifies the token.
6.  **Response**: Success propagates back up the chain as a clean JSON object, and the Frontend updates the UI.

---

*Last Updated: 2026-07-01*
