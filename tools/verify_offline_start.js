// node tools/verify_offline_start.js — чистый Chromium, настоящая игра и Cache Storage.
// Сначала текущий релиз, затем имитация следующего с новым номером кэша.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const assert = require('node:assert/strict');
// MOBILE=webkit или MOBILE=chromium — узкий экран, касание и поворот.
const mobile = process.env.MOBILE || '';
assert(['','webkit','chromium'].includes(mobile));
const wk = mobile === 'webkit';
const engine = require('playwright')[mobile || 'chromium'];
const root = path.resolve(__dirname, '..');
const files = require('../offline-assets.json');
const allowed = new Set([...files, 'offline-worker.js', 'offline-assets.json']);
const types = {js:'application/javascript', html:'text/html; charset=utf-8', css:'text/css',
 json:'application/json', webp:'image/webp', png:'image/png', svg:'image/svg+xml'};
const current = fs.readFileSync(path.join(root,'offline-worker.js'),'utf8').match(/life-offline-([\d.]+)/)[1];
let version = current, offline = false, failFile = '';
const server = http.createServer((req,res) => {
 if (offline) return req.socket.destroy();
 const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice('/game/'.length)) || 'index.html';
 if (!allowed.has(name) || name === failFile) { res.writeHead(404); res.end(); return; }
 let data = fs.readFileSync(path.join(root,name));
 if (name === 'offline-worker.js' || name === 'launch414-data.js')
  data = data.toString().replace(current,version);
 res.writeHead(200,{'Content-Type':types[path.extname(name).slice(1)] || 'application/octet-stream',
  'Cache-Control':'no-store'});
 res.end(data);
});

async function test(ctx) {
 const url = 'http://127.0.0.1:'+server.address().port+'/game/';
 const page = await ctx.newPage(), errors = [];
 ctx.on('console', m=> { if (m.text().includes('Offline download:')) console.log(m.text()); });
 page.on('pageerror', e => errors.push(e.message));
 page.on('requestfailed', r => { if (r.url().startsWith(url)) errors.push(r.url()); });
 async function load(label, expected) {
  const t = Date.now();
  // WebKit Playwright прерывает навигацию при setOffline ещё до воркера.
  // Сервер в обоих случаях рвёт соединение и никогда не отдаёт HTTP-кэш.
  if (!wk) await ctx.setOffline(offline);
  const response = await page.goto(url,{waitUntil:'load',timeout:180000});
  if (offline) {
   if (wk) assert(await page.evaluate(() => !!navigator.serviceWorker.controller));
   else assert(response.fromServiceWorker());
  }
  if (mobile) assert(await page.evaluate(() => innerWidth === 390 && document.documentElement.scrollWidth <= innerWidth));
  const state = await page.evaluate(() => [typeof start, !!document.querySelector('#country'), build414.cache]);
  assert.deepEqual(state,['function',true,expected]);
  assert.deepEqual(errors,[]);
  console.log(label, Date.now()-t,'мс',expected);
 }
 async function prepare(success) {
  const message = await page.evaluate(async () => {
   const original = toast;
   let last;
   toast = text => { last = text; };
   try { await prepareOffline122(); return last; }
   finally { toast = original; }
  });
  if (success && !message?.startsWith("Игра готова")) console.log(await page.evaluate(async()=>[await navigator.storage?.estimate?.(),await caches.keys()]));
  assert.equal(message === 'Игра готова к запуску без интернета.', success, String(message));
  const ready = await page.evaluate(async () => {
   const names = (await caches.keys()).filter(k=>k.startsWith('life-offline-'));
   return (await Promise.all(names.map(async k => await caches.match('./offline-ready',{cacheName:k}) ? k : null))).filter(Boolean);
  });
  assert.deepEqual(ready,['life-offline-'+(success ? version : current)]);
 }
 await load('Первый запуск',current);
 await prepare(true);
 await load('Повторный запуск',current);
 offline = true;
 await load('Без сети',current);
 // Проверяем декодирование всех вариантов досье и иконок при отключённой сети.
 const count = await page.evaluate(async () => {
  const paths = countriesOf('dossierArt').flatMap(cc =>
   ['modest','affluent'].map(t => 'dossier-art114/'+cc+'-'+t+'.webp'));
  paths.push('dossier-art114/ma-affluent-2.webp','dossier-art114/mx-modest-2.webp');
  const icons = document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]');
  for (const link of icons) paths.push(link.href);
  for (const path of paths) {
   const img = new Image(); img.src = path; await img.decode();
   if (!img.naturalWidth) throw new Error(path);
  }
  return paths.length;
 });
 assert.equal(count,files.filter(f=>f.startsWith('dossier-art114/')).length+3);
 console.log('Картинки и значки без сети',count);
 const image = files.find(f=>f.endsWith('.webp'));
 assert(image);
 assert(await page.evaluate(async f => {
  const img = new Image(); img.src = f+'?v=123'; await img.decode(); return img.naturalWidth>0;
 },image));
 offline = false;
 version = current.replace(/\d+$/, n => String(Number(n)+1));
 await load('Новая версия онлайн',version);
 failFile = 'launch414-data.js';
 await prepare(false);
 offline = true;
 await load('После обрыва установки',current);
 failFile = '';
 offline = false;
 await load('Повтор обновления',version);
 await prepare(true);
 offline = true;
 await load('После обновления без сети',version);
 if (mobile) {
  await page.waitForFunction(() => store304.booted);
  await page.selectOption('#country','ng');
  await page.selectOption('#startAge','18');
  await page.locator('button[onclick="start()"]').tap();
  await page.waitForFunction(() => s?.country === 'ng');
  await page.evaluate(() => {
   if (startupNotice180()) finishStartup180(false);
   if (tutorialActive180()) endTutorial180('skipped');
   if (document.querySelector('#modal').open) closeModal();
   s.clock.running = false;
  });
  for (const [width,height] of [[320,568],[390,844],[844,390]]) {
   await page.setViewportSize({width,height});
   await page.waitForFunction(w => innerWidth === w,width);
   await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
   assert.deepEqual(await page.evaluate(() => [document.documentElement.scrollWidth,s.country,s.age]),[width,'ng',18]);
   console.log(mobile, width, height, 'Нигерия, 18 лет, без прокрутки по горизонтали');
  }
  assert.deepEqual(errors,[]);
 }

}
server.listen(0,'127.0.0.1',async () => {
 let ctx;
 // Для двух полных копий игры нужен дисковый профиль. Пустая строка — временный профиль Playwright.
 try {
  const opts = mobile ? {viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2} : {};
  if (wk) opts.executablePath = engine.executablePath();
  else if (process.env.CHROMIUM) opts.executablePath = process.env.CHROMIUM;
  ctx = await engine.launchPersistentContext('',opts);
  await test(ctx);
 }
 catch(e) { console.error(e); process.exitCode = 1; }
 finally { if(ctx) await ctx.close(); server.close(); }
});
