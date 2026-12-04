// Проверки сборки 283.1 «Пенсия работающим» (pensions2831-data.js, pensions2831.js). Без сервера:
//   node tools/verify2831_pensions.js            — с индексом цен 294
//   INF=off node tools/verify2831_pensions.js    — без индекса
//   BASE=1 node tools/verify2831_pensions.js     — index.html без файлов 283.1: проверки пенсии работающим падают
// • Таблица 25 стран; работающему в 60–72 года: Россия (женщина, 60), Япония (65, уменьшение из-за заработка), Канада (65),
//   Нидерланды, Британия, США, Германия, Австралия (новая работа после 67: пенсия идёт; Австралия — уменьшена), США досрочно
//   (earnings test), Франция (пенсия после ухода, потом снова работа — идёт), Марокко (не идёт), Испания (половина),
//   Мексика (всеобщая пенсия работающему). Запись «Пенсия назначена» без «вышли на пенсию», работа остаётся.
// • Деньги: строка «Пенсия» = зачисленное, прогноз на 6 месяцев = факт (месяц назначения внутри прогноза), monthlyBudget = факт,
//   банк видит пенсию, образ жизни 282 — регулярный доход; случайные числа игры не тратятся.
// • Рост после назначения: Германия и Британия — по стажу на день назначения, США — выше; не ниже снимка (275.63).
// • Старое сохранение: работающий в 70 лет без пенсии — назначают в ближайший месяц, одна запись, без выплаты задним числом.
// • Продолжение жизни; экран «Пенсия и пособия» (строка, статус, «Как считается»), подсказка в «Финансах».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1800) : '')); };
const note = t => console.log('note ' + t);
const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;

async function page(browser, { country = 'de', seed = +(process.env.SEED || 2831), viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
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
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="pensions2831(-data)?\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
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
  return { pg, ctx, errors };
}

function helpers() {
  window.__has = () => typeof pensionWork2831 === 'object' && typeof workPay2831 === 'function';
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__calm = rand => () => .5 + .49 * rand();
  window.__country = cc => { s.country = cc; s.citizenships = [...new Set([...(s.citizenships || []), cc])]; s.citizenship = cc; s.birthCountry = cc; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); };
  // Взрослый с возрастом в месяцах ageM (день рождения — в нужный месяц), работой (salary × средняя), стажем rec.
  window.__adult = (o = {}) => {
    Math.random = seeded269(window.__seed || 2831);
    o = Object.assign({ salary: 1.2, ageM: 40 * 12, gender: 'm', job: true, cashK: 6 }, o);
    const age = Math.floor(o.ageM / 12), mm = o.ageM % 12;
    s.gender = o.gender; for (const p of s.people) if (p.alive) p.age += age - s.age; s.age = age; s.birthYear = s.year - s.age; s.birthMonth = (s.clock.month - mm + 12) % 12;
    s.job = o.job ? generateJob() : null; if (s.job) { s.job.salary = Math.round(c().wage * o.salary); s.job.country = s.country; }
    activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
    s.cash = c().cost * o.cashK; s.pending = []; s.clock.running = false; s.illness = null;
    // База налога 266 и проценты 294 прежней страны теста — с нуля (тест меняет страну посреди жизни).
    try { const t = tax266(); for (const k of ['business', 'creative', 'rent', 'arrears', 'interest294', 'interestDue294']) if (k in t) t[k] = 0; t.country = s.country; if ('icc294' in t) t.icc294 = s.country; const L = ensureFamily17().ledger; for (let i = L.length - 1; i >= 0; i--) if (/^expense23:tax294:/.test(L[i].key || '')) L.splice(i, 1); } catch (e) {} /* второй день рождения в том же году: ключ налога 294 — с нуля */
    delete s.pension283; const st = st283(); const T = s.clock.ticks;
    st.rec = o.rec || {}; st.est = false; st.wt = []; for (let k = 30; k >= 1; k--) st.wt.push(T - k);
    st.job = s.job ? { sal: s.job.salary, cc: s.country, tick: T, title: s.job.title } : null;
    st.claim = null; st.ret = null; st.widow = null; st.tick = null; st.idle = s.job ? 0 : 3;
  };
  // Месяц до возраста страны: ageM — за n месяцев до него.
  window.__before = (cc, n, g = 'm') => Math.round(retireAge283(cc, s.year, g) * 12) - n;
  window.__month = () => { __close(); s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  window.__plan = () => { const P = plan27514(); return { inc: Object.fromEntries(P.L.inc.map(l => [l.id, l.v])), notes: Object.fromEntries(P.L.inc.map(l => [l.id, l.note])), labels: P.L.inc.map(l => l.label), left: P.left }; };
  window.__logs = n => s.log.slice(0, n || 12).map(e => e.title + ' | ' + e.text);
  window.__newJob = salary => { s.job = generateJob(); s.job.salary = Math.round(c().wage * salary); s.job.country = s.country; __close(); };
  // Прогноз на 6 месяцев и факт: остаток, строка «Пенсия» до месяца и зачисленное (без случайных событий).
  window.__run = (n = 6) => {
    const rnd = Math.random; Math.random = () => .9999;
    const ab = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab != null) thought277.auto.base = 0; // «привычка сама» прогноз не видит (275.44)
    try {
      const F = forecast27514(n), rows = [];
      for (let k = 0; k < n; k++) {
        const P = __plan(), b = monthlyBudget(), c0 = s.cash; __month();
        rows.push({ t: s.clock.ticks, cash: s.cash, delta: s.cash - c0, left: P.left, free: b.free, line: P.inc.pension2831 || 0, own: P.inc.own || 0, credit: s.pension283?.w2831?.t === s.clock.ticks ? s.pension283.w2831.v : 0, job: !!s.job, ret: !!s.pension283?.ret, age: heroAgeM283() });
      }
      rows.forEach((r, i) => { r.tax = F[i].tax || 0; });
      return { F: F.map(f => f.cash), notes: F.map(f => f.notes.join(',')), rows, d: F.map((f, i) => Math.round(f.cash - rows[i].cash)) };
    } finally { Math.random = rnd; if (ab != null) thought277.auto.base = ab; }
  };
  window.__ok = R => R.d.every(x => Math.abs(x) <= 2) && R.rows.every(r => Math.abs(r.left - r.delta) <= 2 && Math.abs(r.free - r.delta) <= 2 && Math.abs(r.line - r.credit) <= .5);
}

const sum = R => R ? { d: R.d.join(','), rows: R.rows.map(r => [r.t, r.age, Math.round(r.line), Math.round(r.credit), Math.round(r.left - r.tax - r.delta), Math.round(r.free - r.tax - r.delta), r.job ? 'J' : '-', r.ret ? 'P' : '-'].join(' ')), notes: R.notes } : R;

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  console.log((BASE ? 'BASE: без pensions2831*.js' : 'код: pensions2831*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));

  // ---------- 0. Подключение, офлайн, без lookbehind ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('pensions2831-data.js'), j = order.indexOf('pensions2831.js'), b = order.indexOf('bootstrap61.js');
    check(BASE || d > order.indexOf('fixes27563.js') && d > order.indexOf('pensions283.js') && d > order.indexOf('inflation294.js') && d > order.indexOf('fixes27544.js') && j === d + 1 && b === j + 1, '0. pensions2831-data.js и pensions2831.js — последними перед bootstrap61.js, после fixes27563.js', order.slice(-6));
    check(BASE || /pensions2831\.js\?v=283\.1"/.test(html) && /pensions2831-data\.js\?v=283\.1"/.test(html) && /director277-data\.js\?v=283\.1"/.test(html), '0. ?v=283.1 у новых файлов и director277-data.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['pensions2831-data.js', 'pensions2831.js'].every(f => assets.includes(f)) && /'life-offline-295\.([7-9]|\d\d)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: оба файла в списке, кэш life-offline-295.7 или новее');
    check(['pensions2831.js', 'pensions2831-data.js'].every(f => !/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))), '0. без lookbehind');
    check(/'Пенсия при работе'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. «Пенсия при работе» — класс в director277-data.js');
  }

  // ---------- 1. Таблица; Россия, Япония, Канада: пенсию назначают в возраст страны, работа остаётся ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await pg.evaluate(() => {
      const out = { has: __has() };
      if (out.has) {
        const keys = Object.keys(countries), T = pensionWork2831;
        out.table = { n: Object.keys(T).length, all: keys.every(k => T[k]), valid: keys.every(k => ['age', 'leave'].includes(T[k].start) && (['full', 'base', 'none'].includes(T[k].work) || (T[k].work > 0 && T[k].work < 1)) && typeof T[k].grow === 'boolean' && /^[ВСН]/.test(T[k].c || '') && (!T[k].pre || T[k].start === 'leave' && T[k].base) && (!T[k].test || T[k].test.thr > 0 && /\{T\}/.test(T[k].test.why))),
          age: keys.filter(k => T[k].start === 'age').sort().join(' ') };
      }
      // Россия, женщина: за 2 месяца до 60, работа, 30 лет стажа.
      __country('ru');
      __adult({ ageM: __before('ru', 2, 'f'), gender: 'f', salary: 1, rec: { ru: { m: 360, p: 360, x: 360 } } });
      const R = __run(6);
      out.ru = { R, ret: s.pension283.ret, job: !!s.job, log: __logs(12).find(x => /^Пенсия назначена/.test(x)) || '', any: __logs(12).filter(x => /вышли на пенсию|Другой ритм/.test(x)), want: pensionCalc283().amount, pay: typeof workPension2831 === 'function' ? workPension2831() : 0, labels: __plan().labels };
      // Япония: 65, высокая зарплата — пенсия по работе урезана наполовину сверх порога (2 средних вместе с пенсией).
      __country('jp');
      __adult({ ageM: __before('jp', 2), salary: 2.2, rec: { jp: { m: 480, p: 480, x: 480 * 2.2 } } });
      const J = __run(6), c = pensionCalc283(), W = wage283('jp') / 12, base = Math.max(c.floor, c.base || 0), top = c.amount - base, sal = s.job.salary / 12;
      out.jp = { R: J, ret: s.pension283.ret, job: !!s.job, full: c.amount, pay: __has() ? workPension2831() : 0, want: c.amount - Math.min(top, .5 * Math.max(0, sal + top - 2 * W)), log: __logs(12).find(x => /^Пенсия назначена/.test(x)) || '' };
      // Япония, зарплата ниже порога — целиком.
      __adult({ ageM: __before('jp', -3), salary: .8, rec: { jp: { m: 480, p: 480, x: 480 } } }); __month(); __month();
      out.jpLow = { full: pensionCalc283().amount, pay: __has() ? workPension2831() : 0, ret: !!s.pension283.ret };
      // Канада: 65 — целиком.
      __country('ca');
      __adult({ ageM: __before('ca', 1), salary: 1.2, rec: { ca: { m: 480, p: 480, x: 480 * 1.2 } } });
      const C = __run(4);
      out.ca = { R: C, full: pensionCalc283().amount, pay: __has() ? workPension2831() : 0, job: !!s.job };
      return out;
    });
    if (r.has) {
      check(r.table.n === 25 && r.table.all && r.table.valid, 'таблица — все 25 стран, правило, уверенность, порог и пояснение у уменьшения', r.table);
      note('пенсия в возраст страны и при работе: ' + r.table.age);
    } else check(false, 'pensions2831.js подключён (pensionWork2831, workPay2831)');
    const ru = r.ru;
    check(ru.job && ru.ret && ru.ret.work2831 && ru.pay > 0 && near(ru.pay, ru.want, 1) && /^Пенсия назначена \| .* в месяц\. .*Её платят и тогда, когда вы работаете\.$/.test(ru.log) && !ru.any.length && ru.labels.includes('Пенсия'),
      'Россия, женщина 60 лет: пенсия назначена при работе (' + Math.round(ru.pay) + '/мес.), работа осталась, запись без «вышли на пенсию»', { ...ru, R: sum(ru.R) });
    check(__okR(ru.R) && ru.R.rows.some(x => x.line > 0) && ru.R.rows[0].line === 0 && ru.R.notes.some(n => /пенсия/.test(n)), 'Россия: прогноз = факт через назначение, строка «Пенсия» = зачисленное, monthlyBudget = факт (разница ' + ru.R.d.join(', ') + ')', sum(ru.R));
    const jp = r.jp;
    check(jp.job && jp.ret && near(jp.pay, jp.want, 1) && jp.pay < jp.full - 1 && /из-за заработка платят меньше — .* в месяц: если зарплата вместе с пенсией по работе больше .* в месяц, половину сверх этого удерживают из пенсии по работе, базовую не трогают\./.test(jp.log),
      'Япония, 65 лет, зарплата 2,2 средней: пенсия при работе уменьшена (' + Math.round(jp.pay) + ' из ' + Math.round(jp.full) + '), запись с причиной', { ...jp, R: sum(jp.R) });
    check(__okR(jp.R), 'Япония: прогноз = факт с уменьшением (разница ' + jp.R.d.join(', ') + ')', sum(jp.R));
    check(r.jpLow.ret && near(r.jpLow.pay, r.jpLow.full, .5) && r.jpLow.pay > 0, 'Япония, зарплата ниже порога — пенсия целиком', r.jpLow);
    check(r.ca.job && near(r.ca.pay, r.ca.full, .5) && r.ca.pay > 0 && __okR(r.ca.R), 'Канада, 65 лет: пенсия целиком при работе, прогноз = факт (' + r.ca.R.d.join(', ') + ')', { ...r.ca, R: sum(r.ca.R) });
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 2. После 67: Нидерланды, Британия, Германия, США, Австралия — новая работа, пенсия идёт; рост ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl' });
    const r = await pg.evaluate(() => {
      const out = {};
      for (const cc of ['nl', 'uk', 'de', 'us']) {
        __country(cc);
        // За 2 месяца до конца работы по возрасту: работа кончится, пенсия назначена, потом новая работа.
        const end = Math.max(67 * 12, __before(cc, 0));
        __adult({ ageM: end - 2, salary: 1.3, rec: { [cc]: { m: 480, p: 480, x: 480 * 1.3 } } });
        const A = __run(4), retJob = !!s.job, ret = !!s.pension283.ret, full = pensionCalc283().amount;
        __newJob(cc === 'us' ? 2 : 1);
        const pay = __has() ? workPension2831() : 0, line = __plan().inc.pension2831 || 0, labels = __plan().labels;
        const B = __run(6);
        // Ещё год работы: рост пенсии — только в США; не ниже снимка.
        for (let k = 0; k < 12; k++) __month();
        const st = s.pension283, snap = st.ret?.rec27563, now = pensionCalc283().amount;
        let atSnap = null; if (snap) { const keep = st.rec; st.rec = snap; try { atSnap = pensionCalc283().amount; } finally { st.rec = keep; } }
        const grown = typeof B2831 === 'object' ? B2831.pensionCalc283().amount : now;
        out[cc] = { A: A.rows.map(x => [x.job, x.ret]), retJob, ret, full, B, pay, job: !!s.job, now, atSnap, grown, line, labels };
      }
      // Австралия: новая работа после 67 при малом стаже и малых деньгах — Age Pension уменьшена из-за заработка.
      __country('au');
      __adult({ ageM: 67 * 12 + 4, job: false, cashK: .25, rec: { au: { m: 120, p: 120, x: 60 } } }); __month();
      const ret = !!s.pension283.ret, full = pensionCalc283().amount;
      __newJob(.4); s.cash = c().cost * .25;
      const c0 = pensionCalc283(), W = wage283('au') / 12, base = Math.max(c0.floor, c0.base || 0);
      out.au = { ret, full, base, pay: __has() ? workPension2831() : 0, want: c0.amount - Math.min(base, .5 * Math.max(0, s.job.salary / 12 - .19 * W)), note: __plan().notes.pension2831 || '', R: __run(4) };
      return out;
    });
    for (const cc of ['nl', 'uk', 'de', 'us']) {
      const x = r[cc];
      check(!x.retJob && x.ret && x.B.rows.every(q => q.job) && x.pay > 0 && near(x.line, x.B.rows[0].credit, .5) && x.labels.includes('Пенсия') && __okR(x.B), cc + ': работа кончилась в ' + (cc === 'nl' ? '67 лет и 3 мес.' : '67') + ', пенсия назначена; новая работа — пенсия идёт (' + Math.round(x.pay) + '/мес.), прогноз = факт (' + x.B.d.join(', ') + ')', { ...x, B: sum(x.B) });
    }
    check(near(r.nl.now, r.nl.atSnap, .5) && near(r.uk.now, r.uk.atSnap, .5) && near(r.de.now, r.de.atSnap, .5), 'Нидерланды, Британия, Германия: год работы после назначения пенсию не повышает (по стажу на день назначения)', { nl: [r.nl.now, r.nl.atSnap, r.nl.grown], uk: [r.uk.now, r.uk.atSnap, r.uk.grown], de: [r.de.now, r.de.atSnap, r.de.grown] });
    check(r.us.now > r.us.atSnap + 1 && r.us.now >= r.us.atSnap, 'США: год работы с высокой зарплатой после назначения пенсию повышает (' + Math.round(r.us.atSnap) + ' → ' + Math.round(r.us.now) + ')', [r.us.now, r.us.atSnap]);
    check(r.au.ret && r.au.pay > 0 && r.au.pay < r.au.full - 1 && near(r.au.pay, r.au.want, 1) && /уменьшена из-за заработка/.test(r.au.note) && __okR(r.au.R), 'Австралия: Age Pension при работе уменьшена на половину заработка сверх порога (' + Math.round(r.au.pay) + ' из ' + Math.round(r.au.full) + '), прогноз = факт (' + r.au.R.d.join(', ') + ')', { ...r.au, R: sum(r.au.R) });
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 3. Страны «после ухода»: Франция, Испания, Марокко; США досрочно; Мексика — всеобщая ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'fr' });
    const r = await pg.evaluate(() => {
      const out = {};
      // Франция: работает в возраст страны — пенсии нет; вышла кнопкой — пенсия; снова работа — пенсия идёт.
      for (const cc of ['fr', 'es', 'ma']) {
        __country(cc);
        __adult({ ageM: __before(cc, -2), salary: 1.1, rec: { [cc]: { m: 480, p: 480, x: 480 * 1.1 } } });
        __month(); const before = { ret: !!s.pension283.ret, pay: __has() ? workPension2831() : 0, line: __plan().inc.pension2831 || 0 };
        retireNow283(); __month(); const full = ben283().pension;
        __newJob(1); const pay = __has() ? workPension2831() : 0, R = __run(3);
        out[cc] = { before, full, pay, R, labels: __plan().labels };
      }
      // США досрочно (63): вышел кнопкой, новая работа — earnings test до полного возраста.
      __country('us');
      __adult({ ageM: 63 * 12 + 1, salary: 1.2, rec: { us: { m: 420, p: 420, x: 420 * 1.2 } } });
      retireNow283(); __month(); const full = ben283().pension; __newJob(1);
      const W = wage283('us') / 12, pay = __has() ? workPension2831() : 0;
      out.us = { full, pay, want: Math.max(0, full - .5 * Math.max(0, s.job.salary / 12 - .42 * W)), R: __run(3) };
      // Мексика: 65, работает — всеобщая пенсия (Bienestar), запись «Пенсия при работе»; ушёл — пенсия по стажу.
      __country('mx');
      __adult({ ageM: __before('mx', 1), salary: 1, rec: { mx: { m: 400, p: 400, x: 400 } } });
      const M = __run(3), Wm = wage283('mx') / 12;
      out.mx = { R: M, ret: !!s.pension283.ret, pay: __has() ? workPension2831() : 0, want: .2 * Wm, log: __logs(12).find(x => /^Пенсия при работе/.test(x)) || '', n: s.log.filter(x => x.title === 'Пенсия при работе').length, note: __plan().notes.pension2831 || '' };
      return out;
    });
    check(!r.fr.before.ret && r.fr.before.pay === 0 && r.fr.before.line === 0 && r.fr.full > 0 && near(r.fr.pay, r.fr.full, 1) && __okR(r.fr.R), 'Франция: работающему в возраст страны пенсии нет; после выхода на пенсию снова работа — пенсия идёт целиком (cumul), прогноз = факт', { ...r.fr, R: sum(r.fr.R) });
    check(r.es.full > 0 && near(r.es.pay, r.es.full / 2, 1) && __okR(r.es.R), 'Испания: пенсионеру, который снова работает, — половина («активная пенсия»)', { ...r.es, R: sum(r.es.R) });
    check(r.ma.full > 0 && r.ma.pay === 0 && !r.ma.labels.includes('Пенсия') && __okR(r.ma.R), 'Марокко: пока работаете, пенсия не приходит (как в 283)', { ...r.ma, R: sum(r.ma.R) });
    check(r.us.full > 0 && near(r.us.pay, r.us.want, 1) && r.us.pay < r.us.full - 1 && __okR(r.us.R), 'США досрочно: снова работа — earnings test, $1 из $2 сверх порога (' + Math.round(r.us.pay) + ' из ' + Math.round(r.us.full) + ')', { ...r.us, R: sum(r.us.R) });
    check(!r.mx.ret && near(r.mx.pay, r.mx.want, 1) && r.mx.n === 1 && /^Пенсия при работе \| Пока работаете, платят только всеобщую пенсию \(Pensión para el Bienestar\) — .* в месяц\. Пенсию по стажу назначат, когда уйдёте с работы\.$/.test(r.mx.log) && __okR(r.mx.R),
      'Мексика, 65 лет: работающему — всеобщая пенсия (' + Math.round(r.mx.pay) + '), одна запись «Пенсия при работе», пенсия по стажу — после ухода; прогноз = факт', { ...r.mx, R: sum(r.mx.R) });
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 4. Старое сохранение, банк, образ жизни, случайные числа, продолжение ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'uk' });
    const r = await pg.evaluate(() => {
      const out = {};
      // Британия, 70 лет, работает, сохранение до 283.1 (пенсии нет): назначают в ближайший месяц, одна запись.
      __country('uk');
      __adult({ ageM: 70 * 12 + 5, salary: 1, rec: { uk: { m: 420, p: 420, x: 420 } } });
      const n0 = s.log.length, R = __run(3);
      out.old = { R, ret: s.pension283.ret, job: !!s.job, n: s.log.slice(0, s.log.length - n0).filter(x => x.title === 'Пенсия назначена').length, first: R.rows[0].line, pay: __has() ? workPension2831() : 0 };
      // Банк видит пенсию работающего.
      const parts = mortgageIncome2759().parts.map(p => [p.key, Math.round(p.amount)]);
      out.bank = { parts, bp: typeof bankPension283 === 'function' ? bankPension283() : 0 };
      // Образ жизни 282: пенсия работающего — регулярный доход (в «reg»).
      const L = lifestyleBase282.lines27514(), m = month282(L);
      out.life = { reg: m?.reg, inc: L.inc.map(l => l.id), line: L.inc.find(l => l.id === 'pension2831')?.v || 0, own: L.inc.find(l => l.id === 'own')?.v || 0 };
      // Случайные числа игры: строки, прогноз, monthlyBudget, окно не тратят.
      const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
      try { if (__has()) workPension2831(); plan27514(); forecast27514(6); monthlyBudget(); pensionMenu283(); __close(); retired283(); } finally { Math.random = orig; }
      out.rnd = n;
      return out;
    });
    const O = r.old;
    check(O.ret && O.ret.work2831 && O.job && O.n === 1 && O.first > 0 && near(O.first, O.pay, 1) && __okR(O.R), 'старое сохранение: Британия, 70 лет, работает без пенсии — назначают в ближайший месяц, одна запись, без выплаты задним числом, прогноз = факт', { ...O, R: sum(O.R) });
    check(r.bank.parts.some(([k, v]) => k === 'pension' && v > 0) && r.bank.parts.some(([k]) => k === 'job') && r.bank.bp > 0, 'банк видит пенсию работающего (вместе с зарплатой)', r.bank);
    check(r.life.line > 0 && near(r.life.reg, r.life.line + r.life.own, 2), 'образ жизни 282: пенсия работающего — регулярный доход', r.life);
    check(r.rnd === 0, 'строки, прогноз, monthlyBudget, окно не тратят случайные числа игры (' + r.rnd + ')', r.rnd);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 5. Продолжение жизни: жена 62 лет в России — пенсия по её возрасту, в ближайший месяц ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await pg.evaluate(() => {
      window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
      const age = 64, shift = age - s.age;
      s.gender = 'm'; s.age = age; s.year += shift; s.birthYear = s.year - age; s.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (['Мать', 'Отец', 'Бабушка', 'Дедушка'].includes(p.role) && p.age > 75) p.alive = false; }
      const sp = person('Партнер', 62, 'f', s.country); sp.city18 = residenceCity(); sp.married = true; sp.role = 'Партнер'; sp.cohabit = true; sp.birthYear = s.year - 62; sp.agency55 = { job: { incomeRatio: 1 } }; s.people.push(sp); enrichPerson(sp); familyState27();
      s.cash = c().cost * 3; s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); render();
      const ok = continueAs274(sp.id);
      window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      const ret0 = s.pension283?.ret || null;
      __close(); __month();
      return { ok, age: s.age, gender: s.gender, ret0, ret: s.pension283?.ret || null, job: !!s.job, logs: __logs(20).filter(x => /^(Пенсия назначена|Пенсии нет)/.test(x)), fine: [s.cash, pensionCalc283().amount, ben283().own, typeof workPension2831 === 'function' ? workPension2831() : 0].every(Number.isFinite) };
    });
    check(r.ok && !r.ret0 && r.ret && r.logs.length === 1 && r.fine, 'продолжение за жену 62 лет (Россия): пенсия назначается по её возрасту в ближайший месяц, одна запись (' + (r.job ? 'работает' : 'без работы') + ')', r);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 6. Экран: «Пенсия и пособия» и «Финансы», телефон ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'jp', viewport: { width: 390, height: 844 } });
    const r = await pg.evaluate(async () => {
      const wait = () => new Promise(r => setTimeout(r, 40));
      __country('jp');
      __adult({ ageM: __before('jp', -2), salary: 2.2, rec: { jp: { m: 480, p: 480, x: 480 * 2.2 } } }); __month();
      __close(); financeMenu(); await wait();
      const m = $('#modal'), btn = [...m.querySelectorAll('.setopts273 button, .options button')].find(b => optLabel273(b) === 'Пенсия и пособия');
      const out = { hint: btn?.textContent || '', more: m.textContent };
      __close(); pensionMenu283(); await wait();
      out.text = m.textContent; out.title = m.querySelector('h2')?.textContent || '';
      const det = [...m.querySelectorAll('details')]; for (const d of det) d.open = true; await wait(); out.full = m.textContent;
      out.hscroll = document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1;
      out.pay = __has() ? workPension2831() : 0;
      return out;
    });
    check(/пенсия [^\n]*\/мес\.[\s·]*меньше из-за заработка/.test(r.hint), '«Финансы»: подсказка «Пенсия и пособия» — сумма и «меньше из-за заработка»', r.hint);
    check(/Пенсия идёт и при работе/.test(r.text) && /уменьшена из-за заработка: полная — /.test(r.text) && !/пока работаете, не приходит/.test(r.text), 'окно: статус «Пенсия идёт и при работе», строка «Пенсия» — уменьшена из-за заработка', r.text.slice(0, 600));
    check(/Пока работаете, из-за заработка платят меньше — /.test(r.full) && !/Пока работаете, пенсия не приходит/.test(r.full), '«Как считается»: почему меньше, без «пенсия не приходит»', r.full.slice(0, 1200));
    check(!r.hscroll, 'телефон: без горизонтальной прокрутки');
    errorsAll.push(...errors); await ctx.close();
  }

  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

function __okR(R) { return !!R && R.d.every(x => Math.abs(x) <= 2) && R.rows.every(r => Math.abs(r.left - r.tax - r.delta) <= 2 && Math.abs(r.free - r.tax - r.delta) <= 2 && Math.abs(r.line - r.credit) <= .5); }
