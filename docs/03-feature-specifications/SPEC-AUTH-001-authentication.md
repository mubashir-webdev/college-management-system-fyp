# Authentication Specification

**Specification ID:** SPEC-AUTH-001<br>
**Feature name:** Login and token authentication<br>
**Version:** 1.1<br>
**Status:** APPROVED; owner-approved lifecycle baseline, implementation details pending<br>
**Requirement IDs:** FR-AUTH-001, FR-AUTH-002, NFR-SEC-001<br>
**Related ADRs:** ADR-001, ADR-002<br>
**Last updated:** 2026-11-25
**Owner approval:** 2026-11-25

## 1. Specification ID
SPEC-AUTH-001.

## 2. Feature name
Login and token authentication.

## 3. Version
1.0.

## 4. Status
APPROVED. This records current observed behavior and the owner-approved lifecycle baseline; technical implementation details remain pending and are not approved merely by this specification status.

## 5. Purpose
Describe current authentication behavior without implying account lifecycle features that are absent.

## 6. Scope
Email/password login and Bearer-token authentication for protected API requests. Password reset, change, logout/session invalidation, mandatory token revocation and revocable refresh tokens are in the approved lifecycle baseline. MFA is optional and deferred.

## 7. Actors and roles
An existing user account holder; no special role is required to attempt public login.

## 8. Preconditions
API has required configuration; the user account exists.

## 9. Postconditions
Successful login returns a JWT and basic non-password user fields. Failure issues no token.

## 10. Functional requirements
`POST /api/auth/login` accepts email and password. Login checks active account status, active role status and bcrypt password comparison. Protected requests verify a JWT, verify revocation/session state and load an active user. Current seven-day lifetime is observed behavior, not an approved long-lived session target.

The approved lifecycle baseline requires password change/reset, logout/session invalidation and token revocation. Refresh tokens are mandatory. Password reset and revocation must invalidate affected sessions according to a server-side MongoDB session/revocation design.

## 11. Business rules
Inactive users cannot log in. Inactive roles deny access even if a Permission document or wildcard would otherwise allow the operation.

Passwords require at least 12 characters and must include uppercase, lowercase, numeric and special characters. Passwords are hashed with bcrypt before storage.

Password reset uses an institutional email delivery mechanism. A reset request creates a short-lived, single-use reset credential. Reset completion requires a valid unexpired credential and the 12-character strong password policy. After password change or reset, affected sessions/tokens are revoked.

Logout invalidates the active session and all corresponding server-side revocation state. The technical storage, refresh rotation, access-token lifetime and reset-link lifetime are implementation decisions captured in TASK-003 open decisions.

## 12. Data requirements
User model stores name, unique email, password hash, role name, status, and timestamps.

## 13. Field definitions
Request fields: `email` string and `password` string. Success response contains token and user ID, name, email, and role; it excludes password.

## 14. Validation rules
Both credential fields must be non-empty strings. Email lookup is trimmed and lowercased. Login is rate-limited per client IP with configurable defaults.

## 15. API requirements
Public `POST /api/auth/login`; protected endpoints use `Authorization: Bearer <JWT>`. Exact response details are in [API_DOCUMENTATION.md](../../backend/docs/API_DOCUMENTATION.md).

## 16. Authorization requirements
Authentication middleware requires valid token and active user. Each protected operation also requires its configured permission as defined in SPEC-IAM-001.

## 17. Error handling
Missing/invalid credentials receive 400/401; inactive login receives 403; rate limit receives 429. Unexpected failures return generic errors.

## 18. Edge cases
Missing account, wrong password, inactive account, malformed token, expired token, invalid JSON, and rate-limited requests.

## 19. Security requirements
Never return or log passwords, tokens, or connection strings. Keep `JWT_SECRET` private. Do not weaken token or permission verification.

## 20. Audit and logging requirements
Current handlers log error identifiers/names, not credential values. Security event retention and audit logging requirements need owner confirmation.

## 21. Dependencies
MongoDB User collection, session/revocation collection, bcryptjs, JWT secret, email reset delivery, bcrypt password validation and permission middleware on protected routes.

## 22. Acceptance criteria
Current implementation returns a token only for valid active credentials and never includes password in the response. The approved lifecycle requires password reset/change, logout, refresh-token renewal, server-side revocation and active-role denial. MFA remains optional and deferred.

Acceptance criteria:

- Valid active credentials return an access token and approved refresh/session state.
- An inactive User cannot log in.
- An inactive Role cannot authorize access.
- Password reset/change is unavailable to unauthenticated users and rejects weak passwords.
- Reset credentials are single-use and expire.
- Logout revokes the active session and refresh state.
- Revoked access/refresh tokens are rejected.
- Password reset/change revokes sessions according to the security-event policy.
- Internal reset, session and JWT values are never returned or logged.
- MFA is not required to access current protected operations.

## 23. Test scenarios
Current mock-based suite covers missing fields, wrong password, successful mock login without password disclosure, and generic unexpected error. Live authentication is not verified.

## 24. Open questions
Resolved by the approved owner baseline:

- Password policy: 12 characters with uppercase, lowercase, numeric and special characters.
- Reset delivery: institutional email.
- Mandatory features: password reset/change, logout/session invalidation and token revocation.
- Refresh tokens: mandatory.
- Revocation storage: MongoDB session/revocation records.
- MFA: optional and deferred.

Pending technical decisions:

- Access-token lifetime and refresh-token lifetime.
- Refresh-token rotation and theft detection behavior.
- Reset-link lifetime and resend/rate-limit rules.
- Session/revocation collection fields and cleanup policy.
- Exact refresh/reset API paths and response contracts.

## 25. Change history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-07 | Recorded observed login contract and lifecycle boundaries. |
| 1.1 | 2026-11-25 | Applied approved password, reset, logout, revocation, refresh-token and optional-MFA baseline; implementation details remain pending. |
