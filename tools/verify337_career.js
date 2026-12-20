// Проверки сборки 337 «Карьера после перерыва» (career337-data.js, career337.js, career337-win.js).
//   node tools/verify337_career.js            — с индексом цен 294
//   INF=off node tools/verify337_career.js    — без индекса
//   BASE=1 — index.html без career337*.js: проверки нового поведения падают (так было до 337).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, документы.
//  1. Под webdriver без window.__career337On система выключена (тесты прежних сборок живут как раньше).
//  2. Причина перерыва по месяцам и штраф к шансу отклика: по стране и причине, ctx299 → odds299 (резюме = 1 − штраф),
//     «Что мешает» называет причину.
//  3. Зарплата: при отклике замораживается a.g337, карточка «После перерыва» = предложение после собеседования; запись.
//     Выход на работу — след сходит за fade месяцев.
//  4. Курс после перерыва (курс-обновление 318) — штраф вдвое меньше.
//  5. Программа возвращения: шанс на кнопке = исход (взяли — дело через gate276, нет — запись и пауза), итог — навык,
//     место по итогам по шансу; страна без программ — кнопки нет.
//  6. Сцены: «Пауза в резюме», «Первое собеседование» (шанс на кнопке = исход: interviewRoll против pi299),
//     «Место ждёт, но не то», «Новая работа в 47»; мысль «долго ищете»; «Куда можно» — шансы с 40 лет.
//  7. Старое сохранение — снимок без сцен задним числом; продолжение 274 снимает s.career337.
//  8. Отрисовка и окна не пишут, месяц и окна не тратят Math.random, NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="career337(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 334, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__career337On = 1; }, on);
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
    window.__vac = (p) => { const v = fakeVac318(p); v.id = 'v337-' + p.id; v.salary = Math.round(c().wage * 1.2); v.employer = 'Тест'; path16().vacancies.push(v); return v; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без career337*.js' : 'код: career337*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const f = order.indexOf('fertility335.js'), d = order.indexOf('career337-data.js'), j = order.indexOf('career337.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const r336 = order.filter(x => /336/.test(x)).map(x => order.indexOf(x));
      check(BASE || d > f && r336.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. career337-data.js и career337.js — после fertility335.js (и файлов 336), перед fixes27590*.js и forks306.js', order.slice(f - 1, k + 1));
      const w = order.indexOf('career337-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || w > 0 && w < g, '0. career337-win.js — до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['career337.js', 'career337-data.js', 'career337-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(9\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.90 или новее)');
      const dd = D('director277-data.js');
      check(BASE || ['cv337', 'iv337', 'back337', 'lost337'].every(t => new RegExp('pendingClass277\\.' + t + "='answer'").test(dd)) && /thought277\.own\.gap337=/.test(dd) && /director277-data\.js\?v=317\.(9\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: окна 337 — ответ, мысль gap337; ?v= поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'career337-data\.js'/.test(ta), '0. career337-data.js — в LIVE_DATA text_audit');
      check(BASE || /career337:\s*337/.test(D('tools/order_check.js')), '0. order_check: LATE.career337');
      const src = BASE ? '' : D('career337.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('career337-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.career337/.test(src), '0. продолжение 274 снимает s.career337');
      check(BASE || /career337/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-337.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/career-gap/plan-337.md')), '0. CLAUDE.md, CHANGES-337.txt, plan-337.md');
      const rows = BASE ? null : eval(D('career337-data.js').replace(/^'use strict';/, '') + ';career337Country');
      const ccs = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(BASE || ccs.every(cc => rows[cc] && ['cl', 'read', 'kid', 'cut', 'back', 'c', 'src'].every(k => rows[cc][k] !== undefined)), '0. career337Country — все 25 стран, у каждой уверенность и источник');
    }

    // ---------- 1. Под webdriver без флага — выключено ----------
    if (want(1)) {
      const { pg, ctx } = await page(browser, { on: false, seed: 3371 });
      const r = await ev(pg, () => {
        const p = __gap(14, 'quit');
        for (let i = 0; i < 3; i++) __month();
        const v = __vac(p), o = vacOdds299(v, .6), raw = odds299(s.country, .6, B337 && B337.ctx299 ? B337.ctx299(v) : {});
        return { st: s.career337 === undefined, on: on337(), same: Math.abs(o.resume - raw.resume) < 1e-12, e: eff337() };
      });
      check(!BASE && r && r.st && !r.on && r.same && r.e === null, '1. без window.__career337On под webdriver: s.career337 не заводится, шанс отклика прежний', r);
      await ctx.close();
    }

    // ---------- 2. Причина и штраф к шансу ----------
    if (want(2)) {
      const { pg, ctx } = await page(browser, { seed: 3372 });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(14, 'quit'); __month();
        let E = eff337(); out.idle = E && E.why; out.m = E && E.m;
        const v = __vac(p), o = vacOdds299(v, .6), raw = odds299(s.country, .6, B337.ctx299(v));
        out.pen = E.pen; out.gapPart = o.parts.gap; out.rawGap = raw.parts.gap;
        out.why = oddsWhy299(o);
        // Ребёнок до 3 лет дома три месяца из четырёх — «уход за ребёнком».
        const p2 = __gap(4, 'quit', 33); __month();
        const kid = __person('Сын', 80, 1); kid.bio27 = { parents: ['player'] }; kid.parents = ['player'];
        for (let i = 0; i < 4; i++) __month();
        E = eff337(); out.child = E.why; out.gm = JSON.stringify(s.career337.gm);
        // Страны: тот же перерыв из-за детей в jp строже, чем в no.
        out.jp = pen337(12, 'child', 'jp'); out.no = pen337(12, 'child', 'no'); out.de = pen337(12, 'child', 'de');
        out.study = pen337(12, 'study', 'de'); out.idle24 = pen337(12, 'idle', 'de');
        out.sCut = [cut337(12, 'lost', 'de', 30), cut337(24, 'lost', 'de', 30), cut337(60, 'lost', 'de', 30), cut337(60, 'child', 'jp', 30), cut337(12, 'lost', 'de', 48)];
        return out;
      });
      check(!BASE && r && r.idle === 'idle' && r.m >= 14, '2. ушли сами, ничего особенного — «просто перерыв»', r);
      check(!BASE && r && Math.abs(r.gapPart - (1 - r.pen)) < 1e-9 && r.gapPart < r.rawGap, '2. шанс резюме: доля перерыва = 1 − штраф 337, «просто перерыв» строже прежнего 299', r);
      check(!BASE && r && Array.isArray(r.why) && r.why.some(t => /^перерыв в работе \(просто перерыв\) −\d+%/.test(t)), '2. «Что мешает» называет причину перерыва', r && r.why);
      check(!BASE && r && r.child === 'child', '2. ребёнок до 3 лет дома большую часть перерыва — «уход за ребёнком»', r);
      check(!BASE && r && r.jp > r.de && r.de > r.no && r.study < r.idle24 / 2, '2. по стране: jp > de > no; учёбу почти не наказывают', r);
      check(!BASE && r && r.sCut[0] > .03 && r.sCut[0] < .08 && r.sCut[1] > .08 && r.sCut[1] < .13 && r.sCut[2] > .14 && r.sCut[2] < .2 && r.sCut[3] > .2 && r.sCut[4] > r.sCut[0] + .04, '2. зарплата при выходе: год ≈5%, два ≈10%, пять ≈17%, jp с детьми — больше 20%, сокращение после 45 — ещё минус', r && r.sCut);
      await ctx.close();
    }

    // ---------- 3. Зарплата предложения и след после возвращения ----------
    if (want(3)) {
      const { pg, ctx } = await page(browser, { seed: 3373 });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(26, 'redundancy', 36); __month();
        const x = path16(), v = __vac(p);
        const E = eff337(); out.cut = E.cut;
        // Карточка вакансии: строка «После перерыва».
        const card = vacancyBuild273(v, null, { detail: [] });
        out.row = (card.rows || []).find(q => q.label === career337T.cardCut);
        const exp = money(localAmount16(Math.round(v.salary * (1 - Math.round(E.cut * 1000) / 1000)), v.country) / 12);
        out.exp = exp;
        x.retry = {}; x.jobApplications = [];
        applyJob16(v.id);
        const a = x.jobApplications.at(-1);
        out.g = a && a.g337;
        a.status = 'interviewing'; a.interviewRoll = 0;
        const s0 = a.vacancy.salary;
        const n0 = s.log[0];
        finishTask({ id: 't337', kind: 'pathInterview', application: a.id, state: 'active', progress: 1, duration: 1 });
        out.st = a.status; out.sal = [s0, a.vacancy.salary];
        out.money = money(localAmount16(a.vacancy.salary, a.vacancy.country) / 12);
        out.rec = s.log[0] !== n0 ? s.log[0].title + ' — ' + s.log[0].text : null;
        // Выход на работу: след перерыва.
        a.status = 'accepted';
        startJob16(a.id);
        out.job = !!s.job; out.last = JSON.parse(JSON.stringify(s.career337.last || null));
        const e0 = eff337(); out.res0 = e0 && e0.res && e0.res.pen;
        for (let i = 0; i < 12; i++) __month();
        const e1 = eff337(); out.res1 = e1 && e1.res && e1.res.pen;
        const v2 = __vac(professions16.find(q => q.id !== p.id && q.field === p.field) || p); out.odds = vacOdds299(v2, .6).parts.gap;
        for (let i = 0; i < 14; i++) __month();
        const e2 = eff337(); out.res2 = e2 && e2.res;
        return out;
      });
      check(!BASE && r && r.row && r.row.value.includes(r.exp) && r.g && Math.abs(r.g.cut - Math.round(r.cut * 1000) / 1000) < 1e-9, '3. карточка вакансии «После перерыва» и a.g337 при отклике — одно число', r);
      check(!BASE && r && r.st === 'offered' && r.sal[1] === Math.round(r.sal[0] * (1 - r.g.cut)) && r.row.value.includes(r.money) && /вместо/.test(r.rec || ''), '3. предложение после собеседования = число на карточке, запись говорит, сколько и почему', r);
      check(!BASE && r && r.job && r.last && r.last.m >= 26 && r.res0 > 0 && r.res1 < r.res0 && r.res1 > 0 && r.odds < 1 && r.res2 === null, '3. после выхода на работу след перерыва сходит за 24 месяца (через год — меньше, через два — нет)', r);
      await ctx.close();
    }

    // ---------- 4. Курс после перерыва ----------
    if (want(4)) {
      const { pg, ctx } = await page(browser, { seed: 3374 });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(18, 'quit'); __month();
        const e0 = eff337(); out.p0 = e0.pen; out.c0 = e0.cut;
        const sp = profSpec318(p.id); out.sp = sp;
        s.cash = c().cost * 10;
        task16('refresh318', 'Курс', 1, { spec318: sp, pf318: p.field }, 1);
        const t = s.clock.tasks.at(-1); t.state = 'active'; t.progress = t.duration;
        finishTask(t);
        const e1 = eff337(); out.p1 = e1.pen; out.c1 = e1.cut; out.fresh = e1.fresh;
        return out;
      });
      check(!BASE && r && r.sp && r.fresh != null && Math.abs(r.p1 - r.p0 / 2) < .02 && r.c1 < r.c0 * .6, '4. курс-обновление во время перерыва — штраф к шансу и зарплате вдвое меньше', r);
      await ctx.close();
    }

    // ---------- 5. Программа возвращения ----------
    if (want(5)) {
      const { pg, ctx } = await page(browser, { seed: 3375 });
      const r = await ev(pg, () => {
        const out = { tries: [] };
        const p = __gap(20, 'quit'); __month();
        const cap = __cap(() => gapMenu337(), /Перерыв в работе/);
        out.btn = cap && cap.o.find(o => /^Программа возвращения/.test(o.label));
        // Шанс на кнопке = исход: несколько месяцев подряд — взяли ровно тогда, когда бросок h2752 меньше шанса.
        for (let i = 0; i < 6 && !retTask337(); i++) {
          s.career337.retNo = null;
          const q = retQuote337(), roll = retRoll337(), n0 = s.log[0];
          window.gate276 = () => true;
          applyRet337();
          out.tries.push({ acc: q.acc, roll, took: !!retTask337(), rec: s.log[0] !== n0 ? s.log[0].title : null });
          if (!retTask337()) __month();
        }
        const t = retTask337(); out.task = !!t;
        if (t) {
          out.hours = t.hours; t.state = 'active'; t.progress = t.duration;
          const apps0 = path16().jobApplications.length, lv0 = profLevel318(p.id);
          finishTask(t);
          out.rec = s.log[0].title + ' — ' + s.log[0].text;
          out.offer = path16().jobApplications.length > apps0 ? path16().jobApplications.at(-1) : null;
          out.wantOffer = t.roll337 < t.conv337;
          out.lv = [lv0, profLevel318(p.id)];
          out.fresh = s.career337.fresh === s.clock.ticks;
        }
        // Страна без программ — кнопки нет, строка «почти нет».
        s.country = 'es';
        const cap2 = __cap(() => gapMenu337(), /Перерыв в работе/);
        out.es = cap2 && cap2.o.some(o => /^Программа возвращения/.test(o.label));
        return out;
      });
      const ok = r && r.tries && r.tries.length && r.tries.every(t => t.took === (t.roll < t.acc) && (t.took || t.rec === 'Программа возвращения: не взяли'));
      check(!BASE && r && r.btn && /шанс \d+%/.test(r.btn.label) && ok, '5. программа возвращения: шанс на кнопке = исход, отказ — запись', r);
      check(!BASE && r && r.task && r.hours === 15 && /Программа возвращения закончилась/.test(r.rec || '') && r.lv[1] > r.lv[0] && r.fresh, '5. программа: дело с часами, итог — запись, навык выше, курс после перерыва', r);
      check(!BASE && r && (!r.task || (r.wantOffer ? r.offer && r.offer.status === 'offered' && r.offer.vacancy.ret337 : !r.offer)), '5. место по итогам — ровно по шансу; предложение — «offered»', r && { want: r.wantOffer, offer: r.offer });
      check(!BASE && r && r.es === false, '5. в стране без программ кнопки нет', r);
      await ctx.close();
    }

    // ---------- 6. Сцены и мысль ----------
    if (want(6)) {
      const { pg, ctx } = await page(browser, { seed: 3376 });
      const r = await ev(pg, () => {
        const out = {};
        __month();
        const p = __gap(7, 'quit');
        path16().search = true;
        __month(true);
        out.cvq = s.pending.some(q => q.type === 'cv337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'cv337');
        s.pending = [{ type: 'cv337', from: s.career337.gm.from }];
        const c1 = __cap(() => resolvePending(), /Пауза в резюме/);
        out.cv = c1 && c1.o.map(o => o.label);
        const e0 = eff337().pen;
        s.pending = [{ type: 'cv337', from: s.career337.gm.from }]; resolvePending();
        __click(/^Указать только годы/);
        out.years = s.career337.cv && s.career337.cv.k; out.pen = [e0, eff337().pen];
        // Собеседование после перерыва больше года.
        const p2 = __gap(16, 'quit'); __month();
        const v = __vac(p2); const x = path16(); x.retry = {}; x.jobApplications = [];
        applyJob16(v.id); const a = x.jobApplications.at(-1); a.status = 'interview';
        __month(true);
        out.ivq = s.pending.some(q => q.type === 'iv337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'iv337');
        s.pending = [{ type: 'iv337', app: a.id }];
        const c2 = __cap(() => resolvePending(), /Первое собеседование/);
        out.iv = c2 && c2.o.map(o => o.label);
        s.pending = [{ type: 'iv337', app: a.id }]; resolvePending();
        const lab = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent).find(t => /^Рассказать, чему научились/.test(t)) || '';
        const shown = +((/шанс (\d+)%/.exec(lab) || [])[1]);
        __click(/^Рассказать, чему научились/);
        out.ivShown = shown; out.pi = Math.round(a.pi299 * 100);
        // Исход: interviewRoll против pi299 (то, что показала кнопка).
        a.status = 'interviewing'; a.interviewRoll = (shown - 1) / 100;
        finishTask({ id: 't3372', kind: 'pathInterview', application: a.id, state: 'active', progress: 1, duration: 1 });
        out.ivOk = a.status;
        // «Новая работа в 47»: сокращение в 47 лет.
        __gap(0, 'redundancy', 47); path16().experience.employment.at(-1).end = s.clock.ticks; s.pending = [];
        __month(true);
        out.lq = s.pending.some(q => q.type === 'lost337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'lost337');
        const lq = s.pending.find(q => q.type === 'lost337') || { type: 'lost337', end: 0 };
        s.pending = [lq];
        const c3 = __cap(() => resolvePending(), /Новая работа в 47/);
        out.lost = c3 && { t: c3.t, x: c3.x, o: c3.o.map(o => o.label) };
        // «Место ждёт, но не то»: декрет 12 месяцев кончился, de.
        __adult(33); s.pending = [];
        const kid = __person('Дочь', 80, 1); kid.bio27 = { parents: ['player'] };
        const fam = family54(); const T = s.clock.ticks;
        fam.leaves.push({ id: 'pl337', child: kid.id, person: 'player', status: 'active', started: T - 12, ends: T + 1, employer: null });
        career337Country.de.back = 1;
        __month(true);
        out.bq = s.pending.some(q => q.type === 'back337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'back337');
        s.pending = [{ type: 'back337', leave: 'pl337' }];
        const c4 = __cap(() => resolvePending(), /Место ждёт/);
        out.back = c4 && c4.o.map(o => o.label);
        // Мысль «долго ищете».
        const p5 = __gap(10, 'redundancy', 35); path16().search = true; __month();
        out.th = candidateList2771().filter(c => c.src === 'gap337').map(c => ({ key: c.key, acts: acts2771({ ...c.make(), src: c.src, key: c.key }).map(a => a.label), still: still2771({ ...c.make(), src: c.src, key: c.key }) }));
        // «Куда можно» с 40 лет — шансы.
        s.age = 47;
        const c5 = __cap(() => whereCan318(), /Куда можно/);
        out.where = c5 && { x: c5.x, h: c5.o.map(o => o.hint).filter(h => /резюме проходит около \d+%/.test(h)).length };
        return out;
      });
      check(!BASE && r && r.cvq && r.cv && r.cv.length >= 2 && r.years === 'years' && r.pen[1] < r.pen[0], '6. «Пауза в резюме»: приходит при поиске после полугода, «только годы» — штраф меньше', r);
      check(!BASE && r && r.ivq && r.iv && r.iv.every(l => /шанс \d+%/.test(l)) && r.ivShown === r.pi && r.ivOk === 'offered', '6. «Первое собеседование»: шанс на кнопке = исход (interviewRoll против pi299)', r);
      check(!BASE && r && r.lq && r.lost && /\d+%/.test(r.lost.x) && r.lost.o.some(l => /^Искать своё/.test(l)) && r.lost.o.some(l => /Куда можно/.test(l)), '6. «Новая работа в 47»: вынужденная потеря — честный шанс своей профессии и смена', r && r.lost);
      check(!BASE && r && r.bq && r.back && r.back.length === 3, '6. «Место ждёт, но не то» после годового декрета', r);
      check(!BASE && r && r.th && r.th.length === 1 && r.th[0].still && r.th[0].acts.includes('Перерыв в работе'), '6. мысль «долго ищете» с кнопкой «Перерыв в работе»', r && r.th);
      check(!BASE && r && r.where && r.where.h > 0 && /После 45/.test(r.where.x), '6. «Куда можно с вашим опытом» с 40 лет — шансы резюме', r && r.where);
      await ctx.close();
    }

    // ---------- 7. Старое сохранение и продолжение 274 ----------
    if (want(7)) {
      const { pg, ctx } = await page(browser, { seed: 3377 });
      const r = await ev(pg, () => {
        const out = {};
        __gap(30, 'quit'); path16().search = true;
        delete s.career337; s.pending = [];
        __month(true);
        const z = s.career337; out.t0 = z && z.t0 === s.clock.ticks; out.gm = z && z.gm && z.gm.from === s.clock.ticks - gapM337();
        out.cv = s.pending.some(q => q.type === 'cv337');
        __month(true); out.cv2 = s.pending.some(q => q.type === 'cv337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'cv337');
        const F = JSON.parse(JSON.stringify(s)), O = s;
        const keep = B337.transformLife274; B337.transformLife274 = () => null;
        try { transformLife274(F, O, null); } catch (e) { out.err = String(e); } finally { B337.transformLife274 = keep; }
        out.heir = F.career337 === undefined;
        return out;
      });
      check(!BASE && r && r.t0 && r.gm && !r.cv && !r.cv2, '7. старое сохранение: снимок идущего перерыва без сцены задним числом', r);
      check(!BASE && r && r.heir, '7. продолжение 274 снимает s.career337', r);
      await ctx.close();
    }

    // ---------- 8. Отрисовка не пишет, Math.random, NaN ----------
    if (want(8)) {
      const { pg, ctx } = await page(browser, { seed: 3378 });
      const r = await ev(pg, () => {
        const out = {};
        const p = __gap(20, 'quit'); path16().search = true; path16().searchView78 = { ...path16().view }; __month(); __month();
        const v = __vac(p);
        const a = SNAP();
        const stop = __rand();
        render(); __cap(() => gapMenu337()); vacancyBuild273(v, null, { detail: [] }); eff337(); searchBlock2732(); __cap(() => whereCan318());
        out.rnd = stop();
        out.diff = __diff(a, SNAP());
        const stop2 = __rand(); month337(); s.career337.mt = null; month337(); out.rnd2 = stop2();
        for (let i = 0; i < 6; i++) __month();
        out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.diff && r.diff.length === 0 && r.rnd === 0, '8. отрисовка, карточка и окна не пишут и не тратят Math.random', r);
      check(!BASE && r && r.rnd2 === 0, '8. месяц 337 случайных чисел игры не тратит', r);
      check(!BASE && r && r.bad && r.bad.length === 0, '8. NaN нет', r && r.bad);
      await ctx.close();
    }

    // ---------- 9. Долгая жизнь: 20 лет с потерями работы, поиском и сценами ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3379 });
      const r = await ev(pg, () => {
        const out = { scenes: {}, offers: 0 };
        __month(); __adult(30); path16().search = false;
        const loseJob = reason => { const x = path16(); if (!s.job) return; x.experience.employment.push({ title: s.job.title, profession: s.job.professionId, end: s.clock.ticks, months: 24, ...(reason ? { reason } : { type: 'redundancy' }) }); s.job = null; x.search = true; x.searchView78 = { ...x.view }; };
        for (let i = 0; i < 240 && !s.dead; i++) {
          if (i === 24 || i === 130) loseJob(i === 24 ? 'quit' : null);
          s.clock.running = false; __room(); advanceMonth();
          for (let k = 0; k < 4 && s.pending.length; k++) { const q = s.pending[0]; if (/337$/.test(q.type || '')) out.scenes[q.type] = (out.scenes[q.type] || 0) + 1; try { resolvePending(); } catch (e) { out.err = String(e); } const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); else if ($('#modal').open) closeModal(); }
          if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
          for (const a of path16().jobApplications || []) { if (a.status === 'interview') { try { interview16(a.id); } catch (e) {} } if (a.status === 'offered' && !s.job) { try { acceptJob16(a.id); startJob16(a.id); out.offers++; } catch (e) {} } }
        }
        out.err337 = window.__err337 || null; out.bad = __bad(); out.z = !!s.career337; out.last = !!(s.career337 && s.career337.last); out.dead = s.dead;
        return out;
      });
      check(!BASE && r && !r.err && !r.err337 && r.bad && r.bad.length === 0 && r.z && errors.length === 0, '9. 20 лет с потерями работы: без ошибок и NaN', { r, errors: errors.slice(0, 3) });
      console.log('     сцены: ' + JSON.stringify(r && r.scenes) + ' · выходов на работу: ' + (r && r.offers) + ' · след: ' + (r && r.last));
      await ctx.close();
    }

    // ---------- 10. Находки проверки ----------
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 33710, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        const hire = (p) => { const x = path16(), v = __vac(p); v.id = 'h' + s.clock.ticks + '-' + Math.random(); x.vacancies.push(v); const a = { id: 'app-' + v.id, vacancy: { ...v }, status: 'accepted', probability: 1 }; x.jobApplications.push(a); startJob16(a.id); return a; };
        // (1) Новая жизнь: 4 мес. без работы, 36 мес. учёбы, работа в месяц выпуска — следа перерыва нет.
        __month();
        s.age = 20; s.birthYear = s.year - 20;
        const x = path16(); s.job = null; x.diplomas = []; x.educationHistory = []; x.experience.employment = [{ title: 'X', end: s.clock.ticks, months: 3, reason: 'quit' }];
        for (let i = 0; i < 4; i++) __month();
        out.g4 = gapM337();
        x.study = { status: 'paused', program: 'x337' };
        for (let i = 0; i < 6; i++) __month();
        out.gmStudy = s.career337.gm;
        // подработка студента через startJob16 — без следа
        const p = professions16.find(q => !q.license && profSpec318(q.id) && !(jobEligibility16(fakeVac318(q)).why || []).length) || professions16[0];
        hire(p); out.lastStudentJob = s.career337.last; s.job = null; x.experience.employment = [];
        for (let i = 0; i < 30; i++) __month();
        x.study = null; x.educationHistory.push({ ended: s.clock.ticks, status: 'completed' });
        hire(p); out.lastGrad = s.career337.last;
        __month(); out.lastGrad2 = s.career337.last;
        // запасной путь месяца: работа без startJob16 после учёбы — следа нет
        s.job = null; x.experience.employment = [{ title: p.title, profession: p.id, end: s.clock.ticks, months: 1, reason: 'quit' }];
        for (let i = 0; i < 5; i++) __month();
        x.study = { status: 'paused', program: 'x337' }; __month(); x.study = null; x.educationHistory.push({ ended: s.clock.ticks, status: 'completed' });
        s.job = { title: p.title, professionId: p.id, salary: 1000, tenure: 0 }; __month(); out.lastFallback = s.career337.last;
        // (2) Работающий с недавним перерывом: без «Первого собеседования», тексты — «недавний перерыв».
        __gap(26, 'redundancy', 36); s.career337.last = null; __month();
        const p2 = professions16.find(q => q.id === path16().experience.employment.at(-1).profession);
        const a1 = hire(p2); out.res = s.career337.last && s.career337.last.m;
        for (let i = 0; i < 6; i++) __month();
        const v2 = __vac(p2); v2.id = 'v2-337'; v2.employer = 'Другая'; path16().retry = {};
        applyJob16(v2.id); const a2 = path16().jobApplications.at(-1);
        out.src2 = a2.g337 && a2.g337.src; a2.status = 'interview'; s.pending = [];
        __month(true);
        out.iv2 = s.pending.some(q => q.type === 'iv337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'iv337');
        s.pending = [];
        const card2 = vacancyBuild273(a2.vacancy, a2, { detail: [] }); out.note2 = ((card2.rows || []).find(q => q.label === career337T.cardCut) || {}).note || '';
        a2.status = 'interviewing'; a2.interviewRoll = 0; const n0 = s.log[0];
        finishTask({ id: 't2-337', kind: 'pathInterview', application: a2.id, state: 'active', progress: 1, duration: 1 });
        out.rec2 = s.log[0] !== n0 ? s.log[0].text : '';
        // (3) Ребёнок — тому, кто сидит с ним.
        const kidCase = (gender, partner) => {
          __gap(0, 'redundancy', 34); path16().experience.employment.at(-1).end = s.clock.ticks; s.gender = gender; s.career337.gm = null;
          const kid = __person('Сын', 80, 1); kid.bio27 = { parents: ['player'] }; kid.parents = ['player'];
          if (partner) __partner({ g: partner });
          for (let i = 0; i < 12; i++) __month();
          const w = eff337().why; s.people = s.people.filter(q => q !== kid && q.role !== 'Партнер'); return w;
        };
        out.kidMwithF = kidCase('m', 'f'); out.kidF = kidCase('f', 'm'); out.kidMalone = kidCase('m', null);
        // (4) Нет права работать — программа серая, без «шанс».
        __gap(20, 'quit', 33); __month();
        const keepC = s.citizenships, keepCs = s.citizenship; s.citizenships = ['zz']; s.citizenship = 'zz'; path16().permits = [];
        const q4 = retQuote337(); out.right = q4.why;
        const c4 = __cap(() => gapMenu337(), /Перерыв в работе/);
        out.btn4 = c4 && c4.o.find(o => /^Программа возвращения/.test(o.label));
        s.citizenships = keepC; s.citizenship = keepCs;
        // (5) Служба 333 — своя причина, почти без штрафа, без «Паузы в резюме».
        __gap(0, null, 19); path16().experience.employment = []; s.career337.gm = null; s.career337.cvQ = null;
        const keepSvc = window.svc333; window.svc333 = () => ({ t0: 0, m: 9999, cc: s.country });
        for (let i = 0; i < 12; i++) __month();
        window.svc333 = keepSvc; path16().search = true; path16().searchView78 = { ...path16().view }; s.pending = [];
        for (let i = 0; i < 4; i++) __month(true);
        const E5 = eff337(); out.svc = { why: E5.why, pen: E5.pen, cut: E5.cut, lost: pen337(E5.m, 'lost', s.country) };
        out.cv5 = s.pending.some(q => q.type === 'cv337') || (s.director277?.g?.held || []).some(h => h.q?.type === 'cv337');
        s.pending = [];
        // (6) «Место ждёт, но не то» — по фактическому концу декрета (заменён давно — нет, только что — да).
        __adult(33); s.pending = []; career337Country.de.back = 1;
        const kid6 = __person('Дочь', 80, 1); kid6.bio27 = { parents: ['player'] };
        const fam = family54(), T = s.clock.ticks;
        fam.leaves.push({ id: 'old6', child: kid6.id, person: 'player', status: 'replaced', started: T - 30, ends: T + 1, ended: T - 16, employer: null });
        __month(true); out.back6old = s.pending.some(q => q.type === 'back337' && q.leave === 'old6');
        s.pending = [];
        fam.leaves.push({ id: 'new6', child: kid6.id, person: 'player', status: 'replaced', started: s.clock.ticks - 13, ends: s.clock.ticks + 6, ended: s.clock.ticks, employer: null });
        __month(true); out.back6new = s.pending.some(q => q.type === 'back337' && q.leave === 'new6') || (s.director277?.g?.held || []).some(h => h.q?.type === 'back337');
        s.pending = [];
        // (7) Экран: «идёт, ещё N мес.», кнопка без «шанс», «чему научились» — по курсу, абзац внутри блока поиска.
        const p7 = __gap(20, 'quit', 33); __month();
        task16('ret337', 'Программа возвращения · X', 3, { pid337: p7.id, conv337: .5, roll337: .9, kind337: 'state' }, 15);
        { const keep = show; let rows = null; show = function () { rows = nextCard273 && nextCard273.build().rows; }; try { gapMenu337(); } finally { show = keep; } out.liveRow = JSON.stringify(rows); }
        s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'ret337');
        const v7 = __vac(p7); path16().retry = {}; path16().jobApplications = []; applyJob16(v7.id); const a7 = path16().jobApplications.at(-1);
        a7.g337.m = 16; a7.g337.why = 'child';
        const c7a = ivChances337(a7);
        s.career337.fresh = s.clock.ticks; s.career337.gm.from = s.clock.ticks - 20;
        const c7b = ivChances337(a7);
        out.iv7 = { noCourse: [c7a.honest, c7a.skills], course: [c7b.honest, c7b.skills] };
        path16().search = true; path16().searchView78 = { ...path16().view };
        const html = searchBlock2732(); const d = document.createElement('div'); d.innerHTML = html;
        out.inside = !!d.querySelector('.search2732 .gap337');
        out.toastEmpty = 0; const ot = toast; toast = m => { if (!m) out.toastEmpty++; };
        const keepVo = vacOdds299; vacOdds299 = () => null;
        __gap(0, 'redundancy', 47); path16().experience.employment.at(-1).end = s.clock.ticks;
        s.pending = [{ type: 'lost337', end: s.clock.ticks }];
        const c8 = __cap(() => resolvePending(), /Новая работа/); out.lostX = c8 && c8.x;
        vacOdds299 = keepVo;
        s.pending = [{ type: 'lost337', end: s.clock.ticks }]; resolvePending(); path16().search = true; __click(/^Искать своё/);
        toast = ot;
        return out;
      });
      check(!BASE && r && r.g4 >= 3 && r.gmStudy === null && r.lastStudentJob === null && r.lastGrad === null && r.lastGrad2 === null && r.lastFallback === null, '10.1 учёба закрывает перерыв: ни подработка студента, ни работа после выпуска (и запасным путём месяца) следа не дают', r);
      check(!BASE && r && r.res >= 26 && r.src2 === 'res' && !r.iv2 && /недавний перерыв/.test(r.note2) && /недавний перерыв/.test(r.rec2) && !/перерыв \d/.test(r.rec2), '10.2 работающему — без «Первого собеседования», в записи и на карточке — «недавний перерыв»', r && { res: r.res, src2: r.src2, iv2: r.iv2, note2: r.note2, rec2: r.rec2 });
      check(!BASE && r && r.kidMwithF === 'lost' && r.kidF === 'child' && r.kidMalone === 'child', '10.3 «уход за ребёнком» — тому, кто сидит с ребёнком (не отцу при партнёрше дома)', r && [r.kidMwithF, r.kidF, r.kidMalone]);
      check(!BASE && r && r.right === 'Нет права работать в этой стране' && r.btn4 && r.btn4.disabled && r.btn4.label === 'Программа возвращения', '10.4 нет права работать — программа серая с причиной, без «шанс N%»', r && { right: r.right, btn4: r.btn4 });
      check(!BASE && r && r.svc.why === 'service' && r.svc.pen < r.svc.lost / 3 && r.svc.cut < .04 && !r.cv5, '10.5 после службы 333 — причина «служба», почти без штрафа, без «Паузы в резюме»', r && { svc: r.svc, cv5: r.cv5 });
      check(!BASE && r && !r.back6old && r.back6new, '10.6 «Место ждёт, но не то» — по фактическому концу декрета', r && [r.back6old, r.back6new]);
      check(!BASE && r && /идёт, ещё 3 мес\./.test(r.liveRow || '') && !/ {2}|· "/.test(r.liveRow || ''), '10.7 строка программы — «идёт, ещё 3 мес.», без двойных пробелов', r && r.liveRow && r.liveRow.slice(0, 600));
      check(!BASE && r && r.iv7.noCourse[0] > r.iv7.noCourse[1] && r.iv7.course[1] > r.iv7.course[0], '10.7 «Первое собеседование»: без курса честно лучше, после курса — рассказать, чему научились', r && r.iv7);
      check(!BASE && r && r.inside && r.toastEmpty === 0 && r.lostX && !/—%|\d+% откликов/.test(r.lostX), '10.7 абзац о перерыве — внутри блока поиска; пустых подсказок нет; без числа — другая фраза', r && { inside: r.inside, toastEmpty: r.toastEmpty, lostX: r.lostX });
      check(!BASE && errors.length === 0, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
