// Проверки сборки 422 «Уход, семья, языки: хвосты» (fixes422-data.js, fixes422.js и точечные правки).
//   node tools/verify422_tails.js            — с индексом цен 294
//   INF=off node tools/verify422_tails.js    — без индекса
//   BASE=1 — index.html без fixes422*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__fix422On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes422(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['fix422'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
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
  window.__setup = () => { __adult({ age: 40 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; __close(); };
  // Мама 84 лет в другом городе, без помощи; просьба о помощи — сейчас.
  window.__mom = (o = {}) => {
    const role = o.role || 'Мать';
    const M = s.people.find(p => p.alive && p.role === role) || s.people.find(p => p.alive && /Мать|Отец/.test(p.role));
    M.age = o.age ?? 84; M.bond = o.bond ?? 70;
    if (M.bio27) M.bio27.health = o.health ?? 60;
    M.city18 = o.here ? residenceCity() : ((cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity());
    M.country = s.country; M.privateCash = o.cash ?? 0; M.inner.trust = 60; M.inner.strain = 5;
    if (M.aging58) M.aging58.care = null;
    const a = updateAging58(M);
    if (o.ask !== false) generations58().requests.push({ id: 'er422' + M.id, person: M.id, status: 'expired', created: s.clock.ticks, expires: s.clock.ticks, title: M.name + ': нужна помощь в быту' });
    return { M, a };
  };
};

(async () => {
  console.log((BASE ? 'BASE: без fixes422' : 'код: fixes422') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('fixes422-data.js') > at('fixes420.js') && at('fixes422.js') > at('fixes422-data.js') && at('fixes422.js') < at('fixes27590-data.js'), '0. fixes422-data.js и fixes422.js — после fixes420, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes422.js') && assets.includes('fixes422-data.js'), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 262 && !!bm && +bm[1] >= 422 && !!lm && lm[1] === cm[1], '0. кэш 317.262+ и build414 — 422+ (кэш build414 = кэш воркера)', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    for (const f of ['aging58.js', 'continue274.js', 'documents45.js'])
      { const m = ix.match(new RegExp('src="' + f.replace('.', '\\.') + '\\?v=(\\d+)')); check(!!m && +m[1] >= 422, '0. ?v=422+ у ' + f, m && m[0]); }
    const code = fs.readFileSync(path.join(ROOT, 'fixes422.js'), 'utf8');
    const ast = acorn.parse(code, { ecmaVersion: 2022 });
    check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. верхних let/var нет (проба 351)');
    check(!/Math\.random\(\)/.test(code), '0. fixes422.js не зовёт Math.random()');
    check(/'fixes422-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes422-data.js — в LIVE_DATA text_audit');
    check(/fixes422: 422/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.fixes422 = 422');
    check(/kidLangs422\(R\)/.test(fs.readFileSync(path.join(ROOT, 'continue274.js'), 'utf8')), '3. продолжение 274 читает языки ребёнка через kidLangs422');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4221, flags: [], index });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => { __setup(); __mom(); __mom({ role: 'Отец', cash: c().cost * 50 }); for (let i = 0; i < 14; i++) __month(); const sv = s.savedAt; delete s.savedAt; const out = SNAP(); s.savedAt = sv; return out; });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = await run(INDEX0);
      if (typeof A.r === 'string' && typeof B.r === 'string' && A.r !== B.r) { const a = JSON.parse(A.r), b = JSON.parse(B.r), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); note('1. разница: ' + out.join(' | ')); }
      check(typeof A.r === 'string' && A.r === B.r, '1. без window.__fix422On — s побайтово как без файлов 422 (14 мес., мамы без помощи)', typeof A.r === 'string' ? '' : A.r);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors]);
    }
    // ---------- 2. Непокрытый уход ощущается ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4222, index });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __setup(); const { M, a } = __mom({ health: 60 });
          const out = { need: a.need, h0: M.bio27.health, st0: M.inner.strain, tr0: M.inner.trust, mood0: s.mood, rand: 0 };
          const stop = __rand(); const R = Math.random;
          for (let i = 0; i < 7; i++) { const m = s.mood; __month(); s.mood = m; }
          out.rand = stop();
          out.h1 = M.bio27.health; out.st1 = M.inner.strain; out.tr1 = M.inner.trust;
          out.rec = s.log.filter(e => (e.title || '') === 'Без помощи по дому · ' + (typeof name422 === 'function' ? name422(M) : '')).map(e => e.title + ': ' + e.text);
          out.mid = M.id;
          out.e = JSON.stringify(s.fix422 || null);
          out.cand = typeof cands422 === 'function' ? cands422().length : 0;
          const th = out.cand ? cands422().find(c => c.key === 'care422:' + M.id) : null;
          out.acts = th && typeof acts2771 === 'function' ? acts2771({ ...th.make(), src: th.src, key: th.key }).map(o => o.label) : [];
          out.text = th ? th.make().text : '';
          // смерть без помощи
          const m0 = s.mood; M.alive = false; M.died54 = { tick: s.clock.ticks }; __month(); out.dmood = s.mood - m0; out.mem = ((M.aging58 && M.aging58.history) || []).slice(-1).map(x => x.text)[0] || ''; out.memShared = (M.memories || []).some(x => /без помощи по дому/.test(x));
          out.left = s.fix422?.e?.[M.id] ? 'есть' : 'нет';
          return out;
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEX), Z = BASE ? null : await run(NOFILES);
      const r = A.r;
      if (r.error) { check(false, '2. ошибка раздела', r.error); }
      note('2. ' + JSON.stringify({ need: r.need, h: [r.h0, r.h1], st: [r.st0, r.st1], tr: [r.tr0, r.tr1], base: Z && { h: Z.r.h1, st: Z.r.st1 } }));
      check(r.need >= 2, '2. у мамы есть потребность в помощи', r.need);
      check(r.h0 - r.h1 >= .08 * r.need * 6 && (!Z || Z.r.h1 - r.h1 >= .08 * r.need * 6), '2. здоровье мамы без помощи падает: 0,08 за час в месяц (раньше при 2 ч — ничего)', r);
      check(!Z || r.st1 - Z.r.st1 >= 3, '2. без помощи — напряжение с вами больше, чем без 422 (вас просили)', [r.st1, Z && Z.r.st1]);
      check((r.rec || []).length === 1, '2. полгода без помощи — одна запись «Без помощи по дому · Имя»', r.rec);
      check(r.cand >= 1 && (r.acts || []).length === 1 && /^Возраст и помощь · /.test(r.acts[0]) && (r.text || "").length > 10, '2. мысль 277.1 с кнопкой «Возраст и помощь»', r);
      check(r.dmood <= -1 && /без помощи/.test(r.mem) && !r.memShared, '2. умерла без помощи — настроение −1 и строка в её истории (не в общей памяти, 275.70)', r);
      check(r.left === 'нет', '2. после смерти счёт снят', r.left);
      check(r.rand === 0 || (Z && r.rand === Z.r.rand), '2. Math.random игры не тратится сверх прежнего', [r.rand, Z && Z.r.rand]);
      check(!A.errors.length, '2. без ошибок страницы', A.errors);
    }
    // ---------- 2б. Без просьбы — только здоровье, без напряжения ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4223 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const { M } = __mom({ health: 60, ask: false });
        generations58().requests = generations58().requests.filter(q => q.person !== M.id);
        const last = generations58(); const st0 = M.inner.strain;
        // запрет просьбы: последняя — недавно
        agingPerson58(M).lastRequest = s.clock.ticks + 100;
        for (let i = 0; i < 4; i++) __month();
        return { st0, st1: M.inner.strain, e: s.fix422?.e?.[M.id] ? 'есть' : 'нет' };
      });
      check(!r.error && r.e === 'нет', '2. без просьбы о помощи — счёт и напряжение не заводятся', r);
      check(!errors.length, '2б. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 2в. Открытая просьба, жизнь вместе, частичная помощь, бабушка при детях рядом ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4228 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const out = {};
        // открытая просьба (ждёт ответа до T+3): не считается, пока окно ответа не закрылось
        const { M } = __mom({ health: 60, ask: false });
        generations58().requests = generations58().requests.filter(q => q.person !== M.id);
        agingPerson58(M).lastRequest = s.clock.ticks;
        const T = s.clock.ticks;
        generations58().requests.push({ id: 'er422o', person: M.id, status: 'offered', created: T, expires: T + 3, title: M.name + ': нужна помощь в быту' });
        out.open = typeof heroFor422 === 'function' ? heroFor422(M) : null;
        s.clock.ticks = T + 3; out.closed = heroFor422(M); s.clock.ticks = T;
        // жизнь вместе: мама — жилец вашего жилья
        const h0 = s.housing.occupant; s.housing.occupant = M.id; out.together = heroFor422(M); s.housing.occupant = h0;
        // частичная помощь: вы сами 2 ч из 5
        const a = agingPerson58(M); a.need = 5; a.uncovered = 3;
        a.care = { mode: 'servicePlayer', helper: null, hours: 2, fee: 1, country: M.country, city: M.city18, status: 'active', until: T - 6, lastPaid: -1 };
        generations58().requests.push({ id: 'er422c', person: M.id, status: 'answered', created: T - 1, expires: T, title: M.name + ': нужна помощь в быту' });
        calm282(() => rel(M, {})); const st0 = M.inner.strain, n0 = s.log.length;
        for (let i = 0; i < 8; i++) { s.clock.ticks = T + 3 + i; social422(M, 3, a); }
        s.clock.ticks = T;
        out.part = { e: JSON.stringify(s.fix422.e[M.id]), dst: M.inner.strain - st0, rec: s.log.length - n0, cand: cands422().some(c => c.key === 'care422:' + M.id) };
        // бабушка, у которой рядом живёт её ребёнок
        const G = __person('Бабушка', 70, 86, 'f'); G.role = 'Бабушка'; G.city18 = M.city18; G.country = s.country;
        M.bio27.parents = [...(M.bio27.parents || []), G.id];
        out.gran = others422(G);
        // договорённость, которую устраивали, на паузе — без новой просьбы после неё не упрекают
        const P = s.people.find(p => p.alive && p.role === 'Отец');
        if (P) { P.age = 84; P.city18 = M.city18; const b = updateAging58(P); b.care = { mode: 'relative', helper: null, hours: 2, fee: 0, country: P.country, city: P.city18, status: 'paused', until: T + 6, lastPaid: -1 };
          generations58().requests.push({ id: 'er422p', person: P.id, status: 'answered', created: T - 2, expires: T - 1, title: P.name + ': нужна помощь в быту' });
          out.paused = heroFor422(P); }
        return out;
      });
      note('2в. ' + JSON.stringify(r));
      check(!r.error && r.open === false && r.closed !== false, '2в. открытая просьба (окно ответа не закрыто, 382 ещё не решал) — не считается; после срока — считается', r);
      check(!r.error && r.together === false, '2в. близкий живёт с вами — без упрёков', r);
      check(!r.error && r.part.rec === 0 && !r.part.cand && /"m":0/.test(r.part.e) && r.part.dst >= 3 && r.part.dst <= 5, '2в. частичная помощь — без «Без помощи», без мысли, напряжение по доле непокрытого', r.part);
      check(!r.error && r.gran === true, '2в. бабушка, рядом с которой живёт её ребёнок, — внука не упрекают', r);
      check(!r.error && (r.paused === undefined || r.paused === false), '2в. договорённость на паузе без новой просьбы — без упрёков', r);
      check(!errors.length, '2в. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Доверие от ухода — только при вашем участии ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4224 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const out = {};
        for (const mode of ['serviceSelf', 'servicePlayer']) {
          const { M, a } = __mom({ health: 60, ask: false, cash: c().cost * 100, role: mode === 'serviceSelf' ? 'Мать' : 'Отец' });
          a.care = { mode, helper: null, hours: a.need, fee: elderCareFee58(M), country: M.country, city: M.city18, status: 'active', until: s.clock.ticks + 60, lastPaid: -1 };
          while (s.clock.ticks % 3 !== 0) s.clock.ticks++;
          s.cash = c().cost * 20;
          const t0 = M.inner.trust, h0 = M.bio27.health;
          elderCareMonth58(M);
          out[mode] = { dt: M.inner.trust - t0, dh: M.bio27.health - h0, st: M.aging58.care?.status };
          s.clock.ticks++;
        }
        return out;
      });
      note('3. ' + JSON.stringify(r));
      check(!r.error && r.serviceSelf.dt === 0 && r.serviceSelf.dh > 0, '3. платит сама мама — здоровье прибавляется, доверие к вам — нет', r);
      check(!r.error && r.servicePlayer.dt > 0, '3. помощник за ваш счёт — доверие растёт', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Языки детей — одним чтением ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4225 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const k = __kid(10, 'f');
        k.languages54 = { en: 1.2 }; k.lang310 = { de: 3.1, en: 2 };
        return { L: typeof kidLangs422 === 'function' ? kidLangs422(k) : null };
      });
      check(!r.error && r.L && r.L.de === 3.1 && r.L.en === 2, '4. kidLangs422: большее из languages54 и lang310', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 5. Канада: французский ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 4226 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const out = {}, x = path16();
        x.languages = { ...(x.languages || {}), en: 1, fr: 3.5 }; x.native = ['ru'];
        s.birthCountry = 'ru';
        out.cities = cities.ca.slice();
        const set = city => { s.housing.city = city; s.city18 = city; };
        const mtl = cities.ca.find(c => /Монреаль/.test(c)), tor = cities.ca.find(c => !/Монреаль|Квебек/.test(c));
        set(mtl); out.mtl = local310(); out.mtlCity = residenceCity();
        set(tor); out.tor = local310();
        s.citizenships = ['ru'];
        const q = naturalizationQuote45(); out.reasons = q.reasons;
        x.languages.fr = 1; out.reasons0 = naturalizationQuote45().reasons; x.languages.fr = 3.5;
        const d = pathData332('ca'); out.path = [d.lang, d.lv];
        x.languages.fr = 1; out.r1 = naturalizationQuote45().reasons; x.languages.fr = 3.5;
        __close(); naturalizationMenu45(); out.menu = __modal(); __close();
        return out;
      });
      note('5. ' + JSON.stringify(r));
      check(!r.error && r.mtl === 'fr' && r.tor === 'en', '5. погружение 310: в Монреале — французский, в Торонто — английский', r);
      check(!r.error && !(r.reasons || []).some(x => /язык|Английский или/i.test(x)) && (r.reasons0 || []).some(x => /язык|Английский или/i.test(x)), '5. гражданство Канады: французский B1 вместо английского проходит (без него — «Английский или французский от B1»)', r);
      check(!r.error && r.path[0] === 'fr' && r.path[1] >= 3, '5. «Путь к гражданству» 332 — по французскому', r.path);
      check(!r.error && /Французский B1/.test(r.menu || '') && /английский или французский/.test(r.menu || '') && (r.r1 || []).includes('Английский или французский от B1'), '5. окно «Гражданство новой страны» — лучший из английского и французского и причина «английский или французский»', [r.menu && r.menu.slice(0, 300), r.r1]);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 6. Прогноз = факт с мамой без помощи ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4227 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); __mom({ health: 60 }); __month();
        const F = forecast27514(6), fact = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), bad: __bad() };
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '6. прогноз на полгода = факт (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && !(r.bad || []).length, '6. без NaN', r.bad);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
