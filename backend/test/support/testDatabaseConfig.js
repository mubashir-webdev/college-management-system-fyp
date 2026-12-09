const { isIP } = require("node:net");

const TEST_DATABASE_NAME = "college_management_test";
const DATABASE_NAME_QUERY_KEYS = new Set(["dbname", "database"]);

const requiredUriError = () =>
  new TypeError("An explicit test MongoDB URI is required.");

const invalidUriError = () => new TypeError("The test MongoDB URI is invalid.");

const wrongDatabaseError = () =>
  new TypeError("The test MongoDB URI must target college_management_test.");

const ambiguousDatabaseError = () =>
  new TypeError(
    "The test MongoDB URI contains an ambiguous database selection."
  );

const getRawDatabasePath = (uri, schemeSeparator) => {
  const authorityStart = schemeSeparator + 3;
  const authorityAndPath = uri.slice(authorityStart);
  const firstDelimiter = authorityAndPath.search(/[/?#]/);

  if (firstDelimiter === -1 || authorityAndPath[firstDelimiter] !== "/") {
    return "";
  }

  const pathAndOptions = authorityAndPath.slice(firstDelimiter);
  const optionsStart = pathAndOptions.search(/[?#]/);
  return optionsStart === -1
    ? pathAndOptions
    : pathAndOptions.slice(0, optionsStart);
};

const validateTestDatabaseUri = (uri) => {
  if (typeof uri !== "string" || uri.trim() === "") {
    throw requiredUriError();
  }

  if (
    uri !== uri.trim() ||
    [...uri].some(
      (character) =>
        character.charCodeAt(0) <= 0x20 || character.charCodeAt(0) === 0x7f
    ) ||
    /%(?![0-9a-fA-F]{2})/.test(uri)
  ) {
    throw invalidUriError();
  }

  let parsedUri;
  try {
    parsedUri = new URL(uri);
  } catch {
    throw invalidUriError();
  }

  if (
    !["mongodb:", "mongodb+srv:"].includes(parsedUri.protocol) ||
    !parsedUri.hostname ||
    parsedUri.hash
  ) {
    throw invalidUriError();
  }

  if (
    parsedUri.protocol === "mongodb+srv:" &&
    (parsedUri.port ||
      parsedUri.hostname.includes(",") ||
      parsedUri.hostname.startsWith("[") ||
      isIP(parsedUri.hostname))
  ) {
    throw invalidUriError();
  }

  const schemeSeparator = uri.indexOf("://");
  if (
    schemeSeparator === -1 ||
    getRawDatabasePath(uri, schemeSeparator) !== `/${TEST_DATABASE_NAME}` ||
    parsedUri.pathname !== `/${TEST_DATABASE_NAME}`
  ) {
    throw wrongDatabaseError();
  }

  for (const [key] of parsedUri.searchParams) {
    if (DATABASE_NAME_QUERY_KEYS.has(key.toLowerCase())) {
      throw ambiguousDatabaseError();
    }
  }

  return Object.freeze({ databaseName: TEST_DATABASE_NAME });
};

module.exports = { validateTestDatabaseUri };
