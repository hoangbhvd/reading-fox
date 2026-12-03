// Network-first, rơi về cache khi offline.
const CACHE = "reading-fox-v37";
const FILES = ["./", "index.html", "style.css", "data.js", "top1000.js", "core.js", "store.js", "admin.html", "admin.js", "admin.css", "shared.js", "english.js", "math.js", "mathtools.js", "mathskills.js", "mathstrategy.js", "mathanim.js", "examscene.js", "exam.js", "vietnamese.js", "drawing.js", "piano.js", "app.js", "scan.js", "manifest.json", "mascot.png", "icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request))
  );
});
