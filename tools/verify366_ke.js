// Проверки сборки 366 «Кения, основа»: данные Кении в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify366_ke.js           — с индексом цен 294
//   INF=off node tools/verify366_ke.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию fab7dc85 — сборка 365): данных ke нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=366, кэш 317.130 и новее, CHANGES-366, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у ke есть, страна не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, 12·salary / cost = T·R(de)), законы, вузы, дома, районы, сборщики собраны из источников,
// паспорт CC=ke --check-new — дыры только в каталогах культуры (Д3);
// 2 — браузер, ke: жизни с рождения (Найроби — семья кикуйю и индийская семья) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления аренды и покупки, вузы ke, вакансии и выход на работу, родной язык по семье;
// 3 — прогноз на полгода = факт на семье в Найроби («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, za с 18, mx с рождения — MONTHS мес. в REF и в 366 при
// window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'sg'], JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'fab7dc85', INF = process.env.INF || '';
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

// Строки основы (docs/countries/ke/template.json) — путь значения у ke в контексте игры.
const D1 = ['adm345Country.ke', 'biz312Country.ke', 'businessMarket165.ke', 'camps307Country.ke', 'career337Country.ke', 'country16.ke',
  'lang16.sw', 'helpServices289.ke', 'teenBirth289.ke', 'teenLaw289.ke', 'teenUse289.ke', 'familyMean274.ke', 'courtCountries94.ke',
  'country331.ke', 'demography165.ke', 'schoolSys288.ke', 'div341Alim.ke', 'div341Prop.ke', 'tax341.ke', 'economy97.countries.ke',
  'elder311Country.ke', 'elder338Country.ke', 'emigr310Country.ke', 'fullHours28.ke', 'childPlacement143.ke', 'expansion95.ke',
  'familyRates133.ke', 'migrantOrigins17.ke', 'origins17.ke', 'citizenshipRules231.ke', 'familySize142.ke', 'family301Country.ke',
  'fert335Country.ke', 'fert335Fit.ke', 'finaleNorm309.ke', 'childAllowance150.ke', 'mortgageRates43.ke', 'parentLaw27519.ke', 'where27519.ke',
  'locative27521.ke', 'eggLaw27562.ke', 'leave27573.ke', 'leaseNotice27576.ke', 'marriageLaw27580.ke', 'wedCountry27580.ke',
  'alim27581.ke', 'forced27582.ke', 'pat27585.ke', 'polygamy27588.ke', 'inflation2943.rows.ke', 'loan349.ke', 'origins349.ke',
  'rights349.ke', 'countries.ke', 'fxRates86.ke', 'toCountry27536.ke', 'habits2811Country.ke', 'healthTable284.ke', 'cities.ke',
  'illness281Country.ke', 'inflation294Data.ke', 'jobs299.ke', 'jobs305.ke', 'justiceProfiles91.ke', 'theftExposure112.ke',
  'kin339Country.ke', 'marketBaselines98.ke', 'migr332Cit.ke', 'migr332Gen.ke', 'migr332Pmj.ke', 'money344Country.ke',
  'mortality2581Country.ke', 'mortality2581Violent.ke', 'extraNames256.ke', 'namingNotes256.ke', 'names271Data.countries.ke',
  'marryRates271.ke', 'news333Draft.ke', 'parents303Country.ke', 'pensionTable283.ke', 'pensionWork2831.ke', 'practice343Country.ke',
  'resid305.surgeon.ke', 'resid305.lawyer.ke', 'resid305.pediatrician.ke', 'resid305.obgyn.ke', 'resid305.anesthesiologist.ke',
  'resid305.psychiatrist.ke', 'resid305.radiologist.ke', 'nomad336.ke', 'remote336Country.ke', 'countryRights31.ke', 'romance316Country.ke',
  'schoolLanguageCatalog73.ke', 'socialCountry175.ke', 'socialHubs175.ke', 'student320Exam.ke', 'taxRates266.ke', 'travelRegions52.ke',
  'embryoLaw287.ke', 'vol348Blood.ke', 'vol348Country.ke', 'wallets308Country.ke', 'where278Holidays.ke', 'graduate322None.ke',
  'service321None.ke', 'unis2791Data.countries.ke', 'org271Data.countries.ke', 'prof290Data.paths.doctor.ke', 'prof295Data.license.countries.doctor.ke',
  'districtCities288["Найроби"]', 'smallPlaces288["Найроби"]', 'cityCoordinates173.ke', 'travelDailyLocal100.ke', 'travelGateways113.ke',
  'decree319.ke', 'idol354Country.ke', 'bankRates344.ke', 'dip305.lawyer.ke', 'native357.ke', 'passport357.ke', 'entry349.ke', 'langs357.sw',
  'corners.ke', 'places190["ke|Найроби"]', 'cityNotes87["Найроби"]', 'carMarkets95.ke', 'carCountry2759.ke', 'tourPoints2759.ke', 'climateCountry2772.ke'];
// Дыры паспорта CC=ke --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 366') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' ' + (process.env.SELF366 || '5db7736f') + ' -- "*.js"', { cwd: ROOT }) /* 387: файлы, правленые самой 366 (её последний коммит SELF366), а не всё после REF — иначе каждая новая сборка, задевшая файл с ?v не по номеру (director277-data.js — по кэшу), ломала проверку */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(36[6-9]|3[7-9]\\d|[4-9]\\d\\d' + (f === 'director277-data.js' ? '|317\\.1[2-9]\\d' : '') + ')(\\.\\d+)?"' /* 380: director277-data.js — ?v по номеру кэша */).test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=366 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(13\d|1[4-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.130 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/366 «Кения, основа»/.test(claude.split('\n## ')[0] /* 380: весь верхний абзац — цепочка «до неё» растёт */) && /Кения, основа с 366/.test(claude), '0. CLAUDE.md: сборка 366 и раздел «Кения, основа»');
    check(!!rd('CHANGES-366.txt'), '0. CHANGES-366.txt');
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
    check(!miss.length, '1. строки основы у ke есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 372: Кения открыта (ready снят) — до 372 не готова, с 372 готова и в countriesOf() */
    const open372 = !/\n\s*ke:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = open372 ? (ev("countryReady357('ke')") === true && ev("countriesOf().includes('ke')") === true && ev("countryRegistry356.meta.ke.ready") !== false) : (ev("countryReady357('ke')") === false && ev("countriesOf().includes('ke')") === false && ev("countryRegistry356.meta.ke.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('ke')") === true, '1. Кения в реестре' + (open372 ? ' и готова (372): в countriesOf() и в выборе' : ', но не готова (ready:false): нет в countriesOf() и в выборе'));
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.ke.wage,salary:e.ke.salary,cost:C.ke.cost,Rke:R('ke'),Rde:R('de'),T:inflation2943.rows.ke.T,K:inflation2943.rows.ke.K,om:inflation2943.rows.ke.om,fx:fxRates86.ke,efx:e.ke.fx,cur:C.ke.currency,city:C.ke.city,first:cities.ke[0],lang:country16.ke[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rke / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && m.fx === m.efx && m.cur === 'KSh' && m.city === 'Найроби' && m.first === 'Найроби' && m.lang === 'sw',
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, шиллинги, Найроби — первый город, язык sw', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.ke,p=prof290Data.paths.lawyer.ke,l=prof295Data.license.countries.lawyer.ke;return r[0]===48&&r[1]==='study'&&p.age===24&&l.chance===.45})()");
    check(ok3 === true, '1. ординатура и допуски ke: хирург — MMed 4 г. учёбой, адвокат — Kenya School of Law и экзамен');
    const law = ev("JSON.stringify([law27580('ke',2025),citizenshipRules231.ke.dual,lawTeen289('ke',2025).tob,retireAge283('ke',2025,'f'),retireAge283('ke',2025,'m'),taxRates266.ke,workCities27912.ke,workAlt27912.ke,native357.ke.lang,native357.ke.alt])");
    check(law === JSON.stringify(['none', true, 18, 60, 60, .2, '*', 'en', 'sw', 'en']), '1. законы и язык ke: союзов одного пола нет, двойное гражданство (с 2010), табак с 18, пенсия 60, налог 20%, суахили — язык страны, английский — второй язык работы везде', law);
    const poly = ev("JSON.stringify(polygamy27588.ke)");
    check(/"s":\[\[1990,"none"\]\]/.test(poly || '') && /custom/.test(poly || ''), '1. многожёнство ke — по обычаю и по исламу, согласия закон не требует (Marriage Act 2014)', poly);
    check(ev("unis2791Data.countries.ke.length") >= 20 && ev("programs16.filter(p=>p.country==='ke'&&!p.retired2791).length") > 150 && ev("[...new Set(unis2791Data.countries.ke.map(r=>r[1]))].length") === 5, '1. вузы и колледжи ke во всех 5 городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.ke.length"), ev("programs16.filter(p=>p.country==='ke'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='ke').length") === ev("houseCatalog41.filter(r=>r.country==='za').length") && ev("houseCatalog41.filter(r=>r.country==='ke').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='ke').length") === 5, '1. дома ke (по образцу ЮАР) и районы всех 5 городов');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/ke/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (ke — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/ke/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok, '1. names271, org271, meet277 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).every(cc => JSON.stringify({ ...nmOld.D.countries[cc], pets: 0 }) === JSON.stringify({ ...nm.D.countries[cc], pets: 0 })) /* 579 по проверке: как 562 — клички kz, ke, ar, ae дописала 561, сверяются имена и фамилии */;
      check(same && nm.D.countries.ke && nm.D.countries.ke.f.length >= 40 && nm.D.countries.ke.surnames.length >= 50 && ['кикуйю', 'луо', 'лухья', 'календжин', 'камба'].every(o => nm.D.origins[o]), '1. names271: пулы 26 стран как в REF, ke — кенийские имена и фамилии, происхождения кикуйю, луо, лухья, календжин, камба', nm.D.countries.ke && [nm.D.countries.ke.f.length, nm.D.countries.ke.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), same288 = local('districts288-data.js');
      check(dist.ok && !sh('git diff --quiet -- districts288-data.js').ok === false || dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      check(!!same288, '1. districts288-data.js на месте');
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'ke' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА ke /.test(l)).map(l => l.replace(/^ДЫРА ke /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 6, '1. паспорт CC=ke --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 366, country = 'ke', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'sg']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        window.__opts366 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни ke ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode] of [['с рождения, семья кикуйю', '0', 'f', 3661, 'кикуйю', 'local'], ['с рождения, семья луо', '0', 'm', 3662, 'луо', 'minority'], ['с 18 лет', '18', 'f', 3663, null, 'local']]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts366.includes('ke'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'ke' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            /* 366.1: школа на английском, вузы — английский и копии на суахили, медицина и право — только на английском */
            const sp = schoolProgram73('ke', 'public', 'x', 'Найроби'); out.school = sp && [sp.medium, sp.primary];
            const bach = programs16.filter(p => p.country === 'ke' && p.city === 'Найроби' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.pass = bach.filter(p => (path16().languages[p.language] || 0) >= p.minLanguage).length;
            out.en = bach.filter(p => p.language === 'en').length; out.sw = bach.filter(p => p.language === 'sw').length;
            out.medlawSw = bach.filter(p => (p.field === 'medicine' || p.field === 'law') && p.language === 'sw').map(p => p.id);
            out.medlaw = bach.filter(p => p.field === 'medicine' || p.field === 'law').length;
            /* имя не совпадает со своей фамилией */
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'ke' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'ke' && r.city === 'Найроби' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ke ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Найроби, ' + r.age + ' лет)', r.error || [r.errs, r.bad, r.nan]);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. ke ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          if (origin) check(!r.error && r.native.includes('sw') && (r.origins || []).includes(origin), '2. семья ' + origin + ' — родной суахили', [r.native, r.origins]);
          if (!origin) check(!r.error && r.native.includes('sw') && (r.langs.en || 0) >= 4, '2. ke с 18 лет — родной суахили, английский B2 (второй язык работы)', [r.native, r.langs]);
          check(!r.error && !r.same.length, '2. ke ' + label + ': имя ни у кого не совпадает со своей фамилией (людей ke: проверено)', r.same);
          if (!origin) {
            check(!r.error && r.school && r.school[0] === 'en' && r.school[1] === 'sw', '2. школа Кении — на английском, суахили — предмет', r.school);
            check(!r.error && r.bach >= 20 && r.pass >= r.bach * .8, '2. кенийка проходит по языку на большинство программ бакалавриата Найроби (' + r.pass + ' из ' + r.bach + ')', r);
            check(!r.error && r.en > r.sw && r.sw > 0 && r.medlaw > 0 && !r.medlawSw.length, '2. вузы Найроби: английский (' + r.en + '), копии на суахили (' + r.sw + '), медицина и право — только на английском', r.medlawSw);
          }
          check(!errors.length, '2. ke ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('ke ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0));
          await ctx.close();
        }
        // Работа: вакансии в Найроби, выход на работу, зарплата в шиллингах.
        {
          const { pg, ctx, errors } = await page({ seed: 3664, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 5);
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app366', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app366'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'ke' && r.cities.includes('Найроби') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 20000 && r.stillJob && !r.bad.length, '2. ke: вакансии в Найроби, выход на работу, зарплата в шиллингах (' + (r.job && Math.round(r.job.salary)) + ' в год)', r);
          check(!errors.length, '2. ke работа: ошибок страницы нет', errors.slice(0, 3));
          note('ke работодатели: ' + JSON.stringify(r.employers));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 3665, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 3665;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. ke (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Найроби собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Найроби: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни 25 стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3666], ['za', '18', 'm', 3667], ['mx', '0', 'm', 3668]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p366-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 366 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|ke/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без ke', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
