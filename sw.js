// Service worker: an installed ChemLab opens from the copy kept on the device, at once, whatever the connection.
//
// A deployed site lists all of its files here with their SHA-256 (scripts/pack.mjs fills in the two lines
// below). Each version is kept whole and apart from the others: a new one is downloaded completely and
// checked, and only then takes over, so a poor connection can never mix half of one with half of another.
// On a development server VERSION is empty: nothing is kept, and every file comes from the server.
const VERSION = '';
const FILES = {};

const HERE = `chemlab-${VERSION || 'none'}`;
const FONTS = 'chemlab-fonts';
const FONT_HOSTS = /(^|\.)fonts\.(googleapis|gstatic)\.com$/;
const SCOPE = self.registration.scope;

const full = (path) => new URL(path, SCOPE).href;
const versions = async () => (await caches.keys()).filter((k) => k.startsWith('chemlab-') && k !== FONTS);
const digest = async (res) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await res.arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join('');

self.addEventListener('install', (e) => {
  if (!VERSION) return void self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(HERE);
    const kept = [cache, ...await Promise.all((await versions()).filter((k) => k !== HERE).map((k) => caches.open(k)))];
    await Promise.all(Object.entries(FILES).map(async ([path, sum]) => {
      const url = full(path);
      // what has not changed since the last version, or had arrived before the connection broke, is here already
      for (const c of kept) {
        const hit = await c.match(url);
        if (hit && (await digest(hit.clone())) === sum) return c === cache ? undefined : cache.put(url, hit);
      }
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok || (await digest(r.clone())) !== sum) throw new Error(`${path} is not the file this version was made with`);
      return cache.put(url, r);
    }));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await versions()) if (k !== HERE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  const m = e.data || {};
  // the page has loaded everything it needs, so a version that is ready may take over from the one it runs
  if (m.type === 'use') self.skipWaiting();
  // the fonts come from elsewhere, and only the page knows which of their files it used
  if (m.type === 'fonts') {
    e.waitUntil((async () => {
      const cache = await caches.open(FONTS);
      await Promise.all(m.urls.filter((u) => FONT_HOSTS.test(new URL(u).hostname)).map(async (u) => {
        try {
          if (await cache.match(u)) return;
          const r = await fetch(u, { mode: 'cors' });
          if (r.ok) await cache.put(u, r);
        } catch { /* not reachable now: asked for again on the next visit */ }
      }));
    })());
  }
});

const from = async (name, url, req) => (await (await caches.open(name)).match(url)) || fetch(req);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (FONT_HOSTS.test(url.hostname)) return void e.respondWith(from(FONTS, url.href, req));
  if (!VERSION || !url.href.startsWith(SCOPE)) return;
  // whatever follows the ? is for the page, not for the file
  const path = url.pathname.slice(new URL(SCOPE).pathname.length) || 'index.html';
  if (Object.hasOwn(FILES, path)) e.respondWith(from(HERE, full(path), req));
});
