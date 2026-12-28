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
//  9. (ревью) Одни деньги — один раз: долг, автопополнение, расходы без дохода, просрочка, недоимка.
// 10. (ревью) Очень большой и очень маленький капитал, отрицательный счёт; 67, 75, 85, 95, 101 год.
// 11. (ревью) Нуждаемость 283: вклад 455 — тоже деньги.
// 12. (ревью) Сохранение и загрузка: тот же прогноз, без второго списания.
// 13. (ревью) Траты 378 и долг этого месяца: счёт не уходит в минус.
// 14. (ревью) 577 у резерва несколько месяцев; шаг своего плана.
// 15. (ревью) Мало денег, есть вложения: продажа до платежей. 16. (ревью) Подпись «Остаётся» в «Финансах».
// 17. (577.2) С 67 лет траты 378 раньше автопополнения. 18. (577.2) Платежи по кредитам на 12 месяцев — в запасе.
// 19. (577.3) Помощь детям: себе не больше 70%, детям по нужде до 30%, остаток не тратится. 20. То же из 378 с 67 лет.
// 21. (577.4) Потолок себе, общий выключатель, старые сохранения, тексты.
// 22. (577.4) Потолок по странам: местная корзина и индекс цен, полный эффект настроения и не выше порога. CAPS=1 — таблица.
// 23. (577.4) Сумма трат вычитается из автопополнения ровно один раз; со старым долгом 578 (когда 578 подключена).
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
  // Ошибки обёрток гасятся в console.error — их тоже считаем (так пропала бы переменная в месяце 378).
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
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
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-577.txt')) && /577/.test(D('docs/CLAUDE-full.md').split('\n')[2]), '0. CHANGES-577.txt и третья строка docs/CLAUDE-full.md');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 577' : 'код: файлы 577') + (INF_OFF ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      // (577.4) Образ жизни 282 от запаса не зависит (прибавку 577 убрали); нужный запас — по возрасту, целям и заработку.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5771 });
      const r = await ev(pg, () => {
        __adult(45); __month(); __month();
        const E = __E(), keep = typeof keepE577 === 'function' ? keepE577() : 0, out = { keepM: keep / E, gone: typeof full577 === 'undefined' };
        const st = s.lifestyle282;
        const at = (m, lv) => { s.cash = m * E; st.share = null; if (lv) st.level = lv; const l = __ls(); window.__fix577On = 0; st.share = null; const b = __ls(); window.__fix577On = 1; return { v: l.v, base: b.v, note: l.note }; };
        out.cmp = [at(10, 'usual'), at(keep / E * 1.5), at(keep / E * 2.5), at(600), at(600, 'modest'), at(10, 'modest')];
        st.level = 'usual';
        // Цель «Накопить» 314 добавляет к нужному запасу.
        let gk = null;
        try { const g = goals296(), T = s.clock.ticks; g.list.push({ id: 'g577', key: 'save:m12', kind: 'save', ctx: { what: 'm12', name: 'Запас', amt: 12 * E, cc: s.country, ik: 'p', p0: priceIdx314(s.country, 'p') }, t: T, until: T + 24, snap: {}, status: 'active' }); gk = keepE577(); g.list.pop(); } catch (e) { gk = 'ERR ' + e.message; }
        out.goal = gk == null ? null : { before: keep, after: gk };
        { const Wm = c().wage / 12; out.sc = { k0: keepE577(0), k2: keepE577(1.2 * Wm), k9: keepE577(4.5 * Wm) }; }
        return out;
      });
      await ctx.close();
      check(!BASE && r && r.keepM > 30 && r.keepM < 120, '1. нужный запас в 45 лет — десятки месяцев корзины (keepE577)', r);
      check(!BASE && r && r.gone && r.cmp.every(x => Math.abs(x.v - x.base) < 1 && !/запас/.test(x.note)), '1. образ жизни при любом запасе — тот же, что без 577', r && r.cmp);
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
        out.recs = s.log.slice(0, s.log.length - l0).map(e => e.title).filter(t => /идёт в расходы|Помогаете/.test(t));
        out.rich = !K.some(x => x.id === 'kid577:' + kid2);
        // Со счёта — не ниже запаса reserve: на счёте мало, всё во вкладе 455 — строка не больше остатка сверх запаса.
        s.cash = 13 * E; out.lowCash = (__lines('spend577')[0] || { v: 0 }).v; out.lowLimit = Math.max(0, s.cash - cfg577.reserve * E);
        // С 67 лет — нет (тратит 378), под стражей — нет.
        s.cash = 600 * E; const a0 = s.age; s.age = 70; out.old = __lines('spend577').length; out.old378 = __lines('spend378').length; s.age = a0;
        const keepAway = window.heroAway416; window.heroAway416 = () => ({ why: 'jail' }); out.jail = __lines('spend577').length; window.heroAway416 = keepAway;
        // Второй раз записи нет.
        const l1 = s.log.length; __month(); out.recs2 = s.log.slice(0, s.log.length - l1).map(e => e.title).filter(t => /идёт в расходы|Помогаете/.test(t));
        return out;
      });
      await ctx.close();
      check(!BASE && r && r.self > 0 && r.kid.length === 1, '2. сверх 2 × нужного — строка «Сверх обычного» и «Помощь детям» только ребёнку с пустым кошельком', r);
      check(!BASE && r && r.plan && Math.abs(r.spent - r.plan.v) < 1 && r.rich, '2. списано за месяц = сумме плана', r && [r.spent, r.plan && r.plan.v]);
      check(!BASE && r && r.kidGot > 0 && Math.abs(r.kidGot - r.kidPlan) < 1, '2. ребёнок получил свою долю в кошелёк (та же страна — без курса)', r && [r.kidGot, r.kidPlan]);
      check(!BASE && r && r.recs.length === 2 && r.recs2.length === 0, '2. записи «Часть накопленного идёт в расходы» и «Помогаете деньгами» — один раз', r && [r.recs, r.recs2]);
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
          const at59 = plan577().v; s.age = 60; const at60 = plan577().v; s.age = 59;
          s.birthMonth = (s.clock.month + 3) % 12; __close();
          const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], sp = [], ages = [];
          for (let k = 0; k < 12; k++) { const t0 = s.fix577?.tot || 0; __month(); fact.push(Math.round(s.cash)); sp.push(Math.round((s.fix577?.tot || 0) - t0)); ages.push(s.age); }
          return { k59: k59 / E, k60: k60 / E, F, fact, sp, ages, at59, at60, bad: __bad() };
        });
        await ctx.close();
        // С потолком трат капитал растёт и после 60 снова перерастает уровень — проверяем сам порог на одних деньгах.
        check(!BASE && r && r.at59 > 0 && r.at60 === 0, '5б. одни и те же деньги: в 59 — выше двух нужных запасов (тратим), в 60 нужный вырос (не тратим)', r && [r.k59, r.k60, r.at59, r.at60]);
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
      // Без самостоятельных решений героя (__char382On): сам дал в долг или потратился — прогноз этого не знает, и без 577.
      const ALL = [...new Set([...V538.ALL, '__fix577On'])].filter(f => f !== '__char382On' && !(process.env.NO577 && f === '__fix577On'));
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
          try { keepE577(); wealth577(); plan577(); month282(lifestyleBase282.lines27514()); } finally { Math.random = R; }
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
    if (want(9)) {
      // Одни деньги — один раз: запас со счёта не берёт то, что в этом же месяце уйдёт по обязательствам.
      const scen = async (name, setup) => {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5781 });
        await ev(pg, () => { __adult(45); __month(); __month(); window.__E0 = __E(); window.__rich = () => { s.cash = 600 * __E(); put378('fund', 500 * __E()); }; window.__sp = () => __lines('spend577').concat(__lines('kid577')).reduce((n, x) => n + x.v, 0); });
        const r = await ev(pg, setup);
        const m = await ev(pg, () => {
          const F = forecast27514(1)[0].cash, t0 = s.fix577?.tot || 0; __month();
          return { F: Math.round(F), cash: Math.round(s.cash), took: (s.fix577?.tot || 0) - t0, E: __E(), bad: __bad() };
        });
        await ctx.close();
        check(r && m && !r.error && !m.error && Math.abs(m.F - m.cash) <= 5 && !m.bad.length && !errors.length, '9. ' + name + ': прогноз = факт, без NaN и ошибок', [r, m, errors.slice(0, 2)]);
        return { r: r || {}, m: m || {} };
      };
      {
        const { r, m } = await scen('автопополнение 378', () => { __rich(); const E = __E(); s.job = null; s.cash = 13 * E; setAuto378('fund', 2 * E); s.clock.ticks++; const v = __sp(); s.clock.ticks--; return { v, E }; });
        check(!BASE && m.took < 1 && r.v < 1, '9. без дохода, на счёте 13 месяцев, из них 2 — в автопополнение: сверх обычного не берётся', [r, m]);
      }
      {
        const { r, m } = await scen('долг другу в этом месяце', () => { __rich(); const E = __E(), P = s.people.find(p => p.alive); s.cash = 100 * E; s.debts.push({ id: 'd577', type: 'friend', personId: P.id, balance: 95 * E, principal: 95 * E, due: s.clock.ticks + 1, started: s.clock.ticks - 3, rate: 0, payment: 0, country: s.country }); return { v: __sp(), E }; });
        check(!BASE && (m.took < 1 || m.cash >= 12 * m.E - 1), '9. деньги уходят на возврат долга — тех же денег 577 не тратит, запас 12 месяцев цел', [r, m]);
      }
      {
        const { r, m } = await scen('старый счёт без графика', () => { __rich(); const E = __E(); s.cash = 300 * E; s.invest378.h = {}; const k = keepE577(); s.debts.push({ id: 'b577', type: 'bill32', billKind32: 'utilities', creditor32: 'Бытовые счета', balance: 280 * E, principal: 280 * E, started: s.clock.ticks - 30, country: s.country, payment: 0, rate: 0, history32: [] }); const kid = __kid(25, 0); try { at27514(1, () => lines27514()); } catch (e) {} s.people.find(p => p.id === kid).privateCash = 0; return { v: __sp(), k: k / E }; });
        check(!BASE && m.took < 1 && r.v < 1, '9. просроченный счёт — не запас: ни «сверх обычного», ни подарков детям из денег кредитора', [r, m]);
      }
      {
        const { r, m } = await scen('недоимка налога', () => { __rich(); const E = __E(); s.cash = 300 * E; s.invest378.h = {}; tax266().arrears = 260 * E; s.birthMonth = (s.clock.month + 8) % 12; return { v: __sp(), E }; });
        check(!BASE && m.took < 1 && r.v < 1, '9. недоимка налога — не запас', [r, m]);
      }
      {
        const { r, m } = await scen('расходы больше дохода', () => { __rich(); const E = __E(); s.job = null; s.cash = 12.3 * E; const L = baseLines282(); const flow = L.inc.reduce((n, x) => n + x.v, 0) - L.out.reduce((n, x) => n + x.v, 0); return { v: __sp(), flow, lim: Math.max(0, .3 * E + Math.min(0, flow)), E }; });
        check(!BASE && r.flow < 0 && m.took <= r.lim + 1, '9. без дохода: сверх обычного — только то, что останется выше 12 месяцев после расходов месяца', [r, m]);
      }
    }
    if (want(10)) {
      // Очень большой и очень маленький капитал, отрицательный счёт, возрасты 67–101.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5782 });
      const r = await ev(pg, () => {
        __adult(45); __month(); __month();
        const E = __E(), out = { small: [] };
        for (const m of [0, -5, 1, 12, 13]) {
          s.cash = m * E; delete s.fix577; const l = __lines('spend577').length, f = 0, F = forecast27514(3).every(x => Number.isFinite(x.cash));
          out.small.push([m, l, f, F, !!s.fix577]);
        }
        const huge = []; s.cash = 1e9 * E;
        const F = forecast27514(12).map(x => x.cash), fact = []; for (let k = 0; k < 12; k++) { __month(); fact.push(s.cash); }
        out.huge = { F, fact, bad: __bad() };
        return out;
      });
      await ctx.close();
      check(!BASE && r && r.small && r.small.every(x => x[1] === 0 && x[3] && !x[4]), '10. счёт 0, отрицательный и до запаса — ни строки, ни состояния', r && r.small);
      check(r && r.huge && !r.huge.bad.length && r.huge.F.every((v, i) => Math.abs(v - r.huge.fact[i]) <= Math.abs(v) * 1e-6 + 5), '10. миллиард месяцев расходов: прогноз = факт, без NaN', r && r.huge);
      check(!errors.length, '10. без ошибок страницы', errors.slice(0, 3));
      for (const age of [67, 75, 85, 95, 101]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5783 });
        const r = await ev(pg, age => {
          __adult(age, 0); const E = __E(); for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); __month();
          const out = { n577: 0, min: Infinity, age: 0, dead: false, F: [], fact: [], bad: [] };
          for (const m of [2000, 40, 4]) {
            s.cash = m * E; out.n577 += __lines('spend577').length + __lines('kid577').length;
            const F = forecast27514(6).map(x => Math.round(x.cash)), fact = [];
            for (let k = 0; k < 6 && !s.dead; k++) { s.health = 90; __month(); fact.push(Math.round(s.cash)); out.min = Math.min(out.min, s.cash); }
            // Малый запас (4 мес.) — только «не в минус»: прогноз образа жизни 282 у самого предела расходится и без 577.
            // Месяц смерти не сравниваем: деньги уходят в наследство.
            const n = fact.length - (s.dead ? 1 : 0); if (m > 4) { out.F.push(...F.slice(0, n)); out.fact.push(...fact.slice(0, n)); }
          }
          out.age = s.age; out.dead = s.dead; out.sp = s.fix577?.tot || 0; out.bad = __bad(); return out;
        }, age);
        await ctx.close();
        check(r && !r.error && r.n577 === 0 && !r.sp && r.min >= 0 && !(r.bad || []).length && !errors.length, '10. ' + age + ' лет: 577 молчит (тратит 378), счёт не уходит в минус, без NaN', r && [r.error, r.n577, r.sp, r.min, r.bad, errors.slice(0, 2)]);
        check(SAME(r), '10. ' + age + ' лет: прогноз = факт при большом и среднем запасе', r && [r.F, r.fact]);
      }
    }
    if (want(11)) {
      // Помощь по нуждаемости (283): деньги на вкладе 455 — тоже деньги.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5784 });
      const r = await ev(pg, () => {
        __adult(75, 0); const E = __E(); __month();
        s.cash = E; const poor = needy283();
        s.cash = 500 * E; const opened = depOpen455(499 * E, 12); __close();
        return { poor, opened, rich: needy283(), cash: s.cash / E };
      });
      await ctx.close();
      check(r && r.poor === true, '11. на счёте месяц расходов и ничего больше — нуждается', r);
      check(!BASE && r && r.opened && r.rich === false, '11. всё на вкладе 455 — не нуждается (пособие и минимальная пенсия с проверкой нуждаемости не положены)', r);
      check(!errors.length, '11. без ошибок страницы', errors.slice(0, 3));
    }
    if (want(12)) {
      // Сохранение и загрузка: тот же прогноз, тот же месяц, без второго списания.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5785, index: REAL(INDEX) });
      const r = await ev(pg, () => {
        __adult(50); __month(); __month();
        const E = __E(); __kid(27, 0); try { at27514(1, () => lines27514()); } catch (e) {}
        s.cash = 600 * E; put378('fund', 60 * E); __month();
        window.save = __save0; window.flushSave264 = __flush0;
        const id = s.saveId, z0 = JSON.stringify(s.fix577), F0 = forecast27514(6).map(x => Math.round(x.cash));
        save(); flushSave264();
        s = null; loadCharacter(id); if ($('#modal').open) closeModal(); s.pending = [];
        window.save = function () { return true; }; window.flushSave264 = function () {};
        const same = JSON.stringify(s.fix577) === z0, F1 = forecast27514(6).map(x => Math.round(x.cash));
        const c0 = s.cash, t0 = s.fix577.tot; month577(); const again = [s.cash - c0, s.fix577.tot - t0];
        const fact = []; for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); }
        return { same, F0, F: F1, fact, again, bad: __bad() };
      });
      await ctx.close();
      check(!BASE && r && r.same && JSON.stringify(r.F0) === JSON.stringify(r.F), '12. после загрузки: s.fix577 тот же, прогноз тот же', r);
      check(!BASE && r && r.again && r.again[0] === 0 && r.again[1] === 0, '12. после загрузки тот же месяц второй раз не списывается', r && r.again);
      check(SAME(r), '12. прогноз = факт 6 месяцев после загрузки', r && [r.F, r.fact]);
      check(r && !(r.bad || []).length && !errors.length, '12. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
    if (want(13)) {
      // Траты из накоплений 378 (с 67 лет): долг этого месяца и просрочки — не те же деньги; счёт не уходит в минус.
      for (const kind of ['friend', 'overdue']) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5786 });
        const r = await ev(pg, kind => {
          __adult(75, 0); for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); __month();
          const E = __E(), P = s.people.find(p => p.alive);
          s.cash = 1000 * E; put378('fund', 900 * E); s.cash = 100 * E;
          if (kind === 'friend') s.debts.push({ id: 'd13', type: 'friend', personId: P.id, balance: 95 * E, principal: 95 * E, due: s.clock.ticks + 1, started: s.clock.ticks - 3, rate: 0, payment: 0, country: s.country });
          else s.debts.push({ id: 'b13', type: 'bill32', billKind32: 'utilities', creditor32: 'Бытовые счета', balance: 95 * E, principal: 95 * E, started: s.clock.ticks - 30, country: s.country, payment: 0, rate: 0, history32: [] });
          const spend = __lines('spend378').reduce((n, x) => n + x.v, 0) / E, inv = value378(), fromCash = spendPlan378().cash / E;
          const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [];
          for (let k = 0; k < 6; k++) { s.health = 90; __month(); fact.push(Math.round(s.cash)); }
          return { F, fact, spend, fromCash, sold: (inv - value378()) / E, min: Math.min(...fact) / E, bad: __bad(), dead: s.dead };
        }, kind);
        await ctx.close();
        check(r && !r.error && r.spend > 0 && r.min >= 0 && (kind === 'friend' || r.fromCash === 0) && !r.dead, '13. ' + (kind === 'friend' ? 'долг другу у 75-летнего: траты идут из вложений, счёт не уходит в минус' : 'просроченный счёт: траты 378 не берут деньги кредитора со счёта'), r);
        check(SAME(r), '13. ' + kind + ': прогноз = факт 6 месяцев', r && [r.F, r.fact]);
        check(r && !(r.bad || []).length && !errors.length, '13. ' + kind + ': без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
      }
    }
    if (want(15)) {
      // Мало денег, а вложения есть: продажа приходит до платежей — кредит не недоплачивается.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5788 });
      const r = await ev(pg, () => {
        __adult(50); __month(); __month();
        const E = __E();
        s.job = null; s.cash = 600 * E; put378('fund', 560 * E); s.cash = 1.5 * E; s.lifestyle282.inc = 0; s.lifestyle282.share = 0;
        s.debts.push({ id: 'k15', type: 'bank', balance: 80 * E, principal: 80 * E, payment: 2 * E, rate: .05, started: s.clock.ticks - 3, country: s.country });
        const F = forecast27514(8).map(f => Math.round(f.cash)), fact = [];
        for (let k = 0; k < 8; k++) { __month(); fact.push(Math.round(s.cash)); }
        const d = s.debts.find(d => d.id === 'k15');
        // Автопополнение не берёт деньги, которые уйдут по долгу.
        s.cash = 12 * E; setAuto378('fund', 2 * E); s.clock.ticks++;
        const free = autoDue378() / E;
        s.debts.push({ id: 'f15', type: 'friend', personId: s.people.find(p => p.alive).id, balance: 9 * E, principal: 9 * E, due: s.clock.ticks, started: s.clock.ticks - 3, rate: 0, payment: 0, country: s.country });
        const held = autoDue378(); s.clock.ticks--;
        __month();
        return { F, fact, missed: d.missed || 0, free, held, cash: s.cash / E, bad: __bad() };
      });
      await ctx.close();
      check(!BASE && r && r.missed === 0, '15. счёт пуст, вложения есть: платёж по кредиту проходит целиком', r);
      check(!BASE && SAME(r), '15. прогноз = факт 8 месяцев при пустом счёте и вложениях', r && [r.F, r.fact]);
      check(!BASE && r && r.free > 0 && r.held === 0 && r.cash >= 0, '15. автопополнение не уводит счёт в минус, когда деньги уходят по долгу', r && [r.free, r.held, r.cash]);
      check(r && !(r.bad || []).length && !errors.length, '15. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
    if (want(16)) {
      // «Финансы»: минус в «Остаётся» из-за трат накопленного подписан так, а не «траты снижаются постепенно».
      for (const age of [55, 75]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5795 });
        const r = await ev(pg, age => {
          __adult(age, 3);
          for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
          s.cash = 600 * __E();
          // Траты с потолком малы — зарплату подбираем так, чтобы без них «Остаётся» было в плюсе, а с ними в минусе.
          const left = () => { const L = at27514(1, () => lines27514()), sum = l => l.reduce((n, x) => n + x.v, 0); return { left: sum(L.inc) - sum(L.out), from: sum(L.out.filter(x => /^spend577$|^spend378$|^kid577:/.test(x.id))) }; };
          for (let i = 0; i < 8; i++) { const a = left(), w = s.job.salary; s.job.salary = w + 1200; const b = left(); const k = (b.left - a.left) / 1200; if (!(Math.abs(k) > 1e-6)) { s.job.salary = w; break; } s.job.salary = Math.max(0, w + (-a.from / 2 - a.left) / k); }
          __close(); render(); financeMenu();
          const t = $('#modal').innerText, i = t.toUpperCase().indexOf('ОСТАЁТСЯ');
          return t.slice(i, i + 160).replace(/\n/g, ' | ');
        }, age);
        await ctx.close();
        check(!BASE && typeof r === 'string' && /−|не хватает/.test(r) && /часть расходов — из накоплений/.test(r) && !/снижаются постепенно/.test(r), '16. ' + age + ' лет: «Остаётся» в минусе подписано «часть расходов — из накоплений»', r);
        check(!errors.length, '16. ' + age + ' лет: без ошибок страницы', errors.slice(0, 3));
      }
    }
    if (want(17)) {
      // (577.4) С 67 лет траты берутся из денег автопополнения: оно меньше ровно на их сумму, в минус вложения не идут.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5797 });
      const r = await ev(pg, () => {
        __adult(75); s.flags.lastSalary = s.job.salary; delete s.pension283; st283(); s.job = null;
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
        const E = __E(), L = () => at27514(1, () => lines27514()), line = id => { const l = L(); return ((l.out || []).concat(l.inc || []).find(x => x.id === id) || {}).v || 0; };
        s.cash = 600 * E; setAuto378('fund', .5 * E); const amt = s.invest378.auto.amt;
        const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], months = [];
        for (let k = 0; k < 12; k++) { const m = { put: line('invest378'), spend: line('spend378'), sell: line('spend378s') }, p0 = s.invest378.put || 0; s.health = 90; __month(); m.did = (s.invest378.put || 0) - p0; months.push(m); fact.push(Math.round(s.cash)); }
        const on = { F, fact, amt, months, E };
        investMenu378(); const ui = $('#modal').innerText; __close();
        // Траты больше пополнения: в этот месяц не пополняем вовсе.
        setAuto378('fund', .05 * E); const tiny = { put: line('invest378'), spend: line('spend378') / E, sell: line('spend378s') };
        // Выключили траты — пополнение целиком.
        setAuto378('fund', .5 * E); setSpend378(false); const off = { put: line('invest378') / s.invest378.auto.amt, spend: line('spend378') }; setSpend378(true);
        // Тратить нечего (капитала меньше 36 месяцев) — пополнение целиком и после 67.
        s.invest378.h = {}; s.cash = 20 * E; s.clock.ticks++; const low = { put: line('invest378') / s.invest378.auto.amt, spend: line('spend378') }; s.clock.ticks--;
        // На счёте у годового запаса, вложения большие: траты — из денег пополнения, ничего не продаём и тут же не покупаем.
        s.cash = 600 * E; s.invest378.auto = null; put378('fund', 587 * E); setAuto378('fund', .5 * E); s.invest378.auto.t0 = s.clock.ticks - 1; s.cash = 12.2 * E;
        const edge = { put: line('invest378'), sell: line('spend378s'), spend: line('spend378') / E };
        s.cash = 35.5 * E; s.invest378.h = {}; let mix = 0;
        for (let k = 0; k < 18; k++) { if (line('invest378') && line('spend378s')) mix++; s.health = 90; __month(); }
        return { on, ui: /меньше на сумму дополнительных трат/.test(ui), tiny, off, low, edge, mix, cash: s.cash / E, bad: __bad() };
      });
      await ctx.close();
      const o = r && r.on;
      check(!BASE && o && o.months.every(m => m.put > 0 && m.spend > 0 && !m.sell && Math.abs(m.put + m.spend - o.amt) < 1 && Math.abs(m.did - m.put) < 1) && o.months[0].spend < .11 * o.E, '17. пополнение меньше ровно на сумму трат, не останавливается', o || r);
      check(!BASE && o && SAME(o), '17. прогноз = факт 12 месяцев с уменьшенным пополнением', o && [o.F, o.fact]);
      check(!BASE && r && r.ui && r.tiny && r.tiny.put === 0 && r.tiny.spend > 0, '17. в окне «Вложения» это видно; траты больше пополнения — пополнения в месяце нет', r && [r.ui, r.tiny]);
      check(!BASE && r && r.off && Math.abs(r.off.put - 1) < .001 && !r.off.spend && r.low && Math.abs(r.low.put - 1) < .001 && !r.low.spend, '17. траты выключены или тратить нечего — пополнение целиком', r && [r.off, r.low]);
      check(!BASE && r && r.edge && r.edge.put > 0 && !r.edge.sell && r.edge.spend > 0 && r.mix === 0 && r.cash >= 0, '17. у запаса: нет месяца с продажей и покупкой вместе', r && [r.edge, r.mix, r.cash]);
      check(r && !(r.bad || []).length && !errors.length, '17. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
    if (want(18)) {
      // (577.2) Годовой запас держит и платежи по кредитам и ипотеке за 12 месяцев после текущего.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5798 });
      const r = await ev(pg, () => {
        __adult(50); for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
        const E = __E(); s.job = null; s.lifestyle282.inc = 0; s.lifestyle282.share = 0; s.cash = 600 * E; put378('fund', 560 * E); s.cash = 30 * E;
        const loan = (balance, payment, extra) => ({ id: 'l18', type: 'bank', country: s.country, balance: balance * E, principal: balance * E, rate: 0, payment: payment * E, started: s.clock.ticks - 5, missed: 0, ...extra });
        const with_ = (d, fn) => { const keep = s.debts.slice(); s.debts.push(d); try { return at27514(1, fn); } finally { s.debts = keep; } };
        const q = () => ({ loans: loans577() / E, now: debtPay282() / E, v: plan577().v / E });
        const none = at27514(1, q);
        const long = with_(loan(300, 4), q), short = with_(loan(10, 4), q), last = with_(loan(3, 4), q);
        const mort = with_(loan(300, 4, { rate: .04, mortgage43: { interest: 0, owed: 0, lastAccrual: s.clock.ticks, history: [] } }), q);
        const friend = with_({ id: 'f18', type: 'friend', personId: s.people.find(p => p.alive).id, country: s.country, balance: 9 * E, principal: 9 * E, rate: 0, payment: 0, due: s.clock.ticks + 6, started: s.clock.ticks - 3 }, q);
        const rich = with_(loan(300, 4), () => { s.cash = 100 * E; const o = q(), free = (s.cash - short577(true)) / E - 12 - o.loans; return { ...o, free }; });
        // Месяцы: запас не трогают, прогноз = факт.
        s.debts.push(loan(300, 1.5, { rate: .04, mortgage43: { interest: 0, owed: 0, lastAccrual: s.clock.ticks, history: [] } })); s.cash = 45 * E;
        const F = forecast27514(12).map(f => Math.round(f.cash)), fact = []; let low = 1e9;
        // Случайных событий прогноз не знает («Украли кошелёк» и без 577) — на эти месяцы их выключаем.
        const R = Math.random; Math.random = () => .999;
        try { for (let k = 0; k < 12; k++) { const v = plan577().v; s.health = 90; __month(); fact.push(Math.round(s.cash)); if (v > 0) low = Math.min(low, s.cash / E - 12 - loans577() / E); } } finally { Math.random = R; }
        // 67+: траты 378 берут со счёта тоже только сверх запаса с платежами.
        __adult(75); delete s.pension283; st283(); s.debts = [loan(300, 4)]; s.cash = 80 * E; put378('fund', 20 * E); s.cash = 62 * E; __month();
        const sp = spendPlan378(), H = held577();
        const old = { cash: sp.cash / E, room: Math.max(0, cashStart378() - H.owed - H.short - 12 * E - H.loans) / E, loans: H.loans / E, v: sp.v / E };
        return { none, long, short, last, mort, friend, rich, F, fact, low, old, bad: __bad() };
      });
      await ctx.close();
      const near = (a, b, t = .1) => Math.abs(a - b) <= t;
      check(!BASE && r && r.none && r.none.loans === 0 && near(r.long.loans, 48) && near(r.long.now, 4), '18. долгий кредит: 12 платежей после текущего, текущий отдельно', r && [r.none, r.long]);
      check(!BASE && r && r.short && near(r.short.loans, 6) && near(r.short.now, 4) && r.last && near(r.last.loans, 0) && near(r.last.now, 3), '18. короткий остаток: только то, что осталось по графику', r && [r.short, r.last]);
      check(!BASE && r && r.mort && r.mort.loans > 40 && r.friend && near(r.friend.loans, 9), '18. ипотека и заём со сроком в пределах года — в запасе', r && [r.mort, r.friend]);
      check(!BASE && r && r.none && r.none.v > 0 && r.long.v === 0 && r.rich.v > 0 && r.rich.v <= r.rich.free + .01, '18. 577 не тратит запас на платежи; сверх него — тратит', r && [r.none, r.long, r.rich]);
      check(!BASE && r && SAME(r) && r.low > -1 && r.low < 1e8, '18. с ипотекой: прогноз = факт 12 месяцев, запас цел', r && [r.F, r.fact, r.low]);
      check(!BASE && r && r.old && r.old.loans > 40 && r.old.cash <= r.old.room + .01, '18. 75 лет: 378 со счёта берёт только сверх запаса с платежами', r && r.old);
      check(r && !(r.bad || []).length && !errors.length, '18. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
    if (want(19)) {
      // (577.3) Помощь взрослым детям: себе не больше 70% бюджета, детям до 30% и не больше нужного; остаток не тратится.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5799 });
      const r = await ev(pg, () => {
        __adult(55); for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
        const E = __E(); s.cash = 50000 * E; const none = plan577();
        const ids = [__kid(25, 0), __kid(27, 0), __kid(29, 0)];
        const kids = ids.map(id => s.people.find(x => x.id === id));
        // Кошелёк новому человеку игра заводит при первом расчёте — суммы ставим после него.
        at27514(1, () => lines27514()); [0, 8, 30].forEach((m, i) => { kids[i].privateCash = m * E; });
        const year = () => countries[s.country].cost; // 12 месяцев корзины на этом тике (цены 294 растут)
        const P = plan577(), cap = cfg577.moodMin * __E(), budget = (wealth577() - Math.max(keepE577() * cfg577.top, cfg577.reserve * __E())) * rate577(s.age) / 12;
        const one = { n: P.kids.map(k => ids.indexOf(k.p.id)), budget: budget / E, none: none.v / E, noneSelf: none.self / E, cap: cap / E, self: P.self / E, gifts: (P.v - P.self) / E, got: P.kids.map(k => k.v / E) };
        const c0 = s.cash, tot0 = s.fix577?.tot || 0; __month();
        const month = { got: kids.map(k => k.privateCash / year()), spent: ((s.fix577.tot || 0) - tot0) / E, v: P.v / E };
        // Всем хватает: себе те же 70%, остальное не тратится.
        for (const k of kids) k.privateCash = 40 * E; const Q = plan577(); const full = { kids: Q.kids.length, part: Q.v / Q.self, self: Q.self / (cfg577.moodMin * __E()) };
        // Небольшой бюджет: доля 30% целиком, поровну.
        for (const k of kids) k.privateCash = 0; s.cash = 600 * E; const S = plan577();
        const small = { each: S.kids.map(k => k.v / E), share: (wealth577() - Math.max(keepE577() * cfg577.top, cfg577.reserve * __E())) * rate577(s.age) / 12 * .3 / 3 / E };
        s.cash = 50000 * E; for (const k of kids) k.privateCash = 0;
        const R = Math.random; Math.random = () => .999;
        let F, fact = [], max = 0, helps = 0;
        try { F = forecast27514(12).map(f => Math.round(f.cash)); for (let k = 0; k < 12; k++) { const t0 = s.fix577?.kidTot || 0; __month(); fact.push(Math.round(s.cash)); if ((s.fix577?.kidTot || 0) > t0) helps++; max = Math.max(max, ...kids.map(k => k.privateCash / year())); } } finally { Math.random = R; }
        return { one, month, full, small, F, fact, max, helps, bad: __bad() };
      });
      await ctx.close();
      const near = (a, b, t = .2) => Math.abs(a - b) <= t;
      const o = r && r.one;
      check(!BASE && o && o.none > 0 && near(o.none, o.noneSelf, .001) && near(o.none, o.cap, .02), '19. без взрослых детей — только себе, не выше потолка', o || r);
      check(!BASE && o && o.n.join() === '0,1' && near(o.self, o.cap, .01) && o.gifts <= .3 * o.budget + .01 && o.got[0] > o.got[1] && o.got[0] <= 12 && near(o.got[0] - o.got[1], 8, 1) && near(o.gifts, o.got[0] + o.got[1], .001), '19. себе до потолка, детям по нужде (до 30%), третьему не нужно', o || r);
      check(!BASE && r && r.month && near(r.month.spent, r.month.v, .5) && r.month.got[0] > .98 && r.month.got[0] <= 1.001 && r.month.got[1] > .98 && r.month.got[1] <= 1.001, '19. после месяца у получивших — 12 месяцев, не больше; невыданное не потрачено', r && r.month);
      check(!BASE && r && r.full && r.full.kids === 0 && near(r.full.part, 1, 1e-6) && near(r.full.self, 1, .01), '19. всем хватает: себе не больше, остаток не тратится', r && r.full);
      check(!BASE && r && r.small && r.small.each.length === 3 && r.small.each.every(x => near(x, r.small.share, .01) && x < 11), '19. небольшой бюджет: 30% целиком, поровну', r && r.small);
      check(!BASE && r && SAME(r) && r.max <= 1.02 && r.helps >= 1, '19. прогноз = факт 12 месяцев, у детей не выше 12 месяцев', r && [r.F, r.fact, r.max, r.helps]);
      check(r && !(r.bad || []).length && !errors.length, '19. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
    if (want(20)) {
      // (577.3) С 67 лет помощь детям — из бюджета «Трат из накоплений» 378; 577 при этом молчит.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5800 });
      const r = await ev(pg, () => {
        __adult(75); s.flags.lastSalary = s.job.salary; delete s.pension283; st283(); s.job = null;
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
        const E = __E(); s.cash = 600 * E;
        const L = () => at27514(1, () => lines27514()).out;
        const sum = (l, re) => l.filter(x => re.test(x.id)).reduce((n, x) => n + x.v, 0);
        const B = at27514(1, () => want378()), cap = cap378();
        const id = __kid(40, 0), id2 = __kid(38, 0); const a = s.people.find(x => x.id === id), b = s.people.find(x => x.id === id2);
        L(); a.privateCash = 0; b.privateCash = 0;
        // Второй — с семейной записью и своим небольшим заработком: его кошелёк прогноз ведёт той же wallet308.
        b.bio27 = { parents: ['player'], job: { incomeRatio: .4 }, education: {} };
        const l = L(), self = sum(l, /^spend378$/), gifts = sum(l, /^kid577:/);
        const first = { cap: cap / E, B: B / E, self: self / E, gifts: gifts / E, n: l.filter(x => /^kid577:/.test(x.id)).length, old: sum(l, /^spend577$/), p577: plan577().v };
        const year = () => countries[s.country].cost;
        const dd0 = s.invest378?.dd || 0, w0 = a.privateCash; __month();
        const month = { a: a.privateCash / year(), b: b.privateCash / year(), dd: ((s.invest378.dd || 0) - dd0) / E, want: (self + gifts) / E, fix: (s.fix577?.kidTot || 0) / E };
        a.privateCash = 40 * E; b.privateCash = 40 * E; const full = sum(L(), /^spend378$/) / E, fullGifts = sum(L(), /^kid577:/);
        a.privateCash = 0; b.privateCash = 0; setAuto378('fund', .5 * E);
        const R = Math.random; Math.random = () => .999;
        let F, fact = [], max = 0, both = 0;
        try { F = forecast27514(12).map(f => Math.round(f.cash)); for (let k = 0; k < 12; k++) { const q = L(); if (q.some(x => x.id === 'spend577') || new Set(q.map(x => x.id)).size !== q.length || q.some(x => x.id === 'invest378')) both++; s.health = 90; __month(); fact.push(Math.round(s.cash)); max = Math.max(max, a.privateCash / year(), b.privateCash / year()); } } finally { Math.random = R; }
        setAuto378('fund', 0);
        // Траты 378 выключены — после 67 не тратит и не помогает никто (577 молчит по возрасту).
        setSpend378(false); a.privateCash = 0; const o = L(); const off = { dead: !!s.dead, kid: sum(o, /^kid577:/) / E, s577: sum(o, /^spend577$/) / E, s378: sum(o, /^spend378$/), dup: new Set(o.map(x => x.id)).size !== o.length };
        setSpend378(true);
        // Денег на счёте только запас, вложений мало: себе и детям меньше поровну.
        s.invest378.h = {}; s.cash = 600 * E; put378('fund', 588 * E); s.invest378.h['fund|' + s.country].u *= .0005; s.invest378.h['fund|' + s.country].b *= .0005; s.cash = 40 * E; a.privateCash = 0; b.privateCash = 0;
        const sp = at27514(1, spendPlan378), kidSum = sp.kids.reduce((n, k) => n + k.v, 0);
        const poor = { v: sp.v / E, kid: kidSum / E, self: (sp.v - kidSum) / E, want: at27514(1, () => want378()) / E, cap: cap378() / E };
        return { first, month, full, fullGifts, F, fact, max, both, off, poor, bad: __bad() };
      });
      await ctx.close();
      const near = (a, b, t = .2) => Math.abs(a - b) <= t;
      const f = r && r.first;
      check(!BASE && f && f.B > 0 && f.n === 2 && near(f.self, f.cap, .01) && f.gifts > 0 && f.gifts <= .3 * f.B * 1.03 && !f.old && !f.p577, '20. 75 лет: себе до потолка, детям до 30% бюджета 378; строки 577 нет', f || r);
      check(!BASE && r && r.month && r.month.a <= 1.001 && r.month.a > 0 && r.month.b <= 1.001 && near(r.month.dd, r.month.want, .5) && r.month.fix > 0, '20. дети получили не больше 12 месяцев; из накоплений ушло только отданное', r && r.month);
      check(!BASE && r && f && near(r.full, f.cap, .01) && r.fullGifts === 0, '20. всем хватает: себе не больше потолка, остаток не тратится', r && [r.full, f && f.B, r.fullGifts]);
      check(!BASE && r && SAME(r) && r.max <= 1.02 && r.both === 0, '20. прогноз = факт 12 месяцев (ребёнок с заработком, автопополнение на паузе)', r && [r.F, r.fact, r.max, r.both]);
      check(!BASE && r && r.off && !r.off.dead && r.off.s378 === 0 && r.off.kid === 0 && r.off.s577 === 0, '20. «Траты из накоплений» выключены — после 67 не тратят ни 378, ни 577', r && r.off);
      check(!BASE && r && r.poor && r.poor.v > 0 && r.poor.kid > 0 && r.poor.kid <= r.poor.want * .3 + .01 && r.poor.self <= r.poor.cap + .01, '20. денег мало: детям не больше своей доли, себе не выше потолка', r && r.poor);
      check(r && !(r.bad || []).length && !errors.length, '20. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
    if (want(21)) {
      // (577.4) Потолок себе, общий выключатель с 18 лет, старое сохранение, тексты без обещаний.
      for (const age of [40, 55, 90]) {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5801 });
        const r = await ev(pg, age => {
          __adult(age); if (age >= 67) { s.flags.lastSalary = s.job.salary; delete s.pension283; st283(); s.job = null; }
          for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
          const E = __E(), id = __kid(Math.max(19, age - 28), 0); at27514(1, () => lines27514()); const kid = s.people.find(x => x.id === id); kid.privateCash = 0; s.cash = 5000 * E;
          const sum = () => { const o = at27514(1, () => lines27514()).out, f = re => o.filter(x => re.test(x.id)).reduce((n, x) => n + x.v, 0); return { self: f(/^spend57[78]$|^spend378$/) / E, kid: f(/^kid577:/) / E, life: f(/^lifestyle$/) / E }; };
          const on = sum(), cap = age >= 67 ? C378.spend.moodMin : cfg577.moodMin;
          const c0 = s.cash; __month(); const month = { spent: ((s.fix577?.tot || 0) + (s.invest378?.dd || 0)) / E };
          investMenu378(); const btn = [...$('#modal').querySelectorAll('button')].find(b => /Дополнительные траты из накоплений · да/.test(b.textContent)), ui = { btn: !!btn && !btn.disabled, text: $('#modal').innerText }; if (btn) btn.click(); __close();
          kid.privateCash = 0; const off = sum(), flag = s.invest378?.spend;
          const R = Math.random; Math.random = () => .999;
          let F, fact = []; const k0 = s.fix577?.kidTot || 0, d0 = s.invest378?.dd || 0, t0 = s.fix577?.tot || 0;
          try { F = forecast27514(8).map(f => Math.round(f.cash)); for (let k = 0; k < 8; k++) { s.health = 90; __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
          const offSpent = (s.fix577?.kidTot || 0) - k0 + (s.invest378?.dd || 0) - d0 + (s.fix577?.tot || 0) - t0;
          // Старое сохранение: доля образа жизни, поднятая прежней сборкой, и без состояния вложений.
          delete s.invest378; delete s.fix577; if (s.lifestyle282) s.lifestyle282.share = 1;
          const Q = Math.random; Math.random = () => .999; let oF, oFact = [];
          try { oF = forecast27514(8).map(f => Math.round(f.cash)); for (let k = 0; k < 8; k++) { s.health = 90; __month(); oFact.push(Math.round(s.cash)); } } finally { Math.random = Q; }
          return { on, cap, month, ui, off, flag, offSpent, F, fact, old: { F: oF, fact: oFact, self: sum().self }, bad: __bad() };
        }, age);
        await ctx.close();
        const L = age + ' лет';
        check(!BASE && r && r.on && r.on.self > 0 && r.on.self <= r.cap * 1.001 && r.on.self >= r.cap * .99 && r.on.kid > 1, '21. ' + L + ': при 5000 месяцев запаса себе — не выше потолка, детям — по нужде', r && [r.on, r.cap, r.error]);
        check(!BASE && r && r.ui && r.ui.btn && r.flag === false && r.off.self === 0 && r.off.kid === 0 && r.offSpent === 0, '21. ' + L + ': выключатель отключает и траты, и помощь детям', r && [r.ui && r.ui.btn, r.flag, r.off, r.offSpent]);
        check(!BASE && r && SAME(r) && r.old && SAME(r.old) && r.old.self > 0, '21. ' + L + ': прогноз = факт при выключенных тратах и на старом сохранении', r && [r.F, r.fact, r.old]);
        check(r && !(r.bad || []).length && !errors.length, '21. ' + L + ': без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
      }
      const texts = ['fixes577-data.js', 'invest378-data.js'].map(D).join('\n') + (D('ui453-data.js').match(/\['577','Богатая старость','[^']*'/) || [''])[0];
      check(!BASE && !/поездки, вещи|вещи, подарки|пошире|разрешили себе|живёт пошире/.test(texts), '21. тексты трат не обещают поездок, подарков и покупок');
    }
    if (want(22)) {
      // Порог — доля местной корзины (countries[cc].cost с индексом цен), сумм в деньгах в коде нет.
      for (const country of ['de', 'no', 'us', 'jp', 'in', 'id', 'eg']) {
        for (const age of [45, 75]) {
          const { pg, ctx, errors } = await page(browser, { country, seed: 5811 });
          const r = await ev(pg, age => {
            const E0 = c().cost / 12;
            __adult(age - 3); if (age >= 67) { s.flags.lastSalary = s.job.salary; delete s.pension283; st283(); s.job = null; }
            for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false;
            for (let k = 0; k < 36; k++) { s.health = 90; __month(); }
            const old = age >= 67, k = old ? C378.spend.moodMin : cfg577.moodMin, mood = old ? C378.spend : cfg577, keep = mood.mood;
            const E = () => c().cost / 12, line = () => at27514(1, () => lines27514()).out.filter(x => x.id === (old ? 'spend378' : 'spend577')).reduce((n, x) => n + x.v, 0);
            const rich = () => { s.cash = 1000 * E(); s.health = 90; s.mood = 10; };
            rich(); const cap = { E0, E: E(), k, line: line(), text: money(k * E()), cur: c().currency, name: c().name };
            const spent = () => (s.fix577?.tot || 0) + (s.invest378?.dd || 0);
            const run = () => { rich(); const want = line(), t0 = spent(); mood.mood = 1000; __month(); mood.mood = keep; return { mood: s.mood, spent: spent() - t0, want }; };
            const full = run();
            // Те же деньги, но потолок на 2% ниже порога: эффекта нет — значит потолок не выше нужного и не ниже.
            const S0 = split577, C0 = cap378; split577 = (b, c) => S0(b, c * .98); cap378 = () => C0() * .98;
            const less = run(); split577 = S0; cap378 = C0;
            rich(); const R = Math.random; Math.random = () => .999; const fact = []; let F;
            try { F = forecast27514(8).map(f => Math.round(f.cash)); for (let m = 0; m < 8; m++) { s.health = 90; __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
            return { cap, full, less, F, fact, bad: __bad() };
          }, age);
          await ctx.close();
          const L = country + ', ' + age + ' лет', o = r && r.cap, near = (a, b) => Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * 1e-9);
          if (process.env.CAPS && o) console.log('CAP ' + [o.name, age, o.text, o.k + ' × ' + Math.round(o.E), 'индекс за 36 мес. ×' + (o.E / o.E0).toFixed(3)].join(' | '));
          check(!BASE && o && near(o.line, o.k * o.E) && o.text.endsWith(o.cur) && (INF_OFF ? near(o.E, o.E0) : !near(o.E, o.E0)), '22. ' + L + ': себе ровно ' + (o && o.k) + ' местной корзины месяца, в местной валюте, по ценам этого года', r && (r.cap || r.error));
          check(!BASE && r && r.full && r.full.mood > 80 && near(r.full.spent, r.full.want) && r.less.mood < 80 && r.less.spent > 0, '22. ' + L + ': потолок даёт настроение полностью, на 2% меньше — уже нет', r && [r.full, r.less]);
          check(!BASE && r && SAME(r), '22. ' + L + ': прогноз = факт 8 месяцев', r && [r.F, r.fact]);
          check(r && !(r.bad || []).length && !errors.length, '22. ' + L + ': без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
        }
      }
    }

    if (want(23)) {
      // С 67 лет: пополнение меньше на сумму трат, и эта сумма уходит из денег один раз — счёт идёт так же, как без трат.
      for (const country of ['de', 'in']) {
        const { pg, ctx, errors } = await page(browser, { country, seed: 5813 });
        const r = await ev(pg, () => {
          __adult(75); s.flags.lastSalary = s.job.salary; delete s.pension283; st283(); s.job = null;
          for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month();
          const E = __E(), id = __kid(47, 0); at27514(1, () => lines27514()); const kid = s.people.find(x => x.id === id); kid.privateCash = 0;
          s.cash = 1000 * E; setAuto378('fund', 6 * E); const amt = s.invest378.auto.amt;
          const R = Math.random; Math.random = () => .999;
          try {
            const F = forecast27514(12).map(f => Math.round(f.cash));
            setSpend378(false); const Foff = forecast27514(12).map(f => Math.round(f.cash)); setSpend378(true);
            const fact = [], months = [];
            for (let k = 0; k < 12; k++) { const L = at27514(1, () => lines27514()).out, f = re => L.filter(x => re.test(x.id)).reduce((n, x) => n + x.v, 0); const m = { put: f(/^invest378$/), self: f(/^spend378$/), kid: f(/^kid577:/) }, p0 = s.invest378.put || 0, d0 = s.invest378.dd || 0; m.life = f(/^lifestyle$/); s.health = 90; __month(); m.did = (s.invest378.put || 0) - p0; m.dd = (s.invest378.dd || 0) - d0; months.push(m); fact.push(Math.round(s.cash)); }
            // Траты больше пополнения: сверх него со счёта уходит только разница.
            kid.privateCash = 0; s.cash = 1000 * E; setAuto378('fund', .05 * E); s.invest378.auto.t0 = s.clock.ticks - 1;
            const life = () => at27514(1, () => lines27514()).out.filter(x => x.id === 'lifestyle').reduce((n, x) => n + x.v, 0); const lifeOn = life(); setSpend378(false); const lifeOff = life(); setSpend378(true);
            const on = forecast27514(1)[0].cash, spend = at27514(1, () => lines27514()).out.filter(x => /^spend378$|^kid577:/.test(x.id)).reduce((n, x) => n + x.v, 0);
            setSpend378(false); const off = forecast27514(1)[0].cash; setSpend378(true);
            return { amt, F, Foff, fact, months, life: [lifeOn, lifeOff], over: { diff: off - on, need: spend - s.invest378.auto.amt }, bad: __bad() };
          } finally { Math.random = R; }
        });
        await ctx.close();
        const L = country;
        check(!BASE && r && r.months && r.months.every(m => m.put > 0 && m.self > 0 && Math.abs(m.put + m.self + m.kid - r.amt) < 1 && Math.abs(m.did - m.put) < 1 && Math.abs(m.dd - m.self - m.kid) < 1) && r.months.some(m => m.kid > 0), '23. ' + L + ': пополнение + себе + детям = настроенной сумме все 12 месяцев', r && (r.months || r.error));
        check(!BASE && r && SAME(r, 0) && SAME({ F: r.Foff, fact: r.fact }, 0), '23. ' + L + ': счёт с тратами = счёт без трат = прогноз (сумма вычтена один раз)', r && [r.F, r.Foff, r.fact]);
        check(!BASE && r && r.life && r.life[0] > 0 && Math.abs(r.life[0] - r.life[1]) < 1, '23. ' + L + ': «Образ жизни» с тратами и без — тот же (освободившееся из пополнения второй раз не тратится)', r && r.life);
        check(!BASE && r && r.over && r.over.need > 0 && Math.abs(r.over.diff - r.over.need) <= 5, '23. ' + L + ': траты больше пополнения — со счёта сверх него только разница', r && r.over);
        check(r && !(r.bad || []).length && !errors.length, '23. ' + L + ': без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
      }
      // Со старым долгом 578: пока пауза — из пополнения не вычитается ничего, траты берутся один раз и не из взыскания.
      if (!/fixes578\.js/.test(INDEX0)) console.log('skip 23. сценарий со старым долгом — 578 не подключена');
      else for (const [label, cashM, invM, debtM] of [['счёт у запаса', 16, 900, 6], ['большой счёт', 600, 0, 30], ['мало вложений', 20, 40, 6]]) {
        const runs = {};
        for (const spend of [true, false]) {
          const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5891 });
          runs[spend] = await ev(pg, ([cashM, invM, debtM, spend]) => {
            window.__fix578On = 1; __adult(75); s.flags.lastSalary = s.job.salary; delete s.pension283; st283(); s.job = null;
            for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.alive = false; __month(); __month(); const E = __E();
            if (invM) { s.cash = (invM + 5) * E; put378('fund', invM * E); }
            s.cash = 100 * E; setAuto378('fund', 3 * E); if (!spend) setSpend378(false);
            s.cash = 0; const T0 = s.clock.ticks; s.clock.ticks = T0 - 6; try { livingBill32('basics', debtM * E, 'Бытовые счета · старые'); } finally { s.clock.ticks = T0; }
            const d = s.debts.filter(x => x.type === 'bill32').at(-1); s.cash = cashM * E; decide578(); s.invest378.auto.t0 = s.clock.ticks - 1;
            const amt = s.invest378.auto.amt, R = Math.random; Math.random = () => .999;
            try {
              const F = forecast27514(14).map(f => Math.round(f.cash)), fact = [], months = [];
              for (let k = 0; k < 14; k++) { const L = at27514(1, () => lines27514()).out, f = re => L.filter(x => re.test(x.id)).reduce((n, x) => n + x.v, 0);
                const m = { debt: d.balance, pause: at27514(1, () => pause578()), low: at27514(1, () => cashStart378() < amt + C378.autoReserve * E378()), put: f(/^invest378$/), spend: f(/^spend378$|^kid577:/) }, p0 = s.invest378.put || 0, d0 = s.invest378.dd || 0;
                s.health = 90; __month(); m.did = (s.invest378.put || 0) - p0; m.dd = (s.invest378.dd || 0) - d0; m.paid = m.debt - d.balance; m.keep = s.cash / (c().cost / 12); months.push(m); fact.push(Math.round(s.cash)); }
              return { amt, F, fact, months, left: d.balance, bad: __bad() };
            } finally { Math.random = R; }
          }, [cashM, invM, debtM, spend]);
          runs[spend].errors = errors; await ctx.close();
        }
        const a = runs[true], b = runs[false], m = a.months || [];
        const wrong = m.map((x, i) => [i, x]).filter(([, x]) => !(Math.abs(x.dd - x.spend) < 1 && Math.abs(x.did - x.put) < 1 && (x.pause || x.low ? x.put === 0 : x.spend >= a.amt || Math.abs(x.put + x.spend - a.amt) < 1)));
        check(!BASE && SAME(a) && SAME(b), '23. долг, ' + label + ': прогноз = факт 14 месяцев с тратами и без', [a.F, a.fact, a.error || b.error]);
        check(!BASE && m.some(x => x.pause) && m.some(x => !x.pause && x.put > 0) && !wrong.length, '23. долг, ' + label + ': на паузе пополнения нет, траты списаны один раз; после долга пополнение + траты = настроенной сумме (на счёте мало — пополнения нет, как и без трат)', [a.amt, wrong.slice(0, 4)]);
        check(!BASE && a.left < 1 && b.months && Math.abs(m.reduce((n, x) => n + x.paid, 0) - b.months.reduce((n, x) => n + x.paid, 0)) < 1 && m.every((x, i) => Math.abs(x.paid - b.months[i].paid) < 1), '23. долг, ' + label + ': взыскание по месяцам то же, что без трат', [m.map(x => x.paid), b.months && b.months.map(x => x.paid)]);
        check(!(a.bad || []).length && !a.errors.length && !b.errors.length, '23. долг, ' + label + ': без NaN и ошибок', [a.bad, a.errors.slice(0, 3)]);
      }
    }

    if (want(14)) {
      // 577 у самого резерва 12 месяцев несколько месяцев подряд; шаг своего плана в этом месяце.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5787 });
      const r = await ev(pg, () => {
        __adult(50); __month(); __month();
        const E = __E();
        s.job = null; s.cash = 600 * E; put378('fund', 560 * E); s.cash = 50 * E; // выше запаса с 12 платежами по кредиту (577.2)
        s.debts.push({ id: 'k14', type: 'bank', balance: 40 * E, principal: 40 * E, payment: 2 * E, rate: .05, started: s.clock.ticks - 3, country: s.country });
        const keep = window.due385, v0 = plan577().v; window.due385 = () => 100 * E; const vPlan = plan577().v; window.due385 = keep;
        const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], low = [];
        for (let k = 0; k < 12; k++) { const t0 = s.fix577?.tot || 0; __month(); fact.push(Math.round(s.cash)); if ((s.fix577?.tot || 0) - t0 > 0) low.push(s.cash / E - 12 - loans577() / E); }
        return { v0: v0 / E, vPlan, F, fact, low, bad: __bad() };
      });
      await ctx.close();
      check(!BASE && r && r.v0 > 0 && r.vPlan === 0, '14. деньги на шаг своего плана этого месяца 577 не берёт', r);
      check(!BASE && r && r.low && r.low.length > 0 && r.low.every(v => v >= -.1), '14. после месяца с тратой 577 на счёте не меньше 12 месяцев расходов и платежи на год', r && r.low);
      check(SAME(r), '14. прогноз = факт 12 месяцев у самого резерва (без дохода, кредит)', r && [r.F, r.fact]);
      check(r && !(r.bad || []).length && !errors.length, '14. без NaN и ошибок', r && [r.bad, errors.slice(0, 3)]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
