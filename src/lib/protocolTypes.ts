// National Protocol — Midwife workflow types

export type ProtocolStage =
  | "T1"
  | "T2"
  | "T3"
  | "W34"
  | "W36"
  | "W37"
  | "LABOR"
  | "POSTPARTUM";

export type RiskClassification = "normal" | "monitor" | "early_referral";

export type ClinicalDecision =
  | "normal_followup"
  | "enhanced_support"
  | "psych_referral"
  | "urgent";

export interface ProtocolPatientFile {
  id: string;
  // Required identity
  fullName: string;
  age: number;
  phone: string;
  wilaya: string;
  sector?: string;
  // Pregnancy
  ddr: string; // ISO date
  parity: number;
  gravidity: number;
  previousCesarean: boolean;
  previousMiscarriage: boolean;
  // Optional medical / social history
  fileNumber?: string;
  bloodGroup?: string;
  traumaticBirth?: boolean;
  diabetes?: boolean;
  hypertension?: boolean;
  anemia?: boolean;
  thyroid?: boolean;
  mentalHealthHistory?: string;
  familySupport?: string;
  chosenCompanion?: string;
  chronicDisease?: string;
  allergies?: string;
  medications?: string;
  socialHistory?: string;
  // Computed
  trimester: 1 | 2 | 3;
  weekAtCreation: number;
  classification: RiskClassification;
  // Linked patient (optional — protocol can be opened without app account)
  linkedPatientId?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type ScaleId =
  | "whooley"
  | "epds"
  | "phq9"
  | "gad2"
  | "gad7"
  | "wdeqa";

export interface ScaleResult {
  scale: ScaleId;
  answers: number[];
  total: number;
  positive: boolean;
  severity: string; // localization key for severity label
  triggers: ScaleId[]; // additional scales to open
  criticalItem?: number; // index of a critical item (e.g. EPDS Q10)
}

export interface VisitAssessment {
  id: string;
  patientFileId: string;
  stage: ProtocolStage;
  status: "draft" | "saved";
  // Part A — basic questions: free key/value
  basicAnswers: Record<string, string>;
  // Scale results keyed by scale id
  scales: Partial<Record<ScaleId, ScaleResult>>;
  // Decision
  decision: ClinicalDecision;
  decisionNote?: string;
  // Selectable techniques (sessions only)
  techniques?: string[]; // i18n keys
  // Education progress per item key — what was taught/understood/practiced this visit.
  // Status values: "not_covered" | "taught" | "understood" | "practiced"
  educationProgress?: Record<string, "not_covered" | "taught" | "understood" | "practiced">;
  // Important per-visit clinical notes the midwife wants to surface on the fiche.
  importantNotes?: string;
  freeNotes?: string;
  // AI-generated psychological-state synthesis. Populated by the
  // `summarize-psych` edge function after the visit is saved with at least
  // one psychological scale completed. Read by the GestationalWeekDashboard
  // as the single source of truth for "État psychologique".
  psychSummary?: {
    status: "stable" | "moderate" | "high" | "unknown";
    summary: string;
    generatedAt: string;
  };
  staffId: string;
  staffName: string;
  createdAt: string;
  updatedAt: string;
}

export type RedAlertReason =
  | "suicidal_thoughts"
  | "epds_critical"
  | "panic_dissociation"
  | "domestic_violence"
  | "obstetric_emergency";

export interface RedAlert {
  id: string;
  patientFileId: string;
  patientName: string;
  reason: RedAlertReason;
  context?: string;
  status: "active" | "deferred" | "resolved";
  actionTaken?: string;
  contactLog?: string;
  deferredUntil?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface FicheDeLiaison {
  id: string;
  patientFileId: string;
  identity: string;
  pregnancyStatus: string;
  medicalRisks: string;
  psychRisks: string;
  testResults: string;
  decisions: string;
  birthPlan: string;
  postpartumPlan: string;
  staffId: string;
  staffName: string;
  createdAt: string;
  updatedAt: string;
}
