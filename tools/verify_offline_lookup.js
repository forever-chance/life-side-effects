// Проверка быстрого пути без порога в миллисекундах. WORKER — путь к проверяемому файлу.
'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const root = 'https://game.local/game/';
const source = fs.readFileSync(process.env.WORKER || require.resolve('../offline-worker.js'),'utf8');
let handler, scans = 0, online = false;
const saved = new Map(), current = new Map(), boot = new Map();
const caches = {
 keys: async () => ['life-store304-boot','life-offline-old'],
 open: async key => ({
  async match(request,opts) {
   const entries = key === 'life-store304-boot' ? boot : key === 'life-offline-old' ? saved : current;
   const url = typeof request === 'string' ? request : request.url;
   if (!opts?.ignoreSearch) return entries.get(url);
   scans++;
   for (const [k,v] of entries) if (k.split('?')[0] === url.split('?')[0]) return v;
  }
 })
};
vm.runInNewContext(source,{
 self:{registration:{scope:root},addEventListener(type,fn){if(type==='fetch') handler=fn;}},
 caches,URL,Request,Response,Headers,
 fetch:async () => { if (!online) throw Error('offline'); return 'online'; }
});
async function get(path) {
 let response;
 handler({ request:new Request(root+path), respondWith(r){response=r;} });
 return response;
}
(async () => {
 current.set(root+'a.js','incomplete');
 saved.set(root+'offline-ready','ready');
 saved.set(root+'a.js','old');
 assert.equal(await get('a.js?v=1'),'old');
 current.set(root+'offline-ready','ready');
 current.set(root+'a.js','new');
 assert.equal(await get('a.js?v=2'),'new');
 assert.equal(await get('a.js'),'new');
 boot.set(root+'fixes27590-q.js','guard');
 assert.equal(await get('fixes27590-q.js?v=1'),'guard');
 assert.equal(scans,0,'Полный перебор при попадании в кэш');
 saved.set(root+'legacy.js?v=1','legacy');
 assert.equal(await get('legacy.js?v=2'),'legacy');
 await assert.rejects(get('missing.js'),/offline/);
 online = true;
 assert.equal(await get('a.js?v=3'),'online');
 console.log('OK: точный поиск, прежние версии, неполное обновление, защита очереди, сеть');
})().catch(e=>{ console.error(e); process.exitCode=1; });
