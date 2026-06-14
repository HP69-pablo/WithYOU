import { supabase } from "@/integrations/supabase/client";
import { getMedicalRecord } from "./staffService";
import { getPatientFileByLinkedPatient } from "./protocolService";
import { getCheckin } from "./dailyTipService";
import { translations, type Locale } from "./i18n";
import { sanitizeAIText } from "./sanitizeAI";

export interface PersonalizedTip {
  key: string;
  category: "nutrition" | "exercise" | "wellness";
  reason: string;
  emoji: string;
}

const CACHE_KEY = "withyou_personalized_tips_v3";

interface Cached {
  date: string;
  week: number;
  locale: string;
  signature: string;
  tips: PersonalizedTip[];
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function signatureOf(o: Record<string, unknown>) {
  return JSON.stringify(o);
}

/** Build catalog of tip keys + translated text for the given locale. */
function buildCatalog(locale: Locale) {
  const dict = translations[locale] ?? translations.en;
  const categories: Array<{ prefix: string; cat: PersonalizedTip["category"] }> = [
    { prefix: "tips.n", cat: "nutrition" },
    { prefix: "tips.e", cat: "exercise" },
    { prefix: "tips.w", cat: "wellness" },
  ];
  const items: Array<{ key: string; category: string; text: string }> = [];
  for (const { prefix, cat } of categories) {
    for (let i = 1; i <= 10; i++) {
      const key = `${prefix}${i}`;
      const text = dict[key];
      if (text) items.push({ key, category: cat, text });
    }
  }
  return items;
}

export async function fetchPersonalizedTips(params: {
  userId: string;
  week: number;
  trimester: 1 | 2 | 3;
  locale: Locale;
  age?: number | null;
}): Promise<PersonalizedTip[] | null> {
  const { userId, week, trimester, locale, age } = params;

  const [record, file, checkin] = await Promise.all([
    getMedicalRecord(userId).catch(() => null),
    getPatientFileByLinkedPatient(userId).catch(() => null),
    getCheckin(userId).catch(() => null),
  ]);

  const conditions: string[] = [];
  if (file?.diabetes) conditions.push("diabetes");
  if (file?.hypertension) conditions.push("hypertension");
  if (file?.anemia) conditions.push("anemia");
  if (file?.thyroid) conditions.push("thyroid");
  if (file?.previousCesarean) conditions.push("previous_cesarean");
  if (file?.previousMiscarriage) conditions.push("previous_miscarriage");
  if (file?.chronicDisease) conditions.push(file.chronicDisease);

  const catalog = buildCatalog(locale);

  const payload = {
    week,
    trimester,
    locale,
    age: age ?? file?.age ?? null,
    bloodPressure: record?.bloodPressure,
    bloodSugar: record?.bloodSugar,
    weight: record?.weight,
    pain: record?.pain,
    fatigue: record?.fatigue,
    otherSymptoms: record?.otherSymptoms,
    healthNotes: record?.healthNotes,
    medications: record?.medications,
    supplements: record?.supplements,
    conditions,
    bloodGroup: file?.bloodGroup,
    allergies: file?.allergies,
    mood: checkin?.mood,
    symptoms: checkin?.symptoms,
    catalog,
  };

  // Cache signature ignores the catalog text (locale already in key) to avoid churn.
  const sigPayload = { ...payload, catalog: catalog.map((c) => c.key) };
  const signature = signatureOf(sigPayload);

  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const c = JSON.parse(raw) as Cached;
      if (
        c.date === today() &&
        c.week === week &&
        c.locale === locale &&
        c.signature === signature &&
        Array.isArray(c.tips) &&
        c.tips.length > 0
      ) {
        return c.tips;
      }
    }
  } catch { /* ignore */ }

  try {
    const { data, error } = await supabase.functions.invoke("personalized-tips", {
      body: payload,
    });
    if (error) throw error;
    const rawTips = (data?.tips ?? []) as PersonalizedTip[];
    const tips = rawTips
      .map((tip) => ({ ...tip, reason: sanitizeAIText(tip.reason, locale) }))
      .filter((tip) => tip.reason.length >= 4);
    if (!tips.length) return null;
    try {
      const c: Cached = { date: today(), week, locale, signature, tips };
      localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch { /* ignore */ }
    return tips;
  } catch (err) {
    console.error("[personalizedTipsService] failed:", err);
    return null;
  }
}
