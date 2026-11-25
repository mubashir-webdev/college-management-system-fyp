# Authorization and Backend Baseline Proposal

**Document ID:** DOC-AUTH-BASELINE-001  
**Version:** 1.0  
**Status:** SUPERSEDED — REPLACED BY APPROVED REVISED AUTHORIZATION BASELINE  
**Last updated:** 2026-11-25  
**Related governance:** [Development Governance Report](DEVELOPMENT_GOVERNANCE_REPORT.md), [Open Questions](OPEN_QUESTIONS.md), [Task Index](../07-task-management/TASK_INDEX.md)  

## 1. Executive Summary

This document proposes a practical authorization model and minimum backend functional baseline for the College Management System. It is a decision document, not an approved specification and not authorization to change source code or database state.

The existing architecture provides authentication and role-level operation checks. It does not yet provide resource-level authorization. User, role, department, class, subject, enrollment, and ownership relationships are insufficient for a sensitive academic system. These relationships must be added through future approved implementation tasks before Parent, Student, Teacher, CR, and department-scoped HOD access can be considered secure.

### Proposed default policy

- Principal: college-wide administrative access, with explicit sensitive-operation safeguards.
- HOD: read and manage approved academic data only within the assigned department.
- Teacher: manage only assigned classes and subjects.
- CR: limited submit-and-view access for the assigned class.
- Student: view and limited update access for own profile and academic records.
- Parent: view verified, linked child records only.
- Deny access by default.
- Apply both operation permission and resource scope checks.
- Archive or deactivate records instead of permanently deleting academic records unless policy expressly permits permanent deletion.

## 2. Existing Authorization Architecture

### Verified behavior

The source implements the following behavior:

- `POST /api/auth/login` validates email/password strings, finds the user, rejects inactive users, compares bcrypt hashes, and returns a seven-day JWT: [authController.js](/E:/DEVELOPING/college-management-system%20fyp/backend/src/controllers/authController.js).
- JWT verification loads the active user for protected requests: [authMiddleware.js](/E:/DEVELOPING/college-management-system%20fyp/backend/src/middleware/authMiddleware.js).
- Permission middleware finds an active Permission document whose `role` matches `req.user.role`: [permissionMiddleware.js](/E:/DEVELOPING/college-management-system%20fyp/backend/src/middleware/permissionMiddleware.js).
- The permission middleware allows operations containing `*` or the exact required permission string.
- The Role model's status is not consulted by the middleware.
- Resource-level ownership and organizational relationships are not implemented.
- Existing protected modules are:
  - Student: view/create/update.
  - Teacher: view/create/update/deactivate.
  - Subject: view/create/update/deactivate.
  - Protected test profile: `own_profile.view`.
- The live role and permission records were not inspected or modified.
- Existing tests stub Mongoose model operations and do not prove live authorization or database scope behavior.

### Architectural constraint

Authorization must remain at the existing route/middleware/controller boundaries unless an approved architecture decision changes them. Future implementation should add a reusable resource-scope service or helper only if the approved design justifies it.

## 3. Existing Roles

| Role | Verified source role name | Proposed baseline use | Required future relationship |
|---|---|---|---|
| Principal | `principal` | College-wide administration | Institution/tenant relationship if multi-college deployment is introduced |
| HOD | `hod` | Department administration | HOD-to-department assignment |
| Teacher | `teacher` | Assigned academic delivery | Teacher-to-user and teacher-to-class/subject assignments |
| CR | `cr` | Assigned-class coordination | Student/CR appointment and class membership |
| Student | `student` | Personal academic access | User-to-student profile |
| Parent | `parent` | Verified child access | Verified parent-to-student links with consent/revocation state |

Role names stored on User documents are strings. This is currently distinct from the Role model and is not a database reference. The future design should preserve compatibility unless an approved ADR introduces role IDs.

## 4. Proposed Role-Permission Matrix

### Matrix labels

- **Allowed:** permitted within the stated scope.
- **Denied:** must not be permitted.
- **Conditional:** permitted only after ownership, assignment, verification, or approval checks.
- **Requires Owner Decision:** no recommendation is implementation-authoritative until approved.
- **Not Applicable:** the role has no legitimate operation for this capability.

### Matrix convention

Operation abbreviations use the following meanings:

- **C:** Create
- **V:** View
- **U:** Update
- **D:** Delete or deactivate
- **A:** Approve
- **M:** Manage
- **Own:** View or update own records

### Module matrix

| Module | Principal | HOD | Teacher | CR | Student | Parent |
|---|---|---|---|---|---|---|
| Dashboard | M college-wide | M department | V own assignments | V assigned class | Own | Conditional own linked children |
| User Management | C/V/U/D: Allowed; assign approved role | V department members only; account administration Denied | Own profile V/U Conditional | Own profile V only | Own profile V; limited U Conditional | Own account V/U Conditional |
| Role and Permission Management | A/M Allowed, explicit approval recommended | Denied | Denied | Denied | Denied | Denied |
| Students | C/V/U/M Allowed college-wide | C/V/U Conditional department | V Conditional assigned students | V Conditional assigned class | Own V; limited U Conditional | V Conditional verified child |
| Teachers | C/V/U/D Allowed college-wide | V department; C/U/D Requires Owner Decision | Own V/U Conditional | V assigned-teacher directory Conditional | V approved public directory | V own child's assigned teachers Conditional |
| Parents | C/V/U/D Allowed | V department-linked guardians Conditional | V linked to assigned students Conditional | V limited class guardian information Conditional | Own guardian link V Conditional | Own guardian account V/U Conditional |
| Departments | C/V/U/M Allowed | V own department; U only approved department fields | V own department | V own class department | V own department | V own child's department |
| Classes | C/V/U/D/M Allowed | C/V/U/D within department | V/M attendance and delivery for assignments | V assigned class; limited class coordination | V own enrolled class | V child's assigned class |
| Subjects | C/V/U/D/M Allowed | C/V/U/D within department | V own assigned subjects; U subject content if approved | V assigned subjects | V enrolled subjects | V child's subjects |
| Enrollments | C/V/U/D/A Allowed | C/V/U/A within department | V assigned-class enrolled students | V assigned class | Own enrollment V | Own child's enrollment V |
| Attendance | C/V/U/D/A Allowed | V/U/A department attendance | C/V/U for assigned classes; D requires approved correction | Submit attendance Conditional; no final edit/delete | Own V | Own child's V |
| Exams | C/V/U/D/A/M Allowed | C/V/U/A within department | C/V/U for assigned exams | V assigned class | Own exams V | Own child's exam calendar V |
| Results and Marks | C/V/U/D/A/M Allowed | V/U/A within department | C/V/U for assigned subject/class; D Requires Owner Decision | V assigned class where approved; no marks modification | Own V | Own child's V |
| Timetable | C/V/U/D/M Allowed | C/V/U/D within department | V own assigned timetable | V assigned class | Own timetable V | Own child's timetable V |
| Assignments | C/V/U/D/M Allowed | V/U/D within department as approved | C/V/U/D for assigned classes | V class; create approved class notices only if policy permits | V own; submit own work Conditional | V child's assigned work and status |
| Notices | C/V/U/D/M Allowed | C/V/U/D department notices | C/V/U/D assigned-class notices where approved | C/V/U/D assigned-class notices Conditional | V applicable notices | V applicable child notices |
| Notifications | M globally | M department | M own delivery | V own; M assigned-class delivery if approved | V own | V own child-related notifications |
| Student Leaves | V/U/D/A/M Allowed | V/A department requests | V assigned-class requests; no policy approval unless granted | Submit for own account only if student role; not CR administration | C/V own leave | V own child leave; no approval |
| Teacher Leaves | C/V/U/D/A/M Allowed | V/A department teacher leave | C/V/U own | V assigned-teacher leave only if approved | Denied | Denied |
| Fees and Payments | C/V/U/D/A/M Allowed | V department student financial summary if approved | V no financial information unless approved | Denied | Own V; payment only if approved | Own linked-child V; payment only if approved |
| Reports | C/V/U/D/M college-wide | V/U department reports | V assigned-course reports | V limited assigned-class reports | V own academic reports | V own child reports |
| System Settings | M Allowed | Restricted institutional settings Requires Owner Decision | Denied | Denied | Denied | Denied |

This module matrix is a proposed baseline, not a grant list. Permission strings must not be inferred or inserted without owner approval.

### Existing route cross-check

- `GET`, `POST`, and `PATCH /api/students` currently require `students.view`, `students.create`, and `students.update`.
- `GET`, `POST`, `PATCH`, and `DELETE /api/teachers` require `teachers.*`.
- `GET`, `POST`, `PATCH`, and `DELETE /api/subjects` require `subjects.*`.
- The routes do not yet pass department, class, enrollment, or ownership context into authorization logic.
- The controller exports a permanent student delete function, but no DELETE student route is registered.

## 5. Proposed Resource-Level Access Rules

### 5.1 Principal

**Recommended access:**

- College-wide access to approved modules and records.
- Account, role, and permission administration should remain restricted to Principal or a separately approved super-admin role.
- Sensitive actions, including role changes and bulk operations, should require reauthentication or a separate approval step if operational policy supports it.

**Required relationship:** no department/class relationship is required for college-wide access. If the system later supports more than one college or institution, a tenant/institution relationship becomes mandatory.

**Cross-scope behavior:** Principal should not be allowed to infer access to other institutions because no multi-tenancy relationship exists today.

**Expected failure:** unauthorized institution or record access returns `403 Forbidden`; missing records remain `404` if disclosure-safe.

### 5.2 HOD

**Recommended access:**

- Department-limited create/read/update operations for the department's:
  - students;
  - teachers;
  - subjects;
  - classes;
  - enrollments;
  - attendance summaries;
  - timetable;
  - examinations and results where approved.
- HOD may view teacher profiles assigned to the department.
- Teacher creation/deactivation, role assignment, and account administration require explicit owner approval and should not be inferred from HOD status.

**Required relationships:**

- HOD-to-department assignment;
- Student-to-department;
- Teacher-to-department;
- Subject-to-department;
- Class-to-department;
- Class/subject/enrollment relationships for academic records.

**Ownership check:** compare the requested department or each returned record's department assignment with the authenticated HOD's active department assignment.

**Denied:** other departments, cross-department students, classes, teachers, reports, or academic records.

**Expected failure:** `403` for an existing out-of-scope record; `404` if hiding existence is required.

### 5.3 Teacher

**Recommended access:**

- View own profile and assigned timetable.
- Create, view, update, and submit:
  - attendance for assigned classes;
  - assignments for assigned classes;
  - marks for assigned subject/class combinations.
- View student records only where the student is enrolled in an assigned class or has an approved cross-purpose relationship.
- Submit subject changes or grade corrections through approval if owner policy requires it.

**Required relationships:**

- User-to-teacher profile;
- Teacher-to-department;
- Teacher-to-class assignments;
- Teacher-to-subject assignments;
- Enrollment relation between student and class;
- Subject-offering relation between subject, class, and term.

**Ownership check:** verify teacher assignment for the exact class and subject before allowing the operation.

**Denied:** all students outside assigned classes; marks for unassigned subjects; attendance finalization unless the approval policy grants that capability.

**Expected failure:** `403` for cross-class or cross-subject access.

### 5.4 CR

**Recommended access:**

- View the assigned class.
- View the assigned class timetable and applicable notices.
- Submit attendance for approval if owner policy distinguishes submission from final approval.
- Submit approved class notices or operational issues.
- View limited student lists in the assigned class.

**Required relationships:**

- CR appointment to a student;
- Student-to-user link;
- CR-to-class appointment;
- Active term/academic period;
- Optional status history for class representative appointments.

**Ownership check:** verify the user's student identity, CR appointment, class membership, and active appointment period.

**Denied:** editing final attendance, editing marks/results, student profiles, teacher records, fees, financial records, and other classes.

**Expected failure:** `403` for an inactive or out-of-class appointment; `404` for a record outside the user's scope if existence masking is required.

### 5.5 Student

**Recommended access:**

- View own profile and update only explicitly approved contact/preference fields.
- View own attendance, results, timetable, assignments, enrolled subjects, leaves, notices, notifications, and approved fee information.
- Submit leaves and assignment work.
- Do not change grades, enrollment, attendance, timetable, or academic status.

**Required relationships:**

- User-to-student profile;
- Student-to-class enrollment;
- Student-to-department;
- Student-to-subject offerings through enrollment;
- Student-to-attendance, result, leave, assignment, and fee records.

**Ownership check:** verify the target record's `studentId` or student reference equals the active user's linked student record.

**Denied:** other student profiles and academic records, staff administration, department or institutional data, and financial records unless explicitly approved.

**Expected failure:** `403` for an existing record owned by another student.

### 5.6 Parent

**Recommended access:**

- View academic and timetable information for verified, active parent-child links only.
- Fees and payments are viewable only if owner policy approves Parent access.
- Optional: submit leave or document requests on behalf of a verified child if explicitly approved.

**Required relationships:**

- User-to-parent profile;
- Parent-to-student links;
- Verification status;
- Consent status;
- Link start/end dates;
- Revocation reason and revocation timestamp.

**Ownership check:** verify an active, approved parent-child link for the exact student and policy-allowed academic period.

**Denied:** unverified child accounts, sibling or unrelated students, attendance modification, grades modification, and administrative records.

**Expected failure:** `403` for an unverified or revoked link; `404` if the system intentionally hides other students.

## 6. Security Policy Recommendations

### Q-SEC-01: Inactive roles

- **Recommended option:** deny access when either the User is inactive or the Role document is inactive.
- **Reason:** a deactivated role must not remain usable because a Permission document has a broad grant.
- **Alternatives:** deny inactive users only; ignore Role status and rely on permission status.
- **Security impact:** active-role enforcement reduces stale authorization and privilege persistence.
- **Implementation impact:** permission middleware must perform a Role lookup or resolve roles through an approved centralized policy helper.
- **Owner approval:** required.

### Q-SEC-02: Principal wildcard

- **Recommended option:** use an explicit grant set for normal operations, but retain a tightly documented `*` only for Principal if owner policy requires future compatibility.
- **Reason:** wildcard grants are convenient but grant all future operations and make audits ambiguous.
- **Alternatives:** pure wildcard; fully explicit Principal grants; temporary wildcard for initial bootstrap only.
- **Security impact:** explicit grants provide least privilege and easier reviews. Wildcard must never apply to every future unknown route outside an approved principal-only administration boundary.
- **Implementation impact:** seed and administration tooling must distinguish wildcard grants from explicit grants.
- **Owner approval:** required.

### Q-SEC-03: HOD teacher management

- **Recommended option:** HOD may view and assign academic responsibilities to department teachers, but account creation/deactivation is Principal-only unless explicitly delegated.
- **Reason:** department management should not imply account lifecycle or role administration.
- **Alternatives:** full HOD teacher administration; HOD read-only access.
- **Security impact:** prevents a department administrator from assigning elevated accounts or disabling central identities without oversight.
- **Implementation impact:** separate profile administration from account lifecycle and role assignment.
- **Owner approval:** required.

### Q-SEC-04: Teacher student access

- **Recommended option:** only students enrolled in the teacher's assigned classes or subject offerings.
- **Reason:** role-based `students.view` alone creates cross-class and cross-department exposure.
- **Alternatives:** department-wide student list; college-wide teacher access.
- **Security impact:** limits access to legitimate instructional need.
- **Implementation impact:** requires enrollment, class, and teaching assignment relationships.
- **Owner approval:** required.

### Q-SEC-05: CR attendance

- **Recommended option:** CR may submit attendance only, while Teacher or an approved HOD finalizes or approves it.
- **Reason:** CR is a student role and should not have authority to alter institutional final records.
- **Alternatives:** CR may modify attendance before a submission deadline; CR may only view it.
- **Security impact:** prevents post-deadline or unauthorized attendance alteration.
- **Implementation impact:** attendance workflow needs draft/submitted/final status and approver relationships.
- **Owner approval:** required.

### Q-SEC-06: Student profile updates

- **Recommended option:** student may update only non-academic contact and preference fields; Principal/HOD/authorized staff update institutional fields.
- **Reason:** students should control basic communication data but not alter identity, department, status, semester, or enrollment.
- **Alternatives:** read-only profile; full profile editing.
- **Security impact:** profile editing must prevent academic self-modification and account-role changes.
- **Implementation impact:** separate public/self-service fields from staff-controlled fields.
- **Owner approval:** required.

### Q-SEC-07: Parent financial and academic access

- **Recommended option:** academic and timetable access may be allowed for verified children; fees/payments require a separate owner decision.
- **Reason:** financial data carries higher sensitivity and may include guardian-specific billing rules.
- **Alternatives:** full academic and financial access; academic-only access; no Parent role until verification is complete.
- **Security impact:** weak verification or parent scope could disclose another student's data.
- **Implementation impact:** fees module and parent verification can be introduced independently.
- **Owner approval:** required.

### Q-SEC-08: Parent-child verification

- **Recommended option:** administrator-created or institution-verified links with document/evidence review, consent, active status, and explicit revocation.
- **Reason:** self-linking should not create a privilege path.
- **Alternatives:** school-admin approval only; student approval plus guardian evidence; external identity-provider linking.
- **Security impact:** prevents an unauthorized person from viewing academic or financial records.
- **Implementation impact:** requires ParentProfile, link records, verification workflow, audit history, and revocation APIs.
- **Owner approval:** required.

### Q-SEC-09: Student deletion

- **Recommended option:** soft-deactivate and archive student records; permanent deletion only through an approved retention policy and protected administrative process.
- **Reason:** academic records, fees, attendance, results, and leave history create referential dependencies.
- **Alternatives:** hard delete with cascades; retain active profile and purge sensitive fields after retention.
- **Security impact:** hard deletion may break records or erase evidence; unlimited retention may violate data minimization.
- **Implementation impact:** add archive status, retention metadata, and future retention jobs only after policy approval.
- **Owner approval:** required.

### Q-SEC-10: Role and permission administration

- **Recommended option:** Principal or a separately approved super-admin role manages roles and permissions.
- **Reason:** delegation should not be implicit in the wildcard or HOD role.
- **Alternatives:** HOD can manage department roles; delegated permissions administrators.
- **Security impact:** role administration is highly privileged and may allow privilege escalation.
- **Implementation impact:** sensitive-operation authorization, audit logging, and optional two-person approval.
- **Owner approval:** required.

### Q-SEC-11: Sensitive actions

- **Recommended option:** require reauthentication or step-up approval for role grants, permission changes, bulk exports, student permanent deletion, account recovery, and financial adjustments.
- **Reason:** these actions have higher impact than normal CRUD.
- **Alternatives:** no additional factor for FYP scope; approval workflow only for financial/deletion actions.
- **Security impact:** reduces misuse of a stolen or unattended session.
- **Implementation impact:** short-lived step-up/session challenge or approval records.
- **Owner approval:** required; MFA itself is not a confirmed requirement.

### Q-SEC-12: Cross-department and cross-class access

- **Recommended option:** enforce identity-to-resource checks on every protected record operation, not only route-level permission checks.
- **Reason:** permission middleware cannot determine whether a resource belongs to the caller's department or class.
- **Alternatives:** filter only list responses and rely on route ownership checks; use a centralized access-policy service.
- **Security impact:** prevents direct-object-reference attacks and cross-scope enumeration.
- **Implementation impact:** load resource ownership first, verify scope, then perform mutation or response serialization.
- **Owner approval:** required for exact data boundaries, but the security pattern is recommended.

## 7. Module-by-Module Functional Baseline

### Core Required

| Module | Purpose | Main entities | Relationships | Required APIs | Main rules | Validation | Role access | Dependencies | Acceptance criteria |
|---|---|---|---|---|---|---|---|---|---|
| Authentication | Login and protected API access | User, Role, Permission | User-role and role-permission | Login, active identity, protected endpoint | Valid active user/account; approved permission scope | Email/password, JWT, active status | Public login; protected by role | MONGO_URI, JWT_SECRET | Mock and live tests prove valid/invalid/inactive behavior |
| User Management | Create and manage accounts | User, role assignment | User-to-role | Create/list/get/update/deactivate; password/reset as approved | No role change through profile routes | Name, email, password, status, role | Principal/admin; HOD limited | Role policy, password policy | Lifecycle and authorization tests |
| Role and Permission Management | Define operation grants | Role, Permission | Role-to-permission | List/get/create/update/deactivate roles/permissions | Deny unknown grants; no owner-determined wildcard changes | String grants, active status | Principal/admin | Owner approval | Full role matrix and audit tests |
| Students | Manage student profiles | Student, User | Student-to-user/department/class | Existing CRUD; optional soft archive/search/pagination | Stable student ID; controlled status/department/class | Identifier, name, department, semester, email, status | Principal/HOD/authorized staff; own Student | Department/class/user design | Mock and isolated-DB CRUD, scope tests |
| Teachers | Manage teacher profiles | Teacher, User | Teacher-to-user/department/class/subject | Existing CRUD and deactivation | Stable teacher ID; no account changes through profile routes | ID, name, department, optional email/phone | Principal/HOD by scope | User and assignment relationships | Live CRUD, deactivation, scope tests |
| Subjects | Catalog subjects | Subject, department, offering | Subject-to-department/class/term/teacher | Existing CRUD plus offering APIs if approved | Stable subject code; approved status lifecycle | Code/name/status/relationships | Principal/HOD/assigned Teacher | Academic model | Live CRUD/index/relationship tests |
| Departments | Organizational hierarchy | Department | HOD, teacher, student, class, subject | CRUD and assignment APIs | Unique department; active HOD assignment | Name/code/status | Principal; HOD own view/update | Owner scope | Department ownership tests |
| Classes | Sections/cohorts | Class, term, department | Class-to-students, teachers, subjects | CRUD and member APIs | One active enrollment period | Department, name, term, status | Principal/HOD; assigned Teacher/CR/Student | Departments/enrollment | Cross-class denial tests |
| Enrollments | Student-to-class relationships | Enrollment | Student/class/term/department | Create/list/update/archive | Prevent duplicate active enrollment | IDs, term, status | Principal/HOD; student own view | Students/classes | Duplicate and ownership tests |
| Attendance | Daily or session attendance | Attendance, session | Student/class/subject/date/teacher | Submit/list/correct/approve | Draft/submitted/final; no unauthorized edit | Session, student, status, timestamp | HOD/Teacher/CR/Student/Parent by scope | Classes/enrollment/approval | Negative cross-class tests |
| Timetable | Schedule | Timetable entry | Class/subject/teacher/room/time | CRUD/list by role | Detect clashes; term-specific entries | Day/time/room/class/subject/teacher | Principal/HOD; Teacher/Student/Parent scope | Classes/teachers/subjects | Clash and scope tests |
| Notices | Institutional communication | Notice | Audience/department/class/author | Create/list/update/deactivate | Target audience and publication period | Title/body/audience/dates/status | Principal/HOD/authorized Teacher/CR | Department/class/notification | Audience isolation tests |

### Important

| Module | Purpose | Main entities | Relationships | Required APIs | Main rules | Validation | Role access | Dependencies | Acceptance criteria |
|---|---|---|---|---|---|---|---|---|---|
| Exams | Exam schedules and records | Exam, term, subject | Class/subject/exam/marks | CRUD and schedule/list | Exam belongs to approved offering | Dates/status/class/subject | Principal/HOD/Teacher | Timetable/classes/subjects | Schedule and scope tests |
| Results and Marks | Academic performance | Result, marks, grade policy | Student/exam/subject/teacher | Submit/list/approve/publish | Immutable published values or correction workflow | Marks/grade/status/version | Assigned Teacher, HOD approval, Student/Parent own | Exams/grades/enrollment | Grade tampering and publication tests |
| Parents | Verified guardian access | Parent profile, verification link | Parent-user/student link | Verification/link/list/revoke | No self-link privilege | Identity/consent/status | Principal; designated verifier; Parent own | Identity and child verification | Revocation and unauthorized access tests |
| Assignments | Coursework | Assignment, submission | Class/subject/teacher/student | CRUD/submission/list/grade | Deadline and submission policy | Title, dates, file rules/status | Teacher manage; Student submit own | Classes/enrollment/storage | Deadline, ownership, duplicate tests |
| Notifications | Delivery and preferences | Notification, delivery state | User/role/link/notice | List/read/preference APIs | Only eligible recipient notifications | Recipient, type, status | User own; staff send approved | Notices/user relationships | Recipient isolation tests |
| Student Leaves | Student absence requests | Leave request | Student/class/term/approver | Submit/list/update/cancel/approve | Submitted leaves cannot bypass approval | Dates/reason/status/document | Student own; Teacher/HOD approve if scoped | Enrollment/attendance | Boundary and approval tests |
| Teacher Leaves | Staff leave requests | Leave request | Teacher/department/approver | Submit/list/update/cancel/approve | Approval chain and replacement policy | Dates/reason/status | Teacher own; HOD/Principal approve | HOD/department | Approval and scope tests |
| Fees and Payments | Fee information and transactions | Fee, payment, payer | Student/guardian/term | View/create/adjust/payment as approved | No balance manipulation by ordinary roles | Amount/currency/status/reference | Principal/authorized finance; Student/Parent own/verified | Student/Parent/ledger | Transaction and access tests |
| Reports | Academic/operational summaries | Generated report metadata | Department/class/student/term | Generate/list/export | Scope and export authorization | Filters, period, role scope | Principal/HOD/Teacher/Student/Parent own | Core modules | Scope, export and leak tests |

### Optional

| Module | Purpose | Notes |
|---|---|---|
| System Settings | Institution-level defaults | Requires owner decision on branding, academic calendar, retention, and privacy settings |
| Advanced Notifications | Email/SMS/push delivery | Enterprise delivery features are unnecessary unless the FYP requires them |
| Analytics | Dashboards and forecasting | Optional after core reporting is stable |
| Multi-institution tenancy | Multiple colleges/organizations | Not indicated by the current architecture; significant scope without owner need |

### Requires Owner Decision

- The final FYP module list and priority.
- Whether each attendance, marks, leave, fee, parent, and report workflow is mandatory.
- Grading scales and pass/fail rules.
- Academic term/calendar rules.
- Student permanent deletion versus archive-only retention.
- HOD teacher write permissions.
- Financial access by Parents.
- CR attendance submission and approval.
- MFA, refresh/revocation, and step-up authorization.
- Audit-log and retention requirements.

## 8. Proposed Database Relationships

The following relationships are missing and should be specified only in future approved implementation tasks.

| Relationship | Purpose | Proposed storage |
|---|---|---|
| User-to-student | Own-profile, own-academic access | Student `userId` ObjectId or User `studentProfileId` |
| User-to-teacher | Teacher profile and account access | Teacher `userId` ObjectId |
| Parent-to-user | Parent account | ParentProfile `userId` |
| Parent-to-student | Verified child access | ParentStudentLink with verification/status/dates |
| HOD-to-department | Department scope | HODDepartmentAssignment or department `hodUserId` |
| Teacher-to-department | Staff organizational scope | Assignment or department reference |
| Student-to-department | Department scope | Student department reference |
| Student-to-class | Enrollment | Enrollment collection |
| Teacher-to-class | Assigned teaching scope | TeachingAssignment collection |
| Teacher-to-subject | Assigned subject scope | TeachingAssignment or subject-offering relation |
| Subject-to-department | Catalog scope | Department reference |
| Class-to-department | Department ownership | Department reference |
| Subject-offering-to-term | Prevent cross-term access | ClassSubjectOffering collection |
| CR-to-class | Limited class authority | CRAppointment collection |
| Attendance-to-student/class/session | Record ownership | Attendance records and session references |
| Mark/result-to-student/subject/exam | Academic integrity | Result collection with teacher and approval metadata |
| Notice-to-audience | Targeted communication | Audience entries or department/class references |

No live database relationship, index, or role/permission data is established by this proposal.

## 9. Security Recommendations

### JWT authentication

- Preserve short-lived signed JWT verification.
- Continue loading active users on protected requests.
- Do not trust `role` values supplied inside JWT payloads for authorization; use the current active User role or an approved server-side identity mapping.
- Reject unknown, inactive, or missing users.
- Define the exact JWT claim schema and signing algorithm policy.

### Active role verification

- Authentication should verify an active User.
- Authorization should verify active User status, active Role status, and active Permission status.
- If owner policy defines role status as inactive even without a permission change, enforce it before wildcard or named permissions.

### Permission enforcement

- Keep authentication and permission middleware as a required route-level gate.
- Add resource scope checks after loading the target resource.
- Use explicit permission names with consistent naming.
- Do not allow one role-level wildcard to replace resource-level checks.
- Fail closed for missing relationships or ambiguous scope.

### Password management

- Preserve bcrypt hashing.
- Approve password minimum, complexity, reset, change, account lockout, and initial credential policies.
- Never log or return passwords or tokens.

### Token revocation

- Seven-day JWTs are currently long-lived for a college system.
- A password or account security event may require revocation; owner approval is required before choosing a blacklist, session store, or refresh-token design.
- Account logout should be considered only after the account lifecycle is approved.

### Input validation

- Preserve unknown-field rejection.
- Centralize validation only as part of an approved implementation.
- Validate identifiers, status enums, term/period values, numeric boundaries, dates, relationship IDs, and ownership before database operations.
- Reject malformed object IDs and overly large payloads.

### Sensitive data protection

- Minimize Student and Parent payload fields.
- Do not return password hashes or JWT secrets.
- Mask or omit existence for unauthorized direct-object lookups when required.
- Restrict financial and result exports.

### Error handling

- Use controlled `400`, `401`, `403`, `404`, `409`, `429`, `500`, and `503` responses.
- Do not expose stack traces, database errors, secrets, or credential values.
- Consistency should be improved through an approved shared response helper.

### Audit logging

- Log role changes, permission changes, account status changes, student archive/delete actions, attendance finalization, mark publication, fee adjustment, parent link verification/revocation, and bulk exports.
- Record actor, action, target, timestamp, and approved reason where applicable.
- Do not log passwords, bearer tokens, session secrets, or unnecessary sensitive fields.

### Rate limiting

- Retain login throttling.
- Future deployment should use a shared store for multiple processes.
- Configure proxy trust only for verified infrastructure.
- Sensitive administrative operations may require additional throttling.

### Database relationships

- Do not create relationships or run migrations without an approved design task.
- Use ObjectId references or stable external identifiers consistently.
- Verify live indexes only in an isolated database before adding uniqueness or migration changes.
- Soft-delete academic entities where retention is required.

## 10. Unresolved Decisions

| Decision | Recommended option | Alternative consequences | Owner approval |
|---|---|---|---|
| D-01: Final FYP module scope | Core modules plus approved Important modules; defer Optional modules | Broad scope risks incomplete delivery | Required |
| D-02: Inactive Role behavior | Deny access if Role is inactive | Ignoring Role status can leave stale accounts authorized | Required |
| D-03: Principal wildcard | Prefer explicit grants; wildcard only if approved for Principal bootstrap/admin | Wildcard grants future operations; audit ambiguity | Required |
| D-04: HOD teacher writes | HOD can manage approved academic assignments, not accounts/roles | Full delegation creates account and role risk | Required |
| D-05: Teacher student scope | Assigned classes and subject offerings only | Department-wide access creates unnecessary disclosure | Required |
| D-06: CR attendance | Submit only; Teacher/HOD approval required | Direct CR edits weaken attendance integrity | Required |
| D-07: Student profile updates | Limited self-service fields only | Full editing permits academic/status tampering | Required |
| D-08: Parent finance access | Academic-only until a separate financial decision | Finance access increases privacy and fraud exposure | Required |
| D-09: Parent verification | Institutional/evidence-based verification plus consent/revoke | Self-linking enables unauthorized child access | Required |
| D-10: Student deletion | Archive/soft-deactivate; approved permanent purge separately | Hard delete breaks references or erases evidence | Required |
| D-11: Role management | Principal or approved super-admin only | HOD administration increases privilege escalation risk | Required |
| D-12: Sensitive step-up | Reauthentication/approval for roles, deletion, exports, and financial changes | Existing JWT alone may be insufficient for high-impact actions | Required |
| D-13: Auth account lifecycle | Separate owner decision for registration, reset, MFA, logout/revoke | Unknown scope prevents complete implementation | Required |
| D-14: Isolated database provisioning | Separate test database with explicit identity verification | Live application database writes remain forbidden | Required |

## 11. Recommended Implementation Sequence

1. Obtain owner approval for D-01 through D-14.
2. Approve and version this policy, then update only the relevant specifications and task index.
3. Establish the isolated test database and pre-write database identity guard.
4. Implement Role status and active Permission verification consistently.
5. Implement approved explicit permission names and a complete role-operation matrix.
6. Add database relationships for User-to-student/teacher, department, class, enrollment, teaching assignments, CR appointments, and parent links.
7. Add resource-level authorization helpers for department, class, student, teacher, and parent scope.
8. Add integration tests for positive and negative authorization scenarios.
9. Stabilize existing Student, Teacher, and Subject APIs against the live data model.
10. Implement the owner-approved Core Required academic modules.
11. Implement Important modules only after their dependencies exist.
12. Complete audit logging, operational security, API documentation, and backend completion evidence.
13. Hold frontend implementation until backend completion criteria and owner approval are met.

## 12. Acceptance Criteria

The policy may be approved only when all of the following are true:

- Every approved module has a requirement, specification, task, API contract, test plan, and traceability entry.
- Every role has tested create/view/update/delete/approve/manage behavior.
- Every protected route requires authentication and an explicit operation permission.
- Resource-level authorization denies cross-department, cross-class, and cross-ownership access.
- Inactive Users, Roles, and Permission records cannot authorize access according to owner policy.
- Parent-child links require verified and active status.
- Teacher access is limited to approved assignments.
- CR access is limited to assigned-class submission operations.
- Student access is limited to approved own records.
- Student and academic records use archive/deactivation rather than permanent deletion unless owner policy permits otherwise.
- No role or permission record is changed without separate approved database work.
- Live database integration runs only against a separately verified isolated test database.
- Sensitive actions have approved authorization and audit behavior.
- The proposal is formally approved and replaces draft status through owner-controlled documentation changes.

## Approval Status

**DRAFT — NOT APPROVED BY PROJECT OWNER**

No approval is inferred from this document. No application source code, database record, index, role, permission, environment setting, or package dependency was changed during preparation.
