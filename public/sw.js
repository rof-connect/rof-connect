// Service worker minimal — cache hors-ligne pour Calendrier et Signaux
// (cahier des charges, section 8 : "mode hors-ligne minimal").
const CACHE = "rof-connect-v1";
const ROUTES_HORS_LIGNE = ["/membres/calendrier", "/membres/signaux"];

function estRouteHorsLigne(url) {
  return ROUTES_HORS_LIGNE.some((r) => url.pathname === r || url.pathname.startsWith(r + "?"));
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!estRouteHorsLigne(url)) return;

  event.respondWith(
    fetch(event.request)
      .then((reponse) => {
        const copie = reponse.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copie));
        return reponse;
      })
      .catch(() => caches.match(event.request)),
  );
});

// Notifications (nouveaux événements, rappels, messages, résultats de tests).
self.addEventListener("push", (event) => {
  let n = {};
  try {
    n = event.data ? event.data.json() : {};
  } catch {}
  event.waitUntil(
    self.registration.showNotification(n.titre || "ROF Connect", {
      body: n.texte || "",
      icon: "/icons/192",
      data: { url: n.url || "/membres" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || "/membres", self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (fenetres) => {
      const ouverte = fenetres[0];
      if (!ouverte) return self.clients.openWindow(url.href);
      await ouverte.focus();
      return ouverte.navigate(url.href).catch(() => self.clients.openWindow(url.href));
    }),
  );
});
