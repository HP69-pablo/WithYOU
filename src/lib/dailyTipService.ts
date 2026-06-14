import { supabase } from "@/integrations/supabase/client";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { listAssessmentsByLinkedPatient } from "./protocolService";
import type { Locale } from "./i18n";
import { sanitizeAIText } from "./sanitizeAI";

export interface DailyTip {
  physicalChange: string;
  reassurance: string;
  suggestion: string;
  emoji: string;
}

export interface DailyCheckin {
  mood?: string;
  symptoms?: string;
  updatedAt?: string;
}

const CACHE_KEY = "withyou_daily_tip_v2";

interface CachedTip {
  date: string; // YYYY-MM-DD
  week: number;
  locale: string;
  mood?: string;
  tip: DailyTip;
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getCachedTip(week: number, locale: string, mood?: string): DailyTip | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as CachedTip;
    if (
      c.date === todayKey() &&
      c.week === week &&
      c.locale === locale &&
      (c.mood ?? "") === (mood ?? "")
    ) {
      return c.tip;
    }
  } catch { /* ignore */ }
  return null;
}

function setCachedTip(week: number, locale: string, mood: string | undefined, tip: DailyTip) {
  try {
    const c: CachedTip = { date: todayKey(), week, locale, mood, tip };
    localStorage.setItem(CACHE_KEY, JSON.stringify(c));
  } catch { /* ignore */ }
}

export async function getCheckin(userId: string): Promise<DailyCheckin | null> {
  try {
    const snap = await getDoc(doc(db, "dailyCheckins", userId));
    return snap.exists() ? (snap.data() as DailyCheckin) : null;
  } catch {
    return null;
  }
}

export async function saveCheckin(userId: string, data: DailyCheckin): Promise<void> {
  await setDoc(
    doc(db, "dailyCheckins", userId),
    { ...data, updatedAt: new Date().toISOString() },
    { merge: true },
  );
}

async function getLatestMidwifeNote(userId: string): Promise<string | undefined> {
  try {
    const list = await listAssessmentsByLinkedPatient(userId);
    if (!list.length) return undefined;
    const a = list[0]; // already sorted desc
    // Pick whichever short summary exists
    const note =
      (a as any).psychSummary?.summary ??
      (a as any).clinicalNote ??
      (a as any).observations ??
      (a as any).notes;
    if (typeof note === "string" && note.trim().length > 0) {
      return note.slice(0, 400);
    }
  } catch { /* skip */ }
  return undefined;
}

export async function fetchDailyTip(params: {
  userId?: string;
  week: number;
  trimester: 1 | 2 | 3;
  locale: Locale;
}): Promise<DailyTip | null> {
  const { userId, week, trimester, locale } = params;

  let mood: string | undefined;
  let symptoms: string | undefined;
  let lastNote: string | undefined;

  if (userId) {
    const checkin = await getCheckin(userId);
    mood = checkin?.mood;
    symptoms = checkin?.symptoms;
    lastNote = await getLatestMidwifeNote(userId);
  }

  const cached = getCachedTip(week, locale, mood);
  if (cached) return cached;

  try {
    const { data, error } = await supabase.functions.invoke("daily-tip", {
      body: { week, trimester, locale, mood, symptoms, lastNote },
    });
    if (error) throw error;
    if (!data || !data.physicalChange) return null;
    const tip: DailyTip = {
      physicalChange: sanitizeAIText(data.physicalChange, locale),
      reassurance: sanitizeAIText(data.reassurance, locale),
      suggestion: sanitizeAIText(data.suggestion, locale),
      emoji: typeof data.emoji === "string" ? data.emoji : "🌸",
    };
    if (!tip.physicalChange) return null;
    setCachedTip(week, locale, mood, tip);
    return tip;
  } catch (err) {
    console.error("[dailyTipService] failed:", err);
    return null;
  }
}
