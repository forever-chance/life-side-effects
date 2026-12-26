// Проверки сборки 305 «Профессии, шаг 2.1–2.2; безработица 45–54» (prof305-data.js, prof305.js, jobs305-data.js,
// jobs305.js). node tools/verify305_prof.js; BASE=1 — без файлов 305 (проверки нового поведения должны упасть);
// INF=off — игра без индекса 294 (деньги и прогноз — в обоих режимах).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="(prof305|jobs305)(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);

async function page(browser, { country = 'nl', seed = 305, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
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
      s.health = 90; s.clock.fatigue = 10;
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__dip = (o) => { const x = path16(); x.diplomas = [{ id: 'd-' + (o.spec295 || o.field), title: 'Проверка', university: 'Проверка', year: s.year - 1, grade: 80, quality: 80, employment: 80, country: s.country, ...o }]; return x.diplomas[0]; };
    window.__vac = (pid, cc = s.country) => {
      const p = profession16(pid), x = path16();
      Object.assign(x.view, { country: cc, field: p.field, format: 'near', page: 0, fte28: 'all', contract45: 'all', experience45: 'all', documents45: 'all' }); x.marketKey = null;
      makeVacancies16();
      return x.vacancies.find(v => v.profession === pid && (v.fraction28 ?? 1) === 1) || null;
    };
    window.__fake = (pid, cc = s.country) => ({ id: 'vac-test-' + pid, profession: pid, title: profession16(pid).title, country: cc, city: residenceCity(), area: s.housing?.area || 'center', format: 'near', language: country16[cc][0], allowedCountries: [cc], hours28: 40, fraction28: 1, fullHours28: 40, salary: 30000, salaryFull28: 30000, employmentType28: 'employee', expires: s.clock.ticks + 6 });
    window.__langs = () => { const x = path16(); for (const l of Object.keys(lang16)) x.languages[l] = Math.max(x.languages[l] || 0, 6); for (const f of Object.keys(fields16)) x.experience.skills[f] = Math.max(x.experience.skills[f] || 0, 70); s.skill = Math.max(s.skill, 70); };
    window.__hire = v => {
      const x = path16(); s.job = null; s.workHours = null;
      const a = { id: id16('jobapp'), vacancy: { ...v }, status: 'accepted', probability: 1, roll: 0, interviewRoll: 0, expires: s.clock.ticks + 3 };
      x.jobApplications.push(a);
      const t = toast; toast = () => {}; try { startJob16(a.id); } finally { toast = t; }
      __close(); return s.job;
    };
    window.__nan = () => { const bad = []; for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health, salary: s.job?.salary })) if (v != null && typeof v === 'number' && !Number.isFinite(v)) bad.push(k); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1200) }));

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение, данные ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const pd = order.indexOf('prof305-data.js'), pj = order.indexOf('prof305.js'), jd = order.indexOf('jobs305-data.js'), jj = order.indexOf('jobs305.js'), st = order.indexOf('storage304.js'), b = order.indexOf('bootstrap61.js');
      check(BASE || pd > order.indexOf('prof295.js') && pd > order.indexOf('jobs299.js') && pd > order.indexOf('offers297.js') && pd > order.indexOf('hours302.js') && pd > order.indexOf('fixes27566.js') && pj === pd + 1 && jd === pj + 1 && jj === jd + 1 && (st === jj + 1 || order[jj + 1] === 'forks306.js' && st === jj + 2 || order[jj + 1] === 'camps307-data.js' && order[jj + 2] === 'camps307.js' && order[jj + 3] === 'forks306.js' && st === jj + 4 || require('./order_check').tail(order, jj, st) /* 275.75: общая проверка порядка */ && order[st - 1] === 'forks306.js') /* 308: wallets308 — после camps307 */ /* 306: forks306.js — сразу перед storage304.js; 307: перед ним camps307*.js */ && b === st + 1,
        '0. prof305*, jobs305* — последними перед storage304.js и bootstrap61.js', order.slice(Math.max(0, pd - 2), b + 1));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || ['prof305-data.js', 'prof305.js', 'jobs305-data.js', 'jobs305.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw && !/\n/.test(raw) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы 305, одна строка, по алфавиту');
      check(BASE || /life-offline-(30[5-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-305 или новее)');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /prof305/.test(md) && /jobs305/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-305.txt')), '0. CLAUDE.md: абзац о 305; CHANGES-305.txt');
      check(BASE || /'prof305-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')) && /'jobs305-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. data-файлы 305 — в LIVE_DATA text_audit');
      const strip = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || ['prof305.js', 'jobs305.js'].every(f => !/Math\.random/.test(strip(f)) && /h2752\(/.test(strip(f)) && !/\(\?<[!=]/.test(strip(f))), '0. новый код случайных чисел игры не тратит (h2752), без lookbehind');
      const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /'Ординатура окончена'/.test(dir) && /'Договор не продлят'/.test(dir), '0. классы записей — строками в director277-data.js');
      if (!BASE) {
        const ctx = require('vm').createContext({});
        require('vm').runInContext(fs.readFileSync(path.join(ROOT, 'prof305-data.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'jobs305-data.js'), 'utf8') + ';this.R=resid305;this.J=jobs305;', ctx);
        const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
        const okRow = r => Array.isArray(r) && r[0] > 0 && ['job', 'study'].includes(r[1]) && r[2] > 0 && r[2] < 1 && ['before', 'after'].includes(r[3]) && /^[ВСН]$/.test(r[4]) && r[5];
        check(Object.values(ctx.R).every(t => Object.values(t).every(okRow)) && Object.keys(ctx.R.surgeon).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */ && ctx.R.surgeon.ru[1] === 'study', '0. resid305: строки полные (срок, вид, доля, допуск, уверенность, откуда); хирург — все 25, в России учёба');
        check(CC.every(cc => ctx.J[cc] && ctx.J[cc].fixed[0] >= 0 && /^[ВСН]$/.test(ctx.J[cc].fixed[1]) && ctx.J[cc].end.perm + ctx.J[cc].end.renew <= 1 && ctx.J[cc].lay > 0 && ctx.J[cc].u45[0] > 0), '0. jobs305: все 25 стран, доли и уверенность');
      }
    }

    // ---------- 1. Ординатура врача: место стажёра, срок, переход, прогноз ----------
    for (const inf of process.env.INF === 'off' ? ['off'] : ['', 'off']) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3051, inf });
      const r = await ev(pg, () => {
        __grow(26); __langs(); const out = {}, x = path16();
        // новый диплом (заявка с 305) «Лечебное дело» и допуск врача
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 }); x.licenses = ['doctor:nl'];
        const v = __vac('doctor');
        out.v = v && { title: v.title, salary: v.salary, T: v.trainee305 && { ...v.trainee305 }, contract: v.contract45 };
        out.why = v ? jobEligibility16(v).why : null;
        try { const card = vacancyBuild273(v, null, { detail: jobDetailData20(v) }); out.row = card.rows.find(q => /^Ординатура/.test(q.label)) || null; } catch (e) { out.cardErr = String(e); }
        // старый диплом: сразу врач
        __dip({ field: 'medicine', level: 'bachelor' });
        const v0 = __vac('doctor'); out.old = v0 && { title: v0.title, T: !!v0.trainee305 };
        // диплом 295 (до 305) — тоже сразу
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed' });
        const v1 = __vac('doctor'); out.d295 = v1 && { title: v1.title, T: !!v1.trainee305 };
        // снова новый — выходим на место стажёра
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 });
        const v2 = __vac('doctor');
        const j = __hire(v2); out.job = j && { title: j.title, salary: j.salary, T: j.trainee305 && { ...j.trainee305 } };
        const T0 = s.clock.ticks;
        out.prom = careerChance18('promotion').why;
        out.inb = typeof inboundBuild297 === 'function' ? inboundBuild297() : 'нет';
        // перед концом срока — прогноз на следующий месяц
        let guard = 0;
        while (s.job && s.job.trainee305 && s.clock.ticks < s.job.trainee305.until - 1 && guard++ < 80) __month();
        /* 275.75: больничный 284 (в nl — 70% зарплаты) в месяц перехода — не про ординатуру: болезнь снимаем */ s.illness = null; if (s.health284) s.health284.sick = null;
        out.pre = { t: s.clock.ticks, until: s.job?.trainee305?.until, sal: s.job?.salary };
        out.fc = at27514(1, () => s.job.salary);
        out.budget = (() => { try { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; return monthlyBudget().income; } catch (e) { return null; } })();
        out.own = at27514(1, () => own27514());
        __month();
        out.post = { t: s.clock.ticks, title: s.job?.title, sal: s.job?.salary, T: !!s.job?.trainee305, resid: s.job?.resid305 };
        out.log = s.log.slice(0, 8).map(e => e.title + ' | ' + e.text);
        out.months = s.clock.ticks - T0;
        out.nan = __nan();
        return out;
      });
      if (r.error) { check(false, '1. сценарий', r); await ctx.close(); continue; }
      const tag = inf === 'off' ? ' (INF=off)' : '';
      check(r.v && r.v.title === 'Врач-ординатор' && r.v.T && r.v.T.m === 36 && r.v.T.kind === 'job' && Math.abs(r.v.salary - Math.round(r.v.T.s0 * .65)) <= 1 && r.v.contract && r.v.contract.type === 'permanent', '1. nl, новый диплом: «Врач-ординатор», 3 года, зарплата стажёра 0,65' + tag, r.v);
      check(Array.isArray(r.why) && !r.why.length, '1. стажёру с допуском и дипломом — ничего не мешает' + tag, r.why);
      check(r.row && /3 года/.test(r.row.value) && /потом — врач/.test(r.row.note), '1. карточка вакансии: строка «Ординатура · 3 года · потом — врач»' + tag, r.row || r.cardErr);
      check(r.old && r.old.title === 'Врач' && !r.old.T && r.d295 && r.d295.title === 'Врач' && !r.d295.T, '1. старый диплом и диплом 295 — сразу врач, как раньше' + tag, [r.old, r.d295]);
      check(r.job && r.job.title === 'Врач-ординатор' && r.job.T && r.job.T.until - r.job.T.start === 36, '1. вышли на место стажёра: срок 36 мес.' + tag, r.job);
      check(r.prom && r.prom.some(w => /^Во время ординатуры/.test(w)) && r.inb === null, '1. во время ординатуры — без повышения и без входящих предложений' + tag, [r.prom, r.inb]);
      check(r.post && r.post.title === 'Врач' && !r.post.T && r.post.resid && /Ординатура окончена/.test(r.log.join('\n')) && Math.abs(r.post.sal / r.pre.sal - 1 / .65) < .2, '1. срок прошёл: «Врач», зарплата ÷ 0,65 (с индексацией), запись «Ординатура окончена»' + tag, { pre: r.pre, post: r.post, log: r.log.slice(0, 3) });
      check(r.budget != null && Math.abs(r.budget - r.post.sal / 12) / (r.post.sal / 12) < .05, '1. monthlyBudget в месяц перехода: доход = зарплата врача (не переведённая дважды)' + tag, { budget: r.budget, own: r.own, salMonth: r.post.sal / 12 });
      check(Math.abs(r.fc - r.post.sal) <= 1, '1. прогноз на месяц перехода = факт (зарплата ' + Math.round(r.post.sal) + ')' + tag, { fc: r.fc, post: r.post.sal });
      check(r.months >= 35 && r.months <= 37, '1. срок — по календарю (' + r.months + ' мес.)' + tag, r.months);
      check(!r.nan.length && !errors.length, '1. без NaN и ошибок страницы' + tag, [r.nan, errors.slice(0, 3)]);
      await ctx.close();
    }

    // ---------- 2. Адвокат в России: бакалавриат, 2 года стажа, экзамен после ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3052 });
      const r = await ev(pg, () => {
        __grow(23); __langs(); const out = {}, x = path16(); x.licenses = [];
        __dip({ field: 'law', level: 'bachelor', v295: 1, spec295: 'law', v305: 1 });
        const v = __vac('lawyer');
        out.v = v && { title: v.title, T: v.trainee305 && { m: v.trainee305.m, lic: v.trainee305.lic } };
        out.why = v ? jobEligibility16(v).why : null;
        const q = licQuote295('lawyer', 'ru'); out.lic = q && { ready: q.ready, why: licNotReady295(q) };
        __hire(v); out.job = s.job && { title: s.job.title, T: !!s.job.trainee305 };
        let g = 0; while (s.job?.trainee305 && s.clock.ticks < s.job.trainee305.until && g++ < 40) __month();
        out.end = { title: s.job?.title, T: !!s.job?.trainee305, log: s.log.slice(0, 5).map(e => e.title + ' | ' + e.text) };
        const q2 = licQuote295('lawyer', 'ru'); out.lic2 = q2 && { ready: q2.ready, why: licNotReady295(q2), cash: s.cash, fee: q2.fee };
        x.licenses.push('lawyer:ru'); __month();
        out.after = { title: s.job?.title, T: !!s.job?.trainee305, log: s.log.slice(0, 4).map(e => e.title) };
        // старый магистерский диплом права — сразу адвокат (после допуска 275.6), без стажа
        x.licenses = ['lawyer:ru']; __dip({ field: 'law', level: 'master' }); const v0 = __vac('lawyer'); out.old = v0 && { title: v0.title, T: !!v0.trainee305 };
        out.nan = __nan();
        return out;
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.v && r.v.title === 'Помощник адвоката' && r.v.T && r.v.T.m === 24 && r.v.T.lic === 'after', '2. ru: бакалавриат права открывает «Помощник адвоката», 2 года', r.v);
        check(Array.isArray(r.why) && !r.why.length, '2. стажёру экзамен не нужен', r.why);
        check(r.lic && !r.lic.ready && /^Сначала стажировка: ещё 2 года/.test(r.lic.why), '2. экзамен в палате — после стажа: «Сначала стажировка: ещё 2 года»', r.lic);
        check(r.end && r.end.T && /Стажировка окончена/.test(r.end.log.join('\n')) && r.lic2 && !/^Сначала стажировка/.test(r.lic2.why || ''), '2. срок прошёл без допуска: запись, остаётесь стажёром, экзамен открыт', [r.end, r.lic2]);
        check(r.after && r.after.title === 'Адвокат' && !r.after.T && r.after.log.includes('Самостоятельная практика'), '2. допуск есть — «Самостоятельная практика», «Адвокат»', r.after);
        check(r.old && r.old.title === 'Адвокат' && !r.old.T, '2. старый диплом магистратуры — сразу адвокат', r.old);
        check(!r.nan.length && !errors.length, '2. без NaN и ошибок', [r.nan, errors.slice(0, 3)]);
      }
      await ctx.close();
    }

    // ---------- 3. Хирург: Россия — учёба со стипендией; нужен допуск врача; старый магистр — сразу ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3053 });
      const r = await ev(pg, () => {
        __grow(24); __langs(); const out = {}, x = path16(); x.licenses = [];
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 });
        const v = __vac('surgeon');
        out.v = v && { title: v.title, salary: v.salary, T: v.trainee305 && { m: v.trainee305.m, kind: v.trainee305.kind } };
        out.wage = vacancyWage97('ru', v.city);
        out.why = v ? jobEligibility16(v).why : null;
        x.licenses = ['doctor:ru']; out.why2 = v ? jobEligibility16(v).why : null;
        // старый диплом магистратуры по медицине — хирург сразу (допуск — отдельно)
        __dip({ field: 'medicine', level: 'master' }); x.licenses = ['doctor:ru', 'surgeon:ru'];
        const v0 = __vac('surgeon'); out.old = v0 && { title: v0.title, T: !!v0.trainee305 };
        // старый диплом бакалавриата: раньше хирург был закрыт (нужна магистратура) — теперь ординатура
        __dip({ field: 'medicine', level: 'bachelor' }); x.licenses = ['doctor:ru'];
        const v1 = __vac('surgeon'); out.oldB = v1 && { title: v1.title, T: !!v1.trainee305, why: jobEligibility16(v1).why };
        // учёба со стипендией: выходим, проходим срок, допуск по специальности — и место хирурга (прогноз = факт)
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 }); x.licenses = ['doctor:ru', 'surgeon:ru'];
        const v2 = __vac('surgeon'); __hire(v2); out.st = s.job && { title: s.job.title, sal: s.job.salary, T: s.job.trainee305 && { kind: s.job.trainee305.kind, mul: s.job.trainee305.mul } };
        let g = 0; while (s.job?.trainee305 && s.clock.ticks < s.job.trainee305.until - 1 && g++ < 40) __month();
        out.fc = s.job && at27514(1, () => s.job.salary); const pre = s.job?.salary; __month();
        out.st2 = s.job && { title: s.job.title, sal: s.job.salary, pre, T: !!s.job.trainee305, ratio: s.job.salary / pre, want: profession16('surgeon').salary / .16 };
        out.nan = __nan();
        return out;
      });
      if (r.error) check(false, '3. сценарий', r);
      else {
        check(r.v && r.v.title === 'Ординатура · хирургия' && r.v.T && r.v.T.kind === 'study' && r.v.T.m === 24 && Math.abs(r.v.salary - r.wage * .16) <= 2, '3. ru: хирург — «Ординатура · хирургия», 2 года, стипендия 0,16 средней', r);
        check(r.why && r.why.some(w => /^Сначала допуск врача: аккредитация/.test(w)) && r.why2 && !r.why2.length, '3. ординатору нужен допуск врача («Сначала допуск врача: аккредитация»)', [r.why, r.why2]);
        check(r.old && r.old.title === 'Хирург' && !r.old.T, '3. старая магистратура по медицине — сразу хирург', r.old);
        check(r.oldB && r.oldB.T && !r.oldB.why.length, '3. старый бакалавриат: хирург через ординатуру (раньше закрыт)', r.oldB);
        check(r.st && r.st.T && r.st.T.kind === 'study' && r.st2 && r.st2.title === 'Хирург' && !r.st2.T && Math.abs(r.st2.ratio / r.st2.want - 1) < .12 && Math.abs(r.fc - r.st2.sal) <= 1, '3. ординатура-учёба прошла: «Хирург», зарплата — как у хирурга, прогноз на месяц перехода = факт', r);
        check(!r.nan.length && !errors.length, '3. без NaN и ошибок', [r.nan, errors.slice(0, 3)]);
      }
      await ctx.close();
    }

    // ---------- 4. «Сначала бакалавриат» в США; стаж в профессии; отметки v305 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 3054 });
      const r = await ev(pg, () => {
        __grow(19); __langs(); const out = {}, x = path16(); x.diplomas = [];
        const p = programs16.find(q => q.country === 'us' && q.field === 'medicine' && q.level === 'bachelor' && !q.occupation68 && !q.track45 && typeof specChoices295 === 'function' && specChoices295(q).includes('genmed'));
        out.p = p && p.id;
        if (p) { out.why = admission16(p).why; __dip({ field: 'arts', level: 'bachelor' }); out.why2 = admission16(p).why; x.diplomas = []; }
        // стаж: «Оператор кино и телевидения» — год ассистентом оператора (жизнь с 305)
        out.life = s.prof305 || null;
        out.cam = jobEligibility16(__fake('cameraOperator')).why;
        x.experience.jobs.camera = 12; out.cam2 = jobEligibility16(__fake('cameraOperator')).why;
        x.experience.jobs.camera = 0; const keep = s.prof305; delete s.prof305; out.cam3 = jobEligibility16(__fake('cameraOperator')).why; s.prof305 = keep;
        // отметка v305 у новой заявки
        const q = programs16.find(q => q.country === 'us' && q.field === 'arts' && q.level === 'bachelor');
        s.cash = 1e7; const t = toast; toast = () => {}; try { apply16(q.id); } finally { toast = t; }
        out.app = x.applications.at(-1) && { p: x.applications.at(-1).program, v305: x.applications.at(-1).v305 };
        return out;
      });
      if (r.error) check(false, '4. сценарий', r);
      else {
        check(r.p && r.why && r.why.some(w => /^Сначала нужен первый диплом: на «Лечебное дело» в США/.test(w)) && r.why2 && !r.why2.some(w => /первый диплом/.test(w)), '4. us: на «Лечебное дело» — только с первым дипломом', r);
        check(r.life && r.life.life === 1 && r.cam.some(w => /^Нужен стаж: 1 год — ассистент оператора/.test(w)) && !r.cam2.some(w => /стаж/.test(w)) && !r.cam3.some(w => /стаж/.test(w)), '4. «Оператор кино и телевидения»: год ассистентом оператора (в жизни с 305; прежние жизни — как раньше)', r);
        check(r.app && r.app.v305 === 1, '4. новая заявка получает v305', r.app);
        check(!errors.length, '4. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }

    // ---------- 5. 295.2: зарплата вакансии не зависит от соседних профессий; вилка; выборка доски ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3055 });
      const r = await ev(pg, () => {
        __grow(30); const out = {}, x = path16();
        const sal = f => { Object.assign(x.view, { country: 'de', field: f, format: 'near', page: 0 }); x.marketKey = null; makeVacancies16(); const m = {}; for (const v of x.vacancies) if ((v.fraction28 ?? 1) === 1 && !v.entry45 && !v.trainee305) m[v.profession] = v.salary; return m; };
        const a = sal('business');
        const i = professions16.findIndex(p => p.field === 'business');
        const extra = { ...professions16[i], id: 'zz305', title: 'Проверка 305', salary: 1 };
        professions16.splice(i, 0, extra);
        const b = sal('business');
        professions16.splice(i, 1);
        out.same = Object.keys(a).filter(k => k in b).every(k => a[k] === b[k]);
        out.diff = Object.keys(a).filter(k => a[k] !== b[k]).map(k => [k, a[k], b[k]]);
        out.band = Object.entries(a).every(([k, v]) => { const p = profession16(k), w = vacancyWage97('de', residenceCity()) * p.salary; return v >= w * .8 - 1 && v <= w * 1.5 + 1; });
        // выборка: искусство — 26 профессий в игре, на доске не больше 12; нынешняя работа — всегда
        Object.assign(x.view, { country: 'de', field: 'arts', format: 'near', page: 0 }); x.marketKey = null;
        s.job = generateJob(); s.job.professionId = 'stagehand'; s.job.title = 'Рабочий сцены';
        makeVacancies16();
        const ps = [...new Set(x.vacancies.filter(v => !v.campus31).map(v => v.profession))];
        out.arts = { n: ps.length, own: ps.includes('stagehand'), total: professions16.filter(p => p.field === 'arts').length };
        x.marketKey = null; makeVacancies16(); out.stable = JSON.stringify([...new Set(x.vacancies.map(v => v.profession))]) === JSON.stringify(ps);
        Object.assign(x.view, { field: 'medicine' }); x.marketKey = null; makeVacancies16();
        out.med = [...new Set(x.vacancies.map(v => v.profession))].length;
        out.medTotal = professions16.filter(p => p.field === 'medicine').length; /* 346: медицина — 11 профессий */
        return out;
      });
      if (r.error) check(false, '5. сценарий', r);
      else {
        check(r.same, '5. новая профессия в направлении не сдвигает зарплату соседних', r.diff);
        check(r.band, '5. зарплата вакансии — в вилке 275.24 начальной ступени (0,8…1,5)', r);
        check(r.arts.total > 12 && r.arts.n <= 12 && r.arts.own && r.stable, '5. доска «Искусство»: не больше 12 профессий за квартал (из ' + r.arts.total + '), нынешняя — всегда, выборка не меняется до нового квартала', r.arts);
        check(r.medTotal <= 12 && r.med === r.medTotal, '5. маленькое направление (до 12 профессий) — без выборки', [r.med, r.medTotal]);
        check(!errors.length, '5. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }

    // ---------- 6. Срочные договоры: доля по стране, решение работодателя, прогноз, поиск после потери работы ----------
    for (const cc of ['es', 'us', 'de']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 3056 });
      const r = await ev(pg, () => {
        __grow(48); __langs(); const out = {}, x = path16();
        let n = 0, f = 0;
        for (let i = 0; i < 600; i++) { const v = { id: 'vac-share-' + i, profession: i % 2 ? 'retail' : 'warehouse', country: s.country }; vacancyContract45(v); n++; if (v.contract45.type === 'fixed') f++; }
        out.share = f / n;
        out.lay = layoffRisk231({ finance: 70, size: 'medium' });
        // работа по срочному договору, конец через 3 мес.
        const v = __fake('retail'); v.contract45 = { type: 'fixed', months: 12 };
        const outs = [];
        for (let k = 0; k < 12; k++) {
          __hire({ ...v, id: v.id + '-' + k });
          const q = s.job.contract45; q.until = s.clock.ticks + 3; q.started = s.clock.ticks - 9 - k;
          const o = typeof outcome305 === 'function' ? outcome305() : null;
          const fcEnd = (() => { const t0 = s.clock.ticks; s.clock.ticks = q.until; try { return contractEnds27530(); } finally { s.clock.ticks = t0; } })();
          x.search = false; s.jobSearch.enabled = false; const L0 = s.log.length;
          __month(); __month(); __month();
          const end = !s.job;
          if (!end) { __month(); }
          outs.push({ o: o && o.res, fcEnd, ended: !s.job, type: s.job?.contract45?.type, search: x.search, log: s.log.slice(0, s.log.length - L0).map(e => e.title).filter(t => /Договор|договор/.test(t)) });
          if (outs.length >= 3 && new Set(outs.map(q => q.o)).size >= 2) break;
        }
        out.outs = outs;
        // сокращение — поиск включается сам
        __hire({ ...v, id: v.id + '-lay', contract45: { type: 'permanent', months: null } }); x.search = false; s.jobSearch.enabled = false;
        const c = company18(); c.history.push({ tick: s.clock.ticks, type: 'redundancy' });
        x.experience.employment.push({ type: 'redundancy', employerId: c.id, title: s.job.title, end: s.clock.ticks });
        s.job = null; __month();
        out.laySearch = { search: x.search, view: x.searchView78 && x.searchView78.field };
        out.nan = __nan();
        return out;
      });
      if (r.error) { check(false, '6. ' + cc + ': сценарий', r); await ctx.close(); continue; }
      const want = { es: [.3, .5] /* 331.1: Испания с 2022 — 0,3 × «с улицы» 1,25 */, us: [0, .15], de: [.3, .55] }[cc];
      check(r.share >= want[0] && r.share <= want[1], '6. ' + cc + ': доля срочных у мест «с улицы» ' + Math.round(r.share * 100) + '%', r.share);
      note(cc + ': ' + r.outs.map(o => o.o + (o.ended ? '→конец' : '→' + o.type) + (o.search ? ' (поиск)' : '')).join(', '));
      check(r.outs.length && r.outs.every(o => o.o && (o.o === 'end') === o.ended && o.fcEnd === (o.o === 'end')), '6. ' + cc + ': решение работодателя — то, что видел прогноз (contractEnds27530)', r.outs);
      check(r.outs.every(o => o.o !== 'end' || o.search) && r.outs.every(o => o.log.length >= 1), '6. ' + cc + ': записи о договоре; не продлят — поиск включён', r.outs);
      check(r.laySearch.search && r.laySearch.view === 'service', '6. ' + cc + ': после сокращения фоновый поиск включается сам (направление прежней работы)', r.laySearch);
      check(!r.nan.length && !errors.length, '6. ' + cc + ': без NaN и ошибок', [r.nan, errors.slice(0, 3)]);
      if (cc === 'us') { global.__layUS = r.lay; } if (cc === 'de') check(global.__layUS > r.lay * 2, '6. сокращения: в США чаще, чем в Германии', [global.__layUS, r.lay]);
      await ctx.close();
    }
    // ---------- 7. Первая работа: ни разу не работали и не ищете — через 3 месяца поиск включается сам ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'it', seed: 3057 });
      const r = await ev(pg, () => {
        const out = {}, x = path16();
        x.study = null; x.search = false; s.jobSearch.enabled = false; s.job = null; x.experience.employment = []; x.experience.total = 0;
        const months = []; for (let k = 0; k < 4; k++) { __month(); months.push({ search: x.search, idle: s.jobs305 && s.jobs305.idle }); }
        out.months = months; out.view = x.searchView78 && { field: x.searchView78.field, format: x.searchView78.format, country: x.searchView78.country };
        out.log = s.log.filter(e => e.title === 'Поиск первой работы').map(e => e.text);
        // выключили сами — больше не включается
        x.search = false; s.jobSearch.enabled = false; for (let k = 0; k < 4; k++) __month(); out.after = x.search;
        return out;
      });
      const r2 = await ev(pg, () => { // с дипломом — направление диплома; 17 лет и учёба — нет
        const x = path16(); delete s.jobs305; delete x.searchView78; delete x.searchTouched305; x.search = false; s.jobSearch.enabled = false; x.diplomas = [{ id: 'd-t', field: 'trade', level: 'vocational', country: s.country, title: 'Проверка', university: 'Проверка', year: s.year }];
        for (let k = 0; k < 3; k++) __month(); const a = { search: x.search, field: x.searchView78 && x.searchView78.field };
        delete s.jobs305; x.search = false; s.jobSearch.enabled = false; x.study = { program: programs16[0].id, status: 'active', progress: 0 };
        for (let k = 0; k < 4; k++) { s.clock.ticks++; s.clock.ticks--; firstCheck305(); } const b = x.search; x.study = null;
        delete s.jobs305; const age = s.age; s.age = 17; for (let k = 0; k < 4; k++) firstCheck305(); const c = x.search; s.age = age;
        return { a, b, c };
      });
      if (r.error || r2.error) check(false, '7. сценарий', [r, r2]);
      else {
        check(!r.months[1].search && r.months[2].search && r.view && r.view.field === 'service' && r.view.format === 'near' && r.log.length === 1, '7. ни разу не работали: на третий месяц поиск включён («Сервис», рядом), запись «Поиск первой работы»', r);
        check(r.after === false, '7. выключили сами — больше не включается', r.after);
        check(r2.a.search && r2.a.field === 'trade' && r2.b === false && r2.c === false, '7. с дипломом — его направление; во время учёбы и до 18 — нет', r2);
        check(!errors.length, '7. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
    // ---------- 8. Проверка 305: неполная ставка, дипломы 295, стажёр после срока, «сначала бакалавриат» по заявке ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3058 });
      const r = await ev(pg, () => {
        __grow(26); __langs(); const out = {}, x = path16();
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 }); x.licenses = ['doctor:nl'];
        __vac('doctor'); const v = x.vacancies.find(q => q.profession === 'doctor' && q.fraction28 === .5);
        __hire(v); out.half = s.job && { T: !!s.job.trainee305 };
        let g = 0; while (s.job?.trainee305 && g++ < 60) __month();
        out.conv = { g, title: s.job?.title, done: x.resid305done && Object.keys(x.resid305done.doctor || {}), exp: x.experience.jobs.doctor };
        s.job = null; s.workHours = null; const v2 = __vac('doctor'); out.again = v2 && { title: v2.title, T: !!v2.trainee305 };
        // два диплома 295 (до 305): бакалавриат и магистратура права в России — магистратура открывала адвоката и до 305
        s.country = 'ru'; s.citizenship = 'ru'; s.citizenships = ['ru'];
        x.diplomas = [{ id: 'b', field: 'law', level: 'bachelor', v295: 1, spec295: 'law', country: 'ru', title: 'П', university: 'П', year: s.year - 3 }, { id: 'm', field: 'law', level: 'master', v295: 1, spec295: 'law', country: 'ru', title: 'П', university: 'П', year: s.year - 1 }];
        x.licenses = ['lawyer:ru']; const v3 = __vac('lawyer', 'ru'); out.two295 = v3 && { title: v3.title, T: !!v3.trainee305 };
        return out;
      });
      if (r.error) check(false, '8. сценарий', r);
      else {
        check(r.half && r.half.T && r.conv.title === 'Врач' && r.conv.done && r.conv.done.length === 1 && r.again && !r.again.T, '8. ординатура на полставки: срок по календарю, запись «пройдена» — потом место врача, а не новая ординатура', r);
        check(r.two295 && !r.two295.T && r.two295.title === 'Адвокат', '8. дипломы 295 бакалавр + магистр — сразу адвокат, как до 305', r.two295);
        check(!errors.length, '8. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3059 });
      const r = await ev(pg, () => {
        __grow(23); __langs(); const out = {}, x = path16(); x.licenses = [];
        __dip({ field: 'law', level: 'bachelor', v295: 1, spec295: 'law', v305: 1 });
        __hire(__vac('lawyer')); let g = 0; while (s.job?.trainee305 && s.clock.ticks < s.job.trainee305.until && g++ < 40) __month();
        out.T = !!s.job?.trainee305; out.prom = careerChance18('promotion').why.filter(w => /^Во время/.test(w));
        return out;
      });
      check(!r.error && r.T && r.prom.length === 0, '8. стажёр после срока без допуска — не «во время стажировки»: повышения и сокращения как у всех', r);
      check(!errors.length, '8. без ошибок (стажёр)', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 3060 });
      const r = await ev(pg, () => {
        __grow(19); __langs(); const x = path16(); x.diplomas = [];
        const p = programs16.find(q => q.country === 'us' && q.field === 'medicine' && q.level === 'bachelor' && specChoices295(q).includes('genmed'));
        x.applications.push({ id: 'app-old', program: p.id, status: 'accepted', started: s.clock.ticks - 3, v295: 1, spec295: 'genmed', roll: 0, probability: 1 });
        const old = admission16(p).why.filter(w => /первый диплом/.test(w));
        x.applications.at(-1).v305 = 1; const neu = admission16(p).why.filter(w => /первый диплом/.test(w));
        return { old, neu };
      });
      check(!r.error && r.old.length === 0 && r.neu.length === 1, '8. «сначала бакалавриат» — по живой заявке: поданная до 305 — как раньше, с 305 — по её специальности', r);
      check(!errors.length, '8. без ошибок (заявка)', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 9. Поиск первой работы — не мешает решениям игрока; переезд — поиск в новой стране ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3061 });
      const r = await ev(pg, () => {
        const out = {}, x = path16();
        const reset = () => { delete s.jobs305; x.study = null; x.search = false; s.jobSearch.enabled = false; s.job = null; x.experience.employment = []; x.experience.total = 0; delete x.searchView78; delete x.searchTouched305; x.applications = []; s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'prep299'); };
        const run = () => { for (let k = 0; k < 4; k++) __month(); return x.search; };
        reset(); x.searchView78 = { ...x.view }; out.touched = run();
        reset(); task16('prep299', 'Год подготовки · Медицина', 12, { field299: 'medicine', country299: s.country }, 6); out.prep = run();
        reset(); const p = programs16.find(q => q.country === s.country && q.level === 'bachelor'); x.applications.push({ id: 'app-t', program: p.id, status: 'accepted', started: s.clock.ticks, v305: 1 }); out.applied = run();
        reset(); out.plain = run(); out.text = s.log.filter(e => e.title === 'Поиск первой работы').map(e => e.text)[0] || '';
        // переезд: поиск включён в Испании, живёте в Германии — отклики в Германии
        __grow(33); __langs(); s.job = null; x.applications = []; x.jobApplications = [];
        Object.assign(x.view, { country: 'es', field: 'service', format: 'near', page: 0 }); x.search = false; toggleSearch16();
        s.country = 'de'; s.citizenships = ['es', 'de']; s.citizenship = 'es'; s.housing.city = cities.de[0];
        x.lastSearch = -99; x.marketKey = null; const t = toast; toast = () => {}; try { backgroundJobSearch78(); } finally { toast = t; }
        out.moved = { view: x.searchView78.country, apps: [...new Set(x.jobApplications.map(a => a.vacancy.country))] };
        // работа кончилась переездом — через 2 мес. поиск сам
        x.search = false; s.jobSearch.enabled = false; x.jobApplications = [];
        x.experience.employment.push({ title: 'Продавец', profession: 'retail', end: s.clock.ticks, reason: 'relocation' });
        const L0 = s.log.length; __month(); out.m1 = x.search; __month(); out.m2 = x.search;
        out.movedLog = s.log.slice(0, s.log.length - L0).filter(e => e.title === 'Поиск работы на новом месте').map(e => e.text);
        return out;
      });
      if (r.error) check(false, '9. сценарий', r);
      else {
        check(r.touched === false && r.prep === false && r.applied === false && r.plain === true, '9. поиск первой работы: не включается, если поиск уже трогали, во время «Года подготовки» и при принятой учёбе', r);
        check(/^[А-ЯЁ]/.test(r.text) && /«Сервис и гостеприимство»/.test(r.text), '9. текст записи — с заглавной, направление как на экране', r.text);
        check(r.moved.view === 'de' && r.moved.apps.length && r.moved.apps.every(c => c === 'de'), '9. после переезда фоновый поиск откликается в новой стране', r.moved);
        check(r.m1 === false && r.m2 === true && r.movedLog.length === 1 && /в Германии/.test(r.movedLog[0]), '9. работа кончилась переездом — через 2 мес. поиск в новой стране сам, запись', r);
        check(!errors.length, '9. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
