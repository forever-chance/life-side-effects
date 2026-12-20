// Проверки сборки 275.97 «Сверка №18» (fixes27597-data.js, fixes27597.js и точечные правки 275.97).
//   node tools/verify27597_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27597_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27597*.js: проверки нового поведения падают. ONLY=1,2 — только эти разделы.
// Разделы: 0 — подключение, шим отката, тексты; 1 — недоимка налога 266 (старое сохранение, пеня с потолком, рассрочка,
// прогноз = факт, «Долги», наследство); 2 — учёба, которая застыла (финансовый перерыв, переезд, новая программа);
// 3 — старые счета; 4 — служба 333 и учёба в прогнозе; 5 — «×» у 348, 345 (истёкшее место, виза без переезда),
// 337 × 348, часы учёбы с дорогой; 6 — записи и мелочи длинных жизней.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27597(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALLFLAGS = ['__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));
async function page(browser, { country = 'es', seed = 1717, age = '18', gender = 'f', inf = process.env.INF || '', flags = ALLFLAGS, index = INDEX, news = false, files = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, flags, news]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = 1; if (news) window.__news333Def = news; }, [inf, flags, news]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    if (files[rel] != null) return r.fulfill({ status: 200, body: files[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    window.__born = (cc = country, g = gender, a = age) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', a); set('gender', g); set('name', '');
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => {
      if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = bond; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      if (o.job === false) s.job = null; else { s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5)); }
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; if (s.job) { s.hoursJob = s.job.title; const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium'; }
      if (s.character43) s.character43.ids = [];
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      return s.job;
    };
    window.__pair = (o = {}) => {
      const P = __person('Партнер', o.bond ?? 70, s.age + 2, o.g || (s.gender === 'f' ? 'm' : 'f')); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      return P;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__split = P => { s.energy = 9; render(); s.energy = 9; breakup(P.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = []; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 12) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев против факта: остаток на счёте после каждого месяца.
    window.__fc = (n = 6, every) => {
      const F = forecast27514(n), mb = monthlyBudget();
      const rand = Math.random; Math.random = __calm(rand); const fact = [], notes = [];
      try { for (let k = 0; k < n; k++) { if (every) every(k); __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
      return { F: F.map(f => Math.round(f.cash)), fact, inc: F.map(f => Math.round(f.inc)), out: F.map(f => Math.round(f.out)), notes: F.map(f => (f.notes || []).join('; ')), mb: { income: Math.round(mb.income), cost: Math.round(mb.cost), debt: Math.round(mb.debt), free: Math.round(mb.free) } };
    };
    window.__home = (price) => { const p = { id: 'home341-' + s.clock.ticks + '-' + Math.random().toString(36).slice(2, 5), country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: price ?? c().cost * 8, rented: false }; s.properties.push(p); return p; };
    window.__rec = t => s.log.find(e => e.title === t || (t instanceof RegExp && t.test(e.title)));
    window.__start343 = (pid, h = 20, price = 'mid', plat = false) => { const d = draftFor343(pid); d.h = h; d.price = price; d.plat = plat; return start343(pid); };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27597*.js' : 'код: fixes27597*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  const study = async pg => ev(pg, () => {
    window.__study = (lv = 'bachelor') => {
      const p = programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === lv && !/-(en|fr|ar|hi|tr)$/.test(p.id) && !admission16(p).why.length && !path16().applications.some(a => a.program === p.id));
      if (!p) return null;
      apply16(p.id); const a = path16().applications.find(q => q.program === p.id); a.roll = 0;
      const t = s.clock.tasks.find(q => q.kind === 'pathAdmission' && q.application === a.id); if (t) { t.state = 'running'; finishTask(t); }
      acceptStudy16(a.id); __close();
      return { p, a };
    };
  });
  try {
    // ---------- 0. Подключение ----------
    if (on(0)) {
      const order = ORD.scripts(INDEX0);
      const f = order.indexOf('fixes349.js'), d = order.indexOf('fixes27597-data.js'), j = order.indexOf('fixes27597.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(f >= 0 && d === f + 1 && j === d + 1 && q > j && k > q, '0. fixes27597-data.js, fixes27597.js — после fixes349.js, перед fixes27590*.js и forks306.js', order.slice(f, q + 1));
      const off = JSON.parse(D('offline-assets.json'));
      check(['fixes27597-data.js', 'fixes27597.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(D('offline-assets.json')), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
      check(/life-offline-317\.(11\d|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')) && /director277-data\.js\?v=317\.(11\d|1[2-9]\d|[2-9]\d\d)/.test(INDEX0), '0. кэш 317.110, director277-data ?v=317.110');
      check(['taxes266.js', 'fixes27514.js', 'circles347-data.js', 'circles347.js', 'admission345.js', 'fixes27590-q.js'].every(x => { const m = INDEX0.match(new RegExp(x.replace(/\./g, '\\.') + '\\?v=([\\d.]+)')); return m && +m[1].split('.')[0] >= (m[1].startsWith('275') ? 27597 : 300); }), '0. ?v= не ниже 27597 у правленых файлов'); /* 369: версия растёт со сборками */
      const src = D('fixes27597.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes27597-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(/Сверка №18 с 275\.97/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-27597.txt')), '0. CLAUDE.md и CHANGES-27597.txt');
      const qsrc = D('fixes27590-q.js');
      check(/licOk305 = function/.test(qsrc) && /status16\.waitlist/.test(qsrc) && !/=>|\?\.|\?\?/.test(qsrc), '0. шим отката: экзамен после ординатуры 346 и «Лист ожидания», без нового синтаксиса');
      check(/'\{его\|её\} <однокурсник\|однокурсница>'/.test(D('circles347-data.js')) && !/работает в \{W\}/.test(D('circles347-data.js')) && /<Ушёл\|Ушла> из круга/.test(D('circles347-data.js')), '0. 347: «его однокурсница», без «в {W}», «Ушла из круга»');
      check(/'routine',\{g:'Жизнь другого человека',re:\/\^Новость · \/\}/.test(D('director277-data.js')), '0. «Новость · Имя» о проекте знакомого — рутина');
    }

    // ---------- 1. Недоимка налога 266 ----------
    if (on(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9701 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 3 });
        const t = tax266(), C = c().cost;
        // а) старое сохранение: недоимка в 50 годовых расходов — до двух, рассрочка
        t.arrears = C * 50; delete t.plan97; delete t.arrP97; delete s.fix27597;
        if (typeof open97 === 'function') open97();
        out.old = { k: t.arrears / C, plan: !!t.plan97, was: s.fix27597?.tax?.was / C };
        // б) пеня с потолком: десять лет без денег и без нового налога
        t.arrears = 1000; t.arrP97 = 1; delete t.plan97; const cash0 = s.cash; s.cash = 0; const T0 = s.clock.ticks; const seq = [];
        for (let i = 0; i < 10; i++) { s.clock.ticks += 12; if (typeof taxYear27597 === 'function') taxYear27597(t, 0, .3); else { t.arrears = Math.round(t.arrears * 1.1); } seq.push(Math.round(t.arrears)); }
        // абсолютный потолок: недоимка в пять годовых расходов (новое правило) — не больше двух
        t.arrears = C * 5; t.arrP97 = 1; delete t.plan97; s.clock.ticks += 12; s.cash = 0;
        out.capLine = taxYear27597(t, 0, .3); out.cap = t.arrears / C;
        s.clock.ticks = T0; s.cash = cash0; out.seq = seq;
        // в) день рождения через два месяца: налог больше, чем есть на счёте — часть сейчас, остальное рассрочкой; прогноз = факт
        for (let g = 0; g < 13 && (s.clock.month + 2) % 12 !== (s.birthMonth ?? 0); g++) __month();
        t.arrears = 0; delete t.plan97; delete t.arrP97; t.business = 0; t.creative = 0; t.rent = C * 2.5; // сдача: не «нерегулярный доход» образа жизни 282
        s.cash = C / 12 * 1.6;
        out.dbgL=[1,2,3].map(k=>at27514(k, lines27514, s.cash).out.map(l=>l.id+':'+Math.round(l.v)).join(' '));
        const fc = __fc(8);
        out.fc = fc;
        const it = s.log.find(e => e.title === 'Итоги прожитого года');
        out.line = it ? it.text.split('.').filter(x => /Налог/.test(x)).join('.') : '';
        out.plan = t.plan97 ? { n: t.plan97.to - t.plan97.from + 1, A: Math.round(t.arrears) } : null;
        out.lines = at27514(1, lines27514).out.filter(l => l.id === 'tax27597').map(l => Math.round(l.v));
        out.html = typeof budgetHTML27514 === 'function' ? /Недоимка по налогу/.test(budgetHTML27514(plan27514(), forecast27514(6))) : false;
        out.est = (estateDebts58('player', s.country) || []).filter(x => x.id === 'tax27597').map(x => Math.round(x.amount));
        out.A = Math.round(t.arrears);
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '1. недоимка', r.error);
      else {
        check(r.old.k > 1.99 && r.old.k < 2.01 && r.old.plan && r.old.was > 49, '1а. старое сохранение: недоимка в 50 годовых расходов — урезана до двух, рассрочка', r.old);
        check(r.cap <= 2.001 && /Недоимка с пеней/.test(r.capLine) && !/Налог 30%/.test(r.capLine) && /списали/.test(r.capLine), '1б. потолок: недоимка не больше двух годовых расходов, текст без «Налог 30%», лишнее списано', { cap: r.cap, line: r.capLine });
        check(r.seq.every((v, i) => i === 0 || v >= r.seq[i - 1]) && r.seq.at(-1) <= 1501 && r.seq.at(-1) >= 1400, '1б. пеня: 10% в год, вся недоимка не больше полутора самого налога', r.seq);
        check(r.fc.F.every((v, i) => Math.abs(v - r.fc.fact[i]) <= 2), '1в. прогноз = факт через день рождения с рассрочкой', { F: r.fc.F, fact: r.fc.fact, notes: r.fc.notes, inc: r.fc.inc, out: r.fc.out, mb: r.fc.mb, L: r.dbgL });
        check(/рассрочка — по/.test(r.line), "1в. «Итоги прожитого года»: заплатить сразу не из чего — рассрочка", r.line);
        check(r.plan && r.plan.n === 12 && r.A > 0, '1в. рассрочка на 12 месяцев', r.plan);
        check(r.html, '1г. «Долги и залоги»: строка «Недоимка по налогу»');
        check(r.est.length === 1 && Math.abs(r.est[0] - r.A) <= 1, '1д. смерть: недоимка — долг наследства', { est: r.est, A: r.A });
        check(!r.bad.length, '1. без NaN', r.bad);
      }
      await done(ctx, errors, 1);
    }

    // ---------- 2. Учёба, которая застыла ----------
    if (on(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9702 });
      await study(pg);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 20 }); s.job = null;
        const A = __study(); if (!A) return { error: 'нет программы' };
        studyStart16(A.a.id, 'self'); __close();
        const t = path16().study; if (!t) return { error: 'учёба не началась' };
        // а) финансовый перерыв: пункт, через год — отчисление
        t.status = 'paused'; t.financePause44 = 'x97'; t.leave29 = { started: s.clock.ticks, review: s.clock.ticks + 12 };
        __month();
        out.item = decisionItems24().filter(i => i.ref.kind === 'study97').map(i => i.title);
        out.menu = __cap(() => openDecision24('study97', t.id))?.t || '';
        for (let i = 0; i < 12 && path16().study; i++) __month();
        out.expelled = !path16().study;
        out.expelRec = __rec(/^Отчисление · /)?.text || '';
        out.studying = typeof studying283 === 'function' ? studying283() : null;
        // б) переезд из города программы — пауза; вернулись — снова идёт
        const B = __study(); if (!B) return { ...out, error: 'нет второй программы' };
        studyStart16(B.a.id, 'self'); __close();
        const t2 = path16().study;
        const home = s.housing.city, other = (cities[s.country] || []).find(c => c !== home);
        s.housing.city = other; __month();
        out.away = { st: t2.status, rec: !!__rec(/^Учёба на паузе · /), studying: studying283() };
        s.housing.city = home; __month();
        out.back = { st: t2.status, rec: !!__rec(/^Снова на учёбе · /) };
        // в) застывшая учёба не мешает новой программе
        t2.status = 'paused'; t2.leave29 = { started: s.clock.ticks, review: s.clock.ticks + 12 };
        // г) старт, который не проходит (программа в другом городе), прежнюю не трогает
        const home2 = s.housing.city, far = programs16.find(p => p.country === s.country && p.city !== home2 && p.level === 'bachelor' && !/-(en|fr|ar|hi|tr)$/.test(p.id));
        if (far) {
          apply16(far.id); const fa = path16().applications.find(q => q.program === far.id); fa.roll = 0;
          const ft = s.clock.tasks.find(q => q.kind === 'pathAdmission' && q.application === fa.id); if (ft) { ft.state = 'running'; finishTask(ft); }
          acceptStudy16(fa.id); __close();
          out.farWhy = startWhy2733(fa, far, 'self');
          studyStart16(fa.id, 'self'); __close();
          out.keep = path16().study === t2 && t2.status === 'paused' && !__rec(/^Перевод · /);
        }
        const C2 = __study(); if (!C2) return { ...out, error: 'нет третьей программы' };
        out.why = startWhy2733(C2.a, C2.p, 'self');
        studyStart16(C2.a.id, 'self'); __close();
        out.newStudy = path16().study?.application === C2.a.id;
        out.moveRec = __rec(/^Перевод · /)?.text || '';
        out.hist = path16().educationHistory.at(-1)?.status;
        // д) пауза без отметок (как после возвращения 29) — срок не сдвигается, через год с лишним — отчисление
        const D = __study(); if (D) {
          studyStart16(D.a.id, 'self'); __close();
          const t3 = path16().study; t3.status = 'paused'; delete t3.leave29; delete t3.away97; s.housing.city = other;
          __month(); const e1 = decisionItems24().find(i => i.ref.kind === 'study97')?.expires;
          __month(); __month(); const e2 = decisionItems24().find(i => i.ref.kind === 'study97')?.expires;
          out.ret = { e1, e2, fc: forecast27514(6).map(r => r.notes.join(';')).join('|') };
          for (let i = 0; i < 14 && path16().study === t3; i++) __month();
          out.ret.gone = path16().study !== t3;
          s.housing.city = home;
        }
        // е) отчисление — строкой прогноза: учёба снята после даты, прогноз = факт
        const E = __study(); if (E) {
          studyStart16(E.a.id, 'self'); __close();
          const t4 = path16().study; t4.status = 'paused'; t4.financePause44 = 'x97b'; t4.leave29 = { started: s.clock.ticks - 10, review: s.clock.ticks + 2 };
          const fc = __fc(6);
          out.exp = { F: fc.F, fact: fc.fact, notes: fc.notes, gone: path16().study !== t4 };
        }
        return out;
      });
      if (r.error) check(false, '2. учёба', r.error);
      else {
        check(r.item.length === 1 && /^Учёба на паузе · /.test(r.item[0]) && /^Учёба на паузе · /.test(r.menu), '2а. финансовый перерыв — пункт «Учёба на паузе · Вуз» и окно', r);
        check(r.expelled && /Пройдено/.test(r.expelRec) && r.studying === false, '2а. через год без доплаты — отчисление записью, вы больше не студент', r);
        check(r.away && r.away.st === 'paused' && r.away.rec && r.away.studying === false, '2б. уехали из города программы — учёба на паузе, не «идёт»', r.away);
        check(r.back && r.back.st === 'active' && r.back.rec, '2б. вернулись — учёба снова идёт', r.back);
        check(r.why !== 'Уже идёт другая программа' && r.newStudy && /прежнюю закрыли/.test(r.moveRec) && r.hist === 'transfer', '2в. застывшая учёба не мешает новой: новая закрывает её переводом (с зачётом, где совпало)', r);
        check(r.farWhy && r.farWhy !== 'Уже идёт другая программа' && r.keep, '2г. старт, который не проходит, прежнюю учёбу не трогает (и причина — настоящая)', { farWhy: r.farWhy, keep: r.keep });
        check(r.exp && r.exp.gone && r.exp.notes.some(n => /отчисление/.test(n)) && r.exp.F.every((v, i) => Math.abs(v - r.exp.fact[i]) <= 2), '2е. отчисление — в прогнозе пометкой, прогноз = факт', r.exp);
        check(r.ret && r.ret.e1 === r.ret.e2 && r.ret.gone, '2д. пауза после возвращения 29: срок не сдвигается, отчисление приходит', r.ret);
      }
      await done(ctx, errors, 2);
    }

    // ---------- 3. Старые счета ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9703 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 20 });
        for (let i = 0; i < 3; i++) s.debts.push({ id: 'b97-' + i, type: 'bill32', billKind32: 'household', creditor32: 'Бытовые счета · ' + s.country, country: s.country, balance: 300 + i * 10, principal: 300, rate: 0, payment: 0, paid: 0, missed: 1, started: s.clock.ticks, due: s.clock.ticks, history32: [] });
        const z = life61(); z.nextBills = 0;
        const q1 = checkBills61(); __close();
        out.q1 = !!q1;
        if (q1) { q1.status = 'declined'; z.nextBills = 0; s.clock.ticks += 4; out.q2 = !!checkBills61(); s.clock.ticks -= 4; __close(); }
        if (q1) { q1.status = 'offered'; const n0 = s.log.length; payOldBills61(q1.id); __close(); const add = s.log.slice(0, s.log.length - n0); out.closed = add.filter(e => e.title === 'Долг закрыт').length; out.rec = add.find(e => e.title === 'Старые счета частично погашены')?.text || ''; }
        s.debts.push({ id: 'b97-x', type: 'bill32', billKind32: 'household', creditor32: 'Бытовые счета · ' + s.country, country: s.country, balance: 50, principal: 50, rate: 0, payment: 0, paid: 0, missed: 0, started: s.clock.ticks, due: s.clock.ticks, history32: [] });
        payDebt(s.debts.find(d => d.id === 'b97-x'), 1000);
        out.one = s.log.find(e => e.title === 'Долг закрыт')?.text || '';
        return out;
      });
      if (r.error) check(false, '3. счета', r.error);
      else {
        check(r.q1 && r.q2 === false, '3. «Можно начать закрывать старые счета» с той же суммой после отказа снова не приходит', r);
        check(r.closed === 0 && /Закрыто счетов: 3/.test(r.rec), '3. «Погасить» — одна запись, сколько счетов закрыто, без пачки «Долг закрыт»', r);
        check(r.one && !/Личный заем/.test(r.one) && /^Бытовые счета/.test(r.one), '3. закрытый счёт подписан кредитором, а не «Личный заем»', r.one);
      }
      await done(ctx, errors, 3);
    }

    // ---------- 4. Служба 333 ставит учёбу на паузу — прогноз = факт ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 1830, gender: 'm', age: '17', news: 'life', flags: [...ALLFLAGS, '__adm345On'] });
      const r = await ev(pg, () => {
        const out = {};
        news333Draft.kr.sel = 1; s.citizenships = [...new Set([...(s.citizenships || []), 'kr'])];
        const d = 18 - s.age; s.age = 18; s.birthYear = s.year - 18; for (const p of s.people) p.age += d; s.health = 90; s.clock.fatigue = 10;
        s.news333.young = true; s.news333.dr = {}; s.news333.mt = null; s.illness = null; __close();
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close();
        const x = path16(); x.study = null; const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
        s.cash = c().cost * 3;
        const p = programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor' && p.fee > 0 && !/-(en|fr|ar|hi|tr)$/.test(p.id) && !admission16(p).why.length);
        if (!p) return { error: 'нет программы' };
        apply16(p.id); const a = x.applications.find(z => z.program === p.id); a.roll = 0;
        const t = s.clock.tasks.find(q => q.kind === 'pathAdmission' && q.application === a.id); t.state = 'running'; finishTask(t);
        if (a.v345) a.v345.T = s.clock.ticks + 1; acceptStudy16(a.id); __close();
        studyStart16(a.id, 'self'); __close();
        __month();
        out.plan = !!s.news333.dr?.plan;
        out.fc = __fc(7);
        return out;
      });
      if (r.error) check(false, '4. служба', r.error);
      else check(r.plan && r.fc.F.every((v, i) => Math.abs(v - r.fc.fact[i]) <= 2), '4. служба 333: учёба на паузе и в прогнозе — прогноз = факт', { plan: r.plan, F: r.fc.F, fact: r.fc.fact });
      await done(ctx, errors, 4);
    }

    // ---------- 5. Экран: «×», 345, 337 × 348, часы учёбы ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9705, flags: [...ALLFLAGS, '__adm345On', '__vol348On', '__circ347On'] });
      await study(pg);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 20 });
        // «×» у пункта 348
        const T = s.clock.ticks;
        const keep = window.items348;
        window.items348 = () => [{ ref: { kind: 'marrow348', id: 'bm:97' }, q: { status: 'offered' }, title: 'Вы подошли · регистр доноров', note: 'x', expires: T + 6 }];
        out.before = decisionItems24().some(i => i.ref.kind === 'marrow348');
        (s.notices59 ??= {}).snoozed ??= {}; s.notices59.snoozed['marrow348:bm:97'] = T + 3;
        out.after = decisionItems24().some(i => i.ref.kind === 'marrow348');
        window.items348 = keep;
        // 345: предложение без ответа истекло — запись
        const p = programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor' && !/-(en|fr|ar|hi|tr)$/.test(p.id) && !admission16(p).why.length);
        apply16(p.id); const a = path16().applications.find(q => q.program === p.id); a.roll = 0;
        const tk = s.clock.tasks.find(q => q.kind === 'pathAdmission' && q.application === a.id); if (tk) { tk.state = 'running'; finishTask(tk); }
        out.st0 = a.status; a.expires = s.clock.ticks;
        __month(); __month();
        out.st1 = a.status; out.lapse = !!__rec(/^Место не дождалось ответа · /);
        // 345: виза одобрена, переезда нет — не «идёт»
        path16().permitApplications.push({ id: 'pa97', kind: 'study', source: a.id, country: s.country, status: 'approved' });
        s.fix27597 = s.fix27597 || {}; delete s.fix27597.appr; out.goingNow = going345(a, p);
        s.fix27597.appr = { pa97: s.clock.ticks - 1 }; out.going = going345(a, p);
        // 337 × 348: число отклика с волонтёрством
        const e0 = window.eff337, k0 = window.cvK348;
        window.eff337 = () => ({ m: 14, why: 'search', pen: .2, cut: .05, src: 'gap', from: s.clock.ticks - 14, fresh: null, cv: null, res: null, cc: s.country });
        window.cvK348 = () => .4;
        gapMenu337(); out.gap = $('#modal').textContent; __close();
        window.eff337 = e0; window.cvK348 = k0;
        // 345: часы учёбы с дорогой из городка
        const h0 = window.homeArea288, u0 = window.uniRoad288;
        window.homeArea288 = () => ({ kind: 'village', id: 'x', uni: 20 }); window.uniRoad288 = () => .6;
        out.hours = studyHours276(p); window.homeArea288 = h0; window.uniRoad288 = u0;
        out.hours0 = studyHours276(p);
        return out;
      });
      if (r.error) check(false, '5. экран', r.error);
      else {
        check(r.before && !r.after, '5. «×» у «Вы подошли · регистр доноров» — пункт уходит до срока', r);
        check(r.st0 === 'offered' && r.st1 === 'expired' && r.lapse, '5. 345: «Место не дождалось ответа · Вуз» пишется', r);
        check(r.goingNow === true && r.going === false, '5. 345: виза одобрена в этом месяце — место держат; раньше, а переезда нет — не держат', r);
        check(/12%/.test(r.gap) && /Волонтёрство в перерыве/.test(r.gap), '5. 337 × 348: «Перерыв в работе» — число с волонтёрством и строка о нём', r.gap.slice(0, 400));
        check(Math.abs(r.hours - r.hours0 - .6) < .01, '5. 345: часы учёбы — с дорогой из городка', r);
      }
      await done(ctx, errors, 5);
    }

    // ---------- 6. Записи и мелочи ----------
    if (on(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'in', seed: 9706 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 5 });
        const n0 = s.log.length;
        log('Новость · Тест', 'Электромонтер: появился новый проект.', 'Жизнь другого человека');
        out.news = s.log.length > n0 && s.log[0].title === 'Новость · Тест';
        log('Практика завершена · Уход и здоровье', 'Навык «Уход и здоровье»: было 100, стало 100. Практика даёт прикладной навык.', 'Образование');
        out.practice = s.log[0].title === 'Практика завершена · Уход и здоровье';
        s.log.unshift({ age: s.age, year: s.year, title: 'Разрешение одобрено', text: 'x', tag: 'Миграция' });
        let got = null; const d0 = B27597.decide277; B27597.decide277 = function (cls, ...r) { got = cls; return d0.call(this, cls, ...r); };
        try { decide277('must', 'Разрешение одобрено', false, 'Миграция', 'y'); } finally { B27597.decide277 = d0; }
        out.permit = got;
        s.age = 60; out.adopt = adoptWhy27519({ kind: 'mf', p: null }, 'single'); s.age = 34;
        out.winter = rec298('pvp-07', { p: null }, 'Семья');
        const G = __person('Друг', 90, 80); G.aging58 = { need: 6 };
        out.ask = askCands334({ who: null, help: {}, no: {} }).some(p => p.id === G.id);
        s.clock.running = true; if ($('#modal').open) closeModal(); close348(); out.running = s.clock.running; s.clock.running = false;
        return out;
      });
      if (r.error) check(false, '6. записи', r.error);
      else {
        check(!r.news, '6. «Новость · Имя» о проекте знакомого — рутина, не в «Истории»', r);
        check(!r.practice, '6. «Практика завершена» без прибавки — без записи', r);
        check(r.permit === 'ordinary', '6. документы на пребывание повторно за два года — обычная запись', r.permit);
        check(/Старше 55/.test(r.adopt || ''), '6. усыновление — до 55 лет', r.adopt);
        check(r.winter === false, '6. «Эта зима» — не в жарких странах', r.winter);
        check(r.ask === false, '6. 334: «Попросить помощи» — не у тех, кому самим нужен уход', r);
        check(r.running === true, '6. 348: close348 вне окна время не останавливает', r);
      }
      await done(ctx, errors, 6);
    }

    // ---------- 7. 395.2: потолок недоимки и академический отпуск с выездом ----------
    if (on(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9707 });
      await study(pg);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 20 }); s.job = null;
        const t = tax266(), C = c().cost, cash0 = s.cash;
        // а) налог года выше потолка (3 годовых расходов), старая недоимка — год расходов: старое не списывается
        s.cash = 0; t.business = t.creative = t.rent = 0; t.arrears = C; t.arrP97 = 1; delete t.plan97; s.clock.ticks += 12;
        out.big = { line: taxYear27597(t, C * 10, .3), k: t.arrears / C };
        // б) старая недоимка выше потолка, налог года мал: налог года целиком, старое — до двух годовых расходов
        t.arrears = C * 3; t.arrP97 = 1; delete t.plan97; s.clock.ticks += 12;
        out.small = { line: taxYear27597(t, C * 5, .1), k: t.arrears / C };
        s.cash = cash0; t.arrears = 0; delete t.plan97; delete t.arrP97;
        // в) академический отпуск, выезд из города программы и возвращение — отпуск идёт дальше
        const A = __study(); if (!A) return { ...out, error: 'нет программы' };
        studyStart16(A.a.id, 'self'); __close();
        const st = path16().study; if (!st) return { ...out, error: 'учёба не началась' };
        st.status = 'paused'; st.leave29 = { started: s.clock.ticks, review: s.clock.ticks + 12 }; const L0 = st.leave29.started;
        const home = s.housing.city, other = (cities[s.country] || []).find(c => c !== home);
        __month(); out.leave0 = st.status;
        s.housing.city = other; __month(); __month();
        out.away = { st: st.status, away: !!st.away97, leave: !!st.away97?.leave };
        s.housing.city = home; __month();
        out.back = { st: st.status, leave29: !!st.leave29, started: st.leave29?.started === L0, away: !!st.away97, rec: !!__rec(/^Снова на учёбе · /) };
        // г) выезд без отпуска — по-прежнему: вернулись — учёба снова идёт
        const B = __study(); if (B) {
          studyStart16(B.a.id, 'self'); __close();
          const t2 = path16().study; s.housing.city = other; __month(); const a2 = t2.status;
          s.housing.city = home; __month(); out.plain = { away: a2, back: t2.status };
          // д) 395.5: отпуск был давно и кончился, а отметка leave29 осталась (pauseStudy16 её не снимает) — выезд и возвращение: учёба снова идёт, не отчисляют
          t2.leave29 = { started: s.clock.ticks - 30, review: s.clock.ticks - 18 }; __month(); const l2 = !!t2.leave29;
          s.housing.city = other; __month(); __month(); s.housing.city = home; __month();
          for (let i = 0; i < 4 && path16().study === t2; i++) __month();
          out.stale = { cleared: !l2, st: t2.status, same: path16().study === t2, expel: !!__rec(/^Отчисление · /) };
        }
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '7. 395.2', r.error);
      else {
        check(r.big.k > 4.05 && r.big.k < 4.15 && !/списали/.test(r.big.line), '7а. налог года выше потолка: старая недоимка с пеней не списывается (1,1 + 3 годовых расходов)', r.big);
        check(r.small.k > 2.45 && r.small.k < 2.55 && /Старый долг с пеней упёрся в предел/.test(r.small.line) && /списали/.test(r.small.line), '7б. старое выше потолка: налог года целиком, старое — две годовых суммы, текст о старом долге', r.small);
        check(r.leave0 === 'paused' && r.away.st === 'paused' && r.away.leave, '7в. академический отпуск, выезд — учёба на паузе, отпуск помнится', r);
        check(r.back.st === 'paused' && r.back.leave29 && r.back.started && !r.back.away && !r.back.rec, '7в. вернулись в город программы — отпуск продолжается, срок прежний', r.back);
        check(!r.plain || (r.plain.away === 'paused' && r.plain.back === 'active'), '7г. выезд без отпуска — вернулись, учёба снова идёт', r.plain);
        check(!r.stale || (r.stale.cleared && r.stale.st === 'active' && r.stale.same && !r.stale.expel), '7д. 395.5: старая отметка отпуска при идущей учёбе снимается — выезд и возвращение не отчисляют', r.stale);
        check(!r.bad.length, '7. без NaN', r.bad);
      }
      await done(ctx, errors, 7);
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
