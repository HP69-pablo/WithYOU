// Adaptive screening engine.
// Selects which clinical scales to present to the midwife based on:
//   - gestational phase
//   - previous screening results for this patient
//   - clinical suspicion entered during the current Anamnesis (Step 1)
//   - already-collected results in the current consultation (triggers chained scales)

import { GestationalPhase, ConsultationRecord } from "./consultationTypes";
import { ScaleId, ScaleResult } from "./protocolTypes";

export interface AdaptiveContext {
  phase: GestationalPhase;
  weeks: number;
  /** all previous consultations (most recent first) */
  history: ConsultationRecord[];
  /** results gathered so far in the current consultation */
  current: Partial<Record<ScaleId, ScaleResult>>;
  /** clinical suspicion flags from anamnesis */
  suspicion?: {
    lowMood?: boolean;
    anxiety?: boolean;
    fearOfChildbirth?: boolean;
    suicidalRisk?: boolean;
  };
}

const PHASE_BASE: Record<GestationalPhase, ScaleId[]> = {
  T1: ["whooley", "gad2"],
  T2: ["gad2"],
  T3: ["epds", "gad2"],
  PRELABOR: ["gad2"],
  POSTPARTUM: ["epds", "phq9"],
};

/**
 * Returns the ordered list of scales the midwife should fill in this visit.
 * Order matters: shorter screeners first, then triggered confirmatory scales.
 */
export function selectScales(ctx: AdaptiveContext): ScaleId[] {
  const set = new Set<ScaleId>(PHASE_BASE[ctx.phase] ?? []);

  // Suspicion-driven additions
  if (ctx.suspicion?.lowMood) set.add("whooley");
  if (ctx.suspicion?.anxiety) set.add("gad2");
  if (ctx.suspicion?.suicidalRisk) {
    set.add("epds");
    set.add("phq9");
  }

  // Fear of childbirth — only meaningful in late pregnancy (W-DEQ-A 28–32 SA window per spec)
  if (ctx.suspicion?.fearOfChildbirth && ctx.weeks >= 28 && ctx.weeks <= 36) {
    set.add("wdeqa");
  }

  // History-driven escalation: if last EPDS was ≥10 reassess EPDS; if last PHQ-9 ≥10 reassess.
  const lastWithScreen = ctx.history.find((c) => Object.keys(c.screening).length > 0);
  if (lastWithScreen) {
    const lastEpds = lastWithScreen.screening.epds;
    if (lastEpds && (lastEpds.total >= 10 || lastEpds.criticalItem !== undefined)) {
      set.add("epds");
    }
    const lastPhq = lastWithScreen.screening.phq9;
    if (lastPhq && (lastPhq.total >= 10 || lastPhq.criticalItem !== undefined)) {
      set.add("phq9");
    }
    const lastGad = lastWithScreen.screening.gad7;
    if (lastGad && lastGad.total >= 10) set.add("gad7");
  }

  // Trigger chains from current results
  Object.values(ctx.current).forEach((r) => {
    r?.triggers?.forEach((t) => set.add(t));
  });

  // Stable order (shorter → longer) for a calm step-by-step UX
  const ORDER: ScaleId[] = ["whooley", "gad2", "epds", "phq9", "gad7", "wdeqa"];
  return ORDER.filter((id) => set.has(id));
}

/** Map a numeric gestational week to a phase used by the consultation system. */
export function weeksToPhase(weeks: number): GestationalPhase {
  if (weeks < 14) return "T1";
  if (weeks < 28) return "T2";
  if (weeks < 37) return "T3";
  if (weeks <= 42) return "PRELABOR";
  return "POSTPARTUM";
}

/** Detect any active red flag across current scales + anamnesis. Used for soft-block. */
export function detectRedFlags(opts: {
  current: Partial<Record<ScaleId, ScaleResult>>;
  anamnesis?: {
    bleeding?: boolean;
    decreasedMovements?: boolean;
    domesticViolence?: boolean;
    panicAttacks?: boolean;
  };
}): { reasons: string[] } {
  const reasons: string[] = [];
  const epds = opts.current.epds;
  const phq = opts.current.phq9;
  if (epds?.criticalItem === 9 || phq?.criticalItem === 8) {
    reasons.push("redflag.suicidal");
  }
  if (epds && epds.total >= 13) reasons.push("redflag.severeDepression");
  if (phq && phq.total >= 20) reasons.push("redflag.severeDepression");
  const gad7 = opts.current.gad7;
  if (gad7 && gad7.total >= 15) reasons.push("redflag.severeAnxiety");
  const wdeq = opts.current.wdeqa;
  if (wdeq && wdeq.total >= 100) reasons.push("redflag.tokophobia");
  if (opts.anamnesis?.bleeding) reasons.push("redflag.bleeding");
  if (opts.anamnesis?.decreasedMovements) reasons.push("redflag.decreasedMovements");
  if (opts.anamnesis?.domesticViolence) reasons.push("redflag.domesticViolence");
  if (opts.anamnesis?.panicAttacks) reasons.push("redflag.panic");
  return { reasons: Array.from(new Set(reasons)) };
}
