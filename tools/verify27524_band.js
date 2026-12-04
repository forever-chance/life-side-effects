// Проверки сборки 275.24 (fixes27524.js): вилка зарплаты и ступени должности.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27524_band.js
// BASE=1 — index.html без fixes27524.js: видно, какие проверки ловят старое поведение.
// Что проверяется:
// • прибавка внутри вилки: сумма разговора (careerOffer18) = сумма на карточке (raiseInfo2732), не выше верхней границы;
// • у верхней границы «Повышение зарплаты» серая с причиной «Вы у верхней границы вилки…», рядом — «Повышение в должности»
//   (ступень, что изменится) и рынок; руководитель сам прибавку не предлагает;
// • старое сохранение выше вилки: зарплата не урезается, прибавки заморожены, одна запись «Зарплата выше вилки»;
// • новая должность (повышение, careerPaths178, перевод) — новая вилка, ступень, часы ответственности в неделе 276;
// • 30 лет стажа с прибавками и повышениями: зарплата ≤ верх вилки × рост цен (в игре 1);
// • деньги без NaN: monthlyBudget, неделя, налог, пенсия, «Финансы»; ошибок на странице нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);

async function page(browser, { country = 'ca', seed = 27524 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27524\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    // Работа как после startJob16: та же запись s.job, вакансия — по формуле vacancySalary97 (рынок 1, без стажа).
    window.__job = (prof, { hours = 40, salaryX = 1, months = 30 } = {}) => {
      const p = profession16(prof), city = residenceCity();
      s.age = Math.max(s.age, 30); s.skill = 80;
      const base = Math.round(vacancyWage97(s.country, city) * p.salary);
      s.job = { title: p.title, employer: 'Проверка 27524', professionId: p.id, salary: Math.round(base * salaryX * hours / 40), tenure: months / 12, format: 'near', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city, area: 'center' }, fullHours28: 40, hours28: hours };
      s.workHours = hours; s.hoursJob = s.job.title;
      const c = company18(); c.size = 'medium'; c.months = months; c.performance = 90; c.manager = 70; c.finance = 80; c.offers = []; c.requests = []; c.review = {};
      return { base, salary: s.job.salary };
    };
    window.__band = () => typeof band27524Of === 'function' ? band27524Of(s.job) : null;
    window.__slot299 = true; /* 299: место выше (jobs299.js) — всегда открыто: здесь проверяются вилка, срок и лестница */
    window.__ask = () => { const c = company18(); c.review = {}; c.requests = []; c.offers = []; c.lastInitiative = -99; };
    window.__finite = o => { const bad = []; const walk = (v, k) => { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k); else if (v && typeof v === 'object' && k.split('.').length < 4) for (const [a, b] of Object.entries(v)) walk(b, k + '.' + a); }; walk(o, ''); return bad; };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  try {
    const { pg, ctx, errors } = await page(browser, { country: 'ca' });
    // Без fixes27524.js (BASE=1) части функций нет: сценарий, который упал, — это FAIL его проверок, а не всего теста.
    const ev = async f => { try { return await pg.evaluate(f); } catch (e) { note('ошибка сценария: ' + String(e.message).split('\n')[0].slice(0, 200)); return {}; } };
    // 1. Прибавка внутри вилки.
    const r1 = await ev(() => {
      __job('socialworker', { hours: 30 });
      const b = __band(), j = s.job, e = careerChance18('salary');
      const info = raiseInfo2732();
      const o = careerOffer18('salary', { resultRoll: .9, vacancy: null });
      return { b, salary: j.salary, why: e.why, full: info.full, offer: o && o.salary, title: j.title };
    });
    note('Соцработник, Канада, 30 ч: ' + JSON.stringify(r1));
    check('вилка есть и вменяема', r1.b && r1.b.max > r1.b.min && r1.b.min > 0 && r1.b.max / r1.b.min > 1.5, r1.b);
    check('в середине вилки прибавку просить можно', r1.why?.length === 0, r1.why);
    check('сумма прибавки на карточке = сумма разговора', Number.isFinite(r1.full) && r1.offer - r1.salary === r1.full, r1);
    check('прибавка не выше верхней границы', r1.offer <= (r1.b?.max ?? 0), r1);

    // 2. Почти у верха: прибавка — до границы.
    const r2 = await ev(() => {
      __job('socialworker', { hours: 30 }); const b = __band(); s.job.salary = Math.round(b.max * .96);
      const info = raiseInfo2732(), o = careerOffer18('salary', { resultRoll: .9 });
      return { b, salary: s.job.salary, full: info.full, offer: o && o.salary };
    });
    check('почти у верха: предлагают ровно до верхней границы', Number.isFinite(r2.offer) && r2.offer === r2.b?.max && r2.offer - r2.salary === r2.full, r2);

    // 3. У верха: серая кнопка, причина, повышение в должности, рынок; руководитель сам прибавку не предлагает.
    const r3 = await ev(() => {
      __job('socialworker', { hours: 30, months: 40 }); const b = __band(); s.job.salary = b.max; __ask();
      const e = careerChance18('salary');
      careerMenu18();
      const modal = $('#modal').textContent.replace(/\s+/g, ' ');
      const btn = [...document.querySelectorAll('#modal button')].find(x => /^Повышение зарплаты/.test(x.textContent.trim()));
      const promo = [...document.querySelectorAll('#modal button')].find(x => /^Повышение в должности/.test(x.textContent.trim()));
      __close();
      const before = company18().offers.length; careerOffer18('salary'); const after = company18().offers.length;
      const n = promotion178(s.job, company18());
      return { why: e.why, disabled: !!btn?.disabled, modal: modal.slice(0, 1500), promo: promo?.textContent.replace(/\s+/g, ' ').trim(), offered: after - before, next: n, max: b.max };
    });
    note('У верха: ' + JSON.stringify(r3.why) + ' · ' + (r3.promo || '—'));
    check('у верха прибавку не попросить, причина — вилка', /верхней границы/.test(r3.why?.[0] || ''), r3.why);
    check('кнопка «Повышение зарплаты» серая', r3.disabled, r3.modal);
    check('в окне видна причина с суммой границы', /Вы у верхней границы вилки «Социальный работник»: [\d\s ]+C\$\/мес\. Дальше — новая должность/.test(r3.modal), r3.modal);
    check('следующая ступень — «Старший социальный работник»', r3.next && r3.next.title === 'Старший социальный работник' && r3.next.wait === 0, r3.next);
    check('в окне — что изменится при повышении', /\+\d+% к зарплате · \+1 ч\/нед\. · вы наставник двух новичков/.test(r3.modal), r3.modal);
    check('руководитель сам прибавку у верха не предлагает', r3.offered === 0 && !!r3.why, r3.offered);

    // 4. Повышение: новая вилка, ступень, часы в неделе.
    const r4 = await ev(() => {
      __job('socialworker', { hours: 30, months: 40 }); const b0 = __band(); s.job.salary = b0.max; __ask();
      const w0 = schedule23().total;
      const o = careerOffer18('promotion'); const eff = typeof promoEffect27524 === 'function' ? promoEffect27524(o) : '';
      acceptCareer18(o.id);
      const b1 = __band(), w1 = schedule23().total, L = week276();
      const line = L.lines.find(l => l.key === 'resp27524');
      // Ещё две ступени.
      const steps = [];
      for (let k = 0; k < 3; k++) { company18().months += 90; __ask(); const n = promotion178(s.job, company18()); if (!n) { steps.push(null); break; } const q = careerOffer18('promotion'); if (!q) { steps.push('нет'); break; } acceptCareer18(q.id); steps.push({ title: s.job.title, rank: s.job.rank27524, salary: s.job.salary, max: __band().max, hours: schedule23().resp27524 }); }
      return { title: s.job.title, eff, b0, b1, salaryAfter: o.salary, w: w1 - w0, line: line && line.label, steps, free: L.free, panel: (() => { const jc = document.createElement('section'); return ''; })() };
    });
    note('Повышение: ' + r4.eff + ' · ступени: ' + JSON.stringify(r4.steps));
    check('после повышения — новая вилка выше прежней', r4.b1 && r4.b0 && r4.b1.max > r4.b0.max * 1.15, [r4.b0, r4.b1]);
    check('зарплата повышения — внутри новой вилки', r4.b1 && r4.b0 && r4.salaryAfter <= r4.b1.max && r4.salaryAfter > r4.b0.max, r4);
    check('ответственность — +1 ч в неделе и строка недели', r4.w === 1 && /^Работа · ответственность: старший/.test(r4.line || ''), r4);
    check('лестница доходит до руководителя', (r4.steps || []).length >= 2 && r4.steps.some(x => x && x.rank === 4 && /Руководитель социальной службы/.test(x.title) && x.hours === 5), r4.steps);
    check('на каждой ступени зарплата ≤ верх вилки', (r4.steps || []).length > 0 && (r4.steps || []).every(x => !x || typeof x !== 'object' || x.salary <= x.max), r4.steps);

    // 5. Старое сохранение выше вилки: без урезания, прибавки заморожены, одна запись.
    const r5 = await ev(() => {
      // Работа из сохранения до 275.24: отметка legacy27524 (её ставит загрузка), зарплата — 4 верха вилки.
      __job('socialworker', { hours: 30, months: 249 }); const b = __band(); delete s.job.v27524; delete s.job.hireFull27524; s.job.legacy27524 = 1;
      s.job.salary = Math.round(b.max * 4); delete s.job.over27524; __ask();
      const before = s.job.salary, logs0 = s.log.length;
      for (let i = 0; i < 14; i++) { s.clock.ticks++; autonomousMonth(); }
      const e = careerChance18('salary'); __ask(); const o = careerOffer18('salary');
      const recs = s.log.filter(e => e.title === 'Зарплата выше вилки').length;
      const cls = typeof recordClass277 === 'function' ? (() => { try { return recordClass277('Зарплата выше вилки', 'Карьера', false); } catch (er) { return 'ошибка'; } })() : null;
      const resp = schedule23().resp27524 || 0;
      // Повышение, после которого зарплата всё ещё выше новой вилки: отметка остаётся, второй записи нет.
      company18().months += 90; __ask(); const p = careerOffer18('promotion'); if (p) acceptCareer18(p.id); __close();
      for (let i = 0; i < 14; i++) { s.clock.ticks++; autonomousMonth(); }
      const recs2 = s.log.filter(e => e.title === 'Зарплата выше вилки').length;
      return { before, after: s.job.salary, why: e.why[0], offer: o ? o.salary : null, recs, recs2, over: s.job.over27524, cls, resp, promo: p && p.salary === before };
    });
    check('выше вилки: зарплата не урезана', Number.isFinite(r5.after) && r5.after === r5.before, r5);
    check('выше вилки: прибавка заморожена с причиной', /^Зарплата выше вилки/.test(r5.why || '') && r5.offer === null, r5);
    check('выше вилки: одна запись', r5.recs === 1, r5);
    check('запись «Зарплата выше вилки» — класс режиссёра «ответ»', r5.cls === 'answer', r5.cls);
    check('старая работа без ступени — 0 ч ответственности', r5.resp === 0, r5);
    check('после повышения выше новой вилки — отметка остаётся, вторая запись не пишется', r5.promo && Number.isFinite(r5.over) && r5.recs2 === 1, r5);

    // 6. Перевод на другую профессию (careerPaths178): продавец → менеджер смены, новая вилка.
    const r6 = await ev(() => {
      // Прежняя лестница — как была: результаты 55 не мешают, руководитель сам предлагает повышение.
      __job('retail', { months: 30, }); company18().performance = 66; __ask(); const b0 = __band();
      const n = promotion178(s.job, company18()), why = careerChance18('promotion').why;
      const keep = layoffRisk231; layoffRisk231 = () => 0; const n0 = company18().offers.length;
      try { careerIncident18(); } finally { layoffRisk231 = keep; }
      const mgr = company18().offers.slice(n0).map(o => o.kind);
      __ask(); const o = careerOffer18('promotion'); if (o) acceptCareer18(o.id); __close();
      const sm = { n: promotion178(s.job, company18()) };
      return { n: n && { title: n.title, rank: n.rank27524, wait: n.wait }, why, mgr, prof: s.job.professionId, rank: typeof rank27524 === 'function' ? rank27524(s.job) : null, b0, b1: __band(), salary: s.job.salary, next: sm.n && { title: sm.n.title, rank: sm.n.rank27524, wait: sm.n.wait } };
    });
    check('продавец → менеджер смены: ступень 2 (шаг лестницы), новая вилка', r6.prof === 'shiftManager' && r6.rank === 2 && r6.b1 && r6.b0 && r6.b1.max > r6.b0.max && r6.salary <= r6.b1.max, r6);
    check('прежняя лестница: без порога результатов, руководитель предлагает повышение', Array.isArray(r6.why) && !r6.why.some(w => /результаты/.test(w)) && (r6.mgr || []).includes('promotion'), r6);
    check('менеджер смены → управляющий: ступень 3, срок лестницы 12 мес.', r6.next && r6.next.rank === 3 && r6.next.title === 'Управляющий магазином' && r6.next.wait === 12, r6.next);

    // 7. 30 лет стажа: прибавка раз в полгода, повышение, когда дают; зарплата не выходит за верх вилки.
    const r7 = await ev(() => {
      const out = [];
      for (const prof of ['socialworker', 'developer', 'barista', 'teacher', 'doctor']) {
        __job(prof, { months: 0 }); const start = s.job.salary; let worst = 0;
        for (let m = 1; m <= 360; m++) {
          const c = company18(); c.months++;
          if (m % 6 === 0) { __ask(); const kind = m % 24 === 0 && promotion178(s.job, c)?.wait === 0 ? 'promotion' : 'salary'; const o = careerOffer18(kind, { resultRoll: .9 }); if (o) acceptCareer18(o.id); }
          const b = __band(); if (b) worst = Math.max(worst, s.job.salary / (b.max * prices27524()));
        }
        out.push({ prof, start, end: s.job.salary, title: s.job.title, worst, rank: rank27524(s.job) });
      }
      return out;
    });
    for (const x of (Array.isArray(r7) ? r7 : [])) note(x.prof + ': ' + Math.round(x.start / 12) + ' → ' + Math.round(x.end / 12) + '/мес. · ' + x.title + ' · доля от верха ' + x.worst.toFixed(3));
    check('30 лет: зарплата ≤ верх вилки × рост цен', Array.isArray(r7) && r7.every(x => x.worst <= 1.0001), r7);
    check('30 лет: рост — через должности (ступень выше 1)', Array.isArray(r7) && r7.filter(x => x.rank > 1).length >= 4, r7);

    // 8. Деньги без NaN.
    const r8 = await ev(() => {
      __job('socialworker', { hours: 30, months: 249 }); s.job.salary = __band().max * 3;
      for (let i = 0; i < 3; i++) advanceMonth();
      __close();
      const bad = [];
      try { bad.push(...__finite({ b: monthlyBudget() }).map(k => 'monthlyBudget' + k)); } catch (e) { bad.push('monthlyBudget:' + e.message); }
      try { const L = week276(); if (!Number.isFinite(L.free)) bad.push('week276.free'); } catch (e) { bad.push('week276:' + e.message); }
      try { if (typeof lines27514 === 'function') bad.push(...__finite({ l: lines27514() }).map(k => 'lines27514' + k)); } catch (e) { bad.push('lines27514:' + e.message); }
      try { if (typeof tax266 === 'function') bad.push(...__finite({ t: tax266() }).map(k => 'tax266' + k)); } catch (e) { bad.push('tax266:' + e.message); }
      try { if (typeof pension27512 === 'function') { const p = pension27512(); if (p != null && typeof p === 'number' && !Number.isFinite(p)) bad.push('pension'); } } catch (e) { bad.push('pension:' + e.message); }
      if (!Number.isFinite(s.cash)) bad.push('cash');
      if (!Number.isFinite(s.job?.salary)) bad.push('salary');
      return bad;
    });
    check('деньги, неделя, налог, пенсия — без NaN', Array.isArray(r8) && r8.length === 0, r8);
    // 9. Наём с рынка выше формулы: зарплата при найме — верх вилки этой работы, записи «выше вилки» нет.
    const r9 = await ev(() => {
      s.job = null; s.workHours = 40; s.age = 45; const recs0 = s.log.filter(e => e.title === 'Зарплата выше вилки').length;
      const x = path16(), city = residenceCity(), p = profession16('socialworker');
      const sal = Math.round(vacancyWage97(s.country, city) * p.salary * 1.78);
      const v = { id: 'vac-27524', profession: p.id, title: p.title, employer: 'Щедрый работодатель', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: sal, hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
      x.jobApplications.push({ id: 'app-27524', vacancy: v, status: 'accepted', probability: 1 });
      const keepE = jobEligibility16, keepT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {};
      try { startJob16('app-27524'); } finally { jobEligibility16 = keepE; toast = keepT; }
      if (!s.job) return { noJob: true };
      const c = company18(); c.months = 30; c.performance = 90; __ask();
      for (let i = 0; i < 4; i++) { s.clock.ticks++; autonomousMonth(); }
      const b = __band(), e = careerChance18('salary'); __ask(); const o = careerOffer18('salary');
      return { sal, salary: s.job.salary, max: b && b.max, hire: b && b.hire, why: e.why[0] || '', offer: o ? o.salary : null, recs: s.log.filter(e => e.title === 'Зарплата выше вилки').length - recs0, over: s.job.over27524 };
    });
    check('наём выше формулы: верх вилки = зарплата при найме', Number.isFinite(r9.max) && r9.max === r9.salary && r9.salary === r9.sal, r9);
    check('наём выше формулы: «Вы у верхней границы», не «выше вилки», без записи', /^Вы у верхней границы/.test(r9.why) && r9.offer === null && r9.recs === 0 && !r9.over, r9);

    // 10. Учитель с предметом: ступени 3–4 — свои названия, а не «Старший учитель …».
    const r10 = await ev(() => {
      __job('teacher', { months: 40 }); s.job.subject26 = 'math'; s.job.title = 'Учитель математики'; s.hoursJob = s.job.title; __ask();
      const titles = [];
      for (let k = 0; k < 3; k++) { const c = company18(); c.months += 90; c.performance = 95; __ask(); const o = careerOffer18('promotion'); if (!o) break; acceptCareer18(o.id); __close(); titles.push(s.job.title); }
      return titles;
    });
    check('учитель математики: старший → методобъединение → заместитель директора', Array.isArray(r10) && r10[0] === 'Старший учитель математики' && r10[1] === 'Руководитель методического объединения' && r10[2] === 'Заместитель директора школы', r10);

    // 11. Запрошенное повышение без нужных результатов — честный отказ с причиной и записью; руководитель вместо этого — прибавка.
    const r11 = await ev(() => {
      __job('socialworker', { months: 200 }); s.job.rank27524 = 2; s.job.rankSince27524 = 0; const c = company18(); c.performance = 70; __ask();
      const q = { kind: 'promotion', resultRoll: .9, vacancy: null };
      const o = careerOffer18('promotion', q);
      const rec = s.log.find(e => e.title === 'Повышение пока не согласовали');
      __ask(); const m = careerOffer18('promotion');
      return { offer: !!o, outcome: q.outcome, need: q.requiredPerformance, rec: rec && rec.text, mgr: m && m.kind };
    });
    check('запрошенное повышение без результатов 75 — отказ, «вернёмся после результатов», запись', r11.offer === false && r11.outcome === 'conditions' && r11.need === 75 && /нужны результаты 75\/100/.test(r11.rec || ''), r11);
    check('инициатива руководителя без результатов — прибавка вместо повышения', r11.mgr === 'salary', r11);

    // 12. Окно «Неделя не сходится» — только если принятие состоится (устаревшее предложение — без окна).
    const r12 = await ev(() => {
      __job('socialworker', { months: 60 }); __ask(); const o = careerOffer18('promotion');
      let calls = 0; const keep = window.gate276; window.gate276 = () => { calls++; return true; };
      try { s.job.salary += 100; acceptCareer18(o.id); } finally { window.gate276 = keep; }
      __close();
      return { calls, status: o.status, rank: s.job.rank27524 };
    });
    check('устаревшее предложение: без окна недели и без новой ступени', r12.calls === 0 && r12.status !== 'accepted' && r12.rank == null, r12);

    // 13. Названия ступеней по профессиям; потолок ступени у няни и выгульщика.
    const r13 = await ev(() => {
      const out = {};
      for (const id of ['bookshop', 'proofreader', 'archivist', 'dogwalker38', 'groomer38', 'tutor', 'museumeducator', 'nanny54']) {
        if (!profession16(id)) { out[id] = 'нет профессии'; continue; }
        __job(id, { months: 400 }); const list = [];
        for (let k = 0; k < 4; k++) { const c = company18(); c.months += 100; c.performance = 99; __ask(); const n = promotion178(s.job, c); if (!n) break; list.push(n.title); s.job.rank27524 = n.rank27524; s.job.title = n.title; s.job.rankSince27524 = c.months; }
        out[id] = list;
      }
      return out;
    });
    note('Ступени: ' + JSON.stringify(r13));
    const bad13 = Object.entries(r13 || {}).filter(([k, v]) => !Array.isArray(v) || v.some(t => /^(Руководитель редакции|Управляющий|Руководитель методического объединения|Координатор службы нянь)$/.test(t)));
    check('названия ступеней без «Руководитель редакции» / голого «Управляющий» / методобъединения у репетитора', Object.keys(r13 || {}).length === 8 && bad13.length === 0, bad13);
    check('няня в семье — не выше ступени 2, выгульщик — не выше 3', r13.nanny54?.length === 1 && r13.dogwalker38?.length === 2, r13);

    // 14. Причина у верха без двойного тире.
    const r14 = await ev(() => {
      __job('socialworker', { hours: 30, months: 10 }); s.job.salary = __band().max; __ask();
      const r = raiseInfo2732(), hint = raiseHint2732(r, true, []);
      return { hint };
    });
    check('причина у верха: «…Дальше — новая должность «Старший социальный работник», с …»', /Дальше — новая должность «Старший социальный работник», с [а-я]+ \d{4}$/.test(r14.hint || '') && (r14.hint.match(/ — /g) || []).length === 1, r14);

    check('ошибок на странице нет', errors.length === 0, errors);
    await ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1: без fixes27524.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
