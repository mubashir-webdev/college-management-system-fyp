# Database Relationship and Data Integrity Design

**Document ID:** DOC-DB-REL-001
**Version:** 1.0
**Status:** APPROVED — OWNER APPROVED; NOT IMPLEMENTED
**Decision date:** 2026-11-25
**Owner approval date:** 2026-11-25
**Scope:** Source-code inventory and proposed College Management System relationship architecture

This document is read-only design documentation. It does not create models, collections, records, indexes, migrations or application code. The proposed relationships require separate approval before implementation.

## 1. Evidence Classification

### 1.1 Source-code verified facts

- The application database name confirmed by project governance is `college_management`.
- The database connector reads `MONGO_URI` and uses Mongoose: [db.js](/E:/DEVELOPING/college-management-system%20fyp/backend/src/config/db.js).
- Six Mongoose models exist:
  - `User`, collection `users`.
  - `Role`, collection `roles`.
  - `Permission`, collection `permissions`.
  - `Student`, collection `students`.
  - `Teacher`, collection `teachers`.
  - `Subject`, collection `subjects`.
- No explicit Mongoose `ObjectId` references were found in the existing six models.
- User, Permission and Role relationships are represented by matching string role names.
- Student, Teacher and Subject identifiers are application strings rather than Mongoose ObjectId relationships.
- No Parent, Department, Class, Enrollment, Attendance, Exam, Result, Timetable, Assignment, Notice, Notification, Leave, Fee, Payment, Report or SystemSetting model is present in `backend/src/models`.
- No live database read or write was performed for this task.

### 1.2 Previously reported database facts

Historical read-only observations in project documents report:

- `subjects` was previously empty and had only the `_id` index.
- The `Subject` schema's unique `subjectCode` index was not present live.
- Teacher and Subject collections/models were not evidence of corresponding live index state.
- A previous read-only permission inspection found Principal wildcard access and limited HOD teacher view access.
- Historical backend audit results classify authenticated CRUD and live relationship behavior as unverified.

These observations are evidence from earlier audits, not proof of current live database state.

### 1.3 Unverified live database facts

No live database inspection is performed in this task. Therefore the following remain unverified:

- Live collections and collection names.
- Live document counts.
- Live indexes and index options.
- Live role, permission and user records.
- Live uniqueness state and duplicate data.
- Live foreign-key-like references.
- Live orphan records.
- Live subject, teacher or student index state.

## 2. Existing Model Inventory

| Model | Collection | Fields verified from source | Required | Optional | Existing uniqueness declarations | Soft state |
|---|---|---|---|---|---|---|
| User | `users` | `name`, `email`, `password`, `role`, `status`, timestamps | name, email, password, role | status defaults active | unique email | active/inactive |
| Role | `roles` | `name`, `description`, `status`, timestamps | name | description, status | unique name | active/inactive |
| Permission | `permissions` | `role`, `permissions`, `status`, timestamps | role | permissions defaults empty, status | unique role | active/inactive |
| Student | `students` | `studentId`, `name`, `email`, `phone`, `department`, `semester`, `status`, timestamps | studentId, name, department, semester | email, phone, status | unique studentId; sparse/non-unique email | active/inactive/graduated |
| Teacher | `teachers` | `teacherId`, `name`, `email`, `phone`, `department`, `status`, timestamps | teacherId, name, department | email, phone, status | unique teacherId; sparse unique email | active/inactive |
| Subject | `subjects` | `subjectCode`, `name`, `status`, timestamps | subjectCode, name | status | unique subjectCode | active/inactive |

### 2.1 Existing validation

- User: name required; email required/lowercased/trimmed/unique; password required/minimum 6 in schema; role required/lowercased/trimmed; status active/inactive.
- Role: name required/lowercased/trimmed/unique; status active/inactive.
- Permission: role required/lowercased/trimmed/unique; permissions string array; status active/inactive.
- Student: studentId, name and department required/trimmed; semester integer range 1–12 in controller/schema; status active/inactive/graduated.
- Teacher: teacherId, name and department required/trimmed; optional normalized unique email; status active/inactive.
- Subject: subjectCode and name required/trimmed; status active/inactive.

### 2.2 Existing relationship limitations

- User `role` is a role name string, not a `Role` ObjectId.
- Permission `role` is a role name string, not a `Role` ObjectId.
- Student `department` is a department name string, not a Department reference.
- Teacher `department` is a department name string, not a Department reference.
- Student has no `userId`.
- Teacher has no `userId`.
- No HOD department assignment exists.
- No Parent profile or parent-child link exists.
- No enrollment, class, teaching assignment or CR appointment exists.
- Existing sparse unique email declarations do not prove a live index or enforce owner-defined email uniqueness.

## 3. Proposed Complete Model Inventory

| Model | Proposed collection | Purpose | Status |
|---|---|---|---|
| User | `users` | Authentication identity and account status | Existing; relationship fields proposed |
| Role | `roles` | Named role and lifecycle status | Existing |
| Permission | `permissions` | Role permission grants | Existing |
| Student | `students` | Student profile and archival state | Existing; extend references |
| Teacher | `teachers` | Teacher profile and archival state | Existing; extend references |
| Subject | `subjects` | Catalog subject | Existing; extend academic relationships |
| Department | `departments` | Organizational department | Proposed |
| Class | `classes` | Cohort/section within department and term | Proposed |
| Enrollment | `enrollments` | Student-to-class/term relationship history | Proposed |
| TeachingAssignment | `teaching_assignments` | Teacher-to-class/subject/term relationship history | Proposed |
| HODDepartmentAssignment | `hod_department_assignments` | HOD department scope and history | Proposed |
| CRAppointment | `cr_appointments` | Student CR appointment and class history | Proposed |
| ParentProfile | `parent_profiles` | Parent/guardian identity and account | Proposed |
| ParentStudentLink | `parent_student_links` | Institutional verification, activation and revocation | Proposed |
| AcademicTerm | `academic_terms` | Calendar term/semester scope | Proposed |
| SubjectOffering | `subject_offerings` | Subject, class, teacher and term offering | Proposed |
| AttendanceSession | `attendance_sessions` | Class/subject/date session | Proposed |
| AttendanceRecord | `attendance_records` | Student attendance outcome | Proposed |
| Exam | `exams` | Exam schedule and ownership | Proposed |
| Result | `results` | Student marks/result aggregate | Proposed |
| TimetableEntry | `timetable_entries` | Class/subject/teacher time slot | Proposed |
| Assignment | `assignments` | Coursework/assignment | Proposed |
| AssignmentSubmission | `assignment_submissions` | Student submission | Proposed |
| Notice | `notices` | Audience-targeted notice | Proposed |
| Notification | `notifications` | Recipient-specific notification state | Proposed |
| LeaveRequest | `leave_requests` | Student or teacher leave with approver workflow | Proposed |
| Fee | `fees` | Student/term fee obligation | Proposed |
| Payment | `payments` | Read/payment transaction history | Proposed |
| Report | `reports` | Report metadata/output scope | Proposed |
| SystemSetting | `system_settings` | Institution-scoped configuration | Proposed |
| AuditEvent | `audit_events` | Sensitive-action audit history | Proposed |
| Session | `sessions` | Login, refresh token and revocation state | Proposed |
| PasswordResetRequest | `password_reset_requests` | Short-lived reset credential state | Proposed |

No proposed model or collection is implemented.

## 4. Proposed ER Diagram

```mermaid
erDiagram
  USER ||--o| STUDENT : "owns profile"
  USER ||--o| TEACHER : "owns profile"
  USER ||--o| PARENT_PROFILE : "owns profile"
  USER }o--|| ROLE : "has role"
  ROLE ||--|| PERMISSION : "has grant document"

  DEPARTMENT ||--o{ HOD_ASSIGNMENT : "assigned to"
  USER ||--o{ HOD_ASSIGNMENT : "is HOD"
  DEPARTMENT ||--o{ STUDENT : "contains"
  DEPARTMENT ||--o{ TEACHER : "employs"
  DEPARTMENT ||--o{ SUBJECT : "offers"
  DEPARTMENT ||--o{ CLASS : "owns"

  ACADEMIC_TERM ||--o{ CLASS : "contains"
  CLASS ||--o{ ENROLLMENT : "has"
  STUDENT ||--o{ ENROLLMENT : "enrolled as"
  CLASS ||--o{ TEACHING_ASSIGNMENT : "assigned"
  TEACHER ||--o{ TEACHING_ASSIGNMENT : "teaches"
  SUBJECT ||--o{ TEACHING_ASSIGNMENT : "covered by"
  SUBJECT ||--o{ SUBJECT_OFFERING : "offered as"
  CLASS ||--o{ SUBJECT_OFFERING : "offers"

  STUDENT ||--o| CR_APPOINTMENT : "may be CR"
  CLASS ||--o{ CR_APPOINTMENT : "has"
  PARENT_PROFILE ||--o{ PARENT_STUDENT_LINK : "linked from"
  STUDENT ||--o{ PARENT_STUDENT_LINK : "linked to"

  CLASS ||--o{ ATTENDANCE_SESSION : "has"
  SUBJECT ||--o{ ATTENDANCE_SESSION : "uses"
  ATTENDANCE_SESSION ||--o{ ATTENDANCE_RECORD : "contains"
  STUDENT ||--o{ ATTENDANCE_RECORD : "has"

  CLASS ||--o{ EXAM : "takes"
  SUBJECT ||--o{ EXAM : "assesses"
  EXAM ||--o{ RESULT : "produces"
  STUDENT ||--o{ RESULT : "receives"

  CLASS ||--o{ TIMETABLE_ENTRY : "scheduled"
  SUBJECT ||--o{ TIMETABLE_ENTRY : "uses"
  TEACHER ||--o{ TIMETABLE_ENTRY : "assigned"
  CLASS ||--o{ ASSIGNMENT : "receives"
  SUBJECT ||--o{ ASSIGNMENT : "belongs to"
  TEACHER ||--o{ ASSIGNMENT : "creates"
  ASSIGNMENT ||--o{ ASSIGNMENT_SUBMISSION : "receives"
  STUDENT ||--o{ ASSIGNMENT_SUBMISSION : "submits"

  STUDENT ||--o{ LEAVE_REQUEST : "requests"
  TEACHER ||--o{ LEAVE_REQUEST : "requests"
  STUDENT ||--o{ FEE : "owes"
  FEE ||--o{ PAYMENT : "settled by"
  STUDENT ||--o{ PAYMENT : "paid for"

  DEPARTMENT ||--o{ NOTICE : "audiences"
  CLASS ||--o{ NOTICE : "audiences"
  USER ||--o{ NOTIFICATION : "receives"
  USER ||--o{ SESSION : "owns"
  USER ||--o{ PASSWORD_RESET_REQUEST : "requests"
  USER ||--o{ AUDIT_EVENT : "creates"
```

The diagram represents proposed relationships only. Existing source models are the entities shown for User, Role, Permission, Student, Teacher and Subject. All academic, parent, assignment, appointment, revocation and audit entities remain proposed.

## 5. Core Relationship Design

### 4.1 Identity and authorization relationships

| Source model | Target model | Reference field | Cardinality | Required | Uniqueness and integrity | Archive/delete behavior | Authorization implication |
|---|---|---|---|---|---|---|---|
| User | Role | `roleId` preferred; current `role` string remains migration candidate | Many-to-one | Yes | Valid active role; exactly one role in baseline | Deactivate role denies access; preserve audit history | Active Role and active Permission required |
| Role | Permission | `roleId` or role name compatibility key | One-to-many policy; current Permission role unique | Yes | One active Permission document per role in current design | Deactivate Permission/Role; retain records | Wildcard Principal; HOD/Principal grant management |
| User | Student | `studentId`/`studentProfileId` | One-to-one | Conditional | One active profile per Student; prevent duplicate User links | Deactivate/archival through Student lifecycle | Own-student access |
| User | Teacher | `teacherId`/`teacherProfileId` | One-to-one | Conditional | One active profile per Teacher | Soft deactivate Teacher; preserve assignments | Teacher own-profile and assigned scope |
| User | ParentProfile | `parentProfileId` | One-to-one | Conditional | One profile per Parent account | Deactivate profile; preserve verification history | Parent own account and child links |

### 4.2 Organizational and academic relationships

| Source model | Target model | Reference field | Cardinality | Required | Uniqueness and integrity | Archive/delete behavior | Authorization implication |
|---|---|---|---|---|---|---|---|
| Department | HOD assignment | `HODDepartmentAssignment.departmentId` | One-to-many over time | Yes for HOD scope | Current assignment unique by HOD, department and active status | End assignment rather than delete | HOD cross-department denial |
| Student | Department | `departmentId` | Many-to-one | Yes | Department must exist and active for active students | Keep historical department on archive | Department scope |
| Teacher | Department | `departmentId` | Many-to-one | Yes | Department must exist | Teacher deactivation preserves relationship | HOD scope |
| Subject | Department | `departmentId` | Many-to-one | Yes for approved academic catalog | Valid department; subject code unique | Deactivate subject, preserve offerings | HOD subject scope |
| Class | Department | `departmentId` | Many-to-one | Yes | Valid department and term | End/archive class | HOD/class scope |
| Class | AcademicTerm | `termId` | Many-to-one | Yes | Valid term | Archive at term end | Prevent cross-term access |
| Enrollment | Student/Class/Term | `studentId`, `classId`, `termId` | Many-to-many implemented by join | Yes | Unique active `(studentId,classId,termId)` | End or archive; never hard delete | Own enrollment and class scope |
| TeachingAssignment | Teacher/Class/Subject/Term | `teacherId`, `classId`, `subjectId`, `termId` | Many-to-many join | Yes | Unique `(teacherId,classId,subjectId,termId)`; teacher active | End assignment on term/change | Teacher assigned-only access |
| SubjectOffering | Subject/Class/Term | `subjectId`, `classId`, `termId` | Many-to-one subject/class term | Yes | Unique `(subjectId,classId,termId)` | Archive offering | Subject/teacher/student scope |
| CRAppointment | Student/Class/Term | `studentId`, `classId`, `termId` | One CR role per class/term | Yes | Unique active `(studentId,classId,termId)` and one active CR per class/term | End appointment; preserve history | Submit-only assigned-class attendance |
| HODDepartmentAssignment | HOD User/Department/Term | `hodUserId`, `departmentId`, `termId` | One/many over time | Yes | One active assignment per HOD/department/term | End assignment | Department full-management scope |

## 6. Parent and Sensitive Relationships

| Source model | Target model | Reference field | Cardinality | Required | Uniqueness and integrity | Archive/delete behavior | Authorization implication |
|---|---|---|---|---|---|---|---|
| ParentProfile | User | `userId` | One-to-one | Yes | Unique one profile per User | Deactivate profile; preserve link audit | Parent own account |
| ParentStudentLink | ParentProfile/Student | `parentProfileId`, `studentId` | Many-to-many link | Yes | Unique active `(parentProfileId,studentId)`; verification status required | Revoke rather than delete; preserve verification history | Verified child academic/financial read only |
| ParentStudentLink | Verifier | `verifiedByUserId` | Many-to-one | Yes | Verifier must be authorized Principal/admin | Never delete verification evidence | Institutional verification |
| ParentStudentLink | Consent/revoke data | `consentStatus`, `verificationStatus`, `validFrom`, `validUntil`, `revokedAt`, `revokedBy` | Embedded or referenced | Yes | Valid date bounds; revoked status terminates access | Retain audit history | Fail closed on missing/invalid link |

Authorization must require all of the following:

- Parent is linked to the exact Student.
- Link status is active and verified.
- Consent is active if retained by institutional policy.
- Link validity period contains the target academic period.
- Student and related records are not archived in a way that denies access.
- Any missing or ambiguous link denies access.

## 7. Operational Academic Relationships

| Module | Source model | Target model | Reference fields | Cardinality | Integrity and archive rules | Authorization implication |
|---|---|---|---|---|---|---|
| Attendance | AttendanceSession | Class/Subject/Term/Teacher | `classId`,`subjectId`,`termId`,`teacherId` | One session to many records | Session must belong to an active valid offering | Teacher assigned scope; HOD department scope |
| AttendanceRecord | AttendanceSession/Student | `sessionId`,`studentId` | One-to-many | Unique `(sessionId,studentId)` | Archive session/records; preserve student history | Student own; Parent verified child; Teacher assigned class |
| AttendanceSession | CR submitter/approver | `submittedById`,`approvedById`,`status` | One-to-many event history | CR submitter only for active appointment; finalizer HOD/Teacher | Never allow CR final status | CR submit-only |
| Exam | Subject/Class/Term | `subjectId`,`classId`,`termId` | Many-to-one offering | Unique `(subjectId,classId,termId,examDate,name)` or owner-approved exam code | Archive after term | Assigned Teacher/HOD scope |
| Result | Student/Exam/Subject/Term | `studentId`,`examId`,`subjectId`,`termId` | Many-to-one per result | Unique `(studentId,examId,subjectId)`; prevent duplicate exam marks | Corrections as versioned records; never silently overwrite published marks | Teacher submit, HOD/Principal approval where specified |
| TimetableEntry | Class/Subject/Teacher/Term | `classId`,`subjectId`,`teacherId`,`termId`,`roomId` | Many-to-one | Conflict uniqueness for teacher/room/class/time | Archive after term | Assigned Teacher/HOD/Student/Parent scope |
| Assignment | Subject/Class/Term/Teacher | `subjectId`,`classId`,`termId`,`teacherId` | One-to-many | Valid offering and assignment owner | Archive/deactivate after term; preserve submissions | Teacher assigned class/subject |
| AssignmentSubmission | Assignment/Student | `assignmentId`,`studentId` | One-to-many | Unique `(assignmentId,studentId)` | Preserve submission history; avoid hard delete | Student own; Teacher assigned scope |
| Notice | Department/Class/Author | `departmentId`,`classId`,`authorUserId` | Many-to-one audience | Valid audience; publication window | Deactivate, do not hard delete | HOD/department, Teacher/class, Principal |
| Notification | User/Notice/Role | `recipientUserId`,`noticeId`,`deliveryType`,`status` | Many-to-one | Unique delivery key per channel; recipient must exist | Delete only through retention policy | Recipient only |
| LeaveRequest | Student or Teacher/Approver | `requesterId`,`requesterType`,`approverId` | One-to-many history | Unique active request rule owner-defined; valid status transition | Preserve records; soft close/cancel | Requester own; scoped HOD/Teacher approval |
| Fee | Student/Term | `studentId`,`termId` | One-to-many | Unique fee code/obligation; valid student/term | Preserve financial history | Principal/HOD scope; Student own; Parent verified read-only |
| Payment | Fee/Student/Parent optional | `feeId`,`studentId`,`initiatorUserId` | Many-to-one fee | Unique transaction/reference, immutable posted ledger entries | Append-only for posted payments; reversals as new records | Parent read-only in approved baseline |
| Report | Creator/Department/Class/Student scope | `createdByUserId`,`scopeType`,`scopeId`,`termId` | Many-to-one | Scope must exist and creator must have access | Retain metadata; output retention policy | Scope-equivalent to resource authorization |
| SystemSetting | Institution/Department optional | `scopeType`,`scopeId`,`key` | Many-to-one | Unique `(scopeType,scopeId,key)` | Administrative history/audit only | Principal; HOD only if approved scope |

## 8. Authentication and Revocation Relationships

| Source model | Target model | Reference field | Cardinality | Required | Integrity rules | Archive/delete behavior |
|---|---|---|---|---|---|---|
| Session | User | `userId` | Many-to-one | Yes | One or many active sessions; hashed refresh token; active/expired/revoked status | Revoke/delete by retention policy |
| PasswordResetRequest | User | `userId` | Many-to-one | Yes | Hashed single-use reset credential; expiry; used/revoked status | Purge by retention window after use/expiry |
| User | Role | `roleId` or role name key | Many-to-one | Yes | Active role required | Deactivate account/role rather than delete |
| Role | Permission | role key | One-to-many policy, Permission unique role | Yes | Active Permission required unless wildcard owner policy | Retain audit history |

## 9. Proposed Index Recommendations

Index recommendations are proposals only. They must not be created or modified without isolated database preflight and separate approval.

| Collection | Proposed index | Type | Reason |
|---|---|---|---|
| users | `{ email: 1 }` unique | Unique | Login identity |
| roles | `{ name: 1 }` unique | Unique | Stable role key |
| permissions | `{ role: 1 }` unique | Unique | Current one Permission document per role |
| students | `{ studentId: 1 }` unique | Unique | Existing application identifier |
| students | `{ userId: 1 }` unique sparse | Unique | One User-to-Student profile |
| teachers | `{ teacherId: 1 }` unique | Unique | Existing application identifier |
| teachers | `{ email: 1 }` unique sparse | Unique | Existing schema intent |
| teachers | `{ userId: 1 }` unique sparse | Unique | One User-to-Teacher profile |
| subjects | `{ subjectCode: 1 }` unique | Unique | Existing schema intent; migration approval still required |
| departments | `{ code: 1 }` unique | Unique proposed | Stable department identifier |
| classes | `{ departmentId: 1, code: 1, termId: 1 }` unique | Compound unique | Avoid duplicate class codes |
| enrollments | `{ studentId: 1, classId: 1, termId: 1 }` unique | Compound unique | Prevent duplicate enrollment |
| enrollments | `{ classId: 1, status: 1, termId: 1 }` | Compound | Class roster queries |
| teaching_assignments | `{ teacherId: 1, classId: 1, subjectId: 1, termId: 1 }` unique | Compound unique | Prevent duplicate teaching assignment |
| teaching_assignments | `{ teacherId: 1, termId: 1, status: 1 }` | Compound | Teacher timetable scope |
| hod_department_assignments | `{ hodUserId: 1, departmentId: 1, termId: 1, status: 1 }` unique partial/compound | Compound unique | Prevent duplicate active assignment |
| cr_appointments | `{ classId: 1, termId: 1, status: 1 }` unique partial | Partial unique | One active CR per class/term |
| cr_appointments | `{ studentId: 1, classId: 1, termId: 1 }` unique | Compound unique | Avoid duplicate appointment |
| parent_student_links | `{ parentProfileId: 1, studentId: 1, status: 1 }` unique partial | Partial unique | One active Parent-child link |
| parent_student_links | `{ studentId: 1, status: 1, validUntil: 1 }` | Compound | Authorized child lookup |
| sessions | `{ userId: 1, status: 1 }` | Compound | Revocation/session lookup |
| sessions | `{ refreshTokenHash: 1 }` unique | Unique | Refresh token lookup |
| password_reset_requests | `{ userId: 1, status: 1, expiresAt: 1 }` | Compound | Reset cleanup |
| subject_offerings | `{ subjectId: 1, classId: 1, termId: 1 }` unique | Compound unique | Prevent duplicate offering |
| attendance_sessions | `{ classId: 1, subjectId: 1, termId: 1, startsAt: 1 }` | Compound | Session lookup |
| attendance_records | `{ sessionId: 1, studentId: 1 }` unique | Compound unique | One record per student/session |
| exams | `{ examCode: 1 }` unique sparse | Unique | Stable optional exam identifier |
| exams | `{ classId: 1, subjectId: 1, termId: 1 }` | Compound | Exam schedules |
| results | `{ studentId: 1, examId: 1, subjectId: 1 }` unique | Compound unique | Duplicate result prevention |
| timetable_entries | `{ classId: 1, termId: 1, dayOfWeek: 1, startTime: 1 }` | Compound | Class clash detection |
| timetable_entries | `{ teacherId: 1, termId: 1, dayOfWeek: 1, startTime: 1 }` | Compound | Teacher clash detection |
| assignments | `{ classId: 1, subjectId: 1, termId: 1, dueAt: 1 }` | Compound | Assignment listing |
| assignment_submissions | `{ assignmentId: 1, studentId: 1 }` unique | Compound unique | Duplicate submission prevention |
| notices | `{ audienceType: 1, audienceId: 1, publishedAt: 1 }` | Compound | Notice delivery |
| notifications | `{ recipientUserId: 1, status: 1, createdAt: -1 }` | Compound | Recipient inbox |
| leave_requests | `{ requesterId: 1, status: 1, startsAt: 1 }` | Compound | Leave lookup |
| fees | `{ studentId: 1, termId: 1, feeCode: 1 }` unique | Compound unique | Fee obligation uniqueness |
| payments | `{ transactionReference: 1 }` unique | Unique | Duplicate financial transaction prevention |
| reports | `{ createdByUserId: 1, scopeType: 1, scopeId: 1, createdAt: -1 }` | Compound | Report audit |
| system_settings | `{ scopeType: 1, scopeId: 1, key: 1 }` unique | Compound unique | One setting key per scope |
| audit_events | `{ actorUserId: 1, createdAt: -1 }` | Compound | Actor audit |
| audit_events | `{ targetType: 1, targetId: 1, createdAt: -1 }` | Compound | Target audit |

Indexes marked unique are not approved for migration until an isolated preflight establishes that existing data satisfies each constraint.

## 10. Referential Integrity and Validation Rules

1. Store foreign-key-like references as Mongoose `ObjectId` fields in new collections unless stable string identifiers are explicitly approved.
2. Validate target existence before create/update operations.
3. Reject inactive, missing or wrong-department targets for active academic relationships.
4. Use transactions for operations that update dependent collections when transactions are supported and separately approved.
5. Prevent duplicate active enrollments, active teaching assignments and active HOD/CR appointments.
6. Prevent duplicate attendance records and duplicate exam results.
7. Use status and effective-date checks for historical relationships.
8. Do not cascade-delete academic history.
9. Archive or deactivate Students, Teachers, Subjects, classes and offerings rather than hard delete.
10. Use versioned or append-only records for results, payments and sensitive corrections.
11. Run authorization checks before loading a direct-object resource and filter list queries by active ownership.
12. Missing relationships must fail closed for HOD, Teacher, CR, Student and Parent authorization.
13. If an object is missing or the relationship is ambiguous, return `403` or privacy-safe `404` according to the approved API contract.
14. Password, reset credentials and refresh credentials must be hashed or stored only in an approved secure representation. Never store plain tokens.

## 11. Archive and Retention Rules

### 11.1 Proposed student retention

- Add archive status/effective dates rather than default permanent deletion.
- Preserve enrollment, attendance, result, fee and leave history.
- Permanent purge requires a future owner-approved retention policy and a protected administrative process.

### 11.2 Proposed operational retention

- Students: archive profile and close active relationships.
- Teachers: deactivate profile; preserve teaching and leave history.
- Subjects: deactivate catalog status; retain historical offerings/results.
- Classes: archive at term close.
- Parent links: revoke and preserve verification/audit history.
- CR/HOD assignments: end and preserve history.
- Sessions: expire/revoke and purge according to session retention policy.
- Password reset requests: purge after expiry/use and approved retention period.
- Audit events: retain according to approved privacy and institutional policy.
- Payments/results/attendance: append-only or correction history, not silent destructive updates.

## 12. Security-Sensitive Relationships

- Role, Permission and User account status.
- HOD department assignments.
- Teacher assignments.
- Student ownership and enrollment.
- CR appointment.
- Parent-child verification and revocation.
- Attendance finalization.
- Exam/result publication.
- Fee and payment ledger.
- Password reset and revocation state.
- Bulk reports and exports.

Every sensitive relationship should include actor, target, status, effective dates and audit metadata where appropriate.

## 13. Data Integrity Risks

| Risk | Risk effect | Proposed control |
|---|---|---|
| Duplicate student enrollment | Conflicting class roster and attendance | Compound unique active enrollment index |
| Duplicate attendance record | Incorrect attendance totals | Unique session/student index |
| Duplicate result | Incorrect marks and publishing | Unique exam/student/subject index plus versioning |
| Invalid Department reference | HOD and catalog scope leakage | Validate Department existence and active status |
| Orphaned TeachingAssignment | Unauthorized teacher scope | Validate Teacher/Class/Subject/Term; end invalid assignments |
| Stale CR appointment | CR retains class authority | Effective dates and active-status check |
| Revoked Parent link | Parent retains child access | Check verification, consent and validity before every sensitive read |
| Multiple active HOD assignments | Ambiguous department scope | Compound active uniqueness and assignment validation |
| Hard-deleted Student | Broken historical records | Soft archive and historical references |
| Hard-deleted Teacher | Broken assignments and audit records | Soft deactivation |
| Live unique-index mismatch | Duplicate data or startup/schema assumptions | Read-only preflight and owner-approved migration |
| Plain refresh/reset values | Credential replay | Store hashes; short expiry; single-use reset |
| Payment duplicate | Double financial accounting | Immutable transaction references and append-only reversals |

## 14. Migration Risks

- Existing `department` fields are strings; proposed Department ObjectIds require controlled data mapping and validation.
- Existing User `role` and Permission `role` are strings; migration to Role references requires a compatibility phase.
- Existing Student and Teacher profile identifiers are not linked to User accounts.
- Existing Subject live index state is not confirmed and may differ from schema declarations.
- Any live duplicate data may block proposed unique indexes.
- Adding sparse unique indexes requires preflight for legacy null, empty or duplicate values.
- HOD, Teacher, Student and Parent relationship collections require backfill and ownership verification.
- Index creation, `syncIndexes`, cascades and bulk updates are separate implementation/migration decisions.
- No migration should run against `college_management` until explicit owner-approved preflight and plan.
- Integration writes must run only against the separately verified `college_management_test` database; no alternative test database is permitted.

## 15. Unresolved Decisions

1. Exact department identifiers and whether existing department names can be converted safely.
2. Exact class and academic-term structure.
3. Exact marks, grading, result and exam correction rules.
4. Attendance approval/finalization retention and correction policy.
5. Leave approval workflows and status transitions.
6. Fee and payment ledger identifiers and accounting rules.
7. Report scope and export retention.
8. System-setting scope and institution/department boundaries.
9. Parent verification evidence and consent fields.
10. Student, teacher and parent field-level retention/privacy policy.
11. Access-token/refresh-token lifetimes are owner-approved at 15 minutes/7 days; implementation configuration remains for the authentication task.
12. Session/reset/audit retention is owner-approved at 30 days/24 hours/365 days; exact schema and cleanup implementation remain for the authentication task.
13. The canonical granular permission matrix is owner-approved; route/grant mapping remains for implementation tasks.

## 16. Implementation Sequence

1. Approve this relationship design.
2. Approve exact unresolved academic and data-policy decisions.
3. Define a controlled schema migration for `college_management_test` only.
4. Introduce Department and identity/profile relationships first.
5. Introduce Enrollment, TeachingAssignment, HODAssignment and CRAppointment.
6. Introduce ParentProfile and ParentStudentLink.
7. Introduce attendance, exams/results and timetable relationships.
8. Introduce assignments, notices/notifications and leaves.
9. Introduce fees/payments and report/settings models.
10. Preflight live data in a separately approved maintenance process.
11. Add indexes and integration tests against isolated database.
12. Only then implement any application migration for `college_management`.

## 17. Safety Review

- No MongoDB connection was opened.
- No records or collections were changed.
- No indexes were created or modified.
- No Mongoose models or application source code was changed.
- No environment or package file was changed.
- Existing project files and data were preserved.

## 18. Approval Request

The owner should approve this proposed relationship architecture before any migration planning or implementation begins.
