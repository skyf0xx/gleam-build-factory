// Service worker: cache-first for this site's own files. Everything under a
// manifest id is immutable, and the sandbox origin (<base32(id)>.arweave.net)
// belongs to one manifest, so a cached copy is never stale. arweave.net sends
// no cache headers, so without this every visit downloads every file again.
// Process reads go to arweave.net (another origin) and are never cached here.
// The build (tools/lib/astro.mjs) fills PRECACHE with every file in dist/.
const PRECACHE = [/* PRECACHE */];
const CACHE = "site";

// The sandbox host serves the manifest at / and at /<id>/, so /<id>/x and /x
// are the same file: cache under the path without the id.
const key = (input) => {
  const u = new URL(typeof input === "string" ? input : input.url, self.location.href);
  u.search = "";
  u.hash = "";
  u.pathname = u.pathname.replace(/^\/[A-Za-z0-9_-]{43}(?=\/|$)/, "") || "/";
  return u.href;
};

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(PRECACHE.map((p) => fetch(p).then((res) => res.ok && c.put(key(p), res)))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(key(e.request)).then(
      (hit) =>
        hit ||
        fetch(e.request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(key(e.request), copy));
          }
          return res;
        })
    )
  );
});
