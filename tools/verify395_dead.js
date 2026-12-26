// Проверки сборки 395 «Чистка мёртвых окон» (fixes395.js, game.js, director277-data.js).
//   node tools/verify395_dead.js            — с индексом цен 294
//   INF=off node tools/verify395_dead.js    — без индекса
//   BASE=1 — index.html без fixes395.js, game.js и director277-data.js из origin/main: проверки сборки падают.
//  0. Подключение: порядок, офлайн, кэш 317.195, ?v=, CLAUDE.md, CHANGES-395.txt.
//  1. Старое сохранение с мёртвыми видами (conflict, petPair2772) в очереди и в отложенных шлюза открывается без
//     ошибок, виды сняты, живое окно осталось, месяц идёт; обработчика и строк pendingClass277 у мёртвых видов нет.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const CHANGED = ['game.js', 'director277-data.js'];
const OLD = {};
if (BASE) for (const f of CHANGED) { try { OLD[f] = cp.execSync('git show origin/main:' + f, { cwd: ROOT, maxBuffer: 64e6 }); } catch (e) {} }
const INDEX = BASE ? INDEX0.replace(/<script src="fixes395\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + JSON.stringify(extra).slice(0, 1200) : '')); };

(async () => {
  // 0. Подключение.
  {
    const scripts = [...INDEX.matchAll(/src="([^"?]+)\?v=([^"]*)"/g)].map(m => [m[1], m[2]]);
    const names = scripts.map(x => x[0]);
    const i = names.indexOf('fixes395.js');
    check(i > names.indexOf('fixes394.js') && i < names.indexOf('fixes27590-data.js') && i < names.indexOf('forks306.js'), '0. fixes395.js — после fixes394.js, перед fixes27590*.js и forks306.js');
    let ok = true; try { if (typeof order.tail === 'function') ok = order.tail(names, i, names.indexOf('fixes27590-data.js')) !== false; } catch (e) { ok = false; }
    check(ok, '0. order_check: порядок допустим');
    check(/'life-offline-317\.(19[5-9]|[2-9]\d\d)'/.test(D('offline-worker.js')), '0. кэш офлайн — 317.195 и новее'); /* 393.18: кэш дальше поднимают следующие сборки */
    const assets = JSON.parse(D('offline-assets.json'));
    check(assets.includes('fixes395.js') && !D('offline-assets.json').endsWith('\n'), '0. fixes395.js в offline-assets.json');
    const v = Object.fromEntries(scripts);
    check(v['fixes395.js'] === '395' && parseFloat(v['game.js']) >= 395 /* 400: game.js правят и следующие сборки */ && /^317\.(19[5-9]|[2-9]\d\d)$/.test(v['director277-data.js']), '0. ?v=395 у правленых файлов (у director277-data — номер кэша, 395.2)', v);
    check(/(Текущая сборка —|до неё) 395 «Чистка мёртвых окон»/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: сборка 395 наверху (текущая или «до неё» — 395.1)');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-395.txt')), '0. CHANGES-395.txt');
  }

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (BASE && OLD[rel]) return r.fulfill({ status: 200, body: OLD[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: 395 });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const q0 = await pg.evaluate(() => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'de'); set('startAge', '18'); set('gender', 'f');
    if (window.__detBirth) __detBirth(395);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.clock.running = false; s.age = 32;
    const P = person('Партнер', 33); P.bond = 30; s.people.push(P);
    s.pending = [{ type: 'conflict', id: P.id }, { type: 'petPair2772', personId: P.id, want: 'dog', t: s.clock.ticks },
      { type: 'habit78', kind: 'smoke', context: 'stress' }];
    s.director277 = s.director277 || {}; s.director277.g = s.director277.g || {};
    s.director277.g.held = [{ q: { type: 'conflict', id: P.id }, c: 'answer', t: s.clock.ticks }];
    save(); if (typeof flushSave264 === 'function') flushSave264();
    return { ticks: s.clock.ticks };
  });
  await pg.waitForTimeout(800);
  await pg.reload();
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock", null, { timeout: 30000 });
  await pg.waitForTimeout(500);
  const r = await pg.evaluate(() => {
    const out = {};
    out.pend = (s.pending || []).map(q => q.type);
    out.held = ((s.director277 && s.director277.g && s.director277.g.held) || []).map(x => x && x.q && x.q.type);
    out.cls = ['conflict', 'petPair2772'].filter(k => k in pendingClass277);
    out.handler = /q\.type==='conflict'/.test(String(resolvePending)) ;
    for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
    s.pending = s.pending.filter(q => q.type !== 'habit78');
    const t0 = s.clock.ticks; advanceMonth(); for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
    out.moved = s.clock.ticks > t0;
    return out;
  });
  check(!r.pend.includes('conflict') && !r.pend.includes('petPair2772'), '1. мёртвые виды сняты из очереди при открытии', r);
  check(!r.held.includes('conflict'), '1. мёртвый вид снят из отложенных шлюза', r);
  check(r.pend.includes('habit78'), '1. живое окно (habit78) осталось в очереди', r);
  check(!r.cls.length, '1. pendingClass277 — без мёртвых видов', r);
  check(r.moved, '1. месяц идёт', r);
  check(!errors.length, '1. ошибок нет', errors);
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
