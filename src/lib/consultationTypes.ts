// Antenatal Consultation — Phase 2 of the Antenatal Continuous Monitoring System.
// Structured 5-step record produced by the midwife during a single visit.

import { ScaleId, ScaleResult, ClinicalDecision } from "./protocolTypes";
import { MedicalRecord } from "./types";

export type GestationalPhase =
  | "T1" // 0–14 WA
  | "T2" // 14–28 WA
  | "T3" // 28–37 WA
  | "PRELABOR" // 37+ WA
  | "POSTPARTUM";

export interface AnamnesisAnswers {
  psychologicalState: string; // free text
  sleepQuality: "good" | "fair" | "poor" | "";
  stressLevel: "low" | "moderate" | "high" | "";
  lifeEvents: string;
  somaticSymptoms: string;
  // quick yes/no flags
  bleeding?: boolean;
  pain?: boolean;
  decreasedMovements?: boolean;
}

export interface ChecklistItem {
  /** stable key — used as the i18n base + storage key */
  key: string;
  /** category for grouping */
  category:
    | "physiological"
    | "psychological"
    | "labor"
    | "birthPlan"
    | "postpartum";
  /** earliest gestational phase where this item becomes relevant */
  phase: GestationalPhase;
}

export interface ChecklistEntry {
  status: "pending" | "completed";
  notes?: string;
  completedAt?: string;
}

export interface ChecklistProgress {
  patientId: string;
  /** map from item key → entry */
  items: Record<string, ChecklistEntry>;
  updatedAt: string;
  updatedBy: string;
}

export interface ConsultationRecord {
  id: string;
  patientId: string;
  patientName: string;
  staffId: string;
  staffName: string;
  staffRole: "midwife" | "doctor";

  gestationalAgeWeeks: number;
  gestationalAgeDays: number;
  phase: GestationalPhase;

  anamnesis: AnamnesisAnswers;
  screening: Partial<Record<ScaleId, ScaleResult>>;
  /** keys of checklist items completed during this visit */
  checklistCompleted: string[];

  decision: ClinicalDecision;
  decisionNote?: string;
  decisionReasonKey?: string;

  /** soft-block acknowledgment of any red flag triggered during this visit */
  redFlagAcknowledged?: {
    reasons: string[]; // i18n keys
    actionTaken: string;
    referral: string;
    acknowledgedAt: string;
  };

  freeNotes?: string;
  /** Snapshot of the medical record at the time of this consultation.
   *  Single source of truth: the live MedicalRecord — this is just the copy
   *  attached to this visit so the history shows what was recorded that day. */
  medicalSnapshot?: Partial<Omit<MedicalRecord, "id" | "updatedAt" | "updatedBy">>;
  status: "draft" | "completed";
  createdAt: string;
  updatedAt: string;
}
