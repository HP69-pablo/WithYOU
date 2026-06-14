import { useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { BirthPrepAssessment } from "@/lib/types";
import { saveBirthPrepAssessment } from "@/lib/staffService";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { ClipboardCheck, CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

const DOMAINS = [
  { domain: "birthPrep.knowledge", items: ["birthPrep.k1", "birthPrep.k2", "birthPrep.k3"] },
  { domain: "birthPrep.physical", items: ["birthPrep.p1", "birthPrep.p2", "birthPrep.p3"] },
  { domain: "birthPrep.psychological", items: ["birthPrep.ps1", "birthPrep.ps2", "birthPrep.ps3"] },
  { domain: "birthPrep.education", items: ["birthPrep.e1", "birthPrep.e2"] },
];

const TOTAL_ITEMS = 11;

interface Props {
  patientId: string;
  existingAssessments: BirthPrepAssessment[];
  onSaved: () => void;
}

export default function BirthPrepModule({ patientId, existingAssessments, onSaved }: Props) {
  const { t } = useApp();
  const { staff } = useStaff();
  const [items, setItems] = useState<{ checked: boolean; observation: string }[]>(
    Array.from({ length: TOTAL_ITEMS }, () => ({ checked: false, observation: "" }))
  );
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const totalScore = items.filter((i) => i.checked).length;

  const getPrepLevel = (score: number): "insufficient" | "moderate" | "good" => {
    if (score <= 4) return "insufficient";
    if (score <= 8) return "moderate";
    return "good";
  };

  const handleSave = async () => {
    if (!staff) return;
    setSaving(true);
    const prepLevel = getPrepLevel(totalScore);
    try {
      await saveBirthPrepAssessment({
        patientId,
        staffId: staff.id,
        staffName: staff.name,
        items,
        totalScore,
        prepLevel,
        createdAt: new Date().toISOString(),
      });
      toast.success(t("mental.saved"));
      setItems(Array.from({ length: TOTAL_ITEMS }, () => ({ checked: false, observation: "" })));
      setShowForm(false);
      onSaved();
    } catch {
      toast.error(t("complete.error"));
    }
    setSaving(false);
  };

  const levelConfig = {
    insufficient: { icon: ShieldAlert, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950/30", label: "birthPrep.insufficient" },
    moderate: { icon: AlertTriangle, color: "text-amber-600", bg: "bg-amber-50 dark:bg-amber-950/30", label: "birthPrep.moderate" },
    good: { icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50 dark:bg-emerald-950/30", label: "birthPrep.good" },
  };

  let itemIndex = 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl shadow-card p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck size={16} className="text-primary" />
          <h3 className="text-sm font-bold font-display text-foreground">{t("birthPrep.title")}</h3>
        </div>
        <Button
          size="sm"
          variant={showForm ? "outline" : "default"}
          onClick={() => setShowForm(!showForm)}
          className="h-7 text-xs rounded-lg"
        >
          {showForm ? t("complete.back") : t("birthPrep.newAssessment")}
        </Button>
      </div>

      {showForm && (
        <div className="space-y-4 mb-4">
          {DOMAINS.map((domain) => (
            <div key={domain.domain}>
              <h4 className="text-xs font-bold text-primary uppercase tracking-wide mb-2">
                {t(domain.domain)}
              </h4>
              <div className="space-y-2">
                {domain.items.map((itemKey) => {
                  const idx = itemIndex++;
                  const currentIdx = idx;
                  return (
                    <div key={itemKey} className="bg-muted/30 rounded-xl p-3">
                      <div className="flex items-start gap-3">
                        <Checkbox
                          checked={items[currentIdx].checked}
                          onCheckedChange={(checked) => {
                            const next = [...items];
                            next[currentIdx] = { ...next[currentIdx], checked: !!checked };
                            setItems(next);
                          }}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <p className="text-sm text-foreground">{t(itemKey)}</p>
                          <Textarea
                            value={items[currentIdx].observation}
                            onChange={(e) => {
                              const next = [...items];
                              next[currentIdx] = { ...next[currentIdx], observation: e.target.value };
                              setItems(next);
                            }}
                            placeholder={t("birthPrep.observation")}
                            className="mt-1.5 rounded-lg text-xs h-8 min-h-[32px] resize-none"
                            rows={1}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Score preview */}
          {(() => {
            const level = getPrepLevel(totalScore);
            const cfg = levelConfig[level];
            const Icon = cfg.icon;
            return (
              <div className={cn("rounded-xl p-3", cfg.bg)}>
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={16} className={cfg.color} />
                  <span className={cn("text-sm font-bold", cfg.color)}>{totalScore}/{TOTAL_ITEMS} — {t(cfg.label)}</span>
                </div>
                <p className="text-xs text-muted-foreground">{t(`birthPrep.action.${level}`)}</p>
              </div>
            );
          })()}

          <Button onClick={handleSave} disabled={saving} className="w-full rounded-xl">
            {saving ? t("auth.loading") : t("birthPrep.save")}
          </Button>
        </div>
      )}

      {/* Previous */}
      {existingAssessments.length > 0 && !showForm && (
        <div className="space-y-2">
          {existingAssessments.map((a) => {
            const cfg = levelConfig[a.prepLevel];
            const Icon = cfg.icon;
            return (
              <div key={a.id} className={cn("rounded-xl p-3", cfg.bg)}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className={cfg.color} />
                    <span className={cn("text-sm font-bold", cfg.color)}>{a.totalScore}/{TOTAL_ITEMS}</span>
                    <span className={cn("text-xs font-medium", cfg.color)}>{t(cfg.label)}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{t("admin.appt.by")} {a.staffName}</p>
              </div>
            );
          })}
        </div>
      )}

      {existingAssessments.length === 0 && !showForm && (
        <p className="text-xs text-muted-foreground italic">{t("birthPrep.noTests")}</p>
      )}
    </motion.div>
  );
}
