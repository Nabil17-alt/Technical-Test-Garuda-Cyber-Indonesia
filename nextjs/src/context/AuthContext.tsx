"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  clearStoredToken,
  getStoredToken,
  registerUnauthorizedHandler,
  setStoredToken,
} from "@/lib/api-client";
import { loadingStore } from "@/lib/loading-store";
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/lib/services/auth";
import type { LoginPayload, RegisterPayload, User } from "@/types/api";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (payload: LoginPayload) => Promise<void>;
  signUp: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleUnauthorized = useCallback(() => {
    clearStoredToken();
    setUser(null);
    router.replace("/login");
  }, [router]);

  useEffect(() => {
    registerUnauthorizedHandler(handleUnauthorized);
  }, [handleUnauthorized]);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      const token = getStoredToken();
      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      loadingStore.set("auth-init", true);

      try {
        const response = await fetchCurrentUser();
        if (active) {
          setUser(response.user);
        }
      } catch {
        clearStoredToken();
        if (active) {
          setUser(null);
        }
      } finally {
        loadingStore.set("auth-init", false);
        if (active) {
          setIsLoading(false);
        }
      }
    }

    hydrateUser();

    return () => {
      active = false;
      loadingStore.set("auth-init", false);
    };
  }, []);

  const signIn = useCallback(async (payload: LoginPayload) => {
    loadingStore.set("auth-action", true, "Sedang masuk...");
    try {
      const response = await loginUser(payload);
      setStoredToken(response.token);
      setUser(response.user);
    } finally {
      loadingStore.set("auth-action", false);
    }
  }, []);

  const signUp = useCallback(async (payload: RegisterPayload) => {
    loadingStore.set("auth-action", true, "Mendaftarkan akun...");
    try {
      const response = await registerUser(payload);
      setStoredToken(response.token);
      setUser(response.user);
    } finally {
      loadingStore.set("auth-action", false);
    }
  }, []);

  const signOut = useCallback(async () => {
    loadingStore.set("auth-action", true, "Sedang keluar...");
    try {
      await logoutUser();
    } catch {
      // Clear local session even if the token was already invalidated on the server
    } finally {
      clearStoredToken();
      setUser(null);
      loadingStore.set("auth-action", false);
      router.push("/login");
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}

