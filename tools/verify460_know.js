// Проверки сборки 460 «Кто что знает» (know460-data.js, know460.js).
//   node tools/verify460_know.js           — с индексом цен 294
//   INF=off node tools/verify460_know.js   — без индекса
//   BASE=1 — index.html без файлов 460: проверки нового поведения падают.   ONLY=0,2 — разделы.
//  0. Подключение, кэш и build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__know460On — s побайтово как без файлов 460 и карточка та же (24 месяца).
//  2. Чистые near460/knows460: партнёр знает всё, дальний знакомый — нет; карточка дальнего прячет план и пару
//     («Пока не знаете»), близкого — показывает; отрисовка не пишет в s; месяц не тратит Math.random.
//  3. Новость по кругу: план дальней родственницы доходит через брата — запись «Новость о близком», мысль 277.1.
//  4. Тайное 275.85 — то же понятие; продолжение 274 снимает s.know460.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="know460(-data)?\.js[^"]*"><\/script>/g, '');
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
  await ctx.addInitScript(on => { if (on) { window.__know460On = 1; } window.__rel459On = 1; window.__kin339On = 1; }, on);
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



const PREP = () => {
  window.__plan = (p, kind = 'career') => { if (typeof adultState55 === 'function') adultState55(p); p.agency55 = p.agency55 || { interests: [], history: [] }; p.agency55.plan = { id: 'npc-plan-t460-' + p.id, kind, started: s.clock.ticks, due: s.clock.ticks + 200, progress: 0, status: 'active', roll: .5, home: p.country }; return p; };
  window.__far = () => { const x = person('Знакомый', 40, 'f', s.country); x.city18 = residenceCity(); x.country = s.country; s.people.push(x); try { enrichPerson(x); } catch (e) {} x.role = 'Знакомый'; x.alive = true; x.age = 40; x.bond = 20; if (x.inner) { x.inner.trust = 20; x.inner.affection = 20; } x.character43 = { ids: ['trait-12'] }; return x; };
  window.__cardText = id => { personDetail(id); const t = document.querySelector('#modal')?.textContent || ''; __close(); return t; };
};

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('know460-data.js'), j = order.indexOf('know460.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d === order.indexOf('rel459.js') + 1 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. know460 — сразу после rel459, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['know460.js', 'know460-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: два файла, по порядку, одна строка');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 324, '0. кэш life-offline-317.324 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 460 && +b414[3] === cache, '0. build414 — сборка 460 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['ordinary',\{fn:'know460'\}\]/.test(dd) && /thought277\.own\.know460/.test(dd), '0. director277-data.js: записи и мысль 460');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'know460-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'know460-data\.js'/.test(ta), '0. know460-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /know460:\s*460/.test(D('tools/order_check.js')), '0. order_check: LATE.know460');
    const src = BASE ? '' : ['know460.js', 'know460-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /delete F\.know460/.test(D('know460.js')), '0. продолжение 274 снимает s.know460');
    check(BASE || /460/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-460.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/people/texts-460.md')) && /'460'/.test(D('ui453-data.js')), '0. CLAUDE.md, CHANGES-460.txt, тексты, «Что нового»');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 460' : 'код: файлы 460') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { const F = __fam(); const x = __far(); __plan(x); __plan(F.b); for (let i = 0; i < 24; i++) __month(); render(); const c1 = __cardText(x.id), c2 = __cardText(F.b.id); return JSON.stringify([SNAP(), c1, c2]); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      await ev(A.pg, PREP); await ev(B.pg, PREP);
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      let dif = [a, b];
      if (typeof a === 'string' && typeof b === 'string' && a !== b) { const [sa, ...ca] = JSON.parse(a), [sb, ...cb] = JSON.parse(b); dif = sa === sb ? { cards: [ca, cb] } : await ev(A.pg, ([x, y]) => __diff(x, y), [sa, sb]); }
      check(typeof a === 'string' && a === b, '1. без window.__know460On — s и карточки побайтово как без файлов 460 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4602 });
      await ev(pg, PREP);
      const r = await ev(pg, () => {
        if (typeof knows460 !== 'function') return { none: 1 };
        const { P, a } = __fam(); const x = __far(); __plan(x); __plan(P); __plan(a, 'home');
        __month(); __month();
        const nP = near460(P), nX = near460(x), nX2 = near460(x);
        const kP = knows460(P, 'plan'), kX = knows460(x, 'plan');
        const s0 = SNAP(); const cx = __cardText(x.id); const cp = __cardText(P.id); render(); const s1 = SNAP();
        const done = __rand(); s.know460.mt = null; month460(); const rand = done();
        return { nP, nX, same0: nX === nX2, kP, kX, hideX: /Пока не знаете/.test(cx) && !/Сменить работу/.test(cx), showP: /Сменить работу/.test(cp), knowSec: /Что вы знаете/.test(cp), same: s0 === s1, diff: s0 === s1 ? [] : __diff(s0, s1), rand, z: !!s.know460 };
      });
      check(r && !r.none && r.nP === 1 && r.nX < .5 && r.same0, '2. near460 — чистая: партнёр 1, дальний знакомый ниже .5', r);
      check(r && r.kP === true && r.kX === false, '2. knows460: план партнёра знаете, дальнего знакомого — нет', r);
      check(r && r.hideX, '2. карточка дальнего: план — «Пока не знаете»', r);
      check(r && r.showP && r.knowSec, '2. карточка партнёра: план виден, раздел «Что вы знаете»', r);
      check(r && r.same, '2. отрисовка карточек не пишет в s', r);
      check(r && r.rand === 0 && r.z, '2. месяц 460 заводит s.know460 и не тратит Math.random', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4603 });
      await ev(pg, PREP);
      const r = await ev(pg, () => {
        if (typeof knows460 !== 'function') return { none: 1 };
        const { a, b } = __fam();
        b.inner.trust = 5; b.inner.affection = 20; b.bond = 30; b.city18 = 'Нигдеград'; b.character43 = { ids: ['trait-12'] };
        a.inner.trust = 90; a.bond = 85;
        __month(); __month();
        if (typeof shift459 === 'function') shift459(a, b, 60, null, { silent: true });
        __plan(b, 'career');
        const k0 = knows460(b, 'plan'), nb = near460(b), T = teller460(b);
        let got = null, th = null;
        for (let i = 0; i < 8 && !got; i++) {
          if (b.agency55?.plan) { b.agency55.plan.due = s.clock.ticks + 200; b.agency55.plan.status = 'active'; }
          s.know460.last = null; __month();
          got = s.log.slice(0, 30).find(e => /^Новость о близком · /.test(e.title)) || null;
        }
        if (got) { const C = candidateList2771(); th = (C || []).find(c => c.src === 'know460'); th = th ? th.make().text : null; }
        return { k0, nb, teller: !!T && T.q.id !== b.id, got: got && [got.title, got.text], th, k1: knows460(b, 'plan') };
      });
      check(r && !r.none && r.k0 === false && r.teller, '3. план дальней родственницы сначала не знаете; рассказать может общий близкий', r);
      check(r && r.got && r.got[1].includes(r.got[0].split(' · ')[1]) && r.k1, '3. новость доходит через общего близкого — «Новость о близком»', r);
      check(r && typeof r.th === 'string' && r.th.length > 10, '3. мысль 277.1 после новости', r);
      check(errors.length === 0, '3. без ошибок', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4604 });
      await ev(pg, PREP);
      const r = await ev(pg, () => {
        if (typeof knows460 !== 'function') return { none: 1 };
        const { P } = __fam();
        P.aff27585 = { t0: s.clock.ticks, known: false }; const a0 = knows460(P, 'affair');
        P.aff27585.known = true; const a1 = knows460(P, 'affair'); delete P.aff27585;
        return { a0, a1 };
      });
      check(r && !r.none && r.a0 === false && r.a1 === true, '4. тайное 275.85: knows460(p,"affair") читает его поле known', r);
      check(errors.length === 0, '4. без ошибок', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
