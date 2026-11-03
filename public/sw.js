'use strict';

const CACHE_NAME = 'snapbloom-shell-v3';
const SHELL_URLS = [
  '/offline.html',
  '/manifest.webmanifest',
  '/css/photobooth-full.css',
  '/css/photobooth-enterprise.css',
  '/css/photobooth-landing.css',
  '/js/photobooth-full.js',
  '/js/photobooth-pwa.js',
  '/favicon.ico'
];
const CACHEABLE_PAGE = (pathname) => pathname === '/' || pathname === '/booth' || pathname.startsWith('/e/');
const EXCLUDED_PREFIXES = ['/studio/admin', '/share/', '/media/', '/gallery/', '/slideshow/', '/api/'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(SHELL_URLS.map(async (url) => {
      try { await cache.add(url); } catch (_) { /* Missing optional assets must not block installation. */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('snapbloom-shell-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || EXCLUDED_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return;

  if (request.mode === 'navigate') {
    if (!CACHEABLE_PAGE(url.pathname)) return;
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        const pageCache = await caches.open(CACHE_NAME);
        return (await pageCache.match(request)) || (await pageCache.match(url.pathname)) || (await pageCache.match('/offline.html')) || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  const isAppAsset = url.pathname.startsWith('/css/') || url.pathname.startsWith('/js/') || url.pathname.startsWith('/images/photobooth-frames/') || url.pathname.startsWith('/storage/photo-booth-frames/') || url.pathname === '/manifest.webmanifest' || url.pathname === '/favicon.ico';
  if (!isAppAsset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const canonicalUrl = `${url.origin}${url.pathname}`;
    const cached = (await cache.match(request)) || (await cache.match(canonicalUrl));
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (_) {
      return cached || new Response('', { status: 503 });
    }
  })());
});
