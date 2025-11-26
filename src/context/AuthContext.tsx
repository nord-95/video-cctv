/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getFirebaseAuth,
  getFirestoreDb,
  getGoogleAuthProvider,
  SUPERADMIN_EMAIL,
} from "@/lib/firebase";

type Role = "superadmin" | "user";

export interface AppUser {
  uid: string;
  email: string | null;
  role: Role;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    try {
      const auth = getFirebaseAuth();
      const db = getFirestoreDb();

      const unsubscribe = onAuthStateChanged(
        auth,
        async (firebaseUser: User | null) => {
          if (!mounted) return;

          if (!firebaseUser) {
            setUser(null);
            setLoading(false);
            return;
          }

          try {
            const userRef = doc(db, "users", firebaseUser.uid);
            const snap = await getDoc(userRef);

            let role: Role = "user";

            // Superadmin by hard-coded email
            if (firebaseUser.email === SUPERADMIN_EMAIL) {
              role = "superadmin";
            }

            if (!snap.exists()) {
              await setDoc(userRef, {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                role,
                createdAt: serverTimestamp(),
              });
            } else {
              const data = snap.data() as { role?: Role };
              role = data.role ?? role;
            }

            if (mounted) {
              setUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                role,
              });
              setLoading(false);
            }
          } catch (error) {
            console.error("Error loading user data:", error);
            if (mounted) {
              setLoading(false);
            }
          }
        },
        (error) => {
          console.error("Auth state change error:", error);
          if (mounted) {
            setLoading(false);
          }
        }
      );

      return () => {
        mounted = false;
        unsubscribe();
      };
    } catch (error) {
      console.error("Firebase initialization error:", error);
      if (mounted) {
        setLoading(false);
      }
    }
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    async signIn(email, password) {
      const auth = getFirebaseAuth();
      await signInWithEmailAndPassword(auth, email, password);
    },
    async signUp(email, password) {
      const auth = getFirebaseAuth();
      await createUserWithEmailAndPassword(auth, email, password);
    },
    async signInWithGoogle() {
      const auth = getFirebaseAuth();
      const provider: GoogleAuthProvider = getGoogleAuthProvider();
      await signInWithPopup(auth, provider);
    },
    async logout() {
      const auth = getFirebaseAuth();
      await signOut(auth);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}


