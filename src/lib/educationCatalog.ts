// Education catalog — per-stage teaching items derived from the National Protocol document.
// Each item is something the midwife teaches the woman during the visit.
// At each visit she marks status; the fiche de liaison aggregates everything she learned
// (or didn't) so the labor team knows her readiness.

import { ProtocolStage } from "./protocolTypes";

export type EducationStatus = "not_covered" | "taught" | "understood" | "practiced";

export interface EducationItem {
  /** stable key — also drives i18n: edu.<key>.title and edu.<key>.desc */
  key: string;
  /** functional category for grouping in the fiche */
  category:
    | "knowledge" // pregnancy/labor knowledge
    | "psychological" // emotional / coping
    | "physical" // postures, exercises
    | "pain" // pain-management techniques
    | "birthPlan" // choices for D-day
    | "postpartum"; // recovery & feeding
}

/**
 * EDUCATION_CATALOG: per-stage list of teaching items.
 * Items can repeat across stages if reinforced (we de-duplicate by key in the fiche
 * and keep the most advanced status reached).
 */
export const EDUCATION_CATALOG: Record<ProtocolStage, EducationItem[]> = {
  // T1 — first trimester: orientation, what is happening, when to worry.
  T1: [
    { key: "t1.pregnancyOverview", category: "knowledge" },
    { key: "t1.firstTrimesterChanges", category: "knowledge" },
    { key: "t1.nutritionFolicAcid", category: "knowledge" },
    { key: "t1.warningSigns", category: "knowledge" },
    { key: "t1.psychologicalShifts", category: "psychological" },
    { key: "t1.partnerInvolvement", category: "psychological" },
    { key: "t1.followUpCalendar", category: "knowledge" },
  ],
  // T2 — second trimester: body awareness, sensory anchoring, pelvic tilt.
  T2: [
    { key: "t2.bodyAwareness", category: "physical" },
    { key: "t2.ancrageSensoriel", category: "psychological" },
    { key: "t2.basculeBassin", category: "physical" },
    { key: "t2.movementsRecognition", category: "knowledge" },
    { key: "t2.stressManagement", category: "psychological" },
    { key: "t2.familySupportPlanning", category: "psychological" },
  ],
  // T3 — third trimester: birth-plan elements + reinforce screenings.
  T3: [
    { key: "t3.birthPlanIntro", category: "birthPlan" },
    { key: "t3.companionChoice", category: "birthPlan" },
    { key: "t3.preferredPosition", category: "birthPlan" },
    { key: "t3.painManagementChoice", category: "birthPlan" },
    { key: "t3.environmentPreferences", category: "birthPlan" },
    { key: "t3.feedingChoice", category: "birthPlan" },
    { key: "t3.fearOfChildbirth", category: "psychological" },
    { key: "t3.contractionRecognition", category: "knowledge" },
  ],
  // W34 — labor positions and tools.
  W34: [
    { key: "w34.kneesHands", category: "physical" },
    { key: "w34.accroupiAide", category: "physical" },
    { key: "w34.balancementBassin", category: "physical" },
    { key: "w34.toolBallon", category: "physical" },
    { key: "w34.toolTapis", category: "physical" },
    { key: "w34.toolChaise", category: "physical" },
    { key: "w34.toolCoussin", category: "physical" },
    { key: "w34.massageLombaire", category: "pain" },
    { key: "w34.contreAppui", category: "pain" },
  ],
  // W36 — pre-labor signs, breathing, advanced pain techniques.
  W36: [
    { key: "w36.preLaborSigns", category: "knowledge" },
    { key: "w36.breathingPatterns", category: "pain" },
    { key: "w36.focalisationVisuelle", category: "pain" },
    { key: "w36.vocalisationGrave", category: "pain" },
    { key: "w36.chaleurLocale", category: "pain" },
    { key: "w36.pausesRecuperation", category: "pain" },
    { key: "w36.kneesHandsAdvanced", category: "physical" },
  ],
  // W37 — final preparation: skin-to-skin, early breastfeeding, postpartum prep.
  W37: [
    { key: "w37.peauAPeau", category: "postpartum" },
    { key: "w37.miseAuSeinPrecoce", category: "postpartum" },
    { key: "w37.postpartumPrep", category: "postpartum" },
    { key: "w37.hospitalBag", category: "knowledge" },
    { key: "w37.signsToGoIn", category: "knowledge" },
    { key: "w37.finalEmotionalCheck", category: "psychological" },
  ],
  // LABOR — admission: handoff, not really teaching; we still record practiced techniques.
  LABOR: [
    { key: "labor.useBreathing", category: "pain" },
    { key: "labor.usePosition", category: "physical" },
    { key: "labor.usePainTechnique", category: "pain" },
    { key: "labor.companionPresent", category: "psychological" },
  ],
  // POSTPARTUM — debrief, feeding, screening.
  POSTPARTUM: [
    { key: "pp.debriefBirth", category: "psychological" },
    { key: "pp.breastfeedingSupport", category: "postpartum" },
    { key: "pp.recoverySigns", category: "knowledge" },
    { key: "pp.babyBlues", category: "psychological" },
    { key: "pp.contraceptionInfo", category: "knowledge" },
  ],
};

/** Rank used to compare progress across visits — keep the most advanced one. */
const STATUS_RANK: Record<EducationStatus, number> = {
  not_covered: 0,
  taught: 1,
  understood: 2,
  practiced: 3,
};

export function bestStatus(a: EducationStatus, b: EducationStatus): EducationStatus {
  return STATUS_RANK[a] >= STATUS_RANK[b] ? a : b;
}

/** Flatten all unique items across all stages with their first-introduced stage. */
export function allEducationItems(): Array<EducationItem & { firstStage: ProtocolStage }> {
  const seen = new Map<string, EducationItem & { firstStage: ProtocolStage }>();
  (Object.keys(EDUCATION_CATALOG) as ProtocolStage[]).forEach((stage) => {
    EDUCATION_CATALOG[stage].forEach((item) => {
      if (!seen.has(item.key)) seen.set(item.key, { ...item, firstStage: stage });
    });
  });
  return Array.from(seen.values());
}
