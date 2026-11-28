# Backend Module Dependency Matrix

**Document ID:** DOC-PLAN-BE-MATRIX-001
**Version:** 1.0
**Status:** PROPOSED — NOT IMPLEMENTED
**Date:** 2026-11-28

The matrix orders implementation by actual data and authorization prerequisites. A dependency means the dependent work should not be implemented until the prerequisite is accepted and verified.

## 1. Dependency Matrix

| Module / phase | Requires | Provides to | Gate |
|---|---|---|---|
| Existing backend verification and API baseline | Current source/docs review; no DB connection | All work; accurate compatibility boundary | Record current endpoints, test baseline, no live DB claims |
| Owner decisions / feature contracts | TASK-002 decisions, TASK-003 specs; resolve relevant open decisions | Auth, IAM, all module contract work | Owner approval for behavior/permission boundaries |
| Basic test-safety scaffolding | Governance, ADR-002, migration strategy; separate approval before implementation | All future integration tests | May be prepared without token/API decisions; unit-test exact-name guard without a DB; before writes verify exactly `college_management_test`; fail closed and never fall back to `college_management` |
| Authentication/session integration tests | Approved auth/session contracts; test-safety guard | Authentication lifecycle | Wait for token lifetime, rotation, reset and invalidation decisions; integration writes use only `college_management_test` |
| API integration tests | Approved route-version and response-envelope compatibility | API modules | Wait for API compatibility decisions; integration writes use only `college_management_test` |
| Authentication and session lifecycle | Approved auth spec; User model baseline; secure email delivery decision | All protected modules | Active User/Role, reset, refresh, revocation tests pass; session-dependent tests wait for approved contracts |
| Authorization and audit foundation | Authentication/session; role/permission model decisions; audit contract | Every protected workflow | Operation permission + resource-scope negative tests pass; API-level tests wait for approved route/response contract |
| Departments and terms | AuthZ foundation; approved reference design | Classes, staff scope, enrollments, reports | Referential and uniqueness tests |
| User/profile identity mapping | AuthN/AuthZ; approved User-to-profile mapping | Student, Teacher, Parent, assignments | Exactly one intentional profile mapping; no ambiguous owner |
| Roles and scoped administration | AuthN/AuthZ; Department; approved HOD role lifecycle limits | Admin, scope assignment | HOD cannot grant cross-department/global authority |
| Classes and subjects | Departments, terms; approved uniqueness/ownership rules | Enrollments, assignments, timetable, attendance, exams | Valid department/term references |
| Student and Teacher profiles | User identity mapping; Departments; approved archive behavior | Enrollment, assignment, parent link, leave | Owner and lifecycle checks |
| Enrollments | Student, Class, Term | Attendance roster, exams, timetable, fees | Duplicate/overlap and history tests |
| Teacher/HOD/CR assignments | User/profile, Department, Class, Subject, Term, authorization | Attendance, teaching, review and reports | Active date-scoped assignment tests |
| Parent verification | Parent/User, Student, institutional verifier, audit | Parent read-only attendance/results/fees/etc. | Unverified/revoked link denied; multi-child access isolated |
| Attendance | Class/Term/Subject, Enrollment roster, Teacher/CR assignment, audit | Attendance reports, student/parent views | Submission → verify/approve → correction transition tests |
| Exams/results | Class/Term/Subject, Enrollment, Teacher assignment, grading decisions, audit | Results reports and student/parent views | Duplicate marks, review/publication and correction history |
| Timetable | Class, Term, Subject, Teacher assignment, Room catalogue | Student/Teacher views and conflict reports | Class/teacher/room overlap tests |
| Assignments | Class, Subject, Term, Teacher assignment, Student enrollment | Submission, grading, notifications | Own submission, deadline and cross-class tests |
| Leave | User/profile, Department/Class, approval policy, audit | Notifications/reports | Requester ownership and approver scope |
| Fees and payments | Student/Enrollment, term, finance policy, audit | Student/Parent read-only views, finance reports | Read-only role tests, ledger/reversal integrity |
| Notices and notifications | User/Role/Department/Class scopes; recipient/delivery policy | Cross-module communication | Audience authorization and recipient privacy |
| Reports/dashboard | Stable underlying modules and scope filters | Administrative/role dashboards | Match source data; no scope aggregation leakage |
| Frontend | Backend completion criteria and approved API contracts | UI integration | Explicit backend gate met; frontend not started before then |

## 2. Critical Dependency Chains

```mermaid
flowchart TD
  Decisions["Owner decisions and feature contracts"] --> AuthN["Authentication/session"]
  Safety["Test safety and isolated DB verification"] --> AuthN
  AuthN --> AuthZ["Authorization, scope and audit"]
  AuthZ --> Dept["Departments and terms"]
  AuthZ --> Identity["User/profile identity mapping"]
  Dept --> Classes["Classes and subjects"]
  Identity --> Profiles["Student and Teacher profiles"]
  Classes --> Enrollment["Enrollments"]
  Profiles --> Enrollment
  Enrollment --> Attendance["Attendance"]
  Enrollment --> Results["Exams and results"]
  Enrollment --> Fees["Fees"]
  Profiles --> Assign["Teaching / HOD / CR assignments"]
  Assign --> Attendance
  Assign --> Results
  Assign --> Timetable["Timetable"]
  Profiles --> Parent["Parent verification"]
  Parent --> ParentViews["Parent read-only views"]
  Attendance --> Reports["Reports"]
  Results --> Reports
  Fees --> Reports
  AuthZ --> Comms["Notices and notifications"]
  Modules["Backend completion gates"] --> Frontend["Frontend (later)"]
```

## 3. Independent or Parallel Work

After the shared AuthN/AuthZ, audit and test-safety foundations, the following can be implemented in separate tasks if they share no concurrent schema/migration changes:

- notices/notifications, once audience targeting is approved;
- leave workflows, once approver policy is approved;
- timetable, once room/time rules are specified;
- assignment workflows, once deadline/attachment rules are specified;
- exams/results, once grading/publication rules are approved;
- finance, once payment/ledger policy is approved.

Parallel implementation must not mean parallel uncoordinated schema migrations. Shared model/index changes require a single ordered migration owner and review.

## 4. Hard Gates

- Do not connect during planning.
- Never run writes on `college_management`; only a separately verified `college_management_test` integration database is permitted.
- A model declaration does not prove a live index exists.
- No migration without preflight, backup and restore evidence, rollback, and explicit owner authorization.
- No UI implementation until backend acceptance criteria are met and documented.
- No pending decision may be treated as approved for convenience.

