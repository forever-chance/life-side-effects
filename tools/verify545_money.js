// Проверки сборки 545 «Деньги и работа I» (money545-data.js, money545.js).
//   node tools/verify545_money.js            — с индексом цен 294
//   INF=off node tools/verify545_money.js    — без индекса
//   BASE=1 — index.html без money545*.js: проверки нового поведения падают. ONLY=0,1… — разделы.
//  0. Подключение, офлайн-список, кэш 317.416 и новее, build414, text_audit, order_check, без Math.random и let/var.
//  1. Под webdriver без window.__money545On — s побайтово как без файлов 545 (своё дело, 12 месяцев).
//  2. Своё дело: «Закрыть / Продать в конце месяца» — план, пункт, «Оставить дело», прогноз = факт, тот же итог, что сразу.
//  3. Выходное пособие br, mx, es, tr по причине конца работы: формула, срочный договор (прогноз = факт), уход сам — без пособия.
//  4. «Помогает / Мешает»: factors316 и factors27584 через общий помощник — тот же текст.
//  5. Прогноз: просьба ребёнка с деньгами, которую решит герой 382, — строкой месяца решения; прогноз = факт.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO545 = INDEX0.replace(/<script src="money545(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO545 : INDEX0;
const FL = ['__w353On', '__money344On', '__char382On', '__money411On', '__fix428On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.max(1, Math.abs(b) * 1e-6);

async function page(browser, { country = 'ru', seed = 428, gender = 'f', on = true, index = INDEX, age = '18', lvl = '', c382 = true, m411 = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, lvl, fl, c382, m411]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; if (c382) window.__char382On = 1; if (m411) window.__money411On = 1; if (on) window.__money545On = 1; }, [on, lvl, FL, c382, m411]);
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
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.character43) s.character43.ids = [];
      if (o.calm !== false) { window.createIncident56 = function () { return null; }; }
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев и факт: остаток после каждого месяца, пометки и строки.
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, tick: f.tick })), fact }; };
    window.__lines = (k = 1) => { const L = at27514(k, lines27514); return { inc: L.inc.map(l => l.id + ':' + Math.round(l.v)), out: L.out.map(l => l.id + ':' + Math.round(l.v)) }; };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}
const fcEq = (fc, upto) => !!fc && !fc.error && fc.F.slice(0, upto).every((f, i) => near(f.cash, fc.fact[i]));
// Своё дело «сам», с деньгами на счёте; без окон дела в очереди.
const OPEN = () => {
  window.__biz = (cash = 1e5) => {
    s.cash = Math.max(s.cash, 1e7);
    const type = 'services', sp = Object.keys(enterpriseSpecialties153[type] || {}).find(k => k !== 'school196' && (typeof enterpriseAvailable253 !== 'function' || enterpriseAvailable253(k))) || null;
    if (!startEnterprise152(type, 'Проверка', sp, ownedEnterprises168().length > 0)) return null;
    const b = s.enterprise152; b.mode263 = 'self'; b.staff155 = []; b.fit263 = 1; b.cash = cash;
    s.pending = []; if ($('#modal').open) closeModal(); s.cash = c().cost * 4;
    return b;
  };
  window.__btns = () => [...document.querySelectorAll('#modal button')].map(x => ({ t: x.innerText.trim().replace(/\s+/g, ' '), d: x.disabled }));
  window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(x => re.test(x.innerText.trim().replace(/\s+/g, ' '))); if (!b || b.disabled) return false; b.click(); return true; };
};

(async () => {
  console.log((BASE ? 'BASE: без money545*.js' : 'код: money545*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('money545-data.js'), j = order.indexOf('money545.js'), e = order.indexOf('events542.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > e && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. money545-data.js и money545.js — после events542.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['money545.js', 'money545-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw, '0. offline-assets.json: два файла, одна строка');
    check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 416), '0. имя кэша — life-offline-317.416 или новее');
    check(BASE || /build414=\{name:'(54[5-9]|5[5-9]\d|[6-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 545 и новее');
    check(BASE || /\['545',/.test(D('ui453-data.js')), '0. строка в «Что нового»');
    check(BASE || /LIVE_DATA = \{[^}]*'money545-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'money545-data\.js'/.test(D('tools/text_audit.py')), '0. money545-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /money545: (54[5-9]|5[5-9][0-9])/.test(D('tools/order_check.js')), '0. LATE.money545 = 545');
    const src = BASE ? '' : D('money545.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var)\s/m.test(src), '0. без Math.random, lookbehind и верхних let/var');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5451, on: false, index });
        await pg.evaluate(OPEN);
        const r = await ev(pg, () => { __adult(34, { cashK: 6, job: false }); const b = __biz(); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), b: !!b }; });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEX0), B = await run(NO545);
      const same = !A.r.error && !B.r.error && A.r.snap === B.r.snap;
      let df = ''; if (!same && !A.r.error && !B.r.error) { const a = JSON.parse(A.r.snap), b = JSON.parse(B.r.snap), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); df = out; }
      check(same, '1. без флага — s побайтово как без файлов 545 (своё дело, 12 месяцев)', same ? '' : (A.r.error || B.r.error || df));
      check(A.errors.length === 0, '1. ошибок страницы нет', A.errors.slice(0, 3));
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5452 });
      await pg.evaluate(OPEN);
      const r = await ev(pg, () => {
        const out = {};
        __adult(34, { cashK: 6, job: false }); if (s.inf294) s.inf294.dep = false; const b = __biz(1e5); if (!b) return { error: 'дело не открылось: ' + (typeof enterpriseStartWhy152 === 'function' ? enterpriseStartWhy152() : '') + ' ' + JSON.stringify(Object.keys(enterpriseSpecialties153.services || {}).slice(0, 5)) };
        // а) окно «Закрыть дело?» — вариант «Закрыть в конце месяца»
        show('Закрыть дело?', b.title + ' прекратит работу. Остаток счёта будет распределён по долям.', [{ label: 'Закрыть', fn: () => closeEnterprise152(b.id) }, { label: 'Назад', fn: () => {} }]);
        out.btns = __btns();
        const snap = SNAP();
        out.later = __click(/^Закрыть в конце месяца/i); __close();
        out.plan = !!s.money545?.biz; out.active = b.status === 'active';
        out.item = decisionItems24().some(i => i.ref?.kind === 'biz545');
        out.commit = items27576().some(i => i.key === 'biz545');
        out.line = (at27514(1, lines27514).inc.find(l => l.id === 'biz545') || {}).v || 0;
        out.quote = closeQuote330(b, false).you;
        const F = forecast27514(4); out.F = F.map(f => ({ cash: f.cash, notes: f.notes }));
        out.fact = []; out.closedLog = 0;
        for (let k = 0; k < 4; k++) { const L0 = s.log.length; __month(); out.fact.push(s.cash); out.closedLog += s.log.slice(0, s.log.length - L0).filter(e => e.title === 'Своё дело закрыто').length; if (k === 0) out.after1 = { status: b.status, plan: !!s.money545?.biz }; }
        // б) то же — закрыть сразу: после первого месяца деньги те же
        s = JSON.parse(snap); s.pending = []; s.clock.running = false;
        const b2 = s.enterprise152; selectEnterprise168(b2.id); closeEnterprise152(b2.id); __close();
        __month(); out.nowCash = s.cash;
        // в) «Оставить дело»
        s = JSON.parse(snap); s.pending = []; s.clock.running = false;
        const b3 = s.enterprise152;
        show('Закрыть дело?', b3.title + ' прекратит работу.', [{ label: 'Закрыть', fn: () => {} }, { label: 'Назад', fn: () => {} }]);
        __click(/^Закрыть в конце месяца/i); __close();
        openDecision24('biz545', 'x'); out.qBtns = __btns().map(x => x.t);
        __click(/^Оставить дело/i); __close();
        out.keep = { plan: !!s.money545?.biz, rec: s.log[0]?.title };
        __month(); out.keepActive = s.enterprise152?.status === 'active';
        // г) продать в конце месяца
        s = JSON.parse(snap); s.pending = []; s.clock.running = false;
        const b4 = s.enterprise152; bzSellMenu272(b4); out.sellBtns = __btns().map(x => x.t);
        out.sellLater = __click(/^Продать в конце месяца/i); __close();
        const F2 = forecast27514(3); out.F2 = F2.map(f => ({ cash: f.cash, notes: f.notes })); out.fact2 = [];
        for (let k = 0; k < 3; k++) { __month(); out.fact2.push(s.cash); }
        out.sold = !!b4.sold272 || s.log.some(e => e.title === 'Своё дело продано');
        // д) с долгом дела — только сейчас
        s = JSON.parse(snap); s.pending = []; s.clock.running = false;
        const b5 = s.enterprise152; b5.cash = -5e4;
        show('Закрыть дело?', b5.title + ' прекратит работу.', [{ label: 'Закрыть', fn: () => {} }, { label: 'Назад', fn: () => {} }]);
        out.debtBtn = __btns().find(x => /^Закрыть в конце месяца/i.test(x.t)); __close();
        // е) год режиссёра 277 полон — запись о закрытии в начале месяца всё равно есть (кнопка «Закрыть» пишет её всегда)
        s = JSON.parse(snap); s.pending = []; s.clock.running = false;
        const b6 = s.enterprise152;
        show('Закрыть дело?', b6.title + ' прекратит работу.', [{ label: 'Закрыть', fn: () => {} }, { label: 'Назад', fn: () => {} }]);
        __click(/^Закрыть в конце месяца/i); __close();
        year277(); s.director277.y.n = 12; s.illness = null;
        { const L0 = s.log.length; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); out.fullLog = s.log.slice(0, s.log.length - L0).filter(e => e.title === 'Своё дело закрыто').length; out.fullClosed = b6.status; }
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.btns.some(x => /^Закрыть в конце месяца/i.test(x.t)) && r.later && r.plan && r.active, '2. «Закрыть в конце месяца»: план, дело пока работает', r.btns);
        check(r.item && r.commit, '2. пункт «Ожидают ответа» и строка «Обязательств»', r);
        check(near(r.line, r.quote) && r.line > 0, '2. строка «Закрытие дела» в ближайший месяц = сколько придёт (330)', { line: r.line, quote: r.quote });
        check(r.F[0].notes.includes('закрытие дела'), '2. пометка прогноза «закрытие дела»', r.F[0].notes);
        check(fcEq({ F: r.F, fact: r.fact }, 4), '2. прогноз = факт 4 месяца', { F: r.F.map(f => f.cash), fact: r.fact });
        check(r.after1.status === 'closed' && !r.after1.plan && r.closedLog === 1, '2. дело закрылось в начале следующего месяца, одна запись', r.after1);
        check(near(r.nowCash, r.fact[0]), '2. тот же итог, что «Закрыть» сразу', { now: r.nowCash, later: r.fact[0] });
        check(r.qBtns.some(x => /^Оставить дело/i.test(x)) && !r.keep.plan && r.keep.rec === 'Дело остаётся · Проверка' && r.keepActive, '2. «Оставить дело» — план снят, дело работает', r);
        check(r.sellBtns.some(x => /^Продать в конце месяца/i.test(x)) && r.sellLater && r.sold && fcEq({ F: r.F2, fact: r.fact2 }, 3), '2. «Продать в конце месяца»: продано, прогноз = факт', r);
        check(r.debtBtn && r.debtBtn.d, '2. с долгом дела — серая', r.debtBtn);
        check(r.fullClosed === 'closed' && r.fullLog === 1, '2. год режиссёра полон — запись «Своё дело закрыто» всё равно есть', { closed: r.fullClosed, log: r.fullLog });
        check(r.bad.length === 0, '2. без NaN', r.bad);
      }
      check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3)) {
      const res = {};
      for (const [kind, cc] of [['fixed', 'es'], ['fixed', 'tr'], ['fixed', 'br'], ['fixed', 'mx'], ['quit', 'es'], ['unit', 'es'], ['limit', 'es']]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 5453 });
        res[kind + cc] = await ev(pg, ([kind, cc]) => {
          if (kind === 'limit') {
            // предельный возраст 533: работа кончается в начале месяца; прогноз пособия — та же причина («уволили»), что месяц
            window.__prof533On = 1;
            const lim = limit533[cc].pilot;
            __adult(lim - 1, { cashK: 8 }); s.birthMonth = (s.clock.month + 2) % 12;
            s.job.professionId = 'pilot'; s.job.title = 'Пилот'; s.job.salary = Math.round(c().wage * 1.5); s.job.contract45 = null;
            s.job.workplace = { country: cc, city: residenceCity(), area: 'center' }; s.job.employer = 'Авиакомпания «Проверка»';
            delete s.prof533; __month();
            const T = s.clock.ticks; s.job.t411 = T - 120;
            const due = due533(s.job), n = Math.max(1, due - T);
            const line = (at27514(n, lines27514).inc.find(x => x.id === 'eos411') || {}).v || 0;
            const L0 = s.log.length; for (let k = 0; k < n; k++) __month();
            const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.text);
            const got = rec.length ? Number(String(rec[0]).match(/пособие: ([\d\s\u00a0]+)/)?.[1]?.replace(/\D/g, '')) : 0;
            return { due, T, n, line: Math.round(line), got, rec, job: !!s.job };
          }
          __adult(34, { cashK: 8 });
          s.job.workplace = { country: cc, city: residenceCity(), area: s.job.workplace?.area };
          s.job.employer = s.job.employer || 'ООО «Проверка»';
          __month();
          const T = s.clock.ticks;
          if (kind === 'unit') {
            const S = { t0: T - 36, k: 'u', law: 'es', sal: 12000, cur: cc };
            const pr = path16().experience.employment, out = {};
            for (const [lbl, rec] of [['fired', { type: 'redundancy', end: T }], ['contract', { reason: 'fixed-contract-ended', end: T }], ['quit', { reason: 'quit', end: T }], ['retired', { reason: 'retired283', end: T }]]) {
              pr.push(rec); out[lbl] = { why: eosWhy545(S, T) }; for (const law of ['br', 'mx', 'es', 'tr']) out[lbl][law] = Math.round(eosV545(law, 36, 12000, out[lbl].why)); pr.pop();
            }
            out.long = Math.round(eosV545('mx', 200, 12000, 'quit'));
            // закрытое дело 312 в месяц пособия — не конец работы: причина по срочному договору, а не «ушли сами»
            pr.push({ type: 'closedBiz', end: T }); out.biz = eosWhy545({ ...S, fx: T }, T); pr.pop();
            out.cap = Math.round(eosV545('es', 300, 12000, 'fired'));
            return out;
          }
          s.job.t411 = T - 20;
          if (kind === 'quit') {
            company18();
            quitAsk2732(() => {}, () => {}); [...document.querySelectorAll('#modal button')].find(x => /^Уволиться в конце месяца/i.test(x.innerText.trim()))?.click(); if ($('#modal').open) closeModal();
            const line = (at27514(1, lines27514).inc.find(x => x.id === 'eos411') || {}).v || 0;
            const L0 = s.log.length; __month(); __month();
            return { line, rec: s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).length, job: !!s.job };
          }
          const end = T + 4;
          s.job.contract45 = { type: 'fixed', from: T - 20, until: end, d305: end, retry: end };
          const F = forecast27514(6), fc = { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact: [] };
          const line = (at27514(4, lines27514).inc.find(x => x.id === 'eos411') || {}).v || 0;
          let salEnd = null; const L0 = s.log.length;
          for (let k = 0; k < 6; k++) { if (s.clock.ticks === end - 1 && s.job) salEnd = s.job.salary; __month(); fc.fact.push(s.cash); }
          const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.title + ' — ' + e.text);
          return { fc, rec, line, salEnd, job: !!s.job, months: 24 };
        }, [kind, cc]);
        check(errors.length === 0, '3. ' + kind + ' ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const DAYS = { es: 12, tr: 30, br: 31.2, mx: 0 };
      for (const cc of ['es', 'tr', 'br', 'mx']) {
        const R = res['fixed' + cc], exp = R && R.salEnd && R.salEnd / 12 / 30 * DAYS[cc] * R.months / 12;
        const ok = cc === 'mx' ? R && !R.line && R.rec.length === 0 : R && Math.abs(R.line - exp) <= Math.max(1, exp * 1e-6) && R.rec.length === 1;
        // случайные события жизни (кража, приглашение) прогноз не знает: месяц пособия и следующий не дают новой разницы
        const dd = R && R.fc && !R.fc.error ? R.fc.F.map((f, i) => R.fc.fact[i] - f.cash) : null, tol = d => Math.max(2, Math.abs(d) * .01);
        const fcOk = dd && Math.abs(dd[3] - dd[2]) <= tol(dd[2]) && Math.abs(dd[4] - dd[3]) <= tol(dd[3]);
        check(!BASE && ok && fcOk, '3. ' + cc + ': конец срочного договора — пособие по закону (' + DAYS[cc] + ' дн./год), прогноз = факт в месяц пособия', R && { line: R.line, exp, rec: R.rec, fc: R.fc });
      }
      const q = res.quites;
      check(!BASE && q && !q.error && !q.line && q.rec === 0 && !q.job, '3. es: ушли сами — пособия нет', q);
      const u = res.unites;
      check(!BASE && u && !u.error && u.fired.why === 'fired' && u.contract.why === 'contract' && u.quit.why === 'quit' && u.retired.why === 'retired', '3. причина — по записи истории работ', u);
      check(!BASE && u && u.fired.br === 4370 && u.fired.mx === 4200 && u.fired.es === 2000 && u.fired.tr === 3000 && u.quit.br === 0 && u.quit.es === 0 && u.quit.mx === 0 && u.contract.mx === 0 && u.long > 0 && u.cap === 12000, '3. формула: дни за год, разовые дни, предел, стаж', u);
      check(!BASE && u && u.biz === 'contract', '3. закрытое дело в месяц пособия — причина не меняется', u && u.biz);
      const lm = res.limites;
      check(!BASE && lm && !lm.error && lm.line > 0 && Math.abs(lm.line - lm.got) <= 1 && !lm.job, '3. es: предельный возраст 533 — пособие «уволили», прогноз = месяц', lm);
      check(!BASE && /Испании/.test(res.fixedes?.rec?.[0] || '') && /Турции/.test(res.fixedtr?.rec?.[0] || '') && /FGTS/.test(res.fixedbr?.rec?.[0] || ''), '3. в записи — закон своей страны', [res.fixedes?.rec, res.fixedtr?.rec, res.fixedbr?.rec]);
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5454 });
      const r = await ev(pg, () => {
        if (typeof B545 === 'undefined') return { none: true };
        const keys316 = Object.keys(T316.factor), keys584 = Object.keys(TX27584.factor);
        let n = 0, bad = []; let a = 12345;
        const rnd = () => { a = (a * 1103515245 + 12345) >>> 0; return a / 4294967296; };
        const P = s.people.find(p => p.alive) || { name: 'Нина' };
        for (let i = 0; i < 300; i++) {
          const f1 = keys316.filter(() => rnd() < .5).map(k => [k, (rnd() - .5) * .3]);
          const f2 = keys584.filter(() => rnd() < .5).map(k => [k, (rnd() - .5) * .3]);
          const x1 = factors316(P, f1), y1 = B545.factors316(P, f1), x2 = factors27584(P, f2), y2 = B545.factors27584(P, f2);
          n++; if (x1 !== y1 || x2 !== y2) bad.push([x1, y1, x2, y2]);
        }
        const h = helpPick436([['a', .3], ['b', .1], ['c', -.2], ['d', .01]], k => k.toUpperCase(), { sign: 1 });
        return { n, bad: bad.slice(0, 3), h, line: helpLine436(['А'], ['Б']), rows: helpRows436(['А'], []) };
      });
      check(!BASE && r && !r.none && r.n === 300 && r.bad.length === 0, '4. factors316 и factors27584 через helpPick436 — тот же текст', r);
      check(!BASE && r && JSON.stringify(r.h) === '["A","B"]' && r.line === 'Помогает: А. Мешает: Б.' && r.rows.length === 1, '4. helpPick436, helpLine436, helpRows436', r);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(5)) {
      const run = async (index) => {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5455, lvl: 'much', index });
        const r = await ev(pg, () => {
          __adult(36, { cashK: 12 });
          const P = person('Партнер', 37, 'm'); P.cohabit = true; P.partnerSince = s.year - 12; P.married = true; P.city18 = residenceCity(); P.country = s.country; s.people.push(P); enrichPerson(P);
          const k = person('Ребенок', 9, 'f'); k.parentId = P.id; k.birth49 = { method: 'birth', parents: ['player', P.id] }; k.bond = 75; k.city18 = residenceCity(); k.country = s.country; s.people.push(k); enrichPerson(k); familySchoolState();
          const a = childState55(k); a.clubs = [];
          const type = Object.keys(clubsCatalog19).find(t => clubAgeForChild55(k, t) && clubsCatalog19[t].fee > 0);
          a.interests = [type, ...a.interests.filter(t => t !== type)];
          const z = childhood55(); z.requests = z.requests.filter(q => q.person !== k.id);
          const q = childOffer55(k, 'club'); if (!q) return { error: 'нет просьбы' };
          s.pending = []; if ($('#modal').open) closeModal();
          const F = forecast27514(4), fact = [];
          for (let i = 0; i < 4; i++) { __month(); fact.push(s.cash); }
          return { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact, st: q.status, choice: q.choice, club: childState55(k).clubs.map(m => m.type + ':' + m.status), type, exp: q.expires, T0: s.clock.ticks - 4 };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEX0);
      const r = A.r;
      check(!r.error && r.st !== 'offered', '5. просьбу о секции решил сам герой (немного больше — «заметно»)', r);
      const joined = r.club && r.club.some(x => /:active$/.test(x));
      const d = r.F ? r.F.map((f, i) => r.fact[i] - f.cash) : [];
      check(!BASE && !r.error && joined && d.every(x => Math.abs(x) <= 1) && r.F.some(f => f.notes.some(n => /секция/.test(n))), '5. «да» — секция; взнос в прогнозе с месяца после решения, прогноз = факт', { F: r.F?.map(f => f.cash), fact: r.fact, notes: r.F?.map(f => f.notes), club: r.club, choice: r.choice });
      check(A.errors.length === 0, '5. ошибок страницы нет', A.errors.slice(0, 3));
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
