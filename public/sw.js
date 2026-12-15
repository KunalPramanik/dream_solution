// M/S Dream Solutions Service Worker
// App shell caching + Offline IndexedDB queue for work logs + Web Push

const CACHE_NAME = "dream-solutions-v1";
const STATIC_ASSETS = [
  "/",
  "/globals.css",
  "/logo.png",
  "/icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch handler: Network first for API/dynamic, Cache fallback for static assets
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // For API work log requests when offline, queue them
  if (url.pathname === "/api/log" && event.request.method === "POST") {
    event.respondWith(
      fetch(event.request.clone()).catch(async (err) => {
        try {
          const bodyClone = await event.request.clone().json();
          await saveOfflineLog(bodyClone);
          return new Response(
            JSON.stringify({
              offline: true,
              inside: true,
              queued: true,
              message: "Device offline. Your log has been queued and will sync automatically upon reconnection.",
            }),
            { headers: { "Content-Type": "application/json" } }
          );
        } catch {
          return new Response(JSON.stringify({ error: "Network error" }), { status: 503 });
        }
      })
    );
    return;
  }

  // General requests: Network first with Cache fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.status === 200 && event.request.method === "GET") {
          const resClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            // Cache static assets only (not dynamic /api or /portal)
            if (!url.pathname.startsWith("/api") && !url.pathname.startsWith("/portal")) {
              cache.put(event.request, resClone);
            }
          });
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((res) => res || caches.match("/")))
  );
});

// IndexedDB Helper for Offline Queue
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("DreamSolutionsOfflineDB", 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("queued_logs")) {
        db.createObjectStore("queued_logs", { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveOfflineLog(logData) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("queued_logs", "readwrite");
    const store = tx.objectStore("queued_logs");
    store.add({ ...logData, queuedAt: Date.now() });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Background Sync / Periodic Replay
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-work-logs") {
    event.waitUntil(replayOfflineLogs());
  }
});

async function replayOfflineLogs() {
  const db = await openDB();
  const tx = db.transaction("queued_logs", "readonly");
  const store = tx.objectStore("queued_logs");
  const req = store.getAll();

  return new Promise((resolve) => {
    req.onsuccess = async () => {
      const logs = req.result || [];
      for (const item of logs) {
        try {
          const res = await fetch("/api/log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          });
          if (res.ok) {
            const delTx = db.transaction("queued_logs", "readwrite");
            delTx.objectStore("queued_logs").delete(item.id);
          }
        } catch {}
      }
      resolve();
    };
  });
}

// Push notification listener
self.addEventListener("push", (event) => {
  let data = { title: "Dream Solutions Alert", body: "New system notification." };
  try {
    data = event.data.json();
  } catch {
    if (event.data) data.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      vibrate: [200, 100, 200],
      data: { url: "/portal" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window" }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes("/portal") && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow("/portal");
    })
  );
});
