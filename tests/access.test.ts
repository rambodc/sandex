import { describe, expect, it } from "vitest";
import { destinationForSession } from "../src/auth/access";
import type { Profile } from "../src/types";

const profile = (status: Profile["status"]): Profile => ({
  uid: "u1",
  email: "user@example.com",
  name: "User",
  title: "",
  phone: "",
  notes: "",
  photoURL: "",
  role: "staff",
  status,
  allowedApps: ["profile"],
});

describe("auth state transitions", () => {
  it("sends signed-out visitors to sign in", () => {
    expect(destinationForSession({ signedIn: false, profile: null })).toBe("/signin");
  });

  it("sends signed-in users without a profile to request access", () => {
    expect(destinationForSession({ signedIn: true, profile: null })).toBe("/request-access");
  });

  it("holds pending and disabled accounts on the pending screen", () => {
    expect(destinationForSession({ signedIn: true, profile: profile("pending") })).toBe("/pending");
    expect(destinationForSession({ signedIn: true, profile: profile("disabled") })).toBe("/pending");
  });

  it("lands active users on the portal", () => {
    expect(destinationForSession({ signedIn: true, profile: profile("active") })).toBe("/portal");
  });
});
