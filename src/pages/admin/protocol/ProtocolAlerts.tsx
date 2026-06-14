// Red Alerts dashboard — lists active, deferred and resolved alerts.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useApp } from "@/contexts/AppContext";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { RedAlert } from "@/lib/protocolTypes";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function ProtocolAlerts() {
  const { t } = useApp();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<RedAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const snap = await getDocs(
          query(collection(db, "protocolAlerts"), orderBy("createdAt", "desc")),
        );
        setAlerts(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RedAlert, "id">) })),
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const buckets = {
    active: alerts.filter((a) => a.status === "active"),
    deferred: alerts.filter((a) => a.status === "deferred"),
    resolved: alerts.filter((a) => a.status === "resolved"),
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <AlertTriangle size={18} className="text-destructive" />
        <h1 className="text-lg font-bold font-display text-foreground">
          {t("protocol.alerts.title")}
        </h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-4"
      >
        <Tabs defaultValue="active">
          <TabsList className="w-full">
            <TabsTrigger value="active" className="flex-1">
              {t("protocol.alerts.active")} ({buckets.active.length})
            </TabsTrigger>
            <TabsTrigger value="deferred" className="flex-1">
              {t("protocol.alerts.deferred")} ({buckets.deferred.length})
            </TabsTrigger>
            <TabsTrigger value="resolved" className="flex-1">
              {t("protocol.alerts.resolved")} ({buckets.resolved.length})
            </TabsTrigger>
          </TabsList>

          {(["active", "deferred", "resolved"] as const).map((k) => (
            <TabsContent key={k} value={k} className="mt-4 space-y-2">
              {loading ? (
                <p className="text-sm text-muted-foreground">…</p>
              ) : buckets[k].length === 0 ? (
                <div className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground">
                  {t("protocol.alerts.empty")}
                </div>
              ) : (
                buckets[k].map((a) => <AlertCard key={a.id} alert={a} />)
              )}
            </TabsContent>
          ))}
        </Tabs>
      </motion.div>

      <AdminBottomNav />
    </div>
  );
}

function AlertCard({ alert }: { alert: RedAlert }) {
  const { t } = useApp();
  const color =
    alert.status === "active"
      ? "border-destructive/40 bg-destructive/5"
      : alert.status === "deferred"
        ? "border-yellow-500/40 bg-yellow-500/5"
        : "border-emerald-500/40 bg-emerald-500/5";
  return (
    <Link
      to={`/admin/protocol/file/${alert.patientFileId}`}
      className={`block rounded-2xl border p-3 ${color}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground truncate">
          {alert.patientName}
        </p>
        <span className="text-[10px] text-muted-foreground">
          {new Date(alert.createdAt).toLocaleDateString()}
        </span>
      </div>
      <p className="text-xs text-foreground mt-1">
        {t(`alert.reason.${alert.reason}`)}
      </p>
      {alert.context && (
        <p className="text-[11px] text-muted-foreground mt-1">{alert.context}</p>
      )}
      {alert.actionTaken && (
        <p className="text-[11px] text-muted-foreground mt-1">
          <span className="font-medium">{t("alert.actionTaken")}:</span>{" "}
          {alert.actionTaken}
        </p>
      )}
    </Link>
  );
}
