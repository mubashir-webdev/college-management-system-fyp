# TASK-003 Open and Resolved Decisions

**Document ID:** DOC-TASK-003-DECISIONS-001
**Version:** 1.0
**Status:** OWNER-RESOLVED ITEMS RECORDED; TECHNICAL DETAILS PENDING
**Decision date:** 2026-11-25
**Specification owner approval:** 2026-11-25
**Implementation status:** No implementation authorized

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
| OD-009 | Access and refresh-token lifetimes | Short/medium/long access and refresh durations | PENDING TECHNICAL SPECIFICATION | Session/revocation cleanup, UX and replay risk | Pending implementation decision |
| OD-010 | Reset-link lifetime and resend limits | 15/30/60 minute or owner-defined policy | PENDING TECHNICAL SPECIFICATION | Reset records and reset abuse throttling | Pending implementation decision |
| OD-011 | Refresh-token rotation and theft detection | Rotate on every refresh; reusable until expiry; hybrid | PENDING TECHNICAL SPECIFICATION | Session collection and security audit | Pending implementation decision |
| OD-012 | HOD exact account lifecycle operations | HOD manages department account reset/status, or role assignments only | PENDING TECHNICAL SPECIFICATION | Administrative APIs and audit scope | Pending owner/technical decision |
| OD-013 | Exact academic and Parent read permission strings | Granular module/action names or custom matrix | Granular action names; exact strings pending final matrix | Permission model and route tests | Pending implementation specification |

OD-009 through OD-013 are not approved implementation decisions. Separate specification/task approval is required before source-code implementation.
