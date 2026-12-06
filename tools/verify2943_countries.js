// Проверки сборки 294.3 «Богатые и бедные страны» (fixes2943-data.js, fixes2943.js, inflation294.js «294.3»).
//   node tools/verify2943_countries.js     SEEDS=20 (долгий рост); TABLE=1 — таблицы; BROWSER=0 — без браузерной части
//   BASE=1 — без fixes2943*.js (и без данных 294.3 в сценарии): падает.
// 1. Уровень жизни 2021 (Германия = 1): средняя зарплата страны к стоимости жизни (countries.wage / cost — близкие,
//    финал 309) и зарплата economy97 к cost (вакансии героя) — у каждой страны в пределах ±12% от таблицы T;
//    Германия к России ×1,7…2,3; группы: высокий ≥ 0,8, средний-высокий 0,6…0,95, средний 0,35…0,6, низкий 0,34…0,42.
// 2. Долгий рост (SEEDS зёрен, правила 294.3 с 2022): медиана уровня 2050/2075/2100; ни одна страна ниже Германии не
//    обгоняет её к 2090 (у 90% зёрен), разрыв (в логарифме) от 2022 к 2100 закрывается не больше чем на 75%, у бедных
//    (T ≤ 0,6) — хоть на 20%; богатые (T ≥ 1) — не ниже 0,9 Германии. Старое сохранение (b3 = 2040): ряды до января
//    2040 включительно — как без 294.3.
// 3. Браузер: новая жизнь — поправки целиком (idx294 зарплат ×om, цен ×pi, countries.wage ещё ×K, своё дело — без K),
//    финал 309 «на среднюю зарплату в Германии можно купить в N раз больше, чем в России» — N ≈ 1,8; старое сохранение
//    (без b2943) — в год открытия ничего не меняется, дальше ступени в январь до полной поправки за 5 лет, пенсии 283 —
//    за стаж до открытия — в прежней мере, «Цены и зарплаты» говорят, что меняется; корзина (countries.cost) — × pi × nu,
//    аренда без объявления — × om; INF=off — всё как до 294.3.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..'), BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const CC = ['nl','rs','ru','us','br','jp','fr','es','de','uk','ca','kr','cn','mx','it','au','tr','za','th','no','in','id','eg','ma','pl'];
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const has2943 = !BASE && fs.existsSync(path.join(ROOT, 'fixes2943-data.js'));

// ---------- 1. Таблица 2021 ----------
function tables() {
  const ctx = { console, document: { querySelector() { return null; }, addEventListener() {} }, navigator: {}, localStorage: { getItem() { return null; }, setItem() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of ['economy97.js', 'expansion95.js']) vm.runInContext(read(f) + '\n;this.economy97=typeof economy97!=="undefined"?economy97:this.economy97;this.expansion95=typeof expansion95!=="undefined"?expansion95:this.expansion95;', ctx);
  const g = read('game.js'), a = g.indexOf('const countries={'), b = g.indexOf('const traits=');
  vm.runInContext(g.slice(a, b).replace('const countries', 'this.countries'), ctx);
  if (has2943) vm.runInContext(read('fixes2943-data.js') + '\n;this.inflation2943=inflation2943;', ctx);
  return ctx;
}
const X = tables(), C = X.countries, E = X.economy97.countries, R3 = X.inflation2943?.rows || {};
const rowOf = cc => R3[cc] || { pi: 1, om: 1, K: 1 };
const sal = cc => cc === 'rs' ? E.rs.salary / E.rs.fx : E[cc].salary;
const Rn = (cc, after) => { const r = after ? rowOf(cc) : { pi: 1, om: 1, K: 1 }; return C[cc].wage * r.K * r.om / (C[cc].cost * r.pi); };
const Rh = (cc, after) => { const r = after ? rowOf(cc) : { pi: 1, om: 1, K: 1 }; return 12 * sal(cc) * r.om / (C[cc].cost * r.pi); };
const T = Object.fromEntries(CC.map(cc => [cc, R3[cc]?.T ?? NaN]));
{
  const rel = (f, cc, after) => f(cc, after) / f('de', after);
  if (process.env.TABLE === '1' || true) {
    console.log('     уровень 2021, Германия = 1: таблица T · средняя зарплата страны / стоимость жизни (до → после) · зарплата вакансий / стоимость жизни (до → после)');
    for (const cc of CC) console.log('     ' + cc + '  T ' + (T[cc] ?? NaN).toFixed(2) + ' (' + (R3[cc]?.c || '-') + ')   ' + rel(Rn, cc, false).toFixed(2) + ' → ' + rel(Rn, cc, true).toFixed(2) + '   ' + rel(Rh, cc, false).toFixed(2) + ' → ' + rel(Rh, cc, true).toFixed(2));
  }
  const bad = CC.filter(cc => !(Math.abs(rel(Rn, cc, true) / T[cc] - 1) <= .12 && Math.abs(rel(Rh, cc, true) / T[cc] - 1) <= .12));
  check(has2943 && !bad.length, 'средняя зарплата страны и зарплата вакансий к стоимости жизни — у всех 25 стран в пределах ±12% от таблицы', bad);
  const k = Rn('de', true) / Rn('ru', true), kh = Rh('de', true) / Rh('ru', true);
  check(k >= 1.7 && k <= 2.3 && kh >= 1.7 && kh <= 2.3, 'Германия к России ×1,7…2,3 (было ×' + (Rn('de', false) / Rn('ru', false)).toFixed(2) + ')', [k, kh]);
  const groups = { high: [['nl','us','no','au','ca','de','uk'], .8, 9], midhigh: [['jp','kr','fr','es','it','pl'], .6, .95], mid: [['ru','rs','tr','br','mx','cn','th','za'], .35, .6], low: [['eg','ma','in','id'], .34, .42] };
  const badG = [];
  for (const [g, [list, lo, hi]] of Object.entries(groups)) for (const cc of list) { const v = rel(Rn, cc, true); if (!(v >= lo && v <= hi)) badG.push(g + ' ' + cc + ' ' + v.toFixed(2)); }
  check(!badG.length, 'группы: высокий ≥ 0,8, средний-высокий 0,6…0,95, средний 0,35…0,6, низкий 0,34…0,42', badG);
  const badR = CC.filter(cc => { const r = rowOf(cc); return !(r.pi >= 1 && r.pi <= 1.35 && r.om >= .4 && r.om <= 1.15 && r.K >= .6 && r.K <= 1.2); });
  check(has2943 && !badR.length, 'поправки в разумных пределах: цены ×1…1,35, зарплаты ×0,4…1,15, средняя ×0,6…1,2', badR);
}

// ---------- 2. Долгий рост ----------
function sandbox(with2943) {
  const fx = { nl: 1, fr: 1, es: 1, de: 1, it: 1, rs: 1, ru: 85.3, us: 1.1326, uk: .84, ca: 1.4393, kr: 1346, cn: 7.19, br: 6.31, mx: 23.14, jp: 130.38, au: 1.56, tr: 15.23, za: 18.1, th: 37.7, no: 9.99, in: 84.2, id: 16100, eg: 17.87, ma: 10.47, pl: 4.6 };
  const ctx = { console, Math: Object.create(Math), window: {}, navigator: { webdriver: false } };
  ctx.Math.random = () => { ctx.rnd = (ctx.rnd || 0) + 1; return .5; };
  ctx.countries = Object.fromEntries(CC.map(cc => [cc, { name: cc, cost: 1000, wage: 2000, move: 500, tuition: 300, currency: '¤' }]));
  ctx.economy97 = { countries: Object.fromEntries(CC.map(cc => [cc, { fx: fx[cc] * (cc === 'rs' ? 117.58 : 1), salary: 100, cities: {} }])) };
  ctx.fxRates86 = { ...fx };
  for (const f of ['start', 'monthlyFinance', 'advanceMonth', 'rollYear', 'cityExpenseFactor126', 'log', 'save', 'money'])
    ctx[f] = function () { return f === 'money' ? String(arguments[0]) : undefined; };
  ctx.fxRate86 = () => 1; ctx.economyLocal97 = v => v; ctx.economyCity97 = () => null; ctx.s = null;
  vm.createContext(ctx);
  const files = with2943 ? ['inflation294-data.js', 'fixes2943-data.js', 'inflation294.js'] : ['inflation294-data.js', 'inflation294.js'];
  vm.runInContext(files.map(read).join('\n;\n') + '\n;globalThis.__api={series294,inflation294Data};', ctx);
  return ctx;
}
{
  const SEEDS = +(process.env.SEEDS || 20), YS = [2025, 2050, 2075, 2090, 2100], yi = Y => Y - 2022;
  const q = (arr, p) => { const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
  const run = (A, lvl0, b3) => {
    const L = Object.fromEntries(CC.map(cc => [cc, Object.fromEntries(YS.map(Y => [Y, []]))]));
    for (let k = 0; k < SEEDS; k++) {
      const seed = 'seed' + k, D = A.series294(seed, 'de', 2022, b3), dWP = Y => D.W[yi(Y)] / D.P[yi(Y)];
      for (const cc of CC) { const S = A.series294(seed, cc, 2022, b3); for (const Y of YS) L[cc][Y].push(lvl0[cc] * (S.W[yi(Y)] / S.P[yi(Y)]) / dWP(Y)); }
    }
    return L;
  };
  const Aold = sandbox(false).__api, Anew = has2943 ? sandbox(true).__api : Aold;
  const lvlOld = Object.fromEntries(CC.map(cc => [cc, Rn(cc, false) / Rn('de', false)]));
  const lvlNew = Object.fromEntries(CC.map(cc => [cc, has2943 ? Rn(cc, true) / Rn('de', true) : lvlOld[cc]]));
  const Lo = run(Aold, lvlOld), Ln = run(Anew, lvlNew);
  console.log('     уровень жизни к Германии, медиана ' + SEEDS + ' зёрен (средняя зарплата страны / стоимость жизни): до 294.3 → после');
  for (const cc of CC) console.log('     ' + cc + '  ' + YS.filter(Y => Y !== 2090).map(Y => Y + ' ' + q(Lo[cc][Y], .5).toFixed(2) + ' → ' + q(Ln[cc][Y], .5).toFixed(2)).join('   '));
  const over = [], close = [], slow = [], rich = [];
  for (const cc of CC) {
    const t = lvlNew[cc];
    if (t < .98) {
      const share = Ln[cc][2090].filter(v => v >= 1).length / SEEDS;
      if (share > .1) over.push(cc + ' ' + share);
      const g0 = Math.log(1 / t), g1 = Math.log(1 / Math.min(.999, q(Ln[cc][2100], .5))), cl = 1 - g1 / g0;
      if (cl > .75) close.push(cc + ' ' + cl.toFixed(2));
      if (t <= .6 && cl < .2) slow.push(cc + ' ' + cl.toFixed(2));
    } else if (q(Ln[cc][2100], .5) < .9) rich.push(cc + ' ' + q(Ln[cc][2100], .5).toFixed(2));
  }
  check(has2943 && !over.length, 'страна ниже Германии не обгоняет её к 2090 (у 90% зёрен)', over);
  check(has2943 && !close.length, 'разрыв с Германией к 2100 закрывается не больше чем на 75% (в логарифме, от 2022)', close);
  check(has2943 && !slow.length, 'бедные страны догоняют: разрыв к 2100 меньше хоть на 20%', slow);
  check(!rich.length, 'богатые страны к 2100 — не ниже 0,9 Германии', rich);
  check(q(Ln.ru[2090], .5) < .9 && q(Ln.de[2090], .5) / q(Ln.ru[2090], .5) >= 1.15, 'Россия в 2090 — ниже Германии (было: впереди)', [q(Lo.ru[2090], .5), q(Ln.ru[2090], .5)]);
  // Старое сохранение: до января b3 включительно — как без 294.3 (b3 = ∞).
  if (has2943) {
    const badS = [];
    for (let k = 0; k < 5; k++) for (const cc of CC) {
      const a = Anew.series294('old' + k, cc, 2030, 2040), b = Anew.series294('old' + k, cc, 2030, Infinity);
      for (let Y = 2022; Y <= 2040; Y++) if (a.W[yi(Y)] !== b.W[yi(Y)] || a.P[yi(Y)] !== b.P[yi(Y)]) { badS.push(cc + ' ' + Y); break; }
      if (a.W[yi(2060)] === b.W[yi(2060)] && cc === 'in') badS.push('in: правила 294.3 после 2040 не действуют');
    }
    check(!badS.length, 'старое сохранение (b3 = 2040): ряды до января 2040 включительно — как без 294.3, дальше — новые', badS);
  } else check(false, 'старое сохранение: нет данных 294.3');
}

// ---------- 3. Браузер ----------
(async () => {
  if (process.env.BROWSER === '0') return finish();
  const L = require('./verify294_lib.js');
  const browser = await L.chromium.launch();
  const strip = async pg => {};
  try {
    const init = BASE ? () => {} : null;
    const { pg, errors } = await L.page(browser, { country: 'ru', init: BASE ? () => { window.__base2943 = 1; } : null });
    const r = await pg.evaluate(() => {
      const o = {}, lv = (cc, k) => lvl294(cc, k);
      o.year = s.year; o.b2943 = s.inf294?.b2943;
      o.om = idx294('ru', 'w') / lv('ru', 'w'); o.pi = idx294('br', 'p') / lv('br', 'p'); o.piRu = idx294('ru', 'p') / lv('ru', 'p');
      o.K = countries.ru.wage / (countryBase294.ru.wage * idx294('ru', 'w'));
      o.bizK = businessW263({ country: 'ru' }) * 12 / (countryBase294.ru.wage * idx294('ru', 'w'));
      o.vac = vacancyWage97('ru', 'Екатеринбург') / (55450 * 12 * lv('ru', 'w'));
      // Корзина (countries.cost — всё, что считается долей стоимости жизни, у героя и у людей) — × pi × nu.
      o.nu = { in: nu2943('in'), ru: nu2943('ru'), de: nu2943('de'), us: nu2943('us') };
      o.costIn = countries.in.cost / (countryBase294.in.cost * lv('in', 'p')); o.costBr = countries.br.cost / (countryBase294.br.cost * lv('br', 'p'));
      { const p = { id: 'n2943', country: 'in', age: 40 }, N = countries.in.cost * .65 / 12; o.wal = wallet308(p, 0, N * 1.2, N) > 0; }
      // Мексика: жильё своей мерой (oh), не мерой зарплат.
      o.mx = { h: idx294('mx', 'h') / lv('mx', 'h'), w: idx294('mx', 'w') / lv('mx', 'w') };
      // Вещи по ценам — без корзины (nu): ремонт машины; ЭКО и усыновление — по зарплатам (om); банк — партнёр как в игре.
      { const v = { kind: 'car', condition: 50 }; o.repair = vehicleRepairQuote56(v) / (countries.ru.cost / nu2943('ru')); }
      o.adopt = adoptQuote27519().cost / (countries.ru.cost * .1); o.costW = costW2943('ru');
      o.bank = partnerScale2759({ id: 'p2943', country: 'ru', city18: 'Екатеринбург' });
      // Аренда без объявления — в мере жилья (om), как объявления.
      { const h = s.housing, keep = JSON.stringify(h); try { activateHome(); moveHome('rent', residenceCity(), 'suburb'); __close(); delete s.housing.listing41; const v = homeCost(); o.rentNo = v / (countryBase294.ru.cost * lv('ru', 'p') * districts[s.housing.area].rent / 12 / (s.housing.occupant ? 2 : 1)); } catch (e) { o.rentNo = String(e); } finally { s.housing = JSON.parse(keep); } }
      // Финал 309: «на среднюю зарплату в Германии можно купить в N раз больше, чем в России» (2022 — уровень таблиц).
      const keep = finaleH309; finaleH309 = s;
      try { const buy = c0 => stdBuy2943(s, c0, 2022); o.buy = buy('de') / buy('ru'); o.buyIn = buy('de') / buy('in'); o.buyUs = buy('us') / buy('de'); }
      finally { finaleH309 = keep; }
      // Старое сохранение (до 294.3): без b2943 → год открытия; ступени в январь.
      const st = s.inf294; delete st.b2943; const y0 = s.year;
      const before = { w: countries.ru.wage, v: vacancyWage97('ru', 'Екатеринбург'), c: countries.br.cost };
      o.noField = { om: idx294('ru', 'w') / lv('ru', 'w'), K: countries.ru.wage / (countryBase294.ru.wage * idx294('ru', 'w')) };
      ensure294('open');
      o.b3 = st.b2943 === y0;
      o.same = { w: countries.ru.wage / before.w, v: vacancyWage97('ru', 'Екатеринбург') / before.v };
      o.ramp = [];
      for (let k = 0; k <= 6; k++) { s.year = y0 + k; o.ramp.push([idx294('ru', 'w') / lv('ru', 'w'), idx294('br', 'p') / lv('br', 'p')]); }
      s.year = y0 + 2;
      o.x0 = !!s.pension283?.x2943;
      // Снимок стажа ставится и без перехода b2943 (режим 'ls': жизнь восстановлена раньше файла) — только в год открытия.
      { const P = st283(), keepX = P.x2943; delete P.x2943; s.year = y0 + 1; snapRec2943(); const late = !!P.x2943; s.year = y0; snapRec2943(); o.snap = [late, !!P.x2943]; P.x2943 = keepX; s.year = y0 + 2; }
      // Цель «Запас» 314: нужная сумма идёт и за корзиной (nu) — в старом сохранении, пока поправка входит.
      { s.year = y0 + 3; const g = { ctx: { what: 'm3', amt: 1000, cc: 'ru', ik: 'p', p0: idx294('ru', 'p') } }; o.goal = [need314(g).need / 1000, nu2943('ru')]; s.year = y0 + 2; }
      // Доля 0,8 — на ступенчатом участке шкалы (nrrLow ≠ nrr): процент замещения — по непереведённой доле, пенсия та же.
      // (Сравнение — с поправкой на обычный рост средней 294: lvl294 с годом.)
      { const P = st283(), R = P.rec, keepR = JSON.stringify(R), keepX = P.x2943; o.pen = {}; try { for (const cc of ['ru', 'br', 'mx', 'us']) { for (const k of Object.keys(R)) delete R[k]; R[cc] = { m: 420, p: 420, x: 336 }; P.x2943 = { [cc]: 336 }; s.year = y0; const p0 = pensionCalc283().parts.find(x => x.cc === cc), a0 = (p0?.amount || 0) / fx283(cc, s.country); s.year = y0 + 3; const p3 = pensionCalc283().parts.find(x => x.cc === cc), a3 = (p3?.amount || 0) / fx283(cc, s.country); const T = table283(cc); o.pen[cc] = [a0, a3 / (lvl294(cc, 'w', y0 + 3) / lvl294(cc, 'w', y0)), fac2943(cc, 'om') * fac2943(cc, 'K'), T.nrrLow !== T.nrr, p3?.x]; } } catch (e) { o.pen = String(e); } finally { const nr = JSON.parse(keepR); for (const k of Object.keys(R)) delete R[k]; Object.assign(R, nr); P.x2943 = keepX; } }
      s.year = y0 + 2;
      o.text = pricesText294();
      s.year = y0;
      return o;
    });
    const near = (a, b, e = .005) => Math.abs(a - b) <= e;
    check(!BASE && r.b2943 === 2022, 'новая жизнь: s.inf294.b2943 = 2022', r.b2943);
    check(near(r.om, .82) && near(r.pi, 1.3) && near(r.piRu, 1), 'новая жизнь: зарплаты и жильё России ×0,82, цены Бразилии ×1,3, цены России без поправки', [r.om, r.pi, r.piRu]);
    check(near(r.K, .76) && near(r.bizK, 1) && near(r.vac, .82), 'средняя зарплата России ещё ×0,76; своё дело её не видит; вакансии — ×0,82', [r.K, r.bizK, r.vac]);
    check(near(r.nu?.in, .63, .002) && near(r.nu?.ru, .94, .002) && r.nu?.de === 1 && r.nu?.us === 1 && near(r.costIn, .63) && near(r.costBr, 1.3 * .70) && r.wal, 'корзина в мере страны: стоимость жизни Индии ×0,63, Бразилии ×1,3·0,70, Германия и США — как было; средний взрослый в Индии копит', [r.nu, r.costIn, r.costBr]);
    check(near(r.mx?.h, .27) && near(r.mx?.w, .86), 'Мексика: жильё своей мерой ×0,27, зарплаты ×0,86', r.mx);
    check(near(r.repair, .013, 1e-6) && near(r.adopt, r.costW, 1e-6) && near(r.costW, .82 / .94, .002) && r.bank === 1, 'ремонт машины — по ценам (без корзины), усыновление — по зарплатам (×' + (r.costW || 0).toFixed(2) + '), банк считает партнёру то же, что игра', [r.repair, r.adopt, r.costW, r.bank]);
    check(near(r.rentNo, .82, .01), 'аренда без объявления — в мере жилья (×0,82, как объявления), а не корзины', r.rentNo);
    check(r.buy >= 1.7 && r.buy <= 2.0 && r.buyIn >= 2.3 && r.buyUs >= 1, 'финал 309: в Германии на среднюю зарплату можно купить в ×' + (r.buy || 0).toFixed(2) + ' раза больше, чем в России, в Индии — ×' + (r.buyIn || 0).toFixed(2) + ', США не ниже Германии', [r.buy, r.buyIn, r.buyUs]);
    check(near(r.noField.om, 1) && near(r.noField.K, 1), 'сохранение без b2943 (до открытия) — без поправок', r.noField);
    check(r.b3 && near(r.same.w, 1, 1e-9) && near(r.same.v, 1, 1e-9), 'старое сохранение: в год открытия средняя зарплата и вакансии те же', r.same);
    const ramp = r.ramp || [], st5 = Math.pow(.82, 1 / 5);
    check(ramp.length === 7 && near(ramp[0][0], 1) && near(ramp[1][0], st5) && near(ramp[3][0], Math.pow(.82, 3 / 5)) && near(ramp[5][0], .82) && near(ramp[6][0], .82) && near(ramp[5][1], 1.3) && near(ramp[1][1], Math.pow(1.3, .2)),
      'старое сохранение: поправка входит ступенями в январь, целиком — через 5 лет', ramp);
    check(Array.isArray(r.snap) && r.snap[0] === false && r.snap[1] === true, 'старое сохранение: снимок стажа ставится и без перехода b2943, только в год открытия', r.snap);
    check(Array.isArray(r.goal) && r.goal[1] < .99 && near(r.goal[0], r.goal[1], .002), 'старое сохранение: цель «Запас» идёт и за корзиной (×' + (r.goal?.[1] || 0).toFixed(3) + ')', r.goal);
    { const pv = r.pen && typeof r.pen === 'object' ? Object.values(r.pen) : []; check(r.x0 !== undefined && pv.length === 4 && pv.every(v => Array.isArray(v) && v[0] > 0 && Math.abs(v[2] - 1) > .01 && Math.abs(v[1] / v[0] - 1) < .01) && pv.some(v => v[3]), 'старое сохранение: стаж до открытия — в прежней мере, процент замещения — по прежней доле (пенсия за него та же у ru, br, mx, us при средней ×' + pv.map(v => v[2].toFixed(2)).join(', ×') + ')', r.pen); }
    check(/До января \d{4} года каждый январь сверх обычного роста цен и зарплат: зарплаты на новых местах и аренда — примерно −4%, повседневные расходы — −1%, доходы близких — −9%/.test(r.text || ''), '«Цены и зарплаты»: что меняется каждый январь и до какого года', r.text);
    check(!errors.length, 'без ошибок на странице', errors);
    await pg.context().close();
    // INF=off — как до 294.3.
    process.env.INF = 'off';
    const P2 = await L.page(browser, { country: 'ru' });
    const r2 = await P2.pg.evaluate(() => ({ w: countries.ru.wage, c: countries.br.cost, v: vacancyWage97('ru', 'Екатеринбург') }));
    check(r2.w === 1050000 && r2.c === 33000 && r2.v === 55450 * 12, 'INF=off: таблицы как до 294.3', r2);
    delete process.env.INF;
    await P2.ctx.close();
  } catch (e) { check(false, 'браузерная часть', String(e && e.stack || e)); }
  await browser.close();
  finish();
})();
function finish() { console.log('\n' + pass + ' ok, ' + fail + ' fail'); process.exit(fail ? 1 : 0); }
