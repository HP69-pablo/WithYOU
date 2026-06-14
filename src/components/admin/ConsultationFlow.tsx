// Simplified Antenatal Consultation — clinical check-in only.
//
// The midwife records the patient's current clinical state (vitals via the
// medical record panel + anamnesis / red-flag check). Once saved, the flow
// hands off to the national Protocol module on the matching gestational
// period, where mental-health screening and preparation checklists live.

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Check,
  Stethoscope,
  ArrowRight,
  Loader2,
} from "lucide-react";

import { calculatePregnancy } from "@/lib/pregnancy";
import {
  AnamnesisAnswers,
  ConsultationRecord,
  GestationalPhase,
} from "@/lib/consultationTypes";
import { weeksToPhase } from "@/lib/adaptiveScreening";
import { saveConsultationRecord } from "@/lib/consultationService";
import { getPatientFile, getPatientFileByLinkedPatient } from "@/lib/protocolService";
import { getMedicalRecord } from "@/lib/staffService";
import { PregnancyData, UserProfile } from "@/lib/types";
import { MedicalRecordPanel } from "@/components/admin/MedicalRecordPanel";

type PatientWithPreg = UserProfile & { pregnancy?: PregnancyData };

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: PatientWithPreg;
  onSaved?: () => void;
}

/** Map the consultation phase to the Protocol module's stage tab. */
function phaseToProtocolStage(phase: GestationalPhase, weeks: number): string {
  switch (phase) {
    case "T1":
      return "T1";
    case "T2":
      return "T2";
    case "T3":
      return "T3";
    case "PRELABOR":
      if (weeks >= 37) return "W37";
      if (weeks >= 36) return "W36";
      if (weeks >= 34) return "W34";
      return "T3";
    case "POSTPARTUM":
      return "POSTPARTUM";
    default:
      return "T1";
  }
}

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export function ConsultationFlow({ open, onOpenChange, patient, onSaved }: Props) {
  const { t } = useApp();
  const { staff } = useStaff();
  const navigate = useNavigate();

  const pregnancy = useMemo(() => {
    if (!patient.pregnancy?.ddr) return null;
    try {
      return calculatePregnancy(new Date(patient.pregnancy.ddr));
    } catch {
      return null;
    }
  }, [patient.pregnancy?.ddr]);

  const phase: GestationalPhase = pregnancy ? weeksToPhase(pregnancy.currentWeek) : "T1";
  const weeks = pregnancy?.currentWeek ?? 0;

  const [anamnesis, setAnamnesis] = useState<AnamnesisAnswers>({
    psychologicalState: "",
    sleepQuality: "",
    stressLevel: "",
    lifeEvents: "",
    somaticSymptoms: "",
  });
  const [freeNotes, setFreeNotes] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAnamnesis({
      psychologicalState: "",
      sleepQuality: "",
      stressLevel: "",
      lifeEvents: "",
      somaticSymptoms: "",
    });
    setFreeNotes("");

    // Each consultation is a fresh visit — do not pre-fill from previous
    // records. The full history remains visible from the patient's history page.
  }, [open, patient.id, phase]);

  const saveAndContinue = async () => {
    if (!staff) return;
    setSaving(true);
    try {
      // Pull the latest medical record so this consultation carries a snapshot
      // of vitals / symptoms / exams / treatments captured during the visit.
      const liveRecord = await getMedicalRecord(patient.id).catch(() => null);
      const medicalSnapshot = liveRecord
        ? {
            bloodPressure: liveRecord.bloodPressure,
            weight: liveRecord.weight,
            bloodSugar: liveRecord.bloodSugar,
            healthNotes: liveRecord.healthNotes,
            pain: liveRecord.pain,
            fatigue: liveRecord.fatigue,
            otherSymptoms: liveRecord.otherSymptoms,
            ultrasound: liveRecord.ultrasound,
            bloodTests: liveRecord.bloodTests,
            labResults: liveRecord.labResults,
            medications: liveRecord.medications,
            supplements: liveRecord.supplements,
            recommendations: liveRecord.recommendations,
          }
        : undefined;

      const record: Omit<ConsultationRecord, "id" | "createdAt" | "updatedAt"> = {
        patientId: patient.id,
        patientName: patient.name,
        staffId: staff.id,
        staffName: staff.name,
        staffRole: staff.role,
        gestationalAgeWeeks: pregnancy?.currentWeek ?? 0,
        gestationalAgeDays: pregnancy?.currentDay ?? 0,
        phase,
        anamnesis,
        screening: {},
        checklistCompleted: [],
        decision: "normal_followup",
        freeNotes,
        medicalSnapshot,
        status: "draft",
      };

      await saveConsultationRecord(record);
      toast.success(t("consult.saved"));
      onSaved?.();
      onOpenChange(false);

      // Hand off to the Protocol module on the matching stage.
      const stage = phaseToProtocolStage(phase, weeks);
      let file = await getPatientFileByLinkedPatient(patient.id).catch(() => null);
      // Standalone (midwife-created) files use the file id as the patient id —
      // fall back to a direct lookup so we still land on the protocol file.
      if (!file) file = await getPatientFile(patient.id).catch(() => null);
      if (file) {
        navigate(`/admin/protocol/file/${file.id}?stage=${stage}`);
      } else {
        navigate(`/admin/protocol/new?patientId=${patient.id}`);
      }
    } catch (e: any) {
      console.error("Consultation save failed:", e);
      toast.error(`${t("consult.saveError")}: ${e?.message ?? e}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Stethoscope size={18} className="text-primary" />
            {t("consult.title")}
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {pregnancy ? `${pregnancy.currentWeek} ${t("gwd.sa")} · ${t(`gwd.phase.${phase}`)}` : "—"}
            </span>
          </DialogTitle>
        </DialogHeader>

        <motion.div variants={fade} initial="initial" animate="animate" className="space-y-3">
          {/* Vitals & medical record */}
          <MedicalRecordPanel
            patientId={patient.id}
            patientTrimester={pregnancy?.trimester as 1 | 2 | 3 | undefined}
          />

          {/* Anamnesis — current clinical state */}
          <Card className="p-4 space-y-3">
            <h3 className="text-sm font-semibold">{t("consult.step.anamnesis")}</h3>
            <div>
              <Label className="text-xs">{t("consult.psychState")}</Label>
              <Textarea
                value={anamnesis.psychologicalState}
                onChange={(e) =>
                  setAnamnesis({ ...anamnesis, psychologicalState: e.target.value })
                }
                rows={2}
                className="rounded-xl text-sm mt-1"
                placeholder={t("consult.psychStatePh")}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">{t("consult.sleep")}</Label>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {(["good", "fair", "poor"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAnamnesis({ ...anamnesis, sleepQuality: v })}
                      className={`px-3 py-1 rounded-full text-xs border ${
                        anamnesis.sleepQuality === v
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border"
                      }`}
                    >
                      {t(`consult.sleep.${v}`)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-xs">{t("consult.stress")}</Label>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {(["low", "moderate", "high"] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setAnamnesis({ ...anamnesis, stressLevel: v })}
                      className={`px-3 py-1 rounded-full text-xs border ${
                        anamnesis.stressLevel === v
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border"
                      }`}
                    >
                      {t(`consult.stress.${v}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <Label className="text-xs">{t("consult.lifeEvents")}</Label>
              <Input
                value={anamnesis.lifeEvents}
                onChange={(e) => setAnamnesis({ ...anamnesis, lifeEvents: e.target.value })}
                className="rounded-xl text-sm mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">{t("consult.somatic")}</Label>
              <Input
                value={anamnesis.somaticSymptoms}
                onChange={(e) =>
                  setAnamnesis({ ...anamnesis, somaticSymptoms: e.target.value })
                }
                className="rounded-xl text-sm mt-1"
                placeholder={t("consult.somaticPh")}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
              <FlagToggle
                label={t("consult.flag.bleeding")}
                value={!!anamnesis.bleeding}
                onChange={(v) => setAnamnesis({ ...anamnesis, bleeding: v })}
              />
              <FlagToggle
                label={t("consult.flag.pain")}
                value={!!anamnesis.pain}
                onChange={(v) => setAnamnesis({ ...anamnesis, pain: v })}
              />
              <FlagToggle
                label={t("consult.flag.movements")}
                value={!!anamnesis.decreasedMovements}
                onChange={(v) =>
                  setAnamnesis({ ...anamnesis, decreasedMovements: v })
                }
              />
            </div>
          </Card>

          <Card className="p-4 space-y-2">
            <Label className="text-xs">{t("consult.freeNotes")}</Label>
            <Textarea
              value={freeNotes}
              onChange={(e) => setFreeNotes(e.target.value)}
              rows={3}
              className="rounded-xl text-sm"
            />
          </Card>
        </motion.div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} disabled={saving}>
            {t("complete.back")}
          </Button>
          <Button size="sm" onClick={saveAndContinue} disabled={saving}>
            {saving ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <ArrowRight size={14} />
            )}
            {t("consult.save")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FlagToggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`text-start text-xs px-3 py-2 rounded-xl border transition ${
        value
          ? "bg-destructive/10 border-destructive/40 text-destructive"
          : "bg-card border-border text-foreground"
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        <span
          className={`w-3 h-3 rounded-sm border flex items-center justify-center ${
            value ? "bg-destructive border-destructive text-destructive-foreground" : "border-border"
          }`}
        >
          {value && <Check size={10} />}
        </span>
        {label}
      </span>
    </button>
  );
}
