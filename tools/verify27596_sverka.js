// Проверки сборки 275.96 «Сверка №17» (fixes27596-data.js, fixes27596.js и точечные правки 275.96).
//   node tools/verify27596_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27596_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27596*.js: проверки нового поведения падают (точечные правки старых файлов BASE не
//   выключает). ONLY=1,2 — только эти разделы. Флаги 333–344 включены (window.__…On).
// Разделы: 0 — подключение и тексты (и нет повторных ключей в таблицах 340–344); 1 — долг по алиментам при переезде,
// запрет выезда; 2 — рассрочка раздела после переезда; 3 — продолжение 274: жильё без метки раздела, отложенный платёж
// должнику; 4 — возврат займа 344 после последнего платежа, прогноз = факт; 5 — практика 343 и повестка 333: прогноз = факт;
// 6 — практика и пособие 283: прогноз = факт; 7 — смерть героя с долгом близкому; 8 — главные кнопки карточки 273 (суммы с
// неразрывным пробелом), «Дети и алименты», «Своя практика», «Цели», «Назад» в 342; 9 — «×» у «Просит в долг»;
// 10 — 340: юбилей того, с кем живёте, и новость о юбилее; 11 — 344: записи о кредитной истории, штраф за просрочку,
// чужая просрочка, кто просит в долг, долг умершему; 12 — хронометраж полного метра; 13 — практика с возрастом и финал 309;
// 14 — 278.1, 338, 342; 15 — после отката: взыскание 341 и отложенный платёж 344; 16 — 342: «уговоры» и «ещё
// поговорить» достижимы.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27596(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALLFLAGS = ['__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));
async function page(browser, { country = 'es', seed = 1717, age = '18', gender = 'f', inf = process.env.INF || '', flags = ALLFLAGS, index = INDEX, news = false, files = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, flags, news]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = 1; if (news) window.__news333Def = news; }, [inf, flags, news]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    if (files[rel] != null) return r.fulfill({ status: 200, body: files[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    window.__born = (cc = country, g = gender, a = age) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', a); set('gender', g); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    __born();
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__save0 = window.save; window.__flush0 = window.flushSave264; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => {
      if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = bond; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      if (o.job === false) s.job = null; else { s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5)); }
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; if (s.job) { s.hoursJob = s.job.title; const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium'; }
      if (s.character43) s.character43.ids = [];
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      return s.job;
    };
    window.__pair = (o = {}) => {
      const P = __person('Партнер', o.bond ?? 70, s.age + 2, o.g || (s.gender === 'f' ? 'm' : 'f')); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      return P;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__split = P => { s.energy = 9; render(); s.energy = 9; breakup(P.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = []; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 12) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев против факта: остаток на счёте после каждого месяца.
    window.__fc = (n = 6, every) => {
      const F = forecast27514(n), mb = monthlyBudget();
      const rand = Math.random; Math.random = __calm(rand); const fact = [], notes = [];
      try { for (let k = 0; k < n; k++) { if (every) every(k); __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
      return { F: F.map(f => Math.round(f.cash)), fact, inc: F.map(f => Math.round(f.inc)), out: F.map(f => Math.round(f.out)), notes: F.map(f => (f.notes || []).join('; ')), mb: { income: Math.round(mb.income), cost: Math.round(mb.cost), debt: Math.round(mb.debt), free: Math.round(mb.free) } };
    };
    window.__home = (price) => { const p = { id: 'home341-' + s.clock.ticks + '-' + Math.random().toString(36).slice(2, 5), country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: price ?? c().cost * 8, rented: false }; s.properties.push(p); return p; };
    window.__rec = t => s.log.find(e => e.title === t || (t instanceof RegExp && t.test(e.title)));
    window.__start343 = (pid, h = 20, price = 'mid', plat = false) => { const d = draftFor343(pid); d.h = h; d.price = price; d.plat = plat; return start343(pid); };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27596*.js' : 'код: fixes27596*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  try {
    // ---------- 0. Подключение, тексты ----------
    if (on(0)) {
      const order = ORD.scripts(INDEX0);
      const m = order.indexOf('money344.js'), d = order.indexOf('fixes27596-data.js'), j = order.indexOf('fixes27596.js'), q = order.indexOf('fixes27590-data.js'), f = order.indexOf('forks306.js');
      check(m >= 0 && d === m + 1 && j === d + 1 && q > j && f > q, '0. fixes27596-data.js, fixes27596.js — сразу после money344.js, перед fixes27590*.js и forks306.js', order.slice(m, q + 1));
      const off = JSON.parse(D('offline-assets.json'));
      check(['fixes27596-data.js', 'fixes27596.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(D('offline-assets.json')), '0. offline-assets.json: оба файла, по алфавиту, одна строка без перевода строки');
      check(/life-offline-317\.(10[4-9]|1[1-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. кэш life-offline-317.104');
      check(/director277-data\.js\?v=317\.(10[4-9]|1[1-9]\d|[2-9]\d\d)/.test(INDEX0) /* 275.97: позже — новее */, '0. director277-data.js ?v=317.104');
      for (const [file, re, name] of [['money344-data.js', /по частям — к \{D\}|последний платёж — \{D\}|'\{N\}: перевели/, '344: даты и подлежащее'],
        ['divorce341-data.js', /\{S\}\/мес\. \{M\} мес\./, '341: «на … мес.»'], ['practice343-data.js', /другого мастера/, '343: «мастер»'],
        ['elder338-data.js', /уход ведут/, '338: «ведут»'], ['child-health55.js', /условная игровая/, 'child-health55: «игровая схема»']])
        check(!re.test(D(file)), '0. тексты: ' + name);
      // Повторный ключ в литерале объекта (как back в mirror342T) — второй затирает первый.
      let acorn = null, walk = null;
      try { acorn = require('acorn'); walk = require('acorn-walk'); } catch (e) { try { acorn = require('/opt/node-tools/node_modules/acorn'); walk = require('/opt/node-tools/node_modules/acorn-walk'); } catch (e2) {} }
      if (acorn && walk) {
        const dups = [];
        for (const file of ['family340-data.js', 'divorce341-data.js', 'mirror342-data.js', 'practice343-data.js', 'money344-data.js', 'fixes27596-data.js', 'fixes27595-data.js', 'kin339-data.js', 'elder338-data.js']) {
          const ast = acorn.parse(D(file), { ecmaVersion: 'latest' });
          walk.simple(ast, { ObjectExpression(n) { const seen = new Set(); for (const p of n.properties) { if (p.type !== 'Property' || p.computed) continue; const k = p.key.name ?? p.key.value; if (seen.has(k)) dups.push(file + ':' + k); seen.add(k); } } });
        }
        check(!dups.length, '0. нет повторных ключей в таблицах 338–344', dups);
      } else console.log('skip 0. acorn не найден — проверка повторных ключей пропущена');
    }

    // ---------- 1. Долг по алиментам при переезде; запрет выезда ----------
    if (on(1)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3413, country: 'tr', gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, cashK: 6 }); __month();
        const P = __pair(); __kid(5, 'f', P); __kid(9, 'm', P);
        __split(P);
        divMenu27581(P.id); __click(/^Дети живут у мамы/); __close();
        const cs = s.div27581.c[P.id];
        { const z = alimCase27581(P.id, cs); cs.owed = cs.owed341 = Math.round(z.out * 3.5); }
        __month();
        out.enf0 = cs.enf341 ? cs.enf341.left : null;
        out.fx = fxRate86('tr', 'de');
        s.citizenships = [...(s.citizenships || []), 'de'];
        relocateWithFamily('de', null, 0); __close();
        out.country = s.country;
        out.enf1 = cs.enf341 ? cs.enf341.left : null;
        out.cost = c().cost / 12;
        out.line = ((at27514(1, lines27514).out || []).find(l => /^enf341/.test(l.id)) || {}).v || 0;
        // Запрет выезда: страна, где должнику нельзя выезжать.
        const ban = Object.keys(div341Alim).find(cc => div341Alim[cc].ban);
        out.banCc = ban;
        if (ban) {
          s.country = ban; s.housing.country = ban; cs.oc96 = ban; cs.owed341 = Math.max(10, cs.owed341 || 0);
          out.banNow = banNow341();
          const other = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.find(x => x !== ban);
          const was = s.country; const r1 = relocateWithFamily(other, null, 0); __close();
          out.banMoved = s.country !== was; out.banRet = r1;
          out.banWhy = familyMoveWhy27569({ country: other });
        }
        // Старое сохранение: долг уже «переехал» без пересчёта — страна долга по истории проживания.
        s.country = 'de'; s.housing.country = 'de';
        const T = s.clock.ticks, old = { t: T - 10, st: 'done', w: P.id, owed: 1000, owed341: 1000, enf341: { left: 1000, per: 100, t0: T - 5 } };
        s.div27581.c['old96'] = old;
        const H = path16().residenceHistory; const H0 = H.slice(); H.length = 0; H.push({ country: 'tr', from: -100 }, { country: 'de', from: T - 1 });
        fxCases96(); out.old = { cc: old.oc96, left: old.enf341.left, k: fxRate86('tr', 'de'), H: JSON.stringify(path16().residenceHistory), T, g: guessCc96({ ...old, oc96: undefined }) };
        H.length = 0; H.push(...H0); delete s.div27581.c['old96'];
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.old && r.old.cc === 'de' && r.old.g === 'tr' && Math.abs(r.old.left - 1000 * r.old.k) < .01, '1. старое сохранение: страна долга по истории проживания — пересчёт по курсу', r.old);
      check(BASE || /q\.type!=='move'\|\|!ban96\(q\.country\)/.test(D('fixes27596.js')), '1. окно «Предложение: страна» (q.type \'move\', legacy — очередь его сейчас не ставит) — «Переехать» должнику серая (по коду)');
      check(!r.error && r.enf0 > 0 && r.country === 'de' && Math.abs(r.enf1 - r.enf0 * r.fx) < 2, '1. взыскание алиментов после переезда tr→de — по курсу', r);
      check(!r.error && r.line > 0 && r.line < r.cost, '1. строка «Взыскание алиментов» после переезда — меньше месячных расходов страны', r);
      check(!r.error && (!r.banCc || r.banNow && !r.banMoved && r.banRet === false && /выезд|выехать/i.test(String(r.banWhy))), '1. запрет выезда должнику — и на переезд к семье (relocateWithFamily, окно «Поехать вслед за семьёй?»)', r);
      check(!r.error && !(r.bad || []).length, '1. без NaN', r.bad);
      await done(ctx, errors, 1);
    }

    // ---------- 2. Рассрочка раздела после переезда ----------
    if (on(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3471, country: 'es', gender: 'f' });
      const r = await ev(pg, () => {
        __adult({ age: 40, cashK: 30 }); __month();
        const E = __person('Знакомый', 40, 42, 'm'); E.privateCash = 0;
        const d = bill341(10000, 10, E, 'Раздел', 'court'); d.share341 = 1;
        s.citizenships = [...(s.citizenships || []), 'tr'];
        relocateWithFamily('tr', null, 0); __close();
        const bal0 = d.balance, spy = [], keep = payEx341;
        payEx341 = function (X, amount, ...a) { if (X && X.id === E.id) spy.push(amount); return keep.call(this, X, amount, ...a); };
        try { __month(); __month(); } finally { payEx341 = keep; }
        const paid = bal0 - d.balance, sent = spy.reduce((a, b) => a + b, 0);
        // Раздел жилья: пара начала заново (275.84) — раздел снимается; «Развестись» с той же парой — раздел идёт.
        const Z = (s.div341 ??= {}).p ??= {}, T = s.clock.ticks;
        const X = __person('Партнер', 70, 42, 'm'), Y = __person('Партнер', 70, 43, 'm');
        X.rom27584 = { back: { ans: 'yes', t: T, n: 1 } };
        Z[X.id] = { t: T - 1, st: 'open', amt: 100, cc: s.country, sh: .5, val: 200, debt: 0, ids: [], n: 0 };
        Z[Y.id] = { t: T - 1, st: 'open', amt: 100, cc: s.country, sh: .5, val: 200, debt: 0, ids: [], n: 0 };
        propMonth341();
        return { cc: s.country, paid, sent, fx: fxRate86('es', 'tr'), back: Z[X.id].st, div: Z[Y.id].st };
      });
      check(!r.error && r.paid > 0 && Math.abs(r.sent - r.paid * r.fx) <= Math.max(2, r.paid * r.fx * .01), '2. рассрочка раздела после переезда es→tr: бывшему — сумма в его деньгах', r);
      check(!r.error && r.back === 'over' && r.div === 'open', '2. раздел жилья: пара начала заново — снят; «Развестись» без «начать заново» — идёт', r);
      await done(ctx, errors, 2);
    }

    // ---------- 3. Продолжение 274: жильё без метки раздела, отложенный платёж — должнику ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 343, country: 'de', gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 50, cashK: 6 });
        const P = __pair({ g: 'f' });
        const K = __kid(20, 'f', P); K.city18 = residenceCity();
        P.cohabit = false; s.housing.occupant = null; P.city18 = (cities[s.country] || []).find(x => x !== residenceCity());
        for (const p of s.people) { if (p.bio27) { p.bio27.education ??= []; p.bio27.history ??= []; } }
        try { familyState27(); } catch (e) {}
        __month();
        const home = { id: 'home-share', country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: c().cost * 8, rented: false };
        s.properties.push(home);
        Object.assign(s.housing, { mode: 'own', propertyId: home.id, active: true, occupant: null, city: residenceCity(), country: s.country });
        __month();
        out.w = home.w341 === P.id;
        // Должник 344 с отложенным платежом.
        const B = __person('Друг', 70, 45, 'm'); B.inner.trust = 80; B.privateCash = c().cost * 3;
        const st = st344(), T = s.clock.ticks;
        st.req = { id: 'req344-c3', pid: B.id, amt: Math.round(c().cost / 6), n: 3, t: T, until: T + 2, st: 'open', cc: s.country };
        lend344('req344-c3', 'full');
        const l = st.lent.find(x => x.pid === B.id); out.hold = l ? l.hold : 0; const bc = B.privateCash;
        s.cash = c().cost * 2;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58();
        let ok = false;
        window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
        try { ok = continueAs274(K.id); } catch (e) { out.err = String(e); }
        finally { window.save = function () { return true; }; if (__flush0) window.flushSave264 = function () {}; }
        __close(); s.pending = []; s.clock.running = false;
        out.ok = ok;
        out.props = (s.properties || []).map(p => ({ id: p.id, w: p.w341 }));
        const B2 = s.people.find(p => p.id === B.id); out.back = B2 ? B2.privateCash - bc : null;
        for (let i = 0; i < 4; i++) __month();
        out.prop = s.div341?.p ? Object.values(s.div341.p).map(z => z.st) : [];
        out.bills = (s.debts || []).filter(d => d.billKind32 === 'divorce341').length;
        return out;
      });
      check(!r.error && r.ok && r.w && r.props.every(p => !p.w) && !r.prop.length && !r.bills, '3. продолжение 274: унаследованное жильё — без раздела с мамой', r);
      check(!r.error && r.ok && r.hold > 0 && Math.abs(r.back - r.hold) < 1, '3. продолжение 274: отложенный платёж займа 344 возвращается должнику', r);
      await done(ctx, errors, 3);
    }

    // ---------- 4. Возврат займа 344 после последнего платежа ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 11, country: 'es' });
      const r = await ev(pg, () => {
        __adult({ age: 34, cashK: 12 });
        const p = __person('Друг', 70, 36, 'm'); p.inner.trust = 80; p.privateCash = c().cost * 6;
        __month(); __month();
        const st = st344(), T = s.clock.ticks, amt = Math.round(c().cost / 12 * 2);
        st.req = { id: 'req344-v4', pid: p.id, amt, n: 3, t: T, until: T + 2, st: 'open', cc: s.country };
        lend344(st.req.id, 'full');
        const rows = []; for (let k = 1; k <= 7; k++) rows.push(Math.round(at27514(k, lentDue344)));
        const w = __fc(6); w.diff = w.F.map((f, i) => f - w.fact[i]); w.rows = rows;
        return w;
      });
      check(!r.error && r.rows.filter(x => x > 0).length === 3 && r.rows.slice(3).every(x => x === 0), '4. «Возвращает долг» — три платежа, дальше 0', r.rows);
      check(!r.error && r.diff.every(x => Math.abs(x) <= 1), '4. прогноз = факт с займом человеку (6 мес.)', r);
      await done(ctx, errors, 4);
    }

    // ---------- 5. Практика 343 и повестка 333 ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 31, country: 'kr', gender: 'm', age: '17', news: 'life' });
      const r = await ev(pg, () => {
        const out = {};
        news333Draft.kr.sel = 1; s.citizenships = [...new Set([...(s.citizenships || []), 'kr'])];
        __grow(18); s.news333.young = true; s.news333.dr = {}; s.news333.mt = null;
        s.illness = null; __close();
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close();
        const x = path16(); x.study = null; const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
        s.cash = c().cost * 6;
        const pids = Object.keys(practice343Profs).filter(pid => !why343(pid, 20));
        out.prac = pids.length ? __start343(pids.includes('dogwalker38') ? 'dogwalker38' : pids[0], 20, 'mid') : false;
        for (let i = 0; i < 12; i++) __person('Друг', 60, 19);
        s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
        out.plan = !!s.news333.dr.plan;
        const w = __fc(6, () => {}); w.diff = w.F.map((f, i) => f - w.fact[i]); out.w = w;
        return out;
      });
      check(!r.error && r.prac && r.plan && r.w.diff.every(x => Math.abs(x) <= 1), '5. практика при назначенной службе 333: прогноз = факт', r);
      await done(ctx, errors, 5);
    }

    // ---------- 6. Практика и пособие 283 ----------
    if (on(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 92, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        __adult({ age: 34, cashK: 4, salary: 1.2 });
        s.pension283 = s.pension283 || {}; s.pension283.wt = []; for (let k = 36; k >= 1; k--) s.pension283.wt.push(s.clock.ticks - k);
        __month();
        path16().experience.employment.push({ type: 'redundancy', title: s.job.title, end: s.clock.ticks }); s.job = null; s.workHours = null;
        __month();
        for (let i = 0; i < 8; i++) { const q = __person('Друг', 60, 33); q.city18 = residenceCity(); }
        const ok = __start343('tutor', 40, 'mid');
        const pred = []; for (let k = 1; k <= 6; k++) pred.push(Math.round(at27514(k, () => ben283().ub || 0)));
        const fact = [];
        const w = __fc(6, () => {}); w.diff = w.F.map((f, i) => f - w.fact[i]);
        return { ok, pred, w };
      });
      check(!r.error && r.ok && r.w.diff.every(x => Math.abs(x) <= 1), '6. практика становится занятостью (15 ч) — пособие в прогнозе кончается тогда же, что и в жизни', r);
      await done(ctx, errors, 6);
    }

    // ---------- 7. Смерть героя с долгом близкому ----------
    if (on(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 77, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        __adult({ age: 45, cashK: 4 });
        const M = __person('Друг', 80, 50, 'f'); M.inner.trust = 90; M.privateCash = c().cost * 20;
        __month();
        const ok = ask344(M.id, Math.round(c().cost / 6), 6);
        const m0 = M.privateCash;
        s.cash = c().cost * 3;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58();
        const q = estates58().cases.find(q => q.person === 'player');
        return { ok, paid: q?.debtPaid || 0, got: M.privateCash - m0 };
      });
      check(!r.error && r.ok && r.paid > 0 && r.got > r.paid * .5, '7. герой умер с долгом подруге по графику 344 — ей её часть погашенного делом о наследстве', r);
      await done(ctx, errors, 7);
    }

    // ---------- 8. Главные кнопки ----------
    if (on(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3462, country: 'ru', gender: 'f' });
      await pg.setViewportSize({ width: 360, height: 740 });
      const r = await ev(pg, () => {
        const out = {};
        out.is = is273('Выплатить сразу · 102 449 €', ['Выплатить сразу · 102 449 €']);
        __adult({ age: 34, cashK: 2 }); __month();
        const P = __pair(); __kid(6, 'm', P); __month(); __split(P); __close();
        divMenu27581(P.id); __click(/^Дети живут у (папы|мамы)/); __close();
        const cs8 = s.div27581.c[P.id];
        const mains = () => [...document.querySelectorAll('#modal .main273 button')].map(b => optLabel273(b));
        kidsMenu341(P.id); out.kidsNoDebt = mains(); __close();
        cs8.owed = 150000; s.cash = 400000;
        kidsMenu341(P.id); out.kidsDebt = mains(); __close();
        practiceMenu343(); out.prac = mains(); __close();
        goalsMenu296(); out.goals = mains(); __close();
        const g = __cap(() => seeMenu342()); out.see = g ? g.o.map(o => o.label) : null;
        s.cash = c().cost * 10; charityMenu27582(); out.charity = mains(); out.charityAll = [...document.querySelectorAll('#modal button')].map(b => optLabel273(b)); __close();
        out.backBtn = typeof mirror342T.backBtn === 'string' && typeof mirror342T.back === 'object';
        return out;
      });
      check(!r.error && r.is, '8. windows273: подпись с неразрывным пробелом в сумме совпадает с главной', r);
      check(!r.error && r.kidsDebt.some(l => /^Погасить долг · /.test(l)), '8. «Дети и алименты» с долгом: «Погасить долг · …» — главная', r);
      check(!r.error && r.kidsNoDebt.length > 0, '8. «Дети и алименты» без долга: на карточке есть главная кнопка', r);
      check(!r.error && r.prac.length > 0, '8. «Своя практика» без практики: главные — профессии', r);
      check(!r.error && r.charity.length === 2 && r.charity.some(l => /^Каждый месяц|^Остановить/.test(l)) && r.charityAll.some(l => /^Фонд · /.test(l)), '8. пожертвования 275.82: главные — разово и каждый месяц, фонд на карточке', r && { m: r.charity, all: r.charityAll });
      check(!r.error && r.goals.some(l => /Чаще видеться/.test(l)), '8. «Цели»: «Поставить свою цель · Чаще видеться» — главная', r);
      check(!r.error && r.backBtn && (r.see || []).every(l => !/object Object/.test(l)) && (r.see || []).includes('Назад'), '8. 342: кнопка «Назад», а не «[object Object]»', r.see);
      await done(ctx, errors, 8);
    }

    // ---------- 9. «×» у «Просит в долг» ----------
    if (on(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 91, country: 'es' });
      const r = await ev(pg, () => {
        __adult({ age: 34, cashK: 12 });
        const p = __person('Друг', 70, 36, 'm'); p.inner.trust = 80;
        __month();
        const st = st344(), T = s.clock.ticks;
        st.req = { id: 'req344-v9', pid: p.id, amt: 100, n: 3, t: T, until: T + 2, st: 'open', cc: s.country };
        const a = decisionItems24().some(i => i.ref?.kind === 'loan344');
        const s9 = p.inner.strain, n9 = s.log.length;
        quickDismiss59('loan344', 'req344-v9');
        const b = decisionItems24().some(i => i.ref?.kind === 'loan344');
        const quiet = st.req.st !== 'open' && p.inner.strain === s9 && s.log.length === n9;
        st.req = { id: 'req344-v9b', pid: p.id, amt: 100, n: 3, t: T, until: T + 2, st: 'open', cc: s.country };
        // Переезд: просьба истекает без напряжения.
        const s0 = p.inner.strain;
        st.req.cc = 'xx';
        askMonth344(st, T + 1);
        return { a, b, quiet, st: st.req.st, dStrain: p.inner.strain - s0 };
      });
      check(!r.error && r.a && !r.b && r.quiet, '9. «×» у «Просит в долг · Имя» — тихий отказ: пункт ушёл, без напряжения и записи', r);
      check(!r.error && r.st !== 'open' && r.dStrain === 0, '9. просьба после переезда истекает без напряжения', r);
      await done(ctx, errors, 9);
    }

    // ---------- 10. 340: юбилей того, с кем живёте; новость о юбилее ----------
    if (on(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 340, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30, cashK: 4 }); __month(); __month();
        const M = __person('Мать', 80, 59, 'f');
        Object.assign(s.housing, { mode: 'parents', occupant: M.id, active: true });
        M.age = 60;
        const n0 = events54().invitations.length;
        jubEv340(M, s.clock.ticks);
        out.inv = events54().invitations.length - n0;
        const Fa = __person('Отец', 60, 62, 'm'); Fa.city18 = residenceCity();
        out.dadHome = home96(Fa);
        __month(); __month();
        const e = s.fam340.ev.find(x => x.who === M.id && x.k === 'jub');
        out.hero = e && e.hero;
        out.news = s.log.slice(0, 40).filter(x => /Как прошёл юбилей/.test(x.title) && x.title.includes(M.name)).length;
        // Новость о юбилее: тётя — нет, сестра — не чаще раза в 4 года.
        const A = __person('Тетя', 60, 60, 'f'), S = __person('Сестра', 70, 50, 'f');
        const z = st340(); let aunt = 0, sis = 0;
        const mk = (P, i) => ({ id: 'fe340-jub-' + P.id + '-' + i, k: 'jub', who: P.id, host: P.id, age: P.age, t0: s.clock.ticks + i, cc: s.country, city: residenceCity(), tier: tier340(P) || 'family', hero: 'no', g: [], h: s.clock.ticks + i });
        for (let i = 0; i < 60; i++) {
          const T = s.clock.ticks + i; z.nm = -1;
          const L0 = s.log[0]; told340(z, mk(A, i), null, null, T); if (s.log[0] !== L0) aunt++;
          z.nm = -1; const L1 = s.log[0]; s.director277 && (s.director277.y = null); told340(z, mk(S, 100 + i), null, null, T); if (s.log[0] !== L1) sis++;
        }
        out.aunt = aunt; out.sis = sis;
        return out;
      });
      check(!r.error && r.dadHome === false, '10. папа, который живёт отдельно в том же городе, — не «живёте вместе»', r);
      check(!r.error && r.inv === 0 && r.hero !== 'no' && r.news === 0, '10. юбилей мамы, с которой живёте: без приглашения «в гости» и без новости «рассказали по телефону»', r);
      check(!r.error && r.aunt === 0 && r.sis <= 2, '10. «Как прошёл юбилей»: о тёте — нет, о сестре — не чаще раза в 4 года', r);
      await done(ctx, errors, 10);
    }

    // ---------- 11. 344: кредитная история, штраф за просрочку, чужая просрочка, кто просит, долг умершему ----------
    if (on(11)) {
      const { pg, ctx, errors } = await page(browser, { seed: 1144, country: 'de', gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, cashK: 30 }); __month(); __month();
        // Записи о кредитной истории: уровень скачет.
        const seq = [], pat = ['bad', 'bad', 'bad', 'bad', 'some', 'some'];
        for (let i = 0; i < 48; i++) seq.push(pat[i % pat.length]);
        const keep = credit344; let i = 0;
        credit344 = cc => ({ level: seq[Math.min(i, seq.length - 1)], n: 0 });
        const n0 = s.log.length;
        try { for (i = 0; i < 48; i++) { s.clock.ticks++; s.director277 && (s.director277.y = null); month344(); } } finally { credit344 = keep; }
        out.credRecs = s.log.slice(0, s.log.length - n0 + 5).filter(e => /^Кредитная история/.test(e.title)).length;
        // Штраф за просрочку близкому.
        const A = __person('Друг', 70, 40, 'm'); A.inner.trust = 80; A.inner.strain = 0;
        const T = s.clock.ticks;
        s.debts.push({ id: 'loanV11', type: 'friend', personId: A.id, country: s.country, balance: 1000, principal: 1000, paid: 0, rate: 0, missed: 0, due: T + 20, started: T - 1, sched344: { n: 20, pay: 50, next: T, t0: T - 1 } });
        const cash = s.cash; s.cash = 0;
        const t0 = A.inner.trust;
        for (let k = 0; k < 12; k++) { serviceSched344(); s.clock.ticks++; }
        s.cash = cash;
        out.trustLoss = t0 - A.inner.trust;
        // Чужая просрочка мешает занять у другого.
        const Bp = __person('Друг', 70, 40, 'f'); Bp.inner.trust = 80; Bp.privateCash = c().cost * 20;
        const o = agree344(Bp, 100); out.other = o.parts.other96 || 0;
        // По журналу за keep: давняя просрочка (старше 72 мес.) не мешает.
        const keepL = st344().late.slice(); s.debts = s.debts.filter(d => d.id !== 'loanV11');
        st344().late = [{ t: s.clock.ticks - 100, k: 'friend', cc: s.country, id: 'x', pid: A.id }];
        out.otherOld = agree344(Bp, 100).parts.other96 || 0;
        st344().late = [{ t: s.clock.ticks - 2, k: 'friend', cc: s.country, id: 'x', pid: A.id }];
        out.otherNew = agree344(Bp, 100).parts.other96 || 0;
        st344().late = keepL;
        // Кто просит в долг: сестра (не в closeCircle — шесть друзей впереди).
        for (let k = 0; k < 7; k++) { const f = __person('Друг', 90, 40, 'm'); f.inner.affection = 95; f.inner.trust = 30; }
        const S = __person('Сестра', 70, 30, 'f'); S.inner.trust = 70; S.privateCash = 0;
        out.inCircle = closeCircle().some(p => p.id === S.id);
        out.cand = askCands344().some(p => p.id === S.id);
        // Долг умершему: кредитор умер.
        const M = __person('Друг', 70, 70, 'f'); M.inner.trust = 80;
        s.debts.push({ id: 'loanV11b', type: 'friend', personId: M.id, country: s.country, balance: 500, principal: 500, paid: 0, rate: 0, missed: 0, due: s.clock.ticks + 10, started: s.clock.ticks - 1, sched344: { n: 10, pay: 50, next: s.clock.ticks, t0: s.clock.ticks - 1 } });
        M.alive = false; M.died54 = s.year;
        const mc = M.privateCash || 0;
        __month();
        const d = s.debts.find(d => d.id === 'loanV11b');
        out.dead = { bal: d.balance, pid: d.personId === M.id, lost: (M.privateCash || 0) - mc };
        return out;
      });
      check(!r.error && r.credRecs <= 2, '11. кредитная история: уровень скачет туда-обратно — записей не больше двух за 4 года', r);
      check(!r.error && r.trustLoss <= 6 * 3 + .01, '11. просрочка близкому: доверие падает не больше чем за 6 пропусков', r);
      check(!r.error && r.otherNew < 0 && !r.otherOld, '11. ваша просрочка другому человеку мешает занять (по журналу за 72 мес.)', r);
      check(!r.error && !r.inCircle && r.cand, '11. просить в долг может и сестра, которой нет в closeCircle', r);
      check(!r.error && r.dead.lost === 0 && (r.dead.bal === 0 || !r.dead.pid), '11. долг умершему — наследнику или закрыт, в кошелёк умершего не уходит', r);
      await done(ctx, errors, 11);
    }

    // ---------- 12. Хронометраж полного метра ----------
    if (on(12)) {
      const { pg, ctx, errors } = await page(browser, { seed: 12, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        __adult({ age: 34, cashK: 4 });
        const x = creative47(), T = s.clock.ticks;
        const full = { id: 'wf96', track: 'cinema', kind: 'paid', title: 'Кинопроект', quality: 70, tick: T, v327: { lv: 3, role: 'director' } };
        const short = { id: 'ws96', track: 'cinema', kind: 'sample', kind327: 'short', title: 'Короткометражный фильм', quality: 60, tick: T };
        const ser = { id: 'wse96', track: 'cinema', kind: 'paid', title: 'Сериал · эпизод', quality: 60, tick: T, level184: 3 };
        const scr = { id: 'wsc96', track: 'cinema', kind: 'sample', specialty184: 'screenplay', story189: { format: 'full', genre: 'драма' }, title: 'Сценарий', quality: 60, tick: T };
        x.works.push(full, short, ser, scr);
        const e1 = workMeta60(ser).extent, e2 = workMeta60(scr).extent;
        const a = workMeta60(full).extent, stored = full.details60.extent, b = workMeta60(short).extent;
        completedWorks60('cinema');
        const html = document.querySelector('#modal .completed-list60')?.textContent || '';
        __close();
        return { a, stored, b, e1, e2, html: html.slice(0, 400) };
      });
      const min = s => +(String(s).match(/^(\d+) мин\.$/) || [])[1];
      check(!r.error && min(r.a) >= 80 && min(r.a) <= 135, '12. полный метр — 80–135 мин.', r);
      check(!r.error && min(r.b) >= 3 && min(r.b) <= 20, '12. короткий метр — как было (3–20 мин.)', r);
      check(!r.error && min(r.e1) <= 20 && /страниц$/.test(r.e2), '12. эпизод сериала — не полный метр; сценарий полного метра до 327 — страницы', r);
      check(!r.error && r.html.includes(r.a), '12. список законченных работ показывает хронометраж полного метра', r);
      await done(ctx, errors, 12);
    }

    // ---------- 13. Практика с возрастом; финал 309 ----------
    if (on(13)) {
      const { pg, ctx, errors } = await page(browser, { seed: 1313, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, cashK: 4, job: false }); __month();
        for (let i = 0; i < 8; i++) { const q = __person('Друг', 60, 38); q.city18 = residenceCity(); }
        out.ok = __start343('dogwalker38', 20, 'mid');
        const c = s.practice343?.cur; if (!c) return out;
        c.n = 20; const T = s.clock.ticks + 1;
        const a = income343(c, T); s.age = 76; const b = income343(c, T); s.age = 40;
        out.k = b / a;
        const H = JSON.parse(JSON.stringify(s)); H.dead = true; H.practice343.past = [{ pid: 'dogwalker38', t0: 0, end: 200, m: 240, sum: 1e6, cc: 'de' }];
        let txt = ''; try { txt = JSON.stringify(finaleData309(H, H)); } catch (e) { txt = 'ERR ' + e; }
        out.fact = /своей практики/.test(txt);
        return out;
      });
      check(!r.error && r.ok && r.k > 0 && r.k < .6, '13. выгул собак в 76 лет приносит заметно меньше, чем в 40', r);
      check(!r.error && r.fact, '13. финал 309: двадцать лет своей практики — факт', r);
      await done(ctx, errors, 13);
    }

    // ---------- 14. 278.1, 338, 342 ----------
    if (on(14)) {
      const { pg, ctx, errors } = await page(browser, { seed: 1414, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, cashK: 4 });
        const G = __person('Бабушка', 30, 70, 'f'), A = __person('Тетя', 30, 60, 'f');
        out.g = close2781(G); out.a = close2781(A); out.kin = kin2781(A);
        const P = __person('Мать', 60, 70, 'f'), Q = __person('Отец', 60, 72, 'm');
        out.t1 = rec338('tired', { p: P, k: Q }); s.clock.ticks += 12; out.t2 = rec338('tired', { p: P, k: Q });
        const V = __person('Друг', 80, 70, 'f'); V.inner.trust = 80; V.country = 'fr'; V.aging58 = { need: 5 };
        out.v = visitCands342(s.clock.ticks).some(p => p.id === V.id);
        return out;
      });
      check(!r.error && r.g && !r.a, '14. 278.1: «Вернулась» — о бабушке, о далёкой тёте с низкой близостью — нет', r);
      check(!r.error && r.kin, '14. 278.1: тётя — по-прежнему родня для «кто возьмёт ребёнка» (kin2781 не сужен)', r);
      check(!r.error && r.t1 && !r.t2, '14. 338: «… устал(а)» о том же человеке — не чаще раза в 5 лет', r);
      check(!r.error && !r.v, '14. 342: в гости не просится тот, кому нужна помощь в быту', r);
      await done(ctx, errors, 14);
    }

    // ---------- 15. После отката: взыскание 341, отложенный платёж 344 ----------
    if (on(15)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3413, country: 'tr', gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, cashK: 6 }); __month();
        const P = __pair(); __kid(5, 'f', P);
        __split(P);
        divMenu27581(P.id); __click(/^Дети живут у мамы/); __close();
        const cs = s.div27581.c[P.id];
        { const z = alimCase27581(P.id, cs); cs.owed = cs.owed341 = Math.round(z.out * 3.5); }
        __month();
        if (!cs.enf341) return { e: 'нет взыскания' };
        cs.enf341.t0 -= 40; const l0 = cs.enf341.left; s.cash = c().cost * 20;
        __month();
        out.paid = l0 - (cs.enf341?.left ?? 0);
        // 344: отложенный платёж «из прошлого».
        const B = __person('Друг', 70, 40, 'm'); B.inner.trust = 80; B.privateCash = c().cost * 6;
        const st = st344(), T = s.clock.ticks;
        st.req = { id: 'req344-v15', pid: B.id, amt: Math.round(c().cost / 6), n: 3, t: T, until: T + 2, st: 'open', cc: s.country };
        lend344(st.req.id, 'full');
        const l = st.lent.find(x => x.pid === B.id);
        l.holdT = T - 1; const h = l.hold, g0 = l.got;
        __month();
        out.got = l.got - g0; out.hold = h; out.st = l.st;
        return out;
      });
      check(!r.error && r.paid > 0, '15. после отката взыскание алиментов не застревает', r);
      check(!r.error && r.hold > 0 && r.got >= r.hold - .01, '15. после отката отложенный должником платёж приходит', r);
      await done(ctx, errors, 15);
    }

    // ---------- 16. 342: «уговоры» и «ещё поговорить» достижимы ----------
    if (on(16)) {
      const { pg, ctx, errors } = await page(browser, { seed: 1616, country: 'de', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32, cashK: 6 }); __month();
        const P = __person('Партнер', 75, 33, 'm'); P.partnerSince = s.year - 3; P.inner.trust = 80; P.inner.strain = 10; P.cohabit = false; P.married = false;
        const z = initiatives68();
        const q = { id: 'ini-v16', person: P.id, kind: 'cohabit', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
        z.offers.push(q);
        out.resp = respondInitiative68(q.id, false);
        const b = s.mirror342?.back || {};
        out.back = Object.values(b).some(e => e && e.pid === P.id && e.kind === 'cohabit' && e.at > s.clock.ticks);
        const q2 = { id: 'ini-v16b', person: P.id, kind: 'breakup', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 };
        P.inner.strain = 70; z.offers.push(q2);
        const g = __cap(() => initiativeMenu68(q2.id));
        const o = g && g.o.find(x => x.label === 'Предложить ещё поговорить');
        out.talk = o ? { dis: o.disabled, hint: o.hint } : null;
        return out;
      });
      check(!r.error && r.back, '16. 342: «Не сейчас» на «съехаться» — окно «уговоров» запланировано', r);
      check(!r.error && r.talk && !r.talk.dis && /\d+%/.test(r.talk.hint || ''), '16. 342: «Предложить ещё поговорить» в разговоре о расставании — с числом', r);
      await done(ctx, errors, 16);
    }
  } catch (e) { fail++; console.log('FAIL исключение: ' + (e.stack || e)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
