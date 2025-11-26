// Firebase client SDK initialization
// Fill the NEXT_PUBLIC_FIREBASE_* environment variables in a `.env.local` file.

import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  type Auth,
  browserLocalPersistence,
  setPersistence,
  GoogleAuthProvider,
} from "firebase/auth";
import {
  getFirestore,
  type Firestore,
} from "firebase/firestore";

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let googleProvider: GoogleAuthProvider | undefined;
let db: Firestore | undefined;

export const SUPERADMIN_EMAIL = "raresbirsan@icloud.com";

export function getFirebaseApp(): FirebaseApp {
  if (!app) {
    const firebaseConfig = {
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    };

    // Validate required environment variables
    if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId) {
      console.error(
        "Missing Firebase configuration. Please set NEXT_PUBLIC_FIREBASE_* environment variables."
      );
      throw new Error("Firebase configuration is missing");
    }

    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return app!;
}

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(getFirebaseApp());
    // Persist login between page reloads
    setPersistence(auth, browserLocalPersistence).catch(() => {
      // Ignore persistence errors; auth will still work with default settings
    });
  }
  return auth!;
}

export function getGoogleAuthProvider(): GoogleAuthProvider {
  if (!googleProvider) {
    googleProvider = new GoogleAuthProvider();
    // Remove prompt to allow automatic relogin
    // Only show account selector if user explicitly wants to switch
  }
  return googleProvider;
}

export function getFirestoreDb(): Firestore {
  if (!db) {
    db = getFirestore(getFirebaseApp());
  }
  return db!;
}


