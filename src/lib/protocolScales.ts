// Clinical scales used in the National Protocol.
// Items are referenced by i18n keys so labels translate dynamically.
// Scoring follows published validated versions.

import { ScaleId, ScaleResult } from "./protocolTypes";

export interface ScaleOption {
  labelKey: string;
  value: number;
}

export interface ScaleItem {
  textKey: string;
  reverse?: boolean;
}

export interface ScaleDefinition {
  id: ScaleId;
  titleKey: string;
  descKey: string;
  items: ScaleItem[];
  options: ScaleOption[];
  // Compute result from raw answers (already mapped to selected option values, not yet reversed)
  score: (answers: number[]) => ScaleResult;
}

const FREQ_4 = (prefix = "scale.opt.freq"): ScaleOption[] => [
  { labelKey: `${prefix}.never`, value: 0 },
  { labelKey: `${prefix}.sometimes`, value: 1 },
  { labelKey: `${prefix}.often`, value: 2 },
  { labelKey: `${prefix}.almost_always`, value: 3 },
];

const YES_NO: ScaleOption[] = [
  { labelKey: "scale.opt.no", value: 0 },
  { labelKey: "scale.opt.yes", value: 1 },
];

const PHQ_OPT: ScaleOption[] = [
  { labelKey: "scale.opt.phq.0", value: 0 },
  { labelKey: "scale.opt.phq.1", value: 1 },
  { labelKey: "scale.opt.phq.2", value: 2 },
  { labelKey: "scale.opt.phq.3", value: 3 },
];

const GAD_OPT: ScaleOption[] = PHQ_OPT.map((o, i) => ({
  ...o,
  labelKey: `scale.opt.gad.${i}`,
}));

// helpers
function applyReverse(items: ScaleItem[], answers: number[], maxValue: number): number[] {
  return answers.map((v, i) => (items[i]?.reverse ? maxValue - v : v));
}

// --- Whooley (2 items, yes/no) — positive if any yes
export const WHOOLEY: ScaleDefinition = {
  id: "whooley",
  titleKey: "scale.whooley.title",
  descKey: "scale.whooley.desc",
  options: YES_NO,
  items: [
    { textKey: "scale.whooley.q1" },
    { textKey: "scale.whooley.q2" },
  ],
  score: (answers) => {
    const total = answers.reduce((s, v) => s + (v || 0), 0);
    const positive = total >= 1;
    return {
      scale: "whooley",
      answers,
      total,
      positive,
      severity: positive ? "scale.sev.positive" : "scale.sev.negative",
      triggers: positive ? ["epds", "phq9"] : [],
    };
  },
};

// --- EPDS (10 items, 0–3). Items 3, 5–10 are reverse scored in the published scale.
// In our 0–3 ordered options the "high" end already corresponds to the worst symptom,
// so we keep direct scoring on the response value (the i18n labels per item handle wording).
// Item index 9 (Q10) = self-harm — critical.
export const EPDS: ScaleDefinition = {
  id: "epds",
  titleKey: "scale.epds.title",
  descKey: "scale.epds.desc",
  options: PHQ_OPT,
  items: Array.from({ length: 10 }, (_, i) => ({ textKey: `scale.epds.q${i + 1}` })),
  score: (answers) => {
    const total = answers.reduce((s, v) => s + (v || 0), 0);
    const q10 = answers[9] ?? 0;
    let severity = "scale.sev.epds.low";
    if (total >= 13) severity = "scale.sev.epds.high";
    else if (total >= 10) severity = "scale.sev.epds.moderate";
    const triggers: ScaleId[] = [];
    return {
      scale: "epds",
      answers,
      total,
      positive: total >= 10 || q10 >= 1,
      severity,
      triggers,
      criticalItem: q10 >= 1 ? 9 : undefined,
    };
  },
};

// --- PHQ-9 (9 items, 0–3). Q9 (suicidality) is critical.
export const PHQ9: ScaleDefinition = {
  id: "phq9",
  titleKey: "scale.phq9.title",
  descKey: "scale.phq9.desc",
  options: PHQ_OPT,
  items: Array.from({ length: 9 }, (_, i) => ({ textKey: `scale.phq9.q${i + 1}` })),
  score: (answers) => {
    const total = answers.reduce((s, v) => s + (v || 0), 0);
    const q9 = answers[8] ?? 0;
    let severity = "scale.sev.phq.minimal";
    if (total >= 20) severity = "scale.sev.phq.severe";
    else if (total >= 15) severity = "scale.sev.phq.moderately_severe";
    else if (total >= 10) severity = "scale.sev.phq.moderate";
    else if (total >= 5) severity = "scale.sev.phq.mild";
    return {
      scale: "phq9",
      answers,
      total,
      positive: total >= 10,
      severity,
      triggers: [],
      criticalItem: q9 >= 1 ? 8 : undefined,
    };
  },
};

// --- GAD-2 (2 items, 0–3) — positive ≥ 3 → trigger GAD-7
export const GAD2: ScaleDefinition = {
  id: "gad2",
  titleKey: "scale.gad2.title",
  descKey: "scale.gad2.desc",
  options: GAD_OPT,
  items: [
    { textKey: "scale.gad2.q1" },
    { textKey: "scale.gad2.q2" },
  ],
  score: (answers) => {
    const total = answers.reduce((s, v) => s + (v || 0), 0);
    const positive = total >= 3;
    return {
      scale: "gad2",
      answers,
      total,
      positive,
      severity: positive ? "scale.sev.positive" : "scale.sev.negative",
      triggers: positive ? ["gad7"] : [],
    };
  },
};

// --- GAD-7 (7 items, 0–3)
export const GAD7: ScaleDefinition = {
  id: "gad7",
  titleKey: "scale.gad7.title",
  descKey: "scale.gad7.desc",
  options: GAD_OPT,
  items: Array.from({ length: 7 }, (_, i) => ({ textKey: `scale.gad7.q${i + 1}` })),
  score: (answers) => {
    const total = answers.reduce((s, v) => s + (v || 0), 0);
    let severity = "scale.sev.gad.minimal";
    if (total >= 15) severity = "scale.sev.gad.severe";
    else if (total >= 10) severity = "scale.sev.gad.moderate";
    else if (total >= 5) severity = "scale.sev.gad.mild";
    return {
      scale: "gad7",
      answers,
      total,
      positive: total >= 10,
      severity,
      triggers: [],
    };
  },
};

// --- W-DEQ-A (33 items, 0–5). Items reverse-scored per published Wijma scale: 2,3,6,7,9,10,11,12,15,19,20,24,25,27,31.
// High score = greater fear of childbirth.
const WDEQ_REVERSE = new Set([2, 3, 6, 7, 9, 10, 11, 12, 15, 19, 20, 24, 25, 27, 31]);
export const WDEQA: ScaleDefinition = {
  id: "wdeqa",
  titleKey: "scale.wdeqa.title",
  descKey: "scale.wdeqa.desc",
  options: [
    { labelKey: "scale.opt.wdeq.0", value: 0 },
    { labelKey: "scale.opt.wdeq.1", value: 1 },
    { labelKey: "scale.opt.wdeq.2", value: 2 },
    { labelKey: "scale.opt.wdeq.3", value: 3 },
    { labelKey: "scale.opt.wdeq.4", value: 4 },
    { labelKey: "scale.opt.wdeq.5", value: 5 },
  ],
  items: Array.from({ length: 33 }, (_, i) => ({
    textKey: `scale.wdeqa.q${i + 1}`,
    reverse: WDEQ_REVERSE.has(i + 1),
  })),
  score: (answers) => {
    const items = WDEQA.items;
    const adjusted = applyReverse(items, answers, 5);
    const total = adjusted.reduce((s, v) => s + (v || 0), 0);
    let severity = "scale.sev.wdeq.low";
    if (total >= 100) severity = "scale.sev.wdeq.severe"; // tokophobia
    else if (total >= 85) severity = "scale.sev.wdeq.high";
    else if (total >= 66) severity = "scale.sev.wdeq.moderate";
    return {
      scale: "wdeqa",
      answers,
      total,
      positive: total >= 85,
      severity,
      triggers: [],
    };
  },
};

export const SCALES: Record<ScaleId, ScaleDefinition> = {
  whooley: WHOOLEY,
  epds: EPDS,
  phq9: PHQ9,
  gad2: GAD2,
  gad7: GAD7,
  wdeqa: WDEQA,
};

// 23-item psychological questionnaire used at T1 (Part B).
// Combines Whooley (2) + GAD-2 (2) + EPDS (10) + extra perinatal anxiety items (9).
// Each block remains independently scorable.
export const T1_PART_B_BLOCKS: ScaleId[] = ["whooley", "gad2", "epds"];

// Suggest follow-up plan based on classification + chronic conditions.
export function suggestFollowUpPlan(opts: {
  age: number;
  parity: number;
  previousCesarean: boolean;
  previousMiscarriage: boolean;
  chronicDisease?: string;
}): { classification: "normal" | "monitor" | "early_referral"; reasonKey: string } {
  const hasChronic = !!opts.chronicDisease && opts.chronicDisease.trim().length > 0;
  if (hasChronic || opts.age < 18 || opts.age >= 40) {
    return { classification: "early_referral", reasonKey: "protocol.classify.reason.referral" };
  }
  if (opts.previousCesarean || opts.previousMiscarriage || opts.parity >= 4) {
    return { classification: "monitor", reasonKey: "protocol.classify.reason.monitor" };
  }
  return { classification: "normal", reasonKey: "protocol.classify.reason.normal" };
}

// Decide clinical decision from a set of scale results.
export function decideClinical(results: ScaleResult[]): {
  decision: "normal_followup" | "enhanced_support" | "psych_referral" | "urgent";
  reasonKey: string;
} {
  const hasCritical = results.some((r) => r.criticalItem !== undefined);
  if (hasCritical) {
    return { decision: "urgent", reasonKey: "protocol.decision.reason.urgent" };
  }
  const epds = results.find((r) => r.scale === "epds");
  const phq = results.find((r) => r.scale === "phq9");
  const gad7 = results.find((r) => r.scale === "gad7");
  const wdeq = results.find((r) => r.scale === "wdeqa");

  if ((epds && epds.total >= 13) || (phq && phq.total >= 15) || (gad7 && gad7.total >= 15) || (wdeq && wdeq.total >= 100)) {
    return { decision: "psych_referral", reasonKey: "protocol.decision.reason.psych" };
  }
  if ((epds && epds.total >= 10) || (phq && phq.total >= 10) || (gad7 && gad7.total >= 10) || (wdeq && wdeq.total >= 85)) {
    return { decision: "enhanced_support", reasonKey: "protocol.decision.reason.enhanced" };
  }
  return { decision: "normal_followup", reasonKey: "protocol.decision.reason.normal" };
}
