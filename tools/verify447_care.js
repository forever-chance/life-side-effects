// Проверки сборки 447 «Цена ухода для героя» (care447-data.js, care447.js, care447-win.js).
//   node tools/verify447_care.js            — с индексом цен 294
//   INF=off node tools/verify447_care.js    — без индекса
//   BASE=1 — index.html без care447*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__care447On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="care447(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['care447'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true;  }, flags);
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
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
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
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
const EXTRA = () => {
  window.__bio = (q, parents) => { const b = q.bio27 || {}; q.bio27 = Object.assign({ parents: [], children: [], history: [], education: [], study: null, job: null, skill: 35, ambition: .5, educationWish: .3, childrenWish: 0, last: s.clock.ticks, born: s.clock.ticks - q.age * 12, health: 85 }, b); for (const k of ['parents', 'children', 'history', 'education']) if (!Array.isArray(q.bio27[k])) q.bio27[k] = []; if (parents) q.bio27.parents = parents; q.bio27.health = 85; return q; };
  window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
  // Пожилой герой: возраст, здоровье, без работы, деньги — в месяцах расходов.
  window.__old = (o = {}) => {
    __grow(o.age ?? 85); s.job = null; s.health = o.health ?? 35; s.cash = c().cost * (o.cashK ?? 4);
    try { activateHome(); moveHome(o.home || 'rent', residenceCity(), 'center'); } catch (e) {}
    __close(); s.cash = c().cost * (o.cashK ?? 4); s.health = o.health ?? 35;
    for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Знакомый'; p.cohabit = false; p.married = false; }
    __noAuto();
  };
  window.__mate = () => { const P = __person('Партнер', 80, s.age - 2, s.gender === 'f' ? 'm' : 'f'); P.role = 'Партнер'; P.cohabit = true; P.married = true; __bio(P); P.age = Math.min(80, s.age - 2); return P; };
  window.__child = (o = {}) => {
    const k = __kid(o.age ?? 50, o.gender || 'f'); k.age = o.age ?? 50; k.city18 = o.far ? ((cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity()) : residenceCity();
    __bio(k, ['player']); k.privateCash = o.cash ?? 0; k.inner.trust = o.trust ?? 70; k.inner.strain = 5; k.bond = 75; if (k.bio27) k.bio27.health = 85; return k;
  };
  window.__keepMonth = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); } };
  // Родитель героя с потребностью в помощи и брат или сестра героя.
  window.__parent = (o = {}) => {
    const M = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && /Мать|Отец/.test(p.role));
    M.age = o.age ?? 84; M.bond = 70; if (M.bio27) M.bio27.health = o.health ?? 50; M.city18 = residenceCity(); M.country = s.country; M.privateCash = 0; M.inner.trust = 60; M.inner.strain = 5;
    if (M.aging58) M.aging58.care = null; updateAging58(M); return M;
  };
  window.__sib = (M, o = {}) => {
    const q = __person(o.gender === 'm' ? 'Брат' : 'Сестра', 70, s.age + 2, o.gender || 'f'); q.role = o.gender === 'm' ? 'Брат' : 'Сестра';
    __bio(q, [M.id]); q.city18 = M.city18; q.country = s.country; q.privateCash = o.cash ?? c().cost * 20; q.inner.trust = 60; q.inner.strain = o.strain ?? 5; return q;
  };
};
async function setup(browser, opt = {}) { const r = await page(browser, opt); await r.pg.evaluate(EXTRA); return r; }

(async () => {
  console.log((BASE ? 'BASE: без care447' : 'код: care447') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('care447-data.js') > at('fame444.js') && at('care447.js') > at('care447-data.js') && at('care447.js') < at('fixes27590-data.js'), '0. care447-data.js и care447.js — после fame444, перед fixes27590*.js');
    check(at('care447-win.js') > 0 && at('care447-win.js') < at('gate277b.js'), '0. care447-win.js — до gate277b.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['care447.js', 'care447-data.js', 'care447-win.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 306 && !!bm && +bm[1] >= 447 && !!lm && lm[1] === cm[1], '0. кэш 317.306+ и build414 — 447+ (кэш build414 = кэш воркера)', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    for (const f of ['care447.js', 'care447-win.js']) {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      check(!/Math\.random\(\)/.test(code), '0. ' + f + ' не зовёт Math.random()');
    }
    check(/'care447-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. care447-data.js — в LIVE_DATA text_audit');
    check(/care447: 447/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.care447 = 447');
    check(/fn:'care447'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. записи 447 — строкой в director277-data.js');
    check(/(Текущая сборка —|до неё) 447/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. 447 в верхней строке CLAUDE.md');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4471, flags: [], index });
        const r = await ev(pg, () => { __old({ age: 86, health: 30 }); const M = __parent(); __sib(M); for (let i = 0; i < 14; i++) __month(); const sv = s.savedAt; delete s.savedAt; const out = SNAP(); s.savedAt = sv; return out; });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = await run(INDEX0);
      if (typeof A.r === 'string' && typeof B.r === 'string' && A.r !== B.r) { const a = JSON.parse(A.r), b = JSON.parse(B.r), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); note('1. разница: ' + out.join(' | ')); }
      check(typeof A.r === 'string' && A.r === B.r, '1. без window.__care447On — s побайтово как без файлов 447 (14 мес., пожилой герой и мама с уходом)', typeof A.r === 'string' ? '' : A.r);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors]);
    }
    // ---------- 2. Потребность, слои и окно ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4472 });
      const r = await ev(pg, () => {
        __old({ age: 86, health: 30 }); const out = {};
        out.need = typeof need447 === 'function' ? need447() : null;
        const P = __mate(); const K = __child({ age: 55 });
        const L = layers447(); out.L = { pc: L.pc, kin: L.kin, net: L.net, gross: L.gross };
        // окно на новую ступень
        s.care447 = null; s.pending = []; s.health = 30; __keepMonth();
        out.queued = (s.pending || []).map(q => q.type + ':' + (q.lvl || ''));
        s.health = 30;
        if (s.pending[0]?.type === 'care447') { resolvePending(); out.labels = __labels(); out.modal = __modal().slice(0, 600); }
        __close();
        // смена ребёнка: исход = число на кнопке
        const key = '447|kin|' + K.id + '|0', p = kinOdds447(K), exp = chance436(key, p).ok;
        const ok = askShift447(K); out.shift = { p, exp, ok, kin: JSON.stringify(s.care447.kin) };
        // помощница на дому на оставшиеся часы
        const op = open447(); out.open = op;
        if (op > 0) { setArr447('home', op); out.arr = JSON.stringify(s.care447.a); out.fee = heroPart447(s.care447.a); out.expFee = careHome338({ country: s.country }, op); }
        out.rec = s.log.slice(0, 6).map(e => e.title);
        out.bad = __bad();
        return out;
      });
      note('2. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && r.need >= 5, '2. в 86 лет со здоровьем 30 нужна помощь в быту (5+ ч/нед.)', r);
      check(!r.error && r.L && r.L.pc >= 2 && r.L.net === r.L.gross - r.L.pc - r.L.kin, '2. партнёр, с которым живёте, закрывает часть часов', r.L);
      check(!r.error && (r.queued || []).some(x => /^care447:/.test(x)), '2. на новую ступень потребности — окно «Помощь в быту» в очереди', r.queued);
      check(!r.error && (r.labels || []).some(l => /^Помощница на дому · /.test(l)) && (r.labels || []).some(l => /^Попросить о помощи · /.test(l)) && /Помощь в быту/.test(r.modal || ''), '2. в окне — помощница на дому и просьба к ребёнку', r.labels);
      check(!r.error && r.shift && r.shift.ok === r.shift.exp, '2. просьба о сменах: исход = число на кнопке (chance436)', r.shift);
      check(!r.error && (r.open === 0 || Math.abs(r.fee - r.expFee) < 1e-6), '2. помощница — по цене страны 338 (careHome338) за оставшиеся часы', r);
      check(!r.error && !(r.bad || []).length, '2. без NaN', r.bad);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Прогноз = факт с помощницей и долей ребёнка ----------
    for (const age of [45, 84]) {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4473 + age });
      const r = await ev(pg, ([age]) => {
        if (age < 60) { __adult({ age }); __noAuto(); } else __old({ age, health: 40, cashK: 30 });
        const K = __child({ age: age < 60 ? 22 : 55, far: true, cash: c().cost * 200 });
        __close(); st447(); s.cash = Math.max(s.cash, c().cost * 30);
        setArr447('home', 5); s.care447.a.split = [{ id: K.id, share: .25, t: s.clock.ticks, miss: 0 }];
        __month();
        const F = forecast27514(8), mb = monthlyBudget(), fact = [], kc0 = K.privateCash, line = at27514(1, lines27514);
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 8; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), mb: mb.care447, line: (line.out || []).filter(x => x.id === 'care447').map(x => Math.round(x.v)), paid: s.care447.a.paid, tick: s.clock.ticks, kpaid: Math.round(kc0 - K.privateCash), bad: __bad() };
      }, [age]);
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('3. ' + age + ' лет: ' + JSON.stringify({ line: r.line, mb: r.mb && Math.round(r.mb), part: r.part && Math.round(r.part), kpaid: r.kpaid }));
      check(!r.error && diffs.length === 8 && diffs.every(d => Math.abs(d) <= 2), '3. ' + age + ' лет: прогноз на 8 месяцев = факт с помощницей (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && (r.line || []).length === 1 && r.line[0] > 0 && Math.abs(r.mb - r.line[0]) <= 1, '3. ' + age + ' лет: строка «Помощь по дому» в «Финансах» и monthlyBudget', r);
      check(!r.error && r.paid === r.tick && r.kpaid > 0, '3. ' + age + ' лет: плата прошла, ребёнок платит свою долю из своих денег', r);
      check(!r.error && !(r.bad || []).length, '3. без NaN', r.bad);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Непокрытые часы, нехватка денег, мысль ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4474 });
      const r = await ev(pg, () => {
        __old({ age: 87, health: 30 }); const out = {};
        const c0 = healthCeiling259();
        for (let i = 0; i < 7; i++) { s.health = 30; __month(); }
        out.u = s.care447?.u; out.um = s.care447?.um; out.cut = c0 - healthCeiling259(); out.ceil = [c0, healthCeiling259()];
        out.hard = s.log.filter(e => e.title === 'Тяжело одному').length;
        out.cand = cands447().map(c => c.src);
        const th = cands447().find(c => c.src === 'care447'); out.acts = th ? acts2771({ ...th.make(), src: th.src, key: th.key }).map(o => o.label) : [];
        // мало денег — помощница не приходит
        setArr447('home', 5); s.cash = 0; decide447(); s.health = 30; __month(); s.health = 30; __month();
        out.unpaid = s.log.filter(e => e.title === 'Помощница не пришла').length; out.u2 = s.care447.u; out.paid = s.care447.a.paid; out.t = s.clock.ticks;
        out.bad = __bad();
        return out;
      });
      note('4. ' + JSON.stringify(r).slice(0, 600));
      check(!r.error && r.u >= 2 && r.cut >= 2, '4. непокрытые часы — потолок здоровья ниже', r);
      check(!r.error && r.hard === 1, '4. полгода без помощи — одна запись «Тяжело одному»', r);
      check(!r.error && (r.acts || []).length === 1 && r.acts[0] === 'Помощь в быту', '4. мысль 277.1 с кнопкой «Помощь в быту»', r);
      check(!r.error && r.unpaid === 1 && r.u2 >= 2 && r.paid !== r.t, '4. не хватило денег — помощница не приходит (одна запись), часы снова без помощи', r);
      check(!r.error && !(r.bad || []).length, '4. без NaN', r.bad);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4б. Одно правило «хватит ли»: небогатый пенсионер получает помощницу; настроение — слагаемым ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4479 });
      const r = await ev(pg, () => {
        __old({ age: 86, health: 30 }); st447(); const out = {};
        const h = 5, price = () => careHome338({ country: s.country }, h), need = needCash447(price);
        out.need = Math.round(need); out.price = Math.round(price()); out.monthCost = Math.round(c().cost / 12);
        s.cash = need - 1; out.whyLow = homeWhy447(h);
        s.cash = need + 1; out.whyOk = homeWhy447(h);
        // пенсия покрывает помощницу: к началу каждого месяца на счёте снова «плата + небольшой запас»
        setArr447('home', h); out.ok0 = s.care447.a.ok; out.paid = [];
        for (let i = 0; i < 3; i++) { s.cash = need + 1; decide447(); s.health = 30; __month(); out.paid.push(s.care447.a.paid === s.clock.ticks); }
        out.unpaid = s.log.filter(e => e.title === 'Помощница не пришла').length;
        // настроение: слагаемое обычного уровня и строка 351
        stopArr447(); for (let i = 0; i < 2; i++) { s.health = 30; __month(); }
        out.u = s.care447.u; out.part = moodPart447();
        const M = typeof moodParts351 === 'function' ? moodParts351() : null;
        out.row = M ? (M.rows || []).find(x => x.k === 'care447') : null; out.sum = M ? Math.abs(M.rows.reduce((n, x) => n + x.v, 0) - moodBase27545()) : null;
        out.bad = __bad(); return out;
      });
      note('4б. ' + JSON.stringify(r).slice(0, 500));
      check(!r.error && r.need < r.price + r.monthCost * .5 && /меньше платы/.test(r.whyLow || '') && r.whyOk === '', '4б. кнопка и решение — одно правило: плата и небольшой запас (не месяц расходов)', r);
      check(!r.error && r.ok0 === true && (r.paid || []).every(Boolean) && r.unpaid === 0, '4б. помощница приходит, когда к началу месяца хватает на плату и небольшой запас', r);
      check(!r.error && r.u >= 2 && r.part < 0 && r.row && r.row.v === r.part && r.sum < 1e-6, '4б. непокрытые часы — слагаемое обычного уровня настроения и строка «Почему настроение такое»', r);
      check(!r.error && !(r.bad || []).length, '4б. без NaN', r.bad);
      check(!errors.length, '4б. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 5а. Сестра тянет одна — напряжение больше, чем без 447 ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4478, index });
        const r = await ev(pg, () => {
          __adult({ age: 50 }); __noAuto(); const M = __parent({ health: 40 }); const q = __sib(M); updateAging58(M);
          M.care338 = { kin: [{ id: q.id, h: 6, t: s.clock.ticks }] }; const st0 = q.inner.strain;
          for (let i = 0; i < 12; i++) { __month(); }
          return { d: q.inner.strain - st0 };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEX), Z = await run(NOFILES);
      note('5а. ' + JSON.stringify([A.r, Z.r]));
      check(!A.r.error && !Z.r.error && A.r.d - Z.r.d >= 4, '5а. сестра тянет уход одна — её напряжение заметно больше, чем без 447', [A.r, Z.r]);
      check(!A.errors.length, '5а. без ошибок страницы', A.errors);
    }
    // ---------- 5. Справедливость между братьями и сёстрами ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4475 });
      const r = await ev(pg, () => {
        __adult({ age: 50 }); __noAuto(); const out = {};
        const M = __parent({ health: 40 }); const q = __sib(M);
        // брат или сестра тянет: смены 338
        const a = updateAging58(M); out.need = a.need;
        M.care338 = { kin: [{ id: q.id, h: 6, t: s.clock.ticks }] };
        const st0 = q.inner.strain; let win = null;
        for (let i = 0; i < 12; i++) { __keepMonth(); const w = (s.pending || []).find(x => x.type === 'fair447'); if (w && !win) { win = w; resolvePending(); out.labels = __labels(); out.title = document.querySelector('#modal h2')?.textContent || ''; __close(); } s.pending = []; }
        out.sibStrain = q.inner.strain - st0; out.win = !!win;
        out.give = JSON.stringify([give447(M, 'player'), give447(M, q.id)]);
        // теперь тянете вы: уход сам, смены сестры сняты
        M.care338 = {}; const b = updateAging58(M); b.care = { mode: 'self', helper: null, hours: Math.max(5, b.need), fee: 0, country: M.country, city: M.city18, status: 'active', until: s.clock.ticks + 60, lastPaid: -1 };
        const m0 = s.mood; let heroRec = 0;
        for (let i = 0; i < 12; i++) { const n = s.log.length; __month(); heroRec += s.log.filter(e => /^Всё на вас · /.test(e.title)).length ? 0 : 0; }
        out.heroRec = s.log.filter(e => /^Всё на вас · /.test(e.title)).map(e => e.title);
        out.th = cands447().filter(c => c.src === 'fair447').length;
        // окно «Кто сколько делает»: уговор — исход = числа на кнопке
        __close(); fairMenu447(M.id); out.fair = __labels(); out.fairText = __modal().slice(0, 400); __close();
        q.bond = 99;
        const o = persuadeOdds447(q, 'fair447'), expOut = o.r.out; const k0 = (M.care338?.kin || []).length;
        fairAsk447(M, q, 'ask'); out.ask = { exp: expOut, kin: (M.care338?.kin || []).length - k0, rec: s.log[0]?.title };
        // «Сказать, как вам тяжело» — повтор через fair.again; уже платящему — без «скинуться»
        heard447(M, q, '447|heard|' + q.id + '|x');
        out.heardWhy = fairOpts447(M, () => {}).filter(o => /^Сказать, как вам тяжело · /.test(o.label) && o.label.includes(nm447(q))).map(o => !!o.disabled && /снова можно/.test(o.why || ''));
        const b2 = updateAging58(M); b2.care = { mode: 'servicePlayer', helper: null, hours: 5, fee: 1000, full338: 2000, split338: [{ id: q.id, share: .5, t: s.clock.ticks, miss: 0 }], country: M.country, city: M.city18, status: 'active', until: s.clock.ticks + 60, lastPaid: -1 };
        out.payWhy = fairAskWhy447(M, q, 'pay'); out.payBtn = fairOpts447(M, () => {}).filter(o => /^Попросить скинуться · /.test(o.label) && o.label.includes(nm447(q))).length;
        out.bad = __bad();
        return out;
      });
      note('5. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && r.win && /^Про (маму|папу) · /.test(r.title) && (r.labels || []).some(l => /^Объяснить, почему не можете/.test(l)), '5. сестра тянет уход — у неё копится напряжение, и она заводит разговор', r);
      check(!r.error && (r.heroRec || []).length === 1 && r.th >= 1, '5. тянете вы — одна запись «Всё на вас · …» и мысль', r);
      check(!r.error && (r.fair || []).some(l => /^Попросить взять смену · /.test(l)) && /(ВЫ|Вы)\n/.test(r.fairText || ''), '5. окно «Кто сколько делает» — кто сколько и уговор', r);
      check(!r.error && r.ask && ((r.ask.exp === 'no' && r.ask.kin === 0) || (r.ask.exp !== 'no' && r.ask.kin === 1)), '5. уговор: исход = числа на кнопке (persuade27586)', r.ask);
      check(!r.error && (r.heardWhy || []).length >= 1 && r.heardWhy.some(Boolean), '5. «Сказать, как вам тяжело» — повтор не сразу (серая с датой)', r.heardWhy);
      check(!r.error && /уже скидывается/.test(r.payWhy || '') && r.payBtn === 0, '5. уже скидывается — без второй просьбы скинуться', [r.payWhy, r.payBtn]);
      check(!r.error && !(r.bad || []).length, '5. без NaN', r.bad);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 6. Math.random и отрисовка; продолжение 274 ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4476, index });
        const r = await ev(pg, () => {
          __old({ age: 86, health: 30 }); __mate(); __child({ age: 55 });
          const stop = __rand(); for (let i = 0; i < 6; i++) { s.health = 30; __month(); } const n = stop();
          const before = SNAP(); try { if (typeof heroCareMenu447 === 'function') heroCareMenu447(); render(); } catch (e) {} __close(); const after = SNAP();
          return { n, same: before === after, diff: __diff(before, after) };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = BASE ? A : await run(INDEX0);
      check(!B.r.error && B.r.n === A.r.n, '6. Math.random игры не тратится сверх прежнего', [A.r.n, B.r.n]);
      check(!B.r.error && B.r.same, '6. окно и отрисовка не пишут в s', B.r.diff);
      check(!A.errors.length && !B.errors.length, '6. без ошибок страницы', [...A.errors, ...B.errors]);
      check(/delete F\.care447/.test(fs.readFileSync(path.join(ROOT, 'care447.js'), 'utf8')), '6. продолжение 274 снимает s.care447');
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
