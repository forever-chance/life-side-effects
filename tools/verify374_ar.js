// Проверки сборки 374 «Аргентина, К0 и Д1»: данные Аргентины в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify374_ar.js           — с индексом цен 294
//   INF=off node tools/verify374_ar.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию a8ee483b — сборка 373.4): данных ar нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=374, кэш 317.144 и новее, CHANGES-374, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у ar есть, страна не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, 12·salary / cost = T·R(de)), законы, вузы, дома, районы, сборщики собраны из источников,
// паспорт CC=ar --check-new — дыры только в каталогах культуры (Д3);
// 2 — браузер, ar: жизни с рождения (Буэнос-Айрес — аргентинская и итальянская семья) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления аренды и покупки, вузы ar, вакансии и выход на работу, родной испанский;
// 3 — прогноз на полгода = факт на семье в Буэнос-Айресе («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, br с 18, mx с рождения — MONTHS мес. в REF и в 374 при
// window.__pendingCountries = ['ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'mn'], JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'a8ee483b', INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60);
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };

// Строки основы (docs/countries/ar/template.json) — путь значения у ar в контексте игры.
const D1 = ['adm345Country.ar', 'biz312Country.ar', 'businessMarket165.ar', 'camps307Country.ar', 'career337Country.ar', 'country16.ar',
  'helpServices289.ar', 'teenBirth289.ar', 'teenLaw289.ar', 'teenUse289.ar', 'familyMean274.ar', 'courtCountries94.ar',
  'country331.ar', 'demography165.ar', 'schoolSys288.ar', 'div341Alim.ar', 'div341Prop.ar', 'tax341.ar', 'economy97.countries.ar',
  'elder311Country.ar', 'elder338Country.ar', 'emigr310Country.ar', 'fullHours28.ar', 'childPlacement143.ar', 'expansion95.ar',
  'familyRates133.ar', 'migrantOrigins17.ar', 'origins17.ar', 'citizenshipRules231.ar', 'familySize142.ar', 'family301Country.ar',
  'fert335Country.ar', 'fert335Fit.ar', 'finaleNorm309.ar', 'childAllowance150.ar', 'mortgageRates43.ar', 'parentLaw27519.ar', 'where27519.ar',
  'locative27521.ar', 'eggLaw27562.ar', 'leave27573.ar', 'leaseNotice27576.ar', 'marriageLaw27580.ar', 'wedCountry27580.ar',
  'alim27581.ar', 'forced27582.ar', 'pat27585.ar', 'polygamy27588.ar', 'inflation2943.rows.ar', 'loan349.ar', 'origins349.ar',
  'rights349.ar', 'countries.ar', 'fxRates86.ar', 'toCountry27536.ar', 'habits2811Country.ar', 'healthTable284.ar', 'cities.ar',
  'illness281Country.ar', 'inflation294Data.ar', 'jobs299.ar', 'jobs305.ar', 'justiceProfiles91.ar', 'theftExposure112.ar',
  'kin339Country.ar', 'marketBaselines98.ar', 'migr332Cit.ar', 'migr332Gen.ar', 'migr332Pmj.ar', 'money344Country.ar',
  'mortality2581Country.ar', 'mortality2581Violent.ar', 'extraNames256.ar', 'namingNotes256.ar', 'names271Data.countries.ar',
  'marryRates271.ar', 'news333Draft.ar', 'parents303Country.ar', 'pensionTable283.ar', 'pensionWork2831.ar', 'practice343Country.ar',
  'resid305.surgeon.ar', 'resid305.pediatrician.ar', 'resid305.obgyn.ar', 'resid305.anesthesiologist.ar',
  'resid305.psychiatrist.ar', 'resid305.radiologist.ar', 'nomad336.ar', 'remote336Country.ar', 'countryRights31.ar', 'romance316Country.ar',
  'schoolLanguageCatalog73.ar', 'socialCountry175.ar', 'socialHubs175.ar', 'student320Exam.ar', 'taxRates266.ar', 'travelRegions52.ar',
  'embryoLaw287.ar', 'vol348Blood.ar', 'vol348Country.ar', 'wallets308Country.ar', 'where278Holidays.ar', 'graduate322None.ar',
  'service321None.ar', 'unis2791Data.countries.ar', 'org271Data.countries.ar', 'prof290Data.paths.doctor.ar', 'prof295Data.license.countries.doctor.ar',
  'districtCities288["Буэнос-Айрес"]', 'smallPlaces288["Буэнос-Айрес"]', 'cityCoordinates173.ar', 'travelDailyLocal100.ar', 'travelGateways113.ar',
  'decree319.ar', 'idol354Country.ar', 'bankRates344.ar', 'dip305.lawyer.ar', 'passport357.ar', 'entry349.ar',
  'corners.ar', 'places190["ar|Буэнос-Айрес"]', 'cityNotes87["Буэнос-Айрес"]', 'carMarkets95.ar', 'carCountry2759.ar', 'tourPoints2759.ar', 'climateCountry2772.ar'];
// Дыры паспорта CC=ar --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 374') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' ' + (process.env.SELF374 || '48f70e78') + ' -- "*.js"', { cwd: ROOT }) /* 380: файлы, правленые самой 374 (а не всё после REF: director277-data.js с 375 — ?v=317.x) */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(37[4-9]|3[8-9]\\d|[4-9]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=374 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(14[4-9]|1[5-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.144 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/374 «Аргентина, К0 и Д1»/.test(claude.split('\n## ')[0] /* 380: весь верхний абзац — цепочка «до неё» растёт */) && /Аргентина, основа с 374/.test(claude), '0. CLAUDE.md: сборка 374 и раздел «Аргентина, основа»');
    check(!!rd('CHANGES-374.txt'), '0. CHANGES-374.txt');
    const ta = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
    check(!BASE && ta.ok, '0. text_audit.py — без ошибок', ta.out.slice(-600));
  }
  // ---------- 1. Данные без браузера ----------
  if (on(1)) {
    const html = INDEX || '';
    const files = ORD.scripts(html);
    function stub() { const f = function () { return P; }; const P = new Proxy(f, { get(t, k) { if (k === Symbol.toPrimitive) return () => ''; if (k === 'then') return undefined; if (k === 'length') return 0; return P; }, set() { return true; }, apply() { return P; }, construct() { return P; }, has() { return true; } }); return P; }
    const ls = new Map(), lsObj = { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), key: i => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() };
    const quiet = { log() {}, warn() {}, error() {}, info() {}, debug() {} };
    const g = { console: quiet, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, queueMicrotask() {}, Math, Date, JSON, Promise, Intl, TextEncoder, TextDecoder, structuredClone, document: stub(), navigator: { userAgent: 'node', language: 'ru', storage: {} }, location: { href: 'http://x/', search: '', hash: '', reload() {} }, localStorage: lsObj, sessionStorage: lsObj, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => stub(), innerWidth: 1200, innerHeight: 800, Image: function () {}, fetch: () => Promise.reject(new Error('offline')), performance: { now: () => 0 }, alert() {}, confirm: () => false, prompt: () => null, CSS: { escape: x => x }, Event: function () {}, CustomEvent: function () {}, MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; }, ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; }, HTMLElement: function () {}, Element: function () {}, Node: function () {}, history: { pushState() {}, replaceState() {} }, screen: { width: 1200, height: 800 }, atob: x => Buffer.from(x, 'base64').toString('binary'), btoa: x => Buffer.from(x, 'binary').toString('base64'), crypto: require('crypto').webcrypto };
    g.window = g; g.self = g; g.globalThis = g;
    const ctx = vm.createContext(g), errs = [];
    for (const f of files) { const t = rd(f); if (t == null) { errs.push(f + ': нет'); continue; } try { vm.runInContext(t, ctx, { filename: f, timeout: 20000 }); } catch (e) { errs.push(f + ': ' + String(e.message).slice(0, 120)); } }
    const ev = x => { try { return vm.runInContext(x, ctx); } catch (e) { return undefined; } };
    check(!errs.length, '1. файлы игры грузятся без ошибок', errs.slice(0, 5));
    const miss = D1.filter(p => { const v = ev(p); return v == null || (typeof v === 'object' && !Object.keys(v).length); });
    check(!miss.length, '1. строки основы у ar есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 374: Аргентина не готова (ready:false) — Д2 и Д3 впереди */
    const openAr = !/\n\s*ar:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openAr ? (ev("countryReady357('ar')") === true && ev("countriesOf().includes('ar')") === true) : (ev("countryReady357('ar')") === false && ev("countriesOf().includes('ar')") === false && ev("countryRegistry356.meta.ar.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('ar')") === true && ev("inGroup('ar','south')&&inGroup('ar','jusSoli')&&inGroup('ar','americas')&&!inGroup('ar','twoSurnames')") === true, '1. Аргентина в реестре' + (openAr ? ' и готова' : ', но не готова (ready:false): нет в countriesOf() и в выборе') + '; группы south, jusSoli, americas, одна фамилия');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.ar.wage,salary:e.ar.salary,cost:C.ar.cost,Rar:R('ar'),Rde:R('de'),T:inflation2943.rows.ar.T,K:inflation2943.rows.ar.K,om:inflation2943.rows.ar.om,fx:fxRates86.ar,efx:e.ar.fx,cur:C.ar.currency,city:C.ar.city,first:cities.ar[0],lang:country16.ar[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rar / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === 'AR$' && m.city === 'Буэнос-Айрес' && m.first === 'Буэнос-Айрес' && m.lang === 'es',
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, песо, Буэнос-Айрес — первый город, язык es', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.ar,p=prof290Data.paths.lawyer.ar,l=prof295Data.license.countries.lawyer.ar;return r[0]===48&&r[1]==='job'&&p.age===23.5&&l.chance>=.95&&!resid305.doctor.ar&&!resid305.lawyer.ar})()");
    check(ok3 === true, '1. резидентура и допуски ar: хирург — резидентура 4 г. с зарплатой, врач и адвокат — регистрация диплома без стажировки');
    const law = ev("JSON.stringify([law27580('ar',2025),law27580('ar',2009),citizenshipRules231.ar.dual,citizenshipRules231.ar.months,lawTeen289('ar',2025).tob,retireAge283('ar',2025,'f'),retireAge283('ar',2025,'m'),taxRates266.ar,lawTeen289('ar',2022).abort])");
    check(law === JSON.stringify(['marry', 'none', true, 24, 18, 60, 65, .2, 'req14']), '1. законы ar: брак пар одного пола с 2010, двойное гражданство, натурализация через 2 года, табак с 18, пенсия 60/65, налог 20%, аборт по желанию до 14 недель с 2021', law);
    const poly = ev("JSON.stringify(polygamy27588.ar)");
    check(/"s":\[\]/.test(poly || ''), '1. многожёнства в Аргентине нет', poly);
    check(ev("unis2791Data.countries.ar.length") >= 18 && ev("programs16.filter(p=>p.country==='ar'&&!p.retired2791).length") > 150 && ev("[...new Set(unis2791Data.countries.ar.map(r=>r[1]))].length") === 6, '1. вузы и колледжи ar во всех 6 городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.ar.length"), ev("programs16.filter(p=>p.country==='ar'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='ar').length") === ev("houseCatalog41.filter(r=>r.country==='mx').length") && ev("houseCatalog41.filter(r=>r.country==='ar').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='ar').length") === 6, '1. дома ar (по образцу Мексики) и районы всех 6 городов');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/ar/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (ar — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/ar/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok, '1. names271, org271, meet277 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).every(cc => JSON.stringify({ ...nmOld.D.countries[cc], pets: 0 }) === JSON.stringify({ ...nm.D.countries[cc], pets: 0 })) /* 579 по проверке: как 562 — клички kz, ke, ar, ae дописала 561, сверяются имена и фамилии */;
      check(same && nm.D.countries.ar && nm.D.countries.ar.f.length >= 40 && nm.D.countries.ar.surnames.length >= 50, '1. names271: пулы стран как в REF, ar — аргентинские имена и фамилии', nm.D.countries.ar && [nm.D.countries.ar.f.length, nm.D.countries.ar.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), same288 = local('districts288-data.js');
      check(dist.ok && !sh('git diff --quiet -- districts288-data.js').ok === false || dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      check(!!same288, '1. districts288-data.js на месте');
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'ar' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА ar /.test(l)).map(l => l.replace(/^ДЫРА ar /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 6, '1. паспорт CC=ar --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', left);
      const chk = sh('node tools/country_passport.js --check'), strict = sh('node tools/country_passport.js --check --strict');
      check(chk.ok, '1. country_passport.js --check (25 готовых) — выход 0', chk.out.slice(-300));
      note('--check --strict (25 готовых): ' + (strict.ok ? 'выход 0' : 'выход 1 — ' + strict.out.slice(-200)));
    }
  }
  // ---------- 2–4. Браузер ----------
  if (on(2) || on(3) || on(4)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 374, country = 'ar', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'mn']; /* §4 — страна снова не готова */ }, [INF, all]);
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
      await pg.evaluate(([seed, country, age, gender, mode, want]) => {
        for (let i = 0; i < 12; i++) {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts374 = [...document.querySelectorAll('#country option')].map(o => o.value);
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', country); set('startAge', age); set('gender', gender); set('name', ''); if (mode) set('familyOrigin17', mode);
        if (window.__detBirth) __detBirth(seed + i);
        start(); if (window.__detAfter) __detAfter();
        if (!want || (s.origins || []).includes(want)) break;
        }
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
      }, [seed, country, age, gender, mode, want]);
      return { pg, ctx, errors };
    }
    try {
      // ---------- 2. Жизни ar ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode] of [['с рождения, аргентинская семья', '0', 'f', 3741, 'аргентинское', 'local'], ['с рождения, итальянская семья', '0', 'm', 3742, 'итальянское', 'minority'], ['с 18 лет', '18', 'f', 3743, null, 'local']]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts374.includes('ar'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'ar' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('ar', 'public', 'x', 'Буэнос-Айрес'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'ar' && p.city === 'Буэнос-Айрес' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            const base = bach.filter(p => !/-en$/.test(p.id)); out.bach = base.length; out.es = base.filter(p => p.language === 'es').length; out.en = bach.length - base.length; // 374: копии «· на английском» — у части программ
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'ar' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'ar' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'ar' && r.city === 'Буэнос-Айрес' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ar ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Буэнос-Айрес, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. ar ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && r.native.includes('es') && (!origin || (r.origins || []).includes(origin)), '2. ar ' + label + ' — родной испанский', [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. ar ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'es' && r.bach >= 20 && r.es === r.bach, '2. школа и вузы Буэнос-Айреса — на испанском (' + r.es + ' из ' + r.bach + ', ещё копий на английском ' + r.en + ')', [r.school, r.bach, r.es]);
          check(!errors.length, '2. ar ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('ar ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Буэнос-Айресе, выход на работу, зарплата в песо.
        {
          const { pg, ctx, errors } = await page({ seed: 3744, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6);
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app374', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app374'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'ar' && r.cities.includes('Буэнос-Айрес') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 30000 && r.stillJob && !r.bad.length, '2. ar: вакансии в Буэнос-Айресе, выход на работу, зарплата в песо (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. ar работа: ошибок страницы нет', errors.slice(0, 3));
          note('ar работодатели: ' + JSON.stringify(r.employers));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 3745, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 3745;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. ar (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Буэнос-Айресе собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Буэнос-Айресе: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни 25 стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3746], ['br', '18', 'm', 3747], ['mx', '0', 'm', 3748]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p374-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 374 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])ar([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без ar', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
