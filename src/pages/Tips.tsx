import { useApp } from "@/contexts/AppContext";
import { BottomNav } from "@/components/BottomNav";
import { PersonalizedTips } from "@/components/PersonalizedTips";

export default function Tips() {
  const { t } = useApp();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Warm welcoming hero */}
      <div
        className="px-6 pt-12 pb-6 relative overflow-hidden"
        style={{ background: "var(--gradient-hero, linear-gradient(135deg, hsl(var(--bloom)), hsl(var(--lavender))))" }}
      >
        <div className="absolute -top-12 -right-10 w-40 h-40 rounded-full bg-primary/15 blur-3xl" />
        <div className="absolute -bottom-12 -left-10 w-40 h-40 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative">
          <div className="inline-flex items-center gap-1.5 bg-card/70 backdrop-blur-sm rounded-full px-3 py-1 mb-2">
            <span className="text-sm">🌸</span>
            <span className="text-[11px] font-medium text-foreground">{t("app.name")}</span>
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">{t("tips.title")}</h1>
          <p className="text-sm text-foreground/70 mt-1 max-w-[28ch]">
            {t("tips.subtitle")}
          </p>
        </div>
      </div>

      <div className="px-4 space-y-4 -mt-2">
        <PersonalizedTips />

        <p className="text-[11px] text-center text-muted-foreground italic px-6 pt-2">
          {t("tips.disclaimer")}
        </p>
      </div>

      <BottomNav />
    </div>
  );
}
