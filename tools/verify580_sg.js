// Проверки сборки 580 «Сингапур, К0 и Д1»: данные Сингапура в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify580_sg.js           — с индексом цен 294
//   INF=off node tools/verify580_sg.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию 1cd477f9 — main перед 580): данных sg нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=580, кэш 317.454 и новее, CHANGES-580, docs/CLAUDE-full.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у sg есть, страна не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, 12·salary / cost = T·R(de)), законы, пенсия CPF только гражданам и постоянным жителям,
// вузы, дома, районы, сборщики собраны из источников, паспорт CC=sg --check-new — дыры только в каталогах культуры (Д3) и houseCrop553;
// 2 — браузер, sg: жизни с рождения (китайская и малайская семья) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления, вузы, вакансии и выход на работу, родной английский (у китайской семьи — и китайский);
// 3 — прогноз на год = факт на семье в Сингапуре («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, ph с рождения, mx с 18 — MONTHS мес. в REF и в 580 при
// window.__pendingCountries = ['ng', 'jm', 'mn', 'nz', 'sg'], JSON.stringify(s) побайтово с поправкой цен 585 (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '1cd477f9' /* 580: main перед 580 (579 — Перу открыта, и 575, вышедшая после неё), данных sg нет; до слияний с main — 2ddc0233, ca4e1972, bae2cc73 */, INF = process.env.INF || '';
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = n => !ONLY || ONLY.has(String(n));
const MONTHS = +(process.env.MONTHS || 60), FC = +(process.env.FC || 12);
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
const local = f => fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f), 'utf8') : null;
const rd = f => BASE ? git(f) : local(f);
const INDEX = rd('index.html'), OLDINDEX = git('index.html');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
const sh = (cmd, env = {}) => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };

// Строки основы (docs/countries/sg/template.json) — путь значения у sg в контексте игры.
const D1 = ['adm345Country.sg', 'biz312Country.sg', 'businessMarket165.sg', 'camps307Country.sg', 'career337Country.sg', 'country16.sg',
  'helpServices289.sg', 'teenBirth289.sg', 'teenLaw289.sg', 'teenUse289.sg', 'familyMean274.sg', 'courtCountries94.sg',
  'country331.sg', 'demography165.sg', 'schoolSys288.sg', 'div341Alim.sg', 'div341Prop.sg', 'tax341.sg', 'economy97.countries.sg',
  'elder311Country.sg', 'elder338Country.sg', 'emigr310Country.sg', 'fullHours28.sg', 'childPlacement143.sg', 'expansion95.sg',
  'familyRates133.sg', 'migrantOrigins17.sg', 'origins17.sg', 'citizenshipRules231.sg', 'familySize142.sg', 'family301Country.sg',
  'fert335Country.sg', 'fert335Fit.sg', 'finaleNorm309.sg', 'childAllowance150.sg', 'mortgageRates43.sg', 'parentLaw27519.sg', 'where27519.sg',
  'locative27521.sg', 'eggLaw27562.sg', 'leave27573.sg', 'leaseNotice27576.sg', 'marriageLaw27580.sg', 'wedCountry27580.sg',
  'alim27581.sg', 'forced27582.sg', 'pat27585.sg', 'polygamy27588.sg', 'inflation2943.rows.sg', 'loan349.sg', 'origins349.sg',
  'rights349.sg', 'countries.sg', 'fxRates86.sg', 'toCountry27536.sg', 'habits2811Country.sg', 'healthTable284.sg', 'cities.sg',
  'illness281Country.sg', 'inflation294Data.sg', 'jobs299.sg', 'jobs305.sg', 'justiceProfiles91.sg', 'theftExposure112.sg',
  'kin339Country.sg', 'marketBaselines98.sg', 'migr332Cit.sg', 'migr332Gen.sg', 'migr332Pmj.sg', 'money344Country.sg',
  'mortality2581Country.sg', 'mortality2581Violent.sg', 'extraNames256.sg', 'namingNotes256.sg', 'names271Data.countries.sg',
  'marryRates271.sg', 'news333Draft.sg', 'parents303Country.sg', 'pensionTable283.sg', 'pensionWork2831.sg', 'practice343Country.sg',
  'resid305.surgeon.sg', 'resid305.pediatrician.sg', 'resid305.obgyn.sg', 'resid305.anesthesiologist.sg',
  'resid305.psychiatrist.sg', 'resid305.radiologist.sg', 'nomad336.sg', 'remote336Country.sg', 'countryRights31.sg', 'romance316Country.sg',
  'schoolLanguageCatalog73.sg', 'socialCountry175.sg', 'socialHubs175.sg', 'student320Exam.sg', 'taxRates266.sg', 'travelRegions52.sg',
  'embryoLaw287.sg', 'vol348Blood.sg', 'vol348Country.sg', 'wallets308Country.sg', 'where278Holidays.sg', 'graduate322None.sg',
  'service321None.sg', 'unis2791Data.countries.sg', 'org271Data.countries.sg', 'prof290Data.paths.doctor.sg', 'prof295Data.license.countries.doctor.sg',
  'districtCities288["Сингапур"]', 'cityCoordinates173.sg', 'travelDailyLocal100.sg', 'travelGateways113.sg',
  'decree319.sg', 'idol354Country.sg', 'bankRates344.sg', 'dip305.lawyer.sg', 'passport357.sg', 'entry349.sg',
  'corners.sg', 'places190["sg|Сингапур"]', 'cityNotes87["Сингапур"]', 'carMarkets95.sg', 'carCountry2759.sg', 'tourPoints2759.sg', 'climateCountry2772.sg',
  'view383Country.sg', 'wed359Country.sg', 'bday361Country.sg', 'kin339Holiday.sg', 'holiday303.sg', 'localCalendar99.sg', 'localOutings100.sg', 'tourDestinations102.sg',
  'concert292Data.tiers.sg', 'meet277Data.museums.sg', 'news333Real.filter(e=>e.cc==="sg")[0]'];
// Дыры паспорта CC=sg --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|houseCrop553)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 580') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    // У позднее влитых 395.20/21, 577 и 578 собственные номера.
    // Для них тоже требуем повышение версии по сравнению с REF.
    const later = {
      'fixes351-data.js': 577, 'invest378-data.js': 577,
      'bills270.js': 578, 'finance35.js': 578, 'fixes2759.js': 578,
      'housing42.js': 578, 'invest378.js': 578, 'learn407.js': 578, 'money344.js': 578
    };
    const game = diff.filter(f => order.includes(f));
    function version(html, file) {
      const prefix = 'src="' + file + '?v=';
      const tail = (html || '').split(prefix);
      if (tail.length !== 2) return null;
      const match = /^(\d+)(?:\.(\d+))?"/.exec(tail[1]);
      if (!match) return null;
      const major = Number(match[1]);
      return major >= 10000 ? [Math.floor(major / 100), major % 100] : [major, Number(match[2] || 0)];
    }
    const bad = game.filter(f => {
      const own = /^fixes(39520|39521|577|578)(?:-data)?\.js$/.exec(f);
      const min = own ? Number(own[1]) : later[f] || 580;
      const v = version(INDEX, f), old = version(OLDINDEX, f);
      if (!v || v[0] < (min >= 10000 ? 395 : min)) return true;
      if (min >= 10000 && v[0] === 395 && v[1] < min % 100) return true;
      return old && (v[0] < old[0] || v[0] === old[0] && v[1] <= old[1]);
    });
    check(!BASE && OLDINDEX && game.length >= 60 && !bad.length, '0. версии изменённых файлов выше REF и не ниже своей сборки (' + game.length + ')', bad);
    check(require('./lib/ver454').cache(rd('offline-worker.js') || '', 454), '0. кэш life-offline-317.454 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/580 «Сингапур, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Сингапур, основа с 580/.test(claude), '0. CLAUDE.md: сборка 580 и раздел «Сингапур, основа»');
    check(!!rd('CHANGES-580.txt'), '0. CHANGES-580.txt');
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
    check(!miss.length, '1. строки основы у sg есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 580: Сингапур не готов (ready:false) — Д2 и Д3 впереди */
    const openSg = !/\n\s*sg:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openSg ? (ev("countryReady357('sg')") === true && ev("countriesOf().includes('sg')") === true) : (ev("countryReady357('sg')") === false && ev("countriesOf().includes('sg')") === false && ev("countryRegistry356.meta.sg.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('sg')") === true && ev("inGroup('sg','tropic')&&!inGroup('sg','south')&&!inGroup('sg','jusSoli')&&!inGroup('sg','americas')&&!inGroup('sg','eu')&&countryRegistry356.meta.sg.lang==='en'&&countryRegistry356.meta.sg.region==='asia'&&countryRegistry356.meta.sg.nameStyle==='one'") === true, '1. Сингапур в реестре' + (openSg ? ' и готов' : ', но не готов (ready:false): нет в countriesOf() и в выборе') + '; английский, Азия, тропики, без jus soli, одна фамилия');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.sg.wage,salary:e.sg.salary,cost:C.sg.cost,Rsg:R('sg'),Rde:R('de'),T:inflation2943.rows.sg.T,K:inflation2943.rows.sg.K,om:inflation2943.rows.sg.om,nu:inflation2943.rows.sg.nu,fx:fxRates86.sg,efx:e.sg.fx,cur:C.sg.currency,city:C.sg.city,first:cities.sg[0],lang:country16.sg[0],n:cities.sg.length}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rsg / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === 'S$' && m.city === 'Сингапур' && m.first === 'Сингапур' && m.n === 1 && m.lang === 'en' && (m.nu ?? 1) > .8 && (m.nu ?? 1) < 1.6 /* 580 по проверке: nu снят (как у nz) — 1 по умолчанию */,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, сингапурский доллар, один город, nu без поправки (как у nz, au, uk)', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.sg;return r[0]===60&&r[1]==='job'&&r[3]==='after'&&!!service321None.sg&&!service321.sg})()");
    check(ok3 === true, '1. пути sg: хирург — резидентура 5 лет с зарплатой, обязательной службы врачей нет');
    const law = ev("JSON.stringify([law27580('sg',2025),citizenshipRules231.sg.dual,lawTeen289('sg',2025).tob,lawTeen289('sg',2025).alc,retireAge283('sg',2025,'f'),retireAge283('sg',2025,'m'),poly27588('sg',2025).need,divorceLaw397('sg',2025),norm331('sg','draft',2025)>0])");
    note('законы sg: ' + law);
    const L = JSON.parse(law || 'null') || [];
    check(L[0] === 'none' && L[1] === false && L[2] === 21 && L[3] === 18 && L[4] >= 63 && L[7] === 'divorce' && L[8] === true, '1. законы sg: брака пар одного пола нет, двойного гражданства нет, табак с 21, алкоголь с 18, пенсионный возраст от 63, развод есть, призыв (национальная служба) есть', law);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('sg'),taxRate266('sg')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)) && tx[1] < .15, '1. налог за год 266 в Сингапуре — число, не NaN, ставка ниже 15%', tx);
    check(ev("unis2791Data.countries.sg.length") >= 20 && ev("programs16.filter(p=>p.country==='sg'&&!p.retired2791).length") > 100 && ev("unis2791Data.countries.sg.every(r=>r[1]==='Сингапур')") === true, '1. вузы sg (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.sg.length"), ev("programs16.filter(p=>p.country==='sg'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='sg').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='sg').length") === 1 && ev("(cityAreas288('Сингапур')||[]).length") >= 10, '1. дома sg и районы Сингапура (город-государство, без городков и деревень)', [ev("houseCatalog41.filter(r=>r.country==='sg').length"), ev("(cityAreas288('Сингапур')||[]).length")]);
    check(ev("['китайско-сингапурское','малайско-сингапурское','евразийское'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].surnames.length>=10)&&demography165.sg.base['китайско-сингапурское']>=50&&demography165.sg.base['малайско-сингапурское']>0") === true, '1. происхождения: китайско-, малайско-сингапурское, евразийское — пулы имён и доли в демографии');
    /* 580: строка sg не легла внутрь строки другой страны (pensions283: sg была внутри pe) — обход глобальных таблиц */
    const nest = (() => { const K = new Set(ev('countryRegistry356.known') || []), out = [], seen = new Set(), names = new Set();
      for (const f of files) for (const m of (rd(f) || '').matchAll(/(?:^|[;\n}])\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g)) names.add(m[1]);
      const w = (o, p, d) => { if (!o || typeof o !== 'object' || d > 4 || seen.has(o)) return; seen.add(o); let ks; try { ks = Object.keys(o); } catch (e) { return; }
        for (const k of ks) { let v; try { v = o[k]; } catch (e) { continue; } if (K.has(k) && k !== 'sg' && v && typeof v === 'object' && !Array.isArray(v) && Object.prototype.hasOwnProperty.call(v, 'sg') && Object.keys(v).filter(x => K.has(x)).length <= 2) out.push(p + '.' + k + '.sg'); w(v, p + '.' + k, d + 1); } };
      for (const n of names) { const v = ev(n); if (v && typeof v === 'object') w(v, n, 0); }
      return out; })();
    check(Array.isArray(nest) && !nest.length, '1. ни одна таблица не держит sg внутри строки другой страны', nest);
    /* 580: пенсия CPF — только гражданам и постоянным жителям */
    const cpf = ev("(()=>{const P=s,F=path16;let pm=[];path16=()=>({permits:pm});s={citizenships:['de'],citizenship:'de',country:'sg',age:70};const out=[];try{out.push(sgLocal580());pm=[{country:'sg',permanent:true}];out.push(sgLocal580());pm=[];s.citizenships=['sg'];s.citizenship='sg';out.push(sgLocal580());}catch(e){out.push('ERR '+e.message);}s=P;path16=F;return out})()");
    check(JSON.stringify(cpf) === '[false,true,true]', '1. пенсия CPF: иностранцу — нет, постоянному жителю и гражданину Сингапура — да', cpf);
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/sg/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (sg — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/sg/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'sg').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.sg && nm.D.countries.sg.f.length >= 30 && nm.D.countries.sg.surnames.length >= 10, '1. names271: пулы других стран как в REF, sg — сингапурские имена и фамилии', nm.D.countries.sg && [nm.D.countries.sg.f.length, nm.D.countries.sg.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'sg' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА sg /.test(l)).map(l => l.replace(/^ДЫРА sg /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 7, '1. паспорт CC=sg --check-new: дыры только в каталогах культуры Д3 и houseCrop553 (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 580, country = 'sg', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ng', 'jm', 'mn', 'nz', 'sg']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        for (let i = 0; i < 40; i++) { /* 580: малайская семья — часть рождений */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts580 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни sg ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, китайская семья', '0', 'f', 5801, 'китайско-сингапурское', 'local', 'en'], ['с рождения, малайская семья', '0', 'm', 5802, 'малайско-сингапурское', 'local', 'en'], ['с 18 лет', '18', 'f', 5803, null, 'local', 'en']]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts580.includes('sg'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'sg' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('sg', 'public', 'x', 'Сингапур'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'sg' && p.city === 'Сингапур' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'en').length; // 580: вузы Сингапура — на английском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'sg' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'sg' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'sg' && r.city === 'Сингапур' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. sg ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Сингапур, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. sg ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. sg ' + label + ' — родной английский' + (origin === 'китайско-сингапурское' ? ' и китайский' : ''), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. sg ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'en' && r.bach >= 10 && r.en >= r.bach * .8, '2. государственная школа — на английском; вузы — на английском (' + r.en + ' из ' + r.bach + ')', [r.school, r.bach, r.en]);
          check(!errors.length, '2. sg ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('sg ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Сингапуре, выход на работу, зарплата в сингапурских долларах.
        {
          const { pg, ctx, errors } = await page({ seed: 5804, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app580', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app580'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            /* 580 по проверке: пенсия CPF и Silver Support (минимальная) — только гражданам и PR; иностранцу без денег — 0 */
            try { const P = s.pension283, keep = JSON.stringify(P), c0 = s.citizenships, c1 = s.citizenship, a0 = s.age, m0 = s.cash;
              P.rec = P.rec || {}; P.rec.sg = { m: 420, p: 420, x: 420 }; s.age = 70; s.cash = 0;
              out.penCit = pensionCalc283({ early: false }).amount; s.citizenships = ['de']; s.citizenship = 'de'; out.penFor = pensionCalc283({ early: false }).amount;
              s.pension283 = JSON.parse(keep); s.citizenships = c0; s.citizenship = c1; s.age = a0; s.cash = m0; } catch (e) { out.penErr = e.message; }
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'sg' && r.cities.includes('Сингапур') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 10000 && r.job.salary < 1000000 && r.stillJob && !r.bad.length, '2. sg: вакансии в Сингапуре, выход на работу, зарплата в S$ за год (' + (r.job && r.job.salary) + ')', r);
          check(!r.error && !r.penErr && r.penCit > 0 && r.penFor === 0, '2. пенсия в Сингапуре: гражданину CPF есть, иностранцу (и без денег) — ни CPF, ни Silver Support', [r.penCit, r.penFor, r.penErr]);
          check(!errors.length, '2. sg работа: ошибок страницы нет', errors.slice(0, 3));
          note('sg работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 5805, age: '18', gender: 'f' });
        const r = await pg.evaluate(([FAMILY, FC]) => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 5805;
          const R = __family({});
          /* 570: за год партнёр может сам решить переехать (autonomy55, окно 275.60 «… хочет переехать») — такого
             решения прогноз 27514 не знает (общий хвост, не Перу); проверка — о деньгах, поэтому новые решения партнёра на год отложены. */
          { const P = typeof currentPartner === 'function' ? currentPartner() : null; if (P && typeof adultState55 === 'function') adultState55(P); if (P && P.agency55) P.agency55.nextReview = s.clock.ticks + FC + 1; }
          const F = forecast27514(FC), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < FC; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, [FAMILY, FC]).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === FC && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. sg (' + r.city + '): прогноз на ' + FC + ' мес. = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Сингапуре собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Сингапуре: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5806], ['de', '18', 'm', 5807], ['ph', '0', 'm', 5808], ['mx', '18', 'f', 5809]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p580-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 580 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])sg([|,]|$)/.test(b.probe) /* 580: pe открыта в 579 — в REF она тоже есть */, '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без sg', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
