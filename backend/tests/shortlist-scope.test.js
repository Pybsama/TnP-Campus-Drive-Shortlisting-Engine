const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const Company = require("../models/Company");
const Student = require("../models/Student");
const router = require("../routes/shortlist");

test("interactive shortlisting never widens a selected drive to all students", async (t) => {
  const emptyDrive = "507f1f77bcf86cd799439011";
  const activeDrive = "507f1f77bcf86cd799439012";
  const missingDrive = "507f1f77bcf86cd799439013";
  const candidates = [
    { name: "Eligible non-applicant", appliedDrives: [] },
    { name: "Eligible applicant", appliedDrives: [activeDrive] },
  ];
  const queries = [];
  let conflicts = [];
  t.mock.method(Student, "findOne", () => ({ select: () => ({ lean: async () => ({ appliedDrives: conflicts }) }) }));
  t.mock.method(Company, "findById", async (id) =>
    [emptyDrive, activeDrive].includes(id) ? { _id: id } : null);
  t.mock.method(Student, "exists", async ({ appliedDrives }) =>
    candidates.some((candidate) => candidate.appliedDrives.includes(appliedDrives)));
  t.mock.method(Student, "find", (query) => {
    queries.push(query);
    return { sort: async () => candidates.filter((candidate) =>
      !query.appliedDrives || candidate.appliedDrives.includes(query.appliedDrives)) };
  });
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    req.isAuthenticated = () => true;
    req.user = { role: "coordinator" };
    next();
  });
  app.use("/shortlist", router);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}/shortlist`;
  const send = (driveId) => fetch(url, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ driveId }),
  });

  let response = await send(emptyDrive);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true, count: 0, data: [] });
  assert.equal(queries.at(-1).appliedDrives, emptyDrive);

  response = await send(activeDrive);
  assert.deepEqual((await response.json()).data, [candidates[1]]);
  assert.equal(queries.at(-1).appliedDrives, activeDrive);

  response = await send("");
  assert.equal((await response.json()).count, 2);
  assert.equal(Object.hasOwn(queries.at(-1), "appliedDrives"), false);

  const queriesBefore = queries.length;
  response = await send(missingDrive);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).success, false);
  response = await send("bad-id");
  assert.equal(response.status, 400);
  assert.equal((await response.json()).success, false);
  assert.equal(queries.length, queriesBefore);

  conflicts = [emptyDrive];
  response = await send(emptyDrive);
  assert.equal(response.status, 403);
  assert.equal(queries.length, queriesBefore);

  response = await send(activeDrive);
  assert.equal(response.status, 200);
  assert.deepEqual(queries.at(-1).appliedDrives, { $eq: activeDrive, $nin: [emptyDrive] });
});
