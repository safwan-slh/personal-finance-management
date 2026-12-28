# GEMINI.md — Project Startup & Workflow Rules

This file is automatically loaded on every new chat in this repository. Follow these rules strictly alongside `AGENTS.md`.

## 1. New Chat Startup (Mandatory)
- At the start of every new conversation, **read `HANDOFF.md` and check `git status` / current branch** before planning or making changes.
- Read only the relevant sections of `docs/TASKS.md`, `docs/API-SPEC.md`, `docs/DATABASE.md`, and `docs/DESIGN.md` for the active task/phase.
- Do not assume documentation matches code without verifying the actual files.

## 2. Git Workflow (Mode B — Plan First & Step-by-Step Review)
- **Plan Before Coding (Mandatory):** Before creating or modifying any files for a new task or commit group, **summarize what you plan to do first** (scope, files to create/modify, key changes) and wait for user confirmation before writing code.
- Branches: `main` (production), `develop` (integration), and short-lived `feature/*`, `fix/*`, `refactor/*`, `docs/*` branches created from `develop`.
- Break each phase/feature into logical **commit groups** (e.g., Validation & API → UI → Unit Tests & Docs).
- **Implement one commit group at a time, run checks, and WAIT for explicit user approval before running `git commit`, `git merge`, or `git push`.**
- Use Conventional Commits (e.g., `feat(dashboard): ...`, `fix(...): ...`, `test(...): ...`).
- Never commit `.env` or `.env.*.local` files.

## 3. UI & Design System (`docs/DESIGN.md` v2.0)
- Use **Pure shadcn/ui Design Tokens only** (`radix-rhea`, preset `b27GcrRo`, `neutral` OKLCH in `src/app/globals.css`).
- Do **not** add custom CSS variables outside standard shadcn/ui tokens.
- Financial semantics:
  - Expense / Error: `text-destructive`, `bg-destructive/10`, `border-destructive/30`
  - Income: `text-emerald-600 dark:text-emerald-400` + `+` / `ArrowDownLeft`
  - Transfer: `text-blue-600 dark:text-blue-400` + `ArrowLeftRight`
- Always use `tabular-nums` for monetary values and never rely on color alone (always include icons, signs, or text labels).
- Support both Light & Dark mode and responsive Mobile / Tablet / Desktop layouts.

## 4. Architecture & Financial Rules
- **Language & Locale:** Communicate with the user and write UI/validation messages in **Thai** (default currency `THB`, timezone `Asia/Bangkok`).
- **Money:** Always use `Decimal` (`src/lib/decimal.ts` / `Prisma.Decimal`) for authoritative calculations and serialize amounts as strings in API responses. Never use JS `number` / float.
- **Security:** Authenticate on the server (`requireSession`), validate all inputs with Zod, and enforce ownership (`assertOwnership` returning `404` to prevent IDOR).
- **Atomicity & Idempotency:** Use `withTransaction` (`src/server/db/transaction.ts`) for multi-step financial mutations and support `Idempotency-Key` where applicable.

## 5. Verification & Handoff
- Before asking for commit review, run applicable checks:
  - `npx tsc --noEmit`
  - `npm run lint`
  - `npm run test`
  - `npm run build` (at phase completion or before merge)
- When a phase or task group passes all acceptance criteria, update `docs/TASKS.md` and `HANDOFF.md` with accurate status, commit hashes, and test results.
