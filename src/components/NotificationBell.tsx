import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { subscribeInbox, InboxNotification } from "@/lib/notificationService";
import { cn } from "@/lib/utils";

export function NotificationBell({ className }: { className?: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeInbox(user.id, (items: InboxNotification[]) => {
      setUnread(items.filter((i) => !i.read).length);
    });
    return () => unsub();
  }, [user]);

  if (!user) return null;

  return (
    <button
      onClick={() => navigate("/notifications")}
      className={cn(
        "relative w-9 h-9 rounded-full bg-card hover:bg-muted/60 flex items-center justify-center transition-colors",
        className
      )}
      aria-label="Notifications"
    >
      <Bell size={18} className="text-foreground" />
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </button>
  );
}
