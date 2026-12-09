# Test Database URI Validation

**Scope:** TASK-007 Phase 1 — database-independent test safety

`backend/test/support/testDatabaseConfig.js` validates an explicitly supplied
MongoDB test URI before any future test connection code uses it. Its only
accepted target database is `college_management_test`.

The validator rejects a missing or empty URI, invalid URI syntax, a missing or
different database path, and query parameters that could create a conflicting
database selection. It returns only the validated database name; its errors do
not include the URI or its credentials. The utility does not read
`process.env.MONGO_URI`, load dotenv, or connect to MongoDB.

Parsing uses Node's built-in URL parser with strict MongoDB scheme and database
path checks; it does not verify DNS records, credentials, server availability,
or every MongoDB-driver-specific connection option. It is not wired into
application startup or the existing manual test workflow, so it does not
protect those paths.
Percent-encoded database paths are intentionally rejected; the allowed database
name must appear literally in the URI path.

The database-independent tests can be run from `backend/` with:

```powershell
node --test test/testDatabaseConfig.test.js
```

`college_management_test` has not been provisioned or verified. The validator
does not establish that the database exists or is available. Integration
testing remains blocked until the owner separately authorizes database
provisioning and connection testing. Do not use the existing application
startup path for integration testing or fall back to the application database.
