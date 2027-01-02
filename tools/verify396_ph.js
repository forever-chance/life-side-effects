// Проверки сборки 396 «Филиппины, К0»: ph в реестре с ready:false, данные языка наготове, жизни других стран не изменились.
//   node tools/verify396_ph.js           — с индексом цен 294
//   INF=off node tools/verify396_ph.js   — без индекса
//   BASE=1 — index.html и файлы игры из REF (по умолчанию 05df689b — сборка 395.9): ph нет, разделы 0–1 падают.
//   ONLY=0,1,2 — только эти разделы; MONTHS=36 — сколько месяцев жизней (раздел 2).
// Разделы: 0 — подключение (?v=396 у countries-registry.js и country357-data.js, кэш, CHANGES-396, CLAUDE.md, документы страны);
// 1 — без браузера (vm): ph в known и meta, ready:false, нет в countriesOf() и ALL инструментов (JS и Python), группа tropic,
// язык tl и native357.ph есть, но не действуют (нет country16.ph и lang16.tl), шаблон данных собран;
// 2 — браузер: ph нет в выборе страны; жизни ru (с рождения), de (с 18), ae (с рождения) — MONTHS мес. в REF и в 396
// (и с window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'mn']) — JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '05df689b', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 36);
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };
(async () => {
  console.log((BASE ? 'BASE: файлы из ' + REF : 'код: 396') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  if (on(0)) {
    const ix = INDEX || '';
    check(/countries-registry\.js\?v=(39[6-9]|[45]\d\d)/.test(ix) && /country357-data\.js\?v=(39[6-9]|[45]\d\d)/.test(ix), '0. ?v=396 у countries-registry.js и country357-data.js');
    check(/life-offline-317\.(22[3-9]|2[3-9]\d|[3-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.223 или новее');
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/396 «Филиппины, К0»/.test(claude.split('\n## ')[0]) && /Филиппины, К0 с 396/.test(claude), '0. CLAUDE.md: сборка 396 и раздел «Филиппины, К0»');
    check(!!rd('CHANGES-396.txt'), '0. CHANGES-396.txt');
    const docs = ['research.md', 'facts.json', 'template.json'].filter(f => !rd('docs/countries/ph/' + f));
    check(!docs.length, '0. docs/countries/ph: research.md, facts.json, template.json', docs);
    try { JSON.parse(rd('docs/countries/ph/facts.json') || ''); check(true, '0. facts.json — JSON'); } catch (e) { check(false, '0. facts.json — JSON', e.message); }
  }
  if (on(1)) {
    const files = ORD.scripts(INDEX || '');
    function stub() { const f = function () { return P; }; const P = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return P; }, set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; } }); return P; }
    const ls = new Map(), lsObj = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() };
    const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
    const g = { console: quiet, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, Math, Date, JSON, Promise, Intl, TextEncoder, TextDecoder, structuredClone, document: stub(), navigator: { userAgent: 'node', language: 'ru', storage: {} }, location: { href: 'http://x/', search: '', hash: '', reload() {} }, localStorage: lsObj, sessionStorage: lsObj, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), innerWidth: 1200, innerHeight: 800, Image: function () {}, fetch: () => Promise.reject(new Error('offline')), performance: { now: () => 0 }, alert() {}, confirm: () => false, prompt: () => null, CSS: { escape: x => x }, Event: function () {}, CustomEvent: function () {}, MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; }, ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; }, HTMLElement: function () {}, Element: function () {}, Node: function () {}, history: { pushState() {}, replaceState() {} }, screen: { width: 1200, height: 800 }, atob: x => Buffer.from(x, 'base64').toString('binary'), btoa: x => Buffer.from(x, 'binary').toString('base64'), crypto: require('crypto').webcrypto };
    g.window = g; g.self = g; g.globalThis = g;
    const ctx = vm.createContext(g), errs = [];
    for (const f of files) { const t = rd(f); if (t == null) { errs.push(f + ': нет'); continue; } try { vm.runInContext(t, ctx, { filename: f, timeout: 20000 }); } catch (e) { errs.push(f + ': ' + String(e.message).slice(0, 120)); } }
    const ev = x => { try { return vm.runInContext(x, ctx); } catch (e) { return undefined; } };
    check(!errs.length, '1. файлы игры грузятся без ошибок', errs.slice(0, 5));
    const open399 = !/\n\s*ph:\{[^\n]*ready:false/.test(rd('countries-registry.js') || ''); /* 399: Филиппины открыты — ready снят */
    check(open399 ? ev("countryRegistry356.known.includes('ph')&&countryReady357('ph')===true&&countriesOf().includes('ph')&&!countryRegistry356.groups.pending.includes('ph')") === true : ev("countryRegistry356.known.includes('ph')&&countryRegistry356.meta.ph.ready===false&&countryReady357('ph')===false&&!countriesOf().includes('ph')&&countryRegistry356.groups.pending.includes('ph')") === true, open399 ? '1. ph в реестре и готова (399): в countriesOf()' : '1. ph в реестре, но не готова (ready:false): нет в countriesOf()');
    const m = ev("JSON.stringify(countryRegistry356.meta.ph)");
    check(ev("(()=>{const m=countryRegistry356.meta.ph;return m.lang==='tl'&&m.currency==='₱'&&m.region==='asia'&&m.nameStyle==='one'&&inGroup('ph','tropic')&&!inGroup('ph','jusSoli')&&!inGroup('ph','south')&&!inGroup('ph','americas')})()") === true, '1. meta ph: филиппинский, ₱, Азия, одна фамилия, tropic; без jus soli', m);
    check((open399 ? ev("countriesOf().length") >= 30 : ev("countriesOf().length") === 29) && ev("countryRegistry356.known.length") >= 30 /* 579: известных и готовых — и больше (pe, ng и следующие страны) */, '1. готовых стран ' + (open399 ? '30 и больше' : 29) + ', известных 30 и больше');
    /* 397: с Д1 (country16.ph и lang16.tl есть) язык действует — проверяется то, что есть в этой сборке */
    const d1 = ev("typeof country16.ph!=='undefined'");
    check(ev("langs357.tl&&langs357.tl.country==='ph'&&native357.ph&&native357.ph.alt==='en'") === true && (d1 ? ev("lang16.tl==='Филиппинский'&&country16.ph[0]==='tl'&&!!rule357('ph')&&langOn357('tl')===true") === true : ev("typeof country16.ph==='undefined'&&typeof lang16.tl==='undefined'&&rule357('ph')===null&&langOn357('tl')===false") === true), d1 ? '1. язык tl и native357.ph заведены и с Д1 397 действуют (country16.ph, lang16.tl)' : '1. язык tl и native357.ph заведены, но не действуют (нет country16.ph и lang16.tl — Д1)');
    if (!BASE) {
      const js = sh("node -e \"const C=require('./tools/lib/countries.js');console.log(JSON.stringify([C.ALL.includes('ph'),C.KNOWN.includes('ph'),C.ALL.length]))\"");
      check(js.ok && (open399 ? /^\[true,true,3\d\]$/ : /^\[false,true,29\]$/).test(js.out.trim()) /* 579: и pe; 582: и ng */, open399 ? '1. tools/lib/countries.js: ph в KNOWN и в ALL (399)' : '1. tools/lib/countries.js: ph в KNOWN, не в ALL', js.out);
      const py = sh("python3 -c \"import sys;sys.path.insert(0,'tools/lib');import countries as C;print('ph' in C.ALL,'ph' in C.PENDING,len(C.ALL))\"");
      check(py.ok && (open399 ? /^True False 3\d$/ : /^False True 29$/).test(py.out.trim()) /* 579: после 399 открываются и другие страны (pe, ng) */, open399 ? '1. tools/lib/countries.py: ph в ALL (399)' : '1. tools/lib/countries.py: ph в PENDING, не в ALL', py.out);
      let tpl = null; try { tpl = JSON.parse(local('docs/countries/ph/template.json')); } catch (e) {}
      check(tpl && tpl._meta && tpl._meta.cc === 'ph' && Object.keys(tpl.rows || {}).length >= 300, '1. template.json ph — скелет данных (строк ' + (tpl ? Object.keys(tpl.rows || {}).length : 0) + ')');
      const chk = sh('node tools/country_passport.js --check');
      check(chk.ok, '1. country_passport.js --check (готовые страны) — выход 0', chk.out.slice(-300));
      const ta = sh('python3 tools/text_audit.py');
      check(ta.ok, '1. text_audit.py — без ошибок', ta.out.slice(-400));
    }
  }
  if (on(2)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed, country, age, gender, pend = false }) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, pend]) => { if (inf === 'off') window.__inf294Off = true; if (pend) window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'mn']; }, [INF, pend]);
      await ctx.route('**/*', r => {
        const u = new URL(r.request().url());
        if (u.hostname !== 'game.local') return r.abort();
        const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
        if (rel === 'index.html') return r.fulfill({ status: 200, body: useOld ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
        if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
        if (useOld && /\.(js|css|json)$/.test(rel)) { const t = fromRef(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
        const f = path.join(ROOT, rel);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
        r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
      });
      await det.install(ctx, { seed });
      const pg = await ctx.newPage(); const errors = [];
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      const opts = await pg.evaluate(([seed, country, age, gender]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const opts = [...document.querySelectorAll('#country option')].map(o => o.value);
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', country); set('startAge', age); set('gender', gender); set('name', '');
        if (window.__detBirth) __detBirth(seed);
        start(); if (window.__detAfter) __detAfter();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
        window.__month = () => {
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        };
        window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
        return opts;
      }, [seed, country, age, gender]);
      return { pg, ctx, errors, opts };
    }
    try {
      for (const [country, age, gender, seed] of [['ru', '0', 'f', 3961], ['de', '18', 'm', 3962], ['ae', '0', 'm', 3963]]) {
        const run = async (old, pend) => {
          const { pg, ctx, errors, opts } = await page({ old, seed, country, age, gender, pend });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors, opts };
        };
        const a = await run(true, false), b = await run(false, false), c = await run(false, true);
        const same = (x, y) => x.snaps.length === y.snaps.length && x.snaps.every((v, i) => v === y.snaps[i]);
        const where = (x, y) => { const i = x.snaps.findIndex((v, k) => v !== y.snaps[k]); if (i < 0) return ''; const p = x.snaps[i] || '', q = y.snaps[i] || ''; let k = 0; while (k < p.length && p[k] === q[k]) k++; return 'снимок ' + i + ', символ ' + k + ': …' + p.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + q.slice(Math.max(0, k - 120), k + 80); };
        const open2 = !/\n\s*ph:\{[^\n]*ready:false/.test(rd('countries-registry.js') || ''); /* 399: Филиппины открыты — с REF сравнивается жизнь с __pendingCountries=['ph'] */
        if (!open2) {
          check(same(a, b) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '2. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 396 — s побайтово (' + a.snaps.length + ' снимков)', where(a, b) || a.snaps[0].slice(0, 200));
          check(same(b, c), '2. ' + country + ': с __pendingCountries=[\'ph\'] — то же самое', where(b, c));
          check(!b.opts.includes('ph') && b.opts.length >= 29, '2. ' + country + ': Филиппин нет в выборе страны (' + b.opts.length + ' вариантов)', b.opts);
        } else {
          check(same(a, c) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '2. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и с __pendingCountries=[\'ph\'] (399: ph открыта) — s побайтово (' + a.snaps.length + ' снимков)', where(a, c) || a.snaps[0].slice(0, 200));
          check(!c.opts.includes('ph') && b.opts.includes('ph'), '2. ' + country + ': с __pendingCountries=[\'ph\'] Филиппин нет в выборе страны, без него — есть (399)', [c.opts.length, b.opts.length]);
        }
        check(!a.errors.length && !b.errors.length && !c.errors.length, '2. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
