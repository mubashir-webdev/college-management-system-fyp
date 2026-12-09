const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const os = require("node:os");
const path = require("node:path");
const { MongoMemoryServer } = require("mongodb-memory-server");
const request = require("supertest");

const app = require("../../src/app");
const User = require("../../src/models/User");
const Role = require("../../src/models/Role");
const Permission = require("../../src/models/Permission");
const clearPermissionCache =
  require("../../src/middleware/permissionMiddleware").clearPermissionCache;

let mongo;
let principalToken;

before(async () => {
  process.env.JWT_SECRET = "integration-only-signing-secret";
  assert.equal(process.env.MONGO_URI, undefined);
  mongo = await MongoMemoryServer.create();
  const { dbPath, port, tmpDir } = mongo.instanceInfo;
  assert.ok(tmpDir);
  assert.equal(dbPath, tmpDir);
  assert.ok(path.resolve(tmpDir).startsWith(path.resolve(os.tmpdir())));
  assert.ok(port > 0 && port < 65536);
  assert.notEqual(port, 27017);
  assert.notEqual(new URL(mongo.getUri()).pathname, "/college_management");
  await mongoose.connect(mongo.getUri());
  assert.equal(mongoose.connection.name, "test");

  await Role.create([
    { name: "principal", status: "active" },
    { name: "student", status: "active" },
    { name: "inactive-role", status: "inactive" },
  ]);
  await Permission.create([
    { role: "principal", permissions: ["*"], status: "active" },
    { role: "student", permissions: ["own_profile.view"], status: "active" },
  ]);

  const password = await bcrypt.hash("correct-password", 12);
  const principal = await User.create({
    name: "Integration Principal",
    email: "principal@integration.test",
    password,
    role: "principal",
    status: "active",
  });
  await User.create({
    name: "Inactive User",
    email: "inactive@integration.test",
    password,
    role: "principal",
    status: "inactive",
  });

  principalToken = jwt.sign({ id: principal._id }, process.env.JWT_SECRET);
});

after(async () => {
  clearPermissionCache();
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test("login success, failure, and inactive account are distinguished", async () => {
  const success = await request(app).post("/api/auth/login").send({
    email: "principal@integration.test",
    password: "correct-password",
  });
  assert.equal(success.status, 200);
  assert.equal(success.body.success, true);

  const failure = await request(app).post("/api/auth/login").send({
    email: "principal@integration.test",
    password: "wrong-password",
  });
  assert.equal(failure.status, 401);
  assert.equal(failure.body.message, "Invalid email or password");

  const inactive = await request(app).post("/api/auth/login").send({
    email: "inactive@integration.test",
    password: "correct-password",
  });
  assert.equal(inactive.status, 403);
});

test("permission middleware allows wildcard and denies inactive roles", async () => {
  const allowed = await request(app)
    .get("/api/students")
    .set("Authorization", `Bearer ${principalToken}`);
  assert.equal(allowed.status, 200);

  const inactiveUser = await User.create({
    name: "Inactive Role User",
    email: "inactive-role@integration.test",
    password: await bcrypt.hash("correct-password", 12),
    role: "inactive-role",
    status: "active",
  });
  const token = jwt.sign({ id: inactiveUser._id }, process.env.JWT_SECRET);
  const denied = await request(app)
    .get("/api/students")
    .set("Authorization", `Bearer ${token}`);
  assert.equal(denied.status, 403);
});

test("student create-list-get-update-deactivate and unique indexes work", async () => {
  const auth = { Authorization: `Bearer ${principalToken}` };
  const created = await request(app).post("/api/students").set(auth).send({
    studentId: "S-INT-1",
    name: " Integration Student ",
    email: " STUDENT@INTEGRATION.TEST ",
    department: " Science ",
    semester: 1,
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.student.name, "Integration Student");
  assert.equal(created.body.student.email, "student@integration.test");

  const duplicateEmail = await request(app)
    .post("/api/students")
    .set(auth)
    .send({
      studentId: "S-INT-2",
      name: "Duplicate Email",
      email: "student@integration.test",
      department: "Science",
      semester: 1,
    });
  assert.equal(duplicateEmail.status, 409);

  const duplicateId = await request(app).post("/api/students").set(auth).send({
    studentId: "S-INT-1",
    name: "Duplicate ID",
    department: "Science",
    semester: 1,
  });
  assert.equal(duplicateId.status, 409);

  const listed = await request(app)
    .get("/api/students?page=1&limit=20&search=Integration")
    .set(auth);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.total, 1);

  const get = await request(app).get("/api/students/S-INT-1").set(auth);
  assert.equal(get.status, 200);

  const updated = await request(app)
    .patch("/api/students/S-INT-1")
    .set(auth)
    .send({
      name: " Updated Student ",
    });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.student.name, "Updated Student");

  const deactivated = await request(app)
    .delete("/api/students/S-INT-1")
    .set(auth);
  assert.equal(deactivated.status, 200);
  assert.equal(deactivated.body.student.status, "inactive");
});

test("teacher and subject CRUD, duplicate IDs and duplicate emails/codes work", async () => {
  const auth = { Authorization: `Bearer ${principalToken}` };

  const teacher = await request(app).post("/api/teachers").set(auth).send({
    teacherId: "T-INT-1",
    name: " Integration Teacher ",
    email: " TEACHER@INTEGRATION.TEST ",
    department: " Science ",
  });
  assert.equal(teacher.status, 201);
  assert.equal(
    (
      await request(app).post("/api/teachers").set(auth).send({
        teacherId: "T-INT-2",
        name: "Duplicate Email",
        email: "teacher@integration.test",
        department: "Science",
      })
    ).status,
    409
  );
  assert.equal((await request(app).get("/api/teachers").set(auth)).status, 200);
  assert.equal(
    (await request(app).get("/api/teachers/T-INT-1").set(auth)).status,
    200
  );
  assert.equal(
    (
      await request(app)
        .patch("/api/teachers/T-INT-1")
        .set(auth)
        .send({ name: "Updated Teacher" })
    ).status,
    200
  );
  assert.equal(
    (await request(app).delete("/api/teachers/T-INT-1").set(auth)).status,
    200
  );

  const subject = await request(app).post("/api/subjects").set(auth).send({
    subjectCode: "SUB-INT-1",
    name: " Integration Subject ",
  });
  assert.equal(subject.status, 201);
  assert.equal(
    (
      await request(app).post("/api/subjects").set(auth).send({
        subjectCode: "SUB-INT-1",
        name: "Duplicate Subject",
      })
    ).status,
    409
  );
  assert.equal((await request(app).get("/api/subjects").set(auth)).status, 200);
  assert.equal(
    (await request(app).get("/api/subjects/SUB-INT-1").set(auth)).status,
    200
  );
  assert.equal(
    (
      await request(app)
        .patch("/api/subjects/SUB-INT-1")
        .set(auth)
        .send({ name: "Updated Subject" })
    ).status,
    200
  );
  assert.equal(
    (await request(app).delete("/api/subjects/SUB-INT-1").set(auth)).status,
    200
  );
});
