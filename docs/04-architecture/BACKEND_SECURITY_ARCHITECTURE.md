# Backend Security Architecture

**Document ID:** DOC-SEC-BE-001
**Version:** 1.0
**Status:** PROPOSED — NOT IMPLEMENTED
**Date:** 2026-11-28
**Authority:** Owner decisions D-02 through D-13 and approved SPEC-AUTH-001/SPEC-IAM-001

This document separates approved policy from implementation recommendations and unresolved technical decisions. It does not authorize code or configuration changes.

## 1. Approved Security Policy

- Passwords use at least 12 characters with uppercase, lowercase, numeric and special characters.
- Password reset/change, logout/session invalidation, token revocation and refresh tokens are mandatory.
- Reset delivery uses institutional email; reset credentials are single-use and time-limited.
- Session/revocation state is MongoDB-backed.
- MFA is deferred and not mandatory.
- Principal retains permanent wildcard `*`.
- Inactive User, Role or Permission denies access.
- HOD has full department-scoped management, including department role/permission assignment administration.
- Teacher is restricted to assigned classes and subjects.
- CR can submit assigned-class attendance but cannot finalize it.
- Student self-service fields: phone, email, avatar/photo and approved preferences; academic/identity fields are staff-controlled.
- Parent access is limited to institutionally verified linked children and is read-only for academic and financial data.
- Student records are archived/soft-deactivated; permanent deletion requires separate approval.

## 2. Existing Security State: Verified

| Control | Current behavior | Classification |
|---|---|---|
| Password hashing | Login compares bcryptjs hashes; initial principal script hashes password | Implemented; reset/change lifecycle not implemented |
| Password policy | User model has minimum length 6; bootstrap script uses 12-character minimum; complexity is not enforced | Inconsistent/partial |
| Login | Email/password, active User check, bcrypt comparison, seven-day JWT | Implemented; database behavior not live-verified here |
| JWT auth | Bearer JWT verified; User is reloaded and active status checked | Implemented; no revocation check |
| Role status | Role model exists but is not checked in middleware | Missing against approved requirement |
| Permission | Active Permission record looked up by User role; exact permission or `*` accepted | Implemented role-level only |
| Resource ownership | No department/class/profile/parent link checks | Missing |
| Rate limiting | Login uses in-memory per-process limiter, defaults 10 attempts / 15 minutes | Implemented; distributed deployment not covered |
| CORS | Exact allowlist; local defaults outside production and no cross-origin browser origins by default in production | Implemented; production domain not verified |
| Request size | JSON body capped at 100 KB | Implemented |
| Error responses | Generic 500 and parser errors; response envelope varies by endpoint | Partial |
| Audit logging | Error-name/message logging exists; no durable security audit model | Missing |
| Secrets | `backend/.env` is tracked; contents were not inspected | High-risk; remediation owner process pending |

## 3. Target Trust Boundaries

1. **Client to API:** Treat every body, path, query, header and uploaded object as untrusted.
2. **Access token to identity:** Verify signature, algorithm, issuer/audience if configured, expiry and session/revocation state; reload current active User and Role.
3. **Operation permission:** Require the route's named permission; Principal wildcard remains owner-approved.
4. **Resource scope:** Independently verify department, class, assignment, own-profile or verified-child relationship.
5. **Database:** Use least-privilege app credentials and never use the application DB for write tests.
6. **External email/storage:** Do not trust delivery callbacks or stored object references without verification.

## 4. Authentication Blueprint

### Login

- Normalize email consistently and use a generic invalid-credential response.
- Enforce active User and active Role checks before issuing session credentials.
- Verify bcrypt password and approved password policy for newly set passwords.
- Create server-side Session with random session identifier and hashed refresh token.
- Issue an access JWT with the owner-approved 15-minute lifetime.
- Do not place secrets, password hashes or private profile fields in token claims.

### Password reset/change

- Request endpoint returns the same generic response whether the account exists.
- Generate cryptographically random reset token, store only a hash, enforce single-use and the owner-approved 15-minute expiry.
- Deliver through approved institutional email; rate-limit reset requests and limit reset-token validation attempts.
- Enforce the approved limits of 5 reset requests/hour and 10 validation attempts/hour; purge reset credential data after 24 hours.
- On reset/change, update bcrypt hash, invalidate reset tokens, revoke active sessions as required, audit event.
- Never log or return the reset token, including in error responses.
- Numeric expiry and rate limits are owner-approved; documenting them does not authorize implementation.

### Refresh and logout

- Refresh tokens are mandatory and revocable server-side.
- Owner-approved policy: refresh token lifetime is 7 days; rotate on every use, and revoke the session family on reuse. Use an HttpOnly, Secure cookie and require CSRF protection.
- Logout revokes the active session and related refresh credentials.
- A password change revokes all access and refresh sessions, including the current session.
- Retain revoked-session records for 30 days and security audit events for 365 days.
- Access JWT revocation should be enforceable immediately; exact mechanism (session ID claim plus database lookup, token version, or denylist) remains to be finalized.
- Password reset/change, inactive account/role and security events revoke affected sessions.

### MFA

- Deferred; not part of initial mandatory authentication flow.
- Do not add MFA enrollment, secret or recovery-code fields until a separate owner decision.

## 5. Authorization Blueprint

Every protected request:

1. Authenticate a non-expired JWT.
2. Check server-side session/revocation state.
3. Reload active User and active Role.
4. Check active Permission and exact operation permission, allowing Principal `*`.
5. Apply resource-level check for the specific record or filtered list.
6. Fail closed if a required assignment/link is absent or ambiguous.
7. Audit sensitive mutation/approval/export.

### Role scope

| Role | Scope enforcement |
|---|---|
| Principal | College-wide; permanent wildcard is approved; sensitive action audit still required |
| HOD | Match active HOD department assignment to resource department; deny other departments |
| Teacher | Match active Teacher assignment for exact class, subject and term |
| CR | Match active CR appointment and class; attendance submit only |
| Student | Match authenticated User to one Student profile; own data only |
| Parent | Match institution-verified, active, unrevoked ParentStudentLink to exact Student |

HOD role/permission administration is department-scoped. It must not grant global privileges or modify Principal authority.

## 6. Sensitive-Action Controls

Always audit at minimum:

- role and permission changes;
- User activation/deactivation and account recovery;
- parent link verification/revocation;
- attendance submission, approval, finalization and correction;
- result/mark submission, approval, publication and correction;
- fee/payment adjustments and reversals;
- archive/deactivation and any approved permanent purge;
- bulk report/export and setting changes.

Audit record should capture actor, action, target, timestamp, outcome, scope and correlation ID. It must not store passwords, access tokens, refresh tokens, reset tokens or unnecessary sensitive payloads.

Step-up authentication/two-person approval for high-impact actions is recommended but remains pending owner decision.

## 7. Input and Data Protection

- Allowlist writable fields; reject unknown fields.
- Validate ObjectId/string ID format, enum, status transition, numeric ranges, date order and relationship existence.
- Never accept client-set role, permission, ownership, approval actor, status or archive metadata unless the specific API contract permits it.
- Use DTO/response allowlists; do not serialize raw Mongoose documents for sensitive models.
- Restrict parent payloads to approved academic and financial read fields.
- Keep financial writes out of Parent APIs.
- Store file references and metadata only; storage design remains pending.

## 8. Network and Operational Controls

- Keep exact-origin CORS; CORS is not authentication.
- Retain login rate limit; reset and refresh endpoints need separate throttles.
- In multi-process deployment, use shared rate-limit/session state.
- Configure proxy trust only for known infrastructure.
- Require HTTPS in deployment; do not infer a production host.
- Keep readiness truthful to DB state; avoid exposing URI, host credentials or sensitive topology.
- Use structured safe logs with correlation IDs and redaction.
- Production monitoring, backup, restore, incident handling and retention policy require operational approval.

## 9. Error Contract

Proposed public codes:

- `401 AUTHENTICATION_REQUIRED`, `TOKEN_INVALID`, `SESSION_REVOKED`.
- `403 PERMISSION_DENIED`, `RESOURCE_SCOPE_DENIED`, `ACCOUNT_INACTIVE`.
- `404 RESOURCE_NOT_FOUND` where concealment policy requires it.
- `400 VALIDATION_ERROR`.
- `409 CONFLICT`.
- `429 RATE_LIMITED`.
- `500 INTERNAL_ERROR` without internals.

Externally, out-of-scope resources should not be distinguishable from missing records when the approved privacy model requires concealment.

## 10. Test Requirements

- Password: 11/12 characters, complexity, hash not raw, no secret output.
- Reset: generic response, request rate limiting, validation-attempt limits, expiry, single-use, replay, token/log redaction and session revoke.
- Refresh: valid/expired/revoked, rotation, reuse detection and session-family revocation.
- Logout: immediate protected-route rejection according to chosen access-token revocation design.
- User/Role/Permission inactive denial, including Principal wildcard precedence.
- Every role's positive and cross-scope negative tests.
- HOD department isolation; Teacher class/subject isolation; CR cannot finalize; Student cross-profile denial; Parent unverified/revoked-child denial and financial read-only.
- Sensitive audit events created without storing secrets.
- Integration writes only against verified `college_management_test`.

## 11. Owner-Approved Security Decisions and Remaining Design Work

The owner approved access-token lifetime (15 minutes), refresh-token lifetime (7 days), refresh rotation on every use with session-family revocation on reuse, a 15-minute reset credential with 5 reset requests/hour and 10 validation attempts/hour, all-session revocation after password change, HttpOnly Secure refresh cookies with CSRF protection, the HOD department account lifecycle, the canonical granular permission matrix, and retention periods of 30 days for revoked sessions, 24 hours for reset credential data, and 365 days for security audit events. Attendance policy and API compatibility are also recorded in [TASK-003-OPEN-DECISIONS.md](../12-project-reports/TASK-003-OPEN-DECISIONS.md).

Implementation details remain for separate approved tasks: session/reset schema and cleanup mechanics, CSRF mechanism/configuration, route-to-permission/grant mapping, audit-event schemas, and module-specific workflow specifications. These are implementation/design tasks, not unresolved owner choices for the values listed above.

