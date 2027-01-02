// Проверки сборки 571 «Новая Зеландия, К0 и Д1»: данные Новой Зеландии в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify571_nz.js           — с индексом цен 294
//   INF=off node tools/verify571_nz.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию ed8407b3 — сборка 562 до слияния 571): данных nz нет, проверки 0–2 падают.
//   ONLY=0,1,2,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=571, кэш 317.444 и новее, CHANGES-571, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у nz есть, страна не готова, деньги в согласованной мере, законы, вузы, дома, районы,
// сборщики собраны из источников, паспорт CC=nz --check-new — дыры только в каталогах культуры (Д3);
// 2 — браузер, nz: жизни с рождения (Окленд) и с 18 лет по MONTHS мес. без ошибок и NaN, объявления, вузы, вакансии и выход на работу;
// 3 — прогноз = факт: семья в Окленде (работа, партнёр, двое детей, кредит), 12 месяцев (571 по проверке);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, au с рождения и с 18, uk с рождения и с 18 — MONTHS мес. в REF и в 571 при
// window.__pendingCountries = ['pe', 'ng', 'jm', 'mn', 'nz', 'sg'], JSON.stringify(s) побайтово с поправкой цен 585 (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const V = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'ed8407b3' /* 571: origin/main перед 571 */, INF = process.env.INF || '';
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

// Строки основы (docs/countries/nz/template.json) — путь значения у nz в контексте игры.
const D1 = ['adm345Country.nz', 'biz312Country.nz', 'businessMarket165.nz', 'camps307Country.nz', 'career337Country.nz', 'country16.nz',
  'teenLaw289.nz', 'teenUse289.nz', 'familyMean274.nz', 'country331.nz', 'demography165.nz', 'schoolSys288.nz', 'div341Alim.nz', 'div341Prop.nz', 'tax341.nz',
  'economy97.countries.nz', 'elder311Country.nz', 'elder338Country.nz', 'emigr310Country.nz', 'expansion95.nz', 'origins17.nz', 'citizenshipRules231.nz',
  'fert335Country.nz', 'finaleNorm309.nz', 'parentLaw27519.nz', 'marriageLaw27580.nz', 'alim27581.nz', 'forced27582.nz', 'polygamy27588.nz',
  'inflation2943.rows.nz', 'loan349.nz', 'origins349.nz', 'rights349.nz', 'countries.nz', 'fxRates86.nz', 'healthTable284.nz', 'cities.nz', 'inflation294Data.nz',
  'jobs299.nz', 'jobs305.nz', 'migr332Cit.nz', 'migr332Pmj.nz', 'mortality2581Country.nz', 'names271Data.countries.nz', 'parents303Country.nz',
  'pensionTable283.nz', 'pensionWork2831.nz', 'practice343Country.nz', 'remote336Country.nz', 'romance316Country.nz', 'taxRates266.nz', 'travelRegions52.nz',
  'wallets308Country.nz', 'where278Holidays.nz', 'service321None.nz', 'unis2791Data.countries.nz', 'org271Data.countries.nz', 'prof290Data.paths.doctor.nz',
  'prof295Data.license.countries.doctor.nz', 'districtCities288["Окленд"]', 'smallPlaces288["Окленд"]', 'passport357.nz', 'entry349.nz', 'carMarkets95.nz',
  'carCountry2759.nz', 'climateCountry2772.nz', 'view383Country.nz', 'wed359Country.nz', 'kin339Holiday.nz', 'localCalendar99.nz', 'tourDestinations102.nz',
  'concert292Data.tiers.nz', 'meet277Data.museums.nz', 'health409Country.nz', 'care520Country.nz', 'care555Country.nz'];
// Дыры паспорта CC=nz --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|houseCrop553)/; /* 571: houseCrop553 — у nz картинки домов au; 571 по проверке: news333Real — три настоящие новости nz (KiwiSaver 2007, бесплатный первый год учёбы 2018, NZ Super 2024) */

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 571') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const own = (() => { try { return cp.execSync('git log --no-merges --format= --name-only ' + REF + '..HEAD --grep=571 -- "*.js"', { cwd: ROOT }).toString().split('\n'); } catch (e) { return null; } })(); /* слияние 569–573: после REF в ветку пришли и чужие сборки со своими ?v — проверяются только файлы коммитов этой сборки */
    const game = diff.filter(f => order.includes(f) && (!own || own.includes(f)));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(57[1-9]|5[89]\\d|[6-9]\\d\\d|317\\.(44[4-9]|4[5-9]\\d|[5-9]\\d\\d))(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=571 у правленых файлов игры (' + game.length + ')', bad);
    check(V.cache(rd('offline-worker.js') || '', 444), '0. кэш life-offline-317.444 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/571 «Новая Зеландия, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Новая Зеландия, основа с 571/.test(claude), '0. CLAUDE.md: сборка 571 и раздел «Новая Зеландия, основа»');
    check(!!rd('CHANGES-571.txt'), '0. CHANGES-571.txt');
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
    check(!miss.length, '1. строки основы у nz есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    const openNz = !/\n\s*nz:\{[^\n]*ready:false/.test(rd('countries-registry.js') || ''); /* 597: Новая Зеландия открыта */
    const rdy = openNz ? (ev("countryReady357('nz')") === true && ev("countriesOf().includes('nz')") === true) : (ev("countryReady357('nz')") === false && ev("countriesOf().includes('nz')") === false && ev("countryRegistry356.meta.nz.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('nz')") === true && ev("inGroup('nz','south')&&!inGroup('nz','jusSoli')&&!inGroup('nz','eu')&&countryRegistry356.meta.nz.lang==='en'&&countryRegistry356.meta.nz.region==='oceania'") === true, '1. Новая Зеландия в реестре, но не готова (ready:false): нет в countriesOf() и в выборе; английский, Океания, Южное полушарие');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.nz.wage,salary:e.nz.salary,cost:C.nz.cost,Rnz:R('nz'),Rde:R('de'),T:inflation2943.rows.nz.T,K:inflation2943.rows.nz.K,om:inflation2943.rows.nz.om,nu:inflation2943.rows.nz.nu,fx:fxRates86.nz,efx:e.nz.fx,city:C.nz.city,first:cities.nz[0],lang:country16.nz[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rnz / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.city === 'Окленд' && m.first === 'Окленд' && m.lang === 'en' && (m.nu ?? 1) === 1 /* 571 по проверке: без nu — как au, uk, de (CHANGES-571) */,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, Окленд — первый город, корзина без nu (как au, uk, de)', m);
    const law = ev("JSON.stringify([law27580('nz',2010),law27580('nz',2014),citizenshipRules231.nz.dual,retireAge283('nz',2025,'f'),retireAge283('nz',2025,'m'),taxRate266('nz'),poly27588('nz',2025).need])");
    check(law === JSON.stringify(['union', 'marry', true, 65, 65, .2, 'no']), '1. законы nz: гражданский союз с 2005, брак пар одного пола с 2013, двойное гражданство, NZ Super с 65, налог ≈20%, многожёнства нет', law);
    /* 571 по проверке: NZ Super — порог лет жительства по году 65-летия (10 → 20 лет за 2024–2033), floor283 читает needRes283 */
    const sup = ev("(()=>{const k=s,n=pensionTable283.nz.min.need,r=[];for(const [y,a] of [[2010,60],[2023,64],[2020,60],[2026,62],[2030,40],[2040,20]]){s={year:y,age:a};r.push(needRes283(n));}s=k;r.push(needRes283(10),needRes283(0));return r;})()");
    check(JSON.stringify(sup) === JSON.stringify([10, 11, 12, 16, 20, 20, 10, 0]), '1. NZ Super: порог жительства по году 65-летия — 10 лет до июля 2024, 11 у тех, кому 65 в 2024, 16 — в 2029, 20 — с 2033; число — как было', sup);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('nz')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 в Новой Зеландии — число, не NaN', tx);
    const ucities = ev("[...new Set(unis2791Data.countries.nz.map(r=>r[1]))].length"), ncities = ev("cities.nz.length");
    check(ev("unis2791Data.countries.nz.length") >= 12 && ev("programs16.filter(p=>p.country==='nz'&&!p.retired2791).length") > 100 && ucities === ncities, '1. вузы и политехникумы nz во всех городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.nz.length"), ev("programs16.filter(p=>p.country==='nz'&&!p.retired2791).length"), ucities, ncities]);
    check(ev("houseCatalog41.filter(r=>r.country==='nz').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='nz').length") === ncities, '1. дома nz и районы всех городов');
    check(ev("['маори','самоанское','тонганское'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].surnames.length>=10)&&demography165.nz.base.новозеландское>=50&&demography165.nz.base.маори>0") === true, '1. происхождения: новозеландское, маори, самоанское, тонганское — пулы имён и доли в демографии');
    check(ev("fest527Origin['маори']&&fest527Origin['маори'][0]==='Матарики'&&!!meet277Data.cuisines.nz") === true, '1. праздник маори (Матарики) и кухня Новой Зеландии 277m');
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/nz/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (nz — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/nz/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'nz').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.nz && nm.D.countries.nz.f.length >= 30 && nm.D.countries.nz.surnames.length >= 30, '1. names271: пулы других стран как в REF, nz — свои имена и фамилии', nm.D.countries.nz && [nm.D.countries.nz.f.length, nm.D.countries.nz.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok && clean.ok, '1. districts288_build.js — собирается, файл без изменений', dist.out.slice(-200));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'nz' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА nz /.test(l)).map(l => l.replace(/^ДЫРА nz /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 8, '1. паспорт CC=nz --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', left);
      const chk = sh('node tools/country_passport.js --check');
      check(chk.ok, '1. country_passport.js --check (готовые страны) — выход 0', chk.out.slice(-300));
    }
  }
  // ---------- 2–4. Браузер ----------
  if (on(2) || on(3) || on(4)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 571, country = 'nz', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['pe', 'ng', 'jm', 'mn', 'nz', 'sg']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        for (let i = 0; i < 40; i++) { 
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts397 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни nz ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode] of [['с рождения, новозеландская семья', '0', 'f', 5711, '', 'local'], ['с рождения, семья маори', '0', 'm', 5712, 'маори', 'local'], ['с 18 лет', '18', 'f', 5713, '', 'local']]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin });
          const r = await pg.evaluate(n => {
            const out = { opts: window.__opts397.includes('nz'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'nz' && p.city === residenceCity() && !p.retired2791).length;
            out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'nz' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            return out;
          }, MONTHS).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'nz' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. nz ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (' + r.city + ', ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 5, '2. nz ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          if (origin) check(!r.error && (r.origins || []).includes(origin), '2. nz ' + label + ' — происхождение семьи', r.origins);
          check(!r.error && !r.same.length, '2. nz ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          check(!errors.length, '2. nz ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('nz ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0));
          await ctx.close();
        }
        {
          const { pg, ctx, errors } = await page({ seed: 5714, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6);
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app571', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app571'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'nz' && r.employers.length > 0 && !r.err && r.job && r.job.salary > 10000 && r.job.salary < 500000 && r.stillJob && !r.bad.length, '2. nz: вакансии, выход на работу, зарплата в долларах NZ за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. nz работа: ошибок страницы нет', errors.slice(0, 3));
          note('nz работодатели: ' + JSON.stringify(r.employers));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт: семья в Окленде, 12 месяцев (571 по проверке) ----------
      if (on(3)) {
        const bsrc = fs.readFileSync(path.join(ROOT, 'tools/verify27514_budget.js'), 'utf8');
        const h0 = bsrc.indexOf('function helpers() {'), h1 = bsrc.indexOf('\n}\n', h0);
        const HELPERS = bsrc.slice(h0, h1 + 2);
        const { pg, ctx, errors } = await page({ seed: 5715, age: '18', gender: 'f', mode: 'local' });
        const r = await pg.evaluate(([H, M]) => {
          (0, eval)('(' + H + ')()');
          if (s.housing) s.housing.city = 'Окленд';
          window.__seed = 5715;
          const setup = __family({ salary: 1, nanny: 0, kid8: true, kids: [[4, 'f']], club: false, loan: true, mortgage: false, study: false, pet: false, car: false, partner: true });
          const city = residenceCity(), fact = [], rand = Math.random; Math.random = __calm(rand); /* как verify27514: прогноз и месяцы — без случайных событий */
          let F = [];
          try { F = forecast27514(M); for (let k = 0; k < M; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { setup, city, F: F.map(f => ({ cash: f.cash, notes: f.notes || [], label: dateLabel86(f.tick) })), fact, bad: __bad(), nan: window.__nan27573 || null };
        }, [HELPERS, 12]).catch(e => ({ error: String(e.message) }));
        const diffs = r.error ? [] : r.F.map((f, i) => Math.round(f.cash - r.fact[i]));
        check(!r.error && r.city === 'Окленд' && diffs.length === 12 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length && !(r.nan && r.nan.n), '3. Окленд, семья с работой, партнёром, двумя детьми и кредитом: прогноз на 12 месяцев = факт (разница ' + diffs.join(', ') + ')', r.error || r.F.map((f, i) => f.label + ' ' + Math.round(f.cash) + '/' + Math.round(r.fact[i]) + ' ' + f.notes.join(';')));
        check(!errors.length, '3. прогноз: ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5716], ['de', '18', 'm', 5717], ['au', '0', 'm', 5718], ['au', '18', 'f', 5719] /* 571 по проверке: и Австралия с 18, и Великобритания */, ['uk', '0', 'f', 5720], ['uk', '18', 'm', 5721]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p571-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 571 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])nz([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без nz', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
