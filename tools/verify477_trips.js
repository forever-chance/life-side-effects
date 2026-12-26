// Проверки сборки 477 «Поездка как глава и права» (trips477-data.js, trips477.js, trips477-win.js).
//   node tools/verify477_trips.js            — с индексом цен 294
//   INF=off node tools/verify477_trips.js    — без индекса
//   BASE=1 — index.html без trips477*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__trips477On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="trips477(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['trips477'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true;  }, flags);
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
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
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
const T477_BUY = 'купили щётку';
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
const EXTRA = () => {
  window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
  window.__other = () => (cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity();
  window.__draft = (days = 7) => ({ country: s.country, city: __other(), days, comfort: 'standard', companion: null });
  // Готовая поездка: завершена в этом месяце, с записью о возвращении.
  window.__trip = (o = {}) => {
    const t = Object.assign({ id: 'tr477-' + s.clock.ticks + '-' + Math.random().toString(36).slice(2, 6), status: 'completed', departed: s.clock.ticks, closed: s.clock.ticks, days: 7, country: s.country, home: s.country, city: __other(), comfort: 'standard', fee: Math.round(c().cost * .05) }, o);
    (s.travel52 ??= travel52()).trips.push(t);
    log('Поездка осталась в памяти', t.city + ' · ' + t.days + ' дн. Вы вернулись к своим делам.', 'Отдых');
    s.log[0].trip477 = t.id;
    return t;
  };
};
async function setup(browser, opt = {}) { const r = await page(browser, opt); await r.pg.evaluate(EXTRA); return r; }

(async () => {
  console.log((BASE ? 'BASE: без trips477' : 'код: trips477') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('trips477-data.js') > at('work457.js') && at('trips477.js') > at('trips477-data.js') && at('trips477.js') < at('fixes27590-data.js'), '0. trips477-data.js и trips477.js — после work457, перед fixes27590*.js');
    check(at('trips477-win.js') > 0 && at('trips477-win.js') < at('gate277b.js'), '0. trips477-win.js — до gate277b.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['trips477.js', 'trips477-data.js', 'trips477-win.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 327 && !!bm && +bm[1] >= 477 && !!lm && lm[1] === cm[1], '0. кэш 317.327+ и build414 — 477+ (кэш build414 = кэш воркера)', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    for (const f of ['trips477.js', 'trips477-win.js']) {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      check(!/Math\.random\(\)/.test(code), '0. ' + f + ' не зовёт Math.random()');
    }
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/LIVE_DATA = \{[^}]*'trips477-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'trips477-data\.js'/.test(ta), '0. trips477-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(/trips477: 477/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.trips477 = 477');
    check(/fn:'trips477'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. записи 477 — строкой в director277-data.js');
    check(/(Текущая сборка —|до неё) 477/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. 477 в верхней строке CLAUDE.md');
    check(fs.existsSync(path.join(ROOT, 'docs/plans/trips/texts-477.md')), '0. копия текстов — docs/plans/trips/texts-477.md');
    check(/delete s\.trips477/.test(fs.readFileSync(path.join(ROOT, 'trips477.js'), 'utf8')), '0. продолжение 274 снимает s.trips477');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'pl', seed: 4771, flags: [], index });
        const r = await ev(pg, () => {
          __adult({ age: 30 }); __noAuto();
          try { bookTravel52(__draft(7)); } catch (e) {}
          try { beginDriving56(); } catch (e) {}
          for (let i = 0; i < 12; i++) __month();
          transportMenu56(); const lab = __labels().filter(l => /^Обучение и допуск/.test(l)); __close();
          const sv = s.savedAt; delete s.savedAt; return { snap: SNAP(), lab };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = await run(INDEX0);
      check(!A.r.error && !B.r.error && A.r.snap === B.r.snap, '1. без __trips477On — s побайтово как без файлов (поездка, автошкола, 12 месяцев)', A.r.error || B.r.error || 'разные');
      check(JSON.stringify(A.r.lab) === JSON.stringify(B.r.lab), '1. без флага — кнопка автошколы прежняя', [A.r.lab, B.r.lab]);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [A.errors, B.errors]);
    }
    // ---------- 2. Сцены поездки ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4772 });
      const r = await ev(pg, () => {
        __adult({ age: 32 }); __noAuto();
        const out = {};
        // доля поездок со сценами и состав
        let n = 0, two = 0; const kinds = {};
        for (let i = 0; i < 400; i++) { const t = { id: 'x' + i, status: 'completed', days: i % 2 ? 7 : 3, country: s.country, home: s.country, city: __other(), comfort: 'standard', fee: 100 }; const L = tripScenes477(t); if (L.length) n++; if (L.length > 1) two++; for (const k of L) kinds[k] = (kinds[k] || 0) + 1; }
        out.share = n / 400; out.two = two; out.kinds = kinds;
        out.home = tripScenes477({ id: 'h', status: 'completed', days: 7, stayHome86: true, country: s.country, city: residenceCity() }).length;
        out.bus = tripScenes477({ id: 'b', status: 'completed', days: 7, business54: true, country: s.country, city: __other() }).length;
        // окно «Багаж потерялся»: купить — деньги = сумме на кнопке, итог — к записи о поездке
        const t = __trip({ days: 7 });
        s.pending = [{ type: 'trip477', k: 'bag', tr: t.id, n: null, t: s.clock.ticks, i: 0 }];
        resolvePending(); out.title = document.querySelector('#modal h2')?.textContent || ''; out.labels = __labels();
        const c0 = s.cash, lab = out.labels.find(l => /^Купить самое нужное/.test(l)) || '';
        const M = +lab.replace(/[^\d]/g, ''); out.M = M;
        const snap0 = SNAP(); render(); out.renderDiff = __diff(snap0, SNAP()).filter(x => /trips477|pending|travel52/.test(x) && !/decisionId24/.test(x));
        __click(/^Купить самое нужное/); out.paid = Math.round(c0 - s.cash); out.left = s.pending.length;
        out.rec = s.log.find(e => e.trip477 === t.id)?.text || '';
        // «Подождать» — исход по шансу на кнопке
        const t2 = __trip({ days: 7 });
        s.pending = [{ type: 'trip477', k: 'bag', tr: t2.id, n: null, t: s.clock.ticks, i: 0 }];
        resolvePending(); out.wait = __labels().find(l => /^Подождать/.test(l)) || '';
        const hint = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(x => /найдут/.test(x)) || '';
        out.hint = hint; const ok = chance436('477|bag|' + t2.id + '|0', cfg477.bagFind).ok;
        __click(/^Подождать/); const r2 = s.log.find(e => e.trip477 === t2.id)?.text || '';
        out.waitOk = ok ? r2.includes(T477.sc.bag.r.ok) : r2.includes(T477.sc.bag.r.no);
        // ссора со спутником — напряжение растёт, «Уступить» — снижается
        const P = __person('Друг', 70, 32, 'f'); const t3 = __trip({ days: 7, companion: P.id }); P.inner.strain = 20;
        s.pending = [{ type: 'trip477', k: 'fight', tr: t3.id, n: P.id, t: s.clock.ticks, i: 0 }];
        resolvePending(); out.fightLab = __labels(); __click(/^Разойтись на день/); out.strain = P.inner.strain;
        out.fightRec = s.log.find(e => e.trip477 === t3.id)?.text || '';
        // устаревшее окно снимается
        const t4 = __trip({ days: 7 }); t4.closed = s.clock.ticks - 9;
        s.pending = [{ type: 'trip477', k: 'rain', tr: t4.id, n: null, t: s.clock.ticks, i: 0 }];
        resolvePending(); out.stale = s.pending.length; __close();
        out.bad = __bad();
        return out;
      });
      note('2. ' + JSON.stringify(r).slice(0, 1200));
      check(!r.error && r.share > .45 && r.share < .65 && r.two > 0, '2. сцены — примерно в половине поездок, иногда две', r);
      check(!r.error && r.home === 0 && r.bus === 0, '2. «Отпуск дома» и командировка — без сцен', r);
      check(!r.error && r.title === 'Багаж потерялся' && r.labels.some(l => /^Подождать/.test(l)), '2. окно «Багаж потерялся» с вариантами', r);
      check(!r.error && r.M > 0 && r.paid === r.M && r.left === 0, '2. «Купить самое нужное» — списано ровно как на кнопке', r);
      check(!r.error && r.rec.includes(T477_BUY), '2. итог дописан к записи о поездке', r.rec);
      check(!r.error && r.renderDiff && !r.renderDiff.length, '2. отрисовка с открытым окном не пишет в s (поля 477, очередь, поездки)', r.renderDiff);
      check(!r.error && /найдут — \d+%/.test(r.hint) && r.waitOk, '2. «Подождать» — шанс на кнопке = исход', r);
      check(!r.error && r.strain > 20 && r.fightRec.length > 0, '2. ссора в дороге — «Разойтись на день» поднимает напряжение', r);
      check(!r.error && r.stale === 0, '2. окно о давней поездке тихо снимается', r);
      check(!r.error && !(r.bad || []).length, '2. без NaN', r.bad);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Настоящая поездка, спутник позже ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'fr', seed: 4773 });
      const r = await ev(pg, () => {
        __adult({ age: 33 }); __noAuto();
        const out = {};
        travelLeave52().balance = 30;
        out.booked = !!bookTravel52(__draft(7));
        const tr = s.travel52.trips.slice(-1)[0];
        for (let i = 0; i < 4 && tr.status !== 'completed'; i++) { __close(); s.clock.running = false; __room(); advanceMonth(); out.pend = (out.pend || 0) + s.pending.filter(q => q.type === 'trip477').length; s.pending = []; if ($('#modal').open) closeModal(); }
        out.st = tr.status; out.tagged = !!s.log.find(e => e.trip477 === tr.id);
        // спутник: по поездке ищем того, кто задержится
        const P = __person('Друг', 70, 33, 'm');
        let late = null;
        for (let i = 0; i < 300 && !(late && out.early); i++) { const t = { id: 'lt' + i, status: 'completed', days: 7, country: s.country, home: s.country, city: __other(), companion: P.id }; const txt = returns477(t, s.clock.ticks); if (/уехал/.test(txt[0] || '')) out.early = txt[0]; if (!late && /остал/.test(txt[0] || '')) late = { t, txt }; }
        out.lateTxt = late && late.txt[0];
        out.w0 = where278(P, s.clock.ticks).at; out.w1 = where278(P, s.clock.ticks + 1); out.w2 = where278(P, s.clock.ticks + 2).at;
        out.bad = __bad();
        return out;
      });
      note('3. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && r.booked && r.st === 'completed' && r.tagged, '3. настоящая поездка: запись о возвращении помечена для итога сцен', r);
      check(!r.error && !!r.early && !!r.lateTxt, '3. спутник уезжает раньше или задерживается — строкой к записи', r);
      check(!r.error && r.w0 === 'home' && r.w1 && r.w1.at === 'trip' && /задержал/.test(r.w1.text || '') && r.w2 === 'home', '3. задержавшийся спутник — в следующем месяце «в поездке» (where278)', r);
      check(!r.error && !(r.bad || []).length, '3. без NaN', r.bad);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Права ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'pl', seed: 4774 });
      const r = await ev(pg, () => {
        __adult({ age: 25 }); __noAuto();
        const out = {}, z = transportState56();
        transportMenu56(); out.lab = __labels().find(l => /^Обучение и допуск/.test(l)) || '';
        out.hint = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(x => /сдадите/.test(x)) || ''; __close();
        const fee = driveFee477(), c0 = s.cash; out.feeK = fee / (c().cost * .035);
        out.ok1 = beginDriving56(); out.paid = Math.round(c0 - s.cash); out.feeR = Math.round(fee);
        const t = s.clock.tasks.find(x => x.kind === 'driving56'); out.task = t && [t.p477, t.n477, t.hours];
        const pass = h2752('477|exam|pl|1') < t.p477;
        for (let i = 0; i < 6 && z.licenseCourse; i++) __month();
        out.pass = pass; out.lic = z.licenses.includes('pl'); out.ex = s.trips477?.ex?.pl;
        out.head = s.log.slice(0, 12).map(e => e.title).find(x => /вождению/.test(x)) || '';
        if (out.lic) { z.licenses = z.licenses.filter(x => x !== 'pl'); s.trips477.ex.pl = { n: 1, fail: true, t: s.clock.ticks }; }
        {
          out.retakeFee = Math.round(driveFee477()); transportMenu56(); out.hint2 = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(x => /пересдача/.test(x)) || ''; __close();
          out.ok2 = beginDriving56(); const t2 = s.clock.tasks.find(x => x.kind === 'driving56'); out.t2 = t2 && [t2.p477, t2.n477];
        }
        const k = __kid(7, 'm'); const kids = bikeKids477().map(x => x.id);
        s.pending = [{ type: 'trip477', k: 'bikeKid', n: k.id, t: s.clock.ticks }]; resolvePending(); out.kidLab = __labels(); __click(/^Потом/); out.kidNext = s.trips477?.kid?.[k.id]?.next; out.kidIn = kids.includes(k.id);
        return out;
      });
      note('4. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && /сдадите — 40%/.test(r.hint), '4. кнопка автошколы — шанс сдать по стране (Польша 40%)', r);
      check(!r.error && r.ok1 && Math.abs(r.feeK - .9) < 1e-9 && r.paid === r.feeR, '4. цена — по стране, списано = на кнопке', r);
      check(!r.error && r.task && r.task[0] === .4 && r.task[1] === 1, '4. в деле — шанс и номер попытки', r);
      check(!r.error && r.lic === r.pass && r.ex && r.ex.fail === !r.pass, '4. экзамен: исход = бросок по шансу', r);
      check(!r.error && (r.pass ? /получен/.test(r.head) : /не сдан/.test(r.head)), '4. запись об итоге экзамена', r.head);
      check(r.retakeFee < r.feeR && /пересдача/.test(r.hint2) && r.ok2 && r.t2[1] === 2 && r.t2[0] > .4, '4. пересдача дешевле, шанс выше, попытка 2', r);
      check(!r.error && r.kidIn && (r.kidLab || []).some(l => /^Учить (самому|самой)/.test(l)) && r.kidNext > 0, '4. свой ребёнок 7 лет — «Велосипед · Имя», «Потом» — снова позже', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4775, age: '0' });
      const r = await ev(pg, () => {
        __grow(16); const z = transportState56();
        const out = { age: driveAge477() };
        transportMenu56(); out.lab = __labels().some(l => /^Обучение и допуск/.test(l)); __close();
        const v = { id: 'car-x', kind: 'car', model: (vehicleCatalog56?.find?.(m => m.kind === 'car') || {}).id || 'car56-city', condition: 80, country: s.country, city: residenceCity(), area: s.housing?.area, owner: 'player', status: 'owned' };
        out.before = vehicleUsable56(v); z.licenses.push('us'); out.after = vehicleUsable56(v);
        return out;
      });
      note('4б. ' + JSON.stringify(r));
      check(!r.error && r.age === 16 && r.lab && r.after === true, '4. США: автошкола с 16, с правами можно водить', r);
      check(!errors.length, '4б. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 5. Дорога и велосипед ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'nl', seed: 4776, age: '0' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(7);
        const keepR = transportRoute56;
        // велосипед на работу (у взрослого) — проверяем функцию без жизни взрослого: подмена маршрута
        s.job = s.job || { title: 'x' }; s.transport56 = s.transport56 || transportState56();
        transportRoute56 = () => ({ mode: 'bike', minutes: 20 }); s.health259 = s.health259 || { fitness: 30 }; s.health259.fitness = 40; bikeRide477(); out.fit = s.health259.fitness;
        s.age = 30; transportRoute56 = () => ({ mode: 'car', minutes: 50 }); out.jam = jam477(); transportRoute56 = () => ({ mode: 'public', minutes: 50 }); out.noJam = jam477();
        transportRoute56 = keepR; s.job = null; s.age = 7;
        // велосипед: ребёнок 7 лет с мамой дома
        const M = homeParents298()[0]; out.mom = !!M;
        if (M) {
          s.pending = [{ type: 'trip477', k: 'bike', n: M.id, t: s.clock.ticks }];
          resolvePending(); out.title = document.querySelector('#modal h2')?.textContent || ''; out.labels = __labels();
          const ok = chance436('477|bike|0|' + s.clock.ticks, bikeOdds477()).ok;
          const m0 = (M.memories || []).length;
          __click(/^Ехать дальше/); out.ok = ok; out.bike = s.trips477?.bike || null; out.mem = (M.memories || []).length - m0;
          out.rec = s.log[0]?.title;
        }
        out.bad = __bad();
        return out;
      });
      note('5. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && Math.abs(r.fit - 40.3) < 1e-6, '5. свой велосипед на работу — форма чуть вверх', r);
      check(!r.error && r.jam === .3 && r.noJam === 0, '5. машина и долгая дорога — усталость, общественный транспорт — нет', r);
      check(!r.error && r.mom && r.title === 'Велосипед' && r.labels.some(l => /^Ехать дальше самостоятельно|^Ехать дальше (самому|самой)/.test(l)), '5. окно «Велосипед» у ребёнка 7 лет', r);
      check(!r.error && (r.ok ? r.bike && r.bike.ok && r.mem === 1 && /^Научились кататься/.test(r.rec) : !r.bike), '5. научились — память у мамы и запись; нет — снова позже', r);
      check(!r.error && !(r.bad || []).length, '5. без NaN', r.bad);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 6. После проверки: шлюз, условия сцен, последняя попытка, причина серой кнопки, дорога в декрет ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'jp', seed: 4777 });
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __noAuto();
        const out = {};
        // условия сцен: внутри страны — без «Багажа», с попутчиком — без «Ужина у местных», дождь — от 5 дней
        const P = __person('Друг', 70, 30, 'm');
        const dom = { id: 'd1', status: 'completed', days: 3, country: s.country, home: s.country, city: __other(), journey57: { route: 'public' } };
        out.domKinds = cands477(dom).map(x => x[0]);
        out.abroadCar = cands477({ id: 'd2', status: 'completed', days: 7, country: 'kr', home: s.country, city: 'Сеул', journey57: { route: 'car' } }).map(x => x[0]);
        out.abroadFly = cands477({ id: 'd3', status: 'completed', days: 7, country: 'kr', home: s.country, city: 'Сеул', journey57: { route: 'public' } }).map(x => x[0]);
        out.withParty = cands477({ id: 'd4', status: 'completed', days: 1, country: s.country, home: s.country, city: __other(), companion: P.id }).map(x => x[0]);
        // ранний отъезд спутника — не у однодневной поездки
        let early1 = 0; for (let i = 0; i < 200; i++) { const t = { id: 'e' + i, status: 'completed', days: 1, country: s.country, home: s.country, city: __other(), companion: P.id }; const txt = returns477(t, s.clock.ticks).join(' '); if (/раньше/.test(txt)) early1++; }
        out.early1 = early1;
        // шлюз: окна trip477 разных поездок — разные (поле node)
        const a = { type: 'trip477', k: 'rain', tr: 'A', t: 1, i: 0, node: 'trip|A|0' }, b = { type: 'trip477', k: 'rain', tr: 'B', t: 2, i: 0, node: 'trip|B|0' };
        out.same = typeof same277 === 'function' ? same277(a, b) : null;
        // ключ экзамена — свой у наследника
        out.heir = typeof heroKeys27568 !== 'undefined' && heroKeys27568.includes('2752|477|exam|');
        // причина серой кнопки автошколы — по той же цене, что на кнопке (Япония дороже прежней)
        const fee = driveFee477(); out.feeK = fee / (c().cost * .035);
        s.cash = c().cost * .035 * 1.2; transportMenu56();
        const bt = [...document.querySelectorAll('#modal button')].find(b => /^Обучение и допуск/.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()));
        out.disabled = !!bt && (bt.disabled || bt.getAttribute('aria-disabled') === 'true'); out.why = bt ? bt.textContent : ''; __close();
        // последняя попытка велосипеда (свой ребёнок) — без процента
        const k = __kid(8, 'f'); (s.trips477 ??= { v: 477 }).kid = { [k.id]: { n: cfg477.bike.tries - 1 } };
        s.pending = [{ type: 'trip477', k: 'bikeKid', n: k.id, t: s.clock.ticks, node: 'x' }]; resolvePending();
        const me = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(x => /^Учить/i.test(x.trim())) || '';
        out.lastLab = me; __click(/^Учить/); out.lastOk = !!s.trips477.kid[k.id].ok;
        // дорога в декрет и в отпуске — не считается
        const keepR = transportRoute56; transportRoute56 = () => ({ mode: 'car', minutes: 60 });
        out.jamOn = jam477(); const keepL = leaveNow302; leaveNow302 = () => true; out.jamLeave = jam477(); leaveNow302 = keepL;
        transportRoute56 = keepR;
        out.bad = __bad();
        return out;
      });
      note('6. ' + JSON.stringify(r).slice(0, 1200));
      check(!r.error && !r.domKinds.includes('bag') && !r.domKinds.includes('rain') && r.abroadFly.includes('bag') && !r.abroadCar.includes('bag') && r.abroadFly.includes('rain'), '6. «Багаж» — только при перелёте за границу, дождь — от 5 дней', r);
      check(!r.error && !r.withParty.includes('local') && !r.withParty.includes('fight') && r.early1 === 0, '6. с попутчиком — без «Ужина у местных»; однодневная поездка — без ссоры и раннего отъезда', r);
      check(!r.error && r.same === false, '6. окна trip477 разных поездок шлюз различает', r);
      check(!r.error && r.heir, '6. ключ экзамена — в heroKeys27568', r);
      check(!r.error && r.feeK > 1.5 && r.disabled && /Не хватает/.test(r.why), '6. серая автошкола — с причиной по той же цене (Япония)', r);
      check(!r.error && !/\d+%/.test(r.lastLab) && r.lastOk, '6. последняя попытка велосипеда — без процента и получается', r);
      check(!r.error && r.jamOn === .3 && r.jamLeave === 0, '6. дорога в отпуске за свой счёт не утомляет', r);
      check(!r.error && !(r.bad || []).length, '6. без NaN', r.bad);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
