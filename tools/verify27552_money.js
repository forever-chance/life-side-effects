// Проверки сборки 275.52 (fixes27552.js): прогноз и monthlyBudget = то, что спишет месяц. Без сервера:
//   node tools/verify27552_money.js        BASE=1 — index.html без fixes27552.js (падают проверки 1 и 2)
// 1. Питомец партнёра (291, payer — партнёр): прогноз «Финансов» на полгода = факт, пока деньги партнёра кончаются
//    (раньше доля партнёра в прогнозе держалась на месяц-два дольше: nl — 0, 0, 24, 24, 24, 24).
// 2. Подросток возвращается от бабушки (289, away.long до until): monthlyBudget в месяц возвращения = факт и = «Финансы».
// 3. Расчёт не тратит случайные числа игры; файл подключён последним перед bootstrap61.js, есть в offline-assets.json.
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};const BASE=process.env.BASE==='1';const UNDO={};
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
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27552\.js[^"]*"><\/script>/g, ''));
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


let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  // ---------- 1. Питомец партнёра ----------
  for (const cc of ['nl', 'us']) {
    const res = {};
    for (const withPet of [false, true]) {
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 291 });
      res[withPet ? 'pet' : 'none'] = await pg.evaluate(withPet => {
        __family({ salary: 1.6, kid8: true, club: true, loan: true, mortgage: false, study: false, pet: true, car: true, nanny: 12 }); s.workHours = 40;
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        const P = currentPartner(), share = partner27514();
        P.occupation = ''; if (P.agency55) P.agency55.job = null;
        P.privateCash = share * 3.5 / fxRate86(P.country);
        if (withPet) { if (typeof makePet291 !== 'function') return { skip: true }; makePet291({ key: 'v27552-pdog', kind: 'dog', owner: P.id, keeper: P.id, payer: P.id }); }
        s.pending = []; s.clock.running = false;
        const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
        let F; try { F = forecast27514(6); monthlyBudget(); plan27514(); } finally { Math.random = orig; }
        const fact = [], shares = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { shares.push(Math.round(plan27514().L.inc.find(l => l.id === 'partner')?.v || 0)); __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { diffs: F.map((f, i) => Math.round(f.cash - fact[i])), shares, rnd: n, pets: s.pets.filter(x => x.household183?.payer === P.id).length };
      }, withPet);
      errorsAll.push(...errors); await ctx.close();
    }
    const a = res.none, b = res.pet;
    check(a.diffs.every(d => Math.abs(d) <= 2), cc + ': без питомца партнёра прогноз = факт (разница ' + a.diffs.join(', ') + ')', a);
    if (b.skip) check(false, cc + ': нет makePet291 (291)');
    else {
      check(b.pets >= 1 && b.shares.some((v, i) => i > 0 && v < b.shares[0]), cc + ': сценарий — доля партнёра кончается при его собаке (' + b.shares.join(', ') + ')', b);
      check(b.diffs.every(d => Math.abs(d) <= 2), cc + ': собака партнёра — прогноз на полгода = факт (разница ' + b.diffs.join(', ') + ')', b);
      check(b.rnd === 0, cc + ': прогноз и monthlyBudget не тратят случайные числа (' + b.rnd + ')', b.rnd);
    }
  }
  // ---------- 2. Подросток возвращается от бабушки ----------
  for (const cc of ['ru', 'de']) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 289 });
    const r = await pg.evaluate(() => {
      __family({ kid8: false, club: false, loan: false, mortgage: false, study: false, pet: false, car: false, nanny: 0, kids: [] });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      if (typeof awayLong289 !== 'function') return null;
      const k = person('Ребенок', 16, 'f', s.country); k.role = 'Ребенок'; k.country = s.country; k.city18 = residenceCity(); k.birthYear = s.year - 16; s.people.push(k); familyState27();
      k.teen289 = Object.assign(k.teen289 || {}, { away: { at: 'grandma', gid: null, t: s.clock.ticks, until: s.clock.ticks + 2, long: true } });
      s.pending = []; s.clock.running = false;
      const out = []; const rand = Math.random; Math.random = __calm(rand);
      try {
        for (let m = 0; m < 4; m++) {
          const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
          let P, b; try { P = plan27514(); b = monthlyBudget(); } finally { Math.random = orig; }
          const c0 = s.cash; __month();
          out.push({ m, away: awayLong289(k), screen: Math.round(P.left), budget: Math.round(b.free), fact: Math.round(s.cash - c0), rnd: n, fix: b.fixes27552 || null });
        }
      } finally { Math.random = rand; }
      return out;
    });
    if (!r) check(false, cc + ': нет awayLong289 (289)');
    else {
      check(r.some(x => x.away) && r.some(x => !x.away), cc + ': сценарий — подросток у бабушки, потом дома', r);
      check(r.every(x => Math.abs(x.budget - x.fact) <= 1), cc + ': monthlyBudget = факт, в том числе в месяц возвращения (' + r.map(x => x.budget - x.fact).join(', ') + ')', r);
      check(r.every(x => Math.abs(x.screen - x.fact) <= 1), cc + ': «Финансы» = факт (' + r.map(x => x.screen - x.fact).join(', ') + ')', r);
      check(r.every(x => x.rnd === 0), cc + ': monthlyBudget и «Финансы» не тратят случайные числа', r.map(x => x.rnd));
    }
    errorsAll.push(...errors); await ctx.close();
  }
  await browser.close();
  // ---------- 3. Оформление ----------
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const srcs = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
  const i = srcs.indexOf('fixes27552.js'), j = srcs.indexOf('bootstrap61.js');
  if (!BASE) {
    check(i >= 0 && j > i && srcs.slice(i + 1, j).every(f => /^(fixes275(5[3-9]|[6-9]\d)|inflation294|prof295|pensions2831|goals296|offers297|childhood298|childhood300|jobs299|family301|hours302|fixes27565|parents303|fixes27564|prof305|jobs305|camps307|wallets308|finale309|elder311|reviews313|emigr310|goals314|biz312|injury315|troupe317|romance316|fixes27571|fixes27570|fixes27573|fixes2738|fixes2739|fixes27310|fixes2737|fixes27576|fixes27577|fixes27578|mortality2581|fixes2943|fixes27574|forks306|storage304)(-data)?\.js$/ /* 295: и prof295*.js; 283.1: и pensions2831*.js; 296, 297, 298 */.test(f)) /* 275.53: за ним — только точечные 2755x+; 294 — inflation294*.js */, 'fixes27552.js — последним перед bootstrap61.js', srcs.slice(-6));
    check(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8').includes('"fixes27552.js"'), 'fixes27552.js — в offline-assets.json');
    check(/^СБОРКА 275\.52/m.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) /* 275.61: раздел ищется по заголовку, без предела длины — файл растёт сверху */, 'CHANGES-275.txt: раздел 275.52 сверху' /* 275.53: над ним — 275.53 */);
  }
  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
