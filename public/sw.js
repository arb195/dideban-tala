// Registered as /sw.js?mode=dev during development: push only, no caching
// (dev asset URLs are not content-hashed, so caching them serves stale files).
const DEV_MODE = new URL(self.location.href).searchParams.get("mode") === "dev";
const STATIC_CACHE = "didban-static-v6";
const DATA_CACHE = "didban-data-v3";
// Saved on the first visit, so the main pages open offline even if they were never opened before.
const PAGES = ["/", "/gold", "/melted", "/ounce", "/currencies/usd", "/currencies/eur", "/coins", "/convert", "/offline"];
const FILES = ["/manifest.webmanifest", "/branding/logo.png", "/branding/mark.png", "/icons/icon-192.png"];

async function precache() {
  const cache = await caches.open(STATIC_CACHE);
  const assets = new Set(FILES);
  await Promise.allSettled([
    ...PAGES.map(async (path) => {
      const response = await fetch(path, { cache: "no-store" });
      if (!response.ok) return;
      // A page is useless offline without its scripts, styles and font: save those too.
      const html = await response.clone().text();
      for (const [asset] of html.matchAll(/\/_next\/static\/[^"'\\\s<>)]+/g)) assets.add(asset);
      await cache.put(path, response);
    }),
    caches.open(DATA_CACHE).then((data) => data.add("/api/market"))
  ]);
  await Promise.allSettled([...assets].map((asset) => cache.add(asset)));
}

self.addEventListener("install", (event) => {
  if (DEV_MODE) {
    self.skipWaiting();
    return;
  }
  event.waitUntil(precache());
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => DEV_MODE || ![STATIC_CACHE, DATA_CACHE].includes(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/** Exact address first, then the same page with another query (/convert?tab=buy → /convert). */
async function findSaved(cache, request) {
  return (
    (await cache.match(request, { ignoreVary: true })) ||
    (await cache.match(request, { ignoreVary: true, ignoreSearch: true }))
  );
}

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
      return response;
    }
    const cached = await findSaved(cache, request);
    return cached || response;
  } catch (error) {
    const cached = await findSaved(cache, request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await caches.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  if (DEV_MODE) return;
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname === "/api/market") {
    event.respondWith(networkFirst(request, DATA_CACHE));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, STATIC_CACHE, "/offline"));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/branding/") ||
    /\.(?:css|js|png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)
  ) {
    event.respondWith(cacheFirst(request));
  }
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "دیدبان طلا";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      tag: data.tag || "didban",
      renotify: true,
      dir: "rtl",
      lang: "fa",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: data.url || "/" }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const existing = windows.find((client) => client.url.startsWith(self.location.origin));
      if (existing) {
        existing.navigate(target).catch(() => undefined);
        return existing.focus();
      }
      return self.clients.openWindow(target);
    })
  );
});
