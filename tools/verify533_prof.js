// Проверки сборки 533 «Предельный возраст службы, рейсы моряка и пилота» (prof533.js): конец службы и полётов по
// возрасту (запись, поиск, пособие, прогноз = факт через месяц конца), нельзя нанять старше предела, рейсы моряка (где
// герой 278/416, неделя 276, усталость), пилот — подпись недели.
//   node tools/verify533_prof.js            — с индексом цен 294
//   INF=off node tools/verify533_prof.js    — без индекса
//   BASE=1 — index.html без prof533*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__prof533On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="prof533(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'ru', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['prof533', 'prof488', 'prof489', 'w353'], index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__auto325Lvl = flags.includes('char382') ? 'some' : undefined; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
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
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

const EXTRA = () => {
  window.__worker = (pid, o = {}) => { __adult({ age: o.age || 34 }); s.job.professionId = pid; s.job.title = profession16(pid)?.title || pid; s.job.employer = o.employer || 'Тестовая «Ника»'; s.job.workplace = { country: s.country, city: residenceCity() }; const co = company18(); co.months = o.months ?? 30; co.performance = 60; co.manager = 60; return s.job; };
};
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof533*.js' : 'код: prof533.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('prof533.js'), d = order.indexOf('prof533-data.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && order.indexOf('fixes531.js') < d && j < f && ORD.tail(order, j, f), '0. prof533-data.js и prof533.js — после fixes531.js, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('prof533.js') && off.includes('prof533-data.js') && JSON.stringify(off) === JSON.stringify(off.slice().sort()), '0. offline-assets.json: файлы есть, порядок');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 402), '0. кэш 317.402 и новее');
      check(BASE || require('./lib/ver454').fv(INDEX0, 'prof533.js', 533) && require('./lib/ver454').fv(INDEX0, 'prof533-data.js', 533), '0. ?v=533 у файлов');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'prof533.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const vm = require('vm'), cx = {}; vm.createContext(cx);
      if (!BASE) vm.runInContext(fs.readFileSync(path.join(ROOT, 'prof533-data.js'), 'utf8').replace(/^const /mg, 'var '), cx);
      const known = (fs.readFileSync(path.join(ROOT, 'countries-registry.js'), 'utf8').match(/const known = \[([^\]]*)\]/) || [, ''])[1].match(/[a-z]{2}/g) || [];
      check(BASE || known.length >= 30 && known.every(cc => cx.limit533 && cx.limit533[cc] && /^[ABC]$/.test(cx.limit533[cc].c)), '0. limit533 — строка на каждую страну реестра с уверенностью', known.filter(cc => !cx.limit533?.[cc]));
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: [], index, country: 'ru' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __worker('soldier', { age: 49 }); s.birthMonth = (s.clock.month + 2) % 12;
          for (let i = 0; i < 6; i++) __month();
          __worker('seafarer');
          for (let i = 0; i < 8; i++) __month();
          let w = ''; try { w = heroAt278().at + '|' + jobHours27516() + '|' + JSON.stringify(at27514(1, lines27514)); } catch (e) { w = 'ERR ' + e.message; }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), w };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.w === b.r.w, '1. флаг выключен: s, «где герой» и строки — как без prof533*.js', a.r.error || b.r.error || { w: [a.r.w, b.r.w] });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(EXTRA);

    // ---------- 2. Предельный возраст: прогноз = факт через месяц конца службы ----------
    {
      const r = await ev(pg, () => {
        __worker('soldier', { age: 49 }); s.cash = c().cost * 3; if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        s.birthMonth = (s.clock.month + 3) % 12;
        __month();
        const due = typeof due533 === 'function' ? due533(s.job) : null, T0 = s.clock.ticks;
        const F = forecast27514(6), notes = F.map(f => (f.notes || []).join(',')), fact = [], jobs = [], rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); jobs.push(s.job ? s.job.professionId : null); } } finally { Math.random = rand; }
        const emp = path16().experience.employment.at(-1) || {};
        const rec = s.log.find(e => /^Конец службы · /.test(e.title));
        let loss = null; try { loss = lossReason283(T0); } catch (e) { loss = 'ERR'; }
        __month();
        return { due, T0, F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), notes, jobs, emp: { reason: emp.reason, type: emp.type, prof: emp.profession }, rec: rec ? rec.title + ' | ' + rec.text : null, age: s.age, loss, search: !!path16().search, why: typeof whyWork415 === 'function' ? whyWork415(emp) : null, bad: __bad() };
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('2. ' + JSON.stringify({ due: r.due, T0: r.T0, jobs: r.jobs, diffs, notes: r.notes, rec: r.rec, loss: r.loss, why: r.why, search: r.search }));
      check(!r.error && Number.isFinite(r.due) && r.due === r.T0 + 3, '2. срок — месяц после дня рождения, в который исполнилось 50 (Россия)', r.due + ' vs ' + (r.T0 + 3));
      check(!r.error && (r.jobs || []).slice(0, 2).every(x => x === 'soldier') && (r.jobs || []).slice(2).every(x => x === null), '2. служба кончилась в начале месяца срока', r.jobs);
      check(!r.error && r.emp?.reason === 'age533' && r.emp.type === 'redundancy' && /^Конец службы · /.test(r.rec || '') && /50 лет/.test(r.rec || ''), '2. запись в истории работ и «Конец службы»', r.emp);
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '2. прогноз = факт шесть месяцев через конец службы (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && (r.notes || []).some(n => /конец службы/.test(n)), '2. пометка прогноза', r.notes);
      check(!r.error && r.loss === 'fired' && r.why === 'предельный возраст', '2. пособие 283 — «не по своей воле», «Трудовая история» — предельный возраст', [r.loss, r.why]);
      check(!r.error && r.search, '2. поиск работы 305 включился сам', r.search);
      check(!r.error && !(r.bad || []).length, '2. без NaN', r.bad);
    }

    // ---------- 3. Нанять старше предела нельзя; пределы по странам ----------
    {
      const r = await ev(pg, () => {
        __worker('accountant', { age: 55 });
        const v = { profession: 'soldier', country: 'ru', title: 'Военнослужащий' }, v2 = { profession: 'soldier', country: 'us' };
        const why = jobEligibility16(v).why || [], why2 = jobEligibility16(v2).why || [];
        return { why: why.join(' / '), why2: why2.join(' / '), ru: lim533('pilot', 'ru'), jp: lim533('pilot', 'jp'), fa: [lim533('flightattendant', 'in'), lim533('flightattendant', 'ru')], guard: lim533('securityguard', 'ru') };
      });
      note('3. ' + JSON.stringify(r));
      check(!r.error && /Предельный возраст на этой работе в России — 50 лет/.test(r.why) && !/Предельный/.test(r.why2), '3. в 55 лет в армию России не берут, в США — без этой причины', r);
      check(!r.error && r.ru === 65 && r.jp === 68 && r.fa?.[0] === 58 && r.fa[1] === null && r.guard === null, '3. пилот — 65, в Японии 68; бортпроводник — по стране; охранник — без предела', r);
    }

    // ---------- 4. Рейсы моряка: где герой, неделя, усталость, деньги те же ----------
    {
      const r = await ev(pg, () => {
        __worker('seafarer');
        const t = s.clock.ticks, ring = [0, 1, 2, 3, 4, 5].map(k => !!sea533(t + k)?.on);
        let tOn = t; while (!sea533(tOn)?.on) tOn++;
        let tOff = t; while (sea533(tOff)?.on) tOff++;
        const out = { ring, onAt: heroAt278(tOn).at, away: heroAway416(tOn)?.why, awayText: heroAway416(tOn)?.text, block: heroBlock278(tOn), offAt: heroAt278(tOff).at };
        s.clock.ticks = tOn; out.lineOn = jobHours27516(); out.bus = businessEligible54(); s.clock.ticks = tOff; out.lineOff = jobHours27516(); s.clock.ticks = t;
        out.onM = JSON.stringify(at27514(1, lines27514)); window.__prof533On = false; out.offM = JSON.stringify(at27514(1, lines27514)); window.__prof533On = true;
        return out;
      });
      note('4. ' + JSON.stringify(r));
      check(!r.error && r.ring.filter(Boolean).length === 4, '4. круг: четыре месяца из шести в море', r.ring);
      check(!r.error && r.onAt === 'sea533' && r.away === 'sea533' && /в рейсе на судне/.test(r.awayText || '') && /в рейсе/.test(r.block || '') && r.offAt === 'home', '4. в море — «не дома» (278, 416), встречи нельзя; между рейсами — дома', r);
      check(!r.error && /в рейсе на судне/.test(r.lineOn) && /дома между рейсами/.test(r.lineOff) && r.bus === false, '4. неделя: подпись строки работы; командировок «Дальний рейс» нет', r);
      check(!r.error && r.onM === r.offM, '4. деньги месяца те же с рейсами и без');
    }

    // ---------- 5. Прогноз = факт у моряка, пилот — подпись недели ----------
    {
      const r = await ev(pg, () => {
        __worker('seafarer', { age: 40 }); s.cash = c().cost * 2;
        __month();
        const F = forecast27514(6), fact = [], at = [], rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { at.push(heroAt278().at); __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        __worker('pilot', { age: 40 }); const line = jobHours27516(), lim = due533(s.job) - s.clock.ticks;
        return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), at, line, lim, bad: __bad() };
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('5. ' + JSON.stringify({ at: r.at, diffs, line: r.line, lim: r.lim }));
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && (r.at || []).includes('sea533'), '5. прогноз = факт шесть месяцев у моряка (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && /рейсы и ночёвки вне дома/.test(r.line || '') && r.lim > 12 * 24, '5. пилот: подпись недели, до предела 65 — 25 лет', r);
      check(!r.error && !(r.bad || []).length, '5. без NaN', r.bad);
    }
    // ---------- 6. Ревью: якорь у старого сохранения (шаг открытия), день рождения, который ждёт окна ----------
    {
      const r = await ev(pg, () => {
        __worker('soldier', { age: 50 }); s.birthMonth = s.clock.month; if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        delete s.prof533;
        const T = s.clock.ticks, x = s.clock;
        // monthlyBudget (fixes27530) сдвигает тик без месяца: до шага открытия срок выходил на месяц позже.
        let rawBefore; x.ticks = T + 1; try { rawBefore = contractEnds27530(); } finally { x.ticks = T; }
        const step = (open27569 || []).find(z => z[0] === 'prof533.js'); if (step) step[1]();
        const a = s.prof533?.a;
        let raw; x.ticks = T + 1; try { raw = contractEnds27530(); } finally { x.ticks = T; }
        const mb = monthlyBudget();
        const yd = seed533 ? (() => { const S = { clock: { ticks: 100, month: 5, yearDue: true }, age: 49, birthMonth: 5 }; seed533(S); const S2 = { clock: { ticks: 100, month: 5, yearDue: false }, age: 50, birthMonth: 5 }; seed533(S2); return [S.prof533?.a, S2.prof533?.a]; })() : null;
        __month();
        return { rawBefore, raw, a, T, road: mb.fix27530?.road || 0, ended: !s.job, yd };
      });
      note('6. ' + JSON.stringify(r));
      check(!r.error && r.raw === true && Number.isFinite(r.a) && r.a === r.T - 600, '6. шаг открытия заводит якорь: monthlyBudget (тик + 1 без месяца) видит конец службы', r);
      check(!r.error && r.road > 0 && r.ended, '6. monthlyBudget без дороги в месяц конца, месяц кончает службу', r);
      check(!r.error && r.yd && r.yd[0] === r.yd[1], '6. день рождения ждёт окна (yearDue) — тот же якорь', r.yd);
    }

    // ---------- 7. Ревью: срок прошёл раньше — текст с нынешним возрастом ----------
    {
      const r = await ev(pg, () => {
        __worker('police', { age: 63 }); delete s.prof533; __month();
        const e = s.log.find(e => /^Конец службы · /.test(e.title));
        return { job: !!s.job, text: e && e.text };
      });
      note('7. ' + JSON.stringify(r));
      check(!r.error && !r.job && /60 лет, а вам уже 63 года/.test(r.text || '') && !/Вам исполнилось 60/.test(r.text || ''), '7. старое сохранение старше предела: «а вам уже 63 года»', r);
    }

    // ---------- 8. Ревью: «Уволиться в конце месяца» 353 в последний месяц службы — серая, одна запись ----------
    {
      const r = await ev(pg, () => {
        __worker('soldier', { age: 50 }); s.birthMonth = s.clock.month; s.prof533 = { v: 533, a: s.clock.ticks - 600 };
        let opts = null; const old = show; show = function (t, x, o, ...m) { opts = (o || []).map(z => ({ l: z.label, d: !!z.disabled })); return old.call(this, t, x, o, ...m); };
        try { quitAsk2732(() => {}, () => {}); } finally { show = old; }
        __close();
        if (typeof quitLater353 === 'function') quitLater353();
        const n0 = s.log.length; __month();
        return { opts, titles: s.log.slice(0, s.log.length - n0).map(e => e.title), quit: !!s.w353?.quit };
      });
      note('8. ' + JSON.stringify(r));
      check(!r.error && (r.opts || []).some(o => o.l === 'Уволиться в конце месяца' && o.d), '8. «Уволиться в конце месяца» — серая', r.opts);
      check(!r.error && r.titles.some(t => /^Конец службы · /.test(t)) && !r.titles.some(t => /Заявление об уходе/.test(t)) && !r.quit, '8. одна запись «Конец службы», без «Заявление об уходе больше не нужно»', r.titles);
    }

    // ---------- 9. Ревью: круг моряка не сдвигается, когда заводится компания; планы не на рейс ----------
    {
      const r = await ev(pg, () => {
        __worker('seafarer'); const t = s.clock.ticks, ring = () => [0, 1, 2, 3, 4, 5].map(k => sea533(t + k)?.on ? 1 : 0).join('');
        const r1 = ring(), co = s.job.company18; delete s.job.company18; const r0 = ring(); s.job.company18 = co;
        let at = t; while (!(sea533(at)?.on && sea533(at + 1)?.on && sea533(at + 2)?.on)) at++;
        const o = { a: () => ({ lead: at - t }), b: () => ({ lead: at - t + 3 }), quit: () => ({ lead: at - t }) }; wrapSea533(o, () => 6, () => 2);
        const v500 = typeof sea500 === 'function' ? [sea500(at, 2), sea500(at + 3, 2)] : null;
        return { r1, r0, a: o.a(), b: o.b(), quit: o.quit(), v500 };
      });
      note('9. ' + JSON.stringify(r));
      check(!r.error && r.r1 === r.r0, '9. круг рейсов — без company18', r);
      check(!r.error && r.a === null && r.b && r.quit && r.v500 && r.v500[0] === true && r.v500[1] === false, '9. свой план, чей шаг со всеми сдвигами в рейсе, не задумывается (и через sea500 обёрток 500)', r);
    }

    // ---------- 10. Ревью: пенсия за выслугу 488 через конец службы — прогноз = факт (своя жизнь: в той же странице
    // повторные дни рождения после телепортации возраста сбивают налог с процентов 294 в прогнозе — и без 533) ----------
    {
      const P10 = await page(browser, { country: 'ru', seed: 431 }); await P10.pg.evaluate(EXTRA);
      const r = await ev(P10.pg, () => {
        __worker('soldier', { age: 49 }); s.cash = c().cost * 3; if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        s.birthMonth = (s.clock.month + 3) % 12;
        __month();
        const z = s.prof488; if (!z || !z.m) return { error: 'нет s.prof488' };
        z.m.ru = z.m.ru || {}; z.m.ru.soldier = (z.m.ru.soldier || 0) + 240; z.y0 = z.y0 || {}; z.y0.ru = s.year - 25;
        const F = forecast27514(6), fact = [], pen = [], rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); pen.push(Math.round(s.prof488?.gv || 0)); } } finally { Math.random = rand; }
        const e = s.log.find(e => /^Конец службы · /.test(e.title));
        return { F: F.map(f => Math.round(f.cash)), fact, pen, text: e && e.text, bad: __bad() };
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('10. ' + JSON.stringify({ diffs, pen: r.pen, text: r.text }));
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '10. прогноз = факт через конец службы с пенсией за выслугу (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && (r.pen || []).slice(2).every(v => v > 0) && /пенсия за выслугу/.test(r.text || ''), '10. пенсия пришла в месяц конца службы, запись о ней', r);
      // Продолжение 274 за взрослого сына-военного: якорь новой жизни — по её возрасту, сроку и месяцу.
      const c = await ev(P10.pg, () => {
        const k = __kid(30, 'm'); k.bio27.job = { title: 'Военнослужащий по контракту', profession: 'soldier', months: 120, incomeRatio: 1 };
        window.lifeStored274 = () => true; window.packFirstWrite274 = () => {};
        s.dead = true; s.ending = 'x'; log('Последняя запись', 'x', 'Конец', true); estateObserve58();
        const ok = continueAs274(k.id), am = s.age * 12 + ((s.clock.month - (s.birthMonth ?? 0)) % 12 + 12) % 12;
        return { ok, am, a: s.prof533?.a, expect: s.clock.ticks - am, job: s.job?.professionId || null, left: s.job ? due533(s.job) - s.clock.ticks : null, age: s.age };
      });
      note('10. продолжение: ' + JSON.stringify(c));
      check(!c.error && c.ok && c.a === c.expect && c.job === 'soldier' && c.left === 12 * 50 + 1 - c.am, '10. продолжение 274: якорь новой жизни и срок службы сына (до 50 лет)', c);
      check(!P10.errors.length, '10. ошибок страницы нет', P10.errors.slice(0, 3));
      await P10.ctx.close();
    }

    // ---------- 11. Ревью: той же профессии в другой стране — предел той страны; отрисовка не пишет ----------
    {
      const r = await ev(pg, () => {
        __worker('soldier', { age: 55 }); s.job.workplace = { country: 'us', city: 'Нью-Йорк' };
        const why = (jobEligibility16({ profession: 'soldier', country: 'ru', title: 'Военнослужащий' }).why || []).join(' / ');
        __worker('seafarer'); while (!sea533(s.clock.ticks)?.on) __month();
        render(); const a = SNAP(), stop = __rand();
        try { render(); monthlyBudget(); forecast27514(6); heroAway416(); week276(); jobHours27516(); } finally { var n = stop(); }
        render(); const b = SNAP();
        return { why, same: a === b, diff: a === b ? null : __diff(a, b), n };
      });
      note('11. ' + JSON.stringify(r));
      check(!r.error && /Предельный возраст на этой работе в России — 50 лет/.test(r.why), '11. своя работа той же профессии в другой стране — предел страны вакансии', r.why);
      check(!r.error && r.same && r.n === 0, '11. отрисовка, прогноз и неделя не пишут в s и не тратят Math.random', r);
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
