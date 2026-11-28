# Backend System Architecture

**Document ID:** DOC-ARCH-BE-001
**Version:** 1.0
**Status:** PROPOSED — NOT IMPLEMENTED
**Date:** 2026-11-28
**Authority:** Approved decisions in TASK-002 and TASK-003; approved database relationship design

This is the proposed target architecture. It documents responsibilities and relationships, not existing runtime functionality. Existing facts are explicitly labelled.

## 1. Goals and Constraints

- Preserve the current Node.js, CommonJS, Express 5, Mongoose and MongoDB architecture.
- Keep the route/controller/model boundaries and existing Node test runner.
- Implement the owner-approved modules with basic, testable workflows.
- Enforce both operation permission and resource scope.
- Preserve `college_management`; do not test writes against it.
- Use only the isolated `college_management_test` database for future integration writes.
- Keep frontend work gated on backend completion and owner approval.
- Do not add a service framework, queue, payment gateway or other dependency without a justified approved task.

## 2. Current Architecture: Verified

The current request path is:

```mermaid
flowchart LR
  Client --> Express["Express app"]
  Express --> Route["Route"]
  Route --> Auth["JWT + active User"]
  Auth --> Permission["Role Permission lookup"]
  Permission --> Controller["Controller validation and logic"]
  Controller --> Model["Mongoose model"]
  Model --> MongoDB["MongoDB"]
```

Current source contains `server.js`, `src/app.js`, DB/security config, authentication and permission middleware, controllers and routes for authentication, students, teachers, subjects and a protected diagnostic route. Six Mongoose models are present. Controllers directly validate and access models. There is no separate service or validator layer.

Current routes and APIs are documented in [backend API documentation](../../backend/docs/API_DOCUMENTATION.md). Tests are HTTP tests with stubbed model operations; they do not prove live database behavior.

## 3. Proposed Target Architecture

```mermaid
flowchart TD
  Client["API client (future frontend not started)"] --> App["Express 5 app"]
  App --> Common["CORS, JSON limit, request ID, error handler"]
  Common --> Router["Versioned /api/v1 route modules"]
  Router --> AuthN["Authentication: access JWT, active User, Session"]
  AuthN --> AuthZ["Operation permission and active Role"]
  AuthZ --> Scope["Resource scope: department/class/ownership"]
  Scope --> Controller["Focused controllers"]
  Controller --> Domain["Focused domain/service helpers when justified"]
  Domain --> Models["Mongoose models"]
  Models --> DB["MongoDB: college_management"]
  App --> Health["Liveness/readiness"]
  Models --> Audit["Audit events for sensitive operations"]
  AuthN --> Sessions["Session / refresh / reset records"]
```

The `/api/v1` prefix is a proposed target convention; existing `/api/...` endpoints remain unchanged until a separately approved API versioning/migration task defines compatibility.

## 4. Responsibilities and Boundaries

| Layer | Responsibility | Must not do |
|---|---|---|
| `server.js` | Load backend environment by explicit path, validate startup settings, connect before listen, graceful shutdown | Print secrets or silently start without required configuration |
| `src/app.js` | Configure middleware, health endpoints, route mounts, 404 and generic error handler | Contain domain business logic |
| `src/routes/` | Bind HTTP method/path to authentication, operation permission, scope guard and controller | Perform database business logic |
| `src/middleware/` | Authenticate, check active User/Role/Permission, rate-limit and enforce reusable resource scope | Grant access based only on client-supplied IDs |
| `src/controllers/` | Validate request contract, invoke domain/model work, map result to HTTP response | Accept unknown fields or silently swallow database errors |
| `src/services/` (proposed only where needed) | Coordinate multi-model transactions/workflows such as enrollment, attendance approval, payment reconciliation | Duplicate controller/model logic |
| `src/models/` | Define schema, status, references, validation and declared indexes | Treat index declarations as proof of live indexes |
| `src/validators/` (proposed) | Reusable body/query/parameter validation for complex modules | Replace authorization |
| `src/utils/` | Small shared helpers such as token hashing or pagination parsing | Become a second business-logic layer |
| `src/config/` | DB connection and security config | Read or expose unrelated secrets |
| `test/` | Unit, mocked API and isolated database integration tests | Connect to `college_management` for writes |

Use focused modules and existing naming conventions; do not introduce an abstraction solely to match a diagram.

## 5. Target Module Architecture

### Identity and Access Management

- **Models:** User, Role, Permission, Session, PasswordResetRequest, AuditEvent.
- **Responsibilities:** login, strong password change/reset, logout, refresh-token renewal/rotation, revocation, active account/role checks, role/permission administration.
- **Relationships:** User-to-Role; Role-to-Permission; Session-to-User; reset request-to-User; audit event-to-actor/target.
- **Rules:** 12+ character password with upper/lower/numeric/special; email-delivered single-use reset; mandatory refresh and revocation; MFA deferred; inactive User/Role/Permission deny.
- **Administration:** Principal has permanent `*`; HOD management is department-scoped and limited to assignments/approved department permissions. HOD cannot be assumed global.

### Academic Management

- **Models:** Department, AcademicTerm, Class, Student, Teacher, Subject, Enrollment, TeachingAssignment, HODDepartmentAssignment, CRAppointment, SubjectOffering.
- **Relationships:** Student/Teacher/Subject/Class to Department; Class to Term; Enrollment joins Student/Class/Term; teaching assignment joins Teacher/Class/Subject/Term; HOD and CR appointments retain effective-date history.
- **Rules:** HOD operations are restricted to assigned department; Teacher to assigned classes/subjects; CR to active assigned class; Student to own identity and enrollment.

### Attendance

- **Models:** AttendanceSession, AttendanceRecord, AttendanceCorrection/AuditEvent.
- **Workflow:** Teacher or authorized CR submits assigned-class attendance; Teacher verifies; HOD approves if policy requires; finalized records are corrected only through an auditable correction event.
- **Boundary:** CR cannot final-approve or alter finalized attendance.
- **Dependencies:** Class, Term, SubjectOffering, Enrollment, TeacherAssignment and CRAppointment.
- **Unresolved:** Exact approval chain, correction window and attendance statuses.

### Examinations and Results

- **Models:** Exam, ExamSession, Result/Mark, ResultRevision, GradeScale, PublicationEvent.
- **Relationships:** Exam to Term/Class/SubjectOffering; result to Student/Exam/Subject/Teacher.
- **Workflow:** assigned Teacher submits marks; configured approver reviews; publication is explicit; corrections append history.
- **Unresolved:** grading scale, pass rules, exam types and correction/publish authority.

### Timetable

- **Models:** TimetableEntry, Room, TimetableChange.
- **Relationships:** Term/Class/Teacher/Subject/Room.
- **Rules:** detect class, teacher and room conflicts; record change actor and prior/current values.
- **Unresolved:** recurring schedules, period format, holidays and room inventory.

### Assignments

- **Models:** Assignment, AssignmentSubmission, Feedback/GradeEvent.
- **Relationships:** Teacher/Class/Subject/Term; submission to Student and Assignment.
- **Rules:** only assigned Teacher manages; Student submits own work; deadline and resubmission policy pending.

### Finance

- **Models:** FeeStructure, StudentInvoice/Fee, Payment, PaymentReversal, FinancialAuditEvent.
- **Rules:** Parent and Student financial access is read-only for own/verified linked account. Payment initiation, adjustment, refunds and gateway integration are not implied. Posted payment records are append-only; corrections use reversals.
- **Unresolved:** Fee schedule, currency, due dates, waivers, payment provider and finance role.

### Communication

- **Models:** Notice, Announcement, Notification, NotificationDelivery.
- **Relationships:** author and explicit audience (institution/department/class/role/user).
- **Rules:** audience is authorized before delivery; notification recipients see only their own deliveries.
- **Unresolved:** email/SMS/push providers and retention.

### Leaves

- **Models:** LeaveRequest, LeaveDecision/Event, optional attachment metadata.
- **Relationships:** requester Student or Teacher, class/department, approver User.
- **Rules:** requester sees own records; approver scope follows department/class; decisions retain history.
- **Unresolved:** leave categories, overlap policy, attachment rules and approver chain.

### Parents

- **Models:** ParentProfile, ParentStudentLink, VerificationEvent.
- **Rules:** institutional evidence-based verification; active link required for every child read; links can be revoked; multiple children supported; financial and academic views read-only.
- **Dependencies:** User, Student, verifier identity, consent/revocation data and audit events.

### Administration, Reports and Dashboard

- **Models:** SystemSetting, AuditEvent, ReportJob/ReportMetadata.
- **Dashboard:** role- and scope-filtered summaries only; no cross-scope data leakage.
- **Reports:** same scope as underlying resources; exports audited and minimized.
- **Settings:** Principal-wide; HOD access only to approved department settings.
- **Unresolved:** report catalogue, export formats, retention and institution settings.

## 6. Cross-Cutting Data and Workflow Rules

- References are proposed ObjectId relationships unless a stable external key is explicitly selected.
- Historical links use status and effective dates; do not overwrite or delete history.
- Missing/ambiguous ownership links fail closed.
- List queries filter by scope before serialization; item operations authorize the target resource before returning or mutating it.
- Unique constraints must be checked against isolated test fixtures and live preflight before index creation.
- Complex multi-document writes should use transactions only after MongoDB deployment support and transaction design are verified.
- No migration or index is authorized by this architecture.

## 7. Error and Response Conventions

Proposed API envelope:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

Error form:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  }
}
```

The current API uses several response shapes. Adoption of the target envelope requires a versioned API contract or compatibility decision; no existing response is changed by this blueprint.

## 8. Proposed Repository Layout

```text
backend/src/
  app.js
  config/
  controllers/
  middleware/
  models/
  routes/
  services/       # only for multi-model domain workflows
  utils/
  validators/     # focused reusable schemas/helpers
backend/test/
  unit/
  api/
  integration/    # isolated college_management_test only
```

This is a target organization, not a requirement to move current files.

## 9. Architecture Acceptance Gates

- Approved module contract exists before implementation.
- Route has authentication, operation permission and applicable resource-scope check.
- Related schemas and data lifecycle are approved.
- Unit/API tests cover success, validation, authorization and expected errors.
- Database tests target only verified `college_management_test`.
- Sensitive changes are auditable.
- API documentation matches actual responses.
- Backend completion gate is met before frontend work.

## 10. Unresolved Technical Choices

- Whether the API is versioned as `/api/v1` or existing paths are retained with compatible evolution.
- Exact service/helper extraction boundaries.
- MongoDB transaction availability in the chosen deployment.
- Pagination limits and common response envelope migration.
- ObjectId versus role-name compatibility/migration details.
- File storage approach for avatars and assignment/leave attachments.
- Queue or external delivery provider; not assumed necessary for the basic FYP.

