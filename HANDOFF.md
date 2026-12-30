# HANDOFF.md

> **Purpose:** Transfer essential project context between AI coding sessions.
>
> **Project:** Personal Finance Management SaaS  
> **Version:** 1.0  
> **Status:** Active  
> **Last Updated:** 2026-12-30

---

## 1. How to Use This Document

This document is the handoff point between AI coding sessions.

Use it when:
- Starting a new feature in a new chat.
- Continuing work from a previous chat.
- Handing over unfinished implementation.
- Debugging an issue that requires previous implementation context.
- Resuming work after a break.

### Instructions for AI Agent

When starting a new session:

1. Read `AGENTS.md` first to understand project-wide rules.
2. Read `HANDOFF.md` to understand the latest project state.
3. Read the relevant documentation for the assigned feature.
4. Inspect the actual codebase before making assumptions.
5. Identify existing implementations and dependencies.
6. Confirm the feature scope before implementation.
7. Continue from the recorded status without unnecessarily repeating completed work.

**Important:**
- HANDOFF.md is a summary, not the source of truth for technical specifications.
- Always verify the actual codebase.
- Do not assume that a task is completed just because this document says so.
- If the code and documentation disagree, investigate before changing anything.

---

## 2. Project Overview

**Project:** Personal Finance Management SaaS

**Tech Stack:**
- Framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS
- UI Components: shadcn/ui
- Icons: Lucide React
- Database: PostgreSQL
- ORM: Prisma
- Authentication: Better Auth
- Validation: Zod
- Forms: React Hook Form
- Charts: Recharts

**Project Configuration:**
- Primary Language: Thai
- Default Currency: THB
- Default Timezone: Asia/Bangkok
- Date Format: DD/MM/YYYY

**Development Approach:**
- Feature-based development
- One feature per AI chat session
- Shared project documentation
- Incremental implementation
- Test before marking a feature complete

---

## 3. Documentation Reference

Always refer to the appropriate document before making changes.

| Document | Purpose |
|---|---|
| `PRD.md` | Product requirements and business goals |
| `DATABASE.md` | Database schema and relationships |
| `USER-FLOW.md` | User journeys and application flows |
| `DESIGN.md` | UI design system and visual guidelines |
| `API-SPEC.md` | API contracts and response formats |
| `TASKS.md` | Development roadmap and task status |
| `AGENTS.md` | Project-wide AI coding instructions |
| `HANDOFF.md` | Current development context and session handoff |

**Priority:**
1. `AGENTS.md` — Development rules.
2. `PRD.md` — Product requirements.
3. `DATABASE.md` — Data structure.
4. `API-SPEC.md` — API contracts.
5. `DESIGN.md` — Design rules.
6. `USER-FLOW.md` — User interaction flows.
7. `TASKS.md` — Task tracking.
8. `HANDOFF.md` — Current working context.

HANDOFF.md must not silently override the specifications in the documents above.

---

## 4. Current Development Status

### Overall Progress

| Phase | Description | Status |
|---|---|---|
| Phase 0 | Project Setup (`TASK-001` – `TASK-018`) | COMPLETED |
| Phase 1 | Database & Architecture (`TASK-019` – `TASK-058`) | COMPLETED |
| Phase 2 | Authentication & User Management (`TASK-059` – `TASK-082`) | COMPLETED |
| Phase 3 | Core UI & Layout (`TASK-083` – `TASK-124`) | COMPLETED |
| Phase 4 | Wallets & Categories (`TASK-125` – `TASK-149`) | COMPLETED |
| Phase 5 | Transactions & Transfers (`TASK-150` – `TASK-193`; `TASK-194` – `TASK-199` deferred) | COMPLETED |
| Phase 6 | Dashboard (`TASK-200` – `TASK-216`) | COMPLETED |
| Phase 7 | Budgets & Savings Goals (`TASK-217` – `TASK-250`) | COMPLETED |
| Phase 8 | Analytics & Reports (`TASK-251` – `TASK-269`; Excel/PDF deferred) | COMPLETED (on `feature/analytics-reports`) |
| Phase 9–10 | Recurring, Bills, Notifications & SaaS | NOT STARTED |

### Status Definitions

- `NOT STARTED` — Work has not begun.
- `IN PROGRESS` — Currently being implemented.
- `BLOCKED` — Cannot proceed due to a dependency or issue.
- `REVIEW` — Implementation completed, awaiting verification.
- `COMPLETED` — Implementation and acceptance criteria verified.

---

## 5. Active Feature (Next Up)

**Feature ID:** Phase 9 (`TASK-270` – `TASK-300`)

**Feature Name:** Recurring Transactions, Bills & Notifications

**Development Chat:** Next new chat session (after merging `feature/analytics-reports` into `develop`)

**Status:** NOT STARTED

**Priority:** P2 (Medium)

### Objective

Implement Recurring Transactions (CRUD + idempotent scheduled generation), Bills management (CRUD + atomic bill payment creating Expense transactions), and In-App Notifications (`/api/v1/notifications`).

### Scope

**Included:**
- Recurring Transactions API, Scheduler/Idempotency, and UI
- Bills API, Atomic Payment Workflow, and UI
- Notifications API and UI

**Not Included:**
- Transaction Attachments (`TASK-194` – `TASK-199`) — deferred until S3/Blob storage is configured
- Excel / PDF Report Exports (`TASK-267` – `TASK-268`) — deferred as Future Enhancements per `USER-FLOW.md`

### Dependencies

- Phase 8 Analytics & Reports — **Ready on `feature/analytics-reports`**
- Phase 7 Budgets & Savings Goals — **Merged into `develop`**
- Phase 6 Dashboard — **Merged into `develop` (`c7a99c2`)**
- Phase 5 Transactions & Transfers — **Merged into `develop` (`5fd5d06`)**

### Acceptance Criteria

- [ ] Recurring job is idempotent and prevents duplicate transactions (`@@unique([recurringTransactionId, scheduledFor])`)
- [ ] Bill payment creates an Expense transaction atomically and prevents double payment
- [ ] Notifications are strictly user-scoped and support read/unread state
- [ ] `tsc --noEmit`, `npm run lint`, `npm run test`, and `npm run build` pass

---

## 6. Current Implementation State

### Completed

- **Phase 0 (Merged into `develop` @ `399247a` and pushed to `origin`):**
  - Next.js 16.5.3 (App Router, TypeScript Strict Mode, Tailwind CSS v4, ESLint, `src/`, `@/*`)
  - Installed UI, Backend, and Testing dependencies (Better Auth, Prisma 7, `@prisma/adapter-neon`, `@neondatabase/serverless`, Zod, React Hook Form, Recharts, Lucide, Decimal.js, Vitest, Testing Library, Playwright, Prettier)
  - Configured Design System tokens (`DESIGN.md`) in `src/app/globals.css`, `IBM Plex Sans Thai` font in `src/app/layout.tsx`, shadcn/ui (`components.json`, `src/components/ui/button.tsx`), and UI states (`loading.tsx`, `not-found.tsx`, `error.tsx`, `global-error.tsx`)
  - Configured `.env.example` (Neon `DATABASE_URL` + `DIRECT_URL`, Better Auth, App) and Zod env validation (`src/lib/env.ts`)
- **Phase 1 (On branch `feature/database-architecture`):**
  - Commit `49bb761`: `prisma.config.ts`, `prisma/schema.prisma` (all 22 tables + 16 enums), `src/lib/prisma.ts` (Neon adapter singleton), Initial Migration `20261225063716_init` (with PostgreSQL financial `CHECK` constraints) applied to Neon
  - Commit `45022c5`: Idempotent `prisma/seed.ts` (3 plans, 17 Thai system categories, 5 app settings) verified with double-run on Neon
  - Commit 3: Backend Foundation (`api-response.ts`, `api-error.ts`, `decimal.ts`, `pagination.ts`, `logger.ts`, `validations/common.ts`, `server/db/transaction.ts`, `server/middleware/auth-guard.ts`), 4 Unit Test suites (27/27 passing), `docs/TASKS.md`, and `HANDOFF.md` — merged into `develop` and pushed to `origin`

- **Phase 2 (Merged into `develop` @ `9e95b7d`):**
  - 4 structured commits covering Better Auth + Neon Prisma UUID config, `proxy.ts` + server session guards, `/api/v1/users/me` + `/preferences` APIs, Auth & Settings UI, and 44 unit tests + live Neon smoke test
- **Phase 3 (Merged into `develop` @ `a4d6ef3`):**
  - Installed `next-themes` + 20 official shadcn/ui primitives + `AppProviders`, shared pattern components, responsive Dashboard Layout, upgraded Auth & Settings UI, added 6 core page shells, and navigation unit tests
- **Phase 4 (Merged into `develop` @ `a1ce7ba`):**
  - Implemented Wallet & Category constants, Zod schemas, services (Decimal balance formula, batch `groupBy`, atomic `isDefault`, IDOR `404`, system category `403`, safe archive/deactivation), 12 REST API endpoints, `/wallets`, `/wallets/[id]`, `/categories` UI, and 21 new unit tests (68/68 total)
- **Post-Phase 4 Fixes & Design System Overhaul (Merged into `develop` @ `a579e3a`):**
  - Commit `f76a171`: Removed `cacheComponents: true` / `partialPrefetching: true` from `next.config.ts` and moved guest-only `/sign-in` redirect from `src/proxy.ts` to `src/app/(auth)/layout.tsx`
  - Commit `000210b`: Migrated entire app & `docs/DESIGN.md` (v2.0) to **pure shadcn/ui design tokens only** (`radix-rhea`, preset `b27GcrRo`)
- **Phase 5 — Transactions & Transfers (Merged into `develop` @ `5fd5d06`):**
  - Commit `232913a`: Added Prisma migration `20261225124500_add_idempotency_keys` (`idempotency_key` + `UNIQUE(user_id, idempotency_key)` on `transactions` & `transfers`, applied to Neon), Transaction Zod schemas, `transaction.service.ts`, and `/api/v1/transactions` CRUD APIs
  - Commit `ce740c2`: Added Transfer Zod schemas, atomic `transfer.service.ts` (`withTransaction`, same-currency, ownership `404`, idempotency, soft-delete reversal), and `/api/v1/transfers` APIs
  - Commit `7d3b2aa`: Built `/transactions` UI (`TransactionsWorkspace`, `TransactionFiltersBar`, `TransactionListSection`, `TransactionFormDialog`, `TransferFormDialog` with live Decimal preview & 2-step confirmation, `TransferHistorySection`) using pure shadcn/ui design tokens
  - Commit `9f79aa0`: Added 20 new unit tests (validation, service security/idempotency, and Phase 5 Critical Financial Balance Flow; 15 files, 88/88 passing) and updated `docs/TASKS.md` + `HANDOFF.md`
  - Note: Transaction Attachments (`TASK-194` – `TASK-199`) deferred until S3/Blob storage is configured
- **Phase 6 — Dashboard (Merged into `develop` @ `c7a99c2`):**
  - Commit `93797e2`: Added Dashboard Zod query schemas (`src/lib/validations/dashboard.ts`), `dashboard.service.ts` (`Decimal` calculations, `Asia/Bangkok` timezone boundaries, Transfer exclusion, IDOR `404` wallet check), and 6 REST APIs (`/api/v1/dashboard/{summary,cash-flow,recent-transactions,expense-breakdown,budget-overview,savings-overview}`)
  - Commit `8619221`: Built interactive `/dashboard` UI (`DashboardWorkspace`, `DashboardDateFilter`, `DashboardSummaryCards`, Recharts `CashFlowChart` & `ExpenseCategoryChart`, `RecentTransactionsWidget`, `WalletOverviewWidget`, `BudgetOverviewWidget`, `SavingsOverviewWidget`) with server-loaded initial data and pure shadcn/ui tokens
  - Commit `592c67c`: Added 14 new unit tests (`validations-dashboard.test.ts` + `dashboard-service.test.ts`; 17 files, 102/102 passing), verified `npm run build`, and updated `docs/TASKS.md` + `HANDOFF.md`
- **Phase 7 — Budgets & Savings Goals (Merged into `develop`):**
  - Commit `f5f70e6`: Added Budget Zod schemas (`src/lib/validations/budget.ts`), `budget.service.ts` (`Decimal` expense calculation excluding transfers, `NORMAL`/`WARNING`/`EXCEEDED` alerts, EXPENSE-only category enforcement, IDOR `404`), and `/api/v1/budgets` + `/[id]` + `/[id]/summary` APIs
  - Commit `fb42d88`: Built `/budgets` and `/budgets/[id]` UI (`BudgetsWorkspace`, `BudgetCard`, `BudgetFormDialog`, `BudgetDetailView`)
  - Commit `90a8362`: Added Savings Zod schemas (`src/lib/validations/savings.ts`), atomic `savings.service.ts` (progress calculation, wallet ownership & currency check, withdrawal guard, auto `COMPLETED`/`ACTIVE` status sync, contribution reversal without creating Expense transactions), and `/api/v1/savings-goals` + `/contributions` APIs
  - Built `/savings` and `/savings/[id]` UI (`SavingsWorkspace`, `SavingsGoalCard`, `SavingsGoalFormDialog`, `ContributionFormDialog`, `SavingsGoalDetailView`), added 13 unit tests (19 files, 115/115 passing), verified `npm run build`, and merged into `develop`
- **Phase 8 — Analytics & Reports (On branch `feature/analytics-reports`):**
  - Commit `276958f`: Added Analytics Zod query schemas (`src/lib/validations/analytics.ts`), `analytics.service.ts` (`Decimal` precision, `Asia/Bangkok` timezone, currency isolation, Transfer exclusion, Previous Period Comparison, Cumulative Cash Flow, IDOR `404`), and 6 REST APIs (`/api/v1/analytics/{overview,income-expense,expenses-by-category,income-by-category,cash-flow,trends}`)
  - Commit `b7f74b6`: Added CSV Report Export (`src/server/services/report.service.ts`, `GET /api/v1/analytics/export` with UTF-8 BOM, CSV formula injection protection, and user scoping) and built interactive `/analytics` UI (`AnalyticsWorkspace`, `AnalyticsFilterBar`, `AnalyticsOverviewCards`, `IncomeExpenseCharts`, `CategoryBreakdownChart`, `CashFlowTrendChart`, `TrendComparisonCard`)
  - Commit 3: Added 15 new unit tests (`validations-analytics.test.ts`, `analytics-service.test.ts`, `report-service.test.ts`; 22 files, 130/130 passing), verified `npm run build`, and updated `docs/TASKS.md` + `HANDOFF.md`
  - Note: Excel & PDF Exports (`TASK-267`, `TASK-268`) deferred as Future Enhancements per `USER-FLOW.md`

### In Progress

- Ready to review Commit 3 on `feature/analytics-reports`, merge into `develop`, and start Phase 9 (Recurring Transactions, Bills & Notifications).

### Not Started

- Phase 9 (Recurring Transactions, Bills & Notifications) onwards.

### Files Created (Phase 0 & Phase 1)

| File Path | Description |
|---|---|
| `.gitignore`, `.env.example`, `.prettierrc`, `components.json`, `vitest.config.ts` | Project config, env template, formatting, shadcn/ui, Vitest |
| `prisma.config.ts`, `prisma/schema.prisma`, `prisma/seed.ts` | Prisma 7 config, 22-table schema, idempotent seed script |
| `prisma/migrations/20261225063716_init/migration.sql` | Initial Neon migration with financial `CHECK` constraints |
| `src/app/layout.tsx`, `globals.css`, `page.tsx`, `loading.tsx`, `not-found.tsx`, `error.tsx`, `global-error.tsx` | Root layout (`IBM Plex Sans Thai`), theme tokens, UI states |
| `src/components/ui/button.tsx` | Starter shadcn/ui Button component |
| `src/lib/env.ts`, `utils.ts`, `prisma.ts`, `logger.ts`, `api-response.ts`, `api-error.ts`, `decimal.ts`, `pagination.ts` | Core shared utilities & Neon Prisma singleton |
| `src/lib/validations/common.ts` | Shared Zod schemas (UUID, decimal strings, currency, date, pagination) |
| `src/server/db/transaction.ts` | Atomic Prisma transaction helper (`withTransaction`) |
| `src/server/middleware/auth-guard.ts` | `requireAuth`, `requireRole`, `assertOwnership` (returns 404 to prevent IDOR) |
| `tests/unit/env.test.ts`, `decimal.test.ts`, `pagination.test.ts`, `validations-common.test.ts`, `api-error-and-guard.test.ts` | 5 Unit Test files (27 tests total) |

### Files Modified

| File Path | Changes |
|---|---|
| `AGENTS.md`, `docs/API-SPEC.md`, `docs/DATABASE.md`, `docs/TASKS.md` | Standardized Authentication to Better Auth across all docs; recorded Git Mode B rules; marked Phase 0 & Phase 1 tasks DONE |
| `package.json` | Added `typecheck`, `test`, `test:watch`, `format`, `db:seed` scripts and project dependencies |

### Files Deleted

- None

---

## 7. Technical Decisions

| Decision | Reason | Impact |
|---|---|---|
| Standardize on **Better Auth** (removed Auth.js refs) | User confirmed Better Auth across entire project | `users`, `accounts`, `sessions`, `verifications` schema, `/api/auth/[...all]`, `BETTER_AUTH_SECRET`/`BETTER_AUTH_URL` |
| **Neon PostgreSQL + Prisma 7** with `@prisma/adapter-neon` | User hosts DB on Neon; Prisma 7 requires driver adapter | `src/lib/prisma.ts` uses `PrismaNeon`; `prisma.config.ts` uses `DIRECT_URL \|\| DATABASE_URL`; `pg` removed |
| **Git Workflow (Mode B)** | User selected `main` + `develop` + `feature/*` and manual approval before commit/merge/push | AI must NEVER commit, merge, or push without explicit user instruction. Remote: `https://github.com/safwan-slh/personal-finance-management.git` |
| **PostgreSQL CHECK Constraints** in initial migration | Enforce financial correctness at DB level (`DATABASE.md` Sec 7) | Positive amounts, distinct transfer wallets, valid budget date range & alert thresholds enforced in Postgres |
| **Pure shadcn/ui Design Tokens (`b27GcrRo`)** | User standardized on pure shadcn tokens only (`radix-rhea`, `--base radix`, `neutral` OKLCH) | No custom CSS variables in `src/app/globals.css`; `docs/DESIGN.md` v2.0 is the source of truth; use `sonner` for Radix toast |
| **Disable `cacheComponents` in `next.config.ts`** | Authenticated financial SaaS routes are user-scoped dynamic routes and must not risk cross-user caching or fail Next.js 16 `instant` validation | All dashboard/auth routes render dynamically on demand (`ƒ Dynamic`) |

### Database Changes

- Tables created (22): `users`, `accounts`, `sessions`, `verifications`, `wallets`, `categories`, `transactions`, `transfers`, `transaction_attachments`, `budgets`, `budget_categories`, `savings_goals`, `savings_contributions`, `recurring_transactions`, `bills`, `notifications`, `plans`, `subscriptions`, `payments`, `user_preferences`, `audit_logs`, `app_settings`
- Migrations applied to Neon: `20261225063716_init`
- Seed data applied to Neon: 3 plans, 17 Thai system categories, 5 app settings

### API Changes

- No Route Handlers created yet (planned for Phase 2: `/api/auth/[...all]` and `/api/v1/users/me*`).

### Important Business Rules

- Money values must use `Decimal(19, 4)` and `src/lib/decimal.ts`, never JS `number` / FLOAT.
- Transfers and bill payments must be processed atomically via `withTransaction`.
- Users can only access their own financial data; `assertOwnership` returns `404 NOT_FOUND` to avoid IDOR enumeration.
- Savings contributions must not be counted as expenses.
- Recurring transaction processing must be idempotent (`@@unique([recurringTransactionId, scheduledFor])`).
- Subscription entitlements must be verified on the server.

---

## 8. Known Issues & Blockers

| ID | Issue | Severity | Status |
|---|---|---|---|
| NOTE-001 | `npm run build` and `prisma migrate` / `db:seed` require network access (Google Fonts & Neon) outside standard sandbox | LOW | KNOWN |
| NOTE-002 | `vitest.config.ts` prints a Vite CJS-to-ESM warning (harmless, all tests pass) | LOW | KNOWN |

### Blockers

- None.

### Warnings

- Never commit `.env` (verified ignored by `.gitignore`).
- Before starting Phase 2, confirm whether Phase 1 Commit 3 has been committed and merged into `develop`.

---

## 9. Testing & Verification

### Commands

```bash
# Development
npm run dev

# Type checking
npx tsc --noEmit

# Lint
npm run lint

# Unit tests
npm run test

# Production build
npm run build

# Prisma validation & seed
npx prisma validate && npx prisma generate
npm run db:seed
```

### Verification Results

| Check | Result | Notes |
|---|---|---|
| TypeScript (`npx tsc --noEmit`) | PASS | 0 errors |
| ESLint (`npm run lint`) | PASS | 0 errors/warnings |
| Unit Tests (`npm run test`) | PASS | 22 test files, 130/130 tests passed |
| Production Build (`npx next build --webpack`) | PASS | Next.js 16.5.3 compiled cleanly (all 38 routes incl. `/analytics` & 7 `/api/v1/analytics/*` routes) |
| Prisma Validate & Generate | PASS | Prisma v7.10.1 |
| Prisma Migrate & Seed (Neon) | PASS | `20261225063716_init` applied; seed verified idempotent (2 runs) |
| Integration / Live Smoke Test | PASS | Verified `/api/auth/ok`, Sign Up (UUID), `GET/PATCH/DELETE /api/v1/users/me`, `/preferences`, privilege escalation block (`400`), and post-delete rejection (`403`) against Neon |
| Manual UI Tests | NOT RUN | Planned from Phase 2 onwards |

---

## 10. Next Steps

### Immediate Tasks

1. Merge `fix/auth-redirect-and-cache-config` into `develop` so Phase 5 starts with the auth redirect fix, `next.config.ts` fix, and pure shadcn `b27GcrRo` design system.
2. Create branch `feature/transactions` from `develop` and plan **Phase 5 — Transactions & Transfers (`TASK-150` – `TASK-199`)** in structured commits.

### Expected Outcome

Full CRUD APIs and UI for Income/Expense Transactions and Atomic Wallet-to-Wallet Transfers (with Decimal balance updates, filtering, search, pagination, idempotency, and unit tests passing).

---

## 11. Session Handoff Log

| Date | Feature | Status | Summary |
|---|---|---|---|
| 2026-12-25 | Phase 0 — Project Setup | COMPLETED | Initialized Next.js 16, Tailwind v4, shadcn/ui, Better Auth & Neon Prisma 7 deps, theme tokens, env validation; merged to `develop` (`399247a`) and pushed to `origin`. |
| 2026-12-25 | Phase 1 — Database & Architecture | COMPLETED | Created 22-table Prisma schema, Neon adapter client, applied initial migration with CHECK constraints, ran idempotent seed, built backend foundation utilities & 27 unit tests; merged into `develop` (`6b28843`). |
| 2026-12-25 | Phase 2 — Authentication & User Management | COMPLETED | Implemented Better Auth (UUID + Neon Prisma), Next.js 16 `proxy.ts`, server session guards, `/api/v1/users/me` + `/preferences` APIs, Auth & Settings UI, 44 unit tests, and live Neon smoke test; merged into `develop` (`9e95b7d`). |
| 2026-12-25 | Phase 3 — Core UI & Layout | COMPLETED | Installed 20 shadcn/ui primitives + `next-themes`, built shared pattern components, responsive Dashboard Layout, upgraded Auth/Settings UI, added 6 core page shells, and merged into `develop` (`a4d6ef3`). |
| 2026-12-25 | Phase 4 — Wallets & Categories | COMPLETED | Implemented Wallet & Category services, 12 REST API endpoints, `/wallets`, `/wallets/[id]`, `/categories` UI, and 21 new unit tests (68/68 total); merged into `develop` (`a1ce7ba`). |
| 2026-12-25 | Auth Fix & Pure shadcn Design System | COMPLETED | Fixed Next.js 16 `cacheComponents` error & stale-cookie `/sign-in` redirect loop (`f76a171`) and migrated entire app + `docs/DESIGN.md` v2.0 to pure shadcn/ui `radix-rhea` preset `b27GcrRo` tokens (`000210b`); merged into `develop` (`a579e3a`). |
| 2026-12-26 | Phase 5 — Transactions & Transfers | COMPLETED | Applied `20261225124500_add_idempotency_keys` migration to Neon, implemented Transaction & atomic Transfer services/APIs with idempotency, built `/transactions` UI with pure shadcn tokens, and added 20 unit tests (88/88 total); merged into `develop` (`5fd5d06`). (`TASK-194`–`TASK-199` deferred until storage is configured.) |
| 2026-12-28 | Phase 6 — Dashboard | COMPLETED | Implemented 6 Dashboard REST APIs & `dashboard.service.ts` (`Decimal` + `Asia/Bangkok` timezone + IDOR `404`), built interactive `/dashboard` UI with Recharts & Date/Wallet filters, and added 14 unit tests (102/102 total); merged into `develop` (`c7a99c2`). |
| 2026-12-29 | Phase 7 — Budgets & Savings Goals | COMPLETED | Implemented Budgets & Savings Goals/Contributions REST APIs and services (`Decimal`, atomic status sync & reversal, EXPENSE-only budget categories, non-expense savings contributions, IDOR `404`), built `/budgets`, `/budgets/[id]`, `/savings`, `/savings/[id]` UI, and added 13 unit tests (115/115 total); merged into `develop`. |
| 2026-12-30 | Phase 8 — Analytics & Reports | COMPLETED | Implemented 6 Analytics REST APIs, `analytics.service.ts` (`Decimal`, `Asia/Bangkok` timezone, currency isolation, Transfer exclusion, previous-period comparison, IDOR `404`), CSV Report Export API (`report.service.ts` with UTF-8 BOM & formula-injection protection), interactive `/analytics` UI with Recharts & filters, and 15 unit tests (130/130 total) on `feature/analytics-reports`. |

Avoid storing full chat transcripts here.

---

## 12. Handoff Rules for AI Coding Agents

Before ending a development session:

1. Summarize what was implemented.
2. List all files created, modified, and deleted.
3. Record important technical decisions.
4. Record database and API changes.
5. List unresolved bugs and blockers.
6. Report actual test results.
7. Update relevant task statuses in `TASKS.md`.
8. Update `HANDOFF.md` with the latest working state.
9. Identify the next recommended action.

### Context Management Rules

- Keep this document concise and current.
- Do not copy entire source files into this document.
- Do not duplicate the full PRD, database schema, or API specification.
- Link to the relevant project documents by their paths.
- Preserve important decisions even when changing chats.
- Remove obsolete information when it is no longer relevant.
- Never claim that unverified work is complete.

### Starting a New Chat

The next AI session should:

1. Read `AGENTS.md`.
2. Read `HANDOFF.md`.
3. Read the documents relevant to the assigned feature.
4. Inspect the actual implementation.
5. Identify missing information or inconsistencies.
6. Continue only within the assigned scope.

### Ending a Chat

Before handing off, provide:

- What was completed.
- What remains unfinished.
- Which files changed.
- What tests were executed and their results.
- Any blockers or risks.
- The next action.

**Final Principle:**

> Every AI session should be independent in conversation context, but consistent in project architecture, technical decisions, and implementation standards.
