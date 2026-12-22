import { readFileSync } from "node:fs";
import { after, before, test } from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getBytes } from "firebase/storage";

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-sandex",
    firestore: { rules: readFileSync("firestore.rules", "utf8") },
    storage: { rules: readFileSync("storage.rules", "utf8") },
  });
});

after(async () => {
  await env.cleanup();
});

const pending = {
  email: "new@example.com",
  name: "New User",
  title: "",
  phone: "",
  notes: "",
  role: "staff",
  status: "pending",
  allowedApps: ["profile"],
  createdAt: new Date(),
  updatedAt: new Date(),
};

test("a new user can create only their own pending staff profile", async () => {
  const alice = env.authenticatedContext("alice", { email: "new@example.com" });
  await assertSucceeds(setDoc(doc(alice.firestore(), "users/alice"), pending));
  await assertFails(
    setDoc(doc(alice.firestore(), "users/alice"), { ...pending, role: "admin", status: "active" }),
  );
});

test("users cannot change their own role or status", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/alice"), pending);
  });
  const alice = env.authenticatedContext("alice", { email: "new@example.com" });
  await assertSucceeds(
    updateDoc(doc(alice.firestore(), "users/alice"), {
      name: "Alice",
      title: "Engineer",
      phone: "",
      notes: "",
      updatedAt: new Date(),
    }),
  );
  await assertFails(updateDoc(doc(alice.firestore(), "users/alice"), { status: "active" }));
});

test("active admins can approve pending users and strangers cannot read profiles", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/admin"), {
      ...pending,
      email: "admin@example.com",
      role: "admin",
      status: "active",
      allowedApps: ["profile", "users"],
    });
    await setDoc(doc(context.firestore(), "users/alice"), pending);
  });
  const admin = env.authenticatedContext("admin", { email: "admin@example.com" });
  await assertSucceeds(
    updateDoc(doc(admin.firestore(), "users/alice"), {
      ...pending,
      status: "active",
    }),
  );
  const stranger = env.authenticatedContext("bob", { email: "bob@example.com" });
  await assertFails(getDoc(doc(stranger.firestore(), "users/alice")));
});

test("active users can write only their own image avatar", async () => {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "users/alice"), {
      ...pending,
      status: "active",
    });
    await setDoc(doc(context.firestore(), "users/admin"), {
      ...pending,
      email: "admin@example.com",
      role: "admin",
      status: "active",
      allowedApps: ["profile", "users"],
    });
  });
  const image = new Uint8Array([137, 80, 78, 71]);
  const alice = env.authenticatedContext("alice", { email: "new@example.com" });
  await assertSucceeds(
    uploadBytes(ref(alice.storage(), "users/alice/avatar"), image, {
      contentType: "image/png",
    }),
  );
  await assertFails(
    uploadBytes(ref(alice.storage(), "users/admin/avatar"), image, {
      contentType: "image/png",
    }),
  );
  await assertFails(
    uploadBytes(ref(alice.storage(), "users/alice/avatar"), image, {
      contentType: "text/plain",
    }),
  );
  const admin = env.authenticatedContext("admin", { email: "admin@example.com" });
  await assertSucceeds(getBytes(ref(admin.storage(), "users/alice/avatar")));
  const stranger = env.authenticatedContext("bob", { email: "bob@example.com" });
  await assertFails(getBytes(ref(stranger.storage(), "users/alice/avatar")));
});
