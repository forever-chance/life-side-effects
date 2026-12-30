// Проверки сборки 569 «Нигерия, К0 и Д1»: Нигерия в реестре неготовой (ready:false), данные основы в таблицах игры.
//   node tools/verify569_ng.js           — с индексом цен 294
//   INF=off node tools/verify569_ng.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию 2bc9349b — сборка перед 569): данных ng нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=569, кэш 317.442 и новее, CHANGES-569, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у ng есть, страна не готова, деньги в согласованной мере, законы, вузы, дома, районы,
// сборщики собраны из источников, паспорт CC=ng --check-new — дыры только в каталогах культуры (Д3) и сознательных пропусках;
// 2 — браузер, ng: жизни с рождения (Лагос) и с 18 лет по MONTHS мес. без ошибок и NaN, объявления, вузы, вакансии и выход на работу;
// 3 — прогноз на полгода = факт на семье в Лагосе («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, ke с рождения — MONTHS мес. в REF и в 569 при
// window.__pendingCountries = ['pe', 'ng', 'jm', 'mn', 'nz', 'sg'], JSON.stringify(s) побайтово с поправкой цен 585 (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '2bc9349b' /* 569: коммит перед 569 — данных ng нет */, INF = process.env.INF || '';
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

// Строки основы (docs/countries/ng/template.json) — путь значения у ng в контексте игры.
const D1 = ['adm345Country.ng', 'biz312Country.ng', 'businessMarket165.ng', 'camps307Country.ng', 'career337Country.ng', 'country16.ng', 
  'helpServices289.ng', 'teenBirth289.ng', 'teenLaw289.ng', 'teenUse289.ng', 'familyMean274.ng', 'courtCountries94.ng',
  'country331.ng', 'demography165.ng', 'schoolSys288.ng', 'div341Alim.ng', 'div341Prop.ng', 'tax341.ng', 'economy97.countries.ng',
  'elder311Country.ng', 'elder338Country.ng', 'emigr310Country.ng', 'fullHours28.ng', 'childPlacement143.ng', 'expansion95.ng',
  'familyRates133.ng', 'migrantOrigins17.ng', 'origins17.ng', 'citizenshipRules231.ng', 'familySize142.ng', 'family301Country.ng',
  'fert335Country.ng', 'fert335Fit.ng', 'finaleNorm309.ng', 'childAllowance150.ng', 'mortgageRates43.ng', 'parentLaw27519.ng', 'where27519.ng',
  'locative27521.ng', 'eggLaw27562.ng', 'leave27573.ng', 'leaseNotice27576.ng', 'marriageLaw27580.ng', 'wedCountry27580.ng',
  'alim27581.ng', 'forced27582.ng', 'pat27585.ng', 'polygamy27588.ng', 'inflation2943.rows.ng', 'loan349.ng', 'origins349.ng',
  'rights349.ng', 'countries.ng', 'fxRates86.ng', 'toCountry27536.ng', 'habits2811Country.ng', 'healthTable284.ng', 'cities.ng',
  'illness281Country.ng', 'inflation294Data.ng', 'jobs299.ng', 'jobs305.ng', 'justiceProfiles91.ng', 'theftExposure112.ng',
  'kin339Country.ng', 'marketBaselines98.ng', 'migr332Cit.ng', 'migr332Gen.ng', 'migr332Pmj.ng', 'money344Country.ng',
  'mortality2581Country.ng', 'mortality2581Violent.ng', 'extraNames256.ng', 'namingNotes256.ng', 'names271Data.countries.ng',
  'marryRates271.ng', 'news333Draft.ng', 'parents303Country.ng', 'pensionTable283.ng', 'pensionWork2831.ng', 'practice343Country.ng',
  'resid305.surgeon.ng', 'resid305.pediatrician.ng', 'resid305.obgyn.ng', 'resid305.anesthesiologist.ng',
  'resid305.psychiatrist.ng', 'resid305.radiologist.ng', 'nomad336.ng', 'remote336Country.ng', 'countryRights31.ng', 'romance316Country.ng',
  'schoolLanguageCatalog73.ng', 'socialCountry175.ng', 'socialHubs175.ng', 'student320Exam.ng', 'taxRates266.ng', 'travelRegions52.ng',
  'embryoLaw287.ng', 'vol348Blood.ng', 'vol348Country.ng', 'wallets308Country.ng', 'where278Holidays.ng', 'graduate322None.ng',
  'service321None.ng', 'resid305.doctor.ng',  'unis2791Data.countries.ng', 'org271Data.countries.ng', 'prof290Data.paths.doctor.ng', 'prof295Data.license.countries.doctor.ng',
  'districtCities288["Лагос"]', 'smallPlaces288["Лагос"]', 'cityCoordinates173.ng', 'travelDailyLocal100.ng', 'travelGateways113.ng',
  'decree319.ng', 'idol354Country.ng', 'bankRates344.ng', 'dip305.lawyer.ng', 'passport357.ng', 'entry349.ng',
  'corners.ng', 'places190["ng|Лагос"]', 'cityNotes87["Лагос"]', 'carMarkets95.ng', 'carCountry2759.ng', 'tourPoints2759.ng', 'climateCountry2772.ng',
  'view383Country.ng', 'wed359Country.ng', 'bday361Country.ng', 'kin339Holiday.ng', 'holiday303.ng', 'localCalendar99.ng', 'localOutings100.ng', 'tourDestinations102.ng',
  'concert292Data.tiers.ng', 'meet277Data.museums.ng', 'news333Real.filter(e=>e.cc==="ng")[0]'];
// Дыры паспорта CC=ng --check-new: только каталоги культуры (Д3). 569 по проверке: шаблонные вузы переименованы (renamedUnis271),
// обрезка картинок домов — сознательный пропуск паспорта (houseCrop553).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 569') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const own = (() => { try { return cp.execSync('git log --no-merges --format= --name-only ' + REF + '..HEAD --grep=569 -- "*.js"', { cwd: ROOT }).toString().split('\n'); } catch (e) { return null; } })(); /* слияние 569 и 572: после REF в ветку пришли и чужие сборки (570, 562, 563, 567) со своими ?v — проверяются только файлы коммитов этой сборки */
    const game = diff.filter(f => order.includes(f) && (!own || own.includes(f)));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(569|5[7-9]\\d|[6-9]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 60 && !bad.length, '0. ?v=569 у правленых файлов игры (' + game.length + ')', bad);
    check(require('./lib/ver454').cache(rd('offline-worker.js') || '', 442), '0. кэш life-offline-317.442 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/569 «Нигерия, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Нигерия, основа с 569/.test(claude), '0. CLAUDE.md: сборка 569 и раздел «Нигерия, основа»');
    check(!!rd('CHANGES-569.txt'), '0. CHANGES-569.txt');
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
    check(!miss.length, '1. строки основы у ng есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 569: Нигерия не готова (ready:false) — Д2 и Д3 впереди */
    const openNg = !/\n\s*ng:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openNg ? (ev("countryReady357('ng')") === true && ev("countriesOf().includes('ng')") === true) : (ev("countryReady357('ng')") === false && ev("countriesOf().includes('ng')") === false && ev("countryRegistry356.meta.ng.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('ng')") === true && ev("inGroup('ng','tropic')&&!inGroup('ng','south')&&!inGroup('ng','jusSoli')&&!inGroup('ng','americas')&&countryRegistry356.meta.ng.lang==='en'&&countryRegistry356.meta.ng.region==='africa'") === true, '1. Нигерия в реестре' + (openNg ? ' и готова' : ', но не готова (ready:false): нет в countriesOf() и в выборе') + '; язык английский, Африка, группа tropic, без jus soli');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.ng.wage,salary:e.ng.salary,cost:C.ng.cost,Rng:R('ng'),Rde:R('de'),T:inflation2943.rows.ng.T,K:inflation2943.rows.ng.K,om:inflation2943.rows.ng.om,nu:inflation2943.rows.ng.nu,fx:fxRates86.ng,efx:e.ng.fx,cur:C.ng.currency,city:C.ng.city,first:cities.ng[0],lang:country16.ng[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rng / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === '₦' && m.city === 'Лагос' && m.first === 'Лагос' && m.lang === 'en' && m.nu > .45 && m.nu < .7,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, найра, Лагос — первый город, язык en, nu по пробе', m);
    const ok3 = ev("(()=>{const d=resid305.doctor.ng,r=resid305.surgeon.ng,l=resid305.lawyer.ng;return d&&d[0]===12&&d[1]==='job'&&r&&r[0]>=48&&l&&l[1]==='study'&&!!prof295Data.license.countries.doctor.ng})()");
    check(ok3 === true, '1. стажировки ng: врач — год интернатуры (housemanship), хирург — резидентура, адвокат — Нигерийская школа права; допуск врача MDCN');
    const law = ev("JSON.stringify({same:law27580('ng',2025),dual:citizenshipRules231.ng.dual,months:citizenshipRules231.ng.months,tob:lawTeen289('ng',2025).tob,abort:lawTeen289('ng',2025).abort,retF:retireAge283('ng',2025,'f'),retM:retireAge283('ng',2025,'m'),tax:taxRate266('ng'),poly:poly27588('ng',2025).who,draft:news333Draft.ng.sel})");
    const L = JSON.parse(law || '{}');
    check(L.same === 'none' && L.dual === false && L.months >= 120 && L.retF === 60 && L.retM === 60 && L.tax > 0 && L.tax < .3 && L.poly && L.poly !== 'all' && L.draft === 0 && L.abort === 'none', '1. законы ng: брака пар одного пола нет, при натурализации двойного гражданства нет, пенсия с 60, налог есть, многожёнство не всем, призыва нет, аборт запрещён', law);
    const mus = ev("(()=>{const old=s;try{s={country:'ng',origins:['хауса'],surname:'Белло'};const a=muslim88();s={country:'ng',origins:['йоруба'],surname:'Адебайо'};const b=muslim88();return [a,b]}finally{s=old}})()");
    check(JSON.stringify(mus) === '[true,false]', '1. второй брак в Нигерии — мусульманин по происхождению «хауса» (muslim88)', mus);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('ng')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 в Нигерии — число, не NaN', tx);
    check(ev("unis2791Data.countries.ng.length") >= 15 && ev("programs16.filter(p=>p.country==='ng'&&!p.retired2791).length") > 100, '1. вузы ng (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.ng.length"), ev("programs16.filter(p=>p.country==='ng'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='ng').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='ng').length") === 7 && ev("cities.ng.length") === 7, '1. дома ng и районы всех 7 городов');
    check(ev("['йоруба','игбо','хауса'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].surnames.length>=10)&&demography165.ng.base.хауса>0&&demography165.ng.base.йоруба>0") === true, '1. происхождения йоруба, игбо, хауса — пулы имён и доли в демографии');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/ng/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (ng — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/ng/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'ng').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.ng && nm.D.countries.ng.f.length >= 40 && nm.D.countries.ng.surnames.length >= 40, '1. names271: пулы других стран как в REF, ng — нигерийские имена и фамилии', nm.D.countries.ng && [nm.D.countries.ng.f.length, nm.D.countries.ng.surnames.slice(0, 5)]);
      // 569 по проверке: клички Нигерии — по 25–40 на вид и пол, как у ae, ph, ke, ar, kz (561); кириллицей, без повторов,
      // без кличек о внешности и происхождении; ни одна новая кличка не стоит в других пулах с другим полом (369.1).
      {
        const P = nm.D.countries.ng && nm.D.countries.ng.pets || {}, pbad = [], other = {};
        for (const [cc, D] of Object.entries(nm.D.countries)) if (cc !== 'ng') for (const [k, L] of Object.entries(D.pets || {})) for (const n of L) (other[n] = other[n] || new Set()).add(k.split(':').pop());
        for (const k of ['cat', 'dog', 'rabbit']) for (const g of ['m', 'f']) {
          const L = P[k + ':' + g] || [];
          if (L.length < 25 || L.length > 40) pbad.push(k + ':' + g + ' ' + L.length);
          if (new Set(L.map(x => x.toLowerCase())).size !== L.length) pbad.push(k + ':' + g + ' повтор');
          for (const n of L) {
            if (!/^[А-Яа-яЁё][А-Яа-яЁё \-']*$/.test(n) || /^(Негр|Блэки|Браун|Чинит|Морен|Морит|Чина$|Тано$|Флако|Пича$|Чёрн|Бел(ый|ая)$|Ндизи$)/.test(n)) pbad.push(k + ':' + g + ' ' + n);
            const o = other[n]; if (o && o.has(g === 'm' ? 'f' : 'm') && !o.has(g)) pbad.push(k + ':' + g + ' ' + n + ' — в других странах другого пола');
          }
        }
        check(!pbad.length, '1. клички ng — по 25–40 на вид и пол, кириллицей, без повторов и кличек о внешности; пол по кличке не путается', pbad);
      }
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'ng' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА ng /.test(l)).map(l => l.replace(/^ДЫРА ng /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 6, '1. паспорт CC=ng --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 569, country = 'ng', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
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
        for (let i = 0; i < 40; i++) { /* 569: семья хауса — около 27% рождений */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts569 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни ng ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, семья йоруба', '0', 'f', 5691, 'йоруба', 'local', 'en'], ['с рождения, семья хауса', '0', 'm', 5692, 'хауса', 'local', 'en'], ['с 18 лет', '18', 'f', 5693, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts569.includes('ng'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'ng' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('ng', 'public', 'x', 'Лагос'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'ng' && p.city === 'Лагос' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'en').length; out.ar = 0; // 569: вузы на английском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'ng' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'ng' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'ng' && r.city === 'Лагос' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ng ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Лагос, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 10, '2. ng ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. ng ' + label + ' — родной ' + (lang === 'en' ? 'английский' : 'язык семьи'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. ng ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'en' && r.bach >= 10 && r.en >= r.bach * .9, '2. государственная школа Лагоса и вузы — на английском (' + r.en + ' из ' + r.bach + ')', [r.school, r.bach, r.en]);
          check(!errors.length, '2. ng ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('ng ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Лагосе, выход на работу, зарплата в найрах.
        {
          const { pg, ctx, errors } = await page({ seed: 5694, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app569', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app569'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'ng' && r.cities.includes('Лагос') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 300000 && r.job.salary < 50000000 && r.stillJob && !r.bad.length, '2. ng: вакансии в Лагосе, выход на работу, зарплата в найрах за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. ng работа: ошибок страницы нет', errors.slice(0, 3));
          note('ng работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 5695, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 5695;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. ng (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Лагосе собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Лагосе: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5696], ['de', '18', 'm', 5697], ['ke', '0', 'm', 5698]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p569-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 569 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])ng([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без ng', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
