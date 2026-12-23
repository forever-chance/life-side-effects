// Проверки сборки 283 «Пенсии и пособия» (pensions283-data.js, pensions283.js). Без сервера: node tools/verify283_pensions.js
// BASE=1 — index.html без этих файлов: проверки пенсий и пособий падают, остальное (нет NaN, бюджет = факт) проходит.
// • Возраст выхода по стране, полу и году (retireAge283), конец работы — не раньше пенсии страны.
// • Размер: средняя за карьеру, неполный стаж, минимальная пенсия, без минимального стажа — нет; стаж ЕС суммируется.
// • Пособие по безработице: с месяца после потери работы, срок по стажу, потолок, ушедший сам (по стране), студенту — нет;
//   потом социальная помощь (нуждаемость, партнёр с доходом). Записи «Пособие по безработице» / «Пособие закончилось».
// • Пенсия в возраст страны, досрочный выход со снижением, вдовья пенсия, банк видит только пенсию.
// • Строки «Финансов» = то, что списал месяц; monthlyBudget = факт; прогноз = факт через выход на пенсию и конец пособия.
// • Старое сохранение: пенсионер — не меньше прежней суммы; безработный в Нидерландах — без пособия задним числом.
// • Продолжение жизни; 24 месяца без NaN; случайные числа игры не тратятся; экран «Пенсия и пособия», телефон.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('note ' + t);
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;

async function page(browser, { country = 'de', seed = +(process.env.SEED || 283), viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    // 275.44: таймеры и обработчики событий берут случайные числа из своего потока (как verify27514): зерно жизни и шансы
    // по h2752 не зависят от того, сколько раз таймер сработал до «Родиться».
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
    let d = 1764000000000; Date.now = () => d++;
  }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="pensions283(-data)?\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await det.beforeBirth(pg);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.__save0 = save; window.__flush0 = typeof flushSave264 === 'function' ? flushSave264 : null;
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  await pg.evaluate(seed => { for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0; window.__seed = seed; }, seed);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

function helpers() {
  window.__has = () => typeof ben283 === 'function' && typeof pensionTable283 === 'object';
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__calm = rand => () => .5 + .49 * rand();
  // Взрослый: работа (зарплата salary × средняя), аренда; стаж — st.rec (если задан), последние 30 месяцев работы.
  window.__adult = (o = {}) => {
    // 275.75: прежде генератор зерна оставался и после __adult — заглушка «.9999» или «спокойный» поток (.5….99: случайные
    // события прогноз не видит), поставленные до __adult, переставали действовать, и в месяце случалась кража
    // (justiceNewTheft91). Генератор зерна — только на время самого __adult.
    const r0 = Math.random;
    try { __adult0(o); } finally { Math.random = r0; }
  };
  window.__adult0 = (o = {}) => {
    Math.random = seeded269(window.__seed || 283);
    o = Object.assign({ salary: 1.2, age: 40, gender: 'm', job: true, cashK: 3 }, o);
    s.gender = o.gender; s.age = o.age; s.birthYear = s.year - s.age; s.birthMonth = (s.clock.month + 6) % 12;
    for (const p of s.people) if (p.alive) p.age += o.age - 18;
    s.job = o.job ? generateJob() : null; if (s.job) s.job.salary = Math.round(c().wage * o.salary);
    activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
    s.cash = c().cost * o.cashK; s.pending = []; s.clock.running = false; s.illness = null;
    if (window.__has()) {
      delete s.pension283; const st = st283(); const T = s.clock.ticks;
      st.rec = o.rec || {}; st.est = false; st.wt = []; for (let k = 30; k >= 1; k--) st.wt.push(T - k);
      st.job = s.job ? { sal: s.job.salary, cc: s.country, tick: T, title: s.job.title } : null;
      st.claim = null; st.ret = null; st.widow = null; st.tick = null;
    }
  };
  window.__month = () => { __close(); s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  window.__plan = () => { const P = plan27514(); return { inc: Object.fromEntries(P.L.inc.map(l => [l.id, l.v])), labels: P.L.inc.map(l => l.label), left: P.left, notes: P.L.inc.map(l => l.note) }; };
  window.__fire = () => { path16().experience.employment.push({ type: 'redundancy', title: s.job.title, end: s.clock.ticks }); s.job = null; s.workHours = null; };
  window.__quit = () => { path16().experience.employment.push({ title: s.job.title, end: s.clock.ticks, reason: 'quit' }); s.job = null; s.workHours = null; };
  // На тике, который спишет ближайший месяц (как строки «Финансов»).
  window.__next = fn => { const x = s.clock; x.ticks++; try { return fn(); } finally { x.ticks--; } };
  window.__logs = n => s.log.slice(0, n || 12).map(e => e.title + ' | ' + e.text);
}

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];

  // ---------- 1. Возраст и размер пенсии ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const A = (cc, y, g) => retireAge283(cc, y, g), out = {};
      out.age = { ru20: [A('ru', 2020, 'm'), A('ru', 2020, 'f')], ru35: [A('ru', 2035, 'm'), A('ru', 2035, 'f')], us24: A('us', 2024, 'm'), de31: A('de', 2031, 'f'), uk46: A('uk', 2046, 'm'),
        it28: A('it', 2028, 'f'), cn40: [A('cn', 2040, 'm'), A('cn', 2040, 'f')], th: A('th', 2070, 'f'), jp25: [A('jp', 2025, 'm'), A('jp', 2025, 'f')], fr32: A('fr', 2032, 'm'), early: A('de', 1980, 'm'),
        all: (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.every(k => pensionTable283[k] && Number.isFinite(A(k, s.year, 'm')) && Number.isFinite(A(k, s.year, 'f'))), n: Object.keys(pensionTable283).filter(k => (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)).includes(k)).length };
      // Конец работы: не раньше 67 и не раньше пенсии страны.
      __adult({ age: 60 }); out.workEnd = workEndAge283(); s.country = 'uk'; const y0 = s.year; s.year = 2050; out.workEndUk = workEndAge283(); s.year = y0; s.country = 'de';
      // Размер: de, 45 лет при средней = 0,53 средней; половина стажа — половина; 0,5 средней — nrrLow; 0,75 — посередине.
      const W = c().wage / 12, set = rec => { s.pension283.rec = rec; return pensionCalc283({ early: false }); };
      s.cash = c().cost * 5; // не нуждается: социальная пенсия (Grundsicherung) не положена
      out.full = set({ de: { m: 540, p: 540, x: 540 } }).amount / W;
      out.half = set({ de: { m: 270, p: 270, x: 270 } }).amount / W;
      out.low = set({ de: { m: 540, p: 540, x: 270 } }).amount / W;
      out.mid = set({ de: { m: 540, p: 540, x: 405 } }).amount / W;
      out.credit = set({ de: { m: 540, p: 270, x: 270 } }).amount / W; // половина стажа — уход за детьми и пособие: средняя — по оплаченным
      s.cash = 0; out.needyFloor = set({ de: { m: 60, p: 60, x: 30 } }); out.needyFloor = out.needyFloor.amount / W;
      // Испания: 20 лет при 0,3 средней — минимальная; 10 лет — меньше минимального стажа, пенсии нет.
      s.country = 'es'; const We = c().wage / 12; s.cash = c().cost * 5;
      out.es20 = set({ es: { m: 240, p: 240, x: 72 } }); out.es20 = { amount: out.es20.amount / We, floor: out.es20.floor / We, contrib: out.es20.contrib / We };
      out.es10 = set({ es: { m: 120, p: 120, x: 120 } }).amount;
      // ЕС: 10 лет в Испании и 10 в Германии — испанский стаж засчитан (20 ≥ 15); 10 в Испании и 10 в США — нет.
      const eu = set({ es: { m: 120, p: 120, x: 120 }, de: { m: 120, p: 120, x: 120 } }), us = set({ es: { m: 120, p: 120, x: 120 }, us: { m: 120, p: 120, x: 120 } });
      out.eu = { es: eu.parts.find(p => p.cc === 'es').amount, de: eu.parts.find(p => p.cc === 'de').amount, esWant: .83 * We * Math.min(1, 240 / 462) * .5, deWant: .53 * countries.de.wage / 12 * Math.min(1, 240 / 540) * .5 };
      out.us = { es: us.parts.find(p => p.cc === 'es').amount, us: us.parts.find(p => p.cc === 'us').amount, usWant: .48 * countries.us.wage / 12 * 120 / 420 * fxRate86('us', 'es') };
      s.country = 'de';
      return out;
    });
    if (!r) { check(false, 'pensions283.js подключён (ben283, pensionTable283)'); }
    else {
      const a = r.age;
      check(a.n === require('./lib/countries').ALL.length /* 360: и kz */ && a.all, 'таблица — все 25 стран, возраст у каждой', a);
      check(a.ru20[0] === 61 && a.ru20[1] === 56 && a.ru35[0] === 65 && a.ru35[1] === 60 && a.us24 === 66.67 && a.de31 === 67 && a.uk46 === 68 && a.it28 === 67.25 && a.cn40[0] === 63 && a.cn40[1] === 58 && a.th === 55 && a.jp25[0] === 65 && a.jp25[1] === 63 && a.fr32 === 64 && a.early === 65,
        'возраст по стране, году и полу: Россия 2020 — 61/56, 2035 — 65/60; США 2024 — 66,67; Германия 2031 — 67; Британия 2046 — 68; Китай 2040 — 63/58; Таиланд — 55', a);
      check(r.workEnd === 67 && r.workEndUk === 68, 'работа сама кончается в 67 или позже, если пенсия страны позже (Британия 2050 — 68)', r);
      check(near(r.full, .53, .001) && near(r.half, .265, .001) && near(r.low, .58 * .5, .001) && near(r.mid, (.58 + .53) / 2 * .75, .001), 'размер: 45 лет при средней — 0,53; половина стажа — половина; 0,5 средней — 0,58 × 0,5; 0,75 средней — посередине', r);
      check(near(r.credit, .53, .001), 'месяцы без заработка (дети, пособие) — стаж, но не снижают среднюю', r.credit);
      check(near(r.needyFloor, .30, .001), 'Германия: мало стажа и денег нет — социальная пенсия 0,30 средней', r.needyFloor);
      check(near(r.es20.amount, .45, .001) && r.es20.contrib < .45 && r.es10 === 0, 'Испания: 20 лет при низком заработке — минимальная (0,45), 10 лет (меньше 15) — пенсии по стажу нет', r);
      check(near(r.eu.es, r.eu.esWant, 1) && near(r.eu.de, r.eu.deWant, 1) && r.us.es === 0 && near(r.us.us, r.us.usWant, 1), 'ЕС: 10 лет в Испании + 10 в Германии — испанский стаж засчитан, каждая платит свою долю; с США — испанской нет, американская по своему стажу', { eu: r.eu, us: r.us });
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 2. Пособие по безработице и социальная помощь ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random; Math.random = __calm(rand); const out = {};
      try {
        __adult({ salary: 1.2, cashK: 3 }); const W = c().wage / 12;
        __month(); __fire();
        const P0 = __plan(), c0 = s.cash; __month();
        out.de = { line: P0.inc.own || 0, label: P0.labels[0], left: P0.left, delta: s.cash - c0, want: Math.min(.6 * s.pension283.claim.sal / 12, .7 * W), claim: s.pension283.claim, log: __logs(6).find(x => /^Пособие по безработице \|/.test(x)) || '' };
        // Потолок: высокая зарплата — 0,7 средней.
        __adult({ salary: 3, cashK: 3 }); __month(); __fire(); out.cap = { v: __next(() => ben283().ub), want: .7 * W };
        // Срок кончился: «Пособие закончилось», дальше социальная помощь, если на счёте меньше полугода расходов.
        __adult({ salary: 1.2, cashK: .3 }); __month(); __fire(); __month(); const cl = s.pension283.claim; out.months = cl.months;
        const F = forecast27514(6);
        s.pension283.claim.start = s.clock.ticks - cl.months + 2; // остался один месяц
        const F2 = forecast27514(6), facts = [], kinds = [];
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        for (let k = 0; k < 6; k++) { s.cash = Math.min(s.cash, c().cost * .3); __month(); facts.push(s.cash); const b = ben283(); kinds.push((b.ub > 0 ? 'u' : '') + (b.assist > 0 ? 'a' : '')); }
        out.end = { kinds, logs: __logs(20).filter(x => /^Пособие закончилось/.test(x)), notes: F2.map(f => f.notes.join(',')), assist: ben283().assist, assistWant: .44 * c().cost / 12 };
        // Нуждаемость: на счёте много — помощи нет; партнёр с доходом — нет.
        s.cash = c().cost; out.rich = ben283().assist;
        s.cash = 0; for (const q of s.people) if (q.role === 'Партнер') q.role = 'Бывший партнер'; const p = person('Партнер', s.age, 'f', s.country); s.people.push(p); enrichPerson(p); s.people.pop(); p.role = 'Партнер'; p.cohabit = true; p.agency55 = { job: { incomeRatio: 1 } }; p.city18 = residenceCity(); p.occupation = 'Инженер'; p.privateCash = c().cost; s.people.push(p); s.housing.occupant = p.id; family54().agreements[p.id] = householdDefault54(p); out.partner = ben283().assist; out.partnerCohabit = p.cohabit; p.alive = false;
        // Студенту — нет.
        __adult({ salary: 1.2 }); __month(); __fire(); s.study = { left: 2, fee: 0 }; out.study = __next(() => ben283().ub); s.study = null; out.nostudy = __next(() => ben283().ub);
        // Ушёл сам: в Германии — через 3 месяца ожидания, в Испании — нет.
        __adult({ salary: 1.2 }); __month(); __quit(); __month(); out.quitDe = { wait: s.pension283.claim.wait, now: ben283().ub, later: (() => { const x = s.clock; x.ticks += 3; const v = ben283().ub; x.ticks -= 3; return v; })() };
        s.country = 'es'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
        __adult({ salary: 1.2, cashK: 3 }); __month(); __quit(); __month(); out.quitEs = { no: s.pension283.claim.no, ub: ben283().ub, log: __logs(8).find(x => /^Без пособия по безработице/.test(x)) || '' };
        // Срок по стажу: 12 месяцев работы за последние 72 — 4 месяца (Испания, треть), 36 — 12.
        __adult({ salary: 1, cashK: 3 }); s.pension283.wt = []; for (let k = 12; k >= 1; k--) s.pension283.wt.push(s.clock.ticks - k); __month(); __fire(); __month(); out.es12 = s.pension283.claim.months;
        __adult({ salary: 1, cashK: 3 }); s.pension283.wt = []; for (let k = 36; k >= 1; k--) s.pension283.wt.push(s.clock.ticks - k); __month(); __fire(); __month(); out.es36 = s.pension283.claim.months;
        __adult({ salary: 1, cashK: 3 }); s.pension283.wt = []; for (let k = 6; k >= 1; k--) s.pension283.wt.push(s.clock.ticks - k); __month(); __fire(); __month(); out.es6 = { no: s.pension283.claim.no, ub: ben283().ub };
        // Мексика: страхования нет.
        s.country = 'mx'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); __adult({ salary: 1 }); __month(); __fire(); __month(); out.mx = { no: s.pension283.claim.no, ub: ben283().ub };
        // Британия: фиксированное пособие — запись без «: .».
        s.country = 'uk'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); __adult({ salary: 1 }); __month(); __fire(); __month(); out.uk = { ub: ben283().ub, want: .14 * c().wage / 12, log: __logs(8).find(x => /^Пособие по безработице/.test(x)) || '' };
        // Переезд в другую страну: работа кончилась переездом — пособия той страны нет, записи о нём нет.
        __adult({ salary: 1 }); __month(); path16().experience.employment.push({ title: s.job.title, end: s.clock.ticks, reason: 'relocation' }); s.job = null; s.workHours = null; s.country = 'fr'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
        const e0 = s.log[0]; __month(); const i0 = s.log.indexOf(e0); out.moved = { no: s.pension283.claim?.no, ub: ben283().ub, logs: s.log.slice(0, i0 < 0 ? 10 : i0).map(e => e.title).filter(t => /пособи/i.test(t)) };
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'пособие: нет pensions283.js');
    else {
      check(r.de.label === 'Пособие по безработице' && near(r.de.line, r.de.want, 1) && near(r.de.left, r.de.delta, 1.5) && r.de.claim.start === r.de.claim.start && /^Пособие по безработице \| .* в месяц до конца /.test(r.de.log),
        'Германия: сокращение — с месяца после потери работы 60% зарплаты (' + Math.round(r.de.line) + '), строка = списанное, запись «Пособие по безработице»', r.de);
      check(near(r.cap.v, r.cap.want, 1), 'потолок: высокая зарплата — не больше 0,7 средней (' + Math.round(r.cap.v) + ')', r.cap);
      check(r.months === 12, 'срок по стажу: 30 месяцев работы — 12 месяцев пособия (Германия)', r.months);
      check(r.end.kinds[0] === 'u' && /a/.test(r.end.kinds[1]) && !/u/.test(r.end.kinds[1]) && r.end.logs.length === 1 && /социальная помощь/.test(r.end.logs[0]) && r.end.notes.some(n => /пособие закончится/.test(n)),
        'срок вышел: одна запись «Пособие закончилось», дальше социальная помощь; прогноз помечает конец пособия', r.end);
      check(near(r.end.assist, r.end.assistWant, 1) && r.rich === 0 && r.partner === 0, 'социальная помощь — 0,44 расходов страны; на счёте год расходов или партнёр с доходом — нет', { a: r.end.assist, w: r.end.assistWant, rich: r.rich, partner: r.partner });
      check(r.study === 0 && r.nostudy > 0, 'студенту пособия нет', r);
      check(r.uk && near(r.uk.ub, r.uk.want, 1) && /^Пособие по безработице \| [^:]* в месяц до конца [^:]*\.$/.test(r.uk.log), 'Британия: фиксированное пособие, запись без «: .»', r.uk);
      check(r.moved && r.moved.no === 'moved' && r.moved.ub === 0 && !r.moved.logs.length, 'переезд в другую страну: пособия прежней страны нет, записи о нём нет', r.moved);
      check(r.quitDe.wait === 3 && r.quitDe.now === 0 && r.quitDe.later > 0 && r.quitEs.no === 'quit' && r.quitEs.ub === 0 && /ушёл с работы сам/.test(r.quitEs.log), 'ушёл сам: Германия — через 3 месяца, Испания — нет (запись «Без пособия по безработице»)', { de: r.quitDe, es: r.quitEs });
      check(r.es12 === 4 && r.es36 === 12 && r.es6.no === 'stazh' && r.es6.ub === 0, 'Испания: срок — треть месяцев работы за 6 лет (12 → 4, 36 → 12), меньше 12 месяцев — пособия нет', r);
      check(r.mx.no === 'none' && r.mx.ub === 0, 'Мексика: страхования от безработицы нет', r.mx);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 3. Пенсия: возраст страны, досрочно, прогноз = факт, банк ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        // Работает в 66, день рождения через 2 месяца: работа кончается в 67, со следующего месяца — пенсия.
        __adult({ salary: 1.5, age: 66, cashK: 6, rec: { de: { m: 480, p: 480, x: 720 } } }); s.birthMonth = (s.clock.month + 2) % 12;
        Math.random = () => .9999; // случайные события (просьбы о деньгах, подарки) прогноз не видит
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0; // 275.44: «привычка сама» — случайная трата, прогноз её не видит
        const F = forecast27514(6), fact = [], inc = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); inc.push(Math.round(ben283().pension)); }
        out.retire = { F: F.map(f => f.cash), fact, notes: F.map(f => f.notes.join(',')), inc, job: !!s.job, ret: s.pension283.ret, want: pensionCalc283().amount, log: __logs(20).find(x => /^Пенсия назначена/.test(x)) || '', age: s.age };
        out.retire.line = __plan().inc.own;
        Math.random = (r0 => () => .5 + .49 * r0())(rand); if (ab0 != null) thought277.auto.base = ab0;
        // Банк: пенсия — да, пособие — нет.
        out.bank = { pension: mortgageIncome2759().parts.find(p => p.key === 'pension')?.amount || 0 };
        __adult({ salary: 1.2, age: 40 }); __month(); __fire(); __month(); out.bank.ub = ben283().ub; out.bank.parts = mortgageIncome2759().parts.map(p => p.key);
        // Досрочно: Германия, 63 года и 35 лет стажа — минус 3,6% за год (4 года — 14,4%), работа кончается.
        __adult({ salary: 1.2, age: 63, cashK: 6, rec: { de: { m: 420, p: 420, x: 504 } } });
        const q = retireQuote283(); out.early = { q: { ok: q.ok, cut: q.cut, early: q.early, amount: q.amount }, contrib: pensionCalc283({ early: true }).contrib, cutWant: .036 * (67 * 12 - heroAgeM283()) / 12 };
        retireNow283(); __month(); out.early.after = { job: !!s.job, pension: ben283().pension, ret: s.pension283.ret, log: __logs(6).find(x => /^Вы вышли на пенсию/.test(x)) || '', reason: path16().experience.employment.at(-1)?.reason };
        __adult({ salary: 1.2, age: 62, rec: { de: { m: 420, p: 420, x: 504 } } }); out.early.young = retireQuote283();
        __adult({ salary: 1.2, age: 64, rec: { de: { m: 200, p: 200, x: 240 } } }); out.early.short = retireQuote283();
        // Без работы пенсия приходит сама в возраст страны (Россия, женщина: 60).
        s.country = 'ru'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
        __adult({ age: 59, gender: 'f', job: false, rec: { ru: { m: 400, p: 400, x: 400 } } }); s.birthMonth = (s.clock.month + 1) % 12; s.year = 2045;
        const ru = [[s.age, Math.round(__next(() => ben283().pension))]]; for (let k = 0; k < 3; k++) { __month(); ru.push([s.age, Math.round(__next(() => ben283().pension))]); }
        out.ru = { ru, ra: retireAge283('ru', s.year, 'f'), want: pensionCalc283().amount };
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'пенсия: нет pensions283.js');
    else {
      const R = r.retire, d = R.F.map((v, i) => Math.round(v - R.fact[i]));
      check(!R.job && R.ret && R.inc.at(-1) > 0 && near(R.inc.at(-1), R.want, 1) && /^Пенсия назначена \| .* в месяц\. Стаж в Германии — 40 лет( из 45|, для полной пенсии нужно 45 лет)/ /* 275.63 */.test(R.log), 'Германия: работа кончилась в 67, пенсия назначена (' + R.inc.at(-1) + '/мес.), запись со стажем', R);
      check(d.every(x => Math.abs(x) <= 2) && R.notes.some(n => /пенсия/.test(n)), 'прогноз = факт через выход на пенсию (разница ' + d.join(', ') + ')', R);
      check(near(r.bank.pension, R.want, 1) && r.bank.ub > 0 && !r.bank.parts.includes('pension') && !r.bank.parts.length, 'банк: пенсия — доход, пособие — нет', r.bank);
      const E = r.early;
      check(E.q.ok && E.q.early && near(E.q.cut, E.cutWant, 1e-6) && E.cutWant > .1 && near(E.q.amount, E.contrib * (1 - E.cutWant), 1) && !E.after.job && near(E.after.pension, E.q.amount, 1) && E.after.reason === 'retired283' && /досрочно|Досрочно/.test(E.after.log),
        'досрочно (Германия, 63 с половиной, 35 лет стажа): минус 3,6% за год до 67 навсегда, работа кончилась, запись «Вы вышли на пенсию»', E);
      check(!E.young.ok && /с 63 лет/.test(E.young.why) && !E.short.ok && /35 лет/.test(E.short.why), 'раньше 63 или без 35 лет стажа — нельзя, с причиной', [E.young, E.short]);
      check(r.ru.ra === 60 && r.ru.ru[0][0] === 59 && r.ru.ru[0][1] === 0 && r.ru.ru.some(x => x[0] === 60 && x[1] > 0) && near(r.ru.ru.at(-1)[1], r.ru.want, 1), 'Россия, женщина без работы: пенсия сама с 60', r.ru);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 4. Вдовья пенсия, строки = списанное, monthlyBudget ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        __adult({ age: 70, job: false, cashK: .2, rec: { de: { m: 300, p: 300, x: 240 } } });
        const p = person('Партнер', 72, 'f', s.country); s.people.push(p); enrichPerson(p); s.people.pop(); p.role = 'Партнер'; p.cohabit = true; p.married = true; p.city18 = residenceCity(); p.aging58 = { retired: true, pensionRatio: .4 }; p.privateCash = 0; s.people.push(p);
        family54().agreements[p.id] = householdDefault54(p);
        __month(); p.alive = false; p.died54 = s.clock.ticks;
        const P0 = __plan(), b0 = monthlyBudget(), c0 = s.cash; __month();
        out.w = { line: P0.inc.widow283 || 0, want: .55 * .4 * c().wage / 12, labels: P0.labels, delta: s.cash - c0, left: P0.left, free: b0.free, widow: s.pension283.widow, log: __logs(10).find(x => /^Вдовья пенсия/.test(x)) || '' };
        // Месяц ещё раз: строки (пенсия, социальная помощь, вдовья) = списанное.
        const P1 = __plan(), b1 = monthlyBudget(), c1 = s.cash; __month(); out.m2 = { left: P1.left, free: b1.free, delta: s.cash - c1, inc: P1.inc };
        // Новый брак — вдовью перестают платить.
        const q = person('Партнер', 70, 'm', s.country); q.role = 'Партнер'; q.married = true; q.cohabit = false; s.people.push(q); out.remarried = widow283();
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'вдовья: нет pensions283.js');
    else {
      check(near(r.w.line, r.w.want, 1) && r.w.labels.includes('Вдовья пенсия') && /^Вдовья пенсия \| По пенсии жены — /.test(r.w.log), 'вдовья пенсия: 0,55 пенсии умершей жены (' + Math.round(r.w.line) + '), строка и запись', r.w);
      check(near(r.w.left, r.w.delta, 1.5) && near(r.w.free, r.w.delta, 1.5) && near(r.m2.left, r.m2.delta, 1.5) && near(r.m2.free, r.m2.delta, 1.5), 'строки «Финансов» и monthlyBudget = движение денег месяца (пенсия, помощь, вдовья)', r);
      check(r.remarried === 0, 'новый брак — вдовью пенсию не платят', r.remarried);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 5. Старое сохранение, продолжение жизни, NaN, случайные числа ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl' });
    const r = await pg.evaluate(() => {
      const has = __has(), rand = Math.random, out = { has };
      try {
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        // Пенсионер из старой сборки: 72 года, пенсия 0,38 последней зарплаты (3 средних) — не меньше.
        __adult({ age: 72, job: false, cashK: 4 }); s.flags.lastSalary = c().wage * 3; s.flags.lastSalaryCountry = s.country;
        if (has) { delete s.pension283; st283(); }
        const want = c().wage * 3 * .38 / 12; __month();
        out.old = { line: __plan().inc.own || 0, want, ret: has ? s.pension283.ret : null };
        // Безработный в Нидерландах из старой сборки: пособия задним числом нет, со следующего месяца — новые правила.
        __adult({ age: 30, job: false, cashK: 3 }); if (has) delete s.pension283;
        __month(); out.nl = { inc: __plan().inc, claim: has ? s.pension283.claim : null };
        s.cash = 0; out.nl.needy = __plan().inc;
        // Случайные числа игры: расчёт, строки, прогноз, окно не тратят.
        __adult({ age: 50, salary: 1 }); __month(); __fire();
        if (has) { const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); }; try { ben283(); plan27514(); forecast27514(6); monthlyBudget(); pensionMenu283(); __close(); retireQuote283(); } finally { Math.random = orig; } out.rnd = n; }
        // 24 месяца без NaN: работа → сокращение → минус на счёте → пенсия.
        __adult({ age: 64, salary: 2 }); const bad = []; s.birthMonth = (s.clock.month + 3) % 12;
        for (let m = 0; m < 30; m++) {
          if (m === 2) __fire(); if (m === 8) s.cash = -c().cost; if (m === 14) s.cash = c().cost * .1;
          __month();
          const b = has ? ben283() : {}; for (const v of [s.cash, b.pension ?? 0, b.ub ?? 0, b.assist ?? 0, b.widow ?? 0]) if (!Number.isFinite(v)) bad.push(m + ' ' + v);
          try { const P = plan27514(); if (!Number.isFinite(P.left)) bad.push(m + ' plan'); for (const f of forecast27514(6)) if (!Number.isFinite(f.cash)) bad.push(m + ' fc'); if (!Number.isFinite(monthlyBudget().free)) bad.push(m + ' mb'); } catch (e) { bad.push(m + ' ' + e.message); }
        }
        out.nan = { bad, age: s.age, labels: lines27514().inc.map(l => l.label), st: has ? JSON.stringify(s.pension283).length : 0 };
        s.dead = true; try { monthlyFinance(); monthlyBudget(); out.dead = true; } catch (e) { out.dead = e.message; } s.dead = false;
      } finally { Math.random = rand; }
      return out;
    });
    if (r.has) {
      check(r.old.ret?.legacy && near(r.old.line, Math.max(r.old.want, r.old.line), 1) && r.old.line >= r.old.want - 1, 'старое сохранение: пенсионер получает не меньше прежней суммы (' + Math.round(r.old.line) + ' ≥ ' + Math.round(r.old.want) + ')', r.old);
      check(!r.nl.claim && !r.nl.inc.own && r.nl.needy.own > 0, 'безработный в Нидерландах из старой сборки: пособия задним числом нет; если денег мало — социальная помощь', r.nl);
      check(r.rnd === 0, 'расчёт, строки, прогноз, monthlyBudget и окно не тратят случайные числа игры (' + r.rnd + ')', r.rnd);
    } else check(false, 'старое сохранение: нет pensions283.js');
    check(!r.nan.bad.length && r.dead === true, '30 месяцев без NaN: сокращение, минус на счёте, пенсия (' + r.nan.age + ' лет: ' + r.nan.labels.join(', ') + '), после смерти', r.nan);
    if (r.has) note('s.pension283 после 30 месяцев — ' + r.nan.st + ' байт');
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 6. Продолжение жизни ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'es' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
      const age = 60, shift = age - 18;
      s.gender = 'm'; s.age = age; s.year += shift; s.birthYear = s.year - age; s.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (['Мать', 'Отец', 'Бабушка', 'Дедушка'].includes(p.role) && p.age > 75) p.alive = false; }
      const sp = person('Партнер', 58, 'f', s.country); sp.city18 = residenceCity(); sp.married = true; sp.role = 'Партнер'; sp.cohabit = true; sp.birthYear = s.year - 58; s.people.push(sp); enrichPerson(sp); familyState27();
      s.cash = c().cost * 3; s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); render();
      const ok = continueAs274(sp.id);
      const st = s.pension283;
      return { ok, v: st?.v, since: st?.since, ticks: s.clock.ticks, est: st?.est, rec: st?.rec, res: st?.res, age: s.age, pension: pensionCalc283({ early: false }).amount, fine: [s.cash, pensionCalc283().amount, ben283().own].every(Number.isFinite) };
    });
    if (!r) check(false, 'продолжение: нет pensions283.js');
    else check(r.ok && r.v === 1 && r.since === r.ticks && Object.values(r.res || {}).some(v => v > 0) && r.fine, 'продолжение жизни: у нового героя стаж и годы в стране — заново, по его возрасту и работе (' + r.age + ' лет, стаж ' + JSON.stringify(r.rec) + ')', r);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 7. Экран: «Финансы» → «Пенсия и пособия», телефон ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', viewport: { width: 390, height: 844 } });
    const r = await pg.evaluate(async () => {
      if (!__has()) return null;
      __adult({ age: 55, salary: 1.3, rec: { de: { m: 360, p: 360, x: 468 } } });
      const wait = () => new Promise(r => setTimeout(r, 40));
      __close(); financeMenu(); await wait();
      const m = $('#modal'), btn = [...m.querySelectorAll('.setopts273 button, .options button')].find(b => optLabel273(b) === 'Пенсия и пособия');
      const out = { found: !!btn, hint: btn?.textContent || '', more: [...m.querySelectorAll('details, section')].map(x => x.textContent).find(t => /Пенсия в Германии/.test(t)) || '' };
      if (btn) { btn.click(); await wait(); out.title = m.querySelector('h2')?.textContent; out.text = m.textContent; /* Сверка №27: «Досрочно» с 275.44 — строка карточки 273, не абзац */ out.opts = [...m.querySelectorAll('.options button')].map(x => [optLabel273(x), x.disabled]); }
      out.hscroll = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1;
      return out;
    });
    if (!r) check(false, 'экран: нет pensions283.js');
    else {
      check(r.found && /пенсия с 67 лет/.test(r.hint), '«Финансы»: кнопка «Пенсия и пособия» с возрастом и суммой', r);
      check(r.title === 'Пенсия и пособия' && /Пенсия в Германии — с 67 лет\./.test(r.text) && /стаж 30 лет( из 45|, для полной пенсии нужно 45 лет)/ /* 275.63 */.test(r.text) && /Досрочно[\s\S]{0,12}63 лет/.test(r.text) && r.opts.some(([l, d]) => /^Выйти на пенсию/.test(l) && d), 'окно: возраст, примерная сумма, стаж N из M, досрочный выход (кнопка серая — рано)', r);
      check(!r.hscroll, 'телефон: без горизонтальной прокрутки');
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 8. По проверке: конец работы по возрасту, «Уволиться без нового места», «Приходит», учёба, прогноз ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        // Работа в 70 лет (новая) и в 68 (старое сохранение) — не снимается ни месяцем, ни прогнозом.
        __adult({ age: 70, salary: 1 }); const F70 = forecast27514(6).map(f => f.inc); for (let k = 0; k < 3; k++) __month();
        out.w70 = { job: !!s.job, label: __plan().labels[0], F: F70, ret: s.pension283.ret };
        __adult({ age: 68, salary: 1 }); delete s.pension283; st283(); for (let k = 0; k < 2; k++) __month(); out.w68 = { job: !!s.job, ret: s.pension283.ret };
        // Нидерланды 2030: конец работы в 67 лет и 3 мес. — в тот месяц, когда он перейдён.
        s.country = 'nl'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
        __adult({ age: 67, salary: 1, cashK: 6, rec: { nl: { m: 480, p: 480, x: 480 } } }); s.year = 2030; s.birthMonth = (s.clock.month + 12 - 1) % 12;
        const am = []; for (let k = 0; k < 4; k++) { const a0 = heroAgeM283(); __month(); am.push([a0, !!s.job]); } /* возраст на расчёте месяца */ out.nl = { am, end: workEndM283(), ret: !!s.pension283.ret };
        s.country = 'de'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
        // Учёба: пока учитесь — пособия нет, срок не тратится; запись «Пока учитесь…».
        __adult({ salary: 1.2 }); __month(); __fire(); s.study = { left: 2, fee: 0 }; __month(); __month(); __month();
        const cl = s.pension283.claim; out.study = { pause: cl.pause, months: cl.months, ub: ben283().ub, logs: __logs(12).filter(x => /пособи/i.test(x)) };
        s.study = null; __month(); out.study.after = { ub: ben283().ub, i: ubIndex283(cl, s.clock.ticks) };
        // Прогноз = факт: случайные события (подарки, наследство) прогноз не видит — на время двух проверок их нет.
        const rnd0 = Math.random; Math.random = () => .9999;
        const ab1 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab1 != null) thought277.auto.base = 0; // 275.44: «привычка сама» прогноз не видит
        // Прогноз = факт: нуждаемость по будущему остатку (без работы, деньги кончаются — социальная помощь).
        __adult({ age: 40, job: false, cashK: 3 }); __month(); const P = __plan(), out0 = -P.left;
        s.cash = c().cost / 2 + out0 * 1.5; const F1 = forecast27514(6), f1 = [], a1 = [];
        for (let k = 0; k < 6; k++) { __month(); f1.push(s.cash); a1.push(Math.round(ben283().assist)); }
        out.needy = { F: F1.map(f => f.cash), fact: f1, assist: a1, notes: F1.map(f => f.notes.join(',')) };
        // Прогноз = факт: срочный договор кончается внутри прогноза — пособие с месяца конца, запись в тот же месяц, месяц — стаж.
        __adult({ age: 40, salary: 1.2, cashK: 3 }); __month(); const T = s.clock.ticks;
        s.job.contract45 = { type: 'fixed', until: T + 3, started: T - 30, d305: T + 3 /* 305: работодатель не продлевает (иначе решает сам) */ };
        const F2 = forecast27514(6), f2 = [], u2 = [], m2 = [];
        let logTick = null; for (let k = 0; k < 6; k++) { __month(); f2.push(s.cash); u2.push([s.clock.ticks, Math.round(ben283().ub), !!s.job]); m2.push(s.pension283.rec.de?.m); if (logTick == null && s.log.some(x => x.title === 'Пособие по безработице')) logTick = s.clock.ticks; }
        const e = s.log.find(x => x.title === 'Пособие по безработице');
        out.contract = { F: F2.map(f => f.cash), fact: f2, ub: u2, m: m2, until: T + 3, logTick, log: e ? e.text : '', claim: s.pension283.claim, notes: F2.map(f => f.notes.join(',')) };
        Math.random = rnd0; if (ab1 != null) thought277.auto.base = ab1;
        // «Приходит»: виды дохода не повторяются (пенсия и вдовья).
        __adult({ age: 70, job: false, cashK: .2, rec: { de: { m: 300, p: 300, x: 240 } } });
        const w = person('Партнер', 72, 'f', s.country); s.people.push(w); enrichPerson(w); s.people.pop(); w.role = 'Партнер'; w.cohabit = true; w.married = true; w.city18 = residenceCity(); w.aging58 = { retired: true, pensionRatio: .4 }; w.privateCash = 0; s.people.push(w);
        family54().agreements[w.id] = householdDefault54(w); __month(); w.alive = false; w.died54 = s.clock.ticks; __month();
        out.inc = financeBuild2734({}).rows.find(x => x.label === 'Приходит')?.note || '';
        // Вдовья: новый брак — перестают; развод во втором браке — не возобновляется.
        const q = person('Партнер', 70, 'm', s.country); q.role = 'Партнер'; q.married = true; q.cohabit = false; s.people.push(q); __month();
        q.role = 'Бывший партнер'; q.married = false; out.widowAfter = { stop: s.pension283.widow?.stop, v: widow283() };
        // Ушёл, потому что права работать нет (endJob2756('quit')) — пособия нет.
        if (typeof endJob2756 === 'function') { __adult({ salary: 1.2 }); __month(); s.workRight2756 = { status: 'held', since: s.clock.ticks }; endJob2756('quit'); __month(); out.right = { no: s.pension283.claim?.no, ub: ben283().ub }; }
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'по проверке: нет pensions283.js');
    else {
      check(r.w70.job && r.w70.label === 'Зарплата' && !r.w70.ret && r.w70.F.every(v => v > 0) && r.w68.job && (!r.w68.ret || r.w68.ret.work2831) /* 283.1: в Германии пенсию назначают и работающему, работа остаётся */, 'работа в 70 лет и в 68 (старое сохранение) не снимается ни месяцем, ни прогнозом', { w70: r.w70, w68: r.w68 });
      const off = r.nl.am.find(x => !x[1]);
      check(off && off[0] === r.nl.end && r.nl.am.filter(x => x[0] < r.nl.end).every(x => x[1]) && r.nl.ret, 'Нидерланды 2030: работа кончается в 67 лет и 3 мес. — в месяц, когда порог перейдён', r.nl);
      check(r.study.pause === 3 && r.study.ub === 0 && r.study.logs.some(x => /^Без пособия по безработице \| Пока учитесь, пособия по безработице нет/.test(x)) && !r.study.logs.some(x => /^Пособие по безработице \|/.test(x)) && r.study.after.ub > 0 && r.study.after.i === 0,
        'учёба: пособия нет, срок не тратится (пауза 3 мес.), запись «Пока учитесь…»; после учёбы — первый месяц пособия', r.study);
      const d1 = r.needy.F.map((v, i) => Math.round(v - r.needy.fact[i]));
      check(d1.every(x => Math.abs(x) <= 2) && r.needy.assist.some(a => a > 0) && r.needy.assist[0] === 0, 'прогноз = факт: социальная помощь по будущему остатку (разница ' + d1.join(', ') + ')', r.needy);
      const d2 = r.contract.F.map((v, i) => Math.round(v - r.contract.fact[i])), C = r.contract, first = C.ub.find(x => x[1] > 0);
      check(d2.every(x => Math.abs(x) <= 2) && first && first[0] === C.until && C.logTick === C.until && C.claim && C.claim.start === C.until && /в месяц до конца/.test(C.log), 'прогноз = факт через конец срочного договора; пособие с месяца конца (разница ' + d2.join(', ') + ')', C);
      const mi = C.ub.findIndex(x => x[0] === C.until);
      check(mi > 0 && C.m[mi] === C.m[mi - 1] + 1, 'месяц конца срочного договора с пособием — стаж', C.m);
      const parts = r.inc.split(' · ');
      check(parts.length === new Set(parts).size && parts.includes('пенсия') && parts.includes('вдовья пенсия'), '«Приходит»: виды дохода не повторяются (' + r.inc + ')', r.inc);
      check(r.widowAfter.stop != null && r.widowAfter.v === 0, 'вдовья: после нового брака и развода не возобновляется', r.widowAfter);
      if (r.right) check(r.right.no === 'right' && r.right.ub === 0, 'ушёл без права работать (endJob2756) — пособия нет', r.right);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 9. По проверке: Испания — «Уволиться без нового места», своё дело, продолжение за пожилую ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'es' });
    const r = await pg.evaluate(async () => {
      if (!__has()) return null;
      const rand = Math.random, out = {}, wait = () => new Promise(r => setTimeout(r, 30));
      /* 275.67: смертность героя на время раздела выключена (бросок тот же, смерти нет) — 66-летний владелец дела иногда умирал до пенсии */
      const dc0 = typeof deathChance258 === 'function' ? deathChance258 : null; if (dc0) deathChance258 = () => 0;
      try {
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        // «Уволиться без нового места» (game.js work()): пособия нет.
        __adult({ salary: 1.2 }); __month(); __close(); s.flags.actions = 99; work(); await wait();
        const b0 = [...$('#modal').querySelectorAll('.options button, button')].find(x => /Вакансии, повышение или увольнение/.test(x.textContent)); if (b0) { b0.click(); await wait(); }
        const b = [...$('#modal').querySelectorAll('.options button, button')].find(x => /Уволиться без нового места/.test(x.textContent));
        out.quit = { found: !!b }; if (b) { b.click(); await wait(); }
        __close(); __month(); out.quit = { ...out.quit, job: !!s.job, reason: path16().experience.employment.at(-1)?.reason, no: s.pension283.claim?.no, ub: ben283().ub };
        // Своё дело: месяцы — стаж, пособия владельцу нет; 30 лет стажа — пенсия по стажу.
        __adult({ age: 45, salary: 1, cashK: 50 }); __month(); __fire();
        const ok = startEnterprise152('services', 'Салон', 'hair'); s.pending = []; __close();
        const m0 = s.pension283.rec.es?.m || 0; for (let k = 0; k < 4; k++) { __month(); s.pending = []; }
        out.biz = { ok, owner: owner283(), m: (s.pension283.rec.es?.m || 0) - m0, no: s.pension283.claim?.no, ub: ben283().ub };
        __adult({ age: 66, job: false, cashK: 50, rec: { es: { m: 360, p: 360, x: 360 * .9 } } }); s.birthMonth = (s.clock.month + 2) % 12;
        startEnterprise152('services', 'Салон', 'hair'); s.pending = []; __close();
        for (let k = 0; k < 4; k++) { __month(); s.pending = []; }
        out.bizOld = { ret: !!s.pension283.ret, pension: ben283().pension, log: __logs(20).find(x => /^Пенсия назначена/.test(x)) || '' };
      } finally { Math.random = rand; if (dc0) deathChance258 = dc0; }
      // Продолжение жизни за жену 70 лет без стажа: по правилам 283 (не прежние 0,38).
      window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
      const age = 72, shift = age - s.age;
      s.gender = 'm'; s.age = age; s.year += shift; s.birthYear = s.year - age; s.clock.ticks += shift * 12; s.job = null;
      for (const p of s.people) { p.age += shift; if (['Мать', 'Отец', 'Бабушка', 'Дедушка'].includes(p.role) && p.age > 75) p.alive = false; }
      const sp = person('Партнер', 70, 'f', s.country); sp.city18 = residenceCity(); sp.married = true; sp.role = 'Партнер'; sp.cohabit = true; sp.birthYear = s.year - 70; s.people.push(sp); enrichPerson(sp); familyState27();
      if (sp.agency55) { sp.agency55.job = null; sp.agency55.pension = 0; } if (sp.finance17) sp.finance17.incomeRatio = 0; delete sp.aging58; if (sp.bio27) { sp.bio27.job = null; sp.bio27.pension = 0; } sp.occupation = 'Пенсия';
      s.cash = 0; s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); render();
      const ok = continueAs274(sp.id);
      window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      const st = s.pension283;
      out.cont = { ok, age: s.age, legacy: !!st?.ret?.legacy, rec: st?.rec };
      __close(); __month();
      out.cont.after = { ret: !!s.pension283.ret, legacy: !!s.pension283.ret?.legacy, pension: ben283().pension, want: pensionCalc283().contrib, log: __logs(20).find(x => /^Пенси/.test(x)) || '' };
      return out;
    });
    if (!r) check(false, 'Испания по проверке: нет pensions283.js');
    else {
      check(r.quit.found && !r.quit.job && r.quit.reason === 'quit' && r.quit.no === 'quit' && r.quit.ub === 0, '«Уволиться без нового места» в Испании: запись quit, пособия нет', r.quit);
      check(r.biz.ok && r.biz.owner && r.biz.m === 4 && r.biz.no === 'business' && r.biz.ub === 0, 'своё дело: 4 месяца владельцем — 4 месяца стажа, пособия владельцу нет', r.biz);
      check(r.bizOld.ret && r.bizOld.pension > 0 && /Стаж в Испании — 30 лет/.test(r.bizOld.log), 'владелец дела с 30 годами стажа в Испании получает пенсию по стажу', r.bizOld);
      check(r.cont.ok && !r.cont.legacy && !r.cont.after.legacy && r.cont.after.ret && Math.abs(r.cont.after.pension - Math.max(0, r.cont.after.want)) <= 1, 'продолжение за жену 70 лет: пенсия по правилам 283, не прежние 0,38 (' + Math.round(r.cont.after.pension) + ')', r.cont);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 10. По проверке: Таиланд, 56 лет — сокращение → пособие, пенсия — после 3 месяцев без работы ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'th' });
    const r = await pg.evaluate(() => {
      if (!__has()) return null;
      const rand = Math.random, out = {};
      try {
        Math.random = (r0 => () => .5 + .49 * r0())(rand);
        __adult({ age: 56, salary: 1, cashK: 3, rec: { th: { m: 400, p: 400, x: 400 } } });
        __month(); __fire(); const seq = [];
        for (let k = 0; k < 11; k++) { __month(); const b = ben283(); seq.push([Math.round(b.ub), Math.round(b.pension), !!s.pension283.ret]); }
        out.th = { seq, logs: __logs(30).filter(x => /^(Пособие|Пенсия назначена|Пособие закончилось)/.test(x)).map(x => x.split(' | ')[0]), retire: lifestyleAge282 ? null : null };
        __adult({ age: 56, salary: 1, cashK: 3 }); __month(); out.th.lsWork = lifestyleAge282?.retire; __fire(); __month(); out.th.lsUb = lifestyleAge282?.retire;
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, 'Таиланд по проверке: нет pensions283.js');
    else {
      const T = r.th, firstRet = T.seq.findIndex(x => x[2]), ubN = T.seq.filter(x => x[0] > 0).length;
      check(T.seq[0][0] > 0 && !T.seq[0][2] && ubN === 6 && firstRet === 9 && T.seq[firstRet][1] > 0 && T.logs.includes('Пособие по безработице') && T.logs.includes('Пенсия назначена'),
        'Таиланд 56 лет: сокращение — пособие 6 мес., пенсия — после 3 месяцев без работы и пособия', T);
      check(T.lsWork === 67 && T.lsUb === 67, 'образ жизни: до пенсии (не назначена) — возраст конца работы', T);
    }
    errorsAll.push(...errors); await ctx.close();
  }

  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  console.log(`\n${pass} ok, ${fail} fail`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
