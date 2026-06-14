import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "next-themes";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LogOut, Sun, Moon, Monitor, User, ChevronRight } from "lucide-react";

const languages: { code: Locale; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
];

export default function Settings() {
  const { t, locale, setLocale, resetDdr } = useApp();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const themes = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  const handleReset = () => {
    resetDdr();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="px-6 pt-12 pb-6">
        <h1 className="text-2xl font-bold font-display text-foreground">{t("settings.title")}</h1>
      </div>

      <div className="px-4 space-y-5">
        {/* User Profile */}
        {user && (
          <div
            className="bg-card rounded-2xl shadow-card p-5 cursor-pointer"
            onClick={() => navigate("/profile")}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-bloom flex items-center justify-center">
                <User size={22} className="text-bloom-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground truncate">{user.name}</p>
                <p className="text-[10px] text-muted-foreground/60 truncate">{user.email}</p>
              </div>
              <ChevronRight size={18} className="text-muted-foreground" />
            </div>
          </div>
        )}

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

        {/* Reset */}
        <div className="bg-card rounded-2xl shadow-card p-5">
          <h2 className="text-sm font-bold font-display text-foreground mb-2">{t("settings.resetDdr")}</h2>
          <p className="text-xs text-muted-foreground mb-3">
            {t("settings.resetHint")}
          </p>
          <Button variant="outline" onClick={handleReset} className="w-full rounded-xl">
            {t("settings.reset")}
          </Button>
        </div>

        {/* Logout */}
        <div className="bg-card rounded-2xl shadow-card p-5">
          <Button
            variant="destructive"
            onClick={async () => { await logout(); navigate("/login", { replace: true }); }}
            className="w-full rounded-xl"
          >
            <LogOut size={18} />
            {t("settings.logout")}
          </Button>
        </div>

        {/* Disclaimer */}
        <div className="bg-warm rounded-2xl p-5">
          <p className="text-xs text-warm-foreground leading-relaxed">
            {t("settings.disclaimer")}
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
