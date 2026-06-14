// Global Red Alert overlay. Subscribes to active alerts from Firebase
// and renders a soft-block full-screen modal until the midwife resolves
// or defers the most recent active one.

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { useStaffOptional } from "@/contexts/StaffContext";
import { useApp } from "@/contexts/AppContext";
import { RedAlert } from "@/lib/protocolTypes";
import { subscribeActiveAlerts, updateRedAlert } from "@/lib/protocolService";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";

export function RedAlertOverlay() {
  const { staff } = useStaffOptional();
  const { t } = useApp();
  const [alerts, setAlerts] = useState<RedAlert[]>([]);
  const [actionTaken, setActionTaken] = useState("");
  const [contactLog, setContactLog] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!staff) {
      setAlerts([]);
      return;
    }
    const unsub = subscribeActiveAlerts(setAlerts);
    return unsub;
  }, [staff]);

  if (!staff || alerts.length === 0) return null;
  const current = alerts[0];

  const resolve = async () => {
    if (!actionTaken.trim() || !contactLog.trim()) {
      toast({ title: t("alert.missingFields"), variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      await updateRedAlert(current.id, {
        status: "resolved",
        actionTaken,
        contactLog,
        resolvedAt: new Date().toISOString(),
      });
      toast({ title: t("alert.resolved") });
      setActionTaken("");
      setContactLog("");
    } finally {
      setBusy(false);
    }
  };

  const defer = async () => {
    setBusy(true);
    try {
      await updateRedAlert(current.id, {
        status: "deferred",
        deferredUntil: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      });
      toast({ title: t("alert.deferred") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="red-alert"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-destructive/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      >
        <motion.div
          initial={{ scale: 0.92, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-card rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4 my-6"
        >
          <div className="flex items-center gap-3 text-destructive">
            <AlertTriangle size={28} />
            <div>
              <h2 className="text-lg font-bold font-display">{t("alert.title")}</h2>
              <p className="text-xs text-muted-foreground">{t("alert.subtitle")}</p>
            </div>
          </div>
          <div className="rounded-xl bg-destructive/10 border border-destructive/30 p-3 space-y-1">
            <p className="text-sm font-semibold text-foreground">{current.patientName}</p>
            <p className="text-sm text-foreground">{t(`alert.reason.${current.reason}`)}</p>
            {current.context && (
              <p className="text-xs text-muted-foreground">{current.context}</p>
            )}
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-foreground">
                {t("alert.actionTaken")}
              </label>
              <Textarea
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                placeholder={t("alert.actionPlaceholder")}
                className="mt-1"
                rows={3}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">
                {t("alert.contactLog")}
              </label>
              <Textarea
                value={contactLog}
                onChange={(e) => setContactLog(e.target.value)}
                placeholder={t("alert.contactPlaceholder")}
                className="mt-1"
                rows={3}
              />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={busy}
              onClick={defer}
            >
              {t("alert.defer")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="flex-1"
              disabled={busy}
              onClick={resolve}
            >
              {t("alert.resolve")}
            </Button>
          </div>
          {alerts.length > 1 && (
            <p className="text-xs text-muted-foreground text-center">
              +{alerts.length - 1}
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
