import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, History, FileText, Stethoscope, ChevronRight, ClipboardList, Brain } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { listConsultationRecords } from "@/lib/consultationService";
import { getConsultationNotes, getPatientById } from "@/lib/staffService";
import { listAssessmentsByLinkedPatient } from "@/lib/protocolService";
import type { ConsultationRecord } from "@/lib/consultationTypes";
import type { ConsultationNote, UserProfile } from "@/lib/types";
import type { VisitAssessment } from "@/lib/protocolTypes";

type ConsultItem =
  | { kind: "record"; date: string; data: ConsultationRecord }
  | { kind: "note"; date: string; data: ConsultationNote };

type ProtocolItem = { kind: "assessment"; date: string; data: VisitAssessment };

function phaseLabel(t: (k: string) => string, phase: string): string {
  const key = `consult.phase.${phase}`;
  const translated = t(key);
  if (translated && translated !== key) return translated;
  return (
    {
      T1: t("trimester.first") || "1st trimester",
      T2: t("trimester.second") || "2nd trimester",
      T3: t("trimester.third") || "3rd trimester",
      PRELABOR: t("consult.phase.prelabor") || "Pre-labor",
      POSTPARTUM: t("consult.phase.postpartum") || "Post-partum",
    }[phase] || phase
  );
}

function stageLabel(t: (k: string) => string, stage: string): string {
  const key = `protocol.stage.${stage}`;
  const v = t(key);
  if (v && v !== key) return v;
  return (
    {
      T1: t("trimester.first") || "T1",
      T2: t("trimester.second") || "T2",
      T3: t("trimester.third") || "T3",
      W34: "Week 34",
      W36: "Week 36",
      W37: "Week 37",
      LABOR: t("protocol.stage.labor") || "Labor",
      POSTPARTUM: t("protocol.stage.postpartum") || "Postpartum",
    }[stage] || stage
  );
}

const bubble =
  "bg-muted/40 hover:bg-muted/60 transition-colors rounded-2xl border border-transparent";

function RecordDetails({ r, t }: { r: ConsultationRecord; t: (k: string) => string }) {
  const a = r.anamnesis;
  const screening = r.screening ? Object.entries(r.screening) : [];
  const m = r.medicalSnapshot ?? {};
  const hasMedical =
    m.bloodPressure || m.weight || m.bloodSugar || m.healthNotes ||
    m.pain || m.fatigue || m.otherSymptoms ||
    m.ultrasound || m.bloodTests || m.labResults ||
    m.medications || m.supplements || m.recommendations;
  const hasAnamnesis =
    a &&
    (a.psychologicalState || a.sleepQuality || a.stressLevel || a.lifeEvents ||
      a.somaticSymptoms || a.bleeding || a.pain || a.decreasedMovements);

  return (
    <div className="space-y-3 text-xs">
      {(r.decision || r.decisionNote) && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("consult.decision") || "Decision"}
          </p>
          <p className="mt-0.5 text-foreground">{r.decision || "—"}</p>
          {r.decisionNote && (
            <p className="text-muted-foreground whitespace-pre-wrap mt-1">{r.decisionNote}</p>
          )}
        </div>
      )}

      {hasMedical && (
        <div className="space-y-2">
          {(m.bloodPressure || m.weight || m.bloodSugar) && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                {t("admin.generalHealth") || "Vitals"}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {m.bloodPressure && <span className="px-2 py-0.5 rounded-full bg-muted text-[10px]">{t("admin.bloodPressure") || "BP"}: {m.bloodPressure}</span>}
                {m.weight && <span className="px-2 py-0.5 rounded-full bg-muted text-[10px]">{t("admin.weight") || "Weight"}: {m.weight}</span>}
                {m.bloodSugar && <span className="px-2 py-0.5 rounded-full bg-muted text-[10px]">{t("admin.bloodSugar") || "Glycemia"}: {m.bloodSugar}</span>}
              </div>
              {m.healthNotes && <p className="mt-1 whitespace-pre-wrap text-foreground">{m.healthNotes}</p>}
            </div>
          )}

          {(m.pain || m.fatigue || m.otherSymptoms) && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                {t("admin.symptoms") || "Symptoms"}
              </p>
              {m.pain && <p><span className="text-muted-foreground">{t("admin.pain") || "Pain"}: </span>{m.pain}</p>}
              {m.fatigue && <p><span className="text-muted-foreground">{t("admin.fatigue") || "Fatigue"}: </span>{m.fatigue}</p>}
              {m.otherSymptoms && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.otherSymptoms") || "Other"}: </span>{m.otherSymptoms}</p>}
            </div>
          )}

          {(m.ultrasound || m.bloodTests || m.labResults) && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                {t("admin.testsResults") || "Tests & results"}
              </p>
              {m.ultrasound && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.ultrasound") || "Ultrasound"}: </span>{m.ultrasound}</p>}
              {m.bloodTests && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.bloodTests") || "Blood tests"}: </span>{m.bloodTests}</p>}
              {m.labResults && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.labResults") || "Lab results"}: </span>{m.labResults}</p>}
            </div>
          )}

          {(m.medications || m.supplements || m.recommendations) && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                {t("admin.treatments") || "Treatments"}
              </p>
              {m.medications && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.medications") || "Medications"}: </span>{m.medications}</p>}
              {m.supplements && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.supplements") || "Supplements"}: </span>{m.supplements}</p>}
              {m.recommendations && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">{t("admin.recommendations") || "Recommendations"}: </span>{m.recommendations}</p>}
            </div>
          )}
        </div>
      )}

      {hasAnamnesis && (
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("consult.anamnesis") || "Anamnesis"}
          </p>
          {a.psychologicalState && <p><span className="text-muted-foreground">{t("consult.psychState") || "Psychological state"}: </span>{a.psychologicalState}</p>}
          {a.sleepQuality && <p><span className="text-muted-foreground">Sleep: </span>{a.sleepQuality}</p>}
          {a.stressLevel && <p><span className="text-muted-foreground">Stress: </span>{a.stressLevel}</p>}
          {a.lifeEvents && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">Life events: </span>{a.lifeEvents}</p>}
          {a.somaticSymptoms && <p className="whitespace-pre-wrap"><span className="text-muted-foreground">Somatic: </span>{a.somaticSymptoms}</p>}
          {(a.bleeding || a.pain || a.decreasedMovements) && (
            <div className="flex flex-wrap gap-1 pt-1">
              {a.bleeding && <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-[10px]">Bleeding</span>}
              {a.pain && <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px]">Pain</span>}
              {a.decreasedMovements && <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 text-[10px]">↓ Movements</span>}
            </div>
          )}
        </div>
      )}

      {screening.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("consult.screening") || "Screening"}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {screening.map(([id, res]: any) => (
              <span key={id} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px]">
                {id}: {res?.total ?? res?.totalScore ?? "—"}
              </span>
            ))}
          </div>
        </div>
      )}

      {r.checklistCompleted?.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("consult.checklistDone") || "Checklist completed"}
          </p>
          <p className="mt-0.5 text-foreground">{r.checklistCompleted.length} item(s)</p>
        </div>
      )}

      {r.freeNotes && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("admin.notes") || "Notes"}
          </p>
          <p className="mt-0.5 whitespace-pre-wrap text-foreground">{r.freeNotes}</p>
        </div>
      )}

      {r.redFlagAcknowledged && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-2">
          <p className="text-[10px] uppercase tracking-wide text-red-600 dark:text-red-400 font-medium">⚠ Red flag</p>
          <p className="mt-0.5 text-foreground">{r.redFlagAcknowledged.actionTaken}</p>
          {r.redFlagAcknowledged.referral && (
            <p className="text-muted-foreground">→ {r.redFlagAcknowledged.referral}</p>
          )}
        </div>
      )}
    </div>
  );
}

function AssessmentDetails({ v, t }: { v: VisitAssessment; t: (k: string) => string }) {
  const scales = v.scales ? Object.entries(v.scales) : [];
  const basics = v.basicAnswers ? Object.entries(v.basicAnswers).filter(([, val]) => val) : [];
  return (
    <div className="space-y-3 text-xs">
      {v.psychSummary && (
        <div className="rounded-xl bg-primary/5 border border-primary/10 p-2">
          <p className="text-[10px] uppercase tracking-wide text-primary font-medium">
            {t("psych.summary") || "Psychological synthesis"}
          </p>
          <p className="mt-0.5 text-foreground whitespace-pre-wrap">{v.psychSummary.summary}</p>
          <p className="mt-1 text-[10px] text-muted-foreground capitalize">
            {t("psych.status") || "Status"}: {v.psychSummary.status}
          </p>
        </div>
      )}

      {v.decision && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("consult.decision") || "Decision"}
          </p>
          <p className="mt-0.5 text-foreground">{v.decision}</p>
          {v.decisionNote && <p className="text-muted-foreground whitespace-pre-wrap mt-1">{v.decisionNote}</p>}
        </div>
      )}

      {scales.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("protocol.scales") || "Clinical scales"}
          </p>
          <div className="mt-1 space-y-1">
            {scales.map(([id, res]: any) => (
              <div key={id} className="flex items-center justify-between gap-2">
                <span className="uppercase text-foreground">{id}</span>
                <span className="text-muted-foreground">
                  {t("protocol.score") || "Score"}: {res?.total ?? "—"}
                  {res?.severity ? ` · ${t(res.severity) || res.severity}` : ""}
                  {res?.positive ? ` · ⚑` : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {basics.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("protocol.basicAnswers") || "Answers"}
          </p>
          <div className="mt-0.5 space-y-0.5">
            {basics.map(([k, val]) => (
              <p key={k}>
                <span className="text-muted-foreground">{k}: </span>
                <span className="text-foreground">{val}</span>
              </p>
            ))}
          </div>
        </div>
      )}

      {v.techniques && v.techniques.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("protocol.techniques") || "Techniques"}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {v.techniques.map((tk) => (
              <span key={tk} className="px-2 py-0.5 rounded-full bg-muted text-[10px]">{t(tk) || tk}</span>
            ))}
          </div>
        </div>
      )}

      {v.importantNotes && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("protocol.importantNotes") || "Important notes"}
          </p>
          <p className="mt-0.5 whitespace-pre-wrap text-foreground">{v.importantNotes}</p>
        </div>
      )}

      {v.freeNotes && (
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
            {t("admin.notes") || "Notes"}
          </p>
          <p className="mt-0.5 whitespace-pre-wrap text-foreground">{v.freeNotes}</p>
        </div>
      )}
    </div>
  );
}

export default function ConsultationHistory() {
  const { id } = useParams<{ id: string }>();
  const { t } = useApp();
  const navigate = useNavigate();

  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [consultItems, setConsultItems] = useState<ConsultItem[]>([]);
  const [protocolItems, setProtocolItems] = useState<ProtocolItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConsult, setSelectedConsult] = useState<ConsultItem | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<ProtocolItem | null>(null);
  const [tab, setTab] = useState<"consult" | "protocol">("consult");

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const [p, recs, notes, assessments] = await Promise.all([
          getPatientById(id).catch(() => null),
          listConsultationRecords(id).catch(() => [] as ConsultationRecord[]),
          getConsultationNotes(id).catch(() => [] as ConsultationNote[]),
          listAssessmentsByLinkedPatient(id).catch(() => [] as VisitAssessment[]),
        ]);
        setPatient(p);
        const merged: ConsultItem[] = [
          ...recs.map((r) => ({ kind: "record" as const, date: r.updatedAt || r.createdAt, data: r })),
          ...notes.map((n) => ({ kind: "note" as const, date: n.createdAt, data: n })),
        ];
        merged.sort((a, b) => (a.date < b.date ? 1 : -1));
        setConsultItems(merged);

        const proto: ProtocolItem[] = assessments
          .filter((a) => a.status === "saved")
          .map((a) => ({ kind: "assessment" as const, date: a.updatedAt || a.createdAt, data: a }));
        proto.sort((a, b) => (a.date < b.date ? 1 : -1));
        setProtocolItems(proto);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const consultDialogTitle = useMemo(() => {
    if (!selectedConsult) return "";
    return selectedConsult.kind === "record"
      ? t("consult.title") || "Antenatal consultation"
      : t("history.note") || "Consultation note";
  }, [selectedConsult, t]);

  const protocolDialogTitle = useMemo(() => {
    if (!selectedProtocol) return "";
    return `${t("protocol.assessment") || "Protocol assessment"} · ${stageLabel(t, selectedProtocol.data.stage)}`;
  }, [selectedProtocol, t]);

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
            <ArrowLeft size={20} />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-foreground text-lg truncate">
              {t("history.title") || "Visit history"}
            </h1>
            <p className="text-xs text-muted-foreground truncate">{patient?.name || ""}</p>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 max-w-3xl mx-auto">
        <Tabs value={tab} onValueChange={(v) => setTab(v as "consult" | "protocol")}>
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="consult" className="gap-1.5 text-xs">
              <Stethoscope size={12} />
              {t("history.tab.consult") || "Consultations"}
              <span className="ml-1 text-[10px] opacity-70">({consultItems.length})</span>
            </TabsTrigger>
            <TabsTrigger value="protocol" className="gap-1.5 text-xs">
              <Brain size={12} />
              {t("history.tab.protocol") || "Protocol"}
              <span className="ml-1 text-[10px] opacity-70">({protocolItems.length})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="consult" className="space-y-2 mt-3">
            {loading ? (
              <p className="text-sm text-muted-foreground italic">{t("gwd.loading") || "Loading…"}</p>
            ) : consultItems.length === 0 ? (
              <div className="bg-muted/40 rounded-2xl p-8 text-center">
                <History size={28} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">{t("history.empty") || "No consultations recorded yet."}</p>
              </div>
            ) : (
              consultItems.map((it, idx) => {
                const isRecord = it.kind === "record";
                const title = isRecord
                  ? `${phaseLabel(t, it.data.phase)} · ${it.data.gestationalAgeWeeks}w ${it.data.gestationalAgeDays}d`
                  : t("history.note") || "Consultation note";
                const staff = isRecord
                  ? `${it.data.staffRole === "doctor" ? "Dr. " : ""}${it.data.staffName}`
                  : it.data.staffName;
                return (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => setSelectedConsult(it)}
                    className={`${bubble} w-full text-left flex items-center gap-3 px-4 py-3`}
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      {isRecord ? <Stethoscope size={16} /> : <FileText size={16} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">{title}</p>
                        <p className="text-[11px] text-muted-foreground shrink-0">
                          {new Date(it.date).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{staff}</p>
                    </div>
                    <ChevronRight size={16} className="text-muted-foreground shrink-0" />
                  </motion.button>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="protocol" className="space-y-2 mt-3">
            {loading ? (
              <p className="text-sm text-muted-foreground italic">{t("gwd.loading") || "Loading…"}</p>
            ) : protocolItems.length === 0 ? (
              <div className="bg-muted/40 rounded-2xl p-8 text-center">
                <ClipboardList size={28} className="mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">
                  {t("history.emptyProtocol") || "No protocol assessments saved yet."}
                </p>
              </div>
            ) : (
              protocolItems.map((it, idx) => {
                const v = it.data;
                const title = `${stageLabel(t, v.stage)}`;
                const scaleCount = v.scales ? Object.keys(v.scales).length : 0;
                return (
                  <motion.button
                    key={v.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => setSelectedProtocol(it)}
                    className={`${bubble} w-full text-left flex items-center gap-3 px-4 py-3`}
                  >
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Brain size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">{title}</p>
                        <p className="text-[11px] text-muted-foreground shrink-0">
                          {new Date(it.date).toLocaleDateString()}
                        </p>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                        {v.staffName}
                        {scaleCount > 0 ? ` · ${scaleCount} ${t("protocol.scalesShort") || "scales"}` : ""}
                        {v.psychSummary ? ` · ${v.psychSummary.status}` : ""}
                      </p>
                    </div>
                    <ChevronRight size={16} className="text-muted-foreground shrink-0" />
                  </motion.button>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Consultation dialog */}
      <Dialog open={!!selectedConsult} onOpenChange={(o) => !o && setSelectedConsult(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <div className="flex items-start justify-between gap-3 pr-6">
              <div className="flex items-center gap-2">
                <Stethoscope size={18} className="text-primary" />
                <DialogTitle className="text-base font-display">{consultDialogTitle}</DialogTitle>
              </div>
              {selectedConsult?.kind === "record" && (
                <span className="text-[11px] text-muted-foreground mt-1 shrink-0">
                  {selectedConsult.data.gestationalAgeWeeks}w {selectedConsult.data.gestationalAgeDays}d · {phaseLabel(t, selectedConsult.data.phase)}
                </span>
              )}
            </div>
            {selectedConsult && (
              <p className="text-[11px] text-muted-foreground mt-1">
                {new Date(selectedConsult.date).toLocaleString()}
                {" · "}
                {selectedConsult.kind === "record"
                  ? `${selectedConsult.data.staffRole === "doctor" ? "Dr. " : ""}${selectedConsult.data.staffName}`
                  : selectedConsult.data.staffName}
              </p>
            )}
          </DialogHeader>

          <div className="mt-2">
            {selectedConsult?.kind === "record" ? (
              <RecordDetails r={selectedConsult.data} t={t} />
            ) : selectedConsult?.kind === "note" ? (
              <p className="text-sm text-foreground/90 whitespace-pre-wrap">{selectedConsult.data.notes}</p>
            ) : null}
            <p className="mt-4 text-[10px] uppercase tracking-wide text-muted-foreground italic">
              {t("history.readonly") || "Read-only · saved record"}
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Protocol dialog */}
      <Dialog open={!!selectedProtocol} onOpenChange={(o) => !o && setSelectedProtocol(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <Brain size={18} className="text-primary" />
              <DialogTitle className="text-base font-display">{protocolDialogTitle}</DialogTitle>
            </div>
            {selectedProtocol && (
              <p className="text-[11px] text-muted-foreground mt-1">
                {new Date(selectedProtocol.date).toLocaleString()} · {selectedProtocol.data.staffName}
              </p>
            )}
          </DialogHeader>

          <div className="mt-2">
            {selectedProtocol && <AssessmentDetails v={selectedProtocol.data} t={t} />}
            <p className="mt-4 text-[10px] uppercase tracking-wide text-muted-foreground italic">
              {t("history.readonly") || "Read-only · saved record"}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
