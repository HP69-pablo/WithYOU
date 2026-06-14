import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Locale, t as translate, isRtl } from "@/lib/i18n";
import { getDdr, saveDdr, clearDdr, getLocale, saveLocale } from "@/lib/storage";
import { calculatePregnancy, PregnancyInfo } from "@/lib/pregnancy";
import { getPregnancyData } from "@/lib/authService";
import { useAuth } from "@/contexts/AuthContext";

interface AppContextType {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  rtl: boolean;
  ddr: Date | null;
  setDdr: (d: Date) => void;
  resetDdr: () => void;
  pregnancy: PregnancyInfo | null;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [locale, setLocaleState] = useState<Locale>(getLocale());
  const [ddr, setDdrState] = useState<Date | null>(getDdr());
  const [pregnancy, setPregnancy] = useState<PregnancyInfo | null>(null);

  // Load DDR from Firestore when user logs in and localStorage is empty
  // Always pull DDR from Firestore when a user is signed in, so changes made
  // by a midwife (or on another device) are reflected on the patient side.
  useEffect(() => {
    if (!user) return;
    getPregnancyData(user.id).then((data) => {
      if (data?.ddr) {
        const date = new Date(data.ddr);
        const local = getDdr();
        if (!local || local.getTime() !== date.getTime()) {
          setDdrState(date);
          saveDdr(date);
        }
      }
    }).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (ddr) {
      setPregnancy(calculatePregnancy(ddr));
      const interval = setInterval(() => {
        setPregnancy(calculatePregnancy(ddr));
      }, 60000);
      return () => clearInterval(interval);
    } else {
      setPregnancy(null);
    }
  }, [ddr]);

  const setLocale = (l: Locale) => {
    setLocaleState(l);
    saveLocale(l);
  };

  // Apply dir + lang on <html> so Radix portals (Dialog, Toast, Popover,
  // Dropdown) — which render outside the React tree — also get correct
  // bidi context. Without this, Arabic strings mixed with parentheses /
  // numbers render mangled inside dialogs.
  useEffect(() => {
    const dir = isRtl(locale) ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
  }, [locale]);

  const setDdr = (d: Date) => {
    setDdrState(d);
    saveDdr(d);
  };

  const resetDdr = () => {
    setDdrState(null);
    clearDdr();
  };

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t: (key: string) => translate(key, locale),
        rtl: isRtl(locale),
        ddr,
        setDdr,
        resetDdr,
        pregnancy,
      }}
    >
      <div dir={isRtl(locale) ? "rtl" : "ltr"}>{children}</div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
