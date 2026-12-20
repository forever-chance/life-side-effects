// Проверки сборки 381 «Фон III» (fixes381-data.js, fixes381.js; точечно — fixes27526.js).
//   node tools/verify381_fon.js            — с индексом цен 294
//   INF=off node tools/verify381_fon.js    — без индекса
//   BASE=1 — index.html без fixes381*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit, harness), без Math.random и lookbehind.
//  1. Под webdriver без window.__fon381On — s побайтово как без файлов 381 (36 месяцев жизни).
//  2. Страховка хода месяца (всегда): шаг месяца бросает — месяц доводится, возраст растёт, тики = месяцы; пауза и тост
//     один раз; исключение вне шагов — месяц доводится; пульс не крутит месяц по кругу.
//  3. «Приглашение без ответа» — только о самых близких, раз в 3 года, о человеке — раз в 5 лет; поездки — раз в 2 года.
//  4. Варианты одиночных шаблонов; «Дорога» без доплаты и «Имущество после утраты» о других — без записи.
//  5. Родня: «Новая пара», «Переезд» — только close350 и не чаще раза в 5 лет о том же человеке.
//  6. «нужна помощь в быту» о том, кто далеко, — одна запись на человека.
//  7. «Год спустя» 379 — свои тексты и что изменилось за год.
//  8. Уведомления о жилье: одно окно на договор, «завершён» — только записью.
//  9. «Согласиться с условием» о секции, когда помещается; «Пообещать на ближайшую смену», когда можно записать сейчас.
// 10. Продолжение 274 снимает s.fon381; отрисовка не пишет; 24 месяца без ошибок, NaN и сбоев месяца.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO381 = INDEX0.replace(/<script src="fixes381(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO381 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 381, gender = 'f', on = true, index = INDEX, flags = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { if (on) window.__fon381On = 1; for (const k of Object.keys(flags)) window[k] = flags[k]; }, [on, flags]);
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
    window.__pulse0 = pulse;
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 30, job = false) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = job ? generateJob() : null;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__heads = () => s.log.slice(); window.__new = (L0) => s.log.filter(e => !L0.includes(e));
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}
async function helpers(pg) {
  await pg.evaluate(() => {
    window.__btns = () => [...document.querySelectorAll('#modal .options button, #modal button')].map(b => ({ label: (b.childNodes[0]?.textContent || b.textContent || '').trim(), disabled: b.disabled }));
    window.__clickRe = re => { const b = [...document.querySelectorAll('#modal .options button:not([disabled]), #modal button:not([disabled])')].find(b => re.test((b.childNodes[0]?.textContent || b.textContent || '').trim())); if (!b) return false; b.click(); return true; };
    window.__kid = (age, g = 'f') => { let P = currentPartner(); if (!P) { P = person('Партнер', s.age + 1, 'm'); P.cohabit = true; P.married = true; P.city18 = residenceCity(); P.country = s.country; s.people.push(P); try { enrichPerson(P); } catch (e) {} } const k = person('Ребенок', age, g); k.parentId = P.id; k.birth49 = { method: 'birth', parents: ['player', P.id] }; k.bond = 75; k.city18 = residenceCity(); k.country = s.country; s.people.push(k); try { enrichPerson(k); } catch (e) {} try { familySchoolState(); } catch (e) {} return k; };
    window.__logs = re => s.log.filter(e => re.test(e.title));
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes381*.js' : 'код: fixes381*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes381-data.js'), j = order.indexOf('fixes381.js'), f80 = order.indexOf('fixes380.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const c82 = order.indexOf('char382.js');
      check(BASE || d > f80 && (c82 < 0 ? d === f80 + 1 : d === c82 + 1) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. fixes381-data.js и fixes381.js — после fixes380.js и char382*.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['fixes381.js', 'fixes381-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(15[4-9]|1[6-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.154 или новее)');
      check(BASE || /fixes27526\.js\?v=381/.test(INDEX0) && /kidWide381/.test(D('fixes27526.js')), '0. fixes27526.js — ?v=381, точечная правка 381');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes381-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'fixes381-data\.js'/.test(D('tools/text_audit.py')), '0. fixes381-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /__month381/.test(D('tools/harness.js')), '0. tools/harness.js считает window.__month381 ошибкой');
      const src = BASE ? '' : D('fixes381.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\bchance\(|\bpick\(|\brnd\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes381-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351)');
      check(BASE || /delete F\.fon381/.test(src), '0. продолжение 274 снимает s.fon381');
      check(BASE || /fixes381/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-381.txt')) && /verify381_fon/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-381.txt, release-suite');
    }

    if (want(1)) {
      // Без флага — s побайтово как без файлов 381 (страховка месяца без исключений прозрачна).
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3811, country: 'de' });
        const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); render(); return { snap: SNAP(), fon: !!s.fon381, age: s.age }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO381);
      check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.fon === false && a.r.age >= 20, '1. без window.__fon381On: 36 месяцев — s побайтово как без файлов 381, состояние не заводится', a.r && b.r ? { len: [a.r.snap?.length, b.r.snap?.length], fon: a.r.fon, err: a.r.error || b.r.error } : a);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    if (want(2)) {
      // Страховка — всегда (флаг 381 выключен).
      const { pg, ctx, errors } = await page(browser, { on: false, seed: 3812, country: 'pl' });
      const r = await ev(pg, () => {
        __adult(30, true); __month();
        const out = {};
        let toasts = 0; const T0 = toast; toast = function (m, ...a) { if (/Сбой в ходе месяца/.test(String(m))) toasts++; return T0.call(this, m, ...a); };
        const has = typeof install381 === 'function';
        // а) подсистема месяца бросает каждый месяц (как объявление о котятах у pl в 380.1)
        window.__month381 = null; window.__month381Prod = 1;
        const AM = autonomousMonth;
        autonomousMonth = function () { throw new Error('test 381: подсистема месяца сломалась'); };
        if (has) install381();
        const a0 = s.age, t0 = s.clock.ticks, m0 = s.clock.month, y0 = s.year, bm = s.birthMonth ?? 0;
        let thrown = 0, paused = null;
        for (let i = 0; i < 14; i++) {
          __close(); __room(); s.clock.running = true;
          try { advanceMonth(); } catch (e) { thrown++; }
          if (i === 0) paused = { run: s.clock.running, res: s.clock.resumeAfterChoice };
          if ($('#modal').open) closeModal(); s.pending = [];
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
        }
        out.a = { a0, a1: s.age, dt: s.clock.ticks - t0, m: (s.clock.month - m0 + 12) % 12, dy: s.year - y0, thrown, toasts, paused, W: window.__month381 && { n: window.__month381.n, e: window.__month381.err.length, w: window.__month381.err[0]?.slice(0, 60) } };
        // б) под webdriver исключение бросается дальше — но после того, как месяц доведён
        window.__month381Prod = 0; window.__month381 = null;
        { const t1 = s.clock.ticks, m1 = s.clock.month; let th = 0; __close(); try { advanceMonth(); } catch (e) { th = /test 381/.test(String(e.message)) ? 1 : 2; } out.b = { dt: s.clock.ticks - t1, dm: (s.clock.month - m1 + 12) % 12, th }; s.pending = []; if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } }
        autonomousMonth = AM;
        // в) шаг monthlyFinance бросает — месяц идёт дальше
        window.__month381Prod = 1; window.__month381 = null;
        { const MF = monthlyFinance; monthlyFinance = function () { throw new Error('test 381: финансы'); }; if (has) install381(); const t1 = s.clock.ticks, m1 = s.clock.month; __close(); try { advanceMonth(); } catch (e) {} monthlyFinance = MF; out.c = { dt: s.clock.ticks - t1, dm: (s.clock.month - m1 + 12) % 12, w: window.__month381?.err?.[0]?.slice(0, 20) }; s.pending = []; if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } }
        // г) исключение вне шагов (код самого месяца после x.ticks++) — месяц доводится
        { const TH = totalHours; let once = 0; totalHours = function (...a) { if (M381.depth > 0 && M381.step === 0 && /clock\.js/.test(String(new Error().stack).split('\n')[2] || '') && !once++) throw new Error('test 381: неделя'); return TH.apply(this, a); }; window.__month381 = null; const t1 = s.clock.ticks, m1 = s.clock.month; __close(); try { advanceMonth(); } catch (e) {} totalHours = TH; out.d = { dt: s.clock.ticks - t1, dm: (s.clock.month - m1 + 12) % 12, w: window.__month381?.err?.[0]?.slice(0, 20) }; s.pending = []; if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } }
        // д) пульс страницы: подсистема бросает — после первого месяца пауза, месяц по кругу не крутится
        {
          window.__month381 = null;
          autonomousMonth = function () { throw new Error('test 381: пульс'); }; if (has) install381();
          const t1 = s.clock.ticks, m1 = s.clock.month, a1 = s.age; __close(); s.clock.running = true; s.clock.speed = 4;
          let th = 0, tt = 1000; clockStamp = 1000; clockCarry = 0; try { Object.defineProperty(document, 'hidden', { get: () => false, configurable: true }); } catch (e) {} for (let i = 0; i < 60; i++) { tt += 300; try { __pulse0(tt); } catch (e) { th++; } if ($('#modal').open) closeModal(); s.pending = []; }
          autonomousMonth = AM;
          out.e = { dt: s.clock.ticks - t1, dm: (s.clock.month - m1 + 12) % 12, run: s.clock.running, a: s.age - a1, th };
        }
        // е) дальше — обычный год, без сбоев
        window.__month381 = null; { const a1 = s.age; for (let i = 0; i < 12; i++) __month(); out.f = { a: s.age - a1, W: window.__month381 }; }
        toast = T0;
        out.bm = bm; out.has = has;
        return out;
      });
      check(r && r.has, '2. страховка месяца есть (install381)', r);
      check(r && r.a && r.a.a1 === r.a.a0 + 1 && r.a.dt === 14 && r.a.m === 2 && r.a.thrown === 0, '2а. подсистема бросает каждый месяц: 14 месяцев прошли — возраст +1, тики = месяцы', r && r.a);
      check(r && r.a && r.a.paused && r.a.paused.run === false && r.a.paused.res === false && r.a.toasts === 1, '2а. после первого сбоя время на паузе, тост — один раз за ту же ошибку', r && r.a);
      check(r && r.a && r.a.W && r.a.W.n === 14 && r.a.W.e >= 1 && /autonomousMonth/.test(r.a.W.w), '2а. счётчик window.__month381 под webdriver (шаг — autonomousMonth)', r && r.a);
      check(r && r.b && r.b.dt === 1 && r.b.dm === 1 && r.b.th === 1, '2б. под webdriver исключение уходит дальше — после того, как месяц доведён', r && r.b);
      check(r && r.c && r.c.dt === 1 && r.c.dm === 1 && /^monthlyFinance: /.test(r.c.w), '2в. шаг monthlyFinance бросает — месяц идёт дальше', r && r.c);
      check(r && r.d && r.d.dt === 1 && r.d.dm === 1 && /^advanceMonth: /.test(r.d.w), '2г. исключение вне шагов — тик и месяц сходятся', r && r.d);
      check(r && r.e && r.e.dt === 1 && r.e.dm === 1 && r.e.run === false, '2д. пульс страницы: один месяц и пауза — месяц по кругу не крутится', r && r.e);
      check(r && r.f && r.f.a === 1 && !r.f.W, '2е. дальше год идёт как обычно', r && r.f);
      check(!errors.filter(x => !/test 381/.test(x)).length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(11)) {
      // Находки проверки 381: страховка месяца — честные паузы и тосты, дела, на которых шаг падает (флаг 381 выключен).
      const { pg, ctx, errors } = await page(browser, { on: false, seed: 3815, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30, true); __month(); __month();
        window.__month381Prod = 1;
        const out = {}, toasts = [];
        const T0 = toast; toast = function (m, ...a) { toasts.push(String(m)); return T0.call(this, m, ...a); };
        const run = () => {
          __close(); __room(); s.clock.running = true; const t = s.clock.ticks, m = s.clock.month; let th = 0;
          try { advanceMonth(); } catch (e) { th = 1; }
          const o = { dt: s.clock.ticks - t, dm: (s.clock.month - m + 12) % 12, run: s.clock.running, th };
          if ($('#modal').open) closeModal(); s.pending = [];
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
          return o;
        };
        const cnt = re => toasts.filter(x => re.test(x)).length;
        s.birthMonth = (s.clock.month + 6) % 12;
        // ж) обёртка advanceMonth падает до базы: месяц не начался — каждый раз пауза и честный тост
        {
          window.__month381 = null; toasts.length = 0;
          const G = advanceMonth;
          advanceMonth = function () { throw new Error('test 381: до базы'); }; install381();
          const L = [run(), run(), run()];
          advanceMonth = G;
          out.zh = { L, no: cnt(/месяц не начался/), wrong: cnt(/Месяц всё равно закончился/), W: window.__month381?.n };
        }
        // з) исключение вне шагов каждый месяц (месяц доводится снаружи) — пауза в первый раз и раз в три повтора
        {
          window.__month381 = null; toasts.length = 0;
          const TH = totalHours;
          totalHours = function (...a) { if (M381.depth > 0 && M381.step === 0 && /clock\.js/.test(String(new Error().stack).split('\n')[2] || '')) throw new Error('test 381: неделя всегда'); return TH.apply(this, a); };
          const L = []; for (let i = 0; i < 4; i++) L.push(run());
          totalHours = TH;
          out.z = { L, out: cnt(/не случились/), W: window.__month381?.n };
        }
        // и) startTask05 падает на одном деле — через три месяца дело снято (архив 'cancelled', запись)
        {
          window.__month381 = null; toasts.length = 0;
          const t = task16('x381', 'Тестовое дело 381', 2, {}, 6);
          const S = startTask05; startTask05 = function (q, ...a) { if (q && q.kind === 'x381') throw new Error('test 381: начало дела'); return S.call(this, q, ...a); }; install381();
          const L = []; for (let i = 0; i < 3; i++) { L.push(run()); L[i].has = s.clock.tasks.includes(t); }
          startTask05 = S; install381();
          const a = (s.taskArchive05 || []).find(x => x.id === t.id);
          out.i = { has: L.map(x => x.has), arch: a && a.state, rec: s.log.some(e => /^Дело снято · Тестовое дело 381/.test(e.title)), pauses: L.filter(x => !x.run).length };
        }
        // к) finishTask падает — дело в архиве 'failed', предоплата вернулась
        {
          window.__month381 = null; toasts.length = 0;
          prepaid27573.x382 = { back: true, amt: 'cost382' };
          const t = task16('x382', 'Тестовое дело 382', 1, {}, 1); t.cost382 = 5000;
          const F = finishTask; finishTask = function (q, ...a) { if (q && q.kind === 'x382') throw new Error('test 381: конец дела'); return F.call(this, q, ...a); }; install381();
          const c0 = s.cash; let n = 0;
          for (let i = 0; i < 3 && !(s.taskArchive05 || []).some(x => x.id === t.id); i++) { n++; run(); }
          finishTask = F; install381(); delete prepaid27573.x382;
          const a = (s.taskArchive05 || []).find(x => x.id === t.id);
          out.k = { n, arch: a && a.state, inTasks: s.clock.tasks.includes(t), rec: s.log.some(e => /^Дело не завершилось · Тестовое дело 382/.test(e.title) && /вернули/.test(e.text)), back: t.refund27573 };
        }
        // л) сбой при смене года — один тост (275.98), без второго от 381
        {
          window.__month381 = null; toasts.length = 0; window.__year27598 = null;
          s.birthMonth = (s.clock.month + 1) % 12;
          const P = parentAnnualOutcome143; let once = 0;
          parentAnnualOutcome143 = function (...a) { if (!once++) throw new Error('test 381: год'); return P.apply(this, a); };
          const o = run(); parentAnnualOutcome143 = P;
          out.l = { o, once, all: toasts.length, y: cnt(/смене года/), m: cnt(/Сбой в ходе месяца|месяц не начался|не случились/) };
          s.birthMonth = (s.clock.month + 6) % 12;
        }
        // м) две ошибки месяца, вторая — новая: пауза (смотрим на все ошибки месяца, а не на первую)
        // н) повтор той же ошибки — время идёт, «До следующего важного» снято
        {
          window.__month381 = null; toasts.length = 0;
          const W6 = monthWeek276, AM = autonomousMonth;
          monthWeek276 = function () { throw new Error('test 381: неделя-м'); }; install381();
          const a = run();
          autonomousMonth = function () { throw new Error('test 381: месяц-м'); }; install381();
          const b = run();
          skip277 = { from: s.clock.ticks, evt: 0 };
          const c = run(); const sk = skip277;
          monthWeek276 = W6; autonomousMonth = AM; install381(); skip277 = null;
          out.m = { a: a.run, b: b.run, c: c.run, sk };
        }
        // о) решения до x.ticks++ (как 382 в начале хода): их resolvePending — не шаг месяца, свой try не перехвачен
        {
          window.__month381 = null; toasts.length = 0;
          const G = advanceMonth, RP = resolvePending; let caught = 0;
          resolvePending = function () { throw new Error('test 381: решение до хода'); }; install381();
          advanceMonth = function (...a) { try { resolvePending(); } catch (e) { caught++; } return G.apply(this, a); }; install381();
          const o = run();
          advanceMonth = G; resolvePending = RP;
          out.o = { caught, o, W: window.__month381, t: toasts.length };
        }
        toast = T0;
        return out;
      });
      check(r && r.o && r.o.caught === 1 && !r.o.W && r.o.o.dt === 1 && r.o.o.run === true && r.o.t === 0, '11о. до x.ticks++ (решения 382) шаги не изолированы: свой try ловит, сбоя месяца нет', r && r.o);
      check(r && r.zh && r.zh.L.every(x => x.dt === 0 && x.run === false) && r.zh.no === 3 && r.zh.wrong === 0 && r.zh.W === 3, '11ж. обёртка advanceMonth падает до базы — каждый раз пауза и тост «месяц не начался» (не «закончился»)', r && r.zh);
      check(r && r.z && r.z.L.every(x => x.dt === 1 && x.dm === 1) && r.z.L.map(x => x.run).join() === 'false,true,false,true' && r.z.out === 2, '11з. ошибка вне шагов каждый месяц — пауза в 1-й и 3-й раз, тост «не случились»', r && r.z);
      check(r && r.i && r.i.has.join() === 'true,true,false' && r.i.arch === 'cancelled' && r.i.rec, '11и. startTask05 падает три месяца подряд — дело снято (архив и запись)', r && r.i);
      check(r && r.k && r.k.arch === 'failed' && !r.k.inTasks && r.k.rec && r.k.back === 5000, '11к. finishTask падает — дело в архиве как failed, предоплата вернулась', r && r.k);
      check(r && r.l && r.l.once === 1 && r.l.y === 1 && r.l.m === 0, '11л. сбой при смене года — один тост 275.98, без второго от 381', r && r.l);
      check(r && r.m && r.m.a === false && r.m.b === false, '11м. новая ошибка вместе со старой — снова пауза', r && r.m);
      check(r && r.m && r.m.c === true && r.m.sk === null, '11н. повтор той же ошибки — время идёт, «До следующего важного» снято', r && r.m);
      check(!errors.filter(x => !/test 381/.test(x)).length, '11. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3813, flags: { __bg350On: 1, __fon375On: 1, __turn379On: 1 } });
    await helpers(pg);
    await ev(pg, () => { __adult(30); __month(); });

    if (want(3)) {
      const r = await ev(pg, () => {
        const F = __person('Друг', 75, 30, 'm'), G = __person('Друг', 75, 31, 'f'), A = __person('Знакомый', 65, 40, 'f');
        const x = familyTravel53(), out = {}, T0 = s.clock.ticks;
        const one = (k, p, dt) => {
          s.clock.ticks = T0 + dt; __room(); x.last = -1; const T = s.clock.ticks;
          x.invitations.push({ id: 'ti381' + k, host: p.id, pay: 'gift', status: 'offered', created: T - 4, expires: T, draft: { city: 'Казань', days: 5 }, title: 'Приглашение в поездку · ' + p.name });
          const L0 = s.log.slice(); familyTravelMonth53();
          return s.log.filter(e => !L0.includes(e) && /^Приглашение без ответа · /.test(e.title)).length;
        };
        out.far = one('far', A, 0); out.close = one('close', F, 1); out.soon = one('soon', G, 13); out.later = one('later', G, 40); out.same = one('same', F, 50); out.same2 = one('same2', F, 80);
        // поток: люди зовут не чаще раза в 24 месяца (без хозяина), с хозяином — как было
        const keep = B381.offerTravel53; let n = 0; B381.offerTravel53 = function () { n++; return null; };
        const c = (lag, h) => { const n0 = n; x.lastOffer = s.clock.ticks - lag; offerTravel53(h); return n - n0; };
        out.o12 = c(12); out.o24 = c(24); out.host = c(6, F);
        B381.offerTravel53 = keep; s.clock.ticks = T0;
        s.people = s.people.filter(p => p !== F && p !== G && p !== A);
        return out;
      });
      check(r && r.far === 0 && r.close === 1, '3. «Приглашение без ответа» — о близком друге да, о знакомом (близость 65) — нет', r);
      check(r && r.soon === 0 && r.later === 1 && r.same === 0 && r.same2 === 1, '3. «Приглашение без ответа» — не чаще раза в 3 года и о том же человеке — раз в 5 лет', r);
      check(r && r.o12 === 0 && r.o24 === 1 && r.host === 1, '3. люди зовут в поездку не чаще раза в 24 месяца; позвать с хозяином — как было', r);
    }

    if (want(4)) {
      const r = await ev(pg, () => {
        const T0 = s.clock.ticks, out = {};
        const many = (title, text, tag = 'Жизнь', major = false, ref) => { const L = []; for (let i = 0; i < 40; i++) { s.clock.ticks = T0 + i; __room(); const h = s.log[0]; log(title, text, tag, major, ref); if (s.log[0] !== h && s.log[0].title === title) L.push(s.log[0].text); } s.clock.ticks = T0; return L; };
        const rest = many('Появились силы', T381.rest[0], 'Отдых');
        out.rest = { n: rest.length, u: new Set(rest).size, ok: rest.every(t => T381.rest.includes(t)) };
        const pr = many('Прайд закончился', T381.pride[0], 'Сообщество');
        out.pride = { n: pr.length, u: new Set(pr).size };
        const ph = many('Украли телефон', T381.phone[0], 'Происшествие', true);
        out.phone = { n: ph.length, u: new Set(ph).size };
        const est = many('Наследство готово к решению', 'Иван Петров: можно принять свою долю или отказаться.', 'Семья', true);
        out.est = { n: est.length, u: new Set(est).size, name: est.every(t => t.includes('Иван Петров')) };
        const af = many('После происшествия', 'Подвернули ногу: доступная помощь и восстановление.', 'Происшествие');
        out.after = { n: af.length, u: new Set(af).size, ok: af.every(t => t.startsWith('Подвернули ногу: ')) };
        const ov = many('Перегрузка сказывается на здоровье', 'Неделе не хватает около 6 ч, из них 2 ч — отдых, а сил почти не осталось: здоровье начинает сдавать. Облегчить неделю можно в «Нагрузке».', 'Здоровье');
        out.over = { n: ov.length, u: new Set(ov).size, ok: ov.every(t => /6 ч/.test(t) && /2 ч — отдых/.test(t) && /«Нагрузке»/.test(t) && /здоровье/.test(t)) };
        __room(); let h = s.log[0]; log('Дорога', 'Обычный транспорт · 3 дн.', 'Отдых'); out.road = s.log[0] !== h;
        __room(); h = s.log[0]; log('Дорога', 'Обычный транспорт · 3 дн. Дополнительно 100 ₽ — уже в бюджете поездки, оплата при отъезде.', 'Отдых'); out.roadPay = s.log[0] !== h;
        const z = estates58(); z.cases.push({ id: 'e381o', person: 'p381x', name: 'Иван Петров' }, { id: 'e381p', person: 'player', name: s.name });
        __room(); h = s.log[0]; log('Имущество после утраты', 'Иван Петров: накопления и имущество зафиксированы. Оформление займёт три месяца.', 'Семья', true, { kind: 'estate58', id: 'e381o' }); out.estOther = s.log[0] !== h;
        __room(); h = s.log[0]; log('Имущество после утраты', s.name + ': накопления и имущество зафиксированы.', 'Семья', true, { kind: 'estate58', id: 'e381p' }); out.estSelf = s.log[0] !== h;
        z.cases = z.cases.filter(q => !/^e381/.test(q.id));
        return out;
      });
      check(r && r.rest.n >= 20 && r.rest.u >= 4 && r.rest.ok, '4. «Появились силы» — разные тексты из набора', r && r.rest);
      check(r && r.pride.u >= 4 && r.phone.u >= 3 && r.est.u >= 4 && r.est.name, '4. «Прайд закончился», «Украли телефон», «Наследство готово к решению» — варианты (имя на месте)', r && { pride: r.pride, phone: r.phone, est: r.est });
      check(r && r.after.u >= 3 && r.after.ok, '4. «После происшествия» — варианты по выбору', r && r.after);
      check(r && r.over.u >= 4 && r.over.ok, '4. «Перегрузка сказывается на здоровье» — варианты, часы и отдых на месте', r && r.over);
      check(r && r.road === false && r.roadPay === true, '4. «Дорога» без доплаты — без записи, с доплатой — запись', r);
      check(r && r.estOther === false && r.estSelf === true, '4. «Имущество после утраты» о другом — без записи (придёт «Наследство готово»), о себе — как было', r);
    }

    if (want(5)) {
      const r = await ev(pg, () => {
        const sis = __person('Сестра', 70, 32, 'f'), fr = __person('Знакомый', 80, 32, 'm'), bro = __person('Брат', 70, 34, 'm');
        const T0 = s.clock.ticks;
        // через log: пауза о человеке ставится, только когда запись попала в «Историю»
        const at = (t, p, text) => { s.clock.ticks = t; __room(); const h = s.log[0]; log(p.name + ': своя жизнь', text, 'Жизнь близких'); return s.log[0] !== h; };
        const pair = n => 'Начались отношения: ' + n + ' и Тест Тестов.';
        const out = { p0: at(T0, sis, pair(sis.name)), p1: at(T0 + 12, sis, pair(sis.name)), p2: at(T0 + 61, sis, pair(sis.name)), far: at(T0 + 200, fr, pair(fr.name)) };
        s.clock.ticks = T0 + 210; const kc = kinChange277(bro.name + ': своя жизнь', pair(bro.name), 'Жизнь близких'); out.nl = { kc, pp: Object.keys(st381().pp).some(k => k.endsWith('|' + bro.id)) }; out.nl2 = at(T0 + 223, bro, pair(bro.name)); // через 13 мес.: у 350 свой потолок «пара за 12 мес.»
        const mv = 'Переезд по собственному решению: Москва → Казань.';
        out.m0 = at(T0 + 300, sis, mv); out.m1 = at(T0 + 320, sis, mv); out.mfar = at(T0 + 400, fr, mv);
        s.clock.ticks = T0;
        s.people = s.people.filter(p => p !== sis && p !== fr && p !== bro);
        return out;
      });
      check(r && r.p0 === true && r.p1 === false && r.p2 === true && r.far === false, '5. «Новая пара» — о сестре, о том же человеке не чаще раза в 5 лет; о знакомом — нет', r);
      check(r && r.nl && r.nl.kc === 'Новая пара' && r.nl.pp === false && r.nl2 === true, '5. классификация без записи в «Историю» пятилетнюю паузу не ставит — запись потом проходит', r);
      check(r && r.m0 === true && r.m1 === false && r.mfar === false, '5. «Переезд» — только самые близкие и не чаще раза в 5 лет', r);
    }

    if (want(6)) {
      const r = await ev(pg, () => {
        const g = __person('Дедушка', 50, 80, 'm'); g.aging58 = { need: 2 };
        const tt = g.name + ': нужна помощь в быту', tx = 'Дедушка. Живёт далеко от вас: приезжать каждую неделю не получится. Можно оплатить помощника или договориться с кем-то рядом.';
        __room(); let h = s.log[0]; log(tt, tx, 'Семья', true); const a = s.log[0] !== h;
        g.aging58.need = 5; s.clock.ticks += 7; __room(); h = s.log[0]; log(tt, tx, 'Семья', true); const b = s.log[0] !== h;
        const n = __person('Бабушка', 50, 78, 'f'); n.aging58 = { need: 2 };
        __room(); h = s.log[0]; log(n.name + ': нужна помощь в быту', 'Бабушка. Живёт рядом с вами: можно помогать самой, оплатить помощника или договориться с родными.', 'Семья', true); const c0 = s.log[0] !== h;
        s.people = s.people.filter(p => p !== g && p !== n);
        return { a, b, c0 };
      });
      check(r && r.a === true && r.b === false && r.c0 === true, '6. «нужна помощь в быту» о том, кто далеко, — одна запись на человека (о том, кто рядом, — как было)', r);
    }

    if (want(7)) {
      const r = await ev(pg, () => {
        const z = st379(), T = s.clock.ticks, texts = [], adds = [];
        for (let i = 0; i < 8; i++) {
          const t0 = T - 14 - i * 30;
          z.hist.push({ k: 't40', c: 'keep', a: 40, t: t0, at: T - 1, h0: 40 });
          st381().ts['t40|' + t0] = { j: 'x|y', jt: 'Повар', city: 'Нигдеград', cc: s.country, st: false, p: '', k: 0, cash: s.cash };
          __room(); const h = s.log[0]; echoMonth379(z, T);
          if (s.log[0] !== h && /^Год спустя/.test(s.log[0].title)) { texts.push(s.log[0].text); }
        }
        const base = T379.echo.t40.keep;
        z.hist = z.hist.filter(e => e.t > T - 13);
        // деньги — счёт и вложения 378: перевели деньги во вложения — это не «стало меньше»
        const cost = countries[s.country].cost / 12, C9 = capital379;
        let inv = 0; capital379 = () => s.cash + inv;
        const a9 = snap381(); s.cash -= cost * 10; inv += cost * 10;
        const cap = { snap: snap381().cash === a9.cash, poor: change381(a9, 'cap381').some(x => T381.add.poor.includes(x)) };
        s.cash += cost * 10; capital379 = C9;
        return { cap, n: texts.length, city: texts.every(t => /другом городе|сменился и город/.test(t)), u: new Set(texts.map(t => t.split('.')[0])).size, base: base === T379.echo.t40.keep, ex: texts[0] };
      });
      check(r && r.n === 8 && r.city, '7. «Год спустя» — дописано, что изменилось (город)', r);
      check(r && r.cap && r.cap.snap && r.cap.poor === false, '7. «Год спустя» — деньги по capital379 (счёт и вложения): перевод во вложения — не «денег меньше»', r && r.cap);
      check(r && r.u >= 2 && r.base, '7. «Год спустя» — разные тексты исхода, таблица 379 после вызова прежняя', r);
    }

    if (want(8)) {
      const r = await ev(pg, () => {
        const q = () => s.pending.filter(x => x.type === 'housingNotice42').length, out = {}, H = st381().hn;
        const call = (st, L) => { s.pending = []; __room(); const h = s.log[0]; housingNotice42(st, L, 'Тест: ' + st + '.'); return { w: q(), rec: s.log[0] !== h }; };
        out.w = call('warning', 'L381a'); out.n = call('notice', 'L381a'); out.e = call('ended', 'L381a');
        out.w2 = call('warning', 'L381a'); out.n2 = call('notice', 'L381a'); out.b = call('warning', 'L381b');
        // счёт — только когда окно правда встало: в очереди уже такое же — окна нет, счёт и договор не помечены
        const n0 = H.n; s.pending = [{ type: 'housingNotice42', storyId: 'L381d:warning', lease42: 'L381d', stage: 'warning' }];
        housingNotice42('warning', 'L381d', 'Тест.'); out.dup = { n: H.n - n0, q: q() }; out.d2 = call('warning', 'L381d'); out.dn = H.n - n0;
        // потолок за жизнь — только у повторных стадий; «Срок для решения» — всегда окно
        const keepN = H.n; H.n = 999; out.cap = call('warning', 'L381e'); out.capN = call('notice', 'L381e'); H.n = keepN;
        s.pending = []; window.__fon381On = 0; housingNotice42('ended', 'L381c', 'Тест.'); out.off = q(); window.__fon381On = 1;
        s.pending = [];
        return out;
      });
      check(r && r.w.w === 1 && r.n.w === 1 && r.n.rec && r.e.w === 1 && r.e.rec, '8. жильё: первое предупреждение, «Срок для решения» и конец договора — окнами', r);
      check(r && r.w2.w === 0 && r.w2.rec && r.n2.w === 1 && r.b.w === 1, '8. повторное предупреждение — только записью; «Срок для решения» — снова окно; новый договор — окно', r);
      check(r && r.dup.n === 0 && r.dup.q === 1 && r.d2.w === 1 && r.dn === 1, '8. окно не встало (такое уже в очереди) — не считается; потом встаёт', r);
      check(r && r.cap.w === 0 && r.cap.rec && r.capN.w === 1, '8. потолок окон за жизнь — «Срок для решения» всё равно окно', r);
      check(r && r.off === 1, '8. без флага — как было (окно)', r);
    }

    if (want(9)) {
      const r = await ev(pg, () => {
        const out = {};
        s.cash = Math.max(1e7, c().cost * 30); s.job = null; s.workHours = 0; s.clock.tasks = [];
        const k = __kid(10, 'f');
        const a = childState55(k); a.clubs = [];
        const types = Object.keys(clubsCatalog19).filter(t => { const c = clubsCatalog19[t]; return !c.language53 && (c.minAge ?? 18) <= 10 && (c.maxAge ?? 120) >= 10 && c.hours <= 3; });
        a.interests = [types[0], ...a.interests.filter(t => t !== types[0])];
        childhood55().requests = []; a.nextRequest = 0;
        const q = childOffer55(k, 'club');
        out.club = !!q;
        if (q) {
          out.fits = clubFit27526(k, q.type).fits;
          __close(); childRequestMenu55(q.id); const B = __btns().map(b => b.label);
          out.cond = B.some(l => /^Согласиться с условием · пробный месяц/.test(l)); out.labels = B.slice(0, 8);
          __close(); window.__fon381On = 0; childRequestMenu55(q.id); out.condOff = __btns().some(b => /^Согласиться с условием/.test(b.label)); window.__fon381On = 1; __close();
          out.took = __clickRe(/^Согласиться с условием · пробный месяц/) || (childRequestMenu55(q.id), __clickRe(/^Согласиться с условием · пробный месяц/));
          if ($('#modal').open) __clickRe(/^(Взять|Принять|Да)/);
          const m = childState55(k).clubs.find(x => x.type === q.type && x.status === 'active');
          out.condSet = !!m?.cond27526;
          __close();
        }
        // лагерь: можно записать сейчас — ещё и обещание на следующую смену
        const k2 = __kid(11, 'm'); childhood55().requests = []; childState55(k2).nextRequest = 0;
        const q2 = childOffer55(k2, 'camp'); out.camp = !!(q2 && q2.v307);
        if (q2 && q2.v307) {
          __close(); childRequestMenu55(q2.id); const B2 = __btns();
          out.sup = B2.find(b => b.label === 'Разрешить и организовать'); out.prom = B2.find(b => /^Пообещать на следующую смену · /.test(b.label));
          __close(); window.__fon381On = 0; childRequestMenu55(q2.id); out.promOff = __btns().some(b => /^Пообещать на следующую смену/.test(b.label)); window.__fon381On = 1; __close();
          const sh0 = q2.shift307, t0 = sh0 && sh0.t; childRequestMenu55(q2.id); out.clicked = __clickRe(/^Пообещать на следующую смену · /); out.shKeep = q2.shift307 === sh0 && q2.shift307.t === t0;
          const pr = (s.camps307?.promises || []).find(x => x.child === k2.id && x.status === 'open');
          out.pr = pr && { due: pr.due, sh: q2.shift307.t, req: q2.status };
          __close();
        }
        return out;
      });
      check(r && r.club && (r.fits === false || r.cond === true) && r.condOff === false, '9. секция помещается — «Согласиться с условием · пробный месяц» есть (без флага — нет)', r);
      check(r && (r.fits === false || r.condSet === true), '9. уговор о секции принят — условие стоит', r);
      check(r && r.camp && r.sup && !r.sup.disabled && r.prom && r.promOff === false, '9. лагерь: записать можно — и «Пообещать на следующую смену» (без флага — нет)', r);
      check(r && r.clicked && r.pr && r.pr.due > r.pr.sh && r.pr.req === 'answered', '9. обещание — на следующую смену, просьба закрыта', r);
      check(r && r.shKeep === true, '9. в просьбе остаётся её смена (без синтетической копии со сдвигом)', r);
    }

    if (want(10)) {
      const P2 = await page(browser, { country: 'de', seed: 3814, flags: { __bg350On: 1, __fon375On: 1, __turn379On: 1 } });
      const r = await ev(P2.pg, () => {
        window.__month381 = null;
        __adult(30, true); for (let i = 0; i < 24; i++) __month();
        render(); const A = SNAP(); render(); decisionItems24(); const B = SNAP();
        const keep = B381.transformLife274; B381.transformLife274 = () => 1; const F = { fon381: { v: 1 } }; transformLife274(F, {}); const gone = !('fon381' in F); B381.transformLife274 = keep;
        return { same: A === B, diff: A === B ? [] : __diff(A, B), gone, bad: __bad(), W: window.__month381 };
      });
      check(r && r.same, '10. отрисовка ничего не пишет', r && r.diff);
      check(r && r.gone, '10. продолжение 274 снимает s.fon381', r);
      check(r && r.bad && r.bad.length === 0 && !r.W, '10. NaN нет, сбоев месяца нет', r && { bad: r.bad, W: r.W });
      check(errors.length === 0 && P2.errors.length === 0, '10. ошибок страницы нет', [...errors, ...P2.errors].slice(0, 3));
      await P2.ctx.close();
    }
    await ctx.close();
  } catch (e) { fail++; console.log('FAIL исключение', String(e && e.stack || e).slice(0, 800)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
