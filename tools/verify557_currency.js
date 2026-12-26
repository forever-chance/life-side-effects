// Проверки сборки 557 «Смена валюты» (cur557-data.js, cur557.js).
//   node tools/verify557_currency.js            — с индексом цен 294
//   INF=off node tools/verify557_currency.js    — без индекса (будущих смен по зерну нет — проверяется смена «по заказу» теста)
//   BASE=1 — index.html без файлов 557: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__cur557On — s побайтово как без файлов (24 мес.).
//  2. events557 — чистая: тот же ответ дважды, s не меняется, Math.random не тратится; в Аргентине с индексом — деноминация.
//  3. Через день смены (Россия, три нуля): счёт, зарплата, долг, кошелёк мамы, вклад — внутренние суммы те же, что без 557;
//     на экране — в новых деньгах (÷1000), покупательная сила та же; прогноз 27514 через месяц смены = факт.
//  4. Записи: новость 333, «Новые деньги · Россия», через 1–3 мес. «Новые деньги»; «Жизнь в стране» — раздел «Деньги».
//  5. Переезд после смены: рубли на экране по-прежнему в новых, евро не трогаются; обратно — так же.
//  6. Евро в Польше: «51 600 zł» → по курсу в €.
//  7. Откат: прежняя сборка открывает сохранение с s.cur557 — без ошибок, деньги те же.
//  8. Отрисовка не пишет в s, повторная обработка экрана суммы не делит второй раз.
//  9. После проверки: «Финансы» целиком в новых деньгах (и дописанное после отрисовки); главные кнопки карточки 273 с суммой
//     на месте; подсказки title; поля ввода сумм — на экране новые деньги, код читает прежние; конвертер валют;
//     cost382 (решение героя и подсказка «Если не ответите…») — по прежним суммам; карточка-картинка 309.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="cur557(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { news = 'rand', country = 'ru', seed = 557, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, news]) => { if (on) window.__cur557On = 1; if (news) window.__news333Def = news; }, [on, news]);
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
  // По проверке 507–508: зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами часы игры
  // (pulse раз в 250 мс) берут Date.now, счётчик det сдвигается — под нагрузкой жизнь выходила другой (мигал раздел
  // «побайтово как без файлов»).
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.MONEY_ = () => { const fam = s.people.filter(p => p.role === 'Мать' || p.role === 'Отец').map(p => [p.id, Math.round(p.privateCash || 0)]); return JSON.stringify({ cash: Math.round(s.cash), sal: s.job && Math.round(s.job.salary), debts: (s.debts || []).map(d => Math.round(d.balance)), fam, ticks: s.clock.ticks }); };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__moveTo = (cc, city) => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = city || countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, city: s.housing.city, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
    // Поездка «прямо сейчас»: завершается в этом месяце (travelEndMonth52 без хода месяца).
    window.__trip = (cc, city, m, days = 7) => { const x = travel52(); x.lastEnd = -1; s.clock.month = m; const t = { id: 'trip501-' + s.clock.ticks, status: 'away', departed: s.clock.ticks, home: s.country, country: cc, city, days, comfort: 'standard', fee: 0 }; x.trips.push(t); travelEndMonth52(); return t; };
  });
  return { pg, ctx, errors };
}

const nextJan = pg => ev(pg, () => { const now = s.year * 12 + s.clock.month, a = now + 1, e = (Math.floor((now + 3) / 12) + 1) * 12; return { ey: e / 12, em: 0, ay: Math.floor(a / 12), am: a % 12, now, steps: e - now + 4 }; });
const prep = pg => ev(pg, () => {
  __adult();
  s.job = { title: 'Курьер', professionId: 'courier', salary: 600000, format: 'office', hours28: 40, workplace: { country: s.country, city: residenceCity(), area: 'center' } }; s.workHours = 40;
  s.cash = 900000;
  s.debts = s.debts || []; s.debts.push({ type: 'bank', balance: 120000, monthly: 10000, rate: .12, country: s.country, started: s.clock.ticks, term: 24 });
  return true;
});

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('cur557-data.js'), j = order.indexOf('cur557.js'), c555 = order.indexOf('care555.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > c555 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. cur557-data.js и cur557.js — после care555.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['cur557.js', 'cur557-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 426, '0. кэш life-offline-317.426 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 557 && +b414[3] === cache, '0. build414 — сборка 557 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['important',\{fn:'cur557'\}\],\['sketch',\{fn:'cur557s'\}\]/.test(D('director277-data.js')), '0. director277-data.js: записи 557');
    check(BASE || require('./lib/ver454').dv(INDEX0, 426), '0. director277-data.js — ?v=317.426 и новее');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'cur557-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'cur557-data\.js'/.test(ta), '0. cur557-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || (+((D('tools/order_check.js').match(/cur557:\s*(\d+)/) || [])[1] || 0) >= 555), '0. order_check: LATE.cur557');
    const src = BASE ? '' : ['cur557.js', 'cur557-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /557/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-557.txt')) && /verify557_currency/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-557.txt, release-suite');
    check(BASE || /\['557',/.test(D('ui453-data.js')), '0. строка «Что нового» 557');
  }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 557' : 'код: файлы 557') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false, country: 'ar' }), B = await page(browser, { on: false, base: true, country: 'ar' });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__cur557On — s побайтово как без файлов 557 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    if (want(2)) {
      const P = await page(browser, { on: true, base: BASE, country: 'ar' });
      const r = await ev(P.pg, () => {
        const done = __rand(), before = SNAP();
        const a = JSON.stringify(events557('ar')), b = JSON.stringify(events557('ar'));
        const E = events557('ar');
        return { same: a === b, still: before === SNAP(), rnd: done(), fut: E.filter(e => !e.real).map(e => [e.k, e.ey, e.D]), real: E.filter(e => e.real).length, pl: events557('pl').filter(e => !e.real).map(e => [e.k, e.ey, Math.round(e.R * 100) / 100]) };
      });
      check(r && r.same && r.still && r.rnd === 0, '2. events557 — тот же ответ, s не меняется, Math.random не тратится', r);
      check(r && r.real >= 1, '2. настоящая деноминация Аргентины 1992 — новостью', r);
      if (process.env.INF !== 'off') check(r && r.fut.some(x => x[0] === 'denom' && x[1] > 2026), '2. в Аргентине по зерну мира будет деноминация (цены ×1000)', r);
      console.log('     ar:', JSON.stringify(r && r.fut), ' pl:', JSON.stringify(r && r.pl));
      await P.ctx.close();
    }
    if (want(3) || want(4)) {
      // Одна и та же жизнь: A — 557 и смена валюты «по заказу» теста, B — без 557. Внутренние суммы — одни и те же.
      const A = await page(browser, { on: true, base: BASE, country: 'ru' }), B = await page(browser, { on: false, base: true, country: 'ru' });
      await prep(A.pg); await prep(B.pg);
      const f = await nextJan(A.pg);
      await ev(A.pg, f => { window.__cur557Force = { cc: 'ru', k: 'denom', D: 1000, ey: f.ey, em: 0, ay: f.ay, am: f.am }; }, f);
      const steps = f.steps;
      const runA = await ev(A.pg, n => {
        const R = Math.random; Math.random = () => .97; const out = []; let fcOk = [];
        try {
          for (let k = 0; k < n; k++) {
            const F = forecast27514(1), c0 = s.cash; __month(true); if ($('#modal').open) closeModal(); s.pending = [];
            fcOk.push(Math.round(F[0].cash - s.cash)); out.push(window.MONEY_());
          }
        } finally { Math.random = R; }
        render();
        const scr = document.body.innerText;
        return { out, fcOk, logs: s.log.slice(0, 40).map(e => e.title), scr: scr.slice(0, 20000), cash: s.cash, d: disp557('ru', s.year * 12 + s.clock.month).d, conv: conv557('Зарплата 1\u00a0200\u00a0000 ₽ и 650 ₽'), st: s.cur557 };
      }, steps);
      const runB = await ev(B.pg, n => {
        const R = Math.random; Math.random = () => .97; const out = [];
        try { for (let k = 0; k < n; k++) { __month(true); if ($('#modal').open) closeModal(); s.pending = []; out.push(window.MONEY_()); } } finally { Math.random = R; }
        return { out };
      }, steps);
      if (want(3)) {
        check(runA && runB && JSON.stringify(runA.out) === JSON.stringify(runB.out), '3. счёт, зарплата, долг, кошелёк мамы — внутренние суммы те же, что без 557 (месяц за месяцем через смену)', [runA && (runA.error || runA.out.slice(-2)), runB && (runB.error || runB.out.slice(-2))]);
        check(runA && runA.d === 1000, '3. после смены на экране суммы ÷1000', runA && runA.d);
        check(runA && /^Зарплата 1\u00a0200 ₽\u2060 и 0,65 ₽\u2060$/.test(runA.conv), '3. «1 200 000 ₽» → «1 200 ₽», «650 ₽» → «0,65 ₽» (покупательная сила та же)', runA && JSON.stringify(runA.conv));
        const shown = runA && Math.round(runA.cash / 1000).toLocaleString('ru-RU');
        check(runA && runA.scr && runA.scr.includes(shown + ' ₽'), '3. на экране счёт в новых деньгах', runA && shown);
        check(runA && runA.fcOk && runA.fcOk.every(x => Math.abs(x) <= 2), '3. прогноз 27514 на месяц вперёд = факт (и через месяц смены)', runA && runA.fcOk);
      }
      if (want(4)) {
        check(runA && runA.logs && runA.logs.includes('С января три нуля долой'), '4. новость 333 «С января три нуля долой»', runA && runA.logs);
        check(runA && runA.logs && runA.logs.includes('Новые деньги · Россия'), '4. запись «Новые деньги · Россия» в день смены', runA && runA.logs);
        check(runA && runA.logs && runA.logs.includes('Новые деньги'), '4. через 1–3 месяца — «Новые деньги»', runA && runA.logs);
        const sec = await ev(A.pg, () => { const F = facts391('ru'); return (F.secs.find(x => x.key === 'cur557') || {}).text; });
        check(sec && /новые деньги/.test(sec) && /1998/.test(sec), '4. «Жизнь в стране» — раздел «Деньги» (1998 и новая смена)', sec);
      }
      if (want(8)) {
        const r = await ev(A.pg, () => { render(); const b = SNAP(); render(); const t1 = document.body.innerText; yoScreen269(document.body); const t2 = document.body.innerText; const a = SNAP(); return { still: b === a, same: t1 === t2, diff: b === a ? [] : __diff(b, a) }; });
        check(r && r.still && r.same, '8. отрисовка не пишет в s, повторная обработка не делит суммы второй раз', r);
      }
      if (want(5)) {
        const r = await ev(A.pg, () => {
          __moveTo('de', 'Лейпциг');
          const a = conv557('Там 2\u00a0000\u00a0000 ₽, здесь 3\u00a0000 €');
          __moveTo('ru');
          const b = conv557('Там 2\u00a0000\u00a0000 ₽, здесь 3\u00a0000 €');
          return { a, b };
        });
        check(r && r.a === 'Там 2\u00a0000 ₽\u2060, здесь 3\u00a0000 €' && r.b === r.a, '5. переезд в Германию и обратно: рубли на экране в новых, евро не тронуты', r);
      }
      if (want(7)) {
        const snap = await ev(A.pg, () => JSON.stringify(s));
        const r = await ev(B.pg, j => { const errs = []; try { s = JSON.parse(j); s.clock.running = false; render(); __month(); render(); } catch (e) { errs.push(String(e)); } return { errs, cur: !!s.cur557, ok: Number.isFinite(s.cash) }; }, snap);
        check(r && r.errs.length === 0 && r.ok && B.errors.length === 0, '7. прежняя сборка открывает сохранение с s.cur557 — без ошибок', [r, B.errors]);
      }
      check(A.errors.length === 0, '3. без ошибок страницы', A.errors);
      await A.ctx.close(); await B.ctx.close();
    }
    if (want(6)) {
      const P = await page(browser, { on: true, base: BASE, country: 'pl' });
      const f = await nextJan(P.pg);
      const r = await ev(P.pg, f => {
        const R = fx294('pl', f.ey);
        window.__cur557Force = { cc: 'pl', k: 'euro', R, ey: f.ey, em: 0, ay: f.ay, am: f.am };
        const before = conv557('Зарплата 51\u00a0600 zł');
        s.year = f.ey; s.clock.month = 0;
        const after = conv557('Зарплата 51\u00a0600 zł'), want = Math.round(51600 / R).toLocaleString('ru-RU');
        const sec = (facts391('pl').secs.find(x => x.key === 'cur557') || {}).text;
        return { before, after, want, R, sec, secShown: conv557(sec || '') };
      }, f);
      check(r && r.before === 'Зарплата 51\u00a0600 zł' && r.after === 'Зарплата ' + r.want + ' €\u2060', '6. евро в Польше: до смены злотые, после — в евро по курсу', r);
      check(r && /евро/.test(r.sec || ''), '6. «Жизнь в стране» — строка о евро', r && r.sec);
      check(r && /\d\szł/.test(r.secShown || '') && !/= 1 €/.test(r.secShown || ''), '6. курс «один евро = N zł» экран не пересчитывает в «1 €»', r && r.secShown);
      check(P.errors.length === 0, '6. без ошибок страницы', P.errors);
      await P.ctx.close();
    }

    if (want(9)) {
      const P = await page(browser, { on: true, base: BASE, country: 'ru' });
      await prep(P.pg);
      const r = await ev(P.pg, async () => {
        const tick = () => new Promise(res => setTimeout(res, 40));
        const raw = () => { const out = []; const w = document.createTreeWalker(document.querySelector('#modal'), NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) { const v = n.nodeValue, re = /\d[ \u00a0\u202f]?₽(?!\u2060)/g; let m; while ((m = re.exec(v))) out.push(v.slice(Math.max(0, m.index - 30), m.index + 4)); } return out; };
        const mains = () => [...document.querySelectorAll('#modal .options.main273 > button')].length;
        const o = {};
        if (typeof insMenu529 === 'function') { insMenu529(); await tick(); o.main0 = mains(); }
        window.__cur557Force = { cc: 'ru', k: 'denom', D: 1000, ey: s.year - 1, em: 0, ay: s.year - 2, am: 0 };
        render(); await tick();
        financeMenu(); await tick(); o.fin = raw();
        if (typeof insMenu529 === 'function') { insMenu529(); await tick(); o.main1 = mains(); }
        const div = document.createElement('div'); div.title = 'Цена 12 000 ₽'; document.querySelector('#modal').append(div); await tick(); o.title = div.title;
        o.cost = cost382(conv557('Оплатить · 12\u00a0345\u00a0678 ₽'), '').one; o.cost0 = cost382('Оплатить · 12\u00a0345\u00a0678 ₽', '').one;
        manualLimitsMenu40(); await tick();
        const el = document.querySelector('#modal input[id^="limit40-"]');
        if (el) {
          const D = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
          D.set.call(el, '');
          o.inEmpty = el.value;
          el.value = '7000'; o.inShown = D.get.call(el); o.inRead = el.value;
          D.set.call(el, '5'); o.inTyped = el.value;
        }
        const box = document.createElement('div'); box.innerHTML = currencyConverter86(); document.body.append(box);
        const ins = box.querySelectorAll('input'), sel = box.querySelectorAll('select');
        sel[0].value = 'ru'; sel[1].value = 'de'; ins[0].value = '1'; updateCurrency86(ins[0], 0);
        o.conv = Number(String(ins[1].value).replace(',', '.')); o.convWant = 1000 * fxRate86('ru', 'de'); box.remove();
        const cv = document.createElement('canvas').getContext('2d'); o.card = lines309(cv, 'Итого 12 000 ₽', '20px serif', 2000, 3);
        o.rnd = 0;
        return o;
      });
      check(r && Array.isArray(r.fin) && r.fin.length === 0, '9. «Финансы» — все суммы в рублях пересчитаны (и дописанные после отрисовки)', r && r.fin);
      check(r && (r.main0 == null || r.main1 === r.main0), '9. главные кнопки карточки 273 с суммой в подписи — на месте после смены', r && [r.main0, r.main1]);
      check(r && /^Цена 12 ₽\u2060$/.test(r.title || ''), '9. подсказка title — в новых деньгах', r && r.title);
      check(r && r.cost0 === 12345678 && Math.abs(r.cost - r.cost0) <= 1000, '9. cost382 читает прежние суммы и с пересчитанного экрана', r && [r.cost, r.cost0]);
      check(r && r.inEmpty === '' && r.inShown === '7' && r.inRead === '7000' && r.inTyped === '5000', '9. поле суммы: на экране новые деньги, код читает прежние единицы', r);
      check(r && Math.abs(r.conv - r.convWant) <= Math.max(1e-6, r.convWant * 1e-3), '9. конвертер валют — по деньгам на экране', r && [r.conv, r.convWant]);
      check(r && Array.isArray(r.card) && r.card.join('') === 'Итого 12 ₽\u2060', '9. карточка-картинка 309 — в новых деньгах', r && r.card);
      check(P.errors.length === 0, '9. без ошибок страницы', P.errors);
      await P.ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
