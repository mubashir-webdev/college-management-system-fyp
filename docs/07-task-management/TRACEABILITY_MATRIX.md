# Traceability Matrix

**ID:** DOC-TRACE-001<br>
**Version:** 1.0<br>
**Status:** Active baseline; approval and broader tests pending<br>
**Last reviewed:** 2026-11-30

| Requirement | Specification | Task | Code evidence | Test evidence | Status |
|---|---|---|---|---|---|
| FR-PLAT-001 | SPEC-PLATFORM-001 | — | `backend/src/app.js` | `backend/test/backend.test.js`: health/error test (mocked process) | Observed; live DB not proven |
| FR-AUTH-001, FR-AUTH-002 | SPEC-AUTH-001 | TASK-002, TASK-003, TASK-006 | `authController.js`, `authMiddleware.js`, `generateToken.js` | login/protected-route tests (mocked); reset, logout, revocation and refresh tests planned | Approved lifecycle baseline and implementation-blocking answers; implementation evidence pending |
| FR-IAM-001 | SPEC-IAM-001 | TASK-002, TASK-003, TASK-006 | `permissionMiddleware.js`, protected route declarations | representative allow/deny tests (stubs); full role/resource matrix planned | Approved baseline and canonical matrix direction; route mapping and enforcement pending |
| D-02, D-13, NFR-SEC-002 | SPEC-IAM-001 | TASK-003; proposed roadmap BE-IMP-004 | `permissionMiddleware.js` accepts `*` for any role and does not check Role status | Principal-only wildcard and inactive-role tests planned | Policy owner-approved; enforcement incomplete |
| D-03, D-04, D-05 | SPEC-IAM-001 | TASK-003 | no resource-scope implementation | HOD, Teacher, CR cross-scope denial tests planned | Owner-approved |
| D-06, D-07, D-08, D-09 | SPEC-STU-001, SPEC-IAM-001 | TASK-003 | Student model; no parent/resource relationships | profile, archive and verified-Parent scope tests planned | Owner-approved; implementation pending |
| D-11 | SPEC-AUTH-001 | TASK-003 | login exists; reset/logout/revocation/refresh absent | reset, logout, revocation and refresh tests planned | Owner-approved; implementation pending |
| FR-STU-001 | SPEC-STU-001 | TASK-001 | Student model/controller/routes | student API flow test (stubbed model) | Observed; live behavior/scope pending |
| FR-TEA-001 | SPEC-TEA-001 | TASK-001 | Teacher model/controller/routes | teacher API flow and permission tests (stubbed) | Observed; live behavior/grants pending |
| FR-SUB-001 | SPEC-SUB-001 | TASK-001 | Subject model/controller/routes | subject API flow and permission tests (stubbed) | Observed; index/live behavior pending |
| FR-USR-001 | SPEC-BOOTSTRAP-001 (bootstrap utility only); dedicated admin spec still required | TASK-002 D-01/D-10; proposed roadmap BE-IMP-004 | `scripts/createInitialPrincipal.js`; no user/role/permission admin API | Scoped user/role/permission tests planned in proposed roadmap | Inclusion/Principal and HOD role administration approved; HOD lifecycle answered, implementation pending |
| FR-STU-002, FR-ACA-001, FR-OPS-001 | SPEC-STU-001/SPEC-IAM-001; module-specific specs still required | TASK-002 D-01; proposed roadmap P0 and BE-IMP-005..013 | No corresponding complete APIs found | Module-level validation, ownership, state-transition and scope tests proposed in `API_CONTRACT_BLUEPRINT.md` and roadmap | Module inclusion approved; detailed workflows/acceptance criteria and implementation pending |
| TASK-006 owner decisions | SPEC-AUTH-001, SPEC-IAM-001; module-specific specs remain separate | TASK-006 | No code changes authorized | Owner decision review complete; implementation and module-specific tests remain planned | Ready for owner review; TASK-006 is not yet approved/complete and recommendations are not implementation authorization |
| NFR-SEC-001..004, NFR-REL-001..002, NFR-API-001, NFR-OPS-001, NFR-PERF-001 | Relevant approved specs and pending technical decisions | Proposed backend blueprint documents; implementation tasks not yet indexed | Mixed; see `TASK-005-REVIEW-REPORT.md` | Proposed security and quality tests in API/security blueprints; live DB and performance evidence absent | Plans proposed; no implementation or live verification; historical mocked suite reported 14 passing |

## Acceptance-to-test mapping

| Acceptance criteria | Evidence |
|---|---|
| AC-GOV-001 | Governance baseline, task index, approved decisions/specs; module-level task files and detailed specs remain pending |
| AC-BE-001 | Not met: approved module scope exists, but broad module specifications and implementation evidence remain incomplete |
| AC-BE-002 | Representative mocked authentication/permission tests only; full role matrix absent |
| AC-BE-003 | Current API tests include several invalid inputs/errors; complete boundary matrix absent |
| AC-DB-001 | No isolated live-database run; not met |
| AC-DOC-001 | Current API docs/database overview plus proposed architecture, security and API blueprints; pending owner review and implementation alignment |
| AC-SEC-001 | Risks and target controls documented in proposed security blueprint; remediations and full verification remain pending |
| AC-FE-001 | No frontend code found; gate remains closed |

The proposed `/api/v1` paths and roadmap task identifiers are planning artifacts, not approved implementation tasks or current APIs. Do not mark an acceptance criterion met based solely on a proposal. Update this matrix whenever requirements, specs, tasks, code, tests, or docs change. An observed implementation is not proof of an approved requirement.
