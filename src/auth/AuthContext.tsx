import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { firebaseConfigured, getFirebaseAuth } from "../firebase";
import { readProfile } from "../profile";
import type { Profile } from "../types";
import { destinationForSession } from "./access";

type AuthState = {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  destination: ReturnType<typeof destinationForSession>;
};

const Context = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(firebaseConfigured);

  const loadProfile = async (next: User | null) => {
    if (!next) {
      setProfile(null);
      return;
    }
    try {
      setProfile(await readProfile(next.uid));
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    if (!firebaseConfigured) return;
    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, (next) => {
      setUser(next);
      void loadProfile(next).finally(() => setLoading(false));
    });
  }, []);

  useEffect(() => {
    if (!firebaseConfigured || !user) return;
    const refreshOnFocus = () => {
      void loadProfile(user);
    };
    const interval = window.setInterval(refreshOnFocus, 30000);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [user]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      profile,
      loading,
      configured: firebaseConfigured,
      refresh: async () => {
        if (!firebaseConfigured) return;
        const current = getFirebaseAuth().currentUser;
        setUser(current);
        await loadProfile(current);
      },
      logout: async () => {
        if (firebaseConfigured) await signOut(getFirebaseAuth());
        setUser(null);
        setProfile(null);
      },
      destination: destinationForSession({
        signedIn: Boolean(user),
        profile,
      }),
    }),
    [user, profile, loading],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error("AuthProvider is missing");
  return value;
}
