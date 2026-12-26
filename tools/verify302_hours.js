// Проверки сборки 302 «Часы через согласование» (hours302-data.js, hours302.js).
// node tools/verify302_hours.js; BASE=1 — без файлов 302 (проверки нового поведения должны упасть);
// INF=off — игра без индекса 294 (деньги и NaN гоняются и с индексом, и без него: второй проход — INF=off).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="hours302(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);

async function page(browser, { country = 'nl', seed = 302, age = '18', gender = 'f', viewport = { width: 1280, height: 900 }, inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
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
    window.__save0 = save; window.__flush0 = typeof flushSave264 === 'function' ? flushSave264 : null;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__has = () => typeof odds302 === 'function';
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 9, gender = 'm', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.inner.trust = 70; familySchoolState(); if (k.school) k.school.grades = 70; childState55(k).fatigue = 30; return k;
    };
    // Взрослый с работой: hours — нынешние часы, months — сколько месяцев в компании.
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = o.hours ?? 40; s.job.hours28 = s.workHours; s.job.fraction28 = s.workHours / (s.job.fullHours28 || 40); s.hoursJob = s.job.title;
      const co = company18(); co.months = o.months ?? 24; co.performance = o.perf ?? 65; co.finance = 70; co.size = o.size || 'medium';
      if (s.character43) s.character43.ids = [];
      delete s.hours302;
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ({ l: (typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim(), h: [...b.querySelectorAll('small')].map(x => x.textContent).join(' · '), d: b.disabled }));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__finite = o => { const bad = []; const walk = (v, k, d) => { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k); else if (v && typeof v === 'object' && d < 4) for (const [a, b] of Object.entries(v)) walk(b, k + '.' + a, d + 1); }; walk(o, '', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение, данные, случайные числа ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('hours302-data.js'), j = order.indexOf('hours302.js'), b = order.indexOf('bootstrap61.js');
      check(BASE || d > order.indexOf('jobs299.js') && d > order.indexOf('offers297.js') && d > order.indexOf('inflation294.js') && d > order.indexOf('health284.js') && j === d + 1 && require('./order_check').tail(order, j, b) /* 275.75: общая проверка порядка */,
        '0. hours302-data.js и hours302.js — последними перед bootstrap61.js, после jobs299.js', order.slice(Math.max(0, d - 2), b + 1));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('hours302-data.js') && off.includes('hours302.js') && JSON.stringify(off) === raw && !/\n/.test(raw) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /hours302/.test(md) && /Текущая сборка — (30[2-9]|3[1-9]\d|2\d\d\.\d|[4-9]\d\d)/ /* 520: и сборки 5xx */.test(md) /* 303: шапка — 302 или новее; 281.1: точечные сборки с меньшим номером */ && fs.existsSync(path.join(ROOT, 'CHANGES-302.txt')), '0. CLAUDE.md: абзац о 302 и шапка; CHANGES-302.txt');
      check(BASE || /life-offline-(30[2-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-302 или новее)');
      check(BASE || /'hours302-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. hours302-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'hours302.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\/\/[^'\n]*$/gm, '');
      check(BASE || !/Math\.random/.test(src) && /h2752\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит (h2752, без Math.random), без lookbehind');
      const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /'Часы согласованы'/.test(dir) && /'Отпуск за свой счёт закончился'/.test(dir) && /hours302:'ordinary'/.test(dir), '0. классы записей и пункта — строками в director277-data.js');
    }

    // ---------- 1. Просьба → ответ в следующем месяце; шанс на карточке = бросок ----------
    for (const cc of ['nl', 'us', 'uk']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 3021 });
      const r = await ev(pg, () => {
        __adult({ hours: 40, months: 24 });
        const out = {}, j = s.job, sal0 = j.salary, h0 = s.workHours, T = s.clock.ticks;
        hoursMenu(); out.win = { title: $('#modal h2')?.textContent || '', labels: __labels() };
        const o20 = __has() ? odds302('hours', 20) : null;
        __click(/^20 ч\/нед\. · /);
        out.card = { title: document.querySelector('#modal .title273, #modal h2')?.textContent || '', text: $('#modal').innerText, labels: __labels() };
        out.p = o20 && o20.p; out.ans = o20 && o20.ans;
        __click(/^Попросить руководителя$/);
        out.now = { hours: s.workHours, salary: j.salary, ask: s.hours302?.ask ? { ...s.hours302.ask } : null };
        __close();
        // Окно «Рабочая неделя» после просьбы — кнопки серые с причиной.
        hoursMenu(); out.after = __labels(); __close();
        for (let k = 0; k < (out.ans || 1); k++) { out['m' + k] = { hours: s.workHours, salary: s.job.salary }; __month(); }
        out.idx = s.job?.idx294 ? { ...s.job.idx294 } : null;
        out.answered = { hours: s.workHours, salary: s.job?.salary, ask: s.hours302?.ask || null, last: s.hours302?.last, log: s.log.slice(0, 6).map(e => e.title + ' | ' + e.text) };
        out.sal0 = sal0; out.h0 = h0; out.T = T;
        return out;
      });
      if (r.error) { check(false, '1. ' + cc + ': сценарий', r); await ctx.close(); continue; }
      check(r.win.title === 'Рабочая неделя' && r.win.labels.some(b => /^20 ч\/нед\. · /.test(b.l) && /шанс \d+%/.test(b.h)), '1. ' + cc + ': «Рабочая неделя» — те же кнопки часов, на кнопке шанс', r.win);
      const shown = (/Шанс согласия\s*(\d+)%/i.exec(r.card.text) || [])[1];
      check(shown != null && +shown === Math.round(r.p * 100) && r.now.ask && Math.abs(r.now.ask.p - r.p) < 1e-12, '1. ' + cc + ': карточка просьбы — «Шанс согласия» = шанс, который бросается', { shown, p: r.p, ask: r.now.ask });
      check(r.now.hours === 40 && r.now.salary === r.sal0 && r.now.ask.due === r.T + r.ans && r.ans === (cc === 'uk' ? 2 : 1), '1. ' + cc + ': просьба не меняет часы сразу, ответ через ' + r.ans + ' мес.', r.now);
      check(r.after.filter(b => /^\d+ ч\/нед\. · /.test(b.l) && !/сейчас/.test(b.h)).every(b => b.d), '1. ' + cc + ': пока ждёте ответа — другие часы не попросить', r.after);
      const A1 = r.now.ask || {}, yes = ['yes', 'rank', 'temp'].includes(A1.out);
      check(!!r.now.ask && (A1.roll < A1.p) === (yes), '1. ' + cc + ': исход — тот же бросок (roll < p ⇔ согласие)', r.now.ask);
      check(r.m0.hours === 40 && (r.ans < 2 || r.m1.hours === 40), '1. ' + cc + ': до ответа — прежние часы', r);
      const want = (A1.out === 'rank' ? .5 * (1 / 1.2) : .5), got = r.answered.salary / (r['m' + ((r.ans || 1) - 1)] || {}).salary;
      if (yes) check(r.answered.hours === 20 && got > want * .97 && got < want * 1.12 /* в январе к ней же — индексация 294 */ && /(^|\n)Часы согласованы/.test(r.answered.log.join('\n')), '1. ' + cc + ': согласие — с месяца ответа 20 ч и зарплата пропорционально (' + got.toFixed(3) + '), запись', { a: r.answered, want, got });
      else check(r.answered.hours === 40 && /Часы не согласовали/.test(r.answered.log.join('\n')) && r.answered.last, '1. ' + cc + ': отказ — часы прежние, запись, повтор через полгода', r.answered);
      check(!errors.length, '1. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Шанс = бросок на большом числе просьб; ответы всех видов ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3022 });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        __adult({ hours: 40, months: 24 });
        const out = { n: 0, sumP: 0, yes: 0, outs: {}, bins: [] }, T0 = s.clock.ticks;
        for (const [rank, size] of [[1, 'medium'], [3, 'large'], [2, 'small']]) {
          s.job.rank27524 = rank; company18().size = size;
          for (let t = 0; t < 300; t++) {
            s.clock.ticks = T0 + t;
            for (const h of [20, 30]) {
              const o = odds302('hours', h, s.clock.ticks), d = decide302(o, 'hours', s.clock.ticks);
              out.n++; out.sumP += o.p; if (['yes', 'rank', 'temp'].includes(d.out)) out.yes++;
              out.outs[d.out] = (out.outs[d.out] || 0) + 1;
            }
          }
        }
        s.clock.ticks = T0;
        return out;
      });
      if (!r || r.error) check(false, '2. hours302.js подключён', r);
      else {
        check(Math.abs(r.yes / r.n - r.sumP / r.n) < .03, '2. доля согласий = средний шанс на карточке (' + (r.yes / r.n).toFixed(3) + ' ≈ ' + (r.sumP / r.n).toFixed(3) + ')', r);
        check(['yes', 'rank', 'temp', 'offer', 'no'].every(k => r.outs[k] > 0), '2. бывают все ответы: да, ступенью ниже, на полгода, «возьмите отпуск», нет', r.outs);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Обход отказа закрыт: наняли на половину — на полную сразу не сменить ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3023 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ hours: 20, months: 0 });
        if (s.job) s.job.hire302 = { h: 20, t: s.clock.ticks };
        const sal0 = s.job.salary;
        hoursMenu(); out.labels = __labels();
        __click(/^40 ч\/нед\. · /);
        document.querySelectorAll('#modal details').forEach(d => d.open = true);
        out.card = $('#modal').innerText;
        out.p = __has() ? odds302('hours', 40).p : null;
        __click(/^Попросить руководителя$/);
        // окно «Неделя не сходится» могло встать — тогда «Взять всё равно»
        if ($('#modal').open && /Неделя не сходится/.test($('#modal').innerText)) __click(/^(Взять всё равно|Попросить всё равно)/);
        out.now = { hours: s.workHours, salary: s.job.salary, ask: !!s.hours302?.ask };
        __close();
        // «Неделя не сходится» / «Нагрузка»: «Работа: 30 ч/нед. (75% ставки)» — просьба, а не мгновенная смена.
        s.workHours = 40; s.job.hours28 = 40; s.job.salary = sal0 * 2; delete s.hours302; company18().months = 30;
        const L = week276();
        out.gateWork = lightenOptions276(L, () => {}, true).filter(o => /^Работа: \d+ ч\/нед\. \(/.test(o.label)).map(o => o.label);
        const opts = lightenOptions276(L, () => {}, false);
        const o75 = opts.find(o => /^Работа: 30 ч\/нед\. \(75% ставки\)$/.test(o.label));
        out.light = o75 ? { hint: o75.hint, disabled: o75.disabled } : null;
        if (o75) o75.fn();
        out.light2 = { hours: s.workHours, ask: s.hours302?.ask ? { to: s.hours302.ask.to } : null };
        out.sal0 = sal0;
        return out;
      });
      if (r.error) check(false, '3. сценарий', r);
      else {
        check(r.p != null && r.p <= .25 && /ас брали на неполную ставку/.test(r.card) && /ервые полгода/.test(r.card), '3. в первые полгода после найма на неполную шанс на полную низкий (' + (r.p != null ? Math.round(r.p * 100) + '%' : '—') + '), причины на карточке', { p: r.p, card: r.card.slice(0, 600) });
        check(r.now.hours === 20 && r.now.salary === r.sal0, '3. обход отказа закрыт: в тот же месяц часы и зарплата прежние', r.now);
        check(BASE || Array.isArray(r.gateWork) && !r.gateWork.length, '3. «Неделя не сходится»: «Работа: 30 ч/нед. (75% ставки)» там нет — просьба не освобождает часы сейчас', r.gateWork);
        check(r.light && /просьба руководителю · шанс \d+%, ответ в /.test(r.light.hint) && /доход меньше на .* в месяц/.test(r.light.hint) && r.light2.hours === 40 && r.light2.ask?.to === 30, '3. «Нагрузка»: «Работа: 30 ч/нед. (75% ставки)» — подпись прежняя, это просьба (шанс и месяц ответа), часы сразу не меняются', r);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Отпуск за свой счёт: прогноз = факт на 4 мес., стаж, пособие, больничный, неделя (с индексом и INF=off) ----------
    for (const inf of ['', 'off']) for (const cc of ['nl', 'de', 'us']) {
      const tag = cc + (inf ? ' INF=off' : '');
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 3024, inf });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const out = {};
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
        __adult({ hours: 40, months: 30, cashK: 8 });
        for (let k = 0; k < 2; k++) __month();
        const sal = s.job.salary, cc = s.country;
        // Просьба об отпуске на 2 мес.: в тесте ответ — «да» (как если бы бросок прошёл).
        leaveMenu302(); out.leaveLabels = __labels(); out.leaveText = $('#modal').innerText;
        __click(/^Попросить отпуск · 2 мес\.$/); __close();
        const A = s.hours302?.ask; out.ask = A ? { kind: A.kind, n: A.n, p: A.p, due: A.due } : null;
        if (A) A.out = 'yes';
        out.pend = { hrs: jobHours27516(), work: schedule23().work };
        const rec0 = { ...(s.pension283?.rec?.[cc] || { m: 0, p: 0, x: 0 }) };
        const F = forecast27514(6), mb = monthlyBudget(), fact = [], info = [];
        out.mbFree = mb.free;
        for (let k = 0; k < 4; k++) {
          const c0 = s.cash; __month();
          const q = schedule23();
          info.push({ t: s.clock.ticks, lv: leaveAt302(s.clock.ticks), next: leaveAt302(s.clock.ticks + 1), work: q.work, road: q.road, sick: sickMonth284(s.clock.ticks).days, startSick: k === 0 ? startSick284('Пневмония', 'heavy', 2) : null, ub: typeof ben283 === 'function' ? ben283().ub : 0, delta: s.cash - c0, hrs: jobHours27516() });
          fact.push(s.cash);
          if (k === 0) { out.mbFact = s.cash - c0; }
        }
        const rec1 = s.pension283?.rec?.[cc] || { m: 0, p: 0, x: 0 };
        out.rec = { dm: rec1.m - rec0.m, dp: rec1.p - rec0.p, dx: rec1.x - rec0.x };
        out.F = F.slice(0, 4).map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.notes = F.slice(0, 4).map(f => f.notes.join(','));
        out.info = info; out.salBack = s.job.salary / sal; out.logs = s.log.slice(0, 12).map(e => e.title);
        out.week = week276().lines.filter(l => l.key === 'work').length;
        if (ab0 != null) thought277.auto.base = ab0;
        return out;
      });
      if (!r || r.error) { check(false, '4. ' + tag + ': сценарий', r); await ctx.close(); continue; }
      const diff = r.F.map((f, i) => Math.abs(f - r.fact[i]));
      check(r.ask && r.ask.kind === 'leave' && r.ask.n === 2 && /Шанс согласия\s*\d+%/i.test(r.leaveText), '4. ' + tag + ': отпуск за свой счёт — просьба с шансом, ответ в следующем месяце', r.ask);
      check(diff.every(d => d <= 2), '4. ' + tag + ': прогноз = факт на 4 месяца (отпуск 2 мес. внутри)', { F: r.F, fact: r.fact, notes: r.notes });
      check(Math.abs(r.mbFree - r.mbFact) <= 2, '4. ' + tag + ': monthlyBudget ближайшего месяца', { mb: r.mbFree, fact: r.mbFact });
      check(r.notes[0] === 'отпуск за свой счёт' || r.notes[0].includes('отпуск за свой счёт'), '4. ' + tag + ': прогноз помечает месяцы отпуска', r.notes);
      check(r.pend && /^\d+ ч\/нед\./.test(r.pend.hrs) && r.pend.work > 0, '4. ' + tag + ': пока ответа нет, неделя и «Моя работа» исход не подсказывают', r.pend);
      check(r.info[0].lv && r.info[1].lv && !r.info[2].lv && r.info[0].work === 0 && r.info[0].road === 0 && /^отпуск за свой счёт до конца /.test(r.info[0].hrs), '4. ' + tag + ': в отпуске неделя 276 без работы и дороги, «Моя работа» — «отпуск за свой счёт до …»', r.info);
      check(r.info[2].work > 0 && Math.abs(r.salBack - 1) < .05 && r.logs.includes('Отпуск за свой счёт') && r.logs.includes('Отпуск за свой счёт закончился'), '4. ' + tag + ': после отпуска — та же работа и часы, записи «Отпуск за свой счёт» / «… закончился»', { info: r.info[2], back: r.salBack, logs: r.logs });
      check(r.rec.dm === 4 && r.rec.dp === 2 && r.rec.dx > 0, '4. ' + tag + ': стаж 283 — месяцы отпуска засчитаны без заработка (4 мес.: +4 стажа, +2 оплаченных)', r.rec);
      check(r.info.every(i => !(i.ub > 0)), '4. ' + tag + ': пособия по безработице в отпуске нет', r.info.map(i => i.ub));
      check(r.info[0].startSick === null && r.info[0].sick === 0 && r.info[1].sick === 0, '4. ' + tag + ': больничного 284 в отпуске нет', r.info.map(i => [i.startSick, i.sick]));
      check(r.info.slice(0, 2).every(i => Math.abs(i.delta) < Math.abs(r.info[2].delta) + 1e9), '4. ' + tag + ': без NaN', r.info.map(i => i.delta));
      check(!errors.length, '4. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Согласие на меньше часов — прогноз = факт; «на полгода» возвращается сам ----------
    for (const inf of ['', 'off']) {
      const tag = inf ? 'INF=off' : 'с индексом';
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 3025, inf });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const out = {};
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
        __adult({ hours: 40, months: 30, cashK: 8 });
        __month();
        ask302('hours', 30); const A = s.hours302.ask; A.out = 'temp';
        out.due = A.due - s.clock.ticks;
        const F = forecast27514(6), fact = [], hrs = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); hrs.push(s.workHours); }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.hrs = hrs;
        for (let k = 0; k < 3; k++) { __month(); hrs.push(s.workHours); }
        out.hrs = hrs; out.logs = s.log.slice(0, 20).map(e => e.title);
        if (ab0 != null) thought277.auto.base = ab0;
        return out;
      });
      if (!r || r.error) { check(false, '5. ' + tag + ': сценарий', r); await ctx.close(); continue; }
      const diff = r.F.map((f, i) => Math.abs(f - r.fact[i]));
      check(diff.every(d => d <= 2), '5. ' + tag + ': fr (ответ через 2 мес.) — прогноз = факт на 6 месяцев со сменой часов', { F: r.F, fact: r.fact, hrs: r.hrs });
      check(r.due === 2 && r.hrs[0] === 40 && r.hrs[1] === 30 && r.hrs[6] === 30 && r.hrs[7] === 40 && r.logs.includes('Часы согласованы на полгода') && r.logs.includes('Прежние часы'), '5. ' + tag + ': «на полгода» — 30 ч полгода, потом снова 40 ч сами, записи', r);
      check(!errors.length, '5. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. «Нет, завал — возьмите отпуск»: пункт «Ожидают ответа», время идёт ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3026 });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const out = {};
        __adult({ hours: 40, months: 30 });
        ask302('hours', 20); s.hours302.ask.out = 'offer';
        s.clock.running = true; advanceMonth(); out.running = s.clock.running; out.pending = s.pending.length; out.pend = s.pending.map(q => q.type); out.stops = (s.clock.stop27563 || []).map(x => x.kind); s.pending = []; s.clock.running = false;
        out.items = decisionItems24().filter(i => i.ref?.kind === 'hours302').map(i => i.title);
        out.log = s.log.slice(0, 5).map(e => e.title + ' | ' + e.text);
        openDecision24('hours302', s.hours302.offer?.id); out.win = __labels().map(b => b.l);
        __click(/^Взять отпуск · 1 мес\.$/); __close();
        out.leave = s.hours302.leave ? { ...s.hours302.leave } : null; out.items2 = decisionItems24().filter(i => i.ref?.kind === 'hours302').length;
        out.T = s.clock.ticks; out.mood = s.mood;
        return out;
      });
      if (!r || r.error) check(false, '6. сценарий', r);
      else {
        check(r.running === true && r.pending === 0 || !r.pend.some(x => /hours302/.test(x)) && !r.stops.includes('hours302') && (r.stops.length > 0 || r.pend.length > 0) /* 275.75: время держит не 302 (инициатива или окно месяца) */, '6. ответ руководителя приходит записью — время не останавливается', r);
        check(r.items.length === 1 && /Часы не согласовали/.test(r.log.join('\n')) && /отпуск за свой счёт/.test(r.log.join('\n')), '6. отказ с предложением отпуска — запись и пункт «Ожидают ответа»', r);
        check(r.win.some(l => /^Взять отпуск · 1 мес\./.test(l)) && r.leave && r.leave.from === r.T + 1 && r.leave.n === 1 && r.items2 === 0, '6. «Взять отпуск · 1 мес.» — отпуск с ближайшего месяца, пункт ушёл', r);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Старое сохранение: неполная ставка, идущий декрет; продолжение 274 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3027, gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ hours: 20, months: 40, cashK: 6 });
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
        const P = __person('Партнер', 70, 36, 'm'); P.cohabit = true; P.married = true;
        const baby = __kid(0, 'f', P); baby.age = 0;
        const okLeave = typeof beginParentalLeave54 === 'function' && beginParentalLeave54(baby.id, 'player', 6);
        out.leave = !!okLeave; __close();
        delete s.hours302; // как в сохранении до 302
        document.querySelectorAll('.toast').forEach(e => e.remove());
        hoursMenu(); out.toast = [...document.querySelectorAll('.toast')].map(e => e.textContent).join(' | '); out.modal = $('#modal').open; __close();
        const F = forecast27514(3), fact = [];
        for (let k = 0; k < 3; k++) { __month(); fact.push(s.cash); }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round);
        out.hours = s.workHours; out.has = !!s.hours302;
        const bad = [];
        for (let k = 0; k < 12; k++) { __month(); bad.push(...__finite({ c: s.cash, sal: s.job?.salary, h: s.workHours, z: s.hours302 || {} })); }
        out.bad = bad;
        if (ab0 != null) thought277.auto.base = ab0;
        // Продолжение 274: отпуск и просьбы прежнего героя не переходят.
        if (__has() && s.job) { company18(); ask302('hours', 30); }
        out.askBefore = !!s.hours302?.ask;
        const son = __kid(22, 'm', P); son.age = 22; son.birthYear = s.year - 22; son.occupation = 'Студент';
        familyState27(); if (son.bio27) son.bio27.parents = ['player', P.id];
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {} render(); out.cands = continueCandidates274().map(c => (c.id === son.id ? '*' : '') + c.label + (c.disabled ? ':' + c.disabled : ''));
        window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
        let ok = false; try { ok = continueAs274(son.id); } catch (e) { out.err = String(e.message); }
        for (let i = 0; i < 3 && $('#modal').open; i++) closeModal();
        out.cont = ok; out.after = s.hours302 ? JSON.stringify(s.hours302) : null; out.name = s.name;
        return out;
      });
      if (r.error) check(false, '7. сценарий', r);
      else {
        check(r.leave && /после декрета/.test(r.toast) && !r.modal, '7. идёт декрет — «Рабочие часы можно обсудить после декрета», как раньше', r);
        check(r.F.every((f, i) => Math.abs(f - r.fact[i]) <= 2) && r.hours === 20 && !r.has, '7. сохранение до 302: неполная ставка остаётся, прогноз = факт, ничего не записано', r);
        check(!r.bad.length, '7. 15 месяцев без NaN', r.bad.slice(0, 5));
        check(BASE || r.askBefore && r.cont && !r.after, '7. продолжение 274: просьба прежнего героя не переходит', { ask: r.askBefore, cont: r.cont, after: r.after, err: r.err, cands: r.cands });
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. 24 месяца с просьбами в 6 странах: без NaN, время не стоит ----------
    for (const inf of ['', 'off']) {
      const tag = inf ? 'INF=off' : 'с индексом';
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 3028, inf });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const out = { bad: [], asks: 0, outs: {} };
        for (const cc of ['kr', 'jp', 'za', 'it', 'pl', 'au']) {
          s.country = cc; s.citizenships = [...new Set([...(s.citizenships || []), cc])]; try { s.housing.city = cities[cc][0]; } catch (e) {}
          __adult({ hours: 40, months: 4 + (cc.charCodeAt(0) % 3) * 6 });
          if (s.job.workplace) { s.job.workplace.country = cc; s.job.workplace.city = residenceCity(); }
          for (let k = 0; k < 24 && s.job && !s.dead; k++) {
            const h = s.workHours === 40 ? (k % 2 ? 20 : 30) : 40;
            const w8 = why302('hours', h); (out.whys ||= {})[w8.replace(/\d.*/, '')] = 1;
            if (!w8) { out.asks++; ask302('hours', h); }
            else if (!why302('leave', 0) && k % 5 === 0) { out.asks++; ask302('leave', 0, 1); }
            const z = s.hours302; if (z?.offer && k % 3 === 0) takeLeave302(1);
            __month();
            for (const h of z?.hist || []) out.outs[h.out] = 1;
            out.bad.push(...__finite({ c: s.cash, sal: s.job?.salary, h: s.workHours, z: s.hours302 || {}, w: week276() }).map(x => cc + k + x));
          }
          try { for (const f of forecast27514(6)) if (!Number.isFinite(f.cash)) out.bad.push(cc + 'fc'); if (!Number.isFinite(monthlyBudget().free)) out.bad.push(cc + 'mb'); } catch (e) { out.bad.push(e.message); }
        }
        return out;
      });
      if (!r || r.error) check(false, '8. ' + tag + ': сценарий', r);
      else check(!r.bad.length && r.asks > 6, '8. ' + tag + ': 6 стран × 24 мес. с просьбами (' + r.asks + ', ответы: ' + Object.keys(r.outs).join(', ') + ') — без NaN', { bad: r.bad.slice(0, 5), whys: r.whys });
      check(!errors.length, '8. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. Отпуск за свой счёт у героя, которому помогают родители (301): прогноз = факт ----------
    for (const inf of ['', 'off']) {
      const tag = inf ? 'INF=off' : 'с индексом';
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 30210, inf });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
        __adult({ age: 20, hours: 20, months: 30, cashK: 3 });
        Object.assign(s.housing, { mode: 'rent', occupant: null, active: true }); if (s.family17) s.family17.household = null;
        s.job.salary = Math.round(livingNeed68() * 12 * .4);
        for (const q of parents17()) { q.privateCash = c().cost * 3; if (q.inner) q.inner.trust = 75; q.alive = true; q.country = s.country; if (typeof estates58 === 'function') estates58().purchases[q.id] = s.clock.ticks + 999; }
        __month();
        const off = livingOffer68(); if (!(off && agreeLiving68())) return { nosupport: livingQuote68().amount };
        ask302('leave', 0, 2); const A = s.hours302.ask; A.out = 'yes';
        const F = forecast27514(6), got = [], paid = [], lv = [];
        for (let i = 0; i < 5; i++) { const h0 = students68().support.history.length; __month(); got.push(s.cash); const h = students68().support.history; paid.push(h.length > h0 ? Math.round(h[h.length - 1].paid) : 0); lv.push(leaveAt302(s.clock.ticks)); }
        if (ab0 != null) thought277.auto.base = ab0;
        return { F: F.slice(0, 5).map(f => Math.round(f.cash)), got: got.map(Math.round), paid, lv };
      });
      if (!r || r.error || r.nosupport != null) check(false, '10. ' + tag + ': сценарий', r);
      else {
        const d = r.F.map((f, i) => Math.abs(f - r.got[i]));
        check(d.every(x => x <= 2) && r.lv[0] && r.lv[1] && !r.lv[2], '10. ' + tag + ': отпуск за свой счёт и помощь родителей (301) — прогноз = факт на 5 месяцев', r);
        check(r.paid[0] > r.paid[2] && r.paid[2] > 0, '10. ' + tag + ': в отпуске заработка нет — помощь родителей на эти месяцы больше', r.paid);
      }
      check(!errors.length, '10. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 11. По проверке: записи всегда, 4→3, своя ступень, мало людей, несовершеннолетний, нет компании, больничный, проекты ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 30211 });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const out = {};
        // а) лимиты режиссёра полны — ответ всё равно в «Истории»
        __adult({ hours: 40, months: 30 });
        ask302('hours', 20); s.hours302.ask.out = 'no';
        const d = director277(), k = titleKey277('Часы не согласовали', '');
        d.rep[k] = [1, 2, 3, 4, 5, 6].map(i => s.clock.ticks - i); year277(); d.y.n = 50;
        __close(); advanceMonth(); s.pending = [];
        out.must = s.log.some(e => e.title === 'Часы не согласовали');
        // б) 4 → 3: команда остаётся
        __adult({ hours: 40, months: 30 }); s.job.rank27524 = 4;
        ask302('hours', 20); s.hours302.ask.out = 'rank'; __month();
        out.r43 = { rank: s.job.rank27524, text: (s.log.find(e => e.title === 'Часы согласованы, ступень ниже') || {}).text || '' };
        // в) ступень без записи (по лестнице) — новых часов ответственности нет
        __adult({ hours: 40, months: 30 }); delete s.job.rank27524; s.job.professionId = 'store';
        const r0 = rank27524(s.job), h0 = jobResp27524();
        ask302('hours', 20); s.hours302.ask.out = 'rank'; __month();
        out.calc = { r0, h0, r1: rank27524(s.job), h1: jobResp27524() };
        // г) «больше часов» в небольшой организации — без «работал меньше»
        __adult({ hours: 20, months: 30, size: 'small' }); company18().performance = 60;
        out.smallUp = hours302Texts.no[negKey302(odds302('hours', 40))];
        // д) до 18 лет отпуска за свой счёт нет
        const age0 = s.age; s.age = 17; out.minor = why302('leave', 0); s.age = age0;
        // е) нет компании: шанс на карточке = брошенный
        __adult({ hours: 40, months: 30 }); delete s.job.company18;
        hoursMenu(); __click(/^20 ч\/нед\. · /); out.cardText = $('#modal').innerText; __click(/^Попросить руководителя$/); __close();
        out.askP = s.hours302?.ask?.p; out.askCo = s.hours302?.ask?.co; out.co = s.job.company18?.id;
        // ж) отпуск со следующего месяца — больничный в этом месяце заводится; в отпуске — проектов нет
        __adult({ hours: 40, months: 30 }); ask302('hours', 20); s.hours302.ask.out = 'offer'; __month();
        takeLeave302(1);
        out.sick = !!startSick284('Пневмония', 'heavy', 2); if (s.health284) s.health284.sick = null;
        __month(); document.querySelectorAll('.toast').forEach(e => e.remove());
        out.inLeave = leaveNow302(s.clock.ticks); projectMenu32(); out.proj = { modal: $('#modal').open, toast: [...document.querySelectorAll('.toast')].map(e => e.textContent).join('|') }; __close();
        return out;
      });
      if (!r || r.error) check(false, '11. сценарий', r);
      else {
        check(r.must, '11. ответ руководителя пишется, даже когда лимиты «Истории» полны (класс must)', r.must);
        check(r.r43.rank === 3 && r.r43.text && !/команды больше нет/.test(r.r43.text), '11. 4 → 3: ступенью ниже, команда остаётся', r.r43);
        check(r.calc.r0 >= 2 && r.calc.h0 === 0 && r.calc.r1 === r.calc.r0 - 1 && r.calc.h1 === 0, '11. ступень по лестнице без записи: ниже — без новых часов ответственности', r.calc);
        check(r.smallUp && !/меньше/.test(r.smallUp), '11. отказ на «больше часов» в небольшой организации — не «чтобы кто-то работал меньше»', r.smallUp);
        check(/18/.test(r.minor || ''), '11. до 18 лет отпуска за свой счёт нет', r.minor);
        const shown = (/Шанс согласия\s*(\d+)%/i.exec(r.cardText) || [])[1];
        check(r.co && r.askCo === r.co && shown != null && +shown === Math.round(r.askP * 100), '11. без компании в сохранении: шанс на карточке = брошенный', { shown, p: r.askP, co: r.co, askCo: r.askCo });
        check(r.sick, '11. отпуск со следующего месяца — больничный в этом месяце заводится', r.sick);
        check(r.inLeave && !r.proj.modal && /отпуске за свой счёт/.test(r.proj.toast), '11. в отпуске «Дополнительный проект» не взять', r.proj);
      }
      check(!errors.length, '11. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 12. Декрет: ответ «да» ждёт конца декрета, отпуск в декрет не обнуляет декретные; прогноз = факт ----------
    for (const inf of ['', 'off']) {
      const tag = inf ? 'INF=off' : 'с индексом';
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 30212, gender: 'f', inf });
      const r = await ev(pg, () => {
        if (!__has()) return null;
        const out = {};
        const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
        __adult({ hours: 40, months: 30, cashK: 8 });
        const P = __person('Партнер', 70, 36, 'm'); P.cohabit = true; P.married = true;
        const baby = __kid(0, 'f', P); baby.age = 0;
        ask302('hours', 30); s.hours302.ask.out = 'yes';
        out.dec = beginParentalLeave54(baby.id, 'player', 3); __close();
        out.ends = parentalLeave54('player')?.ends - s.clock.ticks;
        const F = forecast27514(6), got = [], hrs = [];
        for (let k = 0; k < 6; k++) { __month(); got.push(s.cash); hrs.push(s.workHours); }
        out.F = F.map(f => Math.round(f.cash)); out.got = got.map(Math.round); out.hrs = hrs;
        // отпуск за свой счёт, а потом декрет: декретные идут
        __adult({ hours: 40, months: 30, cashK: 8 });
        const P2 = __person('Партнер', 70, 36, 'm'); P2.cohabit = true; P2.married = true;
        const b2 = __kid(0, 'm', P2); b2.age = 0;
        ask302('hours', 20); s.hours302.ask.out = 'offer'; __month(); takeLeave302(3); __month();
        out.dec2 = beginParentalLeave54(b2.id, 'player', 3); __close();
        const F2 = forecast27514(3), got2 = [], own = [];
        for (let k = 0; k < 3; k++) { own.push(Math.round(at27514(1, own27514))); __month(); got2.push(s.cash); }
        out.F2 = F2.map(f => Math.round(f.cash)); out.got2 = got2.map(Math.round); out.own = own;
        if (ab0 != null) thought277.auto.base = ab0;
        return out;
      });
      if (!r || r.error) check(false, '12. ' + tag + ': сценарий', r);
      else {
        const d = r.F.map((f, i) => Math.abs(f - r.got[i])), d2 = r.F2.map((f, i) => Math.abs(f - r.got2[i]));
        check(r.dec && r.hrs[0] === 40 && r.hrs[r.ends - 2] === 40 && r.hrs[r.ends - 1] === 30 /* hrs[k] — после месяца T+1+k; декрет идёт на тиках < T+ends */ && d.every(x => x <= 2), '12. ' + tag + ': «да» в декрет — новые часы с конца декрета, прогноз = факт', r);
        check(r.dec2 && r.own.every(v => v > 0) && d2.every(x => x <= 2), '12. ' + tag + ': декрет в отпуске за свой счёт — декретные идут, прогноз = факт', { own: r.own, F2: r.F2, got2: r.got2 });
      }
      check(!errors.length, '12. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Телефон 360×740: «Рабочая неделя», «Попросить …», «Отпуск за свой счёт» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3029, viewport: { width: 360, height: 740 } });
      const r = await ev(pg, () => {
        __adult({ hours: 40, months: 24 });
        const look = () => { const d = $('#modal'), main = [...d.querySelectorAll('.main273 button, .options button')].find(b => !b.disabled && b.offsetParent); const rc = main?.getBoundingClientRect();
          return { title: d.querySelector('h2')?.textContent || '', wide: Math.max(document.documentElement.scrollWidth, d.scrollWidth), card: !!d.querySelector('.top273'), mainTop: rc ? Math.round(rc.top) : null, mainBottom: rc ? Math.round(rc.bottom) : null, label: main ? optLabel273(main) : '' }; };
        const out = {};
        hoursMenu(); out.week = look();
        __click(/^20 ч\/нед\. · /); out.ask = look(); out.askMain = [...document.querySelectorAll('#modal .main273 button')].map(b => optLabel273(b));
        __click(/^Назад$/); __click(/^Отпуск за свой счёт$/); out.leave = look();
        __close();
        return out;
      });
      if (r.error) check(false, '9. сценарий', r);
      else {
        check([r.week, r.ask, r.leave].every(w => w.wide <= 362), '9. 360×740: без горизонтальной прокрутки', r);
        check(r.ask.card && r.askMain.includes('Попросить руководителя') && r.ask.mainBottom != null && r.ask.mainBottom <= 740, '9. «Попросить руководителя» — главная кнопка карточки, на первом экране', r);
        check(r.week.card && r.leave.card, '9. окна — карточки 273', r);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без hours302)' : ''));
  process.exit(fail ? 1 : 0);
})();
