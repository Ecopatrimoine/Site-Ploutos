const CACHE_NAME = 'ploutos-landing-v4';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/telechargement.html',
  '/ploutos-site.css',
  '/ploutos-site.js',
  '/logo.ploutos.png',
  '/logo.ploutos.clair.svg',
  '/lettrage.ploutos.trait.svg',
  '/inscription.html',
  '/inscription.js',
  '/ploutos-carte.css',
  '/ploutos-doc.css',
  '/ploutos-doc.js',
  '/manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Ne pas intercepter Supabase, Stripe
  if (
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('buy.stripe.com')
  ) {
    return;
  }

  // Ne pas intercepter le film : requetes par plages, fichiers lourds
  if (url.pathname.startsWith('/video/')) {
    return;
  }

  // Network-first : on essaie le réseau, fallback cache
  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
