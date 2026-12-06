// Проверки сборки 275.63 «Сверка №6» (fixes27563.js и точечные правки «275.63» в aging58.js, family-travel53.js,
// continue274.js, offline-game.js, display269.js, events54.js, prof295.js, trajectory16.js, fixes27562.js).
//   node tools/verify27563_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27563_sverka.js  — без индекса (деньги — и так, и так)
//   BASE=1 — index.html без fixes27563.js: проверки того, что делает файл, падают (точечные правки остаются).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27563\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 27563, country = 'de', age = '18', gender = 'f', viewport = { width: 1280, height: 900 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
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
    window.__calm = rand => () => .1 + .89 * rand();
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 2));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 30;
    };
    window.__kid = (age = 9, gender = 'm', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.inner.trust = 70; familySchoolState(); if (k.school) k.school.grades = 70; childState55(k).fatigue = 30; return k;
    };
    window.__pet = (kind, owner = 'player', extra = {}) => {
      const p = { id: 'tp' + kind + (s.pets || []).length + Math.round(performance.now()), kind, name: ({ cat: 'Мурка', dog: 'Рекс', rabbit: 'Пух' })[kind], sex38: 'f', alive: true, months: 24, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1, ...extra };
      p.household183 = { owner, keeper: 'player', payer: 'player', country: s.country, city: residenceCity() };
      s.pets.push(p); return p;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ({ l: (typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim(), h: b.querySelector('small')?.textContent || '', d: b.disabled, top: Math.round(b.getBoundingClientRect().top) }));
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без fixes27563.js' : 'код: fixes27563.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const scripts = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = scripts.indexOf('fixes27563.js'), b = scripts.indexOf('bootstrap61.js');
      check(i > 0 && (b === i + 1 || scripts.slice(i + 1, b).every(n => /^(fixes27573|fixes2738(-data)?|fixes2739(-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|mortality2581(-data)?|fixes2943(-data)?|fixes27574(-data)?|pensions2831|goals296|offers297|childhood298|childhood300|jobs299|family301|hours302|fixes27565|parents303|fixes27564|fixes27566|fixes27567|fixes27568|fixes27569|prof305|jobs305|camps307|wallets308|finale309|elder311|reviews313|emigr310|goals314|biz312|injury315|troupe317|romance316|fixes27571|fixes27570|forks306|storage304)/.test(n))) /* 283.1: за ним только pensions2831*.js; 296, 297, 298 */ && scripts.indexOf('fixes27562.js') < i, '0. fixes27563.js — последним перед bootstrap61.js', scripts.slice(Math.max(0, i - 2), i + 2));
      const src = fs.readFileSync(path.join(ROOT, 'fixes27563.js'), 'utf8');
      check(!/\(\?<[=!]/.test(src), '0. без lookbehind');
      const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(assets.includes('fixes27563.js') && /life-offline-(295\.([6-9]|\d\d)|29[6-9][.\d]*|3\d\d[.\d]*)/ /* 296, 297: и новее */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файл в списке, кэш life-offline-295.6');
      check(/Оставьте вкладку открытой\./.test(fs.readFileSync(path.join(ROOT, 'offline-game.js'), 'utf8')), 'B4. офлайн: «Оставьте вкладку открытой.»');
      check(/'Допуск не получен'/.test(fs.readFileSync(path.join(ROOT, 'trajectory16.js'), 'utf8')), 'C5. запись «Допуск не получен» вместо «Экзамен на допуск не сдан»');
      const suite = fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8');
      check(['verify284_health', 'verify286_theatre', 'verify2861_reviews', 'verify287_twins', 'verify288_districts', 'verify289_childhood', 'verify290_prof', 'verify291_pets', 'verify292_concerts', 'verify293_offers', 'verify295_prof', 'verify27561_asks', 'verify27563_sverka'].every(n => suite.includes(n)), 'A5. release-suite.sh гоняет 284, 286, 286.1, 287–293, 295 и 275.5x/275.6x с индексом');
    }

    // ---------- A1. Пенсия после назначения не уменьшается ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', age: '18', gender: 'm', seed: 7031 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(3));
        __grow(66); s.job = null; s.cash = c().cost * 40; s.workHours = null;
        const st = st283(); st.rec = { eg: { m: 480, p: 480, x: 480 * 2.2 } }; st.res = { eg: 66 * 12 }; st.job = null; st.claim = null; st.idle = 6;
        for (let i = 0; i < 8 && !st.ret; i++) __month();
        if (!st.ret) return { noret: true, age: s.age };
        __month();
        const idx = () => (typeof penIdx294 === 'function' ? penIdx294(s.country, st.ret.y294) : 1);
        const P0 = pensionCalc283().amount, I0 = idx(), x0 = st.rec.eg.p ? st.rec.eg.x / st.rec.eg.p : 0;
        // Пенсионер берёт работу с маленьким заработком на два года.
        s.job = generateJob(); s.job.salary = Math.round(c().wage * .1); s.workHours = 20; delete s.job.contract45;
        for (let i = 0; i < 36; i++) { if (!s.job) { s.job = generateJob(); s.job.salary = Math.round(c().wage * .1); s.workHours = 20; delete s.job.contract45; } __month(); }
        s.job = null; s.workHours = null;
        __month();
        const P1 = pensionCalc283().amount, I1 = idx(), x1 = st.rec.eg.p ? st.rec.eg.x / st.rec.eg.p : 0;
        // Пенсия по снимку: строка «Стаж» в «Пенсия и пособия» — нынешний стаж (с годами работы после назначения).
        const pc = pensionCalc283(), card = typeof pensionCard27544 === 'function' ? pensionCard27544() : null, row = card?.rows.find(x => x.label === 'Стаж');
        const stazh = { held: !!pc.held27563, months: pc.months, snapMonths: pc.rec27563Months, recM: st.rec.eg.m, row: row?.value, want: yearsWord283(st.rec.eg.m) };
        // Прогноз = факт: три месяца пенсии.
        const F = forecast27514(3).map(f => f.cash); const got = [];
        for (let i = 0; i < 3; i++) { __month(); got.push(s.cash); }
        return { P0, P1, I0, I1, x0, x1, snap: !!st.ret.rec27563, F, got, age: s.age, stazh };
      });
      if (r?.error || r?.noret) check(false, 'A1. сценарий', r);
      else {
        console.log('     A1: пенсия ' + Math.round(r.P0) + ' → ' + Math.round(r.P1) + ' (индекс правила ' + r.I0.toFixed(3) + ' → ' + r.I1.toFixed(3) + '), средняя ' + r.x0.toFixed(3) + ' → ' + r.x1.toFixed(3));
        check(r.x1 < r.x0 - .05, 'A1. сценарий: работа с маленьким заработком после назначения снизила среднюю', [r.x0, r.x1]);
        check(r.P1 >= r.P0 * (r.I1 / r.I0) * .999, 'A1. пенсия после трёх лет работы — не меньше назначенной × индекс', r);
        const d = r.F.map((f, i) => Math.abs(f - r.got[i]));
        check(d.every(x => x < 1.5), 'A1. прогноз = факт на три месяца пенсии', { F: r.F, got: r.got });
        check(r.stazh.held && r.stazh.months > r.stazh.snapMonths && r.stazh.row === r.stazh.want, 'A1. пенсия по снимку — в «Пенсия и пособия» стаж нынешний, а не снимка', r.stazh);
      }
      check(!errors.length, 'A1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- A2. Уход за родными: строка = списание ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f', seed: 7041 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(4));
        __adult({ age: 50, cashK: 30 });
        // Тётя (родня по роли, без bio27, фоновая): relative2757 — да, kin27/adultEligible55 — нет.
        const A = __person('Тетя', 60, 82, 'f'); A.background55 = true; delete A.bio27; A.country = s.country;
        const out = { rel: relative2757(A), kin: kin27(A), elig: adultEligible55(A) };
        A.elder27561 = { mode: 'pay', since: s.clock.ticks, need: 2 };
        const pays = []; const pe = payExpense23;
        payExpense23 = function (amount, purpose, ...rest) { if (/Помощь пожилому/.test(purpose)) pays.push(amount); return pe.call(this, amount, purpose, ...rest); };
        const rows = [];
        try {
          for (let m = 0; m < 3; m++) {
            const L = lines27514(), row = L.out.find(x => x.id === 'elder');
            const n0 = pays.length; __month();
            rows.push({ line: row ? Math.round(row.v) : 0, paid: Math.round(pays.slice(n0).reduce((a, b) => a + b, 0)) });
          }
        } finally { payExpense23 = pe; }
        out.rows = rows;
        // Договорённость «оплачивать» по старой цене: месяц переходит на нынешнюю, строка и кнопка — та же сумма.
        const a = A.aging58; if (a?.care) a.care.fee = a.care.fee * .9;
        const L2 = lines27514(), row2 = L2.out.find(x => x.id === 'elder');
        const price = localAmount16(elderCareFee58(A), A.country);
        __month();
        out.after = { line: row2 ? Math.round(row2.v) : 0, price: Math.round(price), fee: Math.round(localAmount16(A.aging58?.care?.fee || 0, A.country)) };
        elderMenu58(A.id);
        out.btn = __labels().find(b => /^Нанять помощника · /.test(b.l))?.l || ''; out.payNow = Math.round(payFee27561(A)); out.priceNow = Math.round(localAmount16(elderCareFee58(A), A.country));
        out.text = document.querySelector('#modal')?.innerText || '';
        return out;
      });
      if (r?.error) check(false, 'A2. сценарий', r);
      else {
        check(r.rel && !r.kin && !r.elig, 'A2. сценарий: тётя — родня 275.61, но не kin27 и не adultEligible55', r);
        check(r.rows.length === 3 && r.rows.every(x => x.line > 0 && x.line === x.paid), 'A2. «Уход за родными»: строка = списание месяца', r.rows);
        check(r.after.line === r.after.price && r.after.fee === r.after.price, 'A2. договорённость «оплачивать» по старой цене — месяц и строка по нынешней цене', r.after);
        check(r.btn.replace(/\s/g, '').includes(String(r.priceNow) + '€') && r.payNow === r.priceNow, 'A2. «Всегда оплачивать» и кнопка «Нанять помощника» — одна сумма', [r.btn, r.payNow, r.priceNow]);
      }
      check(!errors.length, 'A2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- A3. Время не стоит без окна; пункт держит время до ответа ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f', seed: 7051 });
      const r = await ev(pg, () => {
        __adult({ age: 30 });
        const out = {};
        const clk = () => ({ run: s.clock.running, res: !!s.clock.resumeAfterChoice, stop: [].concat(s.clock.stop27563 || []).map(x => x.kind).join(',') || null, modal: $('#modal').open, pend: s.pending.length });
        const reset = () => { __close(); s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.choiceActive = false; delete s.clock.stop27563; s.illness = null; };
        const fin = () => { show('Финансы', 'Проверка', [{ label: 'Назад', fn: () => {} }]); closeModal(); };
        const last = () => [...document.querySelectorAll('#modal .options button:not([disabled])')].at(-1);
        const answer = () => { const b = [...document.querySelectorAll('#modal .options button:not([disabled])')][0]; if (b) b.click(); for (let i = 0; i < 3 && $('#modal').open; i++) { const c2 = last(); if (c2) c2.click(); else closeModal(); } };
        // (а) отклик прежнего поиска (trajectory16): событие из очереди разобрано без окна.
        s.pending = [{ type: 'offer', job: { title: 'Администратор', salary: Math.round(c().wage), careerId: 'office' } }];
        s.clock.running = true; s.clock.resumeAfterChoice = true; s.clock.running = false;
        resolvePending();
        out.a = clk();
        reset();
        // (а') окно очереди, ответ сам зовёт resolvePending, следующее событие устарело (romance без человека):
        // ход не возвращается посреди выбора — после ответа время идёт.
        const F0 = __person('Друг', 60, 31, 'm'); F0.alive = false;
        s.pending = [{ type: 'test27563' }, { type: 'romance', id: F0.id }];
        s.clock.running = true; s.clock.resumeAfterChoice = true; s.clock.running = false;
        show('Окно очереди', 'Проверка', [{ label: 'Ответ', fn: () => { s.pending.shift(); save(); render(); if (s.pending.length) resolvePending(); } }]);
        choose(0);
        out.a2 = clk();
        reset();
        // (а'') «Перекур с коллегами» → «Пропустить», следом устаревшее romance: время идёт.
        s.pending = [{ type: 'habit78', kind: 'smoke', context: 'work' }, { type: 'romance', id: F0.id }];
        s.clock.running = true; s.clock.resumeAfterChoice = true; s.clock.running = false; resolvePending();
        out.habitWin = $('#modal').open ? document.querySelector('#modal h2,#modal h3')?.textContent : null;
        { const skip = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /^Пропустить/.test(b.textContent.trim())) || last();
          out.habitBtn = skip ? skip.textContent.trim().slice(0, 40) : null; if (skip) skip.click(); }
        out.habit = clk();
        reset();
        // (б) уведомление life61: время шло — запомнен пункт (не resumeAfterChoice).
        s.clock.running = true; const n = notice61('test27563', 'Проверка', 'Проверка', {});
        out.b1 = { ...clk(), id: [].concat(s.clock.stop27563 || [])[0]?.id === n.id };
        fin(); out.b1fin = clk();
        n.status = 'read'; fin(); out.b1ans = clk();
        reset();
        // Происшествие: стоит, пока не ответили (открыть и закрыть «Финансы», открыть окно происшествия и закрыть крестиком).
        const z = incidents56(); z.lastEvent = -99; z.events = z.events.filter(q => q.status !== 'offered');
        s.clock.running = true; const q = createIncident56(incidentPool56()[0]);
        out.b2 = { made: !!q, ...clk() };
        fin(); out.b2fin = clk();
        if (q) { incidentMenu56(q.id); closeModal(); } out.b2x = clk();
        if (q) { incidentMenu56(q.id); answer(); }
        out.b3 = clk();
        reset();
        // Пауза игрока: время стояло — происшествие после ответа время не пускает.
        z.lastEvent = -99; z.events = z.events.filter(q => q.status !== 'offered');
        s.clock.running = false; const q2 = createIncident56(incidentPool56()[0]);
        out.p0 = { made: !!q2, ...clk() };
        if (q2) { incidentMenu56(q2.id); answer(); }
        out.p1 = clk();
        reset();
        // Своя пауза игрока: запомненное сброшено.
        s.clock.running = true; notice61('test27563t', 'Проверка паузы', 'Проверка', {}); out.t0 = { made: true, ...clk() };
        toggleClock(); toggleClock();
        out.t = clk();
        reset();
        // Инициатива близкого (расставание) + следом окно очереди о другом человеке: после окна время стоит, пока
        // не ответили на инициативу; ответили — идёт.
        const P = __person('Партнер', 70, 31, 'm'); P.cohabit = false; P.married = false;
        const F = __person('Друг', 60, 31, 'm');
        const iz = initiatives68(); iz.offers = []; iz.cooldowns = {};
        s.clock.running = true; const iq = offerInitiative68(P, 'breakup');
        out.i0 = { made: !!iq, ...clk(), why: iq ? '' : initiativeWhy68(P, 'breakup') };
        // Событие очереди о другом человеке (разбирается без окна или с окном) — время стоит.
        s.pending.push({ type: 'romance', id: F.id });
        { const x = s.clock; x.resumeAfterChoice = x.running || x.resumeAfterChoice; x.running = false; resolvePending(); }
        for (let i = 0; i < 3 && $('#modal').open; i++) { const b = last(); if (b) b.click(); else closeModal(); }
        out.i1a = { ...clk(), open: iz.offers.filter(o => o.status === 'offered').length };
        // Окно, которое обещало ход (resumeAfterChoice), — ответили на него, инициатива ждёт: время всё равно стоит.
        s.clock.resumeAfterChoice = true; s.clock.choiceActive = false;
        show('Окно очереди', 'Проверка', [{ label: 'Ответ', fn: () => {} }]);
        out.iwin = $('#modal').open; choose(0);
        out.i1 = { ...clk(), open: iz.offers.filter(o => o.status === 'offered').length };
        if (iq) { initiativeMenu68(iq.id); const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /^Предложить ещё поговорить/.test(b.textContent.trim())); if (b) b.click(); for (let i = 0; i < 3 && $('#modal').open; i++) closeModal(); }
        out.i2 = { ...clk(), open: iz.offers.filter(o => o.status === 'offered').length };
        reset();
        // Два пункта за ход: уведомление, следом инициатива (время уже стоит) — ответили на одно, время стоит до второго.
        { iz.offers = []; iz.cooldowns = {};
          s.clock.running = true; const n2 = notice61('test27563two', 'Проверка двух', 'Проверка', {}); const q4 = offerInitiative68(P, 'date');
          out.two0 = { made: !!q4, ...clk() };
          n2.status = 'read'; fin(); out.two1 = clk();
          if (q4) { initiativeMenu68(q4.id); const b = [...document.querySelectorAll('#modal .options button:not([disabled])')].find(b => /^Не сейчас/.test(b.textContent.trim())); if (b) b.click(); for (let i = 0; i < 3 && $('#modal').open; i++) closeModal(); }
          out.two2 = clk(); }
        reset();
        // Настоящий месяц: уведомление life61 и окно, которое шлюз откладывает (стакан пуст), — время стоит по пункту;
        // открыть и закрыть «Финансы» — всё ещё стоит.
        { const am = autonomousMonth; __room(); const g = typeof gate277 === 'function' ? gate277() : null;
          autonomousMonth = function (...a) { const o = am.apply(this, a); notice61('test27563m', 'Проверка месяца', 'текст', {}); if (g) g.w = 0; s.pending.push({ type: 'offer', job: { title: 'Курьер', salary: Math.round(c().wage), careerId: 'office' } }); return o; };
          s.clock.running = true; try { advanceMonth(); } finally { autonomousMonth = am; }
          out.m0 = { ...clk(), items: (decisionItems24() || []).some(i => i.ref?.kind === 'life61') };
          if (!$('#modal').open && !s.pending.length) fin();
          out.m1 = clk(); }
        reset();
        // То же без уведомления: шлюз отложил окно — время идёт.
        { const am = autonomousMonth; __room(); const g = typeof gate277 === 'function' ? gate277() : null;
          autonomousMonth = function (...a) { const o = am.apply(this, a); if (g) g.w = 0; s.pending.push({ type: 'offer', job: { title: 'Курьер', salary: Math.round(c().wage), careerId: 'office' } }); return o; };
          s.clock.running = true; try { advanceMonth(); } finally { autonomousMonth = am; }
          out.m2 = clk(); }
        reset();
        // (в) поломка чужой машины.
        s.clock.running = true; s.clock.resumeAfterChoice = false;
        const v = { id: 'vpar', kind: 'car', model: (typeof vehicleModels56 !== 'undefined' ? Object.keys(vehicleModels56)[0] : 'x'), owner: 'parent-x', status: 'owned', condition: 50, history: [] };
        out.c = { q: createBreakdown27371(v), running: s.clock.running };
        return out;
      });
      if (r?.error) check(false, 'A3. сценарий', r);
      else {
        check(r.a.run && !r.a.pend && !r.a.modal, 'A3а. событие разобрано без окна — время снова идёт', r.a);
        check(r.a2.run && !r.a2.modal && !r.a2.pend, 'A3а. ответ окна сам разобрал очередь (следующее событие устарело) — после выбора время идёт', r.a2);
        check(!!r.habitWin && r.habit.run && !r.habit.modal && !r.habit.pend, 'A3а. «Перекур с коллегами» → «Пропустить», следом устаревшее событие — время идёт', { win: r.habitWin, btn: r.habitBtn, ...r.habit });
        check(!r.b1.run && !r.b1.res && r.b1.stop === 'life61' && r.b1.id, 'A3б. уведомление life61 остановило время и запомнило пункт (без resumeAfterChoice)', r.b1);
        check(!r.b1fin.run, 'A3б. уведомление без ответа: открыть и закрыть «Финансы» — время стоит', r.b1fin);
        check(r.b1ans.run && !r.b1ans.stop, 'A3б. на уведомление ответили — после окна время идёт', r.b1ans);
        check(r.b2.made && !r.b2.run && r.b2.stop === 'incident56', 'A3б. происшествие остановило время и запомнило пункт', r.b2);
        check(!r.b2fin.run && !r.b2x.run, 'A3б. происшествие без ответа: «Финансы» и закрытое крестиком окно происшествия — время стоит', [r.b2fin, r.b2x]);
        check(r.b3.run && !r.b3.modal, 'A3б. после ответа на происшествие время снова идёт', r.b3);
        check(r.p0.made && !r.p0.stop && !r.p1.run, 'A3. время стояло (пауза игрока) — после ответа на происшествие не идёт', [r.p0, r.p1]);
        check(r.t0.made && !r.t.run && !r.t.res && !r.t.stop, 'A3. своя пауза — «время шло» и пункт-остановка сброшены', [r.t0, r.t]);
        check(r.i0.made && !r.i0.run && r.i0.stop === 'initiative68', 'A3б. инициатива (расставание) остановила время и запомнила пункт', r.i0);
        check(!r.i1a.run && r.i1a.open === 1, 'A3б. событие очереди после инициативы — время стоит, пока инициатива ждёт ответа', r.i1a);
        check(r.iwin && !r.i1.run && r.i1.open === 1, 'A3б. окно, обещавшее ход: ответили на него — время стоит, пока инициатива ждёт ответа', { win: r.iwin, ...r.i1 });
        check(r.i2.run && r.i2.open === 0, 'A3б. ответили на инициативу — время идёт', r.i2);
        check(r.two0.made && r.two0.stop === 'life61,initiative68' && !r.two1.run && r.two1.stop === 'initiative68' && r.two2.run && !r.two2.stop, 'A3б. два пункта за ход: ответили на уведомление — время стоит до ответа на инициативу, потом идёт', [r.two0, r.two1, r.two2]);
        check(r.m0.items && !r.m0.run && r.m0.stop === 'life61' && !r.m1.run, 'A3б. месяц: уведомление + окно, отложенное шлюзом, — время стоит по пункту и после «Финансов»', [r.m0, r.m1]);
        check(r.m2.run && !r.m2.modal, 'A3. месяц: шлюз отложил окно, пункта нет — время идёт', r.m2);
        check(r.c.q === null && r.c.running, 'A3в. поломки чужой машины нет, время идёт', r.c);
      }
      check(!errors.length, 'A3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- A4. Живёте у родителей ----------
    for (const cc of ['de', 'ru', 'br', 'tr']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, age: '18', gender: 'm', seed: 7061 });
      const r = await ev(pg, () => {
        Math.random = __calm(seeded269(6));
        const deal = parentLiving17(); if (!deal) return { nodeal: s.housing.mode };
        const p = living(deal.parentId);
        s.job = generateJob(); s.job.salary = Math.round(c().wage * .5); s.workHours = 30;
        __month();
        // У родителя на счёте пусто: месяц зачислит ему доход — доля за жильё у них будет.
        p.privateCash = 0;
        const b = monthlyBudget(); const c0 = s.cash; __month(); const fact = s.cash - c0;
        // Родитель без дохода, запас на полтора месяца доли: прогноз переносит его деньги из месяца в месяц.
        if (p.bio27) { p.bio27.job = null; p.bio27.pension = 0; } p.finance17.incomeRatio = 0; p.finance17.obligations = 0;
        const due = c().cost * Math.max(0, .55 - deal.personalRatio) / 12, exp = countries[p.country].cost * p.finance17.expenseRatio / 12;
        p.privateCash = exp + due * 1.5;
        const F = forecast27514(4).map(f => f.cash), got = [];
        for (let i = 0; i < 4; i++) { __month(); got.push(s.cash); }
        return { free: b.free, fact, F, got, mode: s.housing.mode };
      });
      if (r?.error || r?.nodeal) check(false, 'A4 ' + cc + '. сценарий', r);
      else {
        check(Math.abs(r.free - r.fact) < 1.5, 'A4 ' + cc + '. monthlyBudget у живущего с родителями = факт месяца (у родителя пусто до зачисления)', [r.free, r.fact]);
        const d = r.F.map((f, i) => Math.abs(f - r.got[i]));
        check(d.every(x => x < 1.5), 'A4 ' + cc + '. прогноз на 4 месяца: деньги родителей переходят из месяца в месяц', { F: r.F.map(Math.round), got: r.got.map(Math.round) });
      }
      check(!errors.length, 'A4 ' + cc + '. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- B1–B3. Продолжение за взрослого сына, который будет жить у отца ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f', seed: 7071 });
      const r = await ev(pg, () => {
        __adult({ age: 46, cashK: 10 });
        const job = String(s.job.title).split(' · ')[0];
        s.pets = [];
        const P = __person('Партнер', 70, 48, 'm'); P.cohabit = true; P.married = true; P.city18 = residenceCity(); P.country = s.country;
        const son = __kid(22, 'm', P); son.age = 22; son.birthYear = s.year - 22; son.occupation = 'Студент';
        familyState27(); if (son.bio27) son.bio27.parents = ['player', P.id];
        // Бабушка героини рядом и с деньгами — defaultPetHome58 отдал бы собаку ей.
        const G = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 60, 72, 'f');
        G.privateCash = c().cost * 5; G.city18 = residenceCity(); G.country = s.country;
        s.housing.occupant = null;
        const dog = __pet('dog'); dog.name = 'Барон';
        // B3: занятие умершего без работы — по тому, что было.
        const occ = o => { try { return deceasedRecord274({ ...s, job: null, enterprise152: null, otherEnterprises168: [], pension283: null, path16: { ...(s.path16 || {}), study: null }, ...o }, 'occ27563').occupation; } catch (e) { return 'ERR ' + e.message; } };
        const occs = { biz: occ({ enterprise152: { status: 'active', title: 'Кофейня «Утро»' } }), kid2: occ({ age: 2 }), kid4: occ({ age: 4 }), kid9: occ({ age: 9 }), m62: occ({ age: 62 }), m62ret: occ({ age: 62, pension283: { ret: { t: 1 } } }), m70: occ({ age: 70 }), m35: occ({ age: 35 }) };
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        estateObserve58(); render();
        const cands = continueCandidates274().map(c => (c.id === son.id ? '*' : '') + c.label + (c.disabled ? ':' + c.disabled : ''));
        let ok = false; try { ok = continueAs274(son.id); } catch (e) { return { e: String(e.stack || e).slice(0, 500) }; }
        if (!ok) return { ok, cands, dead: s.dead, sonAlive: son.alive, sonInPeople: s.people.includes(son) };
        for (let i = 0; i < 3 && $('#modal').open; i++) closeModal();
        const D = s.people.find(p => p.id === s.continuedFrom274?.id) || s.people.find(p => !p.alive && p.died274);
        const pet = (s.pets || []).find(p => p.name === 'Барон');
        const first = s.log.find(e => e.title === 'История семьи продолжается');
        return { ok, mode: s.housing.mode, occ: living(s.housing.occupant)?.role, pet: pet ? { keeper: living(pet.household183?.keeper)?.role || pet.household183?.keeper, home: petAtHome183(pet) } : null,
          recs: (s.estates58?.pets || []).filter(x => x.pet?.name === 'Барон').map(x => x.status + ':' + (living(x.owner)?.role || x.owner)), text: first?.text || '', job, deadOcc: D?.occupation, deadVar: D?.careerVariety, notes: pet ? pet.notes : null, occs };
      });
      if (r?.error || r?.e) check(false, 'B. сценарий', r);
      else {
        check(r.ok && r.mode === 'parents' && r.occ === 'Отец', 'B1. сценарий: сын живёт у отца — вдовца, жившего с умершей', r);
        check(r.pet && r.pet.keeper === 'Отец' && r.pet.home, 'B1. собака умершей осталась дома, у отца', r);
        check(/Барон/.test(r.text), 'B1. первая запись новой жизни называет питомца', r.text);
        check(r.deadOcc === r.job && r.deadVar === true, 'B3. профессия умершего — та, что была, а не случайная', [r.deadOcc, r.job]);
        check(Array.isArray(r.notes) && !r.notes.some(n => /^После утраты владельца живёт |^Передан в приют/.test(n)) && r.notes.at(-1) === 'После утраты хозяина остался дома.', 'B1. у питомца одна запись — «остался дома», без «живёт у новой хозяйки»', r.notes);
        const o = r.occs;
        check(o.biz === 'Своё дело · Кофейня «Утро»' && o.kid2 === '' && o.kid4 === 'Детский сад' && o.kid9 === 'Школа' && o.m62 === 'Без работы' && o.m62ret === 'Пенсия' && o.m70 === 'Пенсия' && o.m35 === 'Поиск работы', 'B3. занятие умершего без работы: своё дело, до 6 лет — не «Школа», 60–66 без пенсии — не «Пенсия»', o);
      }
      check(!errors.length, 'B. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- B2, C9. Одиночная поездка и «Отпуск закончился» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', age: '30', gender: 'f', seed: 7081 });
      const r = await ev(pg, () => {
        __grow(30); __close(); s.cash = c().cost * 20; s.job = null;
        const out = {};
        const tr = travel52();
        tr.trips.push({ id: 'solo27563', city: 'Мюнхен', country: s.country, days: 4, status: 'completed', closed: s.clock.ticks, party53: [], memoriesDone53: false });
        const P = __person('Друг', 70, 31, 'm');
        tr.trips.push({ id: 'pair27563', city: 'Гамбург', country: s.country, days: 4, status: 'completed', closed: s.clock.ticks, party53: [P.id], memoriesDone53: false });
        const n0 = s.log.length; travelEndMonth52();
        out.common = s.log.slice(0, s.log.length - n0 + 2).filter(e => e.title === 'Общая поездка').map(e => e.text);
        const d = { country: s.country, city: residenceCity(), days: 7, comfort: 'standard', stayHome86: true, party53: [], pay53: 'all' };
        bookTravel52(d); const t = travel52().trips.at(-1); if (t) t.stayHome86 = true;
        const titles = [];
        for (let m = 0; m < 4; m++) { __month(); for (const e of s.log.slice(0, 6)) if (/^Отпуск закончился/.test(e.title)) titles.push(e.text); }
        out.ends = [...new Set(titles)];
        // C6: командировка — «3 дня».
        const q = { id: 'b27563', city: 'Кёльн', country: s.country, days: 3, purpose: 'Переговоры', fee: 100, status: 'offered', expires: s.clock.ticks + 2 };
        events54().business.push(q); businessOfferMenu54(q.id);
        out.biz = document.querySelector('#modal')?.innerText || '';
        return out;
      });
      if (r?.error) check(false, 'B2/C9. сценарий', r);
      else {
        check(r.common.length === 1 && /Гамбург/.test(r.common[0]), 'B2. одиночная поездка — без «Общая поездка», с попутчиком — запись есть', r.common);
        check(r.ends.length >= 1 && r.ends.every(t => /Усталость (снизилась|выросла) на \d+ пункт(а|ов)?[ .,]/.test(t) || !/Усталость (снизилась|выросла) на/.test(t)), 'C9. «Отпуск закончился»: «Усталость снизилась на N пунктов»', r.ends);
        check(/3 дня[,·  ]/.test(r.biz) /* 275.77: окно — карточка («Сколько: 3 дня · отъезд …») */ && !/3 дней/.test(r.biz), 'C6. командировка: «3 дня»', r.biz.slice(0, 300));
      }
      check(!errors.length, 'B2/C9. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- C1, C8, C2, C6 на телефоне 360 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '18', gender: 'f', seed: 7091, viewport: { width: 360, height: 740 } });
      const r = await ev(pg, () => {
        __adult({ age: 40, cashK: 30 });
        const out = {};
        // C1: секция не помещается.
        const k = __kid(15, 'f'); k.school.grades = 48;
        const types = Object.keys(clubsCatalog19).filter(t => clubAgeForChild55(k, t) && (clubsCatalog19[t].hours || 0) >= 2).sort((a, b) => clubsCatalog19[b].hours - clubsCatalog19[a].hours);
        const a = childState55(k); a.clubs = []; a.fatigue = 60;
        for (const t of types.slice(0, 3)) a.clubs.push({ id: 'cl' + t, type: t, status: 'active', joined: s.clock.ticks - 12, country: s.country, city: residenceCity() });
        const z = childhood55(); z.requests = [];
        const q = { id: 'cr27563', person: k.id, kind: 'club', type: types[3], status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, home: s.country, city: residenceCity(), roll: .5, title: k.name + ' · ' + childKindNames55.club };
        z.requests.push(q); childRequestMenu55(q.id);
        const m = document.querySelector('#modal');
        out.club = {
          p: [...m.querySelectorAll('p')].filter(e => !e.closest('details')).map(e => e.textContent).join('\n'), more: m.querySelector('details.more27563')?.textContent || '',
          labels: __labels(), group: [...m.querySelectorAll('.thr27561-row button')].map(b => ({ l: optLabel273(b), s: b.dataset.s27563 || '', fs: getComputedStyle(b).fontSize })),
          h: innerHeight
        };
        __close();
        // C8: возраст и помощь.
        const M = __person('Мать', 60, 84, 'f'); M.city18 = residenceCity(); M.country = s.country; if (M.bio27) M.bio27.health = 60;
        elderMenu58(M.id);
        out.elder = { top: [...document.querySelectorAll('#modal > .detail20 .detail-row20 dt, #modal .detail20:not(details .detail20) dt')].map(e => e.textContent), more: document.querySelector('#modal details.more27563')?.textContent || '', labels: __labels(), h: innerHeight };
        __close();
        // C2: ё в списке профессий «Где учиться».
        trainingMenu68('welder', s.country);
        out.opts = [...document.querySelectorAll('#modal option')].map(o => o.textContent).filter(t => /Монтаж|Звукорежисс/.test(t));
        out.family = typeof yoText269 === 'function' ? yoText269('Поехать вслед за семьей?') : '';
        __close();
        // C6: картинка питомца в окне ухода на время поездки — на узком экране скрыта.
        show('На время поездки · Рекс', 'Проверка', [{ label: 'Взять с собой', fn: () => {} }]);
        petInsert38('<img class="pet-art38 pet-portrait179 large38" src="x.png" alt="">');
        const img = document.querySelector('#modal .pet-art38');
        out.img = img ? getComputedStyle(img).display : 'нет картинки';
        __close();
        show('Рекс · питомец', 'Проверка', [{ label: 'Закрыть', fn: () => {} }]);
        petInsert38('<img class="pet-art38 pet-portrait179 large38" src="x.png" alt="">');
        const img2 = document.querySelector('#modal .pet-art38');
        out.img2 = img2 ? getComputedStyle(img2).display : 'нет картинки';
        __close();
        return out;
      });
      if (r?.error) check(false, 'C. сценарий', r);
      else {
        const c = r.club;
        check(/Не помещается: нужно \d+ ч( и ещё \d+ ч отдыха)?, свободно \d+ ч\./.test(c.p) && !/Неделя ребёнка/.test(c.p), 'C1. наверху — «Не помещается: нужно N ч и ещё N ч отдыха, свободно N ч.», без разбора недели', c.p || '(пусто)');
        check(/Неделя ребёнка:/.test(c.more), 'C1. разбор недели — в «Подробнее»', c.more.slice(0, 200));
        const g = c.labels.find(b => /^Согласиться с условием · оценки не ниже/.test(b.l));
        check(g && g.top < c.h - 60, 'C1. «Согласиться с условием · оценки…» — на первом экране 360×740', g);
        check(g && /^Сейчас \d+\/100\. Подтянуть до \d+: проверка в [а-я]+ \d{4}, шанс около \d+%/.test(g.h) && /Дальше проверка раз в три месяца весь год/.test(g.h), 'C1. подсказка уговора — короткая', g?.h);
        const thr = c.labels.filter(b => /^Порог · /.test(b.l));
        check(thr.length >= 2 && thr.every(b => /^(выбрано[\s·]+)?шанс около \d+%$/.test(b.h)), 'C1. у порогов — только «шанс около N%»; подписи вариантов прежние', thr);
        check(c.group.length >= 2 && c.group.every(b => /^Порог · /.test(b.l) && b.s && !/^Порог/.test(b.s) && b.fs === '0px'), 'C1. в группе «Порог оценок» на экране — без «Порог · »', c.group);
        const e = r.elder;
        check(/Самостоятельность/.test(e.more) && !e.top.includes('Самостоятельность') && e.top.includes('Помощь в быту') && e.top.includes('Договорённость'), 'C8. «Возраст и самостоятельность» — в «Подробнее», наверху помощь и договорённость', e);
        const first = e.labels.find(b => /^Помогать самому|^Нанять помощника/.test(b.l));
        check(first && first.top < e.h - 60, 'C8. кнопки — на первом экране 360', e.labels.slice(0, 3));
        check(r.opts.length >= 1 && r.opts.every(t => /ё/.test(t)), 'C2. ё в списке профессий окна «Где учиться»', r.opts);
        check(r.family === 'Поехать вслед за семьёй?', 'C2. «Поехать вслед за семьёй?»', r.family);
        check(r.img === 'none' && r.img2 !== 'none', 'C6. «На время поездки · Кличка» на 360 — без картинки (в других окнах — с ней)', [r.img, r.img2]);
      }
      check(!errors.length, 'C. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- C3, C4, C5, C7: тексты ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'uk', age: '18', gender: 'f', seed: 7101 });
      const r = await ev(pg, () => {
        __adult({ age: 40 });
        const out = {};
        out.stazh = [stazh283(5, 40), stazh283(10 * 12, 40), stazh283(44 * 12, 30)];
        for (let i = 0; i < 14; i++) __month();
        out.salary = pricesText294();
        // Пенсия: правило uk (тройная гарантия) и jp.
        const st = st283(); st.ret = { tick: s.clock.ticks, cut: 0, ageM: 67 * 12, y294: s.year };
        out.pen = pricesText294();
        s.country = 'jp'; out.penJp = pricesText294(); s.country = 'uk';
        const d = dep294; dep294 = () => 0; out.dep0 = pricesText294(); dep294 = d;
        st.ret = null;
        // C5
        out.lvl = typeof needLevel27563 === 'function' ? needLevel27563('master') : '';
        out.course = typeof courseWhy295 === 'function' ? courseWhy295(profession16('welder')) : '';
        // C4
        const m = document.getElementById('modal'); m.insertAdjacentHTML('beforeend', '<ul class="fc27514"><li><span class="d27514" id="d27563">+1 234 567 Rp</span></li></ul>');
        out.ws = getComputedStyle(document.getElementById('d27563')).whiteSpace; document.getElementById('d27563').closest('ul').remove();
        return out;
      });
      if (r?.error) check(false, 'C3–C5. сценарий', r);
      else {
        check(r.stazh[0] === 'меньше года, для полной пенсии нужно 40 лет' && r.stazh[1] === '10 лет, для полной пенсии нужно 40 лет' && r.stazh[2] === '44 года, для полной хватает 30 лет', 'C3. стаж — «меньше года, для полной пенсии нужно 40 лет»', r.stazh);
        if (process.env.INF !== 'off') check(/Зарплату подтягивают раз в (год|полгода)\. (Прошлая индексация — \+[\d,]+% в [а-я]+ \d{4}, следующая — в [а-я]+ \d{4}|Следующая индексация — в [а-я]+ \d{4}): вслед за ценами и примерно на \d+% того, насколько вырос средний заработок\./.test(r.salary), 'C3. индексация зарплаты — «в декабре 2083»', r.salary);
        const pen = (r.pen.match(/Пенсию[^.]*\./) || [''])[0], penJp = (r.penJp.match(/Пенсию[^.]*\./) || [''])[0];
        check(/по самому большому из трёх: рост цен, рост зарплат или 2,5%/.test(pen) && (pen.match(/ — /g) || []).length <= 1, 'C3. пенсия uk — «по самому большому из трёх…», без двойных тире', pen);
        check(/: по ценам или по зарплатам, смотря что выросло меньше\./.test(penJp) && !/ — /.test(penJp), 'C3. пенсия jp — «…: по ценам или по зарплатам, смотря что выросло меньше»', penJp);
        if (process.env.INF !== 'off') check(/Вклад сейчас процентов не даёт\./.test(r.dep0) && !/0% годовых/.test(r.dep0), 'C3. ставка 0% — «Вклад сейчас процентов не даёт.»', r.dep0);
        check(r.lvl === 'нужна магистратура', 'C5. «нужного пока нет · нужна магистратура»', r.lvl);
        check(r.course === 'Нужен курс или диплом колледжа «Сварочное производство»', 'C5. одинаковое название — «Нужен курс или диплом колледжа «…»»', r.course);
        check(r.ws === 'nowrap', 'C4. прогноз: ячейка изменения не переносится', r.ws);
      }
      const p295 = fs.readFileSync(path.join(ROOT, 'prof295.js'), 'utf8'), p62 = fs.readFileSync(path.join(ROOT, 'fixes27562.js'), 'utf8');
      check(/если не получится — новая попытка /.test(p295) && /оформление и оплата снова/.test(p295) && !/'не вышло — новая попытка '/.test(p295), 'C5. окно допуска — «если не получится — новая попытка …, оформление и оплата снова»');
      check(/остаётся только донорская яйцеклетка\./.test(p62) && /Возраст на успех влияет мало: /.test(p62) && /short:\/\* 275\.63: как в окне ЭКО \*\/'Не хватает денег: нужно '/.test(p62), 'C7. ЭКО после 50 — без тройного повтора; серая «Начать цикл» — «Не хватает денег: нужно N, на счёте M»');
      check(!errors.length, 'C3–C5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
