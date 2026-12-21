// Проверки сборки 402 «Предложение работы из другой страны» (abroad402-data.js, abroad402.js).
//   node tools/verify402_abroad.js            — с индексом цен 294
//   INF=off node tools/verify402_abroad.js    — без индекса
//   BASE=1 — index.html без abroad402*.js: проверки нового поведения падают.
//   BENCH=1 — ещё частота: доля месяцев, когда предложение собралось бы, и ожидаемое число в год.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__abroad402On — s побайтово как без файлов 402 (36 месяцев работающего героя).
//  2. Удалённо из дома: предложение собирается из страны работодателя, вакансия — в стране героя, зарплата = ставка там ×
//     курс × пересчёт 336; карточка: «Получите» = зарплата при выходе, «Там платят», «Где»; отрисовка не пишет в s,
//     случайные числа игры не тратятся; шанс оффера на карточке = исход собеседования; выход — s.job.remote336 {emp};
//     прогноз = факт 3 месяца.
//  3. С переездом: принять — заявка на разрешение по офферу (срок и шанс как на карточке, без сбора), решение = бросок;
//     одобрено — переезд прежним путём queueMove68 → finishMove16, выход, прогноз = факт 3 месяца; отказ — предложение
//     отозвано, запись, новая заявка в эту страну — через год.
//  4. Кому: без иностранных языков — только страны, где ваш язык — язык работы; путь закрыт (служба, стража) — нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO402 = INDEX0.replace(/<script src="abroad402(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO402 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 402, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__abroad402On = 1; window.__remote336On = 1; } }, on);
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
    // Работа «как после найма» по профессии; языки — заданные (уровни 0–6), английский по умолчанию C1.
    window.__job = (prof, { hours = 40, months = 72, langs = { en: 5 }, x = .5 } = {}) => {
      const p = profession16(prof), X = path16();
      const d = 32 - s.age; s.age = 32; s.birthYear = s.year - 32; for (const q of s.people) q.age += d;
      s.health = 90; s.clock.fatigue = 10; s.skill = 85;
      if (p.required && !hasDiploma16(p.field, p.required)) X.diplomas.push({ id: 'd402-' + p.field, field: p.field, level: p.required, title: 'Диплом', university: 'Проверка', year: s.year - 10, country: s.country });
      X.experience.skills[p.field] = 85; X.experience.fields[p.field] = Math.max(X.experience.fields[p.field] || 0, months);
      X.experience.jobs = X.experience.jobs || {}; X.experience.jobs[p.id] = months;
      for (const [l, v] of Object.entries(langs)) X.languages[l] = v;
      s.job = { title: p.title, employer: 'Проверка 402', professionId: p.id, salary: 1, tenure: months / 12, format: 'near', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city: residenceCity(), area: s.housing.area }, fullHours28: 40, hours28: hours, v27524: 1 };
      s.workHours = hours; s.hoursJob = s.job.title;
      const b = band27524Of(s.job); s.job.salary = Math.round(b.min + (b.max - b.min) * x); s.job.hireFull27524 = s.job.salary;
      s.cash = c().cost * 3; s.pending = []; if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      return s.job.salary;
    };
    // Предложение «сейчас»: свой бросок месяца проходит (base = 1), пауза и прошлые входящие сняты.
    window.__offer = (how) => {
      const X = path16(), C = abroad402Cfg; X.lastInbound = -999; if (s.abroad402) s.abroad402.last = null;
      X.jobApplications = X.jobApplications.filter(a => !a.abroad402);
      const keep = { base: C.base, rm: { ...C.remote } };
      C.base = 1; if (how === 'remote') { C.remote.min = 1; C.remote.max = 1; } else if (how === 'move') { C.remote.min = 0; C.remote.max = 0; }
      const n0 = X.jobApplications.length;
      try { month402(); } finally { C.base = keep.base; Object.assign(C.remote, keep.rm); }
      return X.jobApplications.length > n0 ? X.jobApplications[X.jobApplications.length - 1] : null;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()));
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 2) => { const F = forecast27514(n), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } return { F: F.map(f => f.cash), fact }; };
    // Карточка отклика: строки и подписи; s до и после — то же.
    window.__card = id => { jobDetails16(id, true); closeModal(); const A = SNAP(); jobDetails16(id, true); const rows = {}; for (const r of document.querySelectorAll('#modal .row273, #modal [class*="row"]')) { const l = r.querySelector('.label273, dt, .lbl273'); const v = r.querySelector('.value273, dd, .val273'); if (l && v) rows[l.textContent.trim()] = v.textContent.trim(); } const text = __modal(); closeModal(); const B = SNAP(); return { rows, text, same: A === B, diff: A === B ? [] : __diff(A, B) }; };
    // Собеседование до конца: прежний путь interview16 → дело pathInterview.
    window.__interview = id => { const X = path16(), a = X.jobApplications.find(q => q.id === id); interview16(id); for (let k = 0; k < 4 && a.status === 'interviewing'; k++) __month(); return a.status; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без abroad402*.js' : 'код: abroad402*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('abroad402-data.js'), j = order.indexOf('abroad402.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js'), f395 = order.indexOf('fixes395.js');
      check(BASE || d > f395 && j === d + 1 && f90 > j && k > j && ORD.bad(order, j, k).every(f => /^oil393\d*\.js$/.test(f)), '0. abroad402-data.js и abroad402.js — после файлов сборок, перед fixes27590*.js и forks306.js (за ними — только точечные и оформление «Масло»)', [order.slice(d - 2, j + 3), ORD.bad(order, j, k)]);
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['abroad402.js', 'abroad402-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по порядку');
      check(BASE || /life-offline-317\.(22[3-9]|2[3-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.223 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'abroad402-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'abroad402-data\.js'/.test(D('tools/text_audit.py')), '0. abroad402-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('abroad402.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('abroad402-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.abroad402/.test(src), '0. продолжение 274 снимает s.abroad402');
      check(BASE || /\['answer',\{fn:'abroad402'\}\]/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(22[3-9]|2[3-9]\d|[3-9]\d\d)/.test(INDEX0), '0. записи — ответ (источник abroad402), director277-data.js ?v поднят');
      check(BASE || /abroad402: 402/.test(D('tools/order_check.js')), '0. order_check: LATE.abroad402');
      check(BASE || /abroad402/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-402.txt')), '0. CLAUDE.md и CHANGES-402.txt');
      check(BASE || /verify402_abroad/.test(D('docs/handoff/release-suite.sh')), '0. тест в release-suite');
    }
    // ---------- 1. без флага — побайтово ----------
    if (want(1)) {
      const run = async (index) => {
        const b = await page(browser, { index, on: false, seed: 4021 });
        const r = await ev(b.pg, () => { __job('developer', { langs: { en: 6, de: 5 } }); for (let i = 0; i < 36; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO402), b = await run(INDEX0);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__abroad402On — s побайтово как без файлов 402 (36 мес., работающий герой с языками)', typeof a.r === 'string' && typeof b.r === 'string' ? (await (async () => { const bb = await page(browser, { index: INDEX0, on: false }); const d = await ev(bb.pg, ([A, B]) => __diff(A, B), [a.r, b.r]); await bb.ctx.close(); return d; })()) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    // ---------- 2. удалённо из дома ----------
    if (want(2)) {
      const b = await page(browser, { seed: 4022 });
      const r = await ev(b.pg, () => {
        const out = { tries: 0 };
        for (let i = 0; i < 40; i++) {
          s.clock.ticks += 1; out.tries++;
          __job('developer', { langs: { en: 6, de: 5, fr: 4 } });
          const stop = __rand(); const a = __offer('remote'); out.rand = stop();
          if (!a) continue;
          const v = a.vacancy, A = v.abroad402, cur = s.job.salary;
          out.offer = { how: A.how, cc: A.cc, country: v.country, home: s.country, salary: v.salary, salE: A.salE, geo: A.geo, fx: fxRate86(A.cc), cur };
          out.geoAlways = wageE402(s.country) >= wageE402(A.cc) ? A.geo === 1 : A.geo < 1; out.li = path16().lastInbound;
          out.calc = Math.abs(v.salary - A.salE * fxRate86(A.cc) * A.geo) <= fxRate86(A.cc) * A.geo * .6 + 2;
          const card = __card(a.id); out.card = card;
          out.iv = interviewChance273(a.probability); out.ivRoll = a.interviewRoll;
          const st = __interview(a.id); out.st = st;
          out.ivMatch = (st === 'offered') === (a.interviewRoll < out.iv);
          if (st !== 'offered') continue;
          const stop2 = __rand(); acceptJob16(a.id); __close(); out.randAcc = stop2();
          out.acc = a.status;
          startJob16(a.id); __close();
          out.job = { emp: s.job?.remote336?.emp, wp: s.job?.workplace?.country, salary: s.job?.salary, format: s.job?.format, mul: s.job?.remote336?.mul };
          out.fc = __fcFact(2); out.bad = __bad();
          out.rec = s.log.slice(0, 40).map(e => e.title).filter(t => /^Зовут на работу · /.test(t));
          break;
        }
        return out;
      });
      check(!!r.offer && r.offer.how === 'remote' && r.offer.country === r.offer.home && r.offer.cc !== r.offer.home, '2. удалённо: предложение из другой страны, вакансия — в стране героя', r.offer || r);
      if (!BASE && r.offer) {
        check(r.calc, '2. зарплата = ставка там × курс × пересчёт по месту жизни (как 336)', r.offer);
        check(r.rand === 0 && r.randAcc === 0, '2. сборка предложения и принятие не тратят случайные числа игры', { rand: r.rand, acc: r.randAcc });
        check(r.card.same, '2. карточка предложения не пишет в s', r.card.diff);
        check(/там платят/i.test(r.card.text) && /где/i.test(r.card.text), '2. карточка: «Где», «Там платят»', r.card.text.slice(0, 600));
        check(r.geoAlways, '2. удалённо из более богатой страны — ставку пересчитывают всегда (geo < 1)', r.offer);
        check(r.li === -999, '2. отметку 297 (x.lastInbound) 402 не трогает', r.li);
        check(r.ivMatch, '2. шанс оффера на карточке = исход собеседования', { iv: r.iv, roll: r.ivRoll, st: r.st });
      }
      if (!BASE && r.job) {
        check(r.job.emp === r.offer.cc && r.job.wp === r.offer.home && r.job.salary === r.offer.salary && r.job.format === 'remote', '2. выход: работодатель — в своей стране (remote336.emp), зарплата = как на карточке, место — страна героя', r.job);
        check(r.fc.F.every((f, i) => Math.abs(f - r.fc.fact[i]) < 1), '2. прогноз = факт 2 месяца после выхода', r.fc);
        check(!r.bad.length, '2. NaN нет', r.bad);
        check(r.rec.length >= 1, '2. запись «Зовут на работу · Страна»', r.rec);
      }
      const g = await ev(b.pg, () => {
        for (let i = 0; i < 40; i++) {
          s.clock.ticks += 1; if (s.country !== 'ru') s.country = 'ru'; __job('developer', { langs: { en: 6, de: 5, fr: 4 } });
          const a = __offer('remote'); if (!a) continue;
          s.country = 'kz'; __month(); const out = { st: a.status, rec: s.log.slice(0, 20).map(e => e.title + ': ' + e.text).filter(t => /^Предложение отозвано · /.test(t)) }; s.country = 'ru'; return out;
        }
        return { none: 1 };
      });
      if (!BASE) check(g.st === 'withdrawn402' && g.rec?.length >= 1 && /переехали/.test(g.rec[0]), '2. уехали из страны до выхода на удалённую работу — предложение снято с записью', g);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 3. с переездом ----------
    if (want(3)) {
      const b = await page(browser, { seed: 4023 });
      // а) одобрено: переезд прежним путём, выход, прогноз = факт
      const r = await ev(b.pg, () => {
        const out = { tries: 0 };
        for (let i = 0; i < 60; i++) {
          s.clock.ticks += 1; out.tries++;
          __job('logistics', { langs: { en: 6, de: 6, fr: 6, es: 6 } });
          const a = __offer('move'); if (!a) continue;
          const v = a.vacancy, A = v.abroad402;
          if (!A.need || A.roll >= A.p) continue;          // нужен случай «разрешение нужно и дадут»
          out.offer = { cc: A.cc, city: A.city, country: v.country, m: A.m, p: A.p, roll: A.roll, salary: v.salary };
          a.interviewRoll = 0; const st = __interview(a.id); if (st !== 'offered') continue;
          out.card = __card(a.id); out.moveRows = (out.card.text.match(/\nПЕРЕЕЗД\n|\nПереезд\n/gi) || []).length;
          out.w = wIdx402(v.country); if (out.w) { v.abroad402.w0 = v.abroad402.w0 * .9; }
          const fee = s.cash; acceptJob16(a.id); __close();
          const q = path16().permitApplications.find(z => z.sponsor402 === a.id);
          out.permit = q ? { p: q.probability, roll: q.roll, status: q.status, country: q.country } : null;
          out.fee = Math.abs(s.cash - fee) < 1;
          const tk = s.clock.tasks.find(t => t.kind === 'pathPermit' && t.application === q?.id); out.dur = tk?.duration;
          for (let k = 0; k < A.m + 2 && q && q.status === 'submitted'; k++) __month();
          out.status = q?.status; out.permits = path16().permits.filter(p => p.country === A.cc).length;
          s.cash = c().cost * 10;
          out.queued = queueMove68('work', a.id, 'room'); __close();
          for (let k = 0; k < 3 && s.country !== A.cc; k++) __month();
          out.moved = s.country === A.cc && residenceCity() === A.city;
          { const T = window.toast; window.toast = m => { out.toast = m; }; try { out.why = jobEligibility16(v).why; out.perm = permission16(s.country, 'work'); out.city = [residenceCity(), v.city]; out.shown = v.salary; startJob16(a.id); } finally { window.toast = T; } } __close();
          out.job = { country: s.job?.workplace?.country, salary: s.job?.salary, status: a.status };
          out.fc = __fcFact(2); out.bad = __bad();
          break;
        }
        return out;
      });
      check(!!r.offer && r.offer.country === r.offer.cc, '3а. с переездом: вакансия — в стране работодателя', r);
      if (!BASE && r.offer) {
        check(r.moveRows === 1, '3а. на карточке одна строка «Переезд»', { n: r.moveRows });
        check(/разрешение на работу/i.test(r.card.text) && r.card.text.includes(Math.round(r.offer.p * 100) + '%') && r.card.same, '3а. карточка: разрешение — срок и шанс; отрисовка не пишет', r.card.text.slice(0, 800));
        check(r.permit && r.permit.p === r.offer.p && r.permit.roll === r.offer.roll && r.permit.country === r.offer.cc && r.dur === r.offer.m && r.fee, '3а. принять — заявка на разрешение: шанс и срок как на карточке, сбор не списан', r);
        check(r.status === 'approved' && r.permits >= 1, '3а. бросок < шанса — разрешение одобрено', r);
        check(r.queued && r.moved, '3а. переезд прежним путём (queueMove68 → finishMove16)', r);
        check(r.job && r.job.country === r.offer.cc && r.job.salary === r.shown && (!r.w || r.shown >= r.offer.salary / .9 - 2) && r.job.status === "employed", "3а. выход на работу: зарплата как на карточке, проиндексирована по зарплатам 294 страны работодателя", { job: r.job, shown: r.shown, offer: r.offer, w: r.w, toast: r.toast, why: r.why });
        check(r.fc && r.fc.F.every((f, i) => Math.abs(f - r.fc.fact[i]) < 1), '3а. прогноз = факт 2 месяца после выхода', r.fc);
        check(!r.bad?.length, '3а. NaN нет', r.bad);
      }
      // б) отказ: предложение отозвано
      const r2 = await ev(b.pg, () => {
        const out = {};
        for (let i = 0; i < 60; i++) {
          s.clock.ticks += 1;
          if (s.country !== 'ru') { s.country = 'ru'; }
          __job('logistics', { langs: { en: 6, de: 6, fr: 6, es: 6 } });
          const a = __offer('move'); if (!a) continue;
          const A = a.vacancy.abroad402; if (!A.need || A.roll < A.p) continue;    // случай «не дадут»
          a.interviewRoll = 0; if (__interview(a.id) !== 'offered') continue;
          acceptJob16(a.id); __close();
          for (let k = 0; k < A.m + 2 && a.status === 'accepted'; k++) __month();
          out.status = a.status; out.rec = s.log.slice(0, 30).map(e => e.title).filter(t => /^Предложение отозвано · /.test(t));
          out.retry = path16().retry['permit-work-' + A.cc] - s.clock.ticks;
          break;
        }
        return out;
      });
      if (!BASE) {
        check(r2.status === 'withdrawn402' && r2.rec?.length >= 1, '3б. бросок ≥ шанса — отказ: предложение отозвано, запись', r2);
        check(r2.retry >= 10, '3б. новая заявка по найму в эту страну — через год', r2);
      }
      // в) отменили дело «Разрешение» — предложение отозвано; окно отмены без «сбора» и «Снова подать»; обхода нет
      const r3 = await ev(b.pg, () => {
        for (let i = 0; i < 60; i++) {
          s.clock.ticks += 1; if (s.country !== 'ru') s.country = 'ru';
          __job('logistics', { langs: { en: 6, de: 6, fr: 6, es: 6 } });
          const a = __offer('move'); if (!a) continue; const A = a.vacancy.abroad402; if (!A.need) continue;
          a.interviewRoll = 0; if (__interview(a.id) !== 'offered') continue;
          acceptJob16(a.id); __close();
          const q = path16().permitApplications.find(z => z.sponsor402 === a.id), tk = s.clock.tasks.find(z => z.kind === 'pathPermit' && z.application === q.id);
          const rows = cancelRows27576(tk).rows.map(w => w.label + ': ' + w.value);
          const T = window.toast; window.toast = () => {}; const other = applyPermit16('work', a.id, A.cc); window.toast = T;
          cancelTask(tk.id); __close();
          const out = { rows, other, st: a.status, q: q.status, rec: s.log.slice(0, 10).map(e => e.title).filter(t => /^Предложение отозвано · /.test(t)), retry: path16().retry['permit-work-' + A.cc] - s.clock.ticks };
          window.toast = () => {}; out.after = applyPermit16('work', a.id, A.cc); window.toast = T;
          return out;
        }
        return { none: 1 };
      });
      if (!BASE) {
        check(r3.st === 'withdrawn402' && r3.rec?.length >= 1 && r3.retry >= 10, '3в. отменили оформление разрешения — предложение отозвано, запись, повтор через год', r3);
        check(r3.other === false && r3.after === false, '3в. пока предложение ждёт разрешения (и после отзыва) прежняя заявка без лотереи не подаётся', r3);
        check(r3.rows && !r3.rows.some(w => /^Снова подать/.test(w)) && r3.rows.some(w => /^Потеряется: предложение «/.test(w)) && r3.rows.some(w => /работодатель/.test(w) && /^Вернётся/.test(w)), '3в. окно отмены: потеряется предложение, сбор — работодателя, без «Снова подать»', r3.rows);
      }
      // г) ваша заявка в эту страну уже рассматривается — работодатель её ждёт; отказ — подаёт сам
      const r4 = await ev(b.pg, () => {
        for (let i = 0; i < 60; i++) {
          s.clock.ticks += 1; if (s.country !== 'ru') s.country = 'ru';
          __job('logistics', { langs: { en: 6, de: 6, fr: 6, es: 6 } });
          const a = __offer('move'); if (!a) continue; const A = a.vacancy.abroad402; if (!A.need) continue;
          a.interviewRoll = 0; if (__interview(a.id) !== 'offered') continue;
          const X = path16(); X.permitApplications = X.permitApplications.filter(z => z.status !== 'submitted' || z.country !== A.cc);
          const ex = { id: 'permit-t402', kind: 'family', source: 'x', country: A.cc, probability: 1, roll: 0, status: 'submitted', started68: s.clock.ticks };
          X.permitApplications.push(ex);
          acceptJob16(a.id); __close();
          const out = { adopt: a.adopt402, own: !!X.permitApplications.find(z => z.sponsor402 === a.id), rec: s.log.slice(0, 6).map(e => e.text).filter(t => /ждёт этого решения/.test(t)).length };
          out.cardOk = /уже рассматривается/i.test(__card(a.id).text);
          ex.status = 'rejected'; __month();
          out.after = !!X.permitApplications.find(z => z.sponsor402 === a.id && z.status === 'submitted');
          return out;
        }
        return { none: 1 };
      });
      if (!BASE) check(r4.adopt === 'permit-t402' && !r4.own && r4.rec === 1 && r4.cardOk && r4.after, '3г. заявка уже подана — работодатель ждёт её (карточка и запись правдивы); отказ — подаёт сам', r4);
      check(!b.errors.length, '3. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 4. кому ----------
    if (want(4)) {
      const b = await page(browser, { seed: 4024 });
      const r = await ev(b.pg, () => {
        const out = { cc: {}, svc: 0, n: 0 };
        for (let i = 0; i < 80; i++) {
          s.clock.ticks += 1;
          __job('logistics', { langs: { en: 0, de: 0, fr: 0, es: 0 } });
          path16().experience.employment.push({ title: s.job.title, profession: 'logistics', end: s.clock.ticks, months: 60 }); s.job = null; /* без работы: «не хуже нынешнего» не мешает */
          const a = __offer('move'); if (!a) continue; out.n++;
          const cc = a.vacancy.abroad402.cc; out.cc[cc] = (out.cc[cc] || 0) + 1;
          out.lang = out.lang || []; out.lang.push(country16[cc][0] + '/' + (typeof workAlt27912 !== 'undefined' ? workAlt27912[cc] || '' : ''));
        }
        // путь закрыт — под стражей: без переезда предложения нет
        const keep = window.courtCustody94; window.courtCustody94 = () => true;
        for (let i = 0; i < 20; i++) { s.clock.ticks += 1; __job('logistics', { langs: { en: 6, de: 6 } }); if (__offer('move')) out.svc++; }
        window.courtCustody94 = keep;
        return out;
      });
      check(r.n > 0 && (r.lang || []).every(l => l.split('/').includes('ru')), '4. без иностранных языков (без работы, логист) — только страны, где ваш язык (русский) — язык работы', r);
      check(r.svc === 0, '4. путь закрыт (под стражей) — предложения нет', r);
      check(!b.errors.length, '4. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 5. частота (BENCH=1) ----------
    if (process.env.BENCH === '1' && !BASE) {
      for (const [cc, prof, langs] of [['ru', 'developer', { en: 5 }], ['ru', 'logistics', { en: 3 }], ['de', 'accountant', { en: 4 }], ['br', 'developer', { en: 4, es: 3 }], ['in', 'data', { en: 6 }], ['us', 'marketer', {}], ['kz', 'warehouse', {}], ['jp', 'developer', { en: 2 }]]) {
        const b = await page(browser, { country: cc, seed: 4025 });
        const r = await ev(b.pg, ([prof, langs]) => {
          let ok = 0, n = 0; const by = {}, how = {};
          for (let i = 0; i < 120; i++) { s.clock.ticks += 1; __job(prof, { langs }); n++; const v = calm282(() => build402(s.clock.ticks)); if (v) { ok++; by[v.abroad402.cc] = (by[v.abroad402.cc] || 0) + 1; how[v.abroad402.how] = (how[v.abroad402.how] || 0) + 1; } }
          return { frac: ok / n, by, how, perYear: 12 * abroad402Cfg.base * ok / n };
        }, [prof, langs]);
        console.log('     частота ' + cc + ' ' + prof + ': собирается ' + Math.round(r.frac * 100) + '% месяцев, около ' + (r.perYear * 100).toFixed(1) + '% в год · ' + JSON.stringify(r.how) + ' · ' + JSON.stringify(r.by));
        await b.ctx.close();
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
