/*
 * ===========================================================================
 * BibVânia Online — service-worker.js  |  PWA: cache da casca do site
 * ===========================================================================
 */

const ESCOPO = new URL(self.registration.scope).pathname;
const CACHE = 'bibvania-shell-v1.0@' + ESCOPO;

const SHELL = [
  './', 'index.html', 'admin.html', 'bibconfig.js', 'bibcore.js', 'style.css', 'style/netflix.css', 'van-ia.prompt',
  'manifest.webmanifest', 'favicon.ico', 'favicon-16.png', 'favicon-32.png',
  'favicon-48.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'logo.png', 'og-image.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  const seu = key => key.startsWith('bibvania-shell-') && (!key.includes('@') || key.endsWith('@' + ESCOPO));
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => seu(key) && key !== CACHE).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // 1. Ignora requisições que não são da mesma origem (ImgBB, Supabase, etc)
  if (request.method !== 'GET' || url.origin !== self.location.origin) {
    return;
  }

  // 2. Ignora arquivos que não sejam da casca (HTML, CSS, JS, etc) para não quebrar imagens dinâmicas
  if (!SHELL.some(shellFile => request.url.includes(shellFile))) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then(response => {
        // Proteção contra respostas inválidas ou redirecionamentos
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        // Guarda no cache com try/catch para evitar o erro de "body used"
        try {
          const responseClone = response.clone();
          caches.open(CACHE).then(cache => {
            cache.put(request, responseClone).catch(() => {});
          });
        } catch (e) {
          // Ignora falhas de cache silenciosamente
        }
        return response;
      })
      .catch(() => caches.match(request).then(hit => hit || caches.match('./')))
  );
});