// Проверки сборки 498 «Опека и развод II» (custody498-data.js, custody498.js, custody498-win.js).
//   node tools/verify498_custody.js            — с индексом цен 294
//   INF=off node tools/verify498_custody.js    — без индекса
//   BASE=1 — index.html без файлов 498: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Без window.__custody498On — s побайтово как без файлов 498.
//  2. Подросток просится ко второму родителю: «Отпустить» — дело 275.81 «у второго родителя», ребёнок там; сумма на
//     кнопке = алименты; прогноз = факт.
//  3. Подросток просится обратно: «Забрать к себе» — дело «с вами», алименты от второго родителя, прогноз = факт.
//  4. «Неделя через неделю»: кнопка в «Дети и алименты», 20 ч в неделе, алименты вдвое меньше; прогноз = факт.
//  5. Предупреждение о переезде: окно до переезда; «дети останутся» — после переезда дети с вами без окна 446.
//  6. Суд 446 видит новых партнёров. 7. Сцена вашего ребёнка и партнёра. 8. Уход «сам» — усталость и запись.
//  9. Проверка: подросток снова у второго родителя — график «каникулы»; окно без дела не заводит s.div27581; отказ
//     «неделя через неделю» — пауза, переезд снимает режим; суд — нынешний партнёр; уход при неделе, которая не
//     сходится, — без второй усталости; договорённость о переезде живёт только с планом; окно 498 — в cfg478.fam.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="custody498(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'es', seed = 498, gender = 'f', on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__custody446On = 1; window.__div341On = 1; if (on) window.__custody498On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => {
      if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) { s.pending = []; while ($('#modal').open) closeModal(); }
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; while ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 36) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age, gender, P) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P.id] };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = () => {
      __grow(36);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
    };
    // Бывший партнёр с двумя общими детьми; дело 275.81 решено «дети живут с вами» (w='player') или «у второго родителя».
    window.__ex = (w = 'player') => {
      __adult();
      const P = __person('Бывший партнер', 55, 38, 'm'); P.occupation = 'Инженер'; P.privateCash = c().cost * 3;
      P.agency55 ??= {}; P.agency55.job = { title: 'Инженер', incomeRatio: 1 };
      const a = __kid(7, 'f', P), b = __kid(12, 'm', P);
      s.div27581 = { c: { [P.id]: { t: s.clock.ticks, st: 'open', kids: [a.id, b.id], n: 0, prev: null } } };
      finish27581(P.id, w, 'deal'); __close();
      return { P: P.id, a: a.id, b: b.id };
    };
    window.__otherCity = () => (cities[s.country] || []).find(c => c !== residenceCity());
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money = (n = 6) => { const F = forecast27514(n), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}
const near = (F, f, tol = 2) => Array.isArray(F) && Array.isArray(f) && F.length === f.length && F.every((v, i) => Math.abs(v - f[i]) <= tol);

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), p87 = order.indexOf('fixes487.js'), d = order.indexOf('custody498-data.js'), j = order.indexOf('custody498.js'), w = order.indexOf('custody498-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > p87 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. custody498-data.js и custody498.js — после fixes487.js, перед fixes27590*.js', order.slice(p87, f90 + 1));
    check(BASE || w > 0 && w < g, '0. custody498-win.js — до gate277b.js');
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['custody498.js', 'custody498-data.js', 'custody498-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по порядку');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 357), '0. кэш life-offline-317.357 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 498, '0. build414 — сборка 498 и новее', b414 && b414[0]);
    check(BASE || /pendingClass277\.cust498='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 357), '0. director277-data.js: окно cust498, ?v=317.357 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'custody498-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'custody498-data\.js'/.test(TA), '0. custody498-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || /custody498:\s*498/.test(D('tools/order_check.js')), '0. order_check: LATE.custody498');
    const src = BASE ? '' : ['custody498.js', 'custody498-data.js', 'custody498-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src.replace(/const keep=Math\.random;[^\n]*\n[^\n]*\n[^\n]*/g, '')) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    check(BASE || /(Текущая сборка —|до неё) 498/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Опека и развод II с 498/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-498.txt')), '0. CLAUDE.md, CHANGES-498.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 498' : 'код: файлы 498') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const EX = () => {
    // Бывший партнёр и один общий ребёнок 15 лет; дело 275.81 «с вами» или «у второго родителя».
    window.__teen = (w = 'player', age = 15) => {
      __adult();
      const P = __person('Бывший партнер', 55, 40, 'm'); P.occupation = 'Инженер'; P.privateCash = c().cost * 3;
      P.agency55 ??= {}; P.agency55.job = { title: 'Инженер', incomeRatio: 1 };
      const k = __kid(age, 'f', P);
      s.div27581 = { c: { [P.id]: { t: s.clock.ticks, st: 'open', kids: [k.id], n: 0, prev: null } } };
      finish27581(P.id, w, 'deal'); __close();
      return { P, k };
    };
  };
  try {
    // ---------- 1. Без флага ----------
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      await ev(A.pg, EX); await ev(B.pg, EX);
      const run = () => {
        const { P, k } = __teen('player');
        k.tension289 = 90; k.inner.strain = 50;
        for (let i = 0; i < 8; i++) __month();
        const ids2 = __ex(); finish27581(ids2.P, ids2.P, 'deal');
        for (let i = 0; i < 6; i++) __month();
        try { render(); forecast27514(6); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__custody498On — s побайтово как без файлов 498', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Подросток просится ко второму родителю ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      await ev(pg, EX);
      const r = await ev(pg, () => {
        const out = {}, { P, k } = __teen('player');
        P.city18 = __otherCity();
        out.can = !!teenCase498(k, 'go');
        s.pending = [{ type: 'cust498', k: 'go', n: k.id, pid: P.id, t: s.clock.ticks, why: 'tension' }];
        resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.item = decisionItems24().some(i => i.ref?.kind === 'cust498' && i.ref.id === 'go|' + k.id);
        const b = __btn(/^Отпустить/); out.hint = b ? b.innerText : '';
        const talk = __btn(/^Поговорить/); out.talk = talk ? talk.innerText : '';
        out.talkPct = chance436('498|talk|go|' + k.id + '|' + s.clock.ticks, talkP498(k)).n;
        __click(/^Отпустить/); __close();
        const c = s.div27581.c[P.id];
        out.case = [c.st, c.w, c.how]; out.with = with27581(k)?.id === P.id; out.city = k.city18 === P.city18;
        const z = alimCase27581(P.id, c); out.out = Math.round(z.out);
        out.hintHas = out.hint.replace(/\s/g, '').includes(money(z.out).replace(/\s/g, ''));
        out.rec = !!s.log.find(e => /^Переезд к папе · /.test(e.title));
        out.money = __money(5);
        out.bad = __bad(); return out;
      });
      check(r.can && /Хочу жить к папе/i.test(r.title) && r.item, '2. окно «Хочу жить к папе · Имя» и пункт «Ожидают ответа»', r);
      check(r.talk && r.talk.includes(r.talkPct + '%'), '2. «Поговорить» — передумает — N%', [r.talk, r.talkPct]);
      check(r.case && r.case[0] === 'done' && r.case[2] === 'teen498' && r.with && r.city, '2. «Отпустить»: дело 275.81 у второго родителя, ребёнок в его городе', r);
      check(r.out > 0 && r.hintHas && r.rec, '2. сумма на кнопке = алименты (' + r.out + '), запись «Переезд к папе»', r.hint);
      check(near(r.money?.F, r.money?.fact), '2. прогноз = факт после «Отпустить»', r.money);
      check(r.bad && !r.bad.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 3. Обратно к вам ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      await ev(pg, EX);
      const r = await ev(pg, () => {
        const out = {}, { P, k } = __teen('P');
        finish27581(P.id, P.id, 'deal'); __close();
        out.can = !!teenCase498(k, 'back');
        s.pending = [{ type: 'cust498', k: 'back', n: k.id, pid: P.id, t: s.clock.ticks, why: 'bond' }];
        resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        const b = __btn(/^Забрать к себе/); out.hint = b ? b.innerText : '';
        __click(/^Забрать к себе/); __close();
        const c = s.div27581.c[P.id]; out.case = [c.st, c.w]; out.home = !with27581(k) && k.city18 === residenceCity();
        out.in = Math.round(alimCase27581(P.id, c).due || 0);
        out.money = __money(5);
        out.bad = __bad(); return out;
      });
      check(r.can && /Хочу жить с вами/i.test(r.title), '3. окно «Хочу жить с вами · Имя»', r);
      check(r.case && r.case[1] === 'player' && r.home, '3. «Забрать к себе»: дело «с вами», ребёнок дома', r);
      check(near(r.money?.F, r.money?.fact), '3. прогноз = факт после «Забрать»', r.money);
      check(r.bad && !r.bad.length && !errors.length, '3. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 4. Неделя через неделю ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      await ev(pg, EX);
      const r = await ev(pg, () => {
        const out = {}, { P, k } = __teen('P', 10);
        finish27581(P.id, P.id, 'deal'); __close();
        const cs = s.div27581.c[P.id];
        out.before = Math.round(alimCase27581(P.id, cs).out);
        kidsMenu341(P.id);
        out.labels = __labels();
        const b = __btn(/неделя через неделю/); out.btn = b ? b.textContent : '';
        __close();
        s.cash = c().cost * 6; s.clock.fatigue = 10; s.workHours = 30;
        chooseHalf498(P.id, true); __close();
        out.sched = cs.sch341;
        out.after = Math.round(alimCase27581(P.id, cs).out);
        out.hours = visitHours341();
        out.week = (week276().lines || []).some(l => l.key === 'visit341' && Math.round(l.hours) === 20);
        out.money = __money(5);
        out.bad = __bad(); return out;
      });
      check(r.btn && /неделя через неделю/i.test(r.btn) && /согласится/i.test(r.btn), '4. кнопка «График · неделя через неделю» в «Дети и алименты»', [r.btn, r.labels]);
      check(r.sched === 'half498' && r.hours === 20 && r.week, '4. «неделя через неделю»: 20 ч в неделе', r);
      check(r.before > 0 && Math.abs(r.after - r.before / 2) <= 1, '4. алименты вдвое меньше (' + r.before + ' → ' + r.after + ')', r);
      check(near(r.money?.F, r.money?.fact), '4. прогноз = факт', r.money);
      check(r.bad && !r.bad.length && !errors.length, '4. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 5. Предупреждение о переезде ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      await ev(pg, EX);
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P);
        finish27581(P.id, P.id, 'deal'); __close();
        __month();
        P.agency55.plan = { id: 'npc-plan-t498', kind: 'home', started: s.clock.ticks, due: s.clock.ticks + 3, progress: 0, status: 'active', roll: .5, home: P.country };
        P.agency55.nextReview = s.clock.ticks + 99;
        __month(true);
        out.queued = s.pending.some(q => q.type === 'cust498' && q.k === 'pre' && q.n === P.id);
        out.item = decisionItems24().some(i => i.ref?.kind === 'cust498' && i.ref.id === 'pre|' + P.id);
        s.pending = s.pending.filter(q => q.type === 'cust498'); resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.labels = __labels();
        __close();
        s.cust498.pre[P.id].kids = 1;
        P.agency55.plan = null; P.city18 = __otherCity(); P.lastMove = { initiator: 'self', to: P.city18, year: s.year };
        __month(); __month();
        const c = s.div27581.c[P.id];
        out.after = [c.w, !s.cust446?.out?.[P.id], childLocal55(s.people.find(p => p.id === ids.a))];
        out.bad = __bad(); return out;
      });
      check(r.item && /Скоро переезд/.test(r.title), '5. окно «Скоро переезд · Имя» до переезда', r);
      check(r.labels && r.labels.some(l => /Попросить не уезжать/.test(l)) && r.labels.some(l => /оставить детей у вас/.test(l)), '5. варианты: не уезжать, оставить детей', r.labels);
      check(r.after && r.after[0] === 'player' && r.after[1] && r.after[2] === true, '5. договорились заранее — после переезда дети с вами', r.after);
      check(r.bad && !r.bad.length && !errors.length, '5. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 6–8 ----------
    if (want(6) || want(7) || want(8)) {
      const { pg, ctx, errors } = await page(browser, {});
      await ev(pg, EX);
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a), b = s.people.find(p => p.id === ids.b);
        const kids = [a, b], m = { from: { cc: s.country, city: residenceCity() }, to: { cc: s.country, city: __otherCity() } };
        const p0 = courtP446('mv', P, kids, m);
        const X = __person('Знакомый', 60, 38, 'f'); X.agency55 ??= {}; X.agency55.partner = null; P.agency55.partner = X.id;
        const p1 = courtP446('mv', P, kids, m);
        out.court = [p0, p1];
        // 7. ваш новый партнёр живёт с вами
        const Y = __person('Партнер', 70, 37, 'm'); Y.cohabit = true; Y.married = false;
        out.cur = currentPartner()?.id === Y.id;
        s.cust498 = s.cust498 || null; __month();
        s.pending = [{ type: 'cust498', k: 'st', s: 'rule', n: b.id, x: Y.id, t: s.clock.ticks }];
        resolvePending();
        out.stTitle = document.querySelector('#modal h2')?.innerText || '';
        const yS = Y.inner.strain;
        __click(/^Встать на сторону ребёнка/); __close();
        out.yStrain = Y.inner.strain - yS;
        out.stRec = !!s.log.find(e => /Ты мне не указ/.test(e.title));
        // 8. уход «сам»
        const M = __person('Мать', 70, 72, 'f'); M.aging58 = { need: 12, care: { mode: 'self', hours: 12 } };
        const self = typeof elderSelfHours58 === 'function' ? elderSelfHours58() : 0;
        out.self = self;
        const f0 = []; for (let i = 0; i < 4; i++) { s.clock.fatigue = 10; s.cust498.care = s.cust498.care || { n: 0 }; careMonth498(); f0.push(s.clock.fatigue); }
        out.fat = f0; out.careRec = !!s.log.find(e => /^Уход отнимает силы · /.test(e.title));
        out.bad = __bad(); return out;
      });
      check(r.court && r.court[1] < r.court[0], '6. суд: у второго родителя новая семья — ваш шанс меняется', r.court);
      check(r.cur && /Ты мне не указ/.test(r.stTitle) && r.yStrain > 0 && r.stRec, '7. сцена «Ты мне не указ»: напряжение партнёра, запись', r);
      check(r.self >= 10 ? r.fat[3] > 10 && r.careRec : true, '8. уход «сам» от 10 ч три месяца — усталость и запись', r);
      check(r.bad && !r.bad.length && !errors.length, '6–8. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 9. Проверка 498 ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, {});
      await ev(pg, EX);
      const r = await ev(pg, () => {
        const out = {};
        window.__fix478On = 1;
        // 9а. Подросток снова уходит ко второму родителю — прежний график «неделя через неделю» сам не включается.
        {
          const { P, k } = __teen('P', 15); finish27581(P.id, P.id, 'deal'); __close();
          const cs = s.div27581.c[P.id];
          cs.sch341 = 'half498'; cs.t341 = s.clock.ticks;
          applyBack498(k, P); applyGo498(k, P);
          out.go = [cs.sch341, cs.w, visitHours341(), Math.round(fin341(div341Cfg.sched.hol.h))];
          const full = Math.round(alimCase27581(P.id, cs).out);
          cs.sch341 = 'hol'; const hol = Math.round(alimCase27581(P.id, cs).out);
          out.alim = [full, hol];
          // окно «Хочу жить к папе» без дела 275.81: открыли и закрыли — s.div27581 не заводится
          delete s.div27581; s.people = s.people.filter(p => p.id !== k.id && p.id !== P.id);
        }
        {
          const { P, k } = __teen('player', 15); delete s.div27581;
          out.noCase = !!teenCase498(k, 'go');
          s.pending = [{ type: 'cust498', k: 'go', n: k.id, pid: P.id, t: s.clock.ticks, why: 'none' }];
          resolvePending(); out.noCaseTitle = document.querySelector('#modal h2')?.innerText || ''; __close();
          out.noCaseDiv = s.div27581 === undefined;
          s.people = s.people.filter(p => p.id !== k.id && p.id !== P.id);
        }
        // 9б. «Неделя через неделю»: отказ — пауза; переезд — режим снимается и сам не возвращается.
        {
          const { P, k } = __teen('P', 10); finish27581(P.id, P.id, 'deal'); __close();
          const cs = s.div27581.c[P.id];
          s.cash = c().cost * 6; s.clock.fatigue = 10; s.workHours = 30;
          chooseHalf498(P.id, false); __close();
          kidsMenu341(P.id); const b = __btn(/неделя через неделю/); out.pause = b ? [b.disabled, b.textContent + ' | ' + (b.title || '') + ' | ' + __modal()] : null; __close();
          retry436.clear('half498', P.id);
          chooseHalf498(P.id, true); __close();
          out.half = [cs.sch341, visitHours341()];
          const here = P.city18; P.city18 = __otherCity(); k.city18 = P.city18;
          __month();
          out.off = [cs.sch341, visitHours341(), !!s.log.find(e => /^Неделя через неделю · /.test(e.title) && /разных городах/.test(e.text))];
          P.city18 = here; k.city18 = here; __month();
          out.back = [cs.sch341, visitHours341()];
          s.people = s.people.filter(p => p.id !== k.id && p.id !== P.id); delete s.div27581;
        }
        // 9в. Суд видит именно нынешнего вашего партнёра, а не прошлых.
        {
          const ids = __ex('player'), P = s.people.find(p => p.id === ids.P), kids = [ids.a, ids.b].map(id => s.people.find(p => p.id === id));
          const Y = __person('Партнер', 70, 37, 'm'); Y.cohabit = true; Y.married = false;
          s.cust498 = s.cust498 || { v: 498, ask: {}, pre: {}, pt: {}, sc: {}, care: { n: 0 } };
          s.cust498.sc[kids[1].id] = { 'old-partner': { rule: 1, bad: 1 } };
          out.court1 = courtAdj498(P, kids).why;
          s.cust498.sc[kids[1].id][Y.id] = { rule: 1, bad: 1 };
          out.court2 = courtAdj498(P, kids).why;
          Y.cohabit = false; Y.role = 'Знакомый';
        }
        // 9г. Уход «сам»: неделя не сходится — усталость считает 276, без второго счёта.
        {
          const M = __person('Мать', 70, 72, 'f'); M.aging58 = { need: 12, care: { mode: 'self', hours: 12 } };
          const eh = window.elderSelfHours58; window.elderSelfHours58 = () => 12; out.self = elderSelfHours58();
          const st = timeState276(), keep = st.month;
          s.cust498.care = { n: 5, rec: s.clock.ticks };
          st.month = { ...(keep || {}), tick: s.clock.ticks, short: true }; s.clock.fatigue = 10; careMonth498(); const a = s.clock.fatigue;
          st.month = { ...(keep || {}), tick: s.clock.ticks, short: false }; s.clock.fatigue = 10; careMonth498(); const b = s.clock.fatigue;
          st.month = keep; window.elderSelfHours58 = eh; out.care = [a, b];
          s.people = s.people.filter(p => p.id !== M.id);
        }
        // 9д. Договорились, что дети останутся, а переезд не случился — договорённость снимается и на другой переезд не идёт.
        {
          const ids = __ex('player'), P = s.people.find(p => p.id === ids.P);
          finish27581(P.id, P.id, 'deal'); __close(); __month();
          s.cust498.pre[P.id] = { plan: 'npc-plan-gone498', t: s.clock.ticks, kids: 1, ans: 1 };
          P.agency55.plan = null;
          __month();
          out.preGone = !s.cust498.pre[P.id];
          P.city18 = __otherCity(); P.lastMove = { initiator: 'self', to: P.city18, year: s.year };
          __month();
          out.preAfter = [s.div27581.c[P.id].w === P.id, !!s.cust446?.out?.[P.id]];
        }
        // 9е. 478: семейные окна ждут окна 498, ключ записей 498 — весь заголовок.
        {
          s.pending = [{ type: 'cust498', k: 'go', n: 'x', t: s.clock.ticks }];
          out.fam = [cfg478.fam.test('cust498'), busy298(), busyRe446().test('cust498'), cfg478.key.includes('cust498a') && cfg478.key.includes('cust498o')];
          s.pending = []; out.famNone = busy298();
        }
        out.bad = __bad(); return out;
      });
      if (r && r.error) console.log('9. ошибка: ' + r.error);
      check(r.go && r.go[0] === 'hol' && r.go[2] === r.go[3], '9. подросток снова у второго родителя — график «каникулы», а не прежний «неделя через неделю»', r.go);
      check(r.alim && r.alim[0] === r.alim[1] && r.alim[0] > 0, '9. и алименты полные, без половины', r.alim);
      check(r.noCase && /Хочу жить к папе/i.test(r.noCaseTitle) && r.noCaseDiv, '9. окно без дела 275.81 не заводит s.div27581', [r.noCase, r.noCaseTitle, r.noCaseDiv]);
      check(r.pause && r.pause[0] === true && /Снова можно/i.test(r.pause[1]), '9. «неделя через неделю»: после отказа — «Снова можно с …»', r.pause);
      check(r.half && r.half[0] === 'half498' && r.half[1] === 20, '9. согласие — 20 ч в неделе', r.half);
      check(r.off && r.off[0] === 'hol' && r.off[1] < 20 && r.off[2], '9. переезд в другой город — режим снят, запись', r.off);
      check(r.back && r.back[0] === 'hol' && r.back[1] < 20, '9. вернулись в один город — 20 ч сами не включаются', r.back);
      check(Array.isArray(r.court1) && r.court1.includes('mateHero') && !r.court1.includes('mateHeroBad') && r.court2.includes('mateHeroBad'), '9. суд: «не ладит с партнёром» — только с нынешним', [r.court1, r.court2]);
      check(r.self >= 10 && r.care && r.care[0] === 10 && r.care[1] > 10, '9. уход «сам»: неделя не сходится — без второй усталости', [r.self, r.care]);
      check(r.preGone && r.preAfter && r.preAfter[0] && r.preAfter[1], '9. переезд не случился — договорённость снята, следующий переезд — обычное окно 446', [r.preGone, r.preAfter]);
      check(r.fam && r.fam.every(Boolean) && r.famNone === false, '9. окно 498 — в cfg478.fam (busy298, busyRe446), ключ записей — весь заголовок', [r.fam, r.famNone]);
      check(r.bad && !r.bad.length && !errors.length, '9. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
