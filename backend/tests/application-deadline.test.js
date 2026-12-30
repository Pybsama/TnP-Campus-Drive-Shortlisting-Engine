const test = require("node:test");
const assert = require("node:assert/strict");
const Company = require("../models/Company");
const { renderApplyForm, submitApplication } = require("../controllers/driveController");

test("the application page reports whether the drive is closed", async (t) => {
  const drive = { deadline: new Date("2099-01-01") };
  t.mock.method(Company, "findById", async () => drive);
  const req = { params: { id: "drive" }, get: () => "application/json" };
  const res = { req, locals: {}, json: t.mock.fn() };

  await renderApplyForm(req, res, assert.fail);
  const open = res.json.mock.calls[0].arguments[0];
  assert.equal(open.page, "Application");
  assert.equal(open.data.applicationsClosed, false);

  drive.deadline = new Date("2000-01-01");
  await renderApplyForm(req, res, assert.fail);
  const closed = res.json.mock.calls[1].arguments[0];
  assert.equal(closed.data.applicationsClosed, true);
});

test("a drive that closes after the form loads still rejects submissions", async (t) => {
  t.mock.method(Company, "findById", async () => ({ deadline: new Date("2000-01-01") }));
  const req = {
    params: { id: "drive" },
    user: { fullName: "Test Student" },
    body: { rollNo: "1", branch: "MCA", resumeLink: "https://example.com/resume" },
    flash: t.mock.fn(),
  };
  const res = { redirect: t.mock.fn() };

  await submitApplication(req, res, assert.fail);
  assert.deepEqual(req.flash.mock.calls[0].arguments, ["error", "Applications for this drive are closed."]);
  assert.deepEqual(res.redirect.mock.calls[0].arguments, ["/drives"]);
});
