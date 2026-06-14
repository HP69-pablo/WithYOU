// fiche de liaison generator — assembles a comprehensive readiness summary
// from the patient file + all visit assessments + alerts.
// This is what the labor team reads on D-day.

import {
  ProtocolPatientFile,
  ProtocolStage,
  ScaleId,
  ScaleResult,
  VisitAssessment,
  RedAlert,
} from "./protocolTypes";
import {
  EDUCATION_CATALOG,
  EducationStatus,
  bestStatus,
  allEducationItems,
} from "./educationCatalog";

export interface FicheReadinessItem {
  key: string;
  category: string;
  status: EducationStatus;
  firstStage: ProtocolStage;
}

export interface FicheReadinessSummary {
  total: number;
  practiced: number;
  understood: number;
  taught: number;
  notCovered: number;
  /** 0–100 % readiness */
  score: number;
  /** "ready" | "partial" | "needs_attention" — derived from score + alerts + decisions */
  verdict: "ready" | "partial" | "needs_attention";
}

export interface AssembledFiche {
  patient: ProtocolPatientFile;
  /** All assessments grouped by stage (most recent per stage). */
  visitsByStage: Partial<Record<ProtocolStage, VisitAssessment>>;
  /** All important per-visit notes, in chronological order. */
  importantNotes: Array<{ stage: ProtocolStage; note: string; date: string }>;
  /** Aggregated education progress across every visit. */
  education: FicheReadinessItem[];
  /** Latest score for each scale used. */
  latestScales: Partial<Record<ScaleId, ScaleResult & { stage: ProtocolStage }>>;
  /** Active or recent alerts. */
  alerts: RedAlert[];
  /** Computed readiness verdict. */
  readiness: FicheReadinessSummary;
}

export function assembleFiche(
  patient: ProtocolPatientFile,
  assessments: VisitAssessment[],
  alerts: RedAlert[],
): AssembledFiche {
  // Most recent assessment per stage (assumes assessments sorted desc).
  const visitsByStage: Partial<Record<ProtocolStage, VisitAssessment>> = {};
  const sorted = [...assessments].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1,
  );
  sorted.forEach((a) => {
    if (!visitsByStage[a.stage]) visitsByStage[a.stage] = a;
  });

  // Aggregate education progress — keep the most advanced status reached for each item.
  const eduMap = new Map<string, EducationStatus>();
  sorted.forEach((a) => {
    const prog = (a.educationProgress as Record<string, EducationStatus>) ?? {};
    Object.entries(prog).forEach(([key, status]) => {
      const existing = eduMap.get(key) ?? "not_covered";
      eduMap.set(key, bestStatus(existing, status));
    });
  });

  const education: FicheReadinessItem[] = allEducationItems().map((item) => ({
    key: item.key,
    category: item.category,
    status: eduMap.get(item.key) ?? "not_covered",
    firstStage: item.firstStage,
  }));

  // Important notes in chronological order (oldest first for narrative).
  const importantNotes = sorted
    .filter((a) => a.importantNotes && a.importantNotes.trim().length > 0)
    .map((a) => ({
      stage: a.stage,
      note: a.importantNotes as string,
      date: a.createdAt,
    }))
    .reverse();

  // Latest scale results across all visits.
  const latestScales: AssembledFiche["latestScales"] = {};
  sorted.reverse().forEach((a) => {
    Object.entries(a.scales).forEach(([id, res]) => {
      if (res) latestScales[id as ScaleId] = { ...(res as ScaleResult), stage: a.stage };
    });
  });

  // Readiness scoring — each item: practiced=1, understood=0.7, taught=0.4, none=0.
  const weight: Record<EducationStatus, number> = {
    not_covered: 0,
    taught: 0.4,
    understood: 0.7,
    practiced: 1,
  };
  const totals = education.reduce(
    (acc, e) => {
      acc.total++;
      acc.score += weight[e.status];
      acc[e.status === "not_covered" ? "notCovered" : e.status]++;
      return acc;
    },
    { total: 0, practiced: 0, understood: 0, taught: 0, notCovered: 0, score: 0 },
  );
  const pct = totals.total === 0 ? 0 : Math.round((totals.score / totals.total) * 100);
  const hasUrgent =
    sorted.some((a) => a.decision === "urgent" || a.decision === "psych_referral") ||
    alerts.some((a) => a.status === "active");
  let verdict: FicheReadinessSummary["verdict"] = "ready";
  if (hasUrgent || pct < 40) verdict = "needs_attention";
  else if (pct < 75) verdict = "partial";

  const readiness: FicheReadinessSummary = {
    total: totals.total,
    practiced: totals.practiced,
    understood: totals.understood,
    taught: totals.taught,
    notCovered: totals.notCovered,
    score: pct,
    verdict,
  };

  return {
    patient,
    visitsByStage,
    importantNotes,
    education,
    latestScales,
    alerts,
    readiness,
  };
}
