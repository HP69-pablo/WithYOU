// Midwife Protocol overview — counts, risk flags, recent files, active alerts shortcut.
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import {
  FileText,
  AlertTriangle,
  Plus,
  ListChecks,
  Activity,
  ChevronRight,
} from "lucide-react";
import {
  listPatientFiles,
  subscribeActiveAlerts,
} from "@/lib/protocolService";
import { ProtocolPatientFile, RedAlert } from "@/lib/protocolTypes";

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function ProtocolDashboard() {
  const { t } = useApp();
  const [files, setFiles] = useState<ProtocolPatientFile[]>([]);
  const [alerts, setAlerts] = useState<RedAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPatientFiles()
      .then(setFiles)
      .finally(() => setLoading(false));
    const unsub = subscribeActiveAlerts(setAlerts);
    return unsub;
  }, []);

  const counts = useMemo(() => {
    return {
      total: files.length,
      monitor: files.filter((f) => f.classification === "monitor").length,
      referral: files.filter((f) => f.classification === "early_referral").length,
    };
  }, [files]);

  const recent = files.slice(0, 5);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Activity size={20} className="text-primary" />
          <div className="flex-1">
            <h1 className="text-lg font-bold font-display text-foreground">
              {t("protocol.title")}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {t("protocol.dashboard.subtitle")}
            </p>
          </div>
        </div>
      </div>

      <motion.div
        initial="initial"
        animate="animate"
        variants={{ animate: { transition: { staggerChildren: 0.06 } } }}
        className="px-4 pt-4 space-y-4"
      >
        {/* Stats row */}
        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-2">
          <StatCard
            label={t("protocol.dashboard.totalFiles")}
            value={loading ? "…" : counts.total}
          />
          <StatCard
            label={t("protocol.classify.monitor")}
            value={loading ? "…" : counts.monitor}
            tone="warning"
          />
          <StatCard
            label={t("protocol.classify.early_referral")}
            value={loading ? "…" : counts.referral}
            tone="danger"
          />
        </motion.div>

        {/* Active alerts banner */}
        {alerts.length > 0 && (
          <motion.div variants={fadeUp}>
            <Link
              to="/admin/protocol/alerts"
              className="block rounded-2xl border border-destructive/30 bg-destructive/10 p-3"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="text-destructive shrink-0" size={18} />
                <p className="text-sm text-foreground flex-1">
                  {t("protocol.hub.activeAlerts").replace("{n}", String(alerts.length))}
                </p>
                <ChevronRight size={16} className="text-muted-foreground" />
              </div>
            </Link>
          </motion.div>
        )}

        {/* Quick actions */}
        <motion.div variants={fadeUp} className="grid grid-cols-2 gap-2">
          <ActionCard
            to="/admin/protocol/new"
            icon={Plus}
            title={t("protocol.hub.newFile")}
          />
          <ActionCard
            to="/admin/protocol"
            icon={ListChecks}
            title={t("protocol.dashboard.allFiles")}
          />
          <ActionCard
            to="/admin/protocol/alerts"
            icon={AlertTriangle}
            title={t("protocol.alerts.title")}
            danger
          />
          <ActionCard
            to="/admin/midwife-space"
            icon={FileText}
            title={t("protocol.dashboard.training")}
          />
        </motion.div>

        {/* Recent files */}
        <motion.div variants={fadeUp}>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-foreground">
              {t("protocol.dashboard.recent")}
            </h2>
            <Link
              to="/admin/protocol"
              className="text-xs text-primary hover:underline"
            >
              {t("protocol.dashboard.seeAll")}
            </Link>
          </div>
          <div className="space-y-2">
            {recent.length === 0 ? (
              <div className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground">
                {t("protocol.hub.empty")}
              </div>
            ) : (
              recent.map((f) => (
                <Link
                  key={f.id}
                  to={`/admin/protocol/file/${f.id}`}
                  className="block bg-card rounded-2xl p-3 shadow-card hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {f.fullName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {f.age}y · {f.wilaya} ·{" "}
                        {t(`protocol.classify.${f.classification}`)}
                      </p>
                    </div>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {f.weekAtCreation}w
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </motion.div>
      </motion.div>

      <AdminBottomNav />
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone?: "warning" | "danger";
}) {
  const toneClass =
    tone === "danger"
      ? "bg-destructive/10 text-destructive"
      : tone === "warning"
        ? "bg-yellow-500/10 text-yellow-700 dark:text-yellow-500"
        : "bg-primary/10 text-primary";
  return (
    <div className="rounded-2xl bg-card p-3 shadow-card">
      <p className={`text-2xl font-bold font-display ${toneClass} rounded-lg px-2 py-1 inline-block`}>
        {value}
      </p>
      <p className="text-[11px] text-muted-foreground mt-2 leading-tight">
        {label}
      </p>
    </div>
  );
}

function ActionCard({
  to,
  icon: Icon,
  title,
  danger,
}: {
  to: string;
  icon: React.ComponentType<any>;
  title: string;
  danger?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`block rounded-2xl p-3 shadow-card transition hover:shadow-md ${
        danger ? "bg-destructive/5 border border-destructive/20" : "bg-card"
      }`}
    >
      <Icon
        size={18}
        className={danger ? "text-destructive" : "text-primary"}
      />
      <p className="text-sm font-medium text-foreground mt-2">{title}</p>
    </Link>
  );
}
