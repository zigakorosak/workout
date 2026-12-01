// Offline support. The page is fetched network-first (with a short timeout,
// for bad gym signal), so an online launch always gets the latest deploy;
// offline it comes from the cache. Vite's hashed assets never change under
// the same name, so they are served cache-first. Every fresh page also
// re-caches the assets it uses and drops the ones it no longer does.

// Bump to refresh the files in STATIC (they are cached once, at install).
const CACHE = "workout-v1";
const PAGE = new URL("./", self.location).href;
const STATIC = ["favicon.svg", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"]
  .map((f) => new URL(f, self.location).href);
const NETWORK_TIMEOUT = 3000;

// Script and stylesheet URLs in the built index.html.
const assetsIn = (html) =>
  [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map((m) => new URL(m[1], PAGE).href);

async function cachePage(res) {
  const cache = await caches.open(CACHE);
  const html = await res.clone().text();
  const keep = new Set([PAGE, ...STATIC, ...assetsIn(html)]);
  // Assets first: if one fails, the cached page stays the old one, whose
  // assets are still cached, instead of a new page that can't start offline.
  await cache.addAll(assetsIn(html).filter((u) => u.startsWith(self.location.origin)));
  await cache.put(PAGE, res);
  for (const req of await cache.keys()) if (!keep.has(req.url)) await cache.delete(req);
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const res = await fetch(PAGE, { cache: "no-cache" });
    if (!res.ok) throw new Error(`page: HTTP ${res.status}`);
    await (await caches.open(CACHE)).addAll(STATIC);
    await cachePage(res);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    // Only our own old caches: every app on zigakorosak.com shares them.
    for (const key of await caches.keys()) if (key.startsWith("workout-") && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function networkFirstPage(e) {
  const network = fetch(e.request, { cache: "no-cache" });
  // Even when the cache answers first, let a late response refresh it.
  e.waitUntil(network.then((res) => res.ok && cachePage(res.clone())).catch(() => {}));
  const timeout = new Promise((resolve) => setTimeout(resolve, NETWORK_TIMEOUT));
  try {
    const res = await Promise.race([network, timeout]);
    // An error page (host down: 503) is worse than the cached app.
    if (res && (res.ok || res.type === "opaqueredirect")) return res;
  } catch {
    // Offline: fall through to the cache.
  }
  return (await caches.match(PAGE)) ?? network;
}

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET" || !request.url.startsWith(self.location.origin)) return;
  if (request.mode === "navigate") {
    // Only the app's page. Opening another file in a tab (sw.js, the
    // manifest, an icon) must not be cached as the page.
    const url = new URL(request.url);
    url.search = url.hash = "";
    if (url.href === PAGE || url.href === PAGE + "index.html") e.respondWith(networkFirstPage(e));
    return;
  }
  e.respondWith(caches.match(request).then((hit) => hit ?? fetch(request)));
});
