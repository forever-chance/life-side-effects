// Проверки сборки 341 «Развод II / наследство II» (divorce341-data.js, divorce341.js).
//   node tools/verify341_divorce.js            — с индексом цен 294
//   INF=off node tools/verify341_divorce.js    — без индекса
//   BASE=1 — index.html без divorce341*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под webdriver 341 включается window.__div341On.
//  0. Подключение, офлайн-список, кэш, text_audit, таблицы на 25 стран, без Math.random() и lookbehind.
//  1. Раздел жилья: только купленное в браке после 341; окно только читает; «Выплатить сразу» = списание, бывшему;
//     «Договориться о рассрочке» — исход = шанс; суд по сроку — счёт с графиком; прогноз = факт.
//  2. График встреч: часы в неделе 276, пропущенные встречи; «каждые выходные» — исход = шанс.
//  3. Алименты II: минимум без дохода, долг → взыскание и запрет выезда; аванс государства; пересмотр; взыскание
//     со второго родителя; прогноз = факт.
//  4. Налог на наследство (de — есть, ru — нет); подсказка перед «Принять свою долю» = списание.
//  5. Авторские по наследству: продолжение 274 за наследника — строка «Финансов», прогноз = факт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="divorce341(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const run = k => !ONLY || ONLY.has(String(k));
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const CCS = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];

async function page(browser, { country = 'es', seed = 341, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__div341On = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    window.__born = (cc = country, g = gender) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', age); set('gender', g); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    __born();
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__save0 = window.save; window.__flush0 = window.flushSave264; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__pair = (o = {}) => {
      const P = __person('Партнер', o.bond ?? 70, s.age + 2, o.g || (s.gender === 'f' ? 'm' : 'f')); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      return P;
    };
    window.__split = P => { s.energy = 9; render(); s.energy = 9; breakup(P.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = []; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__rec = t => s.log.find(e => e.title === t)?.text || '';
    window.__home = () => { const p = { id: 'home341-' + s.clock.ticks, country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: c().cost * 8, rented: false }; s.properties.push(p); return p; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const diffs = w => (w?.F || []).map((f, i) => f - w.fact[i]);
const okDiff = (w, n = 6) => { const d = diffs(w); return d.length === n && d.every(x => Math.abs(x) <= 2); };

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без divorce341*.js' : 'код: divorce341*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (run(0)) {
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('divorce341-data.js'), j = order.indexOf('divorce341.js'), k = order.indexOf('forks306.js'), q = order.indexOf('fixes27590.js');
      check(!BASE && d > order.indexOf('family340.js') && order.indexOf('family340.js') > 0 && j === d + 1 && q > j && k > j && ORD.tail(order, j, k), '0. divorce341-data.js и divorce341.js — после family340.js, перед fixes27590.js и forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(!BASE && off.includes('divorce341.js') && off.includes('divorce341-data.js') && JSON.stringify(off) === raw && !raw.endsWith('\n'), '0. offline-assets.json: оба файла, одна строка без перевода строки');
      const w = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').match(/life-offline-317\.(\d+)/);
      check(!BASE && w && Number(w[1]) >= 100, '0. имя кэша — life-offline-317.100 или новее', w && w[0]);
      const dv = INDEX0.match(/director277-data\.js\?v=317\.(\d+)/);
      check(!BASE && dv && Number(dv[1]) >= 100, '0. ?v director277-data — 317.100 или новее', dv && dv[0]);
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(!BASE && /LIVE_DATA = \{[^}]*'divorce341-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'divorce341-data\.js'/.test(ta), '0. divorce341-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'divorce341.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!BASE && src && !/Math\.random\(\)/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      const data = BASE ? '' : fs.readFileSync(path.join(ROOT, 'divorce341-data.js'), 'utf8');
      const all = re => CCS.every(cc => new RegExp('\\n ' + cc + ':\\{' + re).test(data));
      check(!BASE && all("sh:[.\\d]+,kid:[.\\d]+,c:'[ABC]'") && all("min:[.\\d]+,(minW:[.\\d]+,)?adv:[.\\d]+,ban:[01],c:'[ABC]'") && all("sp:\\[[.\\d]+,[.\\d]+\\],ch:\\[[.\\d]+,[.\\d]+\\],sib:\\[[.\\d]+,[.\\d]+\\],ot:\\[[.\\d]+,[.\\d]+\\],c:'[ABC]'"), '0. три таблицы — все 25 стран с уверенностью');
      const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(!BASE && /Раздел жилья\|Взыскание алиментов/.test(dir) && /noticeClass277\.prop341/.test(dir), '0. классы записей и пункта — строками в director277-data.js');
      check(!BASE && /divorce341/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-341.txt')) && /divorce341/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. CLAUDE.md, CHANGES-341.txt, order_check');
    }

    // ---------- 1. Раздел жилья ----------
    if (run(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 3411 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof propMenu341 !== 'function') return { error: 'нет propMenu341' };
        __adult({ age: 34, cashK: 30 });
        const P = __pair();
        const old = __home(); // куплено до 341
        __month(); // снимок
        out.t0 = s.div341?.t0 != null; out.oldMark = old.w341;
        const H = __home(); __month(); out.newMark = H.w341 === P.id;
        const kid = __kid(6, 'm', P);
        __split(P);
        out.item = decisionItems24().some(i => i.ref?.kind === 'prop341' && i.ref.id === P.id);
        const z = s.div341.p[P.id]; out.amt = z?.amt; out.expect = Math.round(.5 * propertyValue(H)); out.ids = z?.ids;
        // Окно только читает.
        render(); forecast27514(6); monthlyBudget();
        const A = SNAP(), stop = __rand();
        propMenu341(P.id); out.text = __modal(); out.labels = __labels();
        __close(); render(); forecast27514(6); monthlyBudget(); render();
        out.rand = stop(); const B = SNAP(); out.pure = A === B; out.diff = out.pure ? [] : __diff(A, B);
        // «Выплатить сразу»
        propMenu341(P.id);
        const cash0 = s.cash, pc0 = P.privateCash;
        out.pay = __click(/^Выплатить сразу/); __close();
        out.paid = cash0 - s.cash; out.got = (P.privateCash - pc0) * fxRate86(P.country);
        out.rec = __rec('Раздел жилья · ' + P.name);
        out.itemAfter = decisionItems24().some(i => i.ref?.kind === 'prop341');
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '1. сценарий', r);
      else {
        check(r.t0 && r.oldMark === 0 && r.newMark, '1. снимок: жильё до 341 — не общее; купленное в браке — с меткой супруга', r);
        check(r.item && r.amt === r.expect && r.ids?.length === 1, '1. развод — пункт «Раздел жилья · Имя», доля — половина стоимости (Испания), только новое жильё', { amt: r.amt, expect: r.expect, ids: r.ids });
        check(/Раздел жилья/.test(r.text) && r.labels.some(l => /^Выплатить сразу · /.test(l)) && r.labels.some(l => /^Договориться о рассрочке · \d+%/.test(l)) && r.labels.includes('Пусть решает суд'), '1. окно: выплатить, договориться, суд', { text: r.text.slice(0, 600), labels: r.labels });
        check(r.pure && r.rand === 0, '1. окно, прогноз и бюджет не пишут и не тратят случайные числа', r.diff);
        check(r.pay && Math.abs(r.paid - r.amt) < 1 && Math.abs(r.got - r.amt) < 2 && /получает от вас долю/.test(r.rec) && !r.itemAfter, '1. «Выплатить сразу»: списание = сумме на кнопке, деньги — бывшему, запись, пункт ушёл', { paid: r.paid, got: r.got, amt: r.amt, rec: r.rec });
        check(!r.bad.length, '1. NaN нет', r.bad);
      }
      // Рассрочка и суд по сроку, прогноз = факт.
      const r2 = await ev(pg, () => {
        const out = {};
        const Q = __pair(); __home(); __month(); __split(Q);
        const z = s.div341.p[Q.id], p = agreeProp341(Q);
        out.expect = h341('prop|agree|' + Q.id + '|' + z.t + '|0') < p; out.pct = Math.round(p * 100);
        propMenu341(Q.id); out.label = __labels().find(l => /^Договориться о рассрочке/.test(l)) || '';
        __click(/^Договориться о рассрочке/); __close();
        out.st = z.st; out.refused = !!z.refused;
        out.bill = (s.debts || []).filter(d => d.billKind32 === 'divorce341' && d.ex341 === Q.id).map(d => ({ p: d.principal, m: d.repayment35?.expectedEnd - d.repayment35?.next + 1 }));
        // Ещё одна пара: без решения — суд через полгода.
        const R = __pair(); const h = __home(); __month(); __split(R);
        const zr = s.div341.p[R.id], fee = courtFee341();
        out.courtExpect = Math.round(zr.amt) + fee;
        const pc0 = R.privateCash;
        const w = {}; __money6(w); out.w = w;
        out.courtSt = zr.st; out.courtHow = zr.how;
        const cb = (s.debts || []).find(d => d.billKind32 === 'divorce341' && d.ex341 === R.id);
        out.cbillP = cb?.principal;
        const w2 = {}; __money6(w2); out.w2 = w2;
        out.cbillPaid = cb ? cb.principal - cb.balance : 0; out.rpc = cb ? Math.abs(cb.prev341 - cb.balance) < 1 : false;
        // Индия: делить нечего.
        out.bad = __bad();
        return out;
      });
      if (r2.error) check(false, '1б. сценарий', r2);
      else {
        check(new RegExp('Договориться о рассрочке · ' + r2.pct + '%').test(r2.label) && (r2.expect ? r2.st === 'done' && r2.bill.length === 1 && r2.bill[0].m === 36 : r2.refused && r2.st === 'open'), '1. рассрочка: исход = шанс на кнопке (' + r2.pct + '%), согласие — счёт на 36 мес.', r2);
        check(r2.courtSt === 'done' && r2.courtHow === 'auto' && Math.abs(r2.cbillP - r2.courtExpect) <= 1, '1. без решения через полгода — суд: счёт = доля + расходы суда', { st: r2.courtSt, how: r2.courtHow, p: r2.cbillP, expect: r2.courtExpect });
        check(okDiff(r2.w) && okDiff(r2.w2), '1. прогноз = факт с рассрочкой по разделу жилья (' + diffs(r2.w).join(', ') + ' / ' + diffs(r2.w2).join(', ') + ')', { w: r2.w, w2: r2.w2 });
        check(r2.cbillPaid > 0 && r2.rpc, '1. по рассрочке платится, выплаченное учтено для бывшего', { paid: r2.cbillPaid, rpc: r2.rpc });
        check(!r2.bad.length, '1б. NaN нет', r2.bad);
      }
      const r3 = await ev(pg, () => {
        __born('in', 'm'); __adult({ age: 34, cashK: 30 }); const P = __pair(); __month(); __home(); __month(); __split(P);
        return { item: decisionItems24().some(i => i.ref?.kind === 'prop341'), p: s.div341?.p?.[P.id] || null };
      });
      check(!r3.error && !r3.item && !r3.p, '1. Индия (раздельная собственность) — делить нечего, пункта нет', r3);
      check(!errors.length, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. График встреч ----------
    if (run(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 3412 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 }); __month();
        const P = __pair(); const a = __kid(5, 'f', P), b = __kid(12, 'm', P);
        __split(P);
        divMenu27581(P.id); __click(/^Дети живут у папы/); __close();
        const c = s.div27581.c[P.id];
        out.sch = c.sch341; out.v = c.v341;
        out.line = week276().lines.find(l => l.key === 'visit341')?.hours || 0;
        out.q = schedule23().visit341 || 0;
        // Окно «Дети и алименты» — только читает.
        render(); const A = SNAP(), stop = __rand();
        kidsMenu341(P.id); out.text = __modal(); out.labels = __labels(); __close(); render();
        out.rand = stop(); out.pure = SNAP() === A;
        // Неделя не помещает встречи: пропуск, дети и второй родитель обижаются.
        const aff0 = b.inner.affection, st0 = P.inner?.strain || 0;
        s.clock.tasks.push({ id: 'big341', kind: 'project', label: 'Большой проект', hours: 80, state: 'active', months: 6, progress: 0 });
        visitsMonth341();
        s.clock.tasks = s.clock.tasks.filter(t => t.id !== 'big341');
        out.miss = c.missN341 || 0; out.affD = b.inner.affection - aff0; out.strD = (P.inner?.strain || 0) - st0;
        out.missRec = __rec('Пропущенные встречи · ' + P.name);
        // Реже — без окна «Неделя не сходится».
        chooseSched341(P.id, 'hol'); __close();
        out.hol = c.sch341; out.line2 = week276().lines.find(l => l.key === 'visit341')?.hours || 0;
        // «Каждые выходные» — с согласия, исход = шанс.
        const p = Math.min(.95, agreeChance27581(P) + div341Cfg.weekAgree), n = c.wN341 || 0;
        out.wExpect = h341('week|' + P.id + '|' + s.clock.ticks + '|' + n) < p;
        chooseSched341(P.id, 'week'); __close();
        out.wGot = c.sch341 === 'week';
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.v === 1 && r.sch === 'alt' && r.line === 6 && r.q === 6, '2. дети у второго родителя в вашем городе — «каждые вторые выходные», 6 ч в неделе 276', r);
        check(/Дети и алименты/.test(r.text) && r.labels.some(l => /^График · каждые выходные · 10 ч/.test(l)) && r.pure && r.rand === 0, '2. окно «Дети и алименты · Имя» — графики, только читает', { labels: r.labels, pure: r.pure, rand: r.rand });
        check(r.miss === 1 && r.affD < 0 && r.strD > 0 && /Неделя не вместила/.test(r.missRec), '2. встречи не помещаются в неделю — пропуск, запись, дети и второй родитель обижаются', r);
        check(r.hol === 'hol' && r.line2 === 2, '2. «каникулы и праздники» — 2 ч в неделе', r);
        check(r.wGot === r.wExpect, '2. «каждые выходные»: исход = шанс на кнопке', { got: r.wGot, expect: r.wExpect });
        check(!r.bad.length, '2. NaN нет', r.bad);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Алименты II ----------
    if (run(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', seed: 3413 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, cashK: 3 }); __month();
        const P = __pair(); const a = __kid(5, 'f', P), b = __kid(9, 'm', P);
        __split(P);
        divMenu27581(P.id); __click(/^Дети живут у мамы/); __close();
        const cs = s.div27581.c[P.id];
        // Без дохода — минимум по закону.
        s.job = null; s.workHours = 0;
        const L = at27514(1, lines27514); out.line = (L.out || []).find(l => l.id === 'alim27581:' + P.id)?.v || 0;
        out.min = Math.round(share27581(2) * at27514(1, () => countries[s.country].wage / 12)); /* по проверке: СК РФ ст. 113 — треть средней зарплаты на двоих */
        const w = {}; __money6(w); out.w = w;
        // Долг — три месяца алиментов (как после трёх месяцев без денег): в месяц — взыскание и запрет выезда.
        { const z = alimCase27581(P.id, cs); cs.owed = cs.owed341 = Math.round(z.out * 3.5); }
        __month();
        out.owed = Math.round(cs.owed341 || 0); out.enf = !!cs.enf341; out.enfRec = __rec('Взыскание алиментов · ' + P.name);
        out.ban = banNow341();
        let why = []; try { why = travelWhy52({ country: 'fr', city: 'Париж', days: 5, people: [], kind: 'trip' }, false) || []; } catch (e) { why = ['ERR ' + e.message]; }
        out.why = why;
        // С деньгами — взыскание идёт по графику, прогноз = факт.
        s.cash = c().cost * 20;
        const w2 = {}; __money6(w2); out.w2 = w2;
        out.enfLine = (at27514(1, lines27514).out || []).some(l => /^enf341:/.test(l.id));
        // Погасить остаток.
        kidsMenu341(P.id); __click(/^Погасить долг/); __close();
        out.after = { owed: cs.owed || 0, enf: !!cs.enf341, ban: banNow341() };
        // Денег нет — недоплата копится в долг после 341.
        s.cash = 0; const o0 = cs.owed341 || 0; __month(); out.accr = Math.round((cs.owed341 || 0) - o0); out.out1 = Math.round(alimCase27581(P.id, cs).out);
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '3. сценарий', r);
      else {
        check(Math.abs(r.line - r.min) <= 1, '3. без дохода — минимум по закону (Россия, треть средней зарплаты на двоих): ' + Math.round(r.line) + ' ≈ ' + r.min, r);
        check(okDiff(r.w), '3. прогноз = факт с минимальными алиментами (' + diffs(r.w).join(', ') + ')', r.w);
        check(r.owed > 0 && r.enf && /Его будут удерживать/.test(r.enfRec) && r.ban && r.why.some(x => /Долг по алиментам/.test(x)), '3. долг от трёх месяцев — взыскание по графику, запись, выезд за границу закрыт', { owed: r.owed, enf: r.enf, rec: r.enfRec, why: r.why });
        check(okDiff(r.w2) && r.enfLine !== undefined, '3. прогноз = факт со взысканием (' + diffs(r.w2).join(', ') + ')', r.w2);
        check(r.after.owed < 1 && !r.after.enf && !r.after.ban, '3. «Погасить долг» — долг, взыскание и запрет сняты', r.after);
        check(r.accr > 0 && Math.abs(r.accr - r.out1) <= r.out1 * .1 + 2, '3. месяц без денег — недоплата копится в долг (' + r.accr + ')', { accr: r.accr, out: r.out1 });
        check(!r.bad.length, '3. NaN нет', r.bad);
      }
      // Аванс государства (Германия), пересмотр, взыскание со второго родителя.
      const r2 = await ev(pg, () => {
        const out = {};
        __born('de', 'f'); __adult({ age: 34, cashK: 6 }); __month();
        const P = __pair(); const a = __kid(5, 'f', P);
        __split(P);
        divMenu27581(P.id); s.div27581.c[P.id].refused = 0; finish27581(P.id, 'player', 'deal'); __close();
        const cs = s.div27581.c[P.id];
        P.occupation = 'Не работает'; if (P.agency55) { P.agency55.job = null; P.agency55.plan = null; P.agency55.nextReview = s.clock.ticks + 999; }
        P.privateCash = 0; cs.inc0 = 0;
        const L = at27514(1, lines27514); out.adv = (L.inc || []).find(l => l.id === 'adv341')?.v || 0;
        out.advExpect = Math.round(.2 * at27514(1, () => c().cost / 12));
        const w = {}; __money6(w); out.w = w;
        out.advRec = __rec('Аванс алиментов');
        // Пересмотр: доход второго родителя появился.
        P.occupation = 'Инженер'; if (P.agency55) P.agency55.job = { title: 'Инженер', incomeRatio: 1 };
        cs.done = s.clock.ticks - 13;
        const q = reviseQuote341(P.id); out.revWhy = q?.why; out.revWill = Math.round(q?.will || 0);
        const cash0 = s.cash; kidsMenu341(P.id); out.revLabel = __labels().find(l => /^Пересмотреть алименты/.test(l)) || ''; __click(/^Пересмотреть алименты/); __close();
        out.revPaid = Math.round(cash0 - s.cash); out.fee = Math.round(courtFee341());
        out.inLine = Math.round(alimCase27581(P.id, cs).due || 0);
        // Взыскание долга со второго родителя.
        cs.exOwed = 5000; P.privateCash = 3000 / fxRate86(P.country);
        const cash1 = s.cash; kidsMenu341(P.id); __click(/^Взыскать долг/); __close();
        out.coll = Math.round(s.cash - cash1 + out.fee); out.exOwed = Math.round(cs.exOwed);
        out.bad = __bad();
        return out;
      });
      if (r2.error) check(false, '3б. сценарий', r2);
      else {
        check(Math.abs(r2.adv - r2.advExpect) <= 1 && /платит государство/.test(r2.advRec), '3. второй родитель без дохода — аванс государства (Германия) ' + Math.round(r2.adv) + ', запись', r2);
        check(okDiff(r2.w), '3. прогноз = факт с авансом алиментов (' + diffs(r2.w).join(', ') + ')', r2.w);
        check(!r2.revWhy && r2.revPaid === r2.fee && Math.abs(r2.inLine - r2.revWill) <= 1 && r2.revWill > 0, '3. пересмотр через суд: расходы = на кнопке, алименты — по нынешнему доходу', r2);
        check(r2.coll === 3000 && r2.exOwed === 2000, '3. «Взыскать долг»: второй родитель отдаёт, сколько есть', { coll: r2.coll, exOwed: r2.exOwed });
        check(!r2.bad.length, '3б. NaN нет', r2.bad);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Налог на наследство ----------
    if (run(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 3414 });
      const r = await ev(pg, () => {
        const out = {};
        const one = cc => {
          __born(cc, 'f'); __adult({ age: 40, cashK: 2 }); __month();
          const F = s.people.find(p => p.role === 'Отец'), M = s.people.find(p => p.role === 'Мать');
          if (M) M.alive = false;
          F.alive = true; F.country = s.country; F.city18 = residenceCity(); F.privateCash = countries[cc].wage * 60;
          F.alive = false;
          const q = openEstate58(F.id); q.ready = s.clock.ticks; prepareEstate58(q);
          const h = q.heirs.find(h => h.person === 'player');
          const res = { v341: !!q.v341, share: h?.share };
          estateCaseMenu58(q.id); res.hint = (__labels(), [...document.querySelectorAll('#modal button')].map(b => b.innerText).find(t => /^Принять свою долю/.test(t)) || ''); __close();
          const val = q.distributable * (h?.share || 0), T = tax341[cc].ch, W = countries[cc].wage;
          let all = val; for (const cl of q.claims || []) { const A = estateAsset58(cl.asset); if (A) all += assetValue58(A, q.country) * cl.share * (h?.share || 0); }
          res.expect = Math.round(Math.max(0, all - T[1] * W) * T[0]);
          const cash0 = s.cash; respondEstate58(q.id, true); __close();
          res.got = Math.round(s.cash - cash0); res.gross = Math.round(val);
          res.rec = __rec('Налог на наследство · ' + F.name);
          return res;
        };
        out.de = one('de');
        out.ru = one('ru');
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '4. сценарий', r);
      else {
        const d = r.de, u = r.ru;
        check(d.v341 && d.expect > 0 && Math.abs(d.gross - d.got - d.expect) <= 2 && /Налог на наследство/.test(d.rec), '4. Германия: налог = ставка × сверх необлагаемой суммы (' + d.expect + '), на счёт — за вычетом', d);
        check(/налог на наследство — около/.test(d.hint), '4. перед «Принять свою долю» — сумма налога', d.hint);
        check(u.expect === 0 && Math.abs(u.gross - u.got) <= 2 && !u.rec && /налога на наследство нет/.test(u.hint), '4. Россия: налога нет', u);
        check(!r.bad.length, '4. NaN нет', r.bad);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Авторские по наследству ----------
    if (run(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', gender: 'm', seed: 3415 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 70, cashK: 2 }); __month();
        const kid = __person('Сын', 75, 40, 'm'); kid.role = 'Сын'; familyState27(); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player']; kid.birth49 = { method: 'birth', parents: ['player'] }; kid.privateCash = 0;
        for (const p of s.people) if (p.role === 'Партнер' || ['Мать', 'Отец'].includes(p.role)) p.alive = false;
        const cr = creative27();
        const T = s.clock.ticks;
        cr.last = T;
        cr.projects.push({ id: 'book341', title: 'Тихий берег', status: 'published', released: T - 12, route: 'pub', audience: 60, critics: 60,
          contract: { total: 120000, months: 60, country: 'fr' }, paidMonths: 12, payments: [],
          seg326: [{ k: 'tr', t0: T + 3, m: 24, total: 24000, cc: 'fr', paid: 0, last: -1 }] });
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58();
        const q = estates58().cases.find(q => q.person === 'player'); out.share = q?.heirs?.find(h => h.person === kid.id)?.share;
        window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
        const ok = continueAs274(kid.id); out.ok = ok;
        window.save = function () { return true; }; if (__flush0) window.flushSave264 = function () {};
        __close(); s.pending = []; s.clock.running = false;
        out.roy = (s.div341?.roy || []).map(r => ({ n: r.n, per: Math.round(r.per), from: r.from - s.clock.ticks }));
        __month();
        out.hist = __rec('Авторские по наследству');
        const L = at27514(1, lines27514); out.line = (L.inc || []).find(l => /^roy341:/.test(l.id)) || null;
        out.rate = taxRate266();
        const w = {}; __money6(w); out.w = w;
        const w2 = {}; __money6(w2); out.w2 = w2;
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '5. сценарий', r);
      else {
        check(r.ok && r.share > 0 && r.roy.length === 2 && r.roy[0].n === 48 && Math.abs(r.roy[0].per - 2000 * r.share) <= 1, '5. продолжение за наследника: оставшиеся выплаты договора и издания по его доле', r);
        check(r.line && Math.abs(r.line.v - 2000 * r.share * (1 - r.rate)) <= 2 && /Тихий берег/.test(r.line.label) && /Тихий берег/.test(r.hist), '5. строка «Авторские по наследству · «…»» за вычетом налога, запись', { line: r.line, hist: r.hist });
        check(okDiff(r.w) && okDiff(r.w2), '5. прогноз = факт с авторскими (включая издание с 3-го месяца) (' + diffs(r.w).join(', ') + ' / ' + diffs(r.w2).join(', ') + ')', { w: r.w, w2: r.w2 });
        check(!r.bad.length, '5. NaN нет', r.bad);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. По проверке: долг после закрытия дела (P1-1), перенос при повторном расставании ----------
    if (run(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm', seed: 3416 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, cashK: 3 }); __month();
        const P = __pair(); const a = __kid(17, 'f', P);
        __split(P);
        divMenu27581(P.id); __click(/^Дети живут у мамы/); __close();
        const cs = s.div27581.c[P.id];
        { const z = alimCase27581(P.id, cs); cs.owed = cs.owed341 = Math.round(z.out * 3.5); }
        __month();
        out.enf0 = !!cs.enf341;
        a.age = 18; __month();
        out.st = cs.st; out.enf1 = !!cs.enf341; const o1 = cs.owed341;
        s.cash = c().cost * 30; __month();
        out.paidAfterOver = o1 - (cs.owed341 || 0);
        out.ban = banNow341();
        out.card = !!kidsCase341(P.id);
        kidsMenu341(P.id); out.labels = __labels(); __click(/^Погасить долг/); __close();
        out.banAfter = banNow341();
        out.find = actionCatalog24().some(x => x.id === 'kids341');
        // Перенос при повторном расставании.
        const Q = __pair(); const b = __kid(6, 'm', Q); __split(Q);
        divMenu27581(Q.id); __click(/^Дети живут у мамы/); __close();
        const cq = s.div27581.c[Q.id]; cq.owed = cq.owed341 = 1000; cq.enf341 = { left: 1000, per: 100, t0: s.clock.ticks + 1 };
        Q.role = 'Партнер'; Q.cohabit = true; s.housing.occupant = Q.id;
        __split(Q);
        const cq2 = s.div27581.c[Q.id];
        out.carry = { owed341: cq2.owed341, enf: !!cq2.enf341, other: cq2 !== cq };
        out.lang = (languageStayWhy53('fr', 3) || []).some(x => /Долг по алиментам/.test(x));
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '6. сценарий', r);
      else {
        check(r.enf0 && r.st === 'over' && r.enf1 && r.paidAfterOver > 0, '6. ребёнку 18, дело закрыто — взыскание долга продолжается', r);
        check(r.ban && r.card && r.labels.some(l => /^Погасить долг/.test(l)) && !r.banAfter, '6. после закрытия дела — окно «Дети и алименты» с «Погасить долг»; погасили — выезд открыт', r);
        check(r.carry.other && r.carry.owed341 === 1000 && r.carry.enf, '6. повторное расставание — долг 341 и взыскание переходят в новое дело', r.carry);
        check(r.lang, '6. запрет выезда — и на языковую программу', r.lang);
        check(!r.bad.length, '6. NaN нет', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. По проверке: аванс при бедном втором родителе (P1-2) ----------
    if (run(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 3417 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, cashK: 6 }); __month();
        const P = __pair(); const a = __kid(5, 'f', P), b = __kid(8, 'm', P);
        __split(P);
        divMenu27581(P.id); s.div27581.c[P.id].refused = 0; finish27581(P.id, 'player', 'deal'); __close();
        const cs = s.div27581.c[P.id];
        P.occupation = 'Продавец'; if (P.agency55) { P.agency55.job = { title: 'Продавец', incomeRatio: .3 }; P.agency55.plan = null; P.agency55.nextReview = s.clock.ticks + 999; }
        cs.inc0 = .2 * 2 * c().cost / 12 / 2 / share27581(2) / fxRate86(P.country); cs.w0 = idxW27581(P.country); cs.cc = P.country;
        const z0 = alimCase27581(P.id, cs);
        out.due = Math.round(z0.due); out.A = Math.round(.2 * 2 * c().cost / 12);
        P.privateCash = z0.due * 1.4 / fxRate86(P.country);
        const L = at27514(1, lines27514); out.line = Math.round((L.inc || []).find(l => l.id === 'adv341')?.v || 0);
        const ex0 = cs.exOwed || 0, cash0 = s.cash, inc0 = s.clock.income;
        const w = {}; __money6(w); out.w = w;
        out.exOwed = Math.round((cs.exOwed || 0) - ex0);
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '7. сценарий', r);
      else {
        check(r.due > 0 && r.due < r.A && r.line > 0, '7. второй родитель платит меньше аванса, кошелёк — меньше двух месяцев алиментов: строка аванса ' + r.line, r);
        check(okDiff(r.w), '7. прогноз = факт с авансом при бедном втором родителе (' + diffs(r.w).join(', ') + ')', r.w);
        check(r.exOwed <= 1, '7. недоплату, покрытую авансом, повторно не взыскивают (долг второго родителя ' + r.exOwed + ')', r);
        check(!r.bad.length, '7. NaN нет', r.bad);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. По проверке: раздел без брака в момент расставания (P2-1), смерть до раздела и смерть героя ----------
    if (run(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 3418 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, cashK: 30 }); __month();
        // Инициатива развода: брак снят раньше конца пары.
        const P = __pair(); __home(); __month();
        P.married = false; P.divorced = true; endPair27579(P, 'life');
        out.init = s.div341.p?.[P.id]?.st || null;
        // «Развестись»: брак снят, пара осталась — раздел в ближайший месяц.
        const Q = __pair(); __home(); __month();
        Q.married = false; Q.divorced = true; __month();
        out.divorce = s.div341.p?.[Q.id]?.st || null;
        // Второй родитель умер до раздела — раздел снимается с записью.
        Q.alive = false; __month();
        out.dead = { st: s.div341.p[Q.id].st, rec: /раздел жилья не состоялся/.test(__rec('Раздел жилья · ' + Q.name)) };
        // Герой умер с рассрочкой суда: бывшему — часть из наследства.
        propCourt341(P.id, false); __close();
        const d = s.debts.find(d => d.billKind32 === 'divorce341' && d.ex341 === P.id);
        out.bill = !!d;
        s.cash = c().cost * 200;
        const pc0 = P.privateCash;
        s.dead = true; s.ending = 'x'; estateObserve58();
        out.exGot = Math.round(P.privateCash - pc0); out.bal = Math.round(d?.estate58?.balance || 0);
        return out;
      });
      if (r.error) check(false, '8. сценарий', r);
      else {
        check(r.init === 'open', '8. инициатива развода (брак снят раньше) — раздел жилья есть', r);
        check(r.divorce === 'open', '8. «Развестись» при живой паре — раздел в ближайший месяц', r);
        check(r.dead.st === 'over' && r.dead.rec, '8. второй родитель умер до раздела — раздел снят, запись', r.dead);
        check(r.bill && r.exGot > 0 && Math.abs(r.exGot - r.bal * (r.bal ? 1 : 0)) <= Math.max(2, r.bal * .2), '8. герой умер с рассрочкой — бывшему его часть из наследства (' + r.exGot + ' из ' + r.bal + ')', r);
      }
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. По проверке: график по нажатию — через «Неделя не сходится» (P2-2), «Нагрузка», уважительный отъезд ----------
    if (run(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 3419 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 }); __month();
        const big = () => s.clock.tasks.push({ id: 'big341', kind: 'project', label: 'Большой проект', hours: 80, state: 'active', months: 6, progress: 0 });
        // Неделя полная, нажатие «Дети живут у папы» — «каникулы и праздники» и окно «Неделя не сходится».
        const P = __pair(); const a = __kid(6, 'f', P); __split(P);
        big();
        divMenu27581(P.id); __click(/^Дети живут у папы/);
        out.sch = s.div27581.c[P.id].sch341;
        out.gateOpen = false;
        return new Promise(res => setTimeout(() => { try {
          out.gateOpen = /Неделя не сходится/.test(__modal()); __close();
          // Ход месяца: «как есть» при полной неделе — тоже «каникулы и праздники».
          const Q = __pair(); const b = __kid(7, 'm', Q); __split(Q);
          const cq = s.div27581.c[Q.id]; cq.prev = Q.id; finish27581(Q.id, Q.id, 'auto');
          out.auto = cq.sch341;
          s.clock.tasks = s.clock.tasks.filter(t => t.id !== 'big341');
          // Свободная неделя — «каждые вторые выходные» и кнопка «реже» в «Нагрузке».
          chooseSched341(P.id, 'alt'); __close();
          out.alt = s.div27581.c[P.id].sch341;
          const ops = lightenOptions276(week276(), () => {}, false, {});
          out.lighten = ops.some(o => /^Встречи с детьми реже/.test(o.label));
          out.rec = __rec('Встречи с детьми · ' + P.name);
          // Уважительно: служба, лечение, командировка — без пропуска; языковая программа — пропуск.
          const keep = window.heroAt278, cp = s.div27581.c[P.id];
          window.heroAt278 = () => ({ at: 'service' }); const m0 = cp.missN341 || 0; visitsMonth341(); out.service = (cp.missN341 || 0) - m0;
          window.heroAt278 = () => ({ at: 'lang' }); visitsMonth341(); out.lang = (cp.missN341 || 0) - m0;
          window.heroAt278 = keep;
          res(out);
        } catch (e) { res({ error: String(e.message || e) }); } }, 30));
      });
      if (r.error) check(false, '9. сценарий', r);
      else {
        check(r.sch === 'hol' && r.gateOpen, '9. своё решение при полной неделе — «каникулы и праздники» и окно «Неделя не сходится»', r);
        check(r.auto === 'hol', '9. в ходе месяца неделя не вмещает — «каникулы и праздники»', r.auto);
        check(r.alt === 'alt' && r.lighten, '9. в «Нагрузке» — «Встречи с детьми реже»', r);
        check(/по выходным через одни/.test(r.rec), '9. запись графика — в правильном падеже', r.rec);
        check(r.service === 0 && r.lang === 1, '9. служба — без пропуска, языковая программа — пропуск', r);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. По проверке: авторские наследнику до 18 ----------
    if (run(10)) {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', gender: 'm', seed: 3420 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 45, cashK: 2 }); __month();
        for (const p of s.people) if (p.role === 'Партнер' || ['Мать', 'Отец'].includes(p.role)) p.alive = false;
        const kid = __kid(12, 'f', null); familyState27(); kid.bio27 = kid.bio27 || {}; kid.bio27.parents = ['player'];
        const cr = creative27(), T = s.clock.ticks; cr.last = T;
        cr.projects.push({ id: 'book341m', title: 'Сад', status: 'published', released: T - 12, route: 'pub', audience: 60, critics: 60, contract: { total: 60000, months: 60, country: 'fr' }, paidMonths: 12, payments: [] });
        s.dead = true; s.ending = 'x'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58();
        window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
        out.ok = continueAs274(kid.id);
        window.save = function () { return true; }; if (__flush0) window.flushSave264 = function () {};
        __close(); s.pending = []; s.clock.running = false;
        out.age = s.age;
        __month();
        const L = at27514(1, lines27514); out.line = (L.inc || []).find(l => /^roy341:/.test(l.id))?.v || 0;
        const c0 = s.cash; out.fc = Math.round(forecast27514(1)[0]?.cash || 0); __month(); out.fact = Math.round(s.cash); out.got = Math.round(s.cash - c0);
        return out;
      });
      if (r.error) check(false, '10. сценарий', r);
      else check(r.ok && r.age < 18 && r.line > 0 && r.got >= r.line - 2, '10. наследнику до 18 авторские приходят на его счёт (строка ' + Math.round(r.line) + ', пришло ' + r.got + ')', r);
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
