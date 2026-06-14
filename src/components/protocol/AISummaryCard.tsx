// AISummaryCard — generates an AI synthesis of the assembled fiche via the
// summarize-fiche edge function (Groq llama-3.3-70b). Generated on demand.

import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, AlertTriangle, AlertCircle, Info, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AssembledFiche } from "@/lib/ficheBuilder";
import { loadFullDossier } from "@/lib/dossierLoader";

interface Highlight {
  level: "info" | "attention" | "urgent";
  title: string;
  detail: string;
}

interface AISummary {
  headline: string;
  medicalSummary: string;
  psychologicalSummary: string;
  preparationSummary: string;
  highlights: Highlight[];
  recommendations: string[];
}

interface Props {
  fiche: AssembledFiche;
}

const LEVEL_STYLES: Record<Highlight["level"], string> = {
  info: "border-blue-500/40 bg-blue-500/5 text-blue-700 dark:text-blue-300",
  attention: "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-300",
  urgent: "border-destructive/40 bg-destructive/5 text-destructive",
};

const LEVEL_ICON: Record<Highlight["level"], typeof Info> = {
  info: Info,
  attention: AlertTriangle,
  urgent: AlertCircle,
};

export function AISummaryCard({ fiche }: Props) {
  const { t, locale } = useApp();
  const [summary, setSummary] = useState<AISummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState<"dossier" | "summary" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    try {
      setPhase("dossier");
      const dossier = await loadFullDossier(fiche.patient.linkedPatientId ?? fiche.patient.id);
      setPhase("summary");
      const { data, error: fnErr } = await supabase.functions.invoke("summarize-fiche", {
        body: { fiche, dossier, language: locale },
      });
      if (fnErr) throw fnErr;
      if (data?.error) throw new Error(data.error);
      setSummary(data?.summary as AISummary);
    } catch (e) {
      console.error("AI summary error", e);
      setError(t("fiche.ai.error"));
    } finally {
      setLoading(false);
      setPhase(null);
    }
  }

  return (
    <Card className="p-4 space-y-3 border-primary/30 bg-primary/5 print:bg-transparent">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-primary" />
          <div>
            <h3 className="text-sm font-semibold">{t("fiche.ai.title")}</h3>
            <p className="text-[11px] text-muted-foreground">{t("fiche.ai.subtitle")}</p>
          </div>
        </div>
        {!loading && (
          <Button
            size="sm"
            variant={summary ? "outline" : "default"}
            onClick={generate}
            className="print:hidden"
          >
            {summary ? (
              <>
                <RefreshCw size={14} className="mr-1.5" />
                {t("fiche.ai.regenerate")}
              </>
            ) : (
              <>
                <Sparkles size={14} className="mr-1.5" />
                {t("fiche.ai.generate")}
              </>
            )}
          </Button>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground py-3">
          <Loader2 size={14} className="animate-spin" />
          {phase === "dossier"
            ? t("fiche.ai.loadingDossier")
            : t("fiche.ai.generating")}
        </div>
      )}

      {error && !loading && (
        <p className="text-xs text-destructive">{error}</p>
      )}

      {summary && !loading && (
        <div className="space-y-3 text-xs">
          <p className="text-sm font-semibold">{summary.headline}</p>

          <div className="grid gap-2">
            <SummaryBlock label={t("fiche.ai.medical")} text={summary.medicalSummary} />
            <SummaryBlock label={t("fiche.ai.psy")} text={summary.psychologicalSummary} />
            <SummaryBlock label={t("fiche.ai.preparation")} text={summary.preparationSummary} />
          </div>

          {summary.highlights?.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("fiche.ai.highlights")}
              </p>
              <ul className="space-y-1.5">
                {summary.highlights.map((h, i) => {
                  const Icon = LEVEL_ICON[h.level] ?? Info;
                  return (
                    <li
                      key={i}
                      className={`border rounded-md p-2 flex gap-2 ${LEVEL_STYLES[h.level] ?? LEVEL_STYLES.info}`}
                    >
                      <Icon size={14} className="mt-0.5 shrink-0" />
                      <div>
                        <p className="font-semibold">{h.title}</p>
                        <p className="opacity-80">{h.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {summary.recommendations?.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {t("fiche.ai.recommendations")}
              </p>
              <ul className="list-disc ps-5 space-y-0.5">
                {summary.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-[10px] italic text-muted-foreground pt-1 border-t border-border/40">
            {t("fiche.ai.disclaimer")}
          </p>
        </div>
      )}
    </Card>
  );
}

function SummaryBlock({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="text-xs">{text}</p>
    </div>
  );
}
