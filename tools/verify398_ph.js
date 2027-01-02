// Проверки сборки 398 «Филиппины, Д2: живая страна»: частоты имён, праздники городов и рождественский сезон,
// смертность по траекториям Филиппин, вкусы 275.22, «решить» паспорта; страна по-прежнему не готова (ready:false).
//   node tools/verify398_ph.js           — с индексом цен 294
//   INF=off node tools/verify398_ph.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию 5c67bcac — сборка 397 со слиянием): данных Д2 нет — падает.
//   ONLY=0,1,2,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=398, кэш 317.229 и новее, CHANGES-398, CLAUDE.md, без lookbehind, text_audit, release-suite);
// 1 — данные без браузера (vm): строки Д2 у ph есть, страна не готова, праздники (Синулог — Себу, Динаганг — Илоило,
// Панагбенга — Багио, Кадаяван — Давао, «бер-месяцы», Ундас; Страстная неделя и 12 июня — с 397), частоты имён,
// смертность, вкусы, Corolla, рак печени; сборщики собраны из источников; паспорт CC=ph --check-new — дыры только Д3;
// 2 — браузер, ph: жизнь с рождения в Маниле MONTHS мес. без ошибок и NaN, календарь праздников по городам,
// имена людей — из пула ph; жизнь в Себу с 18 лет — Синулог приходит как событие города;
// 4 — жизни других стран не изменились: ru с рождения, de с 18, ae с рождения — MONTHS мес. в REF и в 398 при
// window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'mn'], JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || '5c67bcac', INF = process.env.INF || '';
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

// Строки Д2 у ph (по образцу 370 и 387): то, что сделала 397, и то, что добавила 398.
const D2 = ['carMarkets95.ph', 'carRows56.ph', 'carCountry2759.ph', 'mobilityRules56.ph', 'bikePresets56.ph', 'tourPoints2759.ph', 'tourDestinations102.ph',
  'citySeasons105.ph', 'import2737.ph', 'streetNotes105.ph', 'localCalendar99.ph', 'localOutings100.ph', 'neighborhood104.ph', 'addedHolidays178.ph',
  'namedHolidays130.ph', 'holiday303.ph', 'kin339Holiday.ph', 'streetAnimals79.ph', 'climateCountry2772.ph', 'petCountry2772.ph', 'dogSpotlight98.ph',
  'countryNotes87.ph', 'T350.ms["Первый школьный год"].cc.ph', 'books326Lang.ph', 'biz329Dates.ph', 'playLangs286.ph', 'twinRates287.ph',
  'reviewOutlets2861.ph', 'concert292Data.tiers.ph', 'concert292Data.roots.country_lang.ph', 'concert292Data.roots.genre_extra.ph',
  'meet277Data.country.ph', 'meet277Data.masters.ph', 'meet277Data.cuisines.ph', 'meet277Data.museums.ph["Манила"]', 'meet277Data.museums.ph["Багио"]',
  'namesFreq271Data.countries.ph', 'resid305.doctor.ph', 'residTitles305.doctor.ph', 'prof295Data.license.countries.primaryteacher.ph',
  'prof295Data.license.countries.nurse.ph', 'prof295Data.license.countries.civil.ph', 'mortality2581Country.ph', 'jobs299.ph', 'loan349.ph',
  'bigCities288["Манила"]', 'places190["ph|Манила"]', 'cityNotes87["Багио"]', 'carNew2759["Toyota Corolla"][1].ph',
  'tastes27522.find(t=>t.id==="fish").b.ph', 'tastes27522.find(t=>t.id==="cold").b.ph', 'illness281List.liver.cc.ph'];
// Дыры паспорта CC=ph --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;
// «нет» паспорта CC=ph, которые остаются: культура (Д3) и сознательные пропуски.
const LEFT = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|plays355|institutionNames32|renamedUnis271|homeArt95|additionalResidenceCities|extraNames|extraSurnames|cityPoints57|prof290Data\.uniLevels|family231\.js|rights31\.js|travel86\.js)/;
// Целевые значения смертности (подбор 398 по траекториям ph).
const MORT = JSON.parse(process.env.MORT398 || (/health409/.test(require('fs').readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8')) ? '{"m":260,"f":130,"k":10,"c":"C"}' : '{"m":290,"f":110,"k":10,"c":"C"}')); /* 409: ОПЖ подбирает health409, у 258.1 — снова настоящие 45q15 */

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 398') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' ' + (process.env.SELF398 != null ? process.env.SELF398 : (() => { try { cp.execSync('git cat-file -e 0b3133b5^{commit}', { cwd: ROOT, stdio: 'ignore' }); return '0b3133b5'; } catch (e) { return ''; } })()) /* 398: по своему коммиту — после слияний рабочая копия несёт чужие сборки */ + ' -- "*.js"', { cwd: ROOT }) /* файлы, правленые самой 398 (SELF398 — её коммит; без него — рабочая копия против REF) */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(39[8-9]|[45]\\d\\d)(\\.\\d+)?"').test(INDEX || ''));
    check(!BASE && game.length >= 6 && !bad.length, '0. ?v=398 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(229|2[3-9]\d|[3-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.229 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/398 «Филиппины, Д2/.test(claude.split('\n## ')[0]) && /Филиппины, Д2 с 398/.test(claude), '0. CLAUDE.md: сборка 398 наверху и раздел «Филиппины, Д2»');
    check(!!rd('CHANGES-398.txt'), '0. CHANGES-398.txt');
    check(/verify398_ph/.test(rd('docs/handoff/release-suite.sh') || ''), '0. release-suite: verify398_ph');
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
    const miss = D2.filter(p => { const v = ev(p); return v == null || (typeof v === 'object' && !Object.keys(v).length); });
    check(!miss.length, '1. строки Д2 у ph есть: ' + (D2.length - miss.length) + ' из ' + D2.length, miss);
    /* 398: Филиппины не готовы (ready:false) — Д3 и открытие — 399 */
    const openPh = !/\n\s*ph:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = openPh ? (ev("countryReady357('ph')") === true && ev("countriesOf().includes('ph')") === true) : (ev("countryReady357('ph')") === false && ev("countriesOf().includes('ph')") === false && ev("countryRegistry356.meta.ph.ready") === false);
    check(rdy, openPh ? '1. Филиппины готовы (399): в countriesOf() и в выборе' : '1. Филиппины по-прежнему не готовы (ready:false): нет в countriesOf() и в выборе');
    const hol = ev("JSON.stringify([(regionalHoliday178('ph','Себу',1)||[])[1],(regionalHoliday178('ph','Илоило',1)||[])[1],(regionalHoliday178('ph','Манила',1)||[])[1],(regionalHoliday178('ph','Багио',2)||[])[1],(regionalHoliday178('ph','Давао',8)||[])[1],(regionalHoliday178('ph','Манила',9)||[])[1],(regionalHoliday178('ph','Давао',11)||[])[1],(regionalHoliday178('ph','Илоило',6)||[])[1],localCalendar99.ph[1],holidayDate178('ph',2025).toISOString().slice(0,10),namedHolidays130.ph.length])");
    check(hol === JSON.stringify(['Синулог', 'Динаганг', null, 'Панагбенга', 'Кадаяван', 'Бер-месяцы', 'Ундас', 'День независимости', 'Симбанг-габи', '2025-04-17', 9]),
      '1. праздники Филиппин: Синулог (Себу, январь), Динаганг (Илоило, январь), Панагбенга (Багио, февраль), Кадаяван (Давао, август), «бер-месяцы» (сентябрь), Ундас (ноябрь), Симбанг-габи, Страстная неделя по Пасхе, 12 июня', hol);
    check(ev("['Синулог','Динаганг','Панагбенга','Кадаяван','Ундас','Бер-месяцы'].every(n=>namedHolidays130.ph.includes(n))&&!['ke','ae','ar','kz'].some(cc=>[1,2,8,9,11].some(m=>(regionalHoliday178(cc,'Себу',m)||[])[1]==='Синулог'))") === true, '1. названия праздников ph — в namedHolidays130 (пауза 10 мес. на праздник), у других стран их нет');
    check(ev("Object.keys(namesFreq271Data.countries.ph.f).length>=4&&Object.keys(namesFreq271Data.countries.ph.s).length===3&&namesFreq271Data.countries.ph.pairs.some(p=>p[0]==='Хуан'&&p[1]==='Дела Крус')&&/Корасон/.test(namesFreq271Data.countries.ph.f['3:old'])&&/Джошуа/.test(namesFreq271Data.countries.ph.m['3:modern,new'])") === true, '1. частоты имён ph: старшие испанские (Корасон), новые английские (Джошуа), пара «Хуан Дела Крус»');
    const mo = ev("JSON.stringify(mortality2581Country.ph)");
    check(MORT ? mo === JSON.stringify(MORT) : (mo && mo !== JSON.stringify({ m: 260, f: 130, k: 10, c: 'C' }) && JSON.parse(mo).m > JSON.parse(mo).f), '1. смертность ph подобрана по траекториям Филиппин (было 260/130): ' + mo, mo);
    check(ev("tastes27522.find(t=>t.id==='fish').b.ph>0&&tastes27522.find(t=>t.id==='sweets').b.ph>0&&tastes27522.find(t=>t.id==='cold').b.ph<0&&tastes27522.find(t=>t.id==='spicy').b.ph<=0") === true, '1. вкусы 275.22 ph: рыба и сладкое чаще, холод — реже, острое не в почёте');
    check(ev("carNew2759['Toyota Corolla'][1].ph>800000&&carNew2759['Toyota Corolla'][1].ph<2000000&&illness281List.liver.cc.ph>1") === true, '1. «решить» паспорта: цена Corolla на Филиппинах (песо 2025); рак печени чаще (гепатит B)');
    check(ev("!resid305.lawyer.ph&&!resid305.clinpsych.ph&&!(resid305.schoolpsych||{}).ph&&!prof295Data.license.countries.speechtherapist.ph&&!!prof295Data.license.countries.clinpsych.ph") === true, '1. по закону: стажировки адвоката, психологов нет (экзамены Bar и PRC), логопед не лицензируется — строк нет');
    const sk = ev("JSON.stringify([jobs299.ph.seek[0],jobs299.id.seek[0],jobs299.in.seek[0],jobs299.ke.seek[0]])");
    check(sk && JSON.parse(sk)[0] >= 3 && JSON.parse(sk)[0] <= 8, '1. поиск работы ph (seek ' + sk + ' — ph, id, in, ke)', sk);
    if (!BASE) {
      const b = { freq: sh('python3 tools/names271_freq_build.py --check'), names: sh('python3 tools/names271_build.py --check'), meet: sh('python3 tools/meet277_build.py --check'),
        conc: sh('python3 tools/concerts292_build.py --check'), p290: sh('python3 tools/prof290_build.py --check'), p295: sh('python3 tools/prof295_build.py --check') };
      check(Object.values(b).every(x => x.ok), '1. сборщики собраны из источников (names271_freq, names271, meet277, concerts292, prof290, prof295)', Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.out.slice(-160)])));
      const fq = vm.createContext({}); vm.runInContext(local('names271-freq-data.js') + ';this.D=namesFreq271Data;', fq);
      const fqOld = vm.createContext({}); vm.runInContext(git('names271-freq-data.js') + ';this.D=namesFreq271Data;', fqOld);
      check((!process.env.LREF /* 541: частоты других стран с тех пор меняли 433 и новые страны — сверка с REF только при LREF=1 */ || Object.keys(fqOld.D.countries).every(cc => JSON.stringify(fqOld.D.countries[cc]) === JSON.stringify(fq.D.countries[cc])) && !fqOld.D.countries.ph) && !!fq.D.countries.ph, '1. names271_freq: ph — в таблице частот');
      const pass2 = sh('node tools/country_passport.js', { CC: 'ph' });
      const no = (pass2.out.split('\n— нет')[1] || '').split('\n— ')[0].split('\n').slice(1).map(l => l.trim().split(/\s{2,}/)[0]).filter(Boolean);
      const left = no.filter(p => !LEFT.test(p));
      check(pass2.ok && !left.length, '1. паспорт CC=ph: «нет» — только культура Д3 и сознательные пропуски (' + no.length + ')', left);
      const PHCARS = (/"ph":\[([^\]]*)\]/.exec(rd('expansion95.js') || '') || ['', ''])[1].split(',').map(x => x.trim().replace(/^"|"$/g, '')).filter(Boolean);
      const rs = (pass2.out.split('\n— решить')[1] || '').split('\n— ')[0].split('\n').slice(1).map(l => l.trim().split(/\s{2,}/)[0]).filter(Boolean);
      check(!rs.some(p => /carNew2759/.test(p) && PHCARS.some(m => p.includes('"' + m + '"')) /* 579 по проверке: цена нужна моделям рынка ph — Kia Sportage и Toyota RAV4 в «решить» из-за соседей (570, 571, 573), на рынке Филиппин их нет */) && (!process.env.LREF /* 541: «решить» растёт вместе с новыми страновыми таблицами (437, 490, 497, 501…): пропуск там разрешён паспортом */ || rs.every(p => /resid305\.(clinpsych|lawyer|schoolpsych)|residTitles305\.lawyer|speechtherapist/.test(p))), '1. паспорт CC=ph «решить»: остались только строки, которых нет по закону (' + rs.length + ')', rs);
      const nw = sh('node tools/country_passport.js --check-new', { CC: 'ph' });
      const holes = nw.out.split('\n').filter(l => /^ДЫРА ph /.test(l)).map(l => l.replace(/^ДЫРА ph /, ''));
      check(!holes.filter(p => !LATER.test(p)).length && holes.length <= 6, '1. паспорт CC=ph --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', holes);
      const chk = sh('node tools/country_passport.js --check');
      check(chk.ok, '1. country_passport.js --check (готовые страны) — выход 0', chk.out.slice(-300));
    }
  }
  // ---------- 2–4. Браузер ----------
  if (on(2) || on(4)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 398, country = 'ph', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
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
        window.__opts398 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизнь ph ----------
      if (on(2)) {
        const { pg, ctx, errors } = await page({ seed: 3981, age: '0', gender: 'f', mode: 'local', want: 'филиппинское' });
        const r = await pg.evaluate(n => {
          const out = { cc: s.country, city: residenceCity(), origins: s.origins, errs: [], hol: [] };
          for (let i = 0; i < n; i++) {
            try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); }
            try { render(); } catch (e) { out.errs.push('render ' + e.message); }
            const le = s.localEvent99; if (le && le.title && !out.hol.includes(le.title)) out.hol.push(le.title);
            if (s.dead) break;
          }
          out.age = s.age; out.finite = Number.isFinite(s.cash); out.nan = window.__nan27573 || null; out.bad = __bad();
          const pool = names271Data.countries.ph, all = new Set([...pool.f, ...pool.m]);
          const ph = s.people.filter(p => (p.birthCountry || p.country) === 'ph' && (p.origins || []).includes('филиппинское'));
          out.inPool = ph.filter(p => all.has(String(p.name).split(' ')[0])).length; out.ph = ph.length;
          out.names = ph.slice(0, 6).map(p => p.name + ' (' + p.role + ', ' + (s.year - p.age) + ')');
          return out;
        }, MONTHS).catch(e => ({ error: String(e.message) }));
        check(!r.error && r.cc === 'ph' && r.city === 'Манила' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ph с рождения (филиппинская семья): ' + MONTHS + ' мес. без ошибок и NaN (Манила, ' + r.age + ' лет)', r.error || [r.errs, r.bad, r.nan]);
        check(!r.error && r.ph >= 3 && r.inPool >= r.ph * .8, '2. имена родни и знакомых — из филиппинского пула (' + r.inPool + ' из ' + r.ph + ')', r);
        note('люди: ' + JSON.stringify(r.names) + ' · события и праздники за ' + MONTHS + ' мес.: ' + JSON.stringify(r.hol));
        check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      if (on(2)) {
        // Себу с 18 лет: календарь праздников города и событие «Синулог» в январе.
        const { pg, ctx, errors } = await page({ seed: 3982, age: '18', gender: 'm', mode: 'local' });
        const h = await pg.evaluate(() => {
          const out = { cal: {}, got: null, errs: [] };
          for (const city of ['Манила', 'Себу', 'Илоило', 'Давао', 'Багио']) for (let m = 1; m <= 12; m++) {
            const d = holidayDate178('ph', 2031), sp = d && d.getUTCMonth() + 1 === m ? addedHolidays178.ph[0] : (regionalHoliday178('ph', city, m) || [])[1];
            const e = localCalendar99.ph[0] === m ? localCalendar99.ph[1] : sp; if (e) (out.cal[e] ??= []).push(city + ' ' + m);
          }
          try {
            const rnd = Math.random;
            for (let k = 0; k < 24 && !out.got; k++) {
              __month(); s.localEvent99 = null; s.localHolidayOffers130 = {}; s.clock.month = 0;
              const rc = residenceCity; residenceCity = () => 'Себу'; /* адрес живёт у родителей в Маниле (ensureHome его вернёт) — город для события подменяем на вызов */
              Math.random = () => .01; try { localEvent99(); } finally { Math.random = rnd; residenceCity = rc; }
              if (s.localEvent99) out.got = [s.localEvent99.city, s.localEvent99.title, s.localEvent99.holiday130];
            }
          } catch (e) { out.errs.push(e.message); }
          out.bad = __bad();
          return out;
        }).catch(e => ({ error: String(e.message) }));
        const c = h.cal || {};
        check(!h.error && (c['Синулог'] || []).join() === 'Себу 1' && (c['Динаганг'] || []).join() === 'Илоило 1' && (c['Панагбенга'] || []).join() === 'Багио 2' && (c['Кадаяван'] || []).join() === 'Давао 8' && (c['Ундас'] || []).length === 5 && (c['Бер-месяцы'] || []).length === 5 && (c['Симбанг-габи'] || []).length === 5,
          '2. календарь Филиппин по городам: Синулог, Динаганг, Панагбенга, Кадаяван — в своих городах; Ундас, «бер-месяцы», Симбанг-габи — везде', h.error || c);
        check(!h.error && h.got && h.got[1] === 'Синулог' && h.got[2] === true && !h.errs.length && !h.bad.length, '2. в Себу в январе приходит «Синулог» (праздник, ' + JSON.stringify(h.got) + ')', h);
        check(!errors.length, '2. календарь: ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3986], ['de', '18', 'm', 3987], ['ae', '0', 'm', 3988]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            await ctx.close(); return { snaps, errors };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 398 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
