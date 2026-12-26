// Проверки сборки 322 «Работа после учёбы и виза выпускника» (grad322-data.js, grad322.js).
// node tools/verify322_grad.js — с индексом; INF=off — без индекса 294; BASE=1 — без файлов 322 (новое должно упасть).
// 0. Подключение: порядок, ?v, офлайн, кэш, text_audit, записи и пункт в director277-data.js; таблица — все 25 стран.
// 1. Великобритания: египтянка на бакалавриате, подработка 20 ч, муж — британец. Пункт «Виза выпускника · можно
//    подать» за 3 мес. до диплома; окно не пишет и не тратит случайных чисел; цена на кнопке = списание, шанс = бросок;
//    после диплома работа идёт (раньше — «Зарплата приостановлена», через год — административное возвращение);
//    прогноз = факт через диплом; за 3 мес. до конца визы — «Виза выпускника заканчивается», муж предлагает помочь с
//    документами; поданное при визе семейное основание держит право работать до решения.
// 2. Без визы выпускника: прогноз видит конец права работать в месяц после диплома (раньше — студенческие часы дальше).
// 3. Подать после диплома (Великобритания, bridge): работа снова идёт сразу после подачи.
// 4. США (OPT): по специальности; до решения работать нельзя; STEM — 36 мес.
// 5. Россия: визы нет — «После диплома: работа здесь» за 3 мес. до диплома; помощь близкого с оплатой; партнёр в
//    другой стране не говорит о детях.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="grad322(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1200) }));

async function page(browser, { country = 'eg', seed = 322, inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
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
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([country]) => {
    try { localStorage.clear(); } catch (e) {}
    const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
    set('country', country); set('startAge', '18'); set('gender', 'f'); set('background', 'mid');
  }, [country]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__fact = [];
    const MF = monthlyFinance; monthlyFinance = function () { try { __fact.push({ t: s.clock.ticks, own: Math.round(own27514()), w: permission16(s.country, 'work') }); } catch (e) {} return MF.apply(this, arguments); };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; if (s.health284) s.health284.sick = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      s.health = 90; s.clock.fatigue = 10; s.illness = null; if (s.health284) s.health284.sick = null; s.cash = Math.max(s.cash, 40000 * (typeof fxRate86 === 'function' ? 1 / Math.max(.001, fxRate86(s.country)) : 1));
    };
    window.__news = L0 => { const n = []; for (const e of s.log) { if (e === L0) break; n.push(e); } return n; };
    // Иностранная студентка: программа ступени lv направления f в стране cc, до конца left мес.; подработка 20 ч.
    window.__student = (cc, lv, f, left, job = true, jobField = 'service') => {
      const x = path16();
      s.age = 23; s.birthYear = s.year - 23;
      const p = programs16.find(p => p.country === cc && p.level === lv && !p.retired2791 && p.field === f && p.months >= 12) || programs16.find(p => p.country === cc && p.level === lv && !p.retired2791);
      s.country = cc; s.housing.city = p.city; x.residence = x.location = cc;
      const a = { id: id16('app'), program: p.id, status: 'enrolled', expires: s.clock.ticks + 3 };
      x.applications.push(a);
      x.study = { id: id16('study'), application: a.id, program: p.id, progress: p.months - left, payer: 'self', status: 'active', grades: 75 };
      x.permits.push({ country: cc, basis: 'study', source: a.id, work: false, study: true, workHours: 20, expires: s.clock.ticks + left + 6 + 3 });
      for (const l of Object.keys(lang16)) x.languages[l] = 6;
      for (const k of Object.keys(fields16)) x.experience.skills[k] = 70; s.skill = 70;
      if (job) {
        Object.assign(x.view, { country: cc, field: jobField, format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
        let v = x.vacancies.find(v => (v.hours28 ?? 40) <= 20 && !v.trainee305) || { ...x.vacancies.find(v => !v.trainee305), hours28: 20 };
        const ja = { id: id16('jobapp'), vacancy: { ...v }, status: 'accepted', probability: 1, roll: 0, interviewRoll: 0, expires: s.clock.ticks + 3 };
        x.jobApplications.push(ja);
        const g = gate276; gate276 = () => true; const t0 = toast; toast = () => {};
        try { startJob16(ja.id); } finally { gate276 = g; toast = t0; }
      }
      return { p: p.id, months: p.months, a: a.id, job: s.job && s.job.title };
    };
    window.__spouse = (cc, money = 1e6) => {
      const h = s.people.find(q => q.alive && q.gender === 'm' && q.age > 20 && !['Отец', 'Брат', 'Дедушка'].includes(q.role)) || s.people[0];
      h.role = 'Партнер'; h.married = true; h.country = cc; h.city18 = s.housing.city; h.inner.trust = 80; h.alive = true; h.citizenships = [cc]; h.privateCash = money; h.age = 26;
      return h;
    };
    window.__rows = () => [...document.querySelectorAll('#modal .top273 .row273')].map(r => ({ l: r.querySelector('dt')?.textContent, v: r.querySelector('dd')?.childNodes[0]?.textContent, n: r.querySelector('dd small')?.textContent || '' }));
    window.__main = () => [...document.querySelectorAll('#modal .main273 button')].map(b => b.childNodes[0]?.textContent?.trim());
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent));
    window.__item = re => decisionItems24().find(q => re.test(q.title));
    window.__nan = () => { const bad = []; for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health, salary: s.job?.salary })) if (v != null && typeof v === 'number' && !Number.isFinite(v)) bad.push(k); return bad; };
  });
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без grad322*.js' : 'код: grad322*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение ----------
    {
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('grad322-data.js'), g = order.indexOf('grad322.js'), f = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('prof321.js') && g === d + 1 && f > g && ORD.tail(order, g, f),
        '0. grad322-data.js и grad322.js — после prof321*.js, сразу друг за другом, перед forks306.js', order.slice(Math.max(0, d - 2), f + 1));
      check(BASE || /grad322-data\.js\?v=(322|275\.(89|9\d)|3[2-9]\d|275\d{2})/ /* 275.89: ?v поднимают и точечные сборки */.test(INDEX0) && /grad322\.js\?v=(322|275\.(89|9\d)|3[2-9]\d)/ /* 275.89: ?v поднимают и точечные сборки */.test(INDEX0) && require('./lib/ver454').dv(INDEX0, 57), '0. ?v=322, director277-data ?v=317.57+');
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || ['grad322-data.js', 'grad322.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы 322, одна строка, по алфавиту');
      check(BASE || /life-offline-317\.(5[7-9]|[6-9]\d|1\d\d|[2-9]\d\d)|life-offline-3[2-9]\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.57 или новее)');
      check(BASE || /'grad322-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. тексты 322 — в LIVE_DATA text_audit');
      check(BASE || /grad322/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-322.txt')), '0. CLAUDE.md: абзац о 322; CHANGES-322.txt');
      const strip = x => fs.existsSync(path.join(ROOT, x)) ? fs.readFileSync(path.join(ROOT, x), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '') : '';
      check(BASE || !/Math\.random/.test(strip('grad322.js')) && !/\(\?<[!=]/.test(strip('grad322.js')) && strip('grad322.js').length > 0, '0. grad322.js: без Math.random и lookbehind');
      const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /grad322:'ordinary'/.test(dir) && /'Виза выпускника одобрена','Отказ в визе выпускника','Виза выпускника закончилась'/.test(dir), '0. пункт и записи — строками в director277-data.js');
      if (!BASE) {
        const vm = require('vm'), c = vm.createContext({});
        vm.runInContext(fs.readFileSync(path.join(ROOT, 'grad322-data.js'), 'utf8') + ';this.G=graduate322;this.N=graduate322None;', c);
        const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
        check(CC.every(cc => !!c.G[cc] !== !!c.N[cc]) && Object.keys(c.G).length + Object.keys(c.N).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '0. виза выпускника: все 25 стран — строкой или «нет» с уверенностью');
        check(Object.values(c.G).every(r => r.m && ['any', 'field', 'none'].includes(r.work) && r.fee > 0 && r.fee < .2 && r.wait >= 1 && r.chance > 0 && r.chance <= 1 && /^[ABC]$/.test(r.c) && r.name && r.src) && Object.values(c.N).every(r => /^[ABC]$/.test(r[0]) && r[1]),
          '0. строки полные (срок, что можно, цена, решение, шанс, уверенность, источник)');
        note('страны: ' + Object.entries(c.G).map(([cc, r]) => cc + ' ' + r.c).join(', ') + ' · нет: ' + Object.entries(c.N).map(([cc, r]) => cc + ' ' + r[0]).join(', '));
      }
    }

    // ---------- 1. Великобритания: виза выпускника заранее ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', seed: 3221 });
      const r = await ev(pg, () => {
        const out = {};
        out.st = __student('uk', 'bachelor', 'business', 4); const h = __spouse('uk'); __month(); render(); render();
        out.hasFn = typeof gradMenu322 === 'function';
        const it = __item(/^Виза выпускника · можно подать/); out.item = it && { t: it.title, n: it.note, k: it.ref.kind };
        if (!out.hasFn) { for (let i = 0; i < 14; i++) __month(); out.base = { job: !!s.job, wr: s.workRight2756?.status, proc: crisis29().procedure?.status, c: s.country }; return out; }
        const s0 = SNAP(), stop = __rand();
        gradMenu322(); out.rows = __rows(); out.main = __main(); out.h2 = $('#modal h2')?.textContent;
        const b = __btn(/^Подать на визу выпускника/); out.btn = b && b.textContent;
        __close(); render(); decisionItems24(); forecast27514(6);
        out.n = stop(); out.same = SNAP() === s0;
        // подача — по кнопке окна
        const c0 = s.cash; gradMenu322(); __btn(/^Подать на визу выпускника/).click(); out.paid = c0 - s.cash; __close();
        const app = path16().permitApplications.find(a => a.kind === 'graduate322');
        out.app = app && { p: app.probability, roll: app.roll, st: app.status, m: app.g.months, fee: money(app.g.fee) };
        out.rec = s.log.find(e => e.title === 'Виза выпускника · документы поданы')?.text;
        // прогноз на 8 месяцев (через диплом) = факт
        out.fc = [1, 2, 3, 4, 5, 6, 7, 8].map(k => ({ t: s.clock.ticks + k, own: Math.round(at27514(k, () => own27514())), w: at27514(k, () => permission16(s.country, 'work')) }));
        __fact.length = 0; const L0 = s.log[0];
        for (let i = 0; i < 8; i++) __month();
        out.fact = __fact.slice(0, 8);
        out.recs = __news(L0).map(e => e.title);
        out.job = !!s.job; out.wr = s.workRight2756?.status || null;
        const gp = path16().permits.find(p => p.basis === 'graduate322'); out.gp = gp && { left: gp.expires - s.clock.ticks, h: gp.workHours };
        // к концу визы
        const L1 = s.log[0]; let guard = 0; while (gp && gp.expires - s.clock.ticks > 2 && guard++ < 40) __month();
        out.endItem = __item(/^Виза выпускника заканчивается/); out.endItem = out.endItem && out.endItem.note;
        out.help = __news(L1).map(e => e.title + ': ' + e.text).filter(t => /^Помощь с документами/.test(t)); out.dbg = { told: s.grad322 && s.grad322.told, an: familyAnchors310('uk').map(p => p.name), all: __news(L1).map(e => e.title), h: [h.inner.trust, h.married, h.role, h.country] };
        try { const fc = forecast27514(6); out.fcNote = fc.filter(q => (q.notes || []).includes('конец права работать')).map(q => q.tick); } catch (e) { out.fcErr = String(e); }
        out.gpEnd = gp && gp.expires;
        gradMenu322(); out.endRows = __rows(); out.endBtns = [...document.querySelectorAll('#modal button')].map(b => b.childNodes[0]?.textContent?.trim()); __close();
        // семейное основание при действующей визе: право работать держится до решения
        const st2 = __rand(); const S1 = SNAP(); gradMenu322(); __close(); out.n2 = st2(); out.same2 = SNAP() === S1;
        // monthlyBudget на границе визы: дорога — как в следующем месяце (fixes2756 смотрел на нынешний)
        const mbd = () => { const b = monthlyBudget(), f = forecast27514(1)[0]; return Math.round(b.cost - f.out); };
        while (s.clock.ticks < gp.expires - 2) __month();
        out.mb0 = mbd(); __month(); out.mb1 = mbd();
        out.road = Math.round(transport16({ ...s.job, country: s.job.workplace.country, city: s.job.workplace.city, area: s.job.workplace.area }));
        // семья: родитель-якорь платит сам — кнопки «· помогает» нет
        gradMenu322(); out.helpBtns = [...document.querySelectorAll('#modal button')].map(b => b.childNodes[0]?.textContent?.trim()).filter(b => /помогает/.test(b)); __close();
        // деньги близкого: не вышло — возвращается только своё
        { const f = ensureFamily17(); f.ledger.push({ key: 'other-test', tick: s.clock.ticks, parts: [] }); const n0 = f.ledger.length, c0 = h.privateCash, cash0 = s.cash;
          const ok = viaHelper322(h, 100, 'grad322h:test', () => false); out.via = { ok, back: Math.abs(h.privateCash - c0) < 1e-6, cash: Math.abs(s.cash - cash0) < 1e-6, n: f.ledger.length === n0, other: f.ledger.some(e => e.key === 'other-test') };
          const ok2 = viaHelper322(h, 100, 'grad322h:test2', () => { spend231(100, 'test'); return true; }); out.via2 = { ok2, paid: Math.round((c0 - h.privateCash) / fxRate86(s.country, h.country)), cash: Math.abs(s.cash - cash0) < 1e-6 }; h.privateCash = c0; f.ledger = f.ledger.filter(e => !/test/.test(e.key)); }
        out.fam = applyPermit16('family', h.id, s.country);
        const L2 = s.log[0];
        while (s.clock.ticks < gp.expires + 1) __month();
        out.afterEnd = { w: permission16(s.country, 'work'), wr: s.workRight2756?.status || null, proc: crisis29().procedure?.status || null, recs: __news(L2).map(e => e.title) };
        for (let i = 0; i < 4; i++) __month();
        out.later = { w: permission16(s.country, 'work'), fam: path16().permits.some(p => p.basis === 'family' && validPermit31(p, s.country)), job: !!s.job, c: s.country };
        out.nan = __nan();
        return out;
      });
      if (r.error) check(false, '1. сценарий', r.error);
      else if (!r.hasFn) {
        note('как было: ' + JSON.stringify(r.base));
        check(false, '1. окна «Виза выпускника» нет (gradMenu322)');
      } else {
        note('учёба: ' + JSON.stringify(r.st) + ' · пункт: ' + JSON.stringify(r.item));
        note('строки: ' + (r.rows || []).map(q => q.l + ': ' + q.v + ' [' + q.n + ']').join(' | '));
        check(r.item && r.item.k === 'grad322' && /18 месяцев/.test(r.item.n), '1. пункт «Виза выпускника · можно подать» за 3 мес. до диплома', r.item);
        check(r.n === 0 && r.same, '1. окно, пункты, прогноз и отрисовка ничего не пишут и случайных чисел не тратят', { n: r.n, same: r.same });
        const fee = (r.rows || []).find(q => q.l === 'Цена'), ch = (r.rows || []).find(q => q.l === 'Решение');
        check(fee && r.app && fee.v === r.app.fee && r.btn && r.btn.includes(r.app.fee) && Math.abs(r.paid - 0) >= 0 && r.btn.includes(Math.round(r.app.p * 100) + '%') && ch && ch.n.includes(Math.round(r.app.p * 100) + '%'),
          '1. цена и шанс на карточке и кнопке = заявка (списание и бросок)', { fee, btn: r.btn, app: r.app });
        check(r.app && r.paid > 0 && money_eq(r.paid, r.app.fee), '1. списано ровно то, что на кнопке', { paid: r.paid, fee: r.app && r.app.fee });
        check((r.main || [])[0] === 'Подать на визу выпускника', '1. главная — «Подать на визу выпускника»', r.main);
        check(r.rec && /после диплома|решение/i.test(r.rec), '1. запись «Виза выпускника · документы поданы»', r.rec);
        note('прогноз: ' + JSON.stringify(r.fc) + '\n     факт:    ' + JSON.stringify(r.fact));
        check(JSON.stringify(r.fc) === JSON.stringify(r.fact), '1. прогноз = факт через диплом и решение (зарплата и право работать)', { fc: r.fc, fact: r.fact });
        check(r.job && !r.wr && r.recs.includes('Виза выпускника одобрена') && !r.recs.includes('Зарплата приостановлена'), '1. после диплома работа идёт: «Виза выпускника одобрена», без «Зарплата приостановлена»', { job: r.job, wr: r.wr, recs: r.recs });
        check(r.gp && r.gp.h === 80 && r.gp.left > 12, '1. разрешение выпускника: работа без ограничения часов, больше года впереди', r.gp);
        check(r.endItem && /дальше нужно другое основание/.test(r.endItem), '1. за 3 мес. до конца — «Виза выпускника заканчивается»', r.endItem);
        check(r.help && r.help.length === 1, '1. муж сам предлагает помочь с документами (одна запись)', [r.help, r.dbg]);
        check(r.fcNote && r.fcNote.includes(r.gpEnd), '1. прогноз: «конец права работать» в месяц конца визы', { notes: r.fcNote, end: r.gpEnd, err: r.fcErr });
        check((r.endBtns || []).some(b => /^Семейное основание · /.test(b)) && (r.endBtns || []).some(b => /^Разрешение по этой работе/.test(b)) && (r.endBtns || []).includes('Кризис и возвращение'), '1. окно в конце визы: по этой работе, семейное основание, выезд', r.endBtns);
        check(r.n2 === 0 && r.same2, '1. окно в конце визы не пишет', { n: r.n2, same: r.same2 });
        note('monthlyBudget − прогноз: до границы ' + r.mb0 + ', на границе ' + r.mb1 + ', дорога ' + r.road);
        check(r.mb0 === 0 && r.mb1 === 0, '1. monthlyBudget в последний месяц визы — как прогноз следующего месяца (дорога снята, как спишет месяц)', { mb0: r.mb0, mb1: r.mb1, road: r.road });
        check(r.via && r.via.ok === false && r.via.back && r.via.cash && r.via.n && r.via.other && r.via2 && r.via2.ok2 && r.via2.paid === 100 && r.via2.cash, '1. деньги близкого: не вышло — назад только своё (чужие записи журнала целы); вышло — заплатил ровно цену', [r.via, r.via2]);
        check(r.fam === true && r.afterEnd.w && !r.afterEnd.wr && !r.afterEnd.proc, '1. семейное основание подано при визе — право работать держится до решения, миграционного дела нет', r.afterEnd);
        check(r.later.fam && r.later.w && r.later.job && r.later.c === 'uk', '1. семейное разрешение одобрено — работа и жизнь в стране продолжаются', r.later);
        check(!(r.nan || []).length, '1. без NaN', r.nan);
      }
      check(!errors.length, '1. ошибок страницы нет', errors);
      await ctx.close();
    }

    // ---------- 2–3. Без визы — прогноз; подать после диплома ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', seed: 3222 });
      const r = await ev(pg, () => {
        const out = {};
        __student('uk', 'master', 'business', 2);
        out.fc = [1, 2, 3, 4].map(k => ({ t: s.clock.ticks + k, own: Math.round(at27514(k, () => own27514())), w: at27514(k, () => permission16(s.country, 'work')) }));
        __fact.length = 0;
        for (let i = 0; i < 4; i++) __month();
        out.fact = __fact.slice(0, 4);
        out.wr = s.workRight2756?.status || null;
        if (typeof gradMenu322 !== 'function') return out;
        out.item = __item(/^Виза выпускника · можно подать/); out.item = out.item && out.item.note;
        out.w0 = permission16(s.country, 'work');
        out.ok = apply322();
        out.w1 = permission16(s.country, 'work');
        const L = s.log[0]; __month(); __month();
        out.recs = __news(L).map(e => e.title);
        out.wr2 = s.workRight2756?.status || null;
        // после решения — до конца визы
        for (let i = 0; i < 3; i++) __month();
        out.gp = path16().permits.some(p => p.basis === 'graduate322' && validPermit31(p, 'uk'));
        return out;
      });
      if (r.error) check(false, '2. сценарий', r.error);
      else {
        note('без визы — прогноз: ' + JSON.stringify(r.fc) + '\n     факт:    ' + JSON.stringify(r.fact));
        check(JSON.stringify(r.fc) === JSON.stringify(r.fact), '2. без визы выпускника прогноз видит конец права работать после диплома (= факт)', { fc: r.fc, fact: r.fact });
        check(r.wr === 'suspended', '2. без визы после диплома зарплата приостановлена (как было)', r.wr);
        check(!BASE && r.item && r.w0 === false && r.ok === true && r.w1 === true, '3. подано после диплома (Великобритания): право работать — сразу, пока рассматривают', r);
        check(!BASE && r.recs && r.recs.includes('Право работать восстановлено') && r.recs.includes('Виза выпускника одобрена') && r.wr2 === 'restored' && r.gp, '3. зарплата снова идёт, решение — одобрено', { recs: r.recs, wr: r.wr2 });
      }
      check(!errors.length, '2. ошибок страницы нет', errors);
      await ctx.close();
    }

    // ---------- 4. США: OPT ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', seed: 3223 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof gradMenu322 !== 'function') return { none: true };
        __student('us', 'bachelor', 'business', 2, false);
        out.st = case322() && case322().months;
        apply322();
        for (let i = 0; i < 2; i++) __month();
        out.pend = { w: permission16('us', 'work'), reside: rights31('us').reside };
        for (let i = 0; i < 3; i++) __month();
        const gp = path16().permits.find(p => p.basis === 'graduate322');
        out.gp = gp && { f: gp.field322, h: gp.workHours, m: gp.expires - s.clock.ticks };
        const cook = professions16.find(p => p.field === 'service')?.id, pid = professions16.find(p => p.field === 'business')?.id;
        out.wService = rights31('us', { profession: cook, country: 'us' }).hours;
        out.wBiz = rights31('us', { profession: pid, country: 'us' }).hours;
        // STEM — 36 мес.
        s.job = null; const x = path16(); x.permits = x.permits.filter(p => p.basis !== 'graduate322' && p.basis !== 'study');
        __student('us', 'bachelor', 'computing', 2, false);
        out.stem = case322() && case322().months;
        return out;
      });
      if (r.none) check(BASE, '4. окна нет (BASE)');
      else if (r.error) check(false, '4. сценарий', r.error);
      else {
        check(r.st === 12 && r.stem === 36, '4. OPT: 12 мес., у STEM (информатика) — 36', r);
        check(r.pend && r.pend.w === false && r.pend.reside === true, '4. до решения работать нельзя, жить в стране — можно', r.pend);
        check(r.gp && r.gp.f === 'business' && r.wService === 0 && r.wBiz >= 40, '4. OPT по специальности: подработка поваром — нет, работа по «Бизнесу» — да', r);
      }
      check(!errors.length, '4. ошибок страницы нет', errors);
      await ctx.close();
    }

    // ---------- 5. Россия: визы нет; помощь близкого; партнёр в другой стране ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', seed: 3224 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof gradMenu322 !== 'function') return { none: true };
        out.job = __student('ru', 'bachelor', 'business', 4).job; __month(); render(); render();
        const it = __item(/^После диплома: работа здесь/); out.noneItem = it && it.note; out.items = decisionItems24().map(q => q.title);
        const S0 = SNAP(), st = __rand(); gradMenu322(); out.h2 = $('#modal h2')?.textContent; out.btns = [...document.querySelectorAll('#modal button')].map(b => b.childNodes[0]?.textContent?.trim()); __close(); out.n = st(); out.same = SNAP() === S0;
        // Великобритания: денег нет, мама живёт там и помогает
        s.job = null; const x = path16(); x.study = null; x.permits = x.permits.filter(p => p.basis !== 'study'); s.workHours = null;
        __student('uk', 'bachelor', 'business', 2, false);
        s.cash = 0;
        const m = s.people.find(p => p.role === 'Мать' && p.alive); m.country = 'uk'; m.inner.trust = 80; m.citizenships = ['uk']; m.privateCash = 1e6;
        gradMenu322(); out.helpBtn = __btn(/^Подать с помощью · /)?.textContent; out.need = document.querySelector('#modal .need273')?.textContent || '';
        const before = m.privateCash, q = quote322(case322(), m);
        __btn(/^Подать с помощью · /)?.click(); __close();
        const app = x.permitApplications.find(a => a.kind === 'graduate322');
        out.help = { cash: s.cash, paid: (before - m.privateCash) * fxRate86('uk'), fee: q.fee, p: app && app.probability, base: graduate322.uk.chance, by: app && app.g.by === m.id };
        // партнёр в другой стране — не о детях
        const h = __spouse('eg'); out.kids = kidsWhy27547(h);
        return out;
      });
      if (r.none) check(BASE, '5. окна нет (BASE)');
      else if (r.error) check(false, '5. сценарий', r.error);
      else {
        check(r.noneItem && /работать по учебному статусу нельзя/.test(r.noneItem), '5. Россия: «После диплома: работа здесь» за 3 мес. до диплома', [r.noneItem, r.job, r.items]);
        check(/После диплома/.test(r.h2 || '') && !(r.btns || []).some(b => /^Подать на визу/.test(b)) && (r.btns || []).includes('Разрешение по этой работе'), '5. окно без визы: подать нельзя, есть разрешение по этой работе', r.btns);
        check(r.n === 0 && r.same, '5. окно не пишет', { n: r.n, same: r.same });
        check(r.helpBtn && /Подать с помощью/.test(r.helpBtn), '5. денег нет — «Подать с помощью · мама»', [r.helpBtn, r.need]);
        check(r.help && r.help.cash === 0 && Math.abs(r.help.paid - r.help.fee) < 1 && r.help.by && Math.abs(r.help.p - Math.min(.99, r.help.base + .03)) < 1e-9, '5. оформление оплатила мама (её деньги = цена), шанс +3% (она здесь живёт)', r.help);
        check(r.kids === 'Вы живёте в разных странах', '5. партнёр в другой стране не заводит разговор о детях', r.kids);
      }
      check(!errors.length, '5. ошибок страницы нет', errors);
      await ctx.close();
    }

    // ---------- 6. Находки проверки: академ, возраст, Корея, поздняя подача в Канаде, отъезд ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', seed: 3226 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof gradMenu322 !== 'function') return { none: true };
        const x = path16();
        const reset = () => { s.job = null; s.workHours = null; x.study = null; x.permits = x.permits.filter(p => p.basis !== 'study' && p.basis !== 'graduate322'); x.permitApplications = x.permitApplications.filter(a => a.status !== 'submitted'); s.age = 23; };
        // 6а. академический отпуск после подачи — заявка закрыта с записью, «жить можно» не держится
        __student('uk', 'bachelor', 'business', 2, false); apply322();
        const app = x.permitApplications.find(a => a.kind === 'graduate322' && a.status === 'submitted');
        x.study.status = 'paused';
        out.srcPaused = permitSource16('graduate322', app.source, 'uk');
        const L = s.log[0]; __month();
        out.pause = { st: app.status, rec: __news(L).filter(e => e.title === 'Заявка на визу выпускника отозвана').map(e => e.text) };
        out.docs = (typeof status16 !== 'undefined' && status16[app.status]) || app.status;
        // 6б. Австралия, 40 лет — визы нет по возрасту: пункт и окно «После диплома»
        reset(); __student('au', 'bachelor', 'business', 2, false); s.age = 40;
        out.au = { cs: case322() && case322().months, ageOut: case322() && case322().ageOut };
        gradMenu322(); out.au.h2 = $('#modal h2')?.textContent; out.au.text = $('#modal')?.textContent || ''; out.au.btns = [...document.querySelectorAll('#modal button')].map(b => b.childNodes[0]?.textContent?.trim()); __close();
        // 6в. Корея: подработка 30 ч, D-10 разрешает 20 — неделя до потолка, запись; прогноз = факт
        reset(); __student('kr', 'bachelor', 'business', 3, false);
        const tmp = { country: 'kr', basis: 'work', work: true, workHours: 80, expires: s.clock.ticks + 1, source: 'tmp' }; x.permits.push(tmp);
        Object.assign(x.view, { country: 'kr', field: 'service', format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
        const v = { ...(x.vacancies.find(v => !v.trainee305 && !jobEligibility16(v).why.length) || x.vacancies.find(v => !v.trainee305)), hours28: 30 }; /* 541: первая вакансия сервиса с 440 может требовать стаж или допуск */
        const ja = { id: id16('jobapp'), vacancy: v, status: 'accepted', probability: 1, roll: 0, interviewRoll: 0, expires: s.clock.ticks + 3 }; x.jobApplications.push(ja);
        { const g = gate276; gate276 = () => true; const t0 = toast; toast = () => {}; try { startJob16(ja.id); } finally { gate276 = g; toast = t0; } }
        x.permits = x.permits.filter(p => p !== tmp);
        s.cash = 1e10; /* 541: без запаса аренда не платится, и учёба уходит в академический отпуск */
        const sp = x.permits.find(p => p.basis === 'study' && p.country === 'kr'); if (sp && s.job) sp.workAuth31 = { id: 't', profession: s.job.professionId, expires: s.clock.ticks + 100 };
        out.kr = { job: !!s.job, h: s.workHours, w0: permission16('kr', 'work') };
        __month(); apply322();
        const appK = x.permitApplications.find(a => a.kind === 'graduate322' && a.status === 'submitted' && a.country === 'kr');
        if (appK) appK.roll = 0; // одобрено
        out.krFc = [1, 2, 3, 4].map(k => ({ t: s.clock.ticks + k, own: Math.round(at27514(k, () => own27514())), w: at27514(k, () => permission16('kr', 'work')) }));
        __fact.length = 0; const LK = s.log[0];
        for (let i = 0; i < 4; i++) __month();
        out.krFact = __fact.slice(0, 4);
        out.kr.after = { h: s.workHours, w: permission16('kr', 'work'), rec: __news(LK).filter(e => e.title === 'Рабочая неделя по визе выпускника').map(e => e.text) };
        // 6г. Канада: подача после диплома, учебный статус кончается, пока ждут решения — без «Разрешение истекло», работать можно
        reset(); __student('ca', 'bachelor', 'business', 1, false);
        const spC = x.permits.find(p => p.basis === 'study' && p.country === 'ca');
        __month(); __month(); spC.expires = s.clock.ticks + 1; apply322();
        const LC = s.log[0]; __month(); __month();
        out.ca = { recs: __news(LC).map(e => e.title), reside: rights31('ca').reside, hours: rights31('ca').hours, pend: x.permitApplications.some(a => a.kind === 'graduate322' && a.country === 'ca' && a.status === 'submitted') };
        out.caRec = (s.log.find(e => e.title === 'Виза выпускника · документы поданы') || {}).text || '';
        // 6д. виза кончилась, а вы уже уехали — без «начнётся миграционное дело»
        x.permits.push({ country: 'de', basis: 'graduate322', source: 'z', work: true, study: false, workHours: 80, expires: s.clock.ticks });
        expire322(); out.away = (s.log.find(e => e.title === 'Виза выпускника закончилась') || {}).text;
        return out;
      });
      if (r.none) check(BASE, '6. окна нет (BASE)');
      else if (r.error) check(false, '6. сценарий', r.error);
      else {
        check(r.srcPaused === false && r.pause.st === 'cancelled' && r.pause.rec.length === 1 && r.docs === 'Отменено', '6. академ после подачи: заявка закрыта («Отменено», запись), основания жить она не держит', r);
        check(r.au.cs === 0 && r.au.ageOut && /После диплома/.test(r.au.h2 || '') && /до 35 лет/.test(r.au.text) && r.au.btns.includes('Кризис и возвращение'), '6. Австралия после 35: «визы нет по возрасту», окно с выездом и основаниями', r.au);
        check(r.kr.job && r.kr.h === 30 && r.kr.w0 && r.kr.after.h === 20 && r.kr.after.w && r.kr.after.rec.length === 1, '6. Корея: 30 ч, D-10 даёт 20 — неделя до 20 ч, запись, работа идёт', r.kr);
        note('Корея — прогноз: ' + JSON.stringify(r.krFc) + '\n     факт:    ' + JSON.stringify(r.krFact));
        check(JSON.stringify(r.krFc) === JSON.stringify(r.krFact), '6. Корея: прогноз = факт через решение (доход по 20 ч)', { fc: r.krFc, fact: r.krFact });
        check(r.ca.pend && r.ca.reside && r.ca.hours >= 40 && !r.ca.recs.includes('Разрешение истекло'), '6. Канада: учебный статус кончился, пока ждут решения — права держатся, без «Разрешение истекло»', r.ca);
        check(!/или раньше/.test(r.caRec) && /решение/.test(r.caRec), '6. запись о подаче — без «или раньше»', r.caRec);
        check(r.away && !/миграционное дело/.test(r.away), '6. виза кончилась после отъезда — без «миграционного дела»', r.away);
      }
      check(!errors.length, '6. ошибок страницы нет', errors);
      await ctx.close();
    }
    {
      const i70 = fs.readFileSync(path.join(ROOT, 'interface70.js'), 'utf8'), t16 = fs.readFileSync(path.join(ROOT, 'trajectory-ui16.js'), 'utf8');
      check(BASE || /graduate322:'Виза выпускника'/.test(i70) && /'graduate322'\?'Виза выпускника'/.test(t16), '6. «Документы» и «Документы и переезд» подписывают основание «Виза выпускника»');
    }
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'OK') + ' · ' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
function money_eq(paid, text) { const n = Number(String(text).replace(/[^\d]/g, '')); return Math.abs(Math.round(paid) - n) <= 1; }
