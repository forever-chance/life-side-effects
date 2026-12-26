// Проверки сборки 508 «Общая беда» (crisis508-data.js, crisis508.js, crisis508-win.js).
//   node tools/verify508_crisis.js            — с индексом цен 294
//   INF=off node tools/verify508_crisis.js    — без индекса
//   BASE=1 — index.html без файлов 508: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__crisis508On — s побайтово как без файлов (эпидемия с карантином, работа, 24 мес.).
//  2. crisis508 — чистая функция месяца; эпидемии мира есть, одни на все страны.
//  3. Карантин: работа, которую можно делать из дома, — без транспорта и дороги; прогноз = факт через карантин.
//  4. Люди круга: пожилой маме — тяжёлая пневмония, брату — потеря работы (запись «Без работы · Имя»).
//  5. Своё дело и сокращения: hazard312 и layoffRisk231 выше; при полном потолке 334 сокращения прежние.
//  6. Школа на дистанте: дорога ребёнка 0, часы ухода в неделе, оценки ниже.
//  7. Записи «Эпидемия», «Карантин», окно «Карантин» и итог; строка города 453, «Общая беда» в 391; отрисовка не пишет в s.
//  8. По проверке: деменция не затирается, 59 лет — предел потери работы, штат вашего дела, «навещать» — не того, с кем
//     живёте, и без процента, если заразить нельзя; бензин в карантин; спад не множится дважды с 507; ушедший из школы 452.
//  9. Машина в карантин: бензин на дорогу 0, прогноз = факт через конец карантина.
// 10. Решение ведущего: болезнь не самых близких — тихо (без уведомления, просьбы о помощи, «Друг просит»), строка в итогах
//     года, parentHealthMonth143 её кончает; шанс в месяц по возрасту — 70+ за эпидемию около 15–20%.
// 11. «Эпидемия» и «Карантин» — обязательные: пишутся и при полном годовом пределе режиссёра.
// 12. Строка города: до 1000 px беда и новости города — сразу после города, на широком экране — в конце.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="crisis508(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 508, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__crisis508On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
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
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  // По проверке 507–508: зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами часы игры
  // (pulse раз в 250 мс) берут Date.now, счётчик det сдвигается — под нагрузкой жизнь выходила другой (мигал раздел
  // «побайтово как без файлов»).
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__moveTo = (cc, city) => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = city || countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, city: s.housing.city, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
    // Поездка «прямо сейчас»: завершается в этом месяце (travelEndMonth52 без хода месяца).
    window.__trip = (cc, city, m, days = 7) => { const x = travel52(); x.lastEnd = -1; s.clock.month = m; const t = { id: 'trip501-' + s.clock.ticks, status: 'away', departed: s.clock.ticks, home: s.country, country: cc, city, days, comfort: 'standard', fee: 0 }; x.trips.push(t); travelEndMonth52(); return t; };
  });
  return { pg, ctx, errors };
}


const EXTRA = () => {
  window.__ym = () => s.year * 12 + s.clock.month;
  window.__vac = pid => {
    const x = path16(), city = residenceCity(), p = profession16(pid), id = 'app-508-' + s.clock.ticks;
    const v = { id: 'vac-508-' + s.clock.ticks, profession: p.id, title: p.title, employer: 'Новый работодатель', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: Math.round(vacancyWage97(s.country, city) * p.salary * .85), hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
    x.jobApplications.push({ id, vacancy: v, status: 'accepted', probability: 1 });
    return id;
  };
  window.__hire = id => { const keepE = jobEligibility16, keepT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {}; try { return startJob16(id); } finally { jobEligibility16 = keepE; toast = keepT; __close(); } };
  window.__remotePid = () => (professions16.find(p => p.remote && !p.license && !p.required && p.field !== 'creative') || professions16.find(p => p.remote)).id;
  window.__calm = rand => () => .1 + .89 * rand();
  window.__money = (n = 6) => { const F = forecast27514(n); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < n; k++) { __month(true); s.pending = []; fact.push(s.cash); } } finally { Math.random = rand; } return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) }; };
};
const near = (F, f, tol = 2) => Array.isArray(F) && Array.isArray(f) && F.length === f.length && F.every((v, i) => Math.abs(v - f[i]) <= tol);

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('crisis508-data.js'), j = order.indexOf('crisis508.js'), w = order.indexOf('crisis508-win.js'), g = order.indexOf('gate277b.js'), c7 = order.indexOf('city507.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > c7 && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g, '0. crisis508-data.js и crisis508.js — после city507.js, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['crisis508.js', 'crisis508-data.js', 'crisis508-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 376, '0. кэш life-offline-317.376 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 508 && +b414[3] === cache, '0. build414 — сборка 508 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['ordinary',\{fn:'crisis508'\}\]/.test(dd) && /pendingClass277\.crisis508='answer'/.test(dd) && /thought277\.own\.crisis508/.test(dd), '0. director277-data.js: записи, окно, мысли 508');
    check(BASE || require('./lib/ver454').dv(INDEX0, 376), '0. director277-data.js — ?v=317.376 и новее');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'crisis508-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'crisis508-data\.js'/.test(ta), '0. crisis508-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || (+((D('tools/order_check.js').match(/crisis508:\s*(\d+)/)||[])[1]||0) >= 508), '0. order_check: LATE.crisis508');
    const src = BASE ? '' : ['crisis508.js', 'crisis508-win.js', 'crisis508-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /508/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-508.txt')) && /verify508_crisis/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-508.txt, release-suite');
    check(BASE || /\['508',/.test(D('ui453-data.js')), '0. строка «Что нового» 508');
  }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 508' : 'код: файлы 508') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); const ym = __ym(); window.__epi508 = { a: ym, b: ym + 20, la: ym + 1, lb: ym + 6 }; __hire(__vac(__remotePid())); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      await A.pg.evaluate(EXTRA); await B.pg.evaluate(EXTRA);
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__crisis508On — s побайтово как без файлов 508 (эпидемия, 24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    const P = await page(browser, { on: true, base: BASE });
    const { pg } = P;
    await pg.evaluate(EXTRA);
    await ev(pg, () => __adult());
    if (want(2)) {
      const r = await ev(pg, () => {
        const done = __rand(), before = SNAP(), ym = __ym();
        const a = JSON.stringify(crisis508('ru', ym + 40)), b = JSON.stringify(crisis508('ru', ym + 40));
        const L = epis508(), e = L.find(x => x.a > ym);
        const same = e ? !!crisis508('ru', e.a).epi && !!crisis508('de', e.a).epi : false;
        return { same: a === b, still: before === SNAP(), rnd: done(), n: L.length, both: same, years: L.map(x => Math.floor(x.a / 12)) };
      });
      check(r.same && r.still && r.rnd === 0, '2. crisis508 — тот же ответ, s не меняется, Math.random не тратится', r);
      check(r.n >= 1 && r.both, '2. эпидемии мира есть и идут во всех странах сразу', r);
    }
    if (want(3)) {
      const r = await ev(pg, () => {
        __hire(__vac(__remotePid())); const ym = __ym();
        window.__epi508 = { a: ym, b: ym + 12, la: ym + 2, lb: ym + 4 };
        const j = { ...s.job, country: s.country, city: s.job.workplace.city, area: s.job.workplace.area };
        const t0 = transport16(j), r0 = schedule23().road, c0 = commuteMinutes();
        s.clock.month += 2; if (s.clock.month > 11) { s.clock.month -= 12; s.year++; }
        const t1 = transport16(j), r1 = schedule23().road, c1 = commuteMinutes(), home = lockHome508();
        s.clock.month -= 2; if (s.clock.month < 0) { s.clock.month += 12; s.year--; }
        thought277.auto.base = 0; s.cash = 5e6;
        return { t0, t1, r0, r1, c0, c1, home, money: __money(6), pid: s.job.professionId };
      });
      check(r && r.home && r.t0 > 0 && r.t1 === 0 && r.r1 === 0 && r.c1 === 0, '3. карантин: работа из дома — транспорт, дорога недели и минуты 0', r);
      check(r && near(r.money?.F, r.money?.fact), '3. прогноз = факт через карантин', r && r.money);
    }
    if (want(4)) {
      const r = await ev(pg, () => {
        const ym = __ym(); window.__epi508 = { a: ym - 1, b: ym + 12, la: ym + 50, lb: ym + 51 };
        const keep4 = { ...cfg508.ill.p, job: cfg508.job.p.epi };
        cfg508.ill.p.old = 1; cfg508.job.p.epi = 1;
        const M = s.people.find(p => p.alive && p.role === 'Мать'); if (!M) return { nomom: 1 };
        M.age = 72; M.country = s.country; delete M.parentHealth143; delete M.crisis508;
        let B = s.people.find(p => p.alive && ['Брат', 'Сестра'].includes(p.role));
        if (!B) { B = s.people.find(p => p.alive && p.role === 'Отец'); }
        B.age = 40; B.country = s.country; delete B.crisis508;
        if (B.bio27) B.bio27.job = { title: 'Бухгалтер', incomeRatio: 1 }; else adultState55(B).job = { title: 'Бухгалтер', incomeRatio: 1 };
        B.occupation = 'Бухгалтер'; B.bond = 80; if (B.inner) { B.inner.bond = 80; B.inner.affection = 80; }
        cfg508.ill.max = 1;
        __month();
        const ill = M.parentHealth143, job = B.bio27 ? B.bio27.job : B.agency55?.job;
        const recs = s.log.slice(0, 12).map(e => e.title);
        Object.assign(cfg508.ill.p, { old: keep4.old, very: keep4.very, mid: keep4.mid }); cfg508.job.p.epi = keep4.job;
        return { ill: ill?.name, why: ill?.crisis508, job: job || null, occ: B.occupation, recs, name: B.name };
      });
      check(r && r.ill === 'Тяжёлая пневмония' && r.why === 'epi', '4. пожилой маме в эпидемию — тяжёлая пневмония', r);
      check(r && r.job === null && r.occ === 'Поиск работы' && r.recs.some(t => t === 'Без работы · ' + r.name), '4. брат потерял работу — запись «Без работы · Имя»', r);
    }
    if (want(5)) {
      const r = await ev(pg, () => {
        const ym = __ym();
        window.__epi508 = { a: ym + 100, b: ym + 101, la: ym + 100, lb: ym + 101 };
        const cc = s.country, h0 = hazard312(cc);
        if (!s.job) __hire(__vac(__remotePid()));
        const co = { finance: 60, size: 'medium' }, l0 = layoffRisk231(co);
        window.__epi508 = { a: ym - 1, b: ym + 12, la: ym + 50, lb: ym + 51 };
        const h1 = hazard312(cc), l1 = layoffRisk231(co);
        const keep = window.full334; window.full334 = () => true; const l2 = layoffRisk231(co); window.full334 = keep;
        return { h0, h1, l0, l1, l2 };
      });
      check(r && r.h1 > r.h0 && r.l1 > r.l0 && Math.abs(r.l2 - r.l0) < 1e-12, '5. в эпидемию удары по делу и сокращения чаще; при полном потолке 334 сокращения прежние', r);
    }
    if (want(6)) {
      const r = await ev(pg, () => {
        const ym = __ym(); window.__epi508 = { a: ym, b: ym + 12, la: ym + 1, lb: ym + 4 };
        let K = s.people.find(p => p.alive && p.role === 'Ребенок');
        if (!K) { K = person('Ребенок', 8, s.gender === 'f' ? 'f' : 'm'); s.people.push(K); }
        K.age = 8; K.country = s.country; K.city18 = residenceCity(); K.school = { type: 'public', grades: 70 };
        const w0 = childWeek27526(K).road, c0 = schedule23().care;
        s.clock.month += 2; if (s.clock.month > 11) { s.clock.month -= 12; s.year++; }
        const w1 = childWeek27526(K), c1 = schedule23();
        const R = Math.random; Math.random = () => .5;
        const A = { grades: 70, type: 'public' }; B508.gradeTerm(A, K.id, 'school'); const g0 = A.grades;
        const A2 = { grades: 70, type: 'public' }; gradeTerm(A2, K.id, 'school'); const g1 = A2.grades;
        Math.random = R;
        s.clock.month -= 2; if (s.clock.month < 0) { s.clock.month += 12; s.year--; }
        return { w0, w1: w1.road, dist: w1.dist508, c0, c1: c1.care, add: c1.school508, g0, g1 };
      });
      check(r && r.w0 > 0 && r.w1 === 0 && r.dist && r.c1 > r.c0 && r.g1 === r.g0 - 2, '6. дистант: дорога ребёнка 0, часы ухода в неделе, оценки на 2 ниже', r);
    }
    if (want(7)) {
      const r = await ev(pg, () => {
        delete s.crisis508; s.age = 30; s.pending = [];
        const ym = __ym(); window.__epi508 = { a: ym + 1, b: ym + 14, la: ym + 2, lb: ym + 5 };
        __month(); __month(true); const t1 = s.log.slice(0, 6).map(e => e.title);
        __month(true); const t2 = s.log.slice(0, 6).map(e => e.title), q = s.pending.find(x => x.type === 'crisis508');
        s.pending = q ? [q] : []; if (q) resolvePending();
        const title = document.querySelector('#modal h2')?.textContent || document.querySelector('#modal')?.innerText?.slice(0, 40);
        const b = [...document.querySelectorAll('#modal button')].find(b => /Сидеть дома/i.test(b.textContent));
        if (b) b.click(); if ($('#modal').open) closeModal();
        const t3 = s.log[0]?.title;
        render(); const before = SNAP(); render();
        const line = cityLine453(), F = facts391(s.country), sec = F.secs.find(x => x.key === 'crisis508');
        return { t1, t2, win: !!q, title, t3, still: before === SNAP(), line, sec: sec?.text, cls: recordClass277(s.log[0].title, s.log[0].text, s.log[0].tag) };
      });
      check(r && r.t1.some(t => /^Эпидемия · /.test(t)), '7. запись «Эпидемия · Страна»', r && r.t1);
      check(r && r.t2.some(t => /^Карантин · /.test(t)) && r.win, '7. запись «Карантин · Страна» и окно в очереди', r && [r.t2, r.win]);
      check(r && /Карантин/i.test(r.title || '') && r.t3 === 'Карантин дома', '7. окно «Карантин» и итог «Карантин дома»', r && [r.title, r.t3]);
      check(r && /карантин/.test(r.line || '') && /Карантин до конца/.test(r.sec || ''), '7. строка города 453 и раздел «Общая беда» в 391', r && [r.line, r.sec]);
      check(r && r.still, '7. отрисовка не пишет в s', r);
    }
    // ---------- 8. По проверке 508 ----------
    if (want(8)) {
      const r = await ev(pg, () => {
        __close(); const ym = __ym(); window.__epi508 = { a: ym - 1, b: ym + 12, la: ym - 1, lb: ym + 6 };
        const keep = { old: cfg508.ill.p.old, very: cfg508.ill.p.very, mid: cfg508.ill.p.mid, job: cfg508.job.p.epi, max: cfg508.ill.max, jmax: cfg508.job.max };
        cfg508.ill.p.old = 1; cfg508.ill.p.very = 1; cfg508.ill.p.mid = 1; cfg508.job.p.epi = 1; cfg508.ill.max = 9; cfg508.job.max = 9;
        const M = s.people.find(p => p.alive && p.role === 'Мать'), F = s.people.find(p => p.alive && p.role === 'Отец');
        if (!M || !F) return { noparents: 1 };
        for (const p of [M, F]) { p.country = s.country; delete p.crisis508; delete p.parentHealth143; }
        M.age = 75; M.parentHealth143 = { kind: 'illness', name: 'Деменция', status: 'stability', since: s.clock.ticks - 5 };
        // Отец 62 лет с работой — без потери работы (пенсия 58 по нулевому доходу); брат в штате вашего дела — тоже.
        F.age = 62; if (F.bio27) F.bio27.job = { title: 'Бухгалтер', incomeRatio: 1 }; else adultState55(F).job = { title: 'Бухгалтер', incomeRatio: 1 };
        let B = s.people.find(p => p.alive && ['Брат', 'Сестра'].includes(p.role));
        if (!B) { B = person('Брат', 35, 'm', s.country); s.people.push(B); familyState27(); }
        B.age = 35; B.country = s.country; B.bond = 80; delete B.crisis508; if (B.inner) B.inner.bond = 80;
        const bIn = circle508().includes(B);
        if (B.bio27) B.bio27.job = { title: 'Повар', incomeRatio: 1 }; else adultState55(B).job = { title: 'Повар', incomeRatio: 1 };
        const keepOwned = bzOwned272; bzOwned272 = () => [{ id: 'biz-t', status: 'active', staff155: [B.id] }];
        try { __month(); } finally { bzOwned272 = keepOwned; }
        const out = { dem: M.parentHealth143?.name, fJob: !!(F.bio27 ? F.bio27.job : F.agency55?.job), bJob: !!(B.bio27 ? B.bio27.job : B.agency55?.job), bIn, bCr: B.crisis508 || null };
        __month(); out.bLost = !(B.bio27 ? B.bio27.job : B.agency55?.job); // контроль: вне штата — теряет
        Object.assign(cfg508.ill.p, { old: keep.old, very: keep.very, mid: keep.mid }); cfg508.job.p.epi = keep.job; cfg508.ill.max = keep.max; cfg508.job.max = keep.jmax;
        // Окно: родитель, с которым вы живёте, — не «навещать»; родитель моложе 60 — без процента, визит обходится.
        const h0 = JSON.stringify(s.housing); s.housing.mode = 'parents'; s.housing.occupant = M.id;
        out.livesWith = parent508()?.id === M.id;
        s.housing.mode = 'rent'; s.housing.occupant = null;
        delete M.parentHealth143; M.age = 50; M.city18 = residenceCity();
        const away = s.people.filter(p => p.alive && p !== M && ['Мать', 'Отец', 'Бабушка', 'Дедушка'].includes(p.role)).map(p => [p, p.country]);
        for (const [p] of away) p.country = 'xx';
        __room();
        const par = parent508();
        out.young = par?.id === M.id ? canSick508(M) : 'нет';
        const q = { type: 'crisis508', k: 'test|' + ym, t: s.clock.ticks }; s.pending = [q];
        resolvePending(); const labels = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
        out.label = labels.find(l => /Навещать/i.test(l)) || null;
        const b = [...document.querySelectorAll('#modal button')].find(b => /Навещать/i.test(b.textContent)); if (b) b.click(); if ($('#modal').open) closeModal();
        out.visitRec = s.log[0]?.text; out.visitIll = M.parentHealth143?.name || null;
        for (const [p, c] of away) p.country = c;
        s.housing = JSON.parse(h0);
        // Бензин на дорогу до работы в карантин не тратится.
        if (!s.job) __hire(__vac(__remotePid()));
        const vb = B508.vehicleCost56; B508.vehicleCost56 = () => ({ fixed: 10, variable: 5, total: 15 });
        const vLock = lockHome508() ? vehicleCost56({ owner: 'player', kind: 'car' }) : 'нет карантина';
        window.__epi508 = { a: ym + 100, b: ym + 101, la: ym + 100, lb: ym + 101 };
        const vFree = vehicleCost56({ owner: 'player', kind: 'car' }); B508.vehicleCost56 = vb;
        out.vLock = vLock; out.vFree = vFree;
        // Спад: при живом 507 сокращения второй раз не множатся.
        const cc = s.country; let Y = null; for (let y = s.year; y < s.year + 80; y++) if (shocks294(cc, y).some(x => x.kind === 'recession')) { Y = y; break; }
        if (Y != null) {
          const keepY = s.year, keepM = s.clock.month; s.year = Y; s.clock.month = 5;
          const co = { finance: 60, size: 'medium' }; const keepF = window.full334; window.full334 = () => false;
          window.__city507On = 1; const l507 = layoffRisk231(co), lb = B508.layoffRisk231(co);
          window.__city507On = 0; const l508 = layoffRisk231(co), lb0 = B508.layoffRisk231(co);
          window.full334 = keepF; s.year = keepY; s.clock.month = keepM;
          out.rec = { Y, l507, lb, l508, lb0 };
        }
        // Ушёл из школы 452 — в карантин оценки не меняются.
        let K = s.people.find(p => p.alive && p.role === 'Ребенок'); if (!K) { K = person('Ребенок', 15, 'm'); s.people.push(K); }
        K.age = 15; K.country = s.country; K.school = { type: 'public', grades: 60, left452: { t: s.clock.ticks, how: 'work' } };
        window.__epi508 = { a: ym - 1, b: ym + 12, la: ym - 1, lb: ym + 6 };
        const R = Math.random; Math.random = () => .5;
        const A1 = { ...K.school }; K.school = A1; B508.gradeTerm(A1, K.id, 'school'); const g0 = A1.grades;
        const A2 = { ...K.school, grades: 60 }; K.school = A2; gradeTerm(A2, K.id, 'school'); const g1 = A2.grades;
        Math.random = R;
        out.left = { g0, g1 };
        return out;
      });
      check(r && r.dem === 'Деменция', '8. деменция «стабильно» у мамы в эпидемию не затирается пневмонией', r);
      check(r && r.fJob === true, '8. отец 62 лет не теряет работу (до 59: пенсия 58 по нулевому доходу была бы 0)', r);
      check(r && r.bIn && r.bJob === true && r.bLost === true, '8. брат в штате вашего дела работу не теряет (вне штата — теряет)', r);
      check(r && r.livesWith === false, '8. «Навещать» — не того, с кем вы живёте', r);
      check(r && r.young === false && r.label && !/%/.test(r.label) && !r.visitIll && /Обошлось/.test(r.visitRec || ''), '8. маму 50 лет навещать — без процента, обходится, болезни нет', r);
      check(r && r.vLock && r.vLock.variable === 0 && r.vLock.total === 10 && r.vFree.total === 15, '8. бензин на дорогу до работы в карантин не тратится', r && [r.vLock, r.vFree]);
      check(r && (!r.rec || Math.abs(r.rec.l507 - r.rec.lb) < 1e-12 && r.rec.l508 > r.rec.lb0), '8. спад: при живом 507 сокращения второй раз не множатся, без 507 — 508 множит', r && r.rec);
      check(r && r.left && r.left.g1 === r.left.g0, '8. ушёл из школы 452 — оценки в карантин не меняются', r && r.left);
    }
    // ---------- 10. Решение ведущего: тихая болезнь не самых близких; шанс по возрасту ----------
    if (want(10)) {
      const r = await ev(pg, () => {
        __close(); const ym = __ym(); window.__epi508 = { a: ym - 1, b: ym + 12, la: ym + 50, lb: ym + 51 };
        if (!s.crisis508) __month(); // первый месяц 508 — снимок
        const keep = { ...cfg508.ill.p, max: cfg508.ill.max, job: cfg508.job.p.epi };
        const tiers = { p: { ...cfg508.ill.p }, very: cfg508.ill.very };
        cfg508.ill.p.old = 1; cfg508.ill.p.very = 1; cfg508.ill.p.mid = 1; cfg508.ill.max = 9; cfg508.job.p.epi = 0;
        const M = s.people.find(p => p.alive && p.role === 'Мать'); if (!M) return { nomom: 1 };
        M.age = 74; M.country = s.country; delete M.parentHealth143; delete M.crisis508;
        const F = person('Друг', 72, 'f', s.country); F.bond = 55; if (F.inner) { F.inner.bond = 55; F.inner.affection = 55; } F.city18 = residenceCity(); s.people.push(F);
        const inCircle = circle508().includes(F), close = close350(F);
        const t = s.clock.ticks + 1; __month();
        const N = life61().notices, fN = N.filter(n => n.personId === F.id).length, mN = N.filter(n => n.personId === M.id && n.created === t).length;
        const out = { name: F.name, inCircle, close, fIll: F.parentHealth143?.name, q: F.crisis508?.q, fN, mN, mIll: M.parentHealth143?.name, mQ: M.crisis508?.q || 0 };
        out.need = diagNeed27578(F); out.needBase = B508.diagNeed27578(F);
        out.il = snap461(F).il; out.ilBase = B508.snap461(F).il;
        out.line = yearLine508();
        try { out.sum = yearSummary277(''); } catch (e) { out.sum = 'ошибка: ' + e.message; }
        // Болезнь кончается обычным путём parentHealthMonth143 — без уведомления, флаг снимается.
        if (!F.parentHealth143) return out;
        F.parentHealth143.due = s.clock.ticks; const R = Math.random; Math.random = () => 0;
        try { parentHealthMonth143(); } finally { Math.random = R; }
        out.after = { ph: F.parentHealth143 || null, q: F.crisis508?.q || 0, fN: life61().notices.filter(n => n.personId === F.id).length };
        // Шанс в месяц растёт с возрастом (решение ведущего: около 15–20% людей 70+ за эпидемию).
        Object.assign(cfg508.ill.p, { old: keep.old, very: keep.very, mid: keep.mid }); cfg508.ill.max = keep.max; cfg508.job.p.epi = keep.job;
        out.tiers = tiers;
        const P = (age, mo) => { const p = cfg508.ill.p; const x = age >= cfg508.ill.very ? p.very : age >= cfg508.ill.old ? p.old : p.mid; return 1 - Math.pow(1 - x, mo); };
        out.share = { m60: P(65, 18), m70: P(75, 18), m80: P(85, 18) };
        return out;
      });
      check(r && r.inCircle && !r.close && r.fIll === 'Тяжёлая пневмония' && r.q === 1, '10. подруга 72 лет (близость 55) в круге, не из самых близких — болеет тихо', r);
      check(r && r.fN === 0 && r.mN >= 1 && r.mIll === 'Тяжёлая пневмония' && !r.mQ, '10. уведомление — только о маме, о подруге — нет (паузы 275.63 нет)', r);
      check(r && r.need === 0 && r.il === 0 && r.ilBase === 1, '10. без просьбы о помощи в быту (diagNeed27578 — 0) и без «Друг просит» 461', r);
      check(r && /Эпидемия задела и знакомых/.test(r.line) && r.line.includes(r.name) && /Эпидемия задела/.test(r.sum || ''), '10. строка в «Итогах прожитого года»', r && [r.line, r.sum]);
      check(r && r.after && r.after.ph === null && r.after.q === 0 && r.after.fN === 0, '10. parentHealthMonth143 кончает болезнь — без уведомления, флаг снят', r && r.after);
      check(r && r.tiers && r.tiers.p.mid < r.tiers.p.old && r.tiers.p.old < r.tiers.p.very && r.share.m70 > .1 && r.share.m70 < .2 && r.share.m80 > .15 && r.share.m80 < .26 && r.share.m60 < .08, '10. шанс в месяц растёт с возрастом; 70+ за эпидемию — около 15–20%', r && [r.tiers, r.share]);
    }
    // ---------- 11. Решение ведущего: «Эпидемия» и «Карантин» приходят и при полном годовом пределе ----------
    if (want(11)) {
      const r = await ev(pg, () => {
        __close(); delete s.crisis508; s.age = 30;
        const ym = __ym(); window.__epi508 = { a: ym + 1, b: ym + 14, la: ym + 1, lb: ym + 5 };
        __month();
        __close(); s.clock.running = false; __room(); year277().n = 12;
        const head = s.log[0]; advanceMonth(); if ($('#modal').open) closeModal(); s.pending = [];
        const titles = []; for (const e of s.log) { if (e === head) break; titles.push(e.title); }
        year277().n = 12; const blocked = !decide277('ordinary', 'Карантин · Россия', false, 'Общая беда') && decide277('must', 'Карантин · Россия', false, 'Общая беда');
        return { titles, blocked, cls: recordClass277('Карантин · Россия', 'Общая беда', false, ['crisis508m']) };
      });
      check(r && r.titles.some(t => /^Эпидемия · /.test(t)) && r.titles.some(t => /^Карантин · /.test(t)) && r.blocked && r.cls === 'must', '11. при полном годовом пределе режиссёра «Эпидемия · Страна» и «Карантин · Страна» всё равно пишутся (обязательные)', r);
    }
    // ---------- 12. Решение ведущего: на узком экране беда и новости города — сразу после города ----------
    if (want(12)) {
      await pg.setViewportSize({ width: 390, height: 844 });
      const r = await ev(pg, () => {
        __close(); const ym = __ym(); window.__epi508 = { a: ym - 1, b: ym + 12, la: ym - 1, lb: ym + 6 };
        const keepP = window.parts507, keepOn = window.__city507On;
        window.__city507On = 1; parts507 = () => ['стройка у дома']; window.__ui453On = 1;
        const done = __rand(), before = SNAP();
        const narrow = cityLine453(); render(); const shown = document.querySelector('.city453')?.textContent || '';
        const still = before === SNAP(), rnd = done();
        parts507 = keepP; window.__city507On = keepOn; window.__ui453On = 0; render();
        return { narrow, shown, still, rnd, mm: narrow508() };
      });
      await pg.setViewportSize({ width: 1280, height: 900 });
      const w = await ev(pg, () => { const keepP = window.parts507, keepOn = window.__city507On; window.__city507On = 1; parts507 = () => ['стройка у дома']; const x = cityLine453(); parts507 = keepP; window.__city507On = keepOn; return { x, mm: narrow508() }; });
      const n = r && String(r.narrow).split(' · ');
      check(r && r.mm && n[1] === 'карантин' && n[2] === 'стройка у дома' && r.shown === r.narrow, '12. до 1000 px: «Город · карантин · стройка у дома · …» — беда первой после города', r);
      check(r && r.still && r.rnd === 0, '12. строка города не пишет в s и не тратит Math.random', r);
      check(w && !w.mm && /стройка у дома · карантин$/.test(w.x || ''), '12. на широком экране — как было: в конце строки', w);
    }
    // ---------- 9. Машина в карантин: бензин 0, прогноз = факт через конец карантина ----------
    if (want(9)) {
      const Q = await page(browser, { on: true, base: BASE, seed: 509 });
      await Q.pg.evaluate(EXTRA);
      const r = await ev(Q.pg, () => {
        __adult(); __hire(__vac(__remotePid())); s.cash = 5e6;
        const z = transportState56(); if (!z.licenses.includes(s.country)) z.licenses.push(s.country);
        const m = vehicleCatalog56.find(m => m.kind === 'car' && m.roles?.[s.country] === 1) || vehicleCatalog56.find(m => m.kind === 'car');
        const q = vehicleOffer56(m.id, true); const v = buyVehicle56(q.id, false); if (!v) return { nocar: 1 };
        z.selected = v.id; __close();
        const ym = __ym();
        window.__epi508 = { a: ym + 100, b: ym + 101, la: ym + 100, lb: ym + 101 };
        const free = vehicleCost56(v);
        window.__epi508 = { a: ym - 1, b: ym + 12, la: ym - 1, lb: ym + 3 };
        const lock = vehicleCost56(v);
        thought277.auto.base = 0;
        return { free, lock, home: lockHome508(), money: __money(6) };
      });
      check(r && r.home && r.free && r.free.variable > 0 && r.lock.variable === 0 && Math.abs(r.lock.total - r.lock.fixed) < 1e-9, '9. карантин: бензин машины на дорогу до работы — 0', r && [r.free, r.lock, r.home]);
      check(r && near(r.money?.F, r.money?.fact), '9. прогноз = факт с машиной через конец карантина', r && r.money);
      check(Q.errors.length === 0, '9. без ошибок страницы', Q.errors);
      await Q.ctx.close();
    }
    check(P.errors.length === 0, 'без ошибок страницы', P.errors);
    await P.ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
