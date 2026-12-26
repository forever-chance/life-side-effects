// Проверки сборки 578 «Старые долги гаснут» (fixes578-data.js, fixes578.js).
//   node tools/verify578_debts.js            — с индексом цен 294
//   INF=off node tools/verify578_debts.js    — без индекса
//   BASE=1 — index.html без файлов 578: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», CHANGES, CLAUDE.md, без Math.random в коде.
//  1. Старый счёт без графика при деньгах с запасом: через три месяца без новой просрочки — запись «Старые счета ·
//     взыскание», график из одного платежа, в следующем месяце долг закрыт; кредитная история 344 больше не видит
//     просрочки; запас на счёте остаётся.
//  2. Мало денег — не взыскивают; часть — частью, остаток позже; ручные лимиты 40 — не взыскивают; новая просрочка
//     сдвигает срок; график судов на «пересмотре» тоже взыскивают.
//  3. Прогноз 27514 = факт на 6 месяцев: взыскание в месяц 1 (график) и в месяцы 2+ (решение по прогнозному остатку),
//     целиком и частями; «Финансы» дают пометку.
//  4. Без window.__fix578On — s 12 мес. побайтово как без файлов 578 (со старым счётом); с флагом — без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes578(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const INF_OFF = process.env.INF === 'off';

async function page(browser, { country = 'ru', seed = 578, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix578On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender]);
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    try { if (typeof flushSave264 === 'function') flushSave264(); } catch (e) {}
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    try { thought277.auto.base = 0; } catch (e) {}
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.__calm = rand => () => .1 + .89 * rand();
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Взрослый с работой и съёмным жильём.
    window.__adult = (o = {}) => {
      const to = o.age || 38, d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; for (const p of s.people) p.age += d;
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.workHours = 40; s.hoursJob = s.job.title;
      try { const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium'; } catch (e) {}
      if (s.character43) s.character43.ids = [];
      s.cash = c().cost * (o.cashK ?? 3);
      return s.job;
    };
    // Старый счёт: неоплаченный остаток, как оставляет месяц без денег (livingBill32), «ago» месяцев назад.
    window.__bill = (kind, amt, ago = 0) => {
      const keep = s.cash, T = s.clock.ticks; s.cash = 0; s.clock.ticks = T - ago;
      window.__nb = (window.__nb || 0) + 1; /* свой кредитор: квитанция месяца с тем же ключом (вид, кредитор, тик) не даёт второго счёта */
      try { livingBill32(kind, amt, (kind === 'rent' ? 'Жильё · старый договор ' : 'Бытовые счета · старые ') + __nb); }
      finally { s.clock.ticks = T; s.cash = keep; }
      return s.debts.filter(d => d.type === 'bill32').at(-1);
    };
    window.__left = () => (s.debts || []).filter(d => d.type === 'bill32').reduce((n, d) => n + d.balance * debtRatio(d), 0);
  });
  return { pg, ctx, errors };
}
const diff578 = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes578-data.js'), j = order.indexOf('fixes578.js'), f62 = order.indexOf('fixes562.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f62 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes578-data.js и fixes578.js — после fixes562.js, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes578.js', 'fixes578-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 451), '0. кэш life-offline-317.451 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 578 && +b414[3] === cache, '0. build414 — сборка 578 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['578','Старые долги гаснут',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 578');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes578-data\.js'/.test(D('tools/text_audit.py')), '0. fixes578-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes578:\s*(57[8-9]|5[89]\d|[6-9]\d\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes578');
    const src = BASE ? '' : ['fixes578.js', 'fixes578-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-578.txt')) && /578/.test(D('CLAUDE.md').split('\n## ')[0]), '0. CHANGES-578.txt и верхняя строка CLAUDE.md');
  }

  if (![1, 2, 3, 4].some(want)) { console.log('\n' + pass + '/' + (pass + fail)); process.exit(fail ? 1 : 0); }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 578' : 'код: файлы 578') + (INF_OFF ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5781 });
      const r = await ev(pg, () => {
        __adult({ cashK: 8 });
        const d = __bill('basics', c().cost * .6, 6), out = { id: d.id, bal0: Math.round(d.balance), cost: Math.round(c().cost) };
        out.cred0 = credit344(s.country).overdue;
        const rand = Math.random; Math.random = __calm(rand);
        const log0 = s.log.length; out.steps = [];
        try {
          for (let k = 1; k <= 6; k++) {
            __month();
            const x = s.debts.find(q => q.id === d.id);
            out.steps.push({ k, bal: Math.round(x.balance), plan: x.repayment35?.status || null, c578: x.repayment35?.c578 != null, cash: Math.round(s.cash) });
          }
        } finally { Math.random = rand; }
        out.rec = s.log.filter(e => e.title === 'Старые счета · взыскание').map(e => e.text);
        out.closed = s.log.some(e => /^Долг закрыт/.test(e.title));
        out.cred1 = credit344(s.country).overdue;
        out.minCash = Math.min(...out.steps.map(x => x.cash));
        out.reserve = typeof reserve578 === 'function' ? Math.round(reserve578()) : null;
        out.bad = __bad();
        return out;
      });
      note(JSON.stringify(r && r.steps));
      const planK = r.steps?.findIndex(x => x.c578), paidK = r.steps?.findIndex(x => x.bal === 0);
      check(planK >= 0 && planK <= 1 && paidK === planK + 1, '1. давний счёт без новой просрочки — график из одного платежа, в следующем месяце долг закрыт', r);
      check(r.rec?.length === 1 && /спишут/.test(r.rec[0]), '1. одна запись «Старые счета · взыскание»', r.rec);
      check(r.cred0 === true && r.cred1 === false, '1. кредитная история 344: просрочка была — после взыскания её нет', [r.cred0, r.cred1]);
      check(r.minCash >= r.reserve * .5, '1. запас на счёте остаётся', [r.minCash, r.reserve]);
      check(!r.bad?.length && !errors.length, '1. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5782 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ cashK: 8 });
        const rand = Math.random; Math.random = __calm(rand);
        try {
          // а) Денег мало (меньше запаса) — не взыскивают.
          let d = __bill('basics', c().cost * .5, 5); s.cash = c().cost * .5; s.job = null;
          __month(); __month();
          out.poor = { bal: Math.round(d.balance), plan: d.repayment35?.status || null, b0: Math.round(c().cost * .5) };
          // б) Свободно меньше счёта — взыщут часть, остаток позже.
          s.debts = s.debts.filter(x => x !== d); d = __bill('basics', c().cost * 2, 5);
          s.cash = c().cost * 1.7; const b0 = d.balance; __month();
          out.part = { b0: Math.round(b0), bal1: Math.round(d.balance), plan: d.repayment35?.status, rem: Math.round(d.repayment35?.remaining ?? -1) };
          __month(); out.part.bal2 = Math.round(d.balance);
          // в) Ручные лимиты — не взыскивают.
          s.debts = s.debts.filter(x => x !== d); d = __bill('basics', c().cost * .3, 5);
          finance40().strategy = 'manual'; finance40().manual.limits = { rent: 1e12, food: 1e12, basics: 1e12, pets: 1e12, debts: 1e12, education: 1e12 }; finance40().manual.country = s.country;
          s.cash = c().cost * 6; __month(); __month();
          out.manual = { bal: Math.round(d.balance), plan: d.repayment35?.status || null };
          finance40().strategy = 'essentials';
          // г) Новая просрочка сдвигает срок: счёт двухмесячной давности — не в этот месяц.
          s.debts = s.debts.filter(x => x !== d); d = __bill('basics', c().cost * .3, 1);
          s.cash = c().cost * 6; decide578();
          out.fresh = { plan: d.repayment35?.status || null };
          // д) График суда, ушедший на пересмотр, тоже взыскивают.
          s.debts = s.debts.filter(x => x !== d); d = __bill('basics', c().cost * .4, 8);
          d.repayment35 = { id: 'x', status: 'review', remaining: d.balance, monthly: d.balance / 12, next: s.clock.ticks - 4, expectedEnd: s.clock.ticks + 8, missed: 3, history: [{ tick: s.clock.ticks - 6, due: 1, paid: 0 }] };
          s.cash = c().cost * 6; decide578();
          out.review = { plan: d.repayment35?.status, c578: d.repayment35?.c578 != null, prev: (d.previousPlans35 || []).length };
          __month(); out.review.bal = Math.round(d.balance);
        } finally { Math.random = rand; }
        out.bad = __bad();
        return out;
      });
      if (r.error) note('ошибка: ' + r.error);
      check(r.poor && r.poor.bal >= r.poor.b0 - 1 && r.poor.plan == null, '2. денег меньше запаса — не взыскивают', r.poor);
      check(r.part && r.part.plan === 'active' && r.part.rem > 0 && r.part.rem < r.part.b0 && r.part.bal2 > 0 && Math.abs(r.part.b0 - r.part.rem - r.part.bal2) <= 1, '2. свободно меньше счёта — взыщут часть, остаток остаётся', r.part);
      check(r.manual && r.manual.plan == null && r.manual.bal > 0, '2. ручные лимиты платежей — кредитор не взыскивает сам', r.manual);
      check(r.fresh && r.fresh.plan == null, '2. новая просрочка меньше трёх месяцев назад — срок сдвигается', r.fresh);
      check(r.review && r.review.c578 && r.review.prev === 1 && r.review.bal === 0, '2. график на «пересмотре» тоже взыскивают', r.review);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    if (want(3)) {
      for (const [label, cashK, ago] of [['целиком, в месяц 3', 9, -1], ['сразу (месяц 1) и частями дальше', 1.4, 6]]) {
        const { pg, ctx, errors } = await page(browser, { seed: 5783 + cashK * 10 });
        const r = await ev(pg, ([cashK, ago]) => {
          __adult({ cashK: 6 });
          // Счета: один — давний, второй — свежий (взыщут через три месяца после последней просрочки).
          const a = __bill('basics', c().cost * 1.5, ago < 0 ? 0 : ago), b = __bill('rent', c().cost * .4, ago < 0 ? 0 : 1);
          if (ago < 0) { a.started = a.history32[0].tick = s.clock.ticks - 1; b.started = b.history32[0].tick = s.clock.ticks - 1; }
          s.cash = c().cost * cashK;
          decide578();
          const F = forecast27514(6), fact = [], left = [];
          const rand = Math.random; Math.random = __calm(rand);
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); left.push(Math.round(__left())); } } finally { Math.random = rand; }
          return { F: F.map(f => Math.round(f.cash)), fact, left, notes: F.map(f => f.notes.join(' / ')), cost: Math.round(c().cost), bad: __bad() };
        }, [cashK, ago]);
        const dif = r.F?.map((f, i) => f - r.fact[i]) || [];
        note(label + ': F ' + JSON.stringify(r.F) + ' · факт ' + JSON.stringify(r.fact) + ' · долг ' + JSON.stringify(r.left));
        note('   пометки: ' + JSON.stringify(r.notes));
        const tol = Math.max(3, r.cost * .0005);
        check(dif.length === 6 && dif.every(d => Math.abs(d) <= tol), '3. прогноз = факт (' + label + '; разница ' + dif.join(', ') + ')', r);
        check(BASE || r.left?.[5] < r.left?.[0] || r.left?.[0] === 0, '3. долг гаснет (' + label + ')', r.left);
        check(BASE || r.notes?.some(n => /взыскание старых счетов|последний платёж/.test(n)), '3. «Финансы»: пометка о взыскании (' + label + ')', r.notes);
        check(!r.bad?.length && !errors.length, '3. без NaN и ошибок (' + label + ')', [r.bad, errors]);
        await ctx.close();
      }
    }
    if (want(4)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5784, index, on });
        const r = await ev(pg, () => { __adult({ cashK: 8 }); __bill('basics', c().cost * .5, 4); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad(), left: Math.round(__left()) }; });
        await ctx.close();
        return { ...r, errors };
      };
      const X = await run(INDEXB, false), Y = await run(INDEX, false), Z = await run(INDEX, true);
      check(X.snap === Y.snap, '4. без флага — s побайтово как без файлов 578 (12 мес.)', X.snap && Y.snap ? [diff578(X.snap, Y.snap), X.errors, Y.errors] : [X.error, Y.error]);
      check(!Z.bad?.length && !Z.errors.length && !Z.error, '4. с флагом — 12 мес. без NaN и ошибок', [Z.bad, Z.errors, Z.error]);
      check(BASE || X.left > 0 && Z.left === 0, '4. без 578 счёт висит, с 578 — погашен', [X.left, Z.left]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
