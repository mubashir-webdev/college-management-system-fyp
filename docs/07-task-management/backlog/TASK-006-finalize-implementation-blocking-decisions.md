# Task: Finalize Implementation-Blocking Decisions

**Task ID:** TASK-006<br>
**Status:** READY FOR OWNER REVIEW<br>
**Priority:** P0<br>
**Owner:** Project owner<br>
**Related requirement IDs:** FR-AUTH-001, FR-AUTH-002, FR-IAM-001, FR-USR-001, FR-ACA-001, FR-OPS-001, NFR-SEC-001..004, NFR-REL-002, NFR-API-001<br>
**Related specification IDs:** SPEC-AUTH-001, SPEC-IAM-001; module-specific specifications remain separate<br>
**Related architecture decisions:** ADR-001, ADR-002<br>
**Created:** 2026-11-28<br>
**Updated:** 2026-11-30

## 1. Objective

Reconcile approved policy with pending implementation-blocking decisions, gather explicit owner responses, and update the decision/specification/traceability records without implying that recommendations are approved. This task does not complete every module specification or authorize implementation.

## 2. Scope

- Preserve settled TASK-002 and TASK-003 owner decisions.
- Record owner decisions for authentication/session lifecycle, canonical permissions, API compatibility, and attendance workflow; preserve remaining module-specific details as separate work.
- Separate immediate blockers from later module-specific decisions.
- Reconcile requirement statuses so approved module scope is not confused with pending detailed workflows.
- Record the owner's implementation-blocking answers without converting separate implementation approval into authorization.
- Correct the test-safety documentation to require only `college_management_test`.
- Update the roadmap/dependency matrix so basic test-safety scaffolding is independent of token-lifetime and API-version decisions.
- Register decision status and traceability; request final owner review of this documentation record.

## 3. Out-of-scope items

- Any application source-code, model, route, middleware, or test implementation.
- Any MongoDB connection, read, write, index operation, migration, or collection operation.
- Changes to `.env`, package files, installed dependencies, credentials, or production configuration.
- Starting or authorizing TASK-007, TASK-008, TASK-009, TASK-010, or frontend work.
- Marking recommendations or unresolved decisions as owner-approved.
- Completing every module's detailed specification or acceptance criteria.

## 4. Dependencies

- Approved owner policy in TASK-002 and TASK-003.
- Existing architecture, security, database, API and roadmap documents.
- Owner answers for implementation-blocking decisions are recorded; module-specific decisions remain separate.

Basic test-safety planning does not depend on token lifetimes or API compatibility. Authentication/session and route-level API integration tests remain gated on their respective approved contracts.

## 5. Existing files to inspect

- `AGENTS.md`
- TASK-002 owner decisions and revised authorization baseline.
- TASK-003 open/resolved decisions.
- Authentication and authorization specifications.
- Functional/non-functional requirements, business rules and system constraints.
- Backend security/system architecture and API contract blueprint.
- Database relationship design, migration strategy and ADR-002.
- Backend implementation roadmap, dependency matrix, task index and traceability matrix.
- Existing authentication source only as necessary to confirm compatibility; do not inspect password hashes or secrets.

## 6. Files expected to change

- This task file, `TASK_INDEX.md` and `TRACEABILITY_MATRIX.md`.
- `SPEC-AUTH-001` and `TASK-003-OPEN-DECISIONS.md`.
- Relevant active database-safety, system-constraint, API setup, architecture and migration documents to state the exact test database.
- Backend roadmap and module dependency matrix.
- Other active requirements/baseline documents only where needed to reconcile the exact test target or approved reset-security controls.

Do not rewrite superseded historical proposals or alter source, environment, package or database files.

## 7. Detailed implementation steps

1. Inventory settled and pending decisions without reopening settled policy.
2. Record recommendations separately from owner-approved decisions.
3. Present owner questions in small groups and wait for explicit responses.
4. Document password-reset controls and the owner-approved numeric expiry/rate/attempt thresholds.
5. Reconcile functional requirement statuses while retaining pending module-specific acceptance criteria.
6. Align active safety documents to the exact `college_management_test` name.
7. Clarify independent test-safety preparation versus contract-dependent integration tests.
8. Update the task index and traceability records; keep this task in `READY FOR OWNER REVIEW` until explicit documentation approval is recorded.

## 8. Validation rules

- Search active project documentation for alternate integration-test database names and fallback wording.
- Confirm only `college_management_test` is allowed for integration writes.
- Confirm every recommendation remains proposed until explicitly approved.
- Confirm that approved numeric limits and API/session choices are recorded as owner answers, not implementation defaults.
- Run `git diff --check`; no application tests are required for documentation-only changes.

## 9. Security requirements

- Reset requests use a generic response, are rate-limited, and reset-token validation attempts are limited.
- Reset tokens must not appear in logs or error responses.
- These controls are documentation requirements only; this task does not authorize implementation.
- Never display credentials, password hashes, JWT secrets or connection strings.
- Preserve Principal/HOD/Teacher/CR/Student/Parent authorization boundaries.

## 10. Database impact

None. Do not connect to MongoDB or read/write records or indexes. The only permitted future integration-write database is `college_management_test`; never fall back to `college_management`, another database, or automatic database/collection deletion.

## 11. API impact

Documentation only. Record the approved route-version, backward-compatibility, response-envelope and refresh-token-transport decisions. Do not change routes or response behavior; implementation requires a separate approved task.

## 12. Test scenarios

- Verify exact test-database name consistency across active safety documents.
- Verify reset security statements agree across the specification and decision register.
- Verify test-safety scaffolding is not blocked by unrelated token/API choices.
- Verify integration tests depending on token/session or route/response contracts remain gated.
- Verify TASK-007 through TASK-010 are not registered as approved or authorized.

## 13. Acceptance criteria

- Previously approved policy remains unchanged and is clearly distinguished from proposed recommendations.
- Pending owner decisions are recorded as pending until explicitly answered.
- The exact integration-test database name is `college_management_test` everywhere in active safety guidance.
- Reset response, rate-limit, attempt-limit and token-redaction requirements are documented without authorizing implementation.
- Task registration and traceability accurately show this task's ready-for-owner-review state.
- No source, package, environment, database, index or application configuration changes occur.

## 14. Documentation updates

Update only the relevant active records listed in Section 6. Preserve decision history. Add later module-specific workflow specifications to their dependent roadmap tasks rather than declaring them complete here.

## 15. Rollback considerations

Use reviewed, targeted documentation changes only. Preserve existing approved decision history; if a documentation correction is needed, record its reason and date rather than silently replacing prior decisions.

## 16. Completion evidence

The implementation-blocking owner decisions have been collected and recorded:

- access 15 minutes; refresh 7 days;
- refresh rotation on every use; reuse revokes the session family;
- reset link 15 minutes; 5 requests/hour; 10 validation attempts/hour;
- password change revokes all sessions, including the current session;
- refresh cookie: HttpOnly, Secure, with CSRF protection;
- existing routes remain compatible and `/api/v1` is a separately migrated contract with a common envelope;
- proposed granular permission names are canonical with explicit route mapping;
- HOD may manage department role assignments, active/inactive status and audited password reset;
- attendance uses submit/verify/approve-finalize workflow with CR submit-only authority;
- revoked sessions remain for 30 days; reset credential data is purged after 24 hours; audit events remain for 365 days.

The task is **READY FOR OWNER REVIEW**, not complete. Module-specific specifications and implementation tasks remain separate. The task's explicit documentation acceptance criteria must be reviewed before TASK-006 status becomes approved/complete.

## 17. Review notes

Recommendations are not approvals. Approval of this documentation task does not authorize TASK-007 through TASK-010, code changes, database operations, migrations, or frontend work.

