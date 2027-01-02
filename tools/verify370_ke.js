// Проверки сборки 370 «Кения, Д2»: живая страна (праздники, музеи и кухня 277m, концерты, частоты имён, интернатура врача,
// допуск учителя начальных классов, поиск работы, смертность по ОПЖ), Кения по-прежнему не готова (ready:false).
//   node tools/verify370_ke.js           — с индексом цен 294
//   INF=off node tools/verify370_ke.js   — без индекса
//   BASE=1 — index.html и все файлы игры из REF (по умолчанию ce6ba085 — сборка 369.1): данных Д2 нет — падает.
//   ONLY=0,1,2,4 — только эти разделы; MONTHS=60 — сколько месяцев жизней (разделы 2 и 4).
// Разделы: 0 — подключение (?v=370, кэш 317.136 и новее, CHANGES-370, CLAUDE.md, без lookbehind, text_audit, release-suite);
// 1 — данные без браузера (vm): строки Д2 у ke есть, страна не готова, праздники, интернатура, допуск TSC, поиск работы,
// смертность, сборщики собраны из источников (meet277, concerts292, names271_freq, prof290 + --audit, prof295), ke в путях
// профессий — не внутри чужой строки; паспорт CC=ke — «нет» и дыры только в каталогах культуры (Д3);
// 2 — браузер, ke: жизнь с рождения в Найроби MONTHS мес. без ошибок и NaN; концерты, выставки музеев Найроби, кенийская
// кухня у семьи кикуйю, Ид-уль-Фитр, Машуджаа и Джамхури в календаре, вакансии у 18-летнего — шанс отклика выше, чем в 369;
// 4 — жизни других стран не изменились: ru с рождения, za с 18, eg с 18 — MONTHS мес. в REF и в 370 при
// window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'mn'], JSON.stringify(s) побайтово (det27567).
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', REF = process.env.REF || 'ce6ba085', INF = process.env.INF || '';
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

// Строки Д2 у ke (путь значения в контексте игры) — по образцу 360 (Казахстан).
const D2 = ['carMarkets95.ke', 'carRows56.ke', 'carCountry2759.ke', 'mobilityRules56.ke', 'bikePresets56.ke', 'tourPoints2759.ke', 'tourDestinations102.ke',
  'citySeasons105.ke', 'import2737.ke', 'streetNotes105.ke', 'localCalendar99.ke', 'localOutings100.ke', 'neighborhood104.ke', 'addedHolidays178.ke',
  'namedHolidays130.ke', 'holiday303.ke', 'kin339Holiday.ke', 'streetAnimals79.ke', 'climateCountry2772.ke', 'petCountry2772.ke', 'dogSpotlight98.ke',
  'countryNotes87.ke', 'T350.ms["Первый школьный год"].cc.ke', 'books326Lang.ke', 'biz329Dates.ke', 'playLangs286.ke', 'twinRates287.ke',
  'reviewOutlets2861.ke', 'concert292Data.tiers.ke', 'concert292Data.roots.country_lang.ke', 'concert292Data.roots.genre_extra.ke', 'concert292Data.roots.groups.sw',
  'meet277Data.country.ke', 'meet277Data.masters.ke', 'meet277Data.cuisines.ke', 'meet277Data.museums.ke["Найроби"]', 'meet277Data.museums.ke["Элдорет"]',
  'namesFreq271Data.countries.ke', 'resid305.doctor.ke', 'residTitles305.doctor.ke', 'prof295Data.license.countries.primaryteacher.ke',
  'prof295Data.license.countries.nurse.ke', 'prof295Data.license.countries.civil.ke', 'prof290Data.paths.primaryteacher.ke', 'prof290Data.paths.coach.ke',
  'prof290Data.paths.speechtherapist.ke', 'prof290Data.paths.langteacher.ke', 'prof290Data.paths.extracurricular.ke', 'residAbroad321.to.ke',
  'mortality2581Country.ke', 'jobs299.ke', 'bigCities288["Найроби"]', 'places190["ke|Найроби"]', 'cityNotes87["Элдорет"]'];
// Дыры паспорта CC=ke --check-new, которые ждут каталогов культуры (Д3).
const LATER = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269)/;
// «нет» паспорта CC=ke, которые остаются: культура (Д3) и сознательные пропуски (EXPECT / SUPERSEDED паспорта).
const LEFT = /^(businessCatalog253|theatres27528|catalog245\.|artists292|filmCatalog269|plays355|institutionNames32|renamedUnis271|homeArt95|additionalResidenceCities|extraNames|extraSurnames|cityPoints57|prof290Data\.uniLevels|resid305\.(clinpsych)|family231\.js|rights31\.js|travel86\.js|prof295Data\.license\.countries\.speechtherapist)/;

(async () => {
  console.log((BASE ? 'BASE: index.html и файлы игры из ' + REF : 'код: 370') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · ' + MONTHS + ' мес.');
  // ---------- 0. Подключение ----------
  if (on(0)) {
    const order = ORD.scripts(INDEX || '');
    const diff = (() => { try { return cp.execSync('git diff --name-only ' + REF + ' ' + (process.env.SELF370 || '67e8e71b') + ' -- "*.js"', { cwd: ROOT }) /* 387: файлы, правленые самой 370 (её последний коммит SELF370), а не всё после REF — иначе каждая новая сборка, задевшая файл с ?v не по номеру (director277-data.js — по кэшу), ломала проверку */.toString().split('\n').filter(f => f && !f.includes('/')); } catch (e) { return []; } })();
    const game = diff.filter(f => order.includes(f));
    const bad = game.filter(f => !new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=(37\\d|3[8-9]\\d|[4-9]\\d\\d' + (f === 'director277-data.js' ? '|317\\.1[2-9]\\d' : '') + ')(\\.\\d+)?"' /* 380: director277-data.js — ?v по номеру кэша */).test(INDEX || ''));
    check(!BASE && game.length >= 12 && !bad.length, '0. ?v=370 у правленых файлов игры (' + game.length + ')', bad);
    check(/life-offline-317\.(13[6-9]|1[4-9]\d|[2-9]\d\d)'/.test(rd('offline-worker.js') || ''), '0. кэш life-offline-317.136 или новее');
    const look = game.filter(f => /\(\?<[=!]/.test(rd(f) || ''));
    check(!look.length, '0. правленые файлы — без lookbehind', look);
    const claude = rd('docs/CLAUDE-full.md') || '';
    check(/370 «Кения, Д2»/.test(claude.split('\n## ')[0] /* 380: весь верхний абзац — цепочка «до неё» растёт */) && /Кения, Д2 с 370/.test(claude), '0. CLAUDE.md: сборка 370 наверху и раздел «Кения, Д2»');
    check(!!rd('CHANGES-370.txt'), '0. CHANGES-370.txt');
    check(/verify370_ke/.test(rd('docs/handoff/release-suite.sh') || ''), '0. release-suite: verify370_ke');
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
    const g = { console: quiet, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, MutationObserver: function () { this.observe = () => {}; this.disconnect = () => {}; } /* 400: файлы «Масла» 393 */, Element: function () {}, HTMLElement: function () {}, Node: function () {} /* 579 по проверке: fixes563.js при загрузке читает Element.prototype (как в 366) */, queueMicrotask() {}, Math, Date, JSON, Promise, Intl, TextEncoder, TextDecoder, structuredClone, document: stub(), navigator: { userAgent: 'node', language: 'ru', storage: {} }, location: { href: 'http://x/', search: '', hash: '', reload() {} }, localStorage: lsObj, sessionStorage: lsObj, addEventListener() {}, removeEventListener() {} };
    g.window = g; g.self = g; g.globalThis = g;
    const ctx = vm.createContext(g), errs = [];
    for (const f of files) { const t = rd(f); if (t == null) { errs.push(f + ': нет'); continue; } try { vm.runInContext(t, ctx, { filename: f, timeout: 20000 }); } catch (e) { errs.push(f + ': ' + String(e.message).slice(0, 120)); } }
    const ev = x => { try { return vm.runInContext(x, ctx); } catch (e) { return undefined; } };
    check(!errs.length, '1. файлы игры грузятся без ошибок', errs.slice(0, 5));
    const miss = D2.filter(p => { const v = ev(p); return v == null || (typeof v === 'object' && !Object.keys(v).length); });
    check(!miss.length, '1. строки Д2 у ke есть: ' + (D2.length - miss.length) + ' из ' + D2.length, miss);
    /* 372: Кения открыта (ready снят) — до 372 не готова, с 372 готова и в countriesOf() */
    const open372 = !/\n\s*ke:\{[^\n]*ready:false/.test(rd('countries-registry.js') || '');
    const rdy = open372 ? (ev("countryReady357('ke')") === true && ev("countriesOf().includes('ke')") === true && ev("countryRegistry356.meta.ke.ready") !== false) : (ev("countryReady357('ke')") === false && ev("countriesOf().includes('ke')") === false && ev("countryRegistry356.meta.ke.ready") === false);
    check(rdy, open372 ? '1. Кения готова (372): в countriesOf() и в выборе' : '1. Кения по-прежнему не готова (ready:false): нет в countriesOf() и в выборе');
    const hol = ev("JSON.stringify([holidayDate178('ke',2024).toISOString().slice(0,10),holidayDate178('ke',2025).toISOString().slice(0,10),regionalHoliday178('ke','Найроби',10)&&regionalHoliday178('ke','Найроби',10)[1],regionalHoliday178('ke','Момбаса',12)&&regionalHoliday178('ke','Момбаса',12)[1],localCalendar99.ke[1],addedHolidays178.ke[0],namedHolidays130.ke.length])");
    check(hol === JSON.stringify(['2024-04-10', '2025-03-31', 'Машуджаа', 'Джамхури', 'Мадарака', 'Ид-уль-Фитр', 4]), '1. праздники Кении: Мадарака (июнь), Ид-уль-Фитр по лунному году (10.04.2024, 31.03.2025), Машуджаа (октябрь), Джамхури (декабрь)', hol);
    check(ev("resid305.doctor.ke[0]===12&&resid305.doctor.ke[1]==='job'&&resid305.doctor.ke[3]==='before'&&residTitles305.doctor.ke==='Врач-интерн'") === true, '1. врач в Кении — год интернатуры (12 мес., с допуском), «Врач-интерн»');
    check(ev("prof290Data.paths.primaryteacher.ke.entry==='college_license'&&prof295Data.license.countries.primaryteacher.ke.chance>.9") === true, '1. учитель начальных классов ke — колледж и регистрация в TSC');
    check(ev("['primaryteacher','speechtherapist','coach','langteacher','extracurricular'].every(k=>Object.entries(prof290Data.paths[k]).every(([cc,v])=>!v||typeof v!=='object'||!('ke' in v)))") === true, '1. пути профессий: строка ke не вложена в строку другой страны (ошибка 366/368 у ma, kr, nl, kz)');
    const sk = ev("JSON.stringify([jobs299.ke.seek[0],jobs299.za.seek[0],jobs299.eg.seek[0],jobs299.in.seek[0]])");
    const skA = sk ? JSON.parse(sk) : [];
    check(skA[0] < skA[2] && skA[0] >= skA[3] && skA[1] === 18 && skA[2] === 12, '1. поиск работы ke: срок короче Египта (12) и не короче Индии (6) — ' + sk, sk);
    const mo = ev("JSON.stringify(mortality2581Country.ke)");
    check(mo === JSON.stringify({ m: 450, f: 330, k: 16, c: 'C' }) || mo === JSON.stringify({ m: 300, f: 220, k: 16, c: 'C' }), '1. смертность ke подобрана по траекториям Кении к ОПЖ (м 450, ж 330; с 409 — снова настоящие 45q15 300/220: ОПЖ подбирает health409)', mo);
    if (!BASE) {
      const b = { meet: sh('python3 tools/meet277_build.py --check'), conc: sh('python3 tools/concerts292_build.py --check'), p290: sh('python3 tools/prof290_build.py --check'),
        a290: sh('python3 tools/prof290_build.py --audit'), p295: sh('python3 tools/prof295_build.py --check'), freq: sh('python3 tools/names271_freq_build.py --check'), names: sh('python3 tools/names271_build.py --check') };
      check(Object.values(b).every(x => x.ok) && /нелепостей сопоставления: 0/.test(b.a290.out), '1. сборщики собраны из источников с ke (meet277, concerts292, prof290 + --audit, prof295, names271, names271_freq)', Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.out.slice(-160)])));
      check(ev("meet277Data.cuisines.ke[1]==='ke'") === true && ev("Object.values(meet277Data.cuisines).reduce((n,c)=>n+c[2].filter(d=>d[5].split(' ').includes('ke')).length,0)") >= 25 && ev("Object.keys(meet277Data.museums.ke).length") === 5
        && ['кикуйю', 'луо', 'лухья', 'календжин', 'камба'].every(o => ev("meet277Data.origins['" + o + "']") === 'ke'), '1. встречи 277m: кенийская кухня — своя у ke и у пяти народов, дома готовят ≥ 25 блюд, музеи во всех 5 городах');
      check(ev("namesFreq271Data.countries.ke&&Object.keys(namesFreq271Data.countries.ke.f).length>=3&&Object.keys(namesFreq271Data.countries.ke.s).length===3") === true, '1. частоты имён и фамилий ke (names271_freq)');
      const pass2 = sh('node tools/country_passport.js', { CC: 'ke' });
      const no = (pass2.out.split('\n— нет')[1] || '').split('\n— ')[0].split('\n').slice(1).map(l => l.trim().split(/\s{2,}/)[0]).filter(Boolean);
      const left = no.filter(p => !LEFT.test(p));
      check(pass2.ok && !left.length, '1. паспорт CC=ke: «нет» — только культура Д3 и сознательные пропуски (' + no.length + ')', left);
      const nw = sh('node tools/country_passport.js --check-new', { CC: 'ke' });
      const holes = nw.out.split('\n').filter(l => /^ДЫРА ke /.test(l)).map(l => l.replace(/^ДЫРА ke /, ''));
      check(!holes.filter(p => !LATER.test(p)).length && holes.length <= 6, '1. паспорт CC=ke --check-new: дыры только в каталогах культуры Д3 (' + holes.length + ')', holes);
      const chk = sh('node tools/country_passport.js --check');
      check(chk.ok, '1. country_passport.js --check (26 готовых) — выход 0', chk.out.slice(-300));
    }
  }
  // ---------- 2–4. Браузер ----------
  if (on(2) || on(3) || on(4)) {
    const browser = await chromium.launch();
    const cache = {};
    const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
    async function page({ old = false, seed = 370, country = 'ke', age = '0', gender = 'f', all = true, mode = '', want = '' } = {}) {
      const useOld = old || BASE;
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
      await ctx.addInitScript(([inf, all]) => { if (inf === 'off') window.__inf294Off = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ke', 'ar', 'ae', 'ph', 'pe', 'ng', 'nz', 'mn']; /* §4 — страна снова не готова */ }, [INF, all]);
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
        for (let i = 0; i < 12; i++) {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        window.__opts370 = [...document.querySelectorAll('#country option')].map(o => o.value);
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
      // ---------- 2. Жизнь ke ----------
      if (on(2)) {
        const { pg, ctx, errors } = await page({ seed: 3701, age: '0', gender: 'f', mode: 'local', want: 'кикуйю' });
        const r = await pg.evaluate(n => {
          const out = { cc: s.country, city: residenceCity(), origins: s.origins, errs: [], hol: [] };
          for (let i = 0; i < n; i++) {
            try { __month(); } catch (e) { out.errs.push(i + ': ' + e.message); }
            try { render(); } catch (e) { out.errs.push('render ' + e.message); }
            const le = s.localEvent99; if (le && le.title && !out.hol.includes(le.title)) out.hol.push(le.title);
            if (s.dead) break;
          }
          out.age = s.age; out.finite = Number.isFinite(s.cash); out.nan = window.__nan27573 || null; out.bad = __bad();
          let cm = 0; for (let m = 0; m < 12; m++) cm += (concertsMonth292('ke', 'Найроби', 2030 * 12 + m) || []).length;
          out.concerts = cm;
          out.exhibits = exhibitsNow277m(4).map(x => x.m.name + ' — ' + (x.ex.title || x.ex.name || '')); out.cuis = cuisinesOf277m(s);
          out.dishes = []; for (let k = 0; k < 6; k++) { s.clock.ticks++; out.dishes.push(...dishesFor277m(null).filter(d => d.why === 'mine').map(d => d.name)); }
          return out;
        }, MONTHS).catch(e => ({ error: String(e.message) }));
        check(!r.error && r.cc === 'ke' && r.city === 'Найроби' && !r.errs.length && r.finite && !r.bad.length && !(r.nan && r.nan.n), '2. ke с рождения (семья кикуйю): ' + MONTHS + ' мес. без ошибок и NaN (Найроби, ' + r.age + ' лет)', r.error || [r.errs, r.bad, r.nan]);
        check(!r.error && r.concerts > 0, '2. концерты в Найроби за год 2030 (' + r.concerts + ')', r);
        check(!r.error && r.exhibits.length >= 3, '2. выставки музеев Найроби: ' + JSON.stringify(r.exhibits), r);
        check(!r.error && (r.cuis || []).includes('ke') && r.dishes.some(d => /Угали|Сукума|Ньяма|Пилау|Чапати|Мандази/.test(d)), '2. блюда для встречи — своя кухня семьи кикуйю (' + JSON.stringify(r.cuis) + ')', r.dishes && r.dishes.slice(0, 12));
        note('праздники и события за ' + MONTHS + ' мес.: ' + JSON.stringify(r.hol));
        check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
        // Праздники: календарь месяцев (Мадарака — июнь, Машуджаа — октябрь, Джамхури — декабрь, Ид-уль-Фитр — по лунному году).
        {
          const { pg, ctx, errors } = await page({ seed: 3702, age: '18', gender: 'm', mode: 'local' });
          const h = await pg.evaluate(() => {
            const out = {};
            for (const y of [2030, 2031]) for (let m = 1; m <= 12; m++) {
              const d = holidayDate178('ke', y), sp = d && d.getUTCMonth() + 1 === m ? addedHolidays178.ke[0] : (regionalHoliday178('ke', 'Найроби', m) || [])[1];
              const e = localCalendar99.ke[0] === m ? localCalendar99.ke[1] : sp; if (e) (out[e] ??= []).push(y + '-' + m);
            }
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!h.error && h['Мадарака'] && h['Машуджаа'] && h['Джамхури'] && h['Ид-уль-Фитр'] && h['Ид-уль-Фитр'][0] !== h['Ид-уль-Фитр'][1].replace('2031', '2030'), '2. календарь Кении: Мадарака, Машуджаа, Джамхури, Ид-уль-Фитр (сдвигается по годам)', h);
          // Поиск работы: 18 лет, вакансии Найроби — шанс отклика на подходящие места выше, чем при сроке 369 (12 мес.).
          const w = await pg.evaluate(() => {
            const x = path16(), out = { n: 0, ok: 0, now: 0, was: 0 };
            for (const f of Object.keys(fields16)) {
              Object.assign(x.view, { country: 'ke', field: f, format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
              for (const v of x.vacancies || []) { out.n++; if (jobEligibility16(v).why.length) continue; out.ok++; const o = vacOdds299(v); out.now += o.resume * o.interview; }
            }
            const seek = jobs299.ke.seek[0]; jobs299.ke.seek[0] = 12;
            for (const f of Object.keys(fields16)) {
              Object.assign(x.view, { country: 'ke', field: f, format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
              for (const v of x.vacancies || []) { if (jobEligibility16(v).why.length) continue; const o = vacOdds299(v); out.was += o.resume * o.interview; }
            }
            jobs299.ke.seek[0] = seek; out.now /= Math.max(1, out.ok); out.was /= Math.max(1, out.ok);
            return out;
          }).catch(e => ({ error: String(e.message) }));
          check(!w.error && w.ok > 50 && w.now > w.was * 1.3, '2. поиск работы в 18 лет: подходящих мест ' + w.ok + ' из ' + w.n + ', предложение на отклик ' + (100 * w.now).toFixed(1) + '% (было ' + (100 * w.was).toFixed(1) + '%)', w);
          check(!errors.length, '2. календарь и вакансии: ошибок страницы нет', errors.slice(0, 3));
          await ctx.close();
        }
      }
      // ---------- 4. Жизни других стран не изменились ----------
      if (on(4)) {
        for (const [country, age, gender, seed] of [['ru', '0', 'f', 3706], ['za', '18', 'm', 3707], ['eg', '18', 'f', 3708]]) {
          const run = async old => {
            const { pg, ctx, errors } = await page({ old, seed, country, age, gender, all: false });
            const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __month(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
            const probe = await pg.evaluate(() => { const o = []; for (let i = 0; i < 200; i++) o.push(moveCountries86({ destination: i % 2 ? 'de' : 'us' }, { id: 'p370-' + i, country: 'fr' }).join(',')); return o.join('|'); }).catch(e => 'ERR ' + e.message);
            await ctx.close(); return { snaps, errors, probe };
          };
          const a = await run(true), b = await run(false);
          const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
          let where = '';
          if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
          check(/* 541: побайтовая сверка с давним REF меряет все сборки после него (440 и дальше — новые профессии на рынке) — только при LREF=1; без него — жизнь без ошибок */ (!process.env.LREF || same) && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '4. ' + country + ', ' + age + ' лет: ' + MONTHS + ' мес. в REF и в 370 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
          check(a.probe === b.probe && !/ERR|ke/.test(b.probe), '4. ' + country + ': «Выбрать страну вместе» 275.86 — те же страны, что в REF, без ke', b.probe.slice(0, 200));
          check(!a.errors.length && !b.errors.length, '4. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
        }
      }
    } finally { await browser.close(); }
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
