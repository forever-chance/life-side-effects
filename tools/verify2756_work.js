// Проверки сборки 275.6 «Право на работу» (fixes2756.js).
// Без сервера:  node tools/verify2756_work.js   (BASE=1 — без fixes2756.js: видно, какие проверки ловят прежнее поведение).
// • Допуск по своему диплому: врач с дипломом Канады, вакансия в Канаде — допуск не нужен (было «Нужен профессиональный
//   допуск в стране вакансии»), в таблице условий вакансии — «Есть в стране вакансии».
// • Иностранный диплом: строка «Не хватает» называет страну диплома, её кнопка открывает окно «Профессиональный
//   допуск» с путём, сроком, ценой и шансом; «Подать документы на допуск» списывает ровно цену окна, дело идёт
//   столько месяцев, сколько написано, после экзамена вакансия доступна; без языка — строка про язык.
// • Потеря права при живой работе: окно «Нет права работать» и пункт «Ожидают ответа», зарплата 0 в месяце и в
//   бюджете, дорога на работу не в бюджете, предложение руководителя отложено и новых нет, «Продлить разрешение»
//   списывает цену окна и со следующего месяца возвращает зарплату и предложение; без действий через 3 месяца работа
//   заканчивается; «×» прячет пункт по теме workRight2756.
// • Брак с гражданином страны — основание: «Семейное основание · …» при низком доверии, место держат до решения,
//   после решения зарплата идёт.
// • Нет рабочего разрешения вовсе (учебный статус кончился) — «Разрешение по этой работе».
// • Старое сохранение, где право уже потеряно: окно и отсчёт с первого месяца, без ошибок.
// • 24 месяца без NaN; в каждом месяце без права — 0 и в месяце, и в бюджете.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);

function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); };
  window.__month = (n = 1) => {
    for (let i = 0; i < n && !s.dead; i++) {
      let guard = 0;
      while ((s.pending.length || s.clock.yearDue || $('#modal').open) && guard++ < 40) {
        if ($('#modal').open) { closeModal(); continue; }
        if (s.pending.length) { const q = s.pending[0]; try { resolvePending(); } catch (e) {} if ($('#modal').open) closeModal(); if (s.pending[0] === q) s.pending.shift(); continue; }
        if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
      }
      if (!s.dead) advanceMonth();
    }
    __close();
  };
  window.__title = () => $('#modal').open ? (document.querySelector('#modal h2')?.textContent || '').trim() : '';
  window.__rows = () => Object.fromEntries([...document.querySelectorAll('#modal .top273 .row273')].map(r => [r.querySelector('dt').textContent, r.querySelector('dd').childNodes[0]?.textContent || r.querySelector('dd').textContent]));
  window.__status = () => document.querySelector('#modal .status273:not([hidden])')?.textContent || '';
  window.__label = b => (typeof optLabel273 === 'function' ? optLabel273(b) : b.textContent.replace(/\s+/g, ' ').trim());
  window.__buttons = () => [...document.querySelectorAll('#modal .options button')];
  window.__btn = l => __buttons().find(b => __label(b) === l || (l instanceof RegExp && l.test(__label(b))));
  window.__fixes = () => [...document.querySelectorAll('#modal .need273 .fix273')].map(e => ({ text: e.querySelector('span')?.textContent || '', small: e.querySelector('small')?.textContent || '', button: e.tagName === 'BUTTON', el: e }));
  window.__langs = () => { const x = path16(); for (const k of Object.keys(lang16)) x.languages[k] = 6; };
  window.__adult = () => { s.age = Math.max(s.age, 30); s.skill = 80; s.cash = Math.max(s.cash, 5e6); __langs(); };
  // Иностранец (гражданство России) с рабочим разрешением в стране жизни; наём через настоящий отклик.
  window.__foreign = (field = 'service', months = 2) => {
    __adult();
    const x = path16(), home = s.country;
    s.citizenships = ['ru']; s.citizenship = 'ru';
    x.experience.skills[field] = 80;
    x.permits = [{ country: home, basis: 'work', source: 'start', work: true, study: true, workHours: 40, expires: s.clock.ticks + 60 }];
    Object.assign(x.view, { country: home, field, format: 'near', page: 0, fit68: 'all', fte28: 'all', salary270: 'all', sort270: 'none', experience45: 'all', documents45: 'all', contract45: 'all' });
    x.marketKey = null; makeVacancies16();
    const v = x.vacancies.find(v => !jobEligibility16(v).why.length && v.fraction28 === 1 && v.country === home && (!v.contract45 || v.contract45.type === 'permanent'))
      || x.vacancies.find(v => !jobEligibility16(v).why.length && v.fraction28 === 1 && v.country === home);
    if (!v) return null;
    applyJob16(v.id); const a = x.jobApplications.at(-1); a.roll = 0; a.interviewRoll = 0;
    for (let i = 0; i < 4 && a.status === 'submitted'; i++) __month(1);
    interview16(a.id); for (let i = 0; i < 4 && a.status === 'interviewing'; i++) __month(1);
    acceptJob16(a.id); startJob16(a.id);
    if (!s.job) return null;
    if (s.job.contract45?.type === 'fixed') s.job.contract45.until = s.clock.ticks + 60;
    s.pending = []; __close();
    x.permits[0].source = a.id; x.permits[0].expires = s.clock.ticks + months;
    return { title: s.job.title, app: a.id };
  };
  window.__salary = () => s.job ? s.job.salary / 12 : 0;
  // Доход месяца — прирост s.clock.income за advanceMonth.
  window.__monthIncome = () => { const before = s.clock.income; __month(1); return s.clock.income - before; };
  window.__item = () => decisionItems24().find(i => i.ref.kind === 'workRight2756') || null;
  window.__open = () => { const i = __item(); if (i) openDecision24(i.ref.kind, i.ref.id); return __title(); };
}
async function page(browser, { country = 'ca', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF ?? 'off'); /* 294: INF=off — без индекса цен и вклада; 275.89: по умолчанию off (числа — правила до 294), INF=on — с индексом */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes2756\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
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
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение ----------
    {
      const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
      const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes2756.js');
      check(i > order.indexOf('work2732.js') && i > order.indexOf('money2734.js') && i > order.indexOf('fixes2754.js') && i < order.indexOf('time276.js'), 'fixes2756.js: после окон 273.x и fixes2754.js, перед time276.js', order.slice(i - 2, i + 2));
      check(/fixes2756\.js\?v=275\.6/.test(INDEX), 'index.html: fixes2756.js?v=275.6');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes2756.js') && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), 'offline-assets.json: fixes2756.js, одна строка, по порядку');
      /* 277a: имя кэша бывает с буквой шага */ check(/'life-offline-(27[5-9]|2[89]\d|3\d\d)[.\da-z]*'/ /* 282: и 28x */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').split('\n')[2] || ''), "офлайн: кэш поднят (275.x и новее)");
    }

    // ---------- 1. Допуск: свой диплом и иностранный ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27561 });
      const r = await pg.evaluate(() => {
        __adult();
        const x = path16(), out = {};
        x.experience.skills.medicine = 80;
        Object.assign(x.view, { country: 'ca', field: 'medicine', format: 'near', page: 0, fit68: 'all', fte28: 'all' });
        x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(v => v.profession === 'doctor' && v.country === 'ca');
        if (!v) return { none: true };
        out.city = v.city;
        // Свой диплом — Канада.
        x.diplomas = [{ id: 'd-ca', field: 'medicine', level: 'bachelor', title: 'Бакалавр · Медицина', university: 'Тест', country: 'ca', year: s.year - 1 }];
        x.licenses = [];
        out.homeWhy = jobEligibility16(v).why;
        out.homeLic = x.licenses.slice();
        const d = jobDetailData20(v); out.homeRow = (d.sections.flatMap(g => g.rows || []).find(r => r.label === 'Профессиональный допуск') || {}).value || '';
        // Иностранный диплом — Россия.
        x.diplomas = [{ id: 'd-ru', field: 'medicine', level: 'bachelor', title: 'Бакалавр · Медицина', university: 'Тест', country: 'ru', year: s.year - 1 }];
        x.licenses = [];
        out.foreignWhy = jobEligibility16(v).why;
        jobDetails16(v.id);
        out.vacTitle = __title();
        const fix = __fixes().find(f => /допуск/.test(f.text));
        out.fix = fix ? { text: fix.text, small: fix.small, button: fix.button } : null;
        if (fix && fix.button) fix.el.click();
        out.winTitle = __title(); out.rows = __rows(); out.priceNote = [...document.querySelectorAll('#modal .top273 .row273')].find(r => r.querySelector('dt').textContent === 'Цена')?.querySelector('small')?.textContent || ''; out.retryAt = sinceMonth273(s.clock.ticks + 6); out.chance = document.querySelector('#modal .chance273 b')?.textContent || '';
        out.text = document.querySelector('#modal .info273 p')?.textContent || '';
        const fee = c().cost * .015; out.fee = money(fee);
        const b = __btn('Подать документы на допуск');
        out.btn = b ? { disabled: b.disabled, hint: (b.querySelector('small')?.textContent || '').replace(/\n/g, ' · ') } : null;
        const cash = s.cash;
        if (b && !b.disabled) b.click();
        out.spent = cash - s.cash; out.feeNum = fee;
        const t = s.clock.tasks.find(t => t.kind === 'pathLicense' && t.profession === 'doctor' && t.country === 'ca');
        out.task = t ? { duration: t.duration, hours: t.hours } : null;
        __close();
        if (t) t.roll = 0;
        let months = 0;
        while (s.clock.tasks.some(q => q.id === t?.id) && months < 8) { __month(1); months++; }
        out.months = months;
        out.afterLic = x.licenses.includes('doctor:ca');
        out.afterWhy = jobEligibility16(v).why;
        // Без языка: строка про язык; кнопка серая.
        x.licenses = []; s.clock.tasks = s.clock.tasks.filter(q => q.kind !== 'pathLicense'); delete x.retry['license-doctor-ca'];
        for (const k of Object.keys(x.languages)) if (k !== 'ru') x.languages[k] = 1;
        if (typeof licenseMenu2756 === 'function') licenseMenu2756('doctor', 'ca');
        out.noLang = { title: __title(), fixes: __fixes().map(f => f.text), disabled: __btn('Подать документы на допуск')?.disabled };
        __close();
        return out;
      });
      if (r.none) check(false, 'вакансия врача в Канаде нашлась', r);
      else {
        note('вакансия врача: ' + r.city);
        check(!r.homeWhy.includes('Нужен профессиональный допуск в стране вакансии') && r.homeLic.includes('doctor:ca'), 'диплом Канады: допуск в Канаде есть, вакансия врача его не требует (было «Нужен профессиональный допуск в стране вакансии»)', r.homeWhy);
        check(/Есть в стране вакансии/.test(r.homeRow), 'таблица условий вакансии: «Профессиональный допуск — Есть в стране вакансии»', r.homeRow);
        check(r.foreignWhy.includes('Нужен профессиональный допуск в стране вакансии'), 'диплом России: допуск в Канаде нужен, как и раньше', r.foreignWhy);
        check(!!r.fix && r.fix.button && /Россия/.test(r.fix.text) && r.fix.small === 'Подать на допуск · 3 мес. · ' + r.fee, 'окно вакансии: строка про допуск называет страну диплома, кнопка «Подать на допуск · 3 мес. · цена»', r.fix);
        check(r.winTitle === 'Профессиональный допуск', 'кнопка открывает окно «Профессиональный допуск»', r.winTitle);
        check(/Россия/.test(r.rows['Ваш диплом'] || '') && r.rows['Как получить'] === 'подтвердить диплом и сдать экзамен' && r.rows['Срок'] === '3 мес. · 4 ч/нед.' && r.rows['Цена'] === r.fee + ' сразу' && r.chance === '80%', 'окно: диплом и страна, путь, срок, цена, шанс 80%', r.rows);
        check(r.priceNote === 'не сдали — новая попытка ' + r.retryAt + ' (полгода после подачи), оформление снова', 'окно: «не сдали — новая попытка с <месяц подачи + 6>» — как retry license16', [r.priceNote, r.retryAt]);
        check(/подтверждают/.test(r.text) && /полгода/.test(r.text), 'окно объясняет, как получить допуск и что будет, если не сдали', r.text);
        check(r.btn && !r.btn.disabled && r.btn.hint === '3 мес. · ' + r.fee + ' · шанс 80%', '«Подать документы на допуск» доступна, на ней срок, цена и шанс', r.btn);
        check(Math.abs(r.spent - r.feeNum) < 0.01 && r.task && r.task.duration === 3 && r.task.hours === 4, 'списано ровно столько, сколько в окне; дело — 3 мес. по 4 ч/нед.', { spent: r.spent, fee: r.feeNum, task: r.task });
        check(r.months === 3 && r.afterLic && !r.afterWhy.includes('Нужен профессиональный допуск в стране вакансии'), 'экзамен сдан через 3 месяца — вакансия врача доступна по допуску', { months: r.months, lic: r.afterLic, why: r.afterWhy });
        check(r.noLang.title === 'Профессиональный допуск' && r.noLang.fixes.some(t => /Английский|Французский/.test(t)) && r.noLang.disabled === true, 'без языка: в окне строка про язык с курсом, кнопка подачи серая', r.noLang);
      }
      check(errors.length === 0, 'допуск: ошибок на странице нет', errors);
      await ctx.close();
    }

    // ---------- 2. Потеря права при живой работе: окно, зарплата, повышение, продление ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27562 });
      const r = await pg.evaluate(() => {
        const out = {};
        const hired = __foreign('service', 2); out.hired = hired;
        if (!hired) return out;
        const c0 = company18(); c0.months = 12;
        out.offer = !!careerOffer18('salary');
        out.paidBefore = __monthIncome(); out.salary = __salary();
        // Месяц, в котором разрешение кончилось.
        const shown = [], show0 = show; show = function (t, ...a) { shown.push(t); return show0.call(this, t, ...a); };
        let inc; try { inc = __monthIncome(); } finally { show = show0; }
        out.shown = shown;
        out.lostIncome = inc; out.lost = !permission16(s.country, 'work'); out.job = !!s.job;
        out.state = s.workRight2756 ? s.workRight2756.status : null;
        out.log = s.log.slice(0, 8).find(e => e.title === 'Зарплата приостановлена')?.text || '';
        // Окно из очереди окон: показано в этом месяце (или ждёт в очереди).
        out.pending = shown.includes('Нет права работать') || s.pending.some(q => q.type === 'workRight2756');
        s.pending = s.pending.filter(q => q.type !== 'workRight2756'); __close();
        __open(); out.winTitle = __title(); out.rows = __rows(); out.status = __status();
        out.buttons = __buttons().map(b => [__label(b), b.disabled]);
        out.renewHint = (__btn('Продлить разрешение')?.querySelector('small')?.textContent || '').replace(/\n/g, ' · '); out.feeText = money(c().cost * .004);
        __close();
        // Пункт «Ожидают ответа».
        const it = __item(); out.item = it ? { title: it.title, note: it.note } : null;
        out.adminRenew = decisionItems24().some(i => i.ref.kind === 'admin45' && /^renew:/.test(i.ref.id));
        // Бюджет = месяц: зарплаты нет, дороги на работу нет.
        const b = monthlyBudget(); out.budgetIncome = b.income;
        const t = transport16({ ...s.job, country: s.job.workplace.country, city: s.job.workplace.city, area: s.job.workplace.area });
        s.citizenships.push(s.country); const b2 = monthlyBudget(); s.citizenships.pop();
        out.transport = t; out.costDiff = (b2.cost - (b2.lifestyle282 || 0)) - (b.cost - (b.lifestyle282 || 0)); /* 282: образ жизни зависит от дохода — сравниваем без него */ out.budgetIncomeWithRight = b2.income;
        // Финансы.
        financeMenu(); out.finance = [...document.querySelectorAll('#modal .top273 .row273')].map(r => r.textContent).join(' | '); __close();
        // Повышение: отложено, новых нет.
        out.offerStatus = c0.offers.map(o => o.status);
        out.careerItems = decisionItems24().filter(i => i.ref.kind === 'career').length;
        out.newOffer = careerOffer18('salary');
        // Дополнительные смены и проекты без права: не взять; начатый проект закрывается без оплаты.
        { const cash = s.cash, msgs = [], keep = toast; toast = m => msgs.push(m); s.flags.overtimeYear = null;
          try { overtime(); projectMenu32(); } finally { toast = keep; }
          out.extra = { spent: s.cash - cash, toasts: msgs, modal: __title() }; __close();
          s.clock.tasks.push({ id: 'ot-test', kind: 'overtime', label: 'Проект', duration: 1, progress: 1, hours: 0, state: 'active', rewardRatio32: .12 });
          const t = s.clock.tasks.at(-1), c1 = s.cash; finishTask(t);
          out.extraTask = { paid: s.cash - c1, log: s.log[0]?.title }; s.clock.tasks = s.clock.tasks.filter(q => q.id !== 'ot-test'); }
        // Окно работодателя.
        careerMenu18(); out.employerStatus = __status(); out.employerRows = __rows(); __close();
        // Продлить разрешение.
        out.cash0 = s.cash; out.fee = c().cost * .004;
        __open(); const rb = __btn('Продлить разрешение'); if (rb && !rb.disabled) rb.click(); __close();
        out.renewSpent = out.cash0 - s.cash;
        inc = __monthIncome();
        out.renewIncome = inc; out.renewState = s.workRight2756?.status; out.offerAfter = c0.offers.map(o => o.status);
        out.restoredLog = s.log.slice(0, 10).some(e => e.title === 'Право работать восстановлено');
        out.itemAfter = !!__item();
        __month(3);
        out.permitAfter = path16().permits.filter(p => p.basis === 'work').map(p => p.expires - s.clock.ticks);
        out.incomeLater = __monthIncome();
        return out;
      });
      if (!r.hired) check(false, 'иностранец нанят', r);
      else {
        note('работа: ' + r.hired.title + ', зарплата ' + Math.round(r.salary) + '/мес.');
        check(r.paidBefore > 0 && Math.abs(r.paidBefore - r.salary) < r.salary * .02, 'с правом работать зарплата приходит', { paid: r.paidBefore, salary: r.salary });
        check(r.lost && r.job && r.lostIncome === 0, 'разрешение кончилось: работа есть, зарплата за месяц 0', { lost: r.lost, job: r.job, income: r.lostIncome });
        check(r.state === 'suspended' && /^Бариста|.+: права работать в стране больше нет — закончилось рабочее разрешение\. Место за вами до конца/.test(r.log), 'запись «Зарплата приостановлена» — что случилось и до какого месяца держат место', r.log);
        check(r.pending && r.winTitle === 'Нет права работать', 'окно «Нет права работать» — из очереди окон в месяц потери и из «Ожидают ответа»', [r.winTitle, r.shown]);
        check(r.rows['Что случилось'] === 'закончилось рабочее разрешение' && r.rows['Зарплата'] === 'не начисляется, пока права нет' && /^за вами до конца /.test(r.rows['Место'] || '') && r.rows['Повышение'] === 'предложение руководителя отложено, пока права нет' && r.status === 'Зарплата приостановлена', 'окно: что случилось, зарплата приостановлена, место держат до месяца, повышение отложено', { rows: r.rows, status: r.status });
        const has = l => r.buttons.find(b => b[0] === l);
        check(has('Продлить разрешение') && !has('Продлить разрешение')[1] && has('Уйти с работы') && has('Документы и переезд'), 'окно: «Продлить разрешение», «Уйти с работы», «Документы и переезд»', r.buttons);
        check(/зарплата снова пойдёт со следующего месяца/.test(r.renewHint) && r.renewHint.startsWith(r.feeText + ' · '), 'на «Продлить разрешение»: цена и что зарплата вернётся', r.renewHint);
        check(!!r.item && r.item.title === 'Нет права работать · ' + r.hired.title.replace(/\s*·\s*\d+\s*ч\/нед\.\s*$/, '') && /^Зарплата приостановлена · место за вами до конца /.test(r.item.note) && !r.adminRenew, '«Ожидают ответа»: «Нет права работать · …», «Зарплата приостановлена · место за вами до конца …» (без второго пункта «Продлить рабочее разрешение»)', [r.item, r.adminRenew]);
        check(r.budgetIncome === 0 && r.budgetIncomeWithRight > 0, 'бюджет: без права дохода нет (с правом — есть)', [r.budgetIncome, r.budgetIncomeWithRight]);
        check(r.transport > 0 && Math.abs(r.costDiff - r.transport) < 0.01, 'бюджет: дороги на работу нет, как и в месяце (разница с правом — ровно транспорт)', { transport: r.transport, diff: r.costDiff });
        check(/зарплата приостановлена — нет права работать/.test(r.finance), '«Финансы»: «зарплата приостановлена — нет права работать»', r.finance);
        check(r.extra.spent === 0 && r.extra.toasts.length === 2 && r.extra.toasts.every(m => /нет права работать/.test(m)) && r.extra.modal === '', 'без права: «Взять дополнительные смены» и «Дополнительный проект» — отказ с причиной, денег нет', r.extra);
        check(Math.abs(r.extraTask.paid) < 0.01 && r.extraTask.log === 'Проект сдан без оплаты', 'начатый проект закрывается без оплаты: «Проект сдан без оплаты»', r.extraTask);
        check(r.offer && r.offerStatus.every(s => s === 'held2756') && r.careerItems === 0 && r.newOffer === undefined, 'предложение руководителя отложено (нет в «Ожидают ответа»), новых нет', { offers: r.offerStatus, items: r.careerItems, newOffer: r.newOffer });
        check(r.employerStatus === 'Зарплата приостановлена: нет права работать' && r.employerRows['Получите'] === 'не начисляется', 'окно работодателя: «Зарплата приостановлена», «Получите — не начисляется»', { status: r.employerStatus, rows: r.employerRows });
        check(Math.abs(r.renewSpent - r.fee) < 0.01, '«Продлить разрешение» списывает цену окна', { spent: r.renewSpent, fee: r.fee });
        check(r.renewIncome > 0 && Math.abs(r.renewIncome - r.salary) < r.salary * .02 && r.renewState === 'restored' && r.restoredLog && !r.itemAfter, 'после подачи на продление со следующего месяца зарплата идёт, запись «Право работать восстановлено», пункт ушёл', { income: r.renewIncome, state: r.renewState, log: r.restoredLog, item: r.itemAfter });
        check(r.offerAfter.every(s => s === 'offered'), 'отложенное предложение руководителя вернулось', r.offerAfter);
        check(r.permitAfter.some(n => n > 12) && r.incomeLater > 0, 'через 3 месяца продление одобрено, зарплата идёт', { permits: r.permitAfter, income: r.incomeLater });
      }
      check(errors.length === 0, 'потеря права: ошибок на странице нет', errors);
      await ctx.close();
    }

    // ---------- 3. Ничего не делать: через 3 месяца работа заканчивается; «×» по теме ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27563 });
      const r = await pg.evaluate(() => {
        const out = {};
        if (!__foreign('service', 1)) return out;
        out.hired = true;
        __month(1);
        out.since = s.workRight2756?.since; out.until = s.workRight2756?.until;
        const it = __item();
        out.mode = it ? dismissKind59(it.ref) : null;
        if (it) quickDismiss59(it.ref.kind, it.ref.id);
        out.snoozedTopic = (notices59().snoozed || {})['workRight2756'] - s.clock.ticks;
        out.hidden = !__item();
        let m = 0; while (s.job && m < 8) { __month(1); m++; }
        out.months = m; out.job = !!s.job;
        out.endLog = s.log.slice(0, 12).find(e => e.title === 'Работа закончилась')?.text || '';
        out.state = s.workRight2756?.status;
        out.history = path16().experience.employment.at(-1)?.reason;
        return out;
      });
      if (!r.hired) check(false, 'иностранец нанят (сценарий 3)', r);
      else {
        check(r.until - r.since === 3, 'место держат 3 месяца', r);
        check(r.mode === 'snooze' && r.snoozedTopic >= 1 && r.snoozedTopic <= 2 && r.hidden, '«×» прячет пункт по теме workRight2756 — до месяца перед концом срока', r);
        check(!r.job && r.months === 3 && /^.+\. Права работать в стране так и не появилось, и работодатель расторг договор\. Опыт и история работы сохранены\.$/.test(r.endLog) && r.state === 'ended' && r.history === 'no-work-right2756', 'без действий работа заканчивается на 4-й месяц (3 месяца без зарплаты), запись «Работа закончилась», история работы сохранена', r);
      }
      check(errors.length === 0, 'конец срока: ошибок на странице нет', errors);
      await ctx.close();
    }

    // ---------- 4. Брак с гражданином страны — основание ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27564 });
      const r = await pg.evaluate(() => {
        const out = {};
        if (!__foreign('service', 1)) return out;
        out.hired = true;
        const p = person('Партнер', 32, s.gender === 'f' ? 'm' : 'f', 'ca'); enrichPerson(p); p.married = true; p.citizenships = ['ca']; p.inner.trust = 20; p.cohabit = true; s.people.push(p);
        out.partner = p.name;
        // Без брака и при доверии 20 прежнее правило основания не даёт.
        p.married = false; out.unmarried = permitSource16('family', p.id, 'ca'); p.married = true;
        out.married = permitSource16('family', p.id, 'ca');
        // Разрешение по работе тоже удалим — остаётся только семья.
        path16().permits = path16().permits.filter(q => q.basis !== 'work');
        path16().permits.push({ country: 'ca', basis: 'study', source: 'old-study', work: false, study: true, expires: s.clock.ticks + 1 });
        __month(1);
        out.lost = s.workRight2756?.status;
        __open();
        out.buttons = __buttons().map(b => [__label(b), b.disabled, b.querySelector('small')?.textContent || '']);
        const cash = s.cash, fee = c().cost * .004;
        const fb = __btn(/^Семейное основание · /); if (fb && !fb.disabled) fb.click(); __close();
        out.spent = cash - s.cash; out.fee = fee;
        out.app = path16().permitApplications.filter(a => a.status === 'submitted').map(a => a.kind);
        const incomes = []; for (let i = 0; i < 4; i++) incomes.push([__monthIncome(), !!s.job, s.workRight2756?.status, s.workRight2756?.until - s.clock.ticks]);
        out.incomes = incomes;
        out.permit = path16().permits.filter(q => q.basis === 'family').map(q => [q.work, q.expires - s.clock.ticks]);
        out.salary = __salary();
        return out;
      });
      if (!r.hired) check(false, 'иностранец нанят (сценарий 4)', r);
      else {
        check(r.unmarried === false && r.married === true, 'брак с гражданином страны — семейное основание (без брака при доверии 20 — нет)', r);
        const fam = r.buttons.find(b => /^Семейное основание · /.test(b[0]));
        check(r.lost === 'suspended' && fam && !fam[1] && /брак/.test(fam[2]) && !r.buttons.some(b => b[0] === 'Продлить разрешение'), 'окно: «Семейное основание · ' + (r.partner || '') + '» доступно (рабочего разрешения нет)', r.buttons);
        check(Math.abs(r.spent - r.fee) < 0.01 && r.app.includes('family'), 'подано семейное разрешение, списана цена окна', r);
        const during = r.incomes.slice(0, 2), after = r.incomes[3];
        check(during.every(m => m[0] === 0 && m[1]) && after && after[0] > 0 && after[1] && after[2] === 'restored', 'пока рассматривают — без зарплаты, но место держат; после решения зарплата идёт', r.incomes);
        check(r.permit.some(q => q[0] === true && q[1] > 24), 'семейное разрешение с правом работать на 3 года', r.permit);
      }
      check(errors.length === 0, 'брак: ошибок на странице нет', errors);
      await ctx.close();
    }

    // ---------- 6. Часы выше потолка статуса — не потеря права; супруг, приехавший из-за границы; отложенные предложения ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 27566 });
      const r = await pg.evaluate(() => {
        const out = {};
        if (!__foreign('service', 1)) return out;
        out.hired = true;
        // Как у жизни verify276_time: гражданство Сербии, «Проживание с семьей» (потолок 80 ч), неделя > 80 ч.
        s.citizenships = ['rs']; s.citizenship = 'rs';
        path16().permits = [{ country: 'nl', basis: 'Проживание с семьей', work: true, study: true, expires: null }];
        s.workHours = s.job.hours28 = 95;
        out.lostNow = typeof workRightLost2756 === 'function' ? workRightLost2756() : null;
        __month(4);
        out.job = !!s.job; out.state = s.workRight2756?.status || null; out.item = !!__item();
        s.workHours = s.job ? (s.job.hours28 = 40) : 40;
        // Супруг: гражданство не записано, приехал к вам (residence61) или из другой страны (lastMove) — не гражданин.
        const p = person('Партнер', 33, s.gender === 'f' ? 'm' : 'f', 'nl'); enrichPerson(p); p.married = true; p.inner.trust = 20; s.people.push(p);
        out.plainLocal = permitSource16('family', p.id, 'nl');
        p.residence61 = { country: 'nl', basis: 'Переезд к семье', since: s.clock.ticks }; out.invited = permitSource16('family', p.id, 'nl'); delete p.residence61;
        p.lastMove = { initiator: 'invited', from: 'ru', to: 'nl', year: s.year }; out.moved = permitSource16('family', p.id, 'nl');
        p.citizenships = ['nl']; out.recorded = permitSource16('family', p.id, 'nl');
        // Отложенное предложение при праве работать (приостановки нет) возвращается в следующем месяце.
        const c = company18(); if (c) { c.offers.push({ id: 'held-test', kind: 'salary', status: 'held2756', expires: s.clock.ticks + 5, salary: s.job.salary }); delete s.workRight2756; }
        __month(1);
        out.held = c ? c.offers.find(o => o.id === 'held-test')?.status : 'no-company';
        return out;
      });
      if (!r.hired) check(false, 'иностранец нанят (сценарий 6)', r);
      else {
        check(r.lostNow === false && r.job && r.state === null && !r.item, 'неделя 95 ч при «Проживание с семьей» (потолок 80) — не потеря права: ни окна, ни приостановки, работа через 4 месяца на месте', r);
        check(r.plainLocal === true && r.invited === false && r.moved === false && r.recorded === true, 'супруг: местный — основание; приехавший к вам (residence61) или из другой страны (lastMove) без записанного гражданства — нет; с гражданством страны — да', r);
        check(r.held === 'offered', 'предложение, отложенное без действующей приостановки, возвращается при праве работать', r.held);
      }
      check(errors.length === 0, 'часы, супруг: ошибок на странице нет', errors);
      await ctx.close();
    }

    // ---------- 5. Нет рабочего разрешения вовсе, старое сохранение, 24 месяца ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 27565 });
      const r = await pg.evaluate(() => {
        const out = {};
        const hired = __foreign('service', 1);
        if (!hired) return out;
        out.hired = true;
        // Учёба кончилась, работа осталась: рабочего разрешения нет вовсе.
        path16().permits = [{ country: 'ca', basis: 'study', source: 'old-study', work: true, workHours: 40, study: true, expires: s.clock.ticks + 1 }];
        __month(1);
        __open(); out.buttons = __buttons().map(b => [__label(b), b.disabled]); out.cause = __rows()['Что случилось']; __close();
        // Старое сохранение: состояния 275.6 нет, право потеряно давно.
        delete s.workRight2756; s.pending = s.pending.filter(q => q.type !== 'workRight2756');
        s = JSON.parse(JSON.stringify(s)); s.pending = []; s.clock.running = false;
        out.itemOnLoad = !!__item();
        const inc = __monthIncome();
        out.legacy = { income: inc, state: s.workRight2756?.status, until: s.workRight2756?.until - s.clock.ticks, log: s.log.slice(0, 10).some(e => e.title === 'Зарплата приостановлена') };
        // 24 месяца: деньги без NaN; в каждом месяце без права — 0 и в месяце, и в бюджете.
        const bad = [], mismatch = [];
        for (let m = 0; m < 24 && !s.dead; m++) {
          const lost = typeof workRightLost2756 === 'function' ? workRightLost2756() : !!s.job && !permission16(s.country, 'work');
          const b = monthlyBudget(), i = __monthIncome();
          for (const k of ['income', 'cost', 'free']) if (!Number.isFinite(b[k])) bad.push([m, 'budget.' + k, b[k]]);
          if (!Number.isFinite(s.cash)) bad.push([m, 'cash', s.cash]);
          if (!Number.isFinite(i)) bad.push([m, 'income', i]);
          if (lost && (b.income !== 0)) mismatch.push([m, b.income]);
        }
        out.bad = bad; out.mismatch = mismatch; out.cash = s.cash; out.job = !!s.job; out.country = s.country;
        return out;
      });
      if (!r.hired) check(false, 'иностранец нанят (сценарий 5)', r);
      else {
        check(r.buttons && r.buttons.some(b => b[0] === 'Разрешение по этой работе' && !b[1]) && !r.buttons.some(b => b[0] === 'Продлить разрешение') && r.cause === 'закончился учебный статус', 'нет рабочего разрешения: «Разрешение по этой работе» вместо продления, причина — учебный статус', { buttons: r.buttons, cause: r.cause });
        check(r.itemOnLoad && r.legacy.income === 0 && r.legacy.state === 'suspended' && r.legacy.log && r.legacy.until === 2, 'старое сохранение без состояния 275.6: пункт сразу при открытии, окно в первый месяц, 3 месяца с открытия', r.legacy);
        check(r.bad.length === 0, '24 месяца: деньги и бюджет без NaN', r.bad);
        check(r.mismatch.length === 0, '24 месяца: без права — 0 в бюджете', r.mismatch);
        note('через 24 месяца: работа ' + (r.job ? 'есть' : 'нет') + ', страна ' + r.country + ', на счёте ' + Math.round(r.cash));
      }
      check(errors.length === 0, '24 месяца: ошибок на странице нет', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без fixes2756.js)' : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
