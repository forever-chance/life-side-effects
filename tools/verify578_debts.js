// Проверки сборки 578 «Старые долги гаснут» (fixes578-data.js, fixes578.js).
//   node tools/verify578_debts.js            — с индексом цен 294
//   INF=off node tools/verify578_debts.js    — без индекса
//   BROWSER=1 — в Chromium через Playwright (по умолчанию — без браузера, node:vm).
//   BASE=1 — index.html без файлов 578: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», CHANGES, CLAUDE.md, без Math.random в коде.
//  1. Старый счёт без графика при деньгах с запасом: через три месяца без новой просрочки — запись «Старые счета ·
//     взыскание», график из одного платежа, в следующем месяце долг закрыт; кредитная история 344 больше не видит
//     просрочки; запас на счёте остаётся.
//  2. Мало денег — не взыскивают; часть — частью, остаток позже; ручные лимиты 40 взыскания не останавливают; новая просрочка
//     сдвигает срок; график судов на «пересмотре» тоже взыскивают.
//  3. Прогноз 27514 = факт на 6 месяцев: взыскание в месяц 1 (график) и в месяцы 2+ (решение по прогнозному остатку),
//     целиком и частями; «Финансы» дают пометку.
//  4. Без window.__fix578On — s 12 мес. побайтово как без файлов 578 (со старым счётом); с флагом — без NaN и ошибок.
//  5. Прогноз = факт на 12 месяцев (день рождения, январь): все флаги window.__…On вместе и только 578 (ru, de, ar, tr),
//     партнёр, два старых счёта, взыскание частями, образ жизни 282 обрезан старыми счетами (проходы прогноза до
//     сходимости); без NaN, долг не уходит в минус, двойного платежа нет.
//  6. День рождения с недоимкой 266: запас решения о налоге (need39510) не видит взыскания следующего месяца — в месяце
//     его ещё нет (решение кредитора — после rollYear). Свадьба 359: кредитор не забирает её денег (once578). Прогноз = факт
//     сравнивается с той же жизнью без файлов 578: 578 не добавляет расхождения ни в одном месяце.
//  7. Счёт в валюте прежней страны: взыскание по курсу, прогноз = факт, долг закрыт.
//  8. Откат: график c578 прежняя сборка (index без файлов 578) выполняет.
//  9. Окно «Можно начать закрывать старые счета» 61 не приходит в месяц, когда кредитор взыщет те же счета; открытое —
//     уходит при взыскании; без запаса на год окно приходит, как раньше.
// 10–19. Ревью 578.1: запас в месяц платежа, старость, отмена, аренда, решения, старые сохранения, загрузка, кредитная
//     история, налог, 577 рядом.
// 20–24. Решения 27.12: автопополнение на паузе, «Вложить всё», пенсионные траты, ручные лимиты, старое сохранение.
// 25. Окна «Вложения» и «График счёта» в браузере (только BROWSER=1; SHOTS=папка — снимки).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// Без браузера — игра в node:vm (tools/lib/vm578.js); BROWSER=1 — те же проверки в Chromium (Playwright).
const { chromium } = process.env.BROWSER === '1' ? require('playwright') : require('./lib/vm578');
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
const ALLF = (() => { const fl = new Set(); for (const m of INDEX0.match(/src="[^"?]+\.js/g) || []) { try { for (const x of D(m.slice(5)).match(/window\.__[a-zA-Z0-9]+On\b/g) || []) fl.add(x.slice(7)); } catch (e) {} } for (const x of ['__learn403On', '__ui453On']) fl.delete(x); return [...fl]; })();
const same = (r, tol = .002) => !!(r && Array.isArray(r.F) && Array.isArray(r.fact) && r.F.length && r.F.length === r.fact.length && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * tol)));

async function page(browser, { country = 'ru', seed = 578, gender = 'f', on = true, index = INDEX, flags = [], realSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix578On = 1; }, [on, flags]);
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
  await pg.evaluate(realSave => {
    s.pending = []; s.clock.running = false;
    try { if (typeof flushSave264 === 'function') flushSave264(); } catch (e) {}
    if (!realSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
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
    // Месяц с записью запаса, обещанного на день платежа (корзина страны до смены месяца).
    window.__mon = () => { const R = c().cost; __month(); return { cash: s.cash, R, k: s.cash / R }; };
    window.__loan = (o = {}) => { const P = person('Друг', 40, 'm', s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {} P.alive = true; const d = { id: 'loan-' + s.debts.length, type: 'friend', personId: P.id, country: s.country, balance: o.v, principal: o.v, paid: 0, rate: 0, missed: 0, due: s.clock.ticks + (o.at || 1), started: s.clock.ticks - 6 }; s.debts.push(d); return d; };
    window.__bank = v => { const d = { id: 'bank-' + s.debts.length, type: 'bank', country: s.country, balance: v * 40, principal: v * 40, rate: .05, payment: v, term: 60, paid: 0, missed: 0, started: s.clock.ticks - 6 }; s.debts.push(d); return d; };
    window.__court = v => { const T = s.clock.ticks, d = { id: 'court-' + s.debts.length, type: 'bill32', billKind32: 'fate334', creditor32: 'Иск', country: s.country, balance: v * 12, principal: v * 12, rate: 0, payment: 0, paid: 0, missed: 0, started: T - 1, due: T - 1, history32: [{ tick: T - 1, due: v * 12, paid: 0, added: v * 12 }] }; d.repayment35 = { id: 'courtplan', status: 'active', remaining: v * 12, monthly: v, next: T + 1, expectedEnd: T + 12, missed: 0, history: [] }; s.debts.push(d); return d; };
    window.__recs = () => s.log.filter(e => e.title === 'Старые счета · взыскание').length;
    window.__quiet = fn => { const R = Math.random; Math.random = __calm(seeded269(23)); try { return fn(); } finally { Math.random = R; } };
    window.__left = () => (s.debts || []).filter(d => d.type === 'bill32').reduce((n, d) => n + d.balance * debtRatio(d), 0);
  }, realSave);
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
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-578.txt')) && /578/.test(D('docs/CLAUDE-full.md').split('\n')[2]), '0. CHANGES-578.txt и третья строка docs/CLAUDE-full.md');
  }

  if (!Array.from({ length: 26 }, (_, i) => i + 1).some(want)) { console.log('\n' + pass + '/' + (pass + fail)); process.exit(fail ? 1 : 0); }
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
      check(r.reserve > 0 && r.minCash >= r.reserve, '1. запас на год на счёте остаётся целиком', [r.minCash, r.reserve]);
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
          // в) Ручные лимиты взыскание не останавливают (решение 27.12).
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
      check(BASE || r.manual && r.manual.plan === 'completed' && r.manual.bal === 0, '2. ручные лимиты платежей — кредитор взыскивает всё равно', r.manual);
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
    // ---------- 5. Прогноз = факт на 12 месяцев: все флаги и только 578 ----------
    // Сравнение — с той же жизнью без файлов 578: месяц, где и без 578 прогноз не угадал случайное событие (партнёр
    // переехал и перестал платить свою долю), 578 не хуже; в остальных месяцах — прогноз = факт.
    const worse = (A, B) => A.F && A.fact && B.F && B.fact ? A.F.map((f, i) => { const d = Math.abs(f - A.fact[i]), d0 = Math.abs(B.F[i] - B.fact[i]); return d <= d0 + Math.max(5, Math.abs(A.fact[i]) * .002) ? 0 : Math.round(f - A.fact[i]); }) : null;
    if (want(5)) {
      const sc5 = () => {
        __adult({ age: 36, cashK: 6 });
        const P = person('Партнер', s.age, 'm', s.country); P.city18 = residenceCity(); P.country = s.country; s.people.push(P); try { enrichPerson(P); } catch (e) {}
        P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.age = s.age; P.privateCash = c().cost * 3; if (P.inner) { P.inner.trust = 80; P.inner.strain = 5; }
        __close();
        const a = __bill('basics', c().cost * 1.6, 7), b = __bill('rent', c().cost * .5, 1);
        const b0 = { a: a.balance, b: b.balance };
        s.cash = c().cost * 1.45;
        s.birthMonth = (s.clock.month + 5) % 12; /* день рождения (налог 266, возраст) — после месяца 5 */
        if (typeof decide578 === 'function') decide578();
        const F0 = forecast27514(12);
        const F = F0.map(f => Math.round(f.cash)), notes = F0.map(f => (f.notes || []).join(' | '));
        const near = [], inc = [], fact = [], left = [];
        const R = Math.random; Math.random = seeded269(11);
        try { for (let k = 0; k < 12; k++) { near.push(Math.round(forecast27514(1)[0].cash)); inc.push(Math.round(at27514(1, () => (lines27514().inc || []).reduce((n, l) => n + (l.id === 'own' || l.id === 'partner' ? l.v : 0), 0)))); __month(); fact.push(Math.round(s.cash)); left.push(Math.round(__left())); } } finally { Math.random = R; }
        const dbl = [a, b].map((d, i) => Math.round(d.paid + d.balance - [b0.a, b0.b][i])).filter(x => Math.abs(x) > 1);
        return { F, fact, left, notes, dbl, neg: s.debts.filter(d => d.balance < -.01).length, rec: s.log.filter(e => e.title === 'Старые счета · взыскание').length, bad: __bad(), dead: s.dead, minCash: Math.min(...fact), near, inc };
      };
      for (const [cc, all] of (process.env.CCS5 || 'ru:1,de:1,ar:1,tr:1,ru:0,ar:0').split(',').map(x => x.split(':'))) {
        const run5 = async index => { const { pg, ctx, errors } = await page(browser, { seed: 5785, country: cc, flags: all === '1' ? ALLF : [], index }); const r = await ev(pg, sc5); await ctx.close(); return { ...r, errors }; };
        const r = await run5(INDEX), r0 = await run5(INDEXB);
        const lab = cc + (all === '1' ? ', все флаги' : ', только 578');
        if (r.error) note('ошибка: ' + r.error);
        note(lab + ': F ' + JSON.stringify(r.F) + '\n       факт ' + JSON.stringify(r.fact) + '\n       долг ' + JSON.stringify(r.left) + ' · записей ' + r.rec + (same(r) ? '' : '\n       без 578: F−факт ' + JSON.stringify(r0.F && r0.fact ? r0.F.map((f, i) => f - r0.fact[i]) : r0.error)));
        const w = worse(r, r0);
        /* Событие жизни посреди прогноза (партнёр переехал, травма срезала зарплату): расхождение месяца — ровно потерянный
           доход, а прогноз, снятый прямо перед этим месяцем, равен факту. Другие расхождения не прощаются. */
        if (w) for (let k = 1; k < w.length; k++) if (w[k]) { const lost = r.inc[k - 1] - r.inc[k]; if (lost > 0 && Math.abs(r.F[k] - r.fact[k] - lost) <= 5 && Math.abs(r.near[k] - r.fact[k]) <= 5) { note('месяц ' + (k + 1) + ': доход упал на ' + lost + ' — событие жизни, прогноз перед месяцем верен'); w[k] = 0; } }
        check(!!w && w.every(x => !x), '5. ' + lab + ': прогноз на 12 месяцев = факт (не хуже, чем без 578)', w || [r.error, r0.error]);
        check(BASE || r.rec >= 1 && r.left?.[11] < r.left?.[0], '5. ' + lab + ': взыскание было, долг гаснет', [r.rec, r.left]);
        check(!r.dbl?.length && !r.neg && r.minCash > 0, '5. ' + lab + ': без двойного платежа и минуса', [r.dbl, r.neg, r.minCash]);
        check(!r.bad?.length && !r.errors.length && !r.error, '5. ' + lab + ': без NaN и ошибок', [r.bad, r.errors.slice(0, 3)]);
      }
    }
    // ---------- 6. День рождения с недоимкой 266 и свадьба 359 «в месяц свадьбы» ----------
    // Прогноз = факт сравнивается с той же жизнью без файлов 578 (worse — раздел 5): то, чего прогноз не угадывает и без
    // 578 (налог: подвернули ногу в месяц 1 — расходы месяца 2; свадьба: месяцы 1–3 при индексе), — не её.
    if (want(6)) {
      {
        const tax6 = () => {
          __adult({ age: 40, cashK: 3 });
          const a = __bill('basics', c().cost * 3, 0); /* свежий: кредитор решит в конце месяца 3 (для месяца 4) */
          s.cash = c().cost * 3.5;
          s.birthMonth = (s.clock.month + 3) % 12; /* день рождения — после месяца 3, налог за год — до решения кредитора */
          const T = tax266(); T.arrears = c().cost * 1.5; T.arrP97 = 1; /* недоимка 266: в день рождения — целиком или рассрочкой */
          const F0 = forecast27514(6), F = F0.map(f => Math.round(f.cash)), notes = F0.map(f => (f.notes || []).join(' | '));
          const fact = [], left = [];
          const R = Math.random; Math.random = seeded269(13);
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); left.push(Math.round(__left())); } } finally { Math.random = R; }
          return { F, fact, left, notes, plan: tax266().plan97 || null, bad: __bad() };
        };
        const run6 = async (index) => { const { pg, ctx, errors } = await page(browser, { seed: 5786, country: 'ru', index }); const r = await ev(pg, tax6); await ctx.close(); return { ...r, errors }; };
        const r = await run6(INDEX), r0 = await run6(INDEXB);
        if (r.error) note('ошибка: ' + r.error);
        note('налог: F ' + JSON.stringify(r.F) + ' · факт ' + JSON.stringify(r.fact) + ' · долг ' + JSON.stringify(r.left));
        note('   без 578: F ' + JSON.stringify(r0.F) + ' · факт ' + JSON.stringify(r0.fact));
        note('   пометки: ' + JSON.stringify(r.notes));
        const w = worse(r, r0);
        check(!!w && w.every(x => !x), '6. налог за год в день рождения и взыскание после него: прогноз = факт не хуже, чем без 578', w ? [w, r.notes] : [r.error, r0.error]);
        check(BASE || r.left?.[5] < r.left?.[0], '6. налог: после дня рождения кредитор взыскивает', r.left);
        check(!r.bad?.length && !r.errors.length, '6. налог: без NaN и ошибок', [r.bad, r.errors.slice(0, 3)]);
      }
      {
        const wed6 = () => {
          __adult({ age: 30, cashK: 3 });
          const P = person('Партнер', s.age, 'm', s.country); P.city18 = residenceCity(); P.country = s.country; s.people.push(P); try { enrichPerson(P); } catch (e) {}
          P.role = 'Партнер'; P.alive = true; P.cohabit = true; P.married = false; P.age = s.age; P.privateCash = c().cost; if (P.inner) { P.inner.trust = 80; P.inner.strain = 5; }
          __close();
          const ok = engage359(P, 'player'); __close();
          const W = s.wed359?.eng; if (!W) return { error: 'нет помолвки', ok };
          W.pay = 'month'; W.at = s.clock.ticks + 4; W.price = Math.round(c().cost * 1.5); W.ok = true;
          __bill('basics', c().cost * 3, 0);
          s.cash = c().cost * 3;
          const F0 = forecast27514(6), F = F0.map(f => Math.round(f.cash));
          const fact = [], left = [];
          const R = Math.random; Math.random = seeded269(17);
          try { for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); left.push(Math.round(__left())); } } finally { Math.random = R; }
          return { F, fact, left, chg: W.chg || null, price: W.price, rec: s.log.filter(e => e.title === 'Старые счета · взыскание').length, bad: __bad() };
        };
        const run6 = async (index) => { const { pg, ctx, errors } = await page(browser, { seed: 5787, country: 'ru', flags: ['__wed359On'], index }); const r = await ev(pg, wed6); await ctx.close(); return { ...r, errors }; };
        const r = await run6(INDEX), r0 = await run6(INDEXB);
        if (r.error) note('ошибка: ' + r.error);
        note('свадьба: F ' + JSON.stringify(r.F) + ' · факт ' + JSON.stringify(r.fact) + ' · долг ' + JSON.stringify(r.left) + ' · ' + JSON.stringify(r.chg));
        note('   без 578: F ' + JSON.stringify(r0.F) + ' · факт ' + JSON.stringify(r0.fact));
        const w = worse(r, r0);
        check(!!w && w.every(x => !x), '6. свадьба «в месяц свадьбы» и взыскание в тот же месяц: прогноз = факт не хуже, чем без 578', w || [r.error, r0.error]);
        check(BASE || r.chg && r.chg.v === r.price, '6. кредитор не забирает деньги свадьбы: свадьба оплачена', r.chg);
        check(BASE || r.rec >= 1, '6. свадьба: кредитор взыскал после неё', r.rec);
        check(!r.bad?.length && !r.errors.length, '6. свадьба: без NaN и ошибок', [r.bad, r.errors.slice(0, 3)]);
      }
    }
    // ---------- 7. Счёт в валюте прежней страны ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5788, country: 'de' });
      const r = await ev(pg, () => {
        __adult({ age: 36, cashK: 3 });
        const d = __bill('basics', c().cost * .5, 6);
        const k = fxRate86('tr'); d.country = 'tr'; d.balance = d.balance / k; (d.history32 || []).forEach(h => { h.country = 'tr'; });
        const v0 = Math.round(d.balance * debtRatio(d));
        s.cash = c().cost * 1.8;
        decide578();
        const plan = d.repayment35 && { c578: d.repayment35.c578 != null, units: d.repayment35.remaining };
        const F0 = forecast27514(6), F = F0.map(f => Math.round(f.cash));
        const fact = [], cash0 = s.cash;
        const R = Math.random; Math.random = seeded269(19);
        try { for (let i = 0; i < 6; i++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
        return { F, fact, v0, plan, bal: d.balance, bad: __bad() };
      });
      if (r.error) note('ошибка: ' + r.error);
      note('валюта: ' + JSON.stringify({ v0: r.v0, plan: r.plan, bal: r.bal }) + ' F ' + JSON.stringify(r.F) + ' факт ' + JSON.stringify(r.fact));
      check(BASE || r.plan?.c578 && r.bal < .01, '7. счёт в турецких лирах у героя в Германии: взыскан по курсу, закрыт', r);
      check(same(r), '7. валюта: прогноз = факт', r.F && r.fact ? r.F.map((f, i) => f - r.fact[i]) : r);
      check(!r.bad?.length && !errors.length, '7. валюта: без NaN и ошибок', [r.bad, errors.slice(0, 3)]);
      await ctx.close();
    }
    // ---------- 8. Откат: график c578 выполняет прежняя сборка; продолжение 274 ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5789, index: INDEXB, on: false });
      const r = await ev(pg, () => {
        __adult({ age: 36, cashK: 3 });
        const d = __bill('basics', c().cost * .4, 6), T = s.clock.ticks;
        d.repayment35 = { id: 'plan578-' + d.id + '-' + T, status: 'active', remaining: d.balance, monthly: d.balance, next: T + 1, expectedEnd: T + 1, missed: 0, history: [], c578: T }; d.status32 = 'scheduled';
        const b = Math.round(d.balance * debtRatio(d)), c0 = s.cash;
        __month();
        return { bal: d.balance, st: d.repayment35.status, b, bad: __bad() };
      });
      check(r.bal < .01 && r.st === 'completed', '8. откат: график взыскания прежняя сборка выполняет', r);
      check(!r.bad?.length && !errors.length, '8. откат: без NaN и ошибок', [r.bad, errors.slice(0, 3)]);
      await ctx.close();
    }
    // ---------- 9. Окно «Можно начать закрывать старые счета» 61 — не в тот же месяц, что кредитор ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5790 });
      const r = await ev(pg, () => {
        const out = {}, z = life61();
        const bn = t => (life61().notices || []).filter(q => q.type === 'bills' && q.created === t);
        const rl = () => s.log.filter(e => e.title === 'Можно начать закрывать старые счета').length;
        __adult({ cashK: 8 });
        const rand = Math.random; Math.random = __calm(rand);
        try {
          // а) кредитор взыщет в конце этого хода — окна о тех же счетах нет
          let d = __bill('basics', c().cost * .6, 6); z.nextBills = 0; z.notices = [];
          s.cash = c().cost * 8; let L0 = rl(); __month(); const T = s.clock.ticks;
          out.a = { plan: d.repayment35?.c578 != null, n: bn(T).length, rec: rl() - L0, coll: s.log.filter(e => e.title === 'Старые счета · взыскание').length };
          // б) открытое окно о счетах, кредитор назначил взыскание — окно уходит
          s.debts = s.debts.filter(x => x !== d); d = __bill('basics', c().cost * .6, 6); z.notices = [];
          s.cash = c().cost * 8;
          const q = notice61('bills', 'Можно начать закрывать старые счета', 'Проверка.');
          if (typeof decide578 === 'function') decide578();
          out.b = { plan: d.repayment35?.c578 != null, st: q.status, live: liveNotice61(q) };
          // в) запаса на год нет — кредитор не взыскивает, окно приходит, как раньше
          s.debts = s.debts.filter(x => x !== d); d = __bill('basics', c().cost * .6, 6); z.nextBills = 0; z.notices = [];
          s.job = null; s.cash = c().cost * .7; L0 = rl(); __month(); const T2 = s.clock.ticks;
          out.c = { plan: d.repayment35?.c578 != null, n: bn(T2).length };
        } finally { Math.random = rand; }
        out.bad = __bad(); return out;
      });
      if (r.error) note('ошибка: ' + r.error);
      note(JSON.stringify(r));
      check(BASE || r.a?.plan && r.a.n === 0 && r.a.rec === 0, '9. кредитор взыщет в конце хода — окна «Можно начать закрывать старые счета» в тот же месяц нет', r.a);
      check(BASE || r.b?.plan && r.b.st === 'auto578' && r.b.live === false, '9. открытое окно о счетах уходит, когда кредитор назначил взыскание', r.b);
      check(r.c && !r.c.plan && r.c.n === 1, '9. запаса на год нет — кредитор не трогает, окно приходит, как раньше', r.c);
      check(!r.bad?.length && !errors.length && !r.error, '9. без NaN и ошибок', [r.bad, errors.slice(0, 3)]);
      await ctx.close();
    }
    // Один сценарий — одна страница: { страна, зерно, флаги } и функция; ошибки страницы и NaN проверяются всегда.
    const scene = async (label, o, fn, arg) => {
      const { pg, ctx, errors } = await page(browser, o);
      const r = await ev(pg, fn, arg);
      const bad = await ev(pg, () => __bad());
      const warn = (pg.warnings || []).filter(w => /578|finance3|housing42|invest378|TypeError/.test(w));
      await ctx.close();
      check(!r?.error && !errors.length && !bad.length && !warn.length, label + ': без NaN и ошибок', [r?.error, errors.slice(0, 3), bad, warn.slice(0, 2)]);
      return r || {};
    };
    // ---------- 10. Запас на год — в месяц платежа, а не только в день назначения ----------
    if (want(10)) {
      const r = await scene('10. деньги ушли до платежа', { seed: 5801 }, () => __quiet(() => {
        __adult({ cashK: 3 });
        const d = __bill('basics', c().cost * .8, 6), out = {}; s.cash = c().cost * 3; decide578();
        out.plan = d.repayment35?.c578 != null; const b0 = d.balance;
        s.cash = c().cost * 1.3; /* потратили между назначением и платежом */
        out.F = forecast27514(1).map(f => Math.round(f.cash)); out.a = __mon(); out.F1 = Math.round(s.cash);
        out.paid = b0 - d.balance; out.bal = d.balance; out.missed = d.repayment35.missed; out.late = events344(s.country).filter(e => e.k === 'plan').length;
        s.cash = c().cost * .9; out.b = []; const b1 = d.balance;
        for (let i = 0; i < 5; i++) { __mon(); out.b.push(d.repayment35?.status); s.cash = c().cost * .9; }
        out.same = Math.abs(d.balance - b1) < .01; out.late2 = events344(s.country).filter(e => e.k === 'plan').length;
        s.cash = c().cost * 4; __mon(); __mon(); out.end = d.balance; out.recs = __recs();
        return out;
      }));
      check(r.plan && r.a?.k >= 1 - 1e-9, '10. деньги ушли между назначением и платежом — полный запас на год остаётся', r);
      check(r.paid > 0 && r.bal > 0 && !r.missed && !r.late, '10. взыскана только свободная часть, остаток перенесён без пропуска', r);
      check(r.F && Math.abs(r.F[0] - r.F1) <= 5, '10. прогноз показывает урезанный платёж', [r.F, r.F1]);
      check(r.same && !r.late2 && !r.b?.includes('review'), '10. ниже запаса пять месяцев — ни платежей, ни пропусков, ни «пересмотра»', r);
      check(r.end < .01, '10. деньги появились — остаток взыскан', r.end);
      const zero = await scene('10. денег ниже запаса к платежу', { seed: 5802 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const d = __bill('basics', c().cost * .8, 6); s.cash = c().cost * 3; decide578(); const b0 = d.balance; const st = [];
        for (let i = 0; i < 4; i++) { s.cash = c().cost * .7; __mon(); st.push([d.repayment35?.status, d.repayment35?.missed]); s.cash = c().cost * 3; if (d.repayment35?.status !== 'active') decide578(); }
        return { st, same: Math.abs(d.balance - b0) < .01, late: events344(s.country).filter(e => e.k === 'plan').length };
      }));
      check(zero.same && !zero.late && zero.st?.every(x => x[0] !== 'review' && !x[1]), '10. четыре раза подряд к платежу нет свободных денег — без штрафных пропусков', zero);
      // Обязательные списания того же месяца: без работы; заём другу; кредит банка; ипотека; график суда.
      for (const kind of ['none', 'friend', 'bank', 'mortgage', 'court', 'all']) {
        const q = await scene('10. ' + kind, { seed: 5803 }, kind => __quiet(() => {
          __adult({ cashK: 3 }); s.job = null; const C = c().cost, all = kind === 'all', d = __bill('basics', C * .6, 6);
          if (kind === 'friend' || all) __loan({ v: C * .3 });
          if (kind === 'bank' || all) __bank(C * .05);
          if (kind === 'mortgage' || all) { const x = __bank(C * .06); x.mortgage43 = { propertyId: 'none', interest: 0, interestPaid: 0, principalPaid: 0, owed: 0, lastAccrual: s.clock.ticks, elapsed: 6, history: [], operations: [], status: 'active' }; }
          if (kind === 'court' || all) __court(C * .07);
          s.cash = C * (all ? 1.9 : 1.62); decide578(); const N = all ? 4 : 6, plan = d.repayment35?.remaining || 0, F = forecast27514(N).map(f => Math.round(f.cash)), b0 = d.balance, m = [], fact = [];
          for (let i = 0; i < N; i++) { const before = d.balance, x = __mon(); m.push([+x.k.toFixed(4), Math.round(before - d.balance)]); fact.push(Math.round(s.cash)); }
          return { plan, paid1: m[0][1], m, F, fact, miss: s.debts.reduce((n, d) => n + (d.repayment35?.missed || 0) + (d.type !== 'bill32' ? d.missed : 0), 0), b0 };
        }), kind);
        check(q.m?.every(x => !(x[1] > 0) || x[0] >= 1 - 1e-6), '10. ' + kind + ': в каждый месяц взыскания после всех обязательных платежей — полный запас', q);
        check(BASE || q.m?.some(x => x[1] > 0), '10. ' + kind + ': свободное всё же взыскано', q.m);
        check(!q.miss, '10. ' + kind + ': взыскание не отняло деньги у обязательных платежей', q.miss);
        check(same(q), '10. ' + kind + ': прогноз = факт', q.F && q.fact ? q.F.map((f, i) => f - q.fact[i]) : q);
      }
    }
    // ---------- 11. Старость: взыскание, «Траты из накоплений» и автопополнение 378 — разные деньги ----------
    if (want(11)) {
      const inv = ['__invest378On'];
      for (const [age, pv, debt] of [[67, 40, 1.4], [67, 400, 3], [88, 40, 1.4], [88, 900, 6], [88, 0, 1.4]]) {
        const lab = '11. ' + age + ' лет, вложения ' + pv + ' корзин';
        const r = await scene(lab, { seed: 5811, flags: inv }, ([age, pv, debt]) => __quiet(() => {
          __adult({ age, cashK: 3 }); s.job = null; const C = c().cost, T = s.clock.ticks;
          if (pv) { const z = st378(); z.h['fund|' + s.country] = { k: 'fund', cc: s.country, u: C * pv / price378('fund', s.country, T), b: C * pv }; }
          const d = __bill('basics', C * debt, 6); s.cash = C * (debt + 1.1); decide578();
          const F = forecast27514(6).map(f => Math.round(f.cash)), m = [], fact = [], u0 = pv ? rd378().h['fund|' + s.country].u : 0;
          for (let i = 0; i < 6; i++) { const b = d.balance, sold = rd378()?.sold || 0, dd = rd378()?.dd || 0, x = __mon(); m.push({ k: +x.k.toFixed(4), paid: Math.round(b - d.balance), dd: Math.round((rd378()?.dd || 0) - dd), sold: Math.round((rd378()?.sold || 0) - sold) }); fact.push(Math.round(s.cash)); }
          return { m, F, fact, left: d.balance, dead: s.dead };
        }), [age, pv, debt]);
        check(BASE || r.m?.some(x => x.paid > 0), lab + ': кредитор взыскал', r.m);
        check(r.m?.every(x => x.k > 0), lab + ': баланс не отрицательный', r.m);
        check(r.m?.every(x => !(x.paid > 0) || x.k >= 1 - 1e-6), lab + ': после взыскания и трат из накоплений — полный запас', r.m);
        check(same(r), lab + ': прогноз = факт', r.F && r.fact ? [r.F, r.fact] : r);
      }
      const r = await scene('11. автопополнение', { seed: 5812, flags: inv }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * 1.4, 6); s.cash = C * 2.5; decide578(); setAuto378('fund', C); s.cash = C * 2.5; rd378().auto.t0 = s.clock.ticks - 1;
        const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [], m = [];
        for (let i = 0; i < 6; i++) { const b = d.balance, put = rd378().put || 0, x = __mon(); m.push({ k: +x.k.toFixed(4), paid: Math.round(b - d.balance), put: Math.round((rd378().put || 0) - put) }); fact.push(Math.round(s.cash)); }
        return { m, F, fact };
      }));
      check(r.m?.every(x => !(x.paid > 0) || x.k >= 1 - 1e-6), '11. автопополнение вложений не тратит деньги, уже отданные кредитору', r.m);
      check(same(r), '11. автопополнение: прогноз = факт', [r.F, r.fact]);
      const h = await scene('11. выход на пенсию', { seed: 5813, flags: inv }, () => __quiet(() => {
        __adult({ age: 66, salary: 5, cashK: 3 }); const C = c().cost, d = __bill('basics', C * 2, 0); s.birthMonth = (s.clock.month + 2) % 12; s.cash = C * 2.2;
        for (let i = 0; i < 2; i++) __mon(); s.job = null; s.cash = C * 2.2; const m = [];
        for (let i = 0; i < 8; i++) { const b = d.balance, x = __mon(); m.push({ age: s.age, k: +x.k.toFixed(4), paid: Math.round(b - d.balance), life: Math.round(s.lifestyle282?.paid || 0) }); }
        return { m };
      }));
      check(h.m?.every(x => !(x.paid > 0) || x.k >= 1 - 1e-6), '11. привычные траты после выхода на пенсию не съедают запас в месяц взыскания', h.m);
    }
    // ---------- 12. Отмена графика взыскания и повторные записи ----------
    if (want(12)) {
      const r = await scene('12. отмена', { seed: 5821 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * .5, 6); s.cash = C * 4; const L0 = s.log.length;
        for (let i = 0; i < 6; i++) { decide578(); stopBillPlan35(d.id); __mon(); s.cash = c().cost * 4; }
        return { bal: d.balance, recs: __recs(), prev: (d.previousPlans35 || []).length };
      }));
      check(r.bal < .01, '12. «Прекратить автоплатежи» каждый месяц не спасает от взыскания', r);
      check(BASE || r.recs === 1, '12. одна запись о взыскании, а не каждый месяц', r.recs);
      const o = await scene('12. обычный график', { seed: 5822 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const d = __bill('basics', c().cost * .5, 1), T = s.clock.ticks;
        d.negotiation35 = { id: 'q1', kind: 'installments', created: T, retryAt: T + 6, expires: T + 2, chance: 1, roll: 0, status: 'offered', monthly: d.balance / 12, covered: d.balance }; d.negotiations35 = [d.negotiation35];
        acceptBillTerms35(d.id, 'q1'); const a = d.repayment35?.status; __mon(); const b = d.repayment35.remaining; stopBillPlan35(d.id); return { a, b, c: d.repayment35.status, bal: d.balance };
      }));
      check(o.a === 'active' && o.c === 'cancelled' && o.b > 0, '12. свой график по-прежнему можно прекратить', o);
      const p = await scene('12. частями', { seed: 5823 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * 3, 6); s.cash = C * 1.4; const paid = [];
        for (let i = 0; i < 10; i++) { const b = d.balance; __mon(); paid.push(b - d.balance > 1); s.cash = c().cost * 1.2; }
        return { n: paid.filter(Boolean).length, recs: __recs(), prev: (d.previousPlans35 || []).length };
      }));
      check(BASE || p.n >= 5 && p.recs === 1 && p.prev === 0, '12. взыскание частями: одна запись на долг в год, прежние договорённости не растут', p);
    }
    // ---------- 13. Аренда: взыскание не соглашение и не продлевает срок выселения ----------
    if (want(13)) {
      for (const miss of [2, 3]) {
        const r = await scene('13. просрочка ' + miss + ' мес.', { seed: 5830 + miss }, miss => {
          const run = with578 => { /* свой договор: просрочка miss месяцев, потом аренда платится */
            const L = ensureLease40(), T = s.clock.ticks, C = c().cost; s.debts = s.debts.filter(d => d.type !== 'bill32');
            const d = __bill('rent', C * 3, 4); d.creditor32 = L.creditor; const f = housingState42();
            f.leases[L.id] = { lease: L.id, misses: miss, lastTick: T, status: miss >= 3 ? 'notice' : 'warning', deadline: miss >= 3 ? T + 5 : null, history: [] };
            const a = f.leases[L.id], st = [];
            for (let i = 0; i < 7 && s.housing.mode === 'rent'; i++) { s.cash = C * 1.25; if (with578) decide578(); rentStatus42(); __close(); /* игрок смотрит договор в покое */ __mon(); st.push([a.status, a.deadline == null ? null : a.deadline - T]); }
            return { st, bal: d.balance, b0: C * 3, mode: s.housing.mode, ended: a.ended == null ? null : a.ended - T };
          };
          return __quiet(() => { __adult({ cashK: 3 }); return run(true); });
        }, miss);
        note('13. ' + miss + ' мес.: ' + JSON.stringify(r));
        if (miss === 2) check(r.st?.every(x => x[0] === 'warning'), '13. 2 месяца: взыскание частями не превращает предупреждение в «срок» или «соглашение»', r.st);
        else check(r.ended === 5 && r.st?.every(x => x[0] !== 'agreement' && (x[1] == null || x[1] === 5)), '13. 3 месяца: срок выселения не продлевается взысканием', r);
        check(BASE || r.bal < r.b0, '13. ' + miss + ' мес.: долг при этом взыскивают', r);
      }
      const a = await scene('13. обычное соглашение', { seed: 5835 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const L = ensureLease40(), T = s.clock.ticks, d = __bill('rent', c().cost * .5, 4); d.creditor32 = L.creditor;
        housingState42().leases[L.id] = { lease: L.id, misses: 3, lastTick: T, status: 'notice', deadline: T + 2, history: [] };
        d.repayment35 = { id: 'own', status: 'active', remaining: d.balance, monthly: d.balance / 12, next: T + 1, expectedEnd: T + 12, missed: 0, history: [] };
        const st = []; for (let i = 0; i < 4; i++) { s.cash = c().cost * 3; __mon(); st.push(housingState42().leases[L.id].status); } return { st, mode: s.housing.mode };
      }));
      check(a.st?.every(x => x === 'agreement') && a.mode === 'rent', '13. обычный график по аренде защищает договор, как раньше', a);
      const full = await scene('13. аренда взыскана целиком', { seed: 5836 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const L = ensureLease40(), T = s.clock.ticks, d = __bill('rent', c().cost * .5, 4); d.creditor32 = L.creditor;
        housingState42().leases[L.id] = { lease: L.id, misses: 3, lastTick: T, status: 'notice', deadline: T + 1, history: [] };
        s.cash = c().cost * 3; decide578(); __mon(); return { st: housingState42().leases[L.id].status, mode: s.housing.mode, bal: d.balance };
      }));
      check(BASE || full.bal < .01 && full.st === 'current' && full.mode === 'rent', '13. долг за аренду взыскан целиком в последний месяц срока — договор жив', full);
    }
    // ---------- 14. Предложение кредитора, ручные лимиты, повтор решения, предупреждение 61 ----------
    if (want(14)) {
      const r = await scene('14. решения', { seed: 5841 }, () => __quiet(() => {
        const out = {}; __adult({ cashK: 3 }); const C = c().cost, T = s.clock.ticks; let d = __bill('basics', C * .5, 6); s.cash = C * 4;
        const offer = x => { x.negotiation35 = { id: 'q' + s.clock.ticks, kind: 'installments', created: s.clock.ticks, retryAt: s.clock.ticks + 6, expires: s.clock.ticks + 2, chance: 1, roll: 0, status: 'offered', monthly: x.balance / 12, covered: x.balance }; x.negotiations35 = [x.negotiation35]; };
        offer(d); out.F = forecast27514(6).map(f => Math.round(f.cash)); out.fact = []; const st = [];
        for (let i = 0; i < 6; i++) { __mon(); out.fact.push(Math.round(s.cash)); st.push([d.repayment35?.c578 != null, Math.round(d.balance)]); } out.offer = st;
        s.debts = s.debts.filter(x => x !== d); d = __bill('basics', C * .5, 6); offer(d); __mon(); acceptBillTerms35(d.id, d.negotiation35.id); out.acc = [d.repayment35?.status, d.repayment35?.c578 != null];
        // лимиты включены после назначения
        s.debts = s.debts.filter(x => x !== d); d = __bill('basics', C * .5, 6); s.cash = C * 4; decide578(); const b0 = d.balance;
        finance40().manual = { country: s.country, limits: { rent: 1e12, food: 1e12, basics: 1e12, pets: 1e12, debts: C * .1, education: 1e12 } }; finance40().strategy = 'manual';
        const F2 = Math.round(forecast27514(1)[0].cash); __mon(); out.man = { paid: +((b0 - d.balance) / C).toFixed(4), miss: d.repayment35?.missed, st: d.repayment35?.status, F: F2, fact: Math.round(s.cash) };
        const b1 = d.balance; for (let i = 0; i < 4; i++) __mon(); out.man.later = b1 - d.balance; out.man.late = events344(s.country).filter(e => e.k === 'plan').length; finance40().strategy = 'essentials';
        return out;
      }));
      check(r.offer && !r.offer[0][0] && !r.offer[1][0] && (BASE || r.offer.at(-1)[1] === 0), '14. пока предложение кредитора открыто — не взыскивают; истекло — взыскивают', r.offer);
      check(same(r), '14. открытое предложение: прогноз = факт', [r.F, r.fact]);
      check(r.acc?.[0] === 'active' && !r.acc[1], '14. открытое предложение можно принять', r.acc);
      check(r.man && Math.abs(r.man.paid - .5) < .001 && !r.man.miss && !r.man.late && r.man.st === 'completed' && Math.abs(r.man.later) < .01, '14. лимит, включённый после назначения, взыскание не урезает: долг взыскан целиком, один раз, без пропусков', r.man);
      check(r.man && Math.abs(r.man.F - r.man.fact) <= 5, '14. лимит после назначения: прогноз = факт', r.man);
      const q = await scene('14. повтор', { seed: 5842 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * .5, 6); s.cash = C * 4; const T = s.clock.ticks;
        s.dead = false; s.pending = [{ type: 'housingNotice42', stage: 'ended', lease42: 'x', storyId: 'x', message: 'x' }]; advanceMonth(); const a = [s.clock.ticks - T, d.repayment35 || null]; s.pending = []; if ($('#modal').open) closeModal();
        $('#modal').showModal(); advanceMonth(); const b = [s.clock.ticks - T, d.repayment35 || null]; $('#modal').close();
        __mon(); const n = __recs(), id = d.repayment35?.id; decide578(); decide578(); return { a, b, again: __recs() - n, id: id === d.repayment35?.id };
      }));
      check(q.a && q.a[0] === 0 && !q.a[1] && q.b[0] === 0 && !q.b[1], '14. месяц не сменился (окно, очередь) — кредитор ничего не решает', q);
      check(q.again === 0 && q.id, '14. повторный вызов в тот же месяц ничего не меняет', q);
      for (const [lab, k, once] of [['денег с запасом', 3, 0], ['деньги обещаны свадьбе', 1.3, 1]]) {
        const w = await scene('14. предупреждение, ' + lab, { seed: 5843, flags: ['__wed359On'] }, ([k, once]) => __quiet(() => {
          __adult({ cashK: 3 }); s.job = null; const z = life61(); const d = __bill('basics', c().cost * .5, 6); z.nextBills = 0; z.notices = [];
          if (once) { const o = window.due359; window.due359 = () => c().cost * 5; }
          s.cash = c().cost * k; __mon(); const T = s.clock.ticks;
          return { plan: d.repayment35?.c578 != null, n: z.notices.filter(q => q.type === 'bills' && q.created === T).length };
        }), [k, once]);
        check(BASE || w.plan === !once && w.n === (once ? 1 : 0), '14. предупреждение 61 приходит ровно тогда, когда кредитор не взыщет (' + lab + ')', w);
      }
    }
    // ---------- 15. Старые сохранения, дробные остатки, испорченные курс и стоимость жизни ----------
    if (want(15)) {
      const r = await scene('15. старый счёт', { seed: 5851 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = { id: 'old', type: 'bill32', billKind32: 'basics', creditor32: 'Старый счёт', country: s.country, balance: C * .3, principal: C * .3, paid: 0, missed: 0, rate: 0 };
        s.debts.push(d); s.cash = C * 3; const T = s.clock.ticks; __mon(); __mon(); return { bal: d.balance, dt: s.clock.ticks - T, late: (window.__month381?.err || []).length, k: s.cash / C };
      }));
      check(BASE || r.bal < .01 && r.dt === 2 && !r.late, '15. счёт без started и history32: взыскан, месяц не ломается', r);
      const f = await scene('15. дробный остаток', { seed: 5852 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, a = __bill('basics', .3, 6), b = __bill('rent', C * .2 + .37, 6); s.cash = C * 3; __mon(); __mon(); return { a: a.balance, b: b.balance };
      }));
      check(BASE || f.a < .01 && f.b < .01, '15. остаток меньше половины единицы валюты тоже закрывается', f);
      for (const what of ['rate', 'cost0', 'costNaN']) {
        const q = await scene('15. ' + what, { seed: 5853, country: 'de' }, what => {
          __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * .3, 6); s.cash = C * 3; let plan, line;
          if (what === 'rate') { d.country = 'tr'; const o = fxRate86; fxRate86 = (a, b) => a === 'tr' ? NaN : o(a, b); plan = decide578(); fxRate86 = o; }
          else { const o = countries[s.country].cost; countries[s.country].cost = what === 'cost0' ? 0 : NaN; if (c().cost > 0) return { error: 'стоимость не испорчена' }; try { plan = decide578(); } finally { countries[s.country].cost = o; } }
          return { plan: plan || null, c578: d.repayment35 || null };
        }, what);
        check(!q.plan && !q.c578, '15. ' + what + ': с испорченными данными кредитор не взыскивает', q);
      }
    }
    // ---------- 16. Настоящие сохранение и загрузка между назначением и платежом ----------
    if (want(16)) {
      const A = await page(browser, { seed: 5861, realSave: true });
      const a = await ev(A.pg, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * .8, 6); s.cash = C * 3; decide578(); s.cash = C * 1.3; s.pending = [];
        const ok = save(); if (typeof flushSave264 === 'function') flushSave264();
        const id = s.saveId, raw = localStorage.getItem('life-character-' + id), snap = { bal: d.balance, plan: JSON.parse(JSON.stringify(d.repayment35)), T: s.clock.ticks, cash: s.cash };
        const F = Math.round(forecast27514(1)[0].cash), x = __mon(); return { ok, id, raw, snap, F, cash: s.cash, k: x.k, bal: d.balance, st: d.repayment35.status, recs: __recs() };
      }));
      await A.ctx.close();
      const B = await page(browser, { seed: 5862, realSave: true });
      const b = await ev(B.pg, ([id, raw]) => __quiet(() => {
        localStorage.setItem('life-character-' + id, raw); loadCharacter(id); if ($('#modal').open) closeModal(); s.pending = [];
        const d = s.debts.find(x => x.repayment35?.c578 != null), snap = { bal: d?.balance, plan: JSON.parse(JSON.stringify(d?.repayment35 || null)), T: s.clock.ticks, cash: s.cash };
        const F = Math.round(forecast27514(1)[0].cash), x = __mon(); return { same: s.saveId === id, snap, F, cash: s.cash, k: x.k, bal: d.balance, st: d.repayment35.status, recs: __recs() };
      }), [a.id, a.raw]);
      await B.ctx.close(); const size = a.raw?.length; delete a.raw;
      note('16. ' + JSON.stringify({ a, b }));
      check(a.ok && size > 1000 && b.same && b.snap && b.snap.T === a.snap.T && Math.abs(b.snap.bal - a.snap.bal) < .01 && JSON.stringify(b.snap.plan) === JSON.stringify(a.snap.plan), '16. график взыскания переживает сохранение и загрузку', [a.error, b.error, b.snap, a.snap]);
      check(b.k >= 1 - 1e-6 && Math.abs(b.bal - a.bal) < 1 && b.st === a.st, '16. после загрузки платёж тот же, запас полный', [a, b]);
      check(Math.abs(b.F - b.cash) <= 5, '16. после загрузки прогноз = факт', [b.F, b.cash]);
      check(!A.errors.length && !B.errors.length, '16. без ошибок', [A.errors, B.errors]);
    }
    // ---------- 17. Кредитная история и прежние графики ----------
    if (want(17)) {
      const r = await scene('17. кредитная история', { seed: 5871 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __court(C * .05), T = s.clock.ticks; d.started = T - 20; d.history32[0].tick = T - 20;
        d.repayment35.status = 'review'; d.repayment35.missed = 3; d.repayment35.history = [6, 5, 4].map(i => ({ key: 'k' + i, tick: T - i, due: 10, paid: 0, country: s.country }));
        const n0 = events344(s.country).filter(e => e.k === 'plan').length; s.cash = C * 4; decide578(); const n1 = events344(s.country).filter(e => e.k === 'plan').length, q = overdueNow344(s.country);
        const x = mortgageQuote43 ? s.debts.some(d => d.repayment35?.c578 != null) : 0; __mon(); return { n0, n1, n2: events344(s.country).filter(e => e.k === 'plan').length, x, bal: d.balance, prev: (d.previousPlans35 || []).length };
      }));
      check(r.n0 === 3 && r.n1 === 3 && r.n2 === 3, '17. взыскание не стирает прежние пропуски из кредитной истории', r);
      check(BASE || r.prev === 1 && r.bal < .01, '17. прежний график хранится один раз', r);
    }
    // ---------- 18. Известный налог дня рождения — до взыскания ----------
    if (want(18)) {
      const r = await scene('18. налог', { seed: 5881 }, () => __quiet(() => {
        __adult({ age: 40, cashK: 3 }); const C = c().cost, d = __bill('basics', C * 1.2, 6); s.birthMonth = (s.clock.month + 1) % 12; const t = tax266(); t.arrears = C * .4; t.arrP97 = 1; s.cash = C * 2.3; decide578();
        const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [], m = []; for (let i = 0; i < 6; i++) { const b = d.balance, x = __mon(); m.push([+x.k.toFixed(4), Math.round(b - d.balance)]); fact.push(Math.round(s.cash)); }
        return { F, fact, m, arr: tax266().arrears, plan: tax266().plan97 || null };
      }));
      check(r.arr === 0 && !r.plan, '18. кредитор не забирает деньги известного налога: налог уплачен целиком', r);
      check(r.m?.[0]?.[0] >= 1 - 1e-6, '18. после взыскания и налога — запас на год', r.m);
      check(same(r), '18. прогноз = факт', [r.F, r.fact]);
    }
    // ---------- 19. Будущая сборка 577 «Богатая старость» рядом с 578 (после слияния — файлы этой сборки) ----------
    if (want(19)) {
      let files = null;
      const merged = /src="fixes577\.js/.test(INDEX), dir = process.env.F577 || (merged ? ROOT : null); /* после слияния 577 — файлы этой сборки */
      const INDEXN = INDEX.replace(/<script src="fixes577(-data)?\.js[^"]*"><\/script>/g, ''); /* без тегов 577: подключаются ниже, в обоих порядках */
      if (dir) files = ['fixes577-data.js', 'fixes577.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8'));
      else try { const sh = f => require('child_process').execFileSync('git', ['show', 'origin/claude/build-577-review:' + f], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); files = ['fixes577-data.js', 'fixes577.js'].map(sh); } catch (e) { note('19. ветки 577 нет — раздел пропущен'); }
      if (files) for (const before of [true, false]) for (const age of [40, 88]) {
        const at = before ? '<script src="fixes578-data.js' : '<script src="fixes27590-data.js', i = INDEXN.indexOf(at);
        const ix = i < 0 ? INDEXN : INDEXN.slice(0, i) + files.map(x => '<script>' + x + '</script>').join('') + INDEXN.slice(i);
        const lab = '19. 577 ' + (before ? 'до' : 'после') + ' 578, ' + age + ' лет';
        const r = await scene(lab, { seed: 5891, flags: ['__invest378On', '__fix577On'], index: ix }, age => __quiet(() => {
          __adult({ age, cashK: 3 }); if (age > 66) s.job = null; const C = c().cost, d = __bill('basics', C * 30, 6); s.cash = C * 31.2; const z = st378(); z.h['fund|' + s.country] = { k: 'fund', cc: s.country, u: C * 60 / price378('fund', s.country, s.clock.ticks), b: C * 60 }; decide578();
          const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [], m = []; for (let i = 0; i < 6; i++) { const b = d.balance, x = __mon(); m.push([+x.k.toFixed(4), Math.round(b - d.balance)]); fact.push(Math.round(s.cash)); }
          return { on: typeof plan577 === 'function', F, fact, m, tot: s.fix577?.tot || 0 };
        }), age);
        check(r.on && r.m?.every(x => x[0] > 0 && (!(x[1] > 0) || x[0] >= 1 - 1e-6)), lab + ': запас полный, минуса нет', r);
        check(same(r), lab + ': прогноз = факт', [r.F, r.fact]);
        // Решения 27.12 при 577: взыскание частями, ручные лимиты, автопополнение (в 40) или траты из накоплений (в 88).
        const q = await scene(lab + ', частями', { seed: 5892, flags: ['__invest378On', '__fix577On'], index: ix }, age => __quiet(() => {
          __adult({ age, cashK: 3 }); if (age > 66) s.job = null; const C = c().cost, z = st378(); z.h['fund|' + s.country] = { k: 'fund', cc: s.country, u: C * 60 / price378('fund', s.country, s.clock.ticks), b: C * 60 };
          const d = __bill('basics', C * 1.2, 6), f = finance40(); f.strategy = 'manual'; f.manual = { country: s.country, limits: { rent: 1e12, food: 1e12, basics: 1e12, pets: 1e12, debts: 0, education: 1e12 } };
          if (age < 67) { setAuto378('fund', Math.round(C * .04)); z.auto.t0 = s.clock.ticks - 1; } s.cash = C * 1.6; decide578();
          const F = forecast27514(8).map(f => Math.round(f.cash)), fact = [], m = []; for (let i = 0; i < 8; i++) { const b = d.balance, p = z.put || 0, dd = z.dd || 0, x = __mon(); m.push([+x.k.toFixed(4), Math.round(b - d.balance), Math.round((z.put || 0) - p), Math.round((z.dd || 0) - dd), Math.round(b)]); fact.push(Math.round(s.cash)); }
          return { F, fact, m };
        }), age);
        check(q.m?.some(x => x[1] > 0) && q.m.every(x => x[0] > 0 && (!(x[1] > 0) || x[0] >= 1 - 1e-6) && (!(x[4] > 0) || x[2] === 0)), lab + ', частями: запас полный, минуса нет, автопополнение на паузе', q.m);
        check(age < 67 || q.m?.filter(x => x[3] > 0).length >= 6, lab + ', частями: траты из накоплений идут', q.m);
        check(same(q), lab + ', частями: прогноз = факт', [q.F, q.fact]);
      }
    }
    // ---------- 20. Автопополнение 378 на паузе при старом долге (решение 1) ----------
    const INV = ['__invest378On'];
    if (want(20)) {
      const run = (cash, debt, n) => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = debt ? __bill('basics', C * debt, 6) : null; s.cash = C * cash; setAuto378('bond', Math.round(C * .04)); rd378().auto.t0 = s.clock.ticks - 1; decide578();
        const a0 = JSON.stringify([rd378().auto.k, rd378().auto.amt, rd378().auto.cc]), F = forecast27514(n).map(f => Math.round(f.cash)), fact = [], m = [];
        for (let i = 0; i < n; i++) { const b = d?.balance || 0, p = rd378().put || 0, x = __mon(); m.push({ k: +x.k.toFixed(3), b: Math.round(b), paid: Math.round(b - (d?.balance || 0)), put: Math.round((rd378().put || 0) - p) }); fact.push(Math.round(s.cash)); }
        return { F, fact, m, amt: Math.round(C * .04), same: a0 === JSON.stringify([rd378().auto.k, rd378().auto.amt, rd378().auto.cc]), row: rowsInvest378().find(r => r.label === T378.rowAuto)?.value, rec: s.log.filter(e => e.title === T578.rec).map(e => e.text) };
      });
      const go = (lab, seed, a, o = {}) => scene('20. ' + lab, { seed, flags: INV, ...o }, new Function('a', 'const run = ' + run + '; return run(...a);'), a);
      const r = await go('долг гасится частями', 5901, [1.4, 1, 12]);
      check(r.m?.some(x => x.paid > 0) && r.m.every(x => !(x.b > 0) || x.put === 0), '20. пока старый долг не закрыт, автопополнения нет', r.m);
      check(same(r), '20. пауза: прогноз = факт на 12 месяцев', [r.F, r.fact]);
      check(r.rec?.[0]?.includes('на паузе'), '20. запись о взыскании говорит о паузе', r.rec);
      const q = await go('долг закрыт', 5902, [3, .6, 6]), at = q.m?.findIndex(x => x.b > 0 && x.b === x.paid);
      check(at >= 0 && q.m.slice(0, at + 1).every(x => x.put === 0) && q.m.slice(at + 1).length > 2 && q.m.slice(at + 1).every(x => x.put === q.amt) && q.same, '20. долг закрыт — со следующего месяца пополнение идёт само, сумма и вид прежние', q);
      check(same(q), '20. возобновление: прогноз = факт', [q.F, q.fact]);
      check(q.row && !q.row.includes('на паузе'), '20. после погашения строка «Автопополнение» обычная', q.row);
      const p = await go('денег меньше запаса на год', 5903, [.8, 1, 6]);
      check(p.m?.every(x => x.put === 0) && p.row?.includes('на паузе'), '20. от 6 до 12 месяцев расходов на счёте: деньги не уходят во вложения мимо взыскания, окно объясняет паузу', p);
      check(same(p), '20. меньше запаса: прогноз = факт', [p.F, p.fact]);
      const z = await go('без долга', 5904, [.8, 0, 6]);
      check(z.m?.every(x => x.put === z.amt), '20. без старого долга автопополнение как раньше', z);
      // Не старые просрочки: кредит, ипотека, заём, исправный график, свежий счёт, открытое предложение — пополнение идёт.
      for (const kind of ['bank', 'mortgage', 'loan', 'plan', 'court', 'fresh', 'offer']) {
        const o = await scene('20. ' + kind, { seed: 5905, flags: INV }, kind => __quiet(() => {
          __adult({ cashK: 3 }); const C = c().cost, T = s.clock.ticks; setAuto378('fund', Math.round(C * .04)); rd378().auto.t0 = T - 1;
          if (kind === 'bank') __bank(C * .03);
          if (kind === 'mortgage') __bank(C * .03).mortgage43 = { propertyId: 'none', interest: 0, interestPaid: 0, principalPaid: 0, owed: 0, lastAccrual: T, elapsed: 6, history: [], operations: [], status: 'active' };
          if (kind === 'loan') __loan({ v: C * .2, at: 5 });
          if (kind === 'court') __court(C * .03);
          if (kind === 'plan') { const d = __bill('basics', C * .5, 6); d.repayment35 = { id: 'own', status: 'active', remaining: d.balance, monthly: d.balance / 12, next: T + 1, expectedEnd: T + 12, missed: 0, history: [] }; }
          if (kind === 'fresh') __bill('basics', C * .3, 0);
          if (kind === 'offer') { const d = __bill('basics', C * .3, 6); d.negotiation35 = { id: 'q', kind: 'installments', created: T, retryAt: T + 6, expires: T + 2, chance: 1, roll: 0, status: 'offered', monthly: d.balance / 12, covered: d.balance }; d.negotiations35 = [d.negotiation35]; }
          s.cash = C * 3; const g = guard578(), p0 = rd378().put || 0; __mon(); return { put: (rd378().put || 0) - p0 > 1, g, pause: at27514(1, pause578), kind };
        }), kind);
        check(o.put && (kind === 'fresh' || !o.g), '20. ' + kind + ': не старая просрочка — ограничений нет', o);
      }
    }
    // ---------- 21. «Вложить всё» оставляет старый долг и запас на год (решение 2) ----------
    if (want(21)) {
      const press = async (lab, seed, a) => scene('21. ' + lab, { seed, flags: INV }, ([cash, debt, loan, job]) => __quiet(() => {
        __adult({ cashK: 3 }); if (!job) s.job = null; const C = c().cost, d = debt ? __bill('basics', C * debt, 6) : null; if (loan) __bank(C * .03);
        s.cash = C * cash; const S = show; let opts = []; show = (t, x, o) => { opts = o || []; };
        try { investMenu378(); const o = opts.find(q => q.label.startsWith('Вложить всё')), out = { hint: o.hint, why: o.why, dis: !!o.disabled, fixed: opts.filter(q => q.label.startsWith('Вложить ·')).map(q => !q.disabled), auto: opts.find(q => q.label.startsWith('Автопополнение'))?.hint };
          if (!o.disabled) o.fn(); out.left = s.cash / C; show = S; const m = [], F = forecast27514(6).map(f => Math.round(f.cash)), fact = [];
          for (let i = 0; i < 6; i++) { const b = d?.balance || 0, x = __mon(); m.push([+x.k.toFixed(4), Math.round(b - (d?.balance || 0))]); fact.push(Math.round(s.cash)); }
          return { ...out, m, F, fact, bal: d?.balance || 0 };
        } finally { show = S; }
      }), a);
      for (const [lab, a] of [['с работой', [5, .8, 0, 1]], ['без работы', [5, .8, 0, 0]], ['с кредитом', [5, .8, 1, 0]]]) {
        const r = await press(lab, 5911, a);
        check(!r.dis && r.left >= 1.8 - 1e-6 && r.left < 2.5, '21. ' + lab + ': на счёте остаются долг и запас на год, лишнее вложено', r);
        check(r.bal < .01 && r.m?.every(x => !(x[1] > 0) || x[0] >= 1 - 1e-6), '21. ' + lab + ': долг потом взыскан целиком, запас полный', r.m);
        check(/старые счета/.test(r.hint) && /запас на год/.test(r.hint), '21. ' + lab + ': подсказка объясняет ограничение', r.hint);
        check(same(r), '21. ' + lab + ': прогноз = факт', [r.F, r.fact]);
      }
      const w = await press('денег мало', 5912, [1.5, .8, 0, 1]);
      check(w.dis && /старые счета/.test(w.why) && Math.abs(w.left - 1.5) < 1e-9 && w.fixed.some(Boolean), '21. сверх долга и запаса ничего нет — кнопка закрыта с причиной, свои суммы доступны', w);
      check(/старые счета/.test(w.auto || ''), '21. новое автопополнение: подсказка, что начнётся после погашения', w.auto);
      const n = await press('без долга', 5913, [3, 0, 1, 1]);
      check(!n.dis && Math.abs(n.left - .5) < .001 && !/счета/.test(n.hint + n.auto), '21. без старого долга (есть кредит) — запас 6 месяцев, как раньше', n);
    }
    // ---------- 22. Пенсионные траты идут после резерва под долг (решение 3) ----------
    if (want(22)) {
      for (const [age, pv, cash, debt] of [[67, 200, 1, 2], [67, 200, 1.6, 2], [70, 60, 1.3, 1], [88, 300, 1, 3], [88, 300, 2, 3], [88, 300, .2, 1], [75, 75, 8.3, 7.9]]) {
        const lab = '22. ' + age + ' лет, счёт ' + cash + ', долг ' + debt;
        const r = await scene(lab, { seed: 5921, flags: INV }, ([age, pv, cash, debt]) => __quiet(() => {
          __adult({ age, cashK: 3 }); s.job = null; const C = c().cost, z = st378(); z.h['fund|' + s.country] = { k: 'fund', cc: s.country, u: C * pv / price378('fund', s.country, s.clock.ticks), b: C * pv };
          const d = __bill('basics', C * debt, 6); s.cash = C * cash; decide578();
          const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], m = [];
          for (let i = 0; i < 12; i++) { const b = d.balance, dd = z.dd || 0, sold = z.sold || 0, p = at27514(1, spendPlan378), x = __mon(); m.push({ k: +x.k.toFixed(4), paid: Math.round(b - d.balance), dd: Math.round((z.dd || 0) - dd), sold: Math.round((z.sold || 0) - sold), over: Math.round((z.sold || 0) - sold - p.fill - ((z.dd || 0) - dd)) }); fact.push(Math.round(s.cash)); }
          return { F, fact, m, dead: s.dead };
        }), [age, pv, cash, debt]);
        check(r.m?.length === 12 && r.m.every(x => x.k > 0), lab + ': баланс не отрицательный', r.m);
        check(r.m?.every(x => x.dd > 0), lab + ': траты из накоплений продолжаются', r.m);
        check(r.m?.every(x => !(x.paid > 0) || x.k >= 1 - 1e-6), lab + ': в месяц взыскания запас полный', r.m);
        check(r.m?.every(x => x.over <= 1), lab + ': вложения ради взыскания не продаются', r.m);
        check(same(r), lab + ': прогноз = факт на 12 месяцев', [r.F, r.fact]);
      }
    }
    // ---------- 23. Ручные лимиты: взыскание идёт, свои траты — под контролем (решение 4) ----------
    if (want(23)) {
      for (const lim of [0, .02]) {
        const r = await scene('23. лимит долгов ' + lim, { seed: 5931 }, lim => __quiet(() => {
          __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * .5, 6), k = __court(C * .05), f = finance40(); f.strategy = 'manual'; f.manual = { country: s.country, limits: { rent: 1e12, food: 1, basics: 1e12, pets: 1e12, debts: C * lim, education: 0 } };
          s.cash = C * 4; decide578(); const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [], m = [];
          for (let i = 0; i < 6; i++) { const a = d.balance, b = k.balance, x = __mon(), P = finance40().period; m.push({ k: +x.k.toFixed(3), c: +((a - d.balance) / C).toFixed(3), own: +((b - k.balance) / C).toFixed(4), food: Math.round(P?.rows.find(r => r.kind === 'food')?.paid ?? -1) }); fact.push(Math.round(s.cash)); }
          return { F, fact, m, bal: d.balance, lim: JSON.stringify(finance40().manual.limits) === JSON.stringify({ rent: 1e12, food: 1, basics: 1e12, pets: 1e12, debts: C * lim, education: 0 }), st: finance40().strategy, rec: s.log.filter(e => e.title === T578.rec).map(e => e.text) };
        }), lim);
        check(r.bal < .01 && r.m?.[0].c === .5, '23. лимит «Платежи по долгам» ' + lim + ': старый долг взыскан целиком', r);
        check(r.m?.slice(0, 3).every(x => Math.abs(x.own - lim) < 1e-3), '23. ' + lim + ': свой график платится по лимиту, взыскание лимит не тратит', r.m);
        check(r.m?.every(x => x.food >= 0 && x.food <= 1) && r.lim && r.st === 'manual', '23. ' + lim + ': лимиты игрока на остальное прежние', r);
        check(r.rec?.filter(t => /Бытовые/.test(t)).length === 1 && r.rec.every(t => /Ручные лимиты/.test(t)), '23. ' + lim + ': запись объясняет, что лимиты взыскание не останавливают', r.rec);
        check(same(r), '23. ' + lim + ': лимиты ниже счёта, свой график срывается и его взыскивают — прогноз = факт', [r.F, r.fact, r.F?.map((f, i) => f - r.fact[i])]);
      }
      const e = await scene('23. лимиты щедрые', { seed: 5932 }, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * 1.5, 6), f = finance40(); f.strategy = 'manual'; f.manual = { country: s.country, limits: { rent: 1e12, food: 1e12, basics: 1e12, pets: 1e12, debts: 0, education: 1e12 } }; s.cash = C * 1.7; decide578();
        const F = forecast27514(12).map(f => Math.round(f.cash)), fact = [], m = []; for (let i = 0; i < 12; i++) { const b = d.balance, x = __mon(); m.push([+x.k.toFixed(4), Math.round(b - d.balance)]); fact.push(Math.round(s.cash)); } return { F, fact, m };
      }));
      check(e.m?.some(x => x[1] > 0) && e.m.every(x => !(x[1] > 0) || x[0] >= 1 - 1e-6) && same(e), '23. взыскание частями при ручных лимитах: запас полный, прогноз = факт на 12 месяцев', e);
    }
    // Поездка своего плана 412 в месяц взыскания: её деньги не забирают ни решение, ни платёж, ни прогноз.
    if (want(23)) {
      const t = await scene('23. поездка своего плана', { seed: 5933 }, () => __quiet(() => {
        const o = window.tripDue412, run = trip => {
          s.debts = s.debts.filter(x => x.type !== 'bill32'); s.fix578 = undefined; const C = c().cost, T = s.clock.ticks, d = __bill('basics', C, 6), fee = trip ? C * .25 : 0;
          window.tripDue412 = () => s.clock.ticks === T + 1 ? fee : 0; s.cash = C * 1.6; decide578(); const plan = d.repayment35?.remaining || 0, F = at27514(1, () => alloc578(s.cash).sum), b = d.balance; __mon(); return { plan: plan / C, F: F / C, paid: (b - d.balance) / C, left: s.cash / C };
        };
        try { __adult({ cashK: 3 }); return { a: run(false), b: run(true) }; } finally { window.tripDue412 = o; }
      }));
      check(BASE || t.a && Math.abs(t.a.paid - t.b.paid - .25) < 1e-3 && Math.abs(t.b.plan - t.b.paid) < 1e-6 && Math.abs(t.b.F - t.b.paid) < 1e-6 && t.b.left >= 1.25 - 1e-6, '23. поездка своего плана: деньги на неё остаются сверх запаса на год', t);
    }
    // ---------- 24. Старое сохранение: ручные лимиты, автопополнение, долг без полей 578 ----------
    if (want(24)) {
      const A = await page(browser, { seed: 5941, realSave: true, flags: INV });
      const a = await ev(A.pg, () => __quiet(() => {
        __adult({ cashK: 3 }); const C = c().cost, d = __bill('basics', C * .8, 6); delete d.started; delete d.history32; delete s.fix578; finance40().strategy = 'manual'; finance40().manual = { country: s.country, limits: { rent: 1e12, food: 1e12, basics: 1e12, pets: 1e12, debts: 0, education: 1e12 } };
        setAuto378('fund', Math.round(C * .04)); s.cash = C * 3; s.pending = []; save(); if (typeof flushSave264 === 'function') flushSave264(); return { id: s.saveId, raw: localStorage.getItem('life-character-' + s.saveId) };
      }));
      await A.ctx.close();
      const B = await page(browser, { seed: 5942, realSave: true, flags: INV });
      const b = await ev(B.pg, ([id, raw]) => __quiet(() => {
        localStorage.setItem('life-character-' + id, raw); loadCharacter(id); if ($('#modal').open) closeModal(); s.pending = [];
        const C = c().cost, d = s.debts.find(x => x.type === 'bill32'), had = !!s.fix578, F = forecast27514(6).map(f => Math.round(f.cash)), fact = [], m = [];
        for (let i = 0; i < 6; i++) { const p = rd378().put || 0, x = __mon(); m.push({ k: +x.k.toFixed(3), b: Math.round(d.balance), put: Math.round((rd378().put || 0) - p) }); fact.push(Math.round(s.cash)); }
        return { same: s.saveId === id, had, F, fact, m, bad: __bad() };
      }), [a.id, a.raw]);
      await B.ctx.close();
      check(b.same && !b.had && b.m?.[1].b === 0 && b.m[0].put === 0 && b.m[1].put === 0 && b.m.slice(2).every(x => x.put > 0) && !b.bad.length && !A.errors.length && !B.errors.length, '24. старое сохранение: долг взыскан, автопополнение возобновилось с прежней суммой, без ошибок', [a.error, b, A.errors, B.errors]);
      check(same(b), '24. старое сохранение: прогноз = факт', [b.F, b.fact]);
    }
    // ---------- 25. Окна в настоящем браузере (только BROWSER=1; SHOTS=папка — снимки) ----------
    if (want(25) && process.env.BROWSER === '1') {
      for (const w of [390, 1280]) {
        const { pg, ctx, errors } = await page(browser, { seed: 5951, flags: ['__invest378On'] });
        await pg.setViewportSize({ width: w, height: w < 600 ? 844 : 860 });
        const shot = async n => { if (process.env.SHOTS) { await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(process.env.SHOTS, n + '-' + w + '.png') }); } };
        await ev(pg, () => { __adult({ cashK: 3 }); __bill('basics', c().cost * .8, 6); s.cash = c().cost * 5; setAuto378('fund', Math.round(c().cost * .04)); investMenu378(); });
        await shot('invest');
        const unfold = () => ev(pg, () => { for (const d of $('#modal').querySelectorAll('details')) d.open = true; for (const x of $('#modal').querySelectorAll('button[aria-expanded="false"]')) x.click(); const b = [...$('#modal').querySelectorAll('button')].find(x => x.textContent.includes('Вложить всё')); b?.scrollIntoView({ block: 'center' }); const r = b?.getBoundingClientRect(); return { seen: !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight, text: b?.innerText || '', around: b?.parentElement?.innerText || '' }; });
        const u = await unfold();
        const a = await ev(pg, () => { const M = $('#modal'), b = [...M.querySelectorAll('button')].find(x => x.textContent.includes('Вложить всё')), out = { text: M.textContent, open: M.open, over: document.documentElement.scrollWidth - innerWidth, btn: !!b, off: b?.disabled }; if (b) { b.scrollIntoView({ block: 'center' }); } return out; });
        await shot('invest-all');
        const b = await ev(pg, () => { const x = [...$('#modal').querySelectorAll('button')].find(x => x.textContent.includes('Вложить всё')); x.click(); const k = s.cash / c().cost; if ($('#modal').open) closeModal(); s.cash = c().cost * 1.2; investMenu378(); return { k }; });
        const v = await unfold();
        await shot('invest-low');
        const d = await ev(pg, () => { const M = $('#modal'), out = { low: M.textContent }; closeModal(); s.cash = c().cost * 3; decide578(); const q = s.debts.find(x => x.repayment35?.c578 != null); billTermsMenu35(q.id); out.terms = M.textContent; return out; });
        await shot('terms');
        check(!a.error && a.open && a.btn && !a.off && a.over <= 0 && /на паузе/.test(a.text) && /Не тронем/.test(a.text), '25. ' + w + ': окно «Вложения» — пауза и причина ограничения видны, по ширине помещается', [a.error, a.btn, a.over, a.text?.slice(0, 900)]);
        check(b.k >= 1.8 - 1e-6 && b.k < 2.5, '25. ' + w + ': нажали «Вложить всё» — долг и запас на год остались', b);
        check(/кредитор взыщет их/.test(d.low || ''), '25. ' + w + ': вкладывать нечего — окно называет причину', d.error || d.low?.slice(0, 900));
        check(/взыскание кредитора/.test(d.terms || '') && !/Прекратить автоплатежи/.test(d.terms), '25. ' + w + ': график взыскания без кнопки отмены', d.error || d.terms?.slice(0, 600));
        check(u.seen && /Не тронем/.test(u.text + u.around) && v.seen && /кредитор взыщет их/.test(v.text + v.around), '25. ' + w + ': после «Подробнее» объяснения видны на экране', [u, v]);
        check(!errors.length, '25. ' + w + ': без ошибок', errors);
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
