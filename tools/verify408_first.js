// Проверки сборки 408 «Первый час» (fixes408-data.js, fixes408.js и точечные правки 408).
//   node tools/verify408_first.js          — с индексом цен 294;  INF=off — без индекса;  BASE=1 — без файлов 408: падает.
//   ONLY=0,1… — разделы;  SHOTS=папка — скриншоты.
//  0. Подключение. 1. Без window.__fix408On — s побайтово. 2. «Вы решили сами» — припиской, короче; подсветка в первый год.
//  3. Прайд по стране. 4. Деньги к 18 по достатку, прогноз = факт. 5. Ориентация, сцены 298 раз за жизнь.
//  6. Экран: окно рождения, кнопка времени в обучении, старт с 18 (телефон и широкий). 7. Поиск, месяцы, справки.
//  8. «Что изменилось».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO408 = INDEX0.replace(/<script src="fixes408(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO408 : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALLFLAGS = [];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));
async function page(browser, { country = 'es', seed = 1717, age = '18', gender = 'f', inf = process.env.INF || '', flags = ALLFLAGS, index = INDEX, news = false, files = {}, vp = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: vp.width < 600, hasTouch: vp.width < 600 });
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

const FL = ['__fix408On'];
const SHOTS = process.env.SHOTS || '';
const shot = async (pg, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, n + '.png') }); } };

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes408*.js' : 'код: fixes408*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  try {
    // ---------- 0. Подключение ----------
    if (on(0)) {
      const idx = INDEX0, order = [...idx.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes408.js');
      check(!BASE && order.indexOf('fixes408-data.js') === i - 1 && i > order.indexOf('ofw410.js') && i < order.indexOf('fixes27590-data.js'), '0. fixes408-data.js и fixes408.js — после ofw410.js, перед fixes27590*.js');
      try { const r = ORD.tail ? ORD.tail(order, i, order.indexOf('fixes27590-data.js')) : null; check(r === null || r === true || (Array.isArray(r) && !r.length) || typeof r === 'undefined', '0. порядок файлов (order_check)', r); } catch (e) { check(false, '0. порядок файлов', String(e)); }
      const oa = JSON.parse(D('offline-assets.json'));
      check(oa.includes('fixes408.js') && oa.includes('fixes408-data.js') && JSON.stringify(oa) === JSON.stringify([...oa].sort()) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: оба файла, по алфавиту, без перевода строки в конце');
      check(/life-offline-317\.(24[4-9]|2[5-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. кэш поднят');
      for (const f of ['oil39311.js', 'fixes27514.js', 'faq404.js', 'prof321.js', 'country391.js', 'country391-data.js', 'news333.js', 'fixes350-data.js', 'learn403.css']) check(new RegExp(f.replace('.', '\\.') + '\\?v=4(0[89]|[1-9]\\d)').test(idx), '0. ?v=408 у ' + f);
      check(/'fixes408-data\.js'/.test(D('tools/text_audit.py')), '0. LIVE_DATA text_audit');
      check(/tools\/verify408_first\.js/.test(D('docs/handoff/release-suite.sh')), '0. release-suite');
      const code = D('fixes408.js');
      check(!/Math\.random/.test(code) && !/\(\?<[=!]/.test(code) && !/^(let|var) /m.test(code), '0. fixes408.js: без Math.random, lookbehind и верхних let/var');
    }

    // ---------- 1. Без флага — как раньше ----------
    if (on(1)) {
      const runs = {};
      for (const [nm, index] of [['a', INDEX], ['b', NO408]]) {
        const { pg, ctx, errors } = await page(browser, { index, country: 'ru', seed: 4081, age: '18' });
        runs[nm] = await ev(pg, () => { for (let k = 0; k < 24; k++) __month(); const a = SNAP(); __born('de', 'm', '0'); for (let k = 0; k < 30; k++) __month(); return a + '|' + SNAP(); });
        await ctx.close();
      }
      check(!BASE && runs.a && runs.a === runs.b, '1. без window.__fix408On: 24 мес. с 18 (Россия) и 30 мес. с рождения (Германия) — s побайтово как без файлов 408', typeof runs.a === 'string' && typeof runs.b === 'string' ? '' : [runs.a?.error, runs.b?.error]);
    }

    // ---------- 2. «Вы решили сами» — одна запись; подсветка в первый год ----------
    if (on(2)) {
      const res = {};
      for (const flag of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4082, age: '18', flags: flag ? FL : [] });
        await pg.evaluate(() => { window.__char382On = 1; window.__auto325Lvl = 'some'; });
        res[flag ? 'on' : 'off'] = await ev(pg, () => {
          const out = { soon: 0, soonItems: 0 };
          __adult({ age: 19, job: false, cashK: 4 });
          for (let k = 0; k < 40; k++) {
            if (typeof decorSoon408 === 'function') { render(); const due = (typeof items382 === 'function' ? items382() : []).filter(it => { const K = kindOf382(it); const d = K && due382(it, K); return d != null && d <= tick382(); }).length; out.soonItems += due ? 1 : 0; if (document.querySelector('section.attention58 small.soon408')) out.soon++; }
            __month();
          }
          const L = s.log || [];
          out.self = L.filter(e => /^Вы решили сами · /.test(e.title)).map(e => e.title + ' — ' + e.text);
          out.amended = L.filter(e => e.self408).map(e => e.title + ' — ' + e.text);
          // пара: «Вы решили сами · X» рядом с записью «X…» того же месяца
          out.pairs = [];
          for (let i = 0; i < L.length; i++) { const m = /^Вы решили сами · (.+)$/.exec(L[i].title || ''); if (!m) continue; const x = m[1].split(' · ')[0]; for (const j of [i - 1, i + 1]) { const e = L[j]; if (e && e.year === L[i].year && e.age === L[i].age && !/^Вы решили сами/.test(e.title) && String(e.title).startsWith(x)) out.pairs.push(L[i].title + ' | ' + e.title); } }
          out.n = st382().n;
          return out;
        });
        await done(ctx, errors, '2' + (flag ? '' : ' (без флага)'));
      }
      const A = res.on, B = res.off;
      if (A.error || B.error) check(false, '2. 382', [A.error, B.error]);
      else {
        check(A.n > 0, '2. герой решал сам', A.n);
        check(!BASE && A.self.every(t => !/до последнего|срок ответа подош/.test(t)), '2. «Вы решили сами» — короче, без «ждало ответа до последнего — и»', A.self.slice(0, 4));
        check(!BASE && A.amended.length > 0 && A.amended.every(t => /Решили сами|Ответ дали сами|Решение ваше/.test(t)), '2. к записи события — приписка «Решили сами: …»', { amended: A.amended.slice(0, 4), self: A.self.slice(0, 3) });
        check(!BASE && A.pairs.length === 0, '2. нет пары «Вы решили сами · X» + «X…» того же месяца', A.pairs.slice(0, 4));
        check(!BASE && A.self.length < B.self.length, '2. записей «Вы решили сами» меньше, чем без 408', { on: A.self.length, off: B.self.length, offPairs: B.pairs.length });
        check(!BASE && (A.soonItems === 0 || A.soon > 0), '2. первый год: пункт, который герой решит сам, подсвечен в «Ожидают ответа»', { soon: A.soon, items: A.soonItems });
      }
    }

    // ---------- 3. Прайд по стране ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4083, age: '18', flags: FL });
      const r = await ev(pg, () => {
        const out = {};
        const one = cc => { __born(cc, 'f', '18'); community54().nextPride = 0; const q = offerPride54(); return q ? q.title : null; };
        out.ru = one('ru'); out.eg = one('eg'); out.de = one('de'); out.nl = one('nl');
        window.__fix408On = 0; out.ruOff = one('ru'); window.__fix408On = 1;
        out.rows = Object.keys(cfg408.pride).length; out.all = countriesOf().every(cc => cfg408.pride[cc]);
        out.tr = [pride408('tr', 2010), pride408('tr', 2030)];
        return out;
      });
      if (r.error) check(false, '3. прайд', r.error);
      else {
        check(!BASE && r.ru === null && r.eg === null && /^Прайд/.test(r.de || '') && /^Прайд/.test(r.nl || ''), '3. прайд: в России и Египте нет, в Германии и Нидерландах — есть', r);
        check(/^Прайд/.test(r.ruOff || ''), '3. без флага — как раньше', r.ruOff);
        check(!BASE && r.all && r.tr[0] === true && r.tr[1] === false, '3. таблица — на все страны, шаги по году (Турция до 2015 — да)', r);
      }
      await done(ctx, errors, 3);
    }

    // ---------- 4. Деньги к 18 по достатку; прогноз = факт ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4084, age: '0', gender: 'm', flags: FL });
      const r = await ev(pg, () => {
        const out = { g: {} };
        const prep = (bg, pov, sibs) => {
          __born('ru', 'm', '0'); const d = 17 - s.age; s.age = 17; s.birthYear = s.year - 17; for (const p of s.people) p.age += d; s.background = bg;
          try { ensureRelations(); } catch (e) {}
          for (let i = 0; i < 2; i++) __month();
          const ps = typeof minorExpenseAdults137 === 'function' ? minorExpenseAdults137() : parents17();
          for (const p of ps) p.privateCash = countries[p.country].cost * 12;
          s.child298 = s.child298 || {}; s.child298.tr = { 1: pov * 12, 2: pov * 6, 3: 0 };
          for (let i = 0; i < sibs; i++) { const b = person('Брат', 14, 'm', s.country); b.role = 'Брат'; b.alive = true; s.people.push(b); }
          return gift18Plan27567();
        };
        for (const [k, bg, pov, sib] of [['high', 'high', 0, 0], ['mid', 'mid', 0, 0], ['mid3', 'mid', 0, 2], ['midPoor', 'mid', 6, 2], ['low', 'low', 3, 2]]) { const P = prep(bg, pov, sib); out.g[k] = { give: Math.round(P.give), want: Math.round(P.want), cost: Math.round(c().cost) }; }
        window.__fix408On = 0; out.oldMid = Math.round(prep('mid', 0, 2).give); window.__fix408On = 1;
        // прогноз = факт через 18-летие
        prep('low', 3, 2); s.cash = c().cost * 2; s.birthMonth = (s.clock.month + 3) % 12;
        out.fc = __fc(6); out.got = s.gift18_27567; out.age = s.age;
        out.rec = (s.log || []).find(e => e.title === 'Совершеннолетие')?.text || '';
        return out;
      });
      if (r.error) check(false, '4. деньги к 18', r.error);
      else {
        const g = r.g;
        check(!BASE && g.high.give > g.mid.give && g.mid.give > g.mid3.give && g.mid3.give > g.midPoor.give && g.midPoor.give >= g.low.give, '4. по достатку: высокий > средний > средний с двумя братьями > бедность в детстве ≥ низкий', g);
        check(!BASE && g.low.give <= g.low.cost * .05 && g.mid3.give < r.oldMid, '4. бедная семья — не больше 5% годовых расходов; средняя с тремя детьми — меньше, чем до 408', { g, oldMid: r.oldMid });
        check(r.age === 18 && r.got && r.fc.F.every((v, i) => Math.abs(v - r.fc.fact[i]) <= 2), '4. прогноз = факт через 18-летие', { fc: r.fc, got: r.got });
        check(!BASE && /^На вашем счёте — /.test(r.rec) && !/по вашей инициативе/.test(r.rec), '4. «Совершеннолетие» — без канцелярита', r.rec);
      }
      await done(ctx, errors, 4);
    }

    // ---------- 4б. Бедная семья (ступень 1–2), 18 через 4 мес.: прогноз = факт (месяцы бедности после 17 — не в счёт) ----------
    if (on(4)) {
      for (const [ratio, months, bg] of [[.3, 8, 'mid'], [.35, 9, 'mid'], [.3, 6, 'low']]) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4184, age: '0', gender: 'm', flags: FL });
        const r = await ev(pg, ([ratio, months, bg]) => {
          const out = {};
          __born('ru', 'm', '0'); const d = 17 - s.age; s.age = 17; s.birthYear = s.year - 17; for (const p of s.people) p.age += d; s.background = bg;
          try { ensureRelations(); } catch (e) {}
          s.child298 = s.child298 || {}; s.child298.tr = { 1: 24, 2: 0, 3: 0 };
          for (let i = 0; i < 2; i++) __month();
          const ps = typeof minorExpenseAdults137 === 'function' ? minorExpenseAdults137() : parents17();
          for (const p of ps) { if (p.bio27?.job) p.bio27.job.incomeRatio = ratio; else if (p.bio27) p.bio27.pension = ratio; if (p.finance17) p.finance17.incomeRatio = ratio; const C = countries[p.country]; const need = C.cost * (p.finance17?.expenseRatio ?? .45) / 12 + (p.finance17?.obligations || 0); p.privateCash = need * months; }
          out.step = (() => { const a = s.age; s.age = 17; try { return pov298().step; } finally { s.age = a; } })();
          s.cash = c().cost * 2; s.birthMonth = (s.clock.month + 4) % 12;
          out.fc = __fc(6); out.got = s.gift18_27567; out.age = s.age; out.tr = JSON.stringify(s.child298.tr); out.tr17 = JSON.stringify(s.fix408?.tr17);
          out.diff = out.fc.F.map((v, i) => v - out.fc.fact[i]);
          return out;
        }, [ratio, months, bg]);
        if (r.error) check(false, '4б. бедная семья ' + ratio, r.error);
        else check(r.age === 18 && r.got && r.diff.every(x => Math.abs(x) <= 2), '4б. бедная семья (ступень ' + r.step + ', ' + bg + '): деньги к 18 — прогноз = факт', r);
        await done(ctx, errors, '4б');
      }
    }

    // ---------- 5. Ориентация, сцены 298/303, долг в 18 ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4085, age: '0', flags: FL });
      const r = await ev(pg, () => {
        const out = { o: {} };
        for (let i = 0; i < 60; i++) { if (window.__detBirth) __detBirth(500 + i); try { localStorage.clear(); } catch (e) {} s = null; intro(); document.getElementById('country').value = 'ru'; document.getElementById('orientation').value = 'random'; start(); out.o[s.orientation] = (out.o[s.orientation] || 0) + 1; if (s.orientation !== 'ace' && s.people.some(p => p.inner && p.inner.desire === 0)) out.zero = (out.zero || 0) + 1; if ($('#modal').open) closeModal(); }
        __born('ru', 'f', '0'); s.age = 20; (s.fix408 ??= {}).self = [{ id: 'gone408', w: '', k: 'k', title: 'Вы решили сами · Проверка', text: 'Вы пошли.' }]; selfSweep408(); out.sweep = s.log[0]?.title + ' — ' + s.log[0]?.text; out.left = s.fix408.self.length;
        __born('ru', 'f', '0'); s.age = 9; s.child298 = s.child298 || {}; s.child298.cnt = { 'big-01': 1 };
        out.once = pickW298([['big-01', 1]], 'x');
        const L = []; for (let i = 0; i < 40; i++) L.push(['k' + i, 1]);
        let got = 0; for (let i = 0; i < 40; i++) { const x = pickW298([L[i]], 'y' + i); if (x) got++; } out.share = got / 40;
        return out;
      });
      if (r.error) check(false, '5', r.error);
      else {
        check(!BASE && (r.o.ace || 0) <= 6 && (r.o.hetero || 0) >= 40, '5. ориентация «узнать по ходу жизни»: асексуальность — редко, чаще всего гетеросексуальность', r.o);
        check(!BASE && r.once === null, '5. сцена 298, уже показанная, больше не приходит', r.once);
        check(!BASE && /^Вы решили сами · Проверка — Вы пошли/.test(r.sweep || '') && r.left === 0, '5. дело с отложенной припиской отменено — короткая запись «Вы решили сами»', r);
        check(!BASE && !r.zero, '5. после смены ориентации у людей старта влечение не 0', r);
        check(!BASE && r.share > .5 && r.share < .95, '5. у жизни — свой набор сцен (доля)', r.share);
      }
      await done(ctx, errors, 5);
    }

    // ---------- 6. Экран: обучение, окно рождения, старт с 18 (телефон) ----------
    if (on(6)) {
      for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
        const tag = vp.width < 600 ? 'телефон' : 'широкий';
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4086, age: '0', vp });
        await pg.evaluate(() => { window.__learn403On = 1; window.localStorage.removeItem('life403-learn'); });
        const r = await ev(pg, () => {
          const out = {};
          try { localStorage.clear(); } catch (e) {}
          s = null; intro(); document.getElementById('country').value = 'ru'; document.getElementById('startAge').value = '0'; start();
          const d = document.getElementById('modal');
          out.eyebrow = d.querySelector('.eyebrow')?.textContent; out.d311 = d.querySelector('.eyebrow')?.getAttribute('data-d311') || '';
          out.text = d.querySelector('h2 ~ p')?.textContent || '';
          out.full = s.name + ' ' + s.surname;
          out.skip = [...d.querySelectorAll('.options button')].map(b => b.textContent);
          return out;
        });
        await shot(pg, '6-birth-' + (vp.width < 600 ? 'phone' : 'wide'));
        await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal .options button')][0]; b && b.click(); });
        await pg.waitForTimeout(400);
        const r2 = await ev(pg, () => ({ running: s.clock.running, btn: document.querySelector('#app .clock-controls>button.primary')?.textContent || '', tip: document.querySelector('#learn403 .tip403')?.innerText || '' }));
        await shot(pg, '6-tour-' + (vp.width < 600 ? 'phone' : 'wide'));
        if (r.error || r2.error) check(false, '6 ' + tag, [r.error, r2.error]);
        else {
          check(!BASE && r.eyebrow === 'Начало жизни' && !/· 0$/.test(r.d311), '6. ' + tag + ': окно рождения — «Начало жизни», без голого «· 0»', r);
          check(!BASE && r.text.includes(r.full), '6. ' + tag + ': в окне рождения — имя', r);
          check(!BASE && r.skip.some(t => /Пропускать в будущем.*больше не будут/.test(t)), '6. ' + tag + ': «Пропускать в будущем» — с пояснением', r.skip);
          check(r2.running === false && /Продолжить/.test(r2.btn), '6. ' + tag + ': во время обучения время стоит — на кнопке «Продолжить», не «Пауза»', r2);
          if (vp.width < 600) check(!/пробел/i.test(r2.tip), '6. телефон: в шаге обучения нет «пробел — пауза»', r2.tip);
        }
        // старт с 18
        const r3 = await ev(pg, () => {
          try { localStorage.clear(); } catch (e) {}
          window.localStorage.removeItem('life403-learn');
          s = null; intro(); document.getElementById('country').value = 'de'; document.getElementById('startAge').value = '18'; start();
          const d = document.getElementById('modal');
          return { open: d.open, h2: d.querySelector('h2')?.textContent, block: !!d.querySelector('.age405.plain408'), btns: d.querySelectorAll('.age405 button').length, eyebrow: d.querySelector('.eyebrow')?.textContent };
        });
        await shot(pg, '6-start18-' + (vp.width < 600 ? 'phone' : 'wide'));
        check(!BASE && r3.block && r3.btns === 0 && r3.eyebrow === 'Новый возраст', '6. ' + tag + ': старт с 18 — «Что теперь можно» текстом, без кнопок', r3);
        await done(ctx, errors, '6 ' + tag);
      }
    }

    // ---------- 7. Экран: поиск, месяцы, «Важные люди», справки ----------
    if (on(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4087, age: '18', flags: ['__chg351On'] });
      const r = await ev(pg, () => {
        const out = {};
        const ids = q => [...actionResults24(q, '').matchAll(/launchAction24\('([^']*)'\)/g)].map(m => m[1]);
        out.fin = ids('финансы'); out.dog = ids('собаку'); out.car = ids('машина'); out.uni = ids('поступить'); out.date = ids('свидание');
        out.group = actionCatalog24().find(a => a.id === 'finance32')?.group;
        __month(); render();
        out.chip = document.querySelector('.chg351-chip')?.textContent || '';
        financeMenu(); out.fin4 = [...document.querySelectorAll('#modal h4')].map(h => h.textContent); __close();
        out.pin = document.querySelector('.pinned59 .pin408')?.textContent || '';
        const F = facts391('ru'), G = facts391('de');
        out.job = F.tiles.find(t => t.key === 'job')?.value; out.de = G.tiles.find(t => t.key === 'fam')?.note || '';
        try { const L = steps321('musician', 'ru'); out.path = L.list.map(q => q.k + ':' + q.state); } catch (e) { out.path = String(e); }
        try { pathMenu321('musician', 'ru'); out.status = document.querySelector('#modal')?.innerText.match(/Особых требований нет[^\n]*|Путь пройден[^\n]*/)?.[0] || ''; } catch (e) { out.status = String(e); }
        __close();
        try { const v = dyn404({ q: { pick: 'musician' } }, { dyn: 'p321' }); out.dyn = v && v.text; } catch (e) { out.dyn = String(e); }
        return out;
      });
      if (r.error) check(false, '7', r.error);
      else {
        check(!BASE && r.fin[0] === 'finance32' && r.group === 'Деньги', '7. «финансы» находит «Деньги, долги и счета», раздел — «Деньги»', r);
        check(!BASE && r.dog.length > 0 && r.uni.length > 0 && r.date.length > 0, '7. «собаку», «поступить», «свидание» — находятся', r);
        check(!BASE && r.car[0] === 'transport56', '7. «машина» — первым транспорт', r.car);
        check(!BASE && /^За [а-я]+: /.test(r.chip), '7. у часов — «За октябрь: …»', r.chip);
        check(!BASE && r.fin4.some(t => /^Этот месяц по строкам · итог — 1[ \u00a0][а-я]+$/.test(t)), '7. «Финансы» — «Этот месяц по строкам · итог — 1 …»', r.fin4);
        check(!BASE && /Закрепите до пяти/.test(r.pin), '7. «Важные люди 0/5» — с пояснением', r.pin);
        check(/около \d+ (месяцев|лет|года)|около (1|21|31) месяца/.test(r.job || ''), '7. «Жизнь в стране»: «ищут около N месяцев»', r.job);
        check(!/в Германии/.test(r.de), '7. «Жизнь в стране · Германия»: не сравнивает Германию с самой собой', r.de);
        check(!/\.\./.test(r.dyn || ''), '7. проводник «Хочу стать певцом»: без двойной точки', r.dyn);
        check(!BASE && /Особых требований нет/.test(r.status), '7. «Как стать · Музыкант ансамбля»: без требований — не «Путь пройден»', { path: r.path, st: r.status });
      }
      await done(ctx, errors, 7);
    }

    // ---------- 8. «Что изменилось»: одинаковые строки — одной ----------
    if (on(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4088, age: '18' });
      const r = await ev(pg, () => {
        __month();
        const ids = s.people.filter(p => p.inner && p.alive !== false).slice(0, 4).map(p => p.id);
        s.chg351 = s.chg351 || {}; s.chg351.ppl = ids.map(id => ({ id, k: 'rel', w: 3, d: [-3, -1, 1], why: '' }));
        const d = chgCardData351();
        return { rows: d.rows.map(x => x.label + ' | ' + x.value + ' | ' + (x.note || '')), n: ids.length };
      });
      if (r.error) check(false, '8', r.error);
      else check(!BASE && r.rows.filter(x => /и ещё 2|, /.test(x) && /остывает/.test(x)).length === 1, '8. «Что изменилось»: четыре одинаковые строки людей без причины — одной строкой', r.rows);
      await done(ctx, errors, 8);
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
