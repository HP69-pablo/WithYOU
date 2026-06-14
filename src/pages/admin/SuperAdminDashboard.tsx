import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  AdminStaffRow,
  AdminUserRow,
  cascadeDeleteStaff,
  cascadeDeleteUser,
  clearCollection,
  deleteDocById,
  deleteOrphans,
  findOrphans,
  getCollectionCounts,
  getUserLinkedRecords,
  isSuperAdmin,
  listAllStaff,
  listAllUsers,
  OrphanReport,
  RawDoc,
  setSuperAdmin,
  TRACKED_COLLECTIONS,
} from "@/lib/superAdminService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  ShieldAlert,
  Trash2,
  LogOut,
  RefreshCw,
  Database,
  Users,
  Stethoscope,
  Eye,
  Wrench,
  AlertTriangle,
  CalendarX,
} from "lucide-react";

type DeleteTarget =
  | { kind: "user"; row: AdminUserRow }
  | { kind: "staff"; row: AdminStaffRow }
  | { kind: "clearAppointments" }
  | { kind: "orphans"; reports: OrphanReport[] };

export default function SuperAdminDashboard() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [staff, setStaff] = useState<AdminStaffRow[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [orphans, setOrphans] = useState<OrphanReport[] | null>(null);
  const [scanning, setScanning] = useState(false);

  // Inspect dialog state.
  const [inspectUser, setInspectUser] = useState<AdminUserRow | null>(null);
  const [inspectData, setInspectData] = useState<Record<string, RawDoc[]>>({});
  const [inspectLoading, setInspectLoading] = useState(false);

  useEffect(() => {
    if (!isSuperAdmin()) {
      navigate("/admin/login", { replace: true });
      return;
    }
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reload = async () => {
    setLoading(true);
    try {
      const [u, s, c] = await Promise.all([
        listAllUsers().catch(() => []),
        listAllStaff().catch(() => []),
        getCollectionCounts().catch(() => ({})),
      ]);
      setUsers(u);
      setStaff(s);
      setCounts(c);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.phone, u.wilaya, u.sector, u.id]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [users, search]);

  const filteredStaff = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return staff;
    return staff.filter((s) =>
      [s.name, s.email, s.role, s.wilaya, s.id]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [staff, search]);

  const openInspect = async (row: AdminUserRow) => {
    setInspectUser(row);
    setInspectData({});
    setInspectLoading(true);
    try {
      const data = await getUserLinkedRecords(row.id);
      setInspectData(data);
    } catch (e) {
      toast.error("Failed to load records", { description: String(e) });
    } finally {
      setInspectLoading(false);
    }
  };

  const handleDeleteSingle = async (colName: string, id: string) => {
    try {
      await deleteDocById(colName, id);
      toast.success(`Removed ${colName}/${id.slice(0, 6)}…`);
      // refresh inspect view + counts
      if (inspectUser) {
        const data = await getUserLinkedRecords(inspectUser.id);
        setInspectData(data);
      }
      setCounts(await getCollectionCounts().catch(() => counts));
    } catch (e) {
      toast.error("Delete failed", { description: String(e) });
    }
  };

  const runOrphanScan = async () => {
    setScanning(true);
    try {
      const reports = await findOrphans();
      setOrphans(reports);
      if (reports.length === 0) {
        toast.success("No orphan records. Everything is clean.");
      } else {
        toast.warning(`Found ${reports.length} orphan record(s)`);
      }
    } catch (e) {
      toast.error("Scan failed", { description: String(e) });
    } finally {
      setScanning(false);
    }
  };

  const handleConfirm = async () => {
    if (!target) return;
    setDeleting(true);
    try {
      if (target.kind === "user") {
        const res = await cascadeDeleteUser(target.row.id);
        const total = Object.values(res).reduce((a, b) => a + b, 0);
        toast.success(`Deleted ${total} records`);
      } else if (target.kind === "staff") {
        const res = await cascadeDeleteStaff(target.row.id);
        const total = Object.values(res).reduce((a, b) => a + b, 0);
        toast.success(`Deleted ${total} records`);
      } else if (target.kind === "clearAppointments") {
        const n = await clearCollection("appointments");
        toast.success(`Cleared ${n} appointment(s)`);
      } else if (target.kind === "orphans") {
        const res = await deleteOrphans(target.reports);
        const total = Object.values(res).reduce((a, b) => a + b, 0);
        toast.success(`Cleaned ${total} orphan record(s)`);
        setOrphans(null);
      }
      setTarget(null);
      await reload();
    } catch (e) {
      toast.error("Action failed", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setDeleting(false);
    }
  };

  const logout = () => {
    setSuperAdmin(false);
    navigate("/admin/login", { replace: true });
  };

  const confirmCopy = (() => {
    switch (target?.kind) {
      case "user":
        return `This permanently removes ${target.row.name || target.row.email} and every record linked to them.`;
      case "staff":
        return `This permanently removes staff ${target.row.name || target.row.email} and their appointments.`;
      case "clearAppointments":
        return `This wipes EVERY appointment in the database (${counts.appointments ?? "?"} record(s)). Cannot be undone.`;
      case "orphans":
        return `Delete ${target.reports.length} orphan record(s) across ${new Set(target.reports.map((r) => r.collection)).size} collection(s).`;
      default:
        return "";
    }
  })();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-3 flex items-center gap-2">
          <ShieldAlert size={20} className="text-destructive" />
          <div className="flex-1">
            <h1 className="text-lg font-bold font-display text-foreground">Super Admin</h1>
            <p className="text-[11px] text-muted-foreground">App owner control panel</p>
          </div>
          <Button size="sm" variant="ghost" onClick={reload} className="rounded-xl">
            <RefreshCw size={14} />
          </Button>
          <Button size="sm" variant="ghost" onClick={logout} className="rounded-xl">
            <LogOut size={14} />
          </Button>
        </div>

        <div className="px-4 pb-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone, wilaya, id…"
              className="pl-9 rounded-xl bg-muted/50 border-0"
            />
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Database size={16} className="text-primary" />
              <h2 className="text-sm font-bold font-display">Database</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {TRACKED_COLLECTIONS.map((k) => (
                <div key={k} className="rounded-xl border border-border p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground truncate">{k}</p>
                  <p className="text-lg font-bold font-display text-foreground">{counts[k] ?? 0}</p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Maintenance */}
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Wrench size={16} className="text-primary" />
            <h2 className="text-sm font-bold font-display">Maintenance</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="rounded-xl justify-start gap-2"
              onClick={() => setTarget({ kind: "clearAppointments" })}
            >
              <CalendarX size={14} className="text-destructive" />
              <span className="text-xs">Clear all appointments</span>
            </Button>
            <Button
              variant="outline"
              className="rounded-xl justify-start gap-2"
              onClick={runOrphanScan}
              disabled={scanning}
            >
              <AlertTriangle size={14} className="text-destructive" />
              <span className="text-xs">{scanning ? "Scanning…" : "Scan for orphan records"}</span>
            </Button>
          </div>

          {orphans !== null && (
            <div className="mt-3 rounded-xl border border-border p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold">
                  {orphans.length === 0
                    ? "No orphans found."
                    : `${orphans.length} orphan record(s)`}
                </p>
                {orphans.length > 0 && (
                  <Button
                    size="sm"
                    variant="destructive"
                    className="rounded-lg h-7 text-[11px]"
                    onClick={() => setTarget({ kind: "orphans", reports: orphans })}
                  >
                    Delete all
                  </Button>
                )}
              </div>
              {orphans.length > 0 && (
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {orphans.map((o) => (
                    <div
                      key={`${o.collection}-${o.id}`}
                      className="flex items-center gap-2 text-[11px] py-1"
                    >
                      <span className="font-mono text-muted-foreground truncate flex-1">
                        {o.collection}/{o.id.slice(0, 10)}… — {o.reason} ({o.missingId.slice(0, 8)}…)
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => handleDeleteSingle(o.collection, o.id).then(runOrphanScan)}
                      >
                        <Trash2 size={12} className="text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="users">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="users" className="text-xs gap-1.5">
              <Users size={12} /> Patients ({users.length})
            </TabsTrigger>
            <TabsTrigger value="staff" className="text-xs gap-1.5">
              <Stethoscope size={12} /> Staff ({staff.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-2 mt-3">
            {loading ? (
              <p className="text-xs text-muted-foreground text-center py-8">Loading…</p>
            ) : filteredUsers.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">No patient accounts.</p>
            ) : (
              filteredUsers.map((u) => (
                <Card key={u.id} className="p-3 flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-bloom flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">
                      {(u.name || u.email || "?").charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{u.name || "—"}</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {u.email || "—"}
                      {u.phone ? ` · ${u.phone}` : ""}
                      {u.wilaya ? ` · ${u.wilaya}` : ""}
                      {u.sector ? ` · ${u.sector}` : ""}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70 truncate font-mono">{u.id}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-xl"
                    onClick={() => openInspect(u)}
                    title="Inspect records"
                  >
                    <Eye size={14} />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="rounded-xl"
                    onClick={() => setTarget({ kind: "user", row: u })}
                  >
                    <Trash2 size={14} />
                  </Button>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="staff" className="space-y-2 mt-3">
            {loading ? (
              <p className="text-xs text-muted-foreground text-center py-8">Loading…</p>
            ) : filteredStaff.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">No staff accounts.</p>
            ) : (
              filteredStaff.map((s) => (
                <Card key={s.id} className="p-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Stethoscope size={14} className="text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {s.name || "—"}{" "}
                      <span className="text-[10px] text-muted-foreground uppercase">({s.role || "?"})</span>
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {s.email || "—"}
                      {s.wilaya ? ` · ${s.wilaya}` : ""}
                      {s.sectors?.length ? ` · ${s.sectors.length} sectors` : ""}
                    </p>
                    <p className="text-[10px] text-muted-foreground/70 truncate font-mono">{s.id}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="destructive"
                    className="rounded-xl"
                    onClick={() => setTarget({ kind: "staff", row: s })}
                  >
                    <Trash2 size={14} />
                  </Button>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>

        <p className="text-[10px] text-muted-foreground/70 text-center pt-2">
          Deletes wipe Firestore data. Firebase Auth removal is attempted via the secure cloud function.
        </p>
      </div>

      {/* Inspect dialog */}
      <Dialog open={!!inspectUser} onOpenChange={(o) => !o && setInspectUser(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {inspectUser?.name || inspectUser?.email || "Patient"} — records
            </DialogTitle>
          </DialogHeader>
          {inspectLoading ? (
            <p className="text-xs text-muted-foreground py-4">Loading…</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(inspectData).map(([col, rows]) => (
                <div key={col} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold">
                      {col}{" "}
                      <span className="text-muted-foreground">({rows.length})</span>
                    </p>
                  </div>
                  {rows.length === 0 ? (
                    <p className="text-[11px] text-muted-foreground">None.</p>
                  ) : (
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {rows.map((r) => (
                        <div key={r.id} className="flex items-center gap-2 text-[11px]">
                          <span className="font-mono text-muted-foreground truncate flex-1">
                            {r.id}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 w-6 p-0"
                            onClick={() => handleDeleteSingle(col, r.id)}
                          >
                            <Trash2 size={12} className="text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm action</AlertDialogTitle>
            <AlertDialogDescription>{confirmCopy} This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirm();
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Working…" : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
