// Проверки сборки 497 «Карьера после перерыва II» (career497-data.js, career497.js, career497-win.js).
//   node tools/verify497_career.js            — с индексом цен 294
//   INF=off node tools/verify497_career.js    — без индекса
//   BASE=1 — index.html без career497*.js: проверки нового поведения падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. 337 включена (window.__career337On) всегда.
//  0. Подключение: порядок, офлайн-список, кэш, director, text_audit, order_check, без Math.random и lookbehind, документы.
//  1. Без window.__career497On под webdriver — s побайтово как без файлов 497 (перерыв, программа, выход на работу).
//  2. Стипендия программы возвращения: строка «Финансов», monthlyBudget, подсказка кнопки; прогноз = факт.
//  3. Мостик: выход не по прежней профессии — след 337 мягче, запись; развилка 306 и факт финала 309.
//  4. «Начать на полставки?»: окно после перерыва из-за детей, шанс на кнопке = odds302 с прибавкой, «Сразу на полный день».
//  5. Давление семьи: «Разговор о работе» (объяснить — число = исход), «Может, побыть дома?» (остаться — поиск выключен,
//     развилка 'home'); окно ждёт семейных окон.
//  6. Отрисовка не пишет в s, NaN нет.
//  По проверке (падают на ed2076b7):
//  7. «Начать на полставки?» в nl и uk (компании 18 ещё нет): шанс на кнопке = шанс просьбы 302 и её бросок; «Почему N%»
//     называет прибавку, а не «ниже N% не опускается»; текст не обещает «руководитель сам предлагает».
//  8. Семейные окна со своим списком (342, 363, 379, 390, 410, 446, 459, 477) видят fam497; fam497 ждёт окон 334, 337, 359.
//  9. Новый диплом направления новой профессии после конца прежней работы — смена профессии, а не мостик; кавычки в записи.
// 10. Давление семьи: лимиты — при показе (несостоявшееся окно паузу не съедает); не при болезни, программе 337 и принятом
//     месте; говорит тот же человек в той же роли; подсказка «Пообещать», когда поиск уже идёт.
// 11. Стипендия: прогноз = факт через паузу программы и через переезд в другую страну и обратно; строка карточки — по
//     стране программы.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO497 = INDEX0.replace(/<script src="career497(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO497 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 334, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__career337On = 1; if (on) window.__career497On = 1; }, on);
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 32) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__click = re => { const b = [...document.querySelectorAll('#modal .options button')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 2; P.cohabit = true; P.inner.trust = o.trust ?? 70; P.inner.strain = o.strain ?? 10; return P; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
    // Без работы m месяцев: прежняя работа кончилась с причиной reason (или сокращение).
    window.__gap = (m, reason, age = 32, prof) => {
      __adult(age); s.job = null;
      const x = path16(), T = s.clock.ticks;
      x.study = null; x.diplomas = []; x.educationHistory = [];
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      const ok = q => { try { return !(jobEligibility16(fakeVac318(q)).why || []).length; } catch (e) { return false; } };
      const p = prof ? profession16(prof) : professions16.find(q => q.field === 'business' && !q.license && profSpec318(q.id) && ok(q)) || professions16.find(q => !q.license && profSpec318(q.id) && ok(q)) || professions16[0];
      x.experience.employment = [{ title: p.title, profession: p.id, end: T - m, months: 60, ...(reason === 'redundancy' ? { type: 'redundancy' } : reason ? { reason } : {}) }];
      return p;
    };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
    window.__vac = (p) => { const v = fakeVac318(p); v.id = 'v337-' + p.id; v.salary = Math.round(c().wage * 1.2); v.employer = 'Тест'; path16().vacancies.push(v); return v; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

const BODY = 1;
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без career497*.js' : 'код: career497*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('career497-data.js'), j = order.indexOf('career497.js'), f87 = order.indexOf('fixes487.js'), f90 = order.indexOf('fixes27590-data.js'), c337 = order.indexOf('career337.js');
      check(BASE || d > f87 && d > c337 && j === d + 1 && f90 > j, '0. career497-data.js и career497.js — после fixes487.js (и 337), перед fixes27590*.js', order.slice(d - 2, j + 3));
      const w = order.indexOf('career497-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || w > 0 && w < g, '0. career497-win.js — до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['career497.js', 'career497-data.js', 'career497-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 356) && +(/name:'(\d+)'/.exec(D('launch414-data.js'))||[])[1] >= 497 && /\['497',/.test(D('ui453-data.js')), '0. кэш 317.356, build414 497, строка «Что нового»');
      const dd = D('director277-data.js');
      check(BASE || /pendingClass277\.fam497='answer'/.test(dd) && /pendingClass277\.half497='answer'/.test(dd) && /fn:'career497'/.test(dd) && V.dv(INDEX0, 356), '0. director277-data.js: окна 497 — ответ, записи career497; ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'career497-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'career497-data\.js'/.test(ta), '0. career497-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /career497:\s*(49[7-9]|5\d\d)/.test(D('tools/order_check.js')), '0. order_check: LATE.career497');
      const src = BASE ? '' : D('career497.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('career497-data.js')) && !/^(let|var)\s/m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /delete F\.career497/.test(src), '0. продолжение 274 снимает s.career497');
      check(BASE || /497/.test(D('docs/CLAUDE-full.md')) && /Карьера после перерыва II/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-497.txt')), '0. CLAUDE.md, CHANGES-497.txt');
    }

    // ---------- 1. Без флага — побайтово как без файлов ----------
    if (want(1)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { seed: 4971, on, index });
        const r = await ev(pg, () => {
          window.gate276 = () => true;
          const p = __gap(20, 'quit'); for (let i = 0; i < 2; i++) __month();
          for (let i = 0; i < 6 && !retTask337(); i++) { s.career337.retNo = null; applyRet337(); if (!retTask337()) __month(); }
          for (let i = 0; i < 4; i++) __month();
          const p2 = professions16.find(q => q.id !== p.id && !q.license && profSpec318(q.id) && !(jobEligibility16(fakeVac318(q)).why || []).length) || p;
          const v = __vac(p2); path16().retry = {}; applyJob16(v.id);
          const a = path16().jobApplications.at(-1); if (a) { a.status = 'accepted'; startJob16(a.id); }
          for (let i = 0; i < 3; i++) __month();
          s.savedAt = null; return SNAP();
        });
        await ctx.close();
        return { r, errors };
      };
      const A = await run(INDEX0, false), B = await run(NO497, false);
      check(!BASE && typeof A.r === 'string' && A.r === B.r, '1. без window.__career497On s побайтово как без файлов 497', typeof A.r === 'string' && typeof B.r === 'string' ? (()=>{const a=JSON.parse(A.r),b=JSON.parse(B.r),out=[];const walk=(x,y,p)=>{if(out.length>8||x===y)return;if(typeof x!=='object'||typeof y!=='object'||!x||!y){out.push(p+': '+JSON.stringify(x).slice(0,120)+' → '+JSON.stringify(y).slice(0,120));return;}for(const k of new Set([...Object.keys(x),...Object.keys(y)]))walk(x[k],y[k],p+'.'+k);};walk(a,b,'s');return out;})() : [A.r, B.r]);
      check(!A.errors.length, '1. без ошибок страницы', A.errors);
      // По проверке: и путь давления семьи и полставок (партнёр дома, перерыв из-за детей, выход на работу).
      const run2 = async (index) => {
        const { pg, ctx, errors } = await page(browser, { seed: 4977, on: false, index });
        const r = await ev(pg, () => {
          window.gate276 = () => true; window.__fix478On = 1;
          const p = __gap(26, 'quit', 34); __partner({ g: 'm' });
          for (let i = 0; i < 2; i++) __month();
          const m = gapM337(); s.career337.gm = { from: s.clock.ticks - m, n: { child: m }, m };
          for (let i = 0; i < 4; i++) __month(true);
          s.pending = [];
          const v = __vac(p); path16().retry = {}; applyJob16(v.id);
          const a = path16().jobApplications.at(-1); if (a) { a.status = 'accepted'; startJob16(a.id); }
          const pend = s.pending.map(q => q.type);
          for (let i = 0; i < 2; i++) __month();
          s.savedAt = null; return JSON.stringify({ pend, s: JSON.parse(SNAP()) });
        });
        await ctx.close();
        return { r, errors };
      };
      const A2 = await run2(INDEX0), B2 = await run2(NO497);
      check(!BASE && typeof A2.r === 'string' && A2.r === B2.r && !A2.errors.length, '1. без флага — и с партнёром дома, перерывом из-за детей и выходом на работу s побайтово как без файлов', typeof A2.r === 'string' && typeof B2.r === 'string' ? [A2.r.length, B2.r.length, A2.errors] : [A2.r, B2.r]);
    }

    // ---------- 2. Стипендия программы возвращения ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4972 });
      const r = await ev(pg, () => {
        const out = {}; __noAuto(); window.gate276 = () => true;
        __gap(20, 'quit'); __month();
        const cap = __cap(() => gapMenu337(), /Перерыв в работе/);
        out.btn = cap && cap.o.find(o => /^Программа возвращения/.test(o.label));
        for (let i = 0; i < 12 && !retTask337(); i++) { s.career337.retNo = null; applyRet337(); if (!retTask337()) __month(); }
        const t = retTask337(); if (!t) return { none: 1, out };
        out.stip = JSON.parse(JSON.stringify(t.stip497 || null)); out.T = s.clock.ticks;
        out.want = at27514(1, () => Math.round(.55 * countries.de.wage / 12));
        out.pay0 = stipPay497();
        out.line = (at27514(1, lines27514).inc || []).filter(x => x.id === 'stip497').map(x => Math.round(x.v));
        out.mb = monthlyBudget().stip497;
        const cap2 = __cap(() => gapMenu337(), /Перерыв в работе/);
        s.cash = c().cost * 6;
        const F = forecast27514(5), fact = [], paid = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 5; k++) { const c0 = s.cash; __month(); fact.push(s.cash); paid.push(t.stip497.paid || 0); } } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.paid = paid;
        out.done = t.state; out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.btn && /стипендия/.test(r.btn.hint || '') && !/бесплатно/.test(r.btn.hint || ''), '2. подсказка кнопки программы называет стипендию', r && r.btn);
      check(!BASE && r && r.stip && r.stip.cc === 'de' && r.stip.n === 3 && r.stip.t0 === r.T && r.pay0 === 0, '2. у дела программы — t.stip497 {t0, 3 мес., страна}; в месяц записи не платится', r);
      check(!BASE && r && r.line && r.line[0] === r.want && r.mb === r.want, '2. строка «Стипендия программы возвращения» и monthlyBudget — одна сумма', r && { line: r.line, mb: r.mb, want: r.want });
      check(!BASE && r && r.F && r.F.every((x, i) => Math.abs(x - r.fact[i]) <= 1), '2. прогноз = факт на 5 месяцев (стипендия 3 месяца)', r && { F: r.F, fact: r.fact, paid: r.paid });
      check(!BASE && r && r.paid && Math.abs(r.paid[4] - 3 * r.want) <= 3 && r.paid[2] === r.paid[4], '2. стипендия пришла ровно за три месяца программы', r && { paid: r.paid, want: r.want, done: r.done });
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '2. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
    }

    // ---------- 3. Мостик, развилка, финал ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4973 });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(26, 'quit', 36); __month();
        const ok = q => { try { return !(jobEligibility16(fakeVac318(q)).why || []).length; } catch (e) { return false; } };
        const p2 = professions16.find(q => q.id !== p.id && q.field !== p.field && !q.license && ok(q));
        if (!p2) return { none: 1 };
        const E0 = eff337(); out.E0 = { m: E0.m, pen: E0.pen, cut: E0.cut };
        const v = __vac(p2); path16().retry = {}; path16().jobApplications = []; applyJob16(v.id);
        const a = path16().jobApplications.at(-1); a.status = 'accepted'; startJob16(a.id);
        out.job = s.job && s.job.professionId; out.p2 = p2.id;
        out.last = JSON.parse(JSON.stringify(s.career337.last || null));
        out.rec = (__log(/^Работа не по профилю — мостик$/) || {}).text || null;
        out.rt = JSON.parse(JSON.stringify(s.career497 && s.career497.rt || null));
        out.fork = (s.forks306 && s.forks306.list || []).filter(x => x.kind === 'gap497').map(x => x.pick);
        const L = life309(s, s), F = facts309(L);
        out.fact = (F.find(x => x.k === 'career497') || {}).text || null;
        const fr = (s.forks306.list || []).find(x => x.kind === 'gap497');
        out.view = fr ? forkView309(L, fr) : 'no';
        const cap = __cap(() => gapMenu337(), /Перерыв в работе/);
        return out;
      });
      const exp = r && r.E0 ? Math.round(Math.round(r.E0.pen * 1000) / 1000 * 0.5 * 1000) / 1000 : null;
      check(!BASE && r && r.job === r.p2 && r.last && r.last.br497 === 1 && Math.abs(r.last.pen - exp) < 1e-9, '3. выход не по профессии — след перерыва мягче (pen × 0,5), отметка мостика', r && { last: r.last, exp });
      check(!BASE && r && /вместо/.test(r.rec || ''), '3. запись «Работа не по профилю — мостик»', r && r.rec);
      check(!BASE && r && r.rt && r.rt[0] && r.rt[0].br === 1 && r.rt[0].m >= 26 && r.fork.length === 1 && r.fork[0].c === 'back' && r.view === null, '3. развилка 306 «вернулись» без «что было бы» и след для финала', r);
      check(!BASE && r && /не по своей профессии/.test(r.fact || ''), '3. факт финала 309 о возвращении после перерыва', r && r.fact);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Начать на полставки ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4974, country: 'jp' });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(16, 'quit', 33); __month();
        const m = gapM337(); s.career337.gm = { from: s.clock.ticks - m, n: { child: m }, m };
        out.why = eff337().why;
        const v = __vac(p); path16().retry = {}; path16().jobApplications = []; applyJob16(v.id);
        const a = path16().jobApplications.at(-1); a.status = 'accepted'; s.pending = []; startJob16(a.id);
        out.q = s.pending.map(q => q.type); out.half = JSON.parse(JSON.stringify(s.career497 && s.career497.half || null));
        const h = Math.round((s.job.fullHours28 || 40) * .5);
        const o0 = B497.odds302('hours', h).p, o1 = odds302('hours', h).p; out.o = [o0, o1, C302.max];
        const q = s.pending.find(x => x.type === 'half497');
        if (!q) return out;
        s.pending = [q];
        const cap = __cap(() => openWin497(q), /полставки/);
        out.cap = cap;
        s.pending = [q]; openWin497(q); out.clicked = __click(/полный день/i);
        out.rec = (__log(/^После перерыва · полный день$/) || {}).text || null;
        out.after = s.career497.half; out.left = s.pending.length;
        return out;
      });
      const yes = r && r.cap && r.cap.o[0];
      check(!BASE && r && r.why === 'child' && r.q && r.q.includes('half497') && r.half && r.half.bonus === .25 && r.half.offer === 1, '4. после перерыва из-за детей — окно «Начать на полставки?», в Японии прибавка больше', r);
      check(!BASE && r && Math.abs(r.o[1] - Math.min(r.o[2], r.o[0] + .25)) < 1e-9, '4. просьба о полставке этой работы — шанс выше на прибавку', r && r.o);
      check(!BASE && yes && (yes.disabled || new RegExp('шанс ' + Math.round(r.o[1] * 100) + '%').test(yes.hint)) && /руководители идут на это охотно/.test(r.cap.x), '4. шанс на кнопке — тот же, что у просьбы 302; в Японии — «руководители идут на это охотно»', r && r.cap);
      check(!BASE && r && r.clicked && /полный день/.test(r.rec || '') && r.after === null && r.left === 0, '4. «Сразу на полный день» — запись, прибавка снята', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Давление семьи ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4975 });
      const r = await ev(pg, () => {
        const out = {};
        __gap(26, 'quit', 34); const P = __partner({ g: 'm' }); __month();
        career497Cfg.fam.p = 1;
        // ждёт семейных окон
        s.director277.g.held = [{ q: { type: 'care447' } }]; out.wait = famWait497(); s.director277.g.held = [];
        s.career497.famNext = 0; s.career497.famN = {}; s.pending = [];
        __month(true);
        const q = s.pending.find(x => x.type === 'fam497'); out.q = q && { k: q.k, n: q.n === P.id };
        if (!q) return out;
        s.pending = [q]; P.inner.strain = 30;
        const pp = famOdds497(P), key = '497|fam|' + P.id + '|' + q.since, ch = chance436(key, pp);
        const cap = __cap(() => openWin497(q), /Разговор о работе/); out.cap = cap; out.n = ch.n; out.ok = ch.ok;
        const st0 = P.inner.strain; s.pending = [q]; openWin497(q); out.clicked = __click(/Объяснить/); out.ds = P.inner.strain - st0;
        out.rec = s.log[0] && s.log[0].title; out.recT = s.log[0] && s.log[0].text; out.st = [st0, P.inner.strain, P.inner.affection];
        // «Может, побыть дома?»: перерыв из-за детей, идёт поиск
        const m = gapM337(); s.career337.gm = { from: s.clock.ticks - m, n: { child: m }, m }; path16().search = true;
        s.career497.famNext = 0; s.career497.famN = {}; s.pending = [];
        __month(true);
        const q2 = s.pending.find(x => x.type === 'fam497'); out.q2 = q2 && q2.k;
        if (!q2) return out;
        s.pending = [q2]; openWin497(q2); out.clicked2 = __click(/остаться дома/i);
        out.search = path16().search; out.fork = (s.forks306.list || []).filter(x => x.kind === 'gap497').map(x => x.pick.c);
        out.rec2 = s.log[0] && s.log[0].title; out.bad = __bad();
        return out;
      });
      const ex = r && r.cap && r.cap.o.find(o => /Объяснить/.test(o.label));
      check(!BASE && r && r.wait === true, '5. окно ждёт семейных окон (отложенных шлюзом)', r);
      check(!BASE && r && r.q && r.q.k === 'work' && r.q.n, '5. долгий перерыв — партнёр заводит «Разговор о работе»', r);
      check(!BASE && ex && new RegExp('поймёт — ' + r.n + '%').test(ex.hint) && r.clicked && (r.ok ? r.ds < 0 : r.ds > 0) && /^Разговор о работе · /.test(r.rec || ''), '5. «Объяснить» — число на кнопке = исход', r);
      check(!BASE && r && r.q2 === 'home' && r.clicked2 && r.search === false && r.fork.includes('home') && /^Пока дома · /.test(r.rec2 || ''), '5. «Может, побыть дома?» — остаться: поиск выключен, развилка «дома»', r);
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '5. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
    }

    // ---------- 7. Полставки: число на кнопке = исход, «Почему N%» ----------
    if (want(7)) {
      for (const cc of ['nl', 'uk']) {
        const { pg, ctx, errors } = await page(browser, { seed: 4974, country: cc });
        const r = await ev(pg, () => {
          const out = {};
          const p = __gap(16, 'quit', 33); __month();
          const m = gapM337(); s.career337.gm = { from: s.clock.ticks - m, n: { child: m }, m };
          const v = __vac(p); path16().retry = {}; path16().jobApplications = []; applyJob16(v.id);
          const a = path16().jobApplications.at(-1); a.status = 'accepted'; s.pending = []; startJob16(a.id);
          out.co18 = !!s.job.company18;
          const q = s.pending.find(x => x.type === 'half497'); if (!q) return out;
          s.pending = [q];
          const cap = __cap(() => openWin497(q), /полставки/); out.hint = cap && cap.o[0].hint; out.text = cap && cap.x;
          const h = Math.round((s.job.fullHours28 || 40) * .5);
          const o = odds302('hours', h); out.p = o.p; out.why = whyText302(o);
          s.pending = [q]; openWin497(q); out.c1 = __click(/Попросить полставки/);
          out.c2 = __click(/Попросить руководителя/);
          out.ask = s.hours302 && s.hours302.ask ? s.hours302.ask.p : null;
          if ($('#modal').open) closeModal();
          return out;
        });
        const X = r && /шанс (\d+)%/.exec(r.hint || '');
        check(!BASE && r && r.co18 === false && X && +X[1] === Math.round(r.p * 100) && r.c1 && r.c2 && Number.isFinite(r.ask) && +X[1] === Math.round(r.ask * 100), '7. ' + cc + ': шанс на кнопке «Попросить полставки» = шанс и бросок просьбы 302 (компании 18 до окна не было)', r && { hint: r.hint, p: r.p, ask: r.ask, co18: r.co18 });
        check(!BASE && r && /После перерыва руководитель охотнее/.test(r.why || '') && !/не опускается|не бывает/.test(r.why || ''), '7. ' + cc + ': «Почему N%» называет прибавку после перерыва', r && r.why);
        check(!errors.length, '7. ' + cc + ': без ошибок страницы', errors);
        await ctx.close();
      }
      const T = BASE ? '' : D('career497-data.js');
      check(!BASE && !/Руководитель сам предлагает/.test(T), '7. текст окна не обещает «руководитель сам предлагает» при шансе на кнопке');
    }

    // ---------- 8. Семейные окна видят друг друга ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4978 });
      const r = await ev(pg, () => {
        __gap(26, 'quit', 34); __partner({ g: 'm' }); __month(); window.__fix478On = 1;
        const g = s.director277.g, probe = () => ({
          b363: busy363(), b446: busy446(), w342: waitsRe342(famRe342), w379: waitsRe379(famRe379), w477: waitsRe477(famRe477),
          f390: famWaits390(), f410: famWaits410(), f459: famWaits459(), b298: busy298()
        });
        s.pending = []; g.held = []; const none = probe();
        g.held = [{ q: { type: 'fam497', k: 'work', n: 1, from: 0, since: 0 }, c: 'answer', t: s.clock.ticks }]; const held = probe();
        g.held = []; s.pending = [{ type: 'fam497', k: 'work', n: 1, from: 0, since: 0 }]; const pend = probe();
        s.pending = []; const own = {};
        for (const type of ['cv337', 'arc334', 'fun359', 'trip477', 'dx281']) { g.held = [{ q: { type }, c: 'answer', t: s.clock.ticks }]; own[type] = famWait497(); }
        g.held = [];
        return { none, held, pend, own };
      });
      const all = o => o && Object.values(o).every(Boolean), any = o => o && Object.values(o).some(Boolean);
      check(!BASE && r && !any(r.none) && all(r.held) && all(r.pend), '8. окно 497 у шлюза и в очереди видят 298…339, 342, 363, 379, 390, 410, 446, 459, 477', r);
      check(!BASE && r && all(r.own), '8. окно 497 ждёт окон 334, 337, 359, 477 и диагноза 281', r && r.own);
      check(!errors.length, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. Новый диплом — не мостик ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4973 });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(26, 'quit', 36); __month();
        const ok = q => { try { return !(jobEligibility16(fakeVac318(q)).why || []).length; } catch (e) { return false; } };
        const p2 = professions16.find(q => q.id !== p.id && q.field !== p.field && !q.license && ok(q));
        if (!p2) return { none: 1 };
        path16().diplomas.push({ id: 'd497', field: p2.field, level: 'bachelor', title: 'Диплом', year: s.year, tick: s.clock.ticks - 8 });
        const v = __vac(p2); path16().retry = {}; path16().jobApplications = []; applyJob16(v.id);
        const a = path16().jobApplications.at(-1); a.status = 'accepted'; startJob16(a.id);
        out.job = s.job && s.job.professionId === p2.id;
        out.br = !!(s.career337.last && s.career337.last.br497);
        out.rec = !!__log(/^Работа не по профилю — мостик$/);
        return out;
      });
      check(!BASE && r && r.job && !r.br && !r.rec, '9. работа по новому диплому после перерыва — смена профессии, а не мостик', r);
      const T = BASE ? '' : D('career497-data.js');
      check(!BASE && /«\{P\}» вместо «\{O\}»/.test(T), '9. в записи о мостике обе профессии в кавычках');
      check(!errors.length, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 10. Давление семьи: лимиты при показе, когда не заводят разговор ----------
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4975 });
      const r = await ev(pg, () => {
        const out = {};
        __gap(26, 'quit', 34); const P = __partner({ g: 'm' }); __month();
        career497Cfg.fam.p = 1;
        const z = s.career497, reset = () => { z.famNext = 0; z.famN = {}; s.pending = []; if (s.director277 && s.director277.g) s.director277.g.held = []; };
        // месяц давления семьи напрямую (без конца хода: там шлюз сразу покажет окно)
        const enq = () => { reset(); famMonth497(z, s.clock.ticks); return s.pending.find(x => x.type === 'fam497') || null; };
        // поставили в очередь — пауза ещё не началась; окно не открылось (перерыв уже другой) — паузу не съело
        let q = enq(); out.q1 = !!q; out.lim1 = [z.famNext, JSON.stringify(z.famN)];
        if (q) { const q0 = { ...q, from: q.from - 1 }; s.pending = [q0]; const c = __cap(() => openWin497(q0)); out.skipJob = !c; out.lim2 = [z.famNext, JSON.stringify(z.famN)]; }
        // открылось — пауза и счёт за перерыв
        q = enq(); if (q) { s.pending = [q]; const c = __cap(() => openWin497(q)); out.shown = !!c; out.lim3 = [z.famNext - q.since, z.famN[q.from], q.gap]; }
        // болеете — не заводят
        s.illness = { name: 'Простуда', left: 3 }; out.ill = !!enq(); s.illness = null;
        // приняли место и ждёте выхода — не заводят
        path16().jobApplications.push({ id: 'acc497', status: 'accepted', vacancy: { title: 'x', salary: 1, country: s.country } }); out.acc = !!enq();
        path16().jobApplications = path16().jobApplications.filter(a => a.id !== 'acc497');
        // партнёр стал бывшим, пока окно ждало, — окно не приходит
        q = enq(); out.q4 = !!q;
        if (q) { P.role = 'Бывший партнер'; P.cohabit = false; s.pending = [q]; out.exP = !__cap(() => openWin497(q)); P.role = 'Партнер'; P.cohabit = true; }
        // поиск уже идёт — подсказка «Пообещать» не обещает «включится»
        path16().search = true; q = enq();
        if (q) { s.pending = [q]; const c = __cap(() => openWin497(q)); const o = c && c.o.find(x => /Пообещать/.test(x.label)); out.hintOn = o && o.hint; }
        return out;
      });
      check(!BASE && r && r.q1 && r.lim1[0] === 0 && r.lim1[1] === '{}' && r.skipJob && r.lim2[0] === 0 && r.lim2[1] === '{}', '10. лимиты давления семьи — не при постановке: несостоявшееся окно паузу не съедает', r);
      check(!BASE && r && r.shown && r.lim3[0] === r.lim3[2] && r.lim3[1] === 1, '10. показанное окно ставит паузу и счёт за перерыв', r && r.lim3);
      check(!BASE && r && !r.ill && !r.acc, '10. о работе не заводят разговор при болезни и при принятом месте', r);
      check(!BASE && r && r.q4 && r.exP, '10. партнёр стал бывшим, пока окно ждало, — окно не приходит', r);
      check(!BASE && r && /и так идёт/.test(r.hintOn || ''), '10. поиск уже идёт — подсказка «Пообещать» не обещает, что он включится', r && r.hintOn);
      check(!errors.length, '10. без ошибок страницы', errors);
      await ctx.close();
      const P2 = await page(browser, { seed: 4972 });
      const r2 = await ev(P2.pg, () => {
        __gap(26, 'quit', 34); __partner({ g: 'm' }); __month(); window.gate276 = () => true;
        for (let i = 0; i < 12 && !retTask337(); i++) { s.career337.retNo = null; applyRet337(); if (!retTask337()) __month(); }
        if (!retTask337()) return { none: 1 };
        career497Cfg.fam.p = 1; s.career497.famNext = 0; s.career497.famN = {}; s.pending = [];
        __month(true);
        return { prog: !!retTask337(), fam: s.pending.some(x => x.type === 'fam497') };
      });
      check(!BASE && r2 && r2.prog && !r2.fam, '10. пока идёт программа возвращения 337 — о работе не заводят разговор', r2);
      await P2.ctx.close();
    }

    // ---------- 11. Стипендия: пауза и переезд ----------
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4972 });
      const r = await ev(pg, () => {
        const out = {}; __noAuto(); window.gate276 = () => true;
        __gap(20, 'quit'); __month();
        for (let i = 0; i < 12 && !retTask337(); i++) { s.career337.retNo = null; applyRet337(); if (!retTask337()) __month(); }
        const t = retTask337(); if (!t) return { none: 1 };
        s.cash = c().cost * 6;
        const want = Math.round(at27514(1, () => .55 * countries.de.wage / 12));
        const mv = cc => { s.cash *= fxRate86(s.country, cc); s.country = cc; const L = cities[cc] || []; const c0 = L[0]; const cn = typeof c0 === 'string' ? c0 : (c0 && (c0.name || c0.city)); if (s.housing) s.housing.city = cn; path16().residenceHistory.push({ country: cc, city: cn, from: s.clock.ticks }); };
        const rand = Math.random; Math.random = __calm(rand);
        const runs = [];
        const leg = (label, n, act) => { act && act(); const F = forecast27514(n).map(f => Math.round(f.cash)), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(Math.round(s.cash)); } runs.push({ label, F, fact, cc: s.country, paid: t.stip497.paid || 0 }); };
        try {
          leg('месяц', 1);
          leg('пауза', 1, () => pauseTask05(t.id));
          leg('продолжить', 1, () => pauseTask05(t.id));
        } finally { Math.random = rand; }
        out.runs = runs; out.want = want;
        // второй раз: переезд во Францию посреди программы и обратно
        s.clock.tasks = s.clock.tasks.filter(x => x.kind !== 'ret337'); s.career337.retNo = null; s.career337.last = null;
        for (let i = 0; i < 12 && !retTask337(); i++) { s.career337.retNo = null; applyRet337(); if (!retTask337()) __month(); }
        const t2 = retTask337(); if (!t2) return out;
        const runs2 = []; Math.random = __calm(rand);
        const leg2 = (label, n, act) => { act && act(); const F = forecast27514(n).map(f => Math.round(f.cash)), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(Math.round(s.cash)); } runs2.push({ label, F, fact, cc: s.country, paid: t2.stip497.paid || 0 }); };
        try {
          leg2('месяц', 1);
          leg2('во Францию', 1, () => mv('fr'));
          out.card = (() => { let rows = null; const old = show; show = function (...a) { try { const nc = nextCard273; if (nc && nc.build) rows = nc.build().rows.map(x => x.label); } catch (e) {} return old.apply(this, a); }; try { gapMenu337(); } finally { show = old; } if ($('#modal').open) closeModal(); return rows; })();
          leg2('обратно', 2, () => mv('de'));
        } finally { Math.random = rand; }
        out.runs2 = runs2; out.bad = __bad();
        return out;
      });
      const ok = L => Array.isArray(L) && L.every(x => x.F.length === x.fact.length && x.F.every((v, i) => Math.abs(v - x.fact[i]) <= 1));
      check(!BASE && r && ok(r.runs) && r.runs[1].paid === r.runs[0].paid && r.runs[2].paid === r.runs[0].paid + r.want, '11. пауза программы: прогноз = факт, на паузе стипендии нет', r && r.runs);
      check(!BASE && r && ok(r.runs2) && r.runs2[1].cc === 'fr' && r.runs2[1].paid === r.runs2[0].paid, '11. переезд в другую страну посреди программы и обратно: прогноз = факт, за границей стипендии нет', r && r.runs2);
      check(!BASE && r && Array.isArray(r.card) && !r.card.includes('Стипендия'), '11. за границей в карточке «Перерыв в работе» строки «Стипендия» нет', r && r.card);
      check(r && Array.isArray(r.bad) && !r.bad.length && !errors.length, '11. NaN нет, ошибок нет', [r && r.bad, errors]);
      await ctx.close();
    }

    // ---------- 6. Отрисовка не пишет ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4976 });
      const r = await ev(pg, () => {
        __gap(20, 'quit'); __month(); window.gate276 = () => true;
        for (let i = 0; i < 8 && !retTask337(); i++) { s.career337.retNo = null; applyRet337(); if (!retTask337()) __month(); }
        const a = SNAP(); render(); __cap(() => gapMenu337()); monthlyBudget(); lines27514(); const b = SNAP();
        return { same: a === b, d: a === b ? [] : __diff(a, b) };
      });
      check(!BASE && r && r.same, '6. отрисовка, карточка и строки «Финансов» не пишут в s', r);
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
