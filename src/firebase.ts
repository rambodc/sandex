import { initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore";
import {
  connectFunctionsEmulator,
  getFunctions,
  type Functions,
} from "firebase/functions";
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from "firebase/storage";

const fallback = {
  apiKey: "AIzaSyC0TJo8B0JEJMYkbWbRUN3_CcgqY3sQukM",
  authDomain: "sandex-ca.firebaseapp.com",
  projectId: "sandex-ca",
  storageBucket: "sandex-ca.firebasestorage.app",
  messagingSenderId: "369808615121",
  appId: "1:369808615121:web:40921f218767a096f847f0",
};

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || fallback.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || fallback.authDomain,
  projectId:
    import.meta.env.VITE_EMULATORS === "true"
      ? "demo-sandex"
      : import.meta.env.VITE_FIREBASE_PROJECT_ID || fallback.projectId,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || fallback.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    fallback.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || fallback.appId,
};

export const firebaseConfigured = Boolean(
  config.apiKey && config.projectId && config.appId,
);

let app: FirebaseApp | undefined;
let authInstance: Auth | undefined;
let dbInstance: Firestore | undefined;
let functionsInstance: Functions | undefined;
let storageInstance: FirebaseStorage | undefined;

function ensureApp() {
  if (!firebaseConfigured) {
    throw new Error("Firebase is not configured. Add the VITE_FIREBASE_* values.");
  }
  if (!app) {
    app = initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });
    authInstance = getAuth(app);
    dbInstance = getFirestore(app);
    functionsInstance = getFunctions(app, "us-central1");
    storageInstance = getStorage(app);
    if (import.meta.env.VITE_EMULATORS === "true") {
      connectAuthEmulator(authInstance, "http://127.0.0.1:9099", {
        disableWarnings: true,
      });
      connectFirestoreEmulator(dbInstance, "127.0.0.1", 8080);
      connectFunctionsEmulator(functionsInstance, "127.0.0.1", 5001);
      connectStorageEmulator(storageInstance, "127.0.0.1", 9199);
    }
  }
  return app;
}

export function getFirebaseAuth() {
  ensureApp();
  return authInstance!;
}

export function getFirebaseDb() {
  ensureApp();
  return dbInstance!;
}

export function getFirebaseFunctions() {
  ensureApp();
  return functionsInstance!;
}

export function getFirebaseStorage() {
  ensureApp();
  return storageInstance!;
}
