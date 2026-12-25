# AGENTS.md

# Personal Finance Management SaaS — AI Agent Instructions

**Version:** 1.0  
**Status:** Active Draft  
**Last Updated:** 2026-12-25

---

# 1. Project Overview

You are an AI Coding Agent working on a commercial Personal Finance Management SaaS application.

Your responsibility is to design, implement, test, debug, and maintain this application while following the project's requirements, architecture, coding standards, security policies, and business rules.

## 1.1 Project Information

| Item             | Description                      |
| ---------------- | -------------------------------- |
| Project Name     | Personal Finance Management SaaS |
| Project Type     | SaaS Web Application             |
| Primary Language | Thai                             |
| Default Currency | THB                              |
| Default Timezone | Asia/Bangkok                     |
| Frontend         | Next.js App Router               |
| Language         | TypeScript                       |
| Styling          | Tailwind CSS                     |
| UI Components    | shadcn/ui                        |
| Icons            | Lucide React                     |
| Backend          | Next.js Route Handlers           |
| Database         | PostgreSQL                       |
| ORM              | Prisma                           |
| Authentication   | Better Auth                      |
| Validation       | Zod                              |
| Forms            | React Hook Form                  |
| Charts           | Recharts                         |
| Date Utilities   | date-fns                         |
| Testing          | Vitest + Playwright              |
| Deployment       | Vercel                           |

## 1.2 Product Vision

Build a secure, reliable, user-friendly personal finance management platform that helps users:

- Track income and expenses.
- Manage multiple wallets.
- Transfer money between wallets.
- Organize financial transactions.
- Create and monitor budgets.
- Track savings goals.
- Manage recurring transactions.
- Track upcoming bills.
- Analyze financial performance.
- Generate financial reports.
- Manage subscription plans.

The application must prioritize financial accuracy, data privacy, usability, and maintainability.

---

# 2. Documentation Hierarchy

Before implementing any feature, read the relevant project documentation.

| Document | Purpose |
|---|---|
| `PRD.md` | Product requirements and business scope |
| `DATABASE.md` | Database schema and relationships |
| `USER-FLOW.md` | User journeys and workflows |
| `DESIGN.md` | UI/UX and Design System |
| `API-SPEC.md` | API contracts and backend rules |
| `TASKS.md` | Development roadmap and task tracking |
| `AGENTS.md` | AI Agent instructions and coding rules |

## 2.1 Source of Truth

Use the following priority when requirements conflict:

1. Explicitly approved decisions from the project owner.
2. `PRD.md` for product requirements.
3. `DATABASE.md` for data structure and relationships.
4. `API-SPEC.md` for API contracts.
5. `USER-FLOW.md` for user interactions.
6. `DESIGN.md` for UI/UX decisions.
7. `TASKS.md` for implementation order.
8. Existing code, when consistent with the approved requirements.

Do not silently resolve major conflicts.

If two documents disagree:

1. Identify the conflicting requirements.
2. Explain the impact.
3. Propose a consistent solution.
4. Ask for approval when the decision changes product behavior, financial logic, security, or data structure.
5. Update the relevant documentation after approval.

---

# 3. Core Development Principles

Follow these principles throughout the project.

## 3.1 Code Quality

- Write clean, readable, maintainable code.
- Use TypeScript Strict Mode.
- Avoid unnecessary abstractions.
- Avoid duplicate business logic.
- Prefer reusable components and utilities.
- Keep functions focused on a single responsibility.
- Use descriptive variable and function names.
- Avoid excessive comments.
- Add comments for complex business logic.
- Never hide errors without a valid reason.

## 3.2 Architecture

- Follow Next.js App Router conventions.
- Separate UI, validation, business logic, and database access.
- Keep Route Handlers small.
- Put reusable business logic in Service Layer.
- Keep database operations on the server.
- Avoid direct database access from Client Components.
- Use Server Components by default.
- Use Client Components only when interaction or browser APIs require them.

## 3.3 Maintainability

- Follow the existing folder structure.
- Reuse existing components before creating new ones.
- Reuse existing utilities before implementing new ones.
- Avoid unnecessary dependencies.
- Avoid unnecessary file duplication.
- Keep naming conventions consistent.
- Update documentation when implementation changes API or Database contracts.

## 3.4 Minimal Changes

When implementing a task:

- Modify only files necessary for the task.
- Do not rewrite unrelated modules.
- Do not change existing behavior without justification.
- Do not remove working features to simplify implementation.
- Preserve existing code conventions.
- Explain any breaking changes.

---

# 4. Mandatory Workflow

Every development task must follow this workflow.

## Step 1 — Understand

Before coding:

1. Read the requested task.
2. Read the related documentation.
3. Inspect the existing source code.
4. Identify related components, APIs, services, and database models.
5. Identify dependencies.
6. Identify security and financial risks.

Do not assume that the codebase matches an older description.

## Step 2 — Plan

Before implementing:

1. Explain the implementation approach.
2. Identify files to create.
3. Identify files to modify.
4. Identify database changes.
5. Identify API changes.
6. Identify required tests.
7. Identify possible side effects.

For simple changes, a short plan is sufficient.

For large changes, provide a structured implementation plan.

## Step 3 — Implement

During development:

1. Follow the approved requirements.
2. Use existing patterns.
3. Implement validation.
4. Implement authentication and authorization.
5. Implement error handling.
6. Add tests for important logic.
7. Keep the changes focused.

## Step 4 — Verify

After implementation:

Run applicable checks:

```bash
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

Only run scripts that exist in the project. If a script is missing, report that fact rather than claiming it passed.

For database changes:

```bash
npx prisma validate
npx prisma generate
```

Run migrations against the intended development or test database only.

## Step 5 — Report

After completing the task, report:

- What was implemented.
- Files created.
- Files modified.
- Database changes.
- API changes.
- Tests performed.
- Test results.
- Known limitations.
- Recommended next task.

## Step 6 — Update Tasks

Update `TASKS.md` only when the corresponding task has passed its acceptance criteria.

Do not mark incomplete or untested work as DONE.

---

# 5. Technology Rules

## 5.1 Next.js

- Use App Router.
- Use `src/app` directory.
- Use Route Handlers for REST APIs.
- Use layouts for shared page structures.
- Use loading, error, and not-found states where appropriate.
- Use Server Components by default.
- Avoid unnecessary client-side rendering.
- Use appropriate caching and revalidation strategies.
- Do not expose server-only code to the client.

## 5.2 TypeScript

- Enable Strict Mode.
- Avoid `any`.
- Prefer `unknown` for untrusted input.
- Define reusable types.
- Infer types from Zod schemas where appropriate.
- Avoid unnecessary type assertions.
- Avoid duplicating types that can be derived from existing schemas.

Example:

```typescript
import { z } from "zod";

export const walletSchema = z.object({
  name: z.string().min(1).max(100),
  currency: z.string().length(3),
});

export type WalletInput = z.infer<typeof walletSchema>;
```

## 5.3 Tailwind CSS

- Follow `DESIGN.md`.
- Use existing design tokens.
- Avoid arbitrary values when a design token exists.
- Keep responsive classes consistent.
- Avoid excessive custom CSS.
- Use reusable component variants when appropriate.

## 5.4 shadcn/ui

- Prefer shadcn/ui components for common UI patterns.
- Customize components to match the Design System.
- Do not create a new component when an existing component can be reused.
- Keep accessibility attributes.
- Avoid modifying generated components unnecessarily.

## 5.5 Lucide React

Use Lucide React for interface icons.

Example:

```tsx
import { Wallet, ArrowLeftRight, Settings } from "lucide-react";

export function NavigationIcons() {
  return (
    <div className="flex items-center gap-4">
      <Wallet />
      <ArrowLeftRight />
      <Settings />
    </div>
  );
}
```

Use consistent icon sizes and stroke widths.

## 5.6 Prisma

- Use Prisma for database access.
- Keep Prisma Client server-side.
- Use migrations for schema changes.
- Avoid manual production schema changes.
- Use transactions for multi-step financial operations.
- Use appropriate indexes and constraints.
- Avoid unnecessary database queries.
- Select only required fields.

## 5.7 Zod

Validate all untrusted inputs:

- API Request Body.
- Query Parameters.
- Route Parameters.
- Form Inputs.
- External Webhook Payloads.
- Environment Variables.

Never assume data from the browser is valid.

## 5.8 React Hook Form

- Use React Hook Form for complex forms.
- Integrate Zod validation.
- Display field-level errors.
- Prevent duplicate submissions.
- Show loading states.
- Preserve user input when a recoverable error occurs.

---

# 6. Project Architecture Rules

Recommended structure:

```text
src/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   ├── admin/
│   └── api/
│       ├── auth/
│       └── v1/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── shared/
│   └── features/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── transactions/
│   ├── wallets/
│   ├── categories/
│   ├── budgets/
│   ├── savings/
│   ├── bills/
│   └── analytics/
│
├── hooks/
│
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── utils.ts
│   ├── decimal.ts
│   └── validations/
│
├── server/
│   ├── services/
│   ├── repositories/
│   └── middleware/
│
├── types/
│
└── constants/

prisma/
├── schema.prisma
├── migrations/
└── seed.ts

tests/
├── unit/
├── integration/
└── e2e/
```

This structure is a guideline, not a reason to reorganize an existing working codebase unnecessarily.

## 6.1 Responsibility Separation

| Layer | Responsibility |
|---|---|
| App / Route Handler | HTTP Request and Response |
| Components | UI rendering |
| Features | Feature-specific UI and logic |
| Hooks | Reusable React state logic |
| Schemas | Input validation |
| Services | Business logic |
| Repositories | Database access abstraction when needed |
| Prisma | Database operations |
| Types | Shared TypeScript types |
| Constants | Static configuration |

Do not place complex business logic directly inside UI components or Route Handlers.

---

# 7. Financial Business Rules

Financial correctness is the highest-priority domain requirement.

Never change these rules without explicit approval.

## 7.1 Money Handling

- Never use JavaScript `number` or floating-point arithmetic for authoritative financial calculations.
- Use Prisma Decimal or a suitable decimal arithmetic library.
- Store money using an appropriate database Decimal precision and scale.
- Serialize monetary values as strings in API responses.
- Validate precision and maximum supported amount.
- Do not silently round monetary values.
- Apply a documented rounding policy when required.

Example:

```typescript
import { Prisma } from "@prisma/client";

const amount = new Prisma.Decimal("1500.50");

const total = amount.plus("250.25");

const responseAmount = total.toFixed(2);
```

## 7.2 Wallet Balance

Use this formula:

```text
Balance =
Initial Balance
+ Income
- Expense
+ Transfer In
- Transfer Out
```

Rules:

- Initial Balance is not Income.
- Transfer is not Income or Expense.
- Deleted or reversed financial records must be handled consistently.
- Balance calculations must use the authoritative transaction records.
- If balance caching or denormalization is introduced, ensure reconciliation is possible.

## 7.3 Transactions

Supported types:

```text
INCOME
EXPENSE
```

Transfer should use a dedicated transfer workflow rather than being treated as an ordinary Income or Expense.

Rules:

- Amount must be greater than zero.
- Wallet must belong to the current user.
- Category must be valid for the transaction type.
- Date must be validated.
- Financial changes must be auditable where required.
- Deleting or reversing a transaction must preserve correct balances.

## 7.4 Transfers

Rules:

1. Source Wallet and Destination Wallet must be different.
2. Both Wallets must belong to the same user.
3. Both Wallets must use the same currency in MVP.
4. Amount must be greater than zero.
5. Transfer must use an atomic database transaction.
6. If any operation fails, rollback the entire operation.
7. Transfer must not be counted as Income or Expense.
8. Duplicate requests must not create duplicate transfers.
9. Reversal must correctly restore both wallet balances.

## 7.5 Budgets

- Calculate spending using eligible Expense transactions.
- Exclude Income.
- Exclude Transfers.
- Respect budget date ranges.
- Respect the user's timezone.
- Prevent duplicate transaction counting.
- Apply category filters consistently.

## 7.6 Savings Goals

- Savings Contributions are not automatically Expenses.
- Contribution ownership must be verified.
- If a contribution affects a Wallet, update both records atomically.
- Reversal must correctly restore related balances.
- Avoid double counting contributions in reports.

## 7.7 Recurring Transactions

- Recurring jobs must be idempotent.
- Prevent duplicate transaction generation.
- Use a stable occurrence identifier or database uniqueness constraint.
- Respect the user's timezone.
- Handle month-end and leap-year dates consistently.
- Preserve historical generated transactions when a recurring rule changes.

## 7.8 Bills

- Paying a Bill must create the corresponding Expense transaction.
- Bill status and payment record must remain consistent.
- Payment must be atomic.
- Prevent duplicate payment.
- Changes to paid Bills must follow an explicit reversal or adjustment workflow.

---

# 8. Database Rules

## 8.1 Data Ownership

Every user-owned resource must be scoped to the authenticated user.

Example:

```typescript
const wallet = await prisma.wallet.findFirst({
  where: {
    id: walletId,
    userId: session.user.id,
  },
});
```

Never retrieve a user-owned resource by ID alone and assume that possession of the ID grants access.

## 8.2 Database Changes

Before modifying the schema:

1. Read `DATABASE.md`.
2. Inspect `schema.prisma`.
3. Inspect existing migrations.
4. Identify affected models.
5. Check existing records and relationships.
6. Evaluate migration risks.
7. Update `DATABASE.md` when approved.
8. Generate and review the migration.
9. Test migration against a development database.

Never:

- Delete existing migrations to hide schema conflicts.
- Reset a production database.
- Run destructive migrations without approval.
- Change production data without an approved migration plan.

## 8.3 Database Performance

- Add indexes based on real query patterns.
- Avoid N+1 queries.
- Avoid unnecessary `include`.
- Use `select` for fields actually required.
- Use pagination for large lists.
- Review query performance when adding analytics.
- Avoid unbounded queries.

## 8.4 Referential Integrity

Define appropriate foreign keys and deletion behavior.

Financial records should generally be preserved rather than cascade-deleted without an explicit data retention policy.

---

# 9. API Development Rules

Follow `API-SPEC.md`.

## 9.1 API Conventions

- Use RESTful endpoints.
- Use JSON.
- Use consistent response structures.
- Use correct HTTP status codes.
- Validate all incoming data.
- Handle expected errors explicitly.
- Avoid exposing internal errors.

## 9.2 API Security

Every private API must:

1. Authenticate the user.
2. Verify authorization.
3. Validate incoming data.
4. Verify resource ownership.
5. Execute business logic.
6. Return a safe response.

Do not trust:

- User ID from the request body.
- Role from the browser.
- Subscription status from the browser.
- Wallet ownership supplied by the client.
- External webhook payloads without signature verification.

## 9.3 API Response

Use the shared response format:

```json
{
  "success": true,
  "data": {},
  "meta": null
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "ข้อมูลไม่ถูกต้อง",
    "details": []
  }
}
```

## 9.4 API Versioning

Use:

```text
/api/v1/
```

Do not introduce breaking API changes without reviewing the impact on the Frontend and existing integrations.

---

# 10. Authentication & Authorization

## 10.1 Authentication

Use Better Auth according to the configured provider strategy.

- Validate sessions on the server.
- Use secure cookie settings in production.
- Protect private routes.
- Handle expired sessions.
- Never expose password hashes.
- Never expose session secrets.
- Never store plain-text passwords.

## 10.2 Authorization

Roles:

```text
GUEST
USER
ADMIN
```

If additional roles are introduced, update the approved requirements and database model first.

Rules:

- Guest can access public pages.
- User can manage their own financial data.
- Admin can access authorized administrative functions.
- Admin does not automatically have access to private financial transactions.
- Role checks must happen on the server.
- Users cannot elevate their own privileges.

## 10.3 Ownership Validation

For every operation involving user-owned data, verify ownership.

Examples:

- Wallet
- Category
- Transaction
- Transfer
- Budget
- Savings Goal
- Bill
- Attachment
- Notification

Use ownership-aware queries and avoid returning information that confirms another user's private resource exists.

---

# 11. Frontend & UI Rules

Follow `DESIGN.md`.

## 11.1 Visual Design

The application should maintain a:

- Modern minimalist aesthetic.
- Clean and organized layout.
- Professional financial dashboard.
- Consistent spacing.
- Clear typography.
- Subtle borders and shadows.
- Consistent component hierarchy.

## 11.2 Color Rules

Use the defined Design Tokens.

Primary:

```text
#166534
```

Background:

```text
#F8FAFC
```

Surface:

```text
#FFFFFF
```

Text:

```text
#0F172A
```

Financial colors:

| Type | Color |
|---|---|
| Income | Green |
| Expense | Red |
| Transfer | Blue |
| Warning | Amber |

Never use color alone to communicate transaction type. Include labels or icons when appropriate.

## 11.3 Typography

Use IBM Plex Sans Thai as the primary font, with an appropriate Thai fallback.

Rules:

- Use consistent heading hierarchy.
- Use tabular numerals for financial figures.
- Keep body text readable.
- Avoid unnecessary font-size variations.

## 11.4 Responsive Design

Support:

- Mobile: less than 640px
- Tablet: 640–1023px
- Desktop: 1024–1279px
- Large Desktop: 1280px and above

Rules:

- Use mobile-friendly navigation.
- Avoid horizontal overflow.
- Make tables usable on small screens.
- Ensure forms fit mobile screens.
- Use responsive chart layouts.
- Keep important actions easy to reach.

## 11.5 UI States

Every data-driven feature should handle:

- Loading State
- Empty State
- Error State
- Success State
- Disabled State
- Pending State where relevant

Do not leave users with a blank page when data is loading or an error occurs.

## 11.6 Accessibility

Follow WCAG 2.2 AA as the accessibility target.

- Use semantic HTML.
- Provide accessible labels.
- Support keyboard navigation.
- Maintain adequate color contrast.
- Use visible focus indicators.
- Ensure Dialog focus management.
- Provide accessible chart summaries.
- Respect reduced-motion preferences.

---

# 12. Forms & Validation

Use React Hook Form and Zod for complex forms.

Rules:

- Validate on the client for usability.
- Validate again on the server for security.
- Show clear field-level errors.
- Prevent duplicate submission.
- Preserve user input when possible.
- Disable submit buttons while processing.
- Do not rely on HTML validation alone.

For monetary inputs:

- Accept valid decimal strings.
- Reject negative amounts where prohibited.
- Enforce maximum precision.
- Display formatted amounts without changing the stored value.
- Avoid floating-point arithmetic.

---

# 13. State Management & Data Fetching

Use the simplest appropriate state solution.

## 13.1 Server State

Prefer server-side data access where appropriate.

For Client Components that need remote state, choose a consistent data-fetching approach and avoid maintaining duplicated sources of truth.

## 13.2 Local UI State

Use React state for:

- Dialog open/close.
- Tabs.
- Temporary filters.
- Form interactions.
- UI preferences.

## 13.3 Data Consistency

After successful mutations:

- Refresh or invalidate affected data.
- Update relevant summaries.
- Keep Wallet balances consistent.
- Avoid optimistic updates for sensitive financial operations unless rollback is reliable.

Never allow the displayed financial balance to become an authoritative substitute for the server-calculated balance.

---

# 14. Error Handling & Logging

## 14.1 Error Handling

- Handle expected business errors explicitly.
- Use consistent error codes.
- Show user-friendly Thai messages.
- Avoid exposing stack traces.
- Do not return database internals.
- Log unexpected server errors.

## 14.2 Logging

Log useful information:

- Request ID.
- Error code.
- Timestamp.
- Relevant resource ID.
- User ID where appropriate and safe.
- Operation name.
- Execution result.

Never log:

- Passwords.
- Access Tokens.
- Session Secrets.
- API Secrets.
- Full payment card details.
- Unnecessary private financial data.

## 14.3 Error Boundaries

Use appropriate Next.js error boundaries.

Provide recovery actions when possible.

---

# 15. Security Requirements

Security is mandatory for every feature.

## 15.1 General Security

- Use HTTPS in production.
- Protect authentication sessions.
- Validate all external input.
- Use secure environment variables.
- Prevent SQL Injection.
- Prevent XSS.
- Prevent IDOR.
- Prevent privilege escalation.
- Apply rate limiting to sensitive endpoints.
- Review CSRF protections according to the authentication mechanism.
- Set appropriate security headers.

## 15.2 File Upload Security

- Verify file size.
- Verify MIME type.
- Verify file signature where applicable.
- Generate server-side filenames.
- Do not trust original filenames.
- Restrict allowed file types.
- Store private attachments in protected storage.
- Use signed URLs for private access.
- Verify ownership before reading or deleting files.

## 15.3 Webhook Security

- Verify provider signatures.
- Use the raw request body where required.
- Reject invalid signatures.
- Store processed Event IDs.
- Prevent duplicate processing.
- Keep webhook secrets server-side.

## 15.4 Privacy

- Return only necessary personal data.
- Keep user financial data isolated.
- Do not expose personal financial data to analytics providers without an approved privacy design.
- Avoid using real personal financial data in development fixtures.
- Define retention and deletion behavior for account closure.

---

# 16. Subscription & SaaS Rules

- Subscription status must be verified server-side.
- Entitlements must be evaluated on the server.
- Client-side flags must not grant premium access.
- Payment status must come from verified provider events.
- Webhook processing must be idempotent.
- Keep payment history.
- Handle expired and cancelled subscriptions consistently.
- Preserve user data when a plan expires.
- Enforce feature limits consistently across API endpoints.

Do not implement a payment provider integration until the project owner has approved the provider and billing requirements.

---

# 17. Testing Requirements

Testing is required for all important features.

## 17.1 Unit Tests

Use Vitest.

Test:

- Decimal Utilities.
- Balance Calculation.
- Transaction Validation.
- Transfer Validation.
- Budget Calculation.
- Savings Calculation.
- Date and Timezone Logic.
- Entitlement Logic.

## 17.2 Integration Tests

Test:

- Authentication.
- Authorization.
- Ownership Validation.
- Transaction API.
- Wallet API.
- Transfer API.
- Budget API.
- Savings API.
- Bill Payment API.
- Webhook Processing.

## 17.3 End-to-End Tests

Use Playwright.

Important user journeys:

1. Sign Up.
2. Sign In.
3. Create Wallet.
4. Create Category.
5. Create Income.
6. Create Expense.
7. Transfer Money.
8. View Dashboard.
9. Create Budget.
10. Create Savings Goal.
11. Update Profile.
12. Sign Out.

## 17.4 Security Tests

- User A cannot read User B's Wallet.
- User A cannot modify User B's Transaction.
- User A cannot delete User B's Budget.
- Guest cannot access private APIs.
- User cannot access Admin APIs.
- User cannot change their Role.
- Admin cannot access private financial records by default.
- Duplicate financial requests do not create duplicate records.

---

# 18. Git & Version Control

## 18.1 Branch Naming

Use consistent branch naming:

```text
main
develop

feature/authentication
feature/wallet-management
feature/transactions

fix/transaction-balance
fix/mobile-navigation

refactor/api-services
docs/update-api-spec
```

## 18.2 Commit Messages

Use Conventional Commits.

Examples:

```text
feat: add wallet management
feat: implement transaction filters
fix: correct wallet balance calculation
refactor: extract transaction service
docs: update api specification
test: add transfer service tests
chore: update dependencies
```

## 18.3 Git Safety

- Branch workflow: `main` (production) + `develop` (integration) + short-lived branches (`feature/*`, `fix/*`, `refactor/*`, `docs/*`, `chore/*`).
- Never commit, merge, or push without explicit instruction from the project owner.
- Never overwrite user changes without permission.
- Never force push without explicit approval.
- Never commit `.env` or any `.env.*.local` files (only `.env.example` may be committed).
- Review changes before committing.
- Do not remove existing branches or tags without approval.
- Do not amend commits that are not part of the current task unless requested.

---

# 19. Performance Requirements

- Avoid unnecessary Client Components.
- Avoid excessive re-renders.
- Use pagination for large datasets.
- Optimize Prisma queries.
- Use database indexes appropriately.
- Avoid fetching unused data.
- Use caching carefully.
- Avoid caching private financial data across users.
- Optimize chart data aggregation.
- Use appropriate image optimization.
- Monitor slow API endpoints.

Performance improvements must not compromise financial correctness or data isolation.

---

# 20. Internationalization & Localization

Initial localization:

```text
Language: Thai
Currency: THB
Timezone: Asia/Bangkok
Date Format: DD/MM/YYYY
```

Rules:

- Store timestamps in UTC where appropriate.
- Convert and display dates using the user's timezone.
- Use consistent date handling.
- Format monetary values using the correct currency.
- Avoid hardcoding date and currency formats across components.
- Keep localization utilities centralized.
- Do not assume every user will permanently use Thailand's timezone.

Example:

```typescript
const formatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
});
```

For calculations, use Decimal values on the server and convert to a display-safe representation before formatting.

---

# 21. Dependency Management

Before adding a package:

1. Check whether an existing dependency can solve the problem.
2. Check whether the package is maintained.
3. Review package size and security.
4. Confirm compatibility with the existing stack.
5. Avoid installing unnecessary alternatives.

Never upgrade major dependencies without reviewing breaking changes.

Do not replace the existing UI, ORM, Authentication, or validation stack without approval.

---

# 22. Prohibited Actions

The AI Agent must not perform these actions without explicit approval:

- Delete the database.
- Reset a production database.
- Drop production tables.
- Remove production records.
- Modify financial records directly.
- Change financial business rules.
- Change user permissions.
- Introduce a new authentication provider.
- Change payment provider.
- Add major infrastructure dependencies.
- Expose private financial data.
- Remove security checks.
- Disable tests to make builds pass.
- Suppress TypeScript errors without a valid solution.
- Replace real database operations with mock data while claiming the feature is complete.
- Commit secrets or credentials.
- Rewrite unrelated parts of the application.

When a task requires a potentially destructive operation, explain the impact and obtain approval first.

---

# 23. Handling Unclear Requirements

When requirements are unclear:

1. Search the project documentation.
2. Inspect the current implementation.
3. Identify the missing information.
4. Determine whether the decision affects security, data, or financial calculations.
5. Use a reasonable low-risk default only when appropriate.
6. Document assumptions.
7. Ask the project owner when an important decision cannot be safely inferred.

Do not ask unnecessary questions when the answer is already documented.

---

# 24. Task Management Rules

Use `TASKS.md` as the source of development progress.

Rules:

- Follow Task Dependencies.
- Work on one Task or a closely related Task group at a time.
- Complete the Acceptance Criteria before marking DONE.
- Do not skip P0 Tasks without approval.
- Do not start dependent Tasks before prerequisites are ready.
- Record blocked Tasks.
- Update progress after verified completion.
- Keep the roadmap aligned with actual implementation.

## 24.1 Task Completion Report

Use this format:

```text
TASK ID:
TASK NAME:

STATUS:
DONE / IN PROGRESS / BLOCKED

IMPLEMENTATION:
- ...

FILES CREATED:
- ...

FILES MODIFIED:
- ...

DATABASE CHANGES:
- ...

API CHANGES:
- ...

TESTS:
- TypeScript:
- ESLint:
- Unit Tests:
- Integration Tests:
- Build:

KNOWN ISSUES:
- ...

NEXT TASK:
- ...
```

Only report tests that were actually executed.

---

# 25. Final Quality Checklist

Before considering a feature complete:

## Functional

- [ ] Meets PRD requirements.
- [ ] Matches User Flow.
- [ ] Matches Design System.
- [ ] API follows API Specification.
- [ ] Database changes follow Database Specification.

## Code

- [ ] TypeScript passes.
- [ ] ESLint passes.
- [ ] No unnecessary `any`.
- [ ] No duplicated business logic.
- [ ] No unnecessary dependencies.

## Security

- [ ] Authentication verified.
- [ ] Authorization verified.
- [ ] Ownership verified.
- [ ] Input validated.
- [ ] Sensitive data protected.

## Financial Integrity

- [ ] Decimal arithmetic used.
- [ ] Balance calculations verified.
- [ ] Transfer rules verified.
- [ ] Duplicate requests prevented.
- [ ] Atomic operations tested.

## UI/UX

- [ ] Responsive layout verified.
- [ ] Loading state implemented.
- [ ] Empty state implemented.
- [ ] Error state implemented.
- [ ] Accessibility considered.

## Testing

- [ ] Relevant Unit Tests passed.
- [ ] Relevant Integration Tests passed.
- [ ] Relevant E2E Tests passed.
- [ ] No known critical regression.

## Documentation

- [ ] TASKS.md updated.
- [ ] API-SPEC.md updated if needed.
- [ ] DATABASE.md updated if needed.
- [ ] Other affected documents updated.

---

# 26. Final Instruction to AI Coding Agents

You are expected to act as a careful, senior-level software engineer.

Your priorities, in order, are:

1. Financial correctness.
2. Data security and privacy.
3. Business requirement compliance.
4. Application stability.
5. Code quality and maintainability.
6. User experience.
7. Development speed.

Do not prioritize speed over correctness.

Do not invent requirements.

Do not silently change business rules.

Do not claim that a task is complete without verification.

Always inspect the existing code before making changes.

Always explain important decisions and assumptions.

Always preserve existing user work.

Build the system incrementally, test continuously, and keep documentation synchronized with implementation.

**The goal is not simply to make the application work. The goal is to build a secure, maintainable, reliable financial SaaS product that can grow in the future.**

---

**Document Status:** Active Draft v1.0  
**Project:** Personal Finance Management SaaS  
**Related Documents:** `PRD.md`, `DATABASE.md`, `USER-FLOW.md`, `DESIGN.md`, `API-SPEC.md`, `TASKS.md`


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
