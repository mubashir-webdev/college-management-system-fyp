Task: Security remediation and backend defect fixes

**Task ID:** TASK-002<br>
**Status:** IN_PROGRESS — implementation complete; integration binary download and Git index/removal tooling blocked locally<br>
**Priority:** P0<br>
**Owner:** Project owner<br>
**Related requirement IDs:** FR-AUTH-001, FR-IAM-001, FR-STU-001, FR-TEA-001, FR-SUB-001<br>
**Related specification IDs:** SPEC-AUTH-001, SPEC-IAM-001, SPEC-STU-001, SPEC-TEA-001, SPEC-SUB-001<br>
**Related architecture decisions:** ADR-002-database-safety.md<br>
**Created:** 2026-12-08<br>
**Updated:** 2026-12-08

## 1. Objective
Remediate exposed repository credentials and fix approved authentication, authorization, CRUD, validation, logging, and testing defects in the existing backend.

## 2. Scope
Repository hygiene, principal password rotation tooling, backend security and defect fixes, real in-memory MongoDB integration tests, and documentation.

## 3. Out-of-scope items
No real database writes, no Git history rewrite, no push, and no frontend implementation.

## 4. Dependencies
The owner explicitly approved this remediation scope in Prompt 1. The isolated test database identity is `college_management_test`.

## 5. Existing files to inspect
Backend source, scripts, tests, server entry point, existing governance and audit documents, and Postman auth requests.

## 6. Files expected to change
Tracked environment and dependency files, Postman auth requests and documentation, backend source/controllers/routes/models/middleware/validators, scripts, package scripts, tests, README, API documentation, and governance reports.

## 7. Detailed implementation steps
Apply repository hygiene, password rotation tooling, login and authorization fixes, pagination, Zod validation, role renaming, and integration test coverage.

## 8. Validation rules
Run unit and integration tests through `npm test`; do not connect to `college_management`.

## 9. Security requirements
Never print credentials or connection strings. Remove sensitive values from Postman and stop tracking local environment/dependency files.

## 10. Database impact
No writes to `college_management`; integration tests use an in-memory database.

## 11. API impact
Preserve existing endpoint URLs and JSON response shape. Add pagination fields and a student DELETE route.

## 12. Test scenarios
Login success/failure/inactive account, permission allow/deny/inactive role, and student/teacher/subject CRUD, duplicates, and deactivation.

## 13. Acceptance criteria
Owner-approved Part A-E changes pass tests, documentation is updated, and limitations are recorded.

## 14. Documentation updates
README, API documentation, security remediation report, task index, and traceability evidence.

## 15. Rollback considerations
Restore tracked files and package versions if validation fails; do not undo unrelated work.

## 16. Completion evidence
Unit test evidence: `npm run test:unit` passed 24 tests with 0 failures. Static validation: no VS Code problems in `backend/`. Integration test file was added, but execution was stopped while MongoDB Memory Server downloaded an 881.7 MB binary. Git executable was unavailable in the execution shell, so tracked-file removal and `git ls-files` confirmation could not be verified.

## 17. Review notes
Owner credential rotation and Git push remain manual.
