// Gestational Week Dashboard — Phase 1 of the Antenatal Continuous Monitoring System.
// Shown by default when a midwife/doctor opens a patient. Aggregates gestational age,
// psychological status, antenatal preparation %, last consultation, and next appointment,
// and exposes the clinical quick actions (call, schedule, start consultation).

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import {
  getMentalHealthAssessments,
  getBirthPrepAssessments,
  getConsultationNotes,
  createAppointment,
} from "@/lib/staffService";
import { listConsultationRecords } from "@/lib/consultationService";
import { listAssessmentsByLinkedPatient, getPatientFileByLinkedPatient, getPatientFile, updatePatientFile } from "@/lib/protocolService";
import type { ConsultationRecord } from "@/lib/consultationTypes";
import type { VisitAssessment } from "@/lib/protocolTypes";
import { allEducationItems, bestStatus, EducationStatus } from "@/lib/educationCatalog";
import {
  Appointment,
  BirthPrepAssessment,
  MentalHealthAssessment,
  ConsultationNote,
  PregnancyData,
  UserProfile,
} from "@/lib/types";
import { calculatePregnancy, PregnancyInfo } from "@/lib/pregnancy";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { PregnancyAppointmentPicker } from "@/components/PregnancyAppointmentPicker";
import {
  Phone,
  CalendarPlus,
  Stethoscope,
  Activity,
  ClipboardCheck,
  CalendarClock,
  History,
  HeartPulse,
  Pencil,
} from "lucide-react";
import { savePregnancyData } from "@/lib/authService";

type PatientWithPreg = UserProfile & { pregnancy?: PregnancyData };

interface Props {
  patient: PatientWithPreg;
  onStartConsultation?: () => void;
}

const fadeUp = {
  initial: { opacity: 0, y: 12, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

type PsychStatus = "stable" | "moderate" | "high" | "unknown";

/**
 * Map a protocol VisitAssessment to the dashboard psych status. The protocol
 * AI synthesis is the canonical source. We fall back to the legacy mental-
 * health collection only when no protocol psych summary exists yet.
 */
function mapPsychFromAssessment(a?: VisitAssessment): PsychStatus | null {
  if (!a?.psychSummary) return null;
  return a.psychSummary.status;
}

function mapPsychFromLegacy(latest?: MentalHealthAssessment): PsychStatus {
  if (!latest) return "unknown";
  if (latest.clinicalAlert) return "high";
  if (latest.riskLevel === "high_risk") return "high";
  if (latest.riskLevel === "vulnerability") return "moderate";
  return "stable";
}

function formatDateTime(dateIso?: string, time?: string): string {
  if (!dateIso) return "—";
  try {
    const d = new Date(dateIso);
    const datePart = d.toLocaleDateString();
    return time ? `${datePart} · ${time}` : datePart;
  } catch {
    return "—";
  }
}

export function GestationalWeekDashboard({ patient, onStartConsultation }: Props) {
  const { t } = useApp();
  const { staff } = useStaff();
  const navigate = useNavigate();

  const [mh, setMh] = useState<MentalHealthAssessment[]>([]);
  const [bp, setBp] = useState<BirthPrepAssessment[]>([]);
  const [notes, setNotes] = useState<ConsultationNote[]>([]);
  const [records, setRecords] = useState<ConsultationRecord[]>([]);
  const [assessments, setAssessments] = useState<VisitAssessment[]>([]);
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Schedule dialog
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [apptDate, setApptDate] = useState("");
  const [apptTime, setApptTime] = useState("");
  const [apptNotes, setApptNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Call dialog (reveal phone)
  const [callOpen, setCallOpen] = useState(false);

  // DDR edit dialog. Local override lets the dashboard reflect changes
  // immediately without waiting for the parent to refetch.
  const [ddrOverride, setDdrOverride] = useState<string | null>(null);
  const [ddrOpen, setDdrOpen] = useState(false);
  const [ddrInput, setDdrInput] = useState("");
  const [ddrSaving, setDdrSaving] = useState(false);

  const effectiveDdr = ddrOverride ?? patient.pregnancy?.ddr ?? null;

  const pregnancy: PregnancyInfo | null = useMemo(() => {
    if (!effectiveDdr) return null;
    try {
      return calculatePregnancy(new Date(effectiveDdr));
    } catch {
      return null;
    }
  }, [effectiveDdr]);

  const reload = async () => {
    if (!patient.id) return;
    try {
      const [m, b, n, r, asm, a] = await Promise.all([
        getMentalHealthAssessments(patient.id).catch(() => [] as MentalHealthAssessment[]),
        getBirthPrepAssessments(patient.id).catch(() => [] as BirthPrepAssessment[]),
        getConsultationNotes(patient.id).catch(() => [] as ConsultationNote[]),
        listConsultationRecords(patient.id).catch(() => [] as ConsultationRecord[]),
        listAssessmentsByLinkedPatient(patient.id).catch(() => [] as VisitAssessment[]),
        getDocs(
          query(collection(db, "appointments"), where("patientId", "==", patient.id)),
        )
          .then((snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment)))
          .catch(() => [] as Appointment[]),
      ]);
      setMh(m);
      setBp(b);
      setNotes(n);
      setRecords(r);
      setAssessments(asm);
      setAppts(a);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patient.id]);

  const latestMh = mh[0];
  const latestBp = bp[0];

  // Psychological state for THIS period only (current trimester / late-pregnancy
  // window). We pick the most recent protocol assessment whose stage matches the
  // current period — that drives both the status badge and the AI summary blurb.
  // Older periods are deliberately ignored so the card always reflects "now".
  const currentStages = useMemo<string[]>(() => {
    if (!pregnancy) return [];
    if (pregnancy.trimester === 1) return ["T1"];
    if (pregnancy.trimester === 2) return ["T2"];
    // T3 and the late-pregnancy / labor / postpartum stages all live in the
    // third-trimester period.
    return ["T3", "W34", "W36", "W37", "LABOR", "POSTPARTUM"];
  }, [pregnancy]);

  const currentPeriodAssessments = useMemo(
    () => assessments.filter((a) => currentStages.includes(a.stage)),
    [assessments, currentStages],
  );

  // `assessments` is already sorted newest-first by listAssessments.
  const latestPsychAssessment = useMemo(
    () => currentPeriodAssessments.find((a) => a.psychSummary),
    [currentPeriodAssessments],
  );
  const psychSummary = latestPsychAssessment?.psychSummary;

  const { psych, psychSampleCount, psychAvgScore } = useMemo(() => {
    const score: Record<Exclude<PsychStatus, "unknown">, number> = {
      stable: 0,
      moderate: 1,
      high: 2,
    };
    const samples: number[] = [];
    currentPeriodAssessments.forEach((a) => {
      const s = mapPsychFromAssessment(a);
      if (s && s !== "unknown") samples.push(score[s]);
    });
    if (samples.length === 0) {
      return { psych: "unknown" as PsychStatus, psychSampleCount: 0, psychAvgScore: 0 };
    }
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
    const rounded = Math.round(avg);
    const status: PsychStatus = rounded >= 2 ? "high" : rounded === 1 ? "moderate" : "stable";
    return { psych: status, psychSampleCount: samples.length, psychAvgScore: avg };
  }, [currentPeriodAssessments]);

  // Antenatal preparation progress — single source of truth: aggregate education
  // status across every protocol visit (keep the most advanced status reached per
  // item), weight by status (practiced=1, understood=.7, taught=.4), then express
  // as % of all catalog items. Falls back to legacy birth-prep checklist only when
  // no protocol assessment has any education progress yet.
  const prepPct = useMemo(() => {
    const eduMap = new Map<string, EducationStatus>();
    assessments.forEach((a) => {
      const prog = (a.educationProgress ?? {}) as Record<string, EducationStatus>;
      Object.entries(prog).forEach(([k, s]) => {
        eduMap.set(k, bestStatus(eduMap.get(k) ?? "not_covered", s));
      });
    });
    if (eduMap.size > 0) {
      const weight: Record<EducationStatus, number> = {
        not_covered: 0,
        taught: 0.4,
        understood: 0.7,
        practiced: 1,
      };
      const items = allEducationItems();
      const total = items.length;
      if (!total) return 0;
      const score = items.reduce(
        (acc, it) => acc + weight[eduMap.get(it.key) ?? "not_covered"],
        0,
      );
      return Math.round((score / total) * 100);
    }
    if (!latestBp || !latestBp.items?.length) return 0;
    const done = latestBp.items.filter((i) => i.checked).length;
    return Math.round((done / latestBp.items.length) * 100);
  }, [assessments, latestBp]);

  // Last consultation = most recent of structured consultationRecords or free-text notes.
  const lastConsultation = useMemo(() => {
    const rec = records[0]
      ? { createdAt: records[0].updatedAt || records[0].createdAt, label: records[0].phase as string }
      : null;
    const note = notes[0]
      ? { createdAt: notes[0].createdAt, label: notes[0].staffName as string }
      : null;
    if (rec && note) return rec.createdAt > note.createdAt ? rec : note;
    return rec || note;
  }, [records, notes]);
  const nextAppt = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return appts
      .filter((a) => a.status === "scheduled" && a.date >= todayStr)
      .sort((a, b) =>
        a.date === b.date ? (a.time || "").localeCompare(b.time || "") : a.date.localeCompare(b.date),
      )[0];
  }, [appts]);

  const lastAppt = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    return appts
      .filter((a) => a.date <= todayStr || a.status === "completed")
      .sort((a, b) =>
        a.date === b.date ? (b.time || "").localeCompare(a.time || "") : b.date.localeCompare(a.date),
      )[0];
  }, [appts]);

  const psychTone = {
    stable: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    moderate: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    high: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    unknown: "bg-muted text-muted-foreground border-border",
  }[psych];

  const handleSchedule = async () => {
    if (!staff || !apptDate || !apptTime) return;
    setSaving(true);
    try {
      await createAppointment({
        patientId: patient.id,
        patientName: patient.name,
        staffId: staff.id,
        staffName: staff.name,
        staffRole: staff.role,
        date: apptDate,
        time: apptTime,
        notes: apptNotes,
        status: "scheduled",
        createdAt: new Date().toISOString(),
      });
      toast.success(t("gwd.appt.created"));
      setScheduleOpen(false);
      setApptDate("");
      setApptTime("");
      setApptNotes("");
      reload();
    } catch {
      toast.error(t("gwd.appt.error"));
    } finally {
      setSaving(false);
    }
  };

  const openDdrEditor = () => {
    const current = effectiveDdr ? effectiveDdr.slice(0, 10) : "";
    setDdrInput(current);
    setDdrOpen(true);
  };

  const handleSaveDdr = async () => {
    if (!ddrInput) return;
    setDdrSaving(true);
    try {
      const iso = new Date(ddrInput).toISOString();
      await savePregnancyData({
        userId: patient.id,
        ddr: iso,
        numberOfPregnancies: patient.pregnancy?.numberOfPregnancies ?? 1,
        previousCesarean: patient.pregnancy?.previousCesarean ?? false,
        previousMiscarriage: patient.pregnancy?.previousMiscarriage ?? false,
        chronicDisease: patient.pregnancy?.chronicDisease ?? "",
      });

      // Also mirror DDR into the protocol patient file + issued profile so the
      // midwife's patient list (which reads protocolPatientFiles.ddr) and the
      // issued snapshot stay in sync. Try both lookup paths: by linkedPatientId,
      // then by direct doc id (for standalone files).
      try {
        const file =
          (await getPatientFileByLinkedPatient(patient.id)) ??
          (await getPatientFile(patient.id));
        if (file?.id) {
          await updatePatientFile(file.id, { ddr: iso });
        }
      } catch (err) {
        console.error("[GestationalWeekDashboard] mirror ddr to protocol file failed:", err);
      }

      setDdrOverride(iso);
      toast.success(t("admin.save") || "Saved");
      setDdrOpen(false);
    } catch {
      toast.error(t("gwd.appt.error") || "Error");
    } finally {
      setDdrSaving(false);
    }
  };

  const phone = patient.phone?.trim();

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={{ animate: { transition: { staggerChildren: 0.06 } } }}
      className="space-y-3"
    >
      {/* Hero — gestational age */}
      <motion.div variants={fadeUp}>
        <Card className="p-5 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                {t("gwd.gestationalAge")}
              </p>
              <h2 className="text-2xl font-bold font-display text-foreground mt-1 flex items-center gap-2">
                {pregnancy
                  ? `${pregnancy.currentWeek}${t("gwd.weeksShort")} ${pregnancy.currentDay}${t("gwd.daysShort")}`
                  : t("gwd.notRecorded")}
                <button
                  type="button"
                  onClick={openDdrEditor}
                  className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                  aria-label="Edit DDR"
                  title="Edit DDR"
                >
                  <Pencil size={14} />
                </button>
              </h2>
              {pregnancy && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t(`dashboard.trimester${pregnancy.trimester}`)}
                </p>
              )}
            </div>
            {pregnancy && (
              <div className="text-right shrink-0">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {t("dashboard.dueDate")}
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {pregnancy.dueDate.toLocaleDateString()}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {pregnancy.daysRemaining} {t("dashboard.daysLeft")}
                </p>
              </div>
            )}
          </div>
          {pregnancy && (
            <div className="mt-4">
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${pregnancy.progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </Card>
      </motion.div>

      {/* Clinical overview */}
      <motion.div variants={fadeUp}>
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Activity size={16} className="text-primary" />
            <h3 className="text-sm font-bold font-display text-foreground">
              {t("gwd.clinicalOverview")}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Psychological status — AI-synthesized from the latest protocol visit. */}
            <div className="rounded-xl border border-border p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground uppercase tracking-wide">
                <HeartPulse size={12} /> {t("gwd.psychStatus")}
              </div>
              <div
                className={`mt-2 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${psychTone}`}
              >
                {t(`gwd.psych.${psych}`)}
              </div>
              {psychSummary?.summary ? (
                <p className="text-[11px] text-foreground/80 mt-2 leading-snug line-clamp-4">
                  {psychSummary.summary}
                </p>
              ) : latestMh ? (
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  {t("gwd.score")}: {latestMh.totalScore} ·{" "}
                  {new Date(latestMh.createdAt).toLocaleDateString()}
                </p>
              ) : null}
              {psychSampleCount > 0 && (
                <p className="text-[10px] text-muted-foreground mt-1">
                  {t("gwd.psych.avgFrom") || "Avg from"} {psychSampleCount}{" "}
                  {psychSampleCount > 1
                    ? t("gwd.psych.tests") || "tests"
                    : t("gwd.psych.test") || "test"}
                  {" · "}
                  {psychAvgScore.toFixed(1)}/2
                </p>
              )}
            </div>

            {/* Preparation progress */}
            <div className="rounded-xl border border-border p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground uppercase tracking-wide">
                <ClipboardCheck size={12} /> {t("gwd.prepProgress")}
              </div>
              <p className="mt-2 text-lg font-bold font-display text-foreground">{prepPct}%</p>
              <div className="mt-1.5 h-1 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${prepPct}%` }}
                />
              </div>
            </div>

            {/* Last consultation */}
            <button
              type="button"
              onClick={() => navigate(`/admin/patient/${patient.id}/history`)}
              className="text-left rounded-xl border border-border p-3 transition-colors hover:bg-muted/40 hover:border-primary/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground uppercase tracking-wide">
                <History size={12} /> {t("gwd.lastConsultation")}
              </div>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {lastConsultation
                  ? new Date(lastConsultation.createdAt).toLocaleDateString()
                  : t("gwd.none")}
              </p>
              <p className="text-[10px] text-primary mt-0.5 truncate">
                {lastConsultation ? lastConsultation.label : (t("history.viewAll") || "View history")}
              </p>
            </button>

            {/* Next appointment */}
            <div className="rounded-xl border border-border p-3">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground uppercase tracking-wide">
                <CalendarClock size={12} /> {t("gwd.nextAppt")}
              </div>
              <p className="mt-2 text-sm font-semibold text-foreground">
                {nextAppt ? formatDateTime(nextAppt.date, nextAppt.time) : t("gwd.none")}
              </p>
              {nextAppt && (
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                  {nextAppt.staffName}
                </p>
              )}
            </div>
          </div>

          {loading && (
            <p className="text-[10px] text-muted-foreground mt-3 italic">{t("gwd.loading")}</p>
          )}
        </Card>
      </motion.div>

      {/* Quick actions */}
      <motion.div variants={fadeUp}>
        <Card className="p-4">
          <h3 className="text-sm font-bold font-display text-foreground mb-3">
            {t("gwd.quickActions")}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Button
              variant="outline"
              className="rounded-xl justify-start h-auto py-3"
              onClick={() => setCallOpen(true)}
            >
              <Phone size={16} className="text-primary" />
              <div className="text-start">
                <p className="text-xs font-semibold">{t("gwd.callPatient")}</p>
                <p className="text-[10px] text-muted-foreground">
                  {phone ? t("gwd.tapToReveal") : t("gwd.noPhone")}
                </p>
              </div>
            </Button>
            <Button
              variant="outline"
              className="rounded-xl justify-start h-auto py-3"
              onClick={() => setScheduleOpen(true)}
            >
              <CalendarPlus size={16} className="text-primary" />
              <div className="text-start">
                <p className="text-xs font-semibold">{t("gwd.schedule")}</p>
                <p className="text-[10px] text-muted-foreground">{t("gwd.scheduleHint")}</p>
              </div>
            </Button>
            <Button
              className="rounded-xl justify-start h-auto py-3"
              onClick={() => {
                if (onStartConsultation) onStartConsultation();
                else toast.info(t("gwd.consultationComingSoon"));
              }}
            >
              <Stethoscope size={16} />
              <div className="text-start">
                <p className="text-xs font-semibold">{t("gwd.startConsultation")}</p>
                <p className="text-[10px] opacity-80">{t("gwd.startConsultationHint")}</p>
              </div>
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Schedule dialog */}
      <Dialog open={scheduleOpen} onOpenChange={setScheduleOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("gwd.scheduleTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <PregnancyAppointmentPicker
              ddr={effectiveDdr}
              appointments={appts}
              date={apptDate}
              time={apptTime}
              onDateChange={setApptDate}
              onTimeChange={setApptTime}
              hasPatient
            />
            <div>
              <Label className="text-xs">{t("admin.notes")}</Label>
              <Input
                value={apptNotes}
                onChange={(e) => setApptNotes(e.target.value)}
                placeholder={t("gwd.notesPlaceholder")}
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleOpen(false)}>
              {t("complete.back")}
            </Button>
            <Button
              onClick={handleSchedule}
              disabled={
                !apptDate ||
                !apptTime ||
                saving ||
                appts.some(
                  (a) => a.status === "scheduled" && a.date === apptDate && a.time === apptTime,
                )
              }
            >
              {t("admin.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Call dialog */}
      <Dialog open={callOpen} onOpenChange={setCallOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("gwd.callPatient")}</DialogTitle>
          </DialogHeader>
          {phone ? (
            <div className="text-center space-y-3 py-2">
              <p className="text-sm text-muted-foreground">{patient.name}</p>
              <p className="text-2xl font-bold font-display text-foreground select-all">{phone}</p>
              <a
                href={`tel:${phone}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium"
              >
                <Phone size={14} /> {t("gwd.callNow")}
              </a>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">{t("gwd.noPhone")}</p>
          )}
        </DialogContent>
      </Dialog>

      {/* DDR edit dialog */}
      <Dialog open={ddrOpen} onOpenChange={setDdrOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t("settings.resetDdr") || "Change due date"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-xs">DDR</Label>
            <Input
              type="date"
              value={ddrInput}
              onChange={(e) => setDdrInput(e.target.value)}
              className="rounded-xl"
            />
            <p className="text-[11px] text-muted-foreground">
              Last menstrual period date. Updating it syncs to the patient's app.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDdrOpen(false)}>
              {t("complete.back")}
            </Button>
            <Button onClick={handleSaveDdr} disabled={!ddrInput || ddrSaving}>
              {t("admin.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
