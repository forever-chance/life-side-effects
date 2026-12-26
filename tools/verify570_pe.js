// Проверки сборки 570 «Перу, К0 и Д1»: данные Перу в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify570_pe.js           — с индексом цен 294
//   INF=off node tools/verify570_pe.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию 9348d22d — слияние 567, до 570): данных pe нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=570, кэш 317.443 и новее, CHANGES-570, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у pe есть, страна не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, 12·salary / cost = T·R(de)), законы, вузы, дома, районы, сборщики собраны из источников,
// паспорт CC=pe --check-new — дыры только в каталогах культуры (Д3) и houseCrop553;
// 2 — браузер, pe: жизни с рождения (Лима — перуанская семья и кечуа) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления аренды и покупки, вузы pe, вакансии и выход на работу, родной испанский;
// 3 — прогноз на полгода = факт на семье в Лиме («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, ar с рождения, mx с 18 — MONTHS мес. в REF и в 570 при
// window.__pendingCountries = ['pe', 'ng'] (открытые после REF; неготовые не нужны), JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '9348d22d' /* 570: слияние 567 — сборка перед 570, данных pe нет */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60), FC = +(process.env.FC || 12) /* 570 по проверке: прогноз = факт на год (FC=6 — полгода, как было) */;
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };

// Строки основы (docs/countries/pe/template.json) — путь значения у pe в контексте игры.
const D1 = ['adm345Country.pe', 'biz312Country.pe', 'businessMarket165.pe', 'camps307Country.pe', 'career337Country.pe', 'country16.pe', 
  'helpServices289.pe', 'teenBirth289.pe', 'teenLaw289.pe', 'teenUse289.pe', 'familyMean274.pe', 'courtCountries94.pe',
  'country331.pe', 'demography165.pe', 'schoolSys288.pe', 'div341Alim.pe', 'div341Prop.pe', 'tax341.pe', 'economy97.countries.pe',
  'elder311Country.pe', 'elder338Country.pe', 'emigr310Country.pe', 'fullHours28.pe', 'childPlacement143.pe', 'expansion95.pe',
  'familyRates133.pe', 'migrantOrigins17.pe', 'origins17.pe', 'citizenshipRules231.pe', 'familySize142.pe', 'family301Country.pe',
  'fert335Country.pe', 'fert335Fit.pe', 'finaleNorm309.pe', 'childAllowance150.pe', 'mortgageRates43.pe', 'parentLaw27519.pe', 'where27519.pe',
  'locative27521.pe', 'eggLaw27562.pe', 'leave27573.pe', 'leaseNotice27576.pe', 'marriageLaw27580.pe', 'wedCountry27580.pe',
  'alim27581.pe', 'forced27582.pe', 'pat27585.pe', 'polygamy27588.pe', 'inflation2943.rows.pe', 'loan349.pe', 'origins349.pe',
  'rights349.pe', 'countries.pe', 'fxRates86.pe', 'toCountry27536.pe', 'habits2811Country.pe', 'healthTable284.pe', 'cities.pe',
  'illness281Country.pe', 'inflation294Data.pe', 'jobs299.pe', 'jobs305.pe', 'justiceProfiles91.pe', 'theftExposure112.pe',
  'kin339Country.pe', 'marketBaselines98.pe', 'migr332Cit.pe', 'migr332Gen.pe', 'migr332Pmj.pe', 'money344Country.pe',
  'mortality2581Country.pe', 'mortality2581Violent.pe', 'extraNames256.pe', 'namingNotes256.pe', 'names271Data.countries.pe',
  'marryRates271.pe', 'news333Draft.pe', 'parents303Country.pe', 'pensionTable283.pe', 'pensionWork2831.pe', 'practice343Country.pe',
  'resid305.surgeon.pe', 'resid305.pediatrician.pe', 'resid305.obgyn.pe', 'resid305.anesthesiologist.pe',
  'resid305.psychiatrist.pe', 'resid305.radiologist.pe', 'nomad336.pe', 'remote336Country.pe', 'countryRights31.pe', 'romance316Country.pe',
  'schoolLanguageCatalog73.pe', 'socialCountry175.pe', 'socialHubs175.pe', 'student320Exam.pe', 'taxRates266.pe', 'travelRegions52.pe',
  'embryoLaw287.pe', 'vol348Blood.pe', 'vol348Country.pe', 'wallets308Country.pe', 'where278Holidays.pe', 'graduate322None.pe',
  'service321.pe.profs.doctor', 'unis2791Data.countries.pe', 'org271Data.countries.pe', 'prof290Data.paths.doctor.pe', 'prof295Data.license.countries.doctor.pe',
  'districtCities288["Лима"]', 'smallPlaces288["Лима"]', 'cityCoordinates173.pe', 'travelDailyLocal100.pe', 'travelGateways113.pe',
  'decree319.pe', 'idol354Country.pe', 'bankRates344.pe', 'dip305.lawyer.pe', 'passport357.pe', 'entry349.pe',
  'corners.pe', 'places190["pe|Лима"]', 'cityNotes87["Лима"]', 'carMarkets95.pe', 'carCountry2759.pe', 'tourPoints2759.pe', 'climateCountry2772.pe',
  'view383Country.pe', 'wed359Country.pe', 'bday361Country.pe', 'kin339Holiday.pe', 'holiday303.pe', 'localCalendar99.pe', 'localOutings100.pe', 'tourDestinations102.pe',
  'concert292Data.tiers.pe', 'meet277Data.museums.pe', 'news333Real.filter(e=>e.cc==="pe")[0]'];
// Дыры паспорта CC=pe --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|houseCrop553)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 570') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const own = (() => { try { return cp.execSync('git log --format= --name-only ' + REF + '..HEAD --grep=570 -- "*.js"', { cwd: ROOT }).toString().split('\n'); } catch (e) { return null; } })();
    const game = diff.filter(f => order.includes(f) && (!own || own.includes(f) || !/^fixes56[23]\.js$/.test(f)));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(57\\d|5[89]\\d|[6-9]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=570 у правленых файлов игры (' + game.length + ')', bad);
    check(require('./lib/ver454').cache(rd('offline-worker.js') || '', 443), '0. кэш life-offline-317.443 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('CLAUDE.md') || '';
    check(/570 «Перу, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Перу, основа с 570/.test(claude), '0. CLAUDE.md: сборка 570 и раздел «Перу, основа»');
    check(!!rd('CHANGES-570.txt'), '0. CHANGES-570.txt');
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
    check(!miss.length, '1. строки основы у pe есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 570: Перу не готово (ready:false) — Д2 и Д3 впереди */
    const openPe = !/\n\s*pe:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openPe ? (ev("countryReady357('pe')") === true && ev("countriesOf().includes('pe')") === true) : (ev("countryReady357('pe')") === false && ev("countriesOf().includes('pe')") === false && ev("countryRegistry356.meta.pe.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('pe')") === true && ev("inGroup('pe','south')&&inGroup('pe','jusSoli')&&inGroup('pe','americas')&&inGroup('pe','birthSurname')&&!inGroup('pe','tropic')&&countryRegistry356.meta.pe.lang==='es'&&countryRegistry356.meta.pe.region==='sa'") === true, '1. Перу в реестре' + (openPe ? ' и готово' : ', но не готово (ready:false): нет в countriesOf() и в выборе') + '; испанский, Южная Америка, юг, jus soli, две фамилии');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.pe.wage,salary:e.pe.salary,cost:C.pe.cost,Rpe:R('pe'),Rde:R('de'),T:inflation2943.rows.pe.T,K:inflation2943.rows.pe.K,om:inflation2943.rows.pe.om,nu:inflation2943.rows.pe.nu,fx:fxRates86.pe,efx:e.pe.fx,cur:C.pe.currency,city:C.pe.city,first:cities.pe[0],lang:country16.pe[0],n:cities.pe.length}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rpe / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === 'S/' && m.city === 'Лима' && m.first === 'Лима' && m.n === 7 && m.lang === 'es' && m.nu > .6 && m.nu < 1,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, соль, Лима — первый из 7 городов, nu по пробе', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.pe,l=prof295Data.license.countries.doctor.pe,sv=service321.pe.profs.doctor;return r[0]===48&&r[1]==='job'&&r[3]==='after'&&!resid305.doctor.pe&&!resid305.lawyer.pe&&l.chance<.9&&sv[0]===12&&!service321None.pe})()");
    check(ok3 === true, '1. пути pe: врач — экзамен ENAM без ординатуры, потом SERUMS (обязательная служба 12 мес.), хирург — резидентура 4 года, адвокат — без стажировки');
    const law = ev("JSON.stringify([law27580('pe',2025),citizenshipRules231.pe.dual,lawTeen289('pe',2025).tob,lawTeen289('pe',2025).alc,retireAge283('pe',2025,'f'),retireAge283('pe',2025,'m'),taxRate266('pe'),lawTeen289('pe',2022).abort,poly27588('pe',2025).need,divorceLaw397('pe',2025)])");
    check(law === JSON.stringify(['none', true, 18, 18, 65, 65, .07, 'none', 'no', 'divorce']), '1. законы pe: брака пар одного пола нет, двойное гражданство можно, табак и алкоголь с 18, пенсия ONP с 65, налог ≈7%, аборт запрещён, многожёнства нет, развод есть', law);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('pe')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 в Перу — число, не NaN', tx);
    check(ev("unis2791Data.countries.pe.length") >= 20 && ev("programs16.filter(p=>p.country==='pe'&&!p.retired2791).length") > 150 && ev("[...new Set(unis2791Data.countries.pe.map(r=>r[1]))].length") === 7, '1. вузы pe во всех 7 городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.pe.length"), ev("programs16.filter(p=>p.country==='pe'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='pe').length") === ev("houseCatalog41.filter(r=>r.country==='mx').length") && ev("houseCatalog41.filter(r=>r.country==='pe').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='pe').length") === 7, '1. дома pe (по образцу Мексики) и районы всех 7 городов');
    check(ev("['кечуа','аймара'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].surnames.length>=10)&&demography165.pe.base.перуанское>=50&&demography165.pe.base.кечуа>0") === true, '1. происхождения: перуанское, кечуа, аймара — пулы имён и доли в демографии');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/pe/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (pe — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/pe/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'pe').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.pe && nm.D.countries.pe.f.length >= 30 && nm.D.countries.pe.surnames.length >= 30, '1. names271: пулы других стран как в REF, pe — перуанские имена и фамилии', nm.D.countries.pe && [nm.D.countries.pe.f.length, nm.D.countries.pe.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'pe' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА pe /.test(l)).map(l => l.replace(/^ДЫРА pe /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 7, '1. паспорт CC=pe --check-new: дыры только в каталогах культуры Д3 и houseCrop553 (' + holes.length + ')', left);
      const chk = sh('node tools/country_passport.js --check'), strict = sh('node tools/country_passport.js --check --strict');
      check(chk.ok, '1. country_passport.js --check (готовые страны) — выход 0', chk.out.slice(-300));
      note('--check --strict (готовые): ' + (strict.ok ? 'выход 0' : 'выход 1 — ' + strict.out.slice(-200)));
    }
  }
  // ---------- 2–4. Браузер ----------
  if (on(2) || on(3) || on(4)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 570, country = 'pe', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['pe', 'ng']; /* §4 — открытые после REF (pe — 579, ng — 582); неготовые jm, mn, nz перечислять не нужно (582 по проверке) */ }, [INF, all]);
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
        for (let i = 0; i < 40; i++) { /* 570: семья кечуа — часть рождений */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts570 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни pe ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, перуанская семья', '0', 'f', 5701, 'перуанское', 'local', 'es'], ['с рождения, семья кечуа', '0', 'm', 5702, 'кечуа', 'local', 'es'], ['с 18 лет', '18', 'f', 5703, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts570.includes('pe'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'pe' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('pe', 'public', 'x', 'Лима'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'pe' && p.city === 'Лима' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'es').length; out.ar = 0; // 570: вузы Перу — на испанском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'pe' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'pe' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'pe' && r.city === 'Лима' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. pe ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Лима, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. pe ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. pe ' + label + ' — родной ' + (lang === 'es' ? 'испанский' : 'язык семьи'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. pe ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'es' && r.bach >= 10 && r.en >= r.bach * .8, '2. государственная школа Лимы — на испанском; вузы — на испанском (' + r.en + ' из ' + r.bach + ')', [r.school, r.bach, r.en]);
          check(!errors.length, '2. pe ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('pe ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Лиме, выход на работу, зарплата в песо.
        {
          const { pg, ctx, errors } = await page({ seed: 5704, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app570', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app570'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'pe' && r.cities.includes('Лима') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 6000 && r.job.salary < 600000 && r.stillJob && !r.bad.length, '2. pe: вакансии в Лиме, выход на работу, зарплата в солях за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. pe работа: ошибок страницы нет', errors.slice(0, 3));
          note('pe работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 5705, age: '18', gender: 'f' });
        const r = await pg.evaluate(([FAMILY, FC]) => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 5705;
          const R = __family({});
          /* 570 по проверке: за год партнёр может сам решить переехать (autonomy55, окно 275.60 «… хочет переехать») — такого
             решения прогноз 27514 не знает (общий хвост, не Перу); проверка — о деньгах, поэтому новые решения партнёра на год отложены. */
          { const P = typeof currentPartner === 'function' ? currentPartner() : null; if (P && typeof adultState55 === 'function') adultState55(P); if (P && P.agency55) P.agency55.nextReview = s.clock.ticks + FC + 1; }
          const F = forecast27514(FC), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < FC; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, [FAMILY, FC]).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === FC && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. pe (' + r.city + '): прогноз на ' + FC + ' мес. = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Лиме собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Лиме: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5706], ['de', '18', 'm', 5707], ['ar', '0', 'm', 5708], ['mx', '18', 'f', 5709]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p570-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 570 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])pe([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без pe', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
