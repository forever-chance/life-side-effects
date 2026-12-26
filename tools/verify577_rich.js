// Проверки сборки 577 «Богатая старость» (fixes577-data.js, fixes577.js).
//   node tools/verify577_rich.js            — с индексом цен 294
//   INF=off node tools/verify577_rich.js    — без индекса
//   BASE=1 — index.html без файлов 577: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», CHANGES, CLAUDE.md, без Math.random в коде.
//  1. Образ жизни 282: запас меньше нужного — как без 577; больше — доля растёт к 1 (при top × нужного свободные деньги
//     уходят целиком), приписка к строке; «Скромно» и «Экономить максимально» — тоже; цель «Накопить» 314 добавляет к
//     нужному запасу.
//  2. Сверх top × нужного — строка «Сверх обычного — из накоплений»: списание = строке, со счёта не ниже запаса,
//     вложения не продаются; взрослым детям с пустым кошельком — «Помощь детям · Имя» им в кошелёк по курсу;
//     запись один раз; с 67 лет строки нет (тратит 378); под стражей — нет.
//  3. Прогноз 27514 = факт 12 месяцев у богатого героя (с детьми, с вложениями 378, через день рождения);
//     monthlyBudget видит строку.
//  4. Бедный герой (запаса меньше нужного) с флагом — s 12 мес. побайтово как без файлов 577; без флага у богатого —
//     тоже; с флагом — без NaN и ошибок; продолжение 274 снимает s.fix577.
//  5. (проверка 577) Прогноз = факт 12 месяцев: автопополнение 378 и вклад 455 со сроком в окне; через уровень «два
//     нужных» (день рождения 59 → 60: нужный запас вырос — строка «Сверх обычного» кончается); через 67 лет (378).
//  6. (проверка 577) Прогноз = факт 12 месяцев со всеми флагами window.__…On вместе (как 565 раздел 2), de и ar.
//  7. (проверка 577) Валюта: ребёнку в другой стране — по курсу; переезд между расчётом и списанием — в валюту новой
//     страны. Функции 577 не пишут в s и не тратят Math.random; строка в «Что изменилось» 351 подписана.
//  8. (проверка 577) Продолжение 274 за взрослую дочь: s.fix577 новой жизни снят, полгода без NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes577(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const FLAGS = ['__invest378On', '__money455On'];

async function page(browser, { country = 'de', seed = 577, gender = 'f', on = true, index = INDEX, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix577On = 1; }, [on, FLAGS]);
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    try { if (typeof flushSave264 === 'function') flushSave264(); } catch (e) {}
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Взрослый герой с работой; случайные траты 277.1 и удары 334 — выключены, чтобы прогноз = факт проверялся честно.
    window.__adult = (a = 40, sal = 3) => { const d = a - s.age; s.age = a; s.birthYear -= d; for (const p of s.people) if (p.alive) p.age += d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} if (sal) { s.job = generateJob(); s.job.salary = Math.round(c().wage * sal); try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); } s.cash = c().cost * 3; };
    window.__E = () => c().cost / 12;
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' → ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__ls = () => { const L = at27514(1, () => lines27514()); const l = L.out.find(x => x.id === 'lifestyle'); return l ? { v: l.v, note: l.note } : { v: 0, note: '' }; };
    window.__lines = id => at27514(1, () => lines27514()).out.filter(x => String(x.id).startsWith(id));
    window.__kid = (age = 30, cash = 0) => {
      const p = person('Ребенок'); p.age = age; p.alive = true; p.country = s.country; p.city18 = residenceCity(); p.privateCash = cash; s.people.push(p); return p.id;
    };
  });
  return { pg, ctx, errors };
}
const diff577 = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
const INF_OFF = process.env.INF === 'off';
const V538 = require('./verify538_forecast.js');
const SAME = (r, tol = .002) => !!(r && Array.isArray(r.F) && Array.isArray(r.fact) && r.F.length && r.F.length === r.fact.length && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * tol)));
const REAL = html => html.replace('</head>', '<script>addEventListener(\'DOMContentLoaded\',()=>{window.__save0=save;window.__flush0=flushSave264;});</script></head>');

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes577-data.js'), j = order.indexOf('fixes577.js'), f62 = order.indexOf('fixes562.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f62 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes577-data.js и fixes577.js — после fixes562.js, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw.trim());
    check(BASE || ['fixes577.js', 'fixes577-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 450), '0. кэш life-offline-317.450 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 577 && +b414[3] === cache, '0. build414 — сборка 577 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['577','Богатая старость',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 577');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes577-data\.js'/.test(D('tools/text_audit.py')), '0. fixes577-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes577:\s*(57[7-9]|5[8-9]\d|[6-9]\d\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes577');
    const src = BASE ? '' : ['fixes577.js', 'fixes577-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-577.txt')) && /577/.test(D('CLAUDE.md').split('\n## ')[0]), '0. CHANGES-577.txt и верхняя строка CLAUDE.md');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 577' : 'код: файлы 577') + (INF_OFF ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5771 });
      const r = await ev(pg, () => {
        __adult(45); __month(); __month();
        const E = __E(), keep = typeof keepE577 === 'function' ? keepE577() : 0, out = { keepM: keep / E, fn: typeof full577 === 'function' };
        const st = s.lifestyle282;
        const at = (m, lv) => { s.cash = m * E; st.share = null; if (lv) st.level = lv; const l = __ls(); return { v: l.v, note: l.note, f: typeof full577 === 'function' ? full577() : 0 }; };
        out.low = at(10, 'usual'); out.mid = at(keep / E * 1.5); out.top = at(keep / E * 2.5);
        // Без 577 — то же, что «запас меньше нужного» (доля не меняется от суммы на счёте).
        const keepFn = window.full577; window.full577 = () => 0;
        out.topNo = at(keep / E * 2.5); window.full577 = keepFn;
        out.mod = at(keep / E * 2.5, 'modest'); out.modLow = at(10, 'modest');
        st.level = 'usual';
        // Цель «Накопить» 314 добавляет к нужному запасу.
        let gk = null;
        try { const g = goals296(), T = s.clock.ticks; g.list.push({ id: 'g577', key: 'save:m12', kind: 'save', ctx: { what: 'm12', name: 'Запас', amt: 12 * E, cc: s.country, ik: 'p', p0: priceIdx314(s.country, 'p') }, t: T, until: T + 24, snap: {}, status: 'active' }); gk = keepE577(); g.list.pop(); } catch (e) { gk = 'ERR ' + e.message; }
        out.goal = gk == null ? null : { before: keep, after: gk };
        // Мерка заработка: у кого свой заработок больше incK корзин — нужный запас больше; у обычного — как в таблице.
        { const Wm = c().wage / 12; out.sc = { k0: keepE577(0), k2: keepE577(1.2 * Wm), k9: keepE577(4.5 * Wm) }; }
        return out;
      });
      await ctx.close();
      check(!BASE && r && r.fn && r.keepM > 30 && r.keepM < 120, '1. нужный запас в 45 лет — десятки месяцев корзины (keepE577)', r);
      check(!BASE && r && r.low && r.low.f === 0, '1. запас меньше нужного — доля образа жизни прежняя (full577 = 0)', r && r.low);
      check(!BASE && r && r.mid && r.mid.f > .3 && r.mid.f < .7, '1. запас 1,5 × нужного — откладываете меньше (full577 ≈ 0,5)', r && r.mid);
      check(!BASE && r && r.top && r.top.f === 1 && r.top.v > r.topNo.v * 1.15 && /запаса хватает/.test(r.top.note), '1. запас 2,5 × нужного — свободные деньги на жизнь целиком, приписка к строке', r && [r.top, r.topNo]);
      check(!BASE && r && r.mod && r.modLow && r.mod.v > r.modLow.v * 1.5, '1. «Скромно» — тоже: большой запас — тратится больше', r && [r.mod, r.modLow]);
      check(!BASE && r && r.goal && r.goal.after > r.goal.before, '1. цель «Накопить» 314 — нужный запас больше', r && r.goal);
      check(!BASE && r && r.sc && Math.abs(r.sc.k2 - r.sc.k0) < 1 && r.sc.k9 > r.sc.k0 * 2.5, '1. заработок 1,2 средней зарплаты — нужный запас по таблице, 4,5 средней — втрое больше', r && r.sc);
      check(!errors.length, '1. без ошибок страницы', errors);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5772 });
      const r = await ev(pg, () => {
        __adult(45); __month(); __month();
        const E = __E(), out = {};
        const kid = __kid(24, 0), kid2 = __kid(26, 1e9);
        // Первый расчёт заводит новым людям кошельки семьи (family27) — свои суммы ставим после него.
        try { at27514(1, () => lines27514()); } catch (e) {}
        s.people.find(x => x.id === kid).privateCash = 0; s.people.find(x => x.id === kid2).privateCash = 1e9;
        s.cash = 600 * E;
        const L = __lines('spend577'), K = __lines('kid577');
        out.self = L[0] ? L[0].v : 0; out.kid = K.map(x => [x.id, x.v, x.label]);
        out.plan = typeof plan577 === 'function' ? plan577() : null;
        const p = s.people.find(x => x.id === kid), w0 = p.privateCash, c0 = s.cash, l0 = s.log.length;
        // Месяц: из-за прочих строк счёт меняется и сам — сравниваем прирост кошелька ребёнка и сумму трат 577.
        const tot0 = s.fix577?.tot || 0;
        __month();
        out.spent = (s.fix577?.tot || 0) - tot0;
        // Кошелёк ребёнка в месяце меняется и сам (wallet308) — долю 577 проверяем прямым вызовом месяца 577.
        { const P2 = plan577(), k2 = P2.kids.find(x => x.p.id === kid); const w1 = p.privateCash; s.fix577.paidT = -1; month577(); out.kidGot = p.privateCash - w1; out.kidPlan = k2 ? k2.v : 0; }
        out.recs = s.log.slice(0, s.log.length - l0).map(e => e.title).filter(t => /пошире|Помогаете/.test(t));
        out.rich = !K.some(x => x.id === 'kid577:' + kid2);
        // Со счёта — не ниже запаса reserve: на счёте мало, всё во вкладе 455 — строка не больше остатка сверх запаса.
        s.cash = 13 * E; out.lowCash = (__lines('spend577')[0] || { v: 0 }).v; out.lowLimit = Math.max(0, s.cash - cfg577.reserve * E);
        // С 67 лет — нет (тратит 378), под стражей — нет.
        s.cash = 600 * E; const a0 = s.age; s.age = 70; out.old = __lines('spend577').length; out.old378 = __lines('spend378').length; s.age = a0;
        const keepAway = window.heroAway416; window.heroAway416 = () => ({ why: 'jail' }); out.jail = __lines('spend577').length; window.heroAway416 = keepAway;
        // Второй раз записи нет.
        const l1 = s.log.length; __month(); out.recs2 = s.log.slice(0, s.log.length - l1).map(e => e.title).filter(t => /пошире|Помогаете/.test(t));
        return out;
      });
      await ctx.close();
      check(!BASE && r && r.self > 0 && r.kid.length === 1, '2. сверх 2 × нужного — строка «Сверх обычного» и «Помощь детям» только ребёнку с пустым кошельком', r);
      check(!BASE && r && r.plan && Math.abs(r.spent - r.plan.v) < 1 && r.rich, '2. списано за месяц = сумме плана', r && [r.spent, r.plan && r.plan.v]);
      check(!BASE && r && r.kidGot > 0 && Math.abs(r.kidGot - r.kidPlan) < 1, '2. ребёнок получил свою долю в кошелёк (та же страна — без курса)', r && [r.kidGot, r.kidPlan]);
      check(!BASE && r && r.recs.length === 2 && r.recs2.length === 0, '2. записи «Можно жить пошире» и «Помогаете деньгами» — один раз', r && [r.recs, r.recs2]);
      check(!BASE && r && r.lowCash <= r.lowLimit + 1, '2. со счёта — не ниже запаса reserve', r && [r.lowCash, r.lowLimit]);
      check(!BASE && r && r.old === 0 && r.jail === 0, '2. с 67 лет и под стражей — строки нет', r && [r.old, r.old378, r.jail]);
      check(!errors.length, '2. без ошибок страницы', errors);
    }
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5773 });
      const r = await ev(pg, () => {
        __adult(50); __month(); __month();
        const E = __E();
        __kid(27, 0);
        s.cash = 500 * E;
        try { put378('fund', 60 * E); } catch (e) {}
        // День рождения — в окне прогноза.
        s.birthMonth = (s.clock.month + 4) % 12;
        const mb = monthlyBudget(), line = (__lines('spend577')[0] || { v: 0 }).v + __lines('kid577').reduce((n, x) => n + x.v, 0);
        const F = forecast27514(12), fact = [];
        for (let k = 0; k < 12; k++) { __month(); fact.push(s.cash); }
        return { mb: mb && mb.fix577, line, F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), E, spent: s.fix577?.tot || 0, bad: __bad() };
      });
      await ctx.close();
      const ok = r && r.F && r.F.length === 12 && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(2, r.E * .001));
      check(!BASE && r && r.spent > 0, '3. богатый герой 50 лет: траты 577 идут', r && r.spent);
      check(ok, '3. прогноз 27514 = факт 12 месяцев (с детьми, вложениями 378, днём рождения)', r && [r.F, r.fact]);
      check(!BASE && r && r.mb && Math.abs(r.mb - r.line) < 1, '3. monthlyBudget видит строку 577', r && [r.mb, r.line]);
      check(r && !(r.bad || []).length && !errors.length, '3. без NaN и ошибок', r && [r.bad, errors]);
    }
    if (want(4)) {
      const run = async (index, on, rich) => {
        const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 5774, index, on });
        const r = await ev(pg, rich => { __adult(35, rich ? 3 : 1); s.cash = (rich ? 400 : 2) * __E(); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad(), sp: s.fix577?.tot || 0 }; }, rich);
        await ctx.close();
        return { ...r, errors };
      };
      const X = await run(INDEXB, false, false), Y = await run(INDEX, true, false);
      check(X.snap && X.snap === Y.snap, '4. бедный герой (запаса меньше нужного) с флагом — s побайтово как без файлов 577 (12 мес.)', X.snap && Y.snap ? [diff577(X.snap, Y.snap), X.errors, Y.errors] : [X.error, Y.error]);
      const A = await run(INDEXB, false, true), B = await run(INDEX, false, true), C = await run(INDEX, true, true);
      check(A.snap && A.snap === B.snap, '4. без флага — s побайтово как без файлов 577 (богатый, 12 мес.)', A.snap && B.snap ? diff577(A.snap, B.snap) : [A.error, B.error]);
      check(!BASE && C.sp > 0 && !C.bad?.length && !C.errors.length && !C.error, '4. с флагом — траты идут, без NaN и ошибок', [C.sp, C.bad, C.errors, C.error]);
      // Продолжение 274 снимает s.fix577.
      const src = D('fixes577.js');
      check(BASE || /delete F\.fix577/.test(src), '4. продолжение 274 снимает s.fix577');
    }
    if (want(5)) {
      // а) автопополнение 378 и вклад 455, который закрывается на третьем месяце окна; ребёнок; день рождения в окне.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5775 });
        const r = await ev(pg, () => {
          __adult(50); __month(); __month();
          const E = __E();
          __kid(27, 0);
          try { at27514(1, () => lines27514()); } catch (e) {}
          s.cash = 520 * E;
          const put = put378('fund', 60 * E), auto = setAuto378('fund', 2 * E), dep = depOpen455(30 * E, 12);
          const d = s.money455 && s.money455.dep && s.money455.dep[0];
          if (d) { d.t0 = s.clock.ticks - 9; d.t1 = s.clock.ticks + 3; }
          s.birthMonth = (s.clock.month + 5) % 12; __close();
          const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], sp = [];
          for (let k = 0; k < 12; k++) { const t0 = s.fix577?.tot || 0; __month(); fact.push(Math.round(s.cash)); sp.push(Math.round((s.fix577?.tot || 0) - t0)); }
          return { put, auto, dep, F, fact, sp, depLeft: (s.money455?.dep || []).length, E, bad: __bad() };
        });
        await ctx.close();
        check(!BASE && r && r.put && r.auto && r.dep && r.depLeft === 0 && r.sp && r.sp.some(v => v > 0), '5а. вложения, автопополнение и вклад заведены, вклад закрылся, траты 577 идут', r && [r.put, r.auto, r.dep, r.depLeft, r.sp]);
        check(SAME(r), '5а. прогноз = факт 12 месяцев: автопополнение 378, вклад 455 со сроком в окне, ребёнок, день рождения', r && [r.F, r.fact, r.sp]);
        check(r && !(r.bad || []).length && !errors.length, '5а. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
      }
      // б) через уровень «два нужных»: в 59 запас чуть выше двух нужных, в 60 нужный вырос — строка кончается.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5776 });
        const r = await ev(pg, () => {
          __adult(59, 4.5); __month(); __month();
          const E = __E(), k59 = keepE577();
          s.age = 60; const k60 = keepE577(); s.age = 59;
          s.cash = k59 + k60;
          s.birthMonth = (s.clock.month + 3) % 12; __close();
          const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], sp = [], ages = [];
          for (let k = 0; k < 12; k++) { const t0 = s.fix577?.tot || 0; __month(); fact.push(Math.round(s.cash)); sp.push(Math.round((s.fix577?.tot || 0) - t0)); ages.push(s.age); }
          return { k59: k59 / E, k60: k60 / E, F, fact, sp, ages, bad: __bad() };
        });
        await ctx.close();
        const before = r && r.sp ? r.sp.filter((v, i) => r.ages[i] === 59) : [], after = r && r.sp ? r.sp.filter((v, i) => r.ages[i] === 60).slice(1, 4) : [];
        check(!BASE && before.some(v => v > 0) && after.length && after.every(v => v === 0), '5б. до 60 лет траты сверх двух нужных идут, в первые месяцы после — нет (нужный запас вырос)', r && [r.k59, r.k60, r.sp, r.ages]);
        check(SAME(r), '5б. прогноз = факт через уровень «два нужных»', r && [r.F, r.fact]);
        check(r && !(r.bad || []).length && !errors.length, '5б. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
      }
      // в) через 67 лет: до дня рождения тратит 577, после — «Траты из накоплений» 378.
      {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5777 });
        const r = await ev(pg, () => {
          __adult(66, 1.2); __month(); __month();
          const E = __E();
          s.cash = 420 * E; s.birthMonth = (s.clock.month + 3) % 12; __close();
          const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], sp = [], s378 = [], ages = [];
          for (let k = 0; k < 12; k++) { const t0 = s.fix577?.tot || 0; const L = __lines('spend378'); s378.push(L.length ? Math.round(L[0].v) : 0); __month(); fact.push(Math.round(s.cash)); sp.push(Math.round((s.fix577?.tot || 0) - t0)); ages.push(s.age); }
          return { F, fact, sp, s378, ages, bad: __bad() };
        });
        await ctx.close();
        const i67 = r && r.ages ? r.ages.indexOf(67) : -1;
        check(!BASE && i67 > 0 && r.sp.slice(0, i67).some(v => v > 0) && r.sp.slice(i67 + 1).every(v => v === 0), '5в. до 67 лет — траты 577, после — нет', r && [r.sp, r.s378, r.ages]);
        check(SAME(r), '5в. прогноз = факт через 67 лет (378 включается)', r && [r.F, r.fact]);
        check(r && !(r.bad || []).length && !errors.length, '5в. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
      }
    }
    if (want(6)) {
      const ALL = [...new Set([...V538.ALL, '__fix577On'])].filter(f => !(process.env.NO577 && f === '__fix577On'));
      for (const cc of (process.env.CCS || 'de,ar').split(',')) {
        const { pg, ctx, errors } = await V538.page(browser, { seed: 5778, country: cc, index: INDEX, flags: ALL, on: true });
        await ev(pg, V538.SCEN);
        const r = await ev(pg, () => {
          __adult({ age: 52, salary: 3, cashK: 6 });
          __partner();
          const kid = __person('Ребенок', 60, 27, 'f'); if (kid.bio27 && Array.isArray(kid.bio27.parents)) kid.bio27.parents = ['player']; kid.parentId = 'player';
          try { at27514(1, () => lines27514()); } catch (e) {}
          kid.privateCash = 0;
          const E = c().cost / 12;
          s.cash = 600 * E;
          try { put378('fund', 60 * E); setAuto378('fund', 2 * E); } catch (e) {}
          try { depOpen455(30 * E, 12); const d = s.money455.dep[0]; d.t0 = s.clock.ticks - 9; d.t1 = s.clock.ticks + 4; } catch (e) {}
          s.birthMonth = (s.clock.month + 6) % 12;
          if ($('#modal').open) closeModal(); s.pending = [];
          const R = Math.random; Math.random = seeded269(7);
          let F, fact = [], sp = 0;
          try { F = __fc(12).F; const t0 = s.fix577?.tot || 0; for (let k = 0; k < 12; k++) { __month(); fact.push(Math.round(s.cash)); } sp = (s.fix577?.tot || 0) - t0; } finally { Math.random = R; }
          return { F, fact, sp: Math.round(sp), bad: __bad(), dead: s.dead };
        });
        await ctx.close();
        check(!BASE && r && r.sp > 0, '6. ' + cc + ': со всеми флагами траты 577 идут', r && (r.error || r.sp));
        check(SAME(r), '6. ' + cc + ': прогноз = факт 12 месяцев со всеми флагами вместе', r && [r.F, r.fact]);
        check(r && !r.error && !(r.bad || []).length && !errors.length && !r.dead, '6. ' + cc + ': без NaN и ошибок', r && [r.error, r.bad, errors.slice(0, 3)]);
      }
    }
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5779 });
      const r = await ev(pg, () => {
        __adult(45); __month(); __month();
        const E = __E(), out = {};
        const kid = __kid(30, 0);
        try { at27514(1, () => lines27514()); } catch (e) {}
        const p = s.people.find(x => x.id === kid); p.country = 'pl'; p.cc548 = 'pl'; p.city18 = cities.pl[0]; p.privateCash = 0;
        s.cash = 600 * E;
        // Функции 577 не пишут в s и не тратят Math.random.
        { const A = SNAP(), R = Math.random; let n = 0; Math.random = function () { n++; return R(); };
          try { keepE577(); full577(); wealth577(); plan577(); month282(lifestyleBase282.lines27514()); } finally { Math.random = R; }
          const B = SNAP(); out.pure = B === A; out.rnd = n; if (!out.pure) out.d = window.__diff ? __diff(A, B) : 'diff'; }
        // Строки, monthlyBudget и прогноз с флагом и без — пишут в s одно и то же.
        { const R = Math.random; let n = 0; const run = on => { window.__fix577On = on; const A = SNAP(); Math.random = function () { n++; return R(); };
            try { __lines('spend577'); monthlyBudget(); forecast27514(6); } finally { Math.random = R; window.__fix577On = 1; } return [A, SNAP()]; };
          const keep = SNAP(); const [a0, a1] = run(0); const [b0, b1] = run(1);
          out.same = a0 === keep && b0 === a1 && b1 === a1; out.rnd2 = n; }
        // Ребёнку в Польше — по курсу.
        const P = plan577(), k = P.kids.find(x => x.p.id === kid);
        out.kidPlan = k ? k.v : 0; out.fx = fxRate86('de', 'pl');
        const w0 = p.privateCash; s.fix577 = s.fix577 || { v: 577, said: 1, kids: {}, paidT: -1, tot: 0, kidTot: 0 }; s.fix577.paidT = -1;
        month577(P, 'de'); out.kidGot = p.privateCash - w0;
        // Переезд между расчётом и списанием: суммы — в валюту новой страны.
        s.fix577.paidT = -1; const P2 = plan577(), fx = fxRate86('de', 'pl');
        s.country = 'pl'; s.cash = s.cash * fx; const c0 = s.cash;
        month577(P2, 'de'); out.moved = c0 - s.cash; out.want = P2.v * fx;
        s.country = 'de';
        // «Что изменилось» 351: подпись файла 577.
        out.label = typeof label351 === 'function' ? label351('fixes577') : null;
        return out;
      });
      await ctx.close();
      check(!BASE && r && r.pure && r.rnd === 0, '7. функции 577 (нужный запас, запас, план, доля 282) не пишут в s и не тратят Math.random', r && [r.pure, r.rnd, r.d]);
      check(!BASE && r && r.same, '7. строки, monthlyBudget и прогноз с 577 пишут в s то же, что без 577 (второй вызов ничего не меняет)', r && [r.same, r.rnd2]);
      check(!BASE && r && r.kidPlan > 0 && Math.abs(r.kidGot - r.kidPlan * r.fx) < 1, '7. ребёнку в другой стране — по курсу его страны', r);
      check(!BASE && r && r.want > 0 && Math.abs(r.moved - r.want) < 1, '7. переезд между расчётом и списанием — суммы в валюту новой страны', r && [r.moved, r.want]);
      check(!BASE && r && r.label && r.label !== 'Прочее', '7. «Что изменилось» 351: траты 577 подписаны', r && r.label);
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
    }
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5780, index: REAL(INDEX) });
      const r = await ev(pg, () => {
        __adult(55); __month(); __month();
        const E = __E();
        const kid = __kid(24, 0); const p = s.people.find(x => x.id === kid); p.gender = 'f'; p.bio27 = p.bio27 || {}; p.bio27.parents = ['player']; p.parentId = 'player';
        s.cash = 600 * E; for (let k = 0; k < 3; k++) __month();
        const had = !!s.fix577;
        window.save = __save0; window.flushSave264 = __flush0;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        save(); flushSave264(); render();
        let ok; try { ok = continueAs274(kid); } catch (e) { ok = 'E ' + e.message; }
        if ($('#modal').open) closeModal();
        window.save = function () { return true; }; window.flushSave264 = function () {};
        const left = !!s.fix577;
        s.clock.running = false; for (let k = 0; k < 6; k++) __month();
        return { had, ok, left, age: s.age, bad: __bad(), dead: s.dead };
      });
      await ctx.close();
      check(!BASE && r && r.had && r.ok === true && r.left === false, '8. продолжение 274: s.fix577 новой жизни снят', r);
      check(r && !(r.bad || []).length && !r.dead && !errors.length, '8. полгода новой жизни без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
