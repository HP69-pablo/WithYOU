import { Home, Clock, Heart, BookHeart, LogIn, CalendarClock } from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const { t } = useApp();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = user
    ? [
        { key: "nav.home", icon: Home, path: "/dashboard" },
        { key: "nav.appointments", icon: CalendarClock, path: "/appointments" },
        { key: "nav.timeline", icon: Clock, path: "/timeline" },
        { key: "nav.guide", icon: BookHeart, path: "/guide" },
        { key: "nav.tips", icon: Heart, path: "/tips" },
      ]
    : [
        { key: "nav.home", icon: Home, path: "/dashboard" },
        { key: "nav.guide", icon: BookHeart, path: "/guide" },
        { key: "nav.tips", icon: Heart, path: "/tips" },
        { key: "nav.signin", icon: LogIn, path: "/login" },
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
