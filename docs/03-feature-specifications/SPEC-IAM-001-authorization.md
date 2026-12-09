# Authorization Specification

**Specification ID:** SPEC-IAM-001<br>
**Feature name:** Role permission checks<br>
**Version:** 1.2<br>
**Status:** APPROVED; canonical permission matrix approved, explicit route/grant mapping and module details remain separate<br>
**Requirement IDs:** FR-IAM-001, NFR-SEC-002<br>
**Related ADRs:** ADR-001, ADR-002<br>
**Last updated:** 2026-11-30
**Owner approval:** 2026-11-25

## 1. Specification ID
SPEC-IAM-001.

## 2. Feature name
Role permission checks.

## 3. Version
1.1.

## 4. Status
APPROVED. The owner-approved role and resource policy and canonical granular permission-matrix direction are recorded; explicit route/grant mapping and module-specific implementation details remain separate task specifications.

## 5. Purpose
Record current authorization behavior and make its limits explicit.

## 6. Scope
Active permission-document checks on protected routes, with resource-level authorization for department, class, assignment and ownership boundaries. User/role/permission administration is not yet implemented.

## 7. Actors and roles
Authenticated users whose role name is associated with a permission record.

## 8. Preconditions
Valid JWT, active user, route-specific permission record.

## 9. Postconditions
The request proceeds only when permission matches or the permission list contains `*`; otherwise it is denied.

## 10. Functional requirements
Middleware looks up an active permission record for the user's role and checks the required permission. `GET /api/test/protected` is a protected diagnostic route requiring `own_profile.view`.

## 11. Business rules
Principal has permanent `*` wildcard permission. Inactive Role, inactive User and inactive Permission statuses deny access.

HOD has full management within assigned departments and may manage department user role assignments, approved department permissions, active/inactive status and audited password reset for department users. HOD may not infer global role or permission authority.

Teacher access is restricted to assigned classes and assigned subjects. CR may submit attendance only for an active assigned class and may not finalize it. Student self-service is limited to phone, email, avatar/photo and approved preferences. Academic and identity fields remain staff-controlled.

Verified, active, non-revoked Parent-child links may read the linked child's academic and financial records. Parent read access does not include financial modification.

Student profiles and academic records use archive/soft-deactivation rather than default permanent deletion.

## 12. Data requirements
Permission records contain a role name, string permission array, active/inactive status, and timestamps. Role records independently contain a status.

## 13. Field definitions
Current access attributes are `user.role`, `permission.role`, `permission.permissions[]`, and `permission.status`.

## 14. Validation rules
Permission identifiers are case-sensitive string comparisons unless a later approved implementation defines normalization. A missing permission record or missing required permission denies access.

The owner-approved canonical permission matrix uses the proposed blueprint's granular action names. Existing route names do not constitute approved grants and must not be inserted into live Permission documents without explicit route/grant mapping in an approved implementation task.

Missing HOD department assignments, Teacher assignments, Student ownership links, CR appointments or Parent verification links must fail closed.

## 15. API requirements
Every protected route shall declare a specific operation permission and, where applicable, the resource scope to verify.

The canonical granular examples include `module.view`, `module.create`, `module.update`, `module.delete`, `module.manage`, `attendance.submit`, `attendance.approve`, `attendance.finalize`, `marks.submit`, `marks.approve`, `results.publish`, `leave.approve`, `parent_link.verify` and `parent_link.revoke`. The owner approved the proposed blueprint matrix; each implementation task must still map exact operations and verify route grants without treating the proposals as an existing grant list.

## 16. Authorization requirements
Preserve JWT and permission checks. Add resource-level authorization for department, class, student, teacher-assignment and Parent-child boundaries.

HOD cross-department access is denied. Teacher cross-class/cross-subject access is denied. CR may not modify final attendance or records outside its assigned class. Student cross-student access is denied. Parent access requires an institution-verified active link.

Role and permission changes by Principal or HOD require protected routes and an audit trail. HOD role administration remains department-scoped.

## 17. Error handling
Missing authentication is 401. Missing/insufficient operation permission or resource scope is 403. Middleware lookup/configuration failures return 500 without stack or secret data.

## 18. Edge cases
Inactive user, inactive/missing permission record, inactive Role, empty permission array, wildcard, unknown role, and resource outside a user's organizational scope.

## 19. Security requirements
Do not bypass checks, grant permissions to satisfy tests, or broaden access without approval. Define resource-level authorization before adding sensitive endpoints.

## 20. Audit and logging requirements
Current middleware logs permission check failures by error name. Audit-log coverage, sensitive-event retention, and denied-request telemetry are not specified.

## 21. Dependencies
Approved role catalogue and permission matrix; stable identity/resource relationships; isolated test users and data.

## 22. Acceptance criteria
Each protected operation denies unauthenticated and insufficiently authorized users and allows only approved grants. Full role-operation and resource-scope matrix is not yet available.

## 23. Test scenarios
Current tests cover representative missing/invalid token, allowed/denied permission, and middleware error paths using stubs. A full live role matrix is outstanding.

## 24. Open questions
Resolved owner policy:

- Principal permanent wildcard.
- HOD full department management.
- HOD department role/permission management.
- Teacher assigned-class/assigned-subject access.
- CR submit-only attendance.
- Student limited self-service.
- Parent academic and read-only financial access.
- Institutional Parent-child verification.
- Inactive Role denial.
- Student archive/soft-deactivation.

Owner-approved implementation details:

- The proposed blueprint granular permission-name matrix is canonical, with explicit route mapping in implementation tasks.
- HOD may manage department role assignments, active/inactive status and audited password reset; global and Principal accounts remain outside HOD scope.

Remaining module-specific implementation details:

- HOD/Teacher/CR assignment collection names and fields.
- Exact Parent financial read endpoints.
- Audit-retention implementation details and denied-request logging configuration.

## 25. Change history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-07 | Recorded implementation behavior and unresolved authorization policy. |
| 1.1 | 2026-11-25 | Applied approved role, resource scope, wildcard, inactive-role and owner-defined policy baseline. |
| 1.2 | 2026-11-30 | Recorded approved canonical permission matrix status and HOD department account lifecycle. |
