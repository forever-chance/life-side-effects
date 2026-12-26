// Проверки сборки 509 «Альбом» (album509-data.js, album509.js).
//   node tools/verify509_album.js            — с индексом цен 294
//   INF=off node tools/verify509_album.js    — без индекса
//   BASE=1 — index.html без файлов 509: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, order_check, text_audit, без Math.random и верхних let/var.
//  1. Под webdriver без window.__album509On — s побайтово как без файлов (музыкант, 24 мес.).
//  2. Кто может; работа над синглом — часы недели, месяцы дома; запись; выход; лейбл; отзывы.
//  3. Прослушивания: строка «Финансов», прогноз = факт 6 мес. (строка и остаток), monthlyBudget.
//  4. Концерт со своими песнями: числа на кнопке = исход, пауза полгода. Известность 443 — часть album509.
//  5. Окно и отрисовка не пишут в s.
//  6. По проверке: прослушивания умершего — наследнику строками 341; убыток концерта у героя до 18 — не с его счёта.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const NUM = 509, CACHE = '317.379', FLAG = '__album509On';
const FILES = ['album509-data.js', 'album509.js'];
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="album509(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 509, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, f]) => { if (on) window[f] = 1; }, [on, FLAG]);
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
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__new = h => { const i = h ? s.log.indexOf(h) : -1; return i >= 0 ? s.log.slice(0, i) : s.log.slice(); };
    window.__opts = () => [...document.querySelectorAll('#modal button')].map(b => ({ t: b.textContent.trim(), d: b.disabled || b.getAttribute('aria-disabled') === 'true' }));
    window.__adult = () => { s.age = 26; s.birthYear = s.year - 26; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; s.job = null; try { thought277.auto.base = 0; } catch (e) {} s.hobbies = s.hobbies || {}; s.hobbies.music = { interest: 80, sessions: 14 }; };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без album509*' : 'код: album509*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('album509-data.js'), j = order.indexOf('album509.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('fixes516.js') && j > order.indexOf('plans519.js') && ORD.tail(order, j, f), '0. album509*.js — после файлов 519 и 516, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || FILES.every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), CACHE) && V.dv(INDEX0, CACHE), '0. кэш не меньше ' + CACHE + ', ?v director277-data.js — тоже');
      check(BASE || /build414=\{name:'5\d\d'/.test(D('launch414-data.js')) && /\['509','Альбом'/.test(D('ui453-data.js')), '0. build414 и строка «Что нового» 509');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'album509-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'album509-data\.js'/.test(ta), '0. text_audit: album509-data.js в LIVE_DATA и MARKUP_FILES');
      const code = BASE ? '' : D('album509.js');
      check(BASE || !/Math\.random\s*\(/.test(code.replace(/\/\/.*$/gm, '')) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
      check(BASE || /album509/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-509.txt')), '0. CLAUDE.md и CHANGES-509.txt');
    }
    if (want(1)) {
      const run = async base => {
        const X = await page(browser, { on: false, base });
        const r = await ev(X.pg, () => { __adult(); s.cash = c().cost * 5; for (let i = 0; i < 24; i++) __month(); return SNAP(); });
        await X.ctx.close(); return r;
      };
      const a = await run(true), b = await run(false);
      check(typeof a === 'string' && a === b, '1. без флага s побайтово как без файлов (24 мес.)', typeof a === 'string' && typeof b === 'string' ? 'разница' : [a, b]);
    }
    if (want(2) || want(3) || want(4) || want(5) || want(6)) {
      const X = await page(browser, {}); const pg = X.pg;
      await ev(pg, () => { __adult(); s.cash = c().cost * 10; });
      if (want(2)) {
        const r = await ev(pg, () => {
          const out = {};
          const keepH = s.hobbies.music; s.hobbies.music = { sessions: 1, interest: 10 };
          out.whyNo = why509();
          s.hobbies.music = keepH; out.whyYes = why509();
          const item = actionCatalog24().find(x => x.id === 'album509'); out.item = !!item && item.reason === '';
          out.ok = startAlbum509('single', 8); if ($('#modal').open) closeModal();
          out.cur = JSON.parse(JSON.stringify(s.album509.cur));
          out.week = week276().lines.some(l => l.key === 'album509' && l.hours === 8);
          out.sched = schedule23().album509;
          const h = s.log[0]; __month();
          out.st = s.album509.cur.st; out.q = s.album509.cur.q;
          out.recs = __new(h).map(e => e.title);
          return out;
        });
        check(r.whyNo && r.whyNo.length > 10 && r.whyYes === '' && r.item, '2. кто может: без музыки — причина, с занятиями — можно; пункт «Найти действие»', r);
        check(r.ok && r.cur.kind === 'single' && r.cur.title && r.week && r.sched === 8, '2. сингл начат: строка недели 276 и часы в schedule23', r);
        check(r.st === 'ready' && r.q > 10, '2. за месяц при 8 ч — песни готовы, качество посчитано', r);
        const w = await ev(pg, () => {
          const c = s.album509.cur, q0 = c.q, cash0 = s.cash, cost = studioCost509(c);
          const ok = record509('studio'); if ($('#modal').open) closeModal();
          const out = { ok, dq: c.q - q0, paid: Math.round(cash0 - s.cash), cost, st: c.st };
          const p = labOdds509(c), key = '509|lab|' + c.id + '|' + s.clock.ticks, roll = h2752(key);
          out.p = p; out.lab = roll < p;
          const o = (() => { albumMenu509(); const L = __opts(); closeModal(); return L; })();
          out.labBtn = o.some(x => /^Отправить на лейбл/i.test(x.t));
          label509(roll < p); if ($('#modal').open) closeModal();
          if (s.album509.cur) { release509('self', 0); }
          if ($('#modal').open) closeModal();
          const r = s.album509.rel[0]; out.rel = r ? { how: r.how, A: r.A, total: r.total, t0: r.t0, m: r.m } : null;
          out.repMusic = s.reputation262?.music?.value;
          return out;
        });
        check(w.ok && w.dq === 12 && w.paid === w.cost && w.st === 'rec', '2. запись в студии: деньги = кнопка, звук чище', w);
        check(w.labBtn && w.rel && w.rel.total > 0 && w.rel.t0 > 0 && w.rel.how === (w.lab ? 'label' : 'self'), '2. выход: лейбл по броску на кнопке (взял — лейбл, нет — сами), отрезок прослушиваний', w);
        check(w.repMusic > 1, '2. репутация «музыка» выросла', w);
        const rv = await ev(pg, () => { const h = s.log[0]; for (let i = 0; i < 3; i++) __month(); const r = s.album509.rel[0]; return { done: !!r.rev.done, n: r.rev.n, recs: s.log.slice(0, 40).filter(e => /^Отзыв/.test(e.title)).map(e => e.title) }; });
        check(rv.done && rv.n >= 1 && rv.recs.length >= 1, '2. отзывы 313 через 1–2 месяца', rv);
      }
      if (want(3)) {
        const f = await ev(pg, () => {
          __adult(); s.cash = c().cost * 6; s.album509 = null; s.pending = [];
          startAlbum509('single', 8); if ($('#modal').open) closeModal();
          __month(); record509('home'); release509('self', 0); if ($('#modal').open) closeModal();
          s.birthMonth = (s.clock.month + 4) % 12;
          const calm = () => { const r = Math.random; Math.random = () => .1 + .89 * r(); return () => { Math.random = r; }; };
          const line = at27514(1, () => lines27514()).inc.find(x => /^album509:/.test(x.id));
          const mb = monthlyBudget();
          const F = forecast27514(6), fl = [];
          for (let k = 1; k <= 6; k++) fl.push(at27514(k, () => relAt509(s.clock.ticks).reduce((n, r) => n + r.v, 0)));
          const fact = [], cash = [], u = calm();
          try { for (let k = 0; k < 6; k++) { const c0 = s.cash, inc0 = s.clock.income; __month(); fact.push(relAt509(s.clock.ticks).reduce((n, r) => n + r.v, 0)); cash.push(Math.round(s.cash)); } } finally { u(); }
          return { line: line ? Math.round(line.v) : 0, mbInc: !!mb, fl: fl.map(Math.round), fact: fact.map(Math.round), Fcash: F.map(r => Math.round(r.cash)), cash };
        });
        check(f.line > 0 && f.fl[0] === f.line && f.fl.every((v, i) => Math.abs(v - f.fact[i]) <= 1), '3. «Прослушивания»: строка «Финансов», прогноз = факт 6 мес.', f);
        check(f.Fcash.every((v, i) => Math.abs(v - f.cash[i]) <= 2), '3. прогноз = факт 6 мес.: остаток на счёте', f);
      }
      if (want(4)) {
        const g = await ev(pg, () => {
          s.album509.gigT = -999; const T = s.clock.ticks, calc = gigCalc509(T), cash0 = s.cash;
          albumMenu509(); const btn = __opts().find(x => /^Концерт со своими песнями/i.test(x.t)); closeModal();
          gig509(); if ($('#modal').open) closeModal();
          const got = Math.round(s.cash - cash0), exp = calc.net > 0 ? Math.round(calc.net * (1 - taxRate266())) : calc.net;
          const why = gigWhy509();
          const F = fame443(); return { btn: btn?.t, n: calc.n, got, exp, why, part: F.parts?.album509 || 0 };
        });
        check(g.btn && new RegExp('около ' + g.n).test(g.btn) && Math.abs(g.got - g.exp) <= 1, '4. концерт: на кнопке сколько придёт, деньги = расчёт', g);
        check(/Следующий концерт/.test(g.why || ''), '4. следующий концерт — через полгода', g);
        check(g.part > 0, '4. известность 443: часть album509', g);
        const gb = await ev(pg, () => {
          // 509 по проверке: концерт — не печатный станок. Интерес 20 и 40 без известности — меньше месячной зарплаты за вечер;
          // через три года после выхода — заметно меньше.
          const keep = s.album509.rel, W = c().wage / 12, T = s.clock.ticks, lv = window.fameLv509;
          window.fameLv509 = () => 0;
          const one = A => { s.album509.rel = [{ id: 'g', title: 'Г', A, t: T, q: 50 }]; const g = gigCalc509(T); return g.net / W; };
          const old = A => { s.album509.rel = [{ id: 'g', title: 'Г', A, t: T - 36, q: 50 }]; const g = gigCalc509(T); return g.net / W; };
          const out = { a20: one(20), a40: one(40), a40old: old(40) };
          window.fameLv509 = lv; s.album509.rel = keep;
          return out;
        });
        check(gb.a20 < .6 && gb.a40 < 1 && gb.a40old < gb.a40 * .6, '4. концерт: при интересе 20 и 40 — меньше месячной зарплаты, через три года — меньше', gb);
      }
      if (want(5)) {
        const r = await ev(pg, () => { const a = SNAP(); albumMenu509(); closeModal(); render(); const b = SNAP(); return { same: a === b, d: a === b ? [] : __diff(a, b) }; });
        check(r.same, '5. окно и отрисовка не пишут в s', r.d);
      }
      if (want(6)) {
        // 509 по проверке: прослушивания умершего — наследнику строками 341; убыток концерта у героя до 18 — не со счёта.
        const r = await ev(pg, () => {
          const out = {};
          const O = { country: 'de', clock: { ticks: 100 }, estates58: { cases: [{ person: 'player', heirs: [{ person: 'p1', share: .5 }] }] }, album509: { rel: [{ id: 'al1', title: 'Берег', total: 1200, m: 12, t0: 95, cc: 'de' }, { id: 'al2', title: 'Сквозняк', total: 600, m: 12, t0: 80, cc: 'de' }] } };
          out.rows = heirRows509(O, { id: 'p1' });
          out.none = heirRows509(O, { id: 'p2' }).length;
          window.__div341On = 1;
          const F = {}; heir509(F, O, { id: 'p1' });
          out.F = F.div341 ? { n: F.div341.roy.length, note: F.div341.note } : null;
          const keep = s.div341; s.div341 = F.div341;
          const row = typeof royAt341 === 'function' ? royAt341(101).find(x => /album509:al1/.test(x.id)) : null;
          out.roy = row ? Math.round(row.v) : 0; out.exp = Math.round(50 * fxRate86('de') * (1 - taxRate266()));
          s.div341 = keep;
          // Убыток концерта у героя 16 лет: зал — не из его счёта.
          const keepAge = s.age, keepCash = s.cash, keepG = window.gigCalc509, keepT = s.album509.gigT;
          s.age = 16; s.cash = 0; s.album509.gigT = -999;
          window.gigCalc509 = () => ({ r: s.album509.rel[s.album509.rel.length - 1], n: 10, a: 0, b: 50, fix: 50, net: -50 });
          try { gig509(); } catch (e) { out.err = String(e); }
          if ($('#modal').open) closeModal();
          out.minorCash = s.cash;
          window.gigCalc509 = keepG; s.age = keepAge; s.cash = keepCash; s.album509.gigT = keepT;
          return out;
        });
        check(r.rows.length === 1 && r.rows[0].per === 50 && r.rows[0].from === 101 && r.rows[0].n === 6 && r.none === 0, '6. наследнику — остаток отрезка по доле (кончившийся — нет, не наследник — нет)', r);
        check(r.F && r.F.n === 1 && /Права на песни «Берег»/.test(r.F.note) && Math.abs(r.roy - r.exp) <= 1, '6. строки авторских по наследству 341: та же сумма за вычетом налога', r);
        check(r.minorCash === 0 && !r.err, '6. убыток концерта у героя до 18 — не в минус на его счёте', r);
      }
      check(!X.errors.length, '2–6. без ошибок страницы', X.errors);
      await X.ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
