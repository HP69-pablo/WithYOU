import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import {
  formatDueDate,
  formatDdrDate,
  getExpectedSeason,
  getExpectedDayOfWeek,
  getRemainingWeeksAndDays,
} from "@/lib/pregnancy";
import { getWeeklyContent } from "@/lib/weeklyContent";
import { LogIn, CalendarClock, Baby, HeartPulse, Sparkles, CalendarDays, User, CalendarRange, Hourglass, Snowflake, Sun, Leaf, Flower2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { DailyAITip } from "@/components/DailyAITip";
import { MoodStrip } from "@/components/MoodStrip";
import { ProgressRing } from "@/components/ProgressRing";
import { NotificationCenter } from "@/components/NotificationCenter";
import { registerPushToken, onForegroundMessage } from "@/lib/notificationService";
import { toast } from "sonner";

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 14, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export default function Dashboard() {
  const { t, pregnancy, ddr } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nextAppointment, setNextAppointment] = useState<{ date: string; time: string; staffName: string } | null>(null);

  useEffect(() => {
    if (!user || !pregnancy) return;

    // Load next appointment
    const loadNextAppt = async () => {
      try {
        const now = new Date();
        const apptQ = query(collection(db, "appointments"), where("patientId", "==", user.id));
        const apptSnap = await getDocs(apptQ);
        const next = apptSnap.docs
          .map((d) => d.data())
          .filter((data) => data.status === "scheduled")
          .map((data) => ({ data, apptDate: new Date(`${data.date}T${data.time}`) }))
          .filter(({ apptDate }) => apptDate > now && !Number.isNaN(apptDate.getTime()))
          .sort((a, b) => a.apptDate.getTime() - b.apptDate.getTime())[0];

        if (next) {
          setNextAppointment({ date: next.data.date, time: next.data.time, staffName: next.data.staffName });
        }
      } catch { /* skip */ }
    };
    loadNextAppt();
  }, [user, pregnancy]);

  // Register FCM token + foreground listener for logged-in patients
  useEffect(() => {
    if (!user) return;
    registerPushToken(user.id).catch(() => {});
    let unsub: (() => void) | null = null;
    onForegroundMessage(({ title, body }) => {
      toast(title, { description: body });
    }).then((u) => { if (u) unsub = u; });
    return () => { if (unsub) unsub(); };
  }, [user]);

  if (!pregnancy) {
    return (
      <div className="min-h-screen bg-background pb-24 flex flex-col items-center justify-center px-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-bloom mx-auto flex items-center justify-center">
            <span className="text-2xl">🌸</span>
          </div>
          <h1 className="text-xl font-bold font-display text-foreground">
            {t("dashboard.loading")}
          </h1>
          <p className="text-sm text-muted-foreground max-w-[260px]">
            {t("dashboard.loadingHint")}
          </p>
          {!user && (
            <Button onClick={() => navigate("/")} className="rounded-xl mt-4">
              {t("onboarding.start")}
            </Button>
          )}
        </div>
        <BottomNav />
      </div>
    );
  }

  const { currentWeek, currentDay, trimester, dueDate, daysRemaining, progressPercent } = pregnancy;
  const remaining = getRemainingWeeksAndDays(daysRemaining);
  const season = getExpectedSeason(dueDate);
  const dayOfWeek = getExpectedDayOfWeek(dueDate);
  const weekly = getWeeklyContent(currentWeek);
  const fruitSize = `${weekly.emoji} ${t(weekly.sizeKey)}`;

  const trimesterLabel = t(`dashboard.trimester${trimester}`);
  const seasonLabel = t(`dashboard.season.${season}`);
  const dayLabel = t(`dashboard.day.${dayOfWeek}`);
  const ageLabel = t("dashboard.weeksAndDays")
    .replace("{weeks}", String(currentWeek))
    .replace("{days}", String(currentDay));
  const remainingLabel = t("dashboard.weeksAndDays")
    .replace("{weeks}", String(remaining.weeks))
    .replace("{days}", String(remaining.days));

  return (
    <div className="min-h-screen bg-background pb-24">
      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="px-4 pt-10 space-y-4"
      >
        {/* Guest banner */}
        {!user && (
          <motion.div variants={fadeUp}>
            <div className="bg-lavender rounded-2xl p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-lavender-foreground">{t("guest.banner")}</p>
                <p className="text-xs text-lavender-foreground/70">{t("guest.bannerHint")}</p>
              </div>
              <Button size="sm" onClick={() => navigate("/register")} className="rounded-xl gap-1.5">
                <LogIn size={14} />
                {t("auth.register")}
              </Button>
            </div>
          </motion.div>
        )}


        {/* Greeting */}
        <motion.div variants={fadeUp} className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 min-w-0">
            {user && (
              <button
                onClick={() => navigate("/settings")}
                className="w-9 h-9 shrink-0 rounded-full bg-card border border-border flex items-center justify-center text-foreground hover:bg-muted transition-colors"
                aria-label={t("nav.settings")}
              >
                <User size={16} />
              </button>
            )}
            <h1 className="text-xl font-bold font-display text-foreground flex items-center gap-1.5 truncate">
              {t(greetingKey())}
              <Sparkles size={16} className="text-primary shrink-0" />
            </h1>
          </div>
          <NotificationCenter />
        </motion.div>

        {/* Hero — Ring + Due Date (click to open big calendar) */}
        <motion.div variants={fadeUp}>
          <button
            type="button"
            onClick={() => navigate("/calendar")}
            aria-label={t("calendar.open")}
            className="w-full text-start relative overflow-hidden rounded-3xl p-5 shadow-soft active:scale-[0.99] transition-transform"
            style={{ background: "var(--gradient-hero)" }}
          >
            <div className="flex items-center gap-4">
              <ProgressRing percent={progressPercent} size={120} strokeWidth={8}>
                <div className="text-center">
                  <p className="text-2xl font-bold font-display text-foreground leading-none">
                    {Math.round(progressPercent)}<span className="text-sm">%</span>
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1 px-2 leading-tight">
                    {t("dashboard.journeyCompleted")}
                  </p>
                </div>
              </ProgressRing>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold text-foreground/60 uppercase tracking-wider mb-1">
                  {t("dashboard.dueDate")}
                </p>
                <p className="text-2xl font-bold font-display text-foreground leading-tight">
                  {formatDueDate(dueDate)}
                </p>
                <p className="text-xs text-foreground/70 mt-1 leading-snug">
                  {t("dashboard.miracle")} ♡
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 bg-card/70 backdrop-blur-sm rounded-full px-2.5 py-1">
                  <span className="text-sm">{weekly.emoji}</span>
                  <span className="text-[11px] font-medium text-foreground">{t(weekly.sizeKey)}</span>
                </div>
                <p className="text-[10px] text-foreground/60 mt-2 inline-flex items-center gap-1">
                  <CalendarDays size={11} /> {t("calendar.open")}
                </p>
              </div>
            </div>
          </button>
        </motion.div>

        {/* Info Grid — iconified */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
          <InfoCard
            icon={<CalendarDays size={18} />}
            tint="lavender"
            label={t("dashboard.pregnancyAge")}
            value={ageLabel}
            barPercent={progressPercent}
          />
          <InfoCard
            icon={<User size={18} />}
            tint="bloom"
            label={t("dashboard.trimester")}
            value={trimesterLabel}
            barPercent={(trimester / 3) * 100}
          />
          <InfoCard
            icon={<CalendarRange size={18} />}
            tint="peach"
            label={t("dashboard.startDate")}
            value={ddr ? formatDdrDate(ddr) : "—"}
            barPercent={20}
          />
          <InfoCard
            icon={<Hourglass size={18} />}
            tint="warm"
            label={t("dashboard.timeRemaining")}
            value={remainingLabel}
            barPercent={100 - progressPercent}
          />
          <InfoCard
            icon={seasonIcon(season)}
            tint="sage"
            label={t("dashboard.expectedSeason")}
            value={seasonLabel}
            barPercent={50}
          />
          <InfoCard
            icon={<CalendarClock size={18} />}
            tint="accent"
            label={t("dashboard.expectedDay")}
            value={dayLabel}
            barPercent={70}
          />
        </motion.div>

        {/* Next Appointment */}
        {user && nextAppointment && (
          <motion.div variants={fadeUp}>
            <div
              className="bg-bloom rounded-2xl p-4 flex items-center justify-between cursor-pointer"
              onClick={() => navigate("/appointments")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <CalendarClock size={18} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">{t("appt.nextAppointment")}</p>
                  <p className="text-xs text-muted-foreground">
                    📅 {nextAppointment.date} • 🕐 {nextAppointment.time}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{nextAppointment.staffName}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quick mood check (graphical, one-tap) */}
        {user && (
          <motion.div variants={fadeUp}>
            <MoodStrip />
          </motion.div>
        )}

        {/* AI-personalized daily message — auto-refreshes on app open */}
        <motion.div variants={fadeUp}>
          <DailyAITip />
        </motion.div>

        {/* Baby this week */}
        <motion.div variants={fadeUp}>
          <ContentCard
            icon={<Baby size={18} className="text-primary" />}
            title={t("week.babyTitle")}
            badge={`${t("dashboard.week")} ${currentWeek}`}
            body={t(weekly.babyKey)}
          />
        </motion.div>

        {/* Mother's body */}
        <motion.div variants={fadeUp}>
          <ContentCard
            icon={<HeartPulse size={18} className="text-primary" />}
            title={t("week.motherTitle")}
            body={t(weekly.motherKey)}
          />
        </motion.div>
      </motion.div>

      <BottomNav />
    </div>
  );
}

type Tint = "lavender" | "bloom" | "peach" | "warm" | "sage" | "accent";

function InfoCard({
  icon,
  tint,
  label,
  value,
  barPercent = 50,
}: {
  icon: React.ReactNode;
  tint: Tint;
  label: string;
  value: string;
  barPercent?: number;
}) {
  const tintBg: Record<Tint, string> = {
    lavender: "bg-lavender text-lavender-foreground",
    bloom: "bg-bloom text-bloom-foreground",
    peach: "bg-peach text-peach-foreground",
    warm: "bg-warm text-warm-foreground",
    sage: "bg-sage text-sage-foreground",
    accent: "bg-accent text-accent-foreground",
  };
  return (
    <div className="bg-card rounded-2xl shadow-card p-3.5 flex flex-col gap-2">
      <div className="flex items-start gap-2.5">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tintBg[tint]}`}>
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide leading-tight">{label}</p>
          <p className="text-sm font-bold text-foreground leading-snug mt-0.5 truncate">{value}</p>
        </div>
      </div>
      <div className="h-1 rounded-full bg-muted overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "var(--gradient-progress)" }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, barPercent))}%` }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function greetingKey() {
  const h = new Date().getHours();
  if (h < 12) return "dashboard.greeting.morning";
  if (h < 18) return "dashboard.greeting.afternoon";
  return "dashboard.greeting.evening";
}

function seasonIcon(season: string) {
  const map: Record<string, React.ReactNode> = {
    spring: <Flower2 size={18} />,
    summer: <Sun size={18} />,
    autumn: <Leaf size={18} />,
    winter: <Snowflake size={18} />,
  };
  return map[season] ?? <Sun size={18} />;
}

function ContentCard({ icon, title, badge, body }: { icon: React.ReactNode; title: string; badge?: string; body: string }) {
  return (
    <div className="bg-card rounded-2xl shadow-card p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            {icon}
          </div>
          <h3 className="text-sm font-bold font-display text-foreground">{title}</h3>
        </div>
        {badge && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted rounded-full px-2 py-0.5">
            {badge}
          </span>
        )}
      </div>
      <p className="text-sm text-foreground/80 leading-relaxed">{body}</p>
    </div>
  );
}

