// Проверки сборки 282 «Образ жизни» (lifestyle282.js). Без сервера:  node tools/verify282_lifestyle.js
// BASE=1 — index.html без lifestyle282.js: падают проверки образа жизни (строки нет, расход прежний), остальное
// (нет NaN, оформление старых файлов) проходит.
// • Строка «Образ жизни» на экране «Финансы» = то, что списал месяц (разбор движения денег по стеку вызова), и
//   «Остаётся» / monthlyBudget = факт.
// • Три уровня дают разный расход: «Скромно» < «Как все» < «С размахом», доля свободных денег — из таблицы.
// • Привыкание к доходу: после увольнения расход падает не сразу (привычный доход — 80% разрыва за месяц), примерно за
//   полгода — почти до нуля; рост дохода — сразу. Новый обязательный расход (кредит) урезает образ жизни сразу.
// • Старое сохранение (нет s.lifestyle282): первый месяц = текущая цель, второй такой же — без скачка.
// • Переезд в другую страну: привычка пересчитывается по курсу, первый месяц в новой стране — в её валюте.
// • Прогноз на полгода = факт, в том числе пока привычка снижается и когда денег на счёте не хватает.
// • Бедный, безработный, на деньги родителей — расхода нет. Нерегулярный доход (гонорары) учитывается.
// • Банк и «по карману» не видят образ жизни. Настроение «С размахом» — плюс, «Скромно» — без штрафа.
// • 24 месяца без NaN: без дохода, с минусом на счёте, на пенсии, после смерти.
// • Экран: кнопка «Образ жизни · …» в «Финансах», выбор уровня без подтверждения, телефон без горизонтальной прокрутки.
// 294: гоняется с индексом цен (INF=off — по-прежнему можно): проценты по вкладу образ жизни и банк не видят — ожидания
// без строки deposit294; «запас 282» — без вклада (налог с процентов в день рождения уходит после образа жизни);
// «недоимка — образ жизни ровный» — без индекса на время части (январский шаг цен).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('note ' + t);
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;

async function page(browser, { country = 'us', seed = +(process.env.SEED || 282), viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__infOff0 = !!window.__inf294Off; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    /* 275.36: зерно жизни (visualSeed33) берётся из Date.now — без счётчика «привычка сама» 277.1 (h2752) выпадала в разных
       месяцах, и «прогноз = факт» в разделах 4 и 11 флакал (сверка №3) */
    let d = 1764000000000; Date.now = () => d++;
    /* 275.52: счётчик двигает и пульс часов clock.js (setInterval 250 мс) до «Родиться» — сколько раз, зависит от нагрузки
       машины, и зерно жизни (visualSeed33) плавало: под нагрузкой «прогноз = факт» падал на одних зёрнах. Сброс — прямо
       перед «Родиться», в том же вызове, что и клик. */
    window.__now0 = () => { d = 1764000000000; };
  }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="lifestyle282\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); window.__now0(); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  await pg.evaluate(seed => { for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0; window.__seed = seed; }, seed);
  return { pg, ctx, errors };
}

function helpers() {
  // 275.52 (правило 275.44): «привычка сама» (277.1) — случайная трата месяца по зерну жизни (h2752), прогноз и строки
  // «Финансов» её не видят; на зёрнах, где она выпадает в окне прогноза, «прогноз = факт» расходился на её цену
  // (0,5% месячной средней зарплаты — 19 в США). Как в verify2734/verify283/verify284 — на время сценариев её нет.
  if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__calm = rand => () => .1 + .89 * rand();
  // Взрослый в 34 года: работа (зарплата salary × средняя), аренда, без детей; партнёр — по желанию.
  window.__adult = (o = {}) => {
    Math.random = seeded269(window.__seed || 282);
    o = Object.assign({ salary: 3, partner: false, age: 34 }, o);
    s.age = o.age; s.birthYear = s.year - s.age; s.birthMonth = (s.clock.month + 6) % 12;
    for (const p of s.people) if (p.alive) p.age += o.age - 18;
    s.job = generateJob(); s.job.salary = Math.round(c().wage * o.salary);
    s.cash = c().cost * 6;
    activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
    if (o.partner) { const p = person('Партнер', s.age + 1, 'm', s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.occupation = 'Инженер'; p.privateCash = c().cost; s.people.push(p); family54().agreements[p.id] = householdDefault54(p); }
    s.cash = c().cost * (o.cashK ?? 3); s.pending = []; s.clock.running = false; s.illness = null;
  };
  window.__trace = () => {
    let v = s.cash; const log = []; window.__log = log;
    Object.defineProperty(s, 'cash', { get() { return v; }, set(x) { const d = x - v; if (Math.abs(d) > 0.004) log.push({ d, st: new Error().stack.split('\n').slice(2, 12).join(' | ') }); v = x; }, enumerable: true, configurable: true });
  };
  window.__month = () => { __close(); s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  window.__line = () => { const P = plan27514(); return { v: P.L.out.find(l => l.id === 'lifestyle')?.v || 0, note: P.L.out.find(l => l.id === 'lifestyle')?.note || '', left: P.left, P }; };
  window.__has = () => typeof lifestyleLevels282 === 'object';
}

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];

  // ---------- 1. Строка на экране = списанное; три уровня; monthlyBudget ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us' });
    const r = await pg.evaluate(() => {
      __adult({ salary: 3 });
      const has = __has(), out = { has, months: [] };
      __trace();
      const rand = Math.random; Math.random = __calm(rand);
      try {
        for (let m = 0; m < 4; m++) {
          const L = __line(), b = monthlyBudget(), c0 = s.cash; __log.length = 0; __month();
          const life = __log.filter(x => /charge282/.test(x.st)).reduce((n, x) => n - x.d, 0);
          out.months.push({ line: L.v, charged: life, left: L.left, free: b.free, delta: s.cash - c0, budgetLife: b.lifestyle282, note: L.note });
        }
      } finally { Math.random = rand; }
      if (has) {
        const lv = {}, tg = {}; for (const k of ['modest', 'usual', 'lavish']) { const x = next282(k); lv[k] = x?.amount || 0; tg[k] = x?.target || 0; }
        out.levels = lv; out.targets = tg; out.share = Object.fromEntries(Object.entries(lifestyleLevels282).map(([k, v]) => [k, v.share]));
        const r0 = next282(); out.free = r0.free; out.target = r0.target;
        // Каждый уровень на один месяц с того же состояния.
        const snap = JSON.stringify(s), keep = s; out.charged = {};
        for (const k of ['modest', 'usual', 'lavish']) {
          s = JSON.parse(snap); setLifestyle282(k); const L = __line().v, c0 = s.cash; Math.random = __calm(rand);
          try { __month(); } finally { Math.random = rand; }
          out.charged[k] = { line: L, paid: s.lifestyle282.paid, mood: s.mood };
        }
        s = keep;
        // Случайные числа игры расчёт не тратит, даже когда по пути впервые дописывается новый человек (enrichLife).
        { const p = person('Друг', 30, 'f', s.country); s.people.push(p); const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
          try { next282(); monthlyBudget(); plan27514(); forecast27514(6); } finally { Math.random = orig; } out.rnd = n; }
        // Перед пенсией: с 50 лет доля плавно ниже (×0,6 к 67), с пенсии — прежняя.
        const ageKeep = s.age, ag = {}; for (const a of [40, 50, 60, 66]) { s.age = a; ag[a] = next282().target; } s.age = ageKeep;
        out.age = { ag, f60: lifestyleAgeShare282(60), f66: lifestyleAgeShare282(66), f67: lifestyleAgeShare282(67), f49: lifestyleAgeShare282(49) };
        // Цена: monthlyBudget с образом жизни (строки месяца и график долгов ещё раз) и без него.
        const ms = f => { const t0 = performance.now(); for (let i = 0; i < 40; i++) f(); return (performance.now() - t0) / 40; };
        out.ms = { with: ms(() => monthlyBudget()), without: ms(() => { quiet282++; try { monthlyBudget(); } finally { quiet282--; } }) };
      }
      return out;
    });
    check(r.has, 'lifestyle282.js подключён (lifestyleLevels282)');
    const bad = r.months.filter(m => !(m.line > 0) || !near(m.line, m.charged) || !near(m.left, m.delta, 1.5) || !near(m.free, m.delta, 1.5));
    check(r.has && !bad.length, 'строка «Образ жизни» = списанное, «Остаётся» и monthlyBudget = факт (4 месяца)', r.months.map(m => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v) : v]))));
    if (r.has) check(r.rnd === 0, 'расчёт образа жизни, monthlyBudget, экран и прогноз не тратят случайные числа игры (' + r.rnd + ')', r.rnd);
    if (r.age) { const g = r.age.ag; check(near(g[50], g[40], 1) && near(g[60], g[40] * r.age.f60, 2) && g[66] < g[60] && r.age.f49 === 1 && r.age.f67 === 1 && Math.abs(r.age.f66 - (1 - .4 * 16 / 17)) < 1e-9, 'перед пенсией доля ниже: 50 — как в 40, 60 — ×' + r.age.f60.toFixed(2) + ', 66 — ×' + r.age.f66.toFixed(2) + ', с 67 — прежняя', r.age); }
    if (r.ms) note('monthlyBudget: ' + r.ms.with.toFixed(2) + ' мс с образом жизни, ' + r.ms.without.toFixed(2) + ' мс без него');
    if (r.months[0]) note('США, 3 средние зарплаты: образ жизни ' + Math.round(r.months[0].line) + '/мес. (' + r.months[0].note + '), остаётся ' + Math.round(r.months[0].left));
    if (r.levels) {
      const { modest, usual, lavish } = r.levels;
      check(modest > 0 && modest < usual && usual < lavish, 'три уровня — разный расход: ' + [modest, usual, lavish].map(Math.round).join(' < '), r.levels);
      check(near(usual, r.share.usual * r.free, 1) && near(r.targets.modest, r.share.modest * r.free, 1) && near(r.targets.lavish, r.share.lavish * r.free, 1), 'цель уровня — доля свободных денег (' + Math.round(r.free) + '): ' + ['modest', 'usual', 'lavish'].map(k => Math.round(r.targets[k])).join(' / '), r);
      const ch = r.charged;
      check(near(ch.modest.line, ch.modest.paid) && near(ch.lavish.line, ch.lavish.paid) && ch.modest.paid < ch.usual.paid && ch.usual.paid < ch.lavish.paid, 'каждый уровень списывает то, что показано', ch);
      check(ch.lavish.mood > ch.usual.mood && ch.modest.mood === ch.usual.mood, 'настроение: «С размахом» — плюс, «Скромно» — без штрафа', ch);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 2. Привыкание: увольнение и новая работа ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      __adult({ salary: 3, cashK: 40 });
      if (!__has()) return null;
      const rand = Math.random; Math.random = __calm(rand); const a = [];
      try {
        for (let m = 0; m < 2; m++) { __month(); a.push(s.lifestyle282.amt); }
        const inc0 = s.lifestyle282.inc, share = s.lifestyle282.share;
        const job = s.job; s.job = null; s.workHours = 0; const nx = next282(), must = nx.inc + nx.irr - nx.free, incNow = nx.inc + nx.irr;
        for (let m = 0; m < 7; m++) { const line = __line().v; __month(); a.push(s.lifestyle282.amt); a.line ??= line; }
        const tgt = next282().target;
        s.job = job; const back = next282().target; __month(); a.push(s.lifestyle282.amt);
        // Кредит: платёж — новый обязательный расход, образ жизни урезается в тот же месяц, без привычки.
        __month(); const before = s.lifestyle282.amt; takeBank(Math.round(c().wage * .3), .09, 36); __close();
        const loan = next282(); __month();
        return { a, tgt, back, line1: a.line, inc0, share, must, incNow, keep: lifestyleKeepInc282, loan: { before, amount: s.lifestyle282.amt, target: loan.target, debt: loan.debt } };
      } finally { Math.random = rand; }
    });
    if (!r) check(false, 'привыкание: нет lifestyle282');
    else {
      const a = r.a, pre = a[1], m1 = a[2], m6 = a[7];
      const want1 = r.share * Math.max(0, r.incNow + (r.inc0 - r.incNow) * r.keep - r.must);
      check(pre > 0 && m1 < pre && m1 > pre * .4 && near(m1, want1, 2) && near(r.line1, m1, 1), 'после увольнения расход падает не сразу: ' + Math.round(pre) + ' → ' + Math.round(m1) + ' (привычный доход ×0,8 минус обязательное), и экран это показывает', a.map(Math.round));
      check(a.slice(2, 9).every((v, i, x) => !i || v <= x[i - 1] + .5) && a[8] < pre * .15, 'примерно за полгода расход почти ушёл: ' + a.slice(2, 9).map(Math.round).join(', '), a.map(Math.round));
      check(near(a[9], r.back, 1) && a[9] > pre * .8, 'новая работа — расход вырос сразу, до цели без привычки (' + Math.round(a[9]) + ')', a.map(Math.round));
      check(near(a[8], 0, 1) || a[8] < pre * .1, 'без работы цель — ноль', a.map(Math.round));
      check(r.loan.debt > 0 && r.loan.amount < r.loan.before && near(r.loan.amount, r.loan.target, 1), 'кредит: платёж урезает образ жизни сразу (' + Math.round(r.loan.before) + ' → ' + Math.round(r.loan.amount) + ')', r.loan);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 3. Старое сохранение, «Скромно» после «С размахом», переезд ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl' });
    const r = await pg.evaluate(() => {
      __adult({ salary: 2.5, cashK: 20 });
      if (!__has()) return null;
      const rand = Math.random; Math.random = __calm(rand); const out = {};
      try {
        // Старое сохранение: поля нет.
        delete s.lifestyle282;
        const line = __line().v; const tgt = next282().target; __month();
        out.old = { line, tgt, first: s.lifestyle282.amt, level: s.lifestyle282.level }; __month(); out.old.second = s.lifestyle282.amt;
        // Загрузка: поле создаётся со значением по умолчанию.
        delete s.lifestyle282; if (typeof loadCharacter === 'function') { try { life282(); } catch (e) {} } out.created = s.lifestyle282 && s.lifestyle282.level;
        __month();
        // «С размахом» → «Скромно»: снижение постепенно.
        setLifestyle282('lavish'); __month(); const hi = s.lifestyle282.amt; setLifestyle282('modest'); const t = next282(); __month();
        out.down = { hi, target: t.target, next: s.lifestyle282.amt, keep: lifestyleKeepShare282, menu: (() => { lifestyleMenu282(); const h = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent).find(x => /^Скромно/.test(x)) || ''; __close(); return h; })() };
        // Переезд в Японию: привычка — по курсу.
        setLifestyle282('usual'); __month(); __month();
        const sm = s.lifestyle282.inc, tg = s.lifestyle282.target, fx = fxRate86('nl', 'jp');
        const prevCountry = s.country; s.cash *= fx; s.country = 'jp'; s.job.salary *= fx; if (s.job.workplace) s.job.workplace.country = 'jp';
        activateHome(); s.housing.city = residenceCity(); moveHome('rent', cities.jp[0], 'center'); __close();
        const st = life282(); out.move = { sm, tg, tgAfter: st.target, fx, after: st.inc, country: st.country, costJp: c().cost / 12 };
        const L = __line(); __month();
        out.move.line = L.v; out.move.paid = s.lifestyle282.paid; out.move.prevCountry = prevCountry;
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'старое сохранение: нет lifestyle282');
    else {
      check(r.old.level === 'usual' && near(r.old.first, r.old.tgt, 1) && near(r.old.line, r.old.first, 1) && near(r.old.second, r.old.first, r.old.first * .03), 'старое сохранение: «Как все», первый месяц = текущая цель (' + Math.round(r.old.first) + '), второй такой же (' + Math.round(r.old.second) + ')', r.old);
      check(r.created === 'usual', 'поле создаётся со значением по умолчанию', r.created);
      check(r.down.next < r.down.hi && r.down.next > r.down.target + 1 && near(r.down.next, r.down.target + (r.down.hi - r.down.target) * r.down.keep, r.down.hi * .03) && r.down.keep <= .45 && /со временем — /.test(r.down.menu), '«С размахом» → «Скромно»: снижение месяца за два, в окне — «со временем — N/мес.» (' + Math.round(r.down.hi) + ' → ' + Math.round(r.down.next) + ', цель ' + Math.round(r.down.target) + ')', r.down);
      const m = r.move;
      check(m.country === 'jp' && near(m.after, m.sm * m.fx, Math.max(1, m.sm * m.fx * 1e-6)) && near(m.tgAfter, m.tg * m.fx, Math.max(1, m.tg * m.fx * 1e-6)), 'переезд: привычный доход и цель пересчитаны по курсу (' + Math.round(m.sm) + ' € → ' + Math.round(m.after) + ' ¥)', m);
      check(near(m.line, m.paid, 1) && m.paid > 0 && m.paid < m.costJp * 3, 'первый месяц в новой стране — в её валюте, без скачка (' + Math.round(m.paid) + ' ¥, месячные расходы страны ' + Math.round(m.costJp) + ')', m);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 4. Прогноз = факт: привычка снижается, денег не хватает ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us' });
    const r = await pg.evaluate(() => {
      __adult({ salary: 3, cashK: 30 });
      if (!__has()) return null;
      const rand = Math.random; Math.random = __calm(rand); const out = {};
      try {
        __month(); __month();
        // Без случайных трат (числа от 0,5): разовый расход месяца вне бюджета прогноз не знает.
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        // Без работы, привычка высокая: прогноз ведёт снижение.
        s.job = null; s.workHours = 0;
        let F = forecast27514(6), fact = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); }
        out.a = { F: F.map(f => f.cash), fact, ls: F.map(f => f.lifestyle282) };
        // Зарплата упала втрое, на счёте почти ничего: привычка больше свободных денег — образ жизни берёт только
        // остаток, в минус не уводит (обычные расходы зарплата покрывает).
        __adult({ salary: 3, cashK: 0 }); __month(); __month(); s.job.salary = Math.round(c().wage * 1.1); s.cash = next282().reserve + c().cost / 12 * .3; out.reserve = next282().reserve;
        /* 294: без вклада и без набежавшей за прошлые месяцы базы налога с процентов — этот налог в день рождения уходит
           после образа жизни, как налог 266 (запас его не предвидит, CHANGES-294); здесь проверяется запас 282 */
        if (s.inf294) { s.inf294.dep = false; const t = tax266(); t.interest294 = 0; t.interestDue294 = 0; }
        // Без случайных трат (числа от 0,5): разовый расход месяца вне бюджета прогноз не знает.
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        F = forecast27514(6); fact = []; const paid = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); paid.push(s.lifestyle282.paid); }
        out.b = { F: F.map(f => f.cash), fact, paid, ls: F.map(f => f.lifestyle282), reserve: out.reserve };
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'прогноз: нет lifestyle282');
    else {
      const d1 = r.a.F.map((v, i) => Math.round(v - r.a.fact[i])), d2 = r.b.F.map((v, i) => Math.round(v - r.b.fact[i]));
      check(d1.every(d => Math.abs(d) <= 2) && r.a.ls[0] > r.a.ls[5], 'прогноз на полгода = факт, пока привычка снижается (разница ' + d1.join(', ') + ')', r.a);
      // Разовая мелкая трата месяца вне бюджета (событие) прогнозу неизвестна: её образ жизни сам покрывает в следующем месяце —
      // разница не копится (не больше 30 и не растёт).
      check(d2.every(d => Math.abs(d) <= 30) && Math.abs(d2[5]) <= Math.max(2, ...d2.map(Math.abs)), 'прогноз = факт, когда денег не хватает (разница ' + d2.join(', ') + ')', r.b);
      check(r.b.paid.some((p, i) => p > 0 && p < r.b.ls[i] - 1) && r.b.fact.every(v => v >= r.b.reserve - 30), 'денег мало: на образ жизни — только сверх запаса на два месяца расходов, счёт не ниже запаса', r.b);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 5. Бедные, безработные, на деньги родителей, партнёр, гонорары ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ma' });
    const r = await pg.evaluate(() => {
      __adult({ salary: .6 });
      if (!__has()) return null;
      const out = {};
      out.poor = next282(); out.poorLine = __line().v;
      s.job = null; s.workHours = 0; out.jobless = next282().amount;
      // На деньги родителей: живёт у мамы без работы.
      const mom = s.people.find(p => p.alive && p.role === 'Мать');
      if (mom) { mom.country = s.country; mom.city18 = residenceCity(); try { moveHome('parents', residenceCity(), s.housing.area, null, mom.id); } catch (e) {} __close(); }
      out.parents = { mode: s.housing.mode, amount: next282().amount };
      // Карьерист с партнёром: доход — своя зарплата и доля партнёра; свободные = доход − все расходы месяца.
      __adult({ salary: 3, partner: true }); { const p = currentPartner(); p.country = s.country; s.housing.occupant = p.id; delete p.bio27; family54().agreements[p.id] = householdDefault54(p); }
      /* 294: проценты по вкладу образ жизни не видит (не тратятся «на жизнь») — их строки в «свободных» нет */
      const P = plan27514(), r0 = next282(), inc = P.L.inc.filter(l => l.id !== 'deposit294').reduce((n, l) => n + l.v, 0), outL = P.L.out.filter(l => l.id !== 'lifestyle').reduce((n, l) => n + l.v, 0);
      out.partner = { free: r0.free, calc: inc - outL - P.pay, partnerLine: P.L.inc.find(l => l.id === 'partner')?.v || 0, amount: r0.amount };
      // Гонорары: 12 000 за месяц — среднее за год после налога.
      __month(); const before = next282().amount; tax266().creative += c().cost; const after = next282();
      out.creative = { before, after: after.amount, irr: after.irr, want: c().cost / 12 * (1 - taxRate266()) };
      // Банк не видит образ жизни: monthlyBudget с образом жизни, canBank — как без него.
      const b = monthlyBudget(); out.bank = { life: b.lifestyle282, free: b.free, dep: b.deposit294 || 0 }; /* 294: проценты банк тоже не видит (quiet282) */
      quiet282++; try { out.bank.quiet = monthlyBudget().free; } finally { quiet282--; }
      const amount = Math.round(c().wage * .3); out.bank.ok = canBank(amount, .09, 36); out.bank.need = installment(amount, .09, 36) * 1.15;
      return out;
    });
    if (!r) check(false, 'бедные: нет lifestyle282');
    else {
      note('Марокко, 0,6 средней зарплаты: свободных ' + Math.round(r.poor.free) + ', образ жизни ' + Math.round(r.poor.amount));
      check(r.poor.amount < Math.max(1, r.poor.free * .8) && r.jobless === 0 && r.parents.amount === 0, 'бедный — расход по свободным деньгам, без работы и у родителей без дохода — ноль', r);
      check(r.partner.partnerLine > 0 && near(r.partner.free, r.partner.calc, 1), 'партнёр: его доля — в доходе, общие расходы — целиком, без двойного счёта (' + Math.round(r.partner.free) + ')', r.partner);
      check(near(r.creative.irr, r.creative.want, 1) && r.creative.after > r.creative.before, 'гонорары — скользящее среднее после налога (' + Math.round(r.creative.irr) + ')', r.creative);
      check(r.bank.life > 0 && near(r.bank.quiet, r.bank.free + r.bank.life - r.bank.dep, 1) && r.bank.ok === (r.bank.quiet >= r.bank.need), 'банк смотрит бюджет без образа жизни', r.bank);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 6. 24 месяца без NaN: без дохода, минус на счёте, пенсия, смерть ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'br' });
    const r = await pg.evaluate(() => {
      const rand = Math.random; Math.random = __calm(rand); const bad = [], seen = [];
      const chk = tag => { const st = s.lifestyle282; for (const v of [s.cash, s.mood, st?.inc ?? 0, st?.share ?? 0, st?.amt ?? 0, st?.paid ?? 0, st?.irr?.rate ?? 0]) if (!Number.isFinite(v)) bad.push(tag + ' ' + v); try { const P = plan27514(); if (!Number.isFinite(P.left)) bad.push(tag + ' plan'); for (const f of forecast27514(6)) if (!Number.isFinite(f.cash)) bad.push(tag + ' fc'); } catch (e) { bad.push(tag + ' ' + e.message); } };
      try {
        __adult({ salary: 2.5, cashK: 2, age: 64 });
        for (let m = 0; m < 24; m++) {
          if (m === 3) { s.job = null; s.workHours = 0; }
          if (m === 6) s.cash = -c().cost;
          if (m === 9) tax266().business += c().cost * 2;
          __month(); chk('m' + m); seen.push(Math.round(s.lifestyle282?.amt || 0));
        }
        const age = s.age;
        s.dead = true; let ok = true; try { monthlyFinance(); monthlyBudget(); } catch (e) { ok = false; }
        return { bad, seen, age, ok, pension: lines27514().inc.map(l => l.label) };
      } finally { Math.random = rand; }
    });
    check(!r.bad.length && r.ok, '24 месяца без NaN: без дохода, минус на счёте, своё дело, пенсия (' + r.age + ' лет), после смерти', r);
    note('образ жизни по месяцам: ' + r.seen.join(' '));
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 7. Экран «Финансы»: кнопка, выбор уровня, телефон ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', viewport: { width: 390, height: 844 } });
    const r = await pg.evaluate(async () => {
      __adult({ salary: 3 });
      const wait = () => new Promise(r => setTimeout(r, 40));
      __close(); financeMenu(); await wait();
      const m = $('#modal'), btn = () => [...m.querySelectorAll('.setopts273 button, .options button')].find(b => /^Образ жизни · /.test(optLabel273(b)));
      const b = btn(), out = { label: b && optLabel273(b), hint: b?.textContent || '', line: [...m.querySelectorAll('.bud27514 .ln27514')].map(x => x.textContent).find(t => /Образ жизни/.test(t)) || '', title: m.querySelector('.set273 h4')?.textContent };
      out.want = typeof next282 === 'function' ? money(next282().amount) : '';
      if (b) { b.click(); await wait(); out.menu = m.querySelector('h2')?.textContent; const opts = [...m.querySelectorAll('.options button')].map(x => x.textContent); out.opts = opts;
        const pick = [...m.querySelectorAll('.options button')].find(x => /^Скромно/.test(optLabel273(x))); if (pick) { pick.click(); await wait(); }
        out.after = { title: m.querySelector('h2')?.textContent, label: btn() && optLabel273(btn()), level: s.lifestyle282?.level };
      }
      out.hscroll = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1;
      return out;
    });
    check(r.label === 'Образ жизни · Как все' && r.hint.includes(r.want) && r.line.includes(r.want), '«Финансы»: кнопка «Образ жизни · Как все» с суммой месяца, строка «Образ жизни» — та же сумма (' + r.want + ')', r);
    check(r.menu === 'Образ жизни' && (r.opts || []).length >= 4 && r.after?.title === 'Финансы' && r.after.label === 'Образ жизни · Скромно' && r.after.level === 'modest', 'выбор уровня — без подтверждения, сразу обратно в «Финансы»', r);
    check(!r.hscroll, 'телефон: без горизонтальной прокрутки');
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 9. По проверке: «что произошло», гонорар, сдача жилья, запас, просрочка, пометки ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      __adult({ salary: 2.5, cashK: 2 });
      if (!__has()) return null;
      const out = {}, rand = Math.random, calm = () => { Math.random = __calm(seeded269(4242)); };
      try {
        // 1. receiptFinance — всё движение денег месяца, вместе с образом жизни.
        const mf = monthlyFinance; monthlyFinance = function (...a) { const b = s.cash; const x = mf.apply(this, a); window.__mf = s.cash - b; return x; };
        calm(); __month(); monthlyFinance = mf;
        out.receipt = { rf: s.clock.receiptFinance, mf: window.__mf, paid: s.lifestyle282.paid };
        // 2. Один гонорар F: «С размахом» — денег в итоге не меньше, чем без него; «Как все» — на жизнь ≈ доля.
        const snap = JSON.stringify(s), keep = s, F = c().cost * .5;
        const run = (level, fee) => { s = JSON.parse(snap); setLifestyle282(level); if (fee) { s.cash += F; tax266().creative += F; } calm(); let spent = 0; for (let i = 0; i < 36; i++) { __month(); spent += s.lifestyle282.paid; } return { cash: s.cash, spent }; };
        const L0 = run('lavish', false), L1 = run('lavish', true), U0 = run('usual', false), U1 = run('usual', true);
        out.fee = { F, net: F * (1 - taxRate266()), lavish: L1.cash - L0.cash, usualShare: (U1.spent - U0.spent) / (F * (1 - taxRate266())), share: lifestyleLevels282.usual.share };
        // Пометка о гонорарах.
        s = JSON.parse(snap); tax266().creative += F; calm(); __month(); out.feeNote = __line().note;
        // 3. Сдаёт квартиру на «С размахом»: налог сдачи — в обязательном, недоимки нет.
        s = JSON.parse(snap); setLifestyle282('lavish');
        const m = market41('buy', 'flat', residenceCity()); const q = m.listings.find(q => validListing41(q, 'buy')); s.cash += q.purchase * 1.05; buyHouse41(q); __close();
        const p = s.properties.find(p => p.id !== s.housing.propertyId); if (p) p.rented = true;
        s.cash = c().cost / 12 * 2; s.birthMonth = (s.clock.month + 7) % 12; calm();
        const ar = []; for (let i = 0; i < 20; i++) { __month(); ar.push(Math.round(tax266().arrears)); }
        out.rent = { rented: !!p, arrears: ar, line: __line().P.L.inc.find(l => l.id === 'rentout')?.v || 0 };
        // 5–6. Запас: денег мало — строка = остаток сверх запаса, «Остаётся» не «не хватает» из-за образа жизни.
        s = JSON.parse(snap); calm(); __month(); const n0 = next282(); s.cash = n0.reserve - n0.flow + n0.amount * .4;
        const L = __line(), c0 = s.cash; __month();
        out.cap = { line: L.v, note: L.note, left: L.left, paid: s.lifestyle282.paid, amount: s.lifestyle282.amt, cash: s.cash, reserve: n0.reserve, flow: n0.flow, delta: s.cash - c0 };
        // 7. Просроченный счёт без графика: образа жизни нет, safeRepayment61 — как без 282.
        s = JSON.parse(snap); calm(); __month();
        s.debts.push({ id: 'bill-282', type: 'bill32', country: s.country, creditor32: 'Бытовые счета · ' + s.country, billKind32: 'basics', balance: c().cost * .03, principal: c().cost * .03, due: s.clock.ticks + 1, started: s.clock.ticks - 2, rate: 0, payment: 0, paid: 0, missed: 0, status32: 'overdue', history32: [] });
        const safe = typeof safeRepayment61 === 'function' ? safeRepayment61() : null; const safe0 = typeof safeRepayment61 === 'function' ? Math.max(0, Math.min(billDebts61().reduce((n, d) => n + d.balance * debtRatio(d), 0), expenseAvailable231() - Math.max(0, monthlyBudget().cost - (monthlyBudget().lifestyle282 || 0)))) : null;
        const nx = next282(); out.overdue = { paid: nx.paid, amount: nx.amount, reserve: nx.reserve, bill: c().cost * .03, cash: s.cash, flow: nx.flow, budget: monthlyBudget().lifestyle282, safe, safe0 };
        // 8. Пометка «снижаются постепенно» — только когда привычный заработок выше нынешнего.
        s = JSON.parse(snap); calm(); __month(); out.noteSteady = __line().note; s.job.salary *= .6; out.noteDrop = __line().note;
        s = keep;
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'по проверке: нет lifestyle282');
    else {
      check(r.receipt.paid > 0 && near(r.receipt.rf, r.receipt.mf, .5), '«Что произошло»: образ жизни — часть движения денег месяца (receiptFinance), не цена события', r.receipt);
      check(r.fee.lavish >= -1, '«С размахом»: гонорар ' + Math.round(r.fee.F) + ' — денег в итоге не меньше, чем без него (+' + Math.round(r.fee.lavish) + ' за 3 года)', r.fee);
      check(r.fee.usualShare > .6 && r.fee.usualShare <= r.fee.share + .02, '«Как все»: из гонорара на жизнь — около доли (' + r.fee.usualShare.toFixed(2) + ' чистого за 3 года, доля ' + r.fee.share + ')', r.fee);
      check(/из гонораров и дела — в среднем/.test(r.feeNote), 'строка объясняет: «из гонораров и дела — в среднем N/мес.»', r.feeNote);
      check(r.rent.rented && r.rent.arrears.every(a => a === 0), 'сдаёт квартиру на «С размахом»: недоимки налога нет (' + r.rent.arrears.slice(-3).join(', ') + ')', r.rent);
      check(r.cap.amount > r.cap.line + 1 && near(r.cap.line, r.cap.paid, 1) && r.cap.cash >= r.cap.reserve - 1 && r.cap.left >= 0 && /только сверх запаса/.test(r.cap.note), 'денег мало: строка = остаток сверх запаса на два месяца (' + Math.round(r.cap.line) + ' из ' + Math.round(r.cap.amount) + '), «Остаётся» не в минусе', r.cap);
      check(r.overdue.reserve >= r.overdue.bill && r.overdue.paid <= Math.max(0, r.overdue.cash + r.overdue.flow - r.overdue.reserve) + .5 && near(r.overdue.budget, r.overdue.paid, .5) && r.overdue.safe === r.overdue.safe0, 'просроченный счёт: деньги на него образ жизни не трогает (в запасе), «Погасить с резервом» — как без 282', r.overdue);
      check(!/постепенно/.test(r.noteSteady) && /постепенно/.test(r.noteDrop), 'пометка «снижаются постепенно» — только когда заработок упал', [r.noteSteady, r.noteDrop]);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 10. Увольнение у мамы (de, 0,45 средней зарплаты): когда пойдут счета ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random;
      __adult({ salary: .45, cashK: .1, age: 24 });
      const mom = s.people.find(p => p.alive && p.role === 'Мать');
      if (mom) { mom.country = s.country; mom.city18 = residenceCity(); mom.privateCash = c().cost * 3; try { moveHome('parents', residenceCity(), s.housing.area, null, mom.id); } catch (e) {} __close(); }
      const snap = JSON.stringify(s), keep = s;
      const bills = () => s.debts.filter(d => d.type === 'bill32' && d.balance > .01).length;
      const run = share => {
        s = JSON.parse(snap); const was = lifestyleLevels282.usual.share; lifestyleLevels282.usual.share = share; Math.random = __calm(seeded269(77));
        const out = { mode: s.housing.mode, work: [], after: [], cash: [] };
        try {
          for (let i = 0; i < 18; i++) { __month(); out.work.push(bills()); }
          out.atLoss = s.cash; s.job = null; s.workHours = 0;
          for (let i = 0; i < 18; i++) { __month(); out.after.push(bills()); out.cash.push(Math.round(s.cash)); }
        } finally { lifestyleLevels282.usual.share = was; Math.random = rand; }
        out.first = out.after.findIndex(n => n > 0); return out;
      };
      const base = run(0), now = run(lifestyleLevels282.usual.share); s = keep;
      return { base, now };
    });
    if (!r) check(false, 'у мамы: нет lifestyle282');
    else {
      note('у мамы (de, 0,45 зарплаты), 18 мес. работы, потом без работы: без образа жизни на счёте ' + Math.round(r.base.atLoss) + ', первый неоплаченный счёт — ' + (r.base.first < 0 ? 'нет за 18 мес.' : 'через ' + (r.base.first + 1) + ' мес.') + '; с образом жизни ' + Math.round(r.now.atLoss) + ', ' + (r.now.first < 0 ? 'нет за 18 мес.' : 'через ' + (r.now.first + 1) + ' мес.'));
      check(r.now.work.every((n, i) => n <= r.base.work[i]) && (r.now.first < 0 || r.now.first >= 2), 'у мамы: пока работает — счетов не больше, чем без образа жизни; после увольнения — не раньше чем через 2 месяца (запас)', r);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 11. По второй проверке: недоимка, первый месяц пенсии, прогноз с недоимкой, «Остаётся» с гонорарами ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const out = {}, rand = Math.random, calm = () => { Math.random = (r0 => () => .5 + .49 * r0())(seeded269(5151)); };
      try {
        // 1. Недоимка сразу после дня рождения: за год откладывается ≈ 1,1·недоимки, образ жизни ровный.
        /* 294: этот год — без индекса (window.__inf294Off на время части): «образ жизни ровный» сравнивает суммы через
           январь, а в январе цены и расходы делают шаг */
        window.__inf294Off = true;
        try {
        __adult({ salary: 2.5, cashK: 20 }); calm(); __month();
        s.birthMonth = s.clock.month; const A = c().cost * .2; tax266().arrears = A;
        const ar = [], am = [];
        for (let i = 0; i < 12; i++) { const n = next282(); ar.push(n.arrears); am.push(n.amount); if (i < 11) __month(); }
        out.arrears = { A, sum: ar.reduce((a, b) => a + b, 0), min: Math.min(...am), max: Math.max(...am), ar: ar.map(Math.round) };
        } finally { window.__inf294Off = __infOff0; }
        // 3. Прогноз после дня рождения в окне: недоимка оплачена — прогноз = факт.
        __adult({ salary: 2.5, cashK: 20 }); calm(); __month();
        s.birthMonth = (s.clock.month + 2) % 12; tax266().arrears = c().cost * .2;
        const F = forecast27514(6), fact = []; for (let i = 0; i < 6; i++) { __month(); fact.push(s.cash); }
        out.fc = { d: F.map((f, i) => Math.round(f.cash - fact[i])), arrearsAfter: tax266().arrears };
        // 4. «Остаётся» с гонорарами раз в квартал.
        __adult({ salary: 1.3, cashK: 3 }); calm();
        const fee = c().wage / 12 * 6;
        for (let i = 0; i < 12; i++) { if (i % 3 === 0) { s.cash += fee; tax266().creative += fee; } __month(); }
        const P = plan27514(), n4 = next282();
        out.left = { left: P.left, irr: n4.irr };
        return out;
      } finally { Math.random = rand; }
    });
    // 4. Окно «Финансы»: «Остаётся» с гонорарами — «≈ N/мес.», не «не хватает» при положительном потоке.
    const w = await pg.evaluate(async () => {
      if (!__has()) return null;
      __close(); financeMenu(); await new Promise(r => setTimeout(r, 40));
      const rows = Object.fromEntries([...document.querySelectorAll('#modal .top273 .row273')].map(x => [x.querySelector('dt')?.textContent, x.querySelector('dd')?.textContent || '']));
      const P = plan27514(), n = next282(); __close();
      return { left: rows['Остаётся'] || '', flow: P.left + n.irr, irr: n.irr, line: P.left };
    });
    // 2. Первый месяц пенсии (США, 3 средние зарплаты): не выше, чем в 66.
    const p2 = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random; Math.random = (r0 => () => .5 + .49 * r0())(seeded269(6161));
      try {
        __adult({ salary: 3, cashK: 30, age: 66 }); __month(); __month();
        s.birthMonth = (s.clock.month + 1) % 12;
        __month(); const at66 = s.lifestyle282.amt, age66 = s.age;
        __month(); const first = s.lifestyle282.amt, age67 = s.age, job = !!s.job;
        __month(); const second = s.lifestyle282.amt;
        return { at66, first, second, age66, age67, job };
      } finally { Math.random = rand; }
    });
    if (!r) check(false, 'по второй проверке: нет lifestyle282');
    else {
      check(near(r.arrears.sum, 1.1 * r.arrears.A, 1) && r.arrears.max - r.arrears.min < r.arrears.max * .01 + 1, 'недоимка: за год откладывается 1,1 × недоимки (' + Math.round(r.arrears.sum) + ' из ' + Math.round(r.arrears.A) + '), образ жизни ровный', r.arrears);
      check(r.fc.d.every(d => Math.abs(d) <= 2), 'прогноз с недоимкой и днём рождения в окне = факт (разница ' + r.fc.d.join(', ') + ')', r.fc);
      // «Остаётся» на экране — отдельной проверкой ниже, по окну.
      note('гонорары раз в квартал: месяц по строкам ' + Math.round(r.left.left) + ', в среднем с гонорарами ' + Math.round(r.left.irr));
    }
    if (!p2) check(false, 'первый месяц пенсии: нет lifestyle282');
    else check(p2.age67 === 67 && !p2.job && p2.first <= p2.at66 + .5 && p2.second <= p2.first + .5, 'первый месяц пенсии: образ жизни не выше, чем в 66 (' + Math.round(p2.at66) + ' → ' + Math.round(p2.first) + ' → ' + Math.round(p2.second) + ')', p2);
    if (w) check(w.irr >= .5 && w.flow >= 0 && /^≈ /.test(w.left) && !/не хватает/.test(w.left) && /с гонорарами и делом в среднем/.test(w.left), '«Остаётся» с гонорарами: «' + w.left.slice(0, 80) + '» (месяц по строкам ' + Math.round(w.line) + ')', w);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 8. Оформление ----------
  {
    const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    if (!BASE) {
      const order = ['fixes27514.js', 'fixes27525.js', 'fixes27530.js', 'lifestyle282.js', 'bootstrap61.js'].map(f => idx.indexOf('src="' + f));
      check(order.every(i => i > 0) && order.every((v, i) => !i || order[i - 1] < v), 'lifestyle282.js — после fixes27514/27525/27530, перед bootstrap61.js');
      check(/"lifestyle282\.js"/.test(assets) && !/\s/.test(assets.trim()), 'lifestyle282.js — в offline-assets.json (одна строка без пробелов)');
      check(/life-offline-(3\d\d|282|275\.(3[6-9]|[4-9]\d)|28[3-9]|29\d|277\.[2-9])[.\da-z]*'/ /* 275.42: и 275.4x; 275.45: и 287.2 */.test(worker), 'кэш офлайна — life-offline-282 (с 275.36 — новее)');
      const src = fs.readFileSync(path.join(ROOT, 'lifestyle282.js'), 'utf8');
      check(!/\(\?<[!=]/.test(src), 'без lookbehind в регулярках');
    }
  }

  check(!errorsAll.length, 'ошибок на странице нет', errorsAll.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без lifestyle282.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
