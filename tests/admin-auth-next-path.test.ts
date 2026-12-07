import assert from "node:assert/strict";
import test from "node:test";
import { adminProjectIdForPath, normalizeAdminNextPath } from "../lib/adminAuth";

test("normalizeAdminNextPath allows July guest portal paths and query strings", () => {
  assert.equal(normalizeAdminNextPath("/july2026"), "/july2026");
  assert.equal(normalizeAdminNextPath("/july2026/houses"), "/july2026/houses");
  assert.equal(normalizeAdminNextPath("/july2026/fleet"), "/july2026/fleet");
  assert.equal(normalizeAdminNextPath("/july2026/map"), "/july2026/map");
  assert.equal(normalizeAdminNextPath("/july2026/itinerary"), "/july2026/itinerary");
  assert.equal(normalizeAdminNextPath("/july2026/arrival-card"), "/july2026/arrival-card");
  assert.equal(
    normalizeAdminNextPath("/july2026/guest/alex?t=abc123"),
    "/july2026/guest/alex?t=abc123"
  );
  assert.equal(normalizeAdminNextPath("/july2026/admin"), "/july2026/admin");
});

test("normalizeAdminNextPath rejects July admin sign-in and unsafe values", () => {
  assert.equal(normalizeAdminNextPath("/july2026/admin/sign-in"), "/quest/admin");
  assert.equal(normalizeAdminNextPath("//evil.example"), "/quest/admin");
  assert.equal(normalizeAdminNextPath("https://evil.example/july2026"), "/quest/admin");
  assert.equal(normalizeAdminNextPath(""), "/quest/admin");
});

test("adminProjectIdForPath maps Famous Land paths onto FamousAdmin project ids", () => {
  assert.equal(adminProjectIdForPath("/july2026"), "events");
  assert.equal(adminProjectIdForPath("/july2026/houses"), "events");
  assert.equal(adminProjectIdForPath("/july2026/admin"), "events");
  assert.equal(adminProjectIdForPath("/homes"), "homes");
  assert.equal(adminProjectIdForPath("/homes/manage"), "homes");
  assert.equal(adminProjectIdForPath("/quest/admin"), "quest");
  assert.equal(adminProjectIdForPath("/projects"), "projects");
  assert.equal(adminProjectIdForPath("/projects/sauna"), "projects");
  assert.equal(adminProjectIdForPath("/projects?x=1"), "projects");
  assert.equal(adminProjectIdForPath("/projectsx"), "quest");
  assert.equal(adminProjectIdForPath("/alex"), "alex");
});

test("normalizeAdminNextPath keeps /projects and its sub-paths", () => {
  assert.equal(normalizeAdminNextPath("/projects"), "/projects");
  assert.equal(normalizeAdminNextPath("/projects/sauna"), "/projects/sauna");
  assert.equal(normalizeAdminNextPath("/projectsx"), "/quest/admin");
});
