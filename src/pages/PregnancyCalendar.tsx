import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { addDays, addMonths, differenceInDays, format, isSameDay, parseISO, startOfDay, subMonths } from "date-fns";
import { ArrowLeft, CalendarClock, ChevronLeft, ChevronRight, Heart, Sparkles, Clock, CheckCircle2, XCircle } from "lucide-react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Calendar } from "@/components/ui/calendar";
import { BottomNav } from "@/components/BottomNav";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

interface Appt {
  id: string;
  date: string; // yyyy-MM-dd
  time: string;
  staffName: string;
  staffRole: string;
  notes?: string;
  status: "scheduled" | "completed" | "missed";
}

export default function PregnancyCalendar() {
  const { t, ddr, pregnancy, rtl } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appts, setAppts] = useState<Appt[]>([]);
  const [selected, setSelected] = useState<Date>(new Date());

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const snap = await getDocs(
          query(collection(db, "appointments"), where("patientId", "==", user.id)),
        );
        setAppts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Appt, "id">) })));
      } catch {
        /* skip */
      }
    })();
  }, [user]);

  const today = startOfDay(new Date());
  const dueDate = ddr ? addDays(ddr, 280) : null;

  // Trimester boundaries (relative to DDR)
  const ranges = useMemo(() => {
    if (!ddr) return null;
    const start = startOfDay(ddr);
    return {
      t1: { from: start, to: addDays(start, 14 * 7 - 1) },
      t2: { from: addDays(start, 14 * 7), to: addDays(start, 28 * 7 - 1) },
      t3: { from: addDays(start, 28 * 7), to: addDays(start, 40 * 7 - 1) },
      postDue: { from: addDays(start, 40 * 7), to: addDays(start, 40 * 7 + 60) },
    };
  }, [ddr]);

  // Current gestational week range (7 days starting at week boundary)
  const currentWeekRange = useMemo(() => {
    if (!ddr || !pregnancy) return null;
    const start = addDays(startOfDay(ddr), pregnancy.currentWeek * 7);
    return { from: start, to: addDays(start, 6) };
  }, [ddr, pregnancy]);

  const upcomingDates = useMemo(
    () =>
      appts
        .filter((a) => a.status === "scheduled")
        .map((a) => parseISO(a.date))
        .filter((d) => !isNaN(d.getTime())),
    [appts],
  );
  const historyDates = useMemo(
    () =>
      appts
        .filter((a) => a.status === "completed" || a.status === "missed")
        .map((a) => parseISO(a.date))
        .filter((d) => !isNaN(d.getTime())),
    [appts],
  );

  const selectedAppts = appts
    .filter((a) => isSameDay(parseISO(a.date), selected))
    .sort((a, b) => a.time.localeCompare(b.time));

  const upcoming = appts
    .filter((a) => a.status === "scheduled")
    .sort(
      (a, b) =>
        new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime(),
    );
  const history = appts
    .filter((a) => a.status === "completed" || a.status === "missed")
    .sort(
      (a, b) =>
        new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime(),
    );

  const isSelectedDueDate = dueDate && isSameDay(selected, dueDate);

  return (
    <div className="min-h-screen bg-background pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-3 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center"
            aria-label="Back"
          >
            <ArrowLeft size={18} className={rtl ? "rotate-180" : ""} />
          </button>
          <CalendarClock size={20} className="text-primary" />
          <h1 className="text-lg font-bold font-display text-foreground">
            {t("calendar.title")}
          </h1>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 pt-4 space-y-4"
      >
        {/* Big calendar */}
        <div className="gradient-calendar rounded-3xl shadow-card p-3 sm:p-5 overflow-hidden border border-border/40 relative">
          <div className="flex items-center justify-between pb-3 px-1">
            <button
              onClick={() => setSelected((d) => subMonths(d, 1))}
              className="w-9 h-9 rounded-full bg-card/70 hover:bg-card border border-border/60 flex items-center justify-center shadow-sm transition-colors"
              aria-label="Previous month"
            >
              {rtl ? <ChevronRight size={18} className="text-foreground" /> : <ChevronLeft size={18} className="text-foreground" />}
            </button>
            <h2 className="text-xl font-bold font-display text-foreground tracking-tight">
              {format(selected, "MMMM yyyy")}
            </h2>
            <button
              onClick={() => setSelected((d) => addMonths(d, 1))}
              className="w-9 h-9 rounded-full bg-card/70 hover:bg-card border border-border/60 flex items-center justify-center shadow-sm transition-colors"
              aria-label="Next month"
            >
              {rtl ? <ChevronLeft size={18} className="text-foreground" /> : <ChevronRight size={18} className="text-foreground" />}
            </button>
          </div>
          <Calendar
            mode="single"
            selected={selected}
            onSelect={(d) => d && setSelected(d)}
            month={selected}
            onMonthChange={setSelected}
            showOutsideDays
            modifiers={{
              t1: ranges ? ranges.t1 : [],
              t2: ranges ? ranges.t2 : [],
              t3: ranges ? ranges.t3 : [],
              postDue: ranges ? ranges.postDue : [],
              currentWeek: currentWeekRange ?? [],
              dueDay: dueDate ? [dueDate] : [],
              today: [today],
              upcomingAppt: upcomingDates,
              historyAppt: historyDates,
            }}
            modifiersClassNames={{
              t1: "bg-[hsl(var(--tri-1))] text-foreground",
              t2: "bg-[hsl(var(--tri-2))] text-foreground",
              t3: "bg-[hsl(var(--tri-3))] text-foreground",
              postDue: "bg-muted text-muted-foreground",
              currentWeek: "ring-2 ring-primary/60 ring-inset",
              dueDay: "bg-primary text-primary-foreground font-bold",
              today:
                "outline outline-2 outline-offset-[-2px] outline-primary text-foreground font-bold",
              upcomingAppt:
                "relative after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-primary",
              historyAppt:
                "relative after:content-[''] after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-muted-foreground/60",
            }}
            className={cn("pointer-events-auto w-full")}
            classNames={{
              months: "flex flex-col w-full",
              month: "space-y-4 w-full",
              table: "w-full border-collapse",
              head_row: "flex w-full",
              head_cell:
                "text-muted-foreground rounded-md flex-1 font-medium text-xs uppercase tracking-wide py-2",
              row: "flex w-full mt-1",
              cell: "flex-1 aspect-square text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
              day: "w-full h-full p-0 font-medium text-sm rounded-lg hover:bg-accent/60 transition-colors",
              day_selected:
                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground shadow-soft",
              caption: "hidden",
              nav: "hidden",
              nav_button: "h-8 w-8",
            }}
          />
        </div>

        {/* Legend */}
        <div className="bg-card rounded-2xl shadow-card p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
          <Legend swatch="bg-[hsl(var(--tri-1))]" label={t("admin.appt.t1")} />
          <Legend swatch="bg-[hsl(var(--tri-2))]" label={t("admin.appt.t2")} />
          <Legend swatch="bg-[hsl(var(--tri-3))]" label={t("admin.appt.t3")} />
          <Legend swatch="bg-primary" label={t("calendar.legend.dueDate")} />
          <Legend
            swatch="ring-2 ring-primary/60 ring-inset bg-card"
            label={t("calendar.legend.currentWeek")}
          />
          <Legend
            swatch="outline outline-2 outline-primary bg-card"
            label={t("calendar.legend.today")}
          />
          <LegendDot color="bg-primary" label={t("calendar.legend.upcoming")} />
          <LegendDot color="bg-muted-foreground/60" label={t("calendar.legend.past")} />
        </div>

        {/* Selected day */}
        <div className="bg-card rounded-2xl shadow-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
              {t("calendar.selected")}
            </p>
            <p className="text-sm font-bold font-display text-foreground">
              {format(selected, "PPP")}
            </p>
          </div>

          {isSelectedDueDate && (
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-3 flex items-center gap-2">
              <Heart size={16} className="text-primary" />
              <p className="text-sm font-semibold text-primary">
                {t("calendar.dueDateLabel")} ♡
              </p>
            </div>
          )}

          {ddr && pregnancy && (
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Sparkles size={12} className="text-primary" />
              {weekLabelFor(selected, ddr, t)}
            </div>
          )}

          {selectedAppts.length === 0 ? (
            <p className="text-sm text-muted-foreground italic">
              {t("calendar.noApptThisDay")}
            </p>
          ) : (
            <div className="space-y-2 pt-1">
              {selectedAppts.map((a) => (
                <ApptRow key={a.id} a={a} t={t} />
              ))}
            </div>
          )}
        </div>

        {/* Upcoming list */}
        <Section title={`${t("appt.upcoming")} (${upcoming.length})`}>
          {upcoming.length === 0 ? (
            <Empty label={t("appt.emptyTitle")} />
          ) : (
            upcoming.slice(0, 5).map((a) => <ApptRow key={a.id} a={a} t={t} showDate />)
          )}
        </Section>

        {/* History */}
        <Section title={`${t("appt.history")} (${history.length})`}>
          {history.length === 0 ? (
            <Empty label={t("appt.noHistory")} />
          ) : (
            history.slice(0, 5).map((a) => <ApptRow key={a.id} a={a} t={t} showDate />)
          )}
        </Section>
      </motion.div>

      <BottomNav />
    </div>
  );
}

function weekLabelFor(date: Date, ddr: Date, t: (k: string) => string) {
  const days = differenceInDays(startOfDay(date), startOfDay(ddr));
  if (days < 0) return t("admin.appt.beforePregnancy");
  const w = Math.floor(days / 7);
  const d = days % 7;
  return `${t("dashboard.week")} ${w} • ${d}d`;
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("inline-block w-4 h-4 rounded-md", swatch)} />
      <span className="text-foreground/80">{label}</span>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="inline-flex w-4 h-4 items-end justify-center">
        <span className={cn("w-1.5 h-1.5 rounded-full mb-0.5", color)} />
      </span>
      <span className="text-foreground/80">{label}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-bold font-display text-foreground px-1">{title}</h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="bg-card rounded-2xl shadow-card p-4 text-center text-sm text-muted-foreground">
      {label}
    </div>
  );
}

function ApptRow({
  a,
  t,
  showDate = false,
}: {
  a: Appt;
  t: (k: string) => string;
  showDate?: boolean;
}) {
  const icon =
    a.status === "scheduled" ? (
      <Clock size={14} className="text-primary" />
    ) : a.status === "completed" ? (
      <CheckCircle2 size={14} className="text-sage-foreground" />
    ) : (
      <XCircle size={14} className="text-destructive" />
    );
  const tint =
    a.status === "scheduled"
      ? "bg-bloom"
      : a.status === "completed"
        ? "bg-sage"
        : "bg-peach";
  return (
    <div className={cn("rounded-xl p-3 flex items-start justify-between gap-3", tint)}>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">
          {showDate && `📅 ${a.date} • `}🕐 {a.time}
        </p>
        <p className="text-xs text-foreground/80 truncate">{a.staffName}</p>
        {a.notes && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{a.notes}</p>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {icon}
        <span className="text-[10px] font-medium text-muted-foreground">
          {t(`appt.status.${a.status}`)}
        </span>
      </div>
    </div>
  );
}
