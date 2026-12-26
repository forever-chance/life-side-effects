// Проверки сборки 336 «Удалёнка и география» (remote336-data.js, remote336.js, remote336-win.js).
// Игра раздаётся с диска:  node tools/verify336_remote.js   (BASE=1 — без файлов 336: проверки падают;
// INF=off — без индекса 294).
// 1. Данные и порядок: 25 стран в remote336Country и nomad336, порядок файлов, офлайн, кэш, классы записей.
// 2. Вакансии: удалённых и гибридных — по доле страны и типу профессии; у сервиса гибрид только у профессий с удалёнкой (541).
// 3. Просьба о формате: шанс на кнопке = исход (h2752), Math.random не тратится, отказ — повтор через год, дорога 0.
// 4. Работать из другой страны: согласие руководителя (шанс = исход), переезд прежним путём — работа уезжает с вами
//    (курс и пересчёт, без записи «ушли из-за переезда»); без согласия — работа кончается, как раньше.
// 5. Виза удалённой работы: порог дохода, заявка — permitApplications, решение в срок, разрешение; переезд по ней;
//    местная вакансия разрешение не видит, к ПМЖ не ведёт; пункт «Ожидают ответа» перед концом.
// 6. «Вас просят вернуться в офис»: окно через очередь, прогноз видит новый формат после срока, без ответа — формат
//    сменился сам (прогноз = факт по строке дороги).
// 7. Месяц 336 не тратит случайных чисел игры; отрисовка не пишет; старое сохранение — снимок; без __remote336On под
//    webdriver — как до 336.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

async function page(browser, { country = 'us', gender = 'f', age = '18', seed = 336, on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(([inf, on]) => { if (inf === 'off') window.__inf294Off = true; if (on) window.__remote336On = true; }, [process.env.INF || '', on]);
  await det.install(ctx, { seed });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="remote336[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([c, g, a]) => { for (const [k, v] of [['startAge', a], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, gender, age]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    deathChance258 = () => 0;
    s.cash = 5e6;
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if (s.clock.yearDue) transact('year', rollYear); s.pending = []; if ($('#modal').open) closeModal(); };
    // Работа: та же профессия из вакансий, без выхода через окна (формат office — near).
    window.__job = (prof = 'developer', format = 'near', field = 'computing') => {
      const x = path16(); Object.assign(x.view, { country: s.country, field, format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
      const v = x.vacancies.find(v => v.profession === prof) || x.vacancies[0];
      s.job = { title: v.title, employer: v.employer, professionId: v.profession, salary: v.salary, tenure: 2, format, language: v.language, allowedCountries: [v.country], workplace: { country: v.country, city: v.city, area: v.area } };
      s.workHours = 40; s.jobSearch.enabled = false; return s.job;
    };
    window.__agree = cc => { z336(); const t = s.clock.ticks; (s.remote336.abs ??= {})[cc] = { cc, t, until: t + 12, mul: geoMul336(cc), key: jobKey336() }; return s.remote336.abs[cc]; };
    window.__btns = () => [...$('#modal').querySelectorAll('button')].map(b => ({ t: b.textContent.trim(), d: b.disabled }));
    window.__spy = fn => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; try { fn(); } finally { Math.random = R; } return n; };
  });
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 1. Данные, порядок, офлайн ----------
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = ORD.scripts(html);
  const iD = order.indexOf('remote336-data.js'), iF = order.indexOf('remote336.js'), iW = order.indexOf('remote336-win.js');
  check(!BASE && iD > 0 && iF === iD + 1 && iD > order.indexOf('fertility335.js') && iF < order.indexOf('fixes27590.js') && ORD.tail(order, iF, order.indexOf('bootstrap61.js')), '1. порядок: после fertility335*.js, перед fixes27590*.js и forks306.js', ORD.bad(order, iF, order.indexOf('bootstrap61.js')));
  check(!BASE && iW > 0 && iW < order.indexOf('gate277b.js'), '1. remote336-win.js — до gate277b.js');
  check(ORD.major('remote336.js') === 336, '1. order_check: LATE.remote336 = 336');
  const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
  check(['remote336.js', 'remote336-data.js', 'remote336-win.js'].every(f => assets.includes(f)), '1. офлайн: три файла в offline-assets.json');
  check(require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 89), '1. кэш life-offline-317.89');
  check(/remote336/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '1. text_audit: remote336-data.js в LIVE_DATA');

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 1б–3. Данные, вакансии, просьба о формате ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us' });
      const r = await pg.evaluate(() => {
        const out = {};
        out.loaded = typeof formatMenu336 === 'function' && typeof remote336Country === 'object';
        if (!out.loaded) return out;
        out.noCc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.filter(cc => !remote336Country[cc] || !nomad336[cc]);
        out.badConf = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.filter(cc => !/^[ABC]$/.test(remote336Country[cc].c) || !/^[ABC]$/.test(nomad336[cc].c));
        out.withVisa = Object.keys(nomad336).filter(cc => nomad336[cc].s.length && (typeof countryHidden357 !== 'function' || !countryHidden357(cc))).sort().join(',');
        out.noWhy = Object.keys(nomad336).filter(cc => !nomad336[cc].s.length && !nomad336[cc].why);
        // классы записей
        out.cls = ['Удалёнка согласована', 'Формат прежний', 'Работа переехала с вами', 'Назад в офис', '183 дня', 'Виза удалённой работы · документы поданы'].map(t => recordClass277(t, 'Работа', false));
        out.sketch = ['Соседи по коворкингу', 'Тихая неделя'].map(t => recordClass277(t, 'Общение', false));
        out.pend = pendingClass277.rto336;
        // ---- 2. Вакансии ----
        const x = path16(), cnt = (cc, field, format) => { Object.assign(x.view, { country: cc, field, format, page: 0 }); let n = 0, all = 0; const keep = s.clock.ticks; for (let q = 0; q < 8; q++) { s.clock.ticks = keep + q * 3; x.marketKey = null; makeVacancies16(); n += x.vacancies.length; all += professions16.filter(p => p.field === field && (format !== 'remote' || p.remote)).length; } s.clock.ticks = keep; x.marketKey = null; return n / all; };
        const frac = (cc, prof, fmt) => { let k = 0; for (let i = 0; i < 400; i++)if (vacOk336({ id: 'v336-' + cc + '-' + i, format: fmt, profession: prof, country: cc })) k++; return k / 400; };
        out.vNl = frac('nl', 'marketer', 'remote'); out.vEg = frac('eg', 'marketer', 'remote');
        { Object.assign(x.view, { country: 'us', field: 'business', format: 'remote', page: 0 }); let a = 0, b = 0; const keep = s.clock.ticks;
          for (let q = 0; q < 8; q++) { s.clock.ticks = keep + q * 3; x.marketKey = null; window.__remote336On = false; makeVacancies16(); a += x.vacancies.length; x.marketKey = null; window.__remote336On = true; makeVacancies16(); b += x.vacancies.length; }
          s.clock.ticks = keep; x.marketKey = null; out.vUs = b / a; }
        /* 549: с пачек 440 и 492 у сервиса есть профессии с флагом remote (колл-центр, туризм — гибрид у них законен), а на доске у профессии бывает несколько вакансий — счёт «вакансий на профессию» больше 1. Проверка — по сути: гибрид в сервисе только у профессий с remote, у разработчика в США — почти всегда. */ { Object.assign(x.view, { country: 'us', field: 'service', format: 'hybrid', page: 0 }); const keep = s.clock.ticks; let bad = 0, n = 0; for (let q = 0; q < 8; q++) { s.clock.ticks = keep + q * 3; x.marketKey = null; makeVacancies16(); for (const v of x.vacancies) { n++; if (!profession16(v.profession)?.remote) bad++; } } s.clock.ticks = keep; x.marketKey = null; out.hService = bad; out.hServiceN = n; } out.hIt = frac('us', 'developer', 'hybrid');
        Object.assign(x.view, { country: s.country, field: 'computing', format: 'near' }); x.marketKey = null;
        // ---- 3. Просьба о формате ----
        __job('developer', 'near');
        out.p = { hybrid: fmtOdds336('hybrid'), remote: fmtOdds336('remote') };
        formatMenu336(); out.btns = __btns(); closeModal();
        const t = s.clock.ticks, n = s.remote336?.fmtN || 0, roll = h2752('336|fmt|' + t + '|remote|' + (n + 1));
        let res; out.rand = __spy(() => { res = askFormat276('remote'); });
        out.res = res; out.expect = roll < out.p.remote; out.fmt = s.job.format;
        out.road = week276().lines.find(l => l.key === 'work')?.road ?? null;
        if (!res) { formatMenu336(); out.again = __btns().find(b => /Попросить удалёнку/.test(b.t)); closeModal(); }
        // нагрузка: только то, что делает дорогу короче, с шансом
        s.job.format = 'near'; if (s.time276) s.time276.format = null;
        out.light = lightenOptions276(week276(), () => {}).filter(o => /^Попросить/.test(o.label)).map(o => o.label + ' | ' + o.hint);
        s.job.format = 'remote';
        out.lightR = lightenOptions276(week276(), () => {}).filter(o => /^Попросить/.test(o.label)).map(o => o.label);
        // «Вернуться в офис» — всегда да
        askFormat276; out.office = (askFmt336('office'), s.job.format);
        return out;
      });
      if (!r.loaded) check(false, '1–3. файлы 336 не загружены', r);
      else {
        check(!r.noCc.length && !r.badConf.length, '1. все 25 стран в remote336Country и nomad336, уверенность A/B/C', r);
        check(r.withVisa === 'ae,ar,br,ca,es,id,it,jp,ke,kr,kz,mx,ph,th,tr,za' /* 399: и ph — виза цифрового кочевника (указ 2023, 397); 387: и ae — Virtual Working Programme Дубая 2020 (384);  360: и kz — Neo Nomad 2024; 372: и ke — Digital Nomad Work Permit 2024 (366); 376: и ar — Residente Nómada Digital 2022 (374) */ && !r.noWhy.length, '1. визы: ar br ca es id it jp ke kr kz mx th tr za; у остальных — почему нет', r.withVisa);
        check(r.cls.every(c => c === 'answer') && r.sketch.every(c => c === 'sketch') && r.pend === 'answer', '1. классы записей и окна (director277-data.js)', r);
        check(r.vNl > r.vEg + .3 && r.vNl > .5 && r.vEg < .3, '2. удалённых вакансий в Нидерландах больше, чем в Египте (доля страны × тип)', { nl: r.vNl, eg: r.vEg });
        check(r.vUs > .2 && r.vUs < .8, '2. фильтр «Удалённо» в своей стране: часть профессий в квартал', r.vUs);
        check(r.hService === 0 && r.hServiceN > 0 && r.hIt > .9, '2. гибрид: в сервисе — только у профессий с удалёнкой, у разработчика в США — почти всегда', { svc: r.hService, n: r.hServiceN, it: r.hIt });
        const bR = r.btns.find(b => /^Попросить удалёнку/.test(b.t)), bH = r.btns.find(b => /^Попросить гибрид/.test(b.t));
        check(bR && bR.t.includes('шанс ' + Math.round(r.p.remote * 100) + '%') && bH && bH.t.includes('шанс ' + Math.round(r.p.hybrid * 100) + '%'), '3. «Формат работы»: шанс на кнопке', r.btns);
        check(r.res === r.expect && r.rand === 0, '3. исход просьбы = h2752 < шанса, Math.random не тратится', r);
        check(r.res ? r.fmt === 'remote' && r.road === 0 : r.again?.d && /снова — с /.test(r.again.t), '3. да — удалёнка и дорога 0; нет — серая с датой повтора', r);
        check(r.light.length === 2 && r.light.every(x => /шанс \d+%/.test(x)), '3. «Нагрузка»: просьбы с шансом', r.light);
        check(!r.lightR.length, '3. с удалёнки «Нагрузка» не предлагает гибрид (дорога длиннее)', r.lightR);
        check(r.office === 'near', '3. «Вернуться в офис» — сразу', r.office);
      }
      check(!errors.length, '1–3. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Работать из другой страны: ЕС, без визы ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof abAsk336 !== 'function') return { none: 1 };
        __job('developer', 'remote');
        const sal0 = s.job.salary, title = s.job.title;
        out.basis = basis336('es'); out.p = abOdds336('es');
        abCard336('es'); out.btns = __btns(); closeModal();
        const t = s.clock.ticks, n = (s.remote336?.abN || 0) + 1, roll = h2752('336|ab|es|' + t + '|' + n);
        let yes; out.rand = __spy(() => { yes = abAsk336('es'); });
        out.yes = yes; out.expect = roll < out.p;
        if (!yes) { s.remote336.abNo = {}; __agree('es'); }
        const mul = s.remote336.abs.es.mul;
        abCard336('es'); out.btns2 = __btns().map(b => b.t); closeModal();
        out.loss = moveLoss27578('nomad336', 'es~0', { country: 'es', city: cities.es[0] }).map(o => o.text);
        out.queued = queueMove68('nomad336', 'es~0', 'room');
        const task = s.clock.tasks.find(t => t.kind === 'pathMove');
        if (task) { finishMove16(task); task.state = 'completed'; }
        out.country = s.country; out.job = s.job ? { t: s.job.title, f: s.job.format, sal: s.job.salary, r: s.job.remote336 } : null;
        out.expSal = Math.round(sal0 * fxRate86('de', 'es') * mul);
        out.empRec = path16().experience.employment.filter(e => e.reason === 'relocation').length;
        out.rec = s.log.slice(0, 6).map(e => e.title);
        // без согласия — работа кончается, как раньше
        s.remote336.abs = {};
        out.queued2 = queueMove68('nomad336', 'fr~0', 'room');
        const t2 = s.clock.tasks.find(t => t.kind === 'pathMove' && t.country === 'fr');
        if (t2) finishMove16(t2);
        out.c2 = s.country; out.job2 = !!s.job; out.emp2 = path16().experience.employment.filter(e => e.reason === 'relocation').length;
        return out;
      });
      if (r.none) check(false, '4. файлы 336 не загружены');
      else {
        check(r.basis === 'eu', '4. Испания для гражданки Германии — свобода передвижения', r.basis);
        check(r.btns.some(b => /^Спросить руководителя/.test(b.t) && b.t.includes('согласие ' + Math.round(r.p * 100) + '%')), '4. карточка страны: согласие руководителя — шанс на кнопке', r.btns);
        check(r.yes === r.expect && r.rand === 0, '4. ответ руководителя = h2752 < шанса, Math.random не тратится', r);
        check(r.btns2.some(b => /^Переехать · /.test(b)), '4. после согласия — «Переехать · Город»', r.btns2);
        check(r.loss.some(t => /уедет с вами/.test(t)), '4. окно переезда: «работа уедет с вами»', r.loss);
        check(r.queued && r.country === 'es' && r.job && r.job.f === 'remote' && Math.abs(r.job.sal - r.expSal) <= 1 && r.job.r?.emp === 'de' && r.empRec === 0, '4. переезд: работа уехала с вами, зарплата по курсу и пересчёту, без записи «ушли из-за переезда»', r);
        check(r.rec.includes('Работа переехала с вами'), '4. запись «Работа переехала с вами»', r.rec);
        check(r.queued2 && r.c2 === 'fr' && !r.job2 && r.emp2 === 1, '4. без согласия работа при переезде кончается, как раньше', r);
      }
      check(!errors.length, '4. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Виза удалённой работы ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof nvQuote336 !== 'function') return { none: 1 };
        __job('developer', 'remote');
        out.basis = basis336('es');
        out.why0 = nvQuote336('es').why;
        const t = s.clock.ticks;
        s.remote336 = s.remote336 || z336();
        __agree('es');
        // порог дохода: зарплата ниже — причина
        const sal = s.job.salary; s.job.salary = 1000;
        out.whyLow = nvQuote336('es').why; s.job.salary = sal;
        const q = nvQuote336('es'); out.q = { why: q.why, fee: q.fee, thr: q.thr, have: q.have, p: q.p };
        nomadMenu336('es'); out.btns = __btns(); closeModal();
        const cash0 = s.cash;         out.applied = nvApply336('es'); out.paid = cash0 - s.cash;
        const a = path16().permitApplications.find(a => a.kind === 'nomad336');
        if (!a) return { ...out, noApp: 1 };
        out.app = a ? { st: a.status, due: a.due, p: a.probability, roll: a.roll } : null;
        out.pending = nvQuote336('es').why;
        for (let i = 0; i < 2 && a.status === 'submitted'; i++) __month();
        out.st = a.status; out.expect = a.roll < a.probability ? 'approved' : 'rejected';
        if (a.status !== 'approved') { a.status = 'approved'; path16().permits.push({ id: 'nomad336p-x', country: 'es', basis: 'nomad336', source: 'es', work: true, workHours: 80, study: true, start: s.clock.ticks, expires: s.clock.ticks + 36, nomad336: 1 }); }
        out.src = permitSource16('nomad336', 'es~1', 'es');
        out.queued = queueMove68('nomad336', 'es~1', 'room');
        const task = s.clock.tasks.find(t => t.kind === 'pathMove');
        if (task) finishMove16(task);
        out.country = s.country; out.city = residenceCity(); out.city1 = cities.es[1]; out.job = s.job?.format;
        out.workOk = permission16('es', 'work');
        // местная вакансия: разрешение кочевника не в счёт
        const x = path16(); Object.assign(x.view, { country: 'es', field: 'computing', format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
        const v = x.vacancies[0]; out.localHours = rights31('es', v).hours;
        x.jobApplications.push({ id: 'ja336', vacancy: { ...v }, status: 'accepted' });
        const keepJob = s.job; startJob16('ja336'); out.localStart = s.job === keepJob;
        out.settle = settlementQuote124().reasons.join(' | ');
        // пункт перед концом визы
        const P = nomadPermit336('es'); P.expires = s.clock.ticks + 2;
        out.item = decisionItems24().find(i => i.ref?.kind === 'remote336')?.title || null;
        return out;
      });
      if (r.none || r.noApp) check(false, '5. файлы 336 не загружены или заявки нет', r);
      else {
        check(r.basis === 'nomad' && /согласие руководителя/.test(r.why0), '5. США → Испания: виза удалённой работы, сначала согласие руководителя', r);
        check(/Доход ниже порога/.test(r.whyLow), '5. доход ниже порога — причина с суммой', r.whyLow);
        check(!r.q.why && r.q.have >= r.q.thr && r.q.fee > 0, '5. порог пройден, цена есть', r.q);
        check(r.btns.some(b => /^Подать на визу/.test(b.t) && !b.d && b.t.includes('шанс 90%')), '5. «Подать на визу» с ценой и шансом', r.btns);
        check(r.applied && Math.abs(r.paid - r.q.fee) < 1 && r.app?.st === 'submitted', '5. заявка: цена на кнопке = списание, запись в permitApplications', r);
        check(r.pending === 'Заявка уже рассматривается', '5. вторая заявка — нельзя, пока рассматривают', r.pending);
        check(r.st === r.expect, '5. решение в срок — по броску при подаче', r);
        check(r.src && r.queued && r.country === 'es' && r.city === r.city1 && r.job === 'remote', '5. переезд по визе в выбранный город, работа с вами', r);
        check(r.workOk && r.localHours === 0 && r.localStart, '5. по визе — работать на прежнего работодателя; местная вакансия разрешение не видит, выйти нельзя', r);
        check(/постоянному проживанию не ведёт/.test(r.settle), '5. виза к ПМЖ не ведёт', r.settle);
        check(r.item === 'Виза удалённой работы заканчивается', '5. пункт «Ожидают ответа» перед концом визы', r.item);
      }
      check(!errors.length, '5. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. «Вас просят вернуться в офис» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'kr' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof rtoStart336 !== 'function') return { none: 1 };
        __job('developer', 'remote');
        __month(); // снимок
        const z = s.remote336; z.t0 -= 24; z.fmtT = null; z.rtoLast = null;
        // найти месяц, когда сработает (h2752 по тику)
        let t0 = null;
        for (let i = 0; i < 400 && t0 == null; i++) { const t = s.clock.ticks + 1; s.pending = []; advanceMonth(); if (s.remote336.rto) t0 = t; else { if (s.clock.yearDue) transact('year', rollYear); if ($('#modal').open) closeModal(); } }
        out.t0 = t0; const R = s.remote336.rto;
        out.R = R ? { until: R.until, target: R.target, from: R.from } : null;
        out.q = s.pending.some(q => q.type === 'rto336') || ($('#modal').open && /Вас просят вернуться в офис/.test($('#modal').textContent));
        if (!R) return out;
        if ($('#modal').open) closeModal();
        resolvePending(); out.title = $('#modal').querySelector('h2,h3')?.textContent || ''; out.btns = __btns().map(b => b.t);
        closeModal(); s.pending = [];
        out.item = decisionItems24().find(i => i.ref?.kind === 'remote336')?.title || null;
        // прогноз: на месяцы после срока — новый формат
        const T = s.clock.ticks, road = () => (lines27514().out.find(l => l.id === 'commute')?.v || 0);
        out.fc = []; for (let k = 1; k <= 5; k++)out.fc.push([T + k, at27514(k, () => s.job.format)]);
        out.road = [at27514(1, road), at27514(5, road)];
        out.fact = [];
        const mf = monthlyFinance; let seen = null; monthlyFinance = function (...a) { seen = s.job.format; return mf.apply(this, a); };
        for (let k = 1; k <= 5; k++) { __month(); out.fact.push([s.clock.ticks, seen]); }
        monthlyFinance = mf;
        out.done = R.done; out.rec = s.log.slice(0, 8).map(e => e.title);
        return out;
      });
      if (r.none) check(false, '6. файлы 336 не загружены');
      else {
        check(r.t0 != null && r.R && r.q, '6. сцена «Вас просят вернуться в офис» приходит окном через очередь', r);
        if (r.R) {
          check(r.title === 'Вас просят вернуться в офис' && r.btns.some(b => /^Попросить исключение/.test(b) && /шанс \d+%/.test(b)), '6. окно: согласиться, исключение с шансом, искать, позже', r.btns);
          check(r.item === 'Вас просят вернуться в офис', '6. пункт «Ожидают ответа» до срока', r.item);
          check(JSON.stringify(r.fc) === JSON.stringify(r.fact), '6. прогноз = факт: формат, с которым считается месяц', { fc: r.fc, fact: r.fact });
          check(r.road[0] === 0 && r.road[1] > 0, '6. прогноз: строка дороги появляется после срока', r.road);
          check(r.done === 'late' && r.rec.includes('Назад в офис'), '6. без ответа — формат сменился сам, запись', r);
        }
      }
      check(!errors.length, '6. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Случайные числа, отрисовка, снимок, выключено под webdriver ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof month336 !== 'function') return { none: 1 };
        __job('developer', 'remote');
        out.snap0 = s.remote336 ? s.remote336.t0 : 'none';
        let calls = 0;
        for (let i = 0; i < 30; i++) { __month(); s.remote336.mt = null; calls += __spy(() => month336()); }
        out.calls = calls; out.t0 = s.remote336.t0;
        const before = JSON.stringify(s); render(); formatMenu336(); closeModal(); abroadMenu336(); closeModal(); abCard336('jp'); closeModal(); nomadMenu336('jp'); closeModal();
        out.same = JSON.stringify(s) === before;
        return out;
      });
      if (r.none) check(false, '7. файлы 336 не загружены');
      else {
        check(r.snap0 === 'none' && Number.isFinite(r.t0), '7. состояние заводит месяц (первый — снимок)', r);
        check(r.calls === 0, '7. месяц 336 не тратит случайных чисел игры', r.calls);
        check(r.same, '7. отрисовка и окна 336 ничего не пишут');
      }
      check(!errors.length, '7. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 8. После проверки Опус xhigh ----------
    // 8а. Валюта работы, уехавшей с вами: место работы — страна жительства, вилка 275.24 и «нынешняя» 297 — в её валюте;
    //     обратно в страну работодателя — прежнее место и валюта.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof keepRun336 !== 'function') return { none: 1 };
        s.age = 30; __job('developer', 'remote'); s.citizenships = [...new Set([...(s.citizenships || []), s.country, 'jp'])];
        out.sal0 = s.job.salary; out.top0 = band27524Of(s.job).max / s.job.salary; company18(); out.perkBefore = JSON.stringify(jobPerk284());
        __agree('jp'); const mul = s.remote336.abs.jp.mul;
        queueMove68('nomad336', 'jp~0', 'room'); const tk = s.clock.tasks.find(t => t.kind === 'pathMove'); finishMove16(tk); tk.state = 'completed';
        out.c = s.country; out.job = !!s.job;
        if (!s.job) return out;
        out.wp = s.job.workplace.country; out.emp = emp336(); out.sal = s.job.salary; out.exp = Math.round(out.sal0 * fxRate86('de', 'jp') * mul);
        const b = band27524Of(s.job); out.band = { c: b.country, top: b.max / s.job.salary };
        out.cur = curPay297(); out.atTop = atTop27524(s.job); out.over = over27524(s.job);
        out.inb = []; for (let k = 1; k < 80 && out.inb.length < 3; k++) { const v = inboundBuild297(s.clock.ticks + k); if (v) out.inb.push(v.salary / s.job.salary); }
        out.office = fmtWhy336('office');
        // 336.2: читатели про работодателя видят его страну (Германию), а не страну жительства
        const seen = {}; const rw = row305, sc = slotChance299;
        row305 = cc => { seen.r305 = cc; return rw(cc); }; slotChance299 = (cc, ...a) => { seen.slot = cc; return sc(cc, ...a); };
        const ct0 = s.job.contract45; s.job.contract45 = { type: 'fixed', started: s.clock.ticks - 6, until: s.clock.ticks + 6 };
        try { outcome305(); } catch (e) {} s.job.contract45 = ct0; try { slotOpen299(); } catch (e) {}
        row305 = rw; slotChance299 = sc;
        out.seen = seen; out.cc302 = cc302(); out.perk = JSON.stringify(jobPerk284()); out.perk0 = out.perkBefore;
        const ws = circleScopes48().find(k => k.kind === 'work'); out.circle = ws ? { c: ws.country, i: ws.international } : null;
        const co = s.job.company18, L0 = jobs305.de.lay, L1 = jobs305.jp.lay;
        jobs305.de.lay = 1; const a1 = layoffRisk231(co); jobs305.de.lay = 2; const a2 = layoffRisk231(co); jobs305.de.lay = L0; jobs305.jp.lay = L1;
        out.lay = a1 > 0 ? a2 / a1 : null;
        const name0 = co?.name; delete s.job.company18; out.coName = company18()?.name === name0;
        // обратно в Германию — без нового согласия
        queueMove68('nomad336', 'de~0', 'room'); const tk2 = s.clock.tasks.find(t => t.kind === 'pathMove' && t.country === 'de'); if (tk2) { finishMove16(tk2); tk2.state = 'completed'; }
        out.recBack = s.log.slice(0, 4).map(e => e.text).join(' | ');
        out.back = s.job ? { c: s.country, wp: s.job.workplace.country, r: !!s.job.remote336, sal: s.job.salary } : null;
        return out;
      });
      if (r.none) check(false, '8а. файлы 336 не загружены');
      else {
        check(r.c === 'jp' && r.job && r.wp === 'jp' && r.emp === 'de' && Math.abs(r.sal - r.exp) <= 2, '8а. работа в Японии: место — страна жительства, работодатель — Германия, зарплата в иенах', r);
        check(r.band?.c === 'jp' && r.cur === r.sal && !r.over && r.band.top >= 1, '8а. вилка и «нынешняя» 297 — в иенах, без «выше вилки»', r);
        check(r.inb.every(x => x > .5 && x < 2), '8а. входящее 297 — в разумных пределах от нынешней, а не ×100', r.inb);
        check(r.seen.r305 === 'de' && r.seen.slot === 'de' && r.cc302 === 'de', '8а. 305, 299 и часы 302 — по стране работодателя', r.seen);
        check(r.circle && r.circle.c === 'de' && r.circle.i === true, '8а. круг коллег — работодатель в Германии, международный', r.circle);
        check(r.perk === r.perk0 && Math.abs(r.lay - 2) < 1e-9 && r.coName, '8а. ДМС не перебрасывается, сокращения — по Германии, название работодателя прежнее', r);
        check(/Работа «/.test(r.recBack), '8а. «Работа «…» переехала вместе с вами обратно»', r.recBack);
        check(r.office === 'Офис — в другой стране', '8а. «Вернуться в офис» — серая: офис в другой стране', r.office);
        check(r.back && r.back.c === 'de' && r.back.wp === 'de' && !r.back.r && Math.abs(r.back.sal / r.sal0 - 1) < .02, '8а. обратно в страну работодателя: прежнее место, евро, пересчёт снят', { back: r.back, sal0: r.sal0 });
      }
      check(!errors.length, '8а. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
    // 8б. Виза: местная работа — только через рабочее разрешение (жить можно); возвращение crisis29 в страну работодателя;
    //     подписи визы; пункт «Разрешение · Страна» после постановки переезда; продление в Испании.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof noNomadWork336 !== 'function') return { none: 1 };
        s.age = 30; __job('developer', 'remote'); __agree('es');
        const x = path16(), t = s.clock.ticks;
        x.permitApplications.push({ id: 'nomad336-t', kind: 'nomad336', source: 'es', country: 'es', status: 'approved', probability: .9, roll: .1, due: t, started: t });
        x.permits.push({ id: 'nomad336p-x', country: 'es', basis: 'nomad336', source: 'es', work: true, workHours: 80, study: true, start: t, expires: t + 36, nomad336: 1 });
        out.covered = permitCovered128('work', 'es');
        out.item0 = decisionActive24({ kind: 'permit', id: 'nomad336-t' });
        queueMove68('nomad336', 'es~0', 'room'); const tk = s.clock.tasks.find(t => t.kind === 'pathMove');
        out.item1 = decisionActive24({ kind: 'permit', id: 'nomad336-t' });
        finishMove16(tk); tk.state = 'completed';
        out.c = s.country; out.job = s.job?.format;
        Object.assign(x.view, { country: 'es', field: 'business', format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
        const v = x.vacancies[0], R31 = rights31('es', v);
        out.local = { reside: R31.reside, hours: R31.hours, route: documentRoute45(v), why: jobEligibility16(v).why.join('; ') };
        out.docs = /Виза удалённой работы/.test(mobilityView16()) && !/nomad336/.test(mobilityView16());
        // продление в Испании: 36 из 60 — ещё 24
        { const P = x.permits.find(p => p.id === 'nomad336p-x'); P.expires = s.clock.ticks + 2; P.start = P.expires - 36; }
        const q = nvQuote336('es'); out.renew = { why: q.why, renew: q.renew, m: q.months };
        // возвращение в страну гражданства = страну работодателя
        x.permits.find(p => p.id === 'nomad336p-x').expires = s.clock.ticks;
        out.cause = workCause2756().text;
        requestReturn29('us'); out.retText = $('#modal').textContent;
        const btn = [...$('#modal').querySelectorAll('button')].find(b => /Подтвердить|Организовать|Вернуться|Оформить/.test(b.textContent));
        if (btn) btn.click(); if ($('#modal').open) closeModal();
        const rt = s.clock.tasks.find(t => t.returnId); if (rt) finishTask(rt);
        out.ret = { c: s.country, job: s.job ? s.job.format : null, wp: s.job?.workplace?.country, emp: path16().experience.employment.filter(e => ['relocation', 'Возвращение'].includes(e.reason)).length };
        return out;
      });
      if (r.none) check(false, '8б. файлы 336 не загружены');
      else {
        check(r.covered === false, '8б. рабочее разрешение не «покрыто» визой удалённой работы', r.covered);
        check(r.item0 === true && r.item1 === false, '8б. пункт «Разрешение · Испания» уходит, когда переезд поставлен', r);
        check(r.c === 'es' && r.job === 'remote' && r.local.reside && r.local.hours === 0 && !/основания проживания/.test(r.local.why), '8б. с визой жить можно, местная работа — через разрешение по офферу', r.local);
        check(r.docs, '8б. «Документы»: «Виза удалённой работы», а не nomad336');
        check(r.renew.renew && !r.renew.why && r.renew.m === 24, '8б. Испания: продление на оставшиеся 24 из 60 мес.', r.renew);
        check(r.cause === 'закончилась виза удалённой работы', '8б. «Нет права работать»: причина словами', r.cause);
        check(/вернётся с вами/.test(r.retText) && !/Работа за рубежом закончится/.test(r.retText), '8б. окно возвращения: работа вернётся с вами', r.retText.slice(0, 300));
        check(r.ret.c === 'us' && r.ret.job === 'remote' && r.ret.wp === 'us' && r.ret.emp === 0, '8б. возвращение в страну гражданства (= работодателя) — работа с вами', r.ret);
      }
      check(!errors.length, '8б. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
    // 8в. Переезд вслед за семьёй с питомцами: «Взять с собой» — работа с вами.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof keepRun336 !== 'function') return { none: 1 };
        s.age = 30; __job('developer', 'remote'); __agree('es');
        path16().permits.push({ id: 'nomad336p-p', country: 'es', basis: 'nomad336', source: 'es', work: true, workHours: 80, study: true, start: s.clock.ticks, expires: s.clock.ticks + 36, nomad336: 1 });
        const p = makePet291({ kind: 'cat', key: 'x336' }); if (!s.pets.includes(p)) s.pets.push(p);
        p.household183 = p.household183 || {}; Object.assign(p.household183, { owner: 'player', keeper: 'player', payer: 'player', country: s.country, city: residenceCity() });
        relocateWithFamily('es', null, 0);
        out.modal = $('#modal').open ? $('#modal').textContent.slice(0, 40) : null; out.btns = __btns();
        const btn = [...$('#modal').querySelectorAll('button')].find(b => /^Взять с собой/.test(b.textContent.trim())); if (btn) btn.click();
        out.c = s.country; out.job = s.job ? s.job.format : null;
        return out;
      });
      if (r.none) check(false, '8в. файлы 336 не загружены');
      else check(/Питомцы и переезд/.test(r.modal || '') && r.c === 'es' && r.job === 'remote', '8в. переезд с питомцами («Взять с собой») — работа уехала с вами', r);
      check(!errors.length, '8в. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
    // 8г. Тип по профессии, окно недели, мелочи.
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl' });
      const r = await pg.evaluate(() => {
        const out = {};
        if (typeof type336 !== 'function') return { none: 1 };
        s.age = 30;
        out.onsite = ['dancer', 'stageactor', 'musician', 'stagehand', 'lightingtech', 'restorer', 'cameraOperator', 'librarian', 'store', 'logistics', 'kindergarten', 'teacher', 'lab', 'retail'].filter(id => fmtAllowed336(id, 'hybrid') || vacOk336({ id: 'x', format: 'hybrid', profession: id, country: 'nl' }));
        out.office = ['developer', 'marketer', 'accountant', 'lecturer'].filter(id => !fmtAllowed336(id, 'hybrid'));
        // медсестра: «Формат работы» в окне работодателя не показывается
        __job('nurse', 'near', 'care'); out.nurse = employerOpts2732([], [], () => {}).some(o => /^Формат работы/.test(o.label));
        // «Вернуться в офис» — через окно недели
        __job('developer', 'remote'); let g = null; const G = gate276; gate276 = item => { g = item; return false; };
        askFmt336('office'); gate276 = G; out.gate = g ? { h: g.hours > 0, area: g.area } : null; out.fmtAfterGate = s.job.format;
        // год появления программы
        const y = s.year; s.year = 2025; nomadMenu336('it'); out.itText = $('#modal').textContent; closeModal(); s.year = y;
        // учебное разрешение на 20 ч — «Жить там» не скрывает визу
        const x = path16(), t = s.clock.ticks; x.permits.push({ country: 'br', basis: 'study', work: true, workHours: 20, study: true, expires: t + 24 });
        out.basisStudy = basis336('br'); abCard336('br'); out.visaBtn = __btns().some(b => /^Виза удалённой работы/.test(b.t)); closeModal();
        // согласие не теряется при смене должности; согласия по странам не затирают друг друга
        __agree('es'); s.job.title = s.job.title + ' (старший)'; out.keepTitle = !!abFor336(s.job, 'es');
        __agree('it'); out.both = !!abFor336(s.job, 'es') && !!abFor336(s.job, 'it');
        // переезд, поставленный в последний месяц согласия, держит его
        s.remote336.abs.it.until = s.clock.ticks; out.queued = queueMove68('nomad336', 'it~0', 'room'); s.clock.ticks += 1; out.held = !!abFor336(s.job, 'it'); s.clock.ticks -= 1;
        // ключи бросков — с тиком
        const src = String(nvApply336) + String(rtoOpts336); out.keys = /'nv\|'\+cc\+'\|'\+n\+'\|'\+t/.test(src) && /'rk\|'\+R\.n\+'\|'\+R\.t/.test(src);
        // заявка, поданная до первого месяца 336, решается в срок
        s.remote336.t0 = null; s.remote336.mt = null;
        x.permitApplications.push({ id: 'nomad336-pre', kind: 'nomad336', source: 'jp', country: 'jp', status: 'submitted', probability: 1, roll: 0, due: s.clock.ticks, started: s.clock.ticks, n336: { months: 6 } });
        month336(); out.pre = x.permitApplications.find(a => a.id === 'nomad336-pre').status;
        return out;
      });
      if (r.none) check(false, '8г. файлы 336 не загружены');
      else {
        check(!r.onsite.length && !r.office.length, '8г. гибрид — по профессии: сцена, съёмка, архив, магазин, школа, лаборатория — на месте', r);
        check(r.nurse === false, '8г. медсестра: «Формат работы» в окне работодателя не показывается');
        check(r.gate && r.gate.h && r.gate.area === 'work' && r.fmtAfterGate === 'remote', '8г. «Вернуться в офис» — через окно «Неделя не сходится»', r);
        check(/появится в 2026 году/.test(r.itText), '8г. «программа появится в 2026 году»', r.itText.slice(0, 200));
        check(r.basisStudy === 'nomad' && r.visaBtn, '8г. учебное разрешение на 20 ч: виза удалённой работы видна', r);
        check(r.keepTitle && r.both, '8г. согласие: не теряется при новой должности, по странам — отдельно', r);
        check(r.queued && r.held, '8г. переезд, поставленный при согласии, исполнится и после срока', r);
        check(r.keys, '8г. ключи бросков визы и исключения — с тиком');
        check(r.pre !== 'submitted', '8г. заявка до первого месяца 336 решается в срок', r.pre);
      }
      check(!errors.length, '8г. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us', on: false });
      const r = await pg.evaluate(() => {
        if (typeof on336 !== 'function') return { none: 1 };
        __job('developer', 'near');
        let n = __spy(() => askFormat276('remote'));
        const x = path16(); let a = 0, b = 0; const keep = s.clock.ticks; Object.assign(x.view, { country: 'us', field: 'business', format: 'remote' });
        for (let q = 0; q < 8; q++) { s.clock.ticks = keep + q * 3; x.marketKey = null; makeVacancies16(); a += x.vacancies.length; a -= x.vacancies.filter(vacOk336).length === x.vacancies.length ? 0 : 0; b += x.vacancies.filter(v => !vacOk336(v)).length; }
        s.clock.ticks = keep;
        return { on: on336(), rand: n, all: b > 0, menu: actionCatalog24().some(a => a.id === 'remote336') };
      });
      if (r.none) check(false, '7. файлы 336 не загружены');
      else check(!r.on && r.rand > 0 && r.all && !r.menu, '7. под webdriver без __remote336On — как до 336 (Math.random у просьбы, все вакансии, без пунктов)', r);
      check(!errors.length, '7. без флага: ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
