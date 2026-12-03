// Проверки сборки 294: однородность денег (design-294.md §8). Без сервера:
//   node tools/verify294_double.js        BASE=1 — без inflation294*.js (множителя нет: падают проверки ×3)
// Тот же сид, индекс ×1 и ×3 одним множителем (window.__inf294Mul: цены, зарплаты, жильё и цены в евро ×3, курс тот
// же). Семья с работой, партнёром, детьми, ипотекой, кредитом, учёбой, собакой и машиной; 5 лет жизни с одинаковыми
// решениями. Те же записи «Истории»; каждая строка «Финансов» (lines27514), деньги на счёте, долги и стоимость жилья —
// ×3 с точностью 1%. Строка, которая не утроилась, — либо в списке сохранённых сумм (design §2.3), либо пропуск.
'use strict';
const { page, check, done, BASE, chromium } = require('./verify294_lib.js');
// Сохранённые договоры и суммы — в них ×3 не обязано (design §2.3). Сейчас таких строк в «Финансах» нет: все суммы
// семьи заводятся уже при ×3.
const KEEP = [];
(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  for (const cc of ['nl', 'tr', 'us']) {
    const res = {};
    for (const mul of [1, 3]) {
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2943, mul: mul === 1 ? null : mul });
      res[mul] = await pg.evaluate(() => {
        __family({ salary: 1.6, loan: true, mortgage: true, study: true, car: true, pet: true });
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        const snap = () => { const P = plan27514(); return { lines: Object.fromEntries([...P.L.inc.map(l => ['+' + l.id, l.v]), ...P.L.out.map(l => ['-' + l.id, l.v])]), cash: s.cash, debts: (s.debts || []).reduce((n, d) => n + (d.balance || 0), 0), home: (s.properties || []).reduce((n, p) => n + propertyValue(p), 0), wage: c().wage, cost: c().cost, salary: s.job?.salary || 0 }; };
        const out = { snaps: [snap()], titles: [] };
        const rand = Math.random; Math.random = __calm(rand);
        try {
          for (let m = 1; m <= 60; m++) { const n = s.log.length; __month(); out.titles.push(...s.log.slice(0, s.log.length - n).map(e => e.title)); if (m % 12 === 0) out.snaps.push(snap()); }
        } finally { Math.random = rand; }
        return out;
      });
      errorsAll.push(...errors); await ctx.close();
    }
    const a = res[1], b = res[3];
    check(JSON.stringify(a.titles) === JSON.stringify(b.titles), cc + ': те же записи «Истории» за 5 лет (' + a.titles.length + ')', { a: a.titles.slice(0, 30), b: b.titles.slice(0, 30) });
    const bad = [];
    a.snaps.forEach((x, i) => {
      const y = b.snaps[i]; if (!y) { bad.push('нет снимка ' + i); return; }
      for (const k of ['cash', 'debts', 'home', 'wage', 'cost', 'salary']) if (Math.abs(x[k]) > 1 && Math.abs(y[k] / x[k] - 3) > .03) bad.push('год ' + i + ' ' + k + ' ×' + (y[k] / x[k]).toFixed(3));
      for (const k of new Set([...Object.keys(x.lines), ...Object.keys(y.lines)])) {
        if (KEEP.includes(k.slice(1))) continue;
        const u = x.lines[k] || 0, v = y.lines[k] || 0;
        if (Math.max(u, v / 3) < 2) continue;
        if (Math.abs(v - 3 * u) > Math.max(1.5, .01 * 3 * u)) bad.push('год ' + i + ' строка ' + k + ' ' + Math.round(u) + ' → ' + Math.round(v) + ' (×' + (u ? (v / u).toFixed(3) : '∞') + ')');
      }
    });
    check(!bad.length, cc + ': все строки «Финансов», деньги, долги и жильё — ×3 (±1%)', bad.slice(0, 20));
  }
  await browser.close();
  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  done();
})();
