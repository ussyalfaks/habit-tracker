/* Habit Tracker service worker
 *
 * Strategy:
 *   - precache the app shell on install
 *   - serve a cached navigation response when the network fails
 *   - cache same-origin GET requests opportunistically (stale-while-revalidate)
 *
 * This keeps the app from hard-crashing offline once it has been loaded
 * at least once, per the PWA contract in TRD §13.
 */

const CACHE_VERSION = "habit-tracker-v1";
const APP_SHELL = ["/", "/login", "/signup", "/dashboard", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      cache.addAll(APP_SHELL).catch(() => {
        // Don't block install if any single asset fails.
      }),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_VERSION)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches
            .open(CACHE_VERSION)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
          return response;
        })
        .catch(() =>
          caches.match(request).then(
            (cached) =>
              cached ||
              caches.match("/") ||
              new Response(
                "<!doctype html><meta charset=utf-8><title>Offline</title><h1>Offline</h1>",
                { headers: { "Content-Type": "text/html" } },
              ),
          ),
        ),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networked = fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches
            .open(CACHE_VERSION)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
          return response;
        })
        .catch(() => cached);
      return cached || networked;
    }),
  );
});
