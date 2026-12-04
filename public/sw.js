const CACHE_PREFIX = "behind-the-keys-";
const APP_CACHE = `${CACHE_PREFIX}app-v1`;
const AUDIO_CACHE = `${CACHE_PREFIX}audio-v1`;
const HOME = "/";

function isSalamanderSample(url) {
  return url.origin === "https://tonejs.github.io" &&
    /^\/audio\/salamander\/[A-Za-z0-9]+\.mp3$/.test(url.pathname);
}

async function cacheFirst(cache, request) {
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.status === 200) {
    await cache.put(request, response.clone()).catch(() => undefined);
  }
  return response;
}

async function saveHomepage(response) {
  if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return;

  const html = await response.clone().text();
  // Next.js fingerprints the scripts, stylesheets and preloaded fonts referenced by the page.
  const assets = new Set(
    Array.from(html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g), ([, path]) => path),
  );
  const cache = await caches.open(APP_CACHE);
  await Promise.all([...assets].map(async (asset) => {
    const dependency = await cacheFirst(cache, asset);
    if (!dependency.ok || !(await cache.match(asset))) {
      throw new Error(`Could not cache ${asset}`);
    }
  }));
  await cache.put(HOME, response);
}

async function warmAudioCache() {
  const response = await fetch("/piano-samples.json", { cache: "reload" });
  if (!response.ok) return;

  const { baseUrl, urls } = await response.json();
  const cache = await caches.open(AUDIO_CACHE);
  await Promise.allSettled(Object.values(urls).map((file) => {
    const url = new URL(file, baseUrl);
    if (!isSalamanderSample(url)) return;
    return cacheFirst(cache, new Request(url, { mode: "cors", credentials: "omit" }));
  }));
}

self.addEventListener("install", (event) => {
  event.waitUntil(Promise.all([
    fetch(HOME, { cache: "reload" }).then(saveHomepage),
    warmAudioCache().catch(() => undefined),
  ]));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== APP_CACHE && name !== AUDIO_CACHE)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin === self.location.origin) {
    if (request.mode === "navigate" && url.pathname === HOME) {
      const online = fetch(request);
      if (!url.search) {
        event.waitUntil(online.then((response) => saveHomepage(response.clone())).catch(() => undefined));
      }
      event.respondWith(online.catch(async () => {
        const cache = await caches.open(APP_CACHE);
        return (await cache.match(HOME)) ?? Response.error();
      }));
    } else if (url.pathname.startsWith("/_next/static/")) {
      event.respondWith(caches.open(APP_CACHE).then((cache) => cacheFirst(cache, request)));
    }
  } else if (request.mode === "cors" && isSalamanderSample(url)) {
    event.respondWith(caches.open(AUDIO_CACHE).then((cache) => cacheFirst(cache, request)));
  }
});
