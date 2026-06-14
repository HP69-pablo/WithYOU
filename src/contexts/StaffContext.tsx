import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { StaffProfile } from "@/lib/types";
import { getStaffProfile, loginStaff, logoutStaff, registerStaff } from "@/lib/staffService";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { StaffRole } from "@/lib/types";

interface StaffContextType {
  staff: StaffProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, role: StaffRole) => Promise<void>;
  logout: () => Promise<void>;
  refreshStaff: () => Promise<void>;
}

const StaffContext = createContext<StaffContextType | null>(null);

export function StaffProvider({ children }: { children: ReactNode }) {
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setStaff(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await getStaffProfile(firebaseUser.uid);
        setStaff(profile);
      } catch {
        setStaff(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    const profile = await loginStaff(email, password);
    setStaff(profile);
  };

  const register = async (email: string, password: string, name: string, role: StaffRole) => {
    const profile = await registerStaff(email, password, name, role);
    setStaff(profile);
  };

  const logout = async () => {
    await logoutStaff();
    setStaff(null);
  };

  const refreshStaff = async () => {
    const u = auth.currentUser;
    if (!u) return;
    try {
      const profile = await getStaffProfile(u.uid);
      setStaff(profile);
    } catch { /* ignore */ }
  };

  return (
    <StaffContext.Provider value={{ staff, loading, login, register, logout, refreshStaff }}>
      {children}
    </StaffContext.Provider>
  );
}

export function useStaff() {
  const ctx = useContext(StaffContext);
  if (!ctx) throw new Error("useStaff must be used within StaffProvider");
  return ctx;
}

// Safe variant for components mounted globally (e.g. RedAlertOverlay) that
// may render outside StaffProvider on patient routes. Returns null staff
// instead of throwing.
export function useStaffOptional() {
  const ctx = useContext(StaffContext);
  return { staff: ctx?.staff ?? null };
}
