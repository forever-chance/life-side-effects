// Проверки сборки 294.2 «Курсы и цены за 75 лет» (inflation294.js, inflation294-data.js — inflation2942, Сербия).
//   node tools/verify2942_fx.js        SEEDS=200; BROWSER=0 — без браузерной части; TABLE=1 — таблица по 20 зёрнам
//   BASE=1 — файлы 294 из git (REF, по умолчанию 35e6405 — до 294.2) и игра без inflation294*.js: падает.
// Реальный курс q(Y) = P_страны / (P_еврозоны · F) (31.12.2021 = 1): сколько стоит корзина страны в евро против 2021 года.
// 1. 25 стран × SEEDS зёрен: медиана q(2050/2075/2100) в [0,75; 1,33], 5–95% — в [0,5; 2] (было: Сербия ×4…×12, Китай,
//    Таиланд, Марокко, Индонезия — до ×0,15). Деньги, переведённые между странами (de→rs, ru→de, tr→de): покупательная
//    сила в новой стране к прежней — в [0,5; 2] у 95% зёрен в 2091.
// 2. Сербия (деньги игры в евро): курс 1, цены — около еврозоны: P_rs/P_EUR каждый год до 2100 у 90% зёрен в [0,7; 1,5],
//    у всех — в [0,5; 2]; индекс цен 2022→2091 ≤ ×10 (было ×8…×600).
// 2а. Старые сохранения стран евро (b = 2060, у Сербии цены там до ×7 еврозоны, у fr/es/it — до ×0,6): записей «Цены за год
//    снизились» (π ≤ −1%) за 2060–2099 у 90% зёрен не больше, чем у новой жизни, + 2; у Сербии — ≤ 4 (было до 19).
//    Тяга к еврозоне — в якоре: сдвиг π не больше cap (1,5 п. п.) и якорь не ниже floor.
// 3. Старое сохранение: ряды с b = год открытия совпадают с рядами 294 (b = ∞) до января года b включительно, дальше —
//    новые правила; курс через январь после b отличается от курса по правилам 294 меньше чем на ×1,35 (нет скачка; ×1,25…1,35 — только девальвация в год b: у 294 она целиком в курсе, у 294.2 — частью в ценах).
// 4. Состояние: новая жизнь — b2942 = 2022; сохранение 294 без b2942 после ensure294('open') — b2942 = год открытия, индекс
//    и курс в этот год те же, что без 294.2; продолжение (carry) переносит b2942. Math.random не тратится.
// 5. Браузер: новая жизнь (b2942 = 2022); сохранение 294 без b2942, открытое loadCharacter, — b2942 = год открытия,
//    «Финансы», курс к евро и цены страны — те же; через январь — без скачка курса.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..'), BASE = process.env.BASE === '1', REF = process.env.REF || '35e6405';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
const read = f => BASE ? cp.execFileSync('git', ['show', REF + ':' + f], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(ROOT, f), 'utf8');

function sandbox() {
  const fx = { ng: 480 /* 582: Нигерия открыта — курс 2021 из economy97 (без него песочница брала 1) */, nl: 1, fr: 1, es: 1, de: 1, it: 1, rs: 1, ru: 85.3, us: 1.1326, uk: .84, ca: 1.4393, kr: 1346, cn: 7.19, br: 6.31, mx: 23.14, jp: 130.38, au: 1.56, tr: 15.23, za: 18.1, th: 37.7, no: 9.99, in: 84.2, id: 16100, eg: 17.87, ma: 10.47, pl: 4.6, kz: 489.06 /* 360 */, ph: 58.3 /* 399: Филиппины открыты — курс 2021 из economy97 */, ae: 4.345 /* 387: ОАЭ открыты — курс 2021 из economy97 (привязка к доллару) */, ar: 112.4 /* 376: Аргентина открыта — курс 2021 из economy97 (как ke в 372) */, ke: 129.6 /* 372: Кения открыта — курс 2021 из economy97 (без него песочница брала 1, и реальный курс ke в 2030 выходил 0,03) */ };
  const ctx = { console, Math: Object.create(Math), window: {}, navigator: { webdriver: false } };
  ctx.Math.random = () => { ctx.rnd = (ctx.rnd || 0) + 1; return .5; };
  ctx.countries = Object.fromEntries(CC.map(cc => [cc, { name: cc, cost: 1000, wage: 2000, move: 500, tuition: 300, currency: '¤' }]));
  ctx.economy97 = { countries: Object.fromEntries(CC.map(cc => [cc, { fx: fx[cc] * (cc === 'rs' ? 117.58 : 1), salary: 100, cities: {} }])) };
  ctx.fxRates86 = { ...fx };
  for (const f of ['start', 'monthlyFinance', 'advanceMonth', 'rollYear', 'cityExpenseFactor126', 'log', 'save', 'money'])
    ctx[f] = function () { return f === 'money' ? String(arguments[0]) : undefined; };
  ctx.fxRate86 = () => 1; ctx.economyLocal97 = v => v; ctx.economyCity97 = () => null; ctx.s = null;
  vm.createContext(ctx);
  const code = ['inflation294-data.js', 'inflation294.js'].map(read).join('\n;\n') +
    '\n;globalThis.__api={series294,euro294Series,idx294,fx294,eur294,inflation294Data,inflation294Scenario,' +
    'ensure294:typeof ensure294==="function"?ensure294:null,anchor2942:typeof anchor2942==="function"?anchor2942:(m=>m),inflation2942:typeof inflation2942!=="undefined"?inflation2942:{cap:0,floor:0},dep294,create294:typeof create294==="function"?create294:null,setCarry:v=>{carry294=v;}};';
  vm.runInContext(code, ctx);
  return ctx;
}
const ctx = sandbox(), A = ctx.__api, yi = Y => Y - 2022;
const q = (arr, p) => { const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
const SEEDS = +(process.env.SEEDS || 200), YS = [2030, 2050, 2075, 2100];
const rer = (S, E, Y) => S.P[yi(Y)] / (E.P[yi(Y)] * S.F[yi(Y)]);

// 1. Реальный курс.
{
  const R = Object.fromEntries(CC.map(cc => [cc, Object.fromEntries(YS.map(Y => [Y, []]))]));
  for (let k = 0; k < SEEDS; k++) {
    const seed = 'seed' + k, E = A.euro294Series(seed);
    for (const cc of CC) { const S = A.series294(seed, cc); for (const Y of YS) R[cc][Y].push(rer(S, E, Y)); }
  }
  const bad = [];
  for (const cc of CC) for (const Y of [2050, 2075, 2100]) {
    const m = q(R[cc][Y], .5), lo = q(R[cc][Y], .05), hi = q(R[cc][Y], .95);
    if (m < .75 || m > 1.33 || lo < .5 || hi > 2) bad.push(cc + ' ' + Y + ': ' + m.toFixed(2) + ' [' + lo.toFixed(2) + '–' + hi.toFixed(2) + ']');
  }
  console.log('     реальный курс, медиана [5–95%], ' + SEEDS + ' зёрен:');
  for (const cc of CC) console.log('     ' + cc + '  ' + YS.map(Y => Y + ' ' + q(R[cc][Y], .5).toFixed(2) + ' [' + q(R[cc][Y], .05).toFixed(2) + '–' + q(R[cc][Y], .95).toFixed(2) + ']').join('  '));
  check(!bad.length, 'реальный курс 25 стран: медиана в [0,75; 1,33], 5–95% в [0,5; 2] в 2050, 2075, 2100', bad);
  // Деньги между странами: покупательная сила суммы, переведённой по курсу, в новой стране к прежней = q_from / q_to.
  const pairs = [['de', 'rs'], ['ru', 'de'], ['tr', 'de'], ['de', 'eg'], ['cn', 'us']], badP = [];
  for (const [a, b] of pairs) {
    const v = [];
    for (let k = 0; k < SEEDS; k++) { const seed = 'seed' + k, E = A.euro294Series(seed); v.push(rer(A.series294(seed, a), E, 2091) / rer(A.series294(seed, b), E, 2091)); }
    const lo = q(v, .025), hi = q(v, .975);
    console.log('     ' + a + '→' + b + ' 2091: покупательная сила ×' + q(v, .5).toFixed(2) + ' [' + lo.toFixed(2) + '–' + hi.toFixed(2) + ']');
    if (lo < .5 || hi > 2) badP.push([a, b, lo, hi]);
  }
  check(!badP.length, 'перевод денег между странами в 2091: покупательная сила ×0,5…×2 у 95% зёрен (de→rs, ru→de, tr→de, de→eg, cn→us)', badP);
}
// 2. Сербия.
{
  const bad = [], idx = [], his = [], los = [];
  for (let k = 0; k < SEEDS; k++) {
    const seed = 'seed' + k, E = A.euro294Series(seed), S = A.series294(seed, 'rs');
    let lo = Infinity, hi = 0;
    for (let Y = 2022; Y <= 2100; Y++) { const r = S.P[yi(Y)] / E.P[yi(Y)]; lo = Math.min(lo, r); hi = Math.max(hi, r); if (S.F[yi(Y)] !== 1 || r < .5 || r > 2) { bad.push(seed + ' ' + Y + ' P/E=' + r.toFixed(2) + ' F=' + S.F[yi(Y)]); break; } }
    his.push(hi); los.push(lo);
    idx.push(S.P[yi(2091)]);
  }
  console.log('     Сербия: цены 2022→2091 медиана ×' + q(idx, .5).toFixed(1) + ', максимум ×' + q(idx, 1).toFixed(1));
  console.log('     Сербия: P_rs/P_EUR за 2022–2100 — максимум по зерну: медиана ' + q(his, .5).toFixed(2) + ', 90% ' + q(his, .9).toFixed(2) + ', все ' + q(his, 1).toFixed(2) + '; минимум: ' + q(los, 0).toFixed(2));
  check(!bad.length && q(his, .9) <= 1.5 && q(los, .1) >= .7, 'Сербия: курс 1, цены около еврозоны (P_rs/P_EUR каждый год до 2100: у 90% зёрен в [0,7; 1,5], у всех — в [0,5; 2])', bad.slice(0, 5));
  check(q(idx, 1) <= 10, 'Сербия: цены 2022→2091 ≤ ×10 на всех зёрнах (было ×8…×600)', q(idx, 1));
}
// 2а. Старые сохранения стран евро: дефляция после года открытия.
{
  const recs = (cc, b) => { const v = []; for (let k = 0; k < SEEDS; k++) { const S = A.series294('seed' + k, cc, b); let r = 0; for (let Y = 2060; Y < 2100; Y++) if (S.pi[yi(Y)] <= -1 + 1e-9) r++; v.push(r); } return q(v, .9); };
  const bad = [], rows = [];
  for (const cc of ['rs', 'nl', 'fr', 'es', 'de', 'it']) {
    const n = recs(cc, 2022), o = recs(cc, 2060); rows.push(cc + ' ' + n + '/' + o);
    if (o > n + 2 || (cc === 'rs' && o > 4)) bad.push([cc, n, o]);
  }
  console.log('     «снизились» за 2060–2099, 90% зёрен, новая жизнь / сохранение 294, открытое в 2060: ' + rows.join(', '));
  check(!bad.length, 'старые сохранения стран евро: дефляции после открытия не больше, чем у новой жизни, + 2 года (Сербия ≤ 4)', bad);
  // Тяга в якоре: при любом q сдвиг якоря не больше cap, а вниз — не ниже floor.
  const X = A.inflation2942, okA = [1e-3, .3, .7, 1, 1.4, 3, 30].every(qq => { const a = A.anchor2942(2.3, qq); return a >= Math.min(2.3, X.floor) - 1e-9 && Math.abs(a - 2.3) <= X.cap + 1e-9; });
  check(okA, 'тяга к еврозоне — сдвиг якоря ≤ cap, не ниже floor', X);
}
// 3. Старое сохранение: склейка рядов.
{
  const bad = [], jump = [];
  for (let k = 0; k < 40; k++) {
    const seed = 'seed' + k;
    for (const b of [2031, 2050, 2077]) for (const cc of CC) {
      const O = A.series294(seed, cc, Infinity), N = A.series294(seed, cc, b);
      if (!O || !N) { bad.push(cc + ' нет рядов'); continue; }
      for (let i = 0; i <= yi(b); i++) if (O.P[i] !== N.P[i] || O.W[i] !== N.W[i] || O.F[i] !== N.F[i] || O.I[i] !== N.I[i] || (i < yi(b) && O.pi[i] !== N.pi[i])) { bad.push(seed + ' ' + cc + ' b=' + b + ' ' + (2022 + i)); break; }
      const real = N.F[yi(b) + 1] / O.F[yi(b) + 1]; // курс через январь: 294.2 против того, что дали бы правила 294
      if (!(real > 1 / 1.35 && real < 1.35)) jump.push(seed + ' ' + cc + ' b=' + b + ' ×' + real.toFixed(2));
    }
  }
  check(!bad.length, 'старое сохранение: ряды с b = год открытия совпадают с рядами 294 до января года b включительно', bad.slice(0, 5));
  check(!jump.length, 'старое сохранение: курс через январь после b — в пределах ×1,35 от курса по правилам 294', jump.slice(0, 5));
  const diff = CC.filter(cc => { const O = A.series294('seed1', cc, Infinity), N = A.series294('seed1', cc, 2031); return O.F[yi(2100)] !== N.F[yi(2100)] || O.P[yi(2100)] !== N.P[yi(2100)]; });
  check(diff.length >= 20, 'после b — новые правила (ряды отличаются у ' + diff.length + ' стран из 25)', diff);
}
// 4. Состояние.
{
  const S = (o) => { ctx.s = Object.assign({ year: 2060, country: 'de', clock: { ticks: 0, month: 4 }, people: [], properties: [] }, o); return ctx.s; };
  let s0 = S({ inf294: { v: 1, seed: 'seed3', a: 2040, dep: true } });
  const ser = A.series294('seed3', 'ru', Infinity), E = A.euro294Series('seed3');
  const fxOld = 85.3 * ser.F[yi(2060)] / ser.F[yi(2040)], pOld = ser.P[yi(2060)] / ser.P[yi(2040)];
  if (A.ensure294) A.ensure294('open');
  const st = s0.inf294, fx1 = A.fx294('ru'), p1 = A.idx294('ru', 'p');
  check(st.b2942 === 2060 && Math.abs(fx1 / fxOld - 1) < 1e-12 && Math.abs(p1 / pOld - 1) < 1e-12, 'сохранение 294: b2942 = год открытия (2060), курс и цены в этот год — как в 294', { b: st.b2942, fx1, fxOld, p1, pOld });
  ctx.s.year = 2061;
  const fx2 = A.fx294('ru'), fxOld2 = 85.3 * ser.F[yi(2061)] / ser.F[yi(2040)];
  console.log('     ru, сохранение 2060: курс 2060 ' + fx1.toFixed(1) + ', 2061 ' + fx2.toFixed(1) + ' (по правилам 294 — ' + fxOld2.toFixed(1) + ')');
  // Ставка вклада Сербии в год открытия старого сохранения — та же, что по правилам 294 (без скачка), со следующего года — новая.
  S({ year: 2060, country: 'rs', inf294: { v: 1, seed: 'seed3', a: 2040, dep: true } });
  const d0 = A.dep294('rs', 2060); ctx.s.inf294.b2942 = 2060; const d1 = A.dep294('rs', 2060);
  check(d0 === d1, 'вклад: ставка Сербии в год открытия сохранения 294 — как по правилам 294 (' + d0 + '%)', [d0, d1]);
  s0 = S({ year: 2022, inf294: undefined });
  let created = null;
  if (A.create294) { created = A.create294('new'); }
  check(created && created.b2942 === 2022, 'новая жизнь: b2942 = 2022', created);
  if (A.create294) { A.setCarry({ v: 1, seed: 'x', a: 2030, dep: true, b2942: 2047 }); S({ year: 2070 }); const c2 = A.create294('open'); A.setCarry(null); check(c2.b2942 === 2047 && c2.seed === 'x', 'продолжение жизни: b2942 переносится', c2); }
  else check(false, 'продолжение жизни: b2942 переносится', 'нет create294');
  ctx.s = null;
  check(!ctx.rnd, 'Math.random не тратится', ctx.rnd);
}
if (process.env.TABLE === '1') {
  console.log('\n     таблица: реальный курс по 20 зёрнам, медиана [min–max]');
  for (const cc of CC) {
    const row = YS.map(Y => { const v = []; for (let k = 0; k < 20; k++) { const seed = 'seed' + k; v.push(rer(A.series294(seed, cc), A.euro294Series(seed), Y)); } return Y + ' ' + q(v, .5).toFixed(2) + ' [' + q(v, 0).toFixed(2) + '–' + q(v, 1).toFixed(2) + ']'; });
    console.log('     ' + cc + '  ' + row.join('  '));
  }
}

// 5. Браузер.
(async () => {
  if (process.env.BROWSER !== '0') {
    const { page, chromium } = require('./verify294_lib.js');
    const browser = await chromium.launch();
    const { pg, ctx: bctx, errors } = await page(browser, { country: 'tr', seed: 2942 });
    const r = await pg.evaluate(() => {
      const out = { fresh: s.inf294 ? s.inf294.b2942 : null };
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      const sum = () => { const P = plan27514(); return { left: Math.round(P.left), cost: Math.round(c().cost), fx: +fxRate86('de', s.country).toFixed(6), fxr: +(fxRates86[s.country]).toFixed(6) }; };
      // Сохранение сборки 294: без b2942, год открытия — нынешний.
      if (s.inf294) delete s.inf294.b2942;
      cacheSeed294 = null; cache294 = {};
      const before = sum(), id = 'old2942-' + s.country, year = s.year;
      s.saveId = id; localStorage.setItem(LIFE_PREFIX + id, JSON.stringify(s)); s.saveId = 'other2942';
      loadCharacter(id); if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      out.old = { b: s.inf294?.b2942, year, before, after: sum() };
      // Через январь — курс к евро меняется плавно (не больше ×1,6 сверх разницы цен).
      const rand = Math.random; Math.random = __calm(rand); const fx = [];
      try { for (let k = 0; k < 14; k++) { fx.push([s.year, s.clock.month, fxRate86('de', s.country), c().cost]); __month(); } } finally { Math.random = rand; }
      out.jan = fx;
      return out;
    });
    await bctx.close(); await browser.close();
    check(r.fresh === 2022, 'браузер: новая жизнь — b2942 = 2022', r.fresh);
    check(r.old.b === r.old.year && JSON.stringify(r.old.before) === JSON.stringify(r.old.after), 'браузер: сохранение 294 после loadCharacter — b2942 = год открытия, «Финансы», курс и цены те же', r.old);
    const steps = r.jan.slice(1).map((x, i) => (x[2] / r.jan[i][2]) / (x[3] / r.jan[i][3]));
    check(steps.every(v => v > 1 / 1.6 && v < 1.6), 'браузер: через январь курс к евро меняется без скачка', r.jan);
    check(!errors.length, 'браузер: без ошибок страницы', errors.slice(0, 3));
  }
  console.log('\n' + pass + ' ok, ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
