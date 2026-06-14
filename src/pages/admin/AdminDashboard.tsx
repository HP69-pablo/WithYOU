import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { getAllPatients } from "@/lib/staffService";
import { getConsultationNotes } from "@/lib/staffService";
import { UserProfile, PregnancyData, ConsultationNote } from "@/lib/types";
import { calculatePregnancy } from "@/lib/pregnancy";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Baby,
  Clock,
  Activity,
  TrendingUp,
  CalendarHeart,
  Stethoscope,
  ArrowRight,
} from "lucide-react";

type PatientWithPreg = UserProfile & { pregnancy?: PregnancyData };

const stagger = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 16, filter: "blur(4px)" },
  animate: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export default function AdminDashboard() {
  const { t } = useApp();
  const { staff } = useStaff();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<PatientWithPreg[]>([]);
  const [recentNotes, setRecentNotes] = useState<ConsultationNote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const pts = await getAllPatients();
        setPatients(pts);

        // Get recent consultation notes across all patients
        const allNotes: ConsultationNote[] = [];
        for (const p of pts.slice(0, 20)) {
          const notes = await getConsultationNotes(p.id);
          allNotes.push(...notes);
        }
        allNotes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRecentNotes(allNotes.slice(0, 5));
      } catch {
        // ignore
      }
      setLoading(false);
    }
    load();
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    let closestToBirth: (PatientWithPreg & { daysLeft: number }) | null = null;
    let trimesterCounts = [0, 0, 0];

    patients.forEach((p) => {
      if (!p.pregnancy?.ddr) return;
      try {
        const preg = calculatePregnancy(new Date(p.pregnancy.ddr));
        const trimIdx = preg.trimester - 1;
        if (trimIdx >= 0 && trimIdx < 3) trimesterCounts[trimIdx]++;

        if (!closestToBirth || preg.daysRemaining < closestToBirth.daysLeft) {
          closestToBirth = { ...p, daysLeft: preg.daysRemaining };
        }
      } catch {
        // skip invalid
      }
    });

    return {
      totalPatients: patients.length,
      closestToBirth,
      trimesterCounts,
      recentlyJoined: patients
        .filter((p) => p.createdAt)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    };
  }, [patients]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t("admin.greeting.morning");
    if (hour < 18) return t("admin.greeting.afternoon");
    return t("admin.greeting.evening");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <div className="text-3xl animate-pulse">🩺</div>
        <AdminBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <motion.div
        variants={stagger}
        initial="initial"
        animate="animate"
        className="px-4 pt-10 space-y-4"
      >
        {/* Greeting */}
        <motion.div variants={fadeUp}>
          <div className="px-1 mb-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {greeting()}
            </p>
            <h1 className="text-2xl font-bold font-display text-foreground">
              {staff?.role === "doctor" ? "Dr. " : ""}{staff?.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {staff?.role === "midwife" ? t("admin.roleMidwife") : t("admin.roleDoctor")}
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3">
          <StatCard
            icon={Users}
            label={t("admin.stats.totalPatients")}
            value={String(stats.totalPatients)}
            color="bloom"
          />
          <StatCard
            icon={Baby}
            label={t("admin.stats.closestBirth")}
            value={
              stats.closestToBirth
                ? `${stats.closestToBirth.daysLeft} ${t("dashboard.daysLeft")}`
                : "—"
            }
            subtitle={stats.closestToBirth?.name}
            color="peach"
          />
        </motion.div>

        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-3">
          <MiniStat label={t("admin.stats.trimester1")} value={String(stats.trimesterCounts[0])} />
          <MiniStat label={t("admin.stats.trimester2")} value={String(stats.trimesterCounts[1])} />
          <MiniStat label={t("admin.stats.trimester3")} value={String(stats.trimesterCounts[2])} />
        </motion.div>

        {/* Closest to Birth */}
        {stats.closestToBirth && (
          <motion.div variants={fadeUp}>
            <div
              className="bg-bloom rounded-2xl p-5 cursor-pointer active:scale-[0.98] transition-transform"
              onClick={() => navigate(`/admin/patient/${stats.closestToBirth!.id}`, { state: { patient: stats.closestToBirth } })}
            >
              <div className="flex items-center gap-2 mb-2">
                <CalendarHeart size={16} className="text-bloom-foreground" />
                <h3 className="text-sm font-bold font-display text-bloom-foreground">
                  {t("admin.stats.nearestDelivery")}
                </h3>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-foreground">{stats.closestToBirth.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.closestToBirth.daysLeft} {t("dashboard.daysLeft")}
                    {stats.closestToBirth.wilaya ? ` • ${stats.closestToBirth.wilaya}` : ""}
                  </p>
                </div>
                <ArrowRight size={18} className="text-primary" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Recent Activity */}
        <motion.div variants={fadeUp}>
          <div className="bg-card rounded-2xl shadow-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <Activity size={16} className="text-primary" />
              <h3 className="text-sm font-bold font-display text-foreground">
                {t("admin.stats.recentActivity")}
              </h3>
            </div>
            {recentNotes.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("admin.stats.noActivity")}</p>
            ) : (
              <div className="space-y-3">
                {recentNotes.map((note) => (
                  <div key={note.id} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-lavender flex items-center justify-center shrink-0 mt-0.5">
                      <Stethoscope size={14} className="text-lavender-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {note.staffName} • {note.staffRole === "midwife" ? t("admin.roleMidwife") : t("admin.roleDoctor")}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1">{note.notes}</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recently Joined */}
        <motion.div variants={fadeUp}>
          <div className="bg-card rounded-2xl shadow-card p-5">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-primary" />
              <h3 className="text-sm font-bold font-display text-foreground">
                {t("admin.stats.newPatients")}
              </h3>
            </div>
            {stats.recentlyJoined.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("admin.noPatients")}</p>
            ) : (
              <div className="space-y-2">
                {stats.recentlyJoined.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => navigate(`/admin/patient/${p.id}`, { state: { patient: p } })}
                    className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-muted/50 transition-colors text-left"
                  >
                    <div className="w-8 h-8 rounded-full bg-sage flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-sage-foreground">
                        {p.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {p.age ? `${p.age} ${t("admin.yearsOld")}` : ""}
                        {p.wilaya ? ` • ${p.wilaya}` : ""}
                      </p>
                    </div>
                    <ArrowRight size={14} className="text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 gap-3 pb-4">
          <button
            onClick={() => navigate("/admin/patients")}
            className="bg-sage rounded-2xl p-4 text-left active:scale-[0.97] transition-transform"
          >
            <Users size={20} className="text-sage-foreground mb-2" />
            <p className="text-sm font-bold font-display text-sage-foreground">{t("admin.patients")}</p>
            <p className="text-[10px] text-sage-foreground/70">{t("admin.stats.viewAll")}</p>
          </button>
          <button
            onClick={() => navigate("/admin/appointments")}
            className="bg-lavender rounded-2xl p-4 text-left active:scale-[0.97] transition-transform"
          >
            <CalendarHeart size={20} className="text-lavender-foreground mb-2" />
            <p className="text-sm font-bold font-display text-lavender-foreground">{t("admin.nav.appointments")}</p>
            <p className="text-[10px] text-lavender-foreground/70">{t("admin.stats.manage")}</p>
          </button>
        </motion.div>
      </motion.div>

      <AdminBottomNav />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  subtitle,
  color,
}: {
  icon: any;
  label: string;
  value: string;
  subtitle?: string;
  color: string;
}) {
  return (
    <div className={`bg-${color} rounded-2xl p-4 flex flex-col gap-1`}>
      <Icon size={18} className={`text-${color}-foreground mb-1`} />
      <p className={`text-[11px] font-medium text-${color}-foreground/70 uppercase tracking-wide`}>{label}</p>
      <p className="text-xl font-bold text-foreground leading-snug">{value}</p>
      {subtitle && <p className="text-[10px] text-muted-foreground truncate">{subtitle}</p>}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card rounded-2xl shadow-card p-3 text-center">
      <p className="text-lg font-bold text-foreground">{value}</p>
      <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{label}</p>
    </div>
  );
}
