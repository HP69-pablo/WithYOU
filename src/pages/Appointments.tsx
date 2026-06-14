import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { BottomNav } from "@/components/BottomNav";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarClock, Clock, CheckCircle2, XCircle, Bell } from "lucide-react";
import { collection, query, where, orderBy, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ensureAppointmentNotification } from "@/lib/notificationService";
import { cn } from "@/lib/utils";

interface UserAppointment {
  id: string;
  patientId: string;
  patientName: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  date: string;
  time: string;
  notes: string;
  status: "scheduled" | "completed" | "missed";
  createdAt: string;
  updatedAt?: string;
}

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function Appointments() {
  const { t } = useApp();
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<UserAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<UserAppointment[]>([]);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    loadAppointments();
  }, [user]);

  async function loadAppointments() {
    if (!user) return;
    const loaded: UserAppointment[] = [];
    try {
      const q = query(
        collection(db, "appointments"),
        where("patientId", "==", user.id)
      );
      const snap = await getDocs(q);
      const now = new Date();

      for (const d of snap.docs) {
        try {
          const data = d.data() as Omit<UserAppointment, "id">;
          const appt: UserAppointment = { id: d.id, ...data };

          // Auto-mark missed
          if (appt.status === "scheduled") {
            const apptDate = new Date(`${appt.date}T${appt.time}`);
            if (!isNaN(apptDate.getTime()) && now > apptDate) {
              appt.status = "missed";
              appt.updatedAt = now.toISOString();
              try {
                await updateDoc(doc(db, "appointments", appt.id), {
                  status: "missed",
                  updatedAt: now.toISOString(),
                });
              } catch { /* permission may fail, keep local */ }
            }
          }

          // Auto-delete after 7 days
          if ((appt.status === "missed" || appt.status === "completed") && appt.updatedAt) {
            const updatedTime = new Date(appt.updatedAt).getTime();
            if (now.getTime() - updatedTime > SEVEN_DAYS_MS) {
              try {
                await deleteDoc(doc(db, "appointments", appt.id));
              } catch { /* skip */ }
              continue;
            }
          }

          loaded.push(appt);
          try {
            await ensureAppointmentNotification(appt, { skipPush: true });
          } catch (e) {
            console.warn("ensureAppointmentNotification failed", e);
          }
        } catch (innerErr) {
          console.warn("appointment row failed", innerErr);
        }
      }
    } catch (err) {
      console.error("Failed to load appointments:", err);
    }

    setAppointments(loaded);

    // Find new notifications (appointments created in last 48h that are scheduled)
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    setNotifications(
      loaded.filter(
        (a) => a.status === "scheduled" && new Date(a.createdAt) > twoDaysAgo
      )
    );
    setLoading(false);
  }

  const upcoming = appointments
    .filter((a) => a.status === "scheduled")
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());

  const history = appointments
    .filter((a) => a.status === "completed" || a.status === "missed")
    .sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());

  const statusIcon = (status: string) => {
    switch (status) {
      case "scheduled": return <Clock size={14} className="text-primary" />;
      case "completed": return <CheckCircle2 size={14} className="text-sage-foreground" />;
      case "missed": return <XCircle size={14} className="text-destructive" />;
      default: return null;
    }
  };

  const statusBg = (status: string) => {
    switch (status) {
      case "scheduled": return "bg-bloom";
      case "completed": return "bg-sage";
      case "missed": return "bg-peach";
      default: return "bg-muted";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <div className="text-3xl animate-pulse">📅</div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-3 flex items-center gap-2">
          <CalendarClock size={20} className="text-primary" />
          <h1 className="text-lg font-bold font-display text-foreground">
            {t("appt.title")}
          </h1>
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Notification Banner */}
        {notifications.length > 0 && (
          <motion.div variants={fadeUp} initial="initial" animate="animate" className="mb-4">
            <div className="bg-lavender rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Bell size={18} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-bold text-lavender-foreground">{t("appt.newNotification")}</p>
                <p className="text-xs text-lavender-foreground/70">
                  {t("appt.newNotificationHint").replace("{count}", String(notifications.length))}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-xl">
            <TabsTrigger value="upcoming" className="rounded-xl text-xs">
              {t("appt.upcoming")} ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="rounded-xl text-xs">
              {t("appt.history")} ({history.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-3 mt-3">
            {upcoming.length === 0 ? (
              <div className="text-center py-12 px-4">
                <CalendarClock size={40} className="text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-foreground text-sm font-medium mb-1">{t("appt.emptyTitle")}</p>
                <p className="text-muted-foreground text-xs mb-5">{t("appt.emptyHint")}</p>
                <div className="flex flex-col gap-2 max-w-xs mx-auto">
                  <button
                    onClick={() => window.location.assign("/guide/tests")}
                    className="bg-lavender text-lavender-foreground rounded-xl py-2.5 text-sm font-medium active:scale-95 transition-transform"
                  >
                    🧪 {t("appt.suggestedTests")}
                  </button>
                  <button
                    onClick={() => window.location.assign("/guide/appointment-prep")}
                    className="bg-bloom text-bloom-foreground rounded-xl py-2.5 text-sm font-medium active:scale-95 transition-transform"
                  >
                    📝 {t("appt.prepareQuestions")}
                  </button>
                </div>
              </div>
            ) : (
              upcoming.map((appt, i) => (
                <AppointmentCard key={appt.id} appt={appt} t={t} statusIcon={statusIcon} statusBg={statusBg} delay={i * 0.04} />
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-3 mt-3">
            {history.length === 0 ? (
              <div className="text-center py-16">
                <Clock size={40} className="text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">{t("appt.noHistory")}</p>
              </div>
            ) : (
              history.map((appt, i) => (
                <AppointmentCard key={appt.id} appt={appt} t={t} statusIcon={statusIcon} statusBg={statusBg} delay={i * 0.04} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <BottomNav />
    </div>
  );
}

function AppointmentCard({
  appt,
  t,
  statusIcon,
  statusBg,
  delay,
}: {
  appt: UserAppointment;
  t: (k: string) => string;
  statusIcon: (s: string) => React.ReactNode;
  statusBg: (s: string) => string;
  delay: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      initial="initial"
      animate="animate"
      transition={{ delay }}
    >
      <div className={cn("rounded-2xl p-4 shadow-card", statusBg(appt.status))}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <p className="text-sm font-semibold text-foreground">
              📅 {appt.date}
            </p>
            <p className="text-xs text-muted-foreground">
              🕐 {appt.time}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {statusIcon(appt.status)}
            <span className="text-[10px] font-medium text-muted-foreground capitalize">
              {t(`appt.status.${appt.status}`)}
            </span>
          </div>
        </div>

        <p className="text-xs text-foreground/80 mb-1">
          {t("appt.createdBy")}: <span className="font-medium">{appt.staffName}</span>
          <span className="text-muted-foreground ml-1">({t(`admin.role${appt.staffRole === "midwife" ? "Midwife" : "Doctor"}`)})</span>
        </p>

        {appt.notes && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{appt.notes}</p>
        )}
      </div>
    </motion.div>
  );
}
