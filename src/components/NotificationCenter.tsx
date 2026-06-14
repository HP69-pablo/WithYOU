import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CalendarClock, CheckCheck, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import {
  subscribeInbox,
  subscribeUserAppointmentNotifications,
  markNotificationRead,
  markAllRead,
  InboxNotification,
  syncUserAppointmentNotifications,
} from "@/lib/notificationService";
import { cn } from "@/lib/utils";

interface VirtualItem {
  id: string;
  title: string;
  body: string;
  type: "appointment" | "system";
  link?: string;
  read: boolean;
  createdAt: string;
  inbox?: InboxNotification;
}

export function NotificationCenter({ className }: { className?: string }) {
  const { user } = useAuth();
  const { t, rtl } = useApp();
  const navigate = useNavigate();
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState({ top: 64, left: 16 });
  const [inbox, setInbox] = useState<InboxNotification[]>([]);
  const [appointmentItems, setAppointmentItems] = useState<InboxNotification[]>([]);
  const hasSyncedRef = useRef(false);

  const updatePanelPosition = useCallback(() => {
    if (typeof window === "undefined" || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const panelWidth = Math.min(320, window.innerWidth - 24);
    const gutter = 12;
    const preferredLeft = rtl ? rect.left : rect.right - panelWidth;
    const left = Math.min(
      Math.max(gutter, preferredLeft),
      window.innerWidth - panelWidth - gutter
    );
    setPanelPosition({ top: rect.bottom + 8, left });
  }, [rtl]);

  // Inbox realtime
  useEffect(() => {
    if (!user) return;
    const unsubInbox = subscribeInbox(user.id, setInbox);
    const unsubAppointments = subscribeUserAppointmentNotifications(user.id, setAppointmentItems);
    return () => {
      unsubInbox();
      unsubAppointments();
    };
  }, [user]);

  useEffect(() => {
    if (!open) return;
    updatePanelPosition();
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("resize", updatePanelPosition);
      window.removeEventListener("scroll", updatePanelPosition, true);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open, updatePanelPosition]);

  useEffect(() => {
    if (!user) return;
    hasSyncedRef.current = false;
  }, [user?.id]);

  useEffect(() => {
    if (!user || hasSyncedRef.current) return;
    hasSyncedRef.current = true;
    void syncUserAppointmentNotifications(user.id);
  }, [user]);

  useEffect(() => {
    if (!user || !open) return;
    void syncUserAppointmentNotifications(user.id);
  }, [user, open]);

  const items: VirtualItem[] = useMemo(() => {
    const merged = new Map<string, InboxNotification>();
    inbox.forEach((n) => merged.set(n.type === "appointment" && n.appointmentId ? `appointment-${n.appointmentId}` : n.id, n));
    appointmentItems.forEach((n) => merged.set(n.id, n));

    const inboxItems: VirtualItem[] = Array.from(merged.values()).map((n) => ({
      id: n.id,
      title: n.title,
      body: n.body,
      type: n.type === "appointment" ? "appointment" : "system",
      link: n.link,
      read: n.read,
      createdAt: n.createdAt,
      inbox: n,
    }));

    return inboxItems.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [inbox, appointmentItems]);

  const unread = items.filter((i) => !i.read).length;

  if (!user) return null;

  const onClickItem = async (it: VirtualItem) => {
    // Appointment notifications should persist until the appointment is
    // deleted, cancelled, or has passed — don't mark them read on click.
    if (it.type !== "appointment" && it.inbox && !it.inbox.read) {
      await markNotificationRead(it.inbox.id);
    }
    setOpen(false);
    if (it.link) navigate(it.link);
  };

  const panel = typeof document === "undefined" ? null : createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.18 }}
          style={{ top: panelPosition.top, left: panelPosition.left, zIndex: 2147483647 }}
          className="fixed w-[320px] max-w-[calc(100vw-1.5rem)] bg-card border border-border rounded-2xl shadow-xl overflow-hidden pointer-events-auto"
        >
          <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-bloom/50">
            <Bell size={14} className="text-primary" />
            <p className="text-sm font-bold text-foreground flex-1">
              {t("notif.title")}
            </p>
            {inbox.some((i) => i.type !== "appointment" && !i.read) && (
              <button
                onClick={() => markAllRead(inbox.filter((i) => i.type !== "appointment"))}
                className="text-[11px] font-medium text-primary flex items-center gap-1 hover:underline"
              >
                <CheckCheck size={12} />
                {t("notif.markAllRead")}
              </button>
            )}
            <button
              onClick={() => setOpen(false)}
              className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-muted/60"
              aria-label="close"
            >
              <ChevronDown size={14} />
            </button>
          </div>

          <div className="max-h-[340px] overflow-y-auto">
            {items.length === 0 ? (
              <div className="text-center py-8 px-4">
                <Bell size={28} className="text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">{t("notif.empty")}</p>
              </div>
            ) : (
              items.slice(0, 8).map((n) => (
                <button
                  key={n.id}
                  onClick={() => onClickItem(n)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 flex gap-2.5 items-start border-b border-border/50 last:border-0 transition-colors hover:bg-muted/40",
                    !n.read && "bg-bloom/30"
                  )}
                >
                  <div
                    className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center shrink-0",
                      n.read ? "bg-muted" : "bg-primary/15"
                    )}
                  >
                    {n.type === "appointment" ? (
                      <CalendarClock size={13} className="text-primary" />
                    ) : (
                      <Bell size={13} className="text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p
                        className={cn(
                          "text-xs truncate",
                          n.read ? "font-medium text-foreground" : "font-bold text-foreground"
                        )}
                      >
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      )}
                    </div>
                    {n.body && (
                      <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
                        {n.body}
                      </p>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>

          {items.length > 0 && (
            <button
              onClick={() => {
                setOpen(false);
                navigate("/notifications");
              }}
              className="w-full text-center py-2 text-xs font-medium text-primary hover:bg-muted/30 border-t border-border"
            >
              {t("notif.viewAll")}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );

  return (
    <div className={cn("relative z-10", className)}>
      <button
        ref={buttonRef}
        onClick={() => {
          updatePanelPosition();
          setOpen((v) => !v);
        }}
        className="relative w-9 h-9 rounded-full bg-card hover:bg-muted/60 flex items-center justify-center transition-colors"
        aria-label={t("notif.title")}
      >
        <Bell size={18} className="text-foreground" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {panel}
    </div>
  );
}
