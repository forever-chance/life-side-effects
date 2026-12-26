// Проверки сборки 430 «Айдол после службы» (fixes430-data.js, fixes430.js).
//   node tools/verify430_idol.js            — с индексом цен 294
//   INF=off node tools/verify430_idol.js    — без индекса
//   BASE=1 — index.html без fixes430*.js: проверки нового поведения падают.
//  0. Подключение, кэш 317.270 и новее, build414, director, text_audit, без Math.random и верхних let/var.
//  1. Под webdriver без window.__fix430On — s побайтово как без файлов (служба и распад, как раньше).
//  2. Артист Кореи, служба 20 мес.: после службы группа не распалась, пауза кончилась, часы и доход идут,
//     популярность — как в начале службы, контракт сдвинут на месяцы службы.
//  3. Прогноз = факт через службу и после (10 месяцев: доход и платёж по долгу).
//  4. Пауза после службы кончается сама, даже если окно ct07 не пришло; ct07 первым в очереди окон 354.
//  5. Починка сохранения: распад сразу после службы (прежняя сборка) → группа снова вместе, запись, часы, доход,
//     контракт; честный распад (без службы) и распад давно после службы — не трогаются.
//  6. Япония (367): правила 430 к её группе не применяются.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes430(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const __d = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 120) + ' → ' + JSON.stringify(y)?.slice(0, 120)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'kr', seed = 430, gender = 'm', on = true, fix = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, fix]) => { if (on) window.__idol354On = 1; if (fix) window.__fix430On = 1; }, [on, fix]);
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.mo = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    // Месяц: keep — оставить окна в очереди (их откроет тест), иначе очередь чистится.
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__kid = (age = 13) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 40, 'f'), F = __person('Отец', 70, 42, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      s.hobbies ??= {}; s.hobbies.music = { interest: 70, sessions: 8 };
      s.clock.fatigue = 10; s.health = 90; s.mood = 60;
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    window.__adult = (age = 30) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = null; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x: String(x || ''), o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } return got; };
    // Открыть первое окно очереди 354 и нажать вариант по подписи (regex) — тем же choose, что игрок.
    window.__open = () => { if ($('#modal').open) closeModal(); const i = s.pending.findIndex(q => /^idolx?354$/.test(q.type)); if (i < 0) return null; const q = s.pending.splice(i, 1)[0]; s.pending.unshift(q); return __cap(() => openWin354(q)); };
    window.__pick = (re) => { const b = [...document.querySelectorAll('#modal .options button, #modal button')].filter(x => !x.disabled).find(x => re.test(x.textContent)); if (!b) return false; b.click(); if ($('#modal').open) closeModal(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
    // Артист без прохождения пути: трейни → дебют (кнопка i) с нужной популярностью.
    window.__artist = (o = {}) => {
      const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = o.sk || 'test|' + t;
      startTrainee354(z, t, false);
      startDebut354(z, t, 'Lune 7'); debut354(z, t, 1);
      if (o.debt != null) z.debt = o.debt;
      if (o.p0 != null) z.g.p0 = o.p0; z.next = null; z.wait = null; s.pending = [];
      return z;
    };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


// Сценарий: артист Кореи с популярностью, которая без 430 падает за службу ниже распада; служба с 6-го месяца, m месяцев.
const SCEN = `
window.__scen = (o = {}) => {
  __adult(20); try { thought277.auto.base = 0; } catch (e) {}
  if (!s.citizenships?.includes('kr')) s.citizenships = [...(s.citizenships || []), 'kr'];
  const z = __artist({ p0: o.p0 ?? .45, debt: c().cost * (o.debt ?? 2) });
  z.scLast = s.clock.ticks + 100000; z.flopAt = null; z.tried = Object.assign(z.tried || {}, { db04: 0, ct03: 0, ct02: s.clock.ticks + 100000 });
  s.news333 ??= { v: 333 }; s.news333.v = 333; s.news333.young = 1;
  const t0 = z.g.t0, S = o.svc == null ? null : { k: 1, t0: t0 + o.svc, m: o.m ?? 20, cc: 'kr', pay: .6, part: 0, buy: 0 };
  s.news333.dr = S ? { n: 1, serve: S } : {};
  return { z, t0, S };
};
// Месяц с концом службы, как endSvc333: служба кончилась — serve снят, done записан.
window.__svcMonth = (S, keep) => { const dr = s.news333.dr; if (S && dr.serve && s.clock.ticks + 1 >= S.t0 + S.m) { dr.serve = null; dr.done = { how: 'served', t: S.t0 + S.m, cc: 'kr', m: S.m }; } __month(keep); };
`;
async function scen(pg) { await pg.evaluate(SCEN); }

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes430-data.js'), j = order.indexOf('fixes430.js'), f420 = order.indexOf('fixes420.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > f420 && j === d + 1 && f90 > j && order.indexOf('idol354.js') < d && order.indexOf('idol367.js') < d && ORD.tail(order, j, f90), '0. fixes430-data.js и fixes430.js — после fixes420.js и idol354/367, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes430.js', 'fixes430-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 270, '0. кэш life-offline-317.270 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 427 && +b414[3] >= 270 && +b414[3] === cache, '0. build414 — сборка 430 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /fixes430-data\.js\?v=4\d\d/.test(INDEX0) && /fixes430\.js\?v=4\d\d/.test(INDEX0), '0. ?v=430 и новее у файлов 430');
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{t:\['Группа снова вместе'\]\}\]/.test(dd), '0. director277-data.js: «Группа снова вместе» — ответ');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes430-data\.js'/.test(D('tools/text_audit.py')), '0. fixes430-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes430:\s*430/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes430');
    const src = BASE ? '' : D('fixes430.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /430/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-430.txt')) && /verify430_idol/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-430.txt, release-suite');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes430*.js' : 'код: fixes430*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const run30 = () => {
    const { z, t0, S } = __scen({ svc: 6, m: 20 });
    for (let i = 0; i < 36; i++) __svcMonth(S);
    return { snap: JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : v), stage: z.stage, why: z.end?.why, endT: z.end ? z.end.t - t0 : null };
  };
  try {
    // ---------- 1. Без флага — как без файлов ----------
    if (want(1)) {
      const A = await page(browser, { fix: false }), B = await page(browser, { fix: false, base: true });
      await scen(A.pg); await scen(B.pg);
      const a = await ev(A.pg, run30), b = await ev(B.pg, run30);
      check(!a.error && !b.error && a.snap === b.snap, '1. без window.__fix430On: s после службы и 36 месяцев — побайтово как без fixes430*.js', a.error || b.error || (a.snap === b.snap ? '' : __d(a.snap, b.snap)));
      check(!a.error && a.stage === 'ex' && a.why === 'disband' && a.endT === 26, '1. прежнее поведение: группа распалась в месяц конца службы', { stage: a.stage, why: a.why, endT: a.endT });
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Служба 20 месяцев ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      await scen(pg);
      const r = await ev(pg, () => {
        const out = {};
        const { z, t0, S } = __scen({ svc: 6, m: 20 });
        const until0 = z.contract.until;
        for (let i = 0; i < 6; i++) __svcMonth(S);
        out.popStart = pop354(s.clock.ticks, z);
        for (let i = 0; i < 19; i++) __svcMonth(S);
        out.inSvc = { pause: z.pause?.why, inc: inc354(s.clock.ticks, z), h: hours354(s.clock.ticks) };
        out.segs = JSON.stringify(z.g.svc430 && z.g.svc430.map(x => [x[0] - t0, x[1] - t0]));
        __svcMonth(S); // месяц конца службы
        out.expect = Math.round(.45 * Math.max(.35, 1 - (s.clock.ticks - t0 - 20) / 40) * 1000) / 1000;
        out.atEnd = { t: s.clock.ticks - t0, stage: z.stage, pause: z.pause?.why, end: z.pause?.end != null ? z.pause.end - t0 : null, pop: pop354(s.clock.ticks, z), ct07: z.next?.k || null };
        const R = release430(z, S.t0 + S.m);
        out.R = R - t0;
        while (s.clock.ticks < R) __svcMonth(S);
        out.atR = { stage: z.stage, pause: z.pause };
        const e0 = z.earn || 0;
        __svcMonth(S);
        out.after = { stage: z.stage, h: hours354(s.clock.ticks + 1), earn: (z.earn || 0) - e0, inc: inc354(s.clock.ticks + 1, z), until: z.contract.until - until0 };
        for (let i = 0; i < 4; i++) __svcMonth(S);
        out.later = { stage: z.stage, h: hours354(s.clock.ticks + 1) };
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.inSvc.pause === 'service' && r.inSvc.inc === 0 && r.inSvc.h === 0 && r.segs === '[[6,25]]', '2. служба: пауза, дохода и часов нет; отрезок службы записан на группе', r);
      check(!r.error && r.atEnd.stage === 'artist' && r.atEnd.pause === 'service' && r.atEnd.t === 26 && Math.abs(r.atEnd.pop - r.expect) < .002 && r.atEnd.ct07 === 'ct07', '2. месяц конца службы: группа не распалась, популярность считается без месяцев службы, окно «Возвращение в группу» следующим', r);
      check(!r.error && r.atR.stage === 'artist' && r.atR.pause === null, '2. пауза кончилась не позже срока окна ct07', r);
      check(!r.error && r.after.stage === 'artist' && r.after.h === 28 && r.after.earn > 0 && r.after.inc > 0 && r.after.until === 20, '2. после паузы: 28 ч в неделю, гонорары идут, контракт сдвинут на 20 месяцев службы', r);
      check(!r.error && r.later.stage === 'artist' && r.later.h > 0 && r.bad.length === 0, '2. через несколько месяцев группа на месте, NaN нет', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Прогноз = факт через службу и после ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4303 });
      await scen(pg);
      const r = await ev(pg, () => {
        const out = {};
        const { z, t0, S } = __scen({ svc: 4, m: 2, p0: .8, debt: 3 });
        for (let i = 0; i < 2; i++) __svcMonth(S);
        // Сейчас — за два месяца до службы; прогноз на 12 месяцев: служба, пауза, возвращение.
        const pred = []; for (let k = 1; k <= 12; k++) pred.push([at27514(k, () => inc354(s.clock.ticks, z)), at27514(k, () => pay354(s.clock.ticks, z))]);
        const got = [];
        for (let k = 1; k <= 12; k++) { const d0 = z.debt, e0 = z.earn || 0; __svcMonth(S); got.push([Math.round(((z.earn || 0) - e0) * 100) / 100, Math.round((d0 - z.debt) * 100) / 100]); }
        out.pred = pred.map(p => p.map(x => Math.round(x * 100) / 100)); out.got = got;
        out.same = pred.every((p, i) => Math.abs(p[0] - got[i][0]) < .02 && Math.abs(p[1] - got[i][1]) < .02);
        out.zero = got.filter(g => g[0] === 0).length; out.back = got.slice(-1)[0][0] > 0;
        out.stage = z.stage;
        return out;
      });
      check(!r.error && r.same && r.zero >= 3 && r.back && r.stage === 'artist', '3. прогноз на 12 месяцев (доход и платёж по долгу) через службу и паузу = то, что пришло', r);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Пауза не бесконечна; ct07 не теряется ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4304 });
      await scen(pg);
      const r = await ev(pg, () => {
        const out = {};
        // а) Старое сохранение: служба кончилась давно, пауза осталась, окна нет.
        let { z, t0 } = __scen({ p0: .9 });
        for (let i = 0; i < 3; i++) __month();
        const T = s.clock.ticks;
        z.pause = { why: 'service', from: T - 30, end: T - 10 }; z.next = null; z.nq = []; z.wait = null;
        out.pausedNow = paused354(T + 1, z);
        __month();
        out.a = { pause: z.pause, h: hours354(s.clock.ticks + 1), inc: inc354(s.clock.ticks + 1, z) > 0 };
        // б) Служба кончается, а очередь окон 354 занята: ct07 встаёт первым.
        ({ z, t0 } = __scen({ p0: .9, svc: 2, m: 2 }));
        const S = s.news333.dr.serve;
        for (let i = 0; i < 3; i++) __svcMonth(S);
        z.next = { k: 'sc04', at: s.clock.ticks + 50 }; z.nq = [];
        __svcMonth(S); // конец службы
        out.b = { next: z.next?.k, nq: (z.nq || []).map(x => x.k) };
        return out;
      });
      check(!r.error && r.pausedNow === false && r.a.pause === null && r.a.h === 28 && r.a.inc, '4. пауза после давней службы без окна ct07 снимается сама: часы и доход вернулись', r);
      check(!r.error && r.b.next === 'ct07' && r.b.nq[0] === 'sc04', '4. конец службы при занятой очереди — «Возвращение в группу» первым', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Починка сохранения ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4305, fix: false });
      await scen(pg);
      const r = await ev(pg, () => {
        const out = {};
        // Прежняя сборка: служба 20 мес., распад в месяц конца службы.
        const { z, t0, S } = __scen({ svc: 6, m: 20, p0: .45, debt: 2 });
        const until0 = z.contract.until;
        for (let i = 0; i < 29; i++) __svcMonth(S);
        out.old = { stage: z.stage, why: z.end?.why, endT: z.end && z.end.t - t0, paid: z.paid || 0, hist: (z.hist || []).map(h => h.k + ':' + (h.why || '')) };
        const n0 = s.log.length;
        // Открытие в новой сборке.
        window.__fix430On = 1;
        const step = open27569.find(x => x[0] === 'fixes430.js');
        step[1]();
        out.fix = { stage: z.stage, end: z.end || null, end430: z.end430?.why, rec: s.log.slice(0, s.log.length - n0).map(e => e.title), hist: (z.hist || []).map(h => h.k + ':' + (h.why || '')), debt: z.debt, until: z.contract.until - until0, segs: z.g.svc430 && z.g.svc430.map(x => [x[0] - t0, x[1] - t0]) };
        out.again = typeof repair430 === 'function' ? repair430() : null;
        const e0 = z.earn || 0;
        for (let i = 0; i < 2; i++) __svcMonth(S);
        out.after = { stage: z.stage, h: hours354(s.clock.ticks + 1), earn: (z.earn || 0) - e0 };
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.old.stage === 'ex' && r.old.why === 'disband' && r.old.endT === 26, '5. прежняя сборка: распад в месяц конца службы', r);
      check(!r.error && r.fix.stage === 'artist' && !r.fix.end && r.fix.end430 === 'disband' && r.fix.rec.length === 1 && /^Группа снова вместе · «/.test(r.fix.rec[0]) && !r.fix.hist.includes('art:disband'), '5. открытие: группа снова вместе, прежний конец — в z.end430, одна запись «Группа снова вместе», «История» не тронута', r);
      check(!r.error && r.fix.until === 20 && JSON.stringify(r.fix.segs) === '[[6,25]]' && r.fix.debt >= 0 && r.again === false, '5. контракт — прежний срок + 20 замороженных месяцев, отрезок службы, долг не меньше нуля; второй раз не чинится', r);
      check(!r.error && r.after.stage === 'artist' && r.after.h === 28 && r.after.earn > 0 && r.bad.length === 0, '5. после починки: 28 ч в неделю, гонорары идут, NaN нет', r);
      // Честный распад — не трогается.
      const r2 = await ev(pg, () => {
        window.__fix430On = 0;
        const { z, t0 } = __scen({ p0: .3 });
        for (let i = 0; i < 30 && z.stage === 'artist'; i++) __month();
        const a = { stage: z.stage, why: z.end?.why };
        window.__fix430On = 1;
        const before = SNAP(); const ok = repair430(); const same = SNAP() === before;
        // Распад давно после службы — тоже.
        window.__fix430On = 0;
        const B = __scen({ svc: 3, m: 2, p0: .3 });
        for (let i = 0; i < 40 && B.z.stage === 'artist'; i++) __svcMonth(B.S);
        const b = { stage: B.z.stage, why: B.z.end?.why, gap: B.z.end ? B.z.end.t - (B.S.t0 + B.S.m) : null };
        window.__fix430On = 1;
        const before2 = SNAP(); const ok2 = repair430();
        return { a, ok, same, b, ok2, same2: SNAP() === before2 };
      });
      check(!r2.error && r2.a.stage === 'ex' && r2.a.why === 'disband' && r2.ok === false && r2.same, '5. честный распад без службы — починка ничего не меняет', r2);
      check(!r2.error && r2.b.stage === 'ex' && r2.b.gap > 6 && r2.ok2 === false && r2.same2, '5. распад давно после службы — не трогается', r2);
      // Сохранение базы через 1, 3, 6, 12 месяцев после распада: чинится и распадается тогда же, что жизнь целиком в 430.
      const r3 = await ev(pg, () => {
        const out = {};
        const life = o => { const R = __scen({ svc: 6, m: 20, p0: o.p0, debt: 2 }); return R; };
        window.__fix430On = 1;
        { const R = life({ p0: .45 }); for (let i = 0; i < 80 && R.z.stage === 'artist'; i++) __svcMonth(R.S); out.ref = R.z.stage === 'ex' ? R.z.end.t - R.t0 : null; }
        out.n = {};
        for (const N of [1, 3, 6, 12]) {
          window.__fix430On = 0;
          const R = life({ p0: .45 });
          for (let i = 0; i < 26 + N; i++) __svcMonth(R.S);
          const was = R.z.stage + ':' + (R.z.end?.why || '');
          // В очереди — сцена «бывшего трейни»: после починки её быть не должно.
          s.pending.push({ type: 'idolx354', kind: 'ex01', t: s.clock.ticks }); R.z.lastSc = { k: 'ex01', t: s.clock.ticks }; R.z.seen.ex01 = s.clock.ticks;
          window.__fix430On = 1;
          const ok = repair430();
          const exQ = s.pending.some(q => q.type === 'idolx354' && /^ex/.test(q.kind)), th = thoughtCands354().map(x => x.key);
          s.pending = [];
          for (let i = 0; i < 80 && R.z.stage === 'artist'; i++) __svcMonth(R.S);
          out.n[N] = { was, ok, exQ, lastSc: R.z.lastSc && R.z.lastSc.k === 'ex01' ? 'ex01' : null, thEx: th.some(k => /:ex/.test(k)), end: R.z.end ? R.z.end.t - R.t0 : null };
        }
        // Откат на прежнюю сборку и возврат: прежняя сборка снова распустила — чинится снова.
        window.__fix430On = 0;
        const R = life({ p0: .45 });
        for (let i = 0; i < 26; i++) __svcMonth(R.S);
        window.__fix430On = 1; const ok1 = repair430();
        window.__fix430On = 0; for (let i = 0; i < 3 && R.z.stage === 'artist'; i++) __svcMonth(R.S);
        const st0 = R.z.stage;
        window.__fix430On = 1; const ok2 = repair430();
        out.roll = { ok1, st0, ok2, stage: R.z.stage };
        // Долг был погашен — после починки 0.
        window.__fix430On = 0;
        const D = life({ p0: .45 }); D.z.debt = 0; D.z.debtRec = s.clock.ticks;
        for (let i = 0; i < 26; i++) __svcMonth(D.S);
        window.__fix430On = 1; repair430();
        out.debt = { stage: D.z.stage, debt: D.z.debt };
        return out;
      });
      check(!r3.error && r3.ref > 26 && [1, 3, 6, 12].every(N => r3.n[N].was === 'ex:disband' && r3.n[N].ok && r3.n[N].end === r3.ref), '5. сохранение через 1, 3, 6, 12 месяцев после распада — чинится, группа распадается тогда же, что в жизни целиком в 430', r3);
      check(!r3.error && [1, 3, 6, 12].every(N => !r3.n[N].exQ && !r3.n[N].lastSc && !r3.n[N].thEx), '5. после починки сцен и мыслей «бывшего трейни» нет', r3);
      check(!r3.error && r3.roll.ok1 && r3.roll.st0 === 'ex' && r3.roll.ok2 && r3.roll.stage === 'artist', '5. откат на прежнюю сборку и возврат — чинится снова', r3);
      check(!r3.error && r3.debt.stage === 'artist' && r3.debt.debt === 0, '5. долг был погашен — после починки 0', r3);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Япония ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'jp', seed: 4306 });
      const r = await ev(pg, () => ({ app: typeof app430 === 'function' ? app430({ cc: 'jp', g: { t0: 1, p0: .5 } }) : null, kr: typeof app430 === 'function' ? app430({ cc: 'kr', g: { t0: 1, p0: .5 } }) : null }));
      check(!r.error && r.app === false && r.kr === true, '6. группа Японии (367) — без правил 430, Кореи — с ними', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
