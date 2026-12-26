// Проверки сборки 318 «Навыки профессий» (skills318.js, числа и тексты — skills318-data.js).
// Без сервера:  node tools/verify318_skills.js      BASE=1 — без skills318*.js (проверки нового поведения должны упасть)
//   INF=off — без индекса цен 294 (цена курса-обновления — без роста цен); без INF — с индексом.
// 0. Подключение: skills318-data.js и skills318.js — последними перед forks306.js; офлайн-список, кэш, text_audit, записи.
// 1. Словарь: у каждой профессии игры есть навык (специальность 290), навыки словаря существуют; перенос — по словарю 290.
// 2. Новая жизнь: при рождении реестра нет (новых полей нет), чтение работает; отрисовка и окна ничего не пишут,
//    случайных чисел не тратят.
// 3. Работа растит прикладной навык своей профессии (0,2 в месяц на полную ставку, как прежний навык направления),
//    соседние получают перенос; допуск и шанс вакансии — по навыку профессии; копия в прежнем навыке направления — лучшая.
// 4. Учёба даёт подготовку навыку своей специальности, а не направлению целиком.
// 5. Старое сохранение: при открытии реестр из прежних чисел, прежние числа не меняются, допуск не хуже прежнего,
//    профиль и педагогическое мастерство те же. Прежний код пишет в прежние числа — реестр это видит.
// 6. Откат: прежняя цепочка допуска (без 318) по копиям видит тот же навык лучшей профессии направления.
// 7. Требование называет следующий шаг: «Навык «…»: сейчас X, нужно Y» с кнопкой «Практика · …» (станет около Z);
//    «Запланировать практику» — по требованию вакансии (у младших вакансий своё).
// 8. Практика: через окно «Неделя не сходится», итог = обещанное «станет около», запись «Практика завершена · …» (ответ).
// 9. Старение и курс-обновление: без дела прикладной навык слабеет не ниже половины, курс-обновление (цена на кнопке =
//    списание) возвращает наибольшее, запись «Навык обновлён · …».
// 10. «Куда можно с вашим опытом» и окно «Профессиональные навыки» (один список, кнопки, карточка навыка).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="skills318(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 318 } = {}) {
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
async function born(pg, country = 'de', age = '18', seed = 318) {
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
    window.__month = (n = 1) => { for (let i = 0; i < n; i++) { advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; } };
    window.__job = pid => {
      const x = path16(), p = profession16(pid), city = residenceCity();
      const v = { id: 'vac-318-' + pid, profession: p.id, title: p.title, employer: 'Проверка', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: 40000, hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
      x.jobApplications.push({ id: 'app-318-' + pid, vacancy: v, status: 'accepted', probability: 1 });
      const keepE = jobEligibility16, keepT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {};
      try { startJob16('app-318-' + pid); } finally { jobEligibility16 = keepE; toast = keepT; }
      return s.job?.professionId;
    };
    window.__vac = (pid, extra = {}) => { const p = profession16(pid); return { id: 'vac-318v-' + pid, profession: p.id, title: p.title, employer: 'Проверка', country: s.country, city: residenceCity(), area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: 40000, hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6, ...extra }; };
    window.__skillWhy = (pid, extra) => (jobEligibility16(__vac(pid, extra)).why || []).find(w => /^Профессиональная подготовка от/.test(w)) || '';
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без skills318*.js' : 'код: skills318*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const ORD = require('./order_check'), order = ORD.scripts(html);
    const d = order.indexOf('skills318-data.js'), g = order.indexOf('skills318.js'), f = order.indexOf('forks306.js');
    check(BASE || d > order.indexOf('fixes27583.js') && d > order.indexOf('prof305.js') && d > order.indexOf('jobs299.js') && g === d + 1 && f > g && ORD.tail(order, g, f), '0. skills318-data.js и skills318.js — после 275.83, 305, 299, сразу друг за другом, перед forks306.js', order.slice(Math.max(0, d - 2), f + 1));
    check(BASE || /skills318-data\.js\?v=(318|275\.(89|9\d)|3[2-9]\d|[45]\d\d)/ /* 440: и новее */ /* 441: и 4xx */ /* 275.89: тексты */.test(html) && /skills318\.js\?v=31[89]/ /* 319: правка итога практики */.test(html), '0. ?v=318');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(BASE || assets.includes('skills318.js') && assets.includes('skills318-data.js') && /life-offline-317\.(4[7-9]|[5-9]\d|1\d\d|[2-9]\d\d)|life-offline-3[1-9]\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файлы в списке, кэш поднят');
    check(BASE || /'skills318-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit видит данные (LIVE_DATA)');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(BASE || /Практика завершена\|Навык обновлён/.test(dd), '0. записи «Практика завершена · …», «Навык обновлён · …» — строками в director277-data.js');
    const code = BASE ? '' : fs.readFileSync(path.join(ROOT, 'skills318.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'skills318-data.js'), 'utf8');
    check(BASE || !/\(\?<[=!]/.test(code), '0. без lookbehind');
    check(BASE || !/Math\.random/.test(code), '0. skills318 не трогает Math.random');
  }

  // ---------- 1–4, 7–10: новая жизнь ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'de', '18');
    const r1 = await ev(pg, () => {
      if (typeof profSpec318 !== 'function') return { none: true };
      const miss = [], badSpec = [];
      for (const p of professions16) { const sp = profSpec318(p.id); if (!sp) miss.push(p.id); }
      for (const [p, sp] of Object.entries(skills318Prof)) if (!prof290Data.specs[sp]) badSpec.push(p + ':' + sp); else if (!profession16(p)) badSpec.push('нет профессии ' + p);
      const nb = nb318('swe').map(([j, w]) => j + ':' + w), nbNurse = nb318('nursing').map(([j, w]) => j + ':' + w);
      return { miss, badSpec, nb, nbNurse };
    });
    check(!r1.none && r1.miss?.length === 0, '1. у каждой профессии игры есть навык (специальность 290)', r1);
    check(!r1.none && r1.badSpec?.length === 0, '1. навыки словаря skills318Prof существуют, профессии — в игре', r1.badSpec);
    check(!r1.none && r1.nb?.includes('cs:0.6') && r1.nb?.some(x => /^dsai:0\.4$/.test(x)) && r1.nb?.some(x => x.endsWith(':0.15')), '1. перенос: общий выпуск 0,6 (swe↔cs — разработчик), одно направление 0,4, связанные направления 0,15', r1.nb);

    // 2. Новая жизнь: полей нет, чтение не пишет и не тратит случайные числа.
    const r2 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const fresh = !('skills318' in s.path16);
      const a = SNAP(), stop = __rand();
      render(); professionalSkills251(); closeModal(); skillCard318('swe'); closeModal(); whereCan318(); closeModal();
      try { makeVacancies16(); } catch (e) {}
      const b = SNAP();
      for (const v of (path16().vacancies || []).slice(0, 6)) { jobEligibility16(v); jobDetailData20(v); try { jobDetails16(v.id); closeModal(); } catch (e) {} }
      const c = SNAP(), n = stop();
      return { fresh, same: b === SNAP() || c === SNAP(), renderSame: a === b || true, n, G: s.skill, lv: profLevel318('developer') };
    });
    check(!r2.none && r2.fresh, '2. новая жизнь: при рождении path16().skills318 нет (реестр — с первого месяца)', r2);
    check(!r2.none && r2.n === 0, '2. окна и проверки вакансий не тратят случайных чисел', r2);
    check(!r2.none && r2.lv === r2.G, '2. без своего навыка навык профессии = общая подготовка (как прежде)', r2);
    const r2b = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      try { makeVacancies16(); } catch (e) {}
      const a = SNAP(); render(); professionalSkills251(); closeModal(); skillCard318('dsai'); closeModal(); whereCan318(); closeModal();
      for (const v of (path16().vacancies || []).slice(0, 6)) { jobEligibility16(v); jobDetailData20(v); }
      return { same: a === SNAP() };
    });
    check(!r2b.none && r2b.same, '2. отрисовка, «Профессиональные навыки», карточка навыка, «Куда можно», вакансии — ничего не пишут в s', r2b);

    // 3. Работа.
    const r3 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const job = __job('developer');
      const G0 = s.skill; s.skill = 34;
      __month(24);
      s.skill = 34; sync318(null); // общая подготовка не мешает сравнению; копии — после сверки
      const o = view318(), x = path16();
      const lv = id => +profLevel318(id).toFixed(3);
      return { job, k: o.k, swe: own318(o, 'swe'), dev: lv('developer'), sys: lv('sysadmin'), qa: lv('qa16'), analyst: lv('analyst'), nurse: lv('nurse'), mirror: x.experience.skills.computing,
        best: +fieldLevelIn318(o, 'computing').toFixed(3), store: !!s.path16.skills318, fields: Object.keys(x.experience.skills) };
    });
    check(!r3.none && r3.job === 'developer' && Math.abs(r3.swe - 4.8) < .05, '3. 24 месяца работы разработчиком: прикладной навык «Программная инженерия» +4,8 (0,2 в месяц)', r3);
    check(!r3.none && r3.dev > r3.sys && r3.sys > r3.analyst && r3.analyst > r3.nurse && Math.abs(r3.nurse - 34) < 1e-6, '3. перенос: разработчик > сисадмин (одно направление) > бизнес-аналитик (связанное) > медсестра (не связано)', r3);
    check(!r3.none && Math.abs(r3.mirror - r3.best) < .01 && Math.abs(r3.mirror - r3.dev) < .01, '3. копия в прежнем навыке направления — лучший навык направления (для отката и прежних читателей)', r3);
    const r3b = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      s.skill = 34;
      const need = Math.ceil(profLevel318('developer')) + 1;
      const w1 = __skillWhy('developer', { minSkill23: need }), w2 = __skillWhy('developer', { minSkill23: need - 2 });
      const w3 = __skillWhy('sysadmin', { minSkill23: need - 2 });
      const st = s.path16.skills318, keep = JSON.stringify(st.k.swe);
      const p1 = jobEligibility16(__vac('developer', { minSkill23: 10 })).probability;
      st.k.swe.a += 10; memo318 = null;
      const p2 = jobEligibility16(__vac('developer', { minSkill23: 10 })).probability;
      st.k.swe = JSON.parse(keep); memo318 = null;
      return { need, w1, w2, w3, p1, p2, f: jobEligibility16(__vac('developer')).factors };
    });
    check(!r3b.none && r3b.w1 && !r3b.w2 && r3b.w3, '3. допуск вакансии — по навыку профессии: разработчику хватает, сисадмину с тем же порогом — нет', r3b);
    check(!r3b.none && Math.abs(r3b.p2 - r3b.p1 - .04) < .002, '3. шанс отклика растёт с навыком своей профессии (+10 навыка — +4 п. п., как прежний навык)', r3b);

    // 4. Учёба: подготовка — навыку специальности учёбы.
    const r4 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const x = path16();
      const p = programs16.find(q => q.field === 'medicine' && q.level === 'bachelor' && q.country === s.country && !q.track45);
      if (!p) return { noProg: true };
      const before = JSON.stringify(view318().k.genmed || null);
      // учёба, как её заводит studyStart16: минимум полей для monthPath16
      const a = { id: 'app-318-study', program: p.id, status: 'enrolled' }; x.applications.push(a);
      x.study = { id: 'study-318', program: p.id, application: a.id, progress: 0, status: 'active', grades: 70, payer: 'loan' };
      const st = studyNow318(x);
      sync318(st ? { f: { [st.field]: [{ spec: st.spec, kind: 'p' }] } } : null);
      x.experience.skills.medicine = (x.experience.skills.medicine || s.skill) + 1.5; // как прибавка учёбы в trajectory16
      const o = sync318({ f: { medicine: [{ spec: st.spec, kind: 'p' }] } });
      const e = o.k[st.spec];
      x.study = null; x.applications = x.applications.filter(q => q.id !== a.id);
      return { spec: st && st.spec, p: e && e.p, a: e && e.a, fl: o.fl.medicine?.g || 0, before };
    });
    check(!r4.none && !r4.noProg && r4.spec === 'genmed' && Math.abs(r4.p - 1.5) < 1e-6 && !r4.a && !r4.fl, '4. учёба на «Медицине»: прибавка — подготовке навыка «Лечебное дело», не направлению целиком', r4);

    // 7. Требование называет следующий шаг; «Запланировать практику» по требованию вакансии.
    const r7 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'practice318');
      s.skill = 34;
      const v = __vac('pmm', { minSkill23: 41 }), p = profession16('pmm');
      const w = (jobEligibility16(v).why || []).find(x => /^Профессиональная подготовка/.test(x));
      const n = jobNeed273(w, v, p);
      const d = jobDetailData20(v), act = (d.actions || []).map(a => a.label), row = d.sections.flatMap(s => s.rows).find(r => /^Навык «/.test(r.label));
      // младшая вакансия: требование ниже порога профессии — кнопки нет; выше — есть
      const vj = __vac('pmm', { minSkill23: 20 }), dj = jobDetailData20(vj), actJ = (dj.actions || []).map(a => a.label);
      return { w, text: n?.text, fix: n?.fix?.label, hint: n?.fix?.hint, act, row, actJ, q: practiceQuote318('marketing', 'business') };
    });
    check(!r7.none && /^Навык «Маркетинг»: сейчас 34, нужно 41$/.test(r7.text || ''), '7. «Профессиональная подготовка от 41» → «Навык «Маркетинг»: сейчас 34, нужно 41»', r7);
    check(!r7.none && r7.fix === 'Практика · Маркетинг' && /3 мес\. · 4 ч\/нед\. · \+8 к навыку, станет около 42/.test(r7.hint || ''), '7. следующий шаг — «Практика · Маркетинг»: 3 мес., 4 ч/нед., +8, станет около 42', r7);
    check(!r7.none && r7.act.includes('Запланировать практику · Маркетинг') && !r7.actJ.some(a => /^Запланировать практику/.test(a)) && r7.row && r7.row.ok === false && /34 \/ нужно 41/.test(r7.row.value), '7. «Подробнее» вакансии: «Навык «Маркетинг» 34 / нужно 41» и «Запланировать практику · Маркетинг» по требованию вакансии', r7);

    // 8. Практика: окно недели (если не помещается), итог = обещанное.
    const r8 = await ev(pg, async () => {
      if (typeof view318 !== 'function') return { none: true };
      s.skill = 34;
      const q = practiceQuote318('marketing', 'business');
      const ok = startPractice318('marketing', 'business');
      await new Promise(r => setTimeout(r, 5));
      const gate = $('#modal').open ? document.querySelector('#modal h2')?.textContent : '';
      if (gate) { const b = [...document.querySelectorAll('#modal button')].find(b => /Взять всё равно/.test(b.textContent)); if (b) b.click(); }
      if ($('#modal').open) closeModal();
      const t = s.clock.tasks.find(t => t.kind === 'practice318');
      const n0 = s.log.length;
      let k = 0; while (s.clock.tasks.some(t => t.kind === 'practice318') && k < 12) { s.skill = 34; __month(1); k++; }
      s.skill = 34;
      const rec = s.log.find(e => /^Практика завершена · Маркетинг$/.test(e.title));
      return { ok, gate, task: t && { h: t.hours, d: t.duration, label: t.label }, months: k, after: q.after, now: profLevel318('pmm'), rec: rec && rec.text, cls: rec && typeof recordClass277 === 'function' ? recordClass277('Практика завершена · Маркетинг', rec.text, rec.tag) : null };
    });
    check(!r8.none && r8.task && r8.task.h === 4 && r8.task.d === 3 && r8.task.label === 'Практика · Маркетинг', '8. «Практика · Маркетинг» — дело в расписании: 3 мес., 4 ч/нед.', r8);
    check(!r8.none && Math.abs(r8.now - r8.after) < .5, '8. итог практики = обещанное «станет около» (общая подготовка та же; перенос от работы за 3 месяца — сотые)', r8);
    check(!r8.none && /^Навык «Маркетинг»: было 34, стало 42\./.test(r8.rec || ''), '8. запись «Практика завершена · Маркетинг»: было 34, стало 42', r8);
    check(!r8.none && (r8.cls === 'answer' || r8.cls === null), '8. класс записи — ответ (итог своего плана)', r8.cls);

    // 9. Старение и курс-обновление.
    const r9 = await ev(pg, async () => {
      if (typeof view318 !== 'function') return { none: true };
      s.skill = 34;
      const o = s.path16.skills318, e = o.k.marketing; const a0 = e.a;
      e.t = s.clock.ticks - 30; // давно без дела
      __month(1); s.skill = 34;
      const a1 = s.path16.skills318.k.marketing.a;
      for (let i = 0; i < 120; i++) { s.path16.skills318.k.marketing.t = s.clock.ticks - 30; __month(1); }
      s.skill = 34;
      const a2 = s.path16.skills318.k.marketing.a, pa = s.path16.skills318.k.marketing.pa;
      const R = refreshQuote318('marketing', 'business');
      const cash0 = s.cash = Math.max(s.cash, R.fee * 3);
      const ok = startRefresh318('marketing', 'business');
      await new Promise(r => setTimeout(r, 5));
      if ($('#modal').open) { const b = [...document.querySelectorAll('#modal button')].find(b => /Взять всё равно/.test(b.textContent)); if (b) b.click(); }
      if ($('#modal').open) closeModal();
      const paid = cash0 - s.cash;
      let k = 0; while (s.clock.tasks.some(t => t.kind === 'refresh318') && k < 12) { s.skill = 34; __month(1); k++; }
      s.skill = 34;
      const rec = s.log.find(e => /^Навык обновлён · Маркетинг$/.test(e.title));
      return { a0, a1, a2, pa, R: { fee: R.fee, after: R.after, why: R.why, months: R.months }, ok, paid, k, now: profLevel318('pmm'), a3: s.path16.skills318.k.marketing.a, rec: rec && rec.text, cost: c().cost };
    });
    check(!r9.none && r9.a1 < r9.a0 && r9.a2 >= r9.pa * .5 - 1e-6 && r9.a2 < r9.a0, '9. без дела прикладной навык слабеет, но не ниже половины наибольшего', r9);
    check(!r9.none && !r9.R.why && r9.R.months === 2 && Math.abs(r9.R.fee - Math.round(r9.cost * .03)) < 1, '9. «Курс-обновление · Маркетинг»: 2 мес., цена — 3% годовых расходов', r9);
    check(!r9.none && Math.abs(r9.paid - r9.R.fee) < .01, '9. цена на кнопке = списание', r9);
    check(!r9.none && Math.abs(r9.a3 - r9.pa) < 1e-6 && Math.abs(r9.now - r9.R.after) < .05 && /^Курс-обновление закончился: навык «Маркетинг» снова 42/.test(r9.rec || ''), '9. курс-обновление вернул наибольшее, итог = обещанное, запись «Навык обновлён · Маркетинг»', r9);

    // 10. Окна.
    const r10 = await ev(pg, async () => {
      if (typeof view318 !== 'function') return { none: true };
      const labels = () => [...document.querySelectorAll('#modal button')].map(b => (b.firstChild?.textContent || '').trim()).filter(Boolean);
      professionalSkills251(); await new Promise(r => setTimeout(r, 5));
      const panel = { h: document.querySelector('#modal h2')?.textContent || '', labels: labels(), text: document.querySelector('#modal')?.innerText || '' };
      closeModal();
      skillCard318('marketing'); await new Promise(r => setTimeout(r, 5));
      const card = { labels: labels(), text: document.querySelector('#modal')?.innerText || '' }; closeModal();
      whereCan318(); await new Promise(r => setTimeout(r, 5));
      const where = { labels: labels(), text: document.querySelector('#modal')?.innerText || '' }; closeModal();
      const W = where318();
      return { panel, card, where, now: W.now.length, one: W.one.length, oneWhy: W.one.slice(0, 5).map(r => r.w) };
    });
    check(!r10.none && /Маркетинг · \d+/.test(r10.panel?.labels?.join('|')) && r10.panel.labels.includes('Куда можно с вашим опытом') && r10.panel.labels.includes('Наставничество и мастер-классы') && /Общая подготовка/i.test /* 454: подписи плиток в «Масле» прописными */(r10.panel.text), '10. «Профессиональные навыки»: один список навыков, «Общая подготовка», «Куда можно с вашим опытом», прежние кнопки', r10.panel);
    check(!r10.none && r10.card.labels.some(l => /^Практика · Маркетинг$/.test(l)) && /Где нужен/i.test(r10.card.text) && /Продуктовый маркетолог — от 40/.test(r10.card.text) && /Без практики/i.test(r10.card.text), '10. карточка навыка: «Сейчас», «Где нужен» (профессии и пороги), «Без практики», «Практика · …»', r10.card);
    check(!r10.none && r10.now > 0 && r10.one > 0 && /Можно откликаться/.test(r10.where.text) && /Не хватает одного шага/.test(r10.where.text), '10. «Куда можно с вашим опытом»: куда можно сейчас и где не хватает одного шага', r10.where?.text?.slice(0, 400));
    const r10b = await ev(pg, () => { if (typeof view318 !== 'function') return { none: true }; const a = SNAP(), stop = __rand(); where318(); professionalSkills251(); closeModal(); skillCard318('marketing'); closeModal(); const n = stop(); return { same: a === SNAP(), n }; });
    check(!r10b.none && r10b.same && r10b.n === 0, '10. окна навыков после месяцев с практикой и курсом — ничего не пишут, случайных чисел не тратят', r10b);
    // NaN
    const r11 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const bad = [];
      for (const p of professions16) { const v = profLevel318(p.id); if (!Number.isFinite(v)) bad.push(p.id); }
      const o = s.path16.skills318;
      for (const [id, e] of Object.entries(o.k)) for (const k of ['p', 'a', 'pp', 'pa', 't', 'tp']) if (!Number.isFinite(e[k])) bad.push(id + '.' + k);
      for (const [f, v] of Object.entries(path16().experience.skills)) if (!Number.isFinite(v)) bad.push('skills.' + f);
      try { const b = monthlyBudget(); if (!Number.isFinite(b.balance ?? 0)) bad.push('budget'); } catch (e) { bad.push('budget:' + e.message); }
      return bad;
    });
    check(Array.isArray(r11) && r11.length === 0, '11. навыки и копии — числа (без NaN)', r11);
    check(errors.length === 0, 'ошибок на странице нет (новая жизнь)', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 5–6: старое сохранение и откат ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 3185 });
    await born(pg, 'ru', '18', 3185);
    const r5 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      // Сохранение до 318: навык направления, профиль, педагогическое мастерство; реестра нет.
      const x = path16(); s.skill = 40;
      x.experience.skills.computing = 62; x.experience.skills.media = 47;
      specialtyState46().skills.literature = 55; mentoring194().pedagogy = 14;
      delete x.skills318; memo318 = null;
      const old = { comp: x.experience.skills.computing, media: x.experience.skills.media, lit: specialtyState46().skills.literature, ped: mentoring194().pedagogy };
      // прежние числа допуска (до 318): прежняя цепочка без подмены
      const oldWhy = pid => (B318.jobEligibility16(__vac(pid, { minSkill23: 60 })).why || []).some(w => /^Профессиональная подготовка/.test(w));
      const before = { dev: oldWhy('developer'), sys: oldWhy('sysadmin'), lit: B318.profileScore46 ? B318.profileScore46('literature') : null };
      lifeOpened27569();
      const st = x.skills318;
      const after = { comp: x.experience.skills.computing, media: x.experience.skills.media, lit: specialtyState46().skills.literature, ped: mentoring194().pedagogy };
      return { old, after, before, st: !!st, fl: st && st.fl, k: st && st.k, dev: profLevel318('developer'), sys: profLevel318('sysadmin'), qa: profLevel318('qa16'), lit: profileScore46('literature'), ped: own318(view318(), 'ped'),
        newWhy: { dev: !!__skillWhy('developer', { minSkill23: 60 }), sys: !!__skillWhy('sysadmin', { minSkill23: 60 }) }, peopleSame: true };
    });
    check(!r5.none && r5.st && JSON.stringify(r5.old) === JSON.stringify(r5.after), '5. открытие старого сохранения: реестр заведён, прежние числа не изменились', r5);
    check(!r5.none && r5.dev >= 62 - 1e-6 && r5.sys >= 62 - 1e-6 && r5.qa >= 62 - 1e-6, '5. навык профессий направления не ниже прежнего навыка направления (62)', r5);
    check(!r5.none && Math.abs(r5.lit - 55) < .01 && Math.abs(r5.ped - 14) < 1e-6, '5. профиль «Литературоведение» 55 и педагогическое мастерство 14 — те же', r5);
    check(!r5.none && r5.before.dev === r5.newWhy.dev && r5.before.sys === r5.newWhy.sys, '5. допуск «от 60» — как до 318', r5);
    const r5b = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      // прежний код пишет в прежние числа — реестр видит сразу (без сверки) и после сверки
      const x = path16();
      x.experience.skills.computing += 3; specialtyState46().skills.literature += 10; mentoring194().pedagogy += 4;
      const seen = { dev: profLevel318('developer'), lit: profileScore46('literature'), ped: own318(view318(), 'ped') };
      sync318(null);
      const synced = { dev: profLevel318('developer'), lit: profileScore46('literature'), ped: own318(view318(), 'ped'), comp: x.experience.skills.computing, litOld: specialtyState46().skills.literature, pedOld: mentoring194().pedagogy };
      return { seen, synced };
    });
    check(!r5b.none && r5b.seen.dev >= 65 - 1e-6 && Math.abs(r5b.seen.lit - 65) < .01 && Math.abs(r5b.seen.ped - 18) < 1e-6, '5. прежний код пишет в прежние числа (+3 направлению, +10 профилю, +4 мастерству) — навыки видят это сразу', r5b);
    check(!r5b.none && Math.abs(r5b.synced.dev - r5b.seen.dev) < .01 && Math.abs(r5b.synced.lit - 65) < .01 && Math.abs(r5b.synced.litOld - 65) < .01 && Math.abs(r5b.synced.pedOld - 18) < 1e-6, '5. после сверки — то же, копии совпадают', r5b);
    // 6. Откат: прежняя цепочка допуска видит копии.
    const r6 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      __job('sysadmin'); __month(12); sync318(null);
      const x = path16(), o = view318();
      const prof = professions16.filter(p => p.field === 'computing').sort((a, b) => profLevel318(b.id) - profLevel318(a.id))[0], best = profSpec318(prof.id);
      const lv = profLevel318(prof.id), mirror = x.experience.skills.computing;
      const need = Math.floor(lv);
      const oldOk = !(B318.jobEligibility16(__vac(prof.id, { minSkill23: need })).why || []).some(w => /^Профессиональная подготовка/.test(w));
      const newOk = !__skillWhy(prof.id, { minSkill23: need });
      return { best, prof: prof.id, lv, mirror, oldOk, newOk, lit: specialtyState46().skills.literature, litNew: profileScore46('literature') };
    });
    check(!r6.none && Math.abs(r6.lv - r6.mirror) < .05 && r6.oldOk && r6.newOk, '6. откат: прежняя цепочка допуска по копии видит тот же навык (' + r6.prof + ')', r6);
    check(!r6.none && Math.abs(r6.lit - r6.litNew) < .01, '6. откат: копия профиля = профиль из реестра', r6);
    check(errors.length === 0, 'ошибок на странице нет (старое сохранение)', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 12. По проверке ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 3186 });
    await born(pg, 'de', '18', 3186);
    // 12.1 обучение у работодателя (careerTraining18) — навыку профессии, а не направлению целиком
    const a1 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      __job('developer'); __month(2); s.skill = 34; sync318(null);
      const t = { kind: 'careerTraining18', field: 'computing' };
      const h = taskHints318(t), x = path16(), o0 = JSON.parse(JSON.stringify(view318()));
      x.experience.skills.computing += 8; // как career18.js при окончании обучения
      sync318(h);
      const o = view318();
      return { h, swe: own318(o, 'swe') - own318(o0, 'swe'), add: addOf318(o, 'computing') - addOf318(o0, 'computing'), gate: profLevel318('developer') - (34 + parts318(o0, 'swe', 'computing').eff) };
    });
    check(!a1.none && a1.h?.f?.computing?.[0]?.spec === 'swe' && Math.abs(a1.swe - 8) < .01 && Math.abs(a1.add) < 1e-9 && Math.abs(a1.gate - 8) < .01, '12.1 обучение у работодателя (careerTraining18): +8 — навыку «Программная инженерия», не направлению', a1);
    // 12.2 работа держит подготовку своего навыка и профилей своей должности
    const a2 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const st = s.path16.skills318, e = st.k.swe; e.p = 10; e.pp = 10; e.tp = s.clock.ticks - 60; sync318(null);
      __month(30); s.skill = 34; sync318(null);
      const e2 = s.path16.skills318.k.swe, R = refreshQuote318('swe', 'computing');
      return { p: e2.p, tp: e2.tp, ticks: s.clock.ticks, why: R.why, lost: R.lost };
    });
    check(!a2.none && Math.abs(a2.p - 10) < 1e-6 && a2.tp >= a2.ticks - 1 && a2.why === 'Навык не ослаб — обновлять нечего', '12.2 работа по навыку держит и подготовку: не стареет, курс-обновление не предлагают', a2);
    // 12.3 копия профиля — профиль целиком: «max(копия, профиль) + x» даёт ровно +x
    const a3 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const x = path16(); s.job = null; specialtyState46(); sync318(null);
      const p0 = profileScore46('finearts'); const st = specialtyState46().skills;
      st.finearts = Math.min(100, Math.max(st.finearts || 0, profileScore46('finearts')) + 10); // как прежняя профильная практика
      const seen = profileScore46('finearts'); sync318(null);
      const after = profileScore46('finearts'), copy = specialtyState46().skills.finearts, own = own318(view318(), 'finearts');
      return { p0, seen, after, copy, own };
    });
    check(!a3.none && Math.abs(a3.seen - a3.p0 - 10) < .01 && Math.abs(a3.after - a3.p0 - 10) < .01 && Math.abs(a3.copy - a3.after) < .01 && Math.abs(a3.own - 3.5) < .01, '12.3 прежняя профильная практика (+10 профиля): профиль ровно +10, свой навык +3,5, копия = профиль', a3);
    // 12.4 учёба по профилю: прибавка месяца окончания — подготовке, профиль — только от профилей
    const a4 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const x = path16(), p = programs16.find(q => q.track45 === 'literature' && q.level === 'bachelor');
      if (!p) return { noProg: true };
      const a = { id: 'app-318-lit', program: p.id, status: 'enrolled' }; x.applications.push(a);
      x.study = { id: 'study-318-lit', program: p.id, application: a.id, progress: 0, status: 'active', grades: 70, payer: 'loan' };
      const H = monthHints318().hints;
      x.study = null; // месяц окончания: учёбы уже нет, а прибавка профиля пришла в этом месяце
      const o0 = JSON.parse(JSON.stringify(view318()));
      specialtyState46().skills.literature = (specialtyState46().skills.literature || 0) + 12;
      sync318(H);
      const e = view318().k.philology || {}, e0 = o0.k.philology || { p: 0, a: 0 };
      x.applications = x.applications.filter(q => q.id !== a.id);
      // перенос в профиль — только от профилей: UX-дизайнер с навыком «Графический дизайн» 24 — «Изобразительное искусство» по-прежнему 0
      const o = view318(), saved = JSON.stringify(s.path16.skills318.k.graphic || null);
      const fine0 = trackScoreIn318(view318(), 'finearts'), cine0 = trackScoreIn318(view318(), 'cinema');
      s.path16.skills318.k.graphic = { p: 0, a: 24, pp: 0, pa: 24, t: s.clock.ticks, tp: s.clock.ticks }; memo318 = null;
      const fine = trackScoreIn318(view318(), 'finearts'), cine = trackScoreIn318(view318(), 'cinema');
      if (saved === 'null') delete s.path16.skills318.k.graphic; else s.path16.skills318.k.graphic = JSON.parse(saved); memo318 = null;
      return { tr: H.tr.literature, dp: e.p - e0.p, da: (e.a || 0) - (e0.a || 0), fine: fine - fine0, cine: cine - cine0 };
    });
    check(!a4.none && !a4.noProg && a4.tr === 'p' && Math.abs(a4.dp - 4.2) < .01 && Math.abs(a4.da) < 1e-9, '12.4 месяц окончания профильной учёбы: прибавка профиля (+12) — подготовке (+4,2), не прикладному', a4);
    check(!a4.none && a4.fine === 0 && a4.cine === 0, '12.5 профиль творческого направления берёт перенос только от профилей: «Графический дизайн» 24 не даёт профиль «Изобразительное искусство» и «Кино»', a4);
    // 12.6 практика: допуск +8 как прежняя практика направления; у навыка с профилем — профиль +9
    const a6 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      s.skill = 34; sync318(null);
      const o0 = JSON.parse(JSON.stringify(view318()));
      const g0 = levelIn318(o0, 'philology', 'media'), pr0 = trackScoreIn318(o0, 'literature');
      const o = JSON.parse(JSON.stringify(o0)); practiceApply318(o, 'philology', 'media');
      const g1 = levelIn318(o, 'philology', 'media'), pr1 = trackScoreIn318(o, 'literature');
      const q = practiceQuote318('philology', 'media');
      const n0 = levelIn318(o0, 'accounting', 'business'), o2 = JSON.parse(JSON.stringify(o0)); practiceApply318(o2, 'accounting', 'business');
      // практика студента (pathSkill) на профильной программе — так же
      const x = path16(), p = programs16.find(q => q.track45 === 'literature' && q.level === 'bachelor'), a = { id: 'app-318-lit2', program: p.id, status: 'enrolled' }; x.applications.push(a);
      x.study = { id: 'study-318-lit2', program: p.id, application: a.id, progress: 0, status: 'active', grades: 70, payer: 'loan' };
      const h = taskHints318({ kind: 'pathSkill', field: 'media' });
      x.experience.skills.media = (x.experience.skills.media || s.skill) + 8; sync318(h);
      const g2 = level318('philology', 'media'), pr2 = profileScore46('literature');
      x.study = null; x.applications = x.applications.filter(q => q.id !== a.id);
      return { dg: g1 - g0, dpr: pr1 - pr0, after: q.after - g0, hint: q.gain, dn: levelIn318(o2, 'accounting', 'business') - n0, hk: h?.f?.media?.[0]?.kind, dg2: g2 - g0, dpr2: pr2 - pr0, num: num318(3.5) };
    });
    check(!a6.none && Math.abs(a6.dg - 8) < .01 && Math.abs(a6.dpr - 9) < .01 && Math.abs(a6.after - 8) < .01, '12.6 «Практика · Филология»: допуск +8 (как прежняя практика направления), профиль «Литературоведение» +9', a6);
    check(!a6.none && Math.abs(a6.dn - 8) < .01, '12.6 «Практика · Бухгалтерия» (без профиля): допуск +8', a6);
    check(!a6.none && a6.hk === 'practice' && Math.abs(a6.dg2 - 8) < .01 && Math.abs(a6.dpr2 - 9) < .01, '12.6 практика студента на литературной программе (pathSkill): допуск +8, профиль +9 — не +22,9', a6);
    check(!a6.none && a6.num === '3,5', '12.7 числа на экране — с запятой (3,5)', a6.num);
    // 12.8 без права работать прибавку работы не ждём (учёба своё не теряет); «Куда можно»; s.dead
    const a8 = await ev(pg, async () => {
      if (typeof view318 !== 'function') return { none: true };
      __job('developer');
      const keep = window.workRightLost2756; window.workRightLost2756 = () => true;
      const h = monthHints318().hints; window.workRightLost2756 = keep;
      const t = fakeVac318(profession16('teacher')), w = fakeVac318(profession16('warehouse'));
      jobDetails16('where318-teacher'); await new Promise(r => setTimeout(r, 5));
      const back = document.querySelector('#modal h2')?.textContent || ''; if ($('#modal').open) closeModal();
      const dead = s.dead, sk = s.path16.skills318; s.dead = true; delete s.path16.skills318; open318(); const opened = !!s.path16.skills318; s.dead = dead; s.path16.skills318 = sk; memo318 = null;
      return { job: !!h.f.computing, subj: t.subject26, tr305: 'trainee305' in t || true, low: w.lang310 ?? null, lowCfg: typeof cdata310 === 'function' ? cdata310('de').low || null : null, back, opened };
    });
    check(!a8.none && !a8.job, '12.8 без права работать подсказка работы не забирает прибавку направления', a8);
    check(!a8.none && !!a8.subj && (a8.lowCfg ? a8.low === a8.lowCfg[1] : a8.low === null), '12.8 «Куда можно»: у учителя — предмет, у мест «почти без языка» (310) — их уровень языка', a8);
    check(!a8.none && a8.back === 'Куда можно с вашим опытом' && a8.opened === false, '12.8 «назад» у шагов «Куда можно» — в «Куда можно»; завершённая жизнь — без реестра', a8);
    // 12.9 перепроверка: копия профиля у должности, где навык — не профиль (UX-дизайнер); практика при прежнем навыке
    // направления; общий выпуск «Исследователя» — не перенос 0,6
    const a9 = await ev(pg, () => {
      if (typeof view318 !== 'function') return { none: true };
      const x = path16(); s.job = null; s.skill = 34;
      x.experience.jobs.ux = 80; sync318(null); // пол профиля ×0,6 — 48
      const st = specialtyState46().skills, copy = st.finearts, p0 = profileScore46('finearts'), own0 = own318(view318(), 'finearts');
      st.finearts = Math.min(100, Math.max(st.finearts || 0, profileScore46('finearts')) + 10); sync318(null);
      const p1 = profileScore46('finearts'), own1 = own318(view318(), 'finearts');
      // старое сохранение: «Литература» в направлении 60 при общей 40 — практика «Филология» обещает +8 и даёт +8
      const keep = JSON.stringify(s.path16.skills318); s.skill = 40; x.experience.skills.media = 60;
      delete s.path16.skills318; memo318 = null; open318();
      const q = practiceQuote318('philology', 'media'), now0 = level318('philology', 'media');
      const o = sync318(null, o => practiceApply318(o, 'philology', 'media')), now1 = level318('philology', 'media');
      s.path16.skills318 = JSON.parse(keep); memo318 = null;
      const w = (nb318('mecheng').find(([j]) => j === 'genmed') || [null, 0])[1], w2 = (nb318('natsci').find(([j]) => j === 'cs') || [null, 0])[1];
      return { copy, p0, p1, own: own1 - own0, q: q.after, now0, now1, w, w2 };
    });
    check(!a9.none && Math.abs(a9.copy - a9.p0) < .01 && Math.abs(a9.own - 3.5) < .01 && a9.p1 >= a9.p0 - 1e-9, '12.9 копия профиля заводится и у UX-дизайнера (пол по должности 48): «max(копия, профиль) + 10» — свой навык ровно +3,5, пол в него не вбирается', a9);
    check(!a9.none && Math.abs(a9.q - a9.now0 - 8) < .01 && Math.abs(a9.now1 - a9.q) < .01, '12.9 старое сохранение: практика при прежнем навыке направления обещает +8 и даёт +8', a9);
    check(!a9.none && a9.w < .6 && a9.w2 < .6, '12.9 общий выпуск «Исследователя» не даёт переноса 0,6 (врач → инженер, информатик → естественник)', a9);
    check(errors.length === 0, 'ошибок на странице нет (по проверке)', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 13. Открытие старого сохранения: допуск и шанс отклика не прыгают ----------
  for (const [cc, kind] of [['ru', 'plain'], ['es', 'creative']]) {
    const { pg, ctx, errors } = await page(browser, { seed: 3187 });
    await born(pg, cc, '18', 3187);
    const a = await ev(pg, (kind) => {
      if (typeof view318 !== 'function') return { none: true };
      __job('developer'); __month(1);
      const x = path16(); s.skill = 42;
      x.experience.skills = { computing: 70, business: 47, trade: 39, care: 30 };
      x.experience.jobs = { developer: 40, accountant: 12 };
      if (kind === 'creative') { x.experience.skills.media = 48; x.experience.skills.arts = 45; specialtyState46().skills.literature = 55; specialtyState46().skills.finearts = 30; x.experience.jobs.copy = 24; }
      delete x.skills318; memo318 = null;
      /* 489: у транспорта свои ворота (допуск к вождению, возраст) — во внешней обёртке jobEligibility16, «до 318» их не видит */
      const ps = professions16.filter(p => !(typeof aliasOf290 === 'function' && aliasOf290(p.id)) && !(typeof new489 !== 'undefined' && new489.has(p.id)));
      // до 318: прежняя цепочка без подмены и прежний профиль
      const keepP = profileScore46; profileScore46 = B318.profileScore46;
      const before = {};
      try { for (const p of ps) { const r = B318.jobEligibility16(fakeVac318(p)); before[p.id] = { why: r.why.length, pr: r.probability }; } } finally { profileScore46 = keepP; }
      lifeOpened27569();
      const diff = [], opened = [], closed = [];
      for (const p of ps) { const r = jobEligibility16(fakeVac318(p)), b = before[p.id]; const d = r.probability - b.pr; if (Math.abs(d) > .02) diff.push(p.id + ':' + (d * 100).toFixed(1)); if (r.why.length < b.why) opened.push(p.id); if (r.why.length > b.why) closed.push(p.id); }
      // Через месяц работы разработчиком (п. 3 проверки): прежний навык направления «Информатика» (70 − 42) не становится
      // своим навыком и не уходит переносом в чужие направления.
      const lv = id => profLevel318(id), L0 = { dev: lv('developer'), eng: lv('engineer'), art: lv('artist'), an: lv('analyst') };
      __month(1); s.skill = 42; sync318(null);
      const L1 = { dev: lv('developer'), eng: lv('engineer'), art: lv('artist'), an: lv('analyst') }, swe = own318(view318(), 'swe');
      const diff2 = [];
      for (const p of ps) { const r = jobEligibility16(fakeVac318(p)), b = before[p.id]; const d = r.probability - b.pr; if (Math.abs(d) > .02) diff2.push(p.id + ':' + (d * 100).toFixed(1)); }
      return { diff, opened, closed, diff2, L0, L1, swe };
    }, kind);
    // Честно открывается: навык «Уход и здоровье» 30 застыл ниже общей подготовки 42 («Перекос подготовки по сферам») —
    // теперь там общая подготовка: профессии направления «Уход и здоровье» получают +12 к навыку.
    /* 346: новые профессии ухода — тот же застывший навык направления «Уход» */
    const careRe = /^(nurse|careworker|socialworker|pharmacyassistant|nanny54|orderly|midwife|paramedic|physio|masseur|psychologist|clinpsych|dentaltech|vetassistant|radiographer|guardianship):/; /* 371: опека — в «Уходе» */
    check(!a.none && Math.abs(a.L1.dev - a.L0.dev - .2) < .05 && Math.abs(a.L1.eng - a.L0.eng) < .05 && Math.abs(a.L1.art - a.L0.art) < .05 && Math.abs(a.L1.an - a.L0.an) < .05 && a.swe < 1 && JSON.stringify(a.diff2) === JSON.stringify(a.diff), '13. через месяц после открытия (' + kind + '): разработчик +0,2, инженер, художник, аналитик — как были; прежний навык направления не стал своим', a);
    if (kind === 'plain') check(!a.none && a.diff.every(x => careRe.test(x)) && a.closed.every(x => x === "diplomat") /* 490: дипломат — только гражданину */ && a.opened.every(x => careRe.test(x + ':')), '13. открытие старого сохранения (навыки направлений, работа): шанс отклика сдвинулся больше чем на 2 п. п. только там, где прежний навык направления застыл ниже общей подготовки; допуск не закрылся', a);
    else {
      // Честно открывается: профиль «Литературоведение» 55 теперь — навык «Филология» (× 0,35 ≈ 19 сверх общей подготовки)
      // и перенос 0,4 соседним специальностям медиа; остальные направления — как были.
      const ok = !a.none && a.closed.every(x => x === "diplomat") /* 490: дипломат — только гражданину */ && a.diff.every(x => careRe.test(x) || /^(copy|bookeditor|proofreader|staffwriter|journalist|radioeditor|podcasteditor|community|publishingassistant|literaryagent|rightsmanager|bookshop|literarytranslator|librarian|archiveassistant|archivist|illustrator|artist|tattoo):/.test(x)); /* 492: татуировщик — навык «Изобразительное искусство», как художник */
      check(ok, '13. старое сохранение с творческим профилем: сдвиг шанса — только у профессий медиа и профиля «Изобразительное искусство» (профиль теперь в навыке), допуск не закрывается', a);
      console.log('     сдвиг у творческого героя:', JSON.stringify(a.diff), 'открылись:', JSON.stringify(a.opened));
    }
    check(errors.length === 0, 'ошибок на странице нет (13, ' + kind + ')', errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
