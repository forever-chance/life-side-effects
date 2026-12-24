// Проверки сборки 412 «Свои планы II» (plans412-data.js, plans412.js).
//   node tools/verify412_plans.js            — с индексом цен 294
//   INF=off node tools/verify412_plans.js    — без индекса
//   BASE=1 — index.html без plans412*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, класс записей, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__plans412On — s побайтово как без файлов 412 (30 мес. с 18 лет, «заметно», цели).
//  2. Поездка: цель → план через полгода (пункт, строка) → бронь bookTravel52 → оплата при отъезде; прогноз = факт.
//  3. Занятие: цель → клуб joinClub19 по увлечению; прогноз = факт (взнос с месяца после шага).
//  4. Язык страны: «заметно» — курс (прогноз = факт), «немного» — бесплатная практика.
//  5. Снова питомец: план, обустройство и уход в прогнозе = факт; партнёр против — нельзя.
//  6. «Год без сигарет»: мечта → пауза; экономия в прогнозе = факт; вы вернули привычку — сам не возвращается.
//  7. «Чаще видеться»: дело «Чаще видеться» с человеком цели 342.
//  8. Навык для работы («заметно»): курс-обновление или практика, когда без навыка не берут.
//  9. Ребёнок: «Предложить год подготовки» партнёру (без зачатия).
// 10. «нет», отмена плана, болезнь; запись — приписка к записи события (408), «Не вышло».
// 11. Жизнь 18→50 на «заметно» без ошибок и NaN.
// 12. Прогноз из месяца перед шагом и за два до него (k=1 без cash) = факт — по каждому виду с деньгами.
// 13. По проверке: питомцу не хватает часов — шага и строки нет; ваша отмена курса языка.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO412 = INDEX0.replace(/<script src="plans412(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO412 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 412, gender = 'f', on = true, index = INDEX, money = false, lvl = 'much' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__plans412On = 1; } }, on);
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
  window.__goal = (kind, ctx = {}, key) => {
    key = key || (kind === 'language' ? 'language:' + ctx.lang : kind === 'see342' ? 'see342:' + ctx.pid : kind);
    const G = goals296(); G.list = G.list.filter(x => x.key !== key);
    const g = { id: 'goal' + (++G.n), key, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 60, snap: typeof snap296 === 'function' ? snap296(kind, ctx) : {}, status: 'active' };
    G.list.push(g); return g;
  };
  window.__pat = (key, kind, ctx = {}) => { const G = goals296(); G.pats[key] = { t: s.clock.ticks, last: s.clock.ticks, kind, ctx, n: 3 }; };
  window.__keepPat = () => { const G = s.goals296; if (G) for (const p of Object.values(G.pats || {})) if (p) p.last = s.clock.ticks; };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
  window.__toPlan = (k, n = 24) => { for (let i = 0; i < n && !(s.plans412?.plan && (!k || s.plans412.plan.k === k)); i++) { __keepPat(); __month(); } const p = s.plans412?.plan; return p && (!k || p.k === k) ? p : null; };
  window.__fc = (n) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __keepPat(); __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  window.__fcOk = (r, tol = 2) => r.F.every((f, i) => Math.abs(f.cash - r.fact[i]) <= tol);
  window.__fcShow = r => r.F.map((f, i) => f.label + ' ' + Math.round(f.cash) + '/' + Math.round(r.fact[i]) + ' ' + f.notes.join(';') + ' [' + r.logs[i].join('|') + ']');
}
const fcShow = r => r && r.F ? r.F.map((f, i) => f.label + ' ' + Math.round(f.cash) + '/' + Math.round(r.fact[i]) + ' ' + f.notes.join(';')) : r;
const fcOk = (r, tol = 2) => !!(r && r.F && r.F.every((f, i) => Math.abs(f.cash - r.fact[i]) <= tol));

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без plans412*.js' : 'код: plans412*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('plans412-data.js'), j = order.indexOf('plans412.js'), f8 = order.indexOf('fixes408.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f8 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90) && ORD.tail(order, order.indexOf('plans385.js'), f90), '0. plans412-data.js и plans412.js — после fixes408.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['plans412.js', 'plans412-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(raw), '0. offline-assets.json: оба файла, по порядку, одна строка');
      check(BASE || /life-offline-317\.(24[7-9]|2[5-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.247 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'plans412-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'plans412-data\.js'/.test(D('tools/text_audit.py')), '0. plans412-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('plans412.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('plans412-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.plans412/.test(src), '0. продолжение 274 снимает s.plans412');
      check(BASE || /\['answer',\{fn:'plans412'\}\]/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(24[7-9]|2[5-9]\d|[3-9]\d\d)/.test(INDEX0), '0. запись — ответ (источник plans412), director277-data.js ?v поднят');
      check(BASE || /\['plans412','Свои планы'\]/.test(D('fixes351-data.js')), '0. «Что изменилось» 351 — подпись «Свои планы»');
      check(BASE || /plans412: 412/.test(D('tools/order_check.js')), '0. order_check: LATE.plans412');
      check(BASE || /plans412/.test(D('CLAUDE.md').split('\n## ')[0]) && /Свои планы II с 412/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-412.txt')), '0. CLAUDE.md (верхняя строка и раздел) и CHANGES-412.txt');
      check(BASE || /verify412_plans/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify412_plans');
    }
    // ---------- 1. без флага — побайтово ----------
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 4121 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => {
          __adult(28); __goal('travel'); __goal('hobby'); __goal('pet'); s.hobbies.photo = { interest: 80, sessions: 0 };
          s.cash = c().cost * 40; for (let i = 0; i < 30; i++) __month(); delete s.savedAt; return SNAP();
        });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO412, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__plans412On — s побайтово как без файлов 412 (30 мес., «заметно», цели поездка, занятие, питомец)', typeof a.r === 'string' && typeof b.r === 'string' ? (await (async () => { const bb = await page(browser, { index: INDEX0, on: false }); const d = await ev(bb.pg, ([A, B]) => __diff(A, B), [a.r, b.r]); await bb.ctx.close(); return d; })()) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    // ---------- 2. поездка ----------
    if (want(2)) {
      const b = await page(browser, { lvl: 'much', seed: 4122 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); __goal('travel'); s.cash = c().cost * 12;
        const out = {}; const pl = __toPlan('travel');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null;
        out.rec = __titles(40).filter(t => /^Вы решили сами · Поездка/.test(t)).length;
        out.item = decisionItems24().some(it => it.ref?.kind === 'plan412');
        out.fc = __fc(9);
        out.trip = (s.travel52?.trips || []).filter(t => t.plans412).map(t => ({ st: t.status, fee: t.fee, paid: t.paid }));
        out.note = s.log.find(e => e.self412)?.text || '';
        out.bad = __bad(); out.hist = s.plans412?.hist;
        return out;
      });
      check(!BASE && r.plan && r.plan.k === 'travel' && r.plan.d === 6 && r.rec === 1, '2. цель «поездка»: план через полгода, запись «Вы решили сами · Поездка»', r);
      check(!BASE && r.item, '2. план — пунктом «Ожидают ответа» «Свой план · …»', r);
      check(!BASE && fcOk(r.fc), '2. прогноз = факт на 9 месяцев (бронь и оплата при отъезде внутри окна)', fcShow(r.fc));
      check(!BASE && r.trip?.length === 1 && r.trip[0].paid > 0 && ['away', 'completed'].includes(r.trip[0].st), '2. поездка забронирована прежней bookTravel52 и оплачена при отъезде', r.trip);
      check(!BASE && r.fc.F.some(f => f.notes.includes('свой план: поездка')), '2. пометка прогноза «свой план: поездка» в месяц отъезда', fcShow(r.fc));
      check(!BASE && /собственный план|Задумали сами|не дожидаясь вас/.test(r.note), '2. запись брони — с припиской «свой план» (408: одна запись)', r.note);
      check(!r.bad?.length, '2. NaN нет', r.bad);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 3. занятие ----------
    if (want(3)) {
      const b = await page(browser, { lvl: 'some', seed: 4123 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); __goal('hobby'); s.hobbies.photo = { interest: 90, sessions: 2 }; s.cash = c().cost * 6;
        const out = {}; const pl = __toPlan('hobby');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null;
        out.fc = __fc(9);
        out.clubs = (s.clubs19?.memberships || []).map(m => ({ type: m.type, st: m.status, paid: m.totalPaid }));
        out.bad = __bad();
        // вы вышли из клуба, в который записался герой, — сам туда не возвращается
        const m = (s.clubs19?.memberships || []).find(m => m.status === 'active');
        if (m) { m.status = 'left'; }
        __goal('hobby'); for (let i = 0; i < 12; i++) { __keepPat(); __month(); }
        out.again = !!s.plans412?.plan && s.plans412.plan.k === 'hobby'; out.no = s.plans412?.no?.hobby != null;
        return out;
      });
      check(!BASE && r.plan && r.plan.x.type === 'photo', '3. цель «занятие», увлечение фото: план — «Фотоклуб»', r);
      check(!BASE && fcOk(r.fc), '3. прогноз = факт на 9 месяцев (взнос с месяца после шага)', fcShow(r.fc));
      check(!BASE && r.clubs.some(m => m.type === 'photo' && m.st === 'active'), '3. в свой месяц — запись в клуб joinClub19', r.clubs);
      check(!BASE && !r.again && r.no, '3. вы вышли из клуба — герой сам не записывается снова', r);
      check(!r.bad?.length, '3. NaN нет', r.bad);
      check(!b.errors.length, '3. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 4. язык страны ----------
    if (want(4)) {
      const b = await page(browser, { lvl: 'much', seed: 4124, country: 'de' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); const x = path16(); x.native = ['ru']; x.languages = { ru: 6, de: 1 }; s.cash = c().cost * 6;
        __goal('language', { lang: 'de' });
        const out = {}; const pl = __toPlan('language');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null;
        out.fc = __fc(8);
        out.task = (s.clock.tasks || []).filter(t => t.kind === 'pathLanguage').map(t => t.label);
        out.rec = s.log.filter(e => /^Вы решили сами · Язык/.test(e.title)).map(e => e.text);
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan && r.plan.x.mode === 'course' && r.plan.d === 6, '4. «заметно», цель «язык страны» (немецкий): план — курс через полгода', r);
      // tol 3: в январе у этой жизни прогноз и факт расходятся на 2,3 и без плана (проверено отменой плана)
      check(!BASE && fcOk(r.fc, 3), '4. прогноз = факт на 8 месяцев (оплата курса в месяц шага)', fcShow(r.fc));
      check(!BASE && r.task.length === 1, '4. в свой месяц — курс languageTask16', r);
      check(!r.bad?.length, '4. NaN нет', r.bad);
      const r2 = await ev(b.pg, () => {
        window.__auto325Lvl = 'some'; s.plans412 = null; s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'pathLanguage'); __goal('language', { lang: 'de' }); s.cash = c().cost * 6;
        const pl = __toPlan('language'); const c0 = s.cash; const at = pl?.at;
        for (let i = 0; i < 4 && s.plans412?.plan; i++) { __keepPat(); __month(); }
        window.__auto325Lvl = 'much';
        return { pl: pl ? { mode: pl.x.mode, d: at } : null, task: (s.clock.tasks || []).filter(t => t.kind === 'pathLanguage').map(t => t.label) };
      });
      check(!BASE && r2.pl && r2.pl.mode === 'practice' && r2.task.length === 1, '4. «немного» — бесплатная практика', r2);
      check(!b.errors.length, '4. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 5. питомец ----------
    if (want(5)) {
      const b = await page(browser, { lvl: 'much', seed: 4125 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); s.pets = []; __goal('pet'); s.cash = c().cost * 6;
        const out = {}; const pl = __toPlan('pet');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null;
        out.fc = __fc(9);
        out.pets = (s.pets || []).filter(p => p.alive).map(p => ({ kind: p.kind, name: p.name, payer: petHousehold183(p).payer }));
        out.rec = s.log.filter(e => e.self412).map(e => e.title);
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan && r.plan.x.src === 'shelter' && r.plan.d === 6, '5. «заметно», цель «снова питомец»: план — из приюта через полгода', r);
      check(!BASE && fcOk(r.fc), '5. прогноз = факт на 9 месяцев (обустройство в месяц шага и уход потом)', fcShow(r.fc));
      check(!BASE && r.pets.length === 1 && r.pets[0].payer === 'player', '5. в свой месяц — питомец дома (completePet38), уход платите вы', r.pets);
      check(!BASE && r.rec.includes('Дома появился новый жилец'), '5. запись «Дома появился новый жилец» — с припиской', r.rec);
      check(!r.bad?.length, '5. NaN нет', r.bad);
      const r2 = await ev(b.pg, () => {
        __adult(30); s.pets = []; s.plans412 = null; __goal('pet'); s.cash = c().cost * 6;
        const P = __partner(); P.cohabit = true; const keep = window.petView291; window.petView291 = () => 'forbid';
        const pl = __toPlan('pet', 18); window.petView291 = keep;
        return { pl: !!pl };
      });
      check(!BASE && r2.pl === false, '5. партнёр, с которым живёте, против — питомца сам не заводит', r2);
      check(!b.errors.length, '5. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 6. «год без сигарет» ----------
    if (want(6)) {
      const b = await page(browser, { lvl: 'much', seed: 4126 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); window.createIncident56 = () => null; /* кражи — случай, их прогноз не видит */ const h = habits78().smoke; h.strength = 3; h.used = s.clock.ticks; delete h.mode; s.cash = c().cost * 6;
        __pat('quit:smoke', 'quit', { habit: 'smoke' });
        const out = {}; const pl = __toPlan('quit');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null;
        out.fc = __fc(6);
        out.mode = habits78().smoke.mode;
        out.rec = s.log.filter(e => /^Вы решили сами · Без сигарет/.test(e.title)).map(e => e.text);
        // вы вернули привычку — герой сам не ставит паузу снова
        /* вы вернули обычный режим (не срыв: с шага не употребляли) */ delete habits78().smoke.mode; habits78().smoke.strength = 3; habits78().smoke.used = (s.plans412.made?.quit?.t ?? s.clock.ticks) - 1;
        for (let i = 0; i < 10; i++) { __pat('quit:smoke', 'quit', { habit: 'smoke' }); __month(); habits78().smoke.used = s.clock.ticks; }
        out.again = habits78().smoke.mode || null; out.no = s.plans412?.no?.quit != null;
        // срыв паузы (затянулись после шага) — не ваша отмена: герой может поставить паузу снова
        s.plans412.no = {}; s.plans412.last = null; s.plans412.made = {}; const h2 = habits78().smoke; h2.strength = 3; h2.used = s.clock.ticks; delete h2.mode;
        const p2 = __toPlan('quit'); if (p2) { while (s.plans412.plan) { __pat('quit:smoke', 'quit', { habit: 'smoke' }); __month(); } }
        const mt = s.plans412.made?.quit?.t; delete habits78().smoke.mode; habits78().smoke.used = s.clock.ticks; __month();
        out.slipNo = s.plans412.no?.quit != null; out.slipMade = mt;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan && r.plan.x.mode === 'pause' && r.plan.d === 2, '6. мечта «год без сигарет», «заметно»: план — пауза через 2 месяца', r);
      check(!BASE && fcOk(r.fc), '6. прогноз = факт на 6 месяцев (после паузы привычка не стоит денег)', fcShow(r.fc));
      check(!BASE && r.mode === 'pause' && r.rec.length >= 2, '6. в свой месяц — режим «Пауза», своя запись «Вы решили сами · Без сигарет»', r);
      check(!BASE && !r.again && r.no, '6. вы вернули привычку — герой сам паузу не ставит', r);
      check(!BASE && r.slipMade != null && !r.slipNo, '6. срыв паузы (употребили после шага) — не ваша отмена', r);
      check(!r.bad?.length, '6. NaN нет', r.bad);
      check(!b.errors.length, '6. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 7. «чаще видеться» ----------
    if (want(7)) {
      const b = await page(browser, { lvl: 'some', seed: 4127 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30);
        const F = person('Друг', 31, 'f', s.country); s.people.push(F); try { enrichPerson(F); } catch (e) {}
        F.role = 'Друг'; F.alive = true; F.city18 = residenceCity(); F.country = s.country; F.bond = 70; F.inner.trust = 70;
        __goal('see342', { pid: F.id, name: F.name, n: 0, need: 4 });
        const out = {}; const pl = __toPlan('see');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: pl.x } : null;
        __month();
        out.task = (s.clock.tasks || []).filter(t => t.kind === 'visit' && t.targetId === F.id).length;
        for (let i = 0; i < 4; i++) __month();
        out.n = goals296().list.find(g => g.kind === 'see342')?.ctx?.n ?? goals296().closed.find(g => g.kind === 'see342')?.ctx?.n;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan && r.plan.d === 1 && r.task === 1, '7. цель «чаще видеться»: план на следующий месяц — дело «Чаще видеться» с этим человеком', r);
      check(!BASE && r.n >= 1, '7. встреча засчитана цели 342', r);
      check(!r.bad?.length, '7. NaN нет', r.bad);
      check(!b.errors.length, '7. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 8. навык для работы ----------
    if (want(8)) {
      const b = await page(browser, { lvl: 'much', seed: 4128 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(32, { job: false }); s.cash = c().cost * 6; path16().languages[country16[s.country][0]] = 6;
        let prof = null;
        for (const p of professions16) {
          let w; try { w = jobEligibility16(fakeVac318(p)).why.filter(x => !/^Работодатель не нанимает/.test(x)); } catch (e) { continue; }
          if (w.length === 1 && /^Профессиональная подготовка от/.test(w[0]) && profSpec318(p.id)) { prof = p.id; break; }
        }
        if (!prof) return { noprof: 1 };
        __goal('work', { prof, none: true });
        const out = { prof }; const pl = __toPlan('work');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks, x: { mode: pl.x.mode, sp: pl.x.sp } } : null;
        out.fc = __fc(pl ? pl.at - s.clock.ticks + 2 : 3);
        out.task = (s.clock.tasks || []).filter(t => ['refresh318', 'practice318'].includes(t.kind)).map(t => t.kind);
        out.bad = __bad();
        return out;
      });
      check(!BASE && !r.noprof && r.plan && r.plan.k === 'work', '8. «заметно», цель «работа», без навыка не берут: план подтянуть навык', r);
      check(!BASE && fcOk(r.fc), '8. прогноз = факт (курс-обновление — в месяц шага)', fcShow(r.fc));
      check(!BASE && r.task.length === 1, '8. в свой месяц — практика или курс-обновление 318', r);
      check(!r.bad?.length, '8. NaN нет', r.bad);
      check(!b.errors.length, '8. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 9. ребёнок ----------
    if (want(9)) {
      const b = await page(browser, { lvl: 'some', seed: 4129 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(29); const P = __partner({ married: true }); P.cohabit = true; P.childConsent = true; P.childrenWish = 'yes';
        __goal('kids'); s.cash = c().cost * 6;
        const out = {}; const pl = __toPlan('kids');
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks } : null;
        for (let i = 0; i < 4 && s.plans412?.plan; i++) { __keepPat(); __month(); }
        out.prep = parentState65().prep?.status || null;
        out.birth = !!s.familyLife?.birth;
        out.rec = s.log.filter(e => e.self412).map(e => e.title);
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan && r.plan.k === 'kids' && r.plan.d === 3, '9. цель «ребёнок», партнёр хочет: план — разговор через 3 месяца', r);
      check(!BASE && r.prep === 'preparing' && !r.birth, '9. в свой месяц — «Год на подготовку к родительству», без зачатия', r);
      check(!BASE && r.rec.length === 1, '9. запись прежней функции — с припиской', r);
      check(!r.bad?.length, '9. NaN нет', r.bad);
      check(!b.errors.length, '9. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 10. «нет», отмена, болезнь, «Не вышло» ----------
    if (want(10)) {
      const b = await page(browser, { lvl: 'much', seed: 41210 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const out = {};
        __adult(30); __goal('travel'); s.cash = c().cost * 12; window.__auto325Lvl = 'off';
        for (let i = 0; i < 12; i++) { __keepPat(); __month(); } out.off = !!s.plans412?.plan; window.__auto325Lvl = 'much';
        // болезнь — не задумывает
        const ill = []; for (let i = 0; i < 10; i++) { s.clock.running = false; __room(); s.illness = { name: 'Грипп', left: 2 }; advanceMonth(); s.pending = []; ill.push(!!s.plans412?.plan); } s.illness = null; out.ill = ill.some(Boolean);
        // отмена плана
        const pl = __toPlan('travel'); out.pl = !!pl;
        if (pl) { openDecision24('plan412', pl.id); out.lab = __labels(); __click(/^Отменить план/); }
        for (let i = 0; i < 10; i++) { __keepPat(); __month(); }
        out.trips = (s.travel52?.trips || []).length; out.again = !!s.plans412?.plan && s.plans412.plan.k === 'travel';
        out.cancelRec = __titles(80).some(t => /^План отменён · Поездка/.test(t));
        // «Не вышло»: денег к сроку нет
        s.plans412.no = {}; s.plans412.last = null; s.cash = c().cost * 12;
        const p2 = __toPlan('travel'); out.p2 = !!p2;
        if (p2) { while (s.clock.ticks < p2.at - 1) { __keepPat(); __month(); } s.cash = 1; __keepPat(); __month(); }
        out.fail = __titles(40).filter(t => /^Не вышло · Поездка/.test(t)).length;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.off === false, '10. «Самостоятельность · нет» — ничего', r);
      check(!BASE && r.ill === false, '10. при болезни своих планов нет', r);
      check(!BASE && r.pl && r.lab?.some(l => /^Отменить план/.test(l)) && r.trips === 0 && !r.again && r.cancelRec, '10. «Отменить план» — поездки нет, запись «План отменён», сам не задумывает', r);
      check(!BASE && r.p2 && r.fail === 1, '10. денег к сроку нет — «Не вышло · Поездка»', r);
      check(!r.bad?.length, '10. NaN нет', r.bad);
      check(!b.errors.length, '10. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 11. жизнь 18→50 ----------
    if (want(11)) {
      const b = await page(browser, { lvl: 'much', seed: 41211 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const kinds = ['travel', 'hobby', 'pet', 'kids', 'work'];
        s.cash = c().cost * 2; const t0 = Date.now(); let n = 0;
        for (let m = 0; m < 32 * 12 && !s.dead; m++) {
          if (m % 24 === 6) { try { __goal(kinds[(m / 24 | 0) % kinds.length]); } catch (e) {} }
          s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
          n++;
        }
        return { age: s.age, n, z: s.plans412 ? { n: s.plans412.n, ok: s.plans412.ok, hist: s.plans412.hist.slice(-12) } : null, bad: __bad(), err: window.__err412 || null };
      });
      check(r.n >= 380 && !r.err, '11. жизнь 18→50 на «заметно» прошла без ошибок 412', r);
      check(!BASE && r.z && Object.values(r.z.n || {}).reduce((a, b) => a + b, 0) > 0, '11. за жизнь герой сам задумывал свои планы', r.z);
      check(!r.bad?.length, '11. NaN нет', r.bad);
      check(!b.errors.length, '11. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 12. прогноз из месяца перед шагом (T = a0−1 и a0−2) ----------
    if (want(12)) {
      const SET = { hobby: { lvl: 'some', seed: 4123 }, pet: { lvl: 'much', seed: 4125 }, travel: { lvl: 'much', seed: 4122 }, quit: { lvl: 'much', seed: 4126 }, language: { lvl: 'much', seed: 4124, country: 'de' }, work: { lvl: 'much', seed: 4128 } };
      for (const K of Object.keys(SET)) {
        const b = await page(browser, SET[K]);
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, (K) => {
          window.createIncident56 = () => null; /* кражи — случай, их прогноз не видит */
          if (K === 'hobby') { __adult(30); __goal('hobby'); s.hobbies.photo = { interest: 90, sessions: 2 }; s.cash = c().cost * 6; }
          if (K === 'pet') { __adult(30); s.pets = []; __goal('pet'); s.cash = c().cost * 6; }
          if (K === 'travel') { __adult(30); __goal('travel'); s.cash = c().cost * 12; }
          if (K === 'quit') { __adult(30); const h = habits78().smoke; h.strength = 3; h.used = s.clock.ticks; delete h.mode; s.cash = c().cost * 6; __pat('quit:smoke', 'quit', { habit: 'smoke' }); }
          if (K === 'language') { __adult(30); const x = path16(); x.native = ['ru']; x.languages = { ru: 6, de: 1 }; s.cash = c().cost * 6; __goal('language', { lang: 'de' }); }
          if (K === 'work') {
            __adult(32, { job: false }); s.cash = c().cost * 6; path16().languages[country16[s.country][0]] = 6; let prof = null;
            for (const p of professions16) { let w; try { w = jobEligibility16(fakeVac318(p)).why.filter(x => !/^Работодатель не нанимает/.test(x)); } catch (e) { continue; } if (w.length === 1 && /^Профессиональная подготовка от/.test(w[0]) && profSpec318(p.id)) { prof = p.id; break; } }
            if (!prof) return { no: 'prof' }; __goal('work', { prof, none: true });
          }
          const pl = __toPlan(K); if (!pl) return { no: 'plan' };
          while (s.clock.ticks < pl.at - 2) { __keepPat(); if (K === 'quit') __pat('quit:smoke', 'quit', { habit: 'smoke' }); __month(); }
          const F2 = forecast27514(6).map(f => f.cash), fact = [];
          __keepPat(); __month(); fact.push(s.cash);
          const F1 = forecast27514(6).map(f => f.cash);
          for (let k = 0; k < 6; k++) { __keepPat(); __month(); fact.push(s.cash); }
          return { at: pl.at, mode: pl.x.mode, d2: F2.map((f, i) => Math.round(f - fact[i])), d1: F1.map((f, i) => Math.round(f - fact[i + 1])) };
        }, K);
        const tol = K === 'language' ? 3 : 2;
        const ok = x => Array.isArray(x) && x.every(v => Math.abs(v) <= tol);
        check(!BASE && !r.no && ok(r.d2) && ok(r.d1), '12. ' + K + ': прогноз из месяца перед шагом и за два месяца до него = факт (решение месяца шага при k=1)', r);
        check(!b.errors.length, '12. ' + K + ': ошибок страницы нет', b.errors);
        await b.ctx.close();
      }
    }
    // ---------- 13. по проверке: питомцу не хватает часов; ваша отмена курса и встречи ----------
    if (want(13)) {
      const b = await page(browser, { lvl: 'much', seed: 4125 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.pets = []; __goal('pet'); s.cash = c().cost * 6;
        const pl = __toPlan('pet'); if (!pl) return { no: 'plan' };
        while (s.clock.ticks < pl.at - 2) { __keepPat(); __month(); }
        s.clock.tasks.push({ id: 'task-x412', kind: 'learn', targetId: null, progress: 0, name: 'Учиться по вечерам', duration: 40, hours: 40, label: 'Учиться по вечерам' });
        const fc = __fc(5);
        return { ok: __fcOk(fc), show: __fcShow(fc), pets: s.pets.filter(p => p.alive).length, hist: s.plans412.hist.slice(-2), note: fc.F.some(f => f.notes.includes('свой план: питомец')) };
      });
      check(!BASE && !r.no && r.ok && r.pets === 0 && !r.note, '13. питомцу не хватает часов в неделе: шага нет, прогноз = факт, пометки «свой план» нет', r);
      await b.ctx.close();
      const b2 = await page(browser, { lvl: 'much', seed: 4124, country: 'de' });
      await b2.pg.evaluate(SETUP);
      const r2 = await ev(b2.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); const x = path16(); x.native = ['ru']; x.languages = { ru: 6, de: 1 }; s.cash = c().cost * 6; __goal('language', { lang: 'de' });
        const pl = __toPlan('language'); if (!pl) return { no: 'plan' };
        while (s.plans412?.plan) { __keepPat(); __month(); }
        const t = (s.clock.tasks || []).find(t => t.kind === 'pathLanguage'); if (!t) return { no: 'task' };
        cancelTask(t.id); if ($('#modal').open) closeModal();
        const again = []; for (let i = 0; i < 14; i++) { __keepPat(); __month(); if (s.plans412?.plan) again.push(s.plans412.plan.k); }
        return { again, no: s.plans412.no };
      });
      check(!BASE && !r2.no?.length && r2.no?.language != null && !r2.again.includes('language'), '13. вы отменили курс языка, который начал герой, — сам не записывается снова', r2);
      check(!b2.errors.length, '13. ошибок страницы нет', b2.errors);
      await b2.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
