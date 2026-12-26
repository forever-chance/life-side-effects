// Проверки сборки 575 «Прогноз = факт IV» (fixes575-data.js, fixes575.js, точка 575 в fixes27514.js).
//   node tools/verify575_forecast.js            — с индексом цен 294
//   INF=off node tools/verify575_forecast.js    — без индекса
//   BASE=1 — index.html без файлов 575: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, «Что нового», LATE, offline-assets, LIVE_DATA; без Math.random и верхних let/var.
//  1. Без window.__fix575On — s побайтово как без файлов 575 (взрослый у родителей без дохода, 8 месяцев).
//  2. Деньги кончились (mx, с 18 у родителей, без дохода): прогноз на месяц = факт, остаток прогноза не ниже нуля,
//     недостача — полем debt575 («не хватит N»).
//  3. Помощь родителей на жизнь, пока живёте у родителей: строка «Помощь родителей» есть, прогноз = факт.
//  4. Дополнительный проект: оплата — строкой «Дополнительный проект» в месяц окончания, прогноз на 6 месяцев = факт.
//  5. «Что изменилось» 351: налог за год подписан «Налог».
//  6. Партнёр сам решил жить в другом городе (план 'home', окно 275.60 без ответа): прогноз на 3 месяца видит его отъезд.
// Проверка 575:
//  7. Потеря работы при привычке к тратам «с размахом» (de): прогноз на 8 месяцев = факт — недостача считается после
//     поправки образа жизни 282, а не до неё (иначе прогноз стоял на месте и рано писал «не хватит»).
//  8. Партнёр уезжает и после ответа «Поддержать» (решение answered): прогноз на 3 месяца видит отъезд.
//  9. У родителей: monthlyBudget видит помощь на жизнь так же, как строка «Финансов» и месяц.
// 10. Помощь платят оба родителя: прогноз на 6 месяцев = факт (деньги второго родителя — из месяца в месяц).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const V = require('./verify538_forecast.js');
const BASE = process.env.BASE === '1';
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes575(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? INDEXB : INDEX0;
const ALL = V.ALL.filter(f => f !== '__fix575On');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = V.ev;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const close = (a, b) => Math.abs(a - b) <= Math.max(5, Math.abs(b) * .002);
const page = (browser, o = {}) => V.page(browser, { on: false, index: INDEX, ...o, flags: [...ALL, ...(o.off ? [] : ['__fix575On'])] });

// Месяц за месяцем: прогноз на месяц перед ходом и факт после.
const STEP = () => {
  window.__steps = N => { const out = []; for (let i = 0; i < N; i++) { let F = null; try { F = forecast27514(1)[0]; } catch (e) { F = { cash: NaN, err: e.message }; } __month(); out.push({ F: Math.round(F.cash), d: Math.round(F.debt575 || 0), A: Math.round(s.cash), inc: (F.incLines || []).length }); } return out; };
};

if (require.main === module) (async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes575-data.js'), j = order.indexOf('fixes575.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > 0 && j === d + 1 && f90 > j, '0. fixes575-data.js и fixes575.js — перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || ORD.tail(order, j, f90), '0. order_check: после fixes575.js — только допустимые файлы');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes575.js', 'fixes575-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw, '0. offline-assets.json: оба файла, одна строка');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 448), '0. кэш life-offline-317.448 или новее');
    check(BASE || /name:\s*'5[7-9]\d|name:\s*'[6-9]\d\d/.test(D('launch414-data.js')), '0. build414 — сборка 575 или новее');
    check(BASE || /\['575'/.test(D('ui453-data.js')), '0. «Что нового» — строка 575');
    check(BASE || /fixes575/.test(D('tools/order_check.js')), '0. LATE.fixes575 в order_check');
    check(BASE || /fixes575-data\.js/.test(D('tools/text_audit.py')), '0. fixes575-data.js в LIVE_DATA text_audit');
    const js = D('fixes575.js');
    check(!/Math\.random/.test(js) && !/^(let|var) /m.test(js), '0. fixes575.js без Math.random и верхних let/var');
    check(/fixes27514\.js\?v=575/.test(INDEX0), '0. ?v fixes27514.js поднят');
  }
  const browser = await chromium.launch();
  try {
    const poor = async (o) => {
      const { pg, errors } = await page(browser, { country: 'mx', seed: 5693, gender: 'f', startAge: 18, ...o });
      await ev(pg, STEP);
      return { pg, errors };
    };
    if (want(1)) {
      const run = async (index, off) => { const { pg } = await V.page(browser, { country: 'mx', seed: 5693, gender: 'f', startAge: 18, on: false, index, flags: [...ALL, ...(off ? [] : ['__fix575On'])] }); await ev(pg, STEP); await ev(pg, () => __steps(8)); const S = await ev(pg, () => SNAP()); await pg.close(); return S; };
      const a = await run(INDEXB, true), b = await run(INDEX0, true);
      let df = ''; if (a !== b) { const { pg } = await V.page(browser, { country: 'mx', seed: 1, startAge: 18, on: false, index: INDEXB, flags: [] }); df = await ev(pg, ([x, y]) => __diff(x, y), [a, b]); await pg.close(); }
      check(a === b, '1. без window.__fix575On — s побайтово как без файлов 575', df);
    }
    if (want(2)) {
      const { pg, errors } = await poor();
      const r = await ev(pg, () => __steps(10));
      const ok = r.every(x => close(x.F, x.A)), nonneg = r.every(x => x.F >= 0), debt = r.some(x => x.d > 0);
      check(ok, '2. деньги кончились: прогноз на месяц = факт 10 месяцев подряд', r);
      check(nonneg, '2. остаток прогноза не ниже нуля', r);
      check(BASE || debt, '2. недостача видна полем debt575', r);
      check(!errors.length, '2. без ошибок', errors);
      await pg.close();
    }
    if (want(3)) {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 11, gender: 'm', startAge: 18 });
      await ev(pg, STEP);
      const r = await ev(pg, () => {
        s.job = null; s.cash = 0;
        const ps = parents17(); for (const p of ps) { p.privateCash = c().cost * 20; if (p.finance17) p.finance17.incomeRatio = 2; }
        const z = students68(); z.support = { status: 'active', parents: ps.map(p => p.id), cap: c().cost, country: s.country, lastPaid: -1, history: [], id: 'test575' };
        const L = lines27514(); const line = (L.inc || []).find(l => l.id === 'living575' || l.id === 'living68');
        const mode = s.housing.mode;
        return { mode, line: line ? Math.round(line.v) : null, steps: __steps(4) };
      });
      check(r.mode === 'parents', '3. герой живёт у родителей', r.mode);
      check(BASE ? true : r.line > 0, '3. строка «Помощь родителей» в «Финансах»', r);
      check(r.steps.every(x => close(x.F, x.A)), '3. прогноз на месяц = факт 4 месяца', r.steps);
      check(!errors.length, '3. без ошибок', errors);
      await pg.close();
    }
    if (want(4)) {
      const { pg, errors } = await page(browser, { country: 'de', seed: 21, gender: 'f', startAge: 18 });
      const r = await ev(pg, () => {
        __adult({ age: 34, cashK: 12 }); s.clock.fatigue = 10; s.workHours = 30;
        forceRun276(() => beginProject32(1)); __close();
        const t = (s.clock.tasks || []).find(x => x.kind === 'overtime');
        const steps = [], paidAt = [], lineAt = [];
        for (let i = 0; i < 5; i++) {
          let ids = []; try { ids = at27514(1, () => lines27514().inc.map(l => l.id)); } catch (e) {}
          if (ids.includes('overtime575')) lineAt.push(i);
          const F = Math.round(forecast27514(1)[0].cash);
          const n = s.log.length; __month();
          if (s.log.slice(0, s.log.length - n + 1).some(e => /Дополнительный проект закрыт/.test(e.title))) paidAt.push(i);
          steps.push({ F, A: Math.round(s.cash) });
        }
        return { t: !!t, steps, paidAt, lineAt };
      });
      check(r.t, '4. дополнительный проект поставлен', r);
      check(r.paidAt.length === 1, '4. проект закрылся и оплачен', r);
      check(BASE || JSON.stringify(r.lineAt) === JSON.stringify(r.paidAt), '4. строка «Дополнительный проект» — в месяц оплаты', r);
      check(r.steps.every(x => close(x.F, x.A)), '4. прогноз на месяц = факт (и в месяц оплаты проекта)', r);
      check(!errors.length, '4. без ошибок', errors);
      await pg.close();
    }
    if (want(5)) {
      const { pg, errors } = await page(browser, { country: 'de', seed: 31, gender: 'm', startAge: 18 });
      const r = await ev(pg, () => {
        __adult({ age: 40, cashK: 40 });
        let lbl = null; const B = payExpense23;
        payExpense23 = function (v, l, ...rest) { if (l === 'Налог за год') lbl = here351(); return B.call(this, v, l, ...rest); };
        try { const c0 = s.cash; taxYear27597({ business: c().cost * 3, creative: 0, rent: 0, arrears: 0, country: s.country }, c().cost * 3, .3); return { ok: lbl === 'Налог', lbl, paid: Math.round(c0 - s.cash) }; }
        finally { payExpense23 = B; }
      });
      check(BASE || r.ok, '5. «Что изменилось»: налог за год подписан «Налог»', r);
      check(!errors.length, '5. без ошибок', errors);
      await pg.close();
    }
    if (want(6)) {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 41, gender: 'f', startAge: 18 });
      const r = await ev(pg, () => {
        __adult({ age: 33, cashK: 3, salary: .6 });
        const P = __partner(); P.privateCash = c().cost * 20; P.married = true;
        const T = s.clock.ticks, a = adultState55(P);
        let id = null;
        for (let i = 0; i < 30; i++) {
          a.plan = { id: 'npc-plan-575-' + i, kind: 'home', started: T, due: T + 1, progress: 0, status: 'active', roll: .5, home: P.country };
          if (typeof pmove575 !== 'function') { id = a.plan.id; break; }
          Z575.pm = undefined; if (pmove575()) { id = a.plan.id; break; }
        }
        const q = { id: 'npc-choice-575', person: P.id, plan: id, kind: 'move', status: 'offered', created: T, expires: T + 1, title: P.name + ' хочет жить в другом городе' };
        autonomy55().decisions.push(q); a.plan.choice = q.id; a.nextReview = T + 99;
        const F = forecast27514(3).map(f => Math.round(f.cash)), fact = [];
        for (let i = 0; i < 3; i++) { __month(); fact.push(Math.round(s.cash)); }
        return { id, F, fact, moved: !P.cohabit && P.city18 !== residenceCity() };
      });
      check(r.moved, '6. партнёр уехал один в месяц срока плана', r);
      check(r.F.every((v, i) => close(v, r.fact[i])), '6. прогноз на 3 месяца = факт (после отъезда партнёр не платит долю)', r);
      check(!errors.length, '6. без ошибок', errors);
      await pg.close();
    }
    if (want(7)) {
      const { pg, errors } = await page(browser, { country: 'de', seed: 7501, gender: 'f', startAge: 18 });
      const r = await ev(pg, () => {
        __adult({ age: 34, cashK: 4, salary: 2 }); if (s.lifestyle282) s.lifestyle282.level = 'lavish';
        for (let i = 0; i < 3; i++) __month();
        s.job = null; s.workHours = 0; s.cash = c().cost * .25;
        const R = Math.random; Math.random = seeded269(7);
        try {
          const FC = forecast27514(8), F = FC.map(f => Math.round(f.cash)), short = FC.map(f => Math.round(f.short575 || 0)), fact = [];
          for (let i = 0; i < 8; i++) { __month(); fact.push(Math.round(s.cash)); }
          return { F, short, fact, tol: Math.round(c().cost / 12 * .02) };
        } finally { Math.random = R; }
      });
      check(r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, r.tol)), '7. потеря работы при тратах «с размахом»: прогноз на 8 месяцев = факт', r);
      check(BASE || r.short.every((v, i) => !(v > 0) || r.fact[i] < 1), '7. «не хватит» — только в месяцы, когда денег правда не осталось', r);
      check(!errors.length, '7. без ошибок', errors);
      await pg.close();
    }
    if (want(8)) {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 41, gender: 'f', startAge: 18 });
      const r = await ev(pg, () => {
        __adult({ age: 33, cashK: 3, salary: .6 });
        const P = __partner(); P.privateCash = c().cost * 20; P.married = true;
        const T = s.clock.ticks, a = adultState55(P);
        let id = null;
        for (let i = 0; i < 30; i++) {
          a.plan = { id: 'npc-plan-575s-' + i, kind: 'home', started: T, due: T + 1, progress: 0, status: 'active', roll: .5, home: P.country };
          if (typeof pmove575 !== 'function') { id = a.plan.id; break; }
          Z575.pm = undefined; if (pmove575()) { id = a.plan.id; break; }
        }
        const q = { id: 'npc-choice-575s', person: P.id, plan: id, kind: 'move', status: 'offered', created: T, expires: T + 1, title: P.name + ' хочет жить в другом городе' };
        autonomy55().decisions.push(q); a.plan.choice = q.id; a.nextReview = T + 99;
        const ok = respondAdult55(q.id, 'support');
        const F = forecast27514(3).map(f => Math.round(f.cash)), fact = [];
        for (let i = 0; i < 3; i++) { __month(); fact.push(Math.round(s.cash)); }
        return { ok, st: q.status, id, F, fact, moved: !P.cohabit && P.city18 !== residenceCity() };
      });
      check(r.ok && r.st === 'answered', '8. ответ «Поддержать» принят', r);
      check(r.moved, '8. партнёр уехал один', r);
      check(r.F.every((v, i) => close(v, r.fact[i])), '8. прогноз на 3 месяца = факт после ответа «Поддержать»', r);
      check(!errors.length, '8. без ошибок', errors);
      await pg.close();
    }
    const twoParents = trust => {
      s.job = null; s.cash = c().cost * .1;
      const ps = parents17(); for (const p of ps) { p.privateCash = c().cost * .3; if (trust && p.inner) p.inner.trust = 80; }
      const z = students68(); z.support = { status: 'active', parents: ps.map(p => p.id), cap: c().cost, country: s.country, lastPaid: -1, history: [], id: 'test575b' };
      return ps.length;
    };
    if (want(9)) {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 7508, gender: 'f', startAge: 18 });
      await ev(pg, twoParents, true);
      const r = await ev(pg, () => {
        const out = [];
        for (let i = 0; i < 4; i++) {
          const lv = at27514(1, () => ((lines27514().inc || []).find(l => l.id === 'living575') || {}).v || 0), b = monthlyBudget(), c0 = s.cash;
          __month();
          const h = (s.students68?.support?.history || []).slice(-1)[0];
          out.push({ line: Math.round(lv), mb: Math.round(b.familyLiving68), paid: Math.round(h && h.tick === s.clock.ticks ? h.paid : 0) });
        }
        return { mode: s.housing.mode, out };
      });
      check(r.mode === 'parents', '9. герой живёт у родителей', r);
      check(r.out.some(x => x.paid > 0), '9. помощь на жизнь платят', r);
      check(BASE || r.out.every(x => Math.abs(x.mb - x.line) <= 1 && Math.abs(x.line - x.paid) <= 1), '9. monthlyBudget и строка «Помощь родителей» = помощь, которую заплатил месяц', r);
      check(!errors.length, '9. без ошибок', errors);
      await pg.close();
    }
    if (want(10)) {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 7508, gender: 'f', startAge: 18 });
      await ev(pg, twoParents, true);
      const r = await ev(pg, () => {
        const R = Math.random; Math.random = seeded269(7);
        try {
          const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], paid = [], payers = [];
          for (let i = 0; i < 12; i++) {
            __month(); fact.push(Math.round(s.cash)); paid.push(Math.round((s.students68?.support?.history || []).slice(-1)[0]?.paid || 0));
            const e = (s.family17?.ledger || []).filter(x => /^living68:/.test(x.key || '')).slice(-1)[0]; payers.push(e ? (e.parts || []).filter(q => q.amount > 0).length : 0);
          }
          return { F, fact, paid, payers };
        } finally { Math.random = R; }
      });
      check(r.paid.every(v => v > 0) && r.payers.some(v => v >= 2), '10. помощь на жизнь платят оба родителя', r);
      // Дальше — повод, которого в день прогноза ещё нет (411 предскажет его месяцем раньше), и подарки на день рождения 361.
      check(r.F.slice(0, 6).every((v, i) => close(v, r.fact[i])), '10. прогноз на 6 месяцев = факт, пока платят оба (деньги второго родителя — из месяца в месяц)', r);
      check(!errors.length, '10. без ошибок', errors);
      await pg.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`); process.exit(fail ? 1 : 0);
})();
