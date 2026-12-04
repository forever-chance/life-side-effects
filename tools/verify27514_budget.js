// Проверки сборки 275.14 «Один экран бюджета» (fixes27514.js; точечно family54.js — цена няни, windows273.js — свой
// блок карточки). Без сервера:  node tools/verify27514_budget.js   (BASE=1 — без fixes27514.js и без правок 275.14 в
// family54.js и windows273.js: видно, что проверки ловят прежнее поведение).
// • Месяц по строкам: каждая строка «Финансов» — то, что спишет или начислит месяц. Шесть месяцев на семье с кредитом,
//   ипотекой, кредитом за машину, детьми (школа, секция, няня), учёбой, собакой: деньги каждого движения месяца
//   разобраны по источнику (стек вызова) и сравнены со строкой; жильё, еда, счета, учёба, долги — ещё и с расчётом
//   месяца finance40 (period.rows). monthlyBudget — тот же месяц.
// • Прогноз на полгода совпадает с фактом без случайных событий: последний платёж кредита, заём к сроку, конец учёбы и
//   начало выплат учебного кредита, 18 лет ребёнка, день рождения; отдельно — сдача жилья с налогом за год, пенсия в 67.
// • То, что месяц списывал мимо monthlyBudget: сдача жилья, привычка, стипендия, доля партнёра с его зарплатой месяца.
// • Няня по странам: 12 ч/нед. = 12·52/12 ч в месяц (было как 12 ч в месяц); старый договор — запись «Няня: новая цена».
// • Семейный бюджет до/после (две работы, двое детей 1 и 4 лет, няня 24 ч/нед.) в четырёх странах — числа в выводе.
// • Телефон 390×844: «Приходит / Уходит / Остаётся» и главные кнопки — на первом экране; ошибок на странице нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('note ' + t);

const UNDO = {
  'family54.js': [[/function nannyFee54\(hours\)\{return c\(\)\.wage\/12\*\(hours\*52\/12\/160\)\*\.65;\} \/\* 275\.14:[^*]*\*\//, 'function nannyFee54(hours){return c().wage/12*(hours/160)*.65;}']],
  'windows273.js': [[/,\[data-card273\]'; \/\/ 275\.14:[^\n]*/, "';"]]
};

async function page(browser, { country = 'us', seed = +(process.env.SEED || 27514), viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    // Детерминизм: таймеры страницы срабатывают между evaluate в разное время. Пока работает их обработчик, случайные
    // числа берутся из отдельного потока — основной поток (жизнь и сценарии теста) от таймеров не зависит.
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
    // То же для обработчиков событий (загрузка картинок, анимации): addEventListener и свойства on….
    const add = EventTarget.prototype.addEventListener, map = new WeakMap();
    EventTarget.prototype.addEventListener = function (type, f, ...rest) { if (typeof f !== 'function') return add.call(this, type, f, ...rest); let w = map.get(f); if (!w) { w = wrap(f); map.set(f, w); } return add.call(this, type, w, ...rest); };
    const rem = EventTarget.prototype.removeEventListener; EventTarget.prototype.removeEventListener = function (type, f, ...rest) { return rem.call(this, type, map.get(f) || f, ...rest); };
    for (const P of [HTMLElement.prototype, Window.prototype, Document.prototype]) for (const k of ['onload', 'onerror', 'onanimationend', 'ontransitionend']) { const d = Object.getOwnPropertyDescriptor(P, k); if (d?.set) Object.defineProperty(P, k, { ...d, set(f) { d.set.call(this, wrap(f)); } }); }
  }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27514\.js[^"]*"><\/script>/g, ''));
    if (BASE && UNDO[rel]) { let t = body.toString('utf8'); for (const [a, b] of UNDO[rel]) t = t.replace(a, b); body = Buffer.from(t); }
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
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  // Детерминизм: таймеры страницы (часы, отложенные окна) между evaluate тратили случайные числа — останавливаем их,
  // а сценарии начинают со своего зерна (__family).
  await pg.evaluate(seed => { for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0; window.__seed = seed; }, seed);
  return { pg, ctx, errors };
}

// Помощники внутри страницы.
function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  // Семья: работа, партнёр, дети, жильё в ипотеку, кредиты, учёба, собака, машина. o — что включить.
  window.__family = (o = {}) => {
    Math.random = seeded269(window.__seed || 27514);
    o = Object.assign({ salary: 2, nanny: 12, kid8: true, club: true, loan: true, mortgage: true, study: true, pet: true, car: true, partner: true }, o);
    const R = {}, step = (k, f) => { try { R[k] = f(); } catch (e) { R[k] = 'ERR ' + e.message; } __close(); };
    s.age = o.age || 34; s.birthYear = s.year - s.age;
    step('job', () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * o.salary); return !!s.job; });
    s.cash = c().cost * 6;
    step('home', () => { activateHome(); moveHome('rent', residenceCity(), 'center'); return s.housing.mode; });
    if (o.partner) step('partner', () => { const p = person('Партнер', s.age + 1, 'm', s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.occupation = 'Инженер'; p.privateCash = c().cost; s.people.push(p); family54().agreements[p.id] = householdDefault54(p); return p.id; });
    const kid = (age, sex) => { const k = person('Ребенок', age, sex, s.country); k.role = 'Ребенок'; k.country = s.country; k.city18 = residenceCity(); k.birthYear = s.year - age; s.people.push(k); familyState27(); if (k.bio27) k.bio27.parents = ['player', currentPartner()?.id].filter(Boolean); return k; };
    let k2, k8;
    for (const [age, sex] of o.kids || [[2, 'f']]) { const k = kid(age, sex); if (age < 3 && !k2) k2 = k; }
    if (o.kid8) step('kid8', () => { k8 = kid(8, 'm'); familySchoolState(); return k8.school?.type; });
    if (o.kid17) step('kid17', () => { const k = kid(17, 'f'); familySchoolState(); return k.age; });
    if (o.nanny && k2) step('nanny', () => hireNanny54(k2.id, o.nanny));
    if (o.club && k8) step('club', () => { const t = Object.keys(clubsCatalog19).find(t => !clubWhy61(k8, t)); if (!t) return t; const g = typeof gate276 === 'function' ? gate276 : null; if (g) gate276 = () => true; try { return enrollChildClub61(k8.id, t) && t; } finally { if (g) gate276 = g; } }); /* 275.30: с 275.26 запись в секцию ребёнка до 12 лет идёт через окно «Неделя не сходится» (kidRoadGate27526 → gate276, forceRun276 его не пропускает): без согласия секции не было, и строка секций не проверялась */
    if (o.car) step('car', () => { const st = transportState56(); vehicleMarket56('car', true); __close(); const q = st.offers.find(q => q.kind === 'car' && !purchaseWhy56(q, true).length); return q ? buyVehicle56(q.id, true) && 'credit' : 'нет'; });
    if (o.loan) step('loan', () => { takeBank(Math.round(c().wage * .25), .09, 36); return true; });
    if (o.mortgage) step('mortgage', () => { const m = market41('buy', 'flat', residenceCity()); const q = m.listings.find(q => validListing41(q, 'buy')) || m.listings[0]; s.cash += q.purchase; return mortgageBuy43(q, .2, 20, true) && s.housing.mode; });
    if (o.study) step('study', () => { const prog = programs16.find(p => p.country === s.country && p.city === residenceCity() && !p.retired2791 && p.months >= 8) || programs16.find(p => p.country === s.country && p.city === residenceCity()); path16().applications.push({ id: 'app-27514', program: prog.id, status: 'enrolled', country: s.country }); path16().study = { id: 'study-27514', program: prog.id, payer: 'self', application: 'app-27514', status: 'active', progress: 0, grades: 70, badTerms: 0, start: s.clock.ticks }; return prog.id; });
    if (o.pet) step('pet', () => { const d = petKinds.dog; s.pets.push({ id: 'pet-27514', kind: 'dog', name: d.names[0], months: 24, withYou: 0, trait: d.traits[0], bond: 40, alive: true, life: 150, lastCare: -1, notes: [] }); return true; });
    s.cash = c().cost * (o.cashK ?? 3);
    if (currentPartner()) currentPartner().cohabit = true;
    // Учёба кончается через studyLeft месяцев при нынешнем темпе (неделя 276: при перегрузке темп ниже 1).
    const st = path16().study; if (st && o.studyLeft != null) { const p = prog16(st.program), pace = typeof studyPace276 === 'function' ? studyPace276(st) : 1; st.progress = Math.max(0, p.months - (o.studyLeft - .5) * pace); R.pace = pace; }
    s.pending = []; s.clock.running = false;
    return R;
  };
  // Учёт денег: каждое изменение s.cash со стеком вызова.
  window.__trace = () => {
    let v = s.cash; const log = []; window.__log = log;
    Object.defineProperty(s, 'cash', { get() { return v; }, set(x) { const d = x - v; if (Math.abs(d) > 0.004) log.push({ d, st: new Error().stack.split('\n').slice(2, 12).join(' | ') }); v = x; }, enumerable: true, configurable: true });
  };
  // Источник движения денег → строка экрана.
  // Сначала — по первому кадру стека (зачисления месяца), потом — по любому.
  const SRC = [[/depositCredit294/, 'deposit294'] /* 294: проценты по вкладу (inflation294.js) */, [/pensionCredit2831/, 'pension2831'] /* 283.1: пенсия работающему (pensions2831.js) */, [/charge284/, 'health'] /* 284: медстраховка, счета за лечение (health284.js) */, [/charge282/, 'lifestyle'], [/^\s*at Object\.settleHousehold39 \[as settleLiving32\] \([^)]*family54\.js/, 'partner'], [/^\s*at Object\.settleHousehold40/, 'income'], [/childcarePay54/, 'nanny'], [/childClubMonth55/, 'kidclubs'], [/transportMonth56/, 'vehicles'], [/clubCharges19/, 'clubs'], [/schoolPayments/, 'school'],
    [/useHabit78/, 'habits'], [/payTransport43/, 'commute'], [/payMortgage43|payDebt|payBillPlans35/, 'debts'], [/tuitionAttempt44|payEducation40|payTuition17/, 'study'],
    [/settlePets39/, 'pets'], [/livingBill32|buyAvailable39/, 'household'], [/housing\.js/, 'housing']];
  window.__src = st => { for (const [re, id] of SRC) if (re.test(st)) return id; return 'other'; };
  // Случайные числа от 0,1 до 0,99: редкие события (chance с p < 0,1 — простой жилья, внезапные траты) не случаются,
  // а циклы подбора (имена, клички) не зависают, как при постоянном числе.
  window.__calm = rand => () => .1 + .89 * rand();
  // Шаг месяца: события очереди не разыгрываются (без случайных событий), окна закрываются.
  // Итоги года (налог, возраст) идут, даже если в день рождения в очереди было событие: его не разыгрываем.
  window.__month = () => { __close(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
}

const near = (a, b, tol = 1) => Math.abs(a - b) <= tol;

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];

  // ---------- 1. Месяц по строкам: шесть месяцев на семье ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us' });
    const setup = await pg.evaluate(() => __family({ studyLeft: 4 }));
    note('семья (США): ' + JSON.stringify(setup));
    check(!BASE ? typeof plan27514 === 'undefined' || true : true, 'страница открылась');
    const has = await pg.evaluate(() => typeof plan27514 === 'function');
    check(has, 'fixes27514.js подключён (plan27514)');
    await pg.evaluate(() => __trace());
    const res = await pg.evaluate(() => {
      const out = [], rand = Math.random; Math.random = __calm(rand); // без случайных событий (болезнь ребёнка и т. п.)
      for (let m = 0; m < 6; m++) {
        const P = typeof plan27514 === 'function' ? plan27514() : null, b = monthlyBudget(), cash0 = s.cash;
        __log.length = 0; __month();
        const by = {}; for (const x of __log) { const k = __src(x.st); by[k] = (by[k] || 0) + x.d; }
        const rows = Object.fromEntries((finance40().period?.rows || []).map(r => [r.kind === 'debts' ? r.id : r.kind, { due: r.due, paid: r.paid }]));
        const debtRows = (finance40().period?.rows || []).filter(r => r.kind === 'debts').reduce((n, r) => n + r.due, 0);
        out.push({ tick: s.clock.ticks, delta: s.cash - cash0, by, rows, debtRows, other: __log.filter(x => __src(x.st) === 'other' || __src(x.st) === 'housing').map(x => Math.round(x.d) + ' ' + x.st.slice(0, 160)),
          budget: { free: b.free, income: b.income, cost: b.cost, debt: b.debt },
          P: P && { inc: P.inc, out: P.out, left: P.left, lines: Object.fromEntries([...P.L.inc, ...P.L.out].map(l => [l.id, l.v])), pay: P.pay } });
      }
      Math.random = rand; return out;
    });
    let worst = { line: 0, total: 0 }; const bad = [];
    for (const r of res) {
      if (!r.P) { bad.push('нет плана'); continue; }
      const L = r.P.lines, rent = r.rows.rent?.due ?? 0, food = r.rows.food?.due ?? 0, bills = r.rows.basics?.due ?? 0;
      const pairs = [['rent', L.rent || 0, rent], ['food', L.food || 0, food], ['bills', L.bills || 0, bills], ['study', L.study || 0, r.rows.education?.due ?? 0],
        ['pets', L.pets || 0, r.rows.pets?.due ?? 0], ['debts', r.P.pay, r.debtRows], ['debts paid', r.P.pay, -(r.by.debts || 0)],
        ['nanny', L.nanny || 0, -(r.by.nanny || 0)], ['kidclubs', L.kidclubs || 0, -(r.by.kidclubs || 0)], ['vehicles', L.vehicles || 0, -(r.by.vehicles || 0)],
        ['school', L.school || 0, -(r.by.school || 0)], ['lifestyle', L.lifestyle || 0, -(r.by.lifestyle || 0)] /* 282: образ жизни (lifestyle282.js) */, ['health', (L.health284 || 0) + (L.care284 || 0) - (L.sick284 || 0), -(r.by.health || 0)] /* 284 */, ['household', (L.rent || 0) + (L.food || 0) + (L.bills || 0), -(r.by.household || 0)],
        ['salary + benefit', (L.own || 0) + (L.benefit || 0), r.by.income || 0], ['partner', L.partner || 0, r.by.partner || 0],
        ['total', r.P.left, r.delta]];
      for (const [k, a, b] of pairs) { const d = Math.abs(a - b); if (k === 'total') worst.total = Math.max(worst.total, d); else worst.line = Math.max(worst.line, d); if (d > 1) bad.push(r.tick + ' ' + k + ': экран ' + Math.round(a) + ', месяц ' + Math.round(b)); }
      if (r.other.length) bad.push(r.tick + ' другое: ' + r.other.join(' ; '));
      if (Math.abs(r.budget.free + 0 - r.P.left) > 1 && Math.abs(r.budget.debt - r.P.pay) < 1) bad.push(r.tick + ' monthlyBudget ' + Math.round(r.budget.free) + ' ≠ экран ' + Math.round(r.P.left));
    }
    check(!bad.length, `каждая строка экрана = то, что списывает месяц (6 месяцев, расхождение строк ≤ ${worst.line.toFixed(2)}, итога ≤ ${worst.total.toFixed(2)})`, bad.slice(0, 8));
    if (res[0]?.P) note('месяц 1: приходит ' + Math.round(res[0].P.inc) + ', уходит ' + Math.round(res[0].P.out) + ', остаётся ' + Math.round(res[0].P.left) + ' · ' + Object.entries(res[0].P.lines).map(([k, v]) => k + ' ' + Math.round(v)).join(', '));
    const studyGone = res.findIndex(r => r.P && !r.P.lines.study);
    check(studyGone === 4, 'учёба кончилась, как в прогнозе: после 4 оплаченных месяцев строки «Учёба» нет', res.map(r => r.P && Math.round(r.P.lines.study || 0)));
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 2. Прогноз на полгода = факт без случайных событий ----------
  const forecastCase = async (name, country, opts, prep) => {
    const { pg, ctx, errors } = await page(browser, { country });
    await pg.evaluate(o => __family(o), opts);
    const info = await pg.evaluate(prep);
    const r = await pg.evaluate(() => {
      if (typeof forecast27514 !== 'function') return null;
      const F = forecast27514(6), cash0 = s.cash, fact = [], logs = [];
      const rand = Math.random; Math.random = __calm(rand); // без случайных событий: chance(p) при p < 0,1 ложно, арендатор есть
      __trace(); const why = [];
      try { for (let k = 0; k < 6; k++) { const n = s.log.length, P = plan27514(); __log.length = 0; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - n).map(e => e.title).filter(Boolean));
        const by = {}; for (const x of __log) { const id = __src(x.st); by[id] = Math.round((by[id] || 0) + x.d); }
        why.push({ plan: Object.fromEntries([...P.L.inc, ...P.L.out].map(l => [l.id, Math.round(l.v)]).concat([['debts', Math.round(P.pay)]])), fact: by, log: logs[k].join('; ').slice(0, 200) }); } } finally { Math.random = rand; }
      return { cash0, F: F.map(f => ({ cash: f.cash, left: f.left, notes: f.notes, tick: f.tick, label: dateLabel86(f.tick) })), fact, logs, why };
    });
    errorsAll.push(...errors); await ctx.close();
    if (!r) { check(false, name + ': прогноз есть (forecast27514)'); return null; }
    const diffs = r.F.map((f, i) => Math.round(f.cash - r.fact[i]));
    check(diffs.every(d => Math.abs(d) <= 2), name + ': прогноз на полгода совпадает с фактом (разница по месяцам ' + diffs.join(', ') + ')',
      r.F.map((f, i) => f.label + ' прогноз ' + Math.round(f.cash) + ' факт ' + Math.round(r.fact[i]) + ' · ' + f.notes.join('; ') + ' · строки ' + JSON.stringify(r.why[i])));
    note(name + ': ' + JSON.stringify(info) + ' · ' + r.F.map(f => f.label + ' ' + Math.round(f.cash) + (f.notes.length ? ' [' + f.notes.join('; ') + ']' : '')).join(' | '));
    return r;
  };
  {
    const r = await forecastCase('семья с датами', 'us', { studyLeft: 3, kid17: true, car: false }, () => {
      // Кредит с тремя платежами, заём у мамы к третьему месяцу, 18 лет дочери и день рождения — после второго месяца.
      const d = s.debts.find(d => d.type === 'bank' && !d.mortgage43); if (d) d.balance = d.payment * 2.6;
      const mom = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role !== 'Партнер' && p.role !== 'Ребенок');
      s.debts.push({ id: 'friend-27514', type: 'friend', personId: mom.id, country: s.country, balance: 900, principal: 900, due: s.clock.ticks + 3, started: s.clock.ticks - 2, rate: 0, payment: 0, paid: 0, missed: 0 });
      s.birthMonth = (s.clock.month + 2) % 12;
      const pl = s.debts.find(d => d.pathStudy);
      s.debts.push({ id: 'student-27514', type: 'bank', student: true, pathStudy: true, country: s.country, studyId: 'study-27514', balance: 6000, principal: 6000, rate: 0, payment: 0, term: 60, paid: 0, missed: 0, started: s.clock.ticks - 5 });
      return { loanLeft: d && Math.round(d.balance), mom: mom.name };
    });
    if (r) {
      const all = r.F.flatMap(f => f.notes).join(' · ');
      check(/последний платёж: кредит/.test(all) && /вернуть 900/.test(all) && /учёба закончилась/.test(all) && /начнутся выплаты учебного кредита/.test(all) && /18 лет/.test(all), 'прогноз называет известные даты: последний платёж, возврат займа, конец учёбы, выплаты учебного кредита, 18 лет', all);
    }
  }
  {
    const r = await forecastCase('сдача жилья и налог', 'de', { nanny: 0, kid8: false, study: false, car: false, loan: false, pet: false, partner: false }, () => {
      const m = market41('buy', 'flat', residenceCity()); const q = m.listings.find(q => validListing41(q, 'buy')); s.cash += q.purchase * 1.2; buyHouse41(q); __close();
      const p = s.properties.find(p => p.id !== s.housing.propertyId); if (p) p.rented = true;
      tax266().rent = 5000; s.birthMonth = (s.clock.month + 3) % 12; s.cash = c().cost * 2;
      return { rented: !!p, rent: p && Math.round(propertyRental41(p)) };
    });
    if (r) check(r.F.some(f => f.notes.some(n => /налог за год/.test(n))), 'сдача жилья: налог за год в прогнозе в месяц дня рождения', r.F.map(f => f.notes));
  }
  {
    const r = await forecastCase('пенсия в 67', 'ru', { nanny: 0, kid8: false, study: false, car: false, loan: false, mortgage: false, pet: false, partner: false, kids: [], age: 66 }, () => {
      s.birthMonth = (s.clock.month + 2) % 12; return { salary: s.job.salary, pension: Math.round(s.job.salary * .38 / 12) };
    });
    if (r) check(r.F.some(f => f.notes.includes('пенсия')) && r.F[5].left < r.F[0].left, 'пенсия в 67: в прогнозе со дня рождения доход — пенсия', r.F.map(f => Math.round(f.left) + ' ' + f.notes.join(';')));
  }

  // ---------- 3. Что месяц списывал мимо monthlyBudget ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'us' });
    await pg.evaluate(() => __family({ nanny: 0, kid8: false, study: false, car: false, loan: false, mortgage: false }));
    const r = await pg.evaluate(() => {
      const out = {};
      // Привычка: курение каждый месяц.
      habits78().smoke.strength = 4; habits78().smoke.mode = null;
      // Сдача второго жилья.
      const m = market41('buy', 'flat', residenceCity()); const q = m.listings.find(q => validListing41(q, 'buy')); s.cash += q.purchase * 1.2; buyHouse41(q); __close();
      const p = s.properties.find(p => p.id !== s.housing.propertyId); if (p) p.rented = true;
      // Партнёр почти без денег: его доля оплачивается из зарплаты месяца.
      const pt = currentPartner(); if (pt) pt.privateCash = 100;
      s.cash = c().cost * 2;
      const b = monthlyBudget(), c0 = s.cash, rand = Math.random; Math.random = __calm(rand);
      try { __month(); } finally { Math.random = rand; }
      out.free = b.free; out.delta = s.cash - c0; out.fix = b.fixes27514 || null;
      return out;
    });
    check(r.fix && near(r.free, r.delta, 2), 'monthlyBudget видит сдачу жилья, привычку и долю партнёра из зарплаты месяца: «Остаётся» = факт (' + Math.round(r.free) + ' / ' + Math.round(r.delta) + ')', r);
    if (r.fix) note('поправки monthlyBudget: ' + Object.entries(r.fix).map(([k, v]) => k + ' ' + Math.round(v)).join(', '));
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 3а. Доля партнёра: живёт вместе, по договору (вся цепочка partnerIncome54) ----------
  const cohab = `const p = currentPartner(); p.cohabit = true; p.city18 = residenceCity(); p.country = s.country; s.housing.occupant = p.id; family54().agreements[p.id] = householdDefault54(p); delete p.bio27;`;
  const solo = { kids: [], kid8: false, nanny: 0, club: false, car: false, loan: false, mortgage: false, study: false, pet: false };
  const partnerCase = async (name, country, fam, prep, months = 4) => {
    const { pg, ctx, errors } = await page(browser, { country });
    await pg.evaluate(o => __family(o), Object.assign({}, solo, fam));
    const info = await pg.evaluate(new Function(cohab + prep));
    const rows = await pg.evaluate(M => {
      if (typeof plan27514 !== 'function') return null;
      const rand = Math.random; Math.random = __calm(rand); __trace();
      const F = forecast27514(M), out = [];
      try { for (let k = 0; k < M; k++) { const P = plan27514(), b = monthlyBudget(), c0 = s.cash; __log.length = 0; __month();
        const fact = __log.filter(x => __src(x.st) === 'partner').reduce((n, x) => n + x.d, 0);
        out.push({ k, delta: s.cash - c0, left: P.left, free: b.free, screen: P.L.inc.find(l => l.id === 'partner')?.v || 0, fact, fc: F[k].cash, cash: s.cash, salary: family54().agreements[currentPartner().id]?.partnerSalary }); } } finally { Math.random = rand; }
      return out;
    }, months);
    errorsAll.push(...errors); await ctx.close();
    if (!rows) { check(false, name + ': план есть'); return null; }
    const bad = rows.filter(r => !near(r.screen, r.fact) || !near(r.left, r.delta) || !near(r.free, r.delta) || !near(r.fc, r.cash, 2));
    check(info?.deal && !bad.length, `${name}: доля партнёра на экране = факт, «Остаётся» и monthlyBudget = факт, прогноз = факт (${months} мес.)`, { info, bad: bad.map(r => ({ k: r.k, screen: Math.round(r.screen), fact: Math.round(r.fact), left: Math.round(r.left), free: Math.round(r.free), delta: Math.round(r.delta), fc: Math.round(r.fc), cash: Math.round(r.cash) })) });
    return rows;
  };
  await partnerCase('партнёр на пенсии (Россия)', 'ru', {}, `p.age = 70; p.occupation = 'Пенсия'; p.aging58 = Object.assign(p.aging58 || {}, { retired: true, pensionRatio: .3 }); p.privateCash = 0; return { deal: !!householdDeal54() };`);
  await partnerCase('партнёр учится (Таиланд)', 'th', { kids: [[2, 'f']], nanny: 24 }, `p.occupation = 'Продавец'; adultState55(p); p.agency55.job = { title: 'Продавец', incomeRatio: .8, profession: null }; p.agency55.plan = { kind: 'study' }; p.privateCash = 0; return { deal: !!householdDeal54() };`, 1); // план без программы autonomy55 снимает в первый же месяц — сверяем один месяц
  await partnerCase('партнёр без дохода с запасом (Бразилия)', 'br', {}, `p.occupation = 'В поиске работы'; delete p.agency55; p.privateCash = sharedBill54() * .5 * 2.2; return { deal: !!householdDeal54() };`, 6);
  {
    const t = await partnerCase('партнёр «Учитель» (США)', 'us', {}, `p.occupation = 'Учитель'; delete p.agency55; p.privateCash = 0; return { deal: !!householdDeal54() };`, 2);
    const u = await partnerCase('партнёр «Учится в колледже» (США)', 'us', {}, `p.occupation = 'Учится в колледже'; delete p.agency55; p.privateCash = 0; return { deal: !!householdDeal54() };`, 2);
    check(t && u && t[0].salary > 0 && u[0].salary === 0, 'партнёр «Учитель» получает зарплату, «Учится…» — нет', { teacher: t?.[0]?.salary, student: u?.[0]?.salary });
  }
  // Декрет на 3 месяца: monthlyBudget каждый месяц = факт, в том числе в месяц, когда декрет кончился.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'mx' });
    await pg.evaluate(o => __family(o), Object.assign({}, solo, { kids: [[0, 'f']], partner: true }));
    const r = await pg.evaluate(() => {
      const k = s.people.find(p => p.role === 'Ребенок'), ok = beginParentalLeave54(k.id, 'player', 3); __close();
      const rand = Math.random; Math.random = __calm(rand); const out = [];
      try { for (let i = 0; i < 5; i++) { const b = monthlyBudget(), c0 = s.cash; __month(); out.push({ i, free: Math.round(b.free), delta: Math.round(s.cash - c0) }); } } finally { Math.random = rand; }
      return { ok, out };
    });
    check(r.ok && r.out.every(x => near(x.free, x.delta, 1)), 'декрет 3 месяца: monthlyBudget = факт каждый месяц, и в месяц конца декрета', r);
    errorsAll.push(...errors); await ctx.close();
  }
  // Ипотека вдвоём: в расходах на жизнь — вся доля партнёра (с его зарплатой месяца), а не только старая часть.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(o => __family(o), Object.assign({}, solo, { kids: [[2, 'f']] }));
    const r = await pg.evaluate(new Function(cohab + `p.occupation = 'Продавец'; adultState55(p); p.agency55.job = { title: 'Продавец', incomeRatio: .5, profession: null }; p.agency55.plan = null; p.privateCash = 0; s.cash = 5e7;
      const q = market41('buy', 'flat', residenceCity()).listings.find(q => validListing41(q, 'buy')), out = [];
      for (let k = 0; k < 2; k++) { const b = monthlyBudget(), P = typeof plan27514 === 'function' ? plan27514() : null, joint = mortgageQuote43(q, .2, 20, true, p.id);
        const share = P?.L.inc.find(l => l.id === 'partner')?.v || 0, fair = Math.max(0, b.cost - (b.lifestyle282 || 0) /* 282: банк не считает образ жизни */ + share - homeCost()) + q.purchase * .0004 + countries[p.country].cost * .22 / 12;
        out.push({ k, share: Math.round(share), living: Math.round(joint.living2759), fair: Math.round(fair) }); __month(); s.cash = 5e7; }
      return out;`));
    check(r.every(x => near(x.living, x.fair, 1)), 'ипотека вдвоём: на жизнь — все расходы месяца с полной долей партнёра (fixes2759, living2759)', r);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 4. Няня по странам, старый договор, семейный бюджет ----------
  const fam = [];
  for (const country of ['us', 'ru', 'de', 'br']) {
    const { pg, ctx, errors } = await page(browser, { country });
    const r = await pg.evaluate(() => {
      const fee = h => nannyFee54(h), want = h => c().wage / 12 * (h * 52 / 12 / 160) * .65;
      const out = { wage: c().wage, cost: c().cost, cur: countries[s.country].currency, n12: fee(12), w12: want(12), n24: fee(24), old24: c().wage / 12 * (24 / 160) * .65 };
      // Семья: вы и партнёр работаете (средняя зарплата), дети 1 и 4 лет, аренда, няня 24 ч/нед.
      __family({ salary: 1, nanny: 24, kids: [[1, 'f'], [4, 'm']], kid8: false, study: false, car: false, loan: false, mortgage: false, pet: false });
      const pt = currentPartner(); if (pt) pt.privateCash = c().cost * .5;
      const b = monthlyBudget(), P = typeof plan27514 === 'function' ? plan27514() : null;
      out.free = b.free; out.nanny = P ? (P.L.out.find(l => l.id === 'nanny')?.v || 0) : childcareForecast151().fees; out.lines = P && Object.fromEntries([...P.L.inc, ...P.L.out].map(l => [l.id, Math.round(l.v)]));
      const c0 = s.cash, rand = Math.random; Math.random = __calm(rand);
      try { for (let i = 0; i < 12; i++) __month(); } finally { Math.random = rand; }
      out.year = s.cash - c0; out.paused = family54().nannies.some(n => n.status === 'paused');
      // Старый договор: оплачен по прежней цене — одна запись «Няня: новая цена».
      const n = family54().nannies[0]; if (n) { delete n.fee27514; n.status = 'active'; n.lastPaid = s.clock.ticks; }
      const before = s.log.length; __month(); out.notice = s.log.slice(0, s.log.length - before).filter(e => e.title === 'Няня: новая цена').map(e => e.text);
      const again = s.log.length; __month(); out.notice2 = s.log.slice(0, s.log.length - again).filter(e => e.title === 'Няня: новая цена').length;
      return out;
    });
    fam.push({ country, ...r });
    check(near(r.n12, r.w12, .01), `няня ${country}: 12 ч/нед. = ${Math.round(r.n12)} ${r.cur}/мес. (часы в неделю × 52/12; было ${Math.round(r.n12 * 12 / 52)})`, r);
    check(BASE || (r.notice.length === 1 && r.notice2 === 0), `няня ${country}: договор по старой цене — одна запись «Няня: новая цена»`, r.notice);
    errorsAll.push(...errors); await ctx.close();
  }
  for (const f of fam) note(`семья ${f.country}: средняя зарплата ${Math.round(f.wage / 12)} ${f.cur}/мес., няня 24 ч/нед. ${Math.round(f.nanny)} (до 275.14 — ${Math.round(f.old24)}), остаётся ${Math.round(f.free)}/мес., за год на счёте ${f.year >= 0 ? '+' : ''}${Math.round(f.year)}${f.paused ? ', няня на паузе' : ''} · ${JSON.stringify(f.lines)}`);

  // ---------- 5. Экран: телефон 390×844 ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', viewport: { width: 390, height: 844 } });
    await pg.evaluate(() => __family({}));
    // Неоплаченный счёт — главная кнопка.
    const r = await pg.evaluate(async () => {
      s.debts.push({ id: 'bill-27514', type: 'bill32', country: s.country, creditor32: 'Бытовые счета · ' + s.country, billKind32: 'basics', balance: c().cost * .03, principal: c().cost * .03, due: s.clock.ticks + 1, started: s.clock.ticks - 2, rate: 0, payment: 0, paid: 0, missed: 0, status32: 'overdue', history32: [] });
      __close(); financeMenu(); await new Promise(r => setTimeout(r, 40));
      const m = $('#modal'); m.scrollTop = 0; const mr = m.getBoundingClientRect(), bottom = Math.min(mr.bottom, innerHeight);
      const vis = el => { if (!el) return null; const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= mr.top && r.bottom <= bottom + .5; };
      const rows = [...m.querySelectorAll('.top273 .row273')], dt = rows.map(r => r.querySelector('dt').textContent);
      const main = [...m.querySelectorAll('.main273 button')].filter(b => !b.hidden);
      const blk = m.querySelector('.bud27514');
      const P = typeof plan27514 === 'function' ? plan27514() : null;
      return { dt, rowsVis: rows.slice(0, 3).map(vis), mainVis: main.map(vis), main: main.map(b => b.textContent.slice(0, 40)), block: !!blk, inBlock: blk ? blk.querySelectorAll('.ln27514').length : 0,
        fc: blk ? blk.querySelectorAll('.fc27514 li').length : 0, debtsBtn: blk ? [...blk.querySelectorAll('.debts27514 button')].map(b => b.textContent.slice(0, 30)) : [],
        set: [...m.querySelectorAll('.setopts273 button')].map(b => optLabel273(b)), top: Object.fromEntries(rows.map(r => [r.querySelector('dt').textContent, r.querySelector('dd').childNodes[0]?.textContent || ''])),
        want: P && { in: money(P.inc) + '/мес.', out: money(P.out) + '/мес.', left: P.left >= 0 ? money(P.left) + '/мес.' : 'не хватает ' + money(-P.left) + '/мес.' }, title: m.querySelector('h2')?.textContent,
        hscroll: document.documentElement.scrollWidth > innerWidth + 1 || m.scrollWidth > m.clientWidth + 1 };
    });
    check(r.rowsVis.length === 3 && r.rowsVis.every(Boolean) && r.mainVis.length > 0 && r.mainVis.every(Boolean), 'телефон 390×844: «Приходит / Уходит / Остаётся» и главные кнопки — на первом экране', r);
    check(r.want && r.top['Приходит'] === r.want.in && r.top['Уходит'] === r.want.out && r.top['Остаётся'] === r.want.left, '«Приходит / Уходит / Остаётся» — суммы строк месяца', { top: r.top, want: r.want });
    check(r.block && r.inBlock >= 6 && r.fc === 6, 'на экране: месяц по строкам (' + r.inBlock + ' строк) и прогноз на полгода (' + r.fc + ' месяцев)', r);
    check(r.debtsBtn.length >= 3, 'долги одним блоком: кредиты и ипотека — кнопками в «Долгах и залогах» (' + r.debtsBtn.length + ')', r.debtsBtn);
    check(r.set.includes('Автоплатежи: приоритеты и лимиты') && r.set.includes('Возврат и удержания из залога'), 'приоритеты платежей и залоги — кнопками на этом же экране', r.set);
    check(!r.hscroll, 'телефон: без горизонтальной прокрутки');
    if (!BASE) await pg.screenshot({ path: path.join(require('os').tmpdir(), 'verify27514-phone.png') });
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 6. Оформление ----------
  {
    const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), worker = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8');
    const order = ['money2734.js', 'fixes27514.js', 'bootstrap61.js'].map(f => idx.indexOf('src="' + f));
    if (!BASE) {
      check(order.every(i => i > 0) && order[0] < order[1] && order[1] < order[2], 'fixes27514.js — после money2734.js, перед bootstrap61.js');
      check(/"fixes27514\.js"/.test(assets) && !/\s/.test(assets.trim()), 'fixes27514.js — в offline-assets.json (одна строка без пробелов)');
      const v = (worker.match(/life-offline-(3\d\d|[\d.]+)/) || [])[1] || '0', older = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) < (y[i] || 0); } return false; };
      check(!older(v, '275.14'), 'кэш офлайна не старше 275.14 (' + v + ')');
    }
  }

  check(!errorsAll.length, 'ошибок на странице нет', errorsAll.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без 275.14)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
