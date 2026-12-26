// Проверки сборки 549 «Страны и языки II» (lands549-data.js, lands549.js, lands549-win.js).
//   node tools/verify549_lands.js            — с индексом цен 294
//   INF=off node tools/verify549_lands.js    — без индекса
//   BASE=1 — index.html без lands549*.js: проверки нового поведения падают.
// 0. Подключение, офлайн, кэш, тексты. 1. Флаг выключен — s побайтово как без файлов.
// 2. ОАЭ: корпоративный налог 9% с выплат из дела сверх порога — прогноз = день рождения; в других странах налог прежний.
// 3. «Работодатель просит вернуться» (работа уехала с вами, 336): окно, шанс на кнопке = исход, пункт «Ожидают ответа».
// 4. Не вернулись к сроку — работа кончается (запись, поиск 305, пособие 283), прогноз = факт через срок.
// 5. Вернулись к сроку — работа осталась, формат — офис или гибрид. 6. Отрисовка и прогноз не пишут в s и не тратят Math.random.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="lands549(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'ru', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['lands549', 'remote336'], index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__auto325Lvl = flags.includes('char382') ? 'some' : undefined; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}


const EXTRA = () => {
  // Удалённая работа немецкого работодателя, переехали в Испанию прежним путём 336.
  window.__abroad = () => {
    __adult({ age: 30 }); s.job.professionId = 'developer'; s.job.title = profession16('developer')?.title || 'Разработчик'; s.job.employer = 'Тестовая «Ника»';
    s.job.workplace = { country: s.country, city: residenceCity() }; s.job.format = 'remote'; s.job.tenure = 3;
    const co = company18(); co.months = 30; co.performance = 60; co.manager = 60;
    z336(); const t = s.clock.ticks; (s.remote336.abs ??= {}).es = { cc: 'es', t, until: t + 12, mul: geoMul336('es'), key: jobKey336() };
    s.cash = c().cost * 6;
    queueMove68('nomad336', 'es~0', 'room');
    const task = s.clock.tasks.find(t => t.kind === 'pathMove'); if (task) { finishMove16(task); task.state = 'completed'; }
    __close(); s.cash = c().cost * 4;
    return { cc: s.country, job: !!s.job, emp: s.job ? emp336(s.job) : null };
  };
  // Окно «Работодатель просит вернуться» сразу: шанс в месяц — 1.
  window.__rto = () => { cfg549.rto.k = 1000; cfg549.rto.max = 1; const z = z549(); z.t0 = s.clock.ticks - 1; z.mt = null; s.job.remote336.t = s.clock.ticks - 30; month549(); };
};
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без lands549*.js' : 'код: lands549.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check'), order = ORD.scripts(INDEX0);
      const d = order.indexOf('lands549-data.js'), j = order.indexOf('lands549.js'), w = order.indexOf('lands549-win.js'), f = order.indexOf('fixes27590-data.js');
      check(BASE || d >= 0 && j === d + 1 && j < f && ORD.tail(order, j, f), '0. lands549-data.js и lands549.js — перед fixes27590*.js', order.slice(j - 2, j + 3));
      check(BASE || w > 0 && w < order.indexOf('gate277b.js'), '0. lands549-win.js — до gate277b.js');
      check(ORD.major('lands549.js') === 549, '0. order_check: LATE.lands549 = 549');
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['lands549-data.js', 'lands549.js', 'lands549-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === JSON.stringify(off.slice().sort()), '0. offline-assets.json: файлы есть, порядок');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 420), '0. кэш 317.420 и новее');
      check(BASE || require('./lib/ver454').fv(INDEX0, 'lands549.js', 549), '0. ?v=549');
      check(/lands549-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit: lands549-data.js в LIVE_DATA и MARKUP_FILES');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'lands549.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['remote336'], index, country: 'de' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          const a = __abroad();
          for (let i = 0; i < 14; i++) __month();
          let w = ''; try { w = JSON.stringify(at27514(1, lines27514)) + '|' + JSON.stringify(forecast27514(3).map(f => Math.round(f.cash))); } catch (e) { w = 'ERR ' + e.message; }
          return { a, snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), w };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.w === b.r.w && a.r.a.cc === 'es', '1. флаг выключен: s, строки и прогноз — как без lands549*.js', a.r.error || b.r.error || { a: a.r.a, w: [a.r.w, b.r.w] });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    // ---------- 2. ОАЭ: корпоративный налог ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ae' });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __adult({ age: 30 }); if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        s.year = Math.max(s.year, 2025); s.birthMonth = (s.clock.month + 2) % 12;
        const t = tax266(); t.business = 1200000; t.creative = 50000; t.rent = 0;
        s.cash = 2e6;
        const exp = typeof corpBase549 === 'function' ? Math.round(corpBase549(t) * .09) : null;
        const F = forecast27514(4), notes = F.map(f => (f.notes || []).join(','));
        let rec = null, got = null;
        for (let i = 0; i < 4 && !rec; i++) { const before = s.log.length; __month(); rec = s.log.find(e => /Корпоративный налог/.test(e.text || '')); }
        const m = rec ? (rec.text.match(/Налог за год[^\d]*([\d\s\u00a0]+)/) || rec.text.match(/—\s*([\d\s\u00a0]+)[^\d]*$/)) : null;
        const fcTax = notes.join('|').match(/налог за год ([\d\s\u00a0]+)/);
        return { exp, notes, rec: rec ? rec.text : null, fcTax: fcTax ? +fcTax[1].replace(/\D/g, '') : null, thr: typeof corpThr549 === 'function' ? corpThr549() : null, bus: tax266().business };
      });
      note('2. ' + JSON.stringify(r));
      check(!r.error && r.exp > 0 && r.rec && /Корпоративный налог 9%/.test(r.rec), '2. ОАЭ: в день рождения — корпоративный налог 9% с выплат из дела сверх порога', r);
      check(!r.error && r.fcTax != null && Math.abs(r.fcTax - r.exp) <= 1, '2. прогноз видит тот же налог (гонорары не облагаются)', { fc: r.fcTax, exp: r.exp });
      check(!r.error && r.rec && new RegExp(String(r.exp).replace(/\B(?=(\d{3})+(?!\d))/g, '[\\s\\u00a0]?')).test(r.rec), '2. сумма в записи — 9% от выплат сверх порога', r.rec);
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
      // 2б. День рождения после января: порог — по индексу цен года дня рождения (прогноз = факт), окно закрытия дела.
      {
        const P = await page(browser, { country: 'ae', seed: 431 }); await P.pg.evaluate(EXTRA);
        const r = await ev(P.pg, () => {
          __adult({ age: 30 }); if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
          s.year = Math.max(s.year, 2026); s.clock.month = 10; s.birthMonth = 1;
          const t = tax266(); t.business = 2000000; t.creative = 0; t.rent = 0; s.cash = 3e6;
          if (typeof corpThr549 !== 'function') return { none: 1 };
          const thr0 = corpThr549(), F = forecast27514(4), notes = F.map(f => (f.notes || []).join(','));
          const fcTax = notes.join('|').match(/налог за год ([\d\s\u00a0]+)/);
          const bus = t.business;
          let rec = null, thr1 = null;
          for (let i = 0; i < 4 && !rec; i++) { if (s.clock.month === 0) thr1 = corpThr549(); __month(); rec = s.log.find(e => /Корпоративный налог/.test(e.text || '')); }
          const m = rec ? (rec.text.match(/Налог за год[^\d]*?([\d][\d\s\u00a0]*)/) || rec.text.match(/Налог \d+% с дохода[^:]*:\s*([\d][\d\s\u00a0]*)/)) : null;
          // окно закрытия: 9% с прибыли сверх вложенного и порога
          let qt = null; try { const b = { cash: 500000, country: 'ae', capital27512: 0 }; tax266().business = 2000000; tax266().free330 = 0; qt = closeQuote330(b).tax; } catch (e) { qt = 'ERR ' + e.message; }
          return { thr0, thr1, bus, fcTax: fcTax ? +fcTax[1].replace(/\D/g, '') : null, fact: m ? +m[1].replace(/\D/g, '') : null, rec: rec?.text, qt };
        });
        note('2б. ' + JSON.stringify(r).slice(0, 600));
        check(BASE || (!r.error && !r.none && r.fcTax != null && r.fcTax === r.fact), '2б. день рождения после января: налог в прогнозе = в день рождения', r);
        check(BASE || (!r.error && !r.none && r.qt > 0 && Math.abs(r.qt - 500000 * .09) < 2), '2б. «Закрыть дело?» в ОАЭ — корпоративный налог с прибыли сверх порога', r.qt);
        await P.ctx.close();
      }
      // Другие страны и до 2024 года — как без 549.
      const run = async index => {
        const { pg, ctx } = await page(browser, { country: 'ru', index });
        const r = await ev(pg, () => { __adult({ age: 30 }); const t = tax266(); t.business = 1200000; t.creative = 50000; return JSON.stringify(forecast27514(12).map(f => [Math.round(f.cash), (f.notes || []).join(',')])); });
        await ctx.close(); return r;
      };
      const x = await run(INDEX0), y = await run(NOFILES);
      check(typeof x === 'string' && x === y, '2. в России налог и прогноз прежние', [x, y].map(v => String(typeof v === 'string' ? v : JSON.stringify(v)).slice(0, 300)));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    await pg.evaluate(EXTRA);

    // ---------- 3. Окно и шанс ----------
    {
      const r = await ev(pg, () => {
        const a = __abroad(); if (!a.job || a.cc !== 'es') return { setup: a };
        if (typeof month549 !== 'function') return { none: 1 };
        __rto();
        const R = s.lands549.rto, q = s.pending.find(q => q.type === 'rto549');
        const rec = s.log.find(e => e.title === 'Работодатель просит вернуться');
        const items = decisionItems24().filter(i => i.ref?.kind === 'lands549').map(i => i.title + ' | ' + i.note);
        resolvePending();
        const labels = __labels(), text = __modal();
        const p = odds549(), exp = h2752('549|keep|' + R.n + '|' + R.t) < p;
        const stop = __rand(); __click(/^Попросить работать отсюда/); const n = stop();
        return { R: { until: R.until, emp: R.emp, cc: R.cc, done: R.done, target: R.target }, q: !!q, rec: rec?.text, items, labels, text, p, exp, n, done: s.lands549.rto.done, last: s.log[0]?.title };
      });
      note('3. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && !r.none && !r.setup && r.q && r.R.emp === 'de' && r.R.cc === 'es', '3. окно «Работодатель просит вернуться» в очереди: работодатель в Германии, вы — в Испании', r);
      check(!r.error && /Германию до конца/.test(r.rec || '') && !/до до/.test((r.rec || '') + (r.items || []).join('') + (r.text || '')), '3. запись о просьбе, сроки без «до до»', r.rec);
      check(!r.error && (r.items || []).length === 1, '3. пункт «Ожидают ответа» до срока', r.items);
      check(!r.error && (r.labels || []).some(l => /^Вернуться · Германия/.test(l)) && (r.labels || []).some(l => /^Попросить работать отсюда/.test(l)) && /согласится — \d+%/.test(r.text || '') && /Руководитель пишет|Согласие работать/.test(r.text || ''), '3. текст на виду; кнопки: вернуться, попросить (шанс на кнопке), искать здесь', r.labels);
      check(!r.error && (r.exp ? r.done === 'keep' : !r.done) && r.n === 0, '3. ответ руководителя = h2752 < шанса, Math.random не тратится', r);
    }

    // ---------- 4. Не вернулись — работа кончается, прогноз = факт ----------
    {
      const r = await ev(pg, () => {
        if (typeof month549 !== 'function') return { none: 1 };
        s.lands549.rto = null; s.lands549.last = null; __rto(); __close();
        const R = s.lands549.rto, T0 = s.clock.ticks; s.cash = c().cost * 4;
        if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        const F = forecast27514(5), notes = F.map(f => (f.notes || []).join(',')), fact = [], jobs = [], rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 5; k++) { __month(); fact.push(s.cash); jobs.push(!!s.job); } } finally { Math.random = rand; }
        const emp = path16().experience.employment.at(-1) || {};
        let loss = null; try { loss = lossReason283(T0); } catch (e) { loss = 'ERR'; }
        return { until: R.until, T0, F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), notes, jobs, emp: { reason: emp.reason, type: emp.type }, rec: s.log.find(e => e.title === 'Договор закончился')?.text, loss, why: whyWork415(emp), bad: __bad() };
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('4. ' + JSON.stringify({ until: r.until, T0: r.T0, jobs: r.jobs, diffs, notes: r.notes, loss: r.loss, why: r.why }));
      check(!r.error && !r.none && r.until === r.T0 + 3 && (r.jobs || []).slice(0, 3).every(Boolean) && (r.jobs || []).slice(3).every(x => !x), '4. работа кончается в начале месяца после срока', r.jobs);
      check(!r.error && r.emp?.reason === 'rto549' && r.emp.type === 'redundancy' && r.rec && r.why && r.loss === 'fired', '4. запись в истории работ, «Договор закончился», пособие — как при увольнении', r);
      check(!r.error && (r.notes || []).some(n => /конец работы/.test(n)), '4. прогноз: пометка о конце работы', r.notes);
      check(!r.error && diffs.length === 5 && diffs.every(d => Math.abs(d) <= 2), '4. прогноз = факт пять месяцев через срок (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && !(r.bad || []).length, '4. без NaN', r.bad);
    }

    // ---------- 5. Вернулись — работа осталась (своя жизнь) ----------
    {
      const P = await page(browser, { country: 'de', seed: 551 }); await P.pg.evaluate(EXTRA);
      const r = await ev(P.pg, () => {
        if (typeof month549 !== 'function') return { none: 1 };
        __abroad(); if (typeof z549 !== 'function') return { none: 1 }; z549().rto = null; z549().last = null; __rto(); __close();
        s.cash = c().cost * 8;
        // обратно в Германию: согласие 336 ведёт любой путь переезда, в страну работодателя — всегда
        let moved = false;
        try { if (typeof relocateWithFamily === 'function') { relocateWithFamily('de', null, 0); moved = true; } } catch (e) { moved = 'ERR ' + e.message; }
        const cc = s.country, job = !!s.job;
        __month();
        return { moved, cc, job, job2: !!s.job, fmt: s.job?.format, done: s.lands549.rto?.done, rec: s.log.find(e => e.title === 'Снова рядом с офисом')?.text };
      });
      note('5. ' + JSON.stringify(r));
      check(!r.error && !r.none && r.cc === 'de' && r.job2 && r.done === 'back' && ['near', 'hybrid'].includes(r.fmt), '5. вернулись — работа осталась, формат — офис или гибрид', r);
      check(!P.errors.length, '5. ошибок страницы нет', P.errors.slice(0, 3));
      await P.ctx.close();
    }

    // ---------- 6. Отрисовка и прогноз (своя жизнь) ----------
    {
      const P = await page(browser, { country: 'de', seed: 552 }); await P.pg.evaluate(EXTRA);
      const r = await ev(P.pg, () => {
        __abroad(); if (typeof z549 !== 'function') return { none: 1 }; z549().rto = null; z549().last = null; __rto(); __close();
        render(); const a = SNAP(), stop = __rand();
        try { render(); monthlyBudget(); forecast27514(6); decisionItems24(); } finally { var n = stop(); }
        render(); const b = SNAP();
        return { same: a === b, diff: a === b ? null : __diff(a, b), n };
      });
      check(!r.error && r.same && r.n === 0, '6. отрисовка, прогноз и пункты не пишут в s и не тратят Math.random', r);
      await P.ctx.close();
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
