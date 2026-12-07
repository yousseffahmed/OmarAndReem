const CACHE = "reem-omar-v1";
const ASSETS = [
  "/",
  "/manifest.webmanifest",
  "/icons/invitation.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable.png",
  "/icons/apple-touch-icon.png",
  "/assets/backgrounds/floral-linen.webp",
  "/assets/envelope/embossed-paper.webp",
  "/assets/envelope/sage-ribbon.webp",
  "/assets/flowers/peonies.webp",
  "/assets/flowers/roses.webp",
  "/assets/flowers/sprigs.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("reem-omar-") && key !== CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_BUNDLES" || !Array.isArray(event.data.urls)) return;
  const files = event.data.urls.filter(
    (url) => typeof url === "string" && url.startsWith(self.location.origin + "/_next/static/"),
  );
  event.waitUntil(caches.open(CACHE).then(
    (cache) => Promise.allSettled(files.map((url) => cache.add(url))),
  ));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;

  if (request.mode === "navigate" && url.pathname === "/") {
    event.respondWith((async () => {
      try {
        const page = await fetch(request);
        if (page.ok) {
          const cache = await caches.open(CACHE);
          await cache.put("/", page.clone());
        }
        return page;
      } catch {
        return (await caches.match("/")) ?? Response.error();
      }
    })());
    return;
  }

  if (!url.pathname.startsWith("/_next/static/") && !ASSETS.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request);
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
