# Backend Implementation Roadmap

**Document ID:** DOC-PLAN-BE-001
**Version:** 1.0
**Status:** PROPOSED — NOT IMPLEMENTED
**Date:** 2026-11-28
**Execution:** Not authorized; each implementation task requires owner approval and task-index entry.

## 1. Governing Decisions and Scope

The roadmap follows:

- [TASK-002 owner decisions](../12-project-reports/TASK-002-OWNER-DECISIONS.md), including all README modules, Principal wildcard, department-scoped HOD, assigned Teacher, submit-only CR, limited Student self-service, verified Parent academic/financial read-only access, soft archive, mandatory account lifecycle and inactive-role denial.
- [TASK-003 open decisions](../12-project-reports/TASK-003-OPEN-DECISIONS.md), which retains technical choices as pending rather than approved.
- Approved [authentication](../03-feature-specifications/SPEC-AUTH-001-authentication.md) and [authorization](../03-feature-specifications/SPEC-IAM-001-authorization.md) specifications.
- Approved [database relationship design](../05-database/DATABASE_RELATIONSHIP_DESIGN.md) and [migration strategy](../05-database/DATABASE_MIGRATION_STRATEGY.md), neither of which authorizes implementation.
- Existing requirements, including FR-AUTH-001/002, FR-IAM-001, FR-USR-001, FR-STU-001/002, FR-TEA-001, FR-SUB-001, FR-ACA-001, FR-OPS-001; NFR-SEC-001..004, NFR-REL-001..002, NFR-API-001, NFR-OPS-001 and NFR-PERF-001; acceptance criteria AC-GOV-001, AC-BE-001..003, AC-DB-001, AC-DOC-001, AC-SEC-001 and AC-FE-001.

Existing requirement labels are a baseline; missing module-specific acceptance criteria and feature specs must be approved before the corresponding implementation task starts. The task IDs below are proposed roadmap identifiers, not indexed or authorized project tasks.

## 2. Phase Roadmap

| Phase / proposed task | Scope and deliverables | Dependencies | Acceptance criteria and tests | Approval / risks |
|---|---|---|---|---|
| **P0 / BE-IMP-001 — Finalizing module contracts and decisions** | Carry approved TASK-003 outcomes into detailed implementation specs; write module specifications for departments/classes/enrollment, attendance, exams/results, timetable, assignments, parent verification, leaves, finance, communication, reports and settings; map canonical permissions to routes and specify the approved API compatibility boundary. | Owner-approved baseline; this blueprint is proposed input only. | Each module has requirement → spec → task → API → AC → test links. Remaining module-specific choices stay explicitly pending; no value is inferred. | Owner approval required for module behavior; risk of inferred rules if skipped. |
| **P1 / BE-IMP-002 — Establishing safe test and migration foundation** | Prepare basic test-safety scaffolding and an exact-name guard for `college_management_test`. These can be prepared independently of token lifetimes and API versioning. Migration preflight/backup/restore work is separately gated and does not authorize production operations. | Governance, ADR-002, migration strategy, and separate approval for any test-infrastructure implementation or database provisioning. P0 token/API decisions are not prerequisites for the basic guard. | Unit-test the guard without a database connection; before any integration write, verify the selected database is exactly `college_management_test`; reject every other name; never fall back to `college_management`; clean only test-owned records. | No database writes or destructive setup without separate approval. Never connect during planning. |
| **P2 / BE-IMP-003 — Implementing authentication and sessions** | User login, 12-character complexity policy, 15-minute access/7-day refresh tokens, institutional-email reset, password change, HttpOnly Secure refresh cookie/CSRF protection, server-side sessions, refresh rotation, logout and revocation. Keep MFA deferred. | P1 safety guard before integration writes; current User model/backfill plan. | Unit and integration tests cover the approved lifetimes, 15-minute reset expiry, 5 requests/hour, 10 validation attempts/hour, rotation/reuse, password-change revocation and 30/24-hour/365-day retention. All integration writes use only `college_management_test`. | Session rollout and cookie/CSRF behavior require implementation approval. Session rollout can lock out existing tokens. |
| **P3 / BE-IMP-004 — Enforcing authorization and audit** | Active Role/Permission enforcement; Principal wildcard; canonical granular permission matrix; reusable department/class/ownership guards; HOD department lifecycle; durable audit for sensitive events. | P2; canonical route/grant mapping; Department/scope identifiers approved. | Test every role/operation allow and deny; inactive User/Role/Permission; HOD cross-department, Teacher cross-assignment, CR approval denial, Student cross-profile and Parent denial; audit coverage/redaction. Existing routes remain compatible; `/api/v1` and its envelope are separately migrated. All route integration writes use only `college_management_test`. | Implementation approval and route/grant mapping task required. Highest risk is privilege escalation or scope leakage. |
| **P4 / BE-IMP-005 — Building academic foundations** | Department, academic term, class and subject lifecycle; relationship/index migration; scoped query conventions. | P1, P3; P0 academic rules. | Referential validation, normalized uniqueness, inactive/archive behavior, invalid department/term rejection, isolated migration preflight/rollback. | Owner approves source mapping and uniqueness; no guessed historical data. |
| **P5 / BE-IMP-006 — Linking identities and academic records** | User-to-Student/Teacher profile links, role administration, student/teacher profile workflows and archive; HOD/CR appointments; enrollments and teaching assignments. | P4; P2/P3; identity/assignment rules. | No ambiguous profiles; duplicate/overlap enrollment rejected; assignment date/scope checks; HOD/Teacher/CR isolation and archive history. | Owner approves account lifecycle and enrollment transition rules. Backfill mismatch risk. |
| **P6 / BE-IMP-007 — Verifying parent-child relationships** | Parent profiles, institutional verification, link activation/revocation and audit; read-only academic/financial access scopes. | P5, P3; approved evidence/consent process. | Unverified/pending/revoked links denied; multiple verified children isolated; revocation takes effect; no financial mutation; audit tests. | Owner approves evidence, consent, verifier and retention process. High privacy impact. |
| **P7 / BE-IMP-008 — Implementing attendance workflow** | Sessions and records, eligible roster, Teacher/CR submission, Teacher verification, HOD approval/finalization and correction history. | P5 assignments/enrollment; P3; P0 status/correction specifications. | Duplicate session/record prevented; out-of-roster denied; CR cannot verify/approve/finalize; full submit → verify → approve/finalize → correction audit; cross-class negative tests. | Owner-approved submit/verify/approve/finalize chain; remaining status enums and correction window require a module specification. |
| **P8 / BE-IMP-009 — Implementing examination and results** | Exam session, exam, marks, grading, review, publication and correction revisions. | P5 enrollment/assignments; P3; approved grading/publishing rules. | Bounds and roster validation; duplicate prevention; assigned Teacher scope; review/publish state machine; immutable correction history; Student/Parent own-scope tests. | Owner approves grade scale, reviewer, result release and correction authority. |
| **P9 / BE-IMP-010 — Implementing timetable and assignments** | Timetable entries/rooms/conflict detection; assignment creation, own submissions, grading and feedback. | P5 academic/teaching assignments; P3; approved schedules/deadlines/attachments. | Class/Teacher/room collision; assigned Teacher boundary; Student own submission; deadline/resubmission; attachment allowlist tests. | Separate parallel tasks may be approved after shared schema owners coordinate. |
| **P10 / BE-IMP-011 — Implementing leave and communications** | Student/Teacher leave requests and approvals; notices, audience targeting and recipient notifications. | P3, P5; approved approver and audience policies. | Ownership, approver scope, state transition, duplicate/overlap policy, audience isolation and notification recipient privacy tests. | Can proceed in parallel only after common AuthZ and shared migration decisions. |
| **P11 / BE-IMP-012 — Implementing finance records** | Fee structures, invoices, payment ledger/history, audited reversals and read-only Student/Parent access. Payment initiation/provider only if separately approved. | P5 enrollment/term; P3; P6 Parent scope; approved finance and accounting rules. | Duplicate invoice prevention; amount/currency bounds; append-only ledger/reversal; reconciliation; Parent read-only; unauthorized cross-student denial. | Owner approves currency, payment methods, refund/waiver authority and retention. High integrity impact. |
| **P12 / BE-IMP-013 — Implementing reports and system settings** | Scoped reports/dashboard, audited exports, settings catalogue and department/global boundaries. | Stable P5–P11 source modules; P3 audit/scope. | Report totals match source fixtures; department and role scope; exports audited and minimized; protected settings deny unauthorized edits. | Owner approves catalogue, export/async behavior, retention and performance targets. |
| **P13 / BE-IMP-014 — Completing backend regression and release evidence** | Run full unit/API/isolated integration/security regression; update API docs, traceability, deployment/security evidence and completion report. | All required modules; approved migration phases; no unresolved blocking decisions. | AC-BE-001..003, AC-DB-001, AC-DOC-001 and AC-SEC-001 evidence complete; no secrets; restore/rollback verified; owner accepts backend gate. | Explicit owner approval required before frontend; no UI task is authorized by this roadmap. |

## 3. Dependency Order and Parallelism

The basic P1 test-safety guard can be prepared in parallel with P0 decision work; it does not need token-lifetime or API-version decisions. P2 authentication integration tests must wait for approved token/session contracts. P3 API integration tests must wait for approved route-version and response-envelope compatibility. Every integration write uses only `college_management_test`, with no fallback. After those gates, the critical feature chain is `P2 → P3 → P4 → P5`. P6 depends on P5 and P3. P7 and P8 then depend on P5 assignments/enrollment and P3; P9 and P10 may be parallel after shared foundations. P11 Finance requires Student/term records and Parent read-only policy. P12 reports/settings follows the source modules it aggregates. P13 is the completion gate, not a shortcut around missing decisions or tests.

Independent code work may be parallelized only after interfaces and shared data migrations have an assigned owner. Do not have separate tasks independently modify the same model/index/migration.

## 4. Per-Task Definition Required Before Start

Before any proposed task is entered as approved in `TASK_INDEX.md`, create its individual task file from `TASK_TEMPLATE.md` with:

- exact requirement/spec IDs and owner decisions;
- in-scope/out-of-scope behavior and fields;
- API operations and permission names;
- model and migration impact;
- test cases and isolated DB guard;
- acceptance evidence, rollback, security and database impact;
- explicit owner approval and dependencies.

No phase status is `READY` or `IN_PROGRESS` by this roadmap.

## 5. Frontend Gate

Frontend remains not started and out of scope. It may begin only after P13's backend completion evidence satisfies AC-FE-001 and the owner explicitly approves the transition.

