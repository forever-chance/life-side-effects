'use strict';

const offlineCache = 'life-offline-317.477';
// 304: слой хранения отдельно от офлайн-кэша — кладётся при установке воркера, чтобы прежняя версия игры без интернета
// (офлайн-кэш старше 304) видела жизни в новом хранилище: в её index.html он подставляется первым скриптом.
const storeCache304 = 'life-store304-boot';
const storeBoot304 = 'storage304-boot.js';
// 275.90: защита очереди окон (окно нового вида, которое прежняя сборка не умеет открыть, снимается, а не останавливает
// жизнь) — тоже кладётся при установке и подставляется в index.html прежних сборок из офлайн-кэша перед bootstrap61.js.
const guard27590 = 'fixes27590-q.js';
const root = self.registration.scope;
const local = path => new URL(path, root).href;

self.addEventListener('install', event => event.waitUntil(
 caches.open(storeCache304).then(cache => Promise.all([storeBoot304, guard27590].map(f => cache.add(new Request(local(f), {cache:'reload'})).catch(() => {})))).catch(() => {}).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

let download;
self.addEventListener('message', event => {
 if (event.data !== 'prepare-offline' || !event.ports[0]) return;
 const reply = event.ports[0];
 download ??= prepareOffline().finally(() => { download = null; });
 event.waitUntil(download.then(() => reply.postMessage(true), error => { console.warn('Offline download:', error); reply.postMessage(false); }));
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
  const missing = batch.filter((_,index)=>!existing[index]);
  if (missing.length) await cache.addAll(missing.map(path=>new Request(local(path),{cache:'reload'})));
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

// 275.90: index.html сборки до 275.90 — защита очереди окон последней обёрткой перед bootstrap61.js.
function inject27590(html) {
 if (typeof html !== 'string' || html.includes(guard27590)) return html;
 const at = html.indexOf('<script src="bootstrap61.js');
 if (at < 0) return html;
 return html.slice(0, at) + '<script src="' + guard27590 + '?v=275.90"></script>' + html.slice(at);
}

self.addEventListener('fetch', event => {
 const request = event.request;
 if (request.method !== 'GET' || !request.url.startsWith(root)) return;
 event.respondWith(fetch(request).catch(async error => {
  // 330: защита (fixes27590-q.js) — новейшая из кэша установки и для сборок, у которых в офлайн-кэше своя, прежняя.
  if (new URL(request.url).pathname.endsWith('/' + guard27590)) { const g = await (await caches.open(storeCache304)).match(local(guard27590)); if (g) return g; }
  const keys = [offlineCache,...(await caches.keys()).filter(key=>key.startsWith('life-offline-')&&key!==offlineCache).reverse()];
  for (const key of keys) {
   const cache = await caches.open(key);
   if (!await cache.match(local('offline-ready'))) continue;
   const saved = request.mode === 'navigate'
    ? await cache.match(local('index.html'))
    // В манифесте пути без ?v. Точное совпадение не перебирает все записи.
    : await cache.match(request.url.split('?')[0]) ||
      await cache.match(request,{ignoreSearch:true}); // старые кэши с параметрами
   if (!saved) continue;
   if (request.mode === 'navigate') {
    const html = await saved.clone().text();
    const fixed = inject27590(inject304(html));
    if (fixed !== html) { const headers = new Headers(saved.headers); headers.delete('content-length'); return new Response(fixed, {status: saved.status, statusText: saved.statusText, headers}); }
   }
   return saved;
  }
  for (const f of [storeBoot304, guard27590]) {
   if (!new URL(request.url).pathname.endsWith('/' + f)) continue;
   const boot = await (await caches.open(storeCache304)).match(local(f));
   if (boot) return boot;
  }
  throw error;
 }));
});
