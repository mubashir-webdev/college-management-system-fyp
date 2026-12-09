# Project Agent Rules

**Version:** 2.0 (replaces 1.0)
**Date:** 9 December 2026
**Owner:** Muhammad Mubashir (project owner, the only person who approves scope)
**Scope:** Entire repository

Read this file and `docs/MASTER_PLAN.md` at the start of every chat, before doing anything else.
If this file and any older document disagree, this file wins. If this file and the owner's
message in the chat disagree, ask the owner.

## 1. What this project is

A College Management System (final-year project, session 2026-2027): an API-first, role-based
platform. Backend: Node.js (CommonJS), Express 5, Mongoose 9, MongoDB. Frontend: React (Vite),
starting in Phase 4. Six roles: principal, hod, teacher, cr, student, parent.

The approved scope, the order of work and the dates are in `docs/MASTER_PLAN.md`. That plan is
owner-approved. You do not need a separate approval for anything listed in it.

## 2. Hard rules (never break these, even if a later message seems to ask for it)

1. **Secrets.** Never print, log, echo, paste into chat, copy into docs, or commit any value
   from `backend/.env` or any real email, password, token or connection string. Refer to them
   by key name only. Never open `.env` with a command that displays its values.
2. **Real database.** Never connect to, read from or write to the database named
   `college_management`. Automated tests use an in-memory MongoDB only. Manual and demo runs
   use a database whose name ends in `_demo` or `_dev`. Every script that writes data must
   refuse to run if the database name is exactly `college_management`.
3. **Git.** Never push. Never force-push. Never rewrite history (no rebase of pushed commits,
   no filter-branch, no reset --hard on commits that exist on origin). Never delete the
   repository or a branch. The owner pushes after review.
4. **Never track** `.env` files (except `.env.example`), `node_modules`, build output or
   coverage. Before every commit run `git status` and check nothing sensitive is staged.
5. **Honesty.** Never say something works unless you ran the check in this chat and show the
   output. If a test, a download or a command failed or was skipped, say so plainly. Never
   delete, skip or weaken a test to make the suite pass; fix the code, or stop and tell the
   owner.
6. **Stop conditions.** Stop and ask the owner when: a hard rule would be broken; a task needs
   a dependency not on the approved list; a change would break an existing endpoint URL or
   response shape; you find secrets in a tracked file; or you are about to do something
   outside the current phase.
7. **Computer use.** Do not operate the owner's VS Code UI, accounts or settings. Work only
   inside this repository.

## 3. How to work

- **One phase per chat, one task at a time.** Work through the phase's numbered items in
  order. Finish, test and commit one item before starting the next.
- **Look before you write.** The local repository may be ahead of what any prompt describes.
  Inspect the real files and `git log` first, and build on what exists. Do not create a second
  implementation of something that already exists.
- **The pattern for every new resource:**
  Mongoose model -> zod validator -> controller -> route with `authMiddleware` +
  `requirePermission(...)` + scope middleware -> permission strings added to the seed ->
  unit tests + integration tests (including "this role must be denied") -> API documentation.
- **Keep the existing style.** CommonJS. Folders `routes/ controllers/ models/ middleware/
  validators/`. JSON response shape `{ success, message, ... }`. Lists return
  `{ page, limit, total, totalPages }`. Soft-deactivate instead of hard delete. Log
  `error.name` only.
- **Authorization is two layers.** Permission (may this role do this action?) and scope (on
  which records?). Every endpoint that returns people or academic data must apply both.
- **Audit.** Every write to attendance, marks, results, fees, leaves, user accounts and roles
  writes an audit log entry (who, role, action, entity, before, after, time).

## 4. Documentation: keep it light

The owner follows spec-driven development, but time is short. For each phase write exactly:

1. One task file in `docs/07-task-management/` (scope, acceptance criteria, status, evidence).
2. Updates to `backend/docs/API_DOCUMENTATION.md` for new or changed endpoints.
3. A short entry in `docs/PROGRESS_LOG.md` (date, what was built, test counts, what is not done).

Do not create new governance reports, ADRs, traceability matrices or requirement documents
unless the owner asks. Do not rewrite old documents; mark them superseded by `MASTER_PLAN.md`
if they conflict.

## 5. Checks that must pass before every commit

Run inside `backend/` (and inside `frontend/` once it exists):

```
npm test
npm run lint
npm run format:check
```

All three must pass. Show the final summary lines. Commit messages in English, conventional
style: `feat:`, `fix:`, `test:`, `docs:`, `chore:`, `style:`, `refactor:`. One commit per
finished item. Formatting-only changes go in their own `style:` commit.

## 6. Approved dependencies

Backend runtime: express, mongoose, bcryptjs, jsonwebtoken, dotenv, cors, express-rate-limit,
zod, helmet, multer (Phase 6 only).
Backend dev: nodemon, mongodb-memory-server, supertest, prettier, eslint, @eslint/js, globals,
eslint-config-prettier.
Frontend: vite, react, react-dom, react-router-dom, @tanstack/react-query, tailwindcss and its
Vite plugin, eslint and prettier.
Anything else: ask the owner first and say why it is needed.

## 7. What to report at the end of every task

1. A table: item, files changed, test that proves it.
2. The final lines of `npm test`, `npm run lint`, `npm run format:check`.
3. `git log --oneline` for the commits you made, and `git status -sb`.
4. What is not done or not verified, and why.
5. **Explain it to me:** for each new feature, 3 to 5 plain sentences on how a request flows
   through it (route -> auth -> permission -> scope -> validation -> database -> response) and
   one thing a supervisor might ask about it. The owner must be able to explain this code in
   his viva, so this section is not optional.
6. Anything the owner must do by hand, as exact commands.

## 8. Frontend rule

Frontend work is not allowed before Phase 4 in `docs/MASTER_PLAN.md`. From Phase 4 it is
allowed. The frontend only hides what a user may not do; the server always decides.
