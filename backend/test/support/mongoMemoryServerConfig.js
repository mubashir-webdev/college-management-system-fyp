const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const compareVersions = (left, right) => {
  const leftParts = left.split(".").map(Number);
  const rightParts = right.split(".").map(Number);
  for (
    let index = 0;
    index < Math.max(leftParts.length, rightParts.length);
    index += 1
  ) {
    const difference = (rightParts[index] || 0) - (leftParts[index] || 0);
    if (difference !== 0) return difference;
  }
  return 0;
};

const findSystemBinary = ({
  env = process.env,
  platform = process.platform,
  existsSync = fs.existsSync,
  readdirSync = fs.readdirSync,
} = {}) => {
  const executableName = platform === "win32" ? "mongod.exe" : "mongod";

  if (env.MONGOMS_SYSTEM_BINARY) {
    return env.MONGOMS_SYSTEM_BINARY;
  }

  const pathEntries = (env.PATH || "").split(path.delimiter).filter(Boolean);
  for (const entry of pathEntries) {
    const candidate = path.resolve(entry, executableName);
    if (existsSync(candidate)) return candidate;
  }

  if (platform === "win32") {
    const installRoot = path.join(
      env.ProgramFiles || "C:\\Program Files",
      "MongoDB",
      "Server"
    );
    if (existsSync(installRoot)) {
      const versions = readdirSync(installRoot, { withFileTypes: true })
        .filter(
          (entry) => entry.isDirectory() && /^\d+(?:\.\d+)*$/.test(entry.name)
        )
        .map((entry) => entry.name)
        .sort(compareVersions);

      for (const version of versions) {
        const candidate = path.join(
          installRoot,
          version,
          "bin",
          executableName
        );
        if (existsSync(candidate)) return candidate;
      }
    }
  }

  throw new Error(
    "No local mongod binary was found. Install MongoDB or set MONGOMS_SYSTEM_BINARY and MONGOMS_VERSION."
  );
};

const getBinaryVersion = (binary, runBinary = execFileSync) => {
  let output;
  try {
    output = runBinary(binary, ["--version"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    throw new Error(
      "Could not read the local mongod version; check MONGOMS_SYSTEM_BINARY."
    );
  }

  const match = /db version v?(\d+\.\d+\.\d+)/i.exec(output);
  if (!match) {
    throw new Error(
      "Could not determine the local mongod version from its --version output."
    );
  }
  return match[1];
};

const configureMongoMemoryServer = (env = process.env, options = {}) => {
  const binary = findSystemBinary({ ...options, env });
  if (!options.existsSync && !fs.existsSync(binary)) {
    throw new Error(
      "The configured MONGOMS_SYSTEM_BINARY does not exist; set it to an installed mongod binary."
    );
  }
  if (options.existsSync && !options.existsSync(binary)) {
    throw new Error(
      "The configured MONGOMS_SYSTEM_BINARY does not exist; set it to an installed mongod binary."
    );
  }

  env.MONGOMS_SYSTEM_BINARY = binary;
  env.MONGOMS_VERSION = getBinaryVersion(binary, options.execFileSync);
  env.MONGOMS_RUNTIME_DOWNLOAD = "false";
  return { binary, version: env.MONGOMS_VERSION };
};

module.exports = {
  configureMongoMemoryServer,
  findSystemBinary,
  getBinaryVersion,
};
