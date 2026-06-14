// National Protocol — Hub. Lists patient files + active alerts shortcut.

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { Plus, Search, AlertTriangle, FileText } from "lucide-react";
import {
  listPatientFiles,
  subscribeActiveAlerts,
} from "@/lib/protocolService";
import { ProtocolPatientFile, RedAlert } from "@/lib/protocolTypes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ProtocolHub() {
  const { t } = useApp();
  const [files, setFiles] = useState<ProtocolPatientFile[]>([]);
  const [alerts, setAlerts] = useState<RedAlert[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listPatientFiles()
      .then(setFiles)
      .finally(() => setLoading(false));
    const unsub = subscribeActiveAlerts(setAlerts);
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return files;
    return files.filter(
      (f) =>
        f.fullName.toLowerCase().includes(s) ||
        f.phone?.toLowerCase().includes(s),
    );
  }, [files, search]);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText size={20} className="text-primary" />
          <div className="flex-1">
            <h1 className="text-lg font-bold font-display text-foreground">
              {t("protocol.title")}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              {t("protocol.subtitle")}
            </p>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-4 space-y-4"
      >
        {alerts.length > 0 && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-3 flex items-center gap-3">
            <AlertTriangle className="text-destructive" size={18} />
            <p className="text-sm text-foreground flex-1">
              {t("protocol.hub.activeAlerts").replace("{n}", String(alerts.length))}
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={14}
              className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("protocol.hub.search")}
              className="ps-9"
            />
          </div>
          <Link to="/admin/protocol/new">
            <Button className="gap-1">
              <Plus size={14} />
              {t("protocol.hub.newFile")}
            </Button>
          </Link>
        </div>

        <div className="space-y-2">
          {loading ? (
            <p className="text-sm text-muted-foreground">…</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-card p-8 text-center text-sm text-muted-foreground">
              {t("protocol.hub.empty")}
            </div>
          ) : (
            filtered.map((f) => (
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

      <AdminBottomNav />
    </div>
  );
}
