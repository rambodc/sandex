export const BOOTSTRAP_ADMIN_EMAILS = (
  process.env.BOOTSTRAP_ADMIN_EMAILS || "rambodc@irobotx.io"
)
  .split(",")
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

export const MINI_APP_IDS = ["profile", "users"];

export function text(value, max, required = true) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new Error("invalid-argument");
  }
  return value.trim();
}

export function email(value) {
  const next = text(value, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) throw new Error("invalid-argument");
  return next;
}

export function role(value) {
  if (value !== "admin" && value !== "staff") throw new Error("invalid-argument");
  return value;
}

export function status(value) {
  if (!["pending", "active", "disabled"].includes(value)) {
    throw new Error("invalid-argument");
  }
  return value;
}

export function allowedApps(value, nextRole) {
  const apps = Array.isArray(value) ? value : ["profile"];
  if (apps.some((id) => !MINI_APP_IDS.includes(id))) throw new Error("invalid-argument");
  const unique = [...new Set(["profile", ...apps])];
  return nextRole === "admin" ? ["profile", "users"] : unique.filter((id) => id !== "users");
}

export function isBootstrapAdmin(address) {
  return BOOTSTRAP_ADMIN_EMAILS.includes(String(address || "").toLowerCase());
}

export function assertActive(profile, admin = false) {
  if (!profile || profile.status !== "active") throw new Error("permission-denied");
  if (admin && profile.role !== "admin") throw new Error("permission-denied");
}

export function assertSelfSafe(actorUid, targetUid, nextRole, nextStatus) {
  if (actorUid === targetUid && (nextRole !== "admin" || nextStatus !== "active")) {
    throw new Error("failed-precondition");
  }
}

export function publicProfile(uid, data) {
  return {
    uid,
    email: data.email || "",
    name: data.name || "",
    title: data.title || "",
    phone: data.phone || "",
    notes: data.notes || "",
    photoURL: data.photoURL || "",
    role: data.role,
    status: data.status,
    allowedApps: data.allowedApps || ["profile"],
  };
}
