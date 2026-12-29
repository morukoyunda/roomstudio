const CACHE = 'roomstudio-v43';
const DIGESTS = {
  "index.html": "b561e1b8b0bea372e66ce67fed9ef7ca6c38b4b8b6b445a07afb2bdc327f534b",
  "geometry.js": "6e05d151ff97fba6d3a2fa53d9a1a7c4c89bd54a935b4f0635da986176a56a3f",
  "wizard.js": "fc49f3220f3276434b732d1cbce40aa0cc72018eb7384646385c5aeb6ef24ad0",
  "project.js": "29ff57f3efddfd8872113c91c011ce09dbce7c7135d64ec312ef34d89917fc85",
  "storage.js": "97a73c7effc0d8e863f36a2d553a90734ca329b066b2c57f866b7627563eb7f5",
  "history-buttons.js": "6450f8ec40a5c3702aa58a70542abdddb4ddd15e8c732b1b9db30c543b59ab59",
  "manifest.webmanifest": "327d156b8f175848447cb89452bf0f36581fdf9a16d7efc2614c5694d5eb490c",
  "icon.svg": "8ae7337081cf5583ef4de4157841909f2c564874ea9c84cf477fd3758c52103b",
  "roomstudio-hero-v36.webp": "dccaf19f6cf0d7d656038b11a575d102998af7fe62f39cbdf3ce62dde492e943",
  "roomstudio-icon-v6-180.png": "fdc3526b4d59aaa00cf58d1466972d88018a54f9843c73bcc69f9fbe1e75551c",
  "roomstudio-icon-v6-192.png": "d81d700d2d49724f7aeb22f3d706b418a1975f33737fff98c8e2ec80b8761777",
  "roomstudio-icon-v6-512.png": "331ce2c614242c560805381343e18ceb9d466535d5644b966142c8fd2eebb95a"
};
const scope = new URL(self.registration.scope);
const urlFor = file => new URL(file, scope).href;

async function verified(file) {
  const response = await fetch(urlFor(file), { cache: 'no-store', redirect: 'error' });
  if (response.status !== 200 ||
      (file === 'index.html' && !/^text\/html(?:;|$)/i.test(response.headers.get('Content-Type') || ''))) {
    throw Error('Invalid shell response: ' + file);
  }
  const hash = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
  const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  if (hex !== DIGESTS[file]) throw Error('Shell version mismatch: ' + file);
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const files = Object.keys(DIGESTS);
    const responses = await Promise.all(files.map(verified));
    const cache = await caches.open(CACHE);
    await Promise.all(files.map((file, i) => cache.put(urlFor(file), responses[i])));
    // V0.40 already handles controllerchange without reloading the document.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    // Retain the previous working shell. Never delete unrelated caches.
    const names = await caches.keys();
    await Promise.all(names.filter(name => /^roomstudio-v\d+$/.test(name) &&
      Number(name.slice('roomstudio-v'.length)) < 40).map(name => caches.delete(name)));
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== scope.origin ||
      !url.pathname.startsWith(scope.pathname)) return;
  const file = url.pathname.slice(scope.pathname.length) || 'index.html';
  if (!Object.hasOwn(DIGESTS, file)) return;
  // Queries on the manifest and icons refer to the same pinned assets.
  // No navigation response is ever written into the application shell.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(urlFor(file));
    if (cached) return cached;
    const response = await verified(file);
    event.waitUntil(cache.put(urlFor(file), response.clone()));
    return response;
  })());
});
