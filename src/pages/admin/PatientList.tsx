import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { listPatientFiles } from "@/lib/protocolService";
import { getPregnancyPatients } from "@/lib/staffService";
import { proximityScore } from "@/lib/wilayaSectors";
import type { ProtocolPatientFile } from "@/lib/protocolTypes";
import type { UserProfile, PregnancyData } from "@/lib/types";
import { calculatePregnancy } from "@/lib/pregnancy";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Users, Baby, ShieldCheck, FilePlus2, MapPin } from "lucide-react";
import { AdminBottomNav } from "@/components/AdminBottomNav";

const fadeUp = {
  initial: { opacity: 0, y: 14, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

type PendingPatient = UserProfile & { pregnancy?: PregnancyData };

type SortKey = "closest" | "farthest" | "name_asc" | "newest" | "week_desc" | "week_asc";

export default function PatientList() {
  const { t } = useApp();
  const { staff } = useStaff();
  const navigate = useNavigate();

  const [issued, setIssued] = useState<ProtocolPatientFile[]>([]);
  const [pending, setPending] = useState<PendingPatient[]>([]);
  const [tab, setTab] = useState<"issued" | "pending">("issued");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("name_asc");
  // Wilaya filter: "mine" = only patients in staff's wilaya, "none" = no wilaya filter.
  const [wilayaFilter, setWilayaFilter] = useState<"mine" | "none">("mine");
  // Sector filter: "mine" = only patients within staff's covered sectors, "none" = no sector filter.
  const [sectorFilter, setSectorFilter] = useState<"mine" | "none">("none");
  const [loading, setLoading] = useState(true);

  const staffWilaya = (staff?.wilaya ?? "").trim();
  const staffSectors = useMemo(
    () => (staff?.sectors ?? []).map((s) => s.trim().toLowerCase()).filter(Boolean),
    [staff?.sectors],
  );
  const matchesWilaya = (w?: string | null) => {
    if (wilayaFilter === "none") return true;
    if (!staffWilaya) return true; // staff hasn't set a zone yet → behave like "none"
    return (w ?? "").trim().toLowerCase() === staffWilaya.toLowerCase();
  };
  const matchesSector = (s?: string | null) => {
    if (sectorFilter === "none") return true;
    if (staffSectors.length === 0) return true; // no coverage set → behave like "none"
    const v = (s ?? "").trim().toLowerCase();
    if (!v) return false; // record has no sector → cannot match a specific coverage
    return staffSectors.includes(v);
  };

  useEffect(() => {
    Promise.all([
      listPatientFiles().catch(() => [] as ProtocolPatientFile[]),
      getPregnancyPatients().catch(() => [] as PendingPatient[]),
    ])
      .then(([files, preg]) => {
        setIssued(files);
        // Pending = pregnancy patients NOT yet linked to any issued protocol file.
        const issuedUserIds = new Set(
          files.map((f) => f.linkedPatientId).filter(Boolean) as string[]
        );
        setPending(preg.filter((p) => !issuedUserIds.has(p.id)));
      })
      .finally(() => setLoading(false));
  }, []);

  const getWeek = (ddr?: string | null) => {
    if (!ddr) return null;
    try {
      return calculatePregnancy(new Date(ddr)).currentWeek;
    } catch {
      return null;
    }
  };

  // ---- Issued list (search + filter + sort)
  const issuedFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out = issued.filter(
      (f) =>
        (!q ||
          f.fullName.toLowerCase().includes(q) ||
          (f.phone ?? "").toLowerCase().includes(q) ||
          (f.wilaya ?? "").toLowerCase().includes(q) ||
          (f.sector ?? "").toLowerCase().includes(q)) &&
        matchesWilaya(f.wilaya) &&
        matchesSector(f.sector)
    );
    const withMeta = out.map((f) => ({
      f,
      week: getWeek(f.ddr) ?? -1,
      dist: proximityScore(staff, { wilaya: f.wilaya, sector: f.sector }),
    }));
    switch (sort) {
      case "closest":
        withMeta.sort((a, b) => a.dist - b.dist || a.f.fullName.localeCompare(b.f.fullName));
        break;
      case "farthest":
        withMeta.sort((a, b) => b.dist - a.dist || a.f.fullName.localeCompare(b.f.fullName));
        break;
      case "name_asc":
        withMeta.sort((a, b) => a.f.fullName.localeCompare(b.f.fullName));
        break;
      case "newest":
        withMeta.sort((a, b) => (a.f.createdAt < b.f.createdAt ? 1 : -1));
        break;
      case "week_desc":
        withMeta.sort((a, b) => b.week - a.week);
        break;
      case "week_asc":
        withMeta.sort((a, b) => a.week - b.week);
        break;
    }
    return withMeta;
  }, [issued, search, sort, wilayaFilter, sectorFilter, staffSectors, staff]);

  // ---- Pending list (search + filter + sort options)
  const pendingFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const out = pending.filter(
      (p) =>
        (!q ||
          p.name.toLowerCase().includes(q) ||
          (p.phone ?? "").toLowerCase().includes(q) ||
          (p.email ?? "").toLowerCase().includes(q) ||
          (p.wilaya ?? "").toLowerCase().includes(q)) &&
        matchesWilaya(p.wilaya) &&
        matchesSector(p.sector)
    );
    const withMeta = out.map((p) => ({
      p,
      week: getWeek(p.pregnancy?.ddr) ?? -1,
      dist: proximityScore(staff, { wilaya: p.wilaya, sector: p.sector }),
    }));
    switch (sort) {
      case "closest":
        withMeta.sort((a, b) => a.dist - b.dist || a.p.name.localeCompare(b.p.name));
        break;
      case "farthest":
        withMeta.sort((a, b) => b.dist - a.dist || a.p.name.localeCompare(b.p.name));
        break;
      case "name_asc":
        withMeta.sort((a, b) => a.p.name.localeCompare(b.p.name));
        break;
      case "newest":
        withMeta.sort((a, b) => {
          const ad = a.p.pregnancy?.createdAt ?? "";
          const bd = b.p.pregnancy?.createdAt ?? "";
          return ad < bd ? 1 : -1;
        });
        break;
      case "week_desc":
        withMeta.sort((a, b) => b.week - a.week);
        break;
      case "week_asc":
        withMeta.sort((a, b) => a.week - b.week);
        break;
    }
    return withMeta;
  }, [pending, search, sort, wilayaFilter, sectorFilter, staffSectors, staff]);


  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-3 flex items-center gap-2">
          <Users size={20} className="text-primary" />
          <div>
            <h1 className="text-lg font-bold font-display text-foreground">{t("admin.patients")}</h1>
            <p className="text-[11px] text-muted-foreground">
              {staff?.role === "midwife" ? t("admin.roleMidwife") : t("admin.roleDoctor")} — {staff?.name}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("admin.searchPatients")}
              className="pl-9 rounded-xl bg-muted/50 border-0"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 pb-3">
          <Tabs value={tab} onValueChange={(v) => setTab(v as "issued" | "pending")}>
            <TabsList className="grid grid-cols-2 w-full">
              <TabsTrigger value="issued" className="text-xs gap-1.5">
                <ShieldCheck size={12} />
                {t("admin.tab.active") || "Active files"}
                <span className="ml-1 text-[10px] opacity-70">({issued.length})</span>
              </TabsTrigger>
              <TabsTrigger value="pending" className="text-xs gap-1.5">
                <FilePlus2 size={12} />
                {t("admin.tab.new") || "New patients"}
                <span className="ml-1 text-[10px] opacity-70">({pending.length})</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Sort + wilaya filter */}
        <div className="px-4 pb-3 flex items-center gap-2 flex-wrap">
          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger
              aria-label={t("admin.sortBy") || "Sort"}
              className="h-8 text-xs w-auto min-w-[150px] bg-muted/50 border-0 rounded-xl"
            >
              <SelectValue placeholder={t("admin.sortBy") || "Sort"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name_asc">{t("admin.sort.name") || "Name (A–Z)"}</SelectItem>
              <SelectItem value="closest">{t("admin.sort.closest") || "Closest first"}</SelectItem>
              <SelectItem value="farthest">{t("admin.sort.farthest") || "Farthest first"}</SelectItem>
              <SelectItem value="newest">{t("admin.sort.newest") || "Newest"}</SelectItem>
              <SelectItem value="week_desc">{t("admin.sort.weekDesc") || "Week (highest)"}</SelectItem>
              <SelectItem value="week_asc">{t("admin.sort.weekAsc") || "Week (lowest)"}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={wilayaFilter} onValueChange={(v) => setWilayaFilter(v as "mine" | "none")}>
            <SelectTrigger
              aria-label={t("admin.filter.wilaya") || "Wilaya"}
              className="h-8 text-xs w-auto min-w-[150px] bg-muted/50 border-0 rounded-xl"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mine" disabled={!staffWilaya}>
                {staffWilaya
                  ? `${t("admin.filter.myWilaya") || "My wilaya"} · ${staffWilaya}`
                  : t("admin.filter.myWilayaUnset") || "My wilaya (not set)"}
              </SelectItem>
              <SelectItem value="none">{t("admin.filter.none") || "No filter"}</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sectorFilter} onValueChange={(v) => setSectorFilter(v as "mine" | "none")}>
            <SelectTrigger
              aria-label={t("admin.filter.sector") || "Sector"}
              className="h-8 text-xs w-auto min-w-[150px] bg-muted/50 border-0 rounded-xl"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mine" disabled={staffSectors.length === 0}>
                {staffSectors.length > 0
                  ? `${t("admin.filter.mySectors") || "My sectors"} · ${staffSectors.length}`
                  : t("admin.filter.mySectorsUnset") || "My sectors (not set)"}
              </SelectItem>
              <SelectItem value="none">{t("admin.filter.none") || "No filter"}</SelectItem>
            </SelectContent>
          </Select>
          {(wilayaFilter !== "mine" || sectorFilter !== "none" || sort !== "name_asc" || search) && (
            <button
              type="button"
              onClick={() => { setWilayaFilter("mine"); setSectorFilter("none"); setSort("name_asc"); setSearch(""); }}
              className="text-[11px] text-muted-foreground underline-offset-2 hover:underline"
            >
              {t("admin.filter.reset") || "Reset"}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-4 space-y-2">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-3xl animate-pulse">🌸</div>
          </div>
        ) : tab === "issued" ? (
          issuedFiltered.length === 0 ? (
            <EmptyState icon={<Baby size={40} />} text={t("admin.noPatients")} />
          ) : (
            issuedFiltered.map(({ f: file, dist }, i) => {
              const week = getWeek(file.ddr);
              const target = `/admin/patient/${file.linkedPatientId ?? file.id}`;
              return (
                <motion.div
                  key={file.id}
                  variants={fadeUp}
                  initial="initial"
                  animate="animate"
                  transition={{ delay: i * 0.04 }}
                >
                  <button
                    onClick={() => navigate(target)}
                    className="w-full bg-card rounded-2xl shadow-card p-4 flex items-center gap-3 text-left hover:shadow-md transition-shadow active:scale-[0.98]"
                  >
                    <div className="w-10 h-10 rounded-full bg-bloom flex items-center justify-center shrink-0">
                      <span className="text-sm font-bold text-primary">
                        {file.fullName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-foreground truncate">{file.fullName}</p>
                        <ShieldCheck size={12} className="text-primary shrink-0" />
                        {dist === 0 && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium shrink-0">
                            <MapPin size={9} />
                            {t("admin.zone.yours") || "Your zone"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {file.age ? `${file.age} ${t("admin.yearsOld")}` : ""}
                        {file.wilaya ? ` • ${file.wilaya}` : ""}
                        {file.sector ? ` · ${file.sector}` : ""}
                      </p>
                    </div>
                    {week !== null && (
                      <div className="bg-bloom rounded-xl px-3 py-1.5 shrink-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{t("dashboard.week")}</p>
                        <p className="text-sm font-bold text-primary text-center">{week}</p>
                      </div>
                    )}
                  </button>
                </motion.div>
              );
            })
          )
        ) : pendingFiltered.length === 0 ? (
          <EmptyState
            icon={<FilePlus2 size={40} />}
            text={t("admin.noNew") || "No new pregnant women waiting for a protocol file."}
          />
        ) : (
          pendingFiltered.map(({ p, week, dist }, i) => (
            <motion.div
              key={p.id}
              variants={fadeUp}
              initial="initial"
              animate="animate"
              transition={{ delay: i * 0.04 }}
            >
              <button
                onClick={() => navigate(`/admin/protocol/new?patientId=${p.id}`)}
                className="w-full bg-card rounded-2xl shadow-card p-4 flex items-center gap-3 text-left hover:shadow-md transition-shadow active:scale-[0.98]"
              >
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-muted-foreground">
                    {p.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-foreground truncate">{p.name}</p>
                    {dist === 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium shrink-0">
                        <MapPin size={9} />
                        {t("admin.zone.yours") || "Your zone"}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {p.phone ? p.phone : p.email}
                    {p.wilaya ? ` • ${p.wilaya}` : ""}
                    {p.sector ? ` · ${p.sector}` : ""}
                  </p>
                </div>
                {week >= 0 ? (
                  <div className="bg-muted rounded-xl px-3 py-1.5 shrink-0">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{t("dashboard.week")}</p>
                    <p className="text-sm font-bold text-foreground text-center">{week}</p>
                  </div>
                ) : (
                  <span className="text-[10px] px-2 py-1 rounded-full bg-muted text-muted-foreground shrink-0">
                    {t("admin.tab.new") || "New"}
                  </span>
                )}
              </button>
            </motion.div>
          ))
        )}
      </div>

      <AdminBottomNav />
    </div>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="text-center py-20">
      <div className="text-muted-foreground/40 mx-auto mb-3 flex justify-center">{icon}</div>
      <p className="text-muted-foreground text-sm">{text}</p>
    </div>
  );
}
