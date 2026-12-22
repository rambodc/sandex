import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allowedApps,
  assertSelfSafe,
  isBootstrapAdmin,
} from "../policy.js";

test("staff cannot be given the Users mini-app", () => {
  assert.deepEqual(allowedApps(["profile", "users"], "staff"), ["profile"]);
  assert.deepEqual(allowedApps(["profile"], "admin"), ["profile", "users"]);
});

test("an administrator cannot demote or disable their own account", () => {
  assert.throws(() => assertSelfSafe("a", "a", "staff", "active"));
  assert.throws(() => assertSelfSafe("a", "a", "admin", "disabled"));
  assert.doesNotThrow(() => assertSelfSafe("a", "b", "staff", "disabled"));
});

test("bootstrap admin email is recognized", () => {
  assert.equal(isBootstrapAdmin("rambodc@irobotx.io"), true);
  assert.equal(isBootstrapAdmin("someone@example.com"), false);
});
