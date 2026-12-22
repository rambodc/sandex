import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

const projectId =
  process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || "sandex-ca";

initializeApp({
  projectId,
  credential: {
    getAccessToken: async () => ({
      access_token: execFileSync("gcloud", ["auth", "print-access-token"], {
        encoding: "utf8",
      }).trim(),
      expires_in: 3500,
    }),
  },
});

const email = (process.env.BOOTSTRAP_ADMIN_EMAILS || "rambodc@irobotx.io")
  .split(",")[0]
  .trim()
  .toLowerCase();
const auth = getAuth();
const db = getFirestore();

let user;
try {
  user = await auth.getUserByEmail(email);
} catch (error) {
  if (error.code !== "auth/user-not-found") throw error;
  user = await auth.createUser({
    email,
    password: randomBytes(24).toString("base64url"),
    displayName: "Rambod",
  });
}

const ref = db.doc(`users/${user.uid}`);
const existing = await ref.get();
await ref.set(
  {
    email,
    name: existing.data()?.name || "Rambod",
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

console.log(`Administrator profile ready for ${email} (${user.uid}).`);
if (process.argv.includes("--send-setup")) {
  const link = await auth.generatePasswordResetLink(email);
  console.log("Password setup link:");
  console.log(link);
}
