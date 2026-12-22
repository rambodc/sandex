import { describe, expect, it } from "vitest";
import { canOpenApp, visibleMiniApps } from "../src/portal/miniApps";
import type { Profile } from "../src/types";

const staff: Profile = {
  uid: "staff",
  email: "staff@example.com",
  name: "Staff",
  title: "",
  phone: "",
  notes: "",
  photoURL: "",
  role: "staff",
  status: "active",
  allowedApps: ["profile"],
};

const admin: Profile = {
  ...staff,
  uid: "admin",
  email: "admin@example.com",
  role: "admin",
  allowedApps: ["profile", "users"],
};

describe("mini-app permissions", () => {
  it("lets active staff open Profile only", () => {
    expect(visibleMiniApps(staff).map((app) => app.id)).toEqual(["profile"]);
    expect(canOpenApp(staff, "users")).toBe(false);
  });

  it("lets active admins open Profile and Users", () => {
    expect(visibleMiniApps(admin).map((app) => app.id)).toEqual(["profile", "users"]);
  });

  it("hides every mini-app until the account is active", () => {
    expect(visibleMiniApps({ ...staff, status: "pending" })).toHaveLength(0);
    expect(visibleMiniApps({ ...admin, status: "disabled" })).toHaveLength(0);
  });
});
