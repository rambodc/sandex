import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { getFirebaseStorage } from "./firebase";
import { updateOwnPhotoURL } from "./profile";

export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

export function avatarPath(uid: string) {
  return `users/${uid}/avatar`;
}

export function validateAvatarFile(file: File) {
  if (!file.type.startsWith("image/")) {
    return "Choose an image file.";
  }
  if (file.size >= AVATAR_MAX_BYTES) {
    return "Images must be smaller than 5 MB.";
  }
  return "";
}

export async function uploadAvatar(uid: string, file: File) {
  const problem = validateAvatarFile(file);
  if (problem) throw new Error(problem);
  const objectRef = ref(getFirebaseStorage(), avatarPath(uid));
  await uploadBytes(objectRef, file, { contentType: file.type });
  const photoURL = await getDownloadURL(objectRef);
  await updateOwnPhotoURL(uid, photoURL);
  return photoURL;
}

export async function removeAvatar(uid: string) {
  try {
    await deleteObject(ref(getFirebaseStorage(), avatarPath(uid)));
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code: string }).code)
        : "";
    if (code !== "storage/object-not-found") throw error;
  }
  await updateOwnPhotoURL(uid, "");
}
