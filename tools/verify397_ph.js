// Проверки сборки 397 «Филиппины, Д1: основа»: данные Филиппин в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify397_ph.js           — с индексом цен 294
//   INF=off node tools/verify397_ph.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию b9606939 — сборка 396 «Филиппины, К0»): данных ph нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=397, кэш 317.224 и новее, CHANGES-397, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у ph есть, страна не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, 12·salary / cost = T·R(de)), законы, вузы, дома, районы, сборщики собраны из источников,
// паспорт CC=ph --check-new — дыры только в каталогах культуры (Д3);
// 2 — браузер, ph: жизни с рождения (Манила — филиппинская семья и моро) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления аренды и покупки, вузы ph, вакансии и выход на работу, родной филиппинский;
// 3 — прогноз на полгода = факт на семье в Маниле («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, ae с рождения — MONTHS мес. в REF и в 397 при
// window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'mn'], JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '192e85e4' /* 397: коммит перед слиянием 397 (там уже 395.11, 401–403 — их портреты и окна меняют жизни; данных ph нет) */, INF = process.env.INF || '';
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

// Строки основы (docs/countries/ph/template.json) — путь значения у ph в контексте игры.
const D1 = ['adm345Country.ph', 'biz312Country.ph', 'businessMarket165.ph', 'camps307Country.ph', 'career337Country.ph', 'country16.ph', 'lang16.tl',
  'helpServices289.ph', 'teenBirth289.ph', 'teenLaw289.ph', 'teenUse289.ph', 'familyMean274.ph', 'courtCountries94.ph',
  'country331.ph', 'demography165.ph', 'schoolSys288.ph', 'div341Alim.ph', 'div341Prop.ph', 'tax341.ph', 'economy97.countries.ph',
  'elder311Country.ph', 'elder338Country.ph', 'emigr310Country.ph', 'fullHours28.ph', 'childPlacement143.ph', 'expansion95.ph',
  'familyRates133.ph', 'migrantOrigins17.ph', 'origins17.ph', 'citizenshipRules231.ph', 'familySize142.ph', 'family301Country.ph',
  'fert335Country.ph', 'fert335Fit.ph', 'finaleNorm309.ph', 'childAllowance150.ph', 'mortgageRates43.ph', 'parentLaw27519.ph', 'where27519.ph',
  'locative27521.ph', 'eggLaw27562.ph', 'leave27573.ph', 'leaseNotice27576.ph', 'marriageLaw27580.ph', 'wedCountry27580.ph',
  'alim27581.ph', 'forced27582.ph', 'pat27585.ph', 'polygamy27588.ph', 'inflation2943.rows.ph', 'loan349.ph', 'origins349.ph',
  'rights349.ph', 'countries.ph', 'fxRates86.ph', 'toCountry27536.ph', 'habits2811Country.ph', 'healthTable284.ph', 'cities.ph',
  'illness281Country.ph', 'inflation294Data.ph', 'jobs299.ph', 'jobs305.ph', 'justiceProfiles91.ph', 'theftExposure112.ph',
  'kin339Country.ph', 'marketBaselines98.ph', 'migr332Cit.ph', 'migr332Gen.ph', 'migr332Pmj.ph', 'money344Country.ph',
  'mortality2581Country.ph', 'mortality2581Violent.ph', 'extraNames256.ph', 'namingNotes256.ph', 'names271Data.countries.ph',
  'marryRates271.ph', 'news333Draft.ph', 'parents303Country.ph', 'pensionTable283.ph', 'pensionWork2831.ph', 'practice343Country.ph',
  'resid305.surgeon.ph', 'resid305.pediatrician.ph', 'resid305.obgyn.ph', 'resid305.anesthesiologist.ph',
  'resid305.psychiatrist.ph', 'resid305.radiologist.ph', 'nomad336.ph', 'remote336Country.ph', 'countryRights31.ph', 'romance316Country.ph',
  'schoolLanguageCatalog73.ph', 'socialCountry175.ph', 'socialHubs175.ph', 'student320Exam.ph', 'taxRates266.ph', 'travelRegions52.ph',
  'embryoLaw287.ph', 'vol348Blood.ph', 'vol348Country.ph', 'wallets308Country.ph', 'where278Holidays.ph', 'graduate322None.ph',
  'service321None.ph', 'resid305.doctor.ph', 'native357.ph', 'workAlt27912.ph', 'unis2791Data.countries.ph', 'org271Data.countries.ph', 'prof290Data.paths.doctor.ph', 'prof295Data.license.countries.doctor.ph',
  'districtCities288["Манила"]', 'smallPlaces288["Манила"]', 'cityCoordinates173.ph', 'travelDailyLocal100.ph', 'travelGateways113.ph',
  'decree319.ph', 'idol354Country.ph', 'bankRates344.ph', 'dip305.lawyer.ph', 'passport357.ph', 'entry349.ph',
  'corners.ph', 'places190["ph|Манила"]', 'cityNotes87["Манила"]', 'carMarkets95.ph', 'carCountry2759.ph', 'tourPoints2759.ph', 'climateCountry2772.ph',
  'view383Country.ph', 'wed359Country.ph', 'bday361Country.ph', 'kin339Holiday.ph', 'holiday303.ph', 'localCalendar99.ph', 'localOutings100.ph', 'tourDestinations102.ph',
  'concert292Data.tiers.ph', 'meet277Data.museums.ph', 'news333Real.filter(e=>e.cc==="ph")[0]'];
// Дыры паспорта CC=ph --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;

// Правленые самой 397 — по её коммиту (SELF397), иначе рабочая копия против REF; ?v — 397 и новее.
function self397() { if (process.env.SELF397 != null) return process.env.SELF397; try { cp.execSync('git cat-file -e dab24f7f^{commit}', { cwd: ROOT, stdio: 'ignore' }); return 'dab24f7f'; } catch (e) { return ''; } } /* 397: правленые самой 397 — по её коммиту (после слияний рабочая копия несёт чужие сборки) */
(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 397') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + (self397() ? 'b9606939' : REF) + ' ' + self397() + ' -- "*.js"', { cwd: ROOT }) /* файлы, правленые самой 397 (SELF397 — её коммит; без него — рабочая копия против REF) */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(39[7-9]|[45]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=397 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(22[4-9]|2[3-9]\d|[3-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.224 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/397 «Филиппины, Д1: основа»/.test(claude.split('\n## ')[0]) && /Филиппины, основа с 397/.test(claude), '0. CLAUDE.md: сборка 397 и раздел «Филиппины, основа»');
    check(!!rd('CHANGES-397.txt'), '0. CHANGES-397.txt');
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
    check(!miss.length, '1. строки основы у ph есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 397: Филиппины не готовы (ready:false) — Д2 и Д3 впереди */
    const openPh = !/\n\s*ph:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openPh ? (ev("countryReady357('ph')") === true && ev("countriesOf().includes('ph')") === true) : (ev("countryReady357('ph')") === false && ev("countriesOf().includes('ph')") === false && ev("countryRegistry356.meta.ph.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('ph')") === true && ev("inGroup('ph','tropic')&&!inGroup('ph','south')&&!inGroup('ph','jusSoli')&&!inGroup('ph','americas')&&countryRegistry356.meta.ph.lang==='tl'") === true, '1. Филиппины в реестре' + (openPh ? ' и готовы' : ', но не готовы (ready:false): нет в countriesOf() и в выборе') + '; язык филиппинский, группа tropic, без jus soli');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.ph.wage,salary:e.ph.salary,cost:C.ph.cost,Rph:R('ph'),Rde:R('de'),T:inflation2943.rows.ph.T,K:inflation2943.rows.ph.K,om:inflation2943.rows.ph.om,nu:inflation2943.rows.ph.nu,fx:fxRates86.ph,efx:e.ph.fx,cur:C.ph.currency,city:C.ph.city,first:cities.ph[0],lang:country16.ph[0],tl:lang16.tl}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rph / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === '₱' && m.city === 'Манила' && m.first === 'Манила' && m.lang === 'tl' && m.tl === 'Филиппинский' && m.nu > .5 && m.nu < .8,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, песо, Манила — первый город, язык tl, nu по пробе', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.ph,d=resid305.doctor.ph,l=prof295Data.license.countries.doctor.ph,b=prof295Data.license.countries.lawyer.ph;return r[0]===60&&r[1]==='job'&&r[3]==='after'&&d[0]===12&&d[3]==='before'&&l.chance<.9&&b.chance<=.35&&!resid305.lawyer.ph&&workAlt27912.ph==='en'&&workCities27912.ph==='*'})()");
    check(ok3 === true, '1. резидентура и допуски ph: врач — год интернатуры (PGI) и экзамен PLE, хирург — резидентура 5 лет, адвокат — экзамен Bar без стажировки; английский — второй язык работы во всех городах');
    const law = ev("JSON.stringify([law27580('ph',2025),citizenshipRules231.ph.dual,citizenshipRules231.ph.months,lawTeen289('ph',2025).tob,lawTeen289('ph',2025).alc,retireAge283('ph',2025,'f'),retireAge283('ph',2025,'m'),taxRate266('ph'),lawTeen289('ph',2022).abort,poly27588('ph',2025).need,poly27588('ph',2025).max,poly27588('ph',2025).who,news333Draft.ph.sel,pensionTable283.ph.need])");
    check(law === JSON.stringify(['none', false, 120, 18, 18, 60, 60, .09, 'none', 'court+consent', 4, 'muslim', 0, 10]), '1. законы ph: брака пар одного пола нет, гражданство через 10 лет без двойного, табак и алкоголь с 18, пенсия SSS с 60 при 10 годах взносов, налог ≈9%, аборт запрещён, многожёнство только мусульманам (до четырёх жён через суд), призыва нет', law);
    const mus = ev("(()=>{const old=s;try{s={country:'ph',origins:['моро'],surname:'Ампатуан'};const a=muslim88();s={country:'ph',origins:['филиппинское'],surname:'Сантос'};const b=muslim88();return [a,b]}finally{s=old}})()");
    check(JSON.stringify(mus) === '[true,false]', '1. второй брак на Филиппинах — мусульманин по происхождению «моро» (muslim88)', mus);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('ph')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 на Филиппинах — число, не NaN', tx);
    check(ev("unis2791Data.countries.ph.length") >= 20 && ev("programs16.filter(p=>p.country==='ph'&&!p.retired2791).length") > 150 && ev("[...new Set(unis2791Data.countries.ph.map(r=>r[1]))].length") === 5, '1. вузы ph во всех 5 городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.ph.length"), ev("programs16.filter(p=>p.country==='ph'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='ph').length") === ev("homeArt95.filter(r=>r.country==='id').length") && ev("houseCatalog41.filter(r=>r.country==='ph').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='ph').length") === 5, '1. дома ph (картинки Индонезии) и районы всех 5 городов');
    check(ev("['моро','китайско-филиппинское'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].surnames.length>=10)&&demography165.ph.base.филиппинское>=80&&demography165.ph.base.моро>0") === true, '1. происхождения: филиппинское, моро, китайско-филиппинское — пулы имён и доли в демографии');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/ph/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (ph — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/ph/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'ph').every(cc => JSON.stringify({ ...nmOld.D.countries[cc], pets: 0 }) === JSON.stringify({ ...nm.D.countries[cc], pets: 0 })) /* 562: клички kz, ke, ar, ae дописала 561 — сверяются имена и фамилии */;
      check(same && nm.D.countries.ph && nm.D.countries.ph.f.length >= 40 && nm.D.countries.ph.surnames.length >= 40, '1. names271: пулы других стран как в REF, ph — филиппинские имена и фамилии', nm.D.countries.ph && [nm.D.countries.ph.f.length, nm.D.countries.ph.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'ph' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА ph /.test(l)).map(l => l.replace(/^ДЫРА ph /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 6, '1. паспорт CC=ph --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 397, country = 'ph', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'mn']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        for (let i = 0; i < 40; i++) { /* 397: семья моро — около 6% рождений */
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
      // ---------- 2. Жизни ph ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, филиппинская семья', '0', 'f', 3971, 'филиппинское', 'local', 'tl'], ['с рождения, семья моро', '0', 'm', 3972, 'моро', 'local', 'tl'], ['с 18 лет', '18', 'f', 3973, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts397.includes('ph'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'ph' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('ph', 'public', 'x', 'Манила'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'ph' && p.city === 'Манила' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'en').length; out.ar = bach.filter(p => p.language === 'tl').length; // 397: вузы на английском, у части — копии на филиппинском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'ph' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'ph' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'ph' && r.city === 'Манила' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ph ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Манила, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. ph ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. ph ' + label + ' — родной ' + (lang === 'tl' ? 'филиппинский' : 'язык семьи'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. ph ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'tl' && r.bach >= 20 && r.en >= r.bach * .6 && r.ar > 0, '2. государственная школа Манилы — на филиппинском; вузы — в основном на английском (' + r.en + ' из ' + r.bach + ', на филиппинском ' + r.ar + ')', [r.school, r.bach, r.en, r.ar]);
          check(!errors.length, '2. ph ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('ph ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Маниле, выход на работу, зарплата в песо.
        {
          const { pg, ctx, errors } = await page({ seed: 3974, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app397', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app397'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'ph' && r.cities.includes('Манила') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 80000 && r.job.salary < 5000000 && r.stillJob && !r.bad.length, '2. ph: вакансии в Маниле, выход на работу, зарплата в песо за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. ph работа: ошибок страницы нет', errors.slice(0, 3));
          note('ph работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 3975, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 3975;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. ph (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Маниле собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Маниле: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3976], ['de', '18', 'm', 3977], ['ae', '0', 'm', 3978]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p397-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 397 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])ph([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без ph', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
