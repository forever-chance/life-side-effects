'use strict';

const offlineCache = 'life-offline-317.10';
// 304: слой хранения отдельно от офлайн-кэша — кладётся при установке воркера, чтобы прежняя версия игры без интернета
// (офлайн-кэш старше 304) видела жизни в новом хранилище: в её index.html он подставляется первым скриптом.
const storeCache304 = 'life-store304-boot';
const storeBoot304 = 'storage304-boot.js';
const root = self.registration.scope;
const local = path => new URL(path, root).href;

self.addEventListener('install', event => event.waitUntil(
 caches.open(storeCache304).then(cache => cache.add(new Request(local(storeBoot304), {cache:'reload'}))).catch(() => {}).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

let download;
self.addEventListener('message', event => {
 if (event.data !== 'prepare-offline' || !event.ports[0]) return;
 const reply = event.ports[0];
 download ??= prepareOffline().finally(() => { download = null; });
 event.waitUntil(download.then(() => reply.postMessage(true), () => reply.postMessage(false)));
});

async function prepareOffline() {
 const cache = await caches.open(offlineCache);
 if (await cache.match(local('offline-ready'))) return;
 const response = await fetch(local('offline-assets.json'), {cache:'reload'});
 if (!response.ok) throw new Error('Offline manifest unavailable');
 const files = await response.json();
 for (let offset = 0; offset < files.length; offset += 20) {
  const batch = files.slice(offset,offset+20);
  const existing = await Promise.all(batch.map(path => cache.match(local(path))));
  await cache.addAll(batch.filter((_,index)=>!existing[index]).map(path=>new Request(local(path),{cache:'reload'})));
 }
 await cache.put(local('offline-ready'), new Response('ready'));
 for (const key of await caches.keys()) {
  if (key.startsWith('life-offline-') && key !== offlineCache) await caches.delete(key);
 }
}

// index.html сборки до 304 — слой хранения первым скриптом (как в 304). Остальное не меняется.
function inject304(html) {
 if (typeof html !== 'string' || html.includes(storeBoot304)) return html;
 const at = html.indexOf('<script');
 if (at < 0) return html;
 return html.slice(0, at) + '<script src="' + storeBoot304 + '?v=304"></script>' + html.slice(at);
}

self.addEventListener('fetch', event => {
 const request = event.request;
 if (request.method !== 'GET' || !request.url.startsWith(root)) return;
 event.respondWith(fetch(request).catch(async error => {
  const keys = [offlineCache,...(await caches.keys()).filter(key=>key.startsWith('life-offline-')&&key!==offlineCache).reverse()];
  for (const key of keys) {
   const cache = await caches.open(key);
   if (!await cache.match(local('offline-ready'))) continue;
   const saved = request.mode === 'navigate'
    ? await cache.match(local('index.html'))
    : await cache.match(request,{ignoreSearch:true});
   if (!saved) continue;
   if (request.mode === 'navigate') {
    const html = await saved.clone().text();
    const fixed = inject304(html);
    if (fixed !== html) { const headers = new Headers(saved.headers); headers.delete('content-length'); return new Response(fixed, {status: saved.status, statusText: saved.statusText, headers}); }
   }
   return saved;
  }
  if (new URL(request.url).pathname.endsWith('/' + storeBoot304)) {
   const boot = await (await caches.open(storeCache304)).match(local(storeBoot304));
   if (boot) return boot;
  }
  throw error;
 }));
});
