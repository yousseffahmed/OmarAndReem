const CACHE_VERSION = 24;
const CACHE = `omar-reem-v${CACHE_VERSION}`;
const ASSETS = [
  "/",
  "/manifest.webmanifest",
  "/assets/fonts/aref-ruqaa-arabic-400.woff2",
  "/assets/fonts/amiri-arabic-400.woff2",
  "/assets/fonts/amiri-arabic-700.woff2",
  "/icons/invitation.svg",
  "/icons/or-monogram.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable.png",
  "/icons/apple-touch-icon.png",
  "/assets/backgrounds/anthurium-linen.webp",
  "/assets/venue/maqam-courtyard.webp",
  "/assets/venue/anthurium-garden.webp",
  "/assets/envelope/anthurium-embossed-paper.webp",
  "/assets/envelope/olive-ribbon.webp",
  "/assets/flowers/anthurium/upper-left.webp",
  "/assets/flowers/anthurium/upper-right.webp",
  "/assets/flowers/anthurium/lower-left.webp",
  "/assets/flowers/anthurium/lower-right.webp",
  "/assets/flowers/anthurium/cascade.webp",
  "/assets/flowers/anthurium/breath-arc.webp",
  "/assets/flowers/anthurium/breath-branch.webp",
  "/assets/flowers/anthurium/divider.webp",
  "/assets/flowers/anthurium/falling-spathe.webp",
  "/assets/flowers/anthurium/falling-blossom.webp",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)));
});

async function removeOldInvitationCaches() {
  const keys = await caches.keys();
  await Promise.all(keys.filter((key) => {
    const version = /^(?:omar-reem|reem-omar)-v(\d+)$/.exec(key);
    return version && Number(version[1]) < CACHE_VERSION;
  })
    .map((key) => caches.delete(key)));
}

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    await removeOldInvitationCaches();
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "CACHE_BUNDLES" || !Array.isArray(event.data.urls)) return;
  const files = event.data.urls.filter(
    (url) => typeof url === "string" && url.startsWith(self.location.origin + "/_next/static/"),
  );
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(files.map((url) => cache.add(url)));
    await removeOldInvitationCaches();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;

  if (/^\/(?:our-little-secret|rsvp-testing|api\/(?:secret|rsvp))(?:\/|$)/.test(url.pathname)) return;

  if ((request.mode === "navigate" && url.pathname === "/") || url.pathname === "/manifest.webmanifest") {
    event.respondWith((async () => {
      try {
        const page = await fetch(request);
        if (page.ok) {
          await caches.open(CACHE).then((cache) => cache.put(url.pathname, page.clone())).catch(() => {});
        }
        return page;
      } catch {
        const cached = await caches.open(CACHE).then((cache) => cache.match(url.pathname)).catch(() => undefined);
        return cached ?? Response.error();
      }
    })());
    return;
  }

  if (!url.pathname.startsWith("/_next/static/") && !ASSETS.includes(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE).catch(() => undefined);
    const saved = await cache?.match(request).catch(() => undefined);
    if (saved) return saved;
    const response = await fetch(request);
    if (response.ok) await cache?.put(request, response.clone()).catch(() => {});
    return response;
  })());
});
