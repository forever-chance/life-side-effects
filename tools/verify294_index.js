// Проверки сборки 294: индекс цен, зарплат и курса (inflation294-data.js, inflation294.js). Без браузера:
//   node tools/verify294_index.js        SEEDS=1000 (по умолчанию)
// 1. 2022–2025 — по таблице (nl/de 2022 = 10,0/6,9; накопленное к 2026 — как в data-inflation.md §2.5).
// 2. Сценарий детерминирован по зерну, Math.random не тратится; разные зёрна — разные сценарии.
// 3. 1000 зёрен × 25 стран × 2022–2140: π в [−1; 80], всё конечное и > 0; сценарий (2026–2130, без уже случившегося
//    2022–25: у tr это ×5,7): медиана P(2130)/P(2026) ≤ 300 у любой страны и ≤ 20 у стран ОЭСР; жёсткая граница на
//    каждом зерне при разбросе σ недостижима — 99-й процентиль ≤ 80 / ≤ 2000. От 2022 медиана печатается (у tr ×600 —
//    честно: ×5,7 уже случилось в 2022–25), граница — ≤ 1000.
// 3а. После проверки 294 (2038–2090, жизнь героя с 18 до 70): зарплата к ценам W/P — медиана ×1,4…1,8 у стран с
//    реальным ростом ≥ 1% (не ×3–7, как при вечном росте cn/pl/in/ru), ниже — у стран с ростом < 1%; вклад после налога
//    в реальном выражении — медиана ≤ ×1,25 (не ×2–3, как при вечном спреде br/mx); годы дефляции — ≤ 20%, записи
//    «Цены за год снизились» (π ≤ −1%) — в среднем ≤ 6 за 52 года.
// 4. Якорь: индекс до года якоря — 1, в год якоря — 1, дальше — отношение уровней; ставка вклада ≥ 0, 2022–2025 — таблица.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
const OECD = ['nl','us','jp','fr','es','de','uk','ca','kr','it','au','no','pl'];

function sandbox() {
  const fx = { nl: 1, fr: 1, es: 1, de: 1, it: 1, rs: 1, ru: 85.3, us: 1.1326, uk: .84, ca: 1.4393, kr: 1346, cn: 7.19, br: 6.31, mx: 23.14, jp: 130.38, au: 1.56, tr: 15.23, za: 18.1, th: 37.7, no: 9.99, in: 84.2, id: 16100, eg: 17.87, ma: 10.47, pl: 4.6 };
  const ctx = { console, Math: Object.create(Math), window: {}, navigator: { webdriver: false } };
  ctx.Math.random = () => { ctx.rnd = (ctx.rnd || 0) + 1; return .5; };
  ctx.countries = Object.fromEntries(CC.map(cc => [cc, { name: cc, cost: 1000, wage: 2000, move: 500, tuition: 300, currency: '¤' }]));
  ctx.economy97 = { countries: Object.fromEntries(CC.map(cc => [cc, { fx: fx[cc] * (cc === 'rs' ? 117.58 : 1), salary: 100, cities: { A: [100, 50, 1000] } }])) };
  ctx.fxRates86 = { ...fx };
  for (const f of ['start', 'monthlyFinance', 'advanceMonth', 'rollYear', 'cityExpenseFactor126', 'log', 'save', 'money'])
    ctx[f] = function () { return f === 'money' ? String(arguments[0]) : undefined; };
  ctx.fxRate86 = (a, b) => 1; ctx.economyLocal97 = v => v;
  ctx.economyCity97 = (cc, city) => { const r = ctx.economy97.countries[cc]?.cities[city]; return r ? { wage: r[0], rent: r[1], purchaseM2: r[2], fx: 1 } : null; };
  ctx.s = null;
  vm.createContext(ctx);
  const code = ['inflation294-data.js', 'inflation294.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n') +
    '\n;globalThis.__api={series294,rawP294,rawW294,rawFX294,idx294,fx294,eur294,dep294,penIdx294,piLast294,shocks294,inflation294Data,inflation294Scenario,inflation294Record,u294};';
  vm.runInContext(code, ctx);
  return ctx;
}

const ctx = sandbox(), A = ctx.__api;
const near = (a, b, e) => Math.abs(a - b) <= e;
// 1. Таблица.
check(near(A.rawP294('nl', 2023, 'x'), 1.10, 1e-9) && near(A.rawP294('de', 2023, 'x'), 1.069, 1e-9), 'цены 2022: nl +10,0%, de +6,9%', [A.rawP294('nl', 2023, 'x'), A.rawP294('de', 2023, 'x')]);
const cum = { nl: 1.22, ru: 1.42, us: 1.19, tr: 5.67, eg: 1.98, pl: 1.37, jp: 1.12, cn: 1.02 };
const bad1 = Object.entries(cum).filter(([cc, v]) => !near(A.rawP294(cc, 2026, 'x'), v, .015)).map(([cc, v]) => cc + ' ' + A.rawP294(cc, 2026, 'x').toFixed(3) + ' vs ' + v);
check(!bad1.length, 'цены 2022–2025 накопленным итогом — как в data-inflation.md §2.5', bad1);
const wcum = { nl: 1.21, tr: 6.76, eg: 1.97, us: 1.19 };
const bad2 = Object.entries(wcum).filter(([cc, v]) => !near(A.rawW294(cc, 2026, 'x'), v, .02)).map(([cc, v]) => cc + ' ' + A.rawW294(cc, 2026, 'x').toFixed(3) + ' vs ' + v);
check(!bad2.length, 'зарплаты 2022–2025 накопленным итогом — как в таблице', bad2);
check(near(A.rawFX294('tr', 2023, 'x'), 17.38 / 15.23, 1e-6) && A.rawFX294('de', 2050, 'x') === 1 && A.rawFX294('rs', 2050, 'x') === 1, 'курс: Турция 2023 — среднее 2022 к 15,23 на конец 2021; еврозона и Сербия — 1', A.rawFX294('tr', 2023, 'x'));
// 2. Детерминизм.
const a1 = A.rawP294('br', 2080, 's1'), a2 = A.rawP294('br', 2080, 's2'), a3 = A.rawP294('br', 2080, 's1');
check(a1 === a3 && a1 !== a2, 'сценарий детерминирован по зерну, разные зёрна — разные', [a1, a2, a3]);
check(!ctx.rnd, 'Math.random не тратится', ctx.rnd);
// 3. 1000 зёрен.
const SEEDS = +(process.env.SEEDS || 1000), last = A.inflation294Scenario.last;
const ratio = Object.fromEntries(CC.map(cc => [cc, []])), from22 = Object.fromEntries(CC.map(cc => [cc, []])), bad3 = [];
for (let k = 0; k < SEEDS; k++) {
  const seed = 'seed' + k;
  for (const cc of CC) {
    const S = A.series294(seed, cc);
    for (let i = 0; i < S.pi.length - 1; i++) {
      /* 380: годы из таблицы (2022–2025) — то, что уже случилось: у Аргентины (374) π 2023 = 133,5, 2024 = 219,9 — граница 80 только для сценария */
      const fact = !!(A.inflation294Data[cc] && A.inflation294Data[cc].y && A.inflation294Data[cc].y[2022 + i]);
      const p = S.pi[i], ok = Number.isFinite(p) && p >= A.inflation294Scenario.min - 1e-9 && (fact || p <= 80 + 1e-9) && S.P[i] > 0 && S.W[i] > 0 && S.F[i] > 0 && Number.isFinite(S.P[i] * S.W[i] * S.F[i] * S.I[i]);
      if (!ok && bad3.length < 10) bad3.push(cc + ' ' + seed + ' ' + (2022 + i) + ' π=' + p);
    }
    ratio[cc].push(S.P[2130 - 2022] / S.P[2026 - 2022]);
    from22[cc].push(S.P[2130 - 2022]);
  }
}
check(!bad3.length, SEEDS + ' зёрен × 25 стран × 2022–' + last + ': π в [−1; 80], уровни конечные и > 0', bad3);
const q = (arr, p) => { const a = [...arr].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };
const rows = CC.map(cc => [cc, q(ratio[cc], .5), q(ratio[cc], .99)]);
console.log('     P(2130)/P(2026): медиана / 99%: ' + rows.map(([cc, m, p]) => cc + ' ' + m.toFixed(1) + '/' + p.toFixed(0)).join(', '));
check(rows.every(([cc, m]) => m <= 300), 'сценарий: медиана P(2130)/P(2026) ≤ 300 у всех стран', rows.filter(r => r[1] > 300));
check(rows.filter(([cc]) => OECD.includes(cc)).every(([cc, m]) => m <= 20), 'сценарий: медиана P(2130)/P(2026) ≤ 20 у стран ОЭСР', rows.filter(r => OECD.includes(r[0]) && r[1] > 20));
/* 380: страны с якорем от 20% (Аргентина, mu 25 — 374) сходятся к 3% дольше остальных: 99-й процентиль — ≤ 3000 */
const lim99 = cc => OECD.includes(cc) ? 80 : ((A.inflation294Data[cc] || {}).mu >= 20 ? 3000 : 2000);
check(rows.every(([cc, m, p]) => p <= lim99(cc)), 'сценарий, 99-й процентиль: ОЭСР ≤ 80, остальные ≤ 2000, с якорем от 20% — ≤ 3000 (без «миллиардов»)', rows.filter(([cc, m, p]) => p > lim99(cc)));
const rows22 = CC.map(cc => [cc, q(from22[cc], .5)]);
console.log('     P(2130)/P(2022), медиана: ' + rows22.map(([cc, m]) => cc + ' ' + m.toFixed(0)).join(', '));
/* 380: у Аргентины уже случившееся 2022–25 — ×18 (у tr ×5,7): граница от 2022 — max(1000, уже случившееся × 300): будущее держит проверка «≤ 300» выше */
const done22 = cc => A.series294('seed0', cc).P[2026 - 2022] / A.series294('seed0', cc).P[0];
const lim22 = cc => Math.max(1000, done22(cc) * 300);
check(rows22.every(([cc, m]) => m <= lim22(cc)), 'от 2022 (с уже случившимся 2022–25): медиана P(2130)/P(2022) ≤ 1000 (или уже случившееся × 300)', rows22.filter(r => r[1] > lim22(r[0])).map(r => [r[0], r[1], lim22(r[0])]));
// 3а. Жизнь героя 2038–2090: зарплата к ценам, вклад, дефляция.
{
  const D = A.inflation294Data, yi = Y => Y - 2022, N3 = Math.min(SEEDS, 400), res = [];
  for (const cc of CC) {
    const wp = [], dm = [], tax = .25; let neg = 0, rec = 0;
    for (let k = 0; k < N3; k++) {
      const seed = 'seed' + k, S = A.series294(seed, cc);
      ctx.s = { year: 2040, country: cc, clock: { ticks: 0, month: 0 }, inf294: { v: 1, seed, a: 2022, dep: true, b2942: 2022 } };
      wp.push(S.W[yi(2090)] / S.P[yi(2090)] / (S.W[yi(2038)] / S.P[yi(2038)]));
      let f = 1;
      for (let Y = 2038; Y < 2090; Y++) {
        const pi = S.pi[yi(Y)], g = Math.pow(1 + A.dep294(cc, Y) / 1200, 12) - 1;
        f *= (1 + g * (1 - tax)) / (1 + pi / 100); if (pi < 0) neg++; if (pi <= A.inflation294Record.drop + 1e-9) rec++;
      }
      dm.push(f);
    }
    res.push({ cc, wr: D[cc].wr, wp: q(wp, .5), dep: q(dm, .5), neg: neg / N3 / 52, rec: rec / N3 });
  }
  ctx.s = null;
  console.log('     2038–2090, медианы: ' + res.map(r => r.cc + ' W/P×' + r.wp.toFixed(2) + ' вклад×' + r.dep.toFixed(2) + ' дефл.' + Math.round(r.neg * 100) + '%/' + r.rec.toFixed(1)).join(', '));
  check(res.every(r => r.wr >= 1 ? r.wp >= 1.4 && r.wp <= 1.8 : r.wp <= 1.6), 'зарплата к ценам за жизнь: ×1,4…1,8 у стран с реальным ростом ≥ 1%, у остальных ≤ ×1,6', res.filter(r => r.wr >= 1 ? r.wp < 1.4 || r.wp > 1.8 : r.wp > 1.6).map(r => [r.cc, r.wp]));
  check(res.every(r => r.dep <= 1.25), 'вклад за жизнь после налога в ценах: медиана ≤ ×1,25 (спред выше 1 п.п. сходится к 1)', res.filter(r => r.dep > 1.25).map(r => [r.cc, r.dep]));
  check(res.every(r => r.neg <= .2 && r.rec <= 6), 'дефляция: ≤ 20% лет, записей «снизились» (π ≤ −1%) в среднем ≤ 6 за 52 года', res.filter(r => r.neg > .2 || r.rec > 6).map(r => [r.cc, r.neg, r.rec]));
}
// Шоки: есть, редки, у tr/eg чаще.
let shN = { tr: 0, de: 0 };
for (let k = 0; k < 200; k++) for (const cc of ['tr', 'de']) shN[cc] += A.shocks294(cc, null, 'seed' + k).length;
check(shN.tr > shN.de && shN.tr / 200 / 115 < .1 && shN.de > 0, 'шоки: у Турции чаще, чем у Германии, и не каждый год', shN);
// 4. Якорь и вклад.
ctx.s = { year: 2040, country: 'nl', clock: { ticks: 0, month: 3 }, inf294: { v: 1, seed: 'seed7', a: 2040, dep: true, b2942: 2022 } };
const i40 = A.idx294('nl', 'p'), i41 = A.idx294('nl', 'p', 2041), i30 = A.idx294('nl', 'p', 2030);
check(i40 === 1 && i30 === 1 && near(i41, A.rawP294('nl', 2041, 'seed7') / A.rawP294('nl', 2040, 'seed7'), 1e-12), 'якорь: в год якоря и раньше индекс 1, дальше — отношение уровней', [i30, i40, i41]);
ctx.s.inf294.a = 2022; ctx.s.year = 2023;
check(near(A.idx294('nl', 'w'), 1.03, 1e-9) && near(A.fx294('tr', 2024), 15.23 * 25.65 / 15.23, 1e-6), 'новая жизнь — от 2022: зарплаты nl 2023 = ×1,03, курс tr 2024 = среднее 2023', [A.idx294('nl', 'w'), A.fx294('tr', 2024)]);
ctx.window.__inf294Off = true; ctx.navigator.webdriver = true;
check(A.idx294('nl', 'p', 2030) === 1 && A.fx294('tr', 2030) === 15.23, 'INF=off (только под webdriver): индекс 1, курс 2021');
ctx.window.__inf294Off = false;
const deps = CC.flatMap(cc => [2022, 2025, 2030, 2060, 2120].map(y => [cc, y, A.dep294(cc, y)]));
check(deps.every(([, , v]) => Number.isFinite(v) && v >= 0) && A.dep294('nl', 2023) === 2.7 && A.dep294('tr', 2024) === 45, 'ставка вклада: 2022–2025 — таблица, дальше ≥ 0', deps.filter(d => !(d[2] >= 0)));
ctx.s.year = 2060; ctx.s.clock.month = 0;
const pen = { th: A.penIdx294('th', 2040), ru: A.penIdx294('ru', 2040), de0: A.penIdx294('de', 2059) };
ctx.s.clock.month = 6; pen.de6 = A.penIdx294('de', 2059);
check(pen.th === 1 && pen.ru > 1 && pen.de0 === 1 && pen.de6 > 1, 'пенсия: th не индексируется, ru — по ценам, de — с июля', pen);
check(!ctx.rnd, 'Math.random не тратится (после всех расчётов)', ctx.rnd);
console.log('\n' + pass + ' ok, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
