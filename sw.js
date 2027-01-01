const CACHE = "synctest-v1";
const LIBS = [
  "https://cdn.jsdelivr.net/npm/@azure/msal-browser@3.28.1/lib/msal-browser.min.js",
  "https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js"
];
const PAGE = ["./", "manifest.webmanifest"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([...PAGE, ...LIBS])));
  self.skipWaiting();
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (LIBS.includes(url.href)) {
    e.respondWith(caches.match(url.href).then(hit => hit || fetch(e.request)));
  } else if (url.origin === location.origin && e.request.method === "GET") {
    // Newest page when online, saved copy when offline
    e.respondWith(fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  }
  // Microsoft sign-in and OneDrive requests are never cached
});
