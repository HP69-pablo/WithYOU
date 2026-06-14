import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bell, CalendarClock, CheckCheck, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { BottomNav } from "@/components/BottomNav";
import {
  subscribeInbox,
  subscribeUserAppointmentNotifications,
  markNotificationRead,
  markAllRead,
  InboxNotification,
  syncUserAppointmentNotifications,
} from "@/lib/notificationService";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function Notifications() {
  const { t } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [inbox, setInbox] = useState<InboxNotification[]>([]);
  const [appointmentItems, setAppointmentItems] = useState<InboxNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    void syncUserAppointmentNotifications(user.id);
    const unsubInbox = subscribeInbox(user.id, (next) => {
      setInbox(next);
      setLoading(false);
    });
    const unsubAppointments = subscribeUserAppointmentNotifications(user.id, (next) => {
      setAppointmentItems(next);
      setLoading(false);
    });
    return () => {
      unsubInbox();
      unsubAppointments();
    };
  }, [user]);

  const mergedItems = [...inbox, ...appointmentItems].reduce((acc, item) => {
    acc.set(item.type === "appointment" && item.appointmentId ? `appointment-${item.appointmentId}` : item.id, item);
    return acc;
  }, new Map<string, InboxNotification>());
  const items = Array.from(mergedItems.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const onClickItem = async (n: InboxNotification) => {
    if (n.type !== "appointment" && !n.read) await markNotificationRead(n.id);
    if (n.link) navigate(n.link);
  };

  const markableUnreadCount = items.filter((i) => i.type !== "appointment" && !i.read).length;

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-3 flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted/60">
            <ArrowLeft size={18} />
          </button>
          <Bell size={18} className="text-primary" />
          <h1 className="text-lg font-bold font-display text-foreground">{t("notif.title")}</h1>
          {markableUnreadCount > 0 && (
            <button
              onClick={() => markAllRead(items.filter((i) => i.type !== "appointment"))}
              className="ml-auto text-xs font-medium text-primary flex items-center gap-1 hover:underline"
            >
              <CheckCheck size={14} />
              {t("notif.markAllRead")}
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-2">
        {loading ? (
          <div className="text-center py-16 text-muted-foreground text-sm">…</div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <Bell size={40} className="text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">{t("notif.empty")}</p>
          </div>
        ) : (
          items.map((n, i) => (
            <motion.button
              key={n.id}
              variants={fadeUp}
              initial="initial"
              animate="animate"
              transition={{ delay: i * 0.03 }}
              onClick={() => onClickItem(n)}
              className={cn(
                "w-full text-left rounded-2xl p-4 flex gap-3 items-start transition-colors",
                n.read ? "bg-card" : "bg-bloom"
              )}
            >
              <div className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center shrink-0",
                n.read ? "bg-muted" : "bg-primary/15"
              )}>
                {n.type === "appointment" ? (
                  <CalendarClock size={16} className="text-primary" />
                ) : (
                  <Bell size={16} className="text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={cn("text-sm truncate", n.read ? "font-medium text-foreground" : "font-bold text-foreground")}>
                    {n.title}
                  </p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                </div>
                {n.body && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.body}</p>}
                <p className="text-[10px] text-muted-foreground/70 mt-1">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </div>
            </motion.button>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  );
}
