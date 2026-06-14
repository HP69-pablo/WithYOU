// Builds a compact clinical context string for the AI chatbot so it can give
// well-grounded, personalized answers WITHOUT diagnosing.
// Reads only what already lives in Firestore for this patient.

import { collection, doc, getDoc, getDocs, query, where, limit } from "firebase/firestore";
import { db } from "./firebase";
import { listAssessmentsByLinkedPatient } from "./protocolService";

interface ClinicalSnapshot {
  text: string;       // compact human-readable summary (already truncated)
  hasData: boolean;
}

const CACHE_KEY = "withyou_clinical_ctx_v1";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 min

function trim(s: any, n = 200): string | undefined {
  if (typeof s !== "string") return undefined;
  const t = s.trim();
  if (!t) return undefined;
  return t.length > n ? t.slice(0, n) + "…" : t;
}

async function fetchLatestMentalHealth(userId: string): Promise<string | undefined> {
  try {
    const [legacy, canonical] = await Promise.all([
      getDocs(query(collection(db, "mental_health_tests"), where("userId", "==", userId), limit(5))).catch(() => null),
      getDocs(query(collection(db, "mentalHealthAssessments"), where("patientId", "==", userId), limit(5))).catch(() => null),
    ]);
    const items: any[] = [];
    if (legacy) legacy.docs.forEach((d) => items.push({ ...d.data(), _date: d.data().date || d.data().createdAt }));
    if (canonical) canonical.docs.forEach((d) => items.push({ ...d.data(), _date: d.data().createdAt }));
    if (!items.length) return undefined;
    items.sort((a, b) => (b._date || "").localeCompare(a._date || ""));
    const latest = items[0];
    const level = latest.riskLevel || latest.level;
    const score = latest.totalScore;
    const alert = latest.clinicalAlert ?? latest.alertTriggered;
    const parts: string[] = [];
    if (level) parts.push(`risk level: ${level}`);
    if (typeof score === "number") parts.push(`score: ${score}`);
    if (alert) parts.push("clinical alert raised");
    return parts.length ? parts.join(", ") : undefined;
  } catch { return undefined; }
}

async function fetchLatestBirthPrep(userId: string): Promise<string | undefined> {
  try {
    const snap = await getDocs(
      query(collection(db, "birthPrepAssessments"), where("patientId", "==", userId), limit(5)),
    );
    if (snap.empty) return undefined;
    const items = snap.docs.map((d) => d.data() as any);
    items.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    const latest = items[0];
    const completion = typeof latest.completionPercent === "number"
      ? `${Math.round(latest.completionPercent)}%`
      : undefined;
    const gaps = Array.isArray(latest.gaps) ? latest.gaps.slice(0, 3).join(", ") : undefined;
    const parts: string[] = [];
    if (completion) parts.push(`birth prep ${completion} complete`);
    if (gaps) parts.push(`gaps: ${gaps}`);
    return parts.length ? parts.join("; ") : undefined;
  } catch { return undefined; }
}

async function fetchProtocolSnapshot(userId: string): Promise<{ visit?: string; alerts?: string }> {
  try {
    const list = await listAssessmentsByLinkedPatient(userId);
    if (!list.length) return {};
    const latest: any = list[0];
    const summary =
      trim(latest.psychSummary?.summary) ??
      trim(latest.clinicalNote) ??
      trim(latest.observations) ??
      trim(latest.notes);
    const ga = latest.gestationalAge ? `GA ${latest.gestationalAge}w` : undefined;
    const visitParts = [ga, summary].filter(Boolean);
    return { visit: visitParts.length ? visitParts.join(" — ") : undefined };
  } catch { return {}; }
}

async function fetchCheckin(userId: string): Promise<string | undefined> {
  try {
    const snap = await getDoc(doc(db, "dailyCheckins", userId));
    if (!snap.exists()) return undefined;
    const d = snap.data() as any;
    const parts: string[] = [];
    if (d.mood) parts.push(`mood: ${d.mood}`);
    if (d.symptoms) parts.push(`symptoms: ${trim(d.symptoms, 120)}`);
    return parts.length ? parts.join(", ") : undefined;
  } catch { return undefined; }
}

export async function buildClinicalContext(userId: string): Promise<ClinicalSnapshot> {
  // Memo cache (per session) to avoid hitting Firestore on every message
  try {
    const raw = sessionStorage.getItem(CACHE_KEY + ":" + userId);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts < CACHE_TTL_MS) {
        return { text: parsed.text, hasData: !!parsed.text };
      }
    }
  } catch { /* ignore */ }

  const [mh, bp, proto, ck] = await Promise.all([
    fetchLatestMentalHealth(userId),
    fetchLatestBirthPrep(userId),
    fetchProtocolSnapshot(userId),
    fetchCheckin(userId),
  ]);

  const lines: string[] = [];
  if (ck)         lines.push(`• Today's check-in — ${ck}`);
  if (mh)         lines.push(`• Latest psychological screening — ${mh}`);
  if (proto.visit) lines.push(`• Latest midwife visit — ${proto.visit}`);
  if (bp)         lines.push(`• Birth preparation — ${bp}`);

  const text = lines.join("\n");
  try {
    sessionStorage.setItem(CACHE_KEY + ":" + userId, JSON.stringify({ ts: Date.now(), text }));
  } catch { /* ignore */ }

  return { text, hasData: text.length > 0 };
}
