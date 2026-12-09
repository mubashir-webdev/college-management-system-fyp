# Authentication Specification

**Specification ID:** SPEC-AUTH-001<br>
**Feature name:** Login and token authentication<br>
**Version:** 1.3<br>
**Status:** APPROVED; owner-approved lifecycle baseline, implementation details pending<br>
**Requirement IDs:** FR-AUTH-001, FR-AUTH-002, NFR-SEC-001<br>
**Related ADRs:** ADR-001, ADR-002<br>
**Last updated:** 2026-11-30
**Owner approval:** 2026-11-25
**Amendment authorization:** TASK-006 owner instruction, 2026-11-28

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
`POST /api/auth/login` accepts email and password. Login checks active account status, active role status and bcrypt password comparison. Protected requests verify a JWT, verify revocation/session state and load an active user. The current implementation's seven-day JWT lifetime is observed behavior; the approved target access-token lifetime is 15 minutes.

The approved lifecycle baseline requires password change/reset, logout/session invalidation and token revocation. Refresh tokens are mandatory. Password reset and revocation must invalidate affected sessions according to a server-side MongoDB session/revocation design.

## 11. Business rules
Inactive users cannot log in. Inactive roles deny access even if a Permission document or wildcard would otherwise allow the operation.

Passwords require at least 12 characters and must include uppercase, lowercase, numeric and special characters. Passwords are hashed with bcrypt before storage.

Password reset uses an institutional email delivery mechanism. A reset request creates a short-lived, single-use reset credential. Reset completion requires a valid unexpired credential and the 12-character strong password policy. After password change or reset, affected sessions/tokens are revoked.

Logout invalidates the active session and all corresponding server-side revocation state. Access tokens expire after 15 minutes and refresh tokens after 7 days. Refresh tokens rotate on every use; reuse revokes the affected session family. A successful password change revokes all access and refresh sessions, including the current session.

Revoked-session records are retained for 30 days. Reset credential data is purged after 24 hours. Security audit events are retained for 365 days.

## 12. Data requirements
User model stores name, unique email, password hash, role name, status, and timestamps.

## 13. Field definitions
Request fields: `email` string and `password` string. Success response contains token and user ID, name, email, and role; it excludes password.

## 14. Validation rules
Both credential fields must be non-empty strings. Email lookup is trimmed and lowercased. Login is rate-limited per client IP with configurable defaults.

Password-reset requests must return the same public response whether or not the submitted email belongs to an account. Enforce 5 reset requests per hour and 10 reset-token validation attempts per hour. The reset credential expires after 15 minutes.

## 15. API requirements
Public `POST /api/auth/login`; protected endpoints use `Authorization: Bearer <JWT>`. Exact response details are in [API_DOCUMENTATION.md](../../backend/docs/API_DOCUMENTATION.md).

## 16. Authorization requirements
Authentication middleware requires valid token and active user. Each protected operation also requires its configured permission as defined in SPEC-IAM-001.

## 17. Error handling
Missing/invalid login credentials receive 400/401; inactive login receives 403; rate limits receive 429. Password-reset request responses must not reveal account existence. Reset-token errors must not return the token or expose internal credential state. Unexpected failures return generic errors.

## 18. Edge cases
Missing account, wrong password, inactive account, malformed token, expired token, invalid JSON, and rate-limited requests.

## 19. Security requirements
Never return or log passwords, access tokens, refresh tokens, password-reset tokens, or connection strings. Keep `JWT_SECRET` private. Do not weaken token or permission verification. Password-reset requests use generic responses to prevent account enumeration, are rate-limited, and reset-token validation attempts are limited. These are documented security requirements and do not authorize implementation in this task.

## 20. Audit and logging requirements
Current handlers log error identifiers/names, not credential values. Security audit events are retained for 365 days; revoked-session records are retained for 30 days. Reset credential material is purged after 24 hours.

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
- Reset requests use an identical generic response for existing and unknown email addresses.
- Reset requests are rate-limited, reset-token validation attempts are limited, and reset tokens do not appear in logs or error responses.
- Logout revokes the active session and refresh state.
- Revoked access/refresh tokens are rejected.
- Password reset/change revokes sessions according to the security-event policy.
- Internal reset, session and JWT values are never returned or logged.
- MFA is not required to access current protected operations.

## 23. Test scenarios
Current mock-based suite covers missing fields, wrong password, successful mock login without password disclosure, and generic unexpected error. Future reset tests must cover account-enumeration resistance, request rate limiting, validation-attempt limits, single-use/expiry, and token/log redaction. Live authentication is not verified.

## 24. Open questions
Resolved by the approved owner baseline:

- Password policy: 12 characters with uppercase, lowercase, numeric and special characters.
- Reset delivery: institutional email.
- Mandatory features: password reset/change, logout/session invalidation and token revocation.
- Refresh tokens: mandatory.
- Revocation storage: MongoDB session/revocation records.
- MFA: optional and deferred.

Approved implementation decisions:

- Access-token lifetime: 15 minutes.
- Refresh-token lifetime: 7 days.
- Refresh-token rotation: on every use; reuse revokes the session family.
- Reset-link lifetime: 15 minutes; 5 reset requests/hour; 10 validation attempts/hour.
- Password change: revoke all sessions, including the current session.
- Refresh transport: HttpOnly, Secure cookie; CSRF protection required.
- Revoked-session retention: 30 days; reset credential purge: 24 hours; security audit retention: 365 days.
- Existing `/api/...` routes remain compatible; `/api/v1/...` uses a separate compatibility migration and common response envelope.

Separate implementation task approval is still required before source-code changes.

## 25. Change history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-07 | Recorded observed login contract and lifecycle boundaries. |
| 1.1 | 2026-11-25 | Applied approved password, reset, logout, revocation, refresh-token and optional-MFA baseline; implementation details remain pending. |
| 1.2 | 2026-11-28 | Documented generic reset responses, request rate limiting, token-validation attempt limits and reset-token redaction; numeric limits and implementation remain pending. |
| 1.3 | 2026-11-30 | Recorded approved token lifetimes, reset limits, refresh rotation, password-change revocation, cookie/CSRF transport and session cleanup periods. |
