// Проверки сборки 411 «Деньги: хвосты» (money411-data.js, money411.js).
//   node tools/verify411_money.js            — с индексом цен 294
//   INF=off node tools/verify411_money.js    — без индекса
//   BASE=1 — index.html без money411*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__money411On — s побайтово как без файлов 411 (ru и ae с 18 лет, 36 мес., герой решает сам).
//  2. Решения героя 382 в прогнозе: оффер — герой выйдет на работу, зарплата — с месяца выхода; день рождения ребёнка —
//     строка с ценой выбора; просьба в долг — «Деньги в долг» и первый возврат. Прогноз = факт до месяца решения
//     включительно (и дальше у работы); отрисовка «Финансов» ничего не пишет и случайных чисел не тратит.
//  3. Прибавка родни family27: бросок h2752 (Math.random на неё не тратится), прогноз денег родителя (parentCredit27563)
//     видит прибавку заранее — то же, что после неё.
//  4. «Уход за родными» при нехватке денег: прогноз = факт (договорённость встаёт на паузу).
//  5. Траты родителей на героя-ребёнка (взнос секции, смена лагеря 307) — в прогнозе их денег: карманные = факт.
//  6. Помощь со счётом (housing42) и сюжет «друг просит» — через loanWhy344: причина, деньги из кошелька друга.
//  7. ОАЭ: выходное пособие экспатам — конец договора и уход по клику: прогноз = факт, сумма по закону, запись;
//     гражданину и меньше года — нет.
//  8. Жизни ru, ae, ph с 18 до 70 с флагом — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO411 = INDEX0.replace(/<script src="money411(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO411 : INDEX0;
// Системы с пунктами и деньгами (как у стенда 382) — включены в обеих сторонах сравнения.
const FL = ['__w353On', '__fam340On', '__money344On', '__circ347On', '__vol348On', '__bday361On', '__wed359On', '__mir342On', '__kin339On', '__elder338On', '__step363On', '__move377On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.max(1, Math.abs(b) * 1e-6);

async function page(browser, { country = 'ru', seed = 411, gender = 'f', on = true, index = INDEX, age = '18', lvl = 'some', c382 = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, lvl, fl, c382]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; if (c382) window.__char382On = 1; if (on) window.__money411On = 1; }, [on, lvl, FL, c382]);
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
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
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
      if (s.character43) s.character43.ids = [];
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев и факт: остаток после каждого месяца, пометки и строки.
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, tick: f.tick })), fact }; };
    window.__lines = (k = 1) => { const L = at27514(k, lines27514); return { inc: L.inc.map(l => l.id + ':' + Math.round(l.v)), out: L.out.map(l => l.id + ':' + Math.round(l.v)) }; };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}
const fcEq = (fc, upto) => !!fc && !fc.error && fc.F.slice(0, upto).every((f, i) => near(f.cash, fc.fact[i]));

(async () => {
  console.log((BASE ? 'BASE: без money411*.js' : 'код: money411*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('money411-data.js'), j = order.indexOf('money411.js'), o = order.indexOf('ofw410.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > o && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. money411-data.js и money411.js — после ofw410.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['money411.js', 'money411-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка без перевода строки, по порядку');
    check(BASE || /life-offline-317\.(24[3-9]|2[5-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.243 или новее)');
    check(BASE || /LIVE_DATA = \{[^}]*'money411-data\.js'/.test(D('tools/text_audit.py')), '0. money411-data.js — в LIVE_DATA text_audit');
    check(BASE || /money411: 411/.test(D('tools/order_check.js')), '0. LATE.money411 = 411 в order_check.js');
    const src = BASE ? '' : D('money411.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('money411-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
    check(BASE || /delete F\.money411/.test(src), '0. продолжение 274 снимает s.money411');
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'money411'\}\]/.test(dd) && /director277-data\.js\?v=317\.(24[3-9]|2[5-9]\d|[3-9]\d\d)/.test(INDEX0), '0. класс записи — строкой в director277-data.js, ?v поднят');
    let audit = ''; try { audit = require('child_process').execSync('python3 tools/text_audit.py', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || e); }
    check(BASE || !/money411/.test(audit), '0. text_audit: по money411 — 0', (audit.match(/.*money411.*/g) || []).slice(0, 4));
    check(BASE || /411 «Деньги: хвосты»/.test(D('CLAUDE.md').split('\n## ')[0]) && /Деньги: хвосты с 411/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-411.txt')) && /verify411_money/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md (наверху и раздел), CHANGES-411.txt, release-suite');
  }

  const browser = [1, 2, 3, 4, 5, 6, 7, 8].some(want) ? await chromium.launch() : null;
  try {
    if (want(1)) {
      const run = async (index, country) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4111, country });
        const r = await ev(pg, () => { delete s.savedAt; __adult(30, { cashK: 6 }); for (let i = 0; i < 36; i++) { __month(); if (i % 6 === 0) { try { forecast27514(6); monthlyBudget(); } catch (e) {} } } render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.money411 }; });
        await ctx.close(); return { r, errors };
      };
      for (const cc of ['ru', 'ae']) {
        const a = await run(INDEX0, cc), b = await run(NO411, cc);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__money411On: ' + cc + ' с 18 лет, 36 месяцев — s побайтово как без файлов 411', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      // а) оффер: срок ответа — через месяц; герой примет и выйдет на следующий месяц.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4121, lvl: 'some' });
        const r = await ev(pg, () => {
          window.__char382On = 0; __adult(30, { job: false, cashK: 3 });
          const x = path16(); let v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length);
          if (!v) { try { makeVacancies16(); } catch (e) {} v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length); }
          if (!v) return { novac: 1 };
          const T = s.clock.ticks;
          const vv = { ...v, id: 'v411', city: residenceCity(), format: 'office', country: s.country, salary: Math.round(c().wage * 1.4) };
          const a = { id: id16('jobapp'), vacancy: vv, status: 'offered', probability: .9, roll: .1, interviewRoll: .1, expires: T + 1 };
          x.jobApplications.push(a);
          window.__char382On = 1;
          try { forecast27514(6); financeMenu(); } catch (e) {} __close();
          const snap = SNAP(); let rn = 0; const R0 = Math.random; Math.random = function () { rn++; return R0(); };
          const F0 = forecast27514(6); try { financeMenu(); } catch (e) {} __close();
          Math.random = R0; const snap2 = SNAP(), pure = snap2 === snap && rn === 0, pd = pure ? null : [rn, __diff(snap, snap2)];
          const fc = __fcFact(4);
          return { fc, pure, pd, notes: F0.map(f => f.notes.join(' | ')), job: s.job?.title || null, vac: vv.title, st: a.status };
        });
        check(!BASE && r && !r.error && !r.novac && r.job === r.vac && (r.notes[2] || '').includes('выйдете на работу'), '2. оффер: герой выйдет на работу на третий месяц прогноза — пометка в прогнозе', r && { notes: r.notes, job: r.job, st: r.st });
        check(!BASE && fcEq(r.fc, 4), '2. оффер: прогноз = факт (4 месяца, зарплата — с месяца выхода)', r.fc);
        check(!BASE && r.pure, '2. прогноз и «Финансы» ничего не пишут и случайных чисел не тратят', r.pd);
        check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // а2) в декрете выйти на работу нельзя (startJob16 откажет) — прогноз этого не обещает и ничего не заводит.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4121, lvl: 'some' });
        const r = await ev(pg, () => {
          window.__char382On = 0; __adult(30, { cashK: 3 });
          const x = path16(); try { makeVacancies16(); } catch (e) {}
          const v = (x.vacancies || []).find(v => !jobEligibility16(v).why.length); if (!v) return { novac: 1 };
          const T = s.clock.ticks;
          x.jobApplications.push({ id: id16('jobapp'), vacancy: { ...v, id: 'v411d', city: residenceCity(), format: 'office', country: s.country, salary: Math.round(s.job.salary * 1.4) }, status: 'offered', probability: .9, roll: .1, interviewRoll: .1, expires: T + 1 });
          const k = person('Ребенок', 0, 'f', s.country); k.role = 'Ребенок'; k.alive = true; k.age = 0; s.people.push(k); try { enrichPerson(k); } catch (e) {}
          k.country = s.country; k.city18 = residenceCity();
          const co = company18(); family54().leaves.push({ id: 'lv411', child: k.id, person: 'player', status: 'active', started: T, ends: T + 24, employer: co.id });
          window.__char382On = 1;
          try { forecast27514(6); financeMenu(); } catch (e) {} __close();
          const snap = SNAP(); let rn = 0; const R0 = Math.random; Math.random = function () { rn++; return R0(); };
          const F = forecast27514(6); try { monthlyBudget(); } catch (e) {}
          Math.random = R0; const snap2 = SNAP();
          return { pure: snap === snap2 && rn === 0, rn, diff: snap === snap2 ? null : __diff(snap, snap2), notes: F.map(f => f.notes.join(' | ')) };
        });
        check(!BASE && r && !r.error && !r.novac && !r.notes.some(n => /выйдете на работу/.test(n)), '2. в декрете: выход на работу в прогнозе не обещается', r);
        check(!BASE && r && r.pure, '2. в декрете: прогноз ничего не пишет и случайных чисел не тратит', r && { rn: r.rn, diff: r.diff });
        check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // б) день рождения ребёнка через два месяца: строка с ценой выбора.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4122, lvl: 'much' });
        const r = await ev(pg, () => {
          window.__char382On = 0; __adult(38, { cashK: 12 }); __month();
          const k = person('Ребенок', 8, 'f', s.country); k.role = 'Ребенок'; k.alive = true; k.age = 8; s.people.push(k); try { enrichPerson(k); } catch (e) {}
          k.bio27 = k.bio27 || { parents: ['player'], children: [], history: [], education: [], born: s.clock.ticks - 8 * 12 - 10 }; k.bio27.parents = ['player'];
          k.city18 = residenceCity(); k.country = s.country; k.birthMonth = (s.clock.month + 2) % 12;
          if (typeof bm361 === 'function') { const m = bm361(k); if (m !== k.birthMonth) { k.bio27.born = s.clock.ticks + 2 - 12 * 8; } }
          window.__char382On = 1;
          const F0 = forecast27514(6);
          const L = [1, 2, 3, 4].map(n => __lines(n));
          const fc = __fcFact(4);
          return { fc, notes: F0.map(f => f.notes.join(' | ')), L, kd: JSON.stringify(s.bday361?.kd || {}), bm: typeof bm361 === 'function' ? bm361(k) : null, m0: s.clock.month };
        });
        const hit = r && r.notes && r.notes.some(n => /день рождения/.test(n));
        check(!BASE && hit && (r.L || []).some(l => l.out.some(x => /^pick411:/.test(x))), '2. день рождения ребёнка: строка «День рождения · Имя» и пометка', r && { notes: r.notes, L: r.L, kd: r.kd, bm: r.bm });
        check(!BASE && fcEq(r.fc, 3), '2. день рождения: прогноз = факт до месяца решения (3 месяца)', r && r.fc);
        check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // в) просьба в долг: решение в месяц срока.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4123, lvl: 'much' });
        const r = await ev(pg, () => {
          window.__char382On = 0; __adult(40, { cashK: 30 });
          const f = person('Друг', 40, 'm', s.country); f.role = 'Друг'; f.alive = true; f.age = 40; s.people.push(f); try { enrichPerson(f); } catch (e) {}
          f.city18 = residenceCity(); f.country = s.country; f.bond = 80; f.inner.trust = 85; f.inner.affection = 70; f.inner.strain = 5; f.privateCash = 0;
          const st = st344(), T = s.clock.ticks;
          st.req = { id: 'rq411', pid: f.id, amt: Math.round(c().cost / 12), n: 4, until: T + 1, cc: s.country, st: 'open', t: T };
          window.__char382On = 1;
          const F0 = forecast27514(6), L = [1, 2, 3].map(n => __lines(n));
          const fc = __fcFact(2);
          return { fc, notes: F0.map(f => f.notes.join(' | ')), L, st: st.req.st };
        });
        check(!BASE && r && (r.L?.[1]?.out || []).some(x => /^pick411:/.test(x)), '2. просьба в долг: строка «Деньги в долг» в месяц решения', r);
        check(!BASE && fcEq(r.fc, 2), '2. просьба в долг: прогноз = факт до месяца решения', r && r.fc);
        check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4131 });
      const r = await ev(pg, () => {
        __adult(30, { cashK: 6 }); __month();
        const T = s.clock.ticks, R = Math.ceil((T + 1) / 12) * 12;
        // Брат с работой и честолюбием: id подбирается так, чтобы на тике R прибавка выпала (12% по зерну).
        let b = null;
        for (let i = 0; i < 400 && !b; i++) { const id = 'b411-' + i; if (h2752('411|raise|' + id + '|' + R) < .12) b = id; }
        const p = person('Брат', 33, 'm', s.country); p.id = b; p.role = 'Брат'; p.alive = true; p.age = 33; s.people.push(p); try { enrichPerson(p); } catch (e) {}
        p.city18 = residenceCity(); p.country = s.country; familyState27();
        p.bio27.job = { profession: 'tester', title: 'Тестировщик', incomeRatio: 1, months: 24 }; p.bio27.ambition = .9; p.bio27.parents = p.bio27.parents || [];
        const k = R - T + 1, cash = 100000;
        const f1 = at27514(k, () => hostCredit27567(p, cash, s.clock.ticks));
        const r0 = p.bio27.job.incomeRatio;
        let n = 0; const R0 = Math.random; let rnRaise = null;
        while (s.clock.ticks < R && n < 30) { if (s.clock.ticks === R - 1) { let rn = 0; Math.random = function () { rn++; return R0(); }; __month(); Math.random = R0; rnRaise = rn; } else __month(); n++; }
        if (p.bio27.job) p.bio27.job.months = 24;
        const f2 = at27514(1, () => hostCredit27567(p, cash, s.clock.ticks));
        return { f1, f2, r0, r1: p.bio27.job?.incomeRatio, T, R, tick: s.clock.ticks, job: !!p.bio27.job };
      });
      check(!BASE && r && r.job && Math.abs(r.r1 / r.r0 - 1.07) < 1e-9, '3. прибавка родни на тике, кратном 12, — по броску h2752 (×1,07)', r);
      check(!BASE && r && near(r.f1, r.f2) && Math.abs(r.f1 - r.f2) < Math.abs(r.f2) * 1e-6 + 1, '3. прогноз денег родни (hostCredit27567) видит прибавку заранее = после неё', r);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4141 });
      const r = await ev(pg, () => {
        __adult(50, { cashK: 1 }); __month();
        const M = s.people.find(p => p.alive && p.role === 'Мать'); if (!M) return { nomom: 1 };
        M.age = 84; M.bio27 = M.bio27 || {}; M.bio27.health = 35; M.city18 = residenceCity(); M.country = s.country; M.privateCash = 0;
        updateAging58(M);
        const fee = localAmount16(elderCareFee58(M), M.country);
        s.cash = Math.max(s.cash, fee * 2);
        const ok = setElderCare58(M.id, 'servicePlayer');
        s.cash = fee * .5;
        const F = forecast27514(4);
        const L1 = __lines(1), L2 = __lines(2);
        const fc = { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact: [] };
        const logs = [];
        for (let i = 0; i < 4; i++) { const L0 = s.log.length, Lx = __lines(1); __month(); fc.fact.push(s.cash); logs.push([Lx, s.log.slice(0, s.log.length - L0).map(e => e.title), (s.family17?.ledger || []).slice(-3).map(e => e.purpose + ':' + JSON.stringify(e.parts))]); }
        return { ok, fee, fc, L1, L2, st: M.aging58?.care?.status, logs };
      });
      check(!BASE && r && r.ok && r.st === 'paused', '4. уход за родными: денег к началу месяца не хватило — договорённость на паузе', r && { ok: r.ok, st: r.st, fee: r.fee });
      check(!BASE && r && fcEq(r.fc, 4), '4. «Уход за родными» при нехватке денег: прогноз = факт (4 месяца)', r && { fc: r.fc, L1: r.L1, L2: r.L2, logs: r.logs });
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4151, age: '0' });
      const r = await ev(pg, () => {
        for (let i = 0; i < 3; i++) __month();
        const d = 14 - s.age; s.age = 14; s.birthYear -= d; for (const p of s.people) p.age += d;
        const P = parents17().filter(p => p.alive);
        if (!P.length) return { noparents: 1 };
        for (const p of P) { familyState27(); if (p.bio27) { p.bio27.job = null; p.bio27.pension = 0; } p.finance17.incomeRatio = 0; p.privateCash = 0; }
        s.cash = 0;
        // Секция героя (как joinClub19); деньги — у первого взрослого: после его месяца хватает на взнос и полкармана.
        const type = Object.keys(clubsCatalog19).find(t => clubAge23(t) && clubsCatalog19[t].fee > 0);
        const T = s.clock.ticks;
        s.clubs19 = s.clubs19 || clubState19();
        const m = { id: 'club411', type, country: s.country, city: residenceCity(), language: country16[s.country][0], status: 'active', joined: T - 2, progress: 0, sessions: 0, totalPaid: 0, lastPaid: -1, lastProcessed: -1, lastRoster: T, roster: [] };
        clubState19().memberships.push(m);
        const A = pocketAdults67(), first = A[0], fee = clubFee19(m), cap = c().cost * (({ low: .001, mid: .003, high: .006 })[s.background] ?? .003);
        for (const q of A) q.privateCash = 0;
        const after = c => { const on = window.__money411On; window.__money411On = 0; first.privateCash = c; try { return at27514(1, () => pocketAfter67(first, c, s.clock.ticks)); } finally { window.__money411On = on; } };
        let lo = 0, hi = countries[first.country].cost;
        for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (after(mid) * fxRate86(first.country) < fee + cap * .5) lo = mid; else hi = mid; }
        first.privateCash = hi;
        const F = forecast27514(4), fc = { F: F.map(f => ({ cash: f.cash, inc: f.inc })), fact: [] };
        for (let i = 0; i < 4; i++) { const c0 = s.cash; __month(); fc.fact.push(s.cash); }
        return { fc, club: !!m, fee, cap, st: m.status, P: P.map(p => Math.round(p.privateCash)), age: s.age };
      });
      check(!BASE && r && r.club && fcEq(r.fc, 4), '5. взнос секции героя-ребёнка — из денег родителей в прогнозе: карманные = факт (4 месяца)', r);
      check(errors.length === 0, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4161 });
      const r = await ev(pg, () => {
        __adult(35, { cashK: 6 }); __month();
        const M = s.people.find(p => p.alive && p.role === 'Мать'); if (!M) return { nomom: 1 };
        M.city18 = 'Другой город'; M.country = s.country; M.age = 60;
        const bill = { id: 'bill411', type: 'bill32', billKind32: 'basics', creditor32: 'Коммунальные услуги', balance: c().cost * .5, principal: c().cost * .5, country: s.country, rate: 0, missed: 0, started: s.clock.ticks, due: s.clock.ticks + 1 };
        s.debts.push(bill);
        const toasts = []; const t0 = toast; toast = function (m) { toasts.push(String(m)); };
        const out = {};
        M.inner.trust = 42; M.privateCash = c().cost * 2;
        out.lowTrust = requestAid42(M.id, 'gift', { debtId: bill.id }); out.t1 = toasts.slice();
        if (s.housing42?.cooldowns) s.housing42.cooldowns = {};
        M.inner.trust = 95; M.inner.affection = 90; M.privateCash = c().cost * .4;
        const free = freeOf344(M), avail = parentAvailable17(M);
        const q = requestAid42(M.id, 'gift', { debtId: bill.id });
        out.amount = q ? q.amount : null; out.free = free; out.avail = avail; out.status = q ? q.status : null;
        // Сюжет «друг просит»: деньги уходят в кошелёк друга и возвращаются из него.
        const f = person('Друг', 35, 'm', s.country); f.role = 'Друг'; f.alive = true; f.age = 35; s.people.push(f); try { enrichPerson(f); } catch (e) {}
        f.city18 = residenceCity(); f.country = s.country; f.bond = 80; f.inner.trust = 80; f.inner.strain = 5; f.privateCash = 0;
        ensureStories(); s.stories.active = null; s.stories.completed = [];
        startLifeStory('loan', f); s.pending = [];
        const A = s.stories.active, amt = storyAmount(A);
        const w0 = f.privateCash, c0 = s.cash;
        chooseStory('lend'); __close();
        out.lent = { amt, hero: c0 - s.cash, friend: f.privateCash - w0, phase: A.phase, give: A.give411 };
        // Возврат: в кошельке друга — меньше половины.
        A.phase = 3; A.route = 'schedule'; A.outcome = true; A.due = s.clock.ticks; s.stories.lastBeat = -99; s.pending = [];
        f.privateCash = amt * .3;
        const c1 = s.cash, w1 = f.privateCash;
        narrativeMonth();
        out.back = { hero: s.cash - c1, friend: w1 - f.privateCash, done: !s.stories.active };
        // Одолжить нельзя: у героя нет суммы сверх запаса.
        s.stories.active = null; s.stories.completed = []; s.stories.nextAt = 0;
        startLifeStory('loan', f); s.pending = [];
        s.cash = storyAmount(s.stories.active) * 1.05; const c2 = s.cash; toasts.length = 0;
        chooseStory('lend'); __close();
        out.blocked = { spent: c2 - s.cash, toasts: toasts.slice(), phase: s.stories.active?.phase };
        toast = t0;
        return out;
      });
      check(!BASE && r && r.lowTrust === null && (r.t1 || []).some(t => /доверия/.test(t)), '6. помощь со счётом: мало доверия (ниже порога 344) — нет, с причиной', r);
      check(!BASE && r && r.amount != null && r.amount <= r.free * .25 + 1 && r.amount < r.avail * .25, '6. помощь со счётом — только из денег сверх запаса 344', r);
      check(!BASE && r && r.lent && near(r.lent.hero, r.lent.amt) && near(r.lent.friend, r.lent.amt), '6. «друг просит»: одолжили — деньги у друга в кошельке', r && r.lent);
      check(!BASE && r && r.back && r.back.done && near(r.back.hero, r.back.friend) && r.back.friend <= r.lent.amt * .3 + 1, '6. «друг просит»: возврат — из кошелька друга, не больше, чем в нём есть', r && r.back);
      check(!BASE && r && r.blocked && r.blocked.spent === 0 && r.blocked.phase === 0 && (r.blocked.toasts || []).length > 0, '6. «друг просит»: нет суммы сверх запаса — одолжить нельзя, с причиной', r && r.blocked);
      check(errors.length === 0, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const setup = () => {
        __adult(34, { cashK: 6 });
        s.citizenships = (s.citizenships || []).filter(c => c !== 'ae'); if (!s.citizenships.length) s.citizenships = ['in']; if (s.citizenship === 'ae') s.citizenship = s.citizenships[0];
        path16().permits.push({ country: 'ae', basis: 'work', work: true, study: true, workHours: 48, expires: s.clock.ticks + 240 });
        s.job.workplace = { country: 'ae', city: residenceCity(), area: s.job.workplace?.area };
        __month();
        s.job.t411 = s.clock.ticks - 30;
      };
      const res = {};
      for (const kind of ['quit353', 'click', 'citizen', 'short', 'promo', 'layoff', 'remote']) {
        const { pg, ctx, errors } = await page(browser, { country: 'ae', seed: 4171 });
        res[kind] = await ev(pg, ([kind, setupSrc]) => {
          if (kind === 'remote') {
            // Россиянин работает удалённо на работодателя из ОАЭ (336): зарплата — в рублях, пособие — по закону ОАЭ.
            __adult(34, { cashK: 6 });
            s.job.remote336 = { emp: 'ae', wp: { country: 'ae', city: 'Дубай' }, mul: 1, t: s.clock.ticks - 30, cc: s.country }; s.job.format = 'remote';
            __month(); s.job.t411 = s.clock.ticks - 30; __month();
            const T = s.clock.ticks, sal = s.job.salary, t0 = s.job.t411;
            s.job = null;
            const L = [__lines(1)]; const L0 = s.log.length; const fc = { F: forecast27514(2).map(f => ({ cash: f.cash })), fact: [] };
            for (let i = 0; i < 2; i++) { __month(); fc.fact.push(s.cash); }
            const months = T - t0, y = months / 12, basic = sal / 12 * .6, expect = Math.min(basic / 30 * (21 * Math.min(y, 5) + 30 * Math.max(0, y - 5)), basic * 24);
            return { fc, rec: s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.title + ' — ' + e.text), line: L.map(l => (l.inc.find(x => /^eos411:/.test(x)) || '').split(':')[1] || null), expect: Math.round(expect) };
          }
          eval('(' + setupSrc + ')')();
          if (kind === 'citizen') { s.citizenships = ['ae']; s.citizenship = 'ae'; }
          if (kind === 'short') s.job.t411 = s.clock.ticks - 6;
          __month();   /* снимок конца месяца */
          const T = s.clock.ticks, sal = s.job.salary, t0 = s.job.t411;
          if (kind === 'click') { s.job = null; }
          else if (kind === 'promo') { s.job.title = 'Старший ' + s.job.title; s.job.salary = Math.round(s.job.salary * 1.1); }
          else if (kind === 'layoff') {
            // Сокращение внутри хода (после денег месяца): прогноз о нём не знает, пособие — по снимку начала хода.
            const am = autonomousMonth; autonomousMonth = function (...a) { const x = am.apply(this, a); autonomousMonth = am; const lr = layoffRisk231; layoffRisk231 = () => 1; try { careerIncident18(); } finally { layoffRisk231 = lr; } return x; };
          }
          else { s.w353 = { quit: { due: T + 2, t: T, jk: jk353(s.job), co: s.job.company18?.id || null, title: s.job.title } }; }
          const F = forecast27514(4), L = [1, 2, 3].map(n => __lines(n));
          const fc = { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact: [] };
          const L0 = s.log.length;
          for (let i = 0; i < 4; i++) { __month(); fc.fact.push(s.cash); }
          const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.title + ' — ' + e.text);
          const eosAt = kind === 'click' ? T + 1 : T + 2, months = kind === 'layoff' ? T + 1 - t0 : eosAt - 1 - t0, y = months / 12, basic = sal / 12 * .6;
          const expect = Math.min(basic / 30 * (21 * Math.min(y, 5) + 30 * Math.max(0, y - 5)), basic * 24);
          const line = L.map(l => (l.inc.find(x => /^eos411:/.test(x)) || '').split(':')[1] || null);
          const paid = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => +String(e.text.match(/: ([\d\s\u00a0\u202f]+)/)?.[1] || '0').replace(/[^\d]/g, ''));
          return { fc, rec, line, paid, expect: Math.round(expect), job: !!s.job };
        }, [kind, setup.toString()]);
        check(errors.length === 0, '7. ' + kind + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const q = res.quit353, c = res.click;
      check(!BASE && q && q.line[1] && Math.abs(+q.line[1] - q.expect) <= 1 && q.rec.length === 1, '7. ОАЭ, уход в конце месяца: выходное пособие по закону — строкой в месяц конца работы и записью', q && { line: q.line, expect: q.expect, rec: q.rec });
      check(!BASE && q && fcEq(q.fc, 4), '7. ОАЭ, уход в конце месяца: прогноз = факт (4 месяца)', q && q.fc);
      check(!BASE && c && c.line[0] && Math.abs(+c.line[0] - c.expect) <= 1 && c.rec.length === 1 && fcEq(c.fc, 4), '7. ОАЭ, уволились между месяцами: пособие в ближайший месяц, прогноз = факт', c && { line: c.line, expect: c.expect, rec: c.rec, fc: c.fc });
      check(!BASE && res.citizen && !res.citizen.line.some(Boolean) && res.citizen.rec.length === 0 && fcEq(res.citizen.fc, 4), '7. гражданину ОАЭ — без выходного пособия (пенсия 283)', res.citizen);
      check(!BASE && res.short && !res.short.line.some(Boolean) && res.short.rec.length === 0, '7. меньше года работы — без выходного пособия', res.short);
      check(!BASE && res.promo && !res.promo.line.some(Boolean) && res.promo.rec.length === 0 && fcEq(res.promo.fc, 4), '7. повышение (новая должность у того же работодателя) — не конец работы: пособия нет', res.promo);
      const lo = res.layoff;
      check(!BASE && lo && !lo.job && lo.rec.length === 1 && Math.abs((lo.paid[0] || 0) - lo.expect) <= Math.max(2, lo.expect * .001), '7. сокращение внутри хода — выходное пособие по снимку начала хода (стаж по этот месяц)', lo && { rec: lo.rec, paid: lo.paid, expect: lo.expect });
      const rm = res.remote;
      check(!BASE && rm && rm.line[0] && Math.abs(+rm.line[0] - rm.expect) <= 1 && rm.rec.length === 1 && fcEq(rm.fc, 2), '7. удалённо на работодателя из ОАЭ: пособие в валюте зарплаты (рубли), прогноз = факт', rm);
    }

    if (want(8)) {
      for (const [cc, seed] of [['ru', 4181], ['ae', 4182], ['ph', 4183]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed, lvl: 'some' });
        const r = await ev(pg, () => {
          const out = { err: null, eos: 0, n: 0 };
          for (let i = 0; i < 52 * 12 && !s.dead; i++) {
            __room(); s.clock.running = false;
            try { advanceMonth(); } catch (e) { out.err = String(e.message); break; }
            for (let j = 0; j < 6 && ($('#modal').open || s.pending.length); j++) { if (!$('#modal').open && s.pending.length) { try { resolvePending(); } catch (e) { s.pending.shift(); } } if ($('#modal').open) closeModal(); if (s.pending.length && !$('#modal').open) s.pending.shift(); }
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); }
            if (i % 24 === 0) { try { forecast27514(6); monthlyBudget(); } catch (e) { out.err = 'fc: ' + String(e.message); break; } }
            out.n++;
          }
          out.age = s.age; out.dead = !!s.dead; out.bad = __bad(); out.eos = s.log.filter(e => /^Выходное пособие/.test(e.title)).length;
          return out;
        });
        check(r && !r.error && !r.err && (r.bad || []).length === 0, '8. ' + cc + ' с 18 до 70 с флагом — без ошибок и NaN', r);
        console.log('     ', JSON.stringify(r && { age: r.age, dead: r.dead, n: r.n, eos: r.eos }));
        check(errors.length === 0, '8. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
