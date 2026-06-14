// Firebase Cloud Messaging service worker — handles background push notifications
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDS10QOpU-E401GjnD0cA5kydL46puwRgk",
  authDomain: "my-pregnancy-journy.firebaseapp.com",
  projectId: "my-pregnancy-journy",
  storageBucket: "my-pregnancy-journy.firebasestorage.app",
  messagingSenderId: "638932276001",
  appId: "1:638932276001:web:70d74d78646d243d2c2460",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title || payload.data?.title || "With You";
  const options = {
    body: payload.notification?.body || payload.data?.body || "",
    icon: "/placeholder.svg",
    badge: "/placeholder.svg",
    data: payload.data || {},
    tag: payload.data?.tag || "with-you-notif",
  };
  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const link = event.notification.data?.link || "/notifications";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if ("focus" in w) {
          w.navigate(link);
          return w.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(link);
    })
  );
});
