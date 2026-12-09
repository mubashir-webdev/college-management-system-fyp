const path = require("node:path");
const { spawnSync } = require("node:child_process");
const dotenv = require("dotenv");
const {
  configureMongoMemoryServer,
} = require("../test/support/mongoMemoryServerConfig");

const backendDirectory = path.join(__dirname, "..");
dotenv.config({ path: path.join(backendDirectory, ".env") });

try {
  const { binary, version } = configureMongoMemoryServer();
  const childEnvironment = {
    ...process.env,
    MONGOMS_SYSTEM_BINARY: binary,
    MONGOMS_VERSION: version,
    MONGOMS_RUNTIME_DOWNLOAD: "false",
  };
  for (const key of [
    "MONGO_URI",
    "JWT_SECRET",
    "INITIAL_ADMIN_NAME",
    "INITIAL_ADMIN_EMAIL",
    "INITIAL_ADMIN_PASSWORD",
    "NEW_PRINCIPAL_PASSWORD",
  ]) {
    delete childEnvironment[key];
  }

  const result = spawnSync(
    process.execPath,
    ["--test", "test/integration/*.test.js"],
    {
      cwd: backendDirectory,
      env: childEnvironment,
      stdio: "inherit",
    }
  );

  if (result.error) {
    console.error("Integration test runner failed:", result.error.name);
    process.exitCode = 1;
  } else {
    process.exitCode = Number.isInteger(result.status) ? result.status : 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
