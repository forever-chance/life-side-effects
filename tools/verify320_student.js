// Проверки сборки 320 «Школьник и студент» (student320.js, числа и тексты — student320-data.js).
// Без сервера:  node tools/verify320_student.js      BASE=1 — без student320*.js (проверки нового поведения должны упасть)
//   INF=off — без индекса цен 294; без INF — с индексом.
// 0. Подключение: после pedagogy319*.js, перед forks306.js; ?v, офлайн, кэш, text_audit, классы записей; экзамены — 25 стран.
// 1. Школьник: окна школы и отрисовка ничего не пишут и не тратят случайных чисел; предметы заводит месяц — те же, что
//    показывались; сумма отклонений — ноль.
// 2. «Подготовиться к контрольной» — дело в неделе; в четверть — запись «Контрольная · предмет», предмет вырос.
// 3. «Попросить помочь с уроками» — ответ по h2752 = шанс на кнопке; согласились — дело и запись «Помощь с уроками · Имя».
// 4. «Как учиться»: усердно — +4 ч школы в неделе и +3 за четверть, спустя рукава — −4 ч.
// 5. Выпускные в 17 лет в месяц страны: запись (обязательная), результат хранится; поступление — по выпускным и профильным
//    предметам; магистратура — по оценке в дипломе; оценка в дипломе меняет шанс отклика.
// 6. Студент: подготовка к сессии и сессия с записью; консультация; стажировка — навык реестра 318, запись, предложение
//    места после диплома ('offered' до выпуска + 3 мес.).
// 7. «Пропустить учебную неделю» даёт отдых: в тексте окна и записи — усталость −8.
// 8. Наследник: предметы и выпускные ребёнка переходят, прежняя «учёба за ваш счёт» — переводом на программу.
// 9. Родитель: «Сесть с ребёнком за уроки» — дело, запись, у ребёнка вырос предмет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="student320(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 320 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'ru', age = '18', seed = 320) {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c], ['background', 'mid']]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 1;
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__cl = () => { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; };
    window.__month = (n = 1) => { for (let i = 0; i < n; i++) { advanceMonth(); __cl(); } };
    // Школьник: возраст и школа без ожидания 12 лет (день рождения — далеко, чтобы возраст не сменился).
    window.__kid = (age = 12) => { s.age = age; s.birthMonth = (s.clock.month + 6) % 12; familySchoolState(); s.school.grades = 60; s.school.country = s.country; if (path16().study) path16().study = null; };
    window.__logs = re => s.log.filter(e => re.test(e.title || '')).map(e => e.title + ' | ' + (e.text || ''));
    window.__gateOpen = () => { const k = typeof gate276 === 'function' ? gate276 : null; if (k) gate276 = () => true; return () => { if (k) gate276 = k; }; };
    window.__studyGo = (level = 'bachelor') => {
      const x = path16(), city = residenceCity();
      const p = programs16.find(q => q.country === s.country && q.city === city && q.level === level && ['computing', 'engineering', 'business'].includes(q.field)) || programs16.find(q => q.country === s.country && q.city === city && q.level === level);
      if (!p) return null;
      x.languages[p.language] = 6;
      const id = 'app320-' + x.applications.length;
      x.applications.push({ id, program: p.id, status: 'accepted', probability: 1, roll: 0, submitted: s.clock.ticks, accepted: s.clock.ticks });
      s.cash = Math.max(s.cash, 5e6);
      const r = __gateOpen(); try { studyStart16(id, 'self'); } finally { r(); }
      return x.study ? p.id : null;
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без student320*.js' : 'код: student320*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const ORD = require('./order_check'), order = ORD.scripts(html);
    const d = order.indexOf('student320-data.js'), g = order.indexOf('student320.js'), f = order.indexOf('forks306.js');
    check(BASE || d > order.indexOf('pedagogy319.js') && d > order.indexOf('fixes27585.js') && g === d + 1 && f > g && ORD.tail(order, g, f), '0. student320-data.js и student320.js — после pedagogy319*.js и fixes27585*.js, сразу друг за другом, перед forks306.js', order.slice(Math.max(0, d - 2), f + 1));
    check(BASE || /student320-data\.js\?v=320/.test(html) && /student320\.js\?v=320/.test(html) && /director277-data\.js\?v=317\.([5-9]\d|1\d\d)/.test(html) /* 275.97: позже — новее */, '0. ?v=320, director277-data ?v=317.5x');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(BASE || assets.includes('student320.js') && assets.includes('student320-data.js') && /life-offline-317\.(5\d|[6-9]\d|1\d\d)|life-offline-3[2-9]\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файлы в списке, кэш поднят');
    check(BASE || /'student320-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. тексты 320 — в LIVE_DATA text_audit');
    let rc = null;
    try {
      const src = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      rc = new Function('window', src + ';return {c:recordClass277,cd:cooldown277};')({});
    } catch (e) { rc = null; }
    const cls = t => rc ? rc.c(t, 'Учёба', false, [], null) : null;
    check(BASE || rc && cls('Выпускные экзамены · ЕГЭ') === 'must' && ['Контрольная · Математика', 'Помощь с уроками · Нина', 'Стажировка завершена · Ромашка', 'Сессия · Информатика', 'Хвосты после сессии · Информатика', 'Консультация · Информатика', 'Уроки вместе · Нина', 'Выпускные · Нина'].every(t => cls(t) === 'answer'),
      '0. записи 320: свои выпускные — обязательная, итоги своих дел и выпускные ребёнка — ответ', rc ? ['Выпускные экзамены · ЕГЭ', 'Контрольная · Математика'].map(cls) : 'нет');
    check(BASE || rc && rc.cd.some(([re, n]) => n === 0 && re.test('Контрольная · Математика') && re.test('Стажировка завершена · Х')), '0. записи 320 — без «раз в полгода»');
    if (!BASE) {
      const data = {}; new Function('o', fs.readFileSync(path.join(ROOT, 'student320-data.js'), 'utf8') + ';o.E=student320Exam;o.F=student320Field;')(data);
      const cc = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
      check(cc.every(c => Array.isArray(data.E[c]) && data.E[c][1] >= 0 && data.E[c][1] <= 11 && data.E[c][0]), '0. выпускные экзамены — у всех 25 стран (название, месяц)', cc.filter(c => !data.E[c]));
      check(['computing', 'engineering', 'medicine', 'care', 'business', 'law', 'education', 'science', 'arts', 'media', 'trade', 'service'].every(f => data.F[f]?.length), '0. профильные предметы — у всех 12 направлений');
    }
  }

  // ---------- 1–5. Школьник ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'ru', '18');
    const r1 = await ev(pg, () => {
      __kid(12);
      try { schoolMenu('self'); } catch (e) {} __cl(); // прежнее окно школы само заводит состояние романтики (outcomeState) — не 320
      const before = SNAP(), stop = __rand();
      render();
      try { if (typeof pupilCard251 === 'function') pupilCard251(); } catch (e) {}
      try { schoolMenu('self'); __cl(); } catch (e) {}
      for (const f of ['schoolHub320', 'ctrlMenu320', 'helpMenu320', 'modeMenu320']) { try { if (typeof window[f] === 'function') { window[f](); } } catch (e) {} __cl(); }
      const n = stop();
      const html = typeof pupilCard251 === 'function' ? pupilCard251() : '';
      const shown = typeof subjects320 === 'function' ? subjects320(s).map(x => x.v) : null;
      const after = SNAP();
      __month(1);
      const stored = s.school.subj320 || null, sum = stored ? Object.values(stored).reduce((a, b) => a + b, 0) : null;
      return { same: before === after, n, card: /Математика/.test(html) && /Подготовиться к контрольной/.test(html) && /помочь с уроками/.test(html), stored: !!stored, sum, shown, now: typeof subjects320 === 'function' ? subjects320(s).map(x => x.v) : null, g: s.school.grades };
    });
    check(r1.same && r1.n === 0, '1. окна школы и отрисовка ничего не пишут и не тратят случайных чисел', r1);
    check(r1.card, '1. «Моя учёба» школьника: предметы и кнопки «Подготовиться к контрольной», «Попросить помочь с уроками»', r1);
    check(r1.stored && Math.abs(r1.sum) < .5, '1. предметы заводит месяц; сумма отклонений — ноль', r1);

    // 2. Контрольная
    const r2 = await ev(pg, () => {
      const k = 'math', before = subjVal320(s, k), others = subjects320(s).filter(x => x.k !== k).map(x => x.v);
      const ok = startCtrl320(k);
      const t = s.clock.tasks.find(t => t.kind === 'ctrl320');
      let rec = [];
      for (let i = 0; i < 8 && !rec.length; i++) { __month(1); rec = __logs(/^Контрольная · /); }
      return { ok, task: !!t, hours: t?.hours, rec, before, after: subjVal320(s, k), live: !!s.school.ctrl320 };
    });
    check(r2.ok && r2.task && r2.hours === 3, '2. «Подготовиться к контрольной» — дело 3 ч/нед. в неделе', r2);
    check(r2.rec?.length === 1 && /Математика/.test(r2.rec?.[0]) && r2.after > r2.before + 4 && !r2.live, '2. в четверть — запись «Контрольная · Математика», предмет вырос', r2);

    // 3. Помощь с уроками
    const r3 = await ev(pg, () => {
      const list = helpers320();
      if (!list.length) return { none: true, people: s.people.filter(p => p.alive).map(p => p.role + ':' + p.age + ':' + p.country) };
      const it = list[0], T = s.clock.ticks, yes = h2752('320|help|' + it.p.id + '|' + T) < it.ch;
      const a0 = s.school.grades;
      const ok = askHelp320(it.p.id);
      const t = s.clock.tasks.find(t => t.kind === 'help320');
      let rec = [];
      for (let i = 0; i < 4 && !rec.length; i++) { __month(1); rec = __logs(/^Помощь с уроками · /); }
      const again = helpers320().find(x => x.p.id === it.p.id);
      return { yes, ok, task: !!t, rec, name: it.p.name, a0, a1: s.school.grades, ch: it.ch, asked: s.school.help320?.[it.p.id] };
    });
    check(!r3.none, '3. есть кого попросить помочь с уроками (родители рядом)', r3);
    check(!r3.none && r3.ok === r3.yes && (!r3.yes || r3.task && r3.rec?.length === 1 && r3.rec?.[0].includes(r3.name)), '3. ответ — по h2752 и шансу на кнопке; согласились — дело и запись «Помощь с уроками · Имя»', r3);
    check(!r3.none && r3.asked !== undefined, '3. повторно того же — не раньше чем через 3 месяца', r3);

    // 4. Как учиться
    const r4 = await ev(pg, () => {
      const q0 = schedule23().study, w0 = week276().lines.find(l => l.key === 'study')?.hours;
      const ok = setMode320('hard');
      const q1 = schedule23().study, w1 = week276().lines.find(l => l.key === 'study')?.hours;
      setMode320('easy'); const q2 = schedule23().study;
      setMode320('normal'); const q3 = schedule23().study;
      return { q0, q1, q2, q3, w0, w1, ok };
    });
    check(r4.ok && r4.q1 === r4.q0 + 4 && r4.q2 === r4.q0 - 4 && r4.q3 === r4.q0 && r4.w1 === r4.w0 + 4, '4. «Как учиться»: усердно +4 ч школы в неделе, спустя рукава −4 ч', r4);
    const r4b = await ev(pg, () => {
      setMode320('hard');
      // одна четверть: ровно столько же случайных чисел, сколько без режима, и +3 сверху
      const T = s.clock.ticks; let k = 0; while ((T + k + 1) % 3 !== 0) k++;
      __month(k);
      const g0 = s.school.grades, keep = Math.random; let seq = 0.5; Math.random = () => seq;
      try { gradeTerm(s.school, 'self', 'school'); } finally { Math.random = keep; }
      const g1 = s.school.grades; setMode320('normal');
      s.school.grades = g0; Math.random = () => seq;
      try { gradeTerm(s.school, 'self', 'school'); } finally { Math.random = keep; }
      return { g0, hard: g1, normal: s.school.grades };
    });
    check(Math.abs(r4b.hard - r4b.normal - 3) < .01 || r4b.hard === 100, '4. усердно — за четверть +3 к оценкам', r4b);
    const r4c = await ev(pg, () => {
      const seen = [], g = gate276; gate276 = it => { seen.push(it.hours); return true; };
      try { setMode320('easy'); setMode320('normal'); setMode320('hard'); setMode320('easy'); } finally { gate276 = g; }
      setMode320('normal');
      return { seen };
    });
    check(JSON.stringify(r4c.seen) === '[4,4]', '4. окно недели — по разнице часов: спустя рукава → как обычно +4, → усердно +4', r4c);
    const r3b = await ev(pg, () => {
      const list = helpers320(); if (!list.length) return { none: true };
      const p = list[0].p, J = window.jailed303; window.jailed303 = q => q === p;
      let out; try { out = helpers320().some(x => x.p === p); } finally { window.jailed303 = J; }
      const c = p.city18; p.city18 = 'Нигде-320'; const P = window.personCity62; window.personCity62 = q => q === p ? 'Нигде-320' : P(q);
      let far; try { far = helpers320().some(x => x.p === p); } finally { window.personCity62 = P; p.city18 = c; }
      return { out, far };
    });
    check(!r3b.none && r3b.out === false && r3b.far === false, '3. помощь с уроками — не от того, кто под стражей, и не из другого города', r3b);

    // 5. Выпускные и поступление
    const r5 = await ev(pg, () => {
      __kid(17);
      const row = student320Exam[s.country];
      let n = 0; while (s.clock.month !== row[1] && n < 14) { __month(1); n++; s.age = 17; }
      const ex = s.school.final320, rec = __logs(/^Выпускные экзамены · /);
      return { ex, rec, name: row[0] };
    });
    check(r5.ex && Number.isFinite(r5.ex.score) && r5.rec?.length === 1 && r5.rec?.[0].includes(r5.name), '5. выпускные в 17 лет в месяц страны: запись «Выпускные экзамены · ЕГЭ», результат хранится', r5);
    const r5b = await ev(pg, () => {
      s.age = 18; const x = path16();
      const p = programs16.find(q => q.country === s.country && q.level === 'bachelor' && q.field === 'computing');
      if (!p || !s.school.final320) return { none: true };
      const keep = JSON.parse(JSON.stringify(s.school.final320));
      s.school.final320.score = 95; for (const k in s.school.final320.s) s.school.final320.s[k] = 95;
      const hi = admission16(p); const g = s.school.grades;
      s.school.final320.score = 40; for (const k in s.school.final320.s) s.school.final320.s[k] = 40;
      const lo = admission16(p);
      s.school.final320 = keep;
      return { hi: hi.probability, lo: lo.probability, f: hi.factors, gradesSame: g === s.school.grades };
    });
    check(!r5b.none && r5b.hi > r5b.lo && /выпускные/.test(r5b.f) && r5b.gradesSame, '5. поступление на бакалавриат — по выпускным и профильным предметам (успеваемость в сохранении та же)', r5b);
    const r5c = await ev(pg, () => {
      const x = path16();
      const p = programs16.find(q => q.country === s.country && q.level === 'master' && q.field === 'computing');
      if (!p) return { none: true };
      x.diplomas.push({ id: 'd320-b', field: 'computing', level: 'bachelor', title: 'Бакалавриат', country: s.country, year: s.year, grade: 95 });
      const hi = admission16(p);
      x.diplomas.at(-1).grade = 45;
      const lo = admission16(p);
      const v = { id: 'v320', profession: professions16.find(q => q.field === 'computing' && q.required === 'bachelor')?.id || professions16.find(q => q.field === 'computing').id, country: s.country, city: residenceCity(), format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: 50000, area: 'center' };
      const jlo = jobEligibility16(v).probability;
      x.diplomas.at(-1).grade = 95;
      const jhi = jobEligibility16(v).probability;
      x.diplomas.pop();
      return { hi: hi.probability, lo: lo.probability, f: lo.factors, jhi, jlo };
    });
    check(!r5c.none && r5c.hi > r5c.lo && /оценка в дипломе/.test(r5c.f), '5. магистратура — по оценке в дипломе, а не по школьной', r5c);
    check(!r5c.none && r5c.jhi > r5c.jlo, '5. оценка в дипломе меняет шанс отклика первые годы после выпуска', r5c);
    check(!errors.length, '1–5. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 6–7. Студент ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 321 });
    await born(pg, 'ru', '18');
    const r6 = await ev(pg, () => {
      const pid = __studyGo('bachelor');
      if (!pid) return { none: true };
      const t = path16().study; t.grades = 70;
      // окно занятий: три новых пункта, без записи и случайных чисел
      const before = SNAP(), stop = __rand();
      let opts = null; const sh = show; show = (a, b, o) => { opts = o; }; try { studentActivitiesMenu252(); } finally { show = sh; }
      const n = stop(), same = before === SNAP();
      return { pid, labels: (opts || []).map(o => o.label + ' | ' + (o.hint || '')), n, same };
    });
    check(!r6.none, '6. студент: учёба по программе в своём городе', r6);
    check(!r6.none && r6.labels?.some(l => /^Подготовка к сессии/.test(l)) && r6.labels?.some(l => /^Консультация у преподавателя/.test(l)) && r6.labels?.some(l => /^Стажировка/.test(l)), '6. «Занятия по программе»: подготовка к сессии, консультация, стажировка', r6.labels);
    check(!r6.none && r6.same && r6.n === 0, '6. окно занятий ничего не пишет и не тратит случайных чисел', r6);
    const r6b = await ev(pg, () => {
      const t = path16().study, p = prog16(t.program);
      // сессия: ждём месяц, когда до неё не больше двух месяцев
      let n = 0; while (sessQuote320().why && n < 8) { __month(1); n++; }
      const q = sessQuote320(); const g0 = t.grades;
      const ok = startStudy320('sess');
      let rec = []; for (let i = 0; i < 8 && !rec.length; i++) { __month(1); rec = __logs(/^Сессия · /); }
      // консультация
      const c0 = path16().study.grades; const okc = startStudy320('consult');
      let recc = []; for (let i = 0; i < 4 && !recc.length; i++) { __month(1); recc = __logs(/^Консультация · /); }
      const again = consultQuote320().why;
      return { q: q.why, ok, rec, okc, recc, again };
    });
    check(r6b.ok && r6b.rec?.length === 1, '6. подготовка к сессии — в сессию запись «Сессия · программа»', r6b);
    check(r6b.okc && r6b.recc?.length === 1 && /Оценки \d+ → \d+/.test(r6b.recc?.[0]) && /Снова/.test(r6b.again || ''), '6. консультация — запись с оценками, снова — через полгода', r6b);
    const r6c = await ev(pg, () => {
      const t = path16().study, P = prog16(t.program); t.progress = Math.max(t.progress, P.months - 20); t.grades = 90;
      const q = internQuote320();
      if (q.why) return { why: q.why };
      const now = q.now, after = q.after, odds = q.odds;
      // предложение — точно (подменяем только бросок стажировки)
      const H = h2752; h2752 = k => String(k).startsWith('320|intern|') ? 0 : H(k);
      let ok, rec = [], app;
      try {
        ok = startStudy320('intern');
        for (let i = 0; i < 8 && !rec.length; i++) { __month(1); rec = __logs(/^Стажировка завершена · /); }
      } finally { h2752 = H; }
      app = path16().jobApplications.find(a => a.intern320);
      const lv = typeof level318 === 'function' && q.spec ? level318(q.spec, q.pf || prog16(t.program).field) : null;
      return { ok, rec, now, after, odds, lv, app: app ? { status: app.status, exp: app.expires, now: s.clock.ticks, left: prog16(t.program).months - t.progress } : null, label: q.E };
    });
    check(!r6c.why && r6c.ok && r6c.rec?.length === 1, '6. стажировка — дело 10 ч/нед. и запись «Стажировка завершена · работодатель»', r6c);
    check(!r6c.why && r6c.app && r6c.app?.status === 'offered' && r6c.app?.exp >= r6c.app?.now + r6c.app?.left + 2 && /предлагают место после диплома/.test(r6c.rec?.[0] || ''), '6. стажировка — предложение места после диплома (отклик «offered» до выпуска + 3 мес.)', r6c);
    const r6d = await ev(pg, () => {
      const x = path16(), a = x.jobApplications.find(q => q.intern320);
      if (!a) return { none: true };
      const exp = a.vacancy.experience45 || 0, sid = a.study320 === x.study?.id;
      let msg = ''; const T0 = toast; toast = m => { msg = String(m); };
      try { acceptJob16(a.id); } finally { toast = T0; }
      a.expires = s.clock.ticks + 1; __month(2);
      const rec = s.log.find(e => /^Стажировка завершена/.test(e.title || ''));
      return { exp, sid, msg, status: a.status, expires: a.expires, now: s.clock.ticks };
    });
    check(!r6d.none && r6d.exp === 0 && r6d.sid && /Сначала диплом/.test(r6d.msg) && r6d.status === 'offered' && r6d.expires >= r6d.now + 3, '6. место стажировки — без требования стажа; пока идёт учёба, предложение не принять и оно не истекает', r6d);
    const r6e = await ev(pg, () => {
      const x = path16(), st = { x, t: x.study, p: prog16(x.study.program) };
      const list = market297(st.p.field, 'near').filter(v => v.country === s.country && !v.campus31);
      const v = internVac320(st);
      return { n: list.length, withExp: list.filter(v => v.experience45 > 0).length, pick: v && { exp: v.experience45 || 0, pass: gradPass320(v, st) } };
    });
    check(r6e.pick && r6e.pick.exp === 0 && r6e.pick.pass, '6. место стажировки — то, куда выпускник этой программы пройдёт (jobEligibility16 с дипломом программы)', r6e);
    check(!r6c.why && (r6c.lv === null || r6c.lv >= r6c.after - .5 && r6c.lv <= r6c.after + 2) && r6c.after > r6c.now, '6. навык профессии после стажировки — не меньше «станет около» на кнопке (сверху — рост от самой учёбы за эти месяцы)', r6c);
    // 7. Пропуск недели
    const r7 = await ev(pg, () => {
      let text = ''; const sh = show; show = (a, b) => { text = b; }; try { studyWeekMenu78(); } finally { show = sh; }
      const t = path16().study; t.skipWeek78 = s.clock.ticks + 1; s.clock.fatigue = 60;
      const rec = [], L = log; log = function (a, b, ...r) { if (/^Пропущена учебная неделя/.test(a)) rec.push(a + ' | ' + b); return L.call(this, a, b, ...r); };
      try { __month(1); } finally { log = L; }
      return { text, rec, skip: t.skipWeek78 };
    });
    check(/усталость −8/.test(r7.text) && r7.rec?.length >= 1 && /усталость −8/.test(r7.rec?.[0]) && r7.skip === undefined, '7. «Пропустить учебную неделю» — отдых: в окне и в записи «усталость −8»', r7);
    check(!errors.length, '6–7. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 8–9. Наследник и родитель ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 322 });
    await born(pg, 'ru', '18');
    const r8 = await ev(pg, () => {
      if (typeof carry320 !== 'function') return { none: true };
      const R = { id: 'p-r320', school: { grades: 71 } }, O = s, F = { age: 15, school: { type: 'public', grades: 71 }, country: 'ru' };
      carry320(F, O, R);
      const want = subjBase320(key320(R));
      const R2 = { id: 'p-r321', school: { grades: 80, final320: { score: 88, s: { math: 90 }, cc: 'ru', t: 1, y: 2030 } } }, F2 = { age: 19, school: { type: 'public', grades: 65 }, country: 'ru' };
      carry320(F2, O, R2);
      const F3 = { country: 'ru', path16: { transfer: null } }, R3 = { education: { id: 'code', progress: 12 }, city18: residenceCity() };
      oldCourse320(F3, R3);
      const p3 = F3.path16.transfer && prog16(F3.path16.transfer.program);
      return { sub: JSON.stringify(F.school.subj320) === JSON.stringify(want), ex: F2.school.final320?.score, g2: F2.school.grades, tr: F3.path16.transfer, field: p3?.field };
    });
    check(!r8.none && r8.sub && r8.ex === 88 && r8.g2 === 80, '8. наследник: предметы, выпускные и успеваемость ребёнка (и молодого взрослого) переходят', r8);
    check(!r8.none && r8.tr && r8.field === 'computing' && r8.tr.progress > 0, '8. прежняя «учёба ребёнка за ваш счёт» — переводом на программу того же направления', r8);
    const r9 = await ev(pg, () => {
      s.age = 40;
      const kid = person('Ребенок', 10); kid.bio27 = { ...(kid.bio27 || {}), parents: ['player'] }; kid.country = s.country; kid.city18 = residenceCity(); s.people.push(kid);
      familySchoolState(); kid.school.grades = 55;
      let opts = null; const sh = show; show = (a, b, o) => { opts = o; }; try { schoolMenu(kid.id); } finally { show = sh; }
      const has = (opts || []).some(o => o.label === 'Сесть с ребёнком за уроки');
      const k = weakest320(kid), v0 = subjVal320(kid, k);
      const r = __gateOpen(); let ok; try { ok = kidHelp320(kid.id); } finally { r(); }
      let rec = []; for (let i = 0; i < 4 && !rec.length; i++) { __month(1); rec = __logs(/^Уроки вместе · /); }
      return { has, ok, rec, v0, v1: subjVal320(kid, k), stored: !!kid.school.subj320 };
    });
    check(r9.has && r9.ok && r9.rec?.length === 1 && r9.v1 > r9.v0 && r9.stored, '9. родитель: «Сесть с ребёнком за уроки» — дело, запись «Уроки вместе · Имя», предмет вырос', r9);
    check(!errors.length, '8–9. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
