import type { Profile, Status } from "../types";

export type AuthDestination =
  | "/signin"
  | "/pending"
  | "/portal"
  | "/request-access";

export function destinationForSession(options: {
  signedIn: boolean;
  profile: Profile | null;
}): AuthDestination {
  if (!options.signedIn) return "/signin";
  if (!options.profile) return "/request-access";
  if (options.profile.status === "pending" || options.profile.status === "disabled") {
    return "/pending";
  }
  if (options.profile.status === "active") return "/portal";
  return "/pending";
}

export function isBlockedStatus(status: Status | undefined) {
  return status === "pending" || status === "disabled";
}

export function errorMessage(error: unknown): string {
  const code =
    error && typeof error === "object" && "code" in error
      ? String((error as { code: string }).code)
      : "";
  if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(code)) {
    return "The email or password is incorrect.";
  }
  if (/email-already-in-use/.test(code)) {
    return "An account already exists for this email. Sign in instead.";
  }
  if (/expired-action-code|invalid-action-code/.test(code)) {
    return "This link has expired or has already been used. Request a new link.";
  }
  if (/weak-password/.test(code)) {
    return "Passwords must contain at least 6 characters.";
  }
  if (/too-many-requests/.test(code)) {
    return "Too many attempts. Please wait a few minutes and try again.";
  }
  if (/permission-denied|user-disabled/.test(code)) {
    return "This account does not have access.";
  }
  if (/network-request-failed/.test(code)) {
    return "The network request failed. Check your connection and try again.";
  }
  if (/configuration-not-found|operation-not-allowed/.test(code)) {
    return "Email and password sign-in is not enabled on the Sandex Firebase project yet.";
  }
  if (error instanceof Error && error.message.includes("Firebase is not configured")) {
    return "Sign-in is not configured yet. Add the Firebase environment values and try again.";
  }
  return "We could not complete that request. Please try again.";
}
