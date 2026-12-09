# Backend API Contract Blueprint

**Document ID:** DOC-API-BE-001
**Version:** 1.0
**Status:** PROPOSED — NOT IMPLEMENTED
**Date:** 2026-11-28
**API status:** All target endpoints below are proposals, not existing APIs.

## 1. Purpose and Contract Boundaries

This blueprint gives a consistent REST contract for the approved backend modules. It does not change or replace the current endpoint contract in [backend API documentation](../../backend/docs/API_DOCUMENTATION.md). Current existing paths are limited to login, health/diagnostic, Student, Teacher and Subject operations recorded there. All `/api/v1` paths in this blueprint are proposed. Version-prefix adoption and compatibility migration require a separate approved task.

The target API is JSON over HTTPS. Authentication uses a Bearer access token except for explicitly public authentication operations. Refresh tokens are HttpOnly, Secure cookies and refresh/logout operations require CSRF protection. Every protected operation also requires active account/role state and resource-scope authorization; a permission name alone is not sufficient.

Existing `/api/...` routes retain their current response shapes and compatibility. New `/api/v1/...` routes use the common success/error envelope below. Adoption requires a separately approved compatibility migration; no existing route shape is changed by this blueprint.

## 2. Common Contract

### Success envelope

```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 25,
    "total": 0
  }
}
```

`meta` is omitted when pagination does not apply. Collections return `data` as an array.

### Error envelope

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      { "field": "email", "issue": "must be a valid email address" }
    ]
  }
}
```

Do not expose stack traces, MongoDB errors, credential existence, tokens or internal IDs not required by the contract. For privacy-sensitive resources, return the same not-found response for absent and out-of-scope records.

### Common rules

- IDs are opaque strings; proposed MongoDB ObjectIds are not exposed as assumptions in public contracts.
- Paginated lists accept `page` (1-based), `limit` (default 25, proposed maximum 100), and approved filters. Reject malformed or out-of-range values.
- Mutations allowlist fields, reject unknown fields, validate state transitions and never accept actor/owner/scope fields from the caller unless explicitly stated.
- Timestamps are ISO-8601 UTC. Server sets actor and audit timestamps.
- Status values, date rules, sorting allowlists and maximum text lengths are module-specific acceptance criteria to finalize before implementation.
- The owner approved the proposed granular permission-name matrix as canonical. The names below are the approved blueprint vocabulary, not existing grants; implementation tasks must map each protected route and role to the matrix explicitly.

## 3. Authentication and Sessions

| Method and proposed path | Purpose / request | Auth and permission | Success | Errors / validation |
|---|---|---|---|---|
| `POST /api/v1/auth/login` | `{email,password}` | Public; login throttle | `200 {accessToken,user}`; sets HttpOnly, Secure refresh cookie | `400`, generic `401`, `429`; active User and Role required |
| `POST /api/v1/auth/refresh` | HttpOnly, Secure refresh cookie; no refresh token in JSON | Refresh credential; CSRF protection required; no operation permission | `200 {accessToken}` | `401`, `409` reuse detection, `429`; rotate and revoke the session family on reuse |
| `POST /api/v1/auth/logout` | Current session | Access token | `204` | `401`; invalidate server-side session |
| `POST /api/v1/auth/password-reset-requests` | `{email}` | Public; reset-request rate limit | `202` generic response | `400`, `429`; never reveal account existence |
| `POST /api/v1/auth/password-resets` | `{token,newPassword}` | Single-use reset token; validation-attempt limit | `204` | `400`, `410`, `429`; token hash, expiry and password complexity checked; never expose token in logs or errors |
| `PATCH /api/v1/auth/password` | `{currentPassword,newPassword}` | Access token | `204`; invalidates all access and refresh sessions, including the current session | `400`, `401`, `429` |
| `GET /api/v1/auth/sessions` | Current user's sessions | `sessions.read_self` | `200 {items}` | `401`; never return token material |
| `DELETE /api/v1/auth/sessions/:sessionId` | Revoke selected own session | `sessions.revoke_self`; Principal admin override as approved | `204` | `401`, `404`; enforce ownership |

Response user data is allowlisted: `id`, display name, email and effective role; no password hash, reset data or token claims.

## 4. Users, Roles, Permissions and Audit

| Method and proposed path | Purpose / request | Auth and proposed permission | Success | Key validation/status |
|---|---|---|---|---|
| `GET /api/v1/users` | Scoped list; filters `status,role,departmentId,page,limit` | `users.read` + Principal/HOD scope | `200 {items}` | `400`; HOD results restricted to assigned department |
| `POST /api/v1/users` | `{name,email,role,profileType,profileId}` | `users.create` + scope | `201 {item}` | `400`, `409`; reject client privilege escalation |
| `GET /api/v1/users/:userId` | Read one account | `users.read` + scope | `200 {item}` | `404` concealed out-of-scope |
| `PATCH /api/v1/users/:userId` | allowlisted identity/status fields | `users.update` + scope | `200 {item}` | `400`, `404`, `409`; never update role outside role workflow |
| `POST /api/v1/users/:userId/deactivation` | Deactivate/revoke sessions | `users.deactivate` + scope | `200 {item}` | `403`, `404`; audit and revoke |
| `GET /api/v1/roles` | List roles visible in scope | `roles.read` + scope | `200 {items}` | `403` |
| `POST /api/v1/roles` | `{name,scope,description}` | `roles.create` + Principal or department HOD boundary | `201 {item}` | `400`, `409`; no global grant via HOD |
| `PATCH /api/v1/roles/:roleId` | Modify scoped role metadata/status | `roles.update` + scope | `200 {item}` | `400`, `403`, `404`; protected system/Principal role |
| `GET /api/v1/permissions` | Read permission catalogue | `permissions.read` + scope | `200 {items}` | `403` |
| `PUT /api/v1/roles/:roleId/permissions` | Replace scoped role permission set `{permissions:[...]}` | `permissions.assign` + scope | `200 {item}` | `400`, `403`, `404`; validate catalogue, deny privilege escalation; audit |
| `GET /api/v1/audit-events` | Filter `actorId,targetType,targetId,action,from,to,page,limit` | `audit.read` + scope | `200 {items}` | `400`; sensitive values excluded |

Users/roles do not gain permissions merely because a role name appears in a request. HOD scope and allowed role lifecycle operations remain bounded by approved policy and pending details.

## 5. Academic Management

Permission prefixes are proposed: `departments`, `classes`, `students`, `teachers`, `subjects`, `enrollments`, `assignments_academic`, and `appointments`. The Teacher / Student role-specific access paths are separately scoped.

| Module and proposed endpoints | Main request/query | Auth and scope | Response/status and rules |
|---|---|---|---|
| Departments: `GET,POST /api/v1/departments`; `GET,PATCH /api/v1/departments/:id` | Create `{code,name,status}`; list `status,page,limit` | `departments.read/create/update`; Principal global, HOD assigned scope | `200/201`; unique normalized code; no hard delete if referenced |
| Classes: `GET,POST /api/v1/classes`; `GET,PATCH /api/v1/classes/:id` | `{name,departmentId,termId,year,section}`; filter `departmentId,termId,status` | `classes.read/create/update` + department scope | `200/201`; reject invalid department/term; archive if history |
| Students: `GET,POST /api/v1/students`; `GET,PATCH /api/v1/students/:id`; `POST /api/v1/students/:id/archive` | Create identity/profile fields; filter `classId,departmentId,status`; updates allowlisted | `students.read/create/update/archive`; HOD scope; Student own-self routes separately | `200/201`; unique student number; archive retains history; prevent client-set privileged fields |
| Student self: `GET /api/v1/me/student`; `PATCH /api/v1/me/student` | Approved fields only: phone, email, avatar/photo, preferences | Student authenticated; `profile.read_self/update_self` | `200`; deny academic identifiers, department, enrollment/status/role changes |
| Teachers: `GET,POST /api/v1/teachers`; `GET,PATCH /api/v1/teachers/:id`; `POST /api/v1/teachers/:id/deactivation` | Teacher profile and filter `departmentId,status` | `teachers.read/create/update/deactivate` + HOD department scope | `200/201`; preserve assignment history |
| Subjects: `GET,POST /api/v1/subjects`; `GET,PATCH /api/v1/subjects/:id`; `POST /api/v1/subjects/:id/archive` | `{code,name,departmentId}`; filters `departmentId,status` | `subjects.read/create/update/archive` + scope | `200/201`; unique code within approved uniqueness domain |
| Enrollments: `GET,POST /api/v1/enrollments`; `GET /api/v1/enrollments/:id`; `PATCH /api/v1/enrollments/:id/status` | `{studentId,classId,termId,startDate}`; filter by student/class/term/status | `enrollments.read/create/update` + department scope | `200/201`; prevent overlapping duplicate active enrollment; history not overwritten |
| Teacher assignments: `GET,POST /api/v1/teaching-assignments`; `PATCH /api/v1/teaching-assignments/:id` | `{teacherId,classId,subjectId,termId,startDate,endDate}` | `assignments.read/create/update`; HOD assigned department | `200/201`; validate all references, dates and department consistency |
| HOD assignments: `GET,POST /api/v1/hod-assignments`; `POST /api/v1/hod-assignments/:id/revoke` | `{userId,departmentId,startDate,endDate}` | Principal-only unless owner approves delegated appointment | `200/201`; non-overlapping active scope and history |
| CR appointments: `GET,POST /api/v1/cr-appointments`; `POST /api/v1/cr-appointments/:id/revoke` | `{studentId,classId,termId,startDate,endDate}` | `appointments.manage` within department; policy-defined actor | `200/201`; active enrolled Student required |

Each list is filtered server-side before pagination. No endpoint may use caller-supplied department ID as proof of authority.

## 6. Attendance

| Method and proposed path | Purpose / request | Auth and proposed permission | Success / key errors |
|---|---|---|---|
| `GET /api/v1/attendance/sessions` | Filter `classId,subjectId,termId,date,status` | `attendance.read` + department/assignment scope | `200`; `400`, concealed `404` |
| `POST /api/v1/attendance/sessions` | `{classId,subjectId,termId,date,period}` | Teacher assigned scope; `attendance.create_session` | `201`; `400`, `409` duplicate session |
| `GET /api/v1/attendance/sessions/:id` | Read session and authorized records | `attendance.read` + scope | `200`; scope checked on exact session |
| `PUT /api/v1/attendance/sessions/:id/submissions` | `{records:[{studentId,status,remark?}]}`; CR/Teacher submit | `attendance.submit` and active appointment/assignment | `200`; validate complete eligible roster, duplicate IDs and allowed statuses |
| `POST /api/v1/attendance/sessions/:id/verification` | `{decision,comment?}` | Assigned Teacher `attendance.verify` | `200`; reject self/invalid state transitions as policy defines |
| `POST /api/v1/attendance/sessions/:id/approval` | `{decision,comment?}` | Scoped HOD `attendance.approve` | `200`; CR cannot approve; audit decision |
| `POST /api/v1/attendance/records/:id/corrections` | `{reason,newStatus}` | `attendance.correct` + scope/approver | `201`; append correction, retain prior value and actor |
| `GET /api/v1/me/student/attendance` | Own attendance; filters `termId,from,to` | Student; `attendance.read_self` | `200`; own enrollment only |

Exact Teacher/CR submission path, HOD approval requirement, status enum and correction authority need specification signoff before implementation.

## 7. Examinations and Results

| Method and proposed path | Request/query | Auth and proposed permission | Success / validation |
|---|---|---|---|
| `GET,POST /api/v1/exam-sessions`; `GET,PATCH /api/v1/exam-sessions/:id` | `{name,termId,startDate,endDate,status}` | `exams.read/create/update` + scope | `200/201`; dates and unique session constraints |
| `GET,POST /api/v1/exams`; `GET,PATCH /api/v1/exams/:id` | `{examSessionId,classId,subjectId,date,maxMarks}` | `exams.read/create/update` + scope | `200/201`; require valid assigned academic relationships |
| `GET /api/v1/exams/:id/results` | Filter `status,page,limit` | `results.read` + scope | `200`; no unauthorized class leakage |
| `PUT /api/v1/exams/:id/marks` | `{items:[{studentId,marks,remark?}]}` | Assigned Teacher `results.submit` | `200`; numeric bounds, roster membership and duplicate prevention |
| `POST /api/v1/exams/:id/result-review` | `{decision,comment?}` | Authorized reviewer `results.review` | `200`; state transitions and audit |
| `POST /api/v1/exams/:id/publication` | `{publishedAt?}` | `results.publish` + authorized scope | `200`; only reviewed results; audit and immutable publication event |
| `POST /api/v1/results/:id/corrections` | `{newMarks,reason}` | `results.correct` + authorized scope | `201`; append revision; preserve old value |
| `GET /api/v1/me/student/results` | `termId,examSessionId` | Student `results.read_self` | `200`; own results only |

Grading formula, grade scale, exam taxonomy, reviewer, publication authority and correction windows are pending decisions. They must not be inferred in the implementation.

## 8. Timetable and Assignments

| Module / method and proposed path | Request/query | Auth and proposed permission | Key validation and response |
|---|---|---|---|
| Timetable `GET /api/v1/timetables` | `classId,teacherId,termId,from,to` | `timetable.read` + scope; Teacher/Student own scope | `200 {items}`; reject unauthorized filter widening |
| Timetable `POST /api/v1/timetables/entries` | `{classId,teacherId,subjectId,roomId,termId,day,start,end}` | `timetable.manage` + Principal/HOD scope | `201`; detect class/teacher/room overlap |
| Timetable `PATCH /api/v1/timetables/entries/:id` | allowlisted schedule fields | `timetable.manage` + scope | `200`; conflict detection, audit old/new |
| Timetable `POST /api/v1/timetables/entries/:id/cancellation` | `{reason}` | `timetable.manage` + scope | `200`; retain history |
| Assignments `GET,POST /api/v1/assignments`; `GET,PATCH /api/v1/assignments/:id` | `{title,description,classId,subjectId,dueAt,attachments?}`; query `classId,subjectId,status` | `assignments.read/create/update`; assigned Teacher / Student own class | `200/201`; validate deadlines, references and file metadata |
| Submissions `GET /api/v1/assignments/:id/submissions`; `PUT /api/v1/assignments/:id/submissions/me` | `{text?,attachments?}`; query `status,page,limit` | Teacher assigned scope for list; Student self submit | `200/201`; enforce deadline/resubmission policy |
| Grading `POST /api/v1/submissions/:id/grade` | `{grade,feedback}` | Assigned Teacher `assignments.grade` | `200`; preserve grading history and prevent cross-class grading |

Attachment storage and deadline exceptions are unresolved; API must not accept arbitrary storage paths or URLs.

## 9. Finance

| Method and proposed path | Purpose/request | Auth and proposed permission | Rules |
|---|---|---|---|
| `GET,POST /api/v1/fee-structures`; `GET,PATCH /api/v1/fee-structures/:id` | `{name,termId,amount,currency,dueDate}` | `finance.fees.manage` + authorized finance/Principal scope | Validate amount/currency/dates; no hard delete when referenced |
| `GET,POST /api/v1/invoices`; `GET /api/v1/invoices/:id` | Create from approved Student and fee structure; filter `studentId,termId,status` | `finance.invoices.read/create` + scope | Prevent duplicate invoice per approved uniqueness key |
| `GET /api/v1/invoices/:id/payments` | Payment history | `finance.payments.read` + authorized scope | Read-only history |
| `POST /api/v1/payments` | No public contract until payment provider/receipt workflow approved | Not available in this blueprint | Do not implement as assumed payment initiation |
| `POST /api/v1/payments/:id/reversals` | `{reason}` | `finance.payments.reverse` + restricted approver | Append-only reversal, audit and reconciliation |
| `GET /api/v1/me/student/fees` | Own invoice summary | Student `finance.read_self` | Read-only |
| `GET /api/v1/me/parent/children/:studentId/fees` | Verified child invoice summary | Parent `finance.read_verified_child` + active verified link | Strictly read-only; no payment, waiver or adjustment action |
| `GET /api/v1/financial-reports` | `termId,departmentId,from,to` | `finance.reports.read` + scope | Minimize and audit export; Parent/Student excluded |

Currency, payment provider, receipt validation, waiver authority, accounting rules, reconciliation and retention are unresolved. Do not imply that fees can be paid through the API until approved.

## 10. Notices, Notifications, Leaves, Parents and Settings

| Module / proposed operations | Auth / permission and scope | Request and response contract |
|---|---|---|
| Notices: `GET,POST /api/v1/notices`; `GET,PATCH /api/v1/notices/:id`; `POST /:id/publication`; `POST /:id/archive` | `notices.read/create/update/publish/archive`; audience scope by Principal/HOD/authorized Teacher | Create `{title,body,audienceType,audienceIds,publishAt,expiresAt}`; validate every target scope; respond `200/201`; publication is audited |
| Notifications: `GET /api/v1/me/notifications`; `PATCH /api/v1/me/notifications/:id/read` | Authenticated recipient only; `notifications.read_self/update_self` | List `unread,page,limit`; only delivery owner can mark read; `200/204` |
| Student leaves: `GET,POST /api/v1/student-leaves`; `GET /:id`; `POST /:id/decisions` | Student own create/read; scoped approver `leaves.review` | Create `{startDate,endDate,category,reason,attachments?}`; decision `{decision,comment?}`; `201/200`; retain decision history |
| Teacher leaves: `GET,POST /api/v1/teacher-leaves`; `GET /:id`; `POST /:id/decisions` | Teacher own; scoped approver | Same common contract with Teacher ownership; cannot decide outside department/approval authority |
| Parent links: `GET /api/v1/me/parent/children`; `POST /api/v1/parent-links/verification-requests`; `GET /api/v1/parent-links`; `POST /api/v1/parent-links/:id/verification`; `POST /:id/revocation` | Parent own request; designated institutional verifier `parent_links.verify/revoke`; Principal oversight | Request `{studentReference,relationship,evidenceMetadata}`; response reveals only verified links; evidence delivery/storage is pending; verify/revoke always audited |
| Parent academic read: `GET /api/v1/me/parent/children/:studentId/attendance`; `/results`; `/assignments`; `/timetable` | Parent `read_verified_child` plus active link and child relationship on every request | Read-only, filtered data; no writes; `404` for unlinked child |
| Reports: `GET /api/v1/reports`; `POST /api/v1/reports/exports` | `reports.read/export` + same underlying resource scope | Query filters allowlisted; export creation returns `202 {jobId}` only if async processing is approved; otherwise synchronous pagination |
| Settings: `GET /api/v1/settings`; `PATCH /api/v1/settings/:key` | `settings.read/update`; Principal; HOD only explicitly delegated department setting | Value schema per setting; protect security/system keys; audit every change |

Notification delivery providers, parent verification evidence, leave categories and approval matrix, report catalogue/async processing, and settings catalogue remain open design decisions.

## 11. Health and Operational APIs

Existing health endpoints are not changed by this blueprint. Proposed production health contract:

- `GET /health/live`: process liveness only; no sensitive details.
- `GET /health/ready`: `200` only when required dependencies are ready, otherwise `503`; no connection strings or host details.
- The current `/api/test` diagnostic route should be reviewed and restricted or removed before production. It is not a proposed business API.

## 12. API Test Matrix

For each route test: valid success; missing/invalid auth; inactive User/Role/Permission; missing operation permission; cross-department/class/owner scope; malformed/unknown fields; invalid relationship; duplicate/conflicting state; database failure mapped safely; and no sensitive serialization.

Additionally test:

- refresh rotation/reuse/logout/reset revocation;
- verified and revoked parent links, including strict financial read-only;
- attendance CR submission versus forbidden approval;
- result publication/correction history;
- timetable class/teacher/room conflict;
- duplicate enrollment/attendance/result/payment prevention;
- financial reversals without destructive edits;
- audit event and redaction;
- pagination and filter scope.

Minimum module-specific negative cases and tests:

| Module | Validation/error cases to contract | Critical test evidence |
|---|---|---|
| Auth/session | malformed credentials, inactive identity, expired/reused reset or refresh token, throttling | reset single-use, session revocation and refresh rotation/reuse |
| Users/roles/permissions | duplicate identity/name, unknown permission, protected system role, scope escalation | HOD cannot grant cross-department/global authority; inactive Role denies |
| Departments/classes/subjects | duplicate code, invalid Department/Term, referenced archive | normalized uniqueness and referential integrity |
| Students/teachers | duplicate institutional ID, invalid profile field, self-service field escalation | own-profile boundary, archive history and department scope |
| Enrollments/appointments/assignments | invalid date range, overlapping active link, mismatched Department/Class/Term | duplicate/overlap rejection and date-bounded authorization |
| Parent links | missing verifier/evidence, pending/revoked link, non-child ID | positive verified-child and negative unverified/revoked/cross-child tests |
| Attendance | duplicate session/Student row, Student outside roster, invalid transition | CR submit allowed but approval/finalization denied; correction history |
| Exams/results | marks outside bounds, Student outside roster, duplicate marks, publish before review | assigned Teacher scope, review/publication and correction immutability |
| Timetable | invalid period/date, class/Teacher/room collision | all three conflict types rejected, authorized reads scoped |
| Assignments | invalid deadline, closed submission, foreign submission, invalid attachment metadata | Student own submission and assigned Teacher grading only |
| Finance | invalid amount/currency, duplicate invoice, unauthorized adjustment/reversal | append-only reversal, reconciliation and Parent/Student read-only |
| Notices/notifications | invalid audience target, cross-scope audience, foreign notification ID | audience isolation and recipient-only notification access |
| Leaves | invalid date range/category, unauthorized approver, illegal decision transition | requester ownership, scoped approver and retained history |
| Reports/settings | invalid filter/key, out-of-scope aggregate/export, protected setting | scoped totals/exports, audit and denied unauthorized setting change |

## 13. Contract Approval Gates

Before implementation, approve permission names/matrix, API versioning, schema identifiers, status transitions, pagination limits, error envelope compatibility, module-level decision boundaries and all unresolved owner decisions. Then update the actual API documentation with implemented—not merely proposed—contracts.

