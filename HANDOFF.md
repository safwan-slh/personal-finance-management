# HANDOFF.md

> **Purpose:** Transfer essential project context between AI coding sessions.
>
> **Project:** Personal Finance Management SaaS  
> **Version:** 1.0  
> **Status:** Active  
> **Last Updated:** YYYY-MM-DD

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
| Phase 0 | Project Foundation | NOT STARTED |
| Phase 1 | Authentication & Core Setup | NOT STARTED |
| Phase 2 | Core Finance Features | NOT STARTED |
| Phase 3 | Financial Planning | NOT STARTED |
| Phase 4 | Analytics & SaaS Features | NOT STARTED |
| Phase 5 | Testing & Deployment | NOT STARTED |

Update this section as development progresses.

### Status Definitions

- `NOT STARTED` — Work has not begun.
- `IN PROGRESS` — Currently being implemented.
- `BLOCKED` — Cannot proceed due to a dependency or issue.
- `REVIEW` — Implementation completed, awaiting verification.
- `COMPLETED` — Implementation and acceptance criteria verified.

---

## 5. Active Feature

> Update this section whenever starting a new feature.

**Feature ID:** [TASK-ID]

**Feature Name:** [Feature Name]

**Development Chat:** [Chat Reference / Description]

**Status:** NOT STARTED

**Priority:** [HIGH / MEDIUM / LOW]

### Objective

[Describe what this feature should accomplish.]

### Scope

**Included:**
- [Requirement 1]
- [Requirement 2]
- [Requirement 3]

**Not Included:**
- [Out-of-scope item 1]
- [Out-of-scope item 2]

### Dependencies

- [Required feature or component]
- [Database table or API]
- [Other dependencies]

### Acceptance Criteria

- [ ] [Testable requirement 1]
- [ ] [Testable requirement 2]
- [ ] [Testable requirement 3]
- [ ] Responsive UI verified.
- [ ] Error and loading states verified.
- [ ] Authorization and data ownership verified where applicable.
- [ ] No regression in related features.

---

## 6. Current Implementation State

Record what has actually been implemented.

### Completed

- [Implemented functionality]
- [Created components]
- [Created API endpoints]
- [Database changes]

### In Progress

- [Work currently being developed]
- [Incomplete functionality]

### Not Started

- [Remaining implementation]

### Files Created

| File Path | Description |
|---|---|
| `src/...` | [Purpose] |

### Files Modified

| File Path | Changes |
|---|---|
| `src/...` | [What changed and why] |

### Files Deleted

| File Path | Reason |
|---|---|
| `src/...` | [Reason, if applicable] |

Do not list files that have not been verified in the codebase.

---

## 7. Technical Decisions

Record important decisions that future sessions must understand.

| Decision | Reason | Impact |
|---|---|---|
| [Decision 1] | [Reason] | [Affected modules] |
| [Decision 2] | [Reason] | [Affected modules] |

### Database Changes

- Tables created: [List]
- Tables modified: [List]
- Migrations: [Migration names]
- Schema changes: [Description]

### API Changes

- Endpoints created: [List]
- Endpoints modified: [List]
- Request/response changes: [Description]

### Important Business Rules

- Money values must use Decimal, not FLOAT.
- Transfers must be processed atomically.
- Users can only access their own financial data.
- Savings contributions must not be counted as expenses.
- Recurring transaction processing must be idempotent.
- Subscription entitlements must be verified on the server.

Record additional feature-specific rules here.

---

## 8. Known Issues & Blockers

| ID | Issue | Severity | Status |
|---|---|---|---|
| BUG-001 | [Issue description] | [HIGH/MEDIUM/LOW] | OPEN |
| BUG-002 | [Issue description] | [HIGH/MEDIUM/LOW] | OPEN |

### Blockers

- [Describe anything preventing progress.]

### Warnings

- [Potential problems or technical debt.]
- [Areas requiring additional testing.]

Do not hide unresolved issues when handing over work.

---

## 9. Testing & Verification

### Commands

Record the actual commands used in this project.

```bash
# Development
npm run dev

# Type checking
npx tsc --noEmit

# Lint
npm run lint

# Production build
npm run build
```

### Verification Results

| Check | Result | Notes |
|---|---|---|
| TypeScript | NOT RUN | |
| ESLint | NOT RUN | |
| Build | NOT RUN | |
| Unit Tests | NOT RUN | |
| Integration Tests | NOT RUN | |
| Manual UI Tests | NOT RUN | |

Use `PASS`, `FAIL`, `NOT RUN`, or `NOT APPLICABLE`.

Never mark a test as PASS unless it has actually been executed successfully.

---

## 10. Next Steps

List the exact actions the next AI session should perform.

### Immediate Tasks

1. [Next action]
2. [Next action]
3. [Next action]

### Suggested Implementation Order

1. Inspect existing implementation.
2. Resolve outstanding blockers.
3. Complete unfinished functionality.
4. Implement remaining requirements.
5. Run relevant tests.
6. Verify acceptance criteria.
7. Update TASKS.md and HANDOFF.md.

### Expected Outcome

[Describe the expected result when the next session finishes.]

---

## 11. Session Handoff Log

Keep only a short history of important handoffs.

| Date | Feature | Status | Summary |
|---|---|---|---|
| YYYY-MM-DD | [Feature] | COMPLETED | [Short summary] |
| YYYY-MM-DD | [Feature] | IN PROGRESS | [Short summary] |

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
