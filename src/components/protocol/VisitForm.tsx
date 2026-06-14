// Generic visit form usable for every stage (T1, T2, T3, W34, W36, W37, LABOR, POSTPARTUM).
// Renders Part A (basic questions), Part B (psychological scales), triggered scales,
// auto clinical decision, techniques, and notes.

import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScaleRunner } from "@/components/protocol/ScaleRunner";
import { EducationChecklist } from "@/components/protocol/EducationChecklist";
import {
  SCALES,
  decideClinical,
} from "@/lib/protocolScales";
import {
  ProtocolPatientFile,
  ProtocolStage,
  ScaleId,
  ScaleResult,
  VisitAssessment,
} from "@/lib/protocolTypes";
import { EducationStatus } from "@/lib/educationCatalog";
import { saveAssessment, createRedAlert, updateAssessmentPsychSummary } from "@/lib/protocolService";
import { supabase } from "@/integrations/supabase/client";
import { getMedicalRecord } from "@/lib/staffService";
import { MedicalRecord } from "@/lib/types";
import { toast } from "@/hooks/use-toast";
import { HeartPulse } from "lucide-react";

interface BasicQ {
  key: string;
  type: "yesno" | "text" | "number";
}

// NOTE: vitals (blood pressure, weight, fetal heart rate) are NOT collected
// here — they are captured during the antenatal consultation and stored on
// the patient's MedicalRecord. The protocol focuses on psychological
// screening + questionnaire-driven clinical decisions, and reads vitals
// from the single source (MedicalRecord) via the banner above.
const STAGE_BASIC: Record<ProtocolStage, BasicQ[]> = {
  T1: [
    { key: "feelingWell", type: "yesno" },
    { key: "nausea", type: "yesno" },
    { key: "bleeding", type: "yesno" },
    { key: "violenceScreen", type: "yesno" },
  ],
  T2: [
    { key: "movements", type: "yesno" },
    { key: "contractions", type: "yesno" },
    { key: "complaint", type: "text" },
  ],
  T3: [
    { key: "movements", type: "yesno" },
    { key: "contractions", type: "yesno" },
    { key: "complaint", type: "text" },
  ],
  W34: [
    { key: "movements", type: "yesno" },
    { key: "position", type: "text" },
  ],
  W36: [
    { key: "movements", type: "yesno" },
    { key: "cervix", type: "text" },
    { key: "position", type: "text" },
  ],
  W37: [
    { key: "contractions", type: "yesno" },
    { key: "cervix", type: "text" },
    { key: "companion", type: "text" },
  ],
  LABOR: [
    { key: "painLevel", type: "number" },
    { key: "cervix", type: "text" },
    { key: "bleedingDescribe", type: "text" },
    { key: "position", type: "text" },
    { key: "companion", type: "text" },
  ],
  POSTPARTUM: [
    { key: "feelingWell", type: "yesno" },
    { key: "bleedingDescribe", type: "text" },
    { key: "partnerSupport", type: "yesno" },
  ],
};

const STAGE_BASE_SCALES: Record<ProtocolStage, ScaleId[]> = {
  T1: ["whooley", "gad2", "epds"],
  T2: ["gad2"],
  T3: ["epds", "gad2"],
  W34: ["gad2"],
  W36: ["wdeqa"],
  W37: ["gad2"],
  LABOR: [],
  POSTPARTUM: ["epds", "phq9"],
};

const TECHNIQUES = ["breathing", "positions", "relaxation", "visualization", "massage"];

interface Props {
  patientFile: ProtocolPatientFile;
  stage: ProtocolStage;
  existing?: VisitAssessment;
  onSaved: () => void;
}

export function VisitForm({ patientFile, stage, existing, onSaved }: Props) {
  const { t } = useApp();
  const { staff } = useStaff();
  const [basicAnswers, setBasicAnswers] = useState<Record<string, string>>(
    existing?.basicAnswers ?? {},
  );
  const [scales, setScales] = useState<Partial<Record<ScaleId, ScaleResult>>>(
    existing?.scales ?? {},
  );
  const [techniques, setTechniques] = useState<string[]>(existing?.techniques ?? []);
  const [educationProgress, setEducationProgress] = useState<Record<string, EducationStatus>>(
    (existing?.educationProgress as Record<string, EducationStatus>) ?? {},
  );
  const [importantNotes, setImportantNotes] = useState(existing?.importantNotes ?? "");
  const [freeNotes, setFreeNotes] = useState(existing?.freeNotes ?? "");
  const [decisionNote, setDecisionNote] = useState(existing?.decisionNote ?? "");
  const [busy, setBusy] = useState(false);
  const [vitals, setVitals] = useState<MedicalRecord | null>(null);

  const recordPatientId = patientFile.linkedPatientId ?? patientFile.id;

  // Vitals are owned by the consultation flow — read-only here, fetched once.
  useEffect(() => {
    getMedicalRecord(recordPatientId)
      .then((r) => setVitals(r))
      .catch(() => {});
  }, [recordPatientId]);

  // Determine which scales are open: base + any triggered.
  const activeScales = useMemo(() => {
    const set = new Set<ScaleId>(STAGE_BASE_SCALES[stage]);
    Object.values(scales).forEach((r) => r?.triggers.forEach((tr) => set.add(tr)));
    return Array.from(set);
  }, [stage, scales]);

  const decision = useMemo(
    () => decideClinical(Object.values(scales).filter(Boolean) as ScaleResult[]),
    [scales],
  );

  const setScale = (id: ScaleId, r: ScaleResult) => {
    setScales((prev) => ({ ...prev, [id]: r }));
  };

  // Auto-raise red alert if EPDS Q10 or PHQ-9 Q9 critical
  useEffect(() => {
    if (!staff) return;
    const epds = scales.epds;
    const phq = scales.phq9;
    const fire = async (reason: "epds_critical" | "suicidal_thoughts") => {
      try {
        await createRedAlert({
          patientFileId: patientFile.id,
          patientName: patientFile.fullName,
          reason,
          context: t(`protocol.stage.${stage}`),
          createdBy: staff.id,
          createdByName: staff.name,
        });
      } catch {}
    };
    if (epds?.criticalItem === 9) fire("epds_critical");
    if (phq?.criticalItem === 8) fire("suicidal_thoughts");
  }, [scales.epds?.criticalItem, scales.phq9?.criticalItem, staff, patientFile, stage, t]);

  const persist = async (status: "draft" | "saved") => {
    if (!staff) {
      toast({ title: "Not signed in", description: "Sign in as staff to save.", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const assessmentId = await saveAssessment(
        {
          patientFileId: patientFile.id,
          stage,
          status,
          basicAnswers,
          scales,
          decision: decision.decision,
          decisionNote,
          techniques,
          educationProgress,
          importantNotes,
          freeNotes,
          staffId: staff.id,
          staffName: staff.name,
        },
        existing?.id,
      );
      toast({ title: status === "saved" ? t("protocol.saved") : t("protocol.draftSaved") });
      onSaved();

      // After a real save (not a draft), ask the AI to synthesize the
      // patient's psychological state. Runs on every saved visit so the
      // dashboard always reflects a recent evaluation — scales, decision,
      // notes and history are all used as evidence. Result is persisted on
      // the same assessment doc (single source of truth).
      if (status === "saved") {
        try {
          const { data, error } = await supabase.functions.invoke("summarize-psych", {
            body: {
              stage,
              language: "fr",
              scales,
              decision: decision.decision,
              decisionNote,
              importantNotes,
              freeNotes,
              mentalHealthHistory: patientFile.mentalHealthHistory,
            },
          });
          if (error) throw error;
          if (data?.summary || data?.status) {
            await updateAssessmentPsychSummary(assessmentId, {
              status: (data.status as "stable" | "moderate" | "high" | "unknown") ?? "unknown",
              summary: data.summary ?? "",
              generatedAt: new Date().toISOString(),
            });
            onSaved();
          }
        } catch (psychErr) {
          console.error("[VisitForm] summarize-psych failed:", psychErr);
          // Non-blocking: the visit itself was saved.
        }
      }
    } catch (e: any) {
      console.error("[VisitForm] saveAssessment failed:", e);
      toast({
        title: "Save failed",
        description: e?.message ?? "Unable to save this visit.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const basicQs = STAGE_BASIC[stage];

  return (
    <div className="space-y-4">
      {/* Read-only vitals banner — data lives on the MedicalRecord, captured
          during the consultation. Single source of truth. */}
      {vitals && (vitals.bloodPressure || vitals.weight || vitals.bloodSugar) && (
        <Card className="p-3 bg-muted/40 border-dashed">
          <div className="flex items-center gap-2 mb-1.5">
            <HeartPulse size={14} className="text-primary" />
            <span className="text-xs font-semibold">
              {t("admin.generalHealth") || "Latest vitals"}
            </span>
            <span className="ml-auto text-[10px] text-muted-foreground italic">
              {t("protocol.vitals.fromConsult") || "from consultation"}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {vitals.bloodPressure && (
              <span className="px-2 py-0.5 rounded-full bg-background text-[11px]">
                {t("admin.bloodPressure") || "BP"}: {vitals.bloodPressure}
              </span>
            )}
            {vitals.weight && (
              <span className="px-2 py-0.5 rounded-full bg-background text-[11px]">
                {t("admin.weight") || "Weight"}: {vitals.weight}
              </span>
            )}
            {vitals.bloodSugar && (
              <span className="px-2 py-0.5 rounded-full bg-background text-[11px]">
                {t("admin.bloodSugar") || "Glycemia"}: {vitals.bloodSugar}
              </span>
            )}
          </div>
        </Card>
      )}

      <Card className="p-4 space-y-3">
        <h3 className="text-sm font-semibold">{t("protocol.section.basic")}</h3>
        {basicQs.map((q) => (
          <div key={q.key} className="space-y-1">
            <label className="text-xs font-medium">{t(`protocol.q.${q.key}`)}</label>
            {q.type === "yesno" ? (
              <div className="flex gap-2">
                {["yes", "no"].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setBasicAnswers({ ...basicAnswers, [q.key]: v })}
                    className={`px-3 py-1.5 rounded-full text-xs border ${
                      basicAnswers[q.key] === v
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card border-border"
                    }`}
                  >
                    {t(v)}
                  </button>
                ))}
              </div>
            ) : (
              <Input
                type={q.type === "number" ? "number" : "text"}
                value={basicAnswers[q.key] ?? ""}
                onChange={(e) =>
                  setBasicAnswers({ ...basicAnswers, [q.key]: e.target.value })
                }
              />
            )}
          </div>
        ))}
      </Card>

      {activeScales.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold px-1">
            {stage === "T1" ? t("protocol.section.psych") : t("protocol.section.scales")}
          </h3>
          {activeScales.map((id) => (
            <ScaleRunner
              key={id}
              scale={SCALES[id]}
              initialAnswers={scales[id]?.answers}
              onChange={(r) => setScale(id, r)}
            />
          ))}
        </div>
      )}

      <EducationChecklist
        stage={stage}
        value={educationProgress}
        onChange={setEducationProgress}
      />

      <Card className="p-4 space-y-2 border-amber-500/30 bg-amber-500/5">
        <h3 className="text-sm font-semibold flex items-center gap-1.5">
          <span className="text-amber-600 dark:text-amber-400">★</span>
          {t("protocol.section.importantNotes")}
        </h3>
        <p className="text-[11px] text-muted-foreground">
          {t("protocol.importantNotes.hint")}
        </p>
        <Textarea
          value={importantNotes}
          onChange={(e) => setImportantNotes(e.target.value)}
          placeholder={t("protocol.importantNotes.placeholder")}
          rows={2}
        />
      </Card>

      <Card className="p-4 space-y-2">
        <h3 className="text-sm font-semibold">{t("protocol.section.notes")}</h3>
        <Textarea
          value={freeNotes}
          onChange={(e) => setFreeNotes(e.target.value)}
          placeholder={t("protocol.notes.placeholder")}
          rows={3}
        />
      </Card>

      <Card
        className={`p-4 space-y-2 border ${
          decision.decision === "urgent"
            ? "bg-destructive/10 border-destructive/40"
            : decision.decision === "psych_referral"
              ? "bg-orange-500/10 border-orange-500/40"
              : decision.decision === "enhanced_support"
                ? "bg-yellow-500/10 border-yellow-500/40"
                : "bg-emerald-500/10 border-emerald-500/40"
        }`}
      >
        <h3 className="text-sm font-semibold">{t("protocol.section.decision")}</h3>
        <p className="text-base font-bold">{t(`protocol.decision.${decision.decision}`)}</p>
        <p className="text-xs text-muted-foreground">{t(decision.reasonKey)}</p>
        <p className="text-[11px] text-muted-foreground italic">
          {t("protocol.decision.computed")}
        </p>
        <Textarea
          value={decisionNote}
          onChange={(e) => setDecisionNote(e.target.value)}
          placeholder={t("protocol.decision.note")}
          rows={2}
        />
      </Card>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" disabled={busy} onClick={() => persist("draft")}>
          {t("protocol.saveDraft")}
        </Button>
        <Button className="flex-1" disabled={busy} onClick={() => persist("saved")}>
          {t("protocol.save")}
        </Button>
      </div>
      <Button variant="outline" className="w-full" onClick={() => window.print()}>
        {t("protocol.print")}
      </Button>
    </div>
  );
}
