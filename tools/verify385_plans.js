// Проверки сборки 385 «Свои планы» (plans385-data.js, plans385.js).
//   node tools/verify385_plans.js            — с индексом цен 294
//   INF=off node tools/verify385_plans.js    — без индекса
//   BASE=1 — index.html без plans385*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__plans385On — s побайтово как без файлов 385 (30 месяцев с 18 лет, «заметно», цели).
//  2. Поиск работы: без работы и с целью «работа» герой сам включает поиск (запись), отклики идут прежним поиском 299;
//     выключили поиск — сам не включает; при оффере, который ждёт ответа, — ничего; «нет» — ничего; NaN нет.
//  3. Своё дело: копит, решает (план через полгода, пункт «Свой план», строка «Финансов»), прогноз = факт на 8 месяцев,
//     дело открыто в свой месяц; отмена плана — ничего не открыто; при болезни — не решает; «немного» — не решает.
//  4. Учёба: в 16 лет — план, в 17 — заявка apply16 (запись); жить вместе — просьба 377 в свой месяц.
//  5. По проверке: повод перепроверяется в месяц шага (цель отпущена, расставание — план тихо уходит); дата «в марте»;
//     болезнь в месяц шага — шаг на месяц позже, прогноз = факт; 351 — трата не дважды; на пособии дело не задумывается;
//     выход на работу — не «выключили поиск»; школьник переехал в другую страну — заявки нет.
//  6. 385.1 «Своё жильё»: план с объявлением, прогноз = факт до единицы (шаг и аренда после), денег не хватает,
//     объявление занято, переехали сами, по карману ничего, «немного».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO385 = INDEX0.replace(/<script src="plans385(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO385 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 385, gender = 'f', on = true, index = INDEX, money = false, lvl = 'much' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__plans385On = 1; } }, on);
  await ctx.addInitScript(l => { window.__auto325Lvl = l; window.__move377On = 1; }, lvl);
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
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

function SETUP() {
  window.__goal = (kind, ctx = {}) => {
    let g = null; try { g = setGoal296(kind === 'together' ? 'together:' + ctx.pid : kind, kind, ctx); } catch (e) {}
    if (!g) { const G = goals296(); g = { id: 'goal' + (++G.n), key: kind === 'together' ? 'together:' + ctx.pid : kind, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 36, snap: {}, status: 'active' }; G.list.push(g); }
    return !!g;
  };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без plans385*.js' : 'код: plans385*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('plans385-data.js'), j = order.indexOf('plans385.js'), v = order.indexOf('view383.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > v && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k) && ORD.tail(order, v, k) && ORD.tail(order, order.indexOf('char382.js'), k), '0. plans385-data.js и plans385.js — после view383.js, перед nk390, fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['plans385.js', 'plans385-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по порядку');
      check(BASE || /life-offline-317\.(16[1-9]|1[7-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.161 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'plans385-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'plans385-data\.js'/.test(D('tools/text_audit.py')), '0. plans385-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('plans385.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('plans385-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.plans385/.test(src), '0. продолжение 274 снимает s.plans385');
      check(BASE || /\['answer',\{fn:'plans385'\}\]/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(16[1-9]|1[7-9]\d|[2-9]\d\d)/.test(INDEX0), '0. запись — ответ (источник plans385), director277-data.js ?v поднят');
      check(BASE || /\['plans385','Свои планы'\]/.test(D('fixes351-data.js')), '0. «Что изменилось» 351 — подпись «Свои планы»');
      check(BASE || /plans385: 385/.test(D('tools/order_check.js')), '0. order_check: LATE.plans385');
      check(BASE || /plans385/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-385.txt')), '0. CLAUDE.md и CHANGES-385.txt');
    }
    // ---------- 1. без флага — побайтово ----------
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 3851 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => { __adult(28, { job: false }); __goal('work'); __goal('business'); s.cash = c().cost * 40; for (let i = 0; i < 30; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO385, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__plans385On — s побайтово как без файлов 385 (30 мес., «заметно», цели работа и своё дело)', typeof a.r === 'string' && typeof b.r === 'string' ? (await (async () => { const bb = await page(browser, { index: INDEX0, on: false }); const d = await ev(bb.pg, ([A, B]) => __diff(A, B), [a.r, b.r]); await bb.ctx.close(); return d; })()) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    // ---------- 2. поиск работы ----------
    if (want(2)) {
      const b = await page(browser, { lvl: 'some' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(28, { job: false }); __goal('work'); const x = path16(); x.search = false; x.searchView78 = null; x.searchTouched305 = 1; /* 305 «первая работа» — не трогает: поиск «уже трогали» */
        const out = {};
        let i = 0; for (; i < 12 && !x.search; i++) __month();
        out.on = x.search; out.months = i; out.rec = __titles(80).filter(t => /^Вы решили сами · Искать работу/.test(t)).length;
        for (let k = 0; k < 6; k++) __month();
        out.apps = (x.jobApplications || []).length;
        // вы выключили — сам не включает
        x.search = false; for (let k = 0; k < 10; k++) __month(); out.off = x.search;
        out.bad = __bad(); out.plans = JSON.parse(JSON.stringify(s.plans385 || null));
        return out;
      });
      check(r.on && r.rec === 1, '2. без работы, цель «работа», «немного»: герой сам включил поиск, запись «Вы решили сами · Искать работу»', r);
      check(BASE || r.apps > 0, '2. отклики идут прежним поиском 299', r);
      check(BASE || r.off === false, '2. выключили поиск, который включил герой, — сам не включает', r);
      check(!r.bad?.length, '2. NaN нет', r.bad);
      // висит оффер — ничего
      const r2 = await ev(b.pg, () => {
        __adult(30, { job: false }); const x = path16(); x.search = false; x.searchView78 = null; x.searchTouched305 = 1; s.plans385 = null; __goal('work');
        x.jobApplications.push({ id: 'jobapp-t385', vacancy: { id: 'v', title: 'Тест', profession: 'cook16', country: s.country, salary: 1000 }, status: 'offered', expires: s.clock.ticks + 3 });
        for (let k = 0; k < 6; k++) { x.jobApplications.forEach(a => { if (a.id === 'jobapp-t385') { a.status = 'offered'; a.expires = s.clock.ticks + 3; } }); __month(); } return { on: x.search };
      });
      check(r2.on === false, '2. оффер ждёт вашего ответа — поиск сам не включается', r2);
      const r3 = await ev(b.pg, () => {
        __adult(30, { job: false }); const x = path16(); x.search = false; x.searchView78 = null; x.jobApplications = []; s.plans385 = null; __goal('work'); window.__auto325Lvl = 'off';
        for (let k = 0; k < 8; k++) __month(); window.__auto325Lvl = 'some'; return { on: x.search };
      });
      check(r3.on === false, '2. «Самостоятельность · нет» — ничего', r3);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 3. своё дело, прогноз = факт ----------
    if (want(3)) {
      const b = await page(browser, { lvl: 'much', seed: 3853 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(34); s.workHours = 20; if (s.job) s.job.hours28 = 20; __goal('business'); s.cash = c().cost * 30;
        const out = {}; let i = 0;
        for (; i < 18 && !s.plans385?.plan; i++) __month();
        const pl = s.plans385?.plan; out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null; out.months = i;
        out.rec = __titles(40).filter(t => /^Вы решили сами · Своё дело/.test(t)).length;
        out.item = decisionItems24().some(it => it.ref?.kind === 'plan385');
        // прогноз на 8 месяцев = факт, дело открывается внутри окна
        const T = s.clock.ticks; out.fc = __fcFact(8); out.at = pl ? pl.at - T : null;
        out.line = out.fc.F.some(f => f.notes.includes('свой план: своё дело'));
        out.owned = typeof ownedEnterprises168 === 'function' ? ownedEnterprises168().length : 0;
        out.open = __titles(80).includes('Открыто своё дело');
        out.bad = __bad();
        return out;
      });
      check(r.plan && r.plan.k === 'biz' && r.plan.d === 6 && r.rec === 1, '3. копит и решает: план «Своё дело» через полгода, запись «Вы решили сами · Своё дело»', r);
      check(r.item, '3. план — пунктом «Ожидают ответа» «Свой план · …»', r);
      const ok = r.fc && r.fc.F.every((f, i) => Math.abs(f.cash - r.fc.fact[i]) <= 2);
      check(ok, '3. прогноз = факт на 8 месяцев (дело открыто внутри окна)', r.fc ? r.fc.F.map((f, i) => f.label + ' ' + Math.round(f.cash) + '/' + Math.round(r.fc.fact[i]) + ' ' + f.notes.join(';')) : r);
      check(r.line && r.owned === 1 && r.open, '3. в свой месяц дело открыто (пометка прогноза, запись «Открыто своё дело»)', r);
      check(!r.bad?.length, '3. NaN нет', r.bad);
      // отмена плана
      const r2 = await ev(b.pg, () => {
        __adult(34); s.enterprise152 = null; s.otherEnterprises168 = []; s.plans385 = null; s.workHours = 20; if (s.job) s.job.hours28 = 20; __goal('business'); s.cash = c().cost * 30;
        for (let i = 0; i < 18 && !s.plans385?.plan; i++) __month();
        const pl = s.plans385?.plan; if (!pl) return { no: 1 };
        openDecision24('plan385', pl.id); const lab = __labels(); __click(/^Отменить план/);
        const at = pl.at; for (let i = 0; i < 8; i++) __month();
        return { lab, at, again: s.plans385.plan && s.plans385.plan.k === 'biz', plan: s.plans385.plan, owned: ownedEnterprises168().length, rec: __titles(60).some(t => /^План отменён/.test(t)) };
      });
      check(!r2.again && r2.owned === 0 && r2.rec, '3. «Отменить план» — дело не открыто, запись «План отменён», то же сам не задумывает', r2);
      // болезнь — не решает; «немного» — не решает
      const r3 = await ev(b.pg, () => {
        __adult(34); s.enterprise152 = null; s.otherEnterprises168 = []; s.plans385 = null; __goal('business'); s.cash = c().cost * 30; window.__auto325Lvl = 'some';
        for (let i = 0; i < 12; i++) __month(); const some = !!s.plans385?.plan;
        window.__auto325Lvl = 'much'; const ill = []; for (let i = 0; i < 12; i++) { s.clock.running = false; __room(); s.illness = { name: 'Грипп', left: 2 }; advanceMonth(); s.pending = []; ill.push(!!s.plans385?.plan); }
        s.illness = null; return { some, ill: ill.some(Boolean) };
      });
      check(r3.some === false && r3.ill === false, '3. «немного» и болезнь — своё дело не задумывается', r3);
      check(!b.errors.length, '3. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 4. учёба и жить вместе ----------
    if (want(4)) {
      const b = await page(browser, { lvl: 'some', seed: 3854 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(16, { job: false, home: false }); s.job = null; s.cash = c().cost; path16().applications = [];
        const out = {}; let i = 0;
        for (; i < 12 && !s.plans385?.plan; i++) __month();
        const pl = s.plans385?.plan; out.plan = pl ? { k: pl.k, at: pl.at - s.clock.ticks } : null;
        for (let k = 0; k < 14 && s.plans385?.plan; k++) __month();
        out.apps = path16().applications.map(a => a.status);
        out.rec = __titles(80).filter(t => /^Вы решили сами · Подать на учёбу|^Не вышло/.test(t));
        out.bad = __bad(); return out;
      });
      check(r.plan && r.plan.k === 'study', '4. в 16 лет герой сам задумал поступление', r);
      check(r.apps?.length >= 1, '4. в свой месяц — заявка apply16', r);
      check(!r.bad?.length, '4. NaN нет', r.bad);
      const r2 = await ev(b.pg, () => {
        window.__auto325Lvl = 'much'; __adult(30); s.plans385 = null; const P = __partner({ trust: 95 }); __goal('together', { pid: P.id }); s.cash = c().cost * 6;
        let i = 0; for (; i < 18 && !s.plans385?.plan; i++) __month();
        const pl = s.plans385?.plan; const why = typeof toPartnerWhy377 === 'function' ? toPartnerWhy377(P) : '?';
        for (let k = 0; k < 8 && s.plans385?.plan; k++) __month();
        return { pl: pl ? pl.k : null, why, titles: __titles(80).filter(t => /Вы решили сами|Переезд к партнёру|Пока порознь|Теперь живёте вместе|Не вышло/.test(t)), hist: s.plans385?.hist };
      });
      check(r2.pl === 'together' || r2.why, '4. «заметно», цель «жить вместе»: план, в свой месяц — просьба 377 (или 377 объяснил, почему нельзя)', r2);
      check(!b.errors.length, '4. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 5. по проверке: повод, пособие, болезнь, даты, страна, поиск после работы, 351 ----------
    if (want(5)) {
      const b = await page(browser, { lvl: 'much', seed: 3853, country: 'de' });
      await b.pg.evaluate(SETUP);
      await b.pg.evaluate(() => {
        window.__toPlan = () => { for (let i = 0; i < 24 && !s.plans385?.plan; i++) __month(); return s.plans385?.plan || null; };
        window.__reset = () => { s.enterprise152 = null; s.otherEnterprises168 = []; s.plans385 = null; goals296().list = []; };
        window.__m2 = () => { __close(); s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
      });
      const r = await ev(b.pg, () => {
        const out = {};
        // а) цель отпущена до шага — дело не открывается, записи «Не вышло» нет, паузы нет
        __adult(34); s.workHours = 20; if (s.job) s.job.hours28 = 20; __reset(); __goal('business'); s.cash = c().cost * 30;
        let pl = __toPlan(); out.a0 = !!pl;
        if (pl) { const g = goals296().list.find(x => x.kind === 'business' && x.status === 'active'); close296(g, 'drop'); out.aItem = decisionItems24().some(i => i.ref?.kind === 'plan385'); while (s.clock.ticks < pl.at + 1) __month(); out.aOwned = ownedEnterprises168().length; out.aRec = __titles(30).some(t => /^Не вышло/.test(t)); out.aNo = Object.keys(s.plans385.no || {}).length; }
        // б) дата — «в марте 2049», цена в карточке = списание месяца шага
        __adult(34); s.workHours = 20; if (s.job) s.job.hours28 = 20; __reset(); __goal('business'); s.cash = c().cost * 30;
        pl = __toPlan();
        if (pl) {
          out.bText = s.log.find(e => /^Вы решили сами · Своё дело/.test(e.title))?.text || '';
          out.bNote = decisionItems24().find(i => i.ref?.kind === 'plan385')?.note || '';
          openDecision24('plan385', pl.id); out.bCard = __modal(); closeModal();
          // в) болезнь в месяц шага — шаг на месяц позже, прогноз = факт (болезнь — по сроку)
          while (s.clock.ticks < pl.at - 2) __month();
          s.illness = { name: 'Грипп', left: 3 };
          const F = forecast27514(5), fact = [], cash0 = s.cash; let c0 = null;
          for (let k = 0; k < 5; k++) { const o = s.cash; __m2(); fact.push(s.cash); if (c0 == null && ownedEnterprises168().length) c0 = { k, cost: o - s.cash }; }
          out.cFc = F.map((f, i) => Math.round(f.cash) + '/' + Math.round(fact[i]) + ' ' + f.notes.join(';'));
          out.cOk = F.every((f, i) => Math.abs(f.cash - fact[i]) <= 2);
          out.cOpen = c0; out.cAt = pl.at; out.cOwned = ownedEnterprises168().length;
          // г) «Что изменилось» в месяц шага: строка «Свой план» не идёт в «Обычный месяц»
          out.d351 = typeof plan351 === 'function' ? plan351().out.some(x => /^Свой план/.test(x[0])) : null;
        }
        // д) пособие по безработице — своё дело не задумывается
        __adult(34); __reset(); __goal('business'); s.cash = c().cost * 30; const fake = ownBenefit283; ownBenefit283 = () => 500;
        for (let i = 0; i < 12; i++) __month(); out.eBen = !!s.plans385?.plan; ownBenefit283 = fake;
        // е) расставание до «жить вместе» — план тихо уходит, пауза не ставится
        __adult(30); __reset(); const P = __partner({ trust: 95 }); __goal('together', { pid: P.id }); s.cash = c().cost * 6;
        pl = __toPlan(); out.f0 = pl?.k || toPartnerWhy377(P);
        if (pl) { __month(); endPair27579(P, 'hero'); __month(); out.fItem = decisionItems24().some(i => i.ref?.kind === 'plan385'); while (s.clock.ticks < pl.at + 1) __month(); out.fRec = __titles(30).some(t => /^Не вышло/.test(t)); out.fNo = Object.keys(s.plans385.no || {}).length; }
        out.bad = __bad();
        return out;
      });
      check(r.a0 && r.aOwned === 0 && !r.aRec && !r.aNo && r.aItem === false, '5. цель отпущена — пункт пропал, дело не открыто, без «Не вышло» и паузы', r);
      check(/в [а-я]+е \d{4}/.test(r.bText || '') && /^в /.test(r.bNote || '') && /в [а-я]+е \d{4}/.test(r.bCard || ''), '5. дата — «в марте 2049» в записи, пункте и карточке', [r.bText, r.bNote, r.bCard]);
      check(r.cOk && r.cOpen && r.cOwned === 1, '5. болезнь в месяц шага — шаг откладывается, прогноз = факт (болезнь по сроку)', r.cFc);
      check(r.d351 === false, '5. «Что изменилось»: строки «Свой план» нет в «Обычном месяце» (трата не дважды)', r.d351);
      check(r.eBen === false, '5. на пособии своё дело не задумывается (пособие ушло бы)', r);
      check(r.f0 !== 'together' || (r.fItem === false && !r.fRec && !r.fNo), '5. расставание — план тихо ушёл, без «Не вышло» и паузы', r);
      check(!r.bad?.length, '5. NaN нет', r.bad);
      // ж) поиск выключил выход на работу — после потери работы герой снова включает
      const j = await ev(b.pg, () => {
        window.__auto325Lvl = 'some'; __adult(28, { job: false }); __reset(); __goal('work'); const x = path16(); x.search = false; x.searchView78 = null; x.searchTouched305 = 1;
        for (let i = 0; i < 12 && !x.search; i++) __month();
        const on1 = x.search; s.job = generateJob(); x.search = false; __month(); __month(); s.job = null; __goal('work');
        let m = 0; for (; m < 12 && !x.search; m++) __month(); window.__auto325Lvl = 'much'; return { on1, on2: x.search, m, off: s.plans385.jobOff };
      });
      check(j.on1 && j.on2 && j.off == null, '5. выход на работу — не «вы выключили поиск»: потеряли работу — поиск снова сам', j);
      check(!b.errors.length, '5. ошибок страницы нет', b.errors);
      await b.ctx.close();
      // з) школьник: семья переехала в другую страну — заявки в вуз прежней страны нет
      const c2 = await page(browser, { lvl: 'some', seed: 3854, country: 'ru' });
      await c2.pg.evaluate(SETUP);
      const k = await ev(c2.pg, () => {
        __adult(16, { job: false, home: false }); s.job = null; s.cash = c().cost; path16().applications = [];
        for (let i = 0; i < 12 && !s.plans385?.plan; i++) __month();
        const pl = s.plans385?.plan; if (!pl) return { noplan: 1 };
        try { relocateWithFamily('de', parents17()[0]?.id, 0); } catch (e) {}
        for (let i = 0; i < 16 && s.plans385?.plan; i++) __month();
        return { cc: s.country, apps: path16().applications.map(a => a.program), rec: __titles(40).filter(t => /^Не вышло/.test(t)) };
      });
      check(k.noplan || (k.cc !== 'ru' && !k.apps.some(p => /^ru-/.test(p)) && !k.rec.length), '5. школьник переехал в другую страну — заявки в вуз прежней страны нет', k);
      await c2.ctx.close();
    }
    // ---------- 6. 385.1: своё жильё — прогноз = факт ----------
    if (want(6)) {
      const PREP = () => {
        window.__home = (o = {}) => {
          __adult(o.age ?? 26, { home: false }); s.workHours = 40; s.plans385 = null; s.lease27576 = null;
          s.pets = (s.pets || []).filter(p => !(p && p.alive !== false && typeof familyPetMine270 === 'function' && familyPetMine270(p)));
          if (s.housing?.mode !== 'parents') {
            const P = s.people.find(p => p.alive !== false && ['Мать', 'Отец'].includes(p.role));
            if (P) { P.country = s.country; P.city18 = residenceCity(); P.inner.trust = 90; s.cash = c().cost * 3; try { moveHome('parents', residenceCity(), 'suburb', null, P.id); } catch (e) {} }
          }
          __close(); s.cash = c().cost * (o.cashK ?? 6); __goal('home');
          return s.housing?.mode;
        };
        window.__planHome = () => { for (let i = 0; i < 24 && !s.plans385?.plan; i++) __month(); return s.plans385?.plan || null; };
      };
      // а) главное: решает, прогноз = факт до единицы, переезд по объявлению из плана (рынок к этому времени обновился)
      const b = await page(browser, { lvl: 'much', seed: 38516 });
      await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
      const r = await ev(b.pg, () => {
        const out = { mode0: __home() };
        const pl = __planHome(); if (!pl) return { ...out, noplan: 1, plans: s.plans385 };
        out.plan = { k: pl.k, d: pl.at - s.clock.ticks, id: pl.x.q?.id, rent: pl.x.q?.rent, city: pl.x.city };
        out.rec = __titles(40).filter(t => /^Вы решили сами · Своё жильё/.test(t)).length;
        out.item = decisionItems24().some(it => it.ref?.kind === 'plan385');
        // прогноз на 8 месяцев, денежные строки месяца шага
        const T = s.clock.ticks, at = pl.at;
        const rows = forecast27514(8); out.rowNote = rows.find(f => f.tick === at)?.notes || [];
        const line = at27514(at - T, () => (lines27514().out || []).find(l => l.id === 'plans385')?.v || 0, rows.find(f => f.tick === at - 1)?.cash);
        out.line = line;
        const F = rows.map(f => f.cash), fact = []; let stepCash = null, inMarket = null, spent = null;
        for (let k = 0; k < 8; k++) {
          if (s.clock.ticks + 1 === at) { inMarket = Object.values(s.housingMarket41?.markets || {}).some(m => m.listings.some(x => x.id === pl.x.q.id && x.expires > s.clock.ticks + 1)); stepCash = s.cash; }
          const L = s.log.length; __month(); fact.push(s.cash);
          const n = s.log.slice(0, s.log.length - L); const nw = n.find(e => e.title === 'Новый адрес'); if (nw) spent = nw.text;
        }
        out.F = F; out.fact = fact; out.at = at - T;
        out.inMarket = inMarket; out.spent = spent;
        out.mode = s.housing.mode; out.lid = s.housing.listing41?.id; out.rentNow = s.housing.listing41?.rent;
        out.fail = __titles(80).filter(t => /^Не вышло/.test(t));
        out.bad = __bad();
        return out;
      });
      check(r.mode0 === 'parents' && r.plan && r.plan.k === 'home' && r.plan.d === 6 && r.plan.id && r.rec === 1, '6а. живёт у родителей, цель «другое жильё», «заметно»: план «Своё жильё» через полгода с объявлением в плане, запись', r);
      check(r.item, '6а. план — пунктом «Свой план · Своё жильё»', r);
      check(r.line > 0 && r.rowNote.includes('свой план: своё жильё'), '6а. в месяце шага — строка цены (переезд и залог) и пометка прогноза', { line: r.line, note: r.rowNote });
      check(r.F && r.F.every((f, i) => Math.abs(f - r.fact[i]) < 1), '6а. прогноз = факт до единицы на 8 месяцев (шаг и аренда после него)', r.F ? r.F.map((f, i) => Math.round(f) + '/' + Math.round(r.fact[i])) : r);
      check(r.mode === 'rent' && r.lid === r.plan?.id && r.rentNow === r.plan?.rent, '6а. снято то самое объявление из плана, аренда та же', r);
      check(r.inMarket === false, '6а. к месяцу шага объявления на рынке уже нет — шаг идёт по условиям плана', r);
      check(!r.fail?.length && !r.bad?.length, '6а. без «Не вышло» и NaN', r);
      // б) денег не хватает: прогноз заранее видит, что шага не будет (за два месяца до шага счёт пустеет)
      const r2 = await ev(b.pg, () => {
        __home({ cashK: 6 }); const pl = __planHome(); if (!pl) return { noplan: 1 };
        while (s.clock.ticks < pl.at - 2) __month();
        s.cash = c().cost / 12 * .5;
        const rows = forecast27514(3), F = rows.map(f => f.cash), fact = [];
        const note = rows.find(f => f.tick === pl.at)?.notes || [];
        const line = rows.find(f => f.tick === pl.at);
        for (let k = 0; k < 3; k++) { __month(); fact.push(s.cash); }
        return { F, fact, note, mode: s.housing.mode, fail: __titles(40).filter(t => /^Не вышло · Своё жильё/.test(t)).length, plan: s.plans385.plan };
      });
      check(!r2.noplan && r2.F.every((f, i) => Math.abs(f - r2.fact[i]) < 1), '6б. денег не хватает: прогноз = факт (строки цены и переезда нет)', r2.F ? r2.F.map((f, i) => Math.round(f) + '/' + Math.round(r2.fact[i])) : r2);
      check(r2.mode === 'parents' && r2.fail === 1 && r2.note.includes('свой план «своё жильё» не выйдет'), '6б. остаётесь у родителей, «Не вышло · Своё жильё», пометка прогноза заранее', r2);
      // в) объявление уже занято (тот же id в списке снятых): шаг честно не выходит, прогноз это видит
      const r3 = await ev(b.pg, () => {
        __home(); const pl = __planHome(); if (!pl) return { noplan: 1 };
        while (s.clock.ticks < pl.at - 2) __month();
        housingState41().used.push(pl.x.q.id);
        const rows = forecast27514(3), F = rows.map(f => f.cash), fact = [];
        const note = rows.find(f => f.tick === pl.at)?.notes || [];
        for (let k = 0; k < 3; k++) { __month(); fact.push(s.cash); }
        return { F, fact, note, mode: s.housing.mode, fail: s.log.filter(e => /^Не вышло · Своё жильё/.test(e.title)).slice(0, 1).map(e => e.text) };
      });
      check(!r3.noplan && r3.F.every((f, i) => Math.abs(f - r3.fact[i]) < 1) && r3.mode === 'parents' && /жилья по карману/.test(r3.fail[0] || '') && r3.note.includes('свой план «своё жильё» не выйдет'), '6в. объявление уже занято: «Не вышло · Своё жильё» (жилья нет), прогноз = факт и пометка заранее', r3);
      // г) герой переехал сам: план тихо уходит, пункта нет, строки нет
      const r4 = await ev(b.pg, () => {
        __home(); const pl = __planHome(); if (!pl) return { noplan: 1 };
        s.cash = c().cost * 6; moveHome('rent', residenceCity(), 'center'); __close(); const L0 = s.log.length;
        const item = decisionItems24().some(it => it.ref?.kind === 'plan385');
        const rows = forecast27514(8), F = rows.map(f => f.cash), fact = [];
        for (let k = 0; k < 8; k++) { __month(); fact.push(s.cash); }
        return { item, F, fact, plan: s.plans385.plan, fail: s.log.slice(0, s.log.length - L0).filter(e => /^Не вышло/.test(e.title)).length, why: s.plans385.hist.at(-1)?.why };
      });
      check(!r4.noplan && !r4.item && !r4.plan && !r4.fail && r4.why === 'gone' && r4.F.every((f, i) => Math.abs(f - r4.fact[i]) < 1), '6г. переехали сами: план тихо снят, без «Не вышло», прогноз = факт', r4);
      // д) по карману ничего нет — плана нет; «немного» — не задумывает
      const r5 = await ev(b.pg, () => {
        __home(); const keep = window.rentCap27525; window.rentCap27525 = () => 1; const pl = __planHome(); window.rentCap27525 = keep;
        __home(); window.__auto325Lvl = 'some'; const pl2 = __planHome(); window.__auto325Lvl = 'much';
        return { pl: !!pl, pl2: !!pl2, bad: __bad() };
      });
      check(r5.pl === false && r5.pl2 === false, '6д. по карману объявлений нет — плана нет; «немного» — своё жильё не задумывает', r5);
      check(!b.errors.length, '6. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
