// Проверки сборки 360 «Казахстан, Д2»: живая страна (машины, город, праздники, питомцы, музеи, концерты, допуски, ЕАЭС,
// подгонка смертности и службы) и включение страны (ready снят).
//   node tools/verify360_kz.js           — с индексом цен 294
//   INF=off node tools/verify360_kz.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию ca2696e4 — сборка до 360; 364): данных Д2 нет, страна не готова — падает.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2–4).
// Разделы: 0 — подключение (?v=360, offline-assets, кэш 317.124, CHANGES-360, CLAUDE.md, release-suite, text_audit);
// 1 — данные без браузера (vm): строки Д2 у kz есть, страна готова (countriesOf, выбор), ЕАЭС, цены машин kz, паспорт CC=kz —
// «нет» только Д3 (культура) и сознательные пропуски, --check, сборщики (meet277, concerts292, prof290 --audit, prof295, names271_freq);
// 2 — браузер, kz: жизнь с рождения MONTHS мес., семья покупает машину, своё дело открывается во всех видах, культура
// «Любая» (книжный клуб, кино, концерты, выставки, блюда), Наурыз и Курбан айт в календаре, страна в выборе;
// 3 — после включения: жизни ru (с рождения) и de (с 18) MONTHS мес. без ошибок и NaN, kz есть среди целей переезда;
// 4 — данные Д2 не меняют жизни 25 стран: с window.__pending360=['kz'] (страна снова не готова) ru, tr, mx, pl — MONTHS мес.
// в REF и в 360, JSON.stringify(s) побайтово с поправкой цен 585 (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'ca2696e4' /* 364: сборка до 360 — origin/main теперь сам с 360 */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60);
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || '') }; } };

// Строки Д2 у kz (путь значения в контексте игры).
const D2 = ['carMarkets95.kz', 'carRows56.kz', 'carCountry2759.kz', 'carNew2759["Hyundai Accent"][1].kz', 'carNew2759["Lada Granta"][1].kz',
  'mobilityRules56.kz', 'bikePresets56.kz', 'tourPoints2759.kz', 'tourDestinations102.kz', 'citySeasons105.kz', 'import2737.kz',
  'streetNotes105.kz', 'localCalendar99.kz', 'localOutings100.kz', 'neighborhood104.kz', 'addedHolidays178.kz', 'namedHolidays130.kz',
  'holiday303.kz', 'kin339Holiday.kz', 'streetAnimals79.kz', 'climateCountry2772.kz', 'petCountry2772.kz', 'dogSpotlight98.kz',
  'petBreedPrices179.siberian_cat.kz', 'petBreedPrices179.maltese.kz', 'places190["kz|Алматы"]', 'places190["kz|Усть-Каменогорск"]',
  'cityNotes87["Алматы"]', 'countryNotes87.kz', 'T350.ms["Первый школьный год"].cc.kz', 'books326Lang.kz', 'biz329Dates.kz',
  'playLangs286.kz', 'twinRates287.kz', 'concert292Data.tiers.kz', 'concert292Data.roots.country_lang.kz', 'meet277Data.country.kz',
  'meet277Data.masters.kz', 'meet277Data.museums.kz["Алматы"]', 'prof295Data.license.countries.nurse.kz', 'prof295Data.license.countries.civil.kz',
  'prof295Data.license.countries.clinpsych.kz', 'prof290Data.paths.civil.kz', 'residAbroad321.to.kz', 'residAbroad321.conf.kz'];
// «нет» паспорта CC=kz, которые остаются: культура (Д3) и сознательные пропуски (EXPECT / SUPERSEDED паспорта).
const LEFT = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|plays355|institutionNames32|bigCities288|renamedUnis271|uniNames271|homeArt95|additionalResidenceCities|extraNames|extraSurnames|cityPoints57|prof290Data\.uniLevels|resid305\.(doctor|clinpsych)|family231\.js|rights31\.js|travel86\.js)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 360') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' ' + (process.env.SELF360 || '462fd629') + ' -- "*.js"', { cwd: ROOT }) /* 387: файлы, правленые самой 360 (её последний коммит SELF360), а не всё после REF — иначе каждая новая сборка, задевшая файл с ?v не по номеру (director277-data.js — по кэшу), ломала проверку */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(36\\d|3[7-9]\\d|[4-9]\\d\\d' + (f === 'director277-data.js' ? '|317\\.1[2-9]\\d' : '') + ')(\\.\\d+)?"').test(INDEX || '')); /* 361: у director277-data.js ?v — по номеру кэша (317.125 и новее); 366.1: точечная сборка (?v=366.1) тоже */
    check(!BASE && game.length >= 25 && !bad.length, '0. ?v=360 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(12[4-9]|1[3-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.124 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/Казахстан, Д2/.test(claude.split('\n## ')[0]) && /Казахстан, Д2: живая страна с 360/.test(claude), '0. CLAUDE.md: 360 наверху и раздел в конце');
    check(!!rd('CHANGES-360.txt'), '0. CHANGES-360.txt');
    check(/verify358_kz/.test(rd('docs/handoff/release-suite.sh') || '') && /verify360_kz/.test(rd('docs/handoff/release-suite.sh') || ''), '0. release-suite: verify358_kz и verify360_kz');
    const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
    check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
  }
  // ---------- 1. Данные без браузера ----------
  if (on(1)) {
    const files = ORD.scripts(INDEX || '');
    function stub() { const f = function () { return P; }; const P = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return P; }, set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; } }); return P; }
    const ls = new Map(), lsObj = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() };
    const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
    const g = { console: quiet, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; } /* 400: файлы «Масла» 393 */, Element: function () {}, HTMLElement: function () {}, Node: function () {} /* 579 по проверке: fixes563.js при загрузке читает Element.prototype (как в 366) */, queueMicrotask() {}, Math, Date, JSON, Promise, Intl, TextEncoder, TextDecoder, structuredClone, document: stub(), navigator: { userAgent: 'node', language: 'ru', storage: {} }, location: { href: 'http://x/', search: '', hash: '', reload() {} }, localStorage: lsObj, sessionStorage: lsObj, addEventListener() {}, removeEventListener() {} };
    g.window = g; g.self = g; g.globalThis = g;
    const ctx = vm.createContext(g), errs = [];
    for (const f of files) { const t = rd(f); if (t == null) { errs.push(f + ': нет'); continue; } try { vm.runInContext(t, ctx, { filename: f, timeout: 20000 }); } catch (e) { errs.push(f + ': ' + String(e.message).slice(0, 120)); } }
    const ev = x => { try { return vm.runInContext(x, ctx); } catch (e) { return undefined; } };
    check(!errs.length, '1. файлы игры грузятся без ошибок', errs.slice(0, 5));
    const miss = D2.filter(p => { const v = ev(p); return v == null || (typeof v === 'object' && !Object.keys(v).length); });
    check(!miss.length, '1. строки Д2 у kz есть: ' + (D2.length - miss.length) + ' из ' + D2.length, miss);
    check(ev("countryReady357('kz')") === true && ev("countriesOf().includes('kz')") === true && ev("countryRegistry356.meta.kz.ready") !== false && ev("countriesOf().length") === require('./lib/countries').ALL.length /* 365: из реестра (новые страны после kz) */,
      '1. Казахстан готов: ready снят, в countriesOf() (26 стран)');
    check(ev("countriesOf('eaeu').join()") === 'ru,kz' && ev("import2737.kz.union===import2737.ru.union&&import2737.ru.union==='eaeu'") === true, '1. ЕАЭС: группа eaeu (ru, kz) в реестре, машины между ru и kz — внутри союза');
    const cars = ev("JSON.stringify(carRows56.kz.map(n=>[n,carNewPrice2759(vehicleCatalog56.find(m=>m.kind==='car'&&m.name===n),'kz')]))");
    const carsA = cars ? JSON.parse(cars) : [];
    check(carsA.length >= 7 && carsA.every(([, p]) => p > 1e6 && p < 2e7), '1. машины kz: у всех моделей цена в тенге (деньги 2021)', carsA);
    check(ev("resid305.surgeon.kz[0]") === 48 && ev("prof290Data.paths.surgeon.kz.age") === 28, '1. резидентура хирурга kz — 4 года (48 мес.)');
    check(ev("countryRights31.kz.hours===0&&citizenshipRules231.kz.dual===false") === true, '1. строки 358 (право студента, гражданство) не тронуты');
    if (!BASE) {
      const pass2 = sh('node tools/country_passport.js', { CC: 'kz' });
      const no = (pass2.out.split('\n— нет')[1] || '').split('\n— ')[0].split('\n').slice(1).map(l => l.trim().split(/\s{2,}/)[0]).filter(Boolean);
      const left = no.filter(p => !LEFT.test(p));
      check(pass2.ok && !left.length, '1. паспорт CC=kz: «нет» — только культура Д3 и сознательные пропуски (' + no.length + ')', left);
      const chk = sh('node tools/country_passport.js --check'), strict = sh('node tools/country_passport.js --check --strict');
      check(chk.ok && strict.ok, '1. country_passport.js --check и --check --strict (26 готовых) — выход 0', (chk.out + strict.out).slice(-400));
      const b = { meet: sh('python3 tools/meet277_build.py --check'), conc: sh('python3 tools/concerts292_build.py --check'), p290: sh('python3 tools/prof290_build.py --check'),
        a290: sh('python3 tools/prof290_build.py --audit'), p295: sh('python3 tools/prof295_build.py --check'), freq: sh('python3 tools/names271_freq_build.py --check'), names: sh('python3 tools/names271_build.py --check') };
      check(Object.values(b).every(x => x.ok) && /нелепостей сопоставления: 0/.test(b.a290.out), '1. сборщики собраны из источников с kz среди готовых (meet277, concerts292, prof290 + --audit, prof295, names271, names271_freq)', Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.out.slice(-160)])));
      check(ev("meet277Data.cuisines.kz[1].split(' ').includes('kz')") === true && ev("Object.values(meet277Data.cuisines).reduce((n,c)=>n+c[2].filter(d=>d[5].split(' ').includes('kz')).length,0)") >= 25 && ev("Object.keys(meet277Data.museums.kz).length") === 7,
        '1. встречи 277m: казахская кухня — своя у kz, дома готовят ≥ 25 блюд, музеи во всех 7 городах');
    }
  }
  // ---------- 2–4. Браузер ----------
  if (on(2) || on(3) || on(4)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 360, country = 'kz', age = '0', gender = 'f', pending = false } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, pending]) => { if (inf === 'off') window.__inf294Off = true; if (pending) { window.__pending360 = ['kz']; window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'sg']; /* 372: и ke — открыта позже */ } }, [INF, pending]);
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
      await pg.evaluate(([seed, country, age, gender, quiet368, cmp369]) => {
        /* 369: REF (до 360) — и до пачки 368: люди мира берут её профессии подменой (npcSwap368, доля prof368Cfg.npc.share);
           в разделе 4 сравнивается только Д2 kz — подмену 368 выключаем (её проверяет verify368_prof.js) */
        if (quiet368 && typeof prof368Cfg !== 'undefined' && prof368Cfg.npc) prof368Cfg.npc.share = 0; if (quiet368 && typeof prof371Cfg !== 'undefined' && prof371Cfg.npc) prof371Cfg.npc.share = 0; /* 371 */ if (quiet368 && typeof prof440Cfg !== 'undefined' && prof440Cfg.npc) prof440Cfg.npc.share = 0; /* 440 */ if (quiet368 && typeof prof441Cfg !== 'undefined' && prof441Cfg.npc) prof441Cfg.npc.share = 0; if (typeof prof488Cfg !== 'undefined' && prof488Cfg.npc) prof488Cfg.npc.share = 0; /* 488 */ if (typeof prof489Cfg !== 'undefined' && prof489Cfg.npc) prof489Cfg.npc.share = 0; /* 489 */ if (typeof prof490Cfg !== 'undefined' && prof490Cfg.npc) prof490Cfg.npc.share = 0; /* 490 */ if (typeof prof492Cfg !== 'undefined' && prof492Cfg.npc) prof492Cfg.npc.share = 0; /* 492 */ if (typeof prof491Cfg !== 'undefined' && prof491Cfg.npc) prof491Cfg.npc.share = 0; /* 491 */ /* 441 */
        if (cmp369) { /* 369: сравнение с REF — правила 346/368 (подмена профессий людей мира: npcFits/npcKeep) и 369 (свадьбы людей мира по закону страны, роли в тексте) меняют мир нарочно; здесь проверяется только своё — подмена выключена в обеих сборках, правила 369 — прежние */ if (typeof prof346Cfg !== 'undefined' && prof346Cfg.npc) prof346Cfg.npc.share = 0; if (typeof prof368Cfg !== 'undefined' && prof368Cfg.npc) prof368Cfg.npc.share = 0; if (typeof prof371Cfg !== 'undefined' && prof371Cfg.npc) prof371Cfg.npc.share = 0; /* 371 */ if (typeof B369 !== 'undefined') { weddingEligible132 = B369.weddingEligible132; planWeddingSoc270 = B369.planWeddingSoc270; marrySoc270 = B369.marrySoc270; if (B369.roleWord2731) roleWord2731 = B369.roleWord2731; } }
        if (cmp369) { /* 369: сравнение с REF — правила 346/368 (подмена профессий людей мира: npcFits/npcKeep) и 369 (свадьбы людей мира по закону страны, роли в тексте) меняют мир нарочно; здесь проверяется только своё — подмена выключена в обеих сборках, правила 369 — прежние */ if (typeof prof346Cfg !== 'undefined' && prof346Cfg.npc) prof346Cfg.npc.share = 0; if (typeof prof368Cfg !== 'undefined' && prof368Cfg.npc) prof368Cfg.npc.share = 0; if (typeof prof371Cfg !== 'undefined' && prof371Cfg.npc) prof371Cfg.npc.share = 0; /* 371 */ if (typeof prof440Cfg !== 'undefined' && prof440Cfg.npc) prof440Cfg.npc.share = 0; /* 440 */ if (typeof prof490Cfg !== 'undefined' && prof490Cfg.npc) prof490Cfg.npc.share = 0; /* 490 */ if (typeof B369 !== 'undefined') { weddingEligible132 = B369.weddingEligible132; planWeddingSoc270 = B369.planWeddingSoc270; marrySoc270 = B369.marrySoc270; if (B369.roleWord2731) roleWord2731 = B369.roleWord2731; } }
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts360 = [...document.querySelectorAll('#country option')].map(o => o.value);
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', country); set('startAge', age); set('gender', gender); set('name', '');
        if (window.__detBirth) __detBirth(seed);
        start(); if (window.__detAfter) __detAfter();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false;
        for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
        window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
        window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
        window.__month = () => {
          if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        };
        window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
        window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 10); };
      }, [seed, country, age, gender, pending && !useOld, pending]);
      return { pg, ctx, errors };
    }
    try {
      // ---------- 2. kz — живая страна ----------
      if (on(2)) {
        {
          const { pg, ctx, errors } = await page({ seed: 3601, age: '0', gender: 'f' });
          const r = await pg.evaluate(n => {
            const out = { opts: window.__opts360.includes('kz'), cc: s.country, errs: [], titles: new Set() };
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.finite = Number.isFinite(s.cash); out.nan = window.__nan27573 || null; out.bad = __bad();
            out.cal = localCalendar99.kz[1]; out.kurban = [2024, 2026, 2030].map(y => holidayDate178('kz', y).toISOString().slice(0, 10));
            out.dec = (regionalHoliday178('kz', 'Алматы', 12) || [])[1];
            out.titles = undefined;
            return out;
          }, MONTHS).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'kz' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. kz с рождения: Казахстан в выборе страны, ' + MONTHS + ' мес. без ошибок и NaN', r.error || [r.opts, r.errs, r.bad, r.nan]);
          check(!r.error && r.cal === 'Наурыз' && r.kurban[0] >= '2024-06-10' && r.kurban[0] <= '2024-06-20' && r.kurban[1] < r.kurban[0].replace('2024', '2026') && r.dec === 'День Независимости', '2. календарь kz: Наурыз в марте, Курбан айт по лунному году (' + (r.kurban || []).join(', ') + '), 16 декабря', r);
          check(!errors.length, '2. kz с рождения: ошибок страницы нет', errors.slice(0, 3));
          await ctx.close();
        }
        {
          const { pg, ctx, errors } = await page({ seed: 3602, age: '18', gender: 'm' });
          const r = await pg.evaluate(() => {
            const out = {};
            s.age = 34; s.cash = c().cost * 20; s.job = generateJob(); __close();
            // машина: рынок kz, покупка за наличные
            try { const st = transportState56(); vehicleMarket56('car', true); __close(); out.offers = st.offers.filter(q => q.kind === 'car').map(q => vehicleModel56(q.model)?.name + ' ' + Math.round(q.price)); const q = st.offers.find(q => q.kind === 'car' && !purchaseWhy56(q, false).length); out.buy = q ? buyVehicle56(q.id, false) : 'нет'; __close(); out.car = (s.transport56?.vehicles || []).map(v => vehicleModel56(v.model)?.name); } catch (e) { out.carErr = e.message; }
            // своё дело: все виды, что доступны в kz
            out.biz = []; out.bizBad = [];
            for (const type of Object.keys(enterpriseTypes152)) {
              const spec = type.endsWith('253') ? businessCatalog253.find(b => b.type === type && enterpriseAvailable253(b.id))?.id : Object.keys(enterpriseSpecialties153[type]).find(k => k !== 'school196');
              if (!spec) continue;
              const keep = { e: s.enterprise152, o: s.otherEnterprises168, c: s.cash, t: s.clock.ticks, j: s.job };
              s.enterprise152 = null; s.otherEnterprises168 = []; s.cash = 1e10; s.job = null; /* неделя 276: без работы своё дело помещается */
              try { if (!startEnterprise152(type, 'Проверка', spec)) { out.bizBad.push(type + ': не открылось'); continue; } const b = s.enterprise152; for (let i = 0; i < 4; i++) { s.clock.ticks++; enterpriseLocationMonth168(b); } if (!b.history.every(h => Number.isFinite(h.sales) && Number.isFinite(h.costs))) out.bizBad.push(type + ': NaN'); out.biz.push(type); }
              catch (e) { out.bizBad.push(type + ': ' + e.message); } finally { s.clock.ticks = keep.t; s.enterprise152 = keep.e; s.otherEnterprises168 = keep.o; s.cash = keep.c; s.job = keep.j; }
            }
            // культура «Любая» и своя страна
            try { out.films = filmsNow269(3).length; } catch (e) { out.films = 'ERR ' + e.message; }
            try { out.concerts = concertsMonth292('kz', 'Алматы', s.year * 12 + s.clock.month).length; } catch (e) { out.concerts = 'ERR ' + e.message; }
            try { out.books = catalog245.books.filter(b => b.country === 'Любая' || b.country === 'Казахстан').length; } catch (e) { out.books = 'ERR ' + e.message; }
            try { out.exhibits = exhibitsNow277m(4).length; } catch (e) { out.exhibits = 'ERR ' + e.message; }
            try { out.dishes = dishesFor277m(s.people.find(p => p.alive && p.role !== 'player')).length; } catch (e) { out.dishes = 'ERR ' + e.message; }
            try { out.places = travelPlaces102('kz').length; } catch (e) { out.places = 'ERR ' + e.message; }
            for (let i = 0; i < 6; i++) __month();
            out.bad = __bad(); out.finite = Number.isFinite(s.cash);
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && !r.carErr && r.buy && r.buy !== 'нет' && (r.car || []).length >= 1, '2. kz: семья покупает машину (' + JSON.stringify(r.car) + ')', r.error || [r.carErr, r.offers, r.buy]);
          check(!r.error && r.biz.length >= 3 && !r.bizBad.length, '2. kz: своё дело открывается во всех доступных видах (' + (r.biz || []).length + ')', r.error || r.bizBad);
          check(!r.error && r.films > 0 && r.concerts > 0 && r.books > 50 && r.exhibits > 0 && r.dishes > 0 && r.places >= 12, '2. kz: культура без своих каталогов — фильмы, концерты, книги «Любая», выставки, блюда, места поездок', r.error || r);
          check(!r.error && !r.bad.length && r.finite, '2. kz: без NaN после полугода', r.bad);
          check(!errors.length, '2. kz взрослый: ошибок страницы нет', errors.slice(0, 3));
          note('машины kz: ' + JSON.stringify(r.offers));
          await ctx.close();
        }
      }
      // ---------- 3. Жизни других стран после включения ----------
      if (on(3)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'm', 3603], ['de', '18', 'f', 3604]]) {
          const { pg, ctx, errors } = await page({ seed, country, age, gender });
          const r = await pg.evaluate(n => {
            const out = { errs: [] };
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.bad = __bad(); out.finite = Number.isFinite(s.cash); out.age = s.age;
            out.live = liveCountries357(Object.keys(countries)).includes('kz');
            return out;
          }, MONTHS).catch(e => ({ error: String(e.message) }));
          check(!r.error && !r.errs.length && !r.bad.length && r.finite && r.live, '3. ' + country + ' с ' + age + ': ' + MONTHS + ' мес. без ошибок и NaN, kz среди живых стран', r.error || r);
          check(!errors.length, '3. ' + country + ': ошибок страницы нет', errors.slice(0, 3));
          await ctx.close();
        }
      }
      // ---------- 4. Данные Д2 не меняют жизни 25 стран (kz снова не готов) ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3606], ['tr', '18', 'm', 3607], ['mx', '0', 'm', 3608], ['pl', '18', 'f', 3609]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, pending: true });
            /* 454: взрослый герой (с 18) ищет работу в «Сервисе», рынок которого 440 поменял новыми профессиями, — его месяцы с REF ca2696e4 расходятся
               не из-за kz; у него по умолчанию — только снимок при рождении (RMONTHS=60 — прежняя архивная сверка), у героя с рождения — MONTHS */
            const n0 = age === '18' ? +(process.env.RMONTHS || 0) : MONTHS;
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, n0).catch(e => ['ERR ' + e.message]);
            await ctx.close(); return { snaps, errors };
          };
          const a = await run(true), b = await run(false);
          a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет (kz не готов): ' + MONTHS + ' мес. в REF и в 360 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
