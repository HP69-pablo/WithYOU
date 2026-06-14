// EducationChecklist — the per-stage teaching tracker.
// Renders all education items for a stage, grouped by category.
// For each item the midwife cycles through: not_covered → taught → understood → practiced.

import { useApp } from "@/contexts/AppContext";
import { Card } from "@/components/ui/card";
import { Check, GraduationCap, Hand, Sparkles } from "lucide-react";
import {
  EDUCATION_CATALOG,
  EducationItem,
  EducationStatus,
} from "@/lib/educationCatalog";
import { ProtocolStage } from "@/lib/protocolTypes";

interface Props {
  stage: ProtocolStage;
  value: Record<string, EducationStatus>;
  onChange: (next: Record<string, EducationStatus>) => void;
}

const STATUS_ORDER: EducationStatus[] = [
  "not_covered",
  "taught",
  "understood",
  "practiced",
];

const STATUS_STYLE: Record<EducationStatus, string> = {
  not_covered: "bg-muted text-muted-foreground border-border",
  taught: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40",
  understood:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40",
  practiced:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40",
};

const STATUS_ICON: Record<EducationStatus, JSX.Element> = {
  not_covered: <span className="w-3 h-3 rounded-full border border-current" />,
  taught: <GraduationCap size={12} />,
  understood: <Sparkles size={12} />,
  practiced: <Check size={12} />,
};

const CATEGORY_LABELS: Record<EducationItem["category"], string> = {
  knowledge: "edu.cat.knowledge",
  psychological: "edu.cat.psychological",
  physical: "edu.cat.physical",
  pain: "edu.cat.pain",
  birthPlan: "edu.cat.birthPlan",
  postpartum: "edu.cat.postpartum",
};

export function EducationChecklist({ stage, value, onChange }: Props) {
  const { t } = useApp();
  const items = EDUCATION_CATALOG[stage] ?? [];

  if (items.length === 0) return null;

  // Group by category preserving catalog order.
  const groups = items.reduce<Record<string, EducationItem[]>>((acc, item) => {
    (acc[item.category] ||= []).push(item);
    return acc;
  }, {});

  const cycle = (key: string) => {
    const current = value[key] ?? "not_covered";
    const next = STATUS_ORDER[(STATUS_ORDER.indexOf(current) + 1) % STATUS_ORDER.length];
    onChange({ ...value, [key]: next });
  };

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold flex items-center gap-1.5">
            <Hand size={14} className="text-primary" />
            {t("edu.section.title")}
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {t("edu.section.hint")}
          </p>
        </div>
        <p className="text-[10px] text-muted-foreground text-right leading-tight">
          {t("edu.legend")}
        </p>
      </div>

      {Object.entries(groups).map(([cat, list]) => (
        <div key={cat} className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t(CATEGORY_LABELS[cat as EducationItem["category"]])}
          </p>
          <div className="space-y-1.5">
            {list.map((item) => {
              const status = value[item.key] ?? "not_covered";
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => cycle(item.key)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-colors ${STATUS_STYLE[status]}`}
                >
                  <span className="flex-shrink-0">{STATUS_ICON[status]}</span>
                  <span className="flex-1 text-xs font-medium">
                    {t(`edu.${item.key}.title`)}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider opacity-80">
                    {t(`edu.status.${status}`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </Card>
  );
}
