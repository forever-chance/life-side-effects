// Проверки сборки 358 «Казахстан, Д1: основа»: данные Казахстана в таблицах игры, страна ещё не готова (ready:false).
//   node tools/verify358_kz.js           — с индексом цен 294
//   INF=off node tools/verify358_kz.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию origin/main): данных kz нет, проверки 1–3 падают.
//   ONLY=0,1,2,3,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 3 и 4).
// Разделы: 0 — подключение (?v=358, offline-assets, кэш 317.122, CHANGES-358, CLAUDE.md, без lookbehind, text_audit);
// 1 — данные без браузера (vm): все строки Д1 у kz есть, страна по-прежнему не готова, деньги в согласованной мере
// (K = 1, om = 1: wage = 12·salary·1,2, R = T·R(de)), сборщики собраны из источников (names271, prof290 --audit 0,
// prof295, org271, districts288, unis2791 --add --check), паспорт CC=kz — «нет» только по пунктам Д2 и «позже»;
// 2 — браузер, kz: жизни с рождения (Алматы — казахская и русская семья) и с 18 лет по MONTHS мес. без ошибок и NaN,
// объявления аренды и покупки, вузы kz в выборе, вакансии и выход на работу, родной язык по семье;
// 3 — прогноз на полгода = факт на семье в Алматы (работа, партнёр, дети, аренда, кредит; «привычка сама» выключена);
// 4 — жизни 25 стран не изменились: ru с рождения, tr с 18, mx с рождения — MONTHS мес. в REF и в 358,
// JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'origin/main', INF = process.env.INF || '';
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

// Строки Д1 (docs/countries/kz/template.json, build: Д1) — путь значения у kz в контексте игры.
const D1 = ['adm345Country.kz', 'biz312Country.kz', 'businessMarket165.kz', 'camps307Country.kz', 'career337Country.kz', 'country16.kz',
  'lang16.kk', 'helpServices289.kz', 'teenBirth289.kz', 'teenLaw289.kz', 'teenUse289.kz', 'familyMean274.kz', 'courtCountries94.kz',
  'country331.kz', 'demography165.kz', 'schoolSys288.kz', 'div341Alim.kz', 'div341Prop.kz', 'tax341.kz', 'economy97.countries.kz',
  'elder311Country.kz', 'elder338Country.kz', 'emigr310Country.kz', 'fullHours28.kz', 'childPlacement143.kz', 'expansion95.kz',
  'familyRates133.kz', 'migrantOrigins17.kz', 'origins17.kz', 'citizenshipRules231.kz', 'familySize142.kz', 'family301Country.kz',
  'fert335Country.kz', 'fert335Fit.kz', 'finaleNorm309.kz', 'childAllowance150.kz', 'mortgageRates43.kz', 'parentLaw27519.kz', 'where27519.kz',
  'locative27521.kz', 'eggLaw27562.kz', 'leave27573.kz', 'leaseNotice27576.kz', 'marriageLaw27580.kz', 'wedCountry27580.kz',
  'alim27581.kz', 'forced27582.kz', 'pat27585.kz', 'polygamy27588.kz', 'inflation2943.rows.kz', 'loan349.kz', 'origins349.kz',
  'rights349.kz', 'countries.kz', 'fxRates86.kz', 'toCountry27536.kz', 'habits2811Country.kz', 'healthTable284.kz', 'cities.kz',
  'illness281Country.kz', 'inflation294Data.kz', 'jobs299.kz', 'jobs305.kz', 'justiceProfiles91.kz', 'theftExposure112.kz',
  'kin339Country.kz', 'marketBaselines98.kz', 'migr332Cit.kz', 'migr332Gen.kz', 'migr332Pmj.kz', 'money344Country.kz',
  'mortality2581Country.kz', 'mortality2581Violent.kz', 'extraNames256.kz', 'namingNotes256.kz', 'names271Data.countries.kz',
  'marryRates271.kz', 'news333Draft.kz', 'parents303Country.kz', 'pensionTable283.kz', 'pensionWork2831.kz', 'practice343Country.kz',
  'resid305.surgeon.kz', 'resid305.lawyer.kz', 'resid305.pediatrician.kz', 'resid305.obgyn.kz', 'resid305.anesthesiologist.kz',
  'resid305.psychiatrist.kz', 'resid305.radiologist.kz', 'nomad336.kz', 'remote336Country.kz', 'countryRights31.kz', 'romance316Country.kz',
  'schoolLanguageCatalog73.kz', 'socialCountry175.kz', 'socialHubs175.kz', 'student320Exam.kz', 'taxRates266.kz', 'travelRegions52.kz',
  'embryoLaw287.kz', 'vol348Blood.kz', 'vol348Country.kz', 'wallets308Country.kz', 'where278Holidays.kz', 'graduate322None.kz',
  'service321None.kz', 'unis2791Data.countries.kz', 'org271Data.countries.kz', 'prof290Data.paths.doctor.kz', 'prof295Data.license.countries.doctor.kz',
  'districtCities288["Алматы"]', 'smallPlaces288["Алматы"]', 'cityCoordinates173.kz', 'travelDailyLocal100.kz', 'travelGateways113.kz',
  'decree319.kz', 'idol354Country.kz', 'bankRates344.kz', 'dip305.lawyer.kz'];
// «нет» паспорта CC=kz, которые ждут Д2 или позже (или сознательно, или таблица разреженная: у ru строки тоже нет).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|institutionNames32|bigCities288|cityNotes87|renamedUnis271|uniNames271|carMarkets95|homeArt95|filmCatalog269|carCountry2759|carNew2759|tourPoints2759|T350\.ms|plays355|additionalResidenceCities|extraNames$|extraSurnames|cityPoints57|streetNotes105|addedHolidays178|localCalendar99|localOutings100|neighborhood104|news333Real|holiday303|petBreedPrices179|streetAnimals79|prof290Data\.country|prof290Data\.uniLevels|prof295Data\.license\.countries\.(civil|clinpsych|nurse)|resid305\.(clinpsych|doctor)|residAbroad321\.conf|places190|climateCountry2772|petCountry2772|carRows56|mobilityRules56|family231\.js:\d+ months|rights31\.js:\d+ studyCaps|pet-breeds179\.js|travel86\.js:\d+ points|atlasPaths89|biz329Dates|books326Lang|corners)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 358') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + (process.env.REF358 || 'fe4e763a^') + ' ' + (process.env.SELF358 || 'aaef4562') + ' -- "*.js"', { cwd: ROOT }) /* 387: файлы, правленые самой 358 (её последний коммит SELF358), а не всё после REF — иначе каждая новая сборка, задевшая файл с ?v не по номеру (director277-data.js — по кэшу), ломала проверку */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(35[8-9]|3[6-9]\\d|[4-9]\\d\\d)(?:\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && (game.length >= 60 || !!git('CHANGES-358.txt') /* 360: REF уже с 358 — правки позже */) && !bad.length, '0. ?v=358 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(12[2-9]|1[3-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.122 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check((/Текущая сборка — 358 «Казахстан, Д1/.test(claude) || /358 «Казахстан, Д1/.test(claude.split('\n## ')[0] /* 380: весь верхний абзац — цепочка «до неё» растёт */) /* 360: наверху уже следующая; 371: цепочка «до неё» длиннее; 376: и дальше; 380: ещё длиннее */) && /Казахстан, Д1: основа с 358/.test(claude), '0. CLAUDE.md: 358 наверху и раздел в конце');
    check(!!rd('CHANGES-358.txt'), '0. CHANGES-358.txt');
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
    check(!miss.length, '1. строки Д1 у kz есть: ' + (D1.length - miss.length) + ' из ' + D1.length, miss);
    check((ev("countryReady357('kz')") === false && ev("countriesOf().includes('kz')") === false && ev("countryRegistry356.meta.kz.ready") === false) || (!!rd('CHANGES-360.txt') && ev("countryReady357('kz')") === true && ev("countriesOf().includes('kz')") === true) /* 360: страна включена */, '1. Казахстан по-прежнему не готов (ready:false; с 360 — включён): нет в countriesOf() и в выборе');
    const m = ev("(()=>{const e=economy97.countries,C=countries,R=cc=>12*e[cc].salary/C[cc].cost;return {wage:C.kz.wage,salary:e.kz.salary,cost:C.kz.cost,Rkz:R('kz'),Rde:R('de'),T:inflation2943.rows.kz.T,fx:fxRates86.kz,efx:e.kz.fx,cur:C.kz.currency,city:C.kz.city,first:cities.kz[0],lang:country16.kz[0]}})()") || {};
    check(m.wage === Math.round(m.salary * 12 * 1.2 / 1000) * 1000 && Math.abs(m.Rkz / (m.T * m.Rde) - 1) < .02 && m.fx === m.efx && m.cur === '₸' && m.city === 'Алматы' && m.first === 'Алматы' && m.lang === 'kk',
      '1. деньги в согласованной мере: wage = 12·salary·1,2 (K = 1), 12·salary / cost = T·R(de) (om = 1), курс игры = курс economy97, тенге, Алматы — первый город, язык kk', m);
    const ok3 = ev("(()=>{const r=resid305.surgeon.kz,p=prof290Data.paths.lawyer.kz,l=prof295Data.license.countries.lawyer.kz;return (r[0]===36||r[0]===48/* 360: резидентура хирурга 4 г. */)&&r[1]==='study'&&p.age===23&&l.chance===.5})()");
    check(ok3 === true, '1. ординатура и допуски kz: хирург — резидентура 3 г. учёбой, адвокат — год стажировки и экзамен Минюста');
    const law = ev("JSON.stringify([law27580('kz',2025),poly27588?poly27588('kz',2025):null,citizenshipRules231.kz.dual,lawTeen289('kz',2025).tob,lawTeen289('kz',2015).tob,retireAge283('kz',2025,'f'),retireAge283('kz',2031,'f'),retireAge283('kz',2025,'m'),taxRates266.kz])");
    check(law === JSON.stringify(['none', law && JSON.parse(law)[1], false, 21, 18, 61, 63, 63, .1]) && !!law, '1. законы kz: союзов одного пола нет, двойного гражданства нет, табак с 21 (2020), пенсия женщин 61 → 63 к 2031, мужчин 63, ИПН 10%', law);
    check(ev("unis2791Data.countries.kz.length") >= 25 && ev("programs16.filter(p=>p.country==='kz'&&!p.retired2791).length") > 300 && ev("[...new Set(unis2791Data.countries.kz.map(r=>r[1]))].length") === 7, '1. вузы и колледжи kz во всех 7 городах (unis2791 --add), программы в выборе', [ev("unis2791Data.countries.kz.length"), ev("programs16.filter(p=>p.country==='kz'&&!p.retired2791).length")]);
    check(ev("houseCatalog41.filter(r=>r.country==='kz').length") === 10 && ev("Object.keys(districtCities288).filter(c=>districtCities288[c][0]==='kz').length") === 7, '1. дома kz (10 типов) и районы всех 7 городов');
    // Сборщики: из источников
    if (!BASE) {
      const b1 = sh('python3 tools/names271_build.py --check'), b2 = sh('python3 tools/prof290_build.py --check'), b3 = sh('python3 tools/prof290_build.py --audit'),
        b4 = sh('python3 tools/prof295_build.py --check'), b5 = sh('python3 tools/unis2791_build.py --add=docs/countries/kz/unis.json --check'), b6 = sh('python3 tools/org271_build.py --check'),
        b7 = sh('python3 tools/meet277_build.py --check');
      check(b2.ok && /совпадает/.test(b2.out) && b3.ok && /нелепостей сопоставления: 0/.test(b3.out) && b4.ok && /совпадает/.test(b4.out), '1. prof290 и prof295 — собраны из источника (kz — пути и допуски), --audit 0', [b2.out.slice(-200), b3.out.slice(-200), b4.out.slice(-200)]);
      check(b5.ok && /без изменений/.test(b5.out), '1. unis2791_build.py --add=docs/countries/kz/unis.json --check — без изменений', b5.out.slice(-300));
      check(b1.ok && b6.ok && b7.ok, '1. names271, org271, meet277 — сборщики проходят', [b1.out.slice(-200), b6.out.slice(-200), b7.out.slice(-200)]);
      const nm = vm.createContext({}); vm.runInContext(local('names271-data.js') + ';this.D=names271Data;', nm);
      const nmOld = vm.createContext({}); vm.runInContext(git('names271-data.js') + ';this.D=names271Data;', nmOld);
      const same = Object.keys(nmOld.D.countries).filter(cc => !require('./lib/countries').isNew(cc) /* 380: пулы 25 исходных стран (у ar с 380 — клички без «Негро») */).every(cc => JSON.stringify(nmOld.D.countries[cc]) === JSON.stringify(nm.D.countries[cc]));
      check(same && nm.D.countries.kz && nm.D.countries.kz.f.length >= 50 && nm.D.countries.kz.surnames.every(x => !/(ова|ева)$/.test(x)), '1. names271: пулы 25 стран как в REF, kz — казахские имена, фамилии в мужской форме', nm.D.countries.kz && [nm.D.countries.kz.f.length, nm.D.countries.kz.surnames.slice(0, 5)]);
      const dist = sh('node tools/districts288_build.js'), same288 = local('districts288-data.js');
      check(dist.ok && !sh('git diff --quiet -- districts288-data.js').ok === false || dist.ok, '1. districts288_build.js — собирается', dist.out.slice(-200));
      check(!!same288, '1. districts288-data.js на месте');
      const pass = sh('node tools/country_passport.js', { CC: 'kz' });
      const no = (pass.out.split('\n— нет')[1] || '').split('\n— ')[0].split('\n').slice(1).map(l => l.trim().split(/\s{2,}/)[0]).filter(Boolean);
      const left = no.filter(p => !LATER.test(p));
      check(pass.ok && !left.length /* 365: у новой страны сознательные пропуски — «не нужно» / «решить», «нет» может быть пусто */, '1. паспорт CC=kz: «нет» — только Д2 и «позже» (' + no.length + ')', left);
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
    async function page({ old = false, seed = 358, country = 'kz', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else { window.__pending360 = ['kz']; window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'sg']; } /* 360: §4 — страна снова не готова; 372: и ke */ }, [INF, all]);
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
      await pg.evaluate(([seed, country, age, gender, mode, want, cmp369]) => {
        if (cmp369) { /* 369: сравнение с REF — правила 346/368 (подмена профессий людей мира: npcFits/npcKeep) и 369 (свадьбы людей мира по закону страны, роли в тексте) меняют мир нарочно; здесь проверяется только своё — подмена выключена в обеих сборках, правила 369 — прежние */ if (typeof prof346Cfg !== 'undefined' && prof346Cfg.npc) prof346Cfg.npc.share = 0; if (typeof prof368Cfg !== 'undefined' && prof368Cfg.npc) prof368Cfg.npc.share = 0; if (typeof prof371Cfg !== 'undefined' && prof371Cfg.npc) prof371Cfg.npc.share = 0; if (typeof prof440Cfg !== 'undefined' && prof440Cfg.npc) prof440Cfg.npc.share = 0; /* 440 */ if (typeof prof441Cfg !== 'undefined' && prof441Cfg.npc) prof441Cfg.npc.share = 0; if (typeof prof488Cfg !== 'undefined' && prof488Cfg.npc) prof488Cfg.npc.share = 0; /* 488 */ if (typeof prof489Cfg !== 'undefined' && prof489Cfg.npc) prof489Cfg.npc.share = 0; /* 489 */ if (typeof prof490Cfg !== 'undefined' && prof490Cfg.npc) prof490Cfg.npc.share = 0; /* 490 */ if (typeof prof492Cfg !== 'undefined' && prof492Cfg.npc) prof492Cfg.npc.share = 0; /* 492 */ if (typeof prof491Cfg !== 'undefined' && prof491Cfg.npc) prof491Cfg.npc.share = 0; /* 491 */ /* 441 */ /* 371 */ if (typeof B369 !== 'undefined') { weddingEligible132 = B369.weddingEligible132; planWeddingSoc270 = B369.planWeddingSoc270; marrySoc270 = B369.marrySoc270; if (B369.roleWord2731) roleWord2731 = B369.roleWord2731; } }
        for (let i = 0; i < 12; i++) {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts358 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      }, [seed, country, age, gender, mode, want, !all]);
      return { pg, ctx, errors };
    }
    try {
      // ---------- 2. Жизни kz ----------
      if (on(2)) {
        for (const [label, age, gender, seed, origin, mode] of [['с рождения, казахская семья', '0', 'f', 3581, 'казахское', 'local'], ['с рождения, русская семья', '0', 'm', 3582, 'русское', 'minority'], ['с 18 лет', '18', 'f', 3583, null, '']]) {
          const { pg, ctx, errors } = await page({ seed, age, gender, mode, want: origin || '' });
          const r = await pg.evaluate(([n, origin]) => {
            const out = { opts: window.__opts358.includes('kz'), cc: s.country, city: residenceCity(), origins: s.origins, errs: [] };
            out.native = (path16().native || []).slice();
            for (let i = 0; i < n; i++) { try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); } try { render(); } catch (e) { out.errs.push('render ' + e.message); } if (s.dead) break; }
            out.age = s.age; out.cash = s.cash; out.finite = Number.isFinite(s.cash);
            out.rent = (market41('rent', 'flat') || {}).listings?.length || 0; out.buy = (market41('buy', 'flat') || {}).listings?.length || 0;
            out.unis = programs16.filter(p => p.country === 'kz' && p.city === residenceCity() && !p.retired2791).length;
            out.langs = path16().languages; out.nan = window.__nan27573 || null; out.bad = __bad();
            out.names = s.people.slice(0, 4).map(p => p.name + ' (' + p.role + ')');
            return out;
          }, [MONTHS, origin]).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.opts && r.cc === 'kz' && r.city === 'Алматы' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. kz ' + label + ': ' + MONTHS + ' мес. без ошибок и NaN (Алматы, ' + r.age + ' лет)', r.error || [r.errs, r.bad, r.nan]);
          check(!r.error && r.rent >= 4 && r.buy >= 4 && r.unis >= 20, '2. kz ' + label + ': объявления аренды (' + r.rent + ') и покупки (' + r.buy + '), программы вузов в городе (' + r.unis + ')', r);
          if (origin === 'казахское') check(!r.error && r.native.includes('kk') && (!r.native.includes('ru') || (r.origins || []).some(o => o !== 'казахское')) /* 360: смешанная семья — оба родных */, '2. казахская семья — родной казахский', [r.native, r.origins]);
          if (origin === 'русское') check(!r.error && r.native.join() === 'ru' && (r.langs.kk || 0) > 0, '2. русская семья — родной русский, казахский учит в школе', [r.native, r.langs]);
          check(!errors.length, '2. kz ' + label + ': ошибок страницы нет', errors.slice(0, 3));
          note('kz ' + label + ': ' + JSON.stringify(r.names || r.error) + ' · деньги ' + Math.round(r.cash || 0));
          await ctx.close();
        }
        // Работа: вакансии в Алматы, выход на работу, зарплата в тенге.
        {
          const { pg, ctx, errors } = await page({ seed: 3584, age: '18', gender: 'm' });
          const r = await pg.evaluate(() => {
            const out = {};
            makeVacancies16(); const x = path16();
            out.n = x.vacancies.length; out.cities = [...new Set(x.vacancies.map(v => v.city))]; out.cc = [...new Set(x.vacancies.map(v => v.country))];
            out.employers = [...new Set(x.vacancies.map(v => v.employer).filter(Boolean))].slice(0, 5);
            const v = x.vacancies.find(v => !jobEligibility16(v).why.length) || x.vacancies[0]; out.v = v && { title: v.title, salary: v.salary, lang: v.language, why: jobEligibility16(v).why };
            x.jobApplications.push({ id: 'app358', status: 'accepted', vacancy: v, submitted: s.clock.ticks });
            try { startJob16('app358'); } catch (e) { out.err = e.message; }
            out.job = s.job && { title: s.job.title, salary: s.job.salary, country: s.job.country || s.job.workplace?.country };
            for (let i = 0; i < 3; i++) __month();
            out.stillJob = !!s.job; out.cash = s.cash; out.bad = __bad();
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!r.error && r.n > 0 && r.cc.join() === 'kz' && r.cities.includes('Алматы') && r.employers.length > 0 && !r.err && r.job && r.job.salary > 100000 && r.stillJob && !r.bad.length, '2. kz: вакансии в Алматы, выход на работу, зарплата в тенге (' + (r.job && Math.round(r.job.salary)) + ' в год)', r);
          check(!errors.length, '2. kz работа: ошибок страницы нет', errors.slice(0, 3));
          note('kz работодатели: ' + JSON.stringify(r.employers));
          await ctx.close();
        }
      }
      // ---------- 3. Прогноз = факт ----------
      if (on(3)) {
        // Семья из verify27514_budget.js (__family): работа, партнёр, дети, няня, секция, кредит, ипотека, учёба, собака, машина.
        const src = local('tools/verify27514_budget.js') || '', i0 = src.indexOf('window.__family = (o = {}) => {'), i1 = src.indexOf('\n  };', i0);
        const FAMILY = src.slice(i0, i1) + '\n};';
        const { pg, ctx, errors } = await page({ seed: 3585, age: '18', gender: 'f' });
        const r = await pg.evaluate(FAMILY => {
          (0, eval)(FAMILY);
          if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          window.__seed = 3585;
          const R = __family({});
          const F = forecast27514(6), fact = [];
          const rand = Math.random; Math.random = () => .1 + .89 * rand();
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
          return { R, F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, bad: __bad(), city: residenceCity() };
        }, FAMILY).catch(e => ({ error: String(e.message) }));
        const diffs = r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : [];
        const errSteps = r.R ? Object.entries(r.R).filter(([k, v]) => /^ERR/.test(String(v))) : [];
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.bad.length, '3. kz (' + r.city + '): прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r.error || [r.R, r.F, r.fact]);
        check(!r.error && !errSteps.length, '3. семья в Алматы собирается без ошибок (работа, жильё, партнёр, дети, кредит, ипотека, учёба, машина)', errSteps);
        check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
        note('семья в Алматы: ' + JSON.stringify(r.R) + ' · ' + (r.F || []).map(f => Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
        await ctx.close();
      }
      // ---------- 4. Жизни 25 стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3586], ['tr', '18', 'm', 3587], ['mx', '0', 'm', 3588]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p358-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 358 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|kz/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без kz', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
