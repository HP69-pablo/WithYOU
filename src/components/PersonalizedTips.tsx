import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Apple, Dumbbell, Heart } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchPersonalizedTips,
  type PersonalizedTip,
} from "@/lib/personalizedTipsService";

const CATEGORY_META: Record<
  PersonalizedTip["category"],
  { icon: typeof Apple; bg: string; fg: string }
> = {
  nutrition: { icon: Apple,    bg: "bg-sage",     fg: "text-sage-foreground" },
  exercise:  { icon: Dumbbell, bg: "bg-bloom",    fg: "text-bloom-foreground" },
  wellness:  { icon: Heart,    bg: "bg-lavender", fg: "text-lavender-foreground" },
};

export function PersonalizedTips() {
  const { t, locale, pregnancy } = useApp();
  const { user } = useAuth();
  const [tips, setTips] = useState<PersonalizedTip[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !pregnancy) return;
    let alive = true;
    setLoading(true);
    fetchPersonalizedTips({
      userId: user.id,
      week: pregnancy.currentWeek,
      trimester: pregnancy.trimester,
      locale,
      age: user.age ?? null,
    })
      .then((res) => alive && setTips(res))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [user?.id, pregnancy?.currentWeek, pregnancy?.trimester, locale]);

  if (!pregnancy) return null;

  return (
    <div className="bg-card rounded-2xl shadow-card overflow-hidden border border-border/40">
      <div
        className="px-5 py-4 flex items-center gap-3 relative overflow-hidden"
        style={{ background: "var(--gradient-hero, linear-gradient(135deg, hsl(var(--bloom)), hsl(var(--lavender))))" }}
      >
        <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-primary/10 blur-2xl" />
        <div className="w-9 h-9 rounded-full bg-card/70 backdrop-blur-sm flex items-center justify-center shrink-0">
          <Sparkles size={16} className="text-primary" />
        </div>
        <div className="flex-1 min-w-0 relative">
          <h2 className="font-bold font-display text-sm text-foreground">
            {t("personalized.title")}
          </h2>
          <p className="text-[11px] text-foreground/70 leading-tight">
            {t("personalized.subtitle")}
          </p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {loading && (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-muted/50 animate-pulse" />
            ))}
          </div>
        )}

        {!loading && (!tips || tips.length === 0) && (
          <p className="text-xs text-muted-foreground text-center py-6">
            {t("personalized.empty")}
          </p>
        )}

        {!loading &&
          tips?.map((tip, i) => {
            const meta = CATEGORY_META[tip.category] ?? CATEGORY_META.wellness;
            const Icon = meta.icon;
            return (
              <motion.div
                key={tip.key + i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                className="rounded-xl border border-border/40 bg-background/40 p-3"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-full ${meta.bg} flex items-center justify-center shrink-0`}
                  >
                    <Icon size={16} className={meta.fg} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base" aria-hidden>{tip.emoji}</span>
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        {t(`tips.${tip.category}`)}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-foreground leading-relaxed">
                      {t(tip.key)}
                    </p>
                    <p className="text-[11px] text-foreground/70 italic mt-1.5 leading-snug">
                      💗 {tip.reason}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
      </div>
    </div>
  );
}
