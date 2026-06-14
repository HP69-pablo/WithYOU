// Antenatal Education & Preparation Checklist — items grouped by category and
// gated by gestational phase. Each key is paired with an i18n entry "checklist.<key>".

import { ChecklistItem, GestationalPhase } from "./consultationTypes";

export const CHECKLIST: ChecklistItem[] = [
  // First Trimester (0–14 WA)
  { key: "lifestyleEducation", category: "physiological", phase: "T1" },
  { key: "nutritionFolicAcid", category: "physiological", phase: "T1" },
  { key: "earlyWarningSigns", category: "physiological", phase: "T1" },
  { key: "emotionalAdjustment", category: "psychological", phase: "T1" },
  { key: "partnerInvolvement", category: "psychological", phase: "T1" },

  // Second Trimester (14–28 WA)
  { key: "fetalMovementEducation", category: "physiological", phase: "T2" },
  { key: "physicalActivityGuidance", category: "physiological", phase: "T2" },
  { key: "anxietyManagement", category: "psychological", phase: "T2" },
  { key: "discussCompanion", category: "birthPlan", phase: "T2" },

  // Third Trimester (28–37 WA)
  { key: "laborSignsEducation", category: "labor", phase: "T3" },
  { key: "breathingTechniques", category: "labor", phase: "T3" },
  { key: "painCopingStrategies", category: "labor", phase: "T3" },
  { key: "birthPlanDocument", category: "birthPlan", phase: "T3" },
  { key: "hospitalBagPrep", category: "labor", phase: "T3" },
  { key: "fearOfChildbirthAddressed", category: "psychological", phase: "T3" },

  // Pre-Labor (37+ WA)
  { key: "finalBirthRehearsal", category: "labor", phase: "PRELABOR" },
  { key: "transportationPlan", category: "labor", phase: "PRELABOR" },
  { key: "emergencyContactsConfirmed", category: "labor", phase: "PRELABOR" },

  // Postpartum
  { key: "breastfeedingEducation", category: "postpartum", phase: "POSTPARTUM" },
  { key: "newbornCareBasics", category: "postpartum", phase: "POSTPARTUM" },
  { key: "postpartumMoodAwareness", category: "postpartum", phase: "POSTPARTUM" },
  { key: "contraceptionDiscussion", category: "postpartum", phase: "POSTPARTUM" },
];

const PHASE_ORDER: GestationalPhase[] = ["T1", "T2", "T3", "PRELABOR", "POSTPARTUM"];

/** Items relevant for the current phase = all items from earlier or current phases. */
export function relevantChecklist(phase: GestationalPhase): ChecklistItem[] {
  const idx = PHASE_ORDER.indexOf(phase);
  return CHECKLIST.filter((c) => PHASE_ORDER.indexOf(c.phase) <= idx);
}

export const CHECKLIST_CATEGORIES = [
  "physiological",
  "psychological",
  "labor",
  "birthPlan",
  "postpartum",
] as const;
