import { getMessaging, getToken, onMessage, isSupported, Messaging } from "firebase/messaging";
import {
  collection,
  doc,
  setDoc,
  addDoc,
  query,
  where,
  onSnapshot,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  Unsubscribe,
} from "firebase/firestore";
import { initializeApp, getApps, getApp } from "firebase/app";
import { db } from "./firebase";
import { supabase } from "@/integrations/supabase/client";

// VAPID public key (safe to expose; private half stays in Firebase)
export const VAPID_PUBLIC_KEY =
  "BGG3HiH59klb5NOXNM_ipFbT0PGMkTnv9VrLGIvtxNAc0O6Kx6vvQXtTv3SeogWhBtgWUr07IZ5aDTPvjma5_8w";

let messagingInstance: Messaging | null = null;

async function getMessagingSafe(): Promise<Messaging | null> {
  if (messagingInstance) return messagingInstance;
  try {
    if (!(await isSupported())) return null;
    const app = getApps().length ? getApp() : initializeApp({});
    messagingInstance = getMessaging(app);
    return messagingInstance;
  } catch {
    return null;
  }
}

export interface InboxNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: string; // "appointment" | "system" | ...
  link?: string;
  appointmentId?: string;
  read: boolean;
  createdAt: string;
}

interface AppointmentNotificationRecord {
  id: string;
  patientId: string;
  staffName?: string;
  date?: string;
  time?: string;
  status?: string;
}

interface NotificationPayload {
  id?: string;
  userId: string;
  title: string;
  body: string;
  type?: string;
  link?: string;
  appointmentId?: string;
  skipPush?: boolean;
}

/** Register FCM token for a user; idempotent. Safe to call on every app load. */
export async function registerPushToken(userId: string): Promise<string | null> {
  try {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
    const messaging = await getMessagingSafe();
    if (!messaging) return null;

    // Ask permission only if not yet decided
    if (Notification.permission === "default") {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") return null;
    }
    if (Notification.permission !== "granted") return null;

    const swReg = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const token = await getToken(messaging, {
      vapidKey: VAPID_PUBLIC_KEY,
      serviceWorkerRegistration: swReg,
    });
    if (!token) return null;

    // Save token doc keyed by token (idempotent)
    await setDoc(
      doc(db, "users", userId, "fcmTokens", token),
      { token, platform: "web", updatedAt: new Date().toISOString() },
      { merge: true }
    );
    return token;
  } catch (err) {
    console.warn("registerPushToken failed:", err);
    return null;
  }
}

/** Listen for foreground messages and forward to a callback (e.g. toast). */
export async function onForegroundMessage(cb: (n: { title: string; body: string; data?: any }) => void): Promise<Unsubscribe | null> {
  const messaging = await getMessagingSafe();
  if (!messaging) return null;
  return onMessage(messaging, (payload) => {
    cb({
      title: payload.notification?.title || payload.data?.title || "With You",
      body: payload.notification?.body || payload.data?.body || "",
      data: payload.data,
    });
  });
}

/** Subscribe to in-app inbox for a user. Returns unsubscribe fn. */
export function subscribeInbox(
  userId: string,
  cb: (items: InboxNotification[]) => void
): Unsubscribe {
  const q = query(collection(db, "notifications"), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      const items: InboxNotification[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          userId: data.userId,
          title: data.title || "",
          body: data.body || "",
          type: data.type || "system",
          link: data.link,
          appointmentId: data.appointmentId,
          read: !!data.read,
          createdAt: data.createdAt || new Date().toISOString(),
        };
      });
      cb(items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    },
    (err) => {
      console.warn("subscribeInbox error:", err);
      cb([]);
    }
  );
}

/**
 * Stable fallback: derive appointment notifications directly from the
 * appointments collection so the inbox is never empty just because the
 * notification mirror document has not been created yet.
 */
export function subscribeUserAppointmentNotifications(
  userId: string,
  cb: (items: InboxNotification[]) => void
): Unsubscribe {
  const q = query(collection(db, "appointments"), where("patientId", "==", userId));
  return onSnapshot(
    q,
    (snap) => {
      const now = Date.now();
      const items: InboxNotification[] = snap.docs
        .map<InboxNotification | null>((d) => {
          const appt = { id: d.id, ...(d.data() as Omit<AppointmentNotificationRecord, "id">) };
          if (!appt.patientId || !isActiveAppointment(appt, now)) return null;
          return {
            id: `appointment-${appt.id}`,
            userId,
            title: "New appointment scheduled",
            body: `${appt.staffName || "Your care team"} scheduled an appointment on ${appt.date || ""} at ${appt.time || ""}`,
            type: "appointment",
            link: "/appointments",
            appointmentId: appt.id,
            read: false,
            createdAt: (d.data() as { createdAt?: string }).createdAt || new Date().toISOString(),
          } satisfies InboxNotification;
        })
        .filter((item): item is InboxNotification => item !== null)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      cb(items);
    },
    (err) => {
      console.warn("subscribeUserAppointmentNotifications error:", err);
      cb([]);
    }
  );
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, "notifications", id), { read: true });
  } catch (e) {
    console.warn("markNotificationRead failed", e);
  }
}

export async function markAllRead(items: InboxNotification[]): Promise<void> {
  await Promise.all(items.filter((i) => !i.read).map((i) => markNotificationRead(i.id)));
}

/** Create an in-app notification doc and trigger a push via edge function. */
export async function sendNotification(params: NotificationPayload): Promise<void> {
  const payload = {
    userId: params.userId,
    title: params.title,
    body: params.body,
    type: params.type || "system",
    link: params.link || "/notifications",
    ...(params.appointmentId ? { appointmentId: params.appointmentId } : {}),
    read: false,
    createdAt: new Date().toISOString(),
  };
  // 1. Inbox doc
  try {
    if (params.id) {
      await setDoc(doc(db, "notifications", params.id), payload, { merge: true });
    } else {
      await addDoc(collection(db, "notifications"), payload);
    }
  } catch (e) {
    console.warn("inbox write failed", e);
  }
  // 2. Push via edge function (best-effort)
  if (!params.skipPush) try {
    await supabase.functions.invoke("send-push", {
      body: {
        userId: params.userId,
        title: params.title,
        body: params.body,
        link: payload.link,
      },
    });
  } catch (e) {
    console.warn("send-push invoke failed", e);
  }
}

export async function ensureAppointmentNotification(appt: {
  id: string;
  patientId: string;
  staffName?: string;
  date: string;
  time: string;
  status: string;
}, options: { skipPush?: boolean } = {}): Promise<void> {
  if (appt.status !== "scheduled") return;
  const id = `appointment-${appt.id}`;
  const payload = {
    userId: appt.patientId,
    title: "New appointment scheduled",
    body: `${appt.staffName || "Your care team"} scheduled an appointment on ${appt.date} at ${appt.time}`,
    type: "appointment",
    link: "/appointments",
    appointmentId: appt.id,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, "notifications", id), payload, { merge: true });
  if (!options.skipPush) {
    await supabase.functions.invoke("send-push", {
      body: {
        userId: appt.patientId,
        title: payload.title,
        body: payload.body,
        link: payload.link,
      },
    });
  }
}

function getAppointmentTimestamp(appt: { date?: string; time?: string }): number | null {
  const date = (appt.date || "").trim();
  const time = (appt.time || "").trim();
  if (!date) return null;

  const timeMatch = time.match(/^(\d{1,2}):(\d{2})/);
  const hours = timeMatch ? Number(timeMatch[1]) : 23;
  const minutes = timeMatch ? Number(timeMatch[2]) : 59;
  if (hours > 23 || minutes > 59) return null;

  const ymd = date.match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (ymd) return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]), hours, minutes).getTime();

  const dmy = date.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]), hours, minutes).getTime();

  const parsed = new Date(`${date.replace(/\//g, "-")}T${timeMatch ? time : "23:59"}`).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

function isActiveAppointment(appt: AppointmentNotificationRecord, now = Date.now()): boolean {
  if (appt.status !== "scheduled") return false;
  const timestamp = getAppointmentTimestamp(appt);
  return timestamp === null || timestamp > now;
}

export async function syncUserAppointmentNotifications(userId: string): Promise<void> {
  try {
    const appointmentsSnap = await getDocs(
      query(collection(db, "appointments"), where("patientId", "==", userId))
    );
    const now = Date.now();
    const activeAppointmentIds = new Set<string>();

    await Promise.all(
      appointmentsSnap.docs.map(async (apptDoc) => {
        const appt = { id: apptDoc.id, ...(apptDoc.data() as Omit<AppointmentNotificationRecord, "id">) };
        if (!appt.patientId || !isActiveAppointment(appt, now)) return;
        activeAppointmentIds.add(appt.id);
        await ensureAppointmentNotification(
          {
            id: appt.id,
            patientId: appt.patientId,
            staffName: appt.staffName,
            date: appt.date || "",
            time: appt.time || "",
            status: "scheduled",
          },
          { skipPush: true }
        );
      })
    );

    const notificationsSnap = await getDocs(
      query(
        collection(db, "notifications"),
        where("userId", "==", userId),
        where("type", "==", "appointment")
      )
    );
    await Promise.all(
      notificationsSnap.docs.map(async (n) => {
        const data = n.data() as { appointmentId?: string };
        if (data.appointmentId && !activeAppointmentIds.has(data.appointmentId)) {
          await deleteDoc(n.ref);
        }
      })
    );
  } catch (e) {
    console.warn("syncUserAppointmentNotifications failed", e);
  }
}

/**
 * Remove appointment notifications whose appointment was deleted,
 * cancelled, or has already passed. Keeps the inbox in sync with reality.
 */
export async function cleanupAppointmentNotifications(userId: string): Promise<void> {
  try {
    const snap = await getDocs(
      query(
        collection(db, "notifications"),
        where("userId", "==", userId),
        where("type", "==", "appointment")
      )
    );
    const now = Date.now();
    await Promise.all(
      snap.docs.map(async (n) => {
        const data = n.data() as { appointmentId?: string };
        if (!data.appointmentId) return;
        try {
          const apptSnap = await getDoc(doc(db, "appointments", data.appointmentId));
          if (!apptSnap.exists()) {
            await deleteDoc(n.ref);
            return;
          }
          const a = {
            id: data.appointmentId,
            ...(apptSnap.data() as Omit<AppointmentNotificationRecord, "id">),
          };
          if (!isActiveAppointment(a, now)) {
            await deleteDoc(n.ref);
          }
        } catch {
          /* ignore */
        }
      })
    );
  } catch (e) {
    console.warn("cleanupAppointmentNotifications failed", e);
  }
}

