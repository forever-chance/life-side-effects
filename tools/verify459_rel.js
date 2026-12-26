// Проверки сборки 459 «Отношения людей между собой» (rel459-data.js, rel459.js, rel459-win.js).
//   node tools/verify459_rel.js           — с индексом цен 294
//   INF=off node tools/verify459_rel.js   — без индекса
//   BASE=1 — index.html без файлов 459: проверки нового поведения падают.   ONLY=0,2 — разделы.   YEARS=70 — длина жизни §7.
//  0. Подключение, кэш и build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__rel459On — s побайтово как без файлов 459 (семья, 24 месяца).
//  2. Круг и обычная близость: пары только между близкими, base459 — чистая и одинаковая, «С кем как» в карточке,
//     отрисовка не пишет в s, месяц не тратит Math.random.
//  3. Ссора: запись «Ссора в семье», «Родня и свойственники» — кто в ссоре, на событие 340 из пары приходит один,
//     со временем — «Помирились».
//  4. Окно «Помирить»: через очередь, «помирятся — N%» = исход chance436, Math.random не тратится.
//  5. Смены 338: ссора с тем, кто уже на сменах, — согласие ниже.
//  6. Продолжение 274: пары с заменой id, с новым героем — нет.
//  7. Длинная жизнь: таблица не больше cfg459.max пар.
//  8. Наследство: братья и сёстры — наследники дела estates58 (когда наследники названы) могут поссориться.
//  9. 30 лет большой семьи с обычными числами: ссор не больше 6, просьба помирить — не больше одной на ссору.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="rel459(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 459, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__rel459On = 1; window.__kin339On = 1; } }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    try { thought277.auto.base = 0; } catch (e) {}
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()) || re.test(b.textContent));
    window.__grow = (to = 42) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.mood = 60; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__adult = (o = {}) => {
      __grow(o.age || 42);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * (o.cashK ?? 3); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
    };
    window.__kid = (age = 14, gender = 'm') => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] };
      k.bond = 70; s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.age = age; k.alive = true;
      if (k.inner) { k.inner.trust = 60; k.inner.strain = 5; k.inner.affection = 60; }
      k.school = { type: 'public', grades: 65, badTerms: 0, country: s.country, independence: 0 };
      try { familyState27(); } catch (e) {} k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; k.bio27.education ??= [];
      return k;
    };
    window.__win = () => { s.pending = s.pending.filter(q => q.type === 'rel459'); return s.pending[0] || null; };
    window.__bio = p => { p.bio27 = Object.assign({ parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .5, childrenWish: .5, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 }, p.bio27 || {}); for (const k of ['parents', 'children', 'history', 'education']) if (!Array.isArray(p.bio27[k])) p.bio27[k] = []; return p; };
    window.__mk = (role, age, gender, parents) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; p.alive = true; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.age = age; try { familyState27(); } catch (e) {} __bio(p); p.bio27.parents = parents.slice(); p.bio27.children ??= []; p.bio27.education ??= []; for (const id of parents) { const q = s.people.find(x => x.id === id); if (q) { __bio(q); if (!q.bio27.children.includes(p.id)) q.bio27.children.push(p.id); } } p.bond = 65; if (p.inner) { p.inner.trust = 60; p.inner.affection = 60; p.inner.strain = 5; } return p; };
    window.__fam = () => { __adult({ age: 50 }); const P = person('Партнер', 51, 'm', s.country); P.city18 = residenceCity(); P.country = s.country; s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.married = true; P.bond = 75; try { familyState27(); } catch (e) {} __bio(P); const a = __mk('Ребенок', 26, 'm', ['player', P.id]), b = __mk('Ребенок', 23, 'f', ['player', P.id]); return { P, a, b }; };
  });
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('rel459-data.js'), j = order.indexOf('rel459.js'), w = order.indexOf('rel459-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > order.indexOf('kids452.js') && d > order.indexOf('fixes442.js') && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g, '0. rel459 — после fixes442 и kids452, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['rel459.js', 'rel459-data.js', 'rel459-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: три файла, по порядку, одна строка');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 321, '0. кэш life-offline-317.321 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 459 && +b414[3] === cache, '0. build414 — сборка 459 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['ordinary',\{fn:'rel459'\}\]/.test(dd) && /pendingClass277\.rel459='answer'/.test(dd) && /freqTable277\.rel459/.test(dd), '0. director277-data.js: записи, окно, частота 459');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'rel459-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'rel459-data\.js'/.test(ta), '0. rel459-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /rel459:\s*459/.test(D('tools/order_check.js')), '0. order_check: LATE.rel459');
    const src = BASE ? '' : ['rel459.js', 'rel459-win.js', 'rel459-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/Math\.random = (keep|function)/g, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || /459/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-459.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/people/texts-459.md')) && /'459'/.test(D('ui453-data.js')), '0. CLAUDE.md, CHANGES-459.txt, тексты, «Что нового»');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 459' : 'код: файлы 459') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __fam(); for (let i = 0; i < 24; i++) __month(); render(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__rel459On — s побайтово как без файлов 459 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4592 });
      const r = await ev(pg, () => {
        if (typeof rel459v !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __month(); __month();
        const C = circle459(), ids = C.map(p => p.id);
        const b1 = base459(a, b), b2 = base459(a, b), bp = base459(P, a);
        const done = __rand(); s.rel459.mt = null; month459(); const rand = done();
        const s0 = SNAP(); render(); const s1 = SNAP();
        personDetail(b.id);
        const html = document.querySelector('#modal')?.textContent || '';
        __close();
        return { z: !!s.rel459, n: C.length, inA: ids.includes(a.id), inB: ids.includes(b.id), noHero: !ids.includes('player'), b1, b2, bp, rand, same: s0 === s1, diff: s0 === s1 ? [] : __diff(s0, s1), card: /С кем как/.test(html), hasA: html.includes(given27536(a)) };
      });
      check(r && !r.none && r.z && r.n >= 3 && r.inA && r.inB && r.noHero, '2. s.rel459 заведена месяцем; круг — близкие героя без героя', r);
      check(r && !r.none && r.b1 === r.b2 && Number.isFinite(r.b1) && r.b1 >= -100 && r.b1 <= 100 && r.bp > r.b1 - 40, '2. base459 — чистая, в −100…100; родитель и ребёнок обычно ближе', r);
      check(r && r.rand === 0, '2. месяц 459 не тратит Math.random', r);
      check(r && r.same, '2. отрисовка не пишет в s', r);
      check(r && r.card && r.hasA, '2. карточка человека — раздел «С кем как» с близкими', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4593 });
      const r = await ev(pg, () => {
        if (typeof shift459 !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __month(); __month();
        const k = a.id < b.id ? a.id + '~' + b.id : b.id + '~' + a.id;
        shift459(a, b, -90, 'money');
        const rec = s.log[0]?.title, q = s.rel459.p[k]?.q;
        kinMenu339(); const kin = document.querySelector('#modal')?.textContent || ''; __close();
        const ev0 = { id: 'fe340-test', k: 'jub', who: P.id, host: P.id, cc: s.country, t0: s.clock.ticks };
        const g0 = B459.guests340(ev0, s.clock.ticks), g1 = guests340(ev0, s.clock.ticks);
        cfg459.drift = .5;
        for (let i = 0; i < 12 && s.rel459.p[k]?.q; i++) __month();
        const mended = !s.rel459.p[k]?.q, recs = s.log.slice(0, 40).map(e => e.title);
        return { rec, q, kin: /Сейчас в ссоре/.test(kin), both0: g0.includes(a.id) && g0.includes(b.id), one1: g1.includes(a.id) !== g1.includes(b.id), mended, mendRec: recs.some(t => /^Помирились · /.test(t)) };
      });
      check(r && !r.none && /^Ссора в семье · /.test(r.rec || '') && r.q === 1, '3. ссора — запись «Ссора в семье», пара помечена', r);
      check(r && r.kin, '3. «Родня и свойственники» — кто с кем в ссоре', r);
      check(r && r.both0 && r.one1, '3. событие 340: из пары в ссоре приходит один', r);
      check(r && r.mended && r.mendRec, '3. со временем — «Помирились»', r);
      check(errors.length === 0, '3. без ошибок', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4594 });
      const r = await ev(pg, () => {
        if (typeof openWin459 !== 'function') return { none: 1 };
        const { a, b } = __fam();
        __month(); __month();
        const k = a.id < b.id ? a.id + '~' + b.id : b.id + '~' + a.id;
        shift459(a, b, -90, 'old');
        const z = s.rel459; z.p[k].qt = s.clock.ticks - 10; z.last = null; z.mt = null; cfg459.ask.p = 1; s.pending = [];
        month459();
        const q = __win(); if (!q) return { noWin: 1, pend: s.pending.map(x => x.type) };
        const done = __rand();
        resolvePending();
        const labels = __labels(), btn = __btn(/^Поговорить с обоими/);
        const want = chance436('459|mend|' + k + '|' + q.t, mendOdds459(a, b));
        const shown = +((/(\d+)%/.exec(btn ? btn.textContent : '') || [])[1]);
        btn && btn.click();
        const rand = done();
        const after = !s.rel459.p[k]?.q;
        s.pending = []; s.rel459.last = null; s.rel459.mt = null; if (s.rel459.p[k]) { s.rel459.p[k].q = 1; s.rel459.p[k].b = -90; }
        month459();
        const again = s.pending.some(x => x.type === 'rel459' && x.pair === k);
        return { labels, shown, n: want.n, ok: want.ok, after, rec: s.log[0]?.title, rand, left: s.pending.length, again };
      });
      check(r && !r.none && !r.noWin && r.labels && r.labels.some(l => /^Поговорить с обоими/.test(l)) && r.labels.some(l => /^Встать на сторону · /.test(l)) && r.labels.includes('Не вмешиваться'), '4. окно «Помирить»: поговорить, встать на сторону, не вмешиваться', r);
      check(r && r.shown === r.n && r.after === r.ok && /^Помирить · /.test(r.rec || ''), '4. «помирятся — N%» = исход chance436', r);
      check(r && r.rand === 0, '4. окно и выбор не тратят Math.random', r);
      check(r && r.again === false, '4. просьба помирить — один раз на ссору', r);
      check(errors.length === 0, '4. без ошибок', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4595 });
      const r = await ev(pg, () => {
        if (typeof shift459 !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __month(); __month();
        P.care338 = { kin: [{ id: a.id, h: 3, t: s.clock.ticks }] };
        const o0 = kinOdds338(P, b);
        shift459(a, b, -90, 'care');
        const o1 = kinOdds338(P, b);
        return { o0, o1 };
      });
      check(r && !r.none && r.o1 < r.o0, '5. смены 338: в ссоре с тем, кто уже на сменах, — согласие ниже', r);
      check(errors.length === 0, '5. без ошибок', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4596 });
      const r = await ev(pg, () => {
        if (typeof shift459 !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __month(); __month();
        shift459(P, b, -50, 'words'); shift459(a, b, -50, 'words');
        const kPb = P.id < b.id ? P.id + '~' + b.id : b.id + '~' + P.id, v = s.rel459.p[kPb]?.b;
        const O = s, F = JSON.parse(JSON.stringify(s));
        const keep = B459.transformLife274; B459.transformLife274 = () => null;
        try { transformLife274(F, O, a, 'dead459'); } catch (e) { return { err: String(e) }; } finally { B459.transformLife274 = keep; }
        const keys = Object.keys(F.rel459?.p || {});
        return { keys, v, kept: F.rel459?.p?.[kPb]?.b, noPlayer: keys.every(k => !k.split('~').includes('player')), noA: keys.every(k => !k.split('~').includes(a.id)) };
      });
      check(r && !r.none && r.kept === r.v && r.noPlayer && r.noA, '6. продолжение 274: пары перенесены, с новым героем — нет', r);
      check(errors.length === 0, '6. без ошибок', errors);
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4597 });
      const YEARS = +(process.env.YEARS || 70);
      const r = await ev(pg, Y => {
        if (typeof shift459 !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __month();
        for (const role of ['Брат', 'Сестра']) __mk(role, 48, role === 'Брат' ? 'm' : 'f', []);
        cfg459.quarrel.p = .5;
        let peak = 0, bytes = 0;
        for (let m = 0; m < Y * 12 && !s.dead; m++) {
          s.health = 90; __month();
          const n = Object.keys(s.rel459?.p || {}).length; peak = Math.max(peak, n); bytes = Math.max(bytes, JSON.stringify(s.rel459 || {}).length);
          if (m % 24 === 0) { const C = circle459(); for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) shift459(C[i], C[j], (i + j) % 2 ? 15 : -15, null, { silent: true }); }
        }
        return { peak, bytes, max: cfg459.max, age: s.age, dead: s.dead };
      }, YEARS);
      check(r && !r.none && r.peak <= r.max && r.bytes < r.max * 160, '7. длинная жизнь: пар не больше cfg459.max, таблица небольшая', r);
      check(errors.length === 0, '7. без ошибок', errors);
      await ctx.close();
    }
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4598 });
      const r = await ev(pg, () => {
        if (typeof shift459 !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __month(); __month();
        cfg459.estate.p = 1;
        const k = a.id < b.id ? a.id + '~' + b.id : b.id + '~' + a.id;
        P.alive = false; P.died54 = { tick: s.clock.ticks }; try { openEstate58(P.id); } catch (e) { return { err: String(e) }; }
        const q = estates58().cases.find(c => c.person === P.id);
        for (let i = 0; i < 6; i++) __month();
        const pr = s.rel459.p[k], recs = s.log.slice(0, 60).map(e => e.title + ' · ' + e.text);
        return { had: !!q, heirs: (q?.heirs || []).length, status: q?.status, why: pr?.why, q: pr?.q, rec: recs.some(t => /^Ссора в семье · /.test(t) && /наследств/.test(t)), es: (s.rel459.es || []).length };
      });
      check(r && !r.none && r.had && r.heirs >= 2 && r.why === 'estate' && r.q === 1 && r.rec && r.es >= 1, '8. наследство: дело с названными наследниками — ссора братьев и сестёр «из-за наследства»', r);
      check(errors.length === 0, '8. без ошибок', errors);
      await ctx.close();
    }

    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4599 });
      const r = await ev(pg, () => {
        if (typeof shift459 !== 'function') return { none: 1 };
        const { P, a, b } = __fam();
        __mk('Ребенок', 20, 'm', ['player', P.id]);
        for (const role of ['Брат', 'Сестра', 'Брат']) __mk(role, 47, role === 'Сестра' ? 'f' : 'm', []);
        __month();
        const feuds = new Map(); let asks = 0;
        for (let m = 0; m < 360 && !s.dead; m++) {
          s.health = 90; __month(true);
          asks += s.pending.filter(x => x.type === 'rel459').length; __close();
          for (const [k, v] of Object.entries(s.rel459?.p || {})) if (v.q && v.qt != null) feuds.set(k + '|' + v.qt, v.why + '@' + v.qt);
        }
        return { feuds: feuds.size, why: [...feuds.values()], asks, circle: circle459().length, age: s.age };
      });
      check(r && !r.none && r.feuds <= 6 && r.asks <= r.feuds, '9. 30 лет большой семьи: ссор не больше 6, просьб помирить — не больше, чем ссор', r);
      check(errors.length === 0, '9. без ошибок', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
