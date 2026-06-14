import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { BottomNav } from "@/components/BottomNav";
import { cn } from "@/lib/utils";
import { WEEKLY_CONTENT } from "@/lib/weeklyContent";
import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { findGuideEntryForWeek, type GuideEntry } from "@/lib/pregnancyGuide";

export default function Timeline() {
  const { t, pregnancy, locale, rtl } = useApp();
  const rawWeek = pregnancy?.currentWeek ?? 0;
  // Timeline shows weeks 4..40. Clamp so the highlighted "current" bubble
  // is always one that actually exists in the rendered list.
  const currentWeek = Math.max(4, Math.min(40, rawWeek));
  const currentRef = useRef<HTMLDivElement>(null);
  const [openWeek, setOpenWeek] = useState<number | null>(null);

  useEffect(() => {
    const el = currentRef.current;
    if (el) {
      setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 200);
    }
  }, [currentWeek]);

  const entry: GuideEntry | null = openWeek != null ? findGuideEntryForWeek(openWeek) : null;
  
  const [translated, setTranslated] = useState<GuideEntry | null>(null);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    if (!entry) { setTranslated(null); return; }
    if (locale === "en") { setTranslated(entry); return; }
    const cacheKey = `wk-guide-v2-${locale}-${entry.id}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) { setTranslated(JSON.parse(cached)); return; }
    } catch {}
    setTranslating(true);
    setTranslated(null);
    import("@/integrations/supabase/client").then(({ supabase }) =>
      supabase.functions.invoke("translate-content", {
        body: { locale, payload: { title: entry.title, size: entry.size, fields: entry.fields } },
      })
    ).then(({ data }: any) => {
      const r = data?.result;
      if (r) {
        const merged: GuideEntry = { ...entry, title: r.title ?? entry.title, size: r.size ?? entry.size, fields: r.fields ?? entry.fields };
        setTranslated(merged);
        try { localStorage.setItem(cacheKey, JSON.stringify(merged)); } catch {}
      } else {
        setTranslated(entry);
      }
    }).catch(() => setTranslated(entry))
      .finally(() => setTranslating(false));
  }, [openWeek, locale, entry?.id]);

  const display = translated ?? entry;

  return (
    <div className="min-h-screen gradient-hero pb-24 relative overflow-hidden">
      {/* decorative blurred gradient blobs */}
      <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full bg-primary/20 blur-3xl animate-pulse-soft" />
      <div className="pointer-events-none absolute top-1/3 -right-20 w-80 h-80 rounded-full bg-lavender/60 blur-3xl animate-pulse-soft" />
      <div className="pointer-events-none absolute bottom-10 left-1/4 w-72 h-72 rounded-full bg-peach/50 blur-3xl animate-pulse-soft" />

      <div className="relative px-6 pt-12 pb-6">
        <h1 className="text-3xl font-bold font-display bg-gradient-to-r from-primary via-bloom-foreground to-lavender-foreground bg-clip-text text-transparent">
          {t("timeline.title")}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {t("dashboard.week")} 4 → 40
        </p>
      </div>

      <div className="relative px-6">
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/40 via-bloom-foreground/30 to-transparent" />

          {WEEKLY_CONTENT.map((w, i) => {
            const passed = currentWeek >= w.week;
            const isCurrent = currentWeek === w.week;
            return (
              <motion.button
                type="button"
                onClick={() => setOpenWeek(w.week)}
                key={w.week}
                ref={isCurrent ? (currentRef as any) : undefined}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.35 }}
                whileHover={{ scale: 1.02, x: 2 }}
                whileTap={{ scale: 0.98 }}
                className="relative flex items-start gap-4 mb-5 w-full text-left"
              >
                <motion.div
                  animate={
                    isCurrent
                      ? { scale: [1, 1.12, 1], boxShadow: [
                          "0 0 0 0 hsl(var(--primary) / 0.4)",
                          "0 0 0 12px hsl(var(--primary) / 0)",
                          "0 0 0 0 hsl(var(--primary) / 0)",
                        ] }
                      : {}
                  }
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center z-10 text-xl shrink-0 transition-all",
                    isCurrent
                      ? "bg-gradient-to-br from-primary via-[hsl(340_70%_70%)] to-[hsl(270_60%_70%)] text-primary-foreground shadow-soft ring-4 ring-primary/30"
                      : passed
                      ? "bg-gradient-to-br from-bloom to-peach shadow-card"
                      : "bg-gradient-to-br from-muted to-background border border-border"
                  )}
                >
                  {w.emoji}
                </motion.div>
                <div
                  className={cn(
                    "flex-1 rounded-2xl p-3 backdrop-blur-sm transition-all",
                    isCurrent
                      ? "bg-gradient-to-br from-card to-bloom/40 shadow-soft border border-primary/20"
                      : passed
                      ? "bg-card/70 shadow-card"
                      : "bg-card/30"
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-muted-foreground font-medium">
                      {t("timeline.week")} {w.week}
                    </p>
                    <p
                      className={cn(
                        "text-[10px] font-semibold",
                        passed ? "text-foreground/70" : "text-muted-foreground"
                      )}
                    >
                      {t(w.sizeKey)}
                    </p>
                  </div>
                  <p
                    className={cn(
                      "text-sm font-semibold leading-snug",
                      passed ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {t(w.babyKey)}
                  </p>
                  {(isCurrent || passed) && (
                    <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                      {t(w.motherKey)}
                    </p>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <Dialog open={openWeek != null} onOpenChange={(o) => !o && setOpenWeek(null)}>
        <DialogContent dir={rtl ? "rtl" : "ltr"} className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <span className="text-2xl">{display?.emoji ?? "🤰"}</span>
              <span>
                {t("timeline.week")} {openWeek} — {display?.title ?? ""}
              </span>
            </DialogTitle>
            {display?.size && (
              <DialogDescription className="text-xs">{display.size}</DialogDescription>
            )}
          </DialogHeader>

          {translating && !translated ? (
            <div className="space-y-2 mt-2">
              {[0,1,2].map(i => <div key={i} className="h-12 rounded-md bg-muted/50 animate-pulse" />)}
            </div>
          ) : display ? (
            <div className="space-y-4 mt-2">
              {display.fields.map((f, idx) => (
                <div key={idx} className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {f.label}
                  </p>
                  {f.text && <p className="text-sm leading-relaxed">{f.text}</p>}
                  {f.items && (
                    <ul className="list-disc ps-5 space-y-1 text-sm">
                      {f.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              <p className="text-[11px] italic text-muted-foreground pt-2 border-t border-border/40">
                {t("timeline.disclaimer")}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{t("timeline.noTips")}</p>
          )}
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
}
