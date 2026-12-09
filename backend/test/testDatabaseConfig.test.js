const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { test } = require("node:test");

const { validateTestDatabaseUri } = require("./support/testDatabaseConfig");

const validTestUri =
  "mongodb://fake-user:fake-password@127.0.0.1:27017/college_management_test";

test("accepts a URI targeting the exact isolated test database", () => {
  assert.deepEqual(validateTestDatabaseUri(validTestUri), {
    databaseName: "college_management_test",
  });
});

test("accepts a valid SRV URI targeting the exact isolated test database", () => {
  assert.deepEqual(
    validateTestDatabaseUri(
      "mongodb+srv://fake-user:fake-password@example.test/college_management_test"
    ),
    { databaseName: "college_management_test" }
  );
});

test("rejects the application database and other database names", () => {
  for (const databaseName of ["college_management", "another_database"]) {
    assert.throws(
      () =>
        validateTestDatabaseUri(`mongodb://127.0.0.1:27017/${databaseName}`),
      /must target college_management_test/
    );
  }
});

test("requires an explicit non-empty URI", () => {
  for (const uri of [undefined, "", "   "]) {
    assert.throws(
      () => validateTestDatabaseUri(uri),
      /explicit test MongoDB URI is required/
    );
  }
});

test("rejects invalid MongoDB URI syntax", () => {
  for (const uri of [
    "mongodb://[::1/college_management_test",
    "mongodb://127.0.0.1:invalid-port/college_management_test",
    "mongodb://127.0.0.1/college_management_test?token=bad%escape",
    "mongodb+srv://127.0.0.1/college_management_test",
    "mongodb+srv://[::1]/college_management_test",
    "mongodb+srv://example.test:27017/college_management_test",
  ]) {
    assert.throws(() => validateTestDatabaseUri(uri), /URI is invalid/);
  }
});

test("rejects a URI with no database path", () => {
  assert.throws(
    () => validateTestDatabaseUri("mongodb://127.0.0.1:27017"),
    /must target college_management_test/
  );
});

test("rejects a percent-encoded spelling of the allowed database path", () => {
  assert.throws(
    () =>
      validateTestDatabaseUri(
        "mongodb://127.0.0.1:27017/%63ollege_management_test"
      ),
    /must target college_management_test/
  );
});

test("rejects query parameters that could select another database", () => {
  for (const query of [
    "dbName=college_management",
    "dbName=college_management_test&DBNAME=college_management_test",
    "d%62Name=college_management",
    "database=college_management",
  ]) {
    assert.throws(
      () =>
        validateTestDatabaseUri(
          `mongodb://127.0.0.1:27017/college_management_test?${query}`
        ),
      /ambiguous database selection/
    );
  }
});

test("does not fall back to MONGO_URI", () => {
  const utilityPath = require.resolve("./support/testDatabaseConfig");
  const childScript = `
    const { validateTestDatabaseUri } = require(${JSON.stringify(utilityPath)});
    try {
      validateTestDatabaseUri();
      process.exitCode = 1;
    } catch (error) {
      if (error.message !== "An explicit test MongoDB URI is required.") {
        process.exitCode = 2;
      }
    }
  `;
  const result = spawnSync(process.execPath, ["-e", childScript], {
    encoding: "utf8",
    env: {
      SystemRoot: process.env.SystemRoot,
      MONGO_URI:
        "mongodb://fake-user:fake-password@127.0.0.1:27017/college_management_test",
    },
  });

  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "");
  assert.equal(result.stderr, "");
});

test("does not include URI credentials or query values in errors", () => {
  const uri =
    "mongodb://fake-user:fake-password@127.0.0.1:27017/college_management" +
    "?password=fake-query-secret";

  assert.throws(
    () => validateTestDatabaseUri(uri),
    (error) => {
      assert.doesNotMatch(
        error.message,
        /fake-user|fake-password|fake-query-secret/
      );
      assert.doesNotMatch(error.message, /mongodb:\/\//);
      return true;
    }
  );
});
