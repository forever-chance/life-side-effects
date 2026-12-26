// Проверки сборки 543 «Люди и отношения» (people543-data.js, people543.js).
//   node tools/verify543_people.js            — с индексом цен 294
//   INF=off node tools/verify543_people.js    — без индекса
//   BASE=1 — index.html без people543*.js: проверки нового поведения падают. ONLY=1,2… — разделы.
//  0. Подключение.  1. Без window.__ppl543On — s побайтово как без файлов 543.
//  2. Долгие цели людей: ставятся, исход по настоящему миру (работа, ребёнок), запись о близком.
//  3. «Кто был рядом»: после арки 334 — помогавший и тот, с кем живёте, помнят год; карточка «Трудные годы».
//  4. Неравный уход: кто ухаживал за мамой, получает больше наследства; доли в сумме 1; запись «Доля за заботу».
//  5. Завещание: строка «Ухаживали за вами».  6. Карточка «Романтика» с причиной.
//  7. Настройка «Подсказки о близких».  8. Людям мира: черты и адаптация в симпатии 316, строка адаптации.
//  9. Жизнь 18→40 со всем включённым: без ошибок и NaN.
// 10. Продолжение 274: выбор подсказок и учёт ухода за родителями — из прежней жизни, с заменой id (ревью).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO543 = INDEX0.replace(/<script src="people543(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO543 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && (!ok || process.env.SHOW) ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 484, gender = 'f', on = true, index = INDEX, money = false, lvl = 'some' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__ppl543On = 1; window.__care447On = 1; window.__fate334On = 1; window.__elder338On = 1; }, on);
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


function SETUP() {
  window.__kin = (role, o = {}) => {
    const g = o.gender || (role === 'Сестра' || role === 'Мать' ? 'f' : 'm');
    const P = person(role, o.age ?? 32, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
    P.role = role; P.alive = true; P.gender = g; P.age = o.age ?? 32; P.country = s.country; P.city18 = residenceCity();
    P.bond = o.bond ?? 80; P.inner.trust = o.trust ?? 80; P.inner.affection = 70; P.inner.strain = 5; P.married = false; P.cohabit = !!o.cohabit;
    if (o.parents) P.bio27 = { ...(P.bio27 || {}), parents: o.parents };
    return P;
  };
  window.__card = p => { try { const c = personBuild2731(p, { opts: [], raw2731: null }); return { rows: c.rows, more: c.more }; } catch (e) { return { err: String(e) }; } };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без people543*.js' : 'код: people543*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('people543-data.js'), j = order.indexOf('people543.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d > 0 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. people543*.js — перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['people543.js', 'people543-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(raw), '0. offline-assets.json: оба файла, по порядку, одна строка');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 414), '0. кэш 317.414 или новее');
      check(BASE || /LIVE_DATA = \{[^}]*'people543-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'people543-data\.js'/.test(D('tools/text_audit.py')), '0. people543-data.js — в LIVE_DATA и MARKUP_FILES');
      const src = BASE ? '' : D('people543.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /people543: 543/.test(D('tools/order_check.js')), '0. order_check: LATE.people543');
      check(BASE || /people543/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Люди и отношения с 543/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-543.txt')), '0. CLAUDE.md и CHANGES-543.txt');
      check(BASE || /\['543',/.test(D('ui453-data.js')), '0. «Что нового» — 543');
    }
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 5431 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => { __adult(40); __kin('Брат', { age: 36 }); __kin('Друг', { age: 38 }); for (let i = 0; i < 30; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO543, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__ppl543On — s побайтово как без файлов 543', typeof a.r === 'string' && typeof b.r === 'string' ? __diffNode(a.r, b.r) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    if (want(2)) {
      const b = await page(browser, { seed: 5432 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(40); const out = {};
        const ps = [0, 1, 2, 3, 4, 5].map(i => { const p = __kin(i % 2 ? 'Брат' : 'Сестра', { age: 28 + i }); p.occupation = 'Инженер'; return p; });
        for (let i = 0; i < 120 && !ps.some(p => p.goal543); i++) __month();
        out.started = ps.filter(p => p.goal543).map(p => p.goal543.k);
        // исход: работа
        const p = ps[0]; p.goal543 = { k: 'career', t0: s.clock.ticks, until: s.clock.ticks + 40, st: 'on', c0: 'Инженер' };
        p.occupation = 'Ведущий инженер'; const L = s.log.length; __month();
        out.career = p.goal543.st; out.rec = s.log.slice(0, s.log.length - L).map(e => e.title).filter(x => /Добились своего/.test(x));
        out.card = JSON.stringify(__card(p).rows);
        // исход: ребёнок
        const q = ps[1]; q.goal543 = { k: 'kids', t0: s.clock.ticks, until: s.clock.ticks + 1, st: 'on', c0: 0 };
        out.kids0 = (() => { __month(); return q.goal543.st; })();
        q.goal543 = { k: 'kids', t0: s.clock.ticks, until: s.clock.ticks + 30, st: 'on', c0: 0 };
        const k = person('Ребенок', 0, 'f', s.country); k.bio27 = { parents: [q.id] }; s.people.push(k); __month();
        out.kids1 = q.goal543.st; out.bad = __bad();
        return out;
      });
      check(!BASE && r.started && r.started.length > 0, '2. долгие цели ставятся близким', r);
      check(!BASE && r.career === 'done' && r.rec.length === 1, '2. работа сменилась — цель сбылась, запись о близком', r);
      check(!BASE && /Долгая цель/.test(r.card) && /Добил/.test(r.card), '2. карточка — «Долгая цель · Добился…»', r.card);
      check(!BASE && r.kids0 === 'fail' && r.kids1 === 'done', '2. ребёнок — по bio27: без него срок вышел, с ним — сбылось', r);
      check(!BASE && !r.bad?.length, '2. без NaN', r.bad);
      check(!b.errors.length, '2. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(3)) {
      const b = await page(browser, { seed: 5433 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(40); const out = {};
        __month();
        const P = __kin('Партнер', { age: 41, gender: s.gender === 'f' ? 'm' : 'f', cohabit: true }); P.role = 'Партнер'; P.cohabit = true;
        const F = __kin('Друг', { age: 39 });
        const z = s.fate334 || (s.fate334 = { done: [], arc: null, own: [], seen: {} }); z.done = z.done || [];
        const t = s.clock.ticks, A = { n: 77, t0: t - 6, who: null, what: 'не стало работы', help: { [F.id]: 'time' }, came: {}, no: {}, g: 'work', src: 'own', p0: null, picks: [], at: [], i: 0, until: t, m: 1 };
        z.arc = A; endArc334(z, A, t);
        out.f = F.arc543; out.p = P.arc543; out.lw = livesWith75(P);
        out.card = JSON.stringify(__card(F).more);
        return out;
      });
      check(!BASE && r.f && r.f[0]?.how === 'help', '3. помогавший помнит год', r);
      check(!BASE && (!r.lw || (r.p && r.p[0]?.how === 'near')), '3. тот, с кем живёте, тоже помнит («пережили вместе»)', r);
      check(!BASE && /Трудные годы/.test(r.card) && /не стало работы/.test(r.card), '3. карточка — «Трудные годы»', r.card);
      check(!b.errors.length, '3. ошибок нет', b.errors);
      await b.ctx.close();
    }
    for (const on of [true, false]) if (want(4)) {
      const b = await page(browser, { seed: 5434, on });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(45); const out = {};
        let M = s.people.find(p => p.role === 'Мать');
        if (!M) M = __kin('Мать', { age: 75 });
        M.alive = true; M.age = 75; M.country = s.country; M.city18 = residenceCity(); M.privateCash = c().cost * 3;
        s.people.filter(p => (p.bio27?.parents || []).includes(M.id) && p.id !== 'player').forEach(p => { p.alive = false; });
        const Q = __kin('Брат', { age: 42, parents: [M.id] });
        M.aging58 = { ...(M.aging58 || {}), history: M.aging58?.history || [], need: 10, care: { mode: 'self', status: 'active', hours: 10 } };
        for (let i = 0; i < 30; i++) { if (typeof careMonth543 === 'function') careMonth543(s.clock.ticks); s.clock.ticks++; }
        const H = heirs58(M.id); out.H = H; out.sum = H.reduce((n, h) => n + h.share, 0);
        const me = H.find(h => h.person === 'player'), br = H.find(h => h.person === Q.id);
        out.me = me?.share; out.br = br?.share;
        // ревью: ухаживал брат — больше ему, сумма та же
        if (s.ppl543?.cg?.[M.id]) { const keep = JSON.stringify(s.ppl543.cg[M.id]); s.ppl543.cg[M.id] = { pl: 0, sb: { [Q.id]: 300 }, t: 0 };
          const H2 = heirs58(M.id); out.sib = [H2.find(h => h.person === Q.id)?.share, H2.find(h => h.person === 'player')?.share, H2.reduce((n, h) => n + h.share, 0), !!H2.find(h => h.person === Q.id)?.care543];
          s.ppl543.cg[M.id] = JSON.parse(keep); }
        M.alive = false; M.died54 = { year: s.year, age: 75 };
        const q = openEstate58(M.id); if (q) { q.ready = s.clock.ticks; const L = s.log.length; prepareEstate58(q); out.rec = s.log.slice(0, s.log.length - L).map(e => e.title + ': ' + e.text);
          out.qh = q.heirs.map(h => [h.person === 'player' ? 'me' : 'x', Math.round(h.share * 1000) / 1000]);
          try { out.more = JSON.stringify(card419(q, { opts: [], detail: null }).more); } catch (e) { out.more = String(e); } }
        return out;
      });
      if (on) {
        check(!BASE && r.me > r.br && Math.abs(r.sum - 1) < 1e-9, '4. кто ухаживал за мамой — больше наследства, доли в сумме 1', r);
        check(!BASE && (r.rec || []).some(x => /Доля за заботу/.test(x)), '4. запись «Доля за заботу»', r.rec);
        check(!BASE && JSON.stringify(r.qh).includes('me'), '4. дело о наследстве — та же доля', r.qh);
        check(!BASE && r.sib && r.sib[0] > r.sib[1] && Math.abs(r.sib[2] - 1) < 1e-9 && r.sib[3], '4. ухаживал брат — больше ему, доли в сумме 1 (ревью)', r.sib);
        check(!BASE && /за уход/.test(r.more || '') && /Ваша доля больше/.test(r.more || ''), '4. карточка наследства 419 объясняет большую долю (ревью)', r.more);
      } else check(r.me && Math.abs(r.me - r.br) < 1e-9, '4. без флага — доли поровну', r);
      check(!b.errors.length, '4. ошибок нет' + (on ? '' : ' (без флага)'), b.errors);
      await b.ctx.close();
    }
    if (want(5)) {
      const b = await page(browser, { seed: 5435 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(70); const K = __kin('Сын', { age: 40 }); K.role = 'Ребенок';
        s.ppl543 = { v: 543, cg: {}, me: { [K.id]: 120 }, mm: { [K.id]: 24 }, hints: 'often' };
        window.nextCard273 = null; willMenu27582(); const m = __modal(); __close(); return m;
      });
      check(!BASE && /Ухаживали за вами/i.test(r) && /5 ч\/нед/.test(r), '5. окно завещания — «Ухаживали за вами»', String(r).slice(0, 600));
      check(!b.errors.length, '5. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(6)) {
      const b = await page(browser, { seed: 5436 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); s.orientation = 'hetero'; const g = s.gender === 'f' ? 'm' : 'f';
        const A = __kin('Знакомый', { age: 31, gender: g }); A.orientation = 'hetero';
        const B = __kin('Знакомый', { age: 31, gender: s.gender }); B.orientation = 'hetero';
        const C = __kin('Знакомый', { age: 31, gender: g }); C.orientation = 'hetero'; C.married = true;
        const row = p => (__card(p).rows || []).find(x => x.label === 'Романтика');
        const D = __kin('Знакомый', { age: 31, gender: g }); D.orientation = 'hetero'; D.city18 = cities[s.country].find(x => x !== residenceCity());
        const E = __kin('Знакомый', { age: 12, gender: g }); E.orientation = 'hetero';
        const out = { a: row(A), b: row(B), c: row(C), d: row(D), e: row(E) || null };
        const age0 = s.age; s.age = 12; out.kid = row(A) || null; s.age = age0;
        return out;
      });
      check(!BASE && r.a && /Можно/.test(r.a.value) && /симпатия \d+%/.test(r.a.note), '6. «Романтика · Можно позвать» с симпатией', r.a);
      check(!BASE && r.b && /Не получится/.test(r.b.value) && /пол/.test(r.b.note), '6. ориентация — «не тот пол»', r.b);
      check(!BASE && r.c && /в браке/.test(r.c.note), '6. в браке — с причиной', r.c);
      check(!BASE && r.d && /Сейчас нельзя/.test(r.d.value) && /другом городе/.test(r.d.note), '6. другой город — «Сейчас нельзя», как у кнопки свидания (ревью)', r.d);
      check(!BASE && r.e === null && r.kid === null, '6. ребёнку и о ребёнке строки «Романтика» нет (ревью)', r);
      check(!b.errors.length, '6. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(7)) {
      const b = await page(browser, { seed: 5437 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const out = {};
        settings277(); out.row = /Подсказки о близких/i.test(__modal()); __close();
        const n = () => thoughtCands324().filter(c => c.src === 'hint324' || c.src === 'old324').map(c => c.w);
        // герой-подросток, мама болеет
        s.age = 15; if (typeof st324 === 'function') st324(); if (s.mirror324) s.mirror324.init = 0;
        const M = s.people.find(p => p.role === 'Мать' && p.alive) || __kin('Мать', { age: 45 }); M.parentHealth143 = { status: 'active' };
        out.often = n(); s.ppl543 = { v: 543, cg: {}, me: {}, mm: {}, hints: 'rare' }; out.rare = n(); s.ppl543.hints = 'off'; out.off = n();
        return out;
      });
      check(!BASE && r.row, '7. «Настройки» — строка «Подсказки о близких»', r);
      check(!BASE && r.often?.length > 0 && r.rare?.length === r.often.length && r.rare[0] < r.often[0] && r.off?.length === 0, '7. часто / редко (вес ниже) / выключены', r);
      check(!b.errors.length, '7. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(8)) {
      const b = await page(browser, { seed: 5438 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); s.orientation = 'hetero'; const g = s.gender === 'f' ? 'm' : 'f', out = {};
        const A = __kin('Знакомый', { age: 31, gender: g }); A.orientation = 'hetero'; A.character43 = { ids: [] };
        const p0 = spark316(A).p; A.character43.ids = ['trait-50']; out.rom = [p0, spark316(A).p];
        A.character43.ids = ['trait-49']; out.shy = spark316(A).p;
        A.character43.ids = []; const far = Object.keys(countries).find(c => c !== s.country && countries[c]);
        A.lastMove = { from: far, to: s.country, year: s.year }; out.ad = adaptP543(A); out.f = spark316(A).f.map(x => x[0]);
        out.card = JSON.stringify(__card(A).rows);
        return out;
      });
      check(!BASE && r.rom && r.rom[1] >= r.rom[0] && r.shy < r.rom[0] + 1e-9, '8. черты человека (Романтичный / Застенчивый) — в симпатии 316', r);
      check(!BASE && r.ad && r.ad.v >= 0 && r.ad.v <= 100, '8. адаптация приезжего — число 0…100', r.ad);
      check(!BASE && (r.ad.v >= 40 || r.f.includes('adapt543')), '8. плохо освоившийся — множитель в симпатии', r);
      check(!BASE && /Освоил/.test(r.card), '8. карточка — «Освоился здесь»', r.card);
      check(!b.errors.length, '8. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(9)) {
      const b = await page(browser, { seed: 5439 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => { for (let i = 0; i < 12 * 22; i++) { __month(); if (s.dead) break; } return { age: s.age, bad: __bad() }; });
      check(!r.error && !r.bad?.length, '9. жизнь 18→40: без NaN', r);
      check(!b.errors.length, '9. ошибок страницы нет', b.errors.slice(0, 5));
      await b.ctx.close();
    }
    if (want(10)) {
      const b = await page(browser, { seed: 5440 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const keep = B543.transformLife274; B543.transformLife274 = () => null;
        try {
          const F = { people: [{ id: 'x1', arc543: [{ n: 1 }] }], ppl543: undefined };
          const O = { ppl543: { v: 543, hints: 'rare', cg: { M1: { pl: 200, sb: { S1: 50, R1: 80 }, t: 3 } }, me: { z: 9 }, mm: { z: 9 } } };
          transformLife274(F, O, { id: 'R1' }, 'D1');
          const F2 = { people: [] }; transformLife274(F2, { people: [] }, { id: 'R1' }, 'D1');
          return { p: F.ppl543, arc: F.people[0].arc543 ?? null, f2: F2.ppl543 ?? null };
        } finally { B543.transformLife274 = keep; }
      });
      check(!BASE && r.p?.hints === 'rare' && r.p?.cg?.M1?.pl === 80 && r.p.cg.M1.sb.D1 === 200 && r.p.cg.M1.sb.S1 === 50 && !('R1' in r.p.cg.M1.sb) && !Object.keys(r.p.me).length && r.arc === null && r.f2 === null,
        '10. продолжение 274: подсказки и уход за родителями — из прежней жизни, с заменой id', r);
      check(!b.errors.length, '10. ошибок нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
function __diffNode(A, B) { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; }
