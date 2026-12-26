// Проверки сборки 530 «Продолжение за дальнюю родню» (continue530-data.js, continue530.js).
//   node tools/verify530_continue.js            — с индексом цен 294
//   INF=off node tools/verify530_continue.js    — без индекса
//   BASE=1 — index.html без continue530*.js: проверки нового поведения падают.  ONLY=2,5 — только разделы.
// Игра раздаётся с диска. Под navigator.webdriver новое включает window.__cont530On.
//  0. Подключение, офлайн-список, кэш, text_audit, без Math.random, lookbehind и верхних let/var, документы.
//  1. Флаг выключен: список продолжения и s как без файлов.
//  2. Бабушка: в списке, продолжение — умерший «Внук/Внучка», мама героя — «Дочь»; деньги 27545, дом, без NaN.
//     Прадед в 99 лет — серой строкой с причиной.
//  3. Пара племянника: в списке (по близости), продолжение — умерший «Тётя/Дядя мужа», племянник — партнёр.
//  4. Внучатый племянник (ребёнок): в списке, живёт у родителя, продолжение — родители «Мать» и «Отец»; у брата умершей
//     новых детей нет (тёти 339 в продолжении задним числом не заводятся).
//  2–6: людей не стало вдвое, родни без причины по древу (relative2757 без kinRelation274 и не сводные) нет.
//  5. Сводный брат: подпись в жизни, в списке, продолжение — умершая «Сводная сестра» (и в первой записи, и в досье),
//     его мать — «Мать», папа умершей — «Отчим», брат умершей — «Сводный брат».
//  6. Двоюродная сестра: в списке, продолжение — умерший «Двоюродный брат».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="continue530(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',').map(Number)) : null;
const want = n => !ONLY || ONLY.has(n);
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'ru', seed = 530, age = '18', gender = 'f', inf = process.env.INF || '', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(on => { window.__kin339On = true; if (on) window.__cont530On = true; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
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
    window.__save0 = window.save; window.__flush0 = window.flushSave264; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = to => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    // Человек с родителями по древу (bio27.parents).
    window.__mk = (role, age, gender, parents = [], bond = 55) => {
      const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p);
      try { enrichPerson(p); } catch (e) {}
      p.role = role; p.age = age; p.gender = gender; p.alive = true; p.bond = bond; p.birthYear = s.year - age;
      p.bio27 = p.bio27 || {}; p.bio27.parents = [...parents]; p.bio27.children = p.bio27.children || [];
      for (const id of parents) { const q = s.people.find(x => x.id === id); if (q) { q.bio27 = q.bio27 || {}; q.bio27.children = [...(q.bio27.children || []), p.id]; } }
      if (p.inner) { p.inner.trust = bond; p.inner.affection = bond; p.inner.strain = 5; }
      return p;
    };
    window.__union = (a, b, married = true) => { s.family27 = s.family27 || {}; s.family27.unions = s.family27.unions || []; s.family27.unions.push({ id: 'u530-' + a.id + '-' + b.id, a: a.id, b: b.id, status: 'together', since: s.clock.ticks - 60, married270: married ? 1 : undefined }); if (married) { a.npcMarried54 = true; b.npcMarried54 = true; } };
    window.__lab = p => (typeof kinLabel2757 === 'function' ? kinLabel2757(p) : p.role);
    window.__par = () => s.people.filter(p => p.alive && ['Мать', 'Отец'].includes(p.role));
    window.__kill = () => {
      window.save = __save0; window.flushSave264 = __flush0;
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      try { estateObserve58(); } catch (e) {}
      save(); flushSave264(); render();
    };
    window.__cand = id => { const c = continueCandidates274().find(c => c.id === id); return c ? { label: c.label, disabled: c.disabled || '', minor: c.minor?.kind || null, order: c.order } : null; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // После продолжения: три месяца без ошибок.
    // Родня без причины: живой человек, которого игра считает роднёй (relative2757), а древо — нет (и не сводный).
    window.__kinOdd = () => { const g = kinGraph274(s), out = []; for (const p of s.people) { if (p.alive === false || !(typeof relative2757 === 'function' && relative2757(p))) continue; if (kinRelation274(g, 'player', p.id)) continue; if (typeof stepVia530 === 'function' && stepVia530(g, 'player', p.id)) continue; out.push(p.name + ':' + p.role); } return out; };
    window.__dups = () => { const ids = s.people.map(p => p.id); return ids.filter((id, i) => ids.indexOf(id) !== i || id === 'player'); };
    window.__after = () => { const c0 = s.cash, sv = s.savings27545 || null, odd0 = __kinOdd(), dup0 = __dups(); window.save = function () { return true; }; window.flushSave264 = function () {}; s.clock.running = false; for (let i = 0; i < 3; i++) __month(); render(); return { bad: __bad(), c0, svOk: !sv || Number.isFinite(sv.est) && Number.isFinite(sv.had), cash: s.cash, sav: !!sv, home: s.housing?.mode || null, age: s.age, dead: !!s.dead, odd0, odd: __kinOdd(), dup: [...dup0, ...__dups()] }; };
    window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'savedAt') ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const diffs = (A, B) => { const x = JSON.parse(A), y = JSON.parse(B), out = []; const walk = (u, v, p) => { if (out.length > 8 || u === v) return; if (typeof u !== 'object' || typeof v !== 'object' || !u || !v) { out.push(p + ': ' + JSON.stringify(u)?.slice(0, 60) + ' → ' + JSON.stringify(v)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) walk(u[k], v[k], p + '.' + k); }; walk(x, y, 's'); return out; };

// Семья для разделов 1–6: героиня 40 лет, мама и папа; бабушка 75 и прадед 99 (по маме), брат с женой, племянник с
// женой и сыном 6 лет, тётя (дочь бабушки) с дочерью-кузиной; у папы — вторая жена (мачеха), её сын — сводный брат.
const FAMILY = () => {
  __grow(40);
  const [mum, dad] = [__par().find(p => p.gender === 'f'), __par().find(p => p.gender === 'm')];
  mum.age = 66; dad.age = 68;
  const gm = s.people.find(p => p.alive && p.role === 'Бабушка' && (mum.bio27?.parents || []).includes(p.id)) || __mk('Бабушка', 88, 'f');
  if (!(mum.bio27.parents || []).includes(gm.id)) { mum.bio27.parents = [...(mum.bio27.parents || []), gm.id]; }
  gm.age = 88; gm.alive = true; gm.birthYear = s.year - 88; gm.bio27 = gm.bio27 || {}; gm.bio27.children = [...new Set([...(gm.bio27.children || []), mum.id])];
  const ggf = __mk('Родственник', 99, 'm', [], 50); gm.bio27.parents = [ggf.id]; ggf.bio27.children = [gm.id];
  const bro = __mk('Брат', 44, 'm', [mum.id, dad.id], 60);
  const sil = __mk('Знакомый', 43, 'f', [], 45); __union(bro, sil);
  const nep = __mk('Племянник', 22, 'm', [bro.id, sil.id], 55);
  const nw = __mk('Знакомый', 23, 'f', [], 40); __union(nep, nw);
  const gn = __mk('Родственник', 6, 'm', [nep.id, nw.id], 45); gn.privateCash = 0;
  const aunt = __mk('Тетя', 62, 'f', [gm.id], 50);
  const cous = __mk('Родственник', 35, 'f', [aunt.id], 45);
  // Папа с мамой в разводе: у папы новая жена, её сын от прошлого брака — сводный брат.
  const sm = __mk('Знакомый', 60, 'f', [], 35); __union(dad, sm);
  const ss = __mk('Знакомый', 38, 'm', [sm.id], 40);
  const ggfOld = __mk('Родственник', 99, 'm', [], 50); // ещё один 99-летний (без связи): в список не попадает
  ggfOld.alive = false;
  return { mum: mum.id, dad: dad.id, gm: gm.id, ggf: ggf.id, bro: bro.id, sil: sil.id, nep: nep.id, nw: nw.id, gn: gn.id, aunt: aunt.id, cous: cous.id, sm: sm.id, ss: ss.id };
};
async function fam(browser, o = {}) { const P = await page(browser, o); const ids = await ev(P.pg, FAMILY); P.ids = ids; return P; }

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без continue530*.js' : 'код: continue530*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('continue530-data.js'), j = order.indexOf('continue530.js'), f = order.indexOf('fixes27590-data.js');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('step363.js') && j > order.indexOf('kin339.js') && require('./order_check').tail(order, j, f), '0. continue530-data.js и continue530.js — после 339 и 363, перед fixes27590-data.js');
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['continue530.js', 'continue530-data.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 399), '0. имя кэша поднято (317.399 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'continue530-data\.js'/.test(ta), '0. continue530-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'continue530.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. continue530.js: без Math.random, lookbehind и верхних let/var');
      const cl = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /continue530/.test(cl) && fs.existsSync(path.join(ROOT, 'CHANGES-530.txt')), '0. CLAUDE.md и CHANGES-530.txt');
      const L = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
      check(BASE || /name:'(\d+)'/.test(L) && Number(/name:'(\d+)'/.exec(L)[1]) >= 530, '0. build414 — не меньше 530');
    }

    // ---------- 1. Флаг выключен ----------
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors, ids } = await fam(browser, { on: false, index, seed: 5301 });
        const r = await ev(pg, ids => {
          for (let i = 0; i < 4; i++) __month();
          const lab = __lab(s.people.find(p => p.id === ids.ss));
          __kill();
          const list = continueCandidates274().map(c => [c.id, c.label, c.disabled || '', c.order]);
          return { snap: SNAP(), list, lab };
        }, ids);
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap, '1. флаг выключен: s побайтово как без continue530*.js (семья, 4 месяца, смерть)', a.r.error || b.r.error || diffs(a.r.snap, b.r.snap));
      check(JSON.stringify(a.r.list) === JSON.stringify(b.r.list) && a.r.lab === b.r.lab, '1. флаг выключен: список продолжения и подписи прежние', [a.r.list.length, b.r.list.length, a.r.lab, b.r.lab]);
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    // ---------- 2. Бабушка; прадед в 99 ----------
    if (want(2)) {
      const { pg, ctx, errors, ids } = await fam(browser, { seed: 5302 });
      const r = await ev(pg, ids => {
        const out = {};
        __kill();
        out.gm = __cand(ids.gm); out.ggf = __cand(ids.ggf);
        out.list = continueCandidates274().map(c => c.label);
        const ok = continueAs274(ids.gm);
        out.ok = ok;
        const D = s.people.find(p => p.died274), mum = s.people.find(p => p.id === ids.mum), bro = s.people.find(p => p.id === ids.bro);
        out.D = D ? __lab(D) : null; out.mum = mum ? [mum.role, __lab(mum)] : null; out.bro = bro ? __lab(bro) : null;
        out.age = s.age; out.from = s.continuedFrom274?.label;
        out.after = __after();
        return out;
      }, ids);
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && r.gm && r.gm.label === 'Бабушка' && !r.gm.disabled, '2. бабушка — в списке продолжения', r.error || r.gm);
      check(r.ggf && /Прадедушка/.test(r.ggf.label) && /меньше года/.test(r.ggf.disabled), '2. прадед в 99 — в списке серой строкой с причиной', r.ggf);
      check(r.ok && /^Внучка$/.test(r.D || '') && r.mum && r.mum[0] === 'Ребенок' && r.mum[1] === 'Дочь' && r.bro === 'Внук' && r.from === 'Внучка', '2. продолжение за бабушку: умершая — «Внучка», мама — «Дочь», брат — «Внук»', r);
      check(r.after && !r.after.bad.length && Number.isFinite(r.after.cash) && r.after.sav && r.after.svOk && Number.isFinite(r.after.c0) && r.after.c0 > 0 && r.after.home && !r.after.dead, '2. после продолжения: сбережения 27545 (деньги на счёте), жильё, три месяца без NaN', r.after);
      check(r.after && !r.after.dup.length && !r.after.odd0.length && !r.after.odd.length, '2. людей не стало вдвое, родни без причины по древу нет (сразу и через три месяца)', r.after && { dup: r.after.dup, odd0: r.after.odd0, odd: r.after.odd });
      check(!errors.length, '2. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Пара племянника ----------
    if (want(3)) {
      const { pg, ctx, errors, ids } = await fam(browser, { seed: 5303 });
      const r = await ev(pg, ids => {
        const out = {};
        // Жена брата с близостью ниже порога — не в списке; жена племянника — в списке.
        s.people.find(p => p.id === ids.sil).bond = 10;
        __kill();
        out.nw = __cand(ids.nw); out.sil = __cand(ids.sil); out.nep = __cand(ids.nep);
        const ok = continueAs274(ids.nw);
        out.ok = ok;
        const D = s.people.find(p => p.died274), nep = s.people.find(p => p.id === ids.nep), gn = s.people.find(p => p.id === ids.gn);
        out.D = D ? __lab(D) : null; out.nep = nep ? [nep.role, !!nep.married] : null; out.gn = gn ? [gn.role, __lab(gn)] : null;
        out.after = __after();
        return out;
      }, ids);
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && r.nw && /Жена племянника/.test(r.nw.label) && !r.nw.disabled, '3. жена племянника — в списке продолжения', r.error || r.nw);
      check(!r.sil, '3. жена брата с близостью ниже порога — не в списке', r.sil);
      check(r.ok && /^Тётя мужа$/.test(r.D || '') && r.nep && r.nep[0] === 'Партнер' && r.nep[1] && r.gn && r.gn[1] === 'Сын', '3. продолжение: умершая — «Тётя мужа», племянник — муж, внучатый племянник — «Сын»', r);
      check(r.after && !r.after.bad.length && Number.isFinite(r.after.cash) && r.after.sav && r.after.svOk && r.after.c0 > 0, '3. после продолжения: сбережения 27545 (деньги на счёте), три месяца без NaN', r.after);
      check(r.after && !r.after.dup.length && !r.after.odd0.length && !r.after.odd.length, '3. людей не стало вдвое, родни без причины по древу нет (сразу и через три месяца)', r.after && { dup: r.after.dup, odd0: r.after.odd0, odd: r.after.odd });
      check(!errors.length, '3. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Внучатый племянник (ребёнок) ----------
    if (want(4)) {
      const { pg, ctx, errors, ids } = await fam(browser, { seed: 5304 });
      const r = await ev(pg, ids => {
        const out = {};
        __kill();
        out.gn = __cand(ids.gn);
        const ok = continueAs274(ids.gn);
        out.ok = ok;
        // «Призраки» 27595: тёти и дяди 339 у нового героя не заводятся задним числом — у брата умершей (дедушки нового
        // героя) детей ровно столько, сколько было в прежней жизни (раньше появлялась новая «тётя»).
        { const fr = familySizeRoll274; familySizeRoll274 = () => 4; try { const z = st339(); z.au = null; aunts339(); } catch (e) { out.auErr = String(e); } finally { familySizeRoll274 = fr; } }
        out.ghosts = s.people.filter(p => (p.bio27?.parents || []).some(id => id === ids.bro || id === ids.sil) && p.id !== ids.nep).map(p => p.name);
        const D = s.people.find(p => p.died274), nep = s.people.find(p => p.id === ids.nep), nw = s.people.find(p => p.id === ids.nw);
        out.D = D ? __lab(D) : null; out.par = [nep?.role, nw?.role]; out.home = s.housing?.mode; out.occ = s.housing?.occupant;
        out.after = __after();
        return out;
      }, ids);
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && r.gn && /Внучатый племянник/.test(r.gn.label) && r.gn.minor === 'parent', '4. внучатый племянник 6 лет — в списке, будет жить у родителя', r.error || r.gn);
      check(r.ok && /Двоюродная бабушка/.test(r.D || '') && r.par[0] === 'Отец' && r.par[1] === 'Мать' && r.home === 'parents', '4. продолжение: умершая — «Двоюродная бабушка», живёт с родителями', r);
      check(r.ok && !r.auErr && Array.isArray(r.ghosts) && !r.ghosts.length, '4. у брата умершей не появляются новые дети (тёти 339 задним числом не заводятся)', [r.auErr, r.ghosts]);
      check(r.after && !r.after.bad.length && Number.isFinite(r.after.cash) && !r.after.sav && r.after.c0 === 0, '4. ребёнку сбережений 27545 нет (деньги — у родителей), три месяца без NaN', r.after);
      check(r.after && !r.after.dup.length && !r.after.odd0.length && !r.after.odd.length, '4. людей не стало вдвое, родни без причины по древу нет (сразу и через три месяца)', r.after && { dup: r.after.dup, odd0: r.after.odd0, odd: r.after.odd });
      check(!errors.length, '4. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Сводный брат ----------
    if (want(5)) {
      const { pg, ctx, errors, ids } = await fam(browser, { seed: 5305 });
      const r = await ev(pg, ids => {
        const out = {};
        out.life = __lab(s.people.find(p => p.id === ids.ss));
        out.sm = __lab(s.people.find(p => p.id === ids.sm));
        __kill();
        out.ss = __cand(ids.ss); out.smCand = __cand(ids.sm);
        const ok = continueAs274(ids.ss);
        out.ok = ok;
        const D = s.people.find(p => p.died274), sm = s.people.find(p => p.id === ids.sm), dad = s.people.find(p => p.id === ids.dad), bro = s.people.find(p => p.id === ids.bro);
        out.D = D ? [D.role, __lab(D), D.kin274] : null; out.sm2 = sm ? [sm.role, __lab(sm)] : null; out.dad = dad ? __lab(dad) : null;
        out.bro = bro ? [bro.role, __lab(bro), bro.bond, !!bro.inherited274] : null; out.from = s.continuedFrom274?.label;
        out.first = (s.log.find(e => e.title === 'История семьи продолжается') || {}).text || ''; out.dos = s.dossier87?.continuedFrom274?.label || null;
        out.after = __after();
        return out;
      }, ids);
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && r.life === 'Сводный брат', '5. подпись в жизни — «Сводный брат»', r.error || r.life);
      check(r.ss && r.ss.label === 'Сводный брат' && !r.ss.disabled && !r.smCand, '5. сводный брат — в списке продолжения, мачеха — нет', [r.ss, r.smCand]);
      check(r.ok && r.D && r.D[1] === 'Сводная сестра' && r.from === 'Сводная сестра' && r.sm2 && r.sm2[1] === 'Мать' && r.dad === 'Отчим', '5. продолжение: умершая — «Сводная сестра», его мать — «Мать», папа умершей — «Отчим»', r);
      check(r.ok && /^Сводная сестра — /.test(r.first || '') && (r.dos == null || r.dos === 'Сводная сестра'), '5. первая запись «История семьи продолжается» и досье — «Сводная сестра — …», а не «Родственник»', [r.first && r.first.slice(0, 80), r.dos]);
      check(r.bro && r.bro[1] === 'Сводный брат' && r.bro[0] === 'Родственник' && r.bro[2] >= 25 && !r.bro[3], '5. брат умершей — тоже «Сводный брат» с близостью дальней родни', r.bro);
      check(r.after && !r.after.bad.length && Number.isFinite(r.after.cash) && r.after.sav && r.after.svOk && r.after.c0 > 0, '5. сбережения 27545, три месяца без NaN', r.after);
      check(r.after && !r.after.dup.length && !r.after.odd0.length && !r.after.odd.length, '5. людей не стало вдвое, родни без причины по древу нет (сразу и через три месяца)', r.after && { dup: r.after.dup, odd0: r.after.odd0, odd: r.after.odd });
      check(!errors.length, '5. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Двоюродная сестра ----------
    if (want(6)) {
      const { pg, ctx, errors, ids } = await fam(browser, { seed: 5306, gender: 'm' });
      const r = await ev(pg, ids => {
        const out = {};
        __kill();
        out.c = __cand(ids.cous);
        const ok = continueAs274(ids.cous);
        out.ok = ok;
        const D = s.people.find(p => p.died274), aunt = s.people.find(p => p.id === ids.aunt);
        out.D = D ? __lab(D) : null; out.aunt = aunt ? __lab(aunt) : null;
        out.after = __after();
        return out;
      }, ids);
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && r.c && r.c.label === 'Двоюродная сестра' && !r.c.disabled, '6. двоюродная сестра — в списке продолжения', r.error || r.c);
      check(r.ok && r.D === 'Двоюродный брат' && r.aunt === 'Мать', '6. продолжение: умерший — «Двоюродный брат», тётя — «Мать»', r);
      check(r.after && !r.after.bad.length && Number.isFinite(r.after.cash), '6. три месяца без NaN', r.after);
      check(r.after && !r.after.dup.length && !r.after.odd0.length && !r.after.odd.length, '6. людей не стало вдвое, родни без причины по древу нет (сразу и через три месяца)', r.after && { dup: r.after.dup, odd0: r.after.odd0, odd: r.after.odd });
      check(!errors.length, '6. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
