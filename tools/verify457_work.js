// Проверки сборки 457 «Работа: из поездки, переезд творца, сам на заработках» (work457-data.js, work457.js, work457-win.js).
//   node tools/verify457_work.js            — с индексом цен 294
//   INF=off node tools/verify457_work.js    — без индекса
//   BASE=1 — index.html без work457*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__work457On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="work457(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['work457'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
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
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
const EXTRA = () => {
  window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
  window.__keepMonth = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); } };
  window.__other = () => (cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity();
  window.__draft = () => ({ country: s.country, city: __other(), days: 7, comfort: 'standard', companion: null });
  window.__mom = cc => { const M = s.people.find(p => p.alive && p.role === 'Мать'); M.country = cc; M.city18 = (cities[cc] || [])[0]; M.privateCash = 0; M.inner.trust = 60; M.inner.strain = 5; return M; };
  window.__vac = (pid = 'socialworker') => {
    const x = path16(), city = residenceCity(), p = profession16(pid), id = 'app-457-' + s.clock.ticks;
    const v = { id: 'vac-457-' + s.clock.ticks, profession: p.id, title: p.title, employer: 'Новый работодатель', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: Math.round(vacancyWage97(s.country, city) * p.salary * .85), hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
    x.jobApplications.push({ id, vacancy: v, status: 'accepted', probability: 1 });
    return id;
  };
  window.__hire = id => { const keepE = jobEligibility16, keepT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {}; try { return startJob16(id); } finally { jobEligibility16 = keepE; toast = keepT; __close(); } };
};
async function setup(browser, opt = {}) { const r = await page(browser, opt); await r.pg.evaluate(EXTRA); return r; }

(async () => {
  console.log((BASE ? 'BASE: без work457' : 'код: work457') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('work457-data.js') > at('fixes442.js') && at('work457.js') > at('work457-data.js') && at('work457.js') < at('fixes27590-data.js'), '0. work457-data.js и work457.js — после fixes442, перед fixes27590*.js');
    check(at('work457-win.js') > 0 && at('work457-win.js') < at('gate277b.js'), '0. work457-win.js — до gate277b.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['work457.js', 'work457-data.js', 'work457-win.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 318 && !!bm && +bm[1] >= 457 && !!lm && lm[1] === cm[1], '0. кэш 317.318+ и build414 — 457+ (кэш build414 = кэш воркера)', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    for (const f of ['work457.js', 'work457-win.js']) {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      check(!/Math\.random\(\)/.test(code), '0. ' + f + ' не зовёт Math.random()');
    }
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/LIVE_DATA = \{[^}]*'work457-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'work457-data\.js'/.test(ta), '0. work457-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(/work457: 457/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.work457 = 457');
    check(/fn:'work457'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. записи 457 — строкой в director277-data.js');
    check(/(Текущая сборка —|до неё) 457/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. 457 в верхней строке CLAUDE.md');
    check(fs.existsSync(path.join(ROOT, 'docs/plans/work/texts-457.md')), '0. копия текстов — docs/plans/work/texts-457.md');
    check(/delete F\.work457/.test(fs.readFileSync(path.join(ROOT, 'work457.js'), 'utf8')), '0. продолжение 274 снимает s.work457');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4571, flags: [], index });
        const r = await ev(pg, () => {
          __adult({ age: 34 }); __noAuto(); s.job.format = 'remote'; __mom('de');
          const d = __draft(); d.work457 = true; try { bookTravel52(d); } catch (e) {}
          for (let i = 0; i < 12; i++) __month();
          const sv = s.savedAt; delete s.savedAt; const out = SNAP(); s.savedAt = sv; return out;
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = await run(INDEX0);
      check(typeof A.r === 'string' && A.r === B.r, '1. без window.__work457On — s побайтово как без файлов 457 (12 мес., поездка с флагом)', typeof A.r === 'string' && typeof B.r === 'string' ? 'разные' : [A.r, B.r]);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors]);
    }
    // ---------- 2. Работа из поездки ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'nl', seed: 4572 });
      const r = await ev(pg, () => {
        __adult({ age: 34 }); __noAuto(); const out = {};
        // офисная работа — кнопка серая с причиной
        s.job.format = 'near'; travelDraftMenu52(__draft()); out.office = __labels().filter(l => /^Работать из поездки/.test(l)); __close();
        s.job.format = 'remote'; company18().performance = 95;
        // найти месяц, где бросок на кнопке — «да»
        for (let i = 0; i < 24 && !tripRes457().ok; i++) __month();
        const res = tripRes457(); out.res = { p: res.p, ok: res.ok, n: res.n };
        const d = __draft(); travelDraftMenu52(d); out.labels = __labels(); __close();
        travelLeave52().balance = 0; d.work457 = true;
        out.why = travelWhy52(d); out.whyNo = travelWhy52({ ...d, work457: false });
        out.booked = bookTravel52(d);
        const t = (s.travel52.trips || []).slice(-1)[0];
        out.trip = { status: t?.status, leaveNeed: t?.leaveNeed, w: t?.work457 };
        __month(); out.st1 = t.status; out.rec1 = s.log.slice(0, 5).map(e => e.title);
        const bal = travelLeave52().balance;
        s.cash = c().cost * 6; s.clock.fatigue = 60;
        __month(); out.st2 = t.status; out.bal = [bal, travelLeave52().balance];
        out.recovery = t.recovery; out.cut = t.cut457; out.end = s.log.slice(0, 6).map(e => e.title + ': ' + e.text).filter(x => /Поездка осталась/.test(x));
        out.bad = __bad();
        return out;
      });
      note('2. ' + JSON.stringify(r).slice(0, 1200));
      check(!r.error && (r.office || []).length === 0, '2. у офисной работы «Работать из поездки» нет', r.office);
      check(!r.error && (r.labels || []).some(l => /^Работать из поездки · нет$/.test(l)), '2. у удалённой работы — «Работать из поездки · нет» в окне поездки', r.labels);
      check(!r.error && !(r.why || []).some(w => /отпуск/.test(w)) && (r.whyNo || []).some(w => /дней отпуска/.test(w)), '2. с работой из поездки отпускные дни не нужны (без — нужны)', [r.why, r.whyNo]);
      check(!r.error && r.booked && r.trip.leaveNeed === 0 && r.trip.status === 'requested' && r.trip.w && r.trip.w.ok === r.res.ok, '2. заявка: отпуск не нужен, согласие — бросок с кнопки', r.trip);
      check(!r.error && r.st1 === (r.res.ok ? 'approved' : 'declined') && r.rec1.some(t => /^Работа из поездки (не )?согласована$/.test(t)), '2. ответ руководителя в следующем месяце = число на кнопке', [r.st1, r.rec1]);
      check(!r.error && r.st2 === 'completed' && r.bal[1] >= r.bal[0], '2. поездка прошла, отпускные дни не списаны', [r.st2, r.bal]);
      check(!r.error && r.cut > 0 && r.recovery === Math.round((r.recovery + r.cut) * .5) && (r.end || []).some(x => /работали из поездки/.test(x)), '2. восстановление — половина обычного, запись говорит почему', r);
      check(!r.error && !(r.bad || []).length, '2. без NaN', r.bad);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Творческая карьера при переезде ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4573 });
      const r = await ev(pg, () => {
        __adult({ age: 34 }); __noAuto(); __month(); const out = {};
        const x = clients50();
        const mk = (track, slot) => { const cl = clientForOffer50({ id: 'o457' + track, track, country: 'ru', clientSlot50: slot }); cl.completed.push({ application: 'a', tick: 0, quality: 70, fee: 100, title: 'Заказ' }); cl.lastCompleted = -100; cl.lastInvite = -100; return cl; };
        const A = mk('finearts', 0), B = mk('theatre', 0); x.lastOffer = -100;
        reputation262('finearts').value = 2; reputation262('theatre').value = 2;
        s.country = 'de'; __month();
        out.online = [A.online457, B.online457]; out.cc = [A.country, B.country];
        out.rep = [s.reputation262.finearts.value, s.reputation262.theatre.value];
        out.rec = s.log.slice(0, 5).map(e => e.title + ': ' + e.text).filter(x => /^Работа на новом месте/.test(x));
        A.lastInvite = -100; B.lastInvite = -100; x.lastOffer = -100;
        const before = creative47().applications.length;
        const keepC = creativeCheck47; creativeCheck47 = () => ({ why: [], probability: .5 }); let oA = null; try { oA = clientInvitation50(A); } finally { creativeCheck47 = keepC; } out.invA = !!oA; out.ccAfter = A.country;
        out.offerCc = creative47().applications.slice(before).map(a => a.offer.country);
        B.lastInvite = -100; x.lastOffer = -100; { const keepC = creativeCheck47; creativeCheck47 = () => ({ why: [], probability: .5 }); try { out.invB = !!clientInvitation50(B); } finally { creativeCheck47 = keepC; } }
        s.country = 'ru'; __month(); out.back = s.reputation262.finearts.value;
        out.bad = __bad();
        return out;
      });
      note('3. ' + JSON.stringify(r).slice(0, 900));
      check(!r.error && r.online[0] === true && !r.online[1] && r.cc[0] === 'ru', '3. онлайн-заказчик (иллюстрация) остаётся с вами, местный (театр) — нет', r);
      check(!r.error && Math.abs(r.rep[0] - 1.7) < 1e-6 && Math.abs(r.rep[1] - 1.35) < 1e-6, '3. репутация в новой стране — доля прежней (онлайн 70%, местная 35%)', r.rep);
      check(!r.error && (r.rec || []).length === 1, '3. одна запись «Работа на новом месте · Германия»', r.rec);
      check(!r.error && r.invA && r.ccAfter === 'ru' && !r.invB, '3. онлайн-заказчик зовёт и из прежней страны, местный — нет; страна заказчика не меняется', r);
      check(!r.error && r.back > 1.98 && r.back <= 2, '3. вернулись — прежняя репутация той страны (за месяц вдали почти не растаяла)', r.back);
      check(!r.error && !(r.bad || []).length, '3. без NaN', r.bad);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Переводы домой: окно, прогноз = факт ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4574 });
      const r = await ev(pg, () => {
        __adult({ age: 30, cashK: 20 }); __noAuto(); const out = {};
        s.birthCountry = 'ru'; const M = __mom('ru');
        s.work457 = null; s.pending = []; __keepMonth();
        out.queued = (s.pending || []).map(q => q.type + ':' + q.k);
        if (s.pending[0]?.type === 'work457') { resolvePending(); out.labels = __labels(); out.modal = __modal().slice(0, 500); __click(/^Отправлять маме/); }
        __close();
        const R = (s.work457?.rm || [])[0]; out.rm = R && { amt: R.amt, cc: R.cc };
        __month();
        const F = forecast27514(8), mb = monthlyBudget(), line = at27514(1, lines27514), m0 = M.privateCash, fact = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 8; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round);
        out.line = (line.out || []).filter(x => /^home457:/.test(x.id)).map(x => Math.round(x.v)); out.mb = mb.home457;
        out.paid = s.work457.rm[0]?.paid; out.tick = s.clock.ticks; out.tot = s.work457.rm[0]?.tot;
        { const R0 = s.work457.rm[0]; R0.paid = null; R0.ok = true; const p0 = M.privateCash, c0 = s.cash; charge457(); out.mom = M.privateCash - p0; out.exp = R0.amt * fxRate86('de', 'ru') * .95; out.spent = c0 - s.cash; }
        // переезд к маме — переводы кончаются
        s.country = 'ru'; __month(); out.after = (s.work457.rm || []).length; out.near = s.log.slice(0, 6).some(e => /^Снова рядом/.test(e.title));
        out.bad = __bad();
        return out;
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('4. ' + JSON.stringify({ queued: r.queued, labels: r.labels, rm: r.rm, line: r.line, mb: r.mb && Math.round(r.mb), mom: Math.round(r.mom || 0), exp: Math.round(r.exp || 0) }));
      check(!r.error && (r.queued || []).includes('work457:ask'), '4. живёте за границей с работой — окно «Деньги домой» в очереди', r.queued);
      check(!r.error && (r.labels || []).some(l => /^Отправлять маме · /.test(l)) && /Деньги домой/.test(r.modal || ''), '4. окно — «Отправлять маме · N/мес.»', r);
      check(!r.error && r.rm && r.rm.amt > 0 && r.rm.cc === 'de', '4. перевод настроен', r.rm);
      check(!r.error && diffs.length === 8 && diffs.every(d => Math.abs(d) <= 2), '4. прогноз на 8 месяцев = факт с переводами (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && (r.line || []).length === 1 && r.line[0] === Math.round(r.rm.amt) && Math.abs(r.mb - r.line[0]) <= 1, '4. строка «Перевод домой» в «Финансах» и monthlyBudget', r);
      check(!r.error && r.paid === r.tick && Math.abs(r.tot - r.rm.amt * 9) <= 1 && Math.abs(r.mom - r.exp) <= 2 && Math.abs(r.spent - r.rm.amt) <= 1, '4. мама получает перевод по курсу за вычетом комиссии', [r.mom, r.exp, r.tot, r.spent]);
      check(!r.error && r.after === 0 && r.near, '4. живёте в одной стране — переводы кончаются записью «Снова рядом»', r);
      check(!r.error && !(r.bad || []).length, '4. без NaN', r.bad);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 5. Видеозвонок и просьба — окна ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4575 });
      const r = await ev(pg, () => {
        __adult({ age: 30, cashK: 20 }); __noAuto(); const out = {};
        s.birthCountry = 'ru'; const M = __mom('ru'); startRemit457(M, 300, true);
        s.pending = [{ type: 'work457', k: 'call', n: M.id, t: s.clock.ticks }]; resolvePending(); out.call = __labels(); const a0 = M.inner.affection; __click(/^Поговорить подольше/); out.aff = M.inner.affection - a0; out.recCall = s.log[0]?.title; __close();
        s.pending = [{ type: 'work457', k: 'more', n: M.id, t: s.clock.ticks }]; resolvePending(); out.more = __labels(); __click(/^Отправлять больше/); out.amt = s.work457.rm[0].amt; __close();
        s.pending = [{ type: 'work457', k: 'call', n: 'нет-такого', t: 0 }]; resolvePending(); out.stale = { open: $('#modal').open, left: s.pending.length }; __close();
        out.bad = __bad();
        return out;
      });
      note('5. ' + JSON.stringify(r).slice(0, 700));
      check(!r.error && (r.call || []).includes('Поговорить подольше') && r.aff > 0 && /^Видеозвонок · /.test(r.recCall || ''), '5. «Видеозвонок · Имя»: поговорить подольше — теплее, запись', r);
      check(!r.error && (r.more || []).some(l => /^Отправлять больше · /.test(l)) && r.amt === 450, '5. «Просьба · Имя»: отправлять больше — перевод в полтора раза', r);
      check(!r.error && r.stale && !r.stale.open && r.stale.left === 0, '5. устаревшее окно тихо снимается', r.stale);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 6. Ступень у нового работодателя, прогноз = факт ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4576 });
      const r = await ev(pg, () => {
        __adult({ age: 40, cashK: 6 }); __noAuto(); const out = {};
        const pid = 'socialworker'; s.job.professionId = pid; s.job.rank27524 = 3; path16().experience.jobs ??= {}; path16().experience.jobs[pid] = 60;
        __month(); out.lj = JSON.stringify(s.work457?.lj);
        s.job = null; s.workHours = 40; __month();
        const id = __vac(pid), v = path16().jobApplications.find(a => a.id === id).vacancy, sal0 = v.salary;
        out.ok = __hire(id);
        out.rank = s.job?.rank27524; out.title = s.job?.title; out.sal = [sal0, s.job?.salary]; const b = band27524Of(s.job, 2); out.min = b && b.min;
        out.rec = s.log.slice(0, 4).map(e => e.title).filter(t => /^Опыт засчитан/.test(t));
        // другая профессия — с начальной ступени
        s.job = null; __month(); const id2 = __vac('courier'); __hire(id2); out.rank2 = s.job?.rank27524;
        // прогноз = факт после найма на ступени
        s.job = null; s.work457.lj = { pid, rank: 3, t: s.clock.ticks }; __month(); __hire(__vac(pid)); __month();
        const F = forecast27514(6), fact = [], rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round);
        out.bad = __bad();
        return out;
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('6. ' + JSON.stringify({ lj: r.lj, ok: r.ok, rank: r.rank, title: r.title, sal: r.sal, min: r.min, rec: r.rec, rank2: r.rank2 }));
      check(!r.error && r.ok !== false && r.rank === 2, '6. та же профессия, прежняя ступень 3 и стаж — на новом месте ступень 2', r);
      check(!r.error && r.min > 0 && r.sal[1] >= r.min && r.sal[1] >= r.sal[0], '6. зарплата — не ниже нижней границы вилки ступени 2', r);
      check(!r.error && (r.rec || []).length === 1, '6. запись «Опыт засчитан · Должность»', r.rec);
      check(!r.error && !(r.rank2 >= 2), '6. другая профессия — с начальной ступени', r.rank2);
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '6. прогноз = факт после найма на ступени (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && !(r.bad || []).length, '6. без NaN', r.bad);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 7. Отрисовка и окна не пишут, Math.random не тратится ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4577, index });
        const r = await ev(pg, () => {
          __adult({ age: 30, cashK: 20 }); __noAuto(); s.job.format = 'remote'; s.birthCountry = 'ru'; __mom('ru');
          const stop = __rand(); for (let i = 0; i < 6; i++) __month(); const n = stop();
          const before = SNAP(); try { if (typeof remitMenu457 === 'function') remitMenu457(); __close(); render(); } catch (e) {} __close(); const after = SNAP();
          return { n, same: before === after, diff: __diff(before, after) };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = BASE ? A : await run(INDEX0);
      check(!B.r.error && B.r.n === A.r.n, '7. Math.random игры не тратится сверх прежнего', [A.r.n, B.r.n]);
      check(!B.r.error && B.r.same, '7. окна и отрисовка не пишут в s', B.r.diff);
      check(!A.errors.length && !B.errors.length, '7. без ошибок страницы', [...A.errors, ...B.errors]);
    }

    // ---------- 8. Правки по проверке: остановка переводов, переброс, 435, опыт, подсказка, ступень заранее ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4578, flags: ['work457', 'fix435'] });
      const r = await ev(pg, () => {
        __adult({ age: 30, cashK: 20 }); __noAuto(); const out = {};
        s.birthCountry = 'ru'; const M = __mom('ru'); startRemit457(M, 300, true); __month();
        // без работы — пауза; кнопка «Перестать…» есть и без кандидатов; пункт «Найти действие» не серый
        const job = s.job; s.job = null;
        out.dueNoJob = dueAll457(); out.line = (at27514(1, lines27514).out || []).filter(x => /^home457:/.test(x.id)).length;
        remitMenu457(); out.stopBtn = __labels().filter(l => /^Перестать переводить/.test(l)); __close();
        out.act = (actionCatalog24().find(a => a.id === 'home457') || {}).reason;
        const c0 = s.cash; __month(); out.n = s.work457.rm[0]?.n; out.noJobPaid = s.cash; s.job = job;
        // бывший партнёр — перевод кончается записью
        const P = s.people.find(p => p.alive && p.role !== 'Мать' && p.role !== 'Отец' && p.role !== 'Ребенок' && p !== M) || __person('Знакомый', 50, 30, 'f');
        P.role = 'Партнер'; P.country = 'ru'; startRemit457(P, 200, true); P.role = 'Бывший партнер'; __month();
        out.ex = s.log.slice(0, 6).some(e => /^Переводы прекратились · /.test(e.title) && /не вместе/.test(e.text)); out.rmIds = s.work457.rm.map(r => r.id === P.id);
        // переброс: в одном месяце бросок один; отмена ждущей заявки — пауза
        s.job.format = 'hybrid'; company18().performance = 60;
        const r1 = tripRes457(); const d = __draft(); d.work457 = true; bookTravel52(d); out.r2 = tripRes457().ok === r1.ok;
        const t = s.travel52.trips.slice(-1)[0]; cancelTravel52(t.id, 'Вы отменили поездку');
        out.cancelWhy = tripWhy457(__draft());
        // 435 и 331: поездка с работой — не отдых
        s.work457.tripNo = -1; s.job.format = 'remote'; company18().performance = 95;
        for (let i = 0; i < 24 && !tripRes457().ok; i++) __month();
        const lr0 = typeof lastRest435 === 'function' ? lastRest435() : null;
        const d2 = __draft(); d2.work457 = true;
        // подсказка 435 = исход
        { const old = show; let cap = null; show = function (t, x, o, ...r) { cap = o; return old.call(this, t, x, o, ...r); }; try { travelDraftMenu52(d2); } finally { show = old; } out.hint = ((cap || []).find(o => /^Запланировать поездку$/.test(o.label)) || {}).hint || ''; } __close();
        travelLeave52().balance = 30; bookTravel52(d2); const t2 = s.travel52.trips.slice(-1)[0];
        __month(); s.clock.fatigue = 70;
        const wf0 = workFraction28(); const keepM = advanceMonth;
        __month(); out.st = t2.status; out.rec = t2.recovery;
        out.lr = [lr0, typeof lastRest435 === 'function' ? lastRest435() : null];
        // опыт: в месяц поездки — как обычно
        s.travel52.trips.push({ id: 'x457', status: 'away', departed: s.clock.ticks, days: 14, work457: { ok: true }, country: s.country, city: __other(), home: s.country });
        out.wf = [workFraction28(), travelBase52.workFraction28()]; s.travel52.trips.pop();
        // ступень заранее: карточка вакансии и fakeJob411
        const pid = 'socialworker'; s.job.professionId = pid; s.job.rank27524 = 3; path16().experience.jobs ??= {}; path16().experience.jobs[pid] = 60; __month();
        const id = __vac(pid), v = path16().jobApplications.find(a => a.id === id).vacancy, plan = rankPlan457(v);
        const card = vacancyBuild273(v, path16().jobApplications.find(a => a.id === id), {}); out.row = (card.rows || []).find(r => r.label === 'Опыт засчитан');
        const fj = fakeJob411(v); out.fj = [fj.rank27524, fj.salary, plan && plan.R, plan && plan.sal];
        // тот же работодатель — ступень не опускается
        s.work457.lj.job.employer = v.employer; out.same = rankTarget457(v);
        out.bad = __bad();
        return out;
      });
      note('8. ' + JSON.stringify(r).slice(0, 1400));
      check(!r.error && r.dueNoJob === 0 && r.line === 0, '8. без работы — перевод на паузе (строки нет)', r);
      check(!r.error && (r.stopBtn || []).length === 1 && !r.act, '8. «Перестать переводить…» — и без кандидатов; «Найти действие» не серый', r);
      check(!r.error && r.ex && !(r.rmIds || []).includes(true), '8. бывший партнёр — перевод кончается записью', r);
      check(!r.error && !!r.cancelWhy && r.r2, '8. отмена ждущей заявки — пауза; в одном месяце бросок один', r);
      check(!r.error && /усталость −\d+ — вдвое меньше/.test(r.hint || '') && r.hint.includes('усталость −' + r.rec + ' '), '8. подсказка 435 на кнопке = восстановление поездки с работой', [r.hint, r.rec]);
      check(!r.error && r.st === 'completed' && r.lr[0] === r.lr[1], '8. поездка с работой — не отдых для 435', r.lr);
      check(!r.error && r.wf[0] === r.wf[1], '8. опыт в месяц поездки с работой не режется', r.wf);
      check(!r.error && r.row && r.fj[0] === r.fj[2] && r.fj[1] === r.fj[3] && r.fj[2] === 2, '8. повышенная ступень видна заранее: карточка вакансии и прогноз 382 (fakeJob411)', r);
      check(!r.error && r.same === 3, '8. тот же работодатель — ступень не опускается', r.same);
      check(!r.error && !(r.bad || []).length, '8. без NaN', r.bad);
      check(!errors.length, '8. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
