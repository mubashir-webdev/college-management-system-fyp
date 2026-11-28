# Revised Authorization Baseline Proposal

**Document ID:** DOC-AUTH-BASELINE-REVISED-001  
**Version:** 1.0  
**Status:** APPROVED — OWNER APPROVED  
**Decision source:** [TASK-002-OWNER-DECISIONS.md](TASK-002-OWNER-DECISIONS.md)  
**Previous proposal:** [AUTHORIZATION_BASELINE_PROPOSAL.md](AUTHORIZATION_BASELINE_PROPOSAL.md)  
**Decision date:** 2026-11-25  
**Owner approval date:** 2026-11-25  
**Implementation status:** No implementation authorized

## 1. Executive Summary

This document reconciles the owner-approved decisions from TASK-002 with the existing authorization proposal. It is a proposed revised baseline only. It does not replace or approve existing specifications and does not authorize source-code or database changes.

The owner has approved full README module scope, college-wide Principal wildcard access, full HOD department management, assigned-only Teacher access, submit-only CR attendance, limited Student self-service profile updates, academic and financial Parent access, institutional Parent-child verification, Student archive/soft-deactivation, Principal and HOD role/permission administration, password reset/change, logout/session invalidation, token revocation, inactive-Role denial, and isolated database integration testing.

MFA is optional, not mandatory.

## 2. Approved Decisions vs Technical Recommendations

### 2.1 Owner-approved decisions

| Area | Approved owner policy |
|---|---|
| FYP scope | All modules named in the README are in scope; necessary basic workflows may be implemented rather than enterprise variants. |
| Principal | Permanent wildcard `*` permission is approved. |
| HOD | Full management is approved within the HOD's assigned department. |
| Teacher | Access is restricted to assigned classes and assigned subjects. |
| CR | Attendance submission is approved only; final edit/approval remains with Teacher or HOD. |
| Student | Limited self-service profile updates are approved. Academic, identity and institutional fields remain staff-controlled. |
| Parent | Verified, active child links may access approved academic and financial information. |
| Parent verification | Institutional/evidence-based verification is required. |
| Student retention | Archive/soft-deactivate; permanent deletion requires a separate approved process. |
| Role administration | Principal and HOD may manage roles and permissions under an auditable backend policy. |
| Account lifecycle | Password reset/change, logout/session invalidation and token revocation are mandatory. MFA is optional. |
| Integration testing | Use only the separately provisioned and verified `college_management_test` MongoDB database for integration writes; no alternative or application-database fallback is permitted. |
| Inactive roles | An inactive Role must deny access. |

### 2.2 Technical implementation recommendations

The following items are secure implementation recommendations, not additional owner permissions:

- Enforce authorization at both operation and resource scope levels.
- Fail closed when an ownership or assignment relationship is missing.
- Load HOD department assignments and verify resource department IDs.
- Load Teacher assignments and verify exact class/subject ownership.
- Verify CR active appointment and assigned class before attendance submission.
- Verify Student-to-User linkage for own-record APIs.
- Verify active, approved, and non-expired Parent-child links.
- Separate Student academic fields from self-service fields.
- Require audit logging for role/permission changes and sensitive academic or financial actions.
- Use short-lived JWTs and server-side session/token state for mandatory revocation.
- Keep the 7-day JWT observed today only until an approved revocation implementation replaces or limits it.
- Keep MFA optional unless a later owner decision approves mandatory enrollment.

## 3. Revised Authorization Matrix

### 3.1 Principal

- **College-wide:** Allowed for approved modules.
- **Wildcard:** Permanent `*` permission is approved.
- **Resource scope:** College-wide, no department-only restriction.
- **Sensitive operations:** Technical recommendation: reauthentication or approval workflow for role, permission, bulk deletion/export and financial changes.
- **Create/view/update/delete/approve/manage:** Allowed according to the approved module scope.

### 3.2 HOD

- **Department scope:** Full create, view, update, delete/deactivate, approve and manage access within assigned department.
- **Departments/teachers/students/subjects/classes:** Allowed for department-assigned resources.
- **Account and role actions:** Principal and HOD may manage roles and permissions, but exact role-management fields and whether HOD may manage all user account lifecycle operations remain implementation-policy details.
- **Cross-department access:** Denied.
- **Required relationship:** active HOD-to-department assignment.
- **Failure behavior:** `403` for known out-of-scope resources; `404` where existence masking is required.

### 3.3 Teacher

- **Scope:** Assigned classes and assigned subjects only.
- **Attendance:** create/update submitted attendance for assigned classes according to the approved workflow.
- **Assignments:** manage assigned-class assignments.
- **Marks/results:** create/update assigned subject/class marks; final publish/approval requires an approved HOD/Principal workflow unless later specified.
- **All student access:** denied outside assigned enrollments.
- **Cross-class/cross-subject access:** denied.

### 3.4 CR

- **Scope:** active CR appointment and assigned class only.
- **Attendance:** submit only.
- **Final attendance:** denied.
- **Marks/results/profiles/fees:** denied.
- **Notices:** implementation may allow only approved class-notice operations, but no additional permission is silently granted.

### 3.5 Student

- **Own profile:** view allowed.
- **Self-service updates:** only explicitly approved safe fields such as approved contact/preference fields.
- **Academic fields:** denied; staff-only.
- **Own attendance/results/timetable/assignments/fees:** view allowed according to module scope.
- **Leaves:** submit and view own leave records.
- **Cross-student access:** denied.

### 3.6 Parent

- **Academic access:** view verified child's profile, attendance, results, timetable and assignments.
- **Financial access:** view approved child financial and payment information.
- **Direct modification:** no academic or financial modification unless a separate owner-approved permission is specified.
- **Verification:** institution/evidence verification, consent, active status and revocation required.
- **Unlinked/unverified children:** denied.

## 4. Account Lifecycle Baseline

### Mandatory

1. Password reset/change:
   - secure reset/request and reset-completion flow;
   - password policy;
   - no password or reset token exposure;
   - audit event for password changes/resets.
2. Logout/session invalidation:
   - client logout endpoint or session invalidation behavior;
   - no continued use after an approved logout event according to the chosen revocation design.
3. Token revocation:
   - server-side ability to invalidate a current session/token after logout, password reset/change or account security action;
   - protected requests must verify revocation state.

### Optional

- MFA is optional. It must not be described as mandatory until the owner later approves it.
- Refresh-token architecture remains a technical implementation recommendation/detail and may be selected within an approved implementation task.

## 5. Resource-Level Access Requirements

| Role | Required relationships | Required check | Allowed | Denied |
|---|---|---|---|---|
| HOD | HOD-department assignment, resource department references | Department of requested resource equals active HOD department | Department CRUD and approved academic operations | Other departments |
| Teacher | Teacher-user, teacher-class, teacher-subject, enrollment | Exact class and subject assignment | Assigned class/subject academic operations | Unassigned students/classes/subjects |
| CR | CR-user/student, active CR-class appointment | Active CR appointment and assigned class membership | Submit assigned-class attendance | Final attendance edit, marks, profiles, fees |
| Student | User-student link, enrollment | Target student ID equals linked student | Own records and approved self-service fields | Other students and academic fields |
| Parent | Parent-user, institution-verified parent-student link | Active, consented, non-revoked link | Linked child academic and financial records | Unverified/unlinked unrelated records |

Expected authorization failures should use `403` for authenticated out-of-scope access and `404` only when existence masking is the approved privacy behavior.

## 6. Existing Architecture Updates Required

### Authentication middleware

- Preserve active User verification.
- Verify revocation state after JWT verification.
- Continue loading the current active account rather than trusting role claims only.
- Password reset/change must invalidate or revoke approved session/token state.

### Permission middleware

- Continue operation-level permission checks.
- Add active Role lookup/status verification.
- Respect Principal wildcard.
- Verify active Permission status.
- Do not allow wildcard or role permission to replace resource checks.

### Resource authorization

- A new reusable scope helper/service may be used only in an approved implementation task.
- It must fail closed for missing or ambiguous assignments.
- List endpoints must filter before serialization.
- Direct-object endpoints must verify resource ownership before mutation or response.

### Controllers and routes

- Existing Student, Teacher and Subject routes remain candidate patterns, but future protected routes must declare operation permissions and resource scope.
- HOD department APIs, Teacher assignment APIs, CR attendance, Parent links, and account lifecycle APIs require explicit specifications.
- Student permanent DELETE behavior must remain absent unless separately approved.

## 7. Proposed Database Relationships

Required future relationships include:

- User-to-student.
- User-to-teacher.
- Parent profile-to-user.
- Parent-student verified link.
- HOD-department assignment.
- Department references for students, teachers, subjects and classes.
- Student enrollment to class and term.
- Teacher-to-class and Teacher-to-subject assignments.
- CR-to-class appointment.
- Attendance session, submission and finalization state.
- Exam, subject-offering, result and marks relationships.
- Student archive status and retention metadata.
- Session/revocation data or equivalent token-revocation records.
- Role/permission change audit metadata.

No database relationship or collection changes are authorized by this document.

## 8. Proposed API Baseline

Required future API families:

- Password reset/change and logout.
- Token revocation and active-session invalidation.
- Inactive-Role-aware authentication/authorization.
- HOD department-management APIs.
- Teacher assigned-class/subject APIs.
- CR assigned-class attendance submission.
- Student limited profile update and own-record APIs.
- Institutional Parent verification/link/revoke APIs.
- Parent academic and financial own-child APIs.
- Student archive/soft-deactivation APIs.
- Role and Permission management APIs for Principal and HOD.
- Department, class, enrollment and teaching-assignment APIs.
- Integration-test endpoints only if an approved test plan requires them.

The exact permission strings and request/response contracts must be specified before implementation.

## 9. Required Specification Updates

The following documents should be updated after final baseline approval:

1. `SPEC-AUTH-001-authentication.md`
   - password reset/change;
   - logout;
   - mandatory token revocation;
   - optional MFA.
2. `SPEC-IAM-001-authorization.md`
   - Principal wildcard;
   - inactive Role denial;
   - Principal/HOD role and permission management;
   - resource-level scope.
3. `SPEC-STU-001-students.md`
   - limited Student self-service fields;
   - archive/soft-deactivation.
4. `SPEC-TEA-001-teachers.md`
   - assigned-only scope.
5. `SPEC-SUB-001-subjects.md`
   - department/class/teacher relationships as future academic scope.
6. New specifications are required for:
   - departments/classes/enrollment;
   - attendance approval;
   - parents and parent-child verification;
   - account lifecycle;
   - role and permission administration;
   - fees and Parent access.
7. `TRACEABILITY_MATRIX.md`
   - owner decisions, specifications, APIs, relationships and tests.
8. `TASK_INDEX.md`
   - approved implementation tasks after formal baseline approval.

## 10. Testing Baseline

Future verification must include:

- Password reset/change positive, invalid, expired and used-token cases.
- Logout revocation and post-logout token rejection.
- Security-action token revocation.
- Inactive Role denial.
- Principal wildcard behavior.
- Principal and HOD role/permission administration authorization.
- HOD cross-department denial.
- Teacher cross-class/cross-subject denial.
- CR attendance submit acceptance and finalization denial.
- Student cross-student denial and limited profile update validation.
- Parent verified-child acceptance and unverified/revoked-link denial.
- Student soft-deactivation and archive behavior.
- Live integration tests only on the separately verified isolated database.

Mocked tests prove handler behavior only; they do not satisfy database or relationship acceptance.

## 11. Remaining Unresolved Questions

- Exact password policy and reset delivery mechanism.
- Exact token/session revocation storage and maximum lifetime.
- Whether refresh tokens are needed.
- Whether MFA will be enabled later and which Principal/staff roles require it.
- Exact self-service Student fields.
- Exact HOD role/permission management boundaries.
- Exact HOD department CRUD fields and account-management exceptions.
- Permanent Student deletion retention process and future approval authority.
- Exact Parent financial sub-actions, especially payment initiation versus read-only balance/payment history.
- Exact role-permission names and grant matrix.
- Exact academic term, grading and attendance approval rules.

## 12. Recommended Next Development Task

After owner approval of this revised baseline, the recommended next task is:

**TASK-003 — Finalize Authentication and Authorization Specifications**

It should update only approved specifications and traceability, and define:

- password reset/change;
- logout;
- token revocation;
- active Role and Permission checks;
- operation permission names;
- resource-scope relationships;
- test and acceptance criteria.

No implementation should start until specifications and a task with owner approval exist.

## 13. Final Review Status

**APPROVED — OWNER APPROVED**

The 13 owner decisions are now consistently represented, including mandatory password reset/change, logout/session invalidation and token revocation. MFA is optional.
