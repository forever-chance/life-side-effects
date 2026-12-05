// Проверки сборки 294: что номинально и как живёт (design-294.md §1.3) и вклад 294.1. Без сервера:
//   node tools/verify294_contracts.js        BASE=1 — без inflation294*.js
// 1. Через январь: ипотека и банковский кредит (остаток, ставка, платёж), опубликованные вакансии, объявления аренды и
//    покупки, залог — не меняются; цены страны — по индексу.
// 2. Аренда по договору — только в годовщину и не выше потолка страны (nl 5,5%); в другие месяцы — та же.
// 3. Зарплата — в годовщину найма ×(рост цен)·(1 + 0,8·реальный рост средней зарплаты), в другие месяцы — та же;
//    отметка без уровня цен (сборка 294 до проверки) — без скачка: уровень года её тика.
// 4. Пенсия по правилу страны: ru — январь по ценам, de — июль по зарплатам, uk — апрель, тройной замок (не ниже 2,5%),
//    nl — январь и июль по зарплатам, рост года пополам (√ в каждом), th — без индексации (номинально не растёт).
// 5. 294.1: проценты по вкладу — строка «Финансов» = зачисление месяца; только на деньги сверх запаса на 3 месяца
//    расходов; «Проценты на сбережения · не начисляются» — строки и процентов нет; налог с процентов — в день рождения
//    (журнал платежей, без суммы в «Итогах прожитого года» — правило 277a); банк (canBank) процентов не видит.
// 5а. Налог с процентов, когда денег меньше налога: списано, сколько было, остаток (interestDue294) — первым месяцем с
//    деньгами, прогноз = факт; не прощается.
// 6. Запись «Цены за год выросли на N%» — только в заметный год (tr 2023: 72%); «снизились» — только при π ≤ −1% (jp,
//    зерно t294-1, 2029: −1%; th 2026: −0,1% — записи нет); rs 2027 (девальвация, евро) — без «валюта подешевела»;
//    в обычный год — нет.
'use strict';
const { page, check, done, BASE, chromium } = require('./verify294_lib.js');
(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  // ---------- 1–3, 5 ----------
  for (const cc of ['nl', 'us']) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2947 });
    const r = await pg.evaluate(() => {
      __family({ salary: 1.5, loan: true, mortgage: true, study: false, car: false, pet: false, cashK: 12 });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      const out = {};
      // Объявления, вакансии, залог — до перехода года.
      const mk = market41('rent', 'flat', residenceCity()), q = mk.listings.find(q => validListing41(q, 'rent')) || mk.listings[0];
      const view = { field: s.job?.field || professions16[0].field, format: 'local', country: s.country };
      try { makeVacancies16(view); } catch (e) {}
      const vac = JSON.stringify((path16().vacancies || []).map(v => [v.id, v.salary]));
      const ads = JSON.stringify(mk.listings.map(x => [x.id, x.rent, x.purchase]));
      const debts = () => JSON.stringify((s.debts || []).map(d => [d.id, Math.round(d.balance * 100) / 100, d.rate, d.payment]));
      // Аренда: снять по объявлению, договор — годовщина в январе, цены «прошлой ступени» вдвое ниже (рост > потолка).
      s.cash += q.rent * 8; rentHouse41(q); __close();
      s.clock.month = 9; s.birthMonth = 2; s.cash = c().cost * 12;
      const T = s.clock.ticks, jan = T + 4, feb = T + 5;
      const L = s.housing.listing41;
      if (L && typeof lvl294 === 'function') L.idx294 = { t: jan - 12, p: lvl294(s.country, 'p', s.year) / 2, cc: s.country };
      if (typeof lvl294 === 'function') s.job.idx294 = { t: feb - 12, w: lvl294(s.country, 'w', s.year), p: lvl294(s.country, 'p', s.year), cc: s.country };
      out.d0 = debts(); out.mort = (s.debts || []).some(d => d.mortgage43);
      const rows = [], rand = Math.random; Math.random = __calm(rand);
      try {
        for (let k = 0; k < 6; k++) {
          const P = plan27514(), dep = P.L.inc.find(l => l.id === 'deposit294')?.v || 0, c0 = s.cash, paid0 = s.inf294?.paid || 0;
          const before = { rent: s.housing.listing41?.rent, sal: s.job?.salary, cost: c().cost };
          __month();
          rows.push({ month: s.clock.month, year: s.year, rent: [before.rent, s.housing.listing41?.rent], sal: [before.sal, s.job?.salary], cost: [before.cost, c().cost], dep, credited: (s.inf294?.paid || 0) - paid0, bank: typeof canBank === 'function' ? null : null });
        }
      } finally { Math.random = rand; }
      out.rows = rows;
      out.d1 = debts(); out.vac = [vac, JSON.stringify((path16().vacancies || []).map(v => [v.id, v.salary]))]; out.ads = [ads, JSON.stringify(mk.listings.map(x => [x.id, x.rent, x.purchase]))];
      out.cap = typeof inflation294RentCap === 'object' ? inflation294RentCap[s.country] ?? null : null;
      out.k = typeof inflation294Salary === 'object' ? inflation294Salary.k : null;
      out.wJump = typeof lvl294 === 'function' ? lvl294(s.country, 'w', s.year) / lvl294(s.country, 'w', s.year - 1) : 1;
      out.pJump = typeof lvl294 === 'function' ? lvl294(s.country, 'p', s.year) / lvl294(s.country, 'p', s.year - 1) : 1;
      // Отметка без p (сборка 294 до проверки): уровень цен — года её тика, ступень та же, что с p.
      if (typeof salarySim294 === 'function') {
        const j = s.job, keep = j.idx294, tt = s.clock.ticks - 6, w0 = lvl294(s.country, 'w', s.year - 1), p0 = lvl294(s.country, 'p', yearAt294(tt));
        j.idx294 = { t: tt, w: w0, cc: s.country }; const a = salarySim294(j, tt + 12).sal;
        j.idx294 = { t: tt, w: w0, p: p0, cc: s.country }; const b = salarySim294(j, tt + 12).sal;
        j.idx294 = keep; out.noP = [a, b];
      }
      // Вклад: запас и выключатель.
      const P = plan27514(), out3 = P.L.out.filter(l => l.id !== 'lifestyle').reduce((n, l) => n + l.v, 0), dl = P.L.inc.find(l => l.id === 'deposit294');
      out.dep = { line: dl?.v || 0, expect: Math.max(0, s.cash - 3 * out3) * (typeof dep294 === 'function' ? dep294(s.country) : 0) / 1200 };
      const keepCash = s.cash; s.cash = 2.5 * out3; out.dep.low = plan27514().L.inc.find(l => l.id === 'deposit294')?.v || 0; s.cash = keepCash;
      financeMenu(); out.dep.btn = [...document.querySelectorAll('#modal button')].map(b => b.textContent).filter(t => /^Проценты на сбережения/.test(t));
      const btn = [...document.querySelectorAll('#modal button')].find(b => /^Проценты на сбережения/.test(b.textContent)); if (btn) btn.click(); __close();
      out.dep.off = { flag: s.inf294?.dep, line: plan27514().L.inc.find(l => l.id === 'deposit294')?.v || 0 };
      const c0 = s.cash, p0 = s.inf294?.paid || 0; Math.random = __calm(rand); try { __month(); } finally { Math.random = rand; }
      out.dep.off.credited = (s.inf294?.paid || 0) - p0;
      financeMenu(); out.dep.btn2 = [...document.querySelectorAll('#modal button')].map(b => b.textContent).filter(t => /^Проценты на сбережения/.test(t)); __close();
      // Налог с процентов — в итогах года.
      const sum = s.log.find(e => e.title === 'Итоги прожитого года');
      out.tax = { text: sum?.text || '', base: tax266().interest294, paid: (ensureFamily17().ledger || []).filter(e => /^expense23:tax294:/.test(e.key || '')).map(e => e.key) };
      // Банк не видит проценты: canBank / mortgageQuote43 считают monthlyBudget без них (quiet282).
      let seen = null; const mb = monthlyBudget; monthlyBudget = function (...a) { const b = mb.apply(this, a); seen = b; return b; };
      try { if (typeof canBank === 'function') canBank(1000, .1, 12); } catch (e) {} finally { monthlyBudget = mb; }
      out.bankDep = seen ? seen.deposit294 || 0 : null;
      return out;
    });
    errorsAll.push(...errors); await ctx.close();
    const d0 = JSON.parse(r.d0), d1 = JSON.parse(r.d1);
    check(d0.every(([id, , rate, pay]) => { const x = d1.find(y => y[0] === id); return !x || x[2] === rate && x[3] === pay; }), cc + ': ипотека и кредит — ставка и платёж те же через январь', { d0, d1 });
    check(r.vac[0] === r.vac[1], cc + ': опубликованные вакансии — та же зарплата', r.vac);
    check(r.ads[0] === r.ads[1], cc + ': объявления аренды и покупки — те же цены', r.ads);
    const ji = r.rows.findIndex(x => x.month === 1); // январь списан, x.month уже февраль
    if (!BASE) {
      const rent = r.rows.map(x => x.rent), sal = r.rows.map(x => x.sal), cost = r.rows.map(x => x.cost);
      const stepR = rent.filter(([a, b]) => a !== b), stepS = sal.filter(([a, b]) => a !== b);
      check(stepR.length === 1 && rent[ji][1] !== rent[ji][0] && (r.cap == null || rent[ji][1] <= Math.round(rent[ji][0] * (1 + r.cap)) + 1), cc + ': аренда — одна ступень, в январскую годовщину' + (r.cap != null ? ', не выше потолка ' + r.cap * 100 + '%' : '') + ' (' + rent.map(x => x[1]).join(', ') + ')', rent);
      const want = Math.max(1, r.pJump * (1 + r.k * (r.wJump / r.pJump - 1)));
      check(stepS.length === 1 && Math.abs(sal[ji + 1][1] / sal[ji + 1][0] - want) < .002, cc + ': зарплата — одна ступень в годовщину, ×цены·(1 + 0,8·реальный рост средней) = ×' + want.toFixed(4) + ' (' + sal.map(x => x[1]).join(', ') + ')', { sal, wJump: r.wJump, pJump: r.pJump });
      check(r.noP && r.noP[0] === r.noP[1], cc + ': отметка зарплаты без уровня цен — та же ступень, без скачка (' + (r.noP || []).join(' / ') + ')', r.noP);
      const yi = r.rows.findIndex(x => x.month === 0); // после списания декабря — новый год
      check(cost.filter(([a, b]) => a !== b).length === 1 && cost[yi][1] !== cost[yi][0], cc + ': цены страны — одна ступень, с января', cost);
      check(r.rows.every(x => Math.abs(x.dep - x.credited) <= .01) && r.rows.some(x => x.credited > 0), cc + ': проценты по вкладу — строка «Финансов» = зачисление месяца (' + r.rows.map(x => Math.round(x.credited)).join(', ') + ')', r.rows.map(x => [x.dep, x.credited]));
      check(Math.abs(r.dep.line - r.dep.expect) <= .01 && r.dep.low === 0, cc + ': проценты — только на деньги сверх запаса на 3 месяца расходов', r.dep);
      check(/^Проценты на сбережения · начисляются(?! )/.test(r.dep.btn[0] || '') && !/^Проценты на сбережения · не/.test(r.dep.btn[0] || '') && r.dep.off.flag === false && r.dep.off.line === 0 && r.dep.off.credited === 0 && /^Проценты на сбережения · не начисляются/.test(r.dep.btn2[0] || ''), cc + ': «Проценты на сбережения · не начисляются» — строки и процентов нет', r.dep);
      check(r.tax.paid.length === 1 && !/с процентов по вкладу/.test(r.tax.text), cc + ': налог с процентов списан в день рождения (журнал платежей), в «Итогах года» суммы нет', r.tax);
      check(r.bankDep === 0 || r.bankDep === null, cc + ': банк проценты не видит', r.bankDep);
    }
  }
  // ---------- 5а. Налог с процентов больше денег на счёте ----------
  for (const m0 of [9, 10]) {
    const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 2950 + m0 });
    const r = await pg.evaluate(m0 => {
      __family({ salary: .7, loan: false, mortgage: false, study: false, car: false, pet: false, partner: false, kids: [], kid8: false, club: false, nanny: 0, cashK: 1 });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      s.clock.month = m0; s.birthMonth = (m0 + 1) % 12; s.cash = c().cost * .3;
      const t = tax266(); t.interest294 = c().cost * 40; t.icc294 = s.country;
      s.pending = []; s.clock.running = false;
      plan27514(); forecast27514(6);
      const F = forecast27514(6).map(f => ({ cash: f.cash, notes: f.notes }));
      const fact = [], due = [], rand = Math.random; Math.random = __calm(rand);
      try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); due.push(Math.round(tax266().interestDue294 || 0)); } } finally { Math.random = rand; }
      return { F, fact, due, rate: taxRate266(), paid: (ensureFamily17().ledger || []).filter(e => /^expense23:tax294/.test(e.key || '')).map(e => e.key) };
    }, m0);
    errorsAll.push(...errors); await ctx.close();
    if (BASE) continue;
    const d = r.F.map((f, i) => Math.round(f.cash - r.fact[i]));
    check(r.due[1] > 0 && r.due.slice(1).every((x, i, a) => !i || x <= a[i - 1]) && r.due[5] < r.due[1] && r.paid.length >= 2, 'us с ' + (m0 + 1) + '-го месяца: налог с процентов больше денег — остаток ждёт и списывается следующими месяцами (' + r.due.join(', ') + '), не прощается', r);
    check(d.every(x => Math.abs(x) <= 1), 'us с ' + (m0 + 1) + '-го месяца: прогноз = факт с долгом по налогу с процентов (' + d.join(', ') + ')', { d, notes: r.F.map(f => f.notes), due: r.due });
  }
  // ---------- 4. Пенсии по правилу страны ----------
  for (const [cc, m0, months] of [['ru', 10, 4], ['de', 4, 4], ['uk', 1, 4], ['th', 10, 4], ['nl', 10, 9]]) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2948 });
    const r = await pg.evaluate(([m0, n]) => {
      __family({ salary: 1.2, loan: false, mortgage: false, study: false, car: false, pet: false, partner: false, kids: [], kid8: false, club: false, nanny: 0, age: 70 });
      s.job = null; s.workHours = 0; s.clock.month = m0; s.birthMonth = (m0 + 8) % 12; s.cash = c().cost * 3;
      const st = st283(); st.rec[s.country] = { m: 480, p: 480, x: 480 * 1.1 }; st.ret = { tick: s.clock.ticks - 30, cut: 0, ageM: 67 * 12, y294: s.year - 3 }; st.claim = null; st.job = null;
      const out = [], rand = Math.random; Math.random = __calm(rand);
      try { for (let k = 0; k <= n; k++) { out.push([s.year, s.clock.month, pensionCalc283().amount, typeof rawP294 === 'function' ? rawP294(s.country, s.year) / rawP294(s.country, s.year - 1) : 1, typeof rawW294 === 'function' ? rawW294(s.country, s.year) / rawW294(s.country, s.year - 1) : 1]); __month(); } } finally { Math.random = rand; }
      return out;
    }, [m0, months]);
    errorsAll.push(...errors); await ctx.close();
    if (BASE) continue;
    const ch = r.map((x, i) => i && Math.abs(x[2] - r[i - 1][2]) > .01 ? i : null).filter(x => x != null);
    if (cc === 'th') { check(!ch.length, 'th: пенсия номинально не растёт (без индексации)', r); continue; }
    if (cc === 'nl') {
      const g = ch.map(i => [r[i][1], r[i][2] / r[i - 1][2]]), w = Math.sqrt(r[ch[0]][4]);
      check(ch.length === 2 && g[0][0] === 0 && g[1][0] === 6 && g.every(([, x]) => Math.abs(x - w) < 1e-6), 'nl: пенсия — пересчёт в январе и июле, по половине роста года (×' + g.map(x => x[1].toFixed(4)).join(', ×') + '; √ зарплат ×' + w.toFixed(4) + ')', r);
      continue;
    }
    const i = ch[0], a = r[i - 1], b = r[i];
    const ratio = b[2] / a[2], p = b[3], w = b[4];
    const want = cc === 'ru' ? p : cc === 'de' ? w : Math.max(p, w, 1.025);
    const month = { ru: 0, de: 6, uk: 3 }[cc];
    check(ch.length === 1 && b[1] === month && Math.abs(ratio - want) < 1e-6, cc + ': пенсия — один пересчёт, в месяце ' + (month + 1) + ', ×' + ratio.toFixed(4) + ' (правило: ×' + want.toFixed(4) + ')', r);
  }
  // ---------- 6. Запись в заметный год ----------
  for (const [cc, y, re, want, seed] of [['tr', 2022, /^Цены за год выросли на 72%$/, true], ['th', 2025, /^Цены за год/, false], ['jp', 2029, /^Цены за год снизились на 1%$/, true, 't294-1'], ['rs', 2027, /^Цены за год выросли на 34%$/, true, 't294-3'], ['nl', 2024, /^Цены за год/, false]]) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2949 });
    const r = await pg.evaluate(([y, seed]) => {
      __family({ salary: 1.2, loan: false, mortgage: false, study: false, car: false, pet: false, partner: false, kids: [], kid8: false, club: false, nanny: 0 });
      if (seed && s.inf294) s.inf294.seed = seed;
      // 294.2: у Сербии с правилами 294.2 девальвации нет (цены еврозоны) — запись о скачке цен проверяется на сохранении 294,
      // открытом в 2030 (до года b2942 ряды прежние).
      if (seed === 't294-3' && s.inf294) { s.inf294.b2942 = 2030; cacheSeed294 = null; cache294 = {}; }
      s.year = y; s.clock.month = 11; s.director277 = s.director277 || {}; s.director277.y = null;
      const rand = Math.random; Math.random = __calm(rand);
      try { __month(); __month(); } finally { Math.random = rand; }
      const e = s.log.filter(e => /^Цены за год/.test(e.title));
      return { titles: e.map(e => e.title), text: e[0]?.text || '', year: s.year };
    }, [y, seed || null]);
    errorsAll.push(...errors); await ctx.close();
    if (BASE) continue;
    if (want) check(r.titles.length === 1 && re.test(r.titles[0]) && /^За \d{4} год цены /.test(r.text) && (cc !== 'rs' || !/валюта/.test(r.text)), cc + ' ' + (y + 1) + ': запись «' + (r.titles[0] || '—') + '»: ' + r.text, r);
    else check(!r.titles.length, cc + ' ' + (y + 1) + ': в обычный год (' + (cc === 'th' ? '−0,1%' : '3,3%') + ') записи нет', r);
  }
  await browser.close();
  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  done();
})();
