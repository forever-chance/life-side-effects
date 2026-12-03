// Проверки сборки 294: прогноз = факт через январь и годовщины (design-294.md §3). Без сервера:
//   node tools/verify294_forecast.js        BASE=1 — без inflation294*.js (нет ступеней: падают проверки пометок)
// 1. nl, tr, us × старт в октябре и ноябре: работа с годовщиной найма в феврале, аренда по договору с годовщиной в
//    январе, деньги на вкладе, день рождения (налог с процентов) в окне. Прогноз «Финансов» на 6 месяцев: остаток,
//    «Приходит» и «Уходит» каждого месяца = факт (≤ 1); monthlyBudget и «Остаётся» = факт в каждом месяце, в том числе в
//    декабре и январе; в прогнозе — пометки «индексация зарплаты» и «аренда +N%».
// 2. Пенсионер: ru (пересчёт в январе, по ценам), uk (апрель, тройной замок), de (июль, по зарплатам) — прогноз = факт,
//    пенсия меняется только в месяц пересчёта, пометка «индексация пенсии».
// Прогноз и monthlyBudget не тратят случайные числа. «Привычка сама» 277.1 вне прогноза: thought277.auto.base = 0.
'use strict';
const { page, check, done, BASE, chromium } = require('./verify294_lib.js');
(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  // ---------- 1. Работа, аренда, вклад ----------
  for (const cc of ['nl', 'tr', 'us']) for (const m0 of [9, 10]) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2944 + m0 });
    const r = await pg.evaluate(m0 => {
      __family({ salary: 1.8, loan: true, mortgage: false, study: false, car: true, pet: true, cashK: 14 });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      // Аренда по объявлению (договор 294), годовщина — в январе; работа — годовщина в феврале.
      const m = market41('rent', 'flat', residenceCity()); const q = m.listings.find(q => validListing41(q, 'rent')) || m.listings[0];
      s.cash += q.rent * 6; rentHouse41(q); __close();
      s.clock.month = m0; s.birthMonth = (m0 + 3) % 12; s.cash = c().cost * 14;
      const T = s.clock.ticks, jan = T + (12 - m0) + 1, feb = jan + 1;
      if (typeof lvl294 === 'function') {
        s.job.idx294 = { t: feb - 12, w: lvl294(s.country, 'w', s.year) / 1.0, cc: s.country };
        const L = s.housing.listing41; if (L) L.idx294 = { t: jan - 12, p: lvl294(s.country, 'p', s.year), cc: s.country };
      }
      s.pending = []; s.clock.running = false;
      plan27514(); forecast27514(6); // первое обращение дописывает новых людей семьи (enrichLife, ensureClock) — так и до 294
      const pUp = typeof lvl294 === 'function' && lvl294(s.country, 'p', s.year + 1) > lvl294(s.country, 'p', s.year);
      const orig = Math.random; let n = 0; Math.random = function () { n++; return orig(); };
      let F; try { F = forecast27514(6); } finally { Math.random = orig; }
      const fact = [], rows = [], rand = Math.random; Math.random = __calm(rand);
      const sal0 = s.job.salary, rent0 = s.housing.listing41?.rent;
      try {
        for (let k = 0; k < 6; k++) {
          const o2 = Math.random; let n2 = 0; Math.random = function () { n2++; return o2(); };
          let P, b; try { P = plan27514(); b = monthlyBudget(); } finally { Math.random = o2; }
          const c0 = s.cash, inc = P.L.inc.reduce((x, l) => x + l.v, 0), out = P.L.out.reduce((x, l) => x + l.v, 0) + P.pay;
          const bd = (s.clock.month + 1) % 12 === s.birthMonth;
          __month(); fact.push(s.cash);
          rows.push({ k, month: s.clock.month, inc, out, left: P.left, budget: b.free, fact: s.cash - c0, bd, rnd: n2 });
        }
      } finally { Math.random = rand; }
      return { F: F.map(f => ({ cash: f.cash, inc: f.inc, out: f.out, notes: f.notes })), fact, rows, rnd: n, sal: [sal0, s.job?.salary], rent: [rent0, s.housing.listing41?.rent], pUp };
    }, m0);
    errorsAll.push(...errors); await ctx.close();
    const tag = cc + ' с ' + ['', '', '', '', '', '', '', '', '', 'октября', 'ноября'][m0];
    const d = r.F.map((f, i) => Math.round(f.cash - r.fact[i]));
    check(d.every(x => Math.abs(x) <= 1), tag + ': остаток прогноза на полгода = факт (' + d.join(', ') + ')', r);
    const di = r.F.map((f, i) => Math.round(f.inc - r.rows[i].inc)), dout = r.F.map((f, i) => Math.round(f.out - r.rows[i].out));
    check(di.every(x => Math.abs(x) <= 1) && dout.every(x => Math.abs(x) <= 1), tag + ': «Приходит» и «Уходит» каждого месяца прогноза = строкам того месяца (' + di.join(',') + ' / ' + dout.join(',') + ')', { di, dout });
    const nb = r.rows.filter(x => !x.bd);
    check(nb.every(x => Math.abs(x.budget - x.fact) <= 1 && Math.abs(x.left - x.fact) <= 1), tag + ': monthlyBudget и «Остаётся» = факт каждый месяц (в том числе декабрь и январь): ' + r.rows.map(x => Math.round(x.budget - x.fact) + '/' + Math.round(x.left - x.fact)).join(' '), r.rows);
    if (!BASE) {
      const notes = r.F.flatMap(f => f.notes).join(' · ');
      // Аренда растёт по ценам: в год дефляции (бывает в сценарии) ступени нет — и пометки нет.
      check(/индексация зарплаты \+/.test(notes) && r.sal[1] > r.sal[0] && (r.pUp ? /аренда \+/.test(notes) && r.rent[1] > r.rent[0] : !/аренда \+/.test(notes) && r.rent[1] === r.rent[0]), tag + ': в прогнозе — «индексация зарплаты» и «аренда +N%», в жизни — те же ступени (' + r.sal.join(' → ') + ', ' + r.rent.join(' → ') + (r.pUp ? '' : ', цены за год не выросли') + ')', notes);
      check(/налог за год/.test(notes), tag + ': налог с процентов — в месяц дня рождения', notes);
    }
    check(r.rnd === 0 && r.rows.every(x => x.rnd === 0), tag + ': прогноз, «Финансы» и monthlyBudget не тратят случайные числа', [r.rnd, r.rows.map(x => x.rnd)]);
  }
  // ---------- 2. Пенсионер ----------
  for (const [cc, m0] of [['ru', 9], ['uk', 10], ['de', 1]]) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2945 });
    const r = await pg.evaluate(([m0]) => {
      __family({ salary: 1.2, loan: false, mortgage: false, study: false, car: false, pet: false, partner: false, kids: [], kid8: false, club: false, nanny: 0, age: 70 });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      s.job = null; s.workHours = 0; s.clock.month = m0; s.birthMonth = (m0 + 8) % 12; s.cash = c().cost * 3;
      const st = st283(); st.rec[s.country] = { m: 480, p: 480, x: 480 * 1.1 }; st.ret = { tick: s.clock.ticks - 30, cut: 0, ageM: 67 * 12, y294: s.year - 3 }; st.claim = null; st.job = null;
      s.pending = []; s.clock.running = false;
      const F = forecast27514(6), fact = [], pens = [], rand = Math.random; Math.random = __calm(rand);
      try { for (let k = 0; k < 6; k++) { pens.push(Math.round(pensionCalc283().amount)); __month(); fact.push(s.cash); } } finally { Math.random = rand; }
      return { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, pens, months: [m0] };
    }, [m0]);
    errorsAll.push(...errors); await ctx.close();
    const d = r.F.map((f, i) => Math.round(f.cash - r.fact[i]));
    check(d.every(x => Math.abs(x) <= 1), cc + ': пенсионер — прогноз на полгода = факт (' + d.join(', ') + ')', r);
    if (!BASE) {
      const ch = r.pens.map((v, i) => i && v !== r.pens[i - 1] ? i : null).filter(x => x != null);
      check(ch.length === 1 && r.pens[ch[0]] > r.pens[ch[0] - 1], cc + ': пенсия растёт один раз — в месяц пересчёта страны (' + r.pens.join(', ') + ')', r.pens);
      check(r.F.some(f => f.notes.some(n => /индексация пенсии \+/.test(n))), cc + ': в прогнозе — «индексация пенсии»', r.F.map(f => f.notes));
    }
  }
  await browser.close();
  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  done();
})();
