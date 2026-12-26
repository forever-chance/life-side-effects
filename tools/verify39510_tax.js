// Проверки сборки 395.10 «Налог 275.97: решение и прогноз» (fixes39510.js).
//   node tools/verify39510_tax.js          — с индексом цен 294
//   INF=off node tools/verify39510_tax.js  — без индекса
//   BASE=1 — index.html без fixes39510.js: прогноз = факт у порога «целиком или рассрочкой» падает. ONLY=0,1,… — разделы.
// В день рождения налог 266 с недоимкой — целиком, если после месяца на счёте есть он и запас на месяц, иначе рассрочкой
// на 12 месяцев (275.97). Разделы: 0 — подключение; 1 — прогноз = факт у порога (зарплата, мало зарплаты, без работы,
// образ жизни 282 «с размахом», старая недоимка с пенёй, рассрочка 331, практика 343, пенсия, авторские 326) — решение,
// сумма, остаток три месяца, без минуса и NaN; 2 — день рождения через два месяца (остаток к началу месяца из цикла
// прогноза, образ жизни 282 — fixes27569).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes39510\.js[^"]*"><\/script>/g, '') : INDEX0;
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
  console.log((BASE ? 'BASE: без fixes39510.js' : 'код: fixes39510.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  // Один случай: день рождения после месяца k; остаток на счёте подбирается так, чтобы деньги после месяца были у порога
  // «налог + запас» (d — сдвиг в месяцах расходов страны). Прогноз и три (k+2) месяца факта.
  const setup = async pg => ev(pg, () => {
    window.__toBd = (k) => { const bm = s.birthMonth ?? 0; for (let g = 0; g < 14 && (s.clock.month + k) % 12 !== bm; g++) __month(); };
    window.__due = (k) => {
      const t = tax266(), T = s.clock.ticks, A = Math.max(0, +t.arrears || 0);
      const N = Math.max(0, Math.round(taxBase266(t, 0, 0) * taxRate266()));
      return at27514(k + 1, () => Math.round(capDue97(Math.round(A + pen97(t, A, T + k) + N), N)));
    };
    // Остаток после месяца k без налога в прогнозе (налог за год и налог с процентов — строкой row.tax).
    window.__end = (k) => { const F = forecast27514(k); const r = F[k - 1]; return { end: r.cash + (r.tax || 0), tax: r.tax || 0 }; };
    window.__case = (o) => {
      const k = o.k || 1, S0 = o.snap, C = c().cost;
      s = JSON.parse(S0);
      const t = tax266(); t.business = 0; t.creative = 0; t.rent = C * (o.rentK ?? 1.5); t.arrears = 0; delete t.plan97; delete t.arrP97;
      if (o.arrK) { t.arrears = C * o.arrK; t.arrP97 = 1 / 1.1; }
      const due = __due(k);
      // запас: с 395.10 — обязательные траты следующего месяца и налог с процентов (не меньше месяца корзины), до — месяц корзины
      const res = typeof need39510 === 'function' ? Math.max(at27514(k + 1, reserve97), need39510(k + 1, due + at27514(k + 1, reserve97))) + itaxFact39510() : at27514(k + 1, reserve97);
      // подбор: деньги после месяца k (до налога) = налог + запас + d месяцев расходов
      let cash = due + res + 2 * C / 12;
      for (let it = 0; it < 4; it++) { s.cash = cash; const e = __end(k).end; cash += (due + res + o.d * C / 12) - e; }
      s.cash = Math.max(0, cash);
      // Запас — на месяц: смотрим месяц дня рождения и следующий (дальше без работы деньги кончаются и без налога).
      const n = k + 1, F = forecast27514(n), mb = monthlyBudget();
      const rand = Math.random; Math.random = __calm(rand); const fact = []; let factFull = null;
      try { for (let i = 0; i < n; i++) { __month(); fact.push(Math.round(s.cash)); if (i === k - 1) factFull = !(s.tax266.plan97 && s.tax266.plan97.from === s.clock.ticks + 1); } } finally { Math.random = rand; }
      const fcFull = /налог за год/.test(F[k - 1].notes.join(';')) && !/недоимка — рассрочкой/.test(F[k - 1].notes.join(';'));
      return { d: o.d, age: s.age, due: Math.round(due), res: Math.round(res), c0: Math.round(cash), F: F.map(f => Math.round(f.cash)), fact,
        fcFull, factFull, notes: F.map(f => f.notes.join(';')).join(' | '), mbTax: Math.round(mb.tax344 || 0), Ftax: Math.round(F[0].tax || 0), bad: __bad(), plan: s.tax266.plan97 ? Math.round(s.tax266.arrears) : 0 };
    };
  });
  const sweep = (label, rows) => {
    if (rows.error) { check(false, label, rows.error); return; }
    let full = 0, inst = 0;
    for (const r of rows) {
      if (r.error) { check(false, label + ' · d=' + r.d, r.error); continue; }
      r.factFull ? full++ : inst++;
      const okF = r.F.every((v, i) => Math.abs(v - r.fact[i]) <= 2);
      check(okF && r.fcFull === r.factFull, label + ' · d=' + r.d + ' (' + (r.factFull ? 'целиком' : 'рассрочка') + '): прогноз = факт — решение и остаток', r);
      check(r.F.every(v => v >= -1) && r.fact.every(v => v >= -1), label + ' · d=' + r.d + ': без минуса', { F: r.F, fact: r.fact });
      check(!r.bad.length, label + ' · d=' + r.d + ': без NaN', r.bad);
    }
    check(full > 0 && inst > 0, label + ': у порога есть и «целиком», и рассрочка', { full, inst });
  };
  const DS = [-1.05, -0.6, -0.2, -0.05, 0.05, 0.2, 0.6, 1.2]; // -1,05: после месяца денег меньше налога (без работы старый порог «по началу месяца» здесь платил целиком)
  try {
    if (on(0)) {
      const order = ORD.scripts(INDEX0);
      const a = order.indexOf('fixes27597.js'), b = order.indexOf('fixes27598.js'), j = order.indexOf('fixes39510.js'), q = order.indexOf('fixes27590-data.js');
      check(a >= 0 && b === a + 1 && j === b + 1 && q > j, '0. fixes39510.js — сразу после fixes27598.js, перед fixes27590*.js', order.slice(a, j + 2));
      check(/fixes39510\.js\?v=395\.10/.test(INDEX0), '0. ?v=395.10');
      const assets = D('offline-assets.json'), w = D('offline-worker.js');
      check(assets.includes('"fixes39510.js"'), '0. offline-assets.json: fixes39510.js');
      check(require('./lib/ver454').cache(w, 0) && +w.match(/life-offline-317\.(\d+)/)[1] >= 227, '0. кэш поднят', w.match(/life-offline-[\d.]+/)?.[0]);
      check(/395\.10/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: 395.10 наверху');
    }
    if (on(1)) {
      const cases = [
        { n: '1а. зарплата 1,5', cc: 'de', adult: { salary: 1.5 } },
        { n: '1б. зарплата 0,4', cc: 'de', adult: { salary: 0.4 } },
        { n: '1в. без работы', cc: 'de', adult: { job: false } },
        { n: '1г. без работы, es', cc: 'es', adult: { job: false } },
        { n: '1д. образ жизни «С размахом»', cc: 'de', adult: { salary: 1.2 }, prep: 'lavish' },
        { n: '1е. старая недоимка с пенёй, без работы', cc: 'de', adult: { job: false }, arrK: .3 },
        { n: '1ж. рассрочка 331 и мало зарплаты', cc: 'de', adult: { salary: 0.5 }, prep: 'bill' },
        { n: '1з. практика 343', cc: 'de', adult: { job: false }, prep: 'prac' },
        { n: '1и. пенсия', cc: 'de', adult: { job: false, age: 70 }, prep: 'pension' },
        { n: '1к. авторские 326', cc: 'de', adult: { job: false }, prep: 'book' },
        // проверка 395.10: у безработного съёмщика в ru, ar, kz настоящее «Уходит» больше месяца корзины
        { n: '1л. без работы, съёмщик, ru', cc: 'ru', adult: { job: false } },
        { n: '1м. без работы, съёмщик, ar', cc: 'ar', adult: { job: false } },
        { n: '1н. без работы, съёмщик, kz', cc: 'kz', adult: { job: false } },
        { n: '1о. 17 лет, день рождения — 18', cc: 'de', adult: { job: false, age: 17 }, prep: 'teen' },
      ];
      for (const cs of cases) {
        if (process.env.CASE && !cs.n.includes(process.env.CASE)) continue;
        const { pg, ctx, errors } = await page(browser, { country: cs.cc, seed: 39510 });
        await setup(pg);
        const rows = await ev(pg, ([cs, DS]) => {
          __adult(cs.adult);
          if (cs.prep === 'pension') { s.pension283.rec = { [s.country]: { m: 480, p: 480, x: 720 } }; for (let i = 0; i < 5; i++) __month(); }
          const C = c().cost;
          if (cs.prep === 'lavish') setLifestyle282('lavish');
          // деньги к 18 (275.67) в день рождения заслонили бы порог — без них
          if (cs.prep === 'teen' && typeof gift18Plan27567 === 'function') { const g0 = gift18Plan27567; gift18Plan27567 = function () { const P = g0(); P.give = 0; return P; }; }
          if (cs.prep === 'bill') { const T = s.clock.ticks, amt = Math.round(C * .6); const d = { id: 'bill39510-' + T, type: 'bill32', billKind32: 'disaster331', creditor32: 'Ремонт', country: s.country, balance: amt, principal: amt, rate: 0, payment: 0, paid: 0, missed: 0, started: T, due: T, history32: [{ tick: T, due: amt, paid: 0, added: amt }] }; d.repayment35 = { id: 'plan39510-' + T, status: 'active', remaining: amt, monthly: amt / 24, next: T + 1, expectedEnd: T + 24, missed: 0, history: [] }; d.status32 = 'scheduled'; s.debts.push(d); }
          if (cs.prep === 'prac') { s.cash = C * 3; if (!__start343('tutor', 20)) return { error: 'практика не началась' }; __close(); for (let i = 0; i < 3; i++) __month(); }
          if (cs.prep === 'book') {
            const p = createBook27('Порог', 'Роман', 6); p.progress = p.scale; p.status = 'ready'; p.quality = 70;
            submitBook27(p.id, false); p.roll = 0; p.marketRoll = .95; p.criticsRoll = .9; p.due = s.clock.ticks + 1; __month();
            if (p.status !== 'published') return { error: 'книга не вышла: ' + p.status };
            const C2 = books326Cfg; C2.ed.paper.p = 0; C2.ed.anniv.p = 0; C2.tr.p = 0; C2.film.p = 0;
            p.seg326 = [{ k: 'paper', t0: s.clock.ticks + 1, m: 24, total: 24 * C / 12 * .4, cc: s.country, paid: 0, last: s.clock.ticks }];
          }
          __toBd(1);
          if (cs.prep === 'pension' && !(typeof ownBenefit283 === 'function' && ownBenefit283() > 0)) return { error: 'пенсии нет' };
          const snap = SNAP(), out = [];
          for (const d of DS) { try { out.push(__case({ snap, d, k: 1, arrK: cs.arrK })); } catch (e) { out.push({ d, error: String(e.message || e) }); } }
          return out;
        }, [cs, DS]);
        if (process.env.DEBUG) console.log(JSON.stringify(rows));
        sweep(cs.n, rows);
        await done(ctx, errors, cs.n);
      }
    }
    if (on(2)) {
      for (const cs of [{ n: '2а. день рождения через два месяца, без работы', adult: { job: false } }, { n: '2б. через два месяца, «С размахом»', adult: { salary: 1.1 }, prep: 'lavish' }]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 39511 });
        await setup(pg);
        const rows = await ev(pg, ([cs, DS]) => {
          __adult(cs.adult); if (cs.prep === 'lavish') setLifestyle282('lavish');
          __toBd(2); const snap = SNAP(), out = [];
          for (const d of DS) { try { out.push(__case({ snap, d, k: 2 })); } catch (e) { out.push({ d, error: String(e.message || e) }); } }
          return out;
        }, [cs, DS]);
        sweep(cs.n, rows);
        await done(ctx, errors, cs.n);
      }
    }
  } catch (e) { check(false, 'исключение теста', String(e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
