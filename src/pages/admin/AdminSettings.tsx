import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { useTheme } from "next-themes";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { Button } from "@/components/ui/button";
import { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LogOut, Sun, Moon, Monitor, Stethoscope, UserRound, MapPin } from "lucide-react";
import { Label } from "@/components/ui/label";
import { WilayaSearch, SectorMultiSearch } from "@/components/LocationSearch";
import { updateStaffCoverage, getStaffProfile } from "@/lib/staffService";
import { toast } from "sonner";

const languages: { code: Locale; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
];

export default function AdminSettings() {
  const { t, locale, setLocale } = useApp();
  const { staff, logout, refreshStaff } = useStaff();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [wilaya, setWilaya] = useState(staff?.wilaya ?? "");
  const [sectors, setSectors] = useState<string[]>(staff?.sectors ?? []);
  const [savingZone, setSavingZone] = useState(false);

  useEffect(() => {
    setWilaya(staff?.wilaya ?? "");
    setSectors(staff?.sectors ?? []);
  }, [staff?.wilaya, staff?.sectors]);

  const themes = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  const saveZone = async () => {
    if (!staff?.id) return;
    if (!wilaya) {
      toast.error(t("admin.zone.wilayaRequired") || "Please select a wilaya");
      return;
    }
    setSavingZone(true);
    try {
      await updateStaffCoverage(staff.id, { wilaya, sectors });
      await refreshStaff();
      toast.success(t("admin.zone.saved") || "Coverage zone saved");
    } catch (e: any) {
      toast.error(e.message || "Save failed");
    } finally {
      setSavingZone(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="px-6 pt-12 pb-6">
        <h1 className="text-2xl font-bold font-display text-foreground">{t("settings.title")}</h1>
      </div>

      <div className="px-4 space-y-5">
        {/* Staff Info */}
        <div className="bg-card rounded-2xl shadow-card p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-bloom flex items-center justify-center">
              {staff?.role === "doctor" ? (
                <Stethoscope size={22} className="text-bloom-foreground" />
              ) : (
                <UserRound size={22} className="text-bloom-foreground" />
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                {staff?.role === "doctor" ? "Dr. " : ""}{staff?.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {staff?.role === "midwife" ? t("admin.roleMidwife") : t("admin.roleDoctor")}
              </p>
              <p className="text-[10px] text-muted-foreground/60">{staff?.email}</p>
            </div>
          </div>
        </div>

        {/* Coverage Zone */}
        <div className="bg-card rounded-2xl shadow-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-primary" />
            <h2 className="text-sm font-bold font-display text-foreground">
              {t("admin.zone.title") || "Coverage zone"}
            </h2>
          </div>
          <p className="text-xs text-muted-foreground -mt-1">
            {t("admin.zone.hint") || "Pick the wilaya and sectors you care for. Patients in these zones will appear closest to you."}
          </p>

          <div className="space-y-2">
            <Label className="text-xs font-medium">{t("profile.wilaya")}</Label>
            <WilayaSearch
              value={wilaya}
              onChange={(w) => { setWilaya(w); setSectors([]); }}
              placeholder={t("profile.selectWilaya")}
            />
          </div>

          {wilaya && (
            <div className="space-y-2">
              <Label className="text-xs font-medium">
                {t("admin.zone.sectors") || "Sectors covered"}
              </Label>
              <SectorMultiSearch
                wilaya={wilaya}
                values={sectors}
                onChange={setSectors}
              />
            </div>
          )}

          <Button
            onClick={saveZone}
            disabled={savingZone || !wilaya}
            className="w-full rounded-xl"
          >
            {savingZone ? t("auth.loading") : (t("admin.zone.save") || "Save coverage")}
          </Button>
        </div>

        {/* Language */}
        <div className="bg-card rounded-2xl shadow-card p-5">
          <h2 className="text-sm font-bold font-display text-foreground mb-3">{t("settings.language")}</h2>
          <div className="grid grid-cols-3 gap-2">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLocale(lang.code)}
                className={cn(
                  "flex flex-col items-center gap-1 py-3 rounded-xl transition-all text-sm",
                  locale === lang.code
                    ? "bg-primary/10 text-primary font-semibold ring-1 ring-primary/30"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                <span className="text-xl">{lang.flag}</span>
                <span className="text-xs">{lang.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="bg-card rounded-2xl shadow-card p-5">
          <h2 className="text-sm font-bold font-display text-foreground mb-3">{t("settings.theme") || "Theme"}</h2>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((th) => (
              <button
                key={th.value}
                onClick={() => setTheme(th.value)}
                className={cn(
                  "flex flex-col items-center gap-1 py-3 rounded-xl transition-all text-sm",
                  theme === th.value
                    ? "bg-primary/10 text-primary font-semibold ring-1 ring-primary/30"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                )}
              >
                <th.icon size={20} />
                <span className="text-xs">{th.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Logout */}
        <div className="bg-card rounded-2xl shadow-card p-5">
          <Button
            variant="destructive"
            onClick={async () => { await logout(); navigate("/admin/login", { replace: true }); }}
            className="w-full rounded-xl"
          >
            <LogOut size={18} />
            {t("settings.logout")}
          </Button>
        </div>
      </div>

      <AdminBottomNav />
    </div>
  );
}
