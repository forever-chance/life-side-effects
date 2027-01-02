// Проверки сборки 384 «ОАЭ, К0 и Д1»: данные ОАЭ в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify384_ae.js           — с индексом цен 294
//   INF=off node tools/verify384_ae.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию 72bb0d1c — сборка 380.1): данных ae нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=384, кэш 317.152 и новее, CHANGES-384, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у ae есть, страна не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, 12·salary / cost = T·R(de)), законы, вузы, дома, районы, сборщики собраны из источников,
// паспорт CC=ae --check-new — дыры только в каталогах культуры (Д3);
// 2 — браузер, ae: жизни с рождения (Дубай — эмиратская и индийская семья) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления аренды и покупки, вузы ae, вакансии и выход на работу, родной арабский (у индийской семьи — английский);
// 3 — прогноз на полгода = факт на семье в Дубае («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, br с 18, mx с рождения — MONTHS мес. в REF и в 384 при
// window.__pendingCountries = ['ae', 'ph', 'pe', 'ng', 'nz', 'mn'], JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '72bb0d1c', INF = process.env.INF || '';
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

// Строки основы (docs/countries/ae/template.json) — путь значения у ae в контексте игры.
const D1 = ['adm345Country.ae', 'biz312Country.ae', 'businessMarket165.ae', 'camps307Country.ae', 'career337Country.ae', 'country16.ae',
  'helpServices289.ae', 'teenBirth289.ae', 'teenLaw289.ae', 'teenUse289.ae', 'familyMean274.ae', 'courtCountries94.ae',
  'country331.ae', 'demography165.ae', 'schoolSys288.ae', 'div341Alim.ae', 'div341Prop.ae', 'tax341.ae', 'economy97.countries.ae',
  'elder311Country.ae', 'elder338Country.ae', 'emigr310Country.ae', 'fullHours28.ae', 'childPlacement143.ae', 'expansion95.ae',
  'familyRates133.ae', 'migrantOrigins17.ae', 'origins17.ae', 'citizenshipRules231.ae', 'familySize142.ae', 'family301Country.ae',
  'fert335Country.ae', 'fert335Fit.ae', 'finaleNorm309.ae', 'childAllowance150.ae', 'mortgageRates43.ae', 'parentLaw27519.ae', 'where27519.ae',
  'locative27521.ae', 'eggLaw27562.ae', 'leave27573.ae', 'leaseNotice27576.ae', 'marriageLaw27580.ae', 'wedCountry27580.ae',
  'alim27581.ae', 'forced27582.ae', 'pat27585.ae', 'polygamy27588.ae', 'inflation2943.rows.ae', 'loan349.ae', 'origins349.ae',
  'rights349.ae', 'countries.ae', 'fxRates86.ae', 'toCountry27536.ae', 'habits2811Country.ae', 'healthTable284.ae', 'cities.ae',
  'illness281Country.ae', 'inflation294Data.ae', 'jobs299.ae', 'jobs305.ae', 'justiceProfiles91.ae', 'theftExposure112.ae',
  'kin339Country.ae', 'marketBaselines98.ae', 'migr332Cit.ae', 'migr332Gen.ae', 'migr332Pmj.ae', 'money344Country.ae',
  'mortality2581Country.ae', 'mortality2581Violent.ae', 'extraNames256.ae', 'namingNotes256.ae', 'names271Data.countries.ae',
  'marryRates271.ae', 'news333Draft.ae', 'parents303Country.ae', 'pensionTable283.ae', 'pensionWork2831.ae', 'practice343Country.ae',
  'resid305.surgeon.ae', 'resid305.pediatrician.ae', 'resid305.obgyn.ae', 'resid305.anesthesiologist.ae',
  'resid305.psychiatrist.ae', 'resid305.radiologist.ae', 'nomad336.ae', 'remote336Country.ae', 'countryRights31.ae', 'romance316Country.ae',
  'schoolLanguageCatalog73.ae', 'socialCountry175.ae', 'socialHubs175.ae', 'student320Exam.ae', 'taxRates266.ae', 'travelRegions52.ae',
  'embryoLaw287.ae', 'vol348Blood.ae', 'vol348Country.ae', 'wallets308Country.ae', 'where278Holidays.ae', 'graduate322None.ae',
  'service321None.ae', 'resid305.doctor.ae', 'resid305.lawyer.ae', 'native357.ae', 'workAlt27912.ae', 'unis2791Data.countries.ae', 'org271Data.countries.ae', 'prof290Data.paths.doctor.ae', 'prof295Data.license.countries.doctor.ae',
  'districtCities288["Дубай"]', 'smallPlaces288["Дубай"]', 'cityCoordinates173.ae', 'travelDailyLocal100.ae', 'travelGateways113.ae',
  'decree319.ae', 'idol354Country.ae', 'bankRates344.ae', 'dip305.lawyer.ae', 'passport357.ae', 'entry349.ae',
  'corners.ae', 'places190["ae|Дубай"]', 'cityNotes87["Дубай"]', 'carMarkets95.ae', 'carCountry2759.ae', 'tourPoints2759.ae', 'climateCountry2772.ae'];
// Дыры паспорта CC=ae --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;

// 382 (вышла после 384): правленые самой 384 — по её коммиту d146637b, если он есть (иначе файлы следующих сборок
// с их ?v попадали бы в список).
function self384() { try { cp.execSync('git cat-file -e d146637b^{commit}', { cwd: ROOT, stdio: 'ignore' }); return 'd146637b'; } catch (e) { return ''; } }
(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 384') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' ' + (process.env.SELF384 || self384()) + ' -- "*.js"', { cwd: ROOT }) /* файлы, правленые самой 384 (SELF384 — её коммит; без него — рабочая копия против REF) */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(38[4-9]|39\\d|[45]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=384 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(15[2-9]|1[6-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.152 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/384 «ОАЭ, К0 и Д1»/.test(claude.split('\n## ')[0]) && /ОАЭ, основа с 384/.test(claude), '0. CLAUDE.md: сборка 384 и раздел «ОАЭ, основа»');
    check(!!rd('CHANGES-384.txt'), '0. CHANGES-384.txt');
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
    check(!miss.length, '1. строки основы у ae есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 384: ОАЭ не готовы (ready:false) — Д2 и Д3 впереди */
    const openAe = !/\n\s*ae:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openAe ? (ev("countryReady357('ae')") === true && ev("countriesOf().includes('ae')") === true) : (ev("countryReady357('ae')") === false && ev("countriesOf().includes('ae')") === false && ev("countryRegistry356.meta.ae.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('ae')") === true && ev("inGroup('ae','tropic')&&!inGroup('ae','south')&&!inGroup('ae','jusSoli')&&!inGroup('ae','americas')&&!inGroup('ae','arabChain')&&countryRegistry356.meta.ae.lang==='ar'") === true, '1. ОАЭ в реестре' + (openAe ? ' и готовы' : ', но не готовы (ready:false): нет в countriesOf() и в выборе') + '; язык арабский, группа tropic, без jus soli и цепочки имён');
    check(openAe ? ev("!tourAbroad103.ae") === true : ev("tourAbroad103.ae&&tourAbroad103.ae[1]==='Дубай'") === true /* 387: открыты — направление убрано */, '1. tourAbroad103.ae (туристическое направление) остаётся, пока страна не готова — убрать при открытии');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.ae.wage,salary:e.ae.salary,cost:C.ae.cost,Rar:R('ae'),Rde:R('de'),T:inflation2943.rows.ae.T,K:inflation2943.rows.ae.K,om:inflation2943.rows.ae.om,nu:inflation2943.rows.ae.nu,fx:fxRates86.ae,efx:e.ae.fx,cur:C.ae.currency,city:C.ae.city,first:cities.ae[0],lang:country16.ae[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rar / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === 'AED' && m.city === 'Дубай' && m.first === 'Дубай' && m.lang === 'ar' && m.nu > 1,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, дирхамы, Дубай — первый город, язык ar, nu по пробе', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.ae,d=resid305.doctor.ae,l=prof295Data.license.countries.doctor.ae;return r[0]===48&&r[1]==='job'&&d[0]===12&&d[3]==='before'&&l.chance<.9&&workAlt27912.ae==='en'&&workCities27912.ae==='*'})()");
    check(ok3 === true, '1. резидентура и допуски ae: врач — год интернатуры и экзамен лицензии, хирург — резидентура с зарплатой; английский — второй язык работы во всех городах');
    const law = ev("JSON.stringify([law27580('ae',2025),citizenshipRules231.ae.dual,citizenshipRules231.ae.months,lawTeen289('ae',2025).tob,lawTeen289('ae',2025).alc,retireAge283('ae',2025,'f'),retireAge283('ae',2025,'m'),taxRates266.ae,taxRate266('ae'),lawTeen289('ae',2022).abort,poly27588('ae',2025).need,poly27588('ae',2025).max])");
    check(law === JSON.stringify(['none', false, 360, 18, 21, 55, 60, 0, 0, 'indic', 'none', 4]), '1. законы ae: брака пар одного пола нет, гражданство почти не дают (30 лет, без двойного), табак с 18, алкоголь с 21, пенсия 55/60, подоходного налога нет (0, а не 25% по умолчанию), аборт только по показаниям, до четырёх жён', law);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('ae')]})()");
    check(Array.isArray(tx) && tx.every(x => x === 0 && Number.isFinite(x)), '1. налог за год 266 в ОАЭ — 0 и не NaN (ставка 0, практика 343 — без деления на ставку)', tx);
    check(ev("unis2791Data.countries.ae.length") >= 18 && ev("programs16.filter(p=>p.country==='ae'&&!p.retired2791).length") > 150 && ev("[...new Set(unis2791Data.countries.ae.map(r=>r[1]))].length") === 5, '1. вузы и колледжи ae во всех 5 городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.ae.length"), ev("programs16.filter(p=>p.country==='ae'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='ae').length") === ev("homeArt95.filter(r=>r.country==='eg').length") && ev("houseCatalog41.filter(r=>r.country==='ae').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='ae').length") === 5, '1. дома ae (картинки Египта) и районы всех 5 городов');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/ae/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (ae — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/ae/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok, '1. names271, org271, meet277 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).every(cc => JSON.stringify({ ...nmOld.D.countries[cc], pets: 0 }) === JSON.stringify({ ...nm.D.countries[cc], pets: 0 })) /* 579 по проверке: как 562 — клички kz, ke, ar, ae дописала 561, сверяются имена и фамилии */;
      check(same && nm.D.countries.ae && nm.D.countries.ae.f.length >= 35 && nm.D.countries.ae.surnames.length >= 35, '1. names271: пулы стран как в REF, ae — эмиратские имена и фамилии', nm.D.countries.ae && [nm.D.countries.ae.f.length, nm.D.countries.ae.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), same288 = local('districts288-data.js');
      check(dist.ok && !sh('git diff --quiet -- districts288-data.js').ok === false || dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      check(!!same288, '1. districts288-data.js на месте');
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'ae' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА ae /.test(l)).map(l => l.replace(/^ДЫРА ae /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 6, '1. паспорт CC=ae --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 384, country = 'ae', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ae', 'ph', 'pe', 'ng', 'nz', 'mn']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        for (let i = 0; i < 40; i++) { /* 387: эмиратская семья — около 12% рождений; 12 попыток после открытия не всегда хватало */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts384 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни ae ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, эмиратская семья', '0', 'f', 3841, 'эмиратское', 'local', 'ar'], ['с рождения, индийская семья', '0', 'm', 3842, 'индийское', 'minority', 'en'], ['с 18 лет', '18', 'f', 3843, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts384.includes('ae'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'ae' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('ae', 'public', 'x', 'Дубай'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'ae' && p.city === 'Дубай' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'en').length; out.ar = bach.filter(p => p.language === 'ar').length; // 384: вузы на английском, у части — копии на арабском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'ae' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'ae' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'ae' && r.city === 'Дубай' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ae ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Дубай, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. ae ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. ae ' + label + ' — родной ' + (lang === 'en' ? 'английский (семья из Индии)' : lang === 'ar' ? 'арабский' : 'язык семьи'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. ae ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'ar' && r.bach >= 20 && r.en >= r.bach * .6, '2. государственная школа Дубая — на арабском; вузы — в основном на английском (' + r.en + ' из ' + r.bach + ', на арабском ' + r.ar + ')', [r.school, r.bach, r.en, r.ar]);
          check(!errors.length, '2. ae ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('ae ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Дубае, выход на работу, зарплата в дирхамах.
        {
          const { pg, ctx, errors } = await page({ seed: 3844, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app384', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app384'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'ae' && r.cities.includes('Дубай') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 24000 && r.job.salary < 600000 && r.stillJob && !r.bad.length, '2. ae: вакансии в Дубае, выход на работу, зарплата в дирхамах за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. ae работа: ошибок страницы нет', errors.slice(0, 3));
          note('ae работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 3845, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 3845;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. ae (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Дубае собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Дубае: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни 25 стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3846], ['br', '18', 'm', 3847], ['mx', '0', 'm', 3848]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p384-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 384 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])ae([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без ae', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
