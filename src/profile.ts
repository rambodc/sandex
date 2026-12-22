import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseAuth, getFirebaseDb } from "./firebase";
import type { MiniAppId, Profile, Role, Status } from "./types";

const APP_IDS: MiniAppId[] = ["profile", "users"];

export function normalizeProfile(uid: string, data: Record<string, unknown>): Profile {
  const allowed = Array.isArray(data.allowedApps)
    ? data.allowedApps.filter((id): id is MiniAppId => APP_IDS.includes(id as MiniAppId))
    : (["profile"] as MiniAppId[]);
  return {
    uid,
    email: String(data.email || ""),
    name: String(data.name || ""),
    title: String(data.title || ""),
    phone: String(data.phone || ""),
    notes: String(data.notes || ""),
    photoURL: String(data.photoURL || ""),
    role: data.role === "admin" ? "admin" : "staff",
    status:
      data.status === "active" || data.status === "disabled"
        ? data.status
        : "pending",
    allowedApps: allowed.includes("profile") ? allowed : ["profile", ...allowed],
  };
}

export async function readProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(doc(getFirebaseDb(), "users", uid));
  if (!snap.exists()) return null;
  return normalizeProfile(uid, snap.data() as Record<string, unknown>);
}

export async function createPendingProfile(input: {
  uid: string;
  email: string;
  name: string;
}) {
  await setDoc(doc(getFirebaseDb(), "users", input.uid), {
    email: input.email.trim(),
    name: input.name.trim(),
    title: "",
    phone: "",
    notes: "",
    photoURL: "",
    role: "staff" satisfies Role,
    status: "pending" satisfies Status,
    allowedApps: ["profile"],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateOwnProfile(
  uid: string,
  fields: Pick<Profile, "name" | "title" | "phone" | "notes">,
) {
  await updateDoc(doc(getFirebaseDb(), "users", uid), {
    name: fields.name.trim(),
    title: fields.title.trim(),
    phone: fields.phone.trim(),
    notes: fields.notes.trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateOwnPhotoURL(uid: string, photoURL: string) {
  await updateDoc(doc(getFirebaseDb(), "users", uid), {
    photoURL,
    updatedAt: serverTimestamp(),
  });
}

export async function currentProfile() {
  const user = getFirebaseAuth().currentUser;
  if (!user) return null;
  return readProfile(user.uid);
}
