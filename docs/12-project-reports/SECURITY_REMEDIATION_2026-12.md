# Security Remediation 2026-12

**ID:** DOC-SEC-REMEDIATION-2026-12

## What was exposed

The repository previously tracked `backend/.env`, including shared secret and database configuration values. It also contained public principal credentials in three Postman Auth Tests request files. These are identified by key/name only in this report; raw values are not reproduced.

## What changed

- Added a complete Node-oriented `.gitignore` and removed local environment/dependency tracking from the Git index where Git tooling permits.
- Replaced hard-coded Postman credentials with local Postman variables and added local setup instructions.
- Added absolute-environment password rotation tooling for the principal account.
- Moved password verification before inactive-account disclosure.
- Added sparse unique student email indexing and duplicate-email handling.
- Normalized student and teacher optional emails and profile strings.
- Added soft student deactivation and `DELETE /api/students/:studentId`.
- Updated Mongoose update options to `returnDocument: "after"`.
- Added active Role enforcement and a short in-memory permission cache.
- Added Helmet and `TRUST_PROXY`.
- Restricted test routes to non-production environments.
- Removed `cookie-parser`.
- Renamed lowercase model files and updated imports.
- Added pagination/search, Zod validators, and safer logging.
- Added unit and in-memory MongoDB integration test coverage.

## Steps still required by hand

1. Generate a new JWT secret and set `JWT_SECRET` in the local `backend/.env`.
2. Choose a new principal password outside the repository.
3. Run the exact Windows rotation command documented below.
4. Restart the backend.
5. Log in with the new password and confirm the old password fails.
6. Review and push the cleaned branch yourself.
7. Consider a fresh GitHub repository or history rewrite because old values remain in Git history.
