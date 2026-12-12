// Проверки сборки 339 «Родня и свойственники» (kin339-data.js, kin339.js, kin339-win.js).
//   node tools/verify339_kin.js            — с индексом цен 294
//   INF=off node tools/verify339_kin.js    — без индекса
//   BASE=1 — index.html без kin339*.js: проверки нового поведения падают (так было до 339).
//   ONLY=0,2,5 — разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit, order_check), без Math.random и lookbehind,
//     документы, 25 стран.
//  1. Под webdriver без window.__kin339On всё выключено: s.kin339 не заводится, список продолжения прежний.
//  2. Тёти, дяди, двоюродные: появляются во втором месяце (первый — снимок), роли и подписи по древу; месяц не тратит
//     Math.random игры, тот же месяц из того же состояния даёт тех же людей.
//  3. Родня партнёра: мать, отец, братья и сёстры партнёра; «Свекровь», «Брат мужа», «брата мужа»; запись.
//  4. Опека: после смерти родителя — тётя, а не приёмная семья; пересмотр приёмной семьи; продолжение за ребёнка
//     (minorHome274) — тётя.
//  5. Продолжение 274 за зятя: в списке, переход работает, s.kin339 снят.
//  6. Сцены: «Новый человек» и «Уже знают» ставятся месяцем; пять окон открываются, кнопки меняют отношения и пишут
//     запись; «поговорит с родителями» — шанс на кнопке = исход.
//  7. Отрисовка и окно «Родня и свойственники» не пишут, NaN нет, «Найти действие».
//  8. Старое сохранение — снимок (отчим, который уже был, — без окна); пять лет жизни — сцены приходят сами.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="kin339(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 339, gender = 'f', on = true, age = '18', realSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__kin339On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  if (process.env.DEBUG) pg.on('console', m => { if (m.type() === 'error') console.log('console.error:', m.text().slice(0, 600)); });
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age, realSave]) => {
    if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
    window.__born = (cc = country, sa = age, household = 'both') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', sa); set('gender', gender); set('name', ''); set('familyHousehold131', household);
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      if (!realSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    };
    __born();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__lab = p => (typeof kinLabel2757 === 'function' ? kinLabel2757(p) : p.role);
    window.__rel = p => { const r = kinRelation274(kinGraph274(s), 'player', p.id); return r ? { kind: r.kind, u: r.u, d: r.d, label: r.label } : null; };
    window.__partner = (g = 'm') => { const P = person('Партнер', s.age + 1, g, s.country); P.city18 = residenceCity(); P.country = s.country; P.birthCountry = s.country; s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.married = true; P.partnerSince = s.year; P.bond = 75; P.inner.trust = 70; P.inner.strain = 10; P.inner.affection = 75; return P; };
    window.__adult = (a = 34) => { const d = a - s.age; s.age = a; s.birthYear = s.year - a; for (const p of s.people) { p.age += d; if (p.birthYear != null) p.birthYear -= 0; } };
  }, [seed, country, gender, age, realSave]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без kin339*.js' : 'код: kin339*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const c7 = order.indexOf('career337.js'), d = order.indexOf('kin339-data.js'), j = order.indexOf('kin339.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const after = order.filter(x => /^(career337|fertility335|remote336|elder338)/.test(x)).map(x => order.indexOf(x));
      check(BASE || d > c7 && after.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. kin339-data.js и kin339.js — после файлов 335–338, перед fixes27590*.js и forks306.js', order.slice(c7 - 1, k + 1));
      const w = order.indexOf('kin339-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || w > 0 && w < g, '0. kin339-win.js — до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['kin339.js', 'kin339-data.js', 'kin339-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(9[7-9]|\d{3})/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.97 или новее)');
      const dd = D('director277-data.js');
      check(BASE || ['hol339', 'adv339', 'aunt339', 'step339', 'news339'].every(t => new RegExp('pendingClass277\\.' + t + "='ordinary'").test(dd)) && /windowCooldown277,\{hol339:/.test(dd) && /freqTable277\.kin339=/.test(dd) && /director277-data\.js\?v=317\.(9[7-9]|\d{3})/.test(INDEX0), '0. director277-data.js: окна 339 — обычные, свои промежутки, источник kin339; ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'kin339-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'kin339-data\.js'/.test(ta), '0. kin339-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /kin339:\s*339/.test(D('tools/order_check.js')), '0. order_check: LATE.kin339');
      const src = BASE ? '' : D('kin339.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random=function/g, '')) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('kin339-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.kin339/.test(src), '0. продолжение 274 снимает s.kin339');
      check(BASE || /kin339/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-339.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/kin/plan-339.md')), '0. CLAUDE.md, CHANGES-339.txt, plan-339.md');
      const rows = BASE ? null : eval(D('kin339-data.js').replace(/^'use strict';/, '') + ';({kin339Country,kin339Holiday})');
      const ccs = 'nl rs ru us br jp fr es de uk ca kr cn mx it au tr za th no in id eg ma pl'.split(' ');
      check(BASE || ccs.every(cc => rows.kin339Country[cc] && ['live', 'side', 'see', 'adv', 'aunt', 'near', 'c', 'src'].every(k => rows.kin339Country[cc][k] !== undefined) && rows.kin339Holiday[cc]), '0. kin339Country и kin339Holiday — все 25 стран, у каждой уверенность и источник');
    }

    // ---------- 1. Под webdriver без флага — выключено ----------
    if (want(1)) {
      const { pg, ctx } = await page(browser, { on: false, seed: 3391 });
      const r = await ev(pg, () => { for (let i = 0; i < 3; i++) __month(); return { st: s.kin339 === undefined, aunts: s.people.filter(p => ['Тетя', 'Дядя'].includes(p.role)).length, lab: typeof lab339 === 'function' ? lab339() : null }; });
      check(!BASE && r && r.st && r.aunts === 0 && r.lab === false, '1. без window.__kin339On под webdriver: s.kin339 не заводится, тёть и дядь не появляется', r);
      await ctx.close();
    }

    // ---------- 2. Тёти, дяди, двоюродные ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3392, age: '0', country: 'it' });
      const r = await ev(pg, () => {
        __month();
        const snap = s.kin339 && s.kin339.t0 != null && s.kin339.au == null;
        const n0 = s.people.length;
        // Второй месяц: сам по себе Math.random не тратит, и из того же состояния — те же люди.
        const S0 = SNAP();
        let calls = 0; const R = Math.random; Math.random = function () { calls++; return R(); };
        s.kin339.mt = -1; try { month339(); } finally { Math.random = R; }
        const made = (s.kin339.auIds || []).map(id => s.people.find(p => p.id === id)).filter(Boolean);
        const names = made.map(p => p.name).join('|');
        s = JSON.parse(S0); s.kin339.mt = -1; month339();
        const again = (s.kin339.auIds || []).map(id => s.people.find(p => p.id === id)?.name).join('|');
        const g = kinGraph274(s);
        const rows = made.map(p => { const rr = kinRelation274(g, 'player', p.id); return { role: p.role, lab: __lab(p), kind: rr?.kind, u: rr?.u, d: rr?.d, alive: p.alive }; });
        // Ещё полгода жизни — без ошибок и NaN.
        for (let i = 0; i < 6; i++) __month();
        return { snap, made: made.length, calls, same: names === again && names.length > 0, rows, aunts: rows.filter(x => x.kind === 'blood' && x.u === 2 && x.d === 1).length,
          roleOk: rows.filter(x => x.kind === 'blood' && x.u === 2 && x.d === 1).every(x => ['Тетя', 'Дядя'].includes(x.role) && ['Тётя', 'Дядя'].includes(x.lab)),
          cousinsOk: rows.filter(x => x.kind === 'blood' && x.u === 2 && x.d === 2).every(x => /Двоюродн/.test(x.lab)), bad: __bad(), grow: s.people.length > n0, err: window.__err339 || null };
      });
      check(!BASE && r && r.snap, '2. первый месяц — только снимок: тёть и дядь ещё нет', r);
      check(!BASE && r && r.made > 0 && r.aunts > 0 && r.roleOk && r.cousinsOk, '2. во втором месяце — тёти и дяди (роль Тетя/Дядя, подпись по древу), двоюродные — «Двоюродная сестра/брат»', r && r.rows);
      check(!BASE && r && r.calls === 0 && r.same, '2. месяц Math.random игры не тратит; из того же состояния — те же люди', r && { calls: r.calls, same: r.same });
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '2. полгода после — без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 3. Родня партнёра ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3393, country: 'ru', gender: 'f' });
      const r = await ev(pg, () => {
        __adult(30); __month(); __month();
        const P = __partner('m');
        const L0 = s.log.length;
        __month();
        const made = (s.kin339.pf?.[P.id] || []).map(id => s.people.find(p => p.id === id)).filter(Boolean);
        const labs = made.map(p => ({ lab: __lab(p), role: p.role, alive: p.alive, sur: p.surname }));
        const rec = s.log.slice(0, s.log.length - L0 + 2).find(e => /^Родня партнёра · /.test(e.title));
        const gen = kinGenitive2757('Брат мужа'), gen2 = kinGenitive2757('Двоюродная сестра жены'), gen3 = kinGenitive2757('Родня мужа');
        // Второй раз — не заводится.
        const n1 = s.people.length; __month(); const n2 = s.people.length;
        return { n: made.length, labs, rec: rec ? rec.title + ' — ' + rec.text : null, gen, gen2, gen3, again: n2 - n1, pName: P.name, pSur: P.surname, bad: __bad(), err: window.__err339 || null };
      });
      const parents = r && r.labs ? r.labs.filter(x => ['Свекровь', 'Свёкор'].includes(x.lab)) : [];
      check(!BASE && r && parents.length === 2 && parents.every(x => x.role === 'Родственник'), '3. у партнёра — мать и отец: «Свекровь», «Свёкор» (роль «Родственник»)', r);
      check(!BASE && r && r.labs.filter(x => !['Свекровь', 'Свёкор'].includes(x.lab)).every(x => /^(Брат|Сестра) мужа$/.test(x.lab)), '3. братья и сёстры партнёра — «Брат мужа», «Сестра мужа»', r && r.labs);
      check(!BASE && r && r.gen === 'брата мужа' && r.gen2 === 'двоюродной сестры жены' && r.gen3 === 'родни мужа', '3. родительный: «брата мужа», «двоюродной сестры жены», «родни мужа»', r && [r.gen, r.gen2, r.gen3]);
      check(!BASE && r && (!r.labs.some(x => x.alive) || r.rec && r.rec.includes(r.pName)), '3. запись «Родня партнёра · Имя»', r && r.rec);
      check(!BASE && r && r.again === 0 && !r.bad.length && !r.err && !errors.length, '3. второй раз не заводится; без NaN и ошибок', { again: r && r.again, bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 4. Опека ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3394, country: 'pl', age: '0' });
      const r = await ev(pg, () => {
        for (let i = 0; i < 3; i++) __month();
        __adult(9);
        const g = kinGraph274(s);
        const aunt = s.people.find(p => p.alive && p.age >= 18 && (r => r && r.kind === 'blood' && r.u === 2 && r.d === 1)(kinRelation274(g, 'player', p.id)));
        if (!aunt) return { noAunt: true };
        aunt.country = s.country; aunt.bond = 22; aunt.inner.affection = 22; aunt.inner.trust = 22;
        // Бабушки, дедушки, братья и сёстры — нет; второго родителя нет.
        for (const p of s.people) if (['Бабушка', 'Дедушка', 'Брат', 'Сестра'].includes(p.role)) p.alive = false;
        const [m, f] = [s.people.find(p => p.role === 'Мать'), s.people.find(p => p.role === 'Отец')];
        f.alive = false; f.died54 = { tick: s.clock.ticks - 12, year: s.year - 1, age: f.age };
        Object.assign(s.housing, { mode: 'parents', occupant: m.id, city: m.city18 || s.housing.city });
        const fam = ensureFamily17(); delete fam.care136; delete fam.separation132; delete fam.childhood131;
        m.alive = false; m.died54 = { tick: s.clock.ticks, year: s.year, age: m.age };
        transferCare137(m, 'loss');
        const c = ensureFamily17().care136;
        const isAunt = id => { const q = s.people.find(p => p.id === id); const rr = q && kinRelation274(kinGraph274(s), 'player', q.id); return !!(rr && rr.kind === 'blood' && rr.u === 2 && rr.d === 1 && q.alive); };
        const out = { kind: c?.kind, who: isAunt(c?.caregiverId), occ: s.housing.occupant === c?.caregiverId, mode: s.housing.mode, lab: __lab(s.people.find(p => p.id === c?.caregiverId) || {}) };
        // Пересмотр приёмной семьи: ребёнок в приёмной семье, тётя с близостью 50 — забирает.
        const guard = person('Приёмный опекун', 45, 'f', s.country); guard.city18 = residenceCity(); s.people.push(guard); enrichPerson(guard);
        placeChild140(guard, m.id, 'foster', 'loss');
        for (const p of s.people) if (isAunt(p.id)) { p.bond = 50; p.country = s.country; } ensureFamily17().care136.reviewed140 = s.clock.ticks - 7;
        const rv = reviewFosterCare140();
        const c2 = ensureFamily17().care136;
        out.review = { r: rv, kind: c2?.kind, who: isAunt(c2?.caregiverId) };
        // Продолжение за ребёнка: родителей нет, бабушек нет — тётя (minorHome274).
        const sib = makeSibling274([m, f], 35, 'f', { country: s.country, city: residenceCity() }); sib.country = s.country;
        const fake = { id: 'k339', country: s.country, city18: residenceCity() };
        const g2 = kinGraph274(s); g2.parents.set('k339', new Set(['player'])); g2.people.set('k339', fake);
        const hero = { ...s, people: s.people };
        out.minor = minorHome274(hero, g2, fake);
        out.err = window.__err339 || null;
        return out;
      });
      check(!BASE && r && !r.noAunt && r.kind === 'relative' && r.who && r.occ, '4. после смерти родителя — тётя (близость 22), а не приёмная семья', r);
      check(!BASE && r && r.review && r.review.r === true && r.review.kind === 'relative' && r.review.who, '4. пересмотр приёмной семьи: тётя с близостью 50 забирает к себе', r && r.review);
      check(!BASE && r && r.minor && r.minor.kind === 'relative' && /Будет жить у/.test(r.minor.text), '4. продолжение за ребёнка без родителей и бабушек — к родне (minorHome274)', r && r.minor);
      check(!errors.length, '4. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 5. Продолжение за зятя ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3395, country: 'it', gender: 'f', realSave: true });
      const r = await ev(pg, () => {
        s.age = 76; s.birthYear = s.year - 76; s.clock.ticks += 58 * 12; s.year += 58;
        for (const p of s.people) { p.age += 58; if (['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Брат', 'Сестра'].includes(p.role)) p.alive = false; }
        const T = s.clock.ticks;
        const mk = (role, age, gender, parents) => { const p = person(role, age, gender, 'it'); p.city18 = 'Рим'; p.country = 'it'; p.birthYear = s.year - age; s.people.push(p); familyState27(); p.bio27.parents = parents.slice(); p.bio27.born = T - age * 12; for (const id of parents) { const q = s.people.find(x => x.id === id); if (q?.bio27 && !q.bio27.children.includes(p.id)) q.bio27.children.push(p.id); } p.privateCash = countries.it.cost; p.role = role; return p; };
        const spouse = person('Партнер', 78, 'm', 'it'); spouse.city18 = 'Рим'; spouse.married = true; s.people.push(spouse); spouse.alive = false;
        familyState27();
        const kid = mk('Ребенок', 50, 'f', ['player', spouse.id]);
        const zyat = person('Партнёр близкого', 52, 'm', 'it'); zyat.city18 = 'Рим'; zyat.country = 'it'; zyat.birthCountry = 'it'; s.people.push(zyat);
        s.family27.unions.push({ id: 'u-k', a: kid.id, b: zyat.id, status: 'together', since: T - 300, married270: T - 300 });
        familyState27();
        const g1 = mk('Внук', 20, 'm', [kid.id, zyat.id]);
        s.cash = countries.it.cost * 3;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); flushSave264(); render();
        const c = continueCandidates274().find(c => c.id === zyat.id);
        const out = { cand: c ? { label: c.label, inh: c.inheritance, dis: c.disabled } : null, zName: zyat.givenName166 || String(zyat.name).split(' ')[0] };
        if (!c) return out;
        const ok = continueAs274(zyat.id);
        const wife = s.people.find(p => p.id === kid.id), D = s.people.find(p => p.died274);
        out.ok = ok; out.name = s.name; out.dead = s.dead; out.wife = wife ? { role: wife.role, married: !!wife.married } : null;
        out.from = s.continuedFrom274?.label; out.kin339 = s.kin339 === undefined; out.grand = s.people.find(p => p.id === g1.id)?.role;
        out.dRole = D ? __lab(D) : null; out.own = !!s.ownKin2742;
        return out;
      });
      check(!BASE && r && r.cand && r.cand.label === 'Зять' && /не входит/.test(r.cand.inh) && !r.cand.dis, '5. в списке продолжения — зять (наследником не входит)', r);
      check(!BASE && r && r.ok && r.name === r.zName && !r.dead && r.wife && r.wife.role === 'Партнер' && r.wife.married && r.from === 'Тёща' && r.kin339, '5. продолжение за зятя: новый герой — он, жена — супруга, умершая — «Тёща», s.kin339 снят', r);
      check(!BASE && r && ['Ребенок', 'Сын'].includes(r.grand) && r.own, '5. внук умершей — его сын; своя родня у зятя появилась (ownKin2742)', r);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
    }

    // ---------- 6. Сцены ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3396, country: 'ru', gender: 'f' });
      const r = await ev(pg, () => {
        __adult(30); __month(); __month();
        const P = __partner('m'); __month();
        const out = {};
        const z = s.kin339;
        const theirs = inlawParents339(P).filter(inCountry339);
        for (const x of theirs) x.country = s.country;
        const mine = myParents339();
        for (const x of mine) { x.country = s.country; x.alive = true; }
        const tryWin = (q, pickRe) => {
          s.pending = [q]; const L0 = s.log.length;
          resolvePending();
          const open = $('#modal').open, title = document.querySelector('#modal h2,#modal h3')?.textContent || '';
          const btns = [...document.querySelectorAll('#modal .options button, #modal button')].map(b => b.textContent.trim());
          let clicked = false;
          if (pickRe) { const b = [...document.querySelectorAll('#modal button')].find(b => pickRe.test(b.textContent)); if (b) { b.click(); clicked = true; } }
          const rec = s.log.length > L0 ? s.log[0].title : null;
          if ($('#modal').open) closeModal(); s.pending = [];
          return { open, title, btns: btns.slice(0, 8), clicked, rec };
        };
        // «Праздничный стол».
        const tr0 = theirs[0] ? theirs[0].inner.affection : null;
        out.hol = tryWin({ type: 'hol339', n: P.id, y: s.year, since: s.clock.ticks }, /К родителям мужа/);
        out.holUp = theirs[0] ? theirs[0].inner.affection > tr0 : false;
        // «Совет»: шанс на кнопке = исход.
        const mo = theirs.find(p => p.gender === 'f') || theirs[0];
        if (mo) {
          const q = { type: 'adv339', n: mo.id, pid: P.id, why: 'baby', since: s.clock.ticks };
          const x = talkOdds339(P, mo), key = 'adv339|' + mo.id + '|' + q.since, ok = h2752('339|adv|talk|' + key) < x;
          const t0 = P.inner.trust, st0 = P.inner.strain;
          out.adv = tryWin(q, /поговорит с родителями/);
          out.advPct = out.adv.btns.some(b => b.includes(Math.round(x * 100) + '%'));
          out.advOk = ok ? (P.inner.trust > t0 && /Советов стало меньше/.test(s.log[0].text)) : (P.inner.strain > st0 && /Осадок/.test(s.log[0].text));
        }
        // «Выходные у родни» — герою-ребёнку: тётя.
        // «Новый человек»: у мамы новый партнёр — месяц ставит окно.
        const mom = mine.find(p => p.gender === 'f');
        if (mom) {
          const dad = mine.find(p => p.gender === 'm');
          for (const u of s.family27.unions) if ([u.a, u.b].includes(mom.id) && u.status === 'together') u.status = 'separated';
          if (dad) { /* развод: отец жив */ }
          const st = person('Партнёр близкого', mom.age + 2, 'm', s.country); st.city18 = mom.city18; s.people.push(st); enrichPerson(st);
          s.family27.unions.push({ id: 'u-st', a: mom.id, b: st.id, status: 'together', since: s.clock.ticks, married270: s.clock.ticks });
          z.last = -99; s.age = 16;
          __month(true);
          out.stepQ = s.pending.some(q => q.type === 'step339' && q.n === st.id) || (s.director277?.g?.held || []).some(h => h.q?.type === 'step339');
          out.stepLab = __lab(st);
          s.pending = []; if ($('#modal').open) closeModal();
          out.step = tryWin({ type: 'step339', n: st.id, par: mom.id, since: s.clock.ticks }, /^Принять/);
          s.age = 30;
          // «Уже знают»: новость (ребёнок) — снимок замечает её в месяце.
          const tel = mom;
          const baby = person('Ребенок', 0, 'f', s.country); baby.role = 'Ребенок'; baby.city18 = residenceCity(); s.people.push(baby);
          __month();
          out.news = s.kin339.news ? s.kin339.news.k : null;
          const aunt = s.people.find(p => p.alive && p.age >= 18 && (rr => rr && rr.kind === 'blood' && rr.u === 2 && rr.d === 1)(kinRelation274(kinGraph274(s), 'player', p.id))) || theirs[0];
          if (aunt) { aunt.country = s.country; out.nw = tryWin({ type: 'news339', n: aunt.id, tel: tel.id, k: 'baby', since: s.clock.ticks }, /родне — только от вас/); out.quiet = (s.kin339.quiet || {})[tel.id] > s.clock.ticks; }
          if (aunt) { s.age = 10; aunt.bond = 50; out.aunt = tryWin({ type: 'aunt339', n: aunt.id, since: s.clock.ticks }, /^Поехать/); s.age = 30; }
        }
        out.bad = __bad(); out.err = window.__err339 || null;
        return out;
      });
      check(!BASE && r && r.hol && r.hol.open && /Праздничный стол/.test(r.hol.title) && r.hol.clicked && r.hol.rec === 'Праздничный стол' && r.holUp, '6. «Праздничный стол»: окно, «К родителям мужа» — ближе к ним, запись', r && r.hol);
      check(!BASE && r && r.adv && r.adv.open && r.advPct && r.advOk, '6. «Совет · Имя»: «поговорит с родителями · N%» — шанс на кнопке = исход', r && { adv: r.adv, pct: r.advPct, ok: r.advOk });
      check(!BASE && r && r.stepQ && ['Отчим'].includes(r.stepLab) && r.step && r.step.open && r.step.rec && /^Новый человек · /.test(r.step.rec), '6. «Новый человек»: новый партнёр мамы — «Отчим», месяц ставит окно, «Принять» — запись', r && { q: r.stepQ, lab: r.stepLab, step: r.step });
      check(!BASE && r && r.news === 'baby' && r.nw && r.nw.open && r.nw.clicked && r.quiet, '6. «Уже знают»: новость о ребёнке замечена; «родне — только от вас» — мама молчит', r && { news: r.news, nw: r.nw, quiet: r.quiet });
      check(!BASE && r && r.aunt && r.aunt.open && r.aunt.clicked && r.aunt.rec && /^Выходные у родни · /.test(r.aunt.rec), '6. «Выходные у родни · Имя»: окно, «Поехать» — запись', r && r.aunt);
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '6. без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }

    // ---------- 7. Отрисовка не пишет ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3397, country: 'mx', gender: 'm' });
      const r = await ev(pg, () => {
        __adult(32); __month(); __month(); __partner('f'); __month(); __month();
        const A = SNAP();
        render(); kinMenu339(); const opts = [...document.querySelectorAll('#modal button')].map(b => b.textContent); if ($('#modal').open) closeModal(); render();
        for (const p of s.people.slice(0, 40)) { try { kinLabel2757(p); } catch (e) {} }
        const B = SNAP();
        const cat = actionCatalog24().some(a => a.id === 'kin339');
        return { same: A === B, diff: A === B ? [] : __diff(A, B), opts: opts.length, cat };
      });
      check(!BASE && r && r.same, '7. отрисовка, окно «Родня и свойственники» и подписи ничего не пишут', r && r.diff);
      check(!BASE && r && r.opts >= 2 && r.cat, '7. окно «Родня и свойственники» со списком; «Найти действие»', r);
      check(!errors.length, '7. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 8. Жизнь: старое сохранение — снимок, дальше сцены приходят сами ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3398, country: 'tr', gender: 'f' });
      const r = await ev(pg, () => {
        __adult(27);
        // «Старое сохранение»: у мамы уже есть новый партнёр — после снимка окна о нём нет.
        const mom = s.people.find(p => p.role === 'Мать' && p.alive);
        let st = null;
        if (mom) { for (const u of s.family27.unions) if ([u.a, u.b].includes(mom.id) && u.status === 'together') u.status = 'separated'; st = person('Партнёр близкого', mom.age + 1, 'm', s.country); st.city18 = mom.city18; s.people.push(st); enrichPerson(st); s.family27.unions.push({ id: 'u-old', a: mom.id, b: st.id, status: 'together', since: s.clock.ticks - 30, married270: s.clock.ticks - 30 }); }
        delete s.kin339;
        __month(true);
        const snapStep = !st || (s.kin339.st || {})[st.id] !== undefined && !s.pending.some(q => q.type === 'step339');
        s.pending = [];
        const P = __partner('m'); P.partnerSince = s.year;
        const seen = {};
        for (let i = 0; i < 60; i++) {
          __month(true);
          for (const q of s.pending) if (/339$/.test(q.type)) seen[q.type] = (seen[q.type] || 0) + 1;
          for (const h of s.director277?.g?.held || []) if (/339$/.test(h.q?.type || '')) seen[h.q.type] = (seen[h.q.type] || 0) + 1;
          s.pending = []; if (s.director277?.g) s.director277.g.held = []; if ($('#modal').open) closeModal();
          if (i === 20) { const b = person('Ребенок', 0, 'f', s.country); b.role = 'Ребенок'; b.city18 = residenceCity(); s.people.push(b); }
        }
        return { snapStep, seen, bad: __bad(), err: window.__err339 || null, pf: Object.keys(s.kin339.pf || {}).length };
      });
      check(!BASE && r && r.snapStep, '8. старое сохранение: отчим, который уже был, отмечен снимком — окна нет', r);
      check(!BASE && r && r.pf === 1 && Object.keys(r.seen).length >= 2, '8. 5 лет жизни с партнёром: родня партнёра заведена, сцены 339 приходят сами (не меньше двух видов)', r && r.seen);
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '8. без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }
    // ---------- 9. Находки проверки ----------
    if (want(9)) {
      // 9.1 Возраст тёть у пожилого героя: от года рождения родителя (не от возраста умершего), мать — 18–44.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 3399, country: 'in', gender: 'f' });
        const r = await ev(pg, () => {
          __adult(68);
          // Родители умерли давно: возраст замер на дне смерти, года рождения нет.
          for (const p of s.people) if (['Мать', 'Отец', 'Бабушка', 'Дедушка'].includes(p.role)) { const da = Math.max(40, p.age - 20); p.alive = false; p.died54 = { tick: s.clock.ticks - 240, year: s.year - 20, age: da }; p.age = da; delete p.birthYear; }
          __month(); __month();
          const g = kinGraph274(s), heroBY = s.year - s.age, rows = [];
          for (const p of s.people) {
            const rr = kinRelation274(g, 'player', p.id); if (!rr || rr.kind !== 'blood' || rr.u !== 2 || !(rr.d === 1 || rr.d === 2) || !(s.kin339.auIds || []).includes(p.id)) continue;
            const par = [...(g.parents.get(p.id) || [])].map(id => g.people.get(id)).find(x => x && x.gender === 'f');
            const pBY = par ? (par.birthYear ?? (par.alive !== false ? s.year - par.age : par.died54.year - par.died54.age)) : null;
            rows.push({ d: rr.d, age: p.age, by: p.birthYear, ok: p.age === s.year - p.birthYear, mAt: pBY != null ? p.birthYear - pBY : null, alive: p.alive });
          }
          const aunts = rows.filter(x => x.d === 1), cous = rows.filter(x => x.d === 2);
          const sides = {}; for (const id of s.kin339.auIds || []) { const p = s.people.find(x => x.id === id); const rr = kinRelation274(g, 'player', id); if (rr && rr.kind === 'blood' && rr.u === 2 && rr.d === 1) { const par = [...(g.parents.get(id) || [])][0]; sides[par] = (sides[par] || 0) + 1; } }
          return { heroBY, aunts, cous, maxSide: Math.max(0, ...Object.values(sides)), err: window.__err339 || null };
        });
        check(!BASE && r && r.aunts.every(x => x.ok && x.mAt >= 18 && x.mAt <= 44 && x.by < r.heroBY - 8) && r.cous.every(x => x.by <= 2200 && x.age >= 0 && x.by > r.heroBY - 40) && r.maxSide <= 2, '9.1 тёти пожилой героини — по году рождения родителя: старше героини, мать 18–44, двоюродные не из будущего; не больше двух на сторону', r);
        check(!errors.length, '9.1 без ошибок', errors);
        await ctx.close();
      }
      const { pg, ctx, errors } = await page(browser, { seed: 3396, country: 'ru', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(30); __month(); __month();
        const g0 = kinGraph274(s);
        const aunt = s.people.find(p => p.alive && p.age >= 20 && (rr => rr && rr.kind === 'blood' && rr.u === 2 && rr.d === 1)(kinRelation274(g0, 'player', p.id)));
        // 9.2 Ребёнок тёти — «Родственник» (двоюродный), а не «Потомок».
        if (aunt) {
          const sp = person('Партнёр близкого', aunt.age, aunt.gender === 'f' ? 'm' : 'f', s.country); s.people.push(sp); enrichPerson(sp);
          if (aunt.gender === 'f') aunt.age = 30;
          const u = { id: 'u-t9', a: aunt.id, b: sp.id, status: 'together', since: s.clock.ticks - 30, married270: 1, due: s.clock.ticks };
          s.family27.unions.push(u); familyState27(); aunt.bio27.childrenWish = 1; sp.bio27 ??= { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .5, childrenWish: 1, last: 0, born: 0, health: 90 };
          const n0 = s.people.length; birthKin27(u);
          const kids = s.people.slice(n0);
          out.kid = kids.map(k => ({ role: k.role, lab: __lab(k) }));
          // 9.6 Записи о дальней родне (двоюродные) — не обязательные: свадьба — обычная, рождение — рутина.
          const far = kids[0], near = myParents339()[0];
          if (far && near) {
            const Y = year277(), n0 = Y.n; Y.n = 12;
            out.must = { far: decide277('must', 'Свадьба · ' + far.name, false, 'Семья', '', false), near: decide277('must', 'Свадьба · ' + near.name, false, 'Семья', '', false) };
            Y.n = 0; out.must.birth = decide277('must', far.name + ' родилась', false, 'Семья', '', false); out.must.birthNear = decide277('must', near.name + ' родилась', false, 'Семья', '', false);
            Y.n = n0;
          }
        }
        // 9.4 «Выходные у родни» — не к той, у кого живёте.
        if (aunt) { aunt.country = s.country; aunt.bond = 60; const keep = s.housing.occupant; s.housing.occupant = aunt.id; s.age = 10; out.notHost = !auntsFor339().some(p => p.id === aunt.id); s.housing.occupant = keep; out.hostOff = auntsFor339().some(p => p.id === aunt.id); s.age = 30; }
        // 9.3 «Уже знают» — родители партнёра слышат (через месяц, не прямым открытием).
        const P = __partner('m'); __month();
        const theirs = inlawParents339(P); for (const x of theirs) { x.country = s.country; x.alive = true; }
        for (const p of s.people) { const rr = kinRelation274(kinGraph274(s), 'player', p.id); if (rr && rr.kind === 'blood' && rr.u === 2) p.alive = false; }
        const mom = myParents339().find(p => p.gender === 'f') || myParents339()[0];
        out.hear = mom ? hearers339(mom).map(p => __lab(p)) : [];
        let got = null;
        for (let k = 0; k < 8 && !got; k++) {
          s.kin339.news = { k: 'baby', t: s.clock.ticks - 1 }; s.kin339.last = -99;
          for (let i = 0; i < 3 && !got; i++) { __month(true); got = s.pending.find(q => q.type === 'news339') || (s.director277?.g?.held || []).map(h => h.q).find(q => q?.type === 'news339') || null; s.pending = []; if ($('#modal').open) closeModal(); s.kin339.news.t = s.clock.ticks - 1; }
        }
        out.newsTo = got ? __lab(s.people.find(p => p.id === got.n)) : null;
        if (got && mom) { s.pending = [{ ...got, tel: mom.id }]; resolvePending(); out.newsText = document.querySelector('#modal')?.textContent || ''; if ($('#modal').open) closeModal(); s.pending = []; }
        // 9.7 Лимиты — при показе: «Праздничный стол» не чаще раза в 3 года, «Выходные у родни» — не больше трёх.
        s.kin339.last = -99; s.kin339.hol = s.year - 1; const hm = holidayM303(s.country, s.year);
        const mBefore = s.clock.month; s.clock.month = hm;
        const z = s.kin339; const pend0 = s.pending.length; scenes339(z, s.clock.ticks); out.holTooSoon = !s.pending.some(q => q.type === 'hol339'); s.pending = []; s.clock.month = mBefore;
        s.age = 10; z.auN = 3; z.au2 = -999; z.last = -99; scenes339(z, s.clock.ticks); out.auntMax = !s.pending.some(q => q.type === 'aunt339'); s.pending = []; s.age = 30;
        // Окно, поставленное в очередь, лимитов не тратит; показ — тратит.
        z.last = -99; const before = JSON.stringify({ l: z.last, h: z.hol }); s.pending = [{ type: 'hol339', n: P.id, y: s.year, since: s.clock.ticks }];
        out.pushNoMark = JSON.stringify({ l: z.last, h: z.hol }) === before;
        resolvePending(); out.showMark = z.last === s.clock.ticks && z.hol === s.year; if ($('#modal').open) closeModal(); s.pending = [];
        // 9.8 Отчим до 6 лет — только запись; бывшая свекровь; busy339 ждёт окон 334 и 278.1.
        const L0 = s.log.length;
        const st = person('Партнёр близкого', mom.age, 'm', s.country); s.people.push(st); enrichPerson(st);
        for (const u of s.family27.unions) if ([u.a, u.b].includes(mom.id) && u.status === 'together') u.status = 'separated';
        s.family27.unions.push({ id: 'u-st9', a: mom.id, b: st.id, status: 'together', since: s.clock.ticks, married270: s.clock.ticks });
        s.age = 4; z.last = -99; scenes339(z, s.clock.ticks); s.age = 30;
        out.small = { q: s.pending.some(q => q.type === 'step339'), rec: s.log.slice(0, s.log.length - L0).find(e => /^Новый человек · /.test(e.title))?.text || null };
        s.pending = [{ type: 'arc334', n: 1 }]; out.busy334 = busy339(); s.pending = [{ type: 'kid2781' }]; out.busy2781 = busy339(); s.pending = [];
        const inl = inlawParents339(P)[0];
        P.role = 'Бывший партнер'; if (typeof endPair27579 === 'function') endPair27579(P, 'split'); P.role = 'Бывший партнер'; P.divorced = true; P.married = false; P.cohabit = false; if (P.aging58) delete P.aging58.lastSpouse58;
        out.ex = inl ? { lab: __lab(inl), rel: relative2757(inl), tree: kinTree27590(inl) } : null;
        out.jobText = kin339T.news.job; out.bad = __bad(); out.err = window.__err339 || null;
        return out;
      });
      check(!BASE && r && r.kid && r.kid.length && r.kid.every(k => k.role === 'Родственник' && /Двоюродн/.test(k.lab)), '9.2 ребёнок тёти — «Родственник» с подписью «Двоюродная сестра/брат», а не «Потомок»', r && r.kid);
      check(!BASE && r && r.must && r.must.far === false && r.must.near === true && r.must.birth === false && r.must.birthNear === true, '9.6 записи о дальней родне — не обязательные (свадьба двоюродной — в пределах лимита года, рождение — рутина)', r && r.must);
      check(!BASE && r && r.notHost && r.hostOff, '9.4 «Выходные у родни» — не к той тёте, у которой вы живёте', r && { notHost: r.notHost, hostOff: r.hostOff });
      check(!BASE && r && r.hear.some(l => ['Свекровь', 'Свёкор'].includes(l)) && ['Свекровь', 'Свёкор'].includes(r.newsTo) && /мама — /.test(r.newsText || ''), '9.3 «Уже знают»: родители партнёра слышат новость, окно ставит месяц; рассказала «мама — Имя»', r && { hear: r.hear, to: r.newsTo, t: (r.newsText || '').slice(0, 300) });
      check(!BASE && r && r.holTooSoon && r.auntMax && r.pushNoMark && r.showMark, '9.7 лимиты при показе: праздник не чаще раза в 3 года, «Выходные у родни» не больше трёх, постановка в очередь лимитов не тратит', r && { h: r.holTooSoon, a: r.auntMax, p: r.pushNoMark, s: r.showMark });
      check(!BASE && r && r.small && !r.small.q && r.small.rec, '9.8 новый партнёр мамы, когда вам 4 года, — только запись', r && r.small);
      check(!BASE && r && r.busy334 && r.busy2781, '9.8 сцены 339 ждут окон 334 и 278.1', r && { a: r.busy334, b: r.busy2781 });
      check(!BASE && r && r.ex && /^Бывш/.test(r.ex.lab) && r.ex.rel === false && r.ex.tree === false, '9.8 родня бывшего партнёра — «Бывшая свекровь», не родня для ухода и событий', r && r.ex);
      check(!BASE && r && /Держись\.»$/.test(r.jobText), '9.8 «Держись.» — с точкой', r && r.jobText);
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '9 без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
      // 9.5 Египетский партнёр героини из России: стиль имени свёкра — по партнёру (цепочка), а не по героине.
      {
        const { pg: pg2, ctx: ctx2, errors: e2 } = await page(browser, { seed: 4141, country: 'ru', gender: 'f' });
        const r5 = await ev(pg2, () => {
          __adult(30); __month(); __month();
          const P = person('Партнер', 31, 'm', 'eg'); P.city18 = residenceCity(); P.country = s.country; P.birthCountry = 'eg'; s.people.push(P); try { enrichPerson(P); } catch (e) {} P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.married = true; P.partnerSince = s.year; P.bond = 75;
          __month();
          const made = (s.kin339.pf?.[P.id] || []).map(id => s.people.find(p => p.id === id)).filter(Boolean);
          const dad = made.find(p => p.gender === 'm' && ['Свёкор'].includes(__lab(p)));
          return { chain: P.nameStyle271 || null, parts: P.surnameParts256 || [P.surname], dad: dad ? { given: dad.givenName166, name: dad.name, style: dad.nameStyle271 || null } : null };
        });
        check(!BASE && r5 && r5.dad && (r5.chain !== 'chain' || r5.dad.given === r5.parts[0] && r5.dad.style === 'chain'), '9.5 египетский партнёр: свёкор назван по цепочке партнёра (его имя — второе в цепочке)', r5);
        check(!e2.length, '9.5 без ошибок', e2);
        await ctx2.close();
      }
    }
    // ---------- 10. Стык с 338 «Забота о пожилых II» ----------
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3410, country: 'ru', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40); __month(); __month();
        const P = __partner('m'); P.bio27 = { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .5, childrenWish: 0, last: 0, born: 0, health: 90 };
        __month();
        const ins = inlawParents339(P), inl = ins.find(p => p.gender === 'f') || ins[0];
        // 11. Связь партнёра с родителями: bio27.parents (если bio27 был без родителей); childOf338 видит ребёнка.
        out.parents = (P.bio27.parents || []).length;
        out.childOf = typeof childOf338 === 'function' ? !!(inl && childOf338(inl, P)) : null;
        // 9. Просьбы о помощи: тёте — нет, маме — да.
        const g = kinGraph274(s);
        const mom = myParents339().find(p => p.gender === 'f') || myParents339()[0];
        let aunt = s.people.find(p => p.alive && (rr => rr && rr.kind === 'blood' && rr.u === 2 && rr.d === 1)(kinRelation274(g, 'player', p.id)));
        if (!aunt && mom) { const gps = [...(g.parents.get(mom.id) || [])].map(id => s.people.find(p => p.id === id)).filter(Boolean); if (gps.length) { aunt = makeSibling274(gps, mom.age + 3, 'f', { country: s.country, city: residenceCity() }); aunt.role = 'Тетя'; } }
        out.ok = { mom: askOk339(mom), inl: null, aunt: aunt ? askOk339(aunt) : null };
        const asks = q => { if (!q) return null; q.alive = true; q.age = 88; q.country = s.country; q.city18 = residenceCity(); if (q.bio27) q.bio27.health = 25; q.bond = 60; const A = updateAging58(q); A.lastRequest = -99; if (A.care) A.care = null; const n0 = generations58().requests.length; elderCareMonth58(q); return { need: A.need, asked: generations58().requests.slice(n0).some(x => x.person === q.id) }; };
        out.ok.inl = inl ? askOk339(inl) : null; out.auntAsk = asks(aunt);
        // 12. Свёкры в больнице — без «Праздничного стола» и «Совета».
        if (inl) {
          for (const x of ins) { x.country = s.country; x.alive = true; x.age = 66; }
          for (const x of myParents339()) { x.country = s.country; x.age = 68; }
          const z = s.kin339; z.last = -99; z.hol = -99; const keepM = s.clock.month; s.clock.month = holidayM303(s.country, s.year);
          for (const x of ins) x.parentHealth143 = { status: 'active', name: 'Перелом', careUnavailableUntil: s.clock.ticks + 3 };
          P.partnerSince = s.year; s.pending = []; scenes339(z, s.clock.ticks);
          out.frail = { hol: s.pending.some(q => q.type === 'hol339'), adv: s.pending.some(q => q.type === 'adv339') };
          s.pending = []; for (const x of ins) delete x.parentHealth143; s.clock.month = keepM;
        }
        // 10. busy338 ↔ busy339.
        s.pending = [{ type: 'hol339', n: P.id }]; out.b338 = typeof busy338 === 'function' ? busy338() : null;
        s.pending = [{ type: 'el338', n: P.id }]; out.b339 = busy339(); s.pending = [];
        // 8. Бывшие свёкры: ни просьб, ни «договориться с родственником · брат бывшего мужа».
        const sib = s.people.find(p => (s.kin339.pf?.[P.id] || []).includes(p.id) && !ins.includes(p));
        P.role = 'Бывший партнер'; if (typeof endPair27579 === 'function') endPair27579(P, 'split'); P.role = 'Бывший партнер'; P.divorced = true; P.married = false; P.cohabit = false;
        out.exAsk = asks(inl);
        if (sib && mom) { sib.alive = true; sib.age = 40; sib.country = s.country; sib.city18 = mom.city18; sib.inner.trust = 70; if (sib.bio27) sib.bio27.health = 90; if (sib.aging58) sib.aging58.need = 0; out.exHelp = elderHelpers58(mom).some(q => q.id === sib.id); out.exSib = __lab(sib); }
        out.bad = __bad(); out.err = window.__err339 || null;
        return out;
      });
      check(!BASE && r && r.parents === 2 && r.childOf === true, '10. партнёр — ребёнок своих родителей: bio27.parents прописан, childOf338 видит', r && { p: r.parents, c: r.childOf });
      check(!BASE && r && r.ok.mom === true && r.ok.inl === true && r.ok.aunt === false && r.auntAsk && r.auntAsk.need > 0 && !r.auntAsk.asked, '10. просьбы о помощи в быту: маме и свекрови можно, тёте — нет (месяц ухода её не спрашивает)', r && { ok: r.ok, a: r.auntAsk });
      check(!BASE && r && r.frail && !r.frail.hol && !r.frail.adv, '10. свёкры в больнице — без «Праздничного стола» и «Совета»', r && r.frail);
      check(!BASE && r && r.b338 === true && r.b339 === true, '10. 338 и 339 ждут окон друг друга', r && { a: r.b338, b: r.b339 });
      check(!BASE && r && r.exAsk && !r.exAsk.asked && r.exHelp === false, '10. бывшие свёкры: просьб нет, брат бывшего мужа не помощник', r && { ask: r.exAsk, help: r.exHelp, lab: r.exSib });
      check(!BASE && r && !r.bad.length && !r.err && !errors.length, '10. без NaN и ошибок', { bad: r && r.bad, err: r && r.err, errors });
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
