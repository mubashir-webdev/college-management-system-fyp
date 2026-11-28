# TASK-002 Owner Decisions

**Document ID:** DOC-TASK-002-DECISIONS-001
**Version:** 1.2
**Status:** APPROVED — OWNER APPROVED COMPLETE DECISION RECORD
**Related proposal:** [AUTHORIZATION_BASELINE_PROPOSAL.md](AUTHORIZATION_BASELINE_PROPOSAL.md)
**Related task:** TASK-002
**Decision date:** 2026-11-25
**Owner approval date:** 2026-11-25
**Correction date:** 2026-11-28
**Revised baseline approval date:** 2026-11-25
**TASK-002 status:** APPROVED — BASELINE AND DECISION RECORD COMPLETE
**Implementation status:** No implementation authorized

## Purpose

This register records the project owner's exact answers to the blocking decisions identified in the authorization baseline proposal and open-question documents. Individual answers below are owner-confirmed decisions. This document does not itself change source code, database records, indexes, roles, permissions, specifications, or the approval status of existing proposals.

The complete record was owner-approved. D-11 was later corrected after a focused owner clarification. The original proposal is superseded; existing feature specifications remain unchanged until their separate approval workflow.

## Decision Register

| Decision ID | Question | Owner's Exact Answer | Approved Policy | Reason | Impacted Modules | Related Requirements | Status |
|---|---|---|---|---|---|---|---|
| D-01 | Final FYP module scope | "All README modules" and "kud karo jo jo zarorii han wo sab basics use karo" | Include all modules named in the README; implement the necessary basic workflows for those modules. Final scope excludes only features not in the README unless later approved. | The owner intends full README feature coverage and asked for basic necessary implementation where details are not otherwise defined. | Dashboard, users, roles, students, teachers, parents, departments, classes, subjects, enrollments, attendance, exams, results, timetable, assignments, notices, notifications, leaves, fees, reports, settings | FR-PLAT-001, FR-AUTH-001, FR-IAM-001, FR-USR-001, FR-STU-001, FR-TEA-001, FR-SUB-001, FR-ACA-001, FR-OPS-001 | Approved |
| D-02 | Principal wildcard versus explicit permissions | Permanent wildcard | Principal retains permanent `*` wildcard permission. | The owner selected wildcard access for Principal. | Authorization, every protected module, role-permission management | FR-IAM-001, NFR-SEC-002 | Approved |
| D-03 | HOD department scope and write permissions | Full department management | HOD has full management access within the assigned department, subject to resource-scoped checks. | The owner selected full department CRUD and management rather than view-only or account-only access. | Departments, students, teachers, subjects, classes, attendance, results, timetable, reports | FR-IAM-001, FR-ACA-001, FR-STU-001, FR-TEA-001, FR-SUB-001 | Approved |
| D-04 | Teacher access to assigned classes and subjects | Assigned only | Teacher access is restricted to assigned classes and subjects. | This prevents access to unrelated department and cross-class records. | Classes, subjects, enrollments, attendance, assignments, marks/results | FR-IAM-001, FR-ACA-001 | Approved |
| D-05 | CR attendance submission and approval boundaries | Submit only | CR may submit assigned-class attendance only. Teacher or HOD approval/finalization authority is not granted to CR. | Protects final attendance integrity and limits CR privileges. | Attendance, classes, approvals | FR-ACA-001 | Approved |
| D-06 | Student profile update permissions | Limited self-service | Student may update only explicitly approved self-service fields. Academic fields, department, student status, enrollment, and institutional identifiers remain staff-controlled. | Allows basic profile maintenance without allowing academic or identity tampering. | Student profile, validation, user profile APIs | FR-STU-001, FR-STU-002 | Approved |
| D-07 | Parent academic and financial access | Academic and financial | A verified, active Parent link may access approved academic and financial information for the linked child. | The owner selected complete parent access rather than academic-only or no direct access. | Parents, fees, payments, attendance, results, timetable, assignments, notices | FR-OPS-001, FR-ACA-001 | Approved |
| D-08 | Parent-child verification | Institutional verification | Parent-child relationships require institutional/evidence-based verification and approved active link status. | Reduces unauthorized disclosure of another child's records. | Parent profiles, student records, fees, academic records, audit logging | FR-OPS-001 | Approved |
| D-09 | Student deletion versus archive/soft-deactivation | Archive and soft-deactivate | Student records are archived or soft-deactivated by default. Permanent deletion requires a separate future owner-approved process and retention policy. | Preserves academic, attendance, fee, and historical records and reduces broken references. | Students, enrollments, attendance, results, fees, reports | FR-STU-002 | Approved |
| D-10 | Role and permission management authority | Principal and HOD | Principal and HOD may manage role and permission administration according to the approved backend policy. | The owner authorized both roles rather than limiting this function to Principal or a separate super-admin. | Users, roles, permissions, audit logging, administrative APIs | FR-USR-001, FR-IAM-001 | Approved |
| D-11 | Account lifecycle | Password reset, logout and token revocation are mandatory; MFA is optional. | Password reset/change, logout/session invalidation and token revocation are required. MFA remains optional and not mandatory. | The owner clarified that token revocation was intended to be mandatory and MFA optional. | Authentication, password management, sessions, token revocation, user APIs | FR-AUTH-001, FR-AUTH-002 | Approved |
| D-12 | Isolated MongoDB integration-test database | Provision and verify `college_management_test` | Use only the separately provisioned and verified `college_management_test` database for integration writes. Do not use `college_management` or another database for test writes. | The owner selected isolated database verification to protect existing application data and confirmed the exact test database name. | Database configuration, test setup, integration tests, migrations | AC-DB-001, NFR-REL-002 | Approved |
| D-13 | Inactive Role policy | Deny inactive roles | If a Role is inactive, deny access even if a Permission record or wildcard could otherwise authorize the operation. | Prevents deactivated roles from retaining stale authorization. | Authentication, role middleware, permission middleware, active-user checks | FR-IAM-001, NFR-SEC-002 | Approved |

## Summary of Approved Policies

1. All README-listed modules are in scope for the FYP, with basic necessary implementations rather than an explicitly approved enterprise-level variant.
2. Principal has permanent wildcard `*` permission.
3. HOD has full management access within the assigned department.
4. Teacher access is limited to assigned classes and subjects.
5. CR may submit attendance but cannot final-approve or directly finalize it.
6. Student profile updates are limited to approved self-service fields.
7. Parent access includes academic and financial information for a verified linked child.
8. Parent-child links require institutional verification.
9. Students are soft-deactivated or archived; permanent deletion is not the default.
10. Principal and HOD may manage roles and permissions under an implementation that still requires approved, auditable API policy.
11. Password reset/change, logout/session invalidation and token revocation are required.
12. MFA is optional and is not mandatory.
13. Integration writes use only `college_management_test`; no alternative database is permitted.
14. Inactive roles deny access.

## Database Design Impact

The approved policy requires future design work for:

- Department-to-HOD assignments.
- HOD and role-management relationships.
- Teacher-to-class and teacher-to-subject assignments.
- Student enrollments and class memberships.
- CR appointments.
- Attendance submission and final-approval states.
- Parent profiles and verified active parent-student links.
- Student archive and retention metadata.
- Student, teacher, and HOD profile self-service versus staff-controlled fields.
- Role and permission administration audit records.

No database models or collections were changed while recording these decisions.

## Security Impact

- Principal wildcard access remains a broad access policy and requires explicit monitoring and sensitive-action controls.
- HOD write authority requires strong department-scope enforcement.
- Teacher and CR access requires resource-level checks beyond role permissions.
- Parent access requires robust verification, revocation, and child-link checks.
- Student academic fields must remain protected from self-service updates.
- Role and permission changes require restricted APIs and audit logging.
- Inactive Role documents must be checked by authorization middleware.
- Password reset, logout, account lifecycle, and audit controls remain implementation tasks.

## Backend API Impact

Future approved specifications will need to cover:

- HOD department management APIs.
- Teacher assigned-class APIs.
- CR attendance submission APIs.
- Student-limited profile update APIs.
- Parent academic and financial APIs.
- Parent verification and revocation APIs.
- Student archive/deactivation APIs.
- Role and permission management APIs.
- Password reset/change, logout and token revocation APIs.
- Active-role authorization checks.
- Integration-test database configuration for the isolated `college_management_test` environment.

## Open Items for Final Owner Review

The owner should confirm whether this complete record accurately reflects the answers given.

The following items remain not selected and require separate approval only if the final implementation scope changes:

- MFA implementation details.
- Exact MFA technology and enrollment policy, if owner decides to enable it.
- Refresh-token session design.
- Permanent student deletion process.
- Exact self-service student fields.
- Exact role-permission grant names beyond Principal wildcard and broad role authority.
- Exact HOD department-management fields and exceptions.
- Exact Parent financial sub-actions such as view versus payment initiation.

## Next Step

The complete record is approved and D-11 is corrected. The revised authorization baseline is also approved. Existing feature specifications, source code, database state and task implementation remain unchanged until their separate approval and implementation workflow.

## Final Approval Status

**APPROVED — OWNER APPROVED COMPLETE DECISION RECORD**

## Correction History

| Version | Date | Correction | Owner confirmation |
|---|---|---|---|
| 1.0 | 2026-11-25 | Recorded D-11 with the answer "Password reset and logout" and incorrectly summarized token revocation as not included. | Original complete-record approval did not resolve this inconsistency. |
| 1.1 | 2026-11-25 | Corrected D-11 to require password reset/change, logout/session invalidation and token revocation, with MFA optional. | Owner answered: "Yes, all three mandatory" to the focused account-lifecycle question. |
| 1.2 | 2026-11-28 | Clarified D-12 to require the exact isolated integration-test database name `college_management_test`; no alternative test database is permitted. | Owner-directed clarification recorded; application database remains `college_management`. |
