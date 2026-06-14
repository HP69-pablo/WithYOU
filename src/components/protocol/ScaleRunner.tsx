// Reusable component to run a clinical scale (questions + scoring).
import { useApp } from "@/contexts/AppContext";
import { ScaleDefinition } from "@/lib/protocolScales";
import { ScaleResult } from "@/lib/protocolTypes";
import { Card } from "@/components/ui/card";
import { useMemo, useState } from "react";

interface Props {
  scale: ScaleDefinition;
  initialAnswers?: number[];
  onChange?: (result: ScaleResult) => void;
}

export function ScaleRunner({ scale, initialAnswers, onChange }: Props) {
  const { t } = useApp();
  const [answers, setAnswers] = useState<number[]>(
    () => initialAnswers ?? new Array(scale.items.length).fill(-1),
  );

  const result = useMemo(() => {
    const safe = answers.map((a) => (a < 0 ? 0 : a));
    return scale.score(safe);
  }, [answers, scale]);

  const allAnswered = answers.every((a) => a >= 0);

  const update = (idx: number, val: number) => {
    const next = [...answers];
    next[idx] = val;
    setAnswers(next);
    if (onChange) {
      const safe = next.map((a) => (a < 0 ? 0 : a));
      onChange(scale.score(safe));
    }
  };

  return (
    <Card className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold text-foreground">{t(scale.titleKey)}</h3>
        <p className="text-xs text-muted-foreground">{t(scale.descKey)}</p>
      </div>
      <div className="space-y-3">
        {scale.items.map((item, idx) => (
          <div key={idx} className="space-y-2">
            <p className="text-sm text-foreground">
              {idx + 1}. {t(item.textKey)}
            </p>
            <div className="flex flex-wrap gap-2">
              {scale.options.map((opt) => {
                const active = answers[idx] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => update(idx, opt.value)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition ${
                      active
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-card text-foreground border-border hover:border-primary/40"
                    }`}
                  >
                    {t(opt.labelKey)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-xl bg-muted/40 p-3 text-sm flex items-center justify-between">
        <span className="text-muted-foreground">{t("protocol.scaleScore")}</span>
        <span className="font-semibold text-foreground">
          {allAnswered ? result.total : "—"} · {t(result.severity)}
        </span>
      </div>
    </Card>
  );
}
