// Проверки сборки 319 «Педагогика и практика» (pedagogy319.js, числа и тексты — pedagogy319-data.js).
// Без сервера:  node tools/verify319_pedagogy.js      BASE=1 — без pedagogy319*.js (проверки нового поведения должны упасть)
//   INF=off — без индекса цен 294; без INF — с индексом.
// 0. Подключение: после skills318*.js, перед forks306.js; ?v, офлайн, кэш, text_audit, записи; таблица декрета — 25 стран.
// 1. Новая жизнь: состояния 319 при рождении нет; окна и отрисовка ничего не пишут и не тратят случайных чисел.
// 2. Учитель литературы 24 месяца: педагогическое мастерство растёт (≈ 20), копия — целая и равна реестру; профиль
//    «Литературоведение и редактура» растёт от работы учителем литературы; стаж предмета — 24 мес.
// 3. Стаж учителя: на половине ставки — половина; в декрете — по правилам страны (Россия — весь, Германия — 3 мес.).
// 4. «Литература» — один навык: диплом переподготовки по литературе даёт профиль не ниже 35, бакалавриат — 55; учёба по
//    предмету «Литература» растит профиль; ученик без портфолио — при мастерстве от 25 и навыке направления от 55.
// 5. Старое сохранение: учитель с 10 годами стажа — мастерство не ниже того, что дала бы прошлая работа (один раз).
// 6. Практика вне учёбы: «Практика · направление» и профильная практика — через «Неделя не сходится» (без свободных часов
//    дела нет, пока не нажать «Взять всё равно»); практика направления заканчивается записью «Практика завершена · …».
// 7. Педагогика как профиль: карточка «Педагогика» из «Профессиональных навыков»; «Практика в школе» — +6 и запись;
//    «Репетиторство» — гонорар на кнопке = деньги в конце, запись «Репетиторство · …» (ответ); без права работать — серая.
// 8. Вакансии учителя: квалифицированный учитель видит вакансию по своему предмету почти каждый квартал (BASE — реже).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="pedagogy319(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 319 } = {}) {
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
async function born(pg, country = 'ru', age = '18', seed = 319) {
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
    window.__dip = (subject, level = 'bachelor', field = 'education') => { const x = path16(); const d = { id: 'd319-' + subject + '-' + level + '-' + x.diplomas.length, field, level, subject26: subject, title: level + ' · ' + subject, country: s.country, university: 'Проверка' }; x.diplomas.push(d); return d.id; };
    window.__teach = (subject = 'literature', hours = 40) => {
      const x = path16(), city = residenceCity();
      const v = { id: 'vac-319-' + subject + '-' + x.jobApplications.length, profession: 'teacher', subject26: subject, title: teachingSubjects26[subject].title, employer: 'Проверка', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: 40000, hours28: hours, fullHours28: 40, fraction28: hours / 40, expires: s.clock.ticks + 6 };
      const id = 'app-319-' + x.jobApplications.length;
      x.jobApplications.push({ id, vacancy: v, status: 'accepted', probability: 1 });
      const kE = jobEligibility16, kT = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {};
      const kG = typeof gate276 === 'function' ? gate276 : null; if (kG) gate276 = () => true;
      try { startJob16(id); } finally { jobEligibility16 = kE; toast = kT; if (kG) gate276 = kG; }
      s.workHours = hours;
      return s.job?.professionId;
    };
    window.__ped = () => typeof ped319 === 'function' ? ped319() : (s.creative47?.mentoring194?.pedagogy || 0);
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без pedagogy319*.js' : 'код: pedagogy319*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const ORD = require('./order_check'), order = ORD.scripts(html);
    const d = order.indexOf('pedagogy319-data.js'), g = order.indexOf('pedagogy319.js'), f = order.indexOf('forks306.js');
    check(BASE || d > order.indexOf('skills318.js') && g === d + 1 && f > g && ORD.tail(order, g, f), '0. pedagogy319-data.js и pedagogy319.js — после skills318*.js, сразу друг за другом, перед forks306.js', order.slice(Math.max(0, d - 2), f + 1));
    check(BASE || /pedagogy319-data\.js\?v=(319|3[2-9]\d)(\.\d+)?"/ /* 369: и точечные (366.1) */.test(html) /* 349: и новее */ && /pedagogy319\.js\?v=319/.test(html) && /director277-data\.js\?v=317\.(49|[5-9]\d|1\d\d|[2-9]\d\d)/.test(html) /* 275.85: и более новые */, '0. ?v=319, director277-data ?v=317.49');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(BASE || assets.includes('pedagogy319.js') && assets.includes('pedagogy319-data.js') && /life-offline-317\.(49|[5-9]\d|1\d\d|[2-9]\d\d)|life-offline-31[89]/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файлы в списке, кэш поднят');
    check(BASE || /'pedagogy319-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit видит данные (LIVE_DATA)');
    const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(BASE || /\^Репетиторство · /.test(dd), '0. запись «Репетиторство · …» — строкой в director277-data.js');
    const code = BASE ? '' : fs.readFileSync(path.join(ROOT, 'pedagogy319.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'pedagogy319-data.js'), 'utf8');
    check(BASE || !/\(\?<[=!]/.test(code), '0. без lookbehind');
    check(BASE || !/Math\.random/.test(code), '0. pedagogy319 не трогает Math.random');
  }

  // ---------- 1, 2, 7. новая жизнь, учитель ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'ru', '18');
    const r0 = await ev(pg, () => {
      if (typeof decree319 === 'undefined') return { none: true };
      const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */, miss = cc.filter(k => !decree319[k]);
      return { miss, n: cc.length };
    });
    check(!r0.none && r0.n === require('./lib/countries').ALL.length /* 360: и kz */ && r0.miss?.length === 0, '0. стаж в декрете — строка на каждую из 25 стран', r0);

    const r1 = await ev(pg, () => {
      if (typeof pedCard319 !== 'function') return { none: true };
      const fresh = !('ped319' in s);
      const a = SNAP(), stop = __rand();
      render(); professionalSkills251(); closeModal(); pedCard319(); closeModal();
      teachingGuide251(); pedQuote319('tutor'); pedQuote319('school');
      const n = stop(), b = SNAP();
      return { fresh, same: a === b, n };
    });
    check(!r1.none && r1.fresh, '1. при рождении состояния 319 нет');
    check(!r1.none && r1.same && r1.n === 0, '1. окна «Профессиональные навыки», «Педагогика» и причины ничего не пишут и не тратят случайных чисел', r1);

    const r2 = await ev(pg, () => {
      __teach('literature');
      const ped0 = __ped(), lit0 = profileScore46('literature');
      __month(24);
      const o = typeof view318 === 'function' ? view318() : null;
      return { job: s.job?.professionId, ped0, ped: __ped(), copy: s.creative47?.mentoring194?.pedagogy, reg: o ? own318(o, 'ped') : null, lit0, lit: profileScore46('literature'), t26: path16().experience.teaching26?.literature, school: schoolBlock196() };
    });
    check(r2.job === 'teacher' && r2.ped >= 16 && r2.ped <= 26, '2. учитель 24 месяца: педагогическое мастерство ≈ 20 (было 0 — рос только от творчества)', r2);
    check(Number.isInteger(r2.copy) && r2.copy === r2.reg, '2. копия mentoring194().pedagogy — целая и равна реестру 318', r2);
    check(r2.lit - r2.lit0 >= 7 && r2.lit - r2.lit0 <= 10, '2. учитель литературы: профиль «Литературоведение и редактура» растёт от работы (+0,35 в месяц)', r2);
    check(r2.t26 === 24, '2. стаж предмета — 24 мес. на полной ставке', r2);
    check(!/Растёт за наставничество, мастер-классы и курсы\.$/.test(r2.school || ''), '2. «своя школа» не говорит, что мастерство растёт только от творчества', r2.school);

    // 7. Педагогика как профиль.
    const r7 = await ev(pg, async () => {
      if (typeof pedCard319 !== 'function') return { none: true };
      __cl();
      professionalSkills251();
      const rowBtn = [...document.querySelectorAll('#modal button')].find(b => /^Педагогическое мастерство · \d+/.test(b.textContent.trim()));
      if (rowBtn) rowBtn.click();
      await new Promise(r => setTimeout(r, 5));
      const title = document.querySelector('#modal h2')?.textContent || document.querySelector('#modal')?.textContent.slice(0, 60);
      const btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
      __cl();
      // «Практика в школе»: дело, итог +6, запись.
      const was = __ped(), q = pedQuote319('school');
      const kG = gate276; gate276 = () => true;
      try { startPed319('school'); } finally { gate276 = kG; }
      __cl();
      const t = s.clock.tasks.find(t => t.kind === 'ped319');
      const task = t && { h: t.hours, d: t.duration, label: t.label };
      __month(1);
      // итог: доводим дело и смотрим прибавку именно от практики (работа учителем идёт параллельно)
      const was1 = __ped(); if (t) { t.progress = t.duration; finishTask(t); } __cl();
      const rec = s.log.find(e => e.title === 'Практика завершена · Педагогика');
      const after = __ped();
      // Репетиторство: гонорар на кнопке = деньги в конце.
      const tq = pedQuote319('tutor');
      gate276 = () => true;
      try { startPed319('tutor'); } finally { gate276 = kG; }
      __cl();
      const tt = s.clock.tasks.find(t => t.kind === 'ped319' && t.v319 === 'tutor' && !['completed', 'cancelled'].includes(t.state));
      // деньги в месяц окончания: сравним прибавку к кассе с гонораром, отключив прочие движения на время итога
      let fee = null;
      if (tt) { __month(1); const c0 = s.cash, pedNow = __ped(); tt.progress = tt.duration; finishTask(tt); fee = { got: Math.round(s.cash - c0), promised: tutorFee319(pedNow), q: tq.fee, state: tt.state }; __cl(); }
      const trec = s.log.find(e => /^Репетиторство · /.test(e.title));
      const cls = trec && typeof recordClass277 === 'function' ? recordClass277(trec.title, trec.text, trec.tag) : null;
      const clsP = rec && typeof recordClass277 === 'function' ? recordClass277(rec.title, rec.text, rec.tag) : null;
      return { title, btns, task, gain: after - was1, was, q: { gain: q.gain, after: q.after }, rec: rec?.text, clsP, fee, trec: trec && trec.title + ' | ' + trec.text, cls };
    });
    check(!r7.none && /Педагогика/.test(r7.title || '') && r7.btns?.some(b => b.startsWith('Практика в школе')) && r7.btns?.some(b => b.startsWith('Репетиторство')), '7. «Профессиональные навыки» → «Педагогическое мастерство · N» → карточка «Педагогика» с практикой и репетиторством', r7);
    check(!r7.none && r7.task?.h === 6 && r7.task?.d === 3 && r7.gain === 6, '7. «Практика в школе»: 3 мес. по 6 ч/нед., мастерство +6 (как на кнопке)', r7);
    check(!r7.none && /\d+ → \d+\.$/.test(r7.rec || '') && r7.clsP === 'answer', '7. итог — запись «Практика завершена · Педагогика» (ответ)', r7);
    /* по проверке: гонорар — ровно сумма с кнопки в момент записи (мастерство за три месяца выросло — сумма та же) */
    check(!r7.none && r7.fee && r7.fee.got === r7.fee.q && r7.fee.got > 0, '7. «Репетиторство»: гонорар в конце = гонорар на кнопке', r7.fee);
    check(!r7.none && /^Репетиторство · .+ \| .*Гонорар/.test(r7.trec || '') && r7.cls === 'answer', '7. итог — запись «Репетиторство · …» с гонораром (ответ)', r7);
    const r7b = await ev(pg, () => {
      if (typeof pedQuote319 !== 'function') return { none: true };
      const kP = permission16; permission16 = (c, k) => k === 'work' ? false : kP(c, k);
      try { return { why: pedQuote319('tutor').why, school: pedQuote319('school').why }; } finally { permission16 = kP; }
    });
    check(!r7b.none && /права работать/.test(r7b.why || '') && !r7b.school, '7. без права работать репетиторство серое с причиной, практика в школе — можно', r7b);
    // По проверке 1: итоги своих дел — «свои» для режиссёра 277: семь подряд (больше «6 за 10 лет» по ключу) все в «Истории».
    const r9 = await ev(pg, async () => {
      if (typeof pedCard319 !== 'function') return { none: true };
      const kG = gate276; gate276 = () => true;
      const cnt = re => s.log.filter(e => re.test(e.title)).length;
      // итог — как в ходе месяца (time277 > 0): там режиссёр решает, «своя» ли запись
      const inMonth = f => { time277++; try { return f(); } finally { time277--; } };
      const runPed = () => { s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'ped319'); startPed319('assistant'); __cl(); const t = s.clock.tasks.find(t => t.kind === 'ped319' && !['completed', 'cancelled'].includes(t.state)); if (!t) return; t.state = 'running'; t.progress = t.duration; inMonth(() => finishTask(t)); __cl(); };
      const runField = () => { skillTask16('business'); __cl(); const t = s.clock.tasks.find(t => t.kind === 'pathSkill' && t.field === 'business' && !['completed', 'cancelled'].includes(t.state)); if (!t) return; t.state = 'running'; t.progress = t.duration; inMonth(() => finishTask(t)); __cl(); };
      const run318 = () => { if (typeof startPractice318 !== 'function') return; startPractice318('marketing', 'business'); __cl(); const t = s.clock.tasks.find(t => t.kind === 'practice318' && !['completed', 'cancelled'].includes(t.state)); if (!t) return; t.state = 'running'; t.progress = t.duration; inMonth(() => finishTask(t)); __cl(); };
      const p0 = cnt(/^Практика завершена · Педагогика$/), f0 = cnt(/^Практика завершена · (?!Педагогика|Маркетинг)/), m0 = cnt(/^Практика завершена · Маркетинг$/);
      /* 369: с 275.97 «Практика завершена» без прибавки (навык уже на пределе) не пишется — это не режиссёр; считаем попытки с прибавкой */
      const kL = log, tried = { field: 0, m318: 0 };
      log = function (title, text, ...r) {
        const t = String(title || ''), m = /было (\d+(?:[.,]\d+)?), стало (\d+(?:[.,]\d+)?)/.exec(String(text || '')) || /(\d+(?:[.,]\d+)?) → (\d+(?:[.,]\d+)?)/.exec(String(text || '')) || /снова (\d+(?:[.,]\d+)?) \(было (\d+(?:[.,]\d+)?)\)/.exec(String(text || ''));
        const gain = !(m && m[1] === m[2]);
        if (gain && /^Практика завершена · Маркетинг$/.test(t)) tried.m318++; else if (gain && /^Практика завершена · (?!Педагогика|Маркетинг)/.test(t)) tried.field++;
        return kL.call(this, title, text, ...r);
      };
      try {
        for (let i = 0; i < 7; i++) {
          if (s.director277) s.director277.y = null;
          runPed(); runField(); run318();
          s.clock.ticks += 1;
        }
      } finally { gate276 = kG; log = kL; }
      return { ped: cnt(/^Практика завершена · Педагогика$/) - p0, field: cnt(/^Практика завершена · (?!Педагогика|Маркетинг)/) - f0, m318: cnt(/^Практика завершена · Маркетинг$/) - m0, tried };
    });
    check(!r9.none && r9.ped === 7 && r9.tried.field >= 3 && r9.field === r9.tried.field && r9.tried.m318 >= 3 && r9.m318 === r9.tried.m318 /* 369: все попытки с прибавкой записаны */, '9. итоги практики (педагогической, направления, 318) — «свои» для режиссёра: 7 записей подряд, без «6 за 10 лет»', r9);
    // По проверке 2: в отпуске за свой счёт (302) мастерство не растёт и стаж не идёт.
    const r10 = await ev(pg, () => {
      if (typeof pedCard319 !== 'function') return { none: true };
      if (!s.job) __teach('literature');
      const kL = typeof leaveNow302 === 'function' ? leaveNow302 : null; leaveNow302 = () => true;
      const p0 = __ped(), t0 = path16().experience.teaching26?.[s.job.subject26] || 0;
      try { __month(6); } finally { if (kL) leaveNow302 = kL; else delete window.leaveNow302; }
      return { ped: __ped() - p0, t26: (path16().experience.teaching26?.[s.job?.subject26] || 0) - t0, job: s.job?.professionId };
    });
    check(!r10.none && r10.job === 'teacher' && r10.ped === 0 && r10.t26 === 0, '10. отпуск за свой счёт: мастерство не растёт, стаж предмета не идёт', r10);
    check(errors.length === 0, 'ошибок на странице нет (1–2, 7)', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 3. стаж учителя: ставка и декрет ----------
  /* по проверке: в декрете стаж — от ставки, на которой ушли (полставки): Россия 12 × 0,5 = 6, Германия 3 × 0,5 = 1,5 → 1 */
  for (const [cc, want] of [['ru', 6], ['de', 1]]) {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, cc, '18');
    const r3 = await ev(pg, () => {
      __teach('history', 20);
      const wf = workFraction28();
      __month(24);
      const half = path16().experience.teaching26?.history;
      // декрет на 12 месяцев (ребёнок — для проверки parentalLeave54)
      const z = family54(), k = person('Ребенок', 0, 'f', s.country); k.city18 = residenceCity(); k.country = s.country;
      k.birth49 = { method: 'birth', parents: ['player'] }; k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.age = 0;
      z.leaves.push({ id: 'parental-319', child: k.id, person: 'player', status: 'active', started: s.clock.ticks, ends: s.clock.ticks + 13, employer: company18()?.id || null });
      const lv = parentalLeave54('player');
      const before = path16().experience.teaching26?.history;
      __month(12);
      return { wf, half, leave: !!lv, valid: typeof leaveValid54 === 'function' ? leaveValid54(z.leaves.at(-1)) : null, decree: path16().experience.teaching26?.history - before, job: s.job?.professionId };
    });
    if (cc === 'ru') check(Math.abs(r3.wf - .5) < 1e-9 && r3.half === 12, '3. половина ставки 24 месяца — стаж предмета 12 мес. (было 24)', r3);
    check(r3.job === 'teacher' && r3.decree === want, '3. декрет 12 месяцев на полставки (' + cc + '): стаж учителя +' + want + ' (' + (cc === 'ru' ? 'ТК РФ ст. 256 — весь отпуск' : 'TV-L § 17 — только Mutterschutz') + ')', r3);
    check(errors.length === 0, 'ошибок на странице нет (3, ' + cc + ')', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 4, 5, 6. литература, старое сохранение, практика ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'ru', '18');
    const r4 = await ev(pg, () => {
      const lit0 = profileScore46('literature');
      __dip('literature', 'certificate');
      __month(1);
      const cert = profileScore46('literature');
      __dip('literature', 'bachelor');
      __month(1);
      const bach = profileScore46('literature');
      // учёба по предмету «Литература» растит профиль
      const ps = programs16.filter(p => p.subject26 === 'literature' && p.level === 'bachelor' && p.country === s.country), p = ps.find(p => p.city === residenceCity()) || ps[0];
      const x = path16();
      const a = { id: 'app-319-lit', program: p.id, status: 'enrolled', roll: 0, probability: 1 };
      x.applications.push(a);
      x.study = { id: 'study-319-lit', program: p.id, application: a.id, progress: 0, status: 'active', grades: 70, payer: 'loan' };
      const st0 = typeof view318 === 'function' ? own318(view318(), trackSpec318('literature')) : 0;
      __month(3);
      const st1 = typeof view318 === 'function' ? own318(view318(), trackSpec318('literature')) : 0;
      x.study = null;
      // ученик без портфолио: мастерство 25 при навыке направления 55
      const keep = teachingProfile194('literature');
      const m = mentoring194(); m.pedagogy = 30; if (typeof sync318 === 'function') sync318(null);
      const alt = teachingProfile194('literature'), why = teachingWhy272('literature');
      return { lit0, cert, bach, studyGain: st1 - st0, keep, alt, why, guide: teachingGuide251() };
    });
    check(r4.cert >= 35, '4. диплом переподготовки «Литература» — профиль «Литературоведение и редактура» не ниже 35 (было 0)', r4);
    check(r4.bach >= 55, '4. педагогический бакалавриат по литературе — профиль не ниже 55', r4);
    check(r4.studyGain > .2, '4. учёба по предмету «Литература» растит навык профиля', r4);
    check(r4.keep === false && r4.alt === true && r4.why === '', '4. взять ученика без портфолио — при мастерстве от 25 и навыке направления от 55', r4);
    check(/педагогической работы/.test(r4.guide || '') && /без портфолио/.test(r4.guide || ''), '4. справка называет все пути роста мастерства', r4.guide);

    // 5. Старое сохранение: учитель 10 лет, мастерство 0, состояния 319 нет.
    const r5 = await ev(pg, () => {
      delete s.ped319;
      const x = path16(); x.experience.jobs.teacher = 120;
      const m = mentoring194(); m.pedagogy = 0; if (typeof sync318 === 'function') sync318(null);
      const was = __ped();
      __month(1);
      const now = __ped();
      __month(1);
      return { was, now, again: __ped() };
    });
    check(r5.was === 0 && r5.now >= 60 && r5.now <= 85, '5. старое сохранение: учитель с 10 годами стажа — мастерство по прошлой работе (один раз)', r5);
    check(r5.again - r5.now <= 1, '5. подтяжка — один раз (дальше — обычный рост)', r5);

    // 6. Практика вне учёбы.
    const r6 = await ev(pg, async () => {
      __cl();
      const x = path16();
      // неделя без свободных часов
      const keepW = week276; week276 = (...a) => { const L = keepW(...a); L.free = -10; return L; };
      let gate = '', had = false;
      try {
        skillTask16('business');
        await new Promise(r => setTimeout(r, 10));
        had = s.clock.tasks.some(t => t.kind === 'pathSkill' && t.field === 'business');
        gate = $('#modal').open ? document.querySelector('#modal h2')?.textContent : '';
        if (gate) { const b = [...document.querySelectorAll('#modal button')].find(b => /Взять всё равно/.test(b.textContent)); if (b) b.click(); }
      } finally { week276 = keepW; }
      __cl();
      const t = s.clock.tasks.find(t => t.kind === 'pathSkill' && t.field === 'business');
      let k = 0; while (s.clock.tasks.some(t => t.kind === 'pathSkill' && !['completed', 'cancelled'].includes(t.state)) && k < 12) { __month(1); k++; }
      const rec = s.log.find(e => /^Практика завершена · /.test(e.title) && /Экономика|Менеджмент|Управлен|Бизнес|Торгов/.test(e.title + e.text));
      // профильная практика
      week276 = (...a) => { const L = keepW(...a); L.free = -10; return L; };
      let gate2 = '', had2 = false;
      try {
        practiceProfile46('journalism');
        await new Promise(r => setTimeout(r, 10));
        had2 = s.clock.tasks.some(t => t.kind === 'profilePractice46');
        gate2 = $('#modal').open ? document.querySelector('#modal h2')?.textContent : '';
      } finally { week276 = keepW; }
      __cl();
      return { gate, had, task: !!t, rec: rec && rec.title + ' | ' + rec.text, cls: rec && typeof recordClass277 === 'function' ? recordClass277(rec.title, rec.text, rec.tag) : null, gate2, had2, hint: typeof practiceHint272 === 'function' ? practiceHint272() : '' };
    });
    check(r6.gate === 'Неделя не сходится' && !r6.had && r6.task, '6. «Практика · направление» без свободных часов — окно «Неделя не сходится», дело — только после «Взять всё равно»', r6);
    check(!!r6.rec && /\d+ → \d+\./.test(r6.rec) && r6.cls === 'answer', '6. практика направления заканчивается записью «Практика завершена · …» (ответ)', r6);
    check(r6.gate2 === 'Неделя не сходится' && !r6.had2, '6. профильная практика без свободных часов — тоже через «Неделя не сходится»', r6);
    check(!/планы перегрузятся/.test(r6.hint || ''), '6. подсказка практики не обещает «запланировать без свободных часов»', r6.hint);
    check(errors.length === 0, 'ошибок на странице нет (4–6)', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 8. вакансии учителя ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'ru', '18');
    const r8 = await ev(pg, () => {
      __cl();
      const x = path16();
      __dip('literature', 'bachelor');
      x.view.field = 'education'; x.view.country = s.country;
      const t0 = s.clock.ticks; let own = 0, n = 0, bad = [];
      for (let q = 0; q < 40; q++) {
        s.clock.ticks = t0 + q * 3; x.marketKey = null;
        makeVacancies16();
        const t = x.vacancies.filter(v => v.profession === 'teacher');
        if (!t.length) continue;
        n++;
        if (t.some(v => v.subject26 === 'literature')) own++;
        const ids = x.vacancies.map(v => v.id); if (new Set(ids).size !== ids.length) bad.push('дубль id ' + q);
        for (const v of t.filter(v => v.s319)) { const r = jobEligibility16(v); if ((r.why || []).some(w => /предметная квалификация/.test(w))) bad.push('нет допуска ' + q); }
        makeVacancies16();
        if (x.vacancies.filter(v => v.s319).length > t.filter(v => v.s319).length) bad.push('второй вызов добавил копию ' + q);
      }
      s.clock.ticks = t0;
      return { own, n, share: own / Math.max(1, n), bad };
    });
    check(BASE ? r8.share < .8 : r8.share >= .82, '8. квалифицированный учитель литературы видит вакансию по предмету в ' + Math.round((r8.share || 0) * 100) + '% кварталов (до 319 — около 65%)', r8);
    check(r8.bad?.length === 0, '8. второй пост: свой id, предмет открыт дипломом, повторный вызов не множит', r8.bad);
    check(errors.length === 0, 'ошибок на странице нет (8)', errors.slice(0, 3));
    await ctx.close();
  }

  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
