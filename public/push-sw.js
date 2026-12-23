// Loaded by the generated service worker (vite.config.ts, workbox.importScripts).
// Shows alerts sent by push-server/, also when the app is closed.
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'יומן תינוק', {
    body: d.body || '', tag: d.tag || 'yoman', renotify: true, dir: 'rtl', lang: 'he',
    icon: 'pwa-192x192.png', badge: 'pwa-64x64.png', vibrate: [300, 150, 300, 150, 300],
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow(self.registration.scope))));
});
