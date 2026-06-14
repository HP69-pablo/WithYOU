import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, HeartHandshake, Leaf, Sun } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { fetchDailyTip, type DailyTip } from "@/lib/dailyTipService";

const fadeUp = {
  initial: { opacity: 0, y: 14, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export function DailyAITip() {
  const { t, locale, pregnancy } = useApp();
  const { user } = useAuth();
  const [tip, setTip] = useState<DailyTip | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!pregnancy) return;
    let alive = true;
    setLoading(true);
    fetchDailyTip({
      userId: user?.id,
      week: pregnancy.currentWeek,
      trimester: pregnancy.trimester,
      locale,
    })
      .then((res) => {
        if (alive) setTip(res);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [user?.id, pregnancy?.currentWeek, pregnancy?.trimester, locale]);

  if (loading) {
    return (
      <div className="rounded-3xl p-5 bg-gradient-to-br from-bloom to-lavender shadow-soft">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-foreground/70 animate-pulse" />
          <div className="h-3 w-24 bg-foreground/10 rounded-full animate-pulse" />
        </div>
        <div className="space-y-2">
          <div className="h-3 bg-foreground/10 rounded-full animate-pulse w-full" />
          <div className="h-3 bg-foreground/10 rounded-full animate-pulse w-4/5" />
          <div className="h-3 bg-foreground/10 rounded-full animate-pulse w-3/5" />
        </div>
      </div>
    );
  }

  if (!tip) return null;

  return (
    <motion.div initial="initial" animate="animate" variants={fadeUp} className="space-y-3">
      {/* Hero reassurance — large emoji + warm sentence */}
      <div className="rounded-3xl p-6 bg-gradient-to-br from-bloom via-bloom to-lavender shadow-soft text-center relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-primary/10 blur-2xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-accent/10 blur-2xl" />
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl mb-3 relative"
          aria-hidden
        >
          {tip.emoji || "🌸"}
        </motion.div>
        <p className="text-base font-display font-semibold text-foreground leading-snug relative">
          {tip.reassurance}
        </p>
      </div>

      {/* Physical change + suggestion in a soft 2-card layout */}
      <div className="grid grid-cols-1 gap-3">
        <SoftCard
          icon={<Leaf size={16} className="text-primary" />}
          label={t("daily.physical")}
          body={tip.physicalChange}
        />
        <SoftCard
          icon={<Sun size={16} className="text-primary" />}
          label={t("daily.suggestion")}
          body={tip.suggestion}
        />
      </div>

      <p className="text-[10px] text-muted-foreground text-center flex items-center justify-center gap-1">
        <HeartHandshake size={11} /> {t("daily.aiNote")}
      </p>
    </motion.div>
  );
}

function SoftCard({
  icon,
  label,
  body,
}: {
  icon: React.ReactNode;
  label: string;
  body: string;
}) {
  return (
    <div className="bg-card rounded-2xl shadow-card p-4">
      <div className="flex items-center gap-2 mb-1.5">
        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
          {icon}
        </div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
      </div>
      <p className="text-sm text-foreground/85 leading-relaxed">{body}</p>
    </div>
  );
}
