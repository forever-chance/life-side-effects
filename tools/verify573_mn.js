// Проверки сборки 573 «Монголия, К0 и Д1»: Монголия в реестре неготовой (ready:false), данные основы в таблицах игры.
//   node tools/verify573_mn.js           — с индексом цен 294
//   INF=off node tools/verify573_mn.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию ed8407b3 — сборка перед 573): данных mn нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=573, кэш 317.446 и новее, CHANGES-573, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у mn есть, страна не готова, деньги в согласованной мере, законы, вузы, дома, районы,
// сборщики собраны из источников, паспорт CC=mn --check-new — дыры только в каталогах культуры (Д3) и сознательных пропусках;
// 2 — браузер, mn: жизни с рождения (Улан-Батор) и с 18 лет по MONTHS мес. без ошибок и NaN, объявления, вузы, вакансии и выход на работу;
// 3 — прогноз на полгода = факт на семье в Улан-Баторе («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, kz с рождения — MONTHS мес. в REF и в 573 при
// window.__pendingCountries = ['pe', 'ng'] (открытые после REF; неготовые не нужны), JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'ed8407b3' /* 573: коммит перед 573 — данных mn нет */, INF = process.env.INF || '';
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

// Строки основы (docs/countries/mn/template.json) — путь значения у mn в контексте игры.
const D1 = ['adm345Country.mn', 'biz312Country.mn', 'businessMarket165.mn', 'camps307Country.mn', 'career337Country.mn', 'country16.mn', 
  'helpServices289.mn', 'teenBirth289.mn', 'teenLaw289.mn', 'teenUse289.mn', 'familyMean274.mn', 'courtCountries94.mn',
  'country331.mn', 'demography165.mn', 'schoolSys288.mn', 'div341Alim.mn', 'div341Prop.mn', 'tax341.mn', 'economy97.countries.mn',
  'elder311Country.mn', 'elder338Country.mn', 'emigr310Country.mn', 'fullHours28.mn', 'childPlacement143.mn', 'expansion95.mn',
  'familyRates133.mn', 'migrantOrigins17.mn', 'origins17.mn', 'citizenshipRules231.mn', 'familySize142.mn', 'family301Country.mn',
  'fert335Country.mn', 'fert335Fit.mn', 'finaleNorm309.mn', 'childAllowance150.mn', 'mortgageRates43.mn', 'parentLaw27519.mn', 'where27519.mn',
  'locative27521.mn', 'eggLaw27562.mn', 'leave27573.mn', 'leaseNotice27576.mn', 'marriageLaw27580.mn', 'wedCountry27580.mn',
  'alim27581.mn', 'forced27582.mn', 'pat27585.mn', 'polygamy27588.mn', 'inflation2943.rows.mn', 'loan349.mn', 'origins349.mn',
  'rights349.mn', 'countries.mn', 'fxRates86.mn', 'toCountry27536.mn', 'habits2811Country.mn', 'healthTable284.mn', 'cities.mn',
  'illness281Country.mn', 'inflation294Data.mn', 'jobs299.mn', 'jobs305.mn', 'justiceProfiles91.mn', 'theftExposure112.mn',
  'kin339Country.mn', 'marketBaselines98.mn', 'migr332Cit.mn', 'migr332Gen.mn', 'migr332Pmj.mn', 'money344Country.mn',
  'mortality2581Country.mn', 'mortality2581Violent.mn', 'extraNames256.mn', 'namingNotes256.mn', 'names271Data.countries.mn',
  'marryRates271.mn', 'news333Draft.mn', 'parents303Country.mn', 'pensionTable283.mn', 'pensionWork2831.mn', 'practice343Country.mn',
  'resid305.surgeon.mn', 'resid305.pediatrician.mn', 'resid305.obgyn.mn', 'resid305.anesthesiologist.mn',
  'resid305.psychiatrist.mn', 'resid305.radiologist.mn', 'nomad336.mn', 'remote336Country.mn', 'countryRights31.mn', 'romance316Country.mn',
  'schoolLanguageCatalog73.mn', 'socialCountry175.mn', 'socialHubs175.mn', 'student320Exam.mn', 'taxRates266.mn', 'travelRegions52.mn',
  'embryoLaw287.mn', 'vol348Blood.mn', 'vol348Country.mn', 'wallets308Country.mn', 'where278Holidays.mn', 'graduate322None.mn',
  'service321None.mn', 'resid305.doctor.mn',  'unis2791Data.countries.mn', 'org271Data.countries.mn', 'prof290Data.paths.doctor.mn', 'prof295Data.license.countries.doctor.mn',
  'districtCities288["Улан-Батор"]', 'smallPlaces288["Улан-Батор"]', 'cityCoordinates173.mn', 'travelDailyLocal100.mn', 'travelGateways113.mn',
  'decree319.mn', 'idol354Country.mn', 'bankRates344.mn', 'dip305.lawyer.mn', 'passport357.mn', 'entry349.mn',
  'corners.mn', 'places190["mn|Улан-Батор"]', 'cityNotes87["Улан-Батор"]', 'carMarkets95.mn', 'carCountry2759.mn', 'tourPoints2759.mn', 'climateCountry2772.mn',
  'view383Country.mn', 'wed359Country.mn', 'bday361Country.mn', 'kin339Holiday.mn', 'holiday303.mn', 'localCalendar99.mn', 'localOutings100.mn', 'tourDestinations102.mn',
  'concert292Data.tiers.mn', 'meet277Data.museums.mn', 'news333Real.filter(e=>e.cc==="mn")[0]'];
// Дыры паспорта CC=mn --check-new: каталоги культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|houseCrop553)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 573') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const own = (() => { try { return cp.execSync('git log --no-merges --format= --name-only ' + REF + '..HEAD --grep=573 -- "*.js"', { cwd: ROOT }).toString().split('\n'); } catch (e) { return null; } })(); /* слияние 569–573: после REF в ветку пришли и чужие сборки со своими ?v — проверяются только файлы коммитов этой сборки */
    const game = diff.filter(f => order.includes(f) && (!own || own.includes(f)));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(57[3-9]|5[89]\\d|[6-9]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && !bad.length, '0. ?v=573 у правленых файлов игры (' + game.length + ')', bad);
    check(require('./lib/ver454').cache(rd('offline-worker.js') || '', 446), '0. кэш life-offline-317.446 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('CLAUDE.md') || '';
    check(/573 «Монголия, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Монголия, основа с 573/.test(claude), '0. CLAUDE.md: сборка 573 и раздел «Монголия, основа»');
    check(!!rd('CHANGES-573.txt'), '0. CHANGES-573.txt');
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
    check(!miss.length, '1. строки основы у mn есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 573: Монголия не готова (ready:false) — Д2 и Д3 впереди */
    const openNg = !/\n\s*mn:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openNg ? (ev("countryReady357('mn')") === true && ev("countriesOf().includes('mn')") === true) : (ev("countryReady357('mn')") === false && ev("countriesOf().includes('mn')") === false && ev("countryRegistry356.meta.mn.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('mn')") === true && ev("!inGroup('mn','tropic')&&!inGroup('mn','south')&&!inGroup('mn','jusSoli')&&!inGroup('mn','americas')&&countryRegistry356.meta.mn.lang==='mn'&&countryRegistry356.meta.mn.region==='asia'") === true, '1. Монголия в реестре' + (openNg ? ' и готова' : ', но не готова (ready:false): нет в countriesOf() и в выборе') + '; язык монгольский, Азия, без групп и jus soli');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.mn.wage,salary:e.mn.salary,cost:C.mn.cost,Rng:R('mn'),Rde:R('de'),T:inflation2943.rows.mn.T,K:inflation2943.rows.mn.K,om:inflation2943.rows.mn.om,nu:inflation2943.rows.mn.nu,fx:fxRates86.mn,efx:e.mn.fx,cur:C.mn.currency,city:C.mn.city,first:cities.mn[0],lang:country16.mn[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rng / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === '₮' && m.city === 'Улан-Батор' && m.first === 'Улан-Батор' && m.lang === 'mn' && m.nu > .4 && m.nu < 1.2,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, тугрик, Улан-Батор — первый город, язык mn, nu по пробе', m);
    const ok3 = ev("(()=>{const d=resid305.doctor.mn,r=resid305.surgeon.mn,l=resid305.lawyer.mn;return d&&d[0]===24&&d[1]==='study'&&r&&r[0]>=36&&l&&l[1]==='job'&&!!prof295Data.license.countries.doctor.mn})()");
    check(ok3 === true, '1. стажировки mn: врач — резидентура 2 года, хирург — резидентура, адвокат — год у адвоката; допуск врача');
    const law = ev("JSON.stringify({same:law27580('mn',2025),dual:citizenshipRules231.mn.dual,months:citizenshipRules231.mn.months,tob:lawTeen289('mn',2025).tob,abort:lawTeen289('mn',2025).abort,retF:retireAge283('mn',2025,'f'),retM:retireAge283('mn',2025,'m'),tax:taxRate266('mn'),poly:poly27588('mn',2025).who,draft:news333Draft.mn.sel})");
    const L = JSON.parse(law || '{}');
    check(L.same === 'none' && L.dual === false && L.months >= 60 && L.retF === 59 && L.retM === 62 && L.tax > 0 && L.tax < .3 && L.draft > 0 && L.abort === 'req12', '1. законы mn: брака пар одного пола нет, двойного гражданства нет, пенсия 59/62 в 2025, налог есть, призыв есть, аборт до 12 недель', law);
    const nat = ev("JSON.stringify([native357.mn.lang,native357.mn.alt,native357.mn.altOrigins])");
    check(nat === JSON.stringify(['mn','kk',['казахское']]), '1. родной язык: монгольский, у казахских семей — казахский (native357.mn)', nat);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('mn')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 в Монголии — число, не NaN', tx);
    check(ev("unis2791Data.countries.mn.length") >= 15 && ev("programs16.filter(p=>p.country==='mn'&&!p.retired2791).length") > 100, '1. вузы mn (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.mn.length"), ev("programs16.filter(p=>p.country==='mn'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='mn').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='mn').length") === 7 && ev("cities.mn.length") === 7, '1. дома mn и районы всех 7 городов');
    // 573 по проверке: у каждой модели каталога mn — цена в carNew2759 (без строки — запасная формула 98); дома копий kz — в мере mn (их цены в тенге);
    // родовое имя монгольской семьи не склоняется и за границей; минимальная пенсия «всем» — социальная.
    const fx573 = ev("JSON.stringify({miss:carMarkets95.mn.filter(m=>!carNew2759[m]),prius:carNew2759['Toyota Prius'][1].mn<carNew2759['Toyota Corolla'][1].mn,house:(()=>{const a=houseCatalog41.find(r=>r.country==='mn'),b=a&&houseCatalog41.find(r=>r.id===a.id.replace('house-mn-','house-kz-'));return a&&b?a.purchase[0]/b.purchase[0]:0})(),k:expansion95.mn.profile.cost/expansion95.kz.profile.cost,fem:genderSurname256('Боржигин','f',cultureOf271({origins:['монгольское'],country:'ru',gender:'f'})),min:pensionTable283.mn.min.v})");
    const F5 = JSON.parse(fx573 || '{}');
    check(F5.miss && !F5.miss.length && F5.prius && Math.abs(F5.house / F5.k - 1) < .05 && F5.fem === 'Боржигин' && F5.min < .2, '1. по проверке: машины каталога mn — все в carNew2759, Prius дешевле Corolla; дома mn в мере mn (×' + (F5.k || 0).toFixed(2) + ' к kz); «Боржигин» у дочери в России; минимальная пенсия — социальная', fx573);
    check(ev("['монгольское','казахское'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].f.length>=10)&&demography165.mn.base['монгольское']>0&&demography165.mn.base['казахское']>0") === true, '1. происхождения монгольское и казахское — пулы имён и доли в демографии');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/mn/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (mn — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/mn/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'mn').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.mn && nm.D.countries.mn.f.length >= 40 && nm.D.countries.mn.surnames.length >= 20, '1. names271: пулы других стран как в REF, mn — монгольские имена и родовые имена (овог)', nm.D.countries.mn && [nm.D.countries.mn.f.length, nm.D.countries.mn.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'mn' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА mn /.test(l)).map(l => l.replace(/^ДЫРА mn /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 8, '1. паспорт CC=mn --check-new: дыры только в каталогах культуры Д3 и сознательных пропусках (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 573, country = 'mn', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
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
        for (let i = 0; i < 40; i++) { /* 573: казахская семья — несколько процентов рождений */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts573 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
        window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'savedAt' /* 573: время записи — не ход жизни */ || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
        window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out.slice(0, 10); };
      }, [seed, country, age, gender, mode, want]);
      return { pg, ctx, errors };
    }
    try {
      // ---------- 2. Жизни mn ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, монгольская семья', '0', 'f', 5731, 'монгольское', 'local', 'mn'], ['с рождения, казахская семья', '0', 'm', 5732, 'казахское', 'local', 'kk'], ['с 18 лет', '18', 'f', 5733, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts573.includes('mn'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'mn' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('mn', 'public', 'x', 'Улан-Батор'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'mn' && p.city === 'Улан-Батор' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'mn').length; out.ar = 0; // 573: вузы на монгольском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'mn' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'mn' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'mn' && r.city === 'Улан-Батор' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. mn ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Улан-Батор, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 10, '2. mn ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. mn ' + label + ' — родной ' + (lang === 'mn' ? 'монгольский' : lang === 'kk' ? 'казахский' : 'по семье'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. mn ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'mn' && r.bach >= 10 && r.en >= r.bach * .5, '2. государственная школа Улан-Батора и вузы — на монгольском (' + r.en + ' из ' + r.bach + ')', [r.school, r.bach, r.en]);
          check(!errors.length, '2. mn ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('mn ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Улан-Баторе, выход на работу, зарплата в тугриках.
        {
          const { pg, ctx, errors } = await page({ seed: 5734, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app573', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app573'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'mn' && r.cities.includes('Улан-Батор') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 3000000 && r.job.salary < 1e9 && r.stillJob && !r.bad.length, '2. mn: вакансии в Улан-Баторе, выход на работу, зарплата в тугриках за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. mn работа: ошибок страницы нет', errors.slice(0, 3));
          note('mn работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 5735, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 5735;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. mn (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Улан-Баторе собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Улан-Баторе: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5736], ['de', '18', 'm', 5737], ['kz', '0', 'm', 5738]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p573-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 573 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])mn([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без mn', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
