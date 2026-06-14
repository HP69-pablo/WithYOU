import { LayoutDashboard, Users, CalendarClock, Settings, BookOpen } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export function AdminBottomNav() {
  const { t } = useApp();
  const { staff } = useStaff();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { key: "admin.nav.dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { key: "admin.nav.patients", icon: Users, path: "/admin/patients" },
    { key: "admin.nav.appointments", icon: CalendarClock, path: "/admin/appointments" },
    ...(staff?.role === "midwife"
      ? [{ key: "midwife.nav", icon: BookOpen, path: "/admin/midwife-space" }]
      : []),
    { key: "admin.nav.settings", icon: Settings, path: "/admin/settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md safe-area-pb">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ key, icon: Icon, path }) => {
          const active = location.pathname === path;
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-medium">{t(key)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
