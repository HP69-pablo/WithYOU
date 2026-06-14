import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { UserProfile } from "@/lib/types";
import {
  getCurrentUser,
  loginUser,
  loginWithGoogle,
  logoutUser,
  registerUser,
  updateUserProfile,
  onAuthStateChanged,
  auth,
} from "@/lib/authService";

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginGoogle: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Omit<UserProfile, "id" | "email" | "createdAt">>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await getCurrentUser();
        setUser(profile);
      } catch {
        setUser(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    const profile = await loginUser(email, password);
    setUser(profile);
  };

  const loginGoogle = async () => {
    const profile = await loginWithGoogle();
    setUser(profile);
  };

  const register = async (email: string, password: string, name: string) => {
    const profile = await registerUser(email, password, name);
    setUser(profile);
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  const updateProfile = async (updates: Partial<Omit<UserProfile, "id" | "email" | "createdAt">>) => {
    if (!user) return;
    const updated = await updateUserProfile(user.id, updates);
    setUser(updated);
  };

  const refreshUser = async () => {
    const profile = await getCurrentUser();
    setUser(profile);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginGoogle, register, logout, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
