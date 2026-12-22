import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { randomBytes } from "node:crypto";
import {
  allowedApps,
  assertActive,
  assertSelfSafe,
  email,
  isBootstrapAdmin,
  publicProfile,
  role,
  status,
  text,
} from "./policy.js";

initializeApp();
const db = getFirestore();
const auth = getAuth();

const base = {
  region: "us-central1",
  maxInstances: 2,
  minInstances: 0,
  timeoutSeconds: 60,
  memory: "256MiB",
  cors: [
    "https://sandex-ca.web.app",
    "https://sandex-ca.firebaseapp.com",
    /^https:\/\/sandex-ca(?:--[a-z0-9-]+)?\.web\.app$/,
    /^http:\/\/(localhost|127\.0\.0\.1):\d+$/,
  ],
};

function endpoint(fn) {
  return onCall(base, async (request) => {
    try {
      return await fn(request);
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      if (["invalid-argument", "permission-denied", "failed-precondition"].includes(error.message)) {
        throw new HttpsError(error.message, "Request could not be accepted.");
      }
      console.error("Operation failed", { code: error.code || "internal" });
      throw new HttpsError("internal", "The request could not be completed.");
    }
  });
}

async function current(request, admin = false) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in required.");
  const user = await auth.getUser(request.auth.uid);
  if (user.disabled) throw new HttpsError("permission-denied", "Account disabled.");
  const ref = db.doc(`users/${user.uid}`);
  const snap = await ref.get();
  const profile = snap.data();
  assertActive(profile, admin);
  return { uid: user.uid, ref, profile, user };
}

async function inviteLink(address) {
  const generated = new URL(await auth.generatePasswordResetLink(address));
  return `/accept-invite${generated.search}`;
}

export const bootstrapAdmin = endpoint(async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in required.");
  const user = await auth.getUser(request.auth.uid);
  if (!isBootstrapAdmin(user.email)) {
    throw new HttpsError("permission-denied", "This account cannot bootstrap administration.");
  }
  const admins = await db.collection("users").where("role", "==", "admin").limit(20).get();
  const hasActiveAdmin = admins.docs.some((doc) => doc.data().status === "active");
  const ref = db.doc(`users/${user.uid}`);
  const existing = await ref.get();
  if (hasActiveAdmin && existing.data()?.role !== "admin") {
    return { promoted: false };
  }
  await ref.set(
    {
      email: (user.email || "").toLowerCase(),
      name: existing.data()?.name || user.displayName || "Rambod",
      title: existing.data()?.title || "",
      phone: existing.data()?.phone || "",
      notes: existing.data()?.notes || "",
      photoURL: existing.data()?.photoURL || "",
      role: "admin",
      status: "active",
      allowedApps: ["profile", "users"],
      createdAt: existing.data()?.createdAt || FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  return { promoted: true };
});

export const listUsers = endpoint(async (request) => {
  await current(request, true);
  const snap = await db.collection("users").limit(1000).get();
  return {
    users: snap.docs.map((doc) => publicProfile(doc.id, doc.data())),
  };
});

export const inviteUser = endpoint(async (request) => {
  await current(request, true);
  const address = email(request.data?.email);
  const name = text(request.data?.name, 100);
  const nextRole = role(request.data?.role);
  const apps = allowedApps(request.data?.allowedApps, nextRole);
  let user;
  try {
    user = await auth.getUserByEmail(address);
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    user = await auth.createUser({
      email: address,
      password: randomBytes(24).toString("base64url"),
      displayName: name,
    });
  }
  await db.doc(`users/${user.uid}`).set(
    {
      email: address,
      name,
      title: "",
      phone: "",
      notes: "",
      photoURL: "",
      role: nextRole,
      status: "active",
      allowedApps: apps,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  return { uid: user.uid, email: address, inviteLink: await inviteLink(address) };
});

export const updateUser = endpoint(async (request) => {
  const actor = await current(request, true);
  const uid = text(request.data?.uid, 128);
  const nextRole = role(request.data?.role);
  const nextStatus = status(request.data?.status);
  const apps = allowedApps(request.data?.allowedApps, nextRole);
  assertSelfSafe(actor.uid, uid, nextRole, nextStatus);
  const ref = db.doc(`users/${uid}`);
  const snap = await ref.get();
  if (!snap.exists) throw new HttpsError("not-found", "User not found.");
  await ref.update({
    role: nextRole,
    status: nextStatus,
    allowedApps: apps,
    ...(request.data?.name !== undefined ? { name: text(request.data.name, 100, false) } : {}),
    updatedAt: FieldValue.serverTimestamp(),
  });
  await auth.updateUser(uid, { disabled: nextStatus === "disabled" });
  const updated = await ref.get();
  return publicProfile(uid, updated.data());
});
