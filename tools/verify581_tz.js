// Проверки сборки 581 «Танзания, К0 и Д1»: Танзания в реестре неготовой (ready:false), данные основы в таблицах игры.
//   node tools/verify581_tz.js           — с индексом цен 294
//   INF=off node tools/verify581_tz.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию bae2cc73 — main перед 581, Перу открыто): данных tz нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=581, кэш 317.454 и новее, CHANGES-581, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у tz есть, страна не готова, деньги в согласованной мере, законы, вузы, дома, районы,
// сборщики собраны из источников, паспорт CC=tz --check-new — дыры только в каталогах культуры (Д3); разбор правленых файлов (acorn):
// строка tz стоит своей строкой в страновой таблице, а не внутри строки другой страны;
// 2 — браузер, tz: жизни с рождения (Дар-эс-Салам) и с 18 лет по MONTHS мес. без ошибок и NaN, объявления, вузы, вакансии и выход на работу;
// 3 — прогноз на полгода = факт на семье в Дар-эс-Саламе («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, ke с рождения — MONTHS мес. в REF и в 581 при
// window.__pendingCountries = ['ng', 'jm', 'mn', 'nz', 'sg', 'tz'], JSON.stringify(s) побайтово с поправкой цен 585 (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'bae2cc73' /* 581: main перед 581 (579 — Перу открыто) — данных tz нет */, INF = process.env.INF || '';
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

// Строки основы (docs/countries/tz/template.json) — путь значения у tz в контексте игры.
const D1 = ['adm345Country.tz', 'biz312Country.tz', 'businessMarket165.tz', 'camps307Country.tz', 'career337Country.tz', 'country16.tz',
  'helpServices289.tz', 'teenBirth289.tz', 'teenLaw289.tz', 'teenUse289.tz', 'familyMean274.tz', 'courtCountries94.tz',
  'country331.tz', 'demography165.tz', 'schoolSys288.tz', 'div341Alim.tz', 'div341Prop.tz', 'tax341.tz', 'economy97.countries.tz',
  'elder311Country.tz', 'elder338Country.tz', 'emigr310Country.tz', 'fullHours28.tz', 'childPlacement143.tz', 'expansion95.tz',
  'familyRates133.tz', 'migrantOrigins17.tz', 'origins17.tz', 'citizenshipRules231.tz', 'familySize142.tz', 'family301Country.tz',
  'fert335Country.tz', 'fert335Fit.tz', 'finaleNorm309.tz', 'childAllowance150.tz', 'mortgageRates43.tz', 'parentLaw27519.tz', 'where27519.tz',
  'locative27521.tz', 'eggLaw27562.tz', 'leave27573.tz', 'leaseNotice27576.tz', 'marriageLaw27580.tz', 'wedCountry27580.tz',
  'alim27581.tz', 'forced27582.tz', 'pat27585.tz', 'polygamy27588.tz', 'inflation2943.rows.tz', 'loan349.tz', 'origins349.tz',
  'rights349.tz', 'countries.tz', 'fxRates86.tz', 'toCountry27536.tz', 'habits2811Country.tz', 'healthTable284.tz', 'cities.tz',
  'illness281Country.tz', 'inflation294Data.tz', 'jobs299.tz', 'jobs305.tz', 'justiceProfiles91.tz', 'theftExposure112.tz',
  'kin339Country.tz', 'marketBaselines98.tz', 'migr332Cit.tz', 'migr332Gen.tz', 'migr332Pmj.tz', 'money344Country.tz',
  'mortality2581Country.tz', 'mortality2581Violent.tz', 'extraNames256.tz', 'namingNotes256.tz', 'names271Data.countries.tz',
  'marryRates271.tz', 'news333Draft.tz', 'parents303Country.tz', 'pensionTable283.tz', 'pensionWork2831.tz', 'practice343Country.tz',
  'resid305.surgeon.tz', 'resid305.pediatrician.tz', 'resid305.obgyn.tz', 'resid305.anesthesiologist.tz',
  'resid305.psychiatrist.tz', 'resid305.radiologist.tz', 'nomad336.tz', 'remote336Country.tz', 'countryRights31.tz', 'romance316Country.tz',
  'schoolLanguageCatalog73.tz', 'socialCountry175.tz', 'socialHubs175.tz', 'student320Exam.tz', 'taxRates266.tz', 'travelRegions52.tz',
  'embryoLaw287.tz', 'vol348Blood.tz', 'vol348Country.tz', 'wallets308Country.tz', 'where278Holidays.tz', 'graduate322None.tz',
  'service321None.tz', 'resid305.doctor.tz',  'unis2791Data.countries.tz', 'org271Data.countries.tz', 'prof290Data.paths.doctor.tz', 'prof295Data.license.countries.doctor.tz',
  'districtCities288["Дар-эс-Салам"]', 'smallPlaces288["Дар-эс-Салам"]', 'cityCoordinates173.tz', 'travelDailyLocal100.tz', 'travelGateways113.tz',
  'decree319.tz', 'idol354Country.tz', 'bankRates344.tz', 'dip305.lawyer.tz', 'passport357.tz', 'entry349.tz',
  'corners.tz', 'places190["tz|Дар-эс-Салам"]', 'cityNotes87["Дар-эс-Салам"]', 'carMarkets95.tz', 'carCountry2759.tz', 'tourPoints2759.tz', 'climateCountry2772.tz',
  'view383Country.tz', 'wed359Country.tz', 'bday361Country.tz', 'kin339Holiday.tz', 'holiday303.tz', 'localCalendar99.tz', 'localOutings100.tz', 'tourDestinations102.tz',
  'concert292Data.tiers.tz', 'meet277Data.museums.tz', 'news333Real.filter(e=>e.cc==="tz")[0]'];
// Дыры паспорта CC=tz --check-new: каталоги культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|houseCrop553)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 581') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const own = (() => { try { return cp.execSync('git log --no-merges --format= --name-only ' + REF + '..HEAD --grep=581 -- "*.js"', { cwd: ROOT }).toString().split('\n'); } catch (e) { return null; } })(); /* слияние 569–573: после REF в ветку пришли и чужие сборки со своими ?v — проверяются только файлы коммитов этой сборки */
    const game = diff.filter(f => order.includes(f) && (!own || own.includes(f)));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(58[1-9]|59\\d|[6-9]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && !bad.length, '0. ?v=581 у правленых файлов игры (' + game.length + ')', bad);
    check(require('./lib/ver454').cache(rd('offline-worker.js') || '', 454), '0. кэш life-offline-317.454 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || rd('CLAUDE.md') || ''; /* в main после 579 полные заметки переехали в docs/CLAUDE-full.md */
    check(/581 «Танзания, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Танзания, основа с 581/.test(claude), '0. CLAUDE.md: сборка 581 и раздел «Танзания, основа»');
    check(!!rd('CHANGES-581.txt'), '0. CHANGES-581.txt');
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
    check(!miss.length, '1. строки основы у tz есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 581: Танзания не готова (ready:false) — Д2 и Д3 впереди */
    const openTz = !/\n\s*tz:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openTz ? (ev("countryReady357('tz')") === true && ev("countriesOf().includes('tz')") === true) : (ev("countryReady357('tz')") === false && ev("countriesOf().includes('tz')") === false && ev("countryRegistry356.meta.tz.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('tz')") === true && ev("inGroup('tz','tropic')&&!inGroup('tz','south')&&!inGroup('tz','jusSoli')&&!inGroup('tz','americas')&&countryRegistry356.meta.tz.lang==='sw'&&countryRegistry356.meta.tz.region==='africa'&&countryRegistry356.meta.tz.currency==='TSh'") === true, '1. Танзания в реестре' + (openTz ? ' и готова' : ', но не готова (ready:false): нет в countriesOf() и в выборе') + '; суахили, Африка, тропики, TSh, без jus soli');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.tz.wage,salary:e.tz.salary,cost:C.tz.cost,Rtz:R('tz'),Rke:R('ke'),Rde:R('de'),T:inflation2943.rows.tz.T,Tke:inflation2943.rows.ke.T,K:inflation2943.rows.tz.K,om:inflation2943.rows.tz.om,nu:inflation2943.rows.tz.nu,nuke:inflation2943.rows.ke.nu,fx:fxRates86.tz,efx:e.tz.fx,cur:C.tz.currency,city:C.tz.city,first:cities.tz[0],lang:country16.tz[0],n:cities.tz.length}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rtz / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === 'TSh' && m.city === 'Дар-эс-Салам' && m.first === 'Дар-эс-Салам' && m.lang === 'sw' && m.n === 7 && Math.abs(m.T - m.Tke) <= .1 && m.nu > .4 && m.nu < .8,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, шиллинг, 7 городов, Дар-эс-Салам — первый, язык sw, T и nu рядом с Кенией', m);
    const ok3 = ev("(()=>{const d=resid305.doctor.tz,r=resid305.surgeon.tz,l=resid305.lawyer.tz;return !!(d&&d[0]>=12&&r&&r[0]>=36&&l&&prof295Data.license.countries.doctor.tz)})()");
    check(ok3 === true, '1. стажировки tz: врач — интернатура, хирург — магистратура MMed, адвокат — школа права; допуск врача');
    const law = ev("JSON.stringify({same:law27580('tz',2025),dual:citizenshipRules231.tz.dual,months:citizenshipRules231.tz.months,abort:lawTeen289('tz',2025).abort,retF:retireAge283('tz',2025,'f'),retM:retireAge283('tz',2025,'m'),tax:taxRate266('tz'),poly:poly27588('tz',2025).who,max:polygamy27588.tz.max,jus:inGroup('tz','jusSoli')})");
    const L = JSON.parse(law || '{}');
    check(L.same === 'none' && L.dual === false && L.months >= 60 && L.retF === 60 && L.retM === 60 && L.tax > 0 && L.tax < .3 && L.poly === 'all' && L.max === 4 && L.jus === false, '1. законы tz: брака пар одного пола нет, двойного гражданства нет, гражданство по крови, пенсия 60, налог есть, многожёнство по обычаю и исламу (до 4)', law);
    const nat = ev("JSON.stringify([native357.tz.lang,native357.tz.alt,native357.tz.altOrigins])");
    check(nat === JSON.stringify(['sw','en',['индийское','английское']]), '1. родной язык: суахили, у индийских и английских семей — английский (native357.tz)', nat);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('tz')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 в Танзании — число, не NaN', tx);
    check(ev("unis2791Data.countries.tz.length") >= 15 && ev("programs16.filter(p=>p.country==='tz'&&!p.retired2791).length") > 100, '1. вузы tz (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.tz.length"), ev("programs16.filter(p=>p.country==='tz'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='tz').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='tz').length") === 7 && ev("cities.tz.length") === 7, '1. дома tz и районы всех 7 городов');
    const fx581 = ev("JSON.stringify({miss:carMarkets95.tz.filter(m=>!carNew2759[m]),zan:districtCities288['Занзибар'][0],eid:holidayDate178('tz',2026)!=null,sabe:(localCalendar99.tz||[]).length>0})");
    const F5 = JSON.parse(fx581 || '{}');
    check(F5.miss && !F5.miss.length && F5.zan === 'tz' && F5.eid && F5.sabe, '1. машины каталога tz — все в carNew2759; Занзибар — город страны; Ид по лунному году, Саба-Саба', fx581);
    check(ev("['танзанийское','сукума','чага','хая','маасаи','арабо-суахили'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].f.length>=6&&demography165.tz.base[o]>0)") === true, '1. происхождения танзанийское, сукума, чага, хая, маасаи, арабо-суахили — пулы имён и доли в демографии');
    /* 581 по проверке: справка о городах — четвёртое число это ВВП на душу в долларах (reference190), а не высота над морем */
    const gdp = ev("cities.tz.map(c=>places190['tz|'+c][3][3])") || [];
    check(gdp.length === 7 && gdp.every(x => x === 1160), '1. справка о городах tz: ВВП на душу — один национальный ориентир 1160 $ (Всемирный банк, 2021)', gdp);
    const hr = ev("houseCatalog41.filter(r=>r.country==='tz').map(r=>r.rent[1]/expansion95.tz.profile.cost)") || [];
    check(hr.length > 0 && hr.every(x => x > .02 && x < .15), '1. запасные цены домов tz — в шиллингах (верх аренды — 2–15% годовых расходов)', hr.slice(0, 4));
    /* 581: цены домов tz не зависят от записи цен ЮАР (до 585 — в евро, с 585 — в рандах) — точная формула от расходов tz */
    const hx = ev("(()=>{const t=houseCatalog41.filter(r=>r.country==='tz'),a=homeArt95.filter(a=>a.country==='za'),c=expansion95.tz.profile.cost;return t.length===a.length&&t.every(r=>{const f=r.kind==='flat',k=c*{low:.7,mid:1,high:1.45}[r.tier],eq=(x,l,h)=>x[0]===Math.round(l*k)&&x[1]===Math.round(h*k);return eq(r.purchase,f?4:7,f?13:20)&&eq(r.rent,f?.023:.033,f?.067:.09)&&eq(r.roomRent,.012,.031)})})()");
    check(hx === true, '1. запасные цены домов tz — доли годовых расходов Танзании (верно и до, и после 585)');
    const txt = ev("JSON.stringify([names271Data.countries.tz,['танзанийское','сукума','чага','хая','маасаи','арабо-суахили'].map(o=>names271Data.origins[o]),Object.values(prof290Data.paths).map(p=>p.tz),meet277Data.cuisines.tz,cities.tz.map(c=>places190['tz|'+c])])") || '';
    const txt2 = (rd('eco501-data.js') || '').split('\n tz:[')[1] || '';
    const bad581 = ['мачинга', 'MBChB', 'Нгосха', 'Мвайнаида', 'Зуухура', 'Мвинйи', 'Билабиле', 'Ндизи-нйама', 'бадж-бадж'].filter(w => txt.includes(w) || txt2.includes(w));
    check(txt.length > 1000 && !bad581.length, '1. тексты и имена tz без поправленных проверкой ошибок', bad581);
    /* 581: сверено с законами и статистикой — docs/countries/tz/sources.md */
    const src581 = ev("JSON.stringify([citizenshipRules231.tz.months,migr332Pmj.tz.m,pensionTable283.tz.early.cut,pensionTable283.tz.ub.cap??null,inflation294Data.tz.y[2022][0],unis2791Data.countries.tz.length])");
    check(src581 === JSON.stringify([96, 96, .036, null, 4.3, 20]), '1. сверенное: гражданство через 96 мес., досрочная пенсия −3,6% в год, пособие без потолка, инфляция 2022 — 4,3%', src581);
    const bug = JSON.parse(local('docs/countries/tz/unis.json'))[0].institutions.find(u => u.game_name.includes('Бугандо'));
    check(bug.public === false, '1. «Бугандо» — частный университет (TCU)', bug.public);
    // Разбор правленых файлов: строка tz — своя строка страновой таблицы, а не свойство внутри строки другой страны.
    if (!BASE) {
      let acorn = null; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); }
      const KNOWN = require('./lib/countries').KNOWN, CC = new Set(KNOWN);
      const changed = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
      const inside = [], tables = new Set(), perr = [];
      const keyOf = p => p.type === 'Property' && p.key ? (p.key.type === 'Identifier' ? p.key.name : p.key.type === 'Literal' ? String(p.key.value) : null) : null;
      for (const f of changed) {
        const t = local(f); if (!t || !/\btz\b/.test(t)) continue;
        let ast; try { ast = acorn.parse(t, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true }); } catch (e) { perr.push(f + ': ' + e.message); continue; }
        (function walk(n, row) {
          if (!n || typeof n.type !== 'string') return;
          if (n.type === 'ObjectExpression') {
            const keys = n.properties.map(keyOf);
            const cc = keys.filter(k => k && CC.has(k)).length, isTable = cc >= 3;
            for (const p of n.properties) {
              const k = keyOf(p);
              if (k === 'tz') { if (isTable) tables.add(f); if (row && !isTable) inside.push(f + ':' + t.slice(0, p.start).split('\n').length + ' внутри строки ' + row); }
              walk(p.value, isTable && k && CC.has(k) ? k : (isTable ? null : row));
            }
            return;
          }
          for (const k of Object.keys(n)) { if (k === 'start' || k === 'end' || k === 'loc') continue; const v = n[k]; if (Array.isArray(v)) v.forEach(x => x && typeof x === 'object' && walk(x, row)); else if (v && typeof v === 'object' && typeof v.type === 'string') walk(v, row); }
        })(ast, null);
      }
      check(!perr.length && !inside.length && tables.size >= 80, '1. разбор ' + changed.length + ' правленых файлов: строка tz есть в ' + tables.size + ' файлах и нигде не стоит внутри строки другой страны', [perr.slice(0, 3), inside.slice(0, 8)]);
      // JSON-источники сборщиков: tz — на уровне стран, а не внутри чужой строки
      const cp1 = JSON.parse(local('docs/prof290/country-paths.json')), bad1 = [];
      for (const [pid, v] of Object.entries(cp1.paths)) { for (const [cc, row] of Object.entries(v.countries || {})) { if (!CC.has(cc)) bad1.push(pid + ': ключ ' + cc); else if (row && typeof row === 'object' && Object.keys(row).some(k => CC.has(k))) bad1.push(pid + '.' + cc + ': внутри ключ страны'); } }
      check(!bad1.length && Object.values(cp1.paths).filter(v => v.countries && v.countries.tz).length >= 25, '1. country-paths.json: у tz пути профессий на уровне стран, чужих ключей внутри строк нет (и «,jm» исправлен)', bad1.slice(0, 6));
    }
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/tz/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (mn — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/tz/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'tz').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.tz && nm.D.countries.tz.f.length >= 35 && nm.D.countries.tz.surnames.length >= 30, '1. names271: пулы других стран как в REF, tz — имена на суахили и фамилии народов Танзании', nm.D.countries.tz && [nm.D.countries.tz.f.length, nm.D.countries.tz.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'tz' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА tz /.test(l)).map(l => l.replace(/^ДЫРА tz /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 8, '1. паспорт CC=tz --check-new: дыры только в каталогах культуры Д3 и сознательных пропусках (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 581, country = 'tz', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ng', 'jm', 'mn', 'nz', 'sg', 'tz']; /* §4 — страна снова не готова */ }, [INF, all]);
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
      pg.setDefaultNavigationTimeout(240000); /* REF читается git show по файлу: на macOS первая загрузка дольше 30 с */
      pg.on('pageerror', e => errors.push(String(e.message)));
      await pg.goto('http://game.local/index.html');
      await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
      await pg.evaluate(([seed, country, age, gender, mode, want]) => {
        for (let i = 0; i < 40; i++) { /* 581: семья нужного происхождения — не в каждом рождении */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts581 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, танзанийская семья', '0', 'f', 5811, 'танзанийское', 'local', 'sw'], ['с рождения, арабо-суахилийская семья', '0', 'm', 5812, 'арабо-суахили', 'local', 'sw'], ['с 18 лет', '18', 'f', 5813, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts581.includes('tz'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'tz' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('tz', 'public', 'x', 'Дар-эс-Салам'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'tz' && p.city === 'Дар-эс-Салам' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'en').length; out.ar = bach.filter(p => p.language === 'sw').length; // 581: основной английский, часть программ — на суахили
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'tz' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'tz' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'tz' && r.city === 'Дар-эс-Салам' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. tz ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Дар-эс-Салам, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 10, '2. tz ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. tz ' + label + ' — родной ' + (lang === 'sw' ? 'суахили' : 'по семье'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. tz ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'sw' && r.bach >= 10 && r.en >= r.bach * .5 && r.ar > 0, '2. государственная школа Дар-эс-Салама — на суахили, вузы — на английском (' + r.en + ' из ' + r.bach + '), часть — на суахили (' + r.ar + ')', [r.school, r.bach, r.en, r.ar]);
          check(!errors.length, '2. tz ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('tz ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Дар-эс-Саламе, выход на работу, зарплата в шиллингах.
        {
          const { pg, ctx, errors } = await page({ seed: 5814, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app581', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app581'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'tz' && r.cities.includes('Дар-эс-Салам') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 2000000 && r.job.salary < 1e10 && r.stillJob && !r.bad.length, '2. tz: вакансии в Дар-эс-Саламе, выход на работу, зарплата в шиллингах за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. tz работа: ошибок страницы нет', errors.slice(0, 3));
          note('tz работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 5815, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 5815;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. tz (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Дар-эс-Саламе собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Дар-эс-Саламе: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5816], ['de', '18', 'm', 5817], ['ke', '0', 'm', 5818]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p581-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 581 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])tz([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без tz', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
