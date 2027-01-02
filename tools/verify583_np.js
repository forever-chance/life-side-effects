// Проверки сборки 583 «Непал, К0 и Д1»: Непал в реестре неготовой (ready:false), данные основы в таблицах игры.
//   node tools/verify583_np.js           — с индексом цен 294
//   INF=off node tools/verify583_np.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию bae2cc73 — main перед 583): данных np нет, проверки 0–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=583, кэш 317.456 и новее, CHANGES-583, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): строки основы у np есть, страна не готова, деньги в согласованной мере, законы, вузы, дома, районы,
// сборщики собраны из источников, паспорт CC=np --check-new — дыры только в каталогах культуры (Д3) и сознательных пропусках;
// 2 — браузер, np: жизни с рождения (Катманду) и с 18 лет по MONTHS мес. без ошибок и NaN, объявления, вузы, вакансии и выход на работу;
// 3 — прогноз на полгода = факт на семье в Катманду («привычка сама» выключена);
// 4 — жизни других стран не изменились: ru с рождения, de с 18, in с рождения — MONTHS мес. в REF и в 583 при
// window.__pendingCountries = ['ng', 'jm', 'mn', 'nz', 'sg', 'np'], JSON.stringify(s) побайтово с поправкой цен 585 (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'bae2cc73' /* 583: main перед 583 (579 — Перу открыта) — данных np нет */, INF = process.env.INF || '';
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

// Строки основы (docs/countries/np/template.json) — путь значения у np в контексте игры.
const D1 = ['adm345Country.np', 'biz312Country.np', 'businessMarket165.np', 'camps307Country.np', 'career337Country.np', 'country16.np',
  'helpServices289.np', 'teenBirth289.np', 'teenLaw289.np', 'teenUse289.np', 'familyMean274.np', 'courtCountries94.np',
  'country331.np', 'demography165.np', 'schoolSys288.np', 'div341Alim.np', 'div341Prop.np', 'tax341.np', 'economy97.countries.np',
  'elder311Country.np', 'elder338Country.np', 'emigr310Country.np', 'fullHours28.np', 'childPlacement143.np', 'expansion95.np',
  'familyRates133.np', 'migrantOrigins17.np', 'origins17.np', 'citizenshipRules231.np', 'familySize142.np', 'family301Country.np',
  'fert335Country.np', 'fert335Fit.np', 'finaleNorm309.np', 'childAllowance150.np', 'mortgageRates43.np', 'parentLaw27519.np', 'where27519.np',
  'locative27521.np', 'eggLaw27562.np', 'leave27573.np', 'leaseNotice27576.np', 'marriageLaw27580.np', 'wedCountry27580.np',
  'alim27581.np', 'forced27582.np', 'pat27585.np', 'polygamy27588.np', 'inflation2943.rows.np', 'loan349.np', 'origins349.np',
  'rights349.np', 'countries.np', 'fxRates86.np', 'toCountry27536.np', 'habits2811Country.np', 'healthTable284.np', 'cities.np',
  'illness281Country.np', 'inflation294Data.np', 'jobs299.np', 'jobs305.np', 'justiceProfiles91.np', 'theftExposure112.np',
  'kin339Country.np', 'marketBaselines98.np', 'migr332Cit.np', 'migr332Gen.np', 'migr332Pmj.np', 'money344Country.np',
  'mortality2581Country.np', 'mortality2581Violent.np', 'extraNames256.np', 'namingNotes256.np', 'names271Data.countries.np',
  'marryRates271.np', 'news333Draft.np', 'parents303Country.np', 'pensionTable283.np', 'pensionWork2831.np', 'practice343Country.np',
  'resid305.surgeon.np', 'resid305.pediatrician.np', 'resid305.obgyn.np', 'resid305.anesthesiologist.np',
  'resid305.psychiatrist.np', 'resid305.radiologist.np', 'nomad336.np', 'remote336Country.np', 'countryRights31.np', 'romance316Country.np',
  'schoolLanguageCatalog73.np', 'socialCountry175.np', 'socialHubs175.np', 'student320Exam.np', 'taxRates266.np', 'travelRegions52.np',
  'embryoLaw287.np', 'vol348Blood.np', 'vol348Country.np', 'wallets308Country.np', 'where278Holidays.np', 'graduate322None.np',
  'service321None.np', 'resid305.doctor.np',  'unis2791Data.countries.np', 'org271Data.countries.np', 'prof290Data.paths.doctor.np', 'prof295Data.license.countries.doctor.np',
  'districtCities288["Катманду"]', 'smallPlaces288["Катманду"]', 'cityCoordinates173.np', 'travelDailyLocal100.np', 'travelGateways113.np',
  'decree319.np', 'idol354Country.np', 'bankRates344.np', 'dip305.lawyer.np', 'passport357.np', 'entry349.np',
  'corners.np', 'places190["np|Катманду"]', 'cityNotes87["Катманду"]', 'carMarkets95.np', 'carCountry2759.np', 'tourPoints2759.np', 'climateCountry2772.np',
  'view383Country.np', 'wed359Country.np', 'bday361Country.np', 'kin339Holiday.np', 'holiday303.np', 'localCalendar99.np', 'localOutings100.np', 'tourDestinations102.np',
  'concert292Data.tiers.np', 'meet277Data.museums.np', 'news333Real.filter(e=>e.cc==="np")[0]'];
// Дыры паспорта CC=np --check-new: каталоги культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|houseCrop553)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 583') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' -- "*.js"', { cwd: ROOT }).toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const own = (() => { try { return cp.execSync('git log --no-merges --format= --name-only ' + REF + '..HEAD --grep=583 -- "*.js"', { cwd: ROOT }).toString().split('\n'); } catch (e) { return null; } })(); /* слияние 569–573: после REF в ветку пришли и чужие сборки со своими ?v — проверяются только файлы коммитов этой сборки */
    const game = diff.filter(f => order.includes(f) && (!own || own.includes(f)));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(58[3-9]|59\\d|[6-9]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && !bad.length, '0. ?v=583 у правленых файлов игры (' + game.length + ')', bad);
    check(require('./lib/ver454').cache(rd('offline-worker.js') || '', 456), '0. кэш life-offline-317.456 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || rd('CLAUDE.md') || ''; /* 583: после слияния main полные заметки — в docs/CLAUDE-full.md */
    check(/583 «Непал, К0 и Д1»/.test(claude.split('\n## ')[0]) && /Непал, основа с 583/.test(claude), '0. CLAUDE.md: сборка 583 и раздел «Непал, основа»');
    check(!!rd('CHANGES-583.txt'), '0. CHANGES-583.txt');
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
    check(!miss.length, '1. строки основы у np есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    /* 583: Непал не готов (ready:false) — Д2 и Д3 впереди */
    const openNg = !/\n\s*np:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openNg ? (ev("countryReady357('np')") === true && ev("countriesOf().includes('np')") === true) : (ev("countryReady357('np')") === false && ev("countriesOf().includes('np')") === false && ev("countryRegistry356.meta.np.ready") === false);
    check(rdy && ev("countryRegistry356.known.includes('np')") === true && ev("!inGroup('np','tropic')&&!inGroup('np','south')&&!inGroup('np','jusSoli')&&!inGroup('np','americas')&&countryRegistry356.meta.np.lang==='ne'&&countryRegistry356.meta.np.region==='asia'") === true, '1. Непал в реестре' + (openNg ? ' и готова' : ', но не готова (ready:false): нет в countriesOf() и в выборе') + '; язык непальский, Азия, без групп и jus soli');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.np.wage,salary:e.np.salary,cost:C.np.cost,Rng:R('np'),Rde:R('de'),T:inflation2943.rows.np.T,K:inflation2943.rows.np.K,om:inflation2943.rows.np.om,nu:inflation2943.rows.np.nu,fx:fxRates86.np,efx:e.np.fx,cur:C.np.currency,city:C.np.city,first:cities.np[0],lang:country16.np[0]}})()") || {};
    check(Math.abs(m.wage / (m.salary * 12 * 1.2) - 1) < .002 && Math.abs(m.Rng / (m.T * m.Rde) - 1) < .02 && m.K === 1 && m.om === 1 && Math.abs(m.fx / m.efx - 1) < .001 && m.cur === 'रू' && m.city === 'Катманду' && m.first === 'Катманду' && m.lang === 'ne' && m.nu > .4 && m.nu < 1.2,
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, рупия, Катманду — первый город, язык ne, nu по пробе', m);
    const ok3 = ev("(()=>{const d=resid305.doctor.np,r=resid305.surgeon.np,l=resid305.lawyer.np;return d&&d[0]===12&&d[1]==='job'&&r&&r[0]>=36&&!l&&!!prof295Data.license.countries.doctor.np})()");
    check(ok3 === true, '1. стажировки np: врач — интернатура 12 мес., хирург — резидентура 3 года, у адвоката стажировки нет; допуск врача');
    const law = ev("JSON.stringify({same:law27580('np',2025),dual:citizenshipRules231.np.dual,months:citizenshipRules231.np.months,tob:lawTeen289('np',2025).tob,abort:lawTeen289('np',2025).abort,retF:retireAge283('np',2025,'f'),retM:retireAge283('np',2025,'m'),tax:taxRate266('np'),poly:poly27588('np',2025).need,draft:news333Draft.np.sel})");
    const L = JSON.parse(law || '{}');
    check(L.same === 'marry' && L.dual === false && L.months >= 180 && L.retF === 60 && L.retM === 60 && L.tax > 0 && L.tax < .3 && L.abort === 'req12' && L.poly === 'no', '1. законы np: брак пар одного пола по решению суда 2023, двойного гражданства нет, натурализация 15 лет, пенсия 60/60 в 2025, налог есть, аборт до 12 недель, многожёнства нет', law);
    const nat = ev("JSON.stringify([native357.np.lang,native357.np.alt,native357.np.ownOrigins.length])");
    check(nat === JSON.stringify(['ne','en',5]), '1. родной язык: непальский у всех пяти местных происхождений, английский — второй (native357.np)', nat);
    const tx = ev("(()=>{const t={business:1000,creative:2000,rent:500,practice343:300,interest294:100,free330:0,back327:0};return [taxBase266(t,0,0)*taxRate266('np')]})()");
    check(Array.isArray(tx) && tx.every(x => x > 0 && Number.isFinite(x)), '1. налог за год 266 в Непале — число, не NaN', tx);
    check(ev("unis2791Data.countries.np.length") >= 15 && ev("programs16.filter(p=>p.country==='np'&&!p.retired2791).length") > 100, '1. вузы np (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.np.length"), ev("programs16.filter(p=>p.country==='np'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='np').length") > 0 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='np').length") === 7 && ev("cities.np.length") === 7, '1. дома np и районы всех 7 городов');
    // 583: у каждой модели каталога np — цена в carNew2759 (без строки — запасная формула 98); дома np есть; фамилия по касте — только имя;
    // минимальная пенсия «всем» — социальная (пособие по старости).
    const fx583 = ev("JSON.stringify({miss:carMarkets95.np.filter(m=>!carNew2759[m]),house:houseCatalog41.filter(r=>r.country==='np').length,fem:genderSurname256('Шрестха','f',cultureOf271({origins:['неварское'],country:'np',gender:'f'})),min:pensionTable283.np.min.v,ofw:!!ofw410Country.np&&!countriesOf().includes('np')})");
    const F5 = JSON.parse(fx583 || '{}');
    check(F5.miss && !F5.miss.length && F5.house > 0 && F5.fem === 'Шрестха' && F5.min < .2 && F5.ofw, '1. машины каталога np — все в carNew2759; дома np; «Шрестха» у дочери не склоняется; минимальная пенсия — социальная; строка заработков 410 есть, страна не открыта', fx583);
    check(ev("['непальское','неварское','тхару','мадхеси','шерпское'].every(o=>names271Data.origins&&names271Data.origins[o]&&names271Data.origins[o].f.length>=10)&&demography165.np.base['непальское']>0&&demography165.np.base['неварское']>0") === true, '1. происхождения непальское, неварское, тхару, мадхеси, шерпское — пулы имён и доли в демографии');
    // 583, доделка: регрессии на найденные при проверке ошибки.
    const hp = ev("(()=>{const city=economy97.countries.np.cities['Катманду'],flats=houseCatalog41.filter(h=>h.country==='np'&&h.floors[0]>=4),mid=a=>a.map(x=>(x[0]+x[1])/2).sort((a,b)=>a-b)[a.length>>1];return {m2:mid(flats.map(h=>[h.purchase[0]/h.area[0],h.purchase[1]/h.area[1]]))/city[2],rent:mid(flats.map(h=>h.rent))/city[1]}})()") || {};
    check(hp.m2 > .15 && hp.m2 < 4 && hp.rent > .15 && hp.rent < 4, '1. дома np — в рупиях: метр и аренда каталога того же порядка, что в Катманду (economy97)', hp);
    /* 583/585: каждая строка np — ровно доля годовых расходов в рупиях × класс картинки Индии; деление или умножение на курс ломает равенство */
    const exact = ev("(()=>{const S={flat:{purchase:[4,13],rent:[.023,.067]},house:{purchase:[7,20],rent:[.033,.09]}},T={low:.7,mid:1,high:1.45},c=expansion95.np.profile.cost,art=homeArt95.filter(a=>a.country==='in'),rows=houseCatalog41.filter(h=>h.country==='np'),bad=[];for(const a of art){const id=a.id.replace('house-in-','house-np-'),r=rows.find(h=>h.id===id),w=v=>JSON.stringify(v.map(n=>Math.round(n*c*T[a.tier])));if(!r||JSON.stringify(r.purchase)!==w(S[a.kind].purchase)||JSON.stringify(r.rent)!==w(S[a.kind].rent)||JSON.stringify(r.roomRent)!==w([.012,.031]))bad.push(id)}return {n:rows.length,art:art.length,bad,cost:c===countries.np.cost}})()") || {};
    check(exact.art > 0 && exact.n === exact.art && exact.cost && !exact.bad.length, '1. дома np: все ' + exact.n + ' строк — от расходов в рупиях по общей формуле каталога, без курса', exact);
    const fall = ev("(()=>{const prev=s;s={visualSeed33:583};/* stableHome59 берёт зерно жизни */try{const med=a=>a.sort((x,y)=>x-y)[a.length>>1],ks=[...Array(9).keys()].map(i=>{const q=stableHome59('np','Катманду','suburb','v583:'+i,'flat'),m=housingQuote97('np','Катманду','suburb',q.areaM2,.5);return [q.purchase/m.purchase,q.rent/m.rent]});return [med(ks.map(k=>k[0])),med(ks.map(k=>k[1]))]}finally{s=prev}})()") || [];
    check(fall.length === 2 && fall.every(k => k > .15 && k < 4), '1. запасной путь stableHome59 (жильё без объявления) в Катманду — того же порядка, что объявления: курс не применяется второй раз', fall);
    const peg = ev("economy97.countries.np.fx/(economy97.countries.in.fx*1.6)");
    check(Math.abs(peg - 1) < .01 && ev("expansion95.np.fx===economy97.countries.np.fx") === true, '1. курс np сходится с привязкой 1,6 к индийской рупии (NRB, 31.12.2021)', peg);
    const india = ev("(()=>{const bad=['Розовый город','Удупи','Конкан','Девбхуми','Даббавала','Индус','Коваи','Нармада','Деккан','Нилгири','Ассам','Амритсари','Чандери','Каннаудж','Дарджилинг'];return org271Data.countries.np.roots.map(r=>r[0]).filter(n=>bad.includes(n))})()");
    check(Array.isArray(india) && !india.length, '1. в корнях работодателей np нет названий по местам Индии', india);
    const topics = ev("Object.values(meet277Data.museums.np).flat().filter(m=>/тханк/i.test(m[2])).map(m=>m[5])");
    check(Array.isArray(topics) && topics.length === 1 && !/палеонтология/.test(topics[0]), '1. «Дом тханки» — не палеонтология', topics);
    check(ev("!expansion95.np.surnames.includes('Раи')&&!extraNames256.np.surnames.includes('Раи')") === true, '1. фамилия «Рай» пишется одинаково во всех пулах np');
    check(ev("news333Real.filter(e=>e.id==='np-ssm23').every(e=>!/двух мужчин/.test(e.x))") === true, '1. новость 2023 — о паре одного пола');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/np/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check'), b8 = sh('python3 tools/concerts292_build.py --check'), b9 = sh('python3 tools/org271_merge.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (np — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/np/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok && b8.ok && b9.ok, '1. names271, org271 (merge и build), meet277, concerts292 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200), b8.out.slice(-200), b9.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => cc !== 'np').every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.np && nm.D.countries.np.f.length >= 40 && nm.D.countries.np.surnames.length >= 20, '1. names271: пулы других стран как в REF, np — непальские имена и фамилии', nm.D.countries.np && [nm.D.countries.np.f.length, nm.D.countries.np.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), clean = sh('git diff --quiet -- districts288-data.js');
      check(dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      note('districts288-data.js после сборки ' + (clean.ok ? 'без изменений' : 'изменился — пересоберите и закоммитьте'));
      const pass = sh('node tools/country_passport.js --check-new', { CC: 'np' });
      const holes = pass.out.split('\n').filter(l => /^ДЫРА np /.test(l)).map(l => l.replace(/^ДЫРА np /, ''));
      const left = holes.filter(p => !LATER.test(p));
      check(!left.length && holes.length <= 8, '1. паспорт CC=np --check-new: дыры только в каталогах культуры Д3 и сознательных пропусках (' + holes.length + ')', left);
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
    async function page({ old = false, seed = 583, country = 'np', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ng', 'jm', 'mn', 'nz', 'sg', 'np']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        for (let i = 0; i < 40; i++) { /* 583: неварская семья — несколько процентов рождений */
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts583 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизни np ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode, lang] of [['с рождения, непальская семья', '0', 'f', 5831, 'непальское', 'local', 'ne'], ['с рождения, неварская семья', '0', 'm', 5832, 'неварское', 'local', 'ne'], ['с 18 лет', '18', 'f', 5833, null, 'local', null]]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts583.includes('np'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'np' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            const sp = schoolProgram73('np', 'public', 'x', 'Катманду'); out.school = sp && sp.medium;
            const bach = programs16.filter(p => p.country === 'np' && p.city === 'Катманду' && p.level === 'bachelor' && !p.retired2791 && !p.subject26);
            out.bach = bach.length; out.en = bach.filter(p => p.language === 'en').length; out.ar = bach.filter(p => p.language === 'ne').length; // 583: вузы на английском, часть программ — копиями на непальском
            out.same = s.people.filter(p => (p.birthCountry || p.country) === 'np' && p.givenName166 && (p.surnameParts256 || []).includes(p.givenName166)).map(p => p.name);
            out.two = s.people.filter(p => (p.birthCountry || p.country) === 'np' && (p.surnameParts256 || []).length > 1).length;
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'np' && r.city === 'Катманду' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. np ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Катманду, ' + r.age + ' лет; под __countries357All страна в выборе)', r.error || r);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 10, '2. np ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          check(!r.error && (!lang || r.native.includes(lang)) && (!origin || (r.origins || []).includes(origin)), '2. np ' + label + ' — родной ' + (lang === 'ne' ? 'непальский' : 'по семье'), [r.native, r.origins]);
          check(!r.error && !r.same.length, '2. np ' + label + ': имя ни у кого не совпадает со своей фамилией', r.same);
          if (!origin) check(!r.error && r.school === 'ne' && r.bach >= 10 && r.en >= r.bach * .4 && r.ar > 0, '2. государственная школа Катманду — на непальском, вузы — на английском (' + r.en + ' из ' + r.bach + '), часть — на непальском (' + r.ar + ')', [r.school, r.bach, r.en, r.ar]);
          check(!errors.length, '2. np ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('np ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0) + ' · двойных фамилий ' + r.two);
          await ctx.close();
        }
        // Работа: вакансии в Катманду, выход на работу, зарплата в рупиях.
        {
          const { pg, ctx, errors } = await page({ seed: 5834, age: '18', gender: 'm', mode: 'local' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 6); out.vlang = [...new Set(x.vacancies.map(v => v.language))];
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app583', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app583'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'np' && r.cities.includes('Катманду') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 100000 && r.job.salary < 1e8 && r.stillJob && !r.bad.length, '2. np: вакансии в Катманду, выход на работу, зарплата в рупиях за год (' + (r.job && r.job.salary) + ')', r);
          check(!errors.length, '2. np работа: ошибок страницы нет', errors.slice(0, 3));
          note('np работодатели: ' + JSON.stringify(r.employers) + ' · языки вакансий ' + JSON.stringify(r.vlang));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 5835, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 5835;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. np (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Катманду собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Катманду: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 5836], ['de', '18', 'm', 5837], ['in', '0', 'm', 5838]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p583-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          a.snaps = require('./lib/expectedHomes585')(a.snaps, seed, git);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 583 — JSON.stringify(s) побайтово с поправкой цен 585 (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|(^|[|,])np([|,]|$)/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без np', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
