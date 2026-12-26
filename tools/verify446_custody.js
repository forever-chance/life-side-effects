// Проверки сборки 446 «Опека» (custody446-data.js, custody446.js, custody446-win.js).
//   node tools/verify446_custody.js            — с индексом цен 294
//   INF=off node tools/verify446_custody.js    — без индекса
//   BASE=1 — index.html без файлов 446: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Без window.__custody446On — s побайтово как без файлов 446 (переезд с детьми, второй родитель переезжает, 12 мес.).
//  2. Вы переезжаете — дети живут с вами, второй родитель в стране: дети остаются у него, дело 275.81 «у второго
//     родителя», пункт и окно; алименты — прогноз = факт.
//  3. «Спросить согласия»: число на кнопке = исход; да — дети к вам, дело как было; нет — кнопка серая.
//  4. Суд: цена = списание, исход — бросок при подаче; прогноз = факт через решение суда (в вашу пользу и нет).
//  5. «Пусть живут у второго родителя» и без ответа — дети остаются.
//  6. Второй родитель переезжает: дети не едут сами; «Отпустить», «Не давать согласия» (число = исход), суд — прогноз = факт.
//  7. Отчим и мачеха: подпись kinLabel2757, строка карточки ребёнка, запись; сцена ребёнка.
//  9. Переезд за границу с долгом в деле, потом согласие: долги — по одному курсу (fxCases96 275.96).
// 10. Второй родитель переезжает, а вы в другой стране — окна нет, дети едут за ним; сумма в окне = списание (минимум 341).
//  8. Не трогает: партнёр — второй родитель; дети у второго родителя по делу; переезд за границу — страна и школа детей.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="custody446(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'es', seed = 446, gender = 'f', on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__custody446On = 1; }, on);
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
    const order = ORD.scripts(INDEX0), f4 = order.indexOf('fame444.js'), d = order.indexOf('custody446-data.js'), j = order.indexOf('custody446.js'), w = order.indexOf('custody446-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f4 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. custody446-data.js и custody446.js — после fame444.js, перед fixes27590*.js', order.slice(f4, f90 + 1));
    check(BASE || w > 0 && w < g, '0. custody446-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['custody446.js', 'custody446-data.js', 'custody446-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 305, '0. кэш life-offline-317.305 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 446 && +b414[3] === cache, '0. build414 — сборка 446 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /pendingClass277\.cust446='answer'/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(30[5-9]|3[1-9]\d|[4-9]\d\d)/.test(INDEX0), '0. director277-data.js: окно cust446, ?v=317.305 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'custody446-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'custody446-data\.js'/.test(TA), '0. custody446-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /custody446:\s*446/.test(D('tools/order_check.js')), '0. order_check: LATE.custody446');
    const src = BASE ? '' : ['custody446.js', 'custody446-data.js', 'custody446-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src.replace(/const keep=Math\.random;[^\n]*\n[^\n]*\n[^\n]*/g, '')) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    check(BASE || /(Текущая сборка —|до неё) 446/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Опека с 446/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-446.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/custody/texts-446.md')), '0. CLAUDE.md, CHANGES-446.txt, копия текстов');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 446' : 'код: файлы 446') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — как без файлов ----------
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = () => {
        const ids = __ex('player');
        for (let i = 0; i < 3; i++) __month();
        try { moveHome('rent', __otherCity(), 'center'); } catch (e) {} __close();
        for (let i = 0; i < 4; i++) __month();
        const ids2 = __ex('player');
        finish27581(ids2.P, ids2.P, 'deal');
        const P = s.people.find(p => p.id === ids2.P); __month(); P.city18 = __otherCity();
        for (let i = 0; i < 5; i++) __month();
        try { render(); forecast27514(6); kinLabel2757(P); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__custody446On — s побайтово как без файлов 446', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Вы переезжаете ----------
    if (want(2) || want(3) || want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a);
        const city0 = residenceCity(), to = __otherCity();
        out.before = [childLocal55(a), with27581(a)?.id || null];
        moveHome('rent', to, 'center');
        out.city = residenceCity() === to;
        out.kidsCity = [a.city18, a.country === s.country];
        out.with = with27581(a)?.id === P.id;
        const c = s.div27581.c[P.id]; out.case = [c.st, c.w, c.how];
        out.mv = !!s.cust446?.mv?.[P.id];
        out.queue = s.pending.some(q => q.type === 'cust446' && q.k === 'mv' && q.n === P.id);
        out.item = decisionItems24().some(i => i.ref?.kind === 'cust446' && i.ref.id === 'mv|' + P.id);
        out.rec = s.log.find(e => e.title === 'Переезд с детьми · ' + P.name)?.text || '';
        out.local = childLocal55(a);
        __close();
        out.alimLine = lines27514().out.some(l => String(l.id).startsWith('alim27581:'));
        out.money = __money(4);
        out.city0 = city0; out.P = P.id;
        out.bad = __bad();
        return out;
      });
      check(r.before && r.before[0] === true && r.before[1] === null, '2. до переезда дети живут с вами', r.before);
      check(r.city && r.with && r.case && r.case[1] === r.P && r.case[2] === 'move446' && r.local === false, '2. после переезда дети остаются у второго родителя (дело 275.81 «у второго родителя», move446)', r);
      check(r.mv && r.queue && r.item, '2. пункт «Переезд с детьми» и окно в очереди', r);
      check(/остаются у папы/.test(r.rec), '2. запись «Переезд с детьми · Имя»', r.rec);
      check(r.alimLine && near(r.money?.F, r.money?.fact), '2. алименты — строка «Финансов», прогноз = факт', r.money);
      check(r.bad && r.bad.length === 0 && errors.length === 0, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 3. Спросить согласия ----------
    if (want(3)) {
      const res = [];
      for (const seed of [446, 447, 448, 449]) {
        const { pg, ctx, errors } = await page(browser, { seed });
        const r = await ev(pg, () => {
          const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a);
          P.inner.trust = 55 + (s.clock.ticks % 3) * 10;
          moveHome('rent', __otherCity(), 'center'); __close();
          const m = s.cust446.mv[P.id], key = '446|ask|' + P.id + '|' + m.t + '|0', p = askP446(P, m), ok = chance436(key, p).ok;
          mvMenu446(P.id);
          const btn = __btn(/^Спросить согласия/);
          out.hint = btn ? btn.innerText : '';
          out.pct = chance436(key, p).n; out.ok = ok;
          __click(/^Спросить согласия/);
          out.joined = !s.cust446.mv[P.id] && childLocal55(a) && s.div27581.c[P.id]?.w === 'player';
          out.refused = !!s.cust446.mv[P.id]?.no;
          if (out.refused) { const b2 = __btn(/^Спросить согласия/); out.gray = !!b2 && (b2.disabled || b2.getAttribute('aria-disabled') === 'true'); }
          __close();
          out.bad = __bad(); return out;
        });
        res.push({ seed, ...r, errors: errors.length });
        await ctx.close();
      }
      check(res.every(r => r.hint && r.hint.includes(r.pct + '%')), '3. на кнопке — «согласится — N%»', res.map(r => r.hint));
      check(res.every(r => r.ok ? r.joined : r.refused), '3. исход = бросок числа на кнопке', res);
      check(res.filter(r => r.refused).every(r => r.gray), '3. после отказа «Спросить согласия» — серая', res);
      check(res.every(r => r.bad && !r.bad.length && !r.errors), '3. без NaN и ошибок', res);
    }

    // ---------- 4. Суд: прогноз = факт через решение ----------
    if (want(4)) {
      for (const force of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { seed: 450 });
        const r = await ev(pg, force => {
          const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a);
          moveHome('rent', __otherCity(), 'center'); __close();
          s.cash = c().cost * 6;
          mvMenu446(P.id);
          const btn = __btn(/^Решить через суд/); out.label = btn ? (optLabel273?.(btn) || btn.innerText) : '';
          const fee = courtFee446(), c0 = s.cash;
          __click(/^Решить через суд/); __close();
          out.fee = Math.round(c0 - s.cash) === Math.round(fee) && out.label.includes(money(fee).replace(/\s/g, ' ').split(' ')[0]);
          const m = s.cust446.mv[P.id]; out.court = !!m?.court;
          if (m?.court) { out.okRoll = m.court.ok === chance436('446|court|mv|' + P.id + '|' + m.court.t, m.court.p).ok; m.court.ok = force; m.court.due = s.clock.ticks + 3; }
          out.item = decisionItems24().some(i => i.ref?.kind === 'cust446');
          out.money = __money(6);
          out.after = [!!s.cust446.mv[P.id], s.div27581.c[P.id]?.w || null, childLocal55(a)];
          out.rec = s.log.find(e => e.title === 'Решение суда о переезде · ' + P.name)?.text || '';
          out.P = P.id; out.bad = __bad(); return out;
        }, force);
        check(r.court && r.fee && r.okRoll, '4. суд (' + (force ? 'в вашу пользу' : 'не в вашу') + '): цена на кнопке = списание, исход — бросок при подаче', r);
        check(!r.item, '4. пока идёт суд — пункта «Ожидают ответа» нет', r);
        check(near(r.money?.F, r.money?.fact), '4. прогноз = факт через решение суда (' + (force ? 'дети переезжают к вам' : 'остаются') + ')', r.money);
        check(force ? r.after[0] === false && r.after[1] === 'player' && r.after[2] === true : r.after[0] === false && r.after[1] === r.P && r.after[2] === false, '4. после решения: дело и место детей', r.after);
        check(/Суд/.test(r.rec), '4. запись «Решение суда о переезде»', r.rec);
        check(r.bad && !r.bad.length && !errors.length, '4. без NaN и ошибок', [r.bad, errors]);
        await ctx.close();
      }
    }

    // ---------- 5. Оставить и без ответа ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 451 });
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P);
        moveHome('rent', __otherCity(), 'center'); __close();
        mvMenu446(P.id); __click(/^Пусть дети живут/); __close();
        out.leave = !s.cust446.mv[P.id] && s.div27581.c[P.id].w === P.id && !!s.log.find(e => e.title === 'Дети остаются · ' + P.name);
        const ids2 = __ex('player'), Q = s.people.find(p => p.id === ids2.P);
        moveHome('rent', __otherCity(), 'center'); __close();
        for (let i = 0; i < 4; i++) __month();
        out.late = !s.cust446.mv[Q.id] && s.div27581.c[Q.id].w === Q.id && /так и не было/.test(s.log.find(e => e.title === 'Дети остаются · ' + Q.name)?.text || '');
        return out;
      });
      check(r.leave, '5. «Пусть дети живут у …» — дети остаются, запись', r);
      check(r.late, '5. без ответа за три месяца — дети остаются у второго родителя', r);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 6. Второй родитель переезжает ----------
    if (want(6)) {
      for (const how of ['go', 'refuse', 'court']) {
        const { pg, ctx, errors } = await page(browser, { seed: 452 });
        const r = await ev(pg, how => {
          const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a);
          finish27581(P.id, P.id, 'deal'); __close();
          __month(); __month();
          const from = [a.country, a.city18], to = (cities[s.country] || []).find(c => c !== residenceCity() && c !== a.city18);
          P.city18 = to;
          __month(true);
          out.kidsStay = a.city18 === from[1];
          out.out = !!s.cust446?.out?.[P.id];
          out.queue = s.pending.some(q => q.type === 'cust446' && q.k === 'out') || /Переезд детей/.test(document.querySelector('#modal')?.open ? document.querySelector('#modal h2')?.innerText || '' : '');
          out.item = decisionItems24().some(i => i.ref?.kind === 'cust446' && i.ref.id === 'out|' + P.id);
          __close();
          outMenu446(P.id);
          if (how === 'go') { __click(/^Отпустить/); out.res = [a.city18 === to, s.div27581.c[P.id].w === P.id]; }
          else if (how === 'refuse') {
            const m = s.cust446.out[P.id], p = refuseP446(P, m), ok = chance436('446|refuse|' + P.id + '|' + m.t, p).ok;
            out.hint = __btn(/^Не давать согласия/)?.innerText || ''; out.pct = chance436('446|refuse|' + P.id + '|' + m.t, p).n;
            __click(/^Не давать согласия/);
            out.ok = ok; out.res = [childLocal55(a), s.div27581.c[P.id].w];
          } else {
            s.cash = c().cost * 6; __click(/^Решить через суд/); __close();
            const m = s.cust446.out[P.id]; if (m?.court) { m.court.ok = true; m.court.due = s.clock.ticks + 2; }
            out.money = __money(5);
            out.res = [childLocal55(a), s.div27581.c[P.id].w, lines27514().inc.some(l => l.id === 'alim27581')];
          }
          __close();
          out.bad = __bad(); return out;
        }, how);
        check(r.kidsStay && r.out && r.queue && r.item, '6. ' + how + ': второй родитель переехал — дети ждут вашего ответа, пункт и окно', r);
        if (how === 'go') check(r.res && r.res[0] && r.res[1], '6. «Отпустить детей» — дети уезжают', r.res);
        if (how === 'refuse') check(r.hint.includes(r.pct + '%') && (r.ok ? r.res[0] === true && r.res[1] === 'player' : r.res[0] === false), '6. «Не давать согласия»: число на кнопке = исход', r);
        if (how === 'court') { check(near(r.money?.F, r.money?.fact), '6. суд в вашу пользу: прогноз = факт (алименты от второго родителя)', r.money); check(r.res[0] === true && r.res[1] === 'player' && r.res[2], '6. дети с вами, алименты от второго родителя', r.res); }
        check(r.bad && !r.bad.length && !errors.length, '6. ' + how + ': без NaN и ошибок', [r.bad, errors]);
        await ctx.close();
      }
    }

    // ---------- 7. Отчим и мачеха ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 453 });
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a);
        finish27581(P.id, P.id, 'deal'); __close();
        __month();
        const X = __person('Знакомая', 40, 37, 'f'); X.city18 = P.city18; P.agency55.partner = X.id;
        __month();
        out.rec = s.log.find(e => e.title === 'Мачеха · ' + X.name)?.text || '';
        out.label = kinLabel2757(X);
        out.where = where2731(a);
        // сцена
        s.pending = []; s.cust446.last = -99;
        s.pending.push({ type: 'cust446', k: 'sc', s: 'meet', n: a.id, pid: P.id, x: X.id, t: s.clock.ticks });
        resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.labels = __labels();
        const aff0 = a.inner.affection;
        __click(/^Расспросить/);
        out.aff = a.inner.affection > aff0;
        out.scRec = !!s.log.find(e => e.title === 'Новый взрослый · ' + a.name);
        __close();
        out.bad = __bad(); return out;
      });
      check(/В доме/.test(r.rec) && /мачеха/.test(r.rec), '7. запись «Мачеха · Имя»', r.rec);
      check(r.label === 'Мачеха ваших детей', '7. kinLabel2757 — «Мачеха ваших детей»', r.label);
      check(/мачеха — /.test(r.where || ''), '7. карточка ребёнка: «дома ещё мачеха — Имя»', r.where);
      check(/Новый взрослый/.test(r.title) && r.labels.some(l => /^Позвонить и спросить/.test(l)), '7. сцена «Новый взрослый»: окно и кнопки', r);
      check(r.aff && r.scRec, '7. «Расспросить и поддержать» — тепло ребёнка, запись', r);
      check(r.bad && !r.bad.length && !errors.length, '7. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }


    // ---------- 9. Долги после согласия за границей ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 471 });
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P);
        const c = s.div27581.c[P.id]; c.exOwed = 1000; c.owed = 500; c.oc96 = 'es';
        s.cash = c ? s.cash : s.cash;
        relocateWithFamily('pl', null, 0); __close();
        const c1 = s.div27581.c[P.id];
        out.moved = s.country === 'pl'; out.held = !!s.cust446?.mv?.[P.id];
        out.after = [Math.round(c1.exOwed), Math.round(c1.owed), c1.oc96];
        out.fx = fxRate86('es', 'pl');
        join446(P.id, 'yes');
        fxCases96();
        const c2 = s.div27581.c[P.id];
        out.join = [Math.round(c2.exOwed), Math.round(c2.owed), c2.oc96, c2.w];
        out.bad = __bad(); return out;
      });
      check(r.moved && r.held, '9. переезд за границу — дети ждут согласия', r);
      check(r.after && Math.abs(r.after[0] - 1000 * r.fx) < 2 && r.after[2] === 'pl', '9. после переезда долг пересчитан по курсу один раз', r);
      check(r.join && r.join[0] === r.after[0] && r.join[1] === r.after[1] && r.join[2] === 'pl' && r.join[3] === 'player', '9. после согласия долги и валюта — живого дела, второго пересчёта нет', r);
      check(r.bad && !r.bad.length && !errors.length, '9. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 10. Вы в другой стране; сумма в окне ----------
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 472 });
      const r = await ev(pg, () => {
        const out = {}, ids = __ex('player'), P = s.people.find(p => p.id === ids.P), a = s.people.find(p => p.id === ids.a);
        finish27581(P.id, P.id, 'deal'); __close();
        __month(); s.country = 'fr'; s.housing.country = 'fr'; s.housing.city = cities.fr[0]; __month();
        P.city18 = (cities.es || []).find(x => x !== a.city18); __month(true);
        out.noWin = !s.cust446?.out?.[P.id] && !/Переезд детей/.test(document.querySelector('#modal')?.open ? document.querySelector('#modal h2')?.innerText || '' : '');
        __close(); __month();
        out.follow = a.city18 === P.city18;
        const ids2 = __ex('player'), Q = s.people.find(p => p.id === ids2.P);
        moveHome('rent', __otherCity(), 'center'); __close();
        const line = lines27514().out.find(l => l.id === 'alim27581:' + Q.id);
        mvMenu446(Q.id);
        out.hint = __btn(/^Пусть дети живут/)?.innerText || '';
        out.line = line ? money(line.v) : '';
        __close();
        out.bad = __bad(); return out;
      });
      check(r.noWin && r.follow, '10. вы в другой стране — окна нет, дети едут за вторым родителем', r);
      check(r.line && r.hint.replace(/\s/g, '').includes(r.line.replace(/\s/g, '')), '10. сумма алиментов в окне — та же, что в строке «Финансов»', r);
      check(r.bad && !r.bad.length && !errors.length, '10. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    // ---------- 8. Не трогает ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 454 });
      const r = await ev(pg, () => {
        const out = {};
        __adult();
        const P = __person('Партнер', 70, 38, 'm'); P.cohabit = true; P.married = true; s.housing.occupant = P.id;
        const a = __kid(8, 'f', P);
        moveHome('rent', __otherCity(), 'center'); __close();
        out.partner = !s.cust446?.mv?.[P.id] && a.city18 === residenceCity();
        // дети у второго родителя по делу — с вами не едут, окна нет
        const ids = __ex(null); const Q = s.people.find(p => p.id === ids.P); finish27581(Q.id, Q.id, 'deal'); __close();
        const b = s.people.find(p => p.id === ids.a), cityB = b.city18;
        moveHome('rent', (cities[s.country] || []).find(c => c !== residenceCity() && c !== cityB), 'center'); __close();
        out.theirs = !s.cust446?.mv?.[Q.id] && b.city18 === cityB;
        // за границу: страна и школа детей — как были
        const ids2 = __ex('player'), R = s.people.find(p => p.id === ids2.P), k = s.people.find(p => p.id === ids2.b);
        const cc0 = k.country, sc0 = JSON.stringify(k.school || null);
        familyWithMove270(() => { s.country = 'pt' in countries ? 'pt' : 'fr'; s.housing.city = cities[s.country][0]; k.country = s.country; k.school = { grades: 1 }; });
        out.abroad = [k.country === cc0, JSON.stringify(k.school || null) === sc0, !!s.cust446?.mv?.[R.id]];
        __close();
        out.bad = __bad(); return out;
      });
      check(r.partner, '8. второй родитель — ваш партнёр: дети едут с вами, окна нет', r);
      check(r.theirs, '8. дети живут у второго родителя по делу — окна нет, остаются', r);
      check(r.abroad && r.abroad.every(Boolean), '8. переезд за границу: страна и школа детей — как были, окно есть', r.abroad);
      check(r.bad && !r.bad.length && !errors.length, '8. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
