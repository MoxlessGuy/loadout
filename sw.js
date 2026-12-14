/* Loadout: keeps the app usable offline. Bump VERSION (and the ?v= in index.html) whenever a file changes. */
const VERSION = 'loadout-v6';
const SHELL = ['./', 'index.html', 'styles.css?v=6', 'program.js?v=6', 'app.js?v=6', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* App files: try the network for updates, fall back to the saved copy after 3 s or when offline. */
function fresh(req, key) {
  return new Promise(resolve => {
    let done = false;
    const fromCache = () => caches.match(key || req).then(r => r || caches.match('index.html'));
    const finish = r => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => fromCache().then(finish), 3000);
    fetch(req).then(r => {
      clearTimeout(timer);
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(key || req, copy)); }
      finish(r);
    }).catch(() => {
      clearTimeout(timer);
      fromCache().then(r => finish(r || Response.error()));
    });
  });
}

/* Fonts: saved copy first, network only the first time. */
function font(req) {
  return caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return r;
  }));
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) { e.respondWith(fresh(req, req.mode === 'navigate' ? 'index.html' : null)); return; }
  if (FONT_HOSTS.includes(url.hostname)) e.respondWith(font(req));
});
