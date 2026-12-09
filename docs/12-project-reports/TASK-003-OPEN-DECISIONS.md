# TASK-003 Open and Resolved Decisions

**Document ID:** DOC-TASK-003-DECISIONS-001
**Version:** 1.2
**Status:** IMPLEMENTATION-BLOCKING DECISIONS RECORDED; OWNER ANSWERS RECEIVED
**Decision date:** 2026-11-25
**Specification owner approval:** 2026-11-25
**Implementation status:** No implementation authorized
**Last updated:** 2026-11-30

This register separates owner-approved policy from implementation choices that still require a separate technical specification or approved task.

| Decision ID | Question | Available Options | Recommended Option | Security and Database Impact | Approval Status |
|---|---|---|---|---|---|
| OD-001 | Password policy and reset delivery | 8-character/basic policy; 12-character strong policy; email/SMS/admin-assisted reset | 12-character strong password with uppercase, lowercase, numeric and special characters; institutional email reset | Password validation, reset records, email delivery, audit logs | Approved by owner |
| OD-002 | Token revocation storage | MongoDB session/revocation records; in-memory blacklist; JWT expiry only | MongoDB session/revocation records | Revocation collection, auth middleware checks, cleanup policy | Approved by owner |
| OD-003 | Refresh tokens | Mandatory; optional; no refresh tokens | Mandatory refresh tokens | Refresh-token storage, rotation, logout and theft detection | Approved by owner |
| OD-004 | HOD role-management boundaries | Global management; department assignments/permissions; assignments only; no role management | Department assignments and approved department permissions only | HOD assignment relationships, role/permission APIs, privilege escalation controls | Approved by owner |
| OD-005 | Student self-service fields | Contact/avatar/preferences; phone/avatar only; address/contact list; read-only/custom | Phone, email, avatar/photo and approved preferences; academic/identity fields staff-only | Student update API, validation and audit trail | Approved by owner |
| OD-006 | Parent financial actions | Read-only; read plus payment; no financial access; full fee management | Read-only balance, invoice and payment history; no payment initiation or fee modification | Fee read APIs and Parent-child scope checks | Approved by owner |
| OD-007 | Permission names and matrix | Granular action-based; CRUD-style; broad groups; custom | Granular action-based names | Permission documents, route declarations, role matrix and authorization tests | Approved by owner |
| OD-008 | MFA implementation | Deferred; optional admin; mandatory Principal; out of scope; optional all | Deferred; not mandatory | No MFA fields/APIs required for initial implementation | Approved by owner |
| OD-009 | Access and refresh-token lifetimes | 15 minutes/7 days approved; other owner-selected values | Access 15 minutes; refresh 7 days | Session/revocation cleanup, UX and replay risk | Approved by owner |
| OD-010 | Reset-link lifetime and numeric resend/rate-limit/attempt thresholds | 15-minute reset link; 5 reset requests/hour; 10 validation attempts/hour | Generic response, reset-request throttling, validation-attempt limit and token redaction remain mandatory | Reset records, abuse throttling and credential exposure controls | Approved by owner |
| OD-011 | Refresh-token rotation and theft detection | Rotate on every use; revoke session family on reuse | Rotate on every use and revoke the affected session family on reuse | Session collection and security audit | Approved by owner |
| OD-012 | HOD exact account lifecycle operations | Department role assignments/status/password reset; role assignments only; status plus no reset | HOD manages department role assignments, active/inactive status and audited password reset | Administrative APIs and audit scope | Approved by owner |
| OD-013 | Exact academic and Parent read permission strings | Proposed blueprint matrix or custom exact matrix | Proposed granular blueprint matrix becomes canonical with explicit route mapping | Permission model and route tests | Approved by owner |

OD-009 through OD-013 are owner-approved implementation decisions. Separate implementation task approval and module-specific specifications are still required before source-code implementation.

### Required password-reset security controls

The project requires password-reset requests to use generic responses that do not reveal whether an account exists, rate limiting for reset requests, attempt limits for reset-token validation, and no reset-token exposure in logs or error responses. These controls are documented requirements, not authorization to implement them. OD-010 is now approved at 15 minutes, 5 reset requests per hour, and 10 validation attempts per hour.

Additional owner-approved implementation decisions:

- Successful password change revokes all access and refresh sessions, including the current session.
- Refresh tokens use an HttpOnly, Secure cookie and require CSRF protection.
- Existing `/api/...` routes remain compatible; `/api/v1/...` is added with a separate compatibility migration and a common success/error envelope.
- Revoked-session records are retained for 30 days; reset credential data is purged after 24 hours; security audit events are retained for 365 days.
- Attendance follows: CR or assigned Teacher submits, assigned Teacher verifies, scoped HOD approves/finalizes, CR cannot verify/approve/finalize, and corrections are audited.

## Change history

| Version | Date | Change |
|---|---|---|
| 1.0 | 2026-11-25 | Recorded owner-resolved policy and pending technical decisions. |
| 1.1 | 2026-11-28 | Added owner-directed password-reset security controls; retained numeric expiry, rate-limit and attempt thresholds as pending. |
| 1.2 | 2026-11-30 | Recorded owner answers for token lifetimes, reset limits, refresh rotation, password-change revocation, refresh transport/CSRF, API compatibility/envelope, canonical permissions, HOD lifecycle, attendance workflow and session cleanup. |
