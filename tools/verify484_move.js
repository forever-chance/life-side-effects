// Проверки сборки 484 «Свой план — переезд» (move484-data.js, move484.js).
//   node tools/verify484_move.js            — с индексом цен 294
//   INF=off node tools/verify484_move.js    — без индекса
//   BASE=1 — index.html без move484*.js: проверки нового поведения падают.
// Игра раздаётся с диска, детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, класс записей, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__move484On — s побайтово как без файлов 484 (30 мес., «заметно», принятое место в другом городе).
//  2. Ради работы в своей стране: план через полгода (запись, пункт), переезд и выход на работу; прогноз из месяца
//     перед шагом и за два до него = факт через месяц переезда; пометки прогноза.
//  3. Ради работы за границей (402 с переездом): разрешение пришло — переезд в другую страну и выход на работу.
//  4. Что держит: партнёр не едет, уход за родными «сам», дети с другим родителем, питомцы за границу — плана нет.
//  5. К семье: маме нужна помощь в быту, вы без работы — переезд в её город.
//  6. Решение 382 на предложение с переездом: «заметно» — можно «да», «немного» — как было; не по карману — нет.
//  7. Отмена плана; «немного» — планов нет; откат: сохранение с планом в прежней сборке — без ошибок.
//  8. Жизнь 18→45 на «заметно» без ошибок и NaN.
//  9. Ради учёбы с приёмом 345: переезд за два месяца до начала, учёба начинается в свой месяц.
// 10. По проверке: идущая учёба, работа на месте (и у пенсионера), запрет выезда 341 держат.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO484 = INDEX0.replace(/<script src="move484(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO484 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 484, gender = 'f', on = true, index = INDEX, money = false, lvl = 'much' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__move484On = 1; } }, on);
  await ctx.addInitScript(l => { window.__auto325Lvl = l; window.__move377On = 1; }, lvl);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

function SETUP() {
  window.__goal = (kind, ctx = {}, key) => {
    key = key || (kind === 'see342' ? 'see342:' + ctx.pid : kind);
    const G = goals296(); G.list = G.list.filter(x => x.key !== key);
    const g = { id: 'goal' + (++G.n), key, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 60, snap: {}, status: 'active' };
    G.list.push(g); return g;
  };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
  window.__other = () => (cities[s.country] || []).find(c => c !== residenceCity());
  // Принятое место работы в другом городе (своя страна) или в другой стране.
  window.__app = (o = {}) => {
    const x = path16(), cc = o.country || s.country, city = o.city || (cc === s.country ? __other() : cities[cc][0]);
    let v = null;
    for (const p of professions16) { let w = []; const f = fakeVac318(p); f.country = cc; f.city = city; f.language = country16[cc][0]; f.allowedCountries = [cc]; f.format = cc === s.country ? 'city' : 'abroad'; f.salary = Math.round(o.salary || c().wage * 1.4); f.employer = 'Компания «Север»'; f.area = 'center'; f.id = 'vac484-' + (o.n || 1);
      try { w = jobEligibility16(f).why; } catch (e) { continue; } if (!w.length && !p.license) { v = f; break; } }
    if (!v) return null;
    if (o.abroad) v.abroad402 = { v: 402, cc, city, how: 'move', salE: v.salary, geo: 1, need: true, m: 3, p: 1, roll: 0, src: 'rec' };
    const a = { id: 'app484-' + (o.n || 1), status: o.status || 'accepted', vacancy: v, expires: s.clock.ticks + 14, created: s.clock.ticks };
    x.jobApplications.push(a); return a;
  };
  window.__toPlan = (n = 24) => { for (let i = 0; i < n && !s.move484?.plan; i++) __month(); return s.move484?.plan || null; };
}
const fcShow = r => r && r.F ? r.F.map((f, i) => f.label + ' ' + Math.round(f.cash) + '/' + Math.round(r.fact[i]) + ' ' + f.notes.join(';')) : r;
const fcOk = (r, tol = 2) => !!(r && r.F && r.F.every((f, i) => Math.abs(f.cash - r.fact[i]) <= tol));

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без move484*.js' : 'код: move484*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('move484-data.js'), j = order.indexOf('move484.js'), g = order.indexOf('greet481.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > g && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. move484-data.js и move484.js — после greet481.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['move484.js', 'move484-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(raw), '0. offline-assets.json: оба файла, по порядку, одна строка');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 339), '0. имя кэша поднято (317.339 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'move484-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'move484-data\.js'/.test(D('tools/text_audit.py')), '0. move484-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('move484.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('move484-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.move484/.test(src), '0. продолжение 274 снимает s.move484');
      check(BASE || /\['answer',\{fn:'move484'\}\]/.test(D('director277-data.js')) && require('./lib/ver454').dv(INDEX0, 339), '0. запись — ответ (источник move484), director277-data.js ?v поднят');
      check(BASE || /move484: 484/.test(D('tools/order_check.js')), '0. order_check: LATE.move484');
      check(BASE || /move484/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Свой план — переезд с 484/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-484.txt')), '0. CLAUDE.md (верхняя строка и раздел) и CHANGES-484.txt');
      check(BASE || /verify484_move/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify484_move');
      check(BASE || /name:'(4(8[4-9]|9\d)|[5-9]\d\d)'/.test(D('launch414-data.js')) && /\['484',/.test(D('ui453-data.js')), '0. build414 и «Что нового» — 484');
    }
    // ---------- 1. без флага — побайтово ----------
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 4841 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => { __adult(28); __app(); s.cash = c().cost * 40; for (let i = 0; i < 30; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO484, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__move484On — s побайтово как без файлов 484', typeof a.r === 'string' && typeof b.r === 'string' ? 'разные' : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    // ---------- 2. ради работы в своей стране ----------
    if (want(2)) {
      for (const home of ['rent', 'parents']) {
        const b = await page(browser, { seed: 4842 + (home === 'parents' ? 10 : 0) });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, (home) => {
          window.createIncident56 = () => null;
          __adult(30, { home: home === 'rent' }); if (home === 'parents') { try { moveHome('parents'); } catch (e) {} __close(); }
          s.cash = c().cost * 6; const a = __app(), city = a.vacancy.city, city0 = residenceCity();
          const out = { city, city0 }; const pl = __toPlan(6);
          out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks } : null;
          if (!pl) return out;
          out.rec = __titles(30).filter(t => /^Вы решили сами · Переезд ради работы/.test(t)).length;
          out.item = decisionItems24().some(it => it.ref?.kind === 'plan484');
          while (s.clock.ticks < pl.at - 2) __month();
          const F2 = forecast27514(6), fact = [], logs = [];
          let L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title));
          const F1 = forecast27514(6);
          L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title));
          out.d2 = [Math.round(F2[0].cash - fact[0]), Math.round(F2[1].cash - fact[1])];
          out.d1 = Math.round(F1[0].cash - fact[1]);
          out.notes = F2.map(f => f.notes.filter(n => /переезд/.test(n)).join(';'));
          out.logs = logs; out.now = residenceCity(); out.job = s.job?.workplace?.city; out.st = a.status;
          out.self = !!s.log.find(e => e.self484 && /^Переезд/.test(e.title));
          out.hist = s.move484.hist; out.bad = __bad();
          return out;
        }, home);
        check(!BASE && r.plan && r.plan.k === 'work' && r.plan.d === 6 && r.rec === 1, '2. ' + home + ': принятое место в другом городе — план через полгода, запись «Вы решили сами · Переезд ради работы»', r);
        check(!BASE && r.item, '2. ' + home + ': план — пунктом «Ожидают ответа»', r);
        check(!BASE && r.d2 && r.d2.every(v => Math.abs(v) <= 2) && Math.abs(r.d1) <= 2, '2. ' + home + ': прогноз из месяца перед шагом и за два до него = факт через месяц переезда', r);
        check(!BASE && r.now === r.city && r.job === r.city && r.st === 'employed', '2. ' + home + ': переезд состоялся, вышли на новую работу', r);
        check(!BASE && r.self && r.logs?.[1]?.some(t => /^Переезд/.test(t)), '2. ' + home + ': запись о переезде — с припиской «свой план»', r);
        check(!BASE && /свой план: переезд/.test(r.notes?.[1] || '') && /по нынешнему месту/.test(r.notes?.[2] || ''), '2. ' + home + ': пометки прогноза в месяц шага и после', r.notes);
        check(!r.bad?.length, '2. ' + home + ': NaN нет', r.bad);
        check(!b.errors.length, '2. ' + home + ': ошибок страницы нет', b.errors);
        await b.ctx.close();
      }
    }
    // ---------- 3. ради работы за границей (402) ----------
    if (want(3)) {
      const b = await page(browser, { seed: 4843 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.pets = []; s.cash = c().cost * 8; const cc = s.country === 'de' ? 'nl' : 'de';
        const x = path16(); x.languages[country16[cc][0]] = 6; x.languages.en = 6;
        x.permits.push({ id: 'perm484', country: cc, basis: 'work', source: 'app484-1', work: true, study: true, start: s.clock.ticks, expires: s.clock.ticks + 60 });
        const a = __app({ country: cc, abroad: true }); if (!a) return { no: 'app' };
        const out = { cc, ok: permission16(cc, 'work') }; const pl = __toPlan(6);
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks } : null;
        if (!pl) return out;
        while (s.move484.plan) __month();
        out.country = s.country; out.job = s.job?.workplace?.country; out.st = a.status; out.hist = s.move484.hist; out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan && r.plan.k === 'work', '3. предложение 402 с переездом и разрешение есть — план переезда', r);
      check(!BASE && r.country === r.cc && r.job === r.cc && r.st === 'employed', '3. переезд в другую страну, выход на работу', r);
      check(!r.bad?.length && !b.errors.length, '3. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    // ---------- 4. что держит ----------
    if (want(4)) {
      const b = await page(browser, { seed: 4844 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        const out = {};
        const fresh = () => { __adult(30); s.cash = c().cost * 8; s.move484 = null; path16().jobApplications = []; };
        // уход «сам»
        fresh(); const m = s.people.find(p => ['Мать', 'Отец'].includes(p.role) && p.alive !== false) || (() => { const q = person('Мать', 60, 'f', s.country); q.role = 'Мать'; s.people.push(q); return q; })();
        m.aging58 = { ...(m.aging58 || {}), history: m.aging58?.history || [], care: { mode: 'self' } };
        const H0 = window.elderHelpers58; m.privateCash = 0; if (!m.city18) m.city18 = residenceCity();
        window.elderHelpers58 = () => [];
        __app(); out.care = blockers484({ country: s.country, city: __other() });
        // уход есть кому передать — не держит; человек живёт там, куда переезжаете, — не держит
        const rel = person('Родственник', 40, 'f', s.country); rel.city18 = m.city18;
        window.elderHelpers58 = () => [rel];
        out.careHelp = blockers484({ country: s.country, city: __other() });
        window.elderHelpers58 = () => []; const c0 = m.city18; m.city18 = __other();
        out.careThere = blockers484({ country: s.country, city: __other() });
        m.city18 = c0; window.elderHelpers58 = H0;
        m.aging58.care = null;
        // дети с другим родителем
        fresh(); const ex = person('Знакомый', 32, 'm', s.country); s.people.push(ex); const kid = person('Ребенок', 8, 'f', s.country); kid.bio27 = { parents: ['player', ex.id] }; s.people.push(kid);
        out.kids = blockers484({ country: s.country, city: __other() });
        s.people = s.people.filter(p => p !== kid && p !== ex);
        // партнёр не едет
        fresh(); const P = __partner({ trust: 30, strain: 60 }); P.cohabit = true;
        out.partner = blockers484({ country: s.country, city: __other() });
        P.alive = false; P.role = 'Знакомый';
        // питомцы за границу
        fresh(); out.pets = (s.pets || []).length ? blockers484({ country: s.country === 'de' ? 'nl' : 'de', city: 'x' }) : 'pets';
        out.free = blockers484({ country: s.country, city: __other() });
        // с причиной — плана нет
        fresh(); { const ex2 = person('Знакомый', 32, 'm', s.country); s.people.push(ex2); const k2 = person('Ребенок', 8, 'f', s.country); k2.bio27 = { parents: ['player', ex2.id] }; s.people.push(k2); }
        __app(); out.plan = !!__toPlan(10);
        return out;
      });
      check(!BASE && r.careHelp === '' && r.careThere === '', '4. уход «сам» не держит, если его есть кому передать или человек живёт там, куда переезжаете', r);
      check(!BASE && r.care === 'care' && r.kids === 'kids' && r.partner === 'partner' && r.pets === 'pets' && r.free === '', '4. держат: уход «сам», дети с другим родителем, партнёр не едет, питомцы за границу', r);
      check(!BASE && r.plan === false, '4. когда что-то держит — плана нет', r);
      check(!b.errors.length, '4. ошибок нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 5. к семье ----------
    if (want(5)) {
      const b = await page(browser, { seed: 4845 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(34, { job: false }); s.cash = c().cost * 8;
        const m = s.people.find(p => p.role === 'Мать' && p.alive !== false) || s.people.find(p => p.role === 'Отец' && p.alive !== false);
        if (!m) return { no: 'mother' };
        m.city18 = __other(); m.country = s.country; m.inner.trust = 80; m.age = 82; m.health = 25; m.aging58 = { ...(m.aging58 || {}), history: m.aging58?.history || [] };
        __month(); window.__need = m.aging58?.need;
        const city = typeof personCity62 === 'function' ? personCity62(m) : m.city18;
        const pl = __toPlan(60); const out = { city, plan: pl ? pl.k : null, need: m.aging58?.need };
        if (!pl) return out;
        let guard = 0; while (s.move484.plan && guard++ < 10) __month();
        out.now = residenceCity(); out.hist = s.move484.hist;
        return out;
      });
      check(!BASE && r.plan === 'family' && r.now === r.city, '5. маме нужна помощь в быту, вы без работы — переезд в её город', r);
      check(!b.errors.length, '5. ошибок нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 6. решение 382 ----------
    if (want(6)) {
      const b = await page(browser, { seed: 4846 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30, { job: false }); s.cash = c().cost * 8;
        const a = __app({ status: 'offered' }), K = { key: 'jobOffer', ctx: 'job' }, it = { q: a };
        const out = {};
        window.__auto325Lvl = 'much'; out.much = yesWhy382(K, it);
        window.__auto325Lvl = 'some'; out.some = yesWhy382(K, it);
        window.__auto325Lvl = 'much'; s.cash = 0; out.poor = yesWhy382(K, it);
        // неделя: дорога после переезда — городская, а не «отсюда в другой город» (3 часа в день)
        __adult(30); s.workHours = 40; const v = { ...a.vacancy, country: s.country === 'de' ? 'nl' : 'de', format: 'abroad', hours28: 40 };
        out.wk = week484(v); out.wkFar = (() => { try { return weekOk420(v); } catch (e) { return null; } })();
        s.cash = Math.ceil(moveNeed484(a.vacancy.country, a.vacancy.city)) + 1; window.__auto325Lvl = 'much';
        out.cashMove = relocWhy484(a.vacancy);
        return out;
      });
      check(!BASE && r.much === '', '6. «заметно»: на предложение с переездом можно «да»', r);
      check(r.some && r.some !== '', '6. «немного»: как было — «да» нельзя', r);
      check(r.poor && r.poor !== '', '6. переезд не по карману — «да» нельзя', r);
      check(!BASE && r.wk === true, '6. неделя на новом месте — с городской дорогой: работа 40 ч заменяется местом 40 ч', r);
      check(!BASE && r.cashMove !== 'money', '6. на сам переезд хватает — «да» можно (запас на первые месяцы проверит шаг)', r);
      await b.ctx.close();
    }
    // ---------- 7. отмена, «немного», откат ----------
    if (want(7)) {
      const b = await page(browser, { seed: 4847 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.cash = c().cost * 8; const a = __app(); const out = {};
        const pl = __toPlan(6); if (!pl) return { no: 'plan' };
        planMenu484(pl.id); out.clicked = __click(/^Отменить план/);
        out.gone = !s.move484.plan; out.no = s.move484.no.work != null;
        for (let i = 0; i < 8; i++) __month(); out.again = !!s.move484.plan; out.city = residenceCity() === a.vacancy.city;
        out.save = JSON.stringify(s);
        return out;
      });
      check(!BASE && r.clicked && r.gone && r.no && !r.again && !r.city, '7. «Отменить план» — переезда нет, сам не возвращается', r);
      // «немного» — планов нет
      const b2 = await page(browser, { seed: 4848, lvl: 'some' });
      await b2.pg.evaluate(SETUP);
      const r2 = await ev(b2.pg, () => { __adult(30); s.cash = c().cost * 8; __app(); for (let i = 0; i < 10; i++) __month(); return { plan: !!s.move484?.plan, hist: s.move484?.hist?.length || 0 }; });
      check(r2.plan === false && !r2.hist, '7. «немного» — своих переездов нет', r2);
      await b2.ctx.close();
      // откат: сохранение с планом — в сборке без 484
      const b3 = await page(browser, { seed: 4849, index: NO484 });
      await b3.pg.evaluate(SETUP);
      const r3 = await ev(b3.pg, (raw) => {
        const S = JSON.parse(raw); S.move484 = S.move484 || {}; S.move484.plan = { id: 'pl484-x', k: 'work', basis: 'work', src: 'app484-1', at: S.clock.ticks + 1, cc0: S.country, city0: 'x' };
        s = S; for (let i = 0; i < 3; i++) __month(); return { ok: true, plan385: s.plans385?.plan || null };
      }, typeof r.save === 'string' ? r.save : '{}');
      check(r3.ok && !b3.errors.length, '7. откат: прежняя сборка с s.move484 — без ошибок (поле не читается)', [r3, b3.errors]);
      await b3.ctx.close();
      await b.ctx.close();
    }
    // ---------- 8. жизнь ----------
    if (want(8)) {
      const b = await page(browser, { seed: 4850 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(22); s.cash = c().cost * 4; const cc0 = s.country;
        for (let i = 0; i < 12 * 23 && !s.dead; i++) { if (i === 30) __app(); __month(); }
        return { bad: __bad(), hist: s.move484?.hist || [], age: s.age, err: window.__err484 || '' };
      });
      check(!r.bad?.length && !r.err && !b.errors.length, '8. жизнь 22→45 на «заметно»: без ошибок и NaN', [r.bad, r.err, b.errors, r.hist]);
      await b.ctx.close();
    }
    // ---------- 9. ради учёбы с приёмом 345 ----------
    if (want(9)) {
      const b = await page(browser, { seed: 4861 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.__adm345On = 1; window.createIncident56 = () => null;
        __adult(19, { job: false }); s.cash = c().cost * 20; s.school = s.school || {}; s.school.grades = 90;
        const city = __other();
        const p = programs16.find(p => p.country === s.country && p.city === city && p.level === 'bachelor' && !/-(en|fr|ar|hi|tr)$/.test(p.id) && !admission16(p).why.length);
        if (!p) return { noprog: 1 };
        apply16(p.id); const a = path16().applications.find(q => q.program === p.id); if (!a) return { noapp: 1 }; a.roll = 0;
        const tk = s.clock.tasks.find(q => q.kind === 'pathAdmission' && q.application === a.id); if (tk) { tk.state = 'running'; finishTask(tk); }
        acceptStudy16(a.id); __close();
        const t = s.clock.ticks; if (a.v345) a.v345.T = t + 10;
        const out = { st0: a.status, T: t + 10, t };
        const pl = __toPlan(3); if (!pl) return { ...out, noplan: 1 };
        out.at = pl.at;
        for (let i = 0; i < 16; i++) __month();
        out.city = residenceCity(); out.pcity = p.city; out.study = !!path16().study; out.st = a.status;
        out.logs = s.log.slice(0, 80).map(e => e.title).filter(x => /Учёб|учёб|Мест|Переезд|Не вышло/.test(x));
        return out;
      });
      check(!BASE && r.at >= r.T - 2 && r.city === r.pcity && r.study && r.st !== 'expired', '9. с приёмом 345 (начало через 10 мес.): переезд за два месяца до начала, учёба началась', r);
      check(!b.errors.length, '9. ошибок нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 10. по проверке: что держит ещё ----------
    if (want(10)) {
      const b = await page(browser, { seed: 4862 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(23, { job: false }); s.cash = c().cost * 20; s.school = s.school || {}; s.school.grades = 90;
        const out = {}, here = residenceCity(), d = { country: s.country, city: __other() };
        const p = programs16.find(p => p.country === s.country && p.city === here && !p.retired2791 && !admission16(p).why.length);
        if (p) { const x = path16(); x.applications.push({ id: 'sapp484l', program: p.id, status: 'accepted', created: s.clock.ticks, expires: s.clock.ticks + 3 }); try { studyStart16('sapp484l', 'self'); } catch (e) {} __close(); out.study0 = !!x.study; }
        out.study = blockers484(d, 'family', null);
        path16().study = null;
        s.job = generateJob(); s.job.format = 'office'; s.job.workplace = { country: s.country, city: here };
        try { s.pension283 = s.pension283 || {}; } catch (e) {}
        out.jobFree = jobFree484(); out.job = blockers484(d, 'family', null);
        s.job = null;
        window.banNow341 = () => true; out.ban = blockers484({ country: s.country === 'de' ? 'nl' : 'de', city: 'x' }, 'family', null); delete window.banNow341;
        out.free = blockers484(d, 'family', null);
        return out;
      });
      check(!BASE && (r.study0 === false || r.study === 'study'), '10. идёт учёба здесь — переезд к семье держит', r);
      check(!BASE && r.jobFree === false && r.job === 'job', '10. работа на месте (и у пенсионера) — к семье не переезжает', r);
      check(!BASE && r.ban === 'ban' && r.free === '', '10. запрет выезда 341 — за границу нельзя; без причин — можно', r);
      check(!b.errors.length, '10. ошибок нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
