import { httpsCallable } from "firebase/functions";
import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb, getFirebaseFunctions } from "./firebase";
import { normalizeProfile } from "./profile";
import type { MiniAppId, Profile, Role, Status } from "./types";

async function call<I, O>(name: string, data: I): Promise<O> {
  const result = await httpsCallable<I, O>(getFirebaseFunctions(), name)(data);
  return result.data;
}

export async function listUsers(): Promise<Profile[]> {
  try {
    const result = await call<Record<string, never>, { users: Profile[] }>(
      "listUsers",
      {},
    );
    return result.users;
  } catch {
    const snap = await getDocs(collection(getFirebaseDb(), "users"));
    return snap.docs.map((item) =>
      normalizeProfile(item.id, item.data() as Record<string, unknown>),
    );
  }
}

export async function updateManagedUser(input: {
  uid: string;
  role: Role;
  status: Status;
  allowedApps: MiniAppId[];
  name?: string;
}) {
  try {
    return await call<typeof input, Profile>("updateUser", input);
  } catch {
    await updateDoc(doc(getFirebaseDb(), "users", input.uid), {
      role: input.role,
      status: input.status,
      allowedApps: input.allowedApps.includes("profile")
        ? input.allowedApps
        : ["profile", ...input.allowedApps],
      ...(input.name !== undefined ? { name: input.name } : {}),
      updatedAt: serverTimestamp(),
    });
    return null;
  }
}

export async function inviteUser(input: {
  email: string;
  name: string;
  role: Role;
  allowedApps: MiniAppId[];
}) {
  return call<
    typeof input,
    { uid: string; email: string; inviteLink: string | null }
  >("inviteUser", input);
}

export async function bootstrapAdmin() {
  return call<Record<string, never>, { promoted: boolean }>("bootstrapAdmin", {});
}
