// Проверки сборки 294: сохранения (design-294.md §4). Без сервера:
//   node tools/verify294_saves.js        BASE=1 — без inflation294*.js (нет s.inf294: падают проверки якоря)
// 1. Новая жизнь: якорь 2022, зерно есть; цены года рождения — по индексу с 2022.
// 2. Старое сохранение (без s.inf294): после открытия (loadCharacter) якорь = год открытия, «Финансы», monthlyBudget,
//    цены страны, стоимость жилья и зарплата — те же, что до открытия; своё жильё, пенсия — с отметкой года якоря.
//    Через январь цены растут, до января — нет.
// 3. Обновление страницы: та же жизнь из JSON (кэш рядов сброшен) — те же индекс и суммы.
// 4. Продолжение жизни (continueAs274): зерно и якорь те же, цены страны и курс без скачка.
// 5. Отрисовка ничего не пишет: «Финансы» и прогноз не меняют сохранение.
'use strict';
const { page, check, done, BASE, chromium } = require('./verify294_lib.js');
(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  for (const cc of ['nl', 'tr']) {
    const { pg, ctx, errors } = await page(browser, { country: cc, seed: 2946 });
    const r = await pg.evaluate(() => {
      const out = {};
      out.fresh = { inf: s.inf294 ? { a: s.inf294.a, seed: !!s.inf294.seed } : null, year: s.year, idx: typeof idx294 === 'function' ? idx294(s.country, 'p') : 1, raw: typeof rawP294 === 'function' ? rawP294(s.country, s.year) : 1 };
      __family({ salary: 1.5, loan: true, mortgage: false, study: false, car: true, pet: true, cashK: 10 });
      { const m = market41('buy', 'flat', residenceCity()); const q = m.listings.find(q => validListing41(q, 'buy')) || m.listings[0]; const keep = s.cash; s.cash += q.purchase * 1.3; buyHouse41(q); __close(); s.cash = keep; }
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      // Проценты по вкладу — новая строка 294.1, до открытия старого сохранения её нет: сравниваем без неё.
      const sumUp = () => { const P = plan27514(), b = monthlyBudget(), d = P.L.inc.find(l => l.id === 'deposit294')?.v || 0; return { left: Math.round(P.left - d), free: Math.round(b.free - (b.deposit294 || 0)), cost: Math.round(c().cost), wage: Math.round(c().wage), home: Math.round((s.properties || []).reduce((n, p) => n + propertyValue(p), 0)), sal: s.job?.salary, fx: +fxRate86('de', s.country).toFixed(6) }; };
      // 5. Отрисовка ничего не пишет.
      { plan27514(); forecast27514(6); monthlyBudget(); const a = JSON.stringify(s); plan27514(); forecast27514(6); monthlyBudget(); if (typeof pricesText294 === 'function') pricesText294(); const b = JSON.stringify(s); out.render = a === b; if (a !== b) { const A = JSON.parse(a), B = JSON.parse(b); out.renderDiff = Object.keys(B).filter(k => JSON.stringify(A[k]) !== JSON.stringify(B[k])); } }
      // 2. Старое сохранение: без s.inf294 и отметок, год жизни — нынешний.
      delete s.inf294; for (const p of s.properties || []) delete p.y294; if (s.job) delete s.job.idx294; if (s.housing?.listing41) delete s.housing.listing41.idx294;
      if (s.pension283) { if (s.pension283.ret) delete s.pension283.ret.y294; }
      const before = sumUp(), id = 'old294-' + s.country, year = s.year;
      s.saveId = id; localStorage.setItem(LIFE_PREFIX + id, JSON.stringify(s)); s.saveId = 'other294';
      loadCharacter(id); __close(); s.pending = []; s.clock.running = false;
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      const after = sumUp();
      out.old = { before, after, a: s.inf294?.a, year, tagged: (s.properties || []).every(p => p.y294 === year), nprop: (s.properties || []).length };
      // Через январь: до января цены те же, в январе — по индексу страны.
      const rand = Math.random; Math.random = __calm(rand);
      const costs = [];
      try { for (let k = 0; k < 14; k++) { costs.push([s.year, s.clock.month, Math.round(c().cost)]); __month(); } } finally { Math.random = rand; }
      out.jan = costs;
      out.pUp = typeof rawP294 === 'function' ? rawP294(s.country, year + 1) / rawP294(s.country, year) : 1;
      // 294.3: в старом сохранении корзина (countries.cost) в январь ещё на ступень поправки nu (ramp2943).
      if (typeof fac2943 === 'function') out.pUp *= fac2943(s.country, 'nu', year + 1) / fac2943(s.country, 'nu', year);
      // 3. Обновление страницы: JSON и сброс кэша рядов.
      const idx0 = idx294(s.country, 'p'), w0 = idx294(s.country, 'w'), b0 = sumUp();
      s = JSON.parse(JSON.stringify(s)); cacheSeed294 = null; cache294 = {}; eurCache294 = null;
      out.reload = { same: idx0 === idx294(s.country, 'p') && w0 === idx294(s.country, 'w') && JSON.stringify(b0) === JSON.stringify(sumUp()), idx0 };
      // 4. Продолжение жизни: сын продолжает.
      const inf0 = JSON.stringify(s.inf294), cost0 = c().cost, fx0 = fxRate86('de', s.country), year0 = s.year;
      save = window.__save0; if (window.__flush0) flushSave264 = window.__flush0; // продолжение проверяет, что новая жизнь записана
      const kid = s.people.find(p => p.alive && ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role));
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {}
      const cands = continueCandidates274().map(c => c.id + ':' + c.label + ':' + (c.disabled || '')), kidId = kid?.id;
      let ok, err = null; try { ok = !!kid && continueAs274(kid.id); } catch (e) { err = String(e.stack || e).slice(0, 400); }
      out.cont = { ok, err, cands, kidId, inf: JSON.stringify(s.inf294) === inf0, cost: [Math.round(cost0), Math.round(c().cost)], fx: [fx0, fxRate86('de', s.country)], year: [year0, s.year], country: s.country };
      return out;
    });
    errorsAll.push(...errors); await ctx.close();
    if (!BASE) {
      const f = r.fresh;
      check(f.inf && f.inf.a === 2022 && f.inf.seed && Math.abs(f.idx - (f.year > 2022 ? f.raw : 1)) < 1e-9, cc + ': новая жизнь — якорь 2022, цены ' + f.year + ' года по индексу ×' + f.idx.toFixed(3), f);
      check(r.old.a === r.old.year, cc + ': старое сохранение — якорь на год открытия (' + r.old.a + ')', r.old);
      check(r.old.tagged && r.old.nprop > 0, cc + ': своё жильё — с отметкой года якоря', r.old);
    }
    check(JSON.stringify(r.old.before) === JSON.stringify(r.old.after), cc + ': открытие старого сохранения — «Финансы», monthlyBudget, цены, жильё и зарплата те же', r.old);
    const jan = r.jan, i = jan.findIndex(x => x[1] === 0 && x[0] > r.old.year);
    const pre = jan.slice(0, i), post = jan[i];
    check(i > 0 && pre.every(x => x[2] === jan[0][2]) && (BASE || Math.abs(post[2] / jan[0][2] - r.pUp) < .002), cc + ': до января цены те же, в январе — ×' + r.pUp.toFixed(3) + ' (' + jan.map(x => x[2]).join(', ') + ')', jan);
    check(r.reload.same, cc + ': обновление страницы — тот же индекс и те же суммы', r.reload);
    check(r.cont.ok && (BASE || r.cont.inf) && r.cont.year[0] === r.cont.year[1] && Math.abs(r.cont.cost[1] - r.cont.cost[0]) <= 1 && Math.abs(r.cont.fx[1] / r.cont.fx[0] - 1) < 1e-9, cc + ': продолжение жизни — то же зерно и якорь, цены и курс без скачка', r.cont);
    check(r.render, cc + ': «Финансы», прогноз и monthlyBudget ничего не пишут в сохранение', r.renderDiff);
  }
  await browser.close();
  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  done();
})();
