const assert = require("node:assert/strict");
const { test } = require("node:test");

const {
  configureMongoMemoryServer,
  findSystemBinary,
} = require("./support/mongoMemoryServerConfig");

test("keeps a configured binary and detects its version without downloading", () => {
  const binary = "C:\\mongo\\bin\\mongod.exe";
  const env = { MONGOMS_SYSTEM_BINARY: binary, MONGOMS_VERSION: "old-version" };
  const config = configureMongoMemoryServer(env, {
    platform: "win32",
    existsSync: () => true,
    execFileSync: (executable, args) => {
      assert.equal(executable, binary);
      assert.deepEqual(args, ["--version"]);
      return "db version v9.0.9\n";
    },
  });

  assert.deepEqual(config, { binary, version: "9.0.9" });
  assert.equal(env.MONGOMS_SYSTEM_BINARY, binary);
  assert.equal(env.MONGOMS_VERSION, "9.0.9");
  assert.equal(env.MONGOMS_RUNTIME_DOWNLOAD, "false");
});

test("discovers mongod from PATH when no binary is configured", () => {
  const binary = "C:\\tools\\mongod.exe";
  const found = findSystemBinary({
    env: { PATH: "C:\\tools" },
    platform: "win32",
    existsSync: (candidate) => candidate === binary,
  });

  assert.equal(found, binary);
});

test("selects the newest installed Windows server folder", () => {
  const installRoot = "C:\\Program Files\\MongoDB\\Server";
  const newestBinary = `${installRoot}\\9.0\\bin\\mongod.exe`;
  const env = { ProgramFiles: "C:\\Program Files", PATH: "" };
  const found = findSystemBinary({
    env,
    platform: "win32",
    existsSync: (candidate) =>
      candidate === installRoot || candidate === newestBinary,
    readdirSync: () => [
      { name: "8.0", isDirectory: () => true },
      { name: "9.0", isDirectory: () => true },
    ],
  });

  assert.equal(found, newestBinary);
});

test("reports a clear error instead of falling back to a binary download", () => {
  assert.throws(
    () =>
      findSystemBinary({
        env: { PATH: "" },
        platform: "linux",
        existsSync: () => false,
      }),
    /Install MongoDB or set MONGOMS_SYSTEM_BINARY and MONGOMS_VERSION/
  );
});
