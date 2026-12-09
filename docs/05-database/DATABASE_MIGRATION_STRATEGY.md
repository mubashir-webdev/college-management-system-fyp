# Database Migration Strategy

**Document ID:** DOC-DB-MIGRATION-001
**Version:** 1.1
**Status:** PROPOSED — NOT IMPLEMENTED
**Decision date:** 2026-11-25
**Owner approval status:** NOT ESTABLISHED — no explicit owner approval record for this strategy was located.
**Last updated:** 2026-11-28
**Related design:** [DATABASE_RELATIONSHIP_DESIGN.md](DATABASE_RELATIONSHIP_DESIGN.md)
**Implementation status:** Planning only; no migration authorized

## 1. Purpose and Scope

This document proposes the safe sequence for evolving the existing Mongoose and MongoDB data model into the owner-approved relationship architecture.

It does not authorize a database connection, backup, migration, index creation, record update, collection change or application-code change.

The strategy is designed to:

- preserve `college_management` and every existing record;
- separate authentication, authorization and academic migrations;
- require isolated database verification before writes;
- prevent silent deletes and orphaned records;
- add indexes only after duplicate and validity preflights;
- require rollback evidence and explicit approvals at destructive boundaries;
- avoid broad schema or migration changes before dependencies are defined.

## 2. Source-of-Truth Documents

The implementation sequence uses the following approved or governing documents:

- [AGENTS.md](/E:/DEVELOPING/college-management-system%20fyp/AGENTS.md)
- [TASK-002-OWNER-DECISIONS.md](../12-project-reports/TASK-002-OWNER-DECISIONS.md)
- [REVISED_AUTHORIZATION_BASELINE_PROPOSAL.md](../12-project-reports/REVISED_AUTHORIZATION_BASELINE_PROPOSAL.md)
- [TASK-003-OPEN-DECISIONS.md](../12-project-reports/TASK-003-OPEN-DECISIONS.md)
- [DATABASE_RELATIONSHIP_DESIGN.md](DATABASE_RELATIONSHIP_DESIGN.md)
- [DATABASE_OVERVIEW.md](../database/DATABASE_OVERVIEW.md)
- [ADR-002-database-safety.md](../architecture/adrs/ADR-002-database-safety.md)
- [SUBJECT_INDEX_MIGRATION_PLAN.md](../../backend/docs/SUBJECT_INDEX_MIGRATION_PLAN.md)
- [BACKEND_IMPLEMENTATION_ROADMAP.md](../07-task-management/BACKEND_IMPLEMENTATION_ROADMAP.md)
- [BACKEND_MODULE_DEPENDENCY_MATRIX.md](../07-task-management/BACKEND_MODULE_DEPENDENCY_MATRIX.md)

The [TASK-005 review report](../12-project-reports/TASK-005-REVIEW-REPORT.md) says owner review is required and records that approval of this strategy is not established. No separate explicit owner approval record for this migration strategy was located. It therefore remains proposed; database access, application changes and migration execution are unauthorized. The proposed backend roadmap supplements, and does not supersede, the migration phases in this document.

## 3. Existing-State Limitations

### Verified source facts

- The existing source defines `users`, `roles`, `permissions`, `students`, `teachers` and `subjects`.
- User roles are stored as lowercase role-name strings.
- Permission records also reference role names as strings.
- Student and Teacher department fields are strings.
- Student and Teacher profiles do not contain verified links to User accounts.
- No proposed department, class, enrollment, assignment, parent, academic, financial or revocation models exist.
- No explicit Mongoose foreign-key references exist in the existing models.
- Existing schemas declare some unique indexes, but declarations do not prove live index state.

### Historical database evidence

- A previous read-only check reported the Subject collection with no documents and only the `_id` index.
- The Subject schema declares a unique `subjectCode` index that was not reported live.
- Earlier live verification of permissions, counts and collection state was limited and may no longer be current.

### Unverified live state

The current live contents and indexes of `college_management` remain unverified. No current migration should rely on assumed:

- document counts;
- role/permission records;
- department names;
- Student/Teacher User mappings;
- duplicate records;
- missing references;
- existing unique indexes;
- collection names beyond source declarations.

No live database write, read or preflight is performed under this planning task.

## 4. Migration Gap Analysis

| Area | Existing state | Proposed state | Migration gap | Primary risk |
|---|---|---|---|---|
| Users and roles | User role is a string | Prefer role references with compatibility key | Backfill Role IDs and verify unknown role names | Privilege loss or duplicate role assignment |
| Roles and permissions | Permission role is a string | Permission linked to Role | Preserve compatibility during backfill | Wildcard and denied access mismatch |
| Students | Identifier, department string, no User link | Department ObjectId, User link, archive state | Map department names and link accounts | Incorrect student ownership |
| Teachers | Identifier, department string, no User link | Department ObjectId, User link, assignment history | Map department names and link accounts | Unauthorized assigned scope |
| Subjects | Subject code and name | Department, offering and relationship references | Map department and future offering data | Duplicate codes or orphaned offerings |
| Departments | Not implemented | Department collection | Create only after identifier mapping is approved | Ambiguous department names |
| Classes | Not implemented | Department and term references | Backfill class master data; no inferred classes | Timetable and enrollment ambiguity |
| Enrollments | Not implemented | Join collection | Existing Student/Class links cannot be invented | Duplicate or invalid roster |
| Teaching assignments | Not implemented | Teacher/Class/Subject/Term joins | Require approved assignment source | Cross-class teacher access |
| HOD assignments | Not implemented | HOD/User/Department/Term join | Require approved HOD-to-department mapping | HOD scope leakage |
| CR appointments | Not implemented | Student/Class/Term appointment | Require active appointment source | Unauthorized attendance finalization |
| Parent links | Not implemented | Verified Parent/Student links | No existing link should be assumed verified | Sensitive child-data disclosure |
| Sessions and reset | Not implemented | Server-side session, refresh and reset state | Create collections and lifecycle indexes | Token replay or failed revocation |
| Attendance | Not implemented | Session and student records | No historical migration unless source data exists | Duplicate attendance |
| Exams/results | Not implemented | Exam, subject, student and result joins | Require approved grading and correction rules | Duplicate or overwritten marks |
| Timetable | Not implemented | Teacher/Class/Subject/Term entries | Require source schedule data | Clash and scope ambiguity |
| Assignments | Not implemented | Class/subject/teacher/submission joins | Require coursework source | Wrong student submission ownership |
| Notices/notifications | Not implemented | Audience and recipient delivery state | Require audience mapping | Wrong recipient disclosure |
| Leaves | Not implemented | Student/teacher request and approver state | Require status mapping | Unauthorized approval |
| Fees/payments | Not implemented | Student/term obligations and append-only ledger | Require financial source and accounting rules | Duplicate or altered transactions |
| Reports/settings | Not implemented | Scoped metadata/settings | Require scope and privacy rules | Export or configuration leakage |

## 5. Phased Migration Strategy

No phase may be executed without:

- an approved implementation task;
- the exact isolated test database `college_management_test`;
- a reviewed migration script or approved operator procedure;
- documented backup/preflight evidence;
- rollback evidence;
- explicit phase acceptance.

### Phase M0 — Migration Readiness and Inventory

**Objective:** Establish current live inventory and migration safety evidence.

**Affected:** Read-only access to `college_management`.

**Schema changes:** None.

**Prerequisites:**

- Separate owner authorization for read-only live inventory.
- Protected environment configuration.
- DB identity verification without displaying connection secrets.

**Pre-migration checks:**

- For this read-only application-data inventory, verify that the selected application database is `college_management`. This identifies the existing application database and does not authorize writes.
- Before opening any integration-test connection, verify that its selected database name is exactly `college_management_test`; fail closed before connecting if it differs. Never target `college_management` or another database for integration testing. This test-connection check does not require the application database itself to have a different name.
- Export collection names, document counts, index definitions and relevant duplicate reports.
- Snapshot environment and application version.

**Conceptual migration steps:** No writes. Read counts and index metadata only.

**Post-migration verification:**

- Inventory report is reproducible.
- Duplicate and missing-reference counts are documented.
- No unexpected collection or index change occurred.

**Rollback:** None required because no write is authorized.

**Risk:** Live database state cannot be claimed until this explicit phase succeeds.

**Acceptance:** Inventory report, selected DB identity evidence and approval to proceed.

### Phase M1 — Isolated Database and Test Fixtures

**Objective:** Create a verified test baseline in `college_management_test`.

**Affected:** Test database only.

**Schema changes:** Test-only models and fixtures.

**Prerequisites:**

- Separate test MongoDB instance or provisioned database.
- Environment preflight that checks the selected test database name before connecting and fails closed unless it is exactly `college_management_test`.
- Approved test fixture identities and role data.

**Conceptual migration steps:**

- Check the configured test database name and fail closed before connecting unless it is exactly `college_management_test`; after connecting, verify the resolved database identity again before any write.
- Create test schema/collections using approved test-only configuration.
- Load representative fixtures for every migrated relationship.
- Capture baseline and expected counts.

**Post-migration verification:**

- Database name is exactly `college_management_test`.
- No application database URI is present in test process state.
- Fixtures and baseline snapshot pass integrity checks.

**Rollback:** Do not automatically drop a database or collection. Clean up only records created and owned by the test run. Any exceptional manual database/collection removal requires separate explicit owner approval.

**Risk:** Accidental target mismatch; process environment precedence must be verified.

**Acceptance:** Repeatable isolated setup and teardown plus target assertion pass.

### Phase M2 — Role and Permission Compatibility

**Objective:** Introduce active Role verification without losing current authorization.

**Affected:** `users`, `roles`, `permissions`; future audit data.

**Schema changes:**

- Optional compatibility fields and future role references.
- No removal of existing role-name fields in first migration.
- Active Role status enforcement later, not silent broadening.

**Prerequisites:**

- Role-name inventory and normalization rules.
- Principal wildcard and HOD/Principal permission policy.
- Approved role/permission names.

**Pre-migration checks:**

- Find unknown or inactive User role names.
- Find duplicate Role names after normalization.
- Find missing Permission records.
- Verify Principal wildcard configuration is source-of-truth-approved.

**Conceptual migration steps:**

- Create missing normalized Role/Permission records only after explicit approval.
- Add compatibility references without removing string fields.
- Preserve existing Permission behavior during transition.

**Post-migration verification:**

- Every active User role resolves to a Role.
- Every Permission role resolves to a Role.
- Principal wildcard test passes only under approved behavior.
- Inactive Role denies protected operations.

**Rollback:**

- Keep compatibility fields;
- disable new Role-reference checks;
- restore prior permission lookup behavior only through a separate approved rollback task.

**Risk:** Privilege escalation or lockout if wildcard, role status or permission data is mapped incorrectly.

**Acceptance:** Full role matrix passes against isolated database.

### Phase M3 — Identity, Department and Profile Relationships

**Objective:** Establish identity and organizational references.

**Affected:** `users`, `students`, `teachers`, `departments`, future `parent_profiles`.

**Schema changes:**

- User-to-profile references.
- Department ObjectId references or a separately approved compatibility key.
- `archivedAt`, `archiveStatus` or equivalent future fields.

**Prerequisites:**

- Authoritative department mapping.
- Approved User-to-Student/Teacher matching process.
- Parent verification source, even if Parent migration is deferred.

**Pre-migration checks:**

- Duplicate Student/Teacher identifiers.
- Duplicate normalized email conflicts.
- Department names missing/ambiguous.
- Existing Student/Teacher records with no possible approved identity match.

**Conceptual migration steps:**

- Create Department records from approved mapping.
- Add Department compatibility IDs.
- Backfill verified User links only where exact approved source data exists.
- Mark unresolved links for manual review rather than guessing.
- Archive state stays preserved.

**Post-migration verification:**

- No unresolved active department reference.
- No duplicate User-to-profile link.
- No guessed Student/Teacher account mapping.
- Existing Student/Teacher identifiers remain stable.

**Rollback:**

- Remove only newly added relationship fields;
- preserve Department records if they contain no migrated dependencies;
- never delete existing profile or account records.

**Risk:** Incorrect profile linking can expose or deny sensitive data.

**Acceptance:** Identity/profile and department integrity report passes with no unresolved high-risk rows.

### Phase M4 — Academic Scope Assignments

**Objective:** Introduce department, term, class, enrollment and teaching scope.

**Affected:** Department, AcademicTerm, Class, Enrollment, TeachingAssignment, HODDepartmentAssignment, CRAppointment.

**Schema changes:** New join/assignment collections and effective-date/status fields.

**Prerequisites:**

- Approved academic-term structure.
- Approved class/section source.
- HOD, Teacher and CR assignment lists.
- Explicit term and status mapping.

**Pre-migration checks:**

- Duplicate class codes.
- Duplicate enrollment combinations.
- Duplicate active teaching assignments.
- Missing Student, Teacher, Class or Subject targets.
- Multiple active HOD or CR assignments with ambiguous ownership.

**Conceptual migration steps:**

- Create terms/classes.
- Create approved enrollment records.
- Create approved teaching assignments.
- Create HOD and CR assignments with effective dates.
- Preserve historical status for prior terms.

**Post-migration verification:**

- Unique active assignment constraints pass.
- HOD, Teacher and CR scope checks pass.
- No cross-department/cross-class test can access protected records.
- Every active relationship points to active valid records.

**Rollback:**

- Deactivate new assignments and enrollments.
- Do not delete historical join records.
- Restore previous route/resource checks only with a separate approved code rollback.

**Risk:** Scope leakage or denial of legitimate access due to missing assignments.

**Acceptance:** Assignment and cross-scope test matrix passes against isolated database.

### Phase M5 — Parent and Sensitive Verification Relationships

**Objective:** Introduce institutional Parent profiles and verified child links.

**Affected:** `parent_profiles`, `parent_student_links`, User and Student records, audit events.

**Schema changes:** Parent profile, verification, consent, effective dates and revocation fields.

**Prerequisites:**

- Institutional verification evidence format.
- Revocation and consent rules.
- Principal/admin verifier authority.
- Parent financial read scope.

**Pre-migration checks:**

- Duplicate Parent Profiles.
- Duplicate active Parent-Student links.
- Existing links are not assumed verified.
- Missing verifier or evidence.

**Conceptual migration steps:**

- Create Parent Profiles only from approved source.
- Create links with pending or inactive status if evidence is incomplete.
- Record verifier and verification evidence metadata.
- Activate only links passing the owner-approved process.

**Post-migration verification:**

- Pending and revoked links deny access.
- Verified active links pass read-only child academic/financial tests.
- No unrelated child access.
- Revocation immediately terminates authorization.

**Rollback:**

- Revoke newly activated links.
- Preserve verification/audit history.
- Never delete a Student or evidence record.

**Risk:** Serious privacy exposure if a link is activated without institutional verification.

**Acceptance:** All positive/negative Parent scope tests pass.

### Phase M6 — Authentication, Sessions and Reset Records

**Objective:** Add mandatory reset, logout, refresh and server-side revocation support.

**Affected:** `users`, `sessions`, `password_reset_requests`, authentication middleware.

**Schema changes:**

- hashed refresh token;
- hashed reset credential;
- status, expiry and revocation fields;
- active session metadata.

**Prerequisites:**

- Apply owner-approved access/refresh lifetimes (15 minutes/7 days).
- Apply owner-approved reset-link lifetime and limits (15 minutes; 5 requests/hour; 10 validation attempts/hour).
- Apply owner-approved refresh rotation and theft detection (rotate every use; revoke session family on reuse).
- Isolated email/reset delivery test.

**Pre-migration checks:**

- No plain refresh/reset values are in existing records.
- Existing User password hashes meet migration compatibility.
- Existing JWT behavior is known.

**Conceptual migration steps:**

- Add session/revocation collections.
- Add reset-request collection.
- No migration of old plaintext credentials.
- Require password change flow before any weakening or reset.

**Post-migration verification:**

- Logout rejects refresh and corresponding access state.
- Password reset/change revokes affected sessions.
- Expired/reset-used credentials fail.
- No credential value appears in logs or API output.

**Rollback:**

- Disable revocation enforcement only through an approved rollback;
- revoke all sessions if rollback safety requires it;
- retain reset/audit history.

**Risk:** Token replay or account lockout.

**Acceptance:** Authentication lifecycle test matrix passes.

### Phase M7 — Academic and Operational Collections

**Objective:** Add attendance, examination, timetable, assignment, notice, leave and notification relationships.

**Affected:** SubjectOffering, AttendanceSession, AttendanceRecord, Exam, Result, TimetableEntry, Assignment, AssignmentSubmission, Notice, Notification, LeaveRequest.

**Prerequisites:**

- Approved academic term, grade and status rules.
- CR/Teacher finalization policy.
- Approved timetable/clash policy.
- Leave status transitions and notice audience rules.

**Pre-migration checks:**

- No duplicate enrollment/offering/session/result/submission.
- No invalid Subject, Class, Teacher or Student reference.
- Existing documents do not contain unknown status values.

**Conceptual migration steps:**

- Create master offerings and schedules.
- Import only data with exact source ownership.
- Version results and leave/status history.
- Preserve attendance and assignment submissions.
- Mark absent historical relationships for manual resolution.

**Post-migration verification:**

- Cross-class and cross-subject authorization tests pass.
- CR cannot final attendance.
- Duplicate session/attendance/result/submission checks pass.
- Existing historical records remain unchanged.

**Rollback:**

- Deactivate or revoke newly created operational relationships.
- Do not delete historical records.
- Restore prior collection exports only through separate approved recovery.

**Risk:** High data cardinality and incorrect academic ownership.

**Acceptance:** Domain integrity and role-resource matrix pass.

### Phase M8 — Financial, Reporting and Settings

**Objective:** Add fee/payment, report metadata and system settings without overwriting financial history.

**Affected:** Fee, Payment, Report, SystemSetting, AuditEvent.

**Prerequisites:**

- Fee and transaction identifiers.
- Parent read-only financial scope.
- Append-only ledger/reversal rules.
- Report/export retention and settings scope.

**Pre-migration checks:**

- Duplicate fee/transaction references.
- Invalid Student/term links.
- Unknown currency/status values.
- Existing financial records without source of truth.

**Conceptual migration steps:**

- Create obligations and immutable payment entries.
- Store reversals as new entries.
- Add scoped report and settings metadata.
- Create audit events for all sensitive setup changes.

**Post-migration verification:**

- Transaction totals reconcile.
- Parent read-only tests pass.
- Reversal cannot overwrite posted entries.
- Settings and report scope deny cross-department access.

**Rollback:**

- New ledger entries must be reversed, not deleted.
- Retain audit evidence.
- Roll back settings through versioned settings history.

**Risk:** Financial or reporting inconsistency.

**Acceptance:** Reconciliation, access and audit tests pass.

### Phase M9 — Indexes and Live Cutover

**Objective:** Apply approved unique and compound indexes and promote the migrated application.

**Affected:** All migrated collections.

**Prerequisites:**

- Separate backup and restore verification.
- Read-only live preflight on `college_management`.
- Owner approval for live migration and each index.
- Change-freeze and rollback window.

**Pre-migration checks:**

- Duplicate and missing-value reports are zero for every unique constraint.
- Referenced targets exist.
- Proposed application models pass isolated migration tests.
- Live backup is completed and restore-tested.

**Conceptual migration steps:**

- Migrate small compatible batches.
- Create indexes only after duplicate preflight.
- Verify index keys and options.
- Deploy application changes only after migration phase acceptance.

**Post-migration verification:**

- Data counts reconcile.
- Relationship integrity reports pass.
- Index verification reports pass.
- Smoke tests pass on isolated/staging data.
- Live application error and audit monitoring remain under owner change window.

**Rollback:**

- Stop application writes.
- Restore from verified backup only under owner approval.
- Revert application compatibility fields separately.
- Never use a destructive drop/recreate shortcut.

**Risk:** Partial cutover or live duplicate conflicts.

**Acceptance:** Signed owner/technical evidence and no unresolved critical integrity failures.

## 6. Migration Dependency Sequence

1. M0 live inventory.
2. M1 isolated test environment.
3. M2 role/permission compatibility.
4. M3 identity, department and profile relationships.
5. M4 academic scope assignments.
6. M5 Parent verification.
7. M6 authentication sessions and revocation.
8. M7 academic/operational records.
9. M8 financial/report/settings records.
10. M9 live preflight, index cutover and release.

Authentication and authorization changes are kept in M2 and M6. Academic migrations begin only after identity and scope relationships are stable.

## 7. Data Safety and Backup Policy

Before a future production migration:

- stop or gate application writes;
- verify the selected database name;
- verify operator identity and approval reference;
- create a protected backup;
- restore the backup into an isolated verification environment;
- compare counts and checksum/report evidence;
- execute preflight duplicate and orphan checks;
- execute migration in idempotent bounded batches;
- preserve a restore point;
- never delete source records automatically;
- never drop collections or indexes during cleanup;
- never use `syncIndexes()` against production;
- require separate approval for hard delete, destructive merge or data correction.

The backup and restore procedure must not print or copy credentials or connection strings.

## 8. Isolated Test Database Strategy

Use only the separately provisioned and verified `college_management_test` database. No alternative test database and no fallback to `college_management` are permitted.

Before every write test:

- check the selected integration-test connection's database name before connecting and fail closed unless it is exactly `college_management_test`;
- after connecting, assert the resolved integration-test database name exactly equals `college_management_test`; the application database itself remains named `college_management`;
- set a process-scoped test URI only in the test process;
- never load real production credentials into tests;
- run cleanup only for records explicitly created and owned by the test run in `college_management_test`; never drop a database or collection automatically;
- confirm teardown and final database identity.

Mocked tests remain separate unit/API evidence and do not prove migration behavior.

## 9. Rollback and Recovery Procedures

Every future migration must provide:

- a reversible data snapshot or backup;
- explicit fields/records modified;
- a pre-migration hash/count baseline;
- a bounded rollback script or documented operator procedure;
- acceptance criteria for rollback success;
- a decision owner and maintenance window;
- no destructive rollback that removes pre-existing records.

Where records cannot be reversed safely:

- deactivate or revoke;
- add compensating history;
- stop further migrations;
- escalate to owner approval.

Financial, attendance, result and verification records must prefer compensation and versioning over deletion.

## 10. Testing and Verification Plan

### Migration tests

- clean database migration;
- migration from representative legacy fixtures;
- duplicate legacy data;
- missing required fields;
- unknown role/departments;
- unsupported status values;
- re-running migration for idempotency;
- interrupted batch recovery;
- rollback after partial success.

### Referential integrity tests

- valid and missing Department references;
- valid and missing Student/Teacher/Parent/User links;
- duplicate enrollment;
- duplicate teaching assignment;
- duplicate CR/HOD assignment;
- duplicate Parent link;
- duplicate attendance/result/submission;
- orphaned and revoked relationship denial.

### Unique-index conflict tests

- duplicate email/identifier/code;
- duplicate compound enrollment;
- duplicate teaching assignment;
- duplicate active HOD/CR/Parent link;
- duplicate transaction/reference;
- null, missing and sparse-index edge cases.

### Authentication and authorization regressions

- active/inactive User;
- active/inactive Role;
- active/inactive Permission;
- Principal wildcard;
- HOD cross-department denial;
- Teacher cross-class/cross-subject denial;
- CR finalization denial;
- Student cross-student denial;
- Parent unverified/revoked child denial;
- Parent read-only financial access;
- password reset/logout/revocation behavior.

### Evidence required

- selected database identity;
- migration version and applied phase;
- before/after counts;
- duplicate/orphan report;
- index verification output;
- rollback test evidence;
- test suite result;
- security and owner approval record.

## 11. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Unknown live duplicate or orphan data | Read-only preflight and owner-approved cleanup |
| Wrong database target | Hard target assertion before every write |
| Existing Department strings cannot map safely | Controlled exact-name mapping and unresolved queue |
| Role/Permission mapping mismatch | Compatibility fields and no broadening during migration |
| Incorrect User/Profile backfill | Exact-match-only or manual review; no guessed mapping |
| Revoked Parent link still active | Effective-date/status check before every sensitive read |
| HOD/Teacher/CR scope leak | Resource checks plus relationship tests |
| Unique index build failure | Preflight duplicates and missing values |
| Partial migration | Bounded batches and resumable migration state |
| Financial overwrite | Append-only ledger and versioned correction |
| Secret exposure | Never log, print or store connection/token/reset values |
| Test database confusion | Process identity guard and separate test credentials |

## 12. Implementation Task Roadmap

| Phase ID | Task ID | Scope | Deliverables | Owner approval | Acceptance |
|---|---|---|---|---|---|
| M0 | TASK-MIG-001 | Live read-only inventory | Inventory/report and duplicate preflight | Owner approval for live read-only evidence | Reproducible DB identity and inventory |
| M1 | TASK-MIG-002 | Provision and verify `college_management_test` | Test setup and identity guard | Owner approval of test target | Test writes succeed only in the exact isolated test DB |
| M2 | TASK-MIG-003 | Role/Permission compatibility | Migration and authorization regression | Owner approval of grant mapping | Role matrix passes |
| M3 | TASK-MIG-004 | Department/User/Profile relationships | Mapping and backfill plan | Owner approval of department/profile mappings | No unresolved critical links |
| M4 | TASK-MIG-005 | Academic scope joins | Enrollment/assignment/appointment migration | Owner approval of source lists | Cross-scope tests pass |
| M5 | TASK-MIG-006 | Parent verification relationships | Verified link migration | Owner approval of verification evidence | Revoked/unverified denial tests pass |
| M6 | TASK-MIG-007 | Session/reset lifecycle | Revocation and refresh migration | Owner-approved lifetimes/rotation; separate implementation-task approval and schema/cleanup review | Logout/reset/revocation tests pass |
| M7 | TASK-MIG-008 | Academic operational collections | Attendance/exam/result/timetable/leave migration | Owner approval of academic rules | Integrity and authorization tests pass |
| M8 | TASK-MIG-009 | Financial/report/settings collections | Ledger/report/settings migration | Owner approval of finance/settings policy | Reconciliation/audit tests pass |
| M9 | TASK-MIG-010 | Live cutover and indexes | Backup, migration, index and smoke verification | Separate owner approval for destructive/live cutover | Restoration and integrity evidence pass |

No roadmap task authorizes implementation until it is individually approved and scheduled.

## 13. Unresolved Decisions

- Exact live database inventory and data quality.
- Department identifier mapping from legacy department strings.
- Academic term and class identifiers.
- HOD and CR assignment source data.
- Teacher-to-class/subject mapping source.
- Student/Teacher-to-User exact matching rules.
- Student archive field names and retention period.
- Parent verification evidence and consent record format.
- Owner-approved access/refresh/reset lifetimes and request/attempt limits; implementation and migration verification remain required.
- Owner-approved refresh-token rotation and reuse response; implementation and migration verification remain required.
- Exam/grading/correction rules.
- Attendance approval and correction policy.
- Fee/payment ledger and reversal rules.
- Report/export retention and system-setting scope.
- Canonical granular permission matrix is owner-approved; route/grant mapping remains for implementation tasks.
- Backup/restore tooling and backup retention target remain to be specified.

## 14. Owner Approval Checklist

Before any migration task may proceed, the owner should approve:

- [ ] The relationship design.
- [ ] Exact unresolved academic and data-policy details.
- [ ] Isolated test database provisioning.
- [ ] Read-only live database inventory authority.
- [ ] Exact Department/profile/assignment mapping sources.
- [ ] Parent verification evidence and revocation behavior.
- [ ] Authentication token/session lifetimes and rotation.
- [ ] Backup/restore verification method.
- [ ] Specific live migration scope and maintenance window.
- [ ] Each unique index before creation.
- [ ] Any destructive cleanup or permanent purge.

No checklist item is satisfied merely by approving this strategy.

## 15. Final Implementation Boundary

This is a planning document only. It is not a migration script or implementation authorization.

No model, route, migration, collection, record or index may change until a separate approved task exists and all relevant owner decisions are recorded.
