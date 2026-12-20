// Проверки сборки 343 «Своя практика вместо пятидневки» (practice343-data.js, practice343.js).
//   node tools/verify343_practice.js            — с индексом цен 294
//   INF=off node tools/verify343_practice.js    — без индекса
//   BASE=1 — index.html без practice343*.js: проверки нового поведения падают (так было до 343).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, 25 стран, документы.
//  1. Под webdriver без window.__prac343On всё выключено.
//  2. Начать: кто может (проверка «Куда можно» 318), окно — карточка, часы через «Неделя не сходится», запись, строка недели.
//  3. Прогноз = факт: строка «Своя практика · …» и monthlyBudget на ближайший месяц = зачисление; прогон на 6 месяцев вперёд
//     (sim343) = то, что пришло; число на кнопке часов = доход следующего месяца.
//  4. Налог 266: доход копится в tax266().practice343, база — по ставке практики; в день рождения списан, текст называет
//     практику; прогноз видит налог с будущих месяцев практики.
//  5. Занятость и стаж: от 15 ч — owner283 (пособия нет), irrNow283 растёт, перерыв 299 — 0, после закрытия — от конца;
//     стаж в профессии и навык 318 растут; болезнь — половина, поездка — клиенты ждут.
//  6. Образ жизни 282 — доход практики за вычетом её налога.
//  7. «Рассказать знакомым» — число на кнопке = пришедшие; переезд — офлайн-клиенты остались; без права работать — ноль.
//  8. Отрисовка и окна не пишут, месяц и окна не тратят Math.random, NaN нет; продолжение 274 снимает s.practice343.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="practice343(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 343, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__prac343On = 1; }, on);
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 30, job = false) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = job ? generateJob() : null;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
    // Начать практику без окон: черновик → start343 (окно недели не нужно — часы свободны).
    window.__start = (pid, h = 20, price = 'mid', plat = false) => { const d = draftFor343(pid); d.h = h; d.price = price; d.plat = plat; return start343(pid); };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без practice343*.js' : 'код: practice343*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('practice343-data.js'), j = order.indexOf('practice343.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['family340.js', 'divorce341.js', 'mirror342.js'].map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. practice343-data.js и practice343.js — после family340/divorce341/mirror342, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['practice343.js', 'practice343-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку, без перевода строки');
      check(BASE || /life-offline-317\.(10[2-9]|1[1-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.102 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /Своя практика\|Первый клиент/.test(dd) && /Тихий сезон · /.test(dd) && /director277-data\.js\?v=317\.(10[2-9]|1[1-9]\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: классы записей 343, ?v=317.102 или новее');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'practice343-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'practice343-data\.js'/.test(ta), '0. practice343-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /practice343:\s*343/.test(D('tools/order_check.js')), '0. order_check: LATE.practice343');
      const src = BASE ? '' : D('practice343.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('practice343-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.practice343/.test(src), '0. продолжение 274 снимает s.practice343');
      check(BASE || /practice343/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-343.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/practice/plan-343.md')), '0. CLAUDE.md, CHANGES-343.txt, plan-343.md');
      const data = BASE ? null : eval(D('practice343-data.js').replace(/^'use strict';/, '') + ';({C:practice343Country,P:practice343Profs})');
      const ccs = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(BASE || ccs.every(cc => data.C[cc] && data.C[cc].n && data.C[cc].r >= 0 && data.C[cc].r < .5 && /^[ABC]$/.test(data.C[cc].c) && data.C[cc].src), '0. practice343Country — все 25 стран: статус, ставка, уверенность, источник');
      check(BASE || Object.values(data.P).every(p => Array.isArray(p.s) && p.s.length === 12 && p.uh > 0 && p.bill > 0 && p.bill <= 1 && p.prem > 0 && Array.isArray(p.u) && p.u.length === 3), '0. practice343Profs — у каждой профессии сезон на 12 месяцев и числа');
    }

    // ---------- 1. Под webdriver без флага — выключено ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { on: false, seed: 3431 });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        out.cat = (actionCatalog24() || []).some(a => a.id === 'practice343');
        out.amt = typeof amt343 === 'function' ? amt343(s.clock.ticks + 1) : 0;
        out.html = typeof workOverview58 === 'function' ? /practice343/.test(workOverview58()) : false;
        out.why = typeof why343 === 'function';
        if (typeof start343 === 'function') { __start('dogwalker38', 20); }
        for (let i = 0; i < 2; i++) __month();
        out.st = !!(s.practice343?.cur?.n);
        out.got = typeof amt343 === 'function' ? amt343(s.clock.ticks + 1) : 0;
        return out;
      });
      check(r && !r.cat && !r.html && r.amt === 0 && r.got === 0, '1. под webdriver без __prac343On: нет пункта «Найти действие», карточки «Моей работы», дохода', r);
      check(errors.length === 0, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Начать ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3432 });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        out.cat = (actionCatalog24() || []).some(a => a.id === 'practice343');
        const w = __cap(() => practiceMenu343(), /Своя практика/);
        out.list = w && w.o.map(o => [o.label, o.disabled, o.why]);
        out.elec = w && w.o.find(o => o.label === 'Электрик по вызову');
        out.dog = w && w.o.find(o => o.label === 'Выгул собак');
        const sw = __cap(() => startMenu343('dogwalker38'), /Практика · /);
        out.start = sw && sw.o.map(o => o.label);
        // Кнопка «Начать…» — через окно недели (часы помещаются — сразу).
        practiceMenu343(); startMenu343('dogwalker38');
        out.clicked = __click(/^Начать практику · 20 ч\/нед\./);
        if ($('#modal').open) closeModal();
        out.cur = s.practice343?.cur && { pid: s.practice343.cur.pid, h: s.practice343.cur.h, n: s.practice343.cur.n, rep: s.practice343.cur.rep };
        out.rec = __log(/^Своя практика · Выгул собак$/)?.text || '';
        const W = week276(); out.week = W.lines.find(l => l.key === 'practice343');
        out.again = why343('tutor');
        out.card = /СВОЯ ПРАКТИКА/.test(workOverview58());
        // Подросток — нельзя.
        const age = s.age; s.age = 17; out.teen = why343('tutor'); s.age = age;
        // Больше часов, чем помещается, — окно «Неделя не сходится».
        s.job = generateJob(); s.workHours = 40;
        let gated = null; const g = gate276; gate276 = item => { gated = item; return false; };
        setHours343(40); gate276 = g;
        out.gate = gated && { label: gated.label, hours: gated.hours };
        out.hAfter = s.practice343.cur.h;
        return out;
      });
      check(!BASE && r && r.cat && r.dog && !r.dog.disabled, '2. «Найти действие» → «Своя практика»; «Выгул собак» доступен взрослому', r && [r.cat, r.dog]);
      check(!BASE && r && r.elec && r.elec.disabled && r.elec.why, '2. электрик без допуска — серый с причиной (проверка «Куда можно» 318)', r && r.elec);
      check(!BASE && r && r.start && r.start.includes('Начать практику · 20 ч/нед.') && r.start.includes('Часы · 10 ч/нед.') && r.start.includes('Цена · выше рынка') && r.start.some(l => /^Через платформу/.test(l)), '2. окно начала: часы, цена, платформа', r && r.start);
      check(!BASE && r && r.clicked && r.cur && r.cur.pid === 'dogwalker38' && r.cur.h === 20 && r.cur.rep > 0 && /20 ч в неделю/.test(r.rec) && /Налоговый статус/.test(r.rec), '2. «Начать» — практика, запись с часами и налоговым статусом', r && [r.cur, r.rec]);
      check(!BASE && r && r.week && r.week.hours === 20 && /Своя практика · Выгул собак/.test(r.week.label), '2. неделя 276: «Своя практика · Выгул собак» — 20 ч', r && r.week);
      check(!BASE && r && r.again && r.teen && r.card, '2. вторая практика — нельзя, с 18 лет, карточка в «Моей работе»', r && [r.again, r.teen, r.card]);
      check(!BASE && r && r.gate && r.gate.hours === 20 && r.hAfter === 20, '2. больше часов — через «Неделя не сходится», без согласия часы прежние', r && [r.gate, r.hAfter]);
      check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Прогноз = факт ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3433 });
      const r = await ev(pg, () => {
        __adult(30);
        if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        const out = { rows: [] };
        __start('tutor', 30, 'mid', true);
        for (const p of [1, 2, 3, 4, 5]) { const q = __person('Друг', 60, 30); q.city18 = residenceCity(); }
        for (let i = 0; i < 4; i++) __month();
        // Прогноз на 6 месяцев (без действий игрока) = то, что придёт.
        const pred = []; for (let k = 1; k <= 6; k++) pred.push(at27514(k, () => amt343(s.clock.ticks)));
        const L1 = at27514(1, lines27514).inc.find(l => l.id === 'practice343')?.v || 0;
        const mb = monthlyBudget().practice343 || 0;
        const fc = forecast27514(6);
        out.fcInc = fc.map(r => r.inc);
        const got = [];
        for (let k = 1; k <= 6; k++) { s.illness = null; const c0 = s.cash; __month(); got.push(s.practice343.cur.got?.v || 0); out.rows.push(s.practice343.cur.n); }
        out.pred = pred; out.got = got; out.L1 = L1; out.mb = mb;
        // Число на кнопке часов = доход следующего месяца.
        const w = __cap(() => practiceMenu343(), /Своя практика/);
        const b = w && w.o.find(o => o.label === 'Часы · 40 ч/нед.');
        const m = b && /около (.+)$/.exec(b.hint);
        out.hint = b && b.hint;
        const x = JSON.parse(JSON.stringify(s.practice343.cur)); x.h = 40;
        out.hintV = money(income343(x, s.clock.ticks + 1));
        s.practice343.cur.h = 40;
        out.next40 = at27514(1, () => amt343(s.clock.ticks)); __month(); out.got40 = s.practice343.cur.got?.v;
        out.bad = __bad();
        return out;
      });
      const eq = (a, b) => Math.abs(a - b) < 1e-6;
      check(!BASE && r && r.pred && r.pred.every((v, i) => eq(v, r.got[i])) && r.got.some(v => v > 0), '3. прогноз на 6 месяцев (sim343) = то, что пришло', r && [r.pred, r.got]);
      check(!BASE && r && eq(r.L1, r.got[0]) && eq(r.mb, r.got[0]), '3. строка «Своя практика» и monthlyBudget ближайшего месяца = зачисление', r && [r.L1, r.mb, r.got && r.got[0]]);
      check(!BASE && r && r.hint && r.hint.endsWith(r.hintV) && Math.abs(r.next40 - r.got40) < 1e-6, '3. «Часы · 40 ч/нед.» — число на кнопке = доход следующего месяца', r && [r.hint, r.hintV, r.next40, r.got40]);
      check(!BASE && r && r.bad && r.bad.length === 0, '3. NaN нет', r && r.bad);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Налог 266 ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3434, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30);
        if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        const out = {};
        __start('tutor', 30, 'mid', true);
        for (let i = 0; i < 3; i++) __month();
        const t = tax266();
        out.acc = t.practice343 || 0; out.sum = s.practice343.cur.sum;
        out.base = taxBase266(t); out.rate = taxRate266();
        out.part = out.acc * .04 / out.rate;
        // До дня рождения: прогноз налога и факт.
        let guard = 0; while ((s.clock.month + 1) % 12 !== (s.birthMonth ?? 0) && guard++ < 13) __month();
        // Следующий месяц — день рождения. Прогноз месяца: налог.
        const fc = forecast27514(1); out.fcTax = fc[0].tax; out.dbg = { t: tax266(), rate: taxRate266(), base: taxBase266(tax266()), fc0: fc[0] };
        const pend = at27514(1, () => amt343(s.clock.ticks));
        out.expect = Math.round((tax266().practice343 + pend) * .04 + Math.max(0, (taxBase266(tax266()) - tax266().practice343 * .04 / taxRate266())) * taxRate266() + (tax266().arrears || 0) * 1.1);
        s.cash += c().cost;
        __month();
        out.after = tax266().practice343 || 0;
        const e = (s.log || []).slice(0, 15).find(e => /Налог/.test(e.text || '') && (e.title === 'Итоги прожитого года' || e.title === 'Налоги'));
        out.text = e && e.text;
        return out;
      });
      check(!BASE && r && r.acc > 0 && Math.abs(r.acc - r.sum) < 1e-6, '4. доход практики копится в tax266().practice343', r);
      check(!BASE && r && Math.abs(r.base - r.part) < 1e-6, '4. база налога 266 — доход × ставка практики / ставка страны (Россия: 4% вместо 20%)', r && [r.base, r.part]);
            check(!BASE && r && Math.abs(r.fcTax - (r.dbg.fc0.tax294 || 0) - (r.dbg.fc0.tax326 || 0) - r.expect) <= 1, '4. прогноз дня рождения видит налог и с практики будущего месяца', r && [r.fcTax, r.expect]);
      check(!BASE && r && !r.after && r.text && /своя практика — 4%/.test(r.text), '4. в день рождения налог списан, текст называет практику и её ставку', r && [r.after, r.text]);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Занятость, стаж, перерыв, навык ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3435 });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        const x = path16(); x.experience.employment = [{ title: 'Продавец', profession: 'retail', end: s.clock.ticks - 20, months: 30 }];
        out.gap0 = gapMonths299(); out.own0 = owner283();
        const irr0 = irrNow283();
        __start('dogwalker38', 20);
        const exp0 = x.experience.jobs?.dogwalker38 || 0, sk0 = profLevel318('dogwalker38');
        for (let i = 0; i < 6; i++) __month();
        s.practice343.cur.n = cap343(s.practice343.cur);
        out.own = owner283(); out.gap = gapMonths299(); out.irr = irrNow283() - irr0; out.sum = s.practice343.cur.sum;
        out.exp = (x.experience.jobs?.dogwalker38 || 0) - exp0; out.sk = profLevel318('dogwalker38') - sk0;
        out.stage = (s.pension283?.rec?.[s.country]?.m || 0);
        // Меньше 15 ч — подработка, а не занятость.
        s.practice343.cur.h = 10; out.own10 = owner283(); s.practice343.cur.h = 20;
        const n0 = s.practice343.cur.n; s.practice343.cur.n = 0; out.own0c = owner283(); s.practice343.cur.n = n0;
        // Болезнь — половина; поездка — клиенты ждут.
        const T1 = s.clock.ticks + 1, v = amt343(T1);
        s.illness = { name: 'Грипп', severity: 'лёгкая', left: 2, treated: false }; out.sick = amt343(T1) / v; s.illness = null;
        const hk = heroAt278; heroAt278 = () => ({ at: 'trip' }); out.trip = amt343(T1) / v; heroAt278 = hk;
        heroAt278 = () => ({ at: 'lang' }); out.lang = amt343(T1); heroAt278 = hk;
        // Закрыть: перерыв — от конца практики.
        practiceMenu343(); out.closeBtn = __click(/^Закрыть практику$/); out.closeYes = __click(/^Закрыть практику$/);
        if ($('#modal').open) closeModal();
        out.cur = s.practice343.cur; out.rec = __log(/^Практика закрыта · /)?.text || '';
        for (let i = 0; i < 3; i++) __month();
        out.gapAfter = gapMonths299();
        return out;
      });
      check(!BASE && r && r.own0 === false && r.own && r.own10 === false && r.own0c === false, '5. от 15 ч с клиентами — занятость (owner283); 10 ч или без клиентов — нет', r && [r.own0, r.own, r.own10, r.own0c]);
      check(!BASE && r && r.gap0 >= 20 && r.gap === 0 && r.gapAfter === 3, '5. перерыв 299: пока практика — 0, после закрытия — от её конца', r && [r.gap0, r.gap, r.gapAfter]);
      check(!BASE && r && r.sum > 0 && Math.abs(r.irr - r.sum) < 1e-6 && r.stage > 0, '5. стаж 283: доход практики в «нерегулярном», месяцы стажа идут', r && [r.irr, r.sum, r.stage]);
      check(!BASE && r && r.exp > 0 && r.sk > 0, '5. стаж в профессии и навык 318 растут', r && [r.exp, r.sk]);
      check(!BASE && r && Math.abs(r.sick - .5) < 1e-6 && Math.abs(r.trip - (1 - 7 / 30)) < 1e-6 && r.lang === 0, '5. болезнь — половина месяца, поездка — долей дней (неделя — минус 7/30), языковая программа — ноль', r && [r.sick, r.trip, r.lang]);
      check(!BASE && r && r.closeBtn && r.closeYes && r.cur === null && /Вы закрыли практику после \d+ (мес\.|года|лет)/.test(r.rec), '5. «Закрыть практику» — подтверждение, запись', r && [r.closeBtn, r.closeYes, r.rec]);
      check(errors.length === 0, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Образ жизни 282 ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3436, country: 'no' });
      const r = await ev(pg, () => {
        __adult(30);
        __start('tutor', 30, 'mid', true);
        for (let i = 0; i < 4; i++) __month();
        const L = at27514(1, () => lifestyleBase282.lines27514());
        const line = L.inc.find(l => l.id === 'practice343');
        const r1 = at27514(1, () => month282(L)), r0 = at27514(1, () => { const L2 = { ...L, inc: L.inc.filter(l => l.id !== 'practice343') }; return month282(L2); });
        return { v: line && line.v, dReg: r1.reg - r0.reg, dFlow: r1.flow - r0.flow, rate: .32 };
      });
      check(!BASE && r && r.v > 0 && Math.abs(r.dReg - r.v * (1 - r.rate)) < 1e-6 && Math.abs(r.dFlow - r.v) < 1e-6, '6. образ жизни 282: заработок — за вычетом налога практики (Норвегия 32%), поток месяца — целиком', r);
      check(errors.length === 0, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Знакомые, переезд, право работать ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3437 });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        __start('cleaner', 20);
        for (let i = 0; i < 8; i++) { const q = __person('Знакомый', 50, 30); q.city18 = residenceCity(); }
        __month();
        const w = __cap(() => practiceMenu343(), /Своя практика/);
        const b = w && w.o.find(o => o.label === 'Рассказать знакомым');
        out.hint = b && b.hint;
        const m = b && /около (\d+)/.exec(b.hint); out.k = m ? +m[1] : null;
        const n0 = s.practice343.cur.n;
        const plain = JSON.parse(JSON.stringify(s.practice343.cur)), T0 = s.clock.ticks;
        boost343(); if ($('#modal').open) closeModal();
        out.rec = !!__log(/^Рассказали знакомым · /);
        for (let i = 0; i < 2; i++) __month();
        const a = sim343(plain, T0 + 3);
        out.diff = s.practice343.cur.n - a.n;
        const w2 = __cap(() => practiceMenu343(), /Своя практика/);
        out.again = w2 && w2.o.find(o => o.label === 'Рассказать знакомым');
        // Переезд в другой город: офлайн-клиенты остаются.
        const cc = s.country, other = (cities[cc] || []).find(k => k !== residenceCity());
        out.other = other;
        if (other) { s.housing.city = other; out.amtMoved = amt343(s.clock.ticks + 1); __month(); out.nMoved = s.practice343.cur.n; out.recMoved = __log(/^Практика на новом месте · /)?.text || ''; }
        // Без права работать — ноль.
        const rt = rights31; rights31 = () => ({ reside: true, hours: 20, permit: null, reason: [] });
        out.noRight = amt343(s.clock.ticks + 1); out.why = why343('cleaner'); rights31 = rt;
        return out;
      });
      check(!BASE && r && r.k != null && r.diff === r.k && r.rec, '7. «Рассказать знакомым»: число на кнопке = пришедшие за два месяца, запись', r && [r.hint, r.k, r.diff]);
      check(!BASE && r && r.again && r.again.disabled && /снова можно/.test(r.again.why), '7. повторно — серая с датой', r && r.again);
      check(!BASE && r && (!r.other || r.amtMoved === 0 && r.nMoved >= 0 && /остались в прежнем городе/.test(r.recMoved)), '7. переезд: офлайн-клиенты остались, запись', r && [r.other, r.amtMoved, r.recMoved]);
      check(!BASE && r && r.noRight === 0, '7. без права работать (учёба, виза 336) — дохода нет', r && r.noRight);
      check(errors.length === 0, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. Отрисовка не пишет, случайные числа, продолжение ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3438 });
      const r = await ev(pg, () => {
        __adult(30, true);
        const out = {};
        out.started = __start('cleaner', 15);
        for (let i = 0; i < 3; i++) __month();
        try { render(); if (s.job) seen27524(s.job); } catch (e) {}
        const A = SNAP(); let n = __rand();
        try { render(); workOverview58(); practiceMenu343(); if ($('#modal').open) closeModal(); startMenu343('tutor'); if ($('#modal').open) closeModal(); week276(); at27514(1, lines27514); monthlyBudget(); forecast27514(6); owner283(); gapMonths299(); } catch (e) { out.err = String(e); }
        out.rand = n(); out.diff = __diff(A, SNAP());
        // Месяц: зачисление и шаг клиентов — без Math.random.
        n = __rand(); credit343(); s.practice343.cur.got = null; out.randCredit = n();
        n = __rand(); const c = s.practice343.cur; const save = JSON.parse(JSON.stringify(c)); c.t = s.clock.ticks - 1; month343(); out.randStep = n(); s.practice343.cur = save;
        // Продолжение 274.
        const F = JSON.parse(JSON.stringify(s)); const keepT = B343.transformLife274; B343.transformLife274 = () => null; try { transformLife274(F, s); } catch (e) { out.contErr = String(e); } finally { B343.transformLife274 = keepT; } out.cont = 'practice343' in F;
        out.bad = __bad();
        return out;
      });
      if (r && r.error) console.log(r.error);
      check(!BASE && r && !r.err && r.rand === 0 && r.diff && r.diff.length === 0, '8. отрисовка, окна, строки и прогноз ничего не пишут и не тратят Math.random', r && [r.err, r.rand, r.diff]);
      check(!BASE && r && r.randCredit === 0 && r.randStep === 0, '8. зачисление и шаг месяца — без Math.random', r && [r.randCredit, r.randStep]);
      check(!BASE && r && r.cont === false, '8. продолжение 274 снимает s.practice343', r && r.cont);
      check(!BASE && r && r.bad && r.bad.length === 0, '8. NaN нет', r && r.bad);
      check(errors.length === 0, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. По проверке xhigh ----------
    if (want(9)) {
      // 9.1 Налог с практики после переезда — по курсу; сирота после отката не облагается.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 3491, country: 'ru' });
        const r = await ev(pg, () => {
          __adult(30); if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          s.birthMonth = (s.clock.month + 9) % 12;
          __start('tutor', 30, 'mid', true); for (let i = 0; i < 6; i++) { const q = __person('Друг', 60, 30); q.city18 = residenceCity(); }
          for (let i = 0; i < 5; i++) __month();
          const out = {}; const t = tax266(); out.rub = t.practice343; out.cc = t.p343c;
          s.citizenships = [...(s.citizenships || []), 'de']; relocateWithFamily('de', null, 0); __close();
          out.now = s.country; out.fx = fxRate86('ru', 'de');
          out.base = taxBase266(tax266()) - B343.taxBase266.call(null, tax266());
          out.expect = out.rub * out.fx * rate343('de') / taxRate266('de');
          // Сирота: поле пережило день рождения (откат) — не облагается и сбрасывается при зачислении.
          const t2 = tax266(); t2.p343t0 = s.clock.ticks - 20; out.orphanBase = taxBase266(t2) - B343.taxBase266.call(null, t2);
          return out;
        });
        check(!BASE && r && r.cc === 'ru' && r.now === 'de' && r.rub > 0 && Math.abs(r.base - r.expect) < 1e-6, '9.1 налог с практики после переезда в другую страну — по курсу (рубли не облагаются как евро)', r);
        check(!BASE && r && r.orphanBase === 0, '9.1 поле, пережившее день рождения (откат и возврат), не облагается', r && r.orphanBase);
        check(errors.length === 0, '9.1 ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 9.2 Прогноз: налог с практики при нескольких проходах fixes27569; тот же механизм у авторских 326.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4311, country: 'de' });
        const r = await ev(pg, () => {
          __adult(30, true); if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          __start('tutor', 10, 'mid', true); for (let i = 0; i < 6; i++) { const q = __person('Друг', 60, 30); q.city18 = residenceCity(); }
          for (let i = 0; i < 8; i++) __month();
          s.birthMonth = (s.clock.month + 3) % 12; s.cash = c().cost * .15;
          const out = {}; const p0 = fc27569.passes; const fc = forecast27514(6); out.passes = fc27569.passes - p0;
          out.row = fc.find(x => x.tax343 > 0) || null; out.bdTax343 = fc[2].tax343 || 0;
          out.pred = fc.map(x => Math.round(x.cash));
          out.got = []; for (let k = 1; k <= 6; k++) { s.illness = null; __month(); out.got.push(Math.round(s.cash)); }
          // Механизм 326: та же обёртка над lifestyleBase282.forecast27514 — каждая таблица прохода получает налог.
          const keep = lifestyleBase282.forecast27514;
          if (typeof tx326 !== 'undefined') {
            tx326 = { T: s.clock.ticks, bd: s.clock.ticks + 2, due: 1000, done: new WeakSet() };
            const tbl = () => [1, 2, 3].map(k => ({ k, tick: s.clock.ticks + k, tax: 0, cash: 0, notes: [] }));
            const A = lifestyleBase282.forecast27514(3), B = lifestyleBase282.forecast27514(3);
            out.t326 = [A.find(x => x.tick === s.clock.ticks + 2)?.tax326 || 0, B.find(x => x.tick === s.clock.ticks + 2)?.tax326 || 0];
            tx326 = null; void tbl; void keep;
          }
          return out;
        });
        check(!BASE && r && r.passes >= 2 && r.bdTax343 > 0, '9.2 прогноз в несколько проходов (fixes27569) не теряет налог с практики в день рождения', r && [r.passes, r.bdTax343]);
        check(!BASE && r && r.pred && r.pred.slice(0, 4).every((v, i) => Math.abs(v - r.got[i]) <= 2), '9.2 остаток прогноза через день рождения = факт', r && [r.pred, r.got]);
        check(!BASE && r && r.t326 && r.t326[0] === 1000 && r.t326[1] === 1000, '9.2 налог с авторских 326 — в каждой таблице прохода прогноза (прежняя ошибка того же вида)', r && r.t326);
        check(errors.length === 0, '9.2 ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 9.3–9.5 Прогноз = факт: переезд в другой город, травма, короткая поездка; стража — по тику шага.
      for (const MODE of ['city', 'inj', 'trip', 'jail']) {
        const { pg, ctx, errors } = await page(browser, { seed: 4303, country: 'de' });
        const r = await ev(pg, (MODE) => {
          __adult(30); if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          const pid = MODE === 'inj' ? 'cleaner' : 'dogwalker38';
          __start(pid, 30, 'mid', true); for (let i = 0; i < 6; i++) { const q = __person('Друг', 60, 30); q.city18 = residenceCity(); }
          for (let i = 0; i < 8; i++) __month();
          s.cash += c().cost;
          const T = s.clock.ticks, out = { n0: s.practice343.cur.n };
          if (MODE === 'city') { s.housing.city = (cities.de || []).find(k => k !== residenceCity()); }
          if (MODE === 'inj') { const z = incidents56(); z.injury = { id: 'x', kind: 'ankle', status: 'recovering', ends: T + 2 }; }
          if (MODE === 'trip') travel52().trips.push({ id: 'trip343', country: s.country, city: cities[s.country].filter(c => c !== residenceCity())[0], days: 3, comfort: 'standard', companion: null, home: s.country, homeCity: residenceCity(), fee: 0, total53: 0, created: T, departure: T + 1, review: T + 1, status: 'planned', hours: 0, leaveNeed: 0 });
          if (MODE === 'jail') { const J = s.justice91 || (s.justice91 = {}); (J.cases94 || (J.cases94 = [])).push({ id: 'j343', sentence: { kind: 'custody', starts: T + 2, ends: T + 4 } }); }
          out.pred = []; for (let k = 1; k <= 6; k++) out.pred.push(at27514(k, () => amt343(s.clock.ticks)));
          out.got = []; out.rep = [];
          for (let k = 1; k <= 6; k++) { s.illness = null; __month(); out.got.push(s.practice343.cur.got?.v || 0); out.rep.push(s.practice343.cur.rep); }
          return out;
        }, MODE);
        const ok = r && r.pred && r.pred.every((v, i) => Math.abs(v - r.got[i]) < 1e-6);
        const extra = MODE === 'city' ? r && r.got[0] === 0 && r.got[2] > 0 : MODE === 'trip' ? r && r.got[0] > 0 : MODE === 'jail' ? r && r.got[1] === 0 && r.got[2] === 0 && r.got[4] > 0 : r && r.got[1] > r.got[0];
        check(!BASE && ok && extra, '9.' + { city: 3, inj: 5, trip: 4, jail: 4 }[MODE] + ' прогноз = факт: ' + { city: 'переезд в другой город (офлайн-клиенты остались, на новом месте — заново)', inj: 'травма до срока', trip: 'поездка на 3 дня — долей дней, шаг клиентов тот же', jail: 'стража — по тику шага' }[MODE], r && r.pred ? [r.pred.map(Math.round), r.got.map(Math.round)] : r);
        check(errors.length === 0, '9.' + MODE + ' ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 9.6 Учебное разрешение и разрешение на меньше часов; 9.7 соцпомощь; P3: перерыв после закрытия, текст, 277.1,
      // «Неделя не сходится», «Обязательства», банк, пособие.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4306, country: 'de' });
        const r = await ev(pg, () => {
          __adult(30); if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
          const out = {};
          __start('tutor', 40, 'mid', true); for (let i = 0; i < 6; i++) { const q = __person('Друг', 60, 30); q.city18 = residenceCity(); }
          for (let i = 0; i < 14; i++) __month();
          const T1 = s.clock.ticks + 1, c = s.practice343.cur;
          const rt = rights31;
          rights31 = () => ({ reside: true, study: true, hours: 20, permit: { basis: 'study', study: true, country: 'de' }, reason: [] });
          const sp = studyPermit31; studyPermit31 = p => p && p.basis === 'study';
          out.study = [right343('de'), amt343(T1), owner283()];
          rights31 = () => ({ reside: true, study: false, hours: 20, permit: { basis: 'work', work: true, workHours: 20, country: 'de' }, reason: [] });
          out.p20 = [amt343(T1), right343('de', 20)];
          const w = __cap(() => practiceMenu343(), /Своя практика/); out.h40 = w && w.o.find(o => o.label === 'Часы · 40 ч/нед.');
          rights31 = rt; studyPermit31 = sp;
          // 277.1: практика-занятость — не «без работы».
          c.n = cap343(c); const st = s.thoughts2771 || {}; st.jobless = 5; track2771(st, s.clock.ticks); out.jobless = st.jobless;
          // «Неделя не сходится» / «Нагрузка».
          const L = week276(); const lo = lightenOptions276(L, () => {}); out.light = lo.filter(o => /^Своя практика: /.test(o.label)).map(o => [o.label, o.hint]);
          const before = c.h; lo.find(o => o.label === 'Своя практика: 30 ч/нед.')?.fn(); out.hAfter = s.practice343.cur.h; s.practice343.cur.h = before;
          // «Обязательства» 275.76.
          out.commit = (items27576() || []).find(x => x.key === 'practice343');
          // Банк — среднее за год.
          const inc = mortgageIncome2759(); out.bank = inc.parts.find(x => x.key === 'practice343'); out.avg = avg343();
          quiet282++; try { out.quietB = monthlyBudget().practice343; } finally { quiet282--; }
          // Пособие: потеряли работу при практике-занятости — заявка не «навсегда business».
          const stp = st283(); stp.job = { sal: 30000, cc: 'de', tick: s.clock.ticks - 1, title: 'X', until: null };
          const cl = makeClaim283(stp); out.claim = [cl.no, cl.p343];
          // Соцпомощь: доход практики вычитается.
          const keepB = B343.ben283; B343.ben283 = () => ({ pension: 0, ub: 0, assist: 1000, widow: 0, own: 1000, claim: null, calc: null });
          out.assist = [ben283().assist, amt343(s.clock.ticks)]; B343.ben283 = keepB;
          // Перерыв после закрытия — от конца сразу.
          const x = path16(); x.experience.employment = [{ title: 'Продавец', profession: 'retail', end: s.clock.ticks - 40, months: 30 }];
          close343(); if ($('#modal').open) closeModal(); out.closeText = __log(/^Практика закрыта/)?.text;
          out.gaps = []; for (let i = 0; i < 3; i++) { __month(); out.gaps.push(gapMonths299()); }
          return out;
        });
        check(!BASE && r && r.study && r.study[0] === false && r.study[1] === 0 && r.study[2] === false, '9.6 учебное разрешение — права на практику нет: дохода нет, не занятость', r && r.study);
        check(!BASE && r && r.p20 && r.p20[0] === 0 && r.p20[1] === true && r.h40 && r.h40.disabled && /не больше 20 ч/.test(r.h40.why), '9.6 разрешение на 20 ч и практика 40 ч — нет права; «Часы · 40» — серая с причиной', r && [r.p20, r.h40]);
        check(!BASE && r && r.assist && Math.abs(r.assist[0] - Math.max(0, 1000 - r.assist[1])) < 1e-6 && r.assist[1] > 0, '9.7 социальная помощь 283 — за вычетом дохода практики того же месяца', r && r.assist);
        check(!BASE && r && r.gaps && r.gaps[0] === 1 && r.gaps[2] === 3 && /после \d+ (года|лет|мес\.)/.test(r.closeText || ''), '9.P3 перерыв после закрытия — от конца практики сразу; «после N лет»', r && [r.gaps, r.closeText]);
        check(!BASE && r && r.jobless === null, '9.P3 277.1: практика-занятость — не «без работы»', r && r.jobless);
        check(!BASE && r && r.light && r.light.length >= 1 && r.hAfter === 30, '9.P3 «Неделя не сходится»: «Своя практика: N ч/нед.» уменьшает часы', r && [r.light, r.hAfter]);
        check(!BASE && r && r.commit && r.commit.hours > 0 && r.commit.exit && r.commit.exit.label === 'Закрыть практику', '9.P3 «Обязательства» 275.76: строка практики с выходом', r && r.commit);
        check(!BASE && r && r.bank && Math.abs(r.bank.amount - r.avg) < 1e-6 && r.avg > 0 && Math.abs(r.quietB - r.avg) < 1e-6, '9.P3 банк и «по карману» — средний доход практики за год', r && [r.bank, r.avg, r.quietB]);
        check(!BASE && r && r.claim && r.claim[0] !== 'business' && r.claim[1] === 1, '9.P3 потеря работы при практике — пособие не закрыто навсегда', r && r.claim);
        check(errors.length === 0, '9.6 ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
  } catch (e) { console.error(e); fail++; }
  finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
