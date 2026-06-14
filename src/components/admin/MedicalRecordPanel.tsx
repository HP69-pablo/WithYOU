// Collapsible medical-record cards used inside the consultation flow.
// Lets the clinician fill in general health, symptoms, tests, treatments,
// run the mental-health & birth-prep modules, and review/add free-text notes,
// all from within a single consultation session.

import { useEffect, useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import {
  getMedicalRecord,
  saveMedicalRecord,
  addConsultationNote,
  getBirthPrepAssessments,
} from "@/lib/staffService";
import { MedicalRecord, BirthPrepAssessment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { toast } from "sonner";
import {
  ChevronDown,
  Edit3,
  Save,
  HeartPulse,
  FlaskConical,
  ClipboardList,
  ClipboardCheck,
} from "lucide-react";
import BirthPrepModule from "@/components/BirthPrepModule";

interface Props {
  patientId: string;
  patientTrimester?: 1 | 2 | 3;
}

const emptyRecord: Omit<MedicalRecord, "id" | "updatedAt" | "updatedBy"> = {
  bloodPressure: "", weight: "", bloodSugar: "", healthNotes: "",
  pain: "", fatigue: "", otherSymptoms: "",
  ultrasound: "", bloodTests: "", labResults: "",
  medications: "", supplements: "", recommendations: "",
};

export function MedicalRecordPanel({ patientId, patientTrimester }: Props) {
  const { t } = useApp();
  const { staff } = useStaff();
  const isMidwife = staff?.role === "midwife";

  const [record, setRecord] = useState<Partial<MedicalRecord>>(emptyRecord);
  const [birthPrep, setBirthPrep] = useState<BirthPrepAssessment[]>([]);
  const [editSection, setEditSection] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [saving, setSaving] = useState(false);

  const reloadBirthPrep = async () => {
    try { setBirthPrep(await getBirthPrepAssessments(patientId)); } catch { /* ignore */ }
  };

  useEffect(() => {
    (async () => {
      const [r, bp] = await Promise.all([
        getMedicalRecord(patientId).catch(() => null),
        getBirthPrepAssessments(patientId).catch(() => [] as BirthPrepAssessment[]),
      ]);
      if (r) setRecord(r);
      setBirthPrep(bp);
    })();
  }, [patientId]);

  const handleSaveRecord = async (section: string) => {
    if (!staff) return;
    setSaving(true);
    try {
      await saveMedicalRecord(patientId, record, staff.id);
      toast.success(t("admin.saved"));
      setEditSection(null);
    } catch {
      toast.error(t("complete.error"));
    }
    setSaving(false);
  };

  const handleAddNote = async () => {
    if (!staff || !newNote.trim()) return;
    setSaving(true);
    try {
      const payload = {
        patientId,
        staffId: staff.id,
        staffName: staff.name,
        staffRole: staff.role,
        notes: newNote.trim(),
        createdAt: new Date().toISOString(),
      };
      await addConsultationNote(payload);
      setNewNote("");
      toast.success(t("admin.noteSaved"));
    } catch {
      toast.error(t("complete.error"));
    }
    setSaving(false);
  };

  type Field = { key: keyof MedicalRecord; label: string; multiline?: boolean };

  // Merged into fewer, themed bubbles to reduce repetition.
  const sections: { id: string; icon: any; title: string; groups: { label?: string; fields: Field[] }[] }[] = [
    {
      id: "clinical",
      icon: HeartPulse,
      title: `${t("admin.generalHealth")} & ${t("admin.symptoms")}`,
      groups: [
        {
          label: t("admin.generalHealth"),
          fields: [
            { key: "bloodPressure", label: t("admin.bloodPressure") },
            { key: "weight", label: t("admin.weight") },
            { key: "bloodSugar", label: t("admin.bloodSugar") },
            { key: "healthNotes", label: t("admin.notes"), multiline: true },
          ],
        },
        {
          label: t("admin.symptoms"),
          fields: [
            { key: "pain", label: t("admin.pain") },
            { key: "fatigue", label: t("admin.fatigue") },
            { key: "otherSymptoms", label: t("admin.otherSymptoms"), multiline: true },
          ],
        },
      ],
    },
    {
      id: "examsTreatments",
      icon: FlaskConical,
      title: `${t("admin.testsResults")} & ${t("admin.treatments")}`,
      groups: [
        {
          label: t("admin.testsResults"),
          fields: [
            { key: "ultrasound", label: t("admin.ultrasound"), multiline: true },
            { key: "bloodTests", label: t("admin.bloodTests"), multiline: true },
            { key: "labResults", label: t("admin.labResults"), multiline: true },
          ],
        },
        {
          label: t("admin.treatments"),
          fields: [
            { key: "medications", label: t("admin.medications"), multiline: true },
            { key: "supplements", label: t("admin.supplements"), multiline: true },
            { key: "recommendations", label: t("admin.recommendations"), multiline: true },
          ],
        },
      ],
    },
  ];

  // Shared "bubble" styling — softer, lighter than a hard card.
  const bubble =
    "bg-muted/40 hover:bg-muted/60 transition-colors rounded-2xl border border-transparent data-[state=open]:bg-muted/60 data-[state=open]:border-border";

  return (
    <div className="space-y-2">
      {sections.map((s) => {
        const editing = editSection === s.id && isMidwife;
        const Icon = s.icon;
        return (
          <Collapsible key={s.id} className={bubble}>
            <CollapsibleTrigger className="w-full flex items-center justify-between gap-2 px-4 py-3 group">
              <div className="flex items-center gap-2">
                <Icon size={15} className="text-primary" />
                <span className="text-sm font-semibold font-display text-foreground">{s.title}</span>
              </div>
              <ChevronDown size={16} className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="px-4 pb-4">
              <div className="flex justify-end mb-2">
                {isMidwife && (
                  editing ? (
                    <Button size="sm" onClick={() => handleSaveRecord(s.id)} disabled={saving} className="h-7 text-xs rounded-lg">
                      <Save size={12} /> {t("admin.save")}
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => setEditSection(s.id)} className="h-7 text-xs rounded-lg">
                      <Edit3 size={12} /> {t("admin.edit")}
                    </Button>
                  )
                )}
              </div>
              <div className="space-y-4">
                {s.groups.map((g, gi) => (
                  <div key={gi} className="space-y-2">
                    {g.label && (
                      <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                        {g.label}
                      </p>
                    )}
                    {g.fields.map((f) => (
                      <div key={f.key}>
                        <Label className="text-xs text-muted-foreground">{f.label}</Label>
                        {editing ? (
                          f.multiline ? (
                            <Textarea
                              value={(record as any)[f.key] || ""}
                              onChange={(e) => setRecord((p) => ({ ...p, [f.key]: e.target.value }))}
                              rows={2}
                              className="mt-1 rounded-xl text-sm"
                            />
                          ) : (
                            <Input
                              value={(record as any)[f.key] || ""}
                              onChange={(e) => setRecord((p) => ({ ...p, [f.key]: e.target.value }))}
                              className="mt-1 rounded-xl text-sm"
                            />
                          )
                        ) : (
                          <p className="text-sm text-foreground mt-0.5">
                            {(record as any)[f.key] || (
                              <span className="text-muted-foreground italic">{t("admin.notRecorded")}</span>
                            )}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </CollapsibleContent>
          </Collapsible>
        );
      })}

      {/* Birth preparation */}
      <Collapsible className={bubble}>
        <CollapsibleTrigger className="w-full flex items-center justify-between gap-2 px-4 py-3 group">
          <div className="flex items-center gap-2">
            <ClipboardCheck size={15} className="text-primary" />
            <span className="text-sm font-semibold font-display text-foreground">{t("birthPrep.title")}</span>
          </div>
          <ChevronDown size={16} className="text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          <BirthPrepModule patientId={patientId} existingAssessments={birthPrep} onSaved={reloadBirthPrep} />
        </CollapsibleContent>
      </Collapsible>

      {/* Quick add note (kept for in-consultation use; full history has its own page) */}
      {isMidwife && (
        <div className={bubble + " p-4 space-y-2"}>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium flex items-center gap-1.5">
            <ClipboardList size={12} /> {t("admin.addNote")}
          </p>
          <Textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder={t("admin.addNotePlaceholder")}
            className="rounded-xl text-sm bg-background"
            rows={2}
          />
          <Button size="sm" onClick={handleAddNote} disabled={!newNote.trim() || saving} className="rounded-lg text-xs">
            {t("admin.addNote")}
          </Button>
        </div>
      )}
    </div>
  );
}
