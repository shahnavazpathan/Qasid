/* Qasid service worker: offline shell, push notifications, on-device allotment check. */
// v3: drops the v2 cache, whose saved "/" could hold another page (every navigation used to be saved under "/")
const CACHE = "qasid-v3";
// The installed app shows its saved shell instead of a frozen splash screen when the network is this slow
const NAV_TIMEOUT_MS = 3500;
// Server-rendered pages (search results land here); everything else at a path is the app itself
const isServerPage = path => path !== "/" && path !== "/index.html";
const SHELL = ["/", "/logo.svg", "/favicon.svg", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/badge-96.png"];

self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  // Pages: network first so updates show immediately. For the app shell, a slow or missing network falls back
  // to the saved shell after a few seconds, so the installed app never sits on its splash screen.
  // Only a good response for "/" itself is saved as the shell.
  if (req.mode === "navigate") {
    if (isServerPage(url.pathname)) return; // /ipo, /allotment-status, ... : plain browser loading
    event.respondWith((async () => {
      const network = fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("/", copy)).catch(() => {}); }
        return res;
      });
      const saved = await caches.match("/");
      if (!saved) return network;
      const slow = new Promise(resolve => setTimeout(() => resolve(saved), NAV_TIMEOUT_MS));
      return Promise.race([network.catch(() => saved), slow]);
    })());
    return;
  }

  // Hashed build assets and icons never change: cache first
  if (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});

/* ---------- Tiny IndexedDB key-value store shared with the app ---------- */
function idb(mode, fn) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("qasid", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("kv", mode);
      const req = fn(tx.objectStore("kv"));
      tx.oncomplete = () => resolve(req && req.result);
      tx.onerror = () => reject(tx.error);
    };
  });
}
const idbGet = key => idb("readonly", s => s.get(key)).catch(() => null);
const idbSet = (key, value) => idb("readwrite", s => s.put(value, key)).catch(() => {});

// Check the user's saved PANs for a freshly published allotment, right on the device.
// Every subscribed phone gets the alert at the same moment, so this is sent as background work (people
// checking in the app go first), after a random pause of up to 8s so phones don't all arrive at once,
// and it is really cancelled on timeout so the server stops working on it.
async function checkPans(ipo, pans) {
  await new Promise(r => setTimeout(r, Math.random() * 8000));
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 20000);
  const res = await fetch("/api/check", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ clientId: ipo.clientId, source: ipo.source, pans: pans.slice(0, 50), background: true }),
    signal: abort.signal
  }).finally(() => clearTimeout(timer));
  const data = await res.json();
  if (!data.success) throw new Error(data.error || "check failed");
  const allotted = data.results.filter(r => r.success && Number(r.data.Allotted) > 0);
  return {
    total: data.results.length,
    applied: data.results.filter(r => r.success).length,
    allotted: allotted.length,
    shares: allotted.reduce((s, r) => s + Number(r.data.Allotted), 0),
    results: data.results
  };
}

async function handlePush(data) {
  let title = data.title || "Qasid";
  let body = data.body || "";
  let url = data.url || "/#/home";

  if (data.type === "allotment" && data.ipo) {
    url = `/#/allotment/${encodeURIComponent(`${data.ipo.source}:${data.ipo.clientId}`)}`;
    const settings = (await idbGet("alertSettings")) || {};
    if (settings.autoCheck !== false && Array.isArray(settings.pans) && settings.pans.length) {
      try {
        const s = await checkPans(data.ipo, settings.pans);
        await idbSet(`result:${data.ipo.source}:${data.ipo.clientId}`, { ...s, at: Date.now(), ipo: data.ipo });
        if (s.allotted > 0) {
          title = `🎉 ${data.ipo.name}: ${s.allotted} of ${s.total} allotted`;
          body = `${s.shares} shares allotted across your PANs. Tap to see details.`;
        } else if (s.applied > 0) {
          title = `${data.ipo.name}: allotment out`;
          body = `None of your ${s.applied} application${s.applied > 1 ? "s" : ""} got shares this time.`;
        } else {
          title = `${data.ipo.name}: allotment out`;
          body = "None of your saved PANs applied in this IPO.";
        }
      } catch {
        // Fall back to the plain "allotment out" message
      }
    }
  }

  // A count on the app icon (where the phone or computer supports it) until Qasid is opened
  if (data.type === "allotment" || data.type === "listing" || data.type === "price-alert") {
    try {
      const unseen = ((await idbGet("badge")) || 0) + 1;
      await idbSet("badge", unseen);
      await self.navigator.setAppBadge?.(unseen);
    } catch {}
  }

  await self.registration.showNotification(title, {
    body,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-96.png",
    tag: data.tag || "qasid",
    renotify: true,
    vibrate: [120, 60, 120],
    data: { url }
  });
}

self.addEventListener("push", event => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { title: "Qasid", body: event.data && event.data.text() }; }
  event.waitUntil(handlePush(data));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || "/", location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = windows.find(w => new URL(w.url).origin === location.origin);
    if (open) {
      await open.focus();
      return open.navigate(target).catch(() => {});
    }
    return self.clients.openWindow(target);
  })());
});
