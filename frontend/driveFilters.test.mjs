import assert from "node:assert/strict";
import test from "node:test";
import { readDriveFilters, driveQuery, shouldRevalidateDrives } from "./driveFilters.mjs";

test("a shared catalog URL round-trips the search text and status", () => {
  const filters = { search: "C++ & 数据 #1", status: "closed" };
  const query = driveQuery(filters);
  assert.equal(new URLSearchParams(query).get("status"), "closed");
  assert.deepEqual(readDriveFilters(query), filters);
  assert.deepEqual(readDriveFilters("?search=Design&status=open"), { search: "Design", status: "open" });
});

test("missing or unsupported statuses show all drives", () => {
  assert.deepEqual(readDriveFilters(""), { search: "", status: "all" });
  assert.deepEqual(readDriveFilters("?status=pending&search=QA"), { search: "QA", status: "all" });
});

test("clearing filters keeps unrelated query parameters", () => {
  const query = "?search=QA&status=open&tag=a&tag=b";
  assert.equal(driveQuery({ search: "", status: "all" }, query), "?tag=a&tag=b");
  assert.equal(driveQuery({ search: "", status: "all" }), "");
});

test("only local filter edits skip the catalog loader", () => {
  const args = {
    currentUrl: new URL("https://example.org/drives?search=QA"),
    nextUrl: new URL("https://example.org/drives?status=open"),
    defaultShouldRevalidate: true,
  };
  assert.equal(shouldRevalidateDrives(args), false);
  assert.equal(shouldRevalidateDrives({ ...args, formMethod: "POST" }), true);
  assert.equal(shouldRevalidateDrives({ ...args, nextUrl: args.currentUrl }), true);
  args.nextUrl.searchParams.set("page", "2");
  assert.equal(shouldRevalidateDrives(args), true);
  assert.equal(shouldRevalidateDrives({ ...args, defaultShouldRevalidate: false }), false);
});
