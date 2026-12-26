// Проверки сборки 435 «Поездки и транспорт» (fixes435-data.js, fixes435.js; точечно — family-travel53.js, journeys57.js).
//   node tools/verify435_trips.js            — с индексом цен 294
//   INF=off node tools/verify435_trips.js    — без индекса
//   BASE=1 — index.html без fixes435*.js: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, без Math.random и верхних let/var.
//  1. Под webdriver без window.__fix435On — s побайтово как без файлов (24 месяца с работой, временное жильё, приглашение).
//  2. Временное жильё у друга: партнёр, с которым живёте, переезжает с вами.
//  3. Приглашение в поездку: «Имя зовёт в поездку: Город.» — без склонения.
//  4. Виды отдыха: дома, к родным, новая страна, у моря; подсказка = итог возвращения; запись о виде отдыха.
//  5. Отдых как потребность: усталость за месяц выше на slow; близкий зовёт отдохнуть; мысль rest435.
//  6. Воспоминание о поездке: мысль mem435 с кнопкой встреч, move435 — «Как там живут»; темы 296; чтение не пишет.
//  7. Прогон: 60 месяцев работы без отдыха — средняя усталость и здоровье с 435 и без (калибровка).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes435(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const __d = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 120) + ' → ' + JSON.stringify(y)?.slice(0, 120)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };

async function page(browser, { country = 'es', seed = 435, gender = 'f', fix = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(fix => { if (fix) window.__fix435On = 1; }, fix);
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.mo = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.__person = (role, bond = 70, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__adult = (age = 30) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = null; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      if (s.director277) s.director277.y = null;
      try { thought277.auto.base = 0; } catch (e) {}
    };
    window.__job = (prof = 'logistics', hours = 40) => {
      const p = profession16(prof), X = path16();
      if (p.required && !hasDiploma16(p.field, p.required)) X.diplomas.push({ id: 'd435-' + p.field, field: p.field, level: p.required, title: 'Диплом', university: 'Проверка', year: s.year - 8, country: s.country });
      X.experience.skills[p.field] = 85; X.experience.fields[p.field] = Math.max(X.experience.fields[p.field] || 0, 72);
      X.experience.jobs = X.experience.jobs || {}; X.experience.jobs[p.id] = 72;
      s.job = { title: p.title, employer: 'Проверка 435', professionId: p.id, salary: 1, tenure: 6, format: 'near', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city: residenceCity(), area: s.housing.area }, fullHours28: 40, hours28: hours, v27524: 1 };
      s.workHours = hours; s.hoursJob = s.job.title;
      const b = band27524Of(s.job); s.job.salary = Math.round(b.min + (b.max - b.min) * .5); s.job.hireFull27524 = s.job.salary;
      return !!s.job;
    };
    window.__partner = () => { const P = __person('Партнер', 75, s.age, s.gender === 'f' ? 'm' : 'f'); P.cohabit = true; P.separateHome61 = false; try { const z = family54(); z.agreements[P.id] = householdDefault54(P); } catch (e) {} return P; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x: String(x || ''), o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Предложение временного жилья от друга — как его оставляет requestAid42 при согласии.
    window.__stayOffer = (F) => { const f = housingState42(); const q = { id: 'aid42-t', personId: F.id, kind: 'stay', target: null, amount: 0, country: s.country, personCountry: F.country, created: s.clock.ticks, expires: s.clock.ticks + 2, probability: 1, roll: 0, status: 'offered', lease: ensureLease40().id, months: 3, contribution: 0, movingHelp: 0 }; f.offers.push(q); return q; };
    window.__logs = (fn) => { const L = []; const old = log; log = function (t, x, ...r) { L.push({ t, x }); return old.call(this, t, x, ...r); }; try { fn(); } finally { log = old; } return L; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes435-data.js'), j = order.indexOf('fixes435.js'), f430 = order.indexOf('fixes430.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f430 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes435-data.js и fixes435.js — после fixes430.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes435.js', 'fixes435-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 282, '0. кэш life-offline-317.282 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 435 && +b414[3] === cache, '0. build414 — сборка 435 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /fixes435-data\.js\?v=4\d\d/.test(INDEX0) && /family-travel53\.js\?v=435/.test(INDEX0) && /journeys57\.js\?v=435/.test(INDEX0), '0. ?v=435 у новых и правленых файлов');
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'rest435'\}\]/.test(dd) && /rest435:\d+,mem435:\d+,move435:\d+/.test(dd), '0. director277-data.js: «Зовут отдохнуть» — ответ, мысли rest435, mem435, move435');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes435-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes435-data\.js'/.test(ta), '0. fixes435-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /fixes435:\s*435/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes435');
    const src = BASE ? '' : D('fixes435.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /435/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-435.txt')) && /verify435_trips/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-435.txt, release-suite');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes435*.js' : 'код: fixes435*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — как без файлов ----------
    if (want(1)) {
      const run = () => {
        __adult(30); __month(); const job = __job(); const P = __partner(); const F = __person('Друг', 70);
        const q = __stayOffer(F); acceptStay42(q.id); __close();
        try { offerTravel53(P); } catch (e) {}
        for (let i = 0; i < 24; i++) __month();
        return { job, snap: SNAP(), cohabit: P.cohabit };
      };
      const A = await page(browser, { fix: false }), B = await page(browser, { fix: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      check(!a.error && !b.error && a.job === true && a.snap === b.snap, '1. без window.__fix435On: s после 24 месяцев с работой, временным жильём и приглашением — побайтово как без fixes435*.js', a.error || b.error || (a.snap === b.snap ? { job: a.job } : __d(a.snap, b.snap)));
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors].slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Временное жильё и партнёр ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4352 });
      const r = await ev(pg, () => {
        __adult(30); const P = __partner(); const F = __person('Друг', 70);
        const q = __stayOffer(F); const ok = acceptStay42(q.id); __close();
        const L = (s.log || []).slice(0, 6).map(e => e.title);
        const out = { ok, mode: s.housing.mode, occ: s.housing.occupant === F.id, cohabit: P.cohabit, city: P.city18 === residenceCity(), sep: L.some(t => /Живёте раздельно/.test(t)) };
        loseAddress42('Согласованный срок временного проживания и дополнительный месяц закончились.'); __close();
        out.after = { mode: s.housing.mode, cohabit: P.cohabit };
        // Живёте у партнёра (его жильё) — к другу едете вы, партнёр остаётся дома.
        const P2 = __partner(); s.people = s.people.filter(p => p !== P); P2.cohabit = true;
        try { moveHome('host', residenceCity(), s.housing.area || 'center', null, P2.id); } catch (e) { out.mh = String(e); }
        out.host = s.housing.mode === 'host' && s.housing.occupant === P2.id;
        const F2 = __person('Друг', 70); const q2 = __stayOffer(F2); q2.id = 'aid42-t2'; acceptStay42(q2.id); __close();
        out.p2 = { occ: s.housing.occupant === F2.id, cohabit: P2.cohabit };
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.ok === true && r.mode === 'host' && r.occ && r.cohabit === true && r.city && !r.sep, '2. временное жильё у друга: партнёр переехал с вами («живёте вместе», тот же город, без «Живёте раздельно»)', r);
      check(!r.error && r.after.mode === 'unstable42' && r.after.cohabit === true, '2. временное жильё кончилось — пара не расходится молча (партнёр остаётся с вами)', r.after);
      check(!r.error && r.host && r.p2.occ && r.p2.cohabit !== true, '2. живёте у партнёра — к другу едете вы, партнёр остаётся в своём жилье', r);
      check(errors.length === 0 && r.bad?.length === 0, '2. без ошибок страницы и NaN', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Приглашение: город без склонения ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4353 });
      const r = await ev(pg, () => {
        __adult(30); const P = __partner(); P.bond = 80;
        let q = null; const L = __logs(() => { q = offerTravel53(P); });
        const e = L.find(x => /^Приглашение в поездку/.test(x.t));
        return { q: !!q, city: q?.draft?.city, text: e?.x || '' };
      });
      check(!r.error && r.q && r.text.includes('зовёт в поездку: ' + r.city + '.') && !r.text.includes('зовёт в ' + r.city), '3. «Имя зовёт в поездку: Город.» — город после двоеточия', r);
      check(errors.length === 0, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Виды отдыха ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4354 });
      const r = await ev(pg, () => {
        __adult(30); s.cash = c().cost * 6;
        const out = {};
        const D = (o) => ({ country: s.country, city: residenceCity(), days: 7, comfort: 'standard', companion: null, ...o });
        out.sea = kind435(D({ city: 'Майорка' }));
        out.home = kind435(D({ stayHome86: true }));
        out.newc = kind435(D({ country: 'fr', city: 'Ницца' }));
        const K = __person('Сестра', 70, 34, 'f'); K.city18 = 'Севилья'; K.country = s.country;
        out.kin = kind435(D({ city: 'Севилья' }));
        out.city = kind435(D({ city: 'Мадрид' === residenceCity() ? 'Барселона' : 'Мадрид' }));
        // Подсказка = итог: поездка на Майорку.
        const d = D({ city: 'Майорка' });
        const cap = __cap(() => travelDraftMenu52(d)); __close();
        const snap0 = SNAP(); let rn = 0; const R0 = Math.random; Math.random = function () { rn++; return R0(); };
        out.h2 = hint435(d);
        Math.random = R0; const sn1 = SNAP(); out.pure = sn1 === snap0 && rn === 0; if (!out.pure) out.pd = [rn, __diff(snap0, sn1)];
        out.hint = (cap?.o || []).map(o => o.hint).find(h => /Отдых — /.test(h)) || '';
        const f = restFx435(d, depMonth435(d)); out.fx = f;
        out.booked = bookTravel52(d); __close();
        s.clock.fatigue = 60; let t = null, pre = null;
        for (let i = 0; i < 3 && !t; i++) { __month(); t = (s.travel52?.trips || []).find(x => x.status === 'completed' && x.city === 'Майорка'); }
        out.t = t ? { rec: t.recovery, kind: t.kind435 } : null;
        const e = (s.log || []).find(x => /^Поездка осталась в памяти/.test(x.title));
        out.rec = e?.text || '';
        out.cordoba = kind435(D({ country: 'ar', city: 'Кордова' })) === 'sea';
        const rp = tripRecovery2772; tripRecovery2772 = () => ({ rec: -1, why: '' });
        try { const tr = traits2772(); const on = tr.on; tr.on = true; out.hneg = hint435(D({ city: 'Мадрид' === residenceCity() ? 'Барселона' : 'Мадрид', days: 1 })); tr.on = on; } finally { tripRecovery2772 = rp; }
        // Низкая усталость: поездка к родным не прибавляет её.
        s.clock.fatigue = 0; const tk = { id: 'trip-k', status: 'completed', country: s.country, city: 'Севилья', days: 7, comfort: 'standard', recovery: 5, home: s.country, closed: s.clock.ticks };
        end435(tk, null, s.clock.month, 0); out.lowF = s.clock.fatigue;
        out.bad = __bad();
        return out;
      });
      check(!r.error && !r.cordoba, '4. Кордова (страна игры) — не «у моря»: сезон страны 105 — только для туризма вне игры', r.cordoba);
      check(!r.error && !/−-|−0/.test(r.hneg || '') && /усталость \+1/.test(r.hneg || ''), '4. подсказка при отдыхе ≤ 0 — без «−-1»/«−0»', r.hneg);
      check(!r.error && r.lowF === 0, '4. поездка к родным при усталости 0 усталость не прибавляет', r.lowF);
      check(!r.error && r.sea === 'sea' && r.home === 'home' && r.newc === 'new' && r.kin === 'kin' && r.city === 'city', '4. виды отдыха: у моря, дома, новая страна, к родным, город', r);
      check(!r.error && r.pure && r.hint.includes('у моря') && r.hint.includes('−' + r.fx.rec) && r.hint.includes(r.h2), '4. подсказка у «Запланировать поездку»: вид и числа; расчёт подсказки ничего не пишет и Math.random не тратит', { hint: r.hint, fx: r.fx, pure: r.pure, pd: r.pd });
      check(!r.error && r.booked && r.t && r.t.kind === 'sea' && r.t.rec === r.fx.rec, '4. итог возвращения = подсказке (снятая усталость)', { t: r.t, fx: r.fx });
      check(!r.error && /У воды отдохнули/.test(r.rec), '4. запись о возвращении говорит о виде отдыха', r.rec);
      check(errors.length === 0 && r.bad?.length === 0, '4. без ошибок страницы и NaN', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Отдых как потребность ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4355 });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; __month(); out.job = __job(); const T = s.clock.ticks;
        out.z = !!s.fix435;
        s.fix435.t0 = T - 30; s.fix435.lr = -1; s.clock.fatigue = 40;
        const st = JSON.stringify(timeState276());
        const a = monthWeek276().fatigue;
        const z = s.fix435; delete s.fix435; Object.assign(timeState276(), JSON.parse(st));
        const b = monthWeek276().fatigue; s.fix435 = z; Object.assign(timeState276(), JSON.parse(st));
        out.diff = +(a - b).toFixed(3);
        out.slow = slow435();
        // Мысль «давно без отдыха».
        out.th = thoughtCands435().map(c => c.src); out.vac = typeof vacKind331 === 'function' ? vacKind331() : null;
        // Близкий зовёт отдохнуть.
        const P = __partner(); P.bond = 80; s.fix435.inv = -999;
        const L = __logs(() => month435());
        out.inv = (s.familyTravel53?.invitations || []).filter(q => q.rest435).length;
        out.rec = (s.log || []).find(e => /^Зовут отдохнуть · /.test(e.title))?.text || '';
        out.again = (() => { month435(); return (s.familyTravel53?.invitations || []).filter(q => q.rest435).length; })();
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.job === true && r.z && Math.abs(r.diff - .35) < 1e-6 && r.slow === .35, '5. 30 месяцев без отдыха: усталость за месяц выше на 0,35', r);
      check(!r.error && (r.vac ? !r.th.includes('rest435') : r.th.includes('rest435')), '5. мысль «давно без отдыха» — если нет мысли 331 об отпуске', { th: r.th, vac: r.vac });
      check(!r.error && r.inv === 1 && /давно без отпуска/.test(r.rec) && r.again === 1, '5. близкий зовёт отдохнуть прежним приглашением — раз в год', r);
      check(errors.length === 0 && r.bad?.length === 0, '5. без ошибок страницы и NaN', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Воспоминание о поездке ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4356 });
      const r = await ev(pg, () => {
        __adult(30); __month(); const out = {}; const T = s.clock.ticks;
        const P = __partner(); P.name = P.name || 'Партнёр';
        const x = travel52();
        x.trips.push({ id: 'trip-t1', status: 'completed', closed: T - 20, city: 'Ницца', country: 'fr', days: 7, comfort: 'standard', companion: P.id, memory: P.id, home: s.country });
        cfg435.mem.move = 1;
        const snap0 = SNAP(); let rn = 0; const R0 = Math.random; Math.random = function () { rn++; return R0(); };
        const C = thoughtCands435();
        const mem = C.find(c => c.src === 'mem435'), mv = C.find(c => c.src === 'move435');
        out.memText = mem ? mem.make().text : ''; out.mvText = mv ? mv.make().text : '';
        const cur = mem ? { ...mem.make(), src: 'mem435', key: mem.key } : null;
        out.still = cur ? still2771(cur) : null;
        out.theme = [theme296({ src: 'mem435' })?.key, theme296({ src: 'move435' })?.key];
        Math.random = R0; const sn1 = SNAP(); out.pure = sn1 === snap0 && rn === 0; if (!out.pure) out.pd = [rn, __diff(snap0, sn1)];
        out.acts = cur ? acts2771(cur).map(a => a.label) : [];
        out.mvActs = mv ? acts2771({ ...mv.make(), src: 'move435', key: mv.key }).map(a => a.label) : [];
        out.name = given27536(P);
        // Старая поездка (больше 5 лет) — не вспоминается.
        x.trips[x.trips.length - 1].closed = T - 70;
        out.old = thoughtCands435().filter(c => c.src === 'mem435').length;
        return out;
      });
      check(!r.error && r.memText.includes('Ницца') && r.mvText.includes('Ницца'), '6. мысли «Помнишь Ниццу?» и «а что, если жить там» — город без склонения', r);
      check(!r.error && r.acts[0] === 'Встречи · ' + r.name && r.mvActs.some(l => /^Как там живут · /.test(l)) && r.still === true, '6. кнопки: встречи с тем, с кем ездили, «Как там живут»', r);
      check(!r.error && r.theme[0] === 'travel' && r.theme[1] == null, '6. темы целей 296: воспоминание — поездка; «жить там» — не цель «другое жильё»', r.theme);
      check(!r.error && r.pure && r.old === 0, '6. мысли ничего не пишут, Math.random не тратят; поездка старше 5 лет не вспоминается', r);
      check(errors.length === 0, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Прогон: работа без отдыха ----------
    if (want(7)) {
      const run = () => {
        __adult(30); __month(); const job = __job('logistics', 60); let F = 0, H = 0, n = 0, hi = 0;
        for (let i = 0; i < 60; i++) { __month(); if (i >= 12) { F += s.clock.fatigue; H += s.health; n++; if (s.clock.fatigue > 80) hi++; } }
        return { job, F: +(F / n).toFixed(1), H: +(H / n).toFixed(1), hi, dead: !!s.dead, bad: __bad() };
      };
      const A = await page(browser, { seed: 4357 }), B = await page(browser, { seed: 4357, fix: false });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      console.log('     прогон 60 мес. работы без отдыха — с 435:', JSON.stringify(a), ' без:', JSON.stringify(b));
      check(!a.error && !b.error && a.job && a.F >= b.F && a.F - b.F <= 12 && Math.abs(a.H - b.H) <= 3 && !a.dead && a.bad.length === 0, '7. прогон: усталость выше не больше чем на 12, здоровье — в пределах 3, смерти и NaN нет', { a, b });
      await A.ctx.close(); await B.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
