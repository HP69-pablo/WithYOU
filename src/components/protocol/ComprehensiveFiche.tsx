// ComprehensiveFiche — auto-generated readiness summary printed for the labor team.
// Pulls medical, psychological, education, alerts and important notes from all visits.

import { useMemo } from "react";
import { useApp } from "@/contexts/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, AlertTriangle, Printer, Sparkles, GraduationCap } from "lucide-react";
import { assembleFiche } from "@/lib/ficheBuilder";
import { AISummaryCard } from "./AISummaryCard";
import {
  ProtocolPatientFile,
  VisitAssessment,
  RedAlert,
} from "@/lib/protocolTypes";
import { EducationStatus } from "@/lib/educationCatalog";

interface Props {
  patient: ProtocolPatientFile;
  assessments: VisitAssessment[];
  alerts: RedAlert[];
}

const STATUS_BADGE: Record<EducationStatus, string> = {
  not_covered: "bg-muted text-muted-foreground",
  taught: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  understood: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  practiced: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

const STATUS_ICON: Record<EducationStatus, string> = {
  not_covered: "—",
  taught: "•",
  understood: "◐",
  practiced: "✓",
};

export function ComprehensiveFiche({ patient, assessments, alerts }: Props) {
  const { t, locale } = useApp();
  const fiche = useMemo(
    () => assembleFiche(patient, assessments, alerts),
    [patient, assessments, alerts],
  );

  const verdictTone = {
    ready: "bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
    partial: "bg-amber-500/10 border-amber-500/40 text-amber-700 dark:text-amber-300",
    needs_attention:
      "bg-destructive/10 border-destructive/40 text-destructive dark:text-destructive",
  }[fiche.readiness.verdict];

  // Group education items by category for printed sheet.
  const eduByCategory = fiche.education.reduce<Record<string, typeof fiche.education>>(
    (acc, e) => {
      (acc[e.category] ||= []).push(e);
      return acc;
    },
    {},
  );

  const dateFmt = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === "ar" ? "ar-DZ" : locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const activeAlerts = fiche.alerts.filter((a) => a.status === "active");

  return (
    <div className="space-y-4 print:space-y-2">
      {/* Print actions */}
      <div className="flex justify-end gap-2 print:hidden">
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer size={14} className="mr-1.5" />
          {t("fiche.print")}
        </Button>
      </div>

      {/* Header */}
      <Card className="p-5 space-y-2 print:shadow-none print:border-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold font-display">{t("fiche.title")}</h2>
            <p className="text-xs text-muted-foreground">{t("fiche.subtitle")}</p>
          </div>
          <p className="text-[10px] text-muted-foreground">
            {dateFmt(new Date().toISOString())}
          </p>
        </div>
      </Card>

      {/* Verdict banner */}
      <Card className={`p-4 border ${verdictTone}`}>
        <div className="flex items-center gap-3">
          {fiche.readiness.verdict === "ready" ? (
            <Check size={20} />
          ) : (
            <AlertTriangle size={20} />
          )}
          <div className="flex-1">
            <p className="text-sm font-bold">
              {t(`fiche.verdict.${fiche.readiness.verdict}`)}
            </p>
            <p className="text-[11px] opacity-80">
              {t("fiche.readinessScore")}: {fiche.readiness.score}% · {fiche.readiness.practiced}/
              {fiche.readiness.total} {t("fiche.itemsPracticed")}
            </p>
          </div>
        </div>
      </Card>

      {/* AI synthesis */}
      <AISummaryCard fiche={fiche} />

      {/* Identity */}
      <Card className="p-4 space-y-1.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("fiche.identity")}
        </h3>
        <p className="text-sm font-bold">{patient.fullName}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-muted-foreground">{t("protocol.file.age")}</span>
          <span>{patient.age}</span>
          <span className="text-muted-foreground">{t("protocol.file.phone")}</span>
          <span>{patient.phone}</span>
          <span className="text-muted-foreground">{t("protocol.file.wilaya")}</span>
          <span>{patient.wilaya}</span>
          {patient.fileNumber && (
            <>
              <span className="text-muted-foreground">{t("protocol.file.fileNumber")}</span>
              <span>{patient.fileNumber}</span>
            </>
          )}
          {patient.bloodGroup && (
            <>
              <span className="text-muted-foreground">{t("protocol.file.bloodGroup")}</span>
              <span>{patient.bloodGroup}</span>
            </>
          )}
        </div>
      </Card>

      {/* Pregnancy status */}
      <Card className="p-4 space-y-1.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("fiche.pregnancyStatus")}
        </h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-muted-foreground">{t("protocol.file.week")}</span>
          <span>{patient.weekAtCreation}w · T{patient.trimester}</span>
          <span className="text-muted-foreground">{t("protocol.file.gravidity")}</span>
          <span>G{patient.gravidity} P{patient.parity}</span>
          <span className="text-muted-foreground">{t("protocol.file.classification")}</span>
          <span className="font-medium">{t(`protocol.classify.${patient.classification}`)}</span>
        </div>
      </Card>

      {/* Medical risks */}
      <Card className="p-4 space-y-1.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("fiche.medicalRisks")}
        </h3>
        <div className="text-xs space-y-1">
          {medicalChips(patient).length === 0 ? (
            <p className="text-muted-foreground italic">{t("fiche.none")}</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {medicalChips(patient).map((c) => (
                <span
                  key={c}
                  className="px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-700 dark:text-orange-300 text-[11px]"
                >
                  {t(c)}
                </span>
              ))}
            </div>
          )}
          {patient.chronicDisease && (
            <p>
              <span className="text-muted-foreground">{t("protocol.file.chronicDisease")}: </span>
              {patient.chronicDisease}
            </p>
          )}
          {patient.allergies && (
            <p>
              <span className="text-muted-foreground">{t("protocol.file.allergies")}: </span>
              {patient.allergies}
            </p>
          )}
          {patient.medications && (
            <p>
              <span className="text-muted-foreground">{t("protocol.file.medications")}: </span>
              {patient.medications}
            </p>
          )}
        </div>
      </Card>

      {/* Important notes from all visits */}
      {fiche.importantNotes.length > 0 && (
        <Card className="p-4 space-y-2 border-amber-500/40 bg-amber-500/5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <Sparkles size={12} />
            {t("fiche.importantNotes")}
          </h3>
          <ul className="text-xs space-y-1.5">
            {fiche.importantNotes.map((n, i) => (
              <li key={i} className="border-l-2 border-amber-500/40 pl-2">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {n.stage} · {dateFmt(n.date)}
                </span>
                <p>{n.note}</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Psychological summary */}
      <Card className="p-4 space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("fiche.psychRisks")}
        </h3>
        {Object.keys(fiche.latestScales).length === 0 ? (
          <p className="text-xs text-muted-foreground italic">{t("fiche.none")}</p>
        ) : (
          <div className="space-y-1 text-xs">
            {Object.entries(fiche.latestScales).map(([id, res]) => (
              <div key={id} className="flex items-center justify-between border-b border-border/50 py-1">
                <span className="font-medium">{t(`scale.${id}.title`)}</span>
                <span className="text-muted-foreground">
                  {res!.total} · {t(res!.severity)}{" "}
                  <span className="text-[10px] opacity-60">({res!.stage})</span>
                </span>
              </div>
            ))}
          </div>
        )}
        {patient.mentalHealthHistory && (
          <p className="text-xs">
            <span className="text-muted-foreground">
              {t("protocol.file.mentalHealthHistory")}:{" "}
            </span>
            {patient.mentalHealthHistory}
          </p>
        )}
      </Card>

      {/* Active alerts */}
      {activeAlerts.length > 0 && (
        <Card className="p-4 space-y-2 border-destructive/40 bg-destructive/5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-destructive flex items-center gap-1.5">
            <AlertTriangle size={12} />
            {t("fiche.activeAlerts")}
          </h3>
          <ul className="text-xs space-y-1">
            {activeAlerts.map((a) => (
              <li key={a.id}>
                <span className="font-semibold">{t(`alert.reason.${a.reason}`)}</span>
                {a.context && <span className="text-muted-foreground"> — {a.context}</span>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Education / readiness — what she knows */}
      <Card className="p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GraduationCap size={12} />
          {t("fiche.preparation")}
        </h3>
        {Object.entries(eduByCategory).map(([cat, list]) => (
          <div key={cat} className="space-y-1.5">
            <p className="text-[11px] font-semibold text-foreground/70">
              {t(`edu.cat.${cat}`)}
            </p>
            <div className="space-y-1">
              {list.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center gap-2 text-xs"
                >
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold ${STATUS_BADGE[item.status]}`}
                  >
                    {STATUS_ICON[item.status]}
                  </span>
                  <span className="flex-1">{t(`edu.${item.key}.title`)}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {t(`edu.status.${item.status}`)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </Card>

      {/* Birth plan extracted from T3/W34/W36/W37 basic answers */}
      <Card className="p-4 space-y-1.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {t("fiche.birthPlan")}
        </h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <span className="text-muted-foreground">{t("protocol.q.companion")}</span>
          <span>
            {fiche.visitsByStage.T3?.basicAnswers?.companion ||
              fiche.visitsByStage.W37?.basicAnswers?.companion ||
              patient.chosenCompanion ||
              "—"}
          </span>
          <span className="text-muted-foreground">{t("protocol.q.position")}</span>
          <span>
            {fiche.visitsByStage.W34?.basicAnswers?.position ||
              fiche.visitsByStage.W36?.basicAnswers?.position ||
              "—"}
          </span>
          <span className="text-muted-foreground">{t("protocol.file.familySupport")}</span>
          <span>{patient.familySupport || "—"}</span>
        </div>
      </Card>
    </div>
  );
}

function medicalChips(p: ProtocolPatientFile): string[] {
  const chips: string[] = [];
  if (p.diabetes) chips.push("protocol.file.diabetes");
  if (p.hypertension) chips.push("protocol.file.hypertension");
  if (p.anemia) chips.push("protocol.file.anemia");
  if (p.thyroid) chips.push("protocol.file.thyroid");
  if (p.previousCesarean) chips.push("protocol.file.previousCesarean");
  if (p.previousMiscarriage) chips.push("protocol.file.previousMiscarriage");
  if (p.traumaticBirth) chips.push("protocol.file.traumaticBirth");
  return chips;
}
