// Проверки сборки 275.89 «Сверка №12» (fixes27589-data.js, fixes27589.js; точечно — continue274.js, prof321.js,
// prof321-data.js, grad322.js, grad322-data.js, family61.js, тексты данных 275.84–275.88, 318, 309, tools/harness.js).
//   node tools/verify27589_sverka.js            — с индексом цен 294
//   INF=off node tools/verify27589_sverka.js    — без индекса
//   BASE=1 — index.html без fixes27589*.js: проверки нового поведения этих файлов (1–9, CSS в 10) и подключения (0)
//   падают; правки старых файлов (10, 11) BASE не выключает.
//  0. Подключение. 1. Продолжение 274 снимает ссоры 275.86 (слово, потолок доверия) и нити 275.47. 2. 320: зарплата
//  предложения после стажировки — по индексу в месяце. 3. 275.88: содержание жены не выплачено — долг, напряжение, запись.
//  4. Ребёнок второй жены, которая живёт отдельно, — у мамы. 5. Жёны: устаревший конец, история браков, тексты по числу,
//  финал. 6. Фильтр возраста в поиске знакомств. 7. Брат и сестра наследуют. 8. Ссоры: hi, психолог в N-й ссоре, пауза.
//  9. Допуск в другой стране — по её ценам. 10. Тексты и экран (321, 322, 275.84–275.88, 318, 309, family61, CSS).
//  11. Продолжение учёбы 274: программа на другом языке — только с нужным уровнем. 12. Отрисовка не пишет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27589(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27579, age = '18', gender = 'f', inf = process.env.INF || '', keepSave = false } = {}) {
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
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender, keepSave]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    if (!keepSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender, keepSave]);
  return { pg, ctx, errors, warns };}
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27589*.js' : 'код: fixes27589*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27589-data.js'), j = order.indexOf('fixes27589.js'), k = order.indexOf('forks306.js');
      check(d > order.indexOf('fixes27588.js') && j === d + 1 && k > j && require('./order_check').tail(order, j, k), '0. fixes27589-data.js и fixes27589.js — после fixes27588*.js, перед forks306.js', order.slice(d - 2, k + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(off.includes('fixes27589.js') && off.includes('fixes27589-data.js') && JSON.stringify(off) === raw.trim(), '0. offline-assets.json: оба файла, одна строка');
      check(/life-offline-(317\.(59|[6-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.59 или новее)');
      check(/director277-data\.js\?v=(317\.(59|[6-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(INDEX0), '0. director277-data.js?v=317.59');
      check(/LIVE_DATA = \{[^}]*'fixes27589-data\.js'/.test(D('tools/text_audit.py')), '0. fixes27589-data.js — в LIVE_DATA text_audit');
      const src = D('fixes27589.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(/fixes27589/.test(D('docs/CLAUDE-full.md')) && /275\.89/.test(D('CHANGES-275.txt')), '0. CLAUDE.md и CHANGES-275.txt');
      for (const f of ['continue274.js', 'prof321.js', 'prof321-data.js', 'grad322.js', 'grad322-data.js', 'family61.js', 'fixes27587.js', 'fixes27588-data.js'])
        check(new RegExp(f.replace('.', '\\.') + '\\?v=(275\\.89|3[5-9]\\d|[4-9]\\d\\d)') /* 358: или новее */.test(INDEX0), '0. ?v=275.89 у ' + f);
    }

    // ---------- страница es (сохранение настоящее — продолжение 274 его требует): 1 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27589, keepSave: true });

      // 1. Продолжение 274: слово и потолок доверия ссор прежнего героя
      const r1 = await ev(pg, () => {
        const out = {};
        __adult({ age: 52 });
        const P = __person('Партнер', 70, 54, 'm'); P.cohabit = true; P.married = true;
        const B = __person('Брат', 65, 50, 'm');
        const son = __kid(24, 'm', P); son.birthYear = s.year - 24; son.occupation = 'Инженер';
        familyState27(); if (son.bio27) son.bio27.parents = ['player', P.id];
        const t = s.clock.ticks;
        P.q27586 = { th: {}, pr: [{ t, due: t + 2, st: 'open', k: 'time', topic: 'time', by: 'quarrel', pt: 1 }], gr: [], per: {}, cr: 0, cap: 55 };
        B.q27586 = { th: {}, pr: [{ t, due: t + 2, st: 'open', k: 'habit', topic: 'habit', hk: 'smoke', by: 'concern' }], gr: [], per: {}, cr: 0, cap: 55 };
        B.why27547 = [[t, 'money', 3]];
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { estateObserve58(); } catch (e) {}
        let ok = false; try { ok = continueAs274(son.id); } catch (e) { return { e: String(e.stack || e).slice(0, 400) }; }
        for (let i = 0; i < 3 && $('#modal').open; i++) closeModal();
        out.ok = ok;
        out.left = s.people.filter(p => p && (p.q27586 || p.why27547)).map(p => p.role + ':' + (p.q27586 ? 'q' : '') + (p.why27547 ? 'w' : ''));
        const B2 = s.people.find(p => p.alive && p.name === B.name);
        if (B2 && B2.inner) { B2.inner.trust = 70; rel(B2, { trust: 1 }); out.trust = B2.inner.trust; }
        s.pending = []; s.clock.running = false;
        for (let i = 0; i < 3; i++) __month();
        out.kept = s.log.filter(e => /^Слово (сдержано|не сдержано) · /.test(e.title)).length;
        return out;
      });
      if (r1.e || r1.error || !r1.ok) check(false, '1. сценарий продолжения', r1);
      else {
        check(r1.left.length === 0, '1. продолжение снимает p.q27586 и p.why27547 у людей прежнего героя', r1.left);
        check(r1.trust > 55, '1. доверие к новому герою не держит потолок ссор прежнего (' + r1.trust + ')', r1);
        check(r1.kept === 0, '1. «Слово сдержано/не сдержано» за нового героя не пишется', r1);
      }
      check(!errors.length, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- страница es: 2, 6, 7, 8, 9, 10, 12 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27589 });

      // 2. 320: предложение после стажировки — сумма по индексу в месяце
      const r2 = await ev(pg, () => {
        const x = path16(); x.jobApplications = x.jobApplications || [];
        const w = wIdx320(s.country); if (!Number.isFinite(w)) return { skip: 1 };
        const a = { id: 'int89', intern320: 1, status: 'offered', study320: 'none', expires: s.clock.ticks + 12, vacancy: { country: s.country, salary: 1000, w320: w * .9, expires: s.clock.ticks + 12, title: 'Проверка' } };
        x.jobApplications.push(a);
        if (typeof intern89 !== 'function') { x.jobApplications = x.jobApplications.filter(q => q !== a); return { none: 1 }; }
        intern89();
        const out = { salary: a.vacancy.salary, w320: a.vacancy.w320, w, exp: Math.round(1000 / .9) };
        x.jobApplications = x.jobApplications.filter(q => q !== a);
        return out;
      });
      if (r2.skip) note('2. индекса нет — пропуск');
      else check(!r2.none && r2.salary === r2.exp && r2.w320 === r2.w, '2. стажировка 320: зарплата предложения приведена к индексу на сегодня (карточка = выход на работу)', r2);
      check(/intern89\(\)/.test(D('fixes27589.js')) && /advanceMonth=function/.test(D('fixes27589.js')), '2. пересчёт — в ходе месяца (обёртка advanceMonth)');

      // 6. Фильтр возраста в поиске знакомств
      const r6 = await ev(pg, () => {
        const out = {};
        s.age = 60; const r = romanceState18(); r.filters86 = { gender: 'any', min: 18, max: 23 };
        const a = SNAP(); out.f = datingFilters86(); out.pure = SNAP() === a;
        r.filters86 = { gender: 'any', min: 30, max: 50 }; out.manual = datingFilters86();
        delete r.filters86; const b = SNAP(); out.none = datingFilters86(); out.pure2 = SNAP() === b && !('filters86' in r);
        const keep = romanceSearch18; romanceSearch18 = () => {};
        try { setDatingFilters86('f', 40, 55); } finally { romanceSearch18 = keep; }
        out.set = { ...r.filters86 }; out.after = datingFilters86();
        if ($('#modal').open) closeModal();
        // «Сохранить» значение, похожее на умолчание (±5 лет): подпись после перерисовки — сохранённое
        let label = null; const old = show; show = function (t, x, o, ...rr) { label = (o || []).map(z => z.label).find(l => /^Фильтры/.test(l)) || label; return old.call(this, t, x, o, ...rr); };
        try { setDatingFilters86('any', 50, 60); } finally { show = old; }
        out.label = label; out.read5060 = datingFilters86();
        if ($('#modal').open) closeModal();
        return out;
      });
      if (r6.error) check(false, '6. сценарий', r6);
      else {
        check(r6.f.min === 55 && r6.f.max === 65 && r6.pure, '6. застывшее {18–23} у героя 60 лет — умолчание по возрасту (55–65), без записи', r6);
        check(r6.manual.min === 30 && r6.manual.max === 50, '6. своё значение (30–50) — как было', r6.manual);
        check(r6.none.min === 55 && r6.pure2, '6. без сохранённого фильтра умолчание не пишется в сохранение', r6);
        check(r6.set.set89 === 1 && r6.after.gender === 'f' && r6.after.min === 40, '6. «Сохранить» — своё значение с отметкой set89', r6);
        check(/50–60/.test(r6.label || '') && r6.read5060.min === 50, '6. «Сохранить» 50–60 (похоже на умолчание) — подпись и фильтр сохранённые, перерисовка после отметки', { label: r6.label, read: r6.read5060 });
      }

      // 7. Брат и сестра наследуют
      const r7 = await ev(pg, () => {
        const out = {};
        for (const p of s.people) { if (['Партнер', 'Ребенок', 'Сын', 'Дочь', 'Брат', 'Сестра'].includes(p.role)) p.alive = false; }
        const pars = heroParents58(); out.pars = pars.length;
        for (const id of pars) { const p = s.people.find(q => q.id === id); if (p) p.alive = false; }
        const S = __person('Сестра', 60, 50, 'f'); familyState27(); S.bio27 = S.bio27 || {}; S.bio27.parents = pars.slice();
        out.heirs = heirs58('player').map(h => (h.person === S.id ? 'S' : h.person) + ':' + h.share);
        out.forced = typeof forcedRows27582 === 'function' ? forcedRows27582('es').map(r => r.person === S.id ? 'S' : r.person) : [];
        out.who = heirs58('player').map(h => { const p = s.people.find(q => q.id === h.person); return p ? p.role + ':' + p.alive + ':' + (spouse58('player') === p.id) : h.person; });
        S.alive = false; out.none = heirs58('player').map(h => h.person);
        return out;
      });
      if (r7.error) check(false, '7. сценарий', r7);
      else {
        check(r7.heirs.length === 1 && r7.heirs[0] === 'S:1', '7. живая сестра наследует герою без супруга, детей и родителей', r7);
        check(!r7.forced.includes('S'), '7. обязательной доли у сестры нет (275.82)', r7.forced);
        check(r7.none.length === 1 && r7.none[0] === 'community', '7. нет никого — как было, «государство»', r7.none);
      }

      // 8. Ссоры 275.86 в длинной жизни
      const r8 = await ev(pg, () => {
        const out = { hi: cfg27586.quarrel.hi };
        __close();
        const P = __person('Партнер', 70, s.age, 'm'); P.cohabit = true;
        const t = s.clock.ticks;
        P.q27586 = { th: { money: { n: 3, t: t - 7, k: 'often:0', how: 'deal' } }, pr: [], gr: [], per: {}, cr: 0, qt: t - 7 };
        P.inner.strain = 60;
        const cp = currentPartner; currentPartner = () => P;
        try {
          if (typeof B27589 === 'object' && B27589.quarrelMonth86) {
            const keep = B27589.quarrelMonth86; let n = 0; B27589.quarrelMonth86 = () => { n++; };
            try { quarrelMonth86(); out.recent = n; P.q27586.th.money.t = t - 13; quarrelMonth86(); out.old = n; } finally { B27589.quarrelMonth86 = keep; }
          }
          P.q27586.th.money.t = t - 7; P.q27586.qt = t;
          const q = { type: 'quarrel27586', id: P.id, topic: 'money', t }; s.pending = [q];
          quarrelMenu86(q, P);
          out.labels = __labels(); out.win = __modal();
          out.click = __click(/^Пойти к семейному психологу$/);
          out.after = __modal().slice(0, 300); out.thMid = P.q27586.th.money.how;
          s.cash = Math.max(s.cash, therapyFee85() * 12); out.book = __click(new RegExp('^' + TX85.therapy.btn + '$'));
          out.th = P.q27586.th.money;
          // терапия уже идёт — кнопка серая с причиной
          __close(); P.q27586.th.money = { n: 3, t: t - 7, k: 'often:0', how: 'deal' }; st85().th = { pid: P.id, t0: t, until: t + 3, fee: 1 };
          const q2 = { type: 'quarrel27586', id: P.id, topic: 'money', t }; s.pending = [q2];
          quarrelMenu86(q2, P);
          const b = [...document.querySelectorAll('#modal button')].find(b => /Пойти к семейному психологу/.test(b.textContent));
          out.greyDis = !!b && b.disabled; out.greyTxt = b ? b.textContent + ' ' + (b.title || '') + ' ' + (b.parentElement?.textContent || '') : '';
          st85().th = null;
        } finally { currentPartner = cp; }
        __close();
        return out;
      });
      if (r8.error) check(false, '8. сценарий', r8);
      else {
        check(r8.hi === 45, '8. ссора без свежего роста — от напряжения 45 (cfg27589.quarrel.hi)', r8.hi);
        check(r8.recent === 0 && r8.old === 1, '8. четвёртая ссора о том же после «Договориться» — не раньше 12 мес.', r8);
        check(r8.labels.includes('Пойти к семейному психологу') && /не держатся/.test(r8.win), '8. в N-й ссоре о том же — «Пойти к семейному психологу»', r8.labels);
        check(r8.click && /психолог/i.test(r8.after) && r8.thMid === 'deal' && r8.book && r8.th.how === 'therapy', '8. кнопка открывает окно психолога 275.85; нить ссоры отмечена только после «Записаться вдвоём»', r8);
        check(r8.greyDis && /уже ходите/.test(r8.greyTxt), '8. терапия уже идёт — «Пойти к семейному психологу» серая с причиной', r8.greyTxt);
      }

      // 9. Допуск в другой стране — по её ценам
      const r9 = await ev(pg, () => {
        if (typeof B27589 !== 'object' || !B27589.licQuote295) return { none: 1 };
        const keep = B27589.licQuote295;
        B27589.licQuote295 = (id, cc) => ({ fee: c().cost * licData295(id, cc).fee, money: false, ready: true, has: false });
        try {
          const L = licData295('doctor', 'mx'), exp = countries.mx.cost * L.fee * fxRate86('mx', s.country);
          const q = licQuote295('doctor', 'mx'), h = licQuote295('doctor', s.country);
          return { fee: q.fee, exp, home: h.fee, homeExp: c().cost * licData295('doctor', s.country).fee };
        } finally { B27589.licQuote295 = keep; }
      });
      check(!r9.none && !r9.error && Math.abs(r9.fee - r9.exp) < .01 && Math.abs(r9.home - r9.homeExp) < .01, '9. цена допуска в Мексике — по ценам Мексики (дома — как было)', r9);

      // 10. Тексты и экран
      const r10 = await ev(pg, () => {
        const out = {};
        const st = document.getElementById('fix27589-style'); out.css = !!st && /overflow-wrap:anywhere/.test(st.textContent);
        s.pending = []; for (let i = 0; i < 4 && $('#modal').open; i++) closeModal(); s.pending = [];
        try { pathMenu321('developer', 'nl'); out.path = __modal(); out.labels = __labels(); } catch (e) { out.e = String(e); }
        s.pending = []; for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
        try { pathMenu321('surgeon', 'ru'); out.surg = __modal(); } catch (e) { out.e2 = String(e); }
        __close();
        return out;
      });
      check(r10.css, '10. подпись строки карточки 273 переносится (CSS)', r10.css);
      check(!/обычно — к \d/.test(r10.surg || '') && /обычно — в \d/.test(r10.surg || ''), '10. «Как стать»: «обычно — в 26 лет», не «к 26 лет»', (r10.surg || r10.e2 || '').slice(0, 400));
      check(!/Путь пройден: вы можете/.test(r10.path || ''), '10. «Как стать»: без «вы можете работать «…»»', (r10.path || '').slice(0, 300));
      check(!/Путь пройден/.test(r10.path || '') || (r10.labels || []).some(l => /^Вакансии · /.test(l)), '10. путь пройден, а вы не работаете — главная «Вакансии · …»', r10.labels);
      check(!/не обязателен\s*·?\s*есть/.test(r10.path || ''), '10. «Диплом: не обязателен» — без «есть»', (r10.path || '').slice(0, 400));
      check(/'До решения'/.test(D('grad322.js')) && !/'Пока рассматривают'/.test(D('grad322.js')) && /h2:'hide' \/\* 275\.89/.test(D('grad322.js')), '10. «Виза выпускника»: «До решения», заголовок не дважды');
      check(/не готова/.test(D('family61.js')), '10. «… не готова переезжать» — по роду');
      check(!/в игре|стране игры/.test(D('fixes27588-data.js').replace(/\/\/.*$/gm, '')) && !/в игре пока нет/.test(D('skills318-data.js')) && !/по которым игра/.test(D('prof321-data.js')), '10. без «игры» в текстах 275.88, 318, 321');
      check(/и \{N\}, похоже/.test(D('fixes27587-data.js')) && /<перевёл\|перевела>/.test(D('fixes27587-data.js')) && /то, как вы расстались/.test(D('fixes27584-data.js')) && !/станет вашим партнёром/.test(D('fixes27585-data.js')) && /<завёл\|завела>/.test(D('finale309-data.js')), '10. мелочи текстов 275.84, 275.85, 275.87, 309');
      check(/wives89/.test(D('tools/harness.js')), '10. harness: законные жёны 275.88 — не «multiple-partners»');

      // 12. Отрисовка не пишет
      const r12 = await ev(pg, () => { __close(); const a = SNAP(), stop = __rand(); render(); render(); const n = stop(); return { pure: SNAP() === a, n, diff: SNAP() === a ? [] : __diff(a, SNAP()) }; });
      check(r12.pure && r12.n === 0, '12. отрисовка ничего не пишет и не тратит случайных чисел', r12);
      const bad = await ev(pg, () => __bad());
      check(Array.isArray(bad) && !bad.length, '12. NaN и бесконечностей нет', bad);
      check(!errors.length, '12. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- страница eg: 3, 4, 5 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', gender: 'm', seed: 27588 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40 });
        const t = s.clock.ticks;
        const W1 = __person('Партнер', 75, 38, 'f'); W1.married = true; W1.cohabit = true; W1.partnerSince = s.year - 10;
        W1.wife27588 = { n: 1, t: t - 120, end: t - 60 }; /* прежний период многожёнства кончился, потом — снова обычный брак */
        const W2 = __person('Партнер', 70, 33, 'f'); W2.married = true; W2.cohabit = false; W2.partnerSince = s.year - 3;
        W2.wife27588 = { n: 2, t: t - 36 };
        // 4. ребёнок второй жены: дело 275.81 закрыто браком, мама живёт отдельно
        const K = __kid(6, 'm', W2); K.bio27.parents = ['player', W2.id];
        s.div27581 = { c: { [W2.id]: { st: 'over', over27588: t - 36, w: W2.id, kids: [K.id], t: t - 60 } } };
        out.kid = with27581(K)?.id === W2.id;
        W2.cohabit = true; out.kidHome = with27581(K) === null; W2.cohabit = false;
        // 5. брак с третьей: признанный ребёнок у неё
        const B = __person('Знакомый', 70, 30, 'f');
        const K2 = __kid(2, 'f', null); K2.side27585 = { mom: B.id, own: 1 }; K2.bio27.parents = ['player', B.id];
        const top = s.log[0], kr = react88; react88 = () => 'stay'; /* реакция жён — бросок h2752, здесь не проверяется */
        let ok = false; try { ok = marry27588(B); } catch (e) { out.e = String(e.stack || e).slice(0, 400); } finally { react88 = kr; }
        out.ok = ok;
        const i0 = s.log.indexOf(top);
        out.rec = s.log.slice(0, i0 < 0 ? 8 : i0).map(e => e.title + ' | ' + e.text).find(x => /^Второй брак · /.test(x)) || '';
        out.w1 = { end: W1.wife27588?.end, h: W1.wife27588?.h89, n: W1.wife27588?.n };
        out.cp = currentPartner()?.id === W1.id;
        out.side = K2.side27585?.wh89 === 1 && with27581(K2)?.id === B.id;
        // финал: история браков
        if (typeof B27589 === 'object' && B27589.facts309) {
          const keep = B27589.facts309; B27589.facts309 = () => [];
          try { out.fact = (facts309({ H: s }) || []).find(f => f.k === 'poly27588')?.text || ''; } finally { B27589.facts309 = keep; }
        }
        // 5. четыре жены, одновременно — только по две: «на двух одновременно — и не раз»
        {
          const mk = n => { const p = __person('Бывший партнер', 50, 60, 'f'); p.name = n; p.married = false; return p; };
          const A = mk('Анна'), Bb = mk('Белла'), C = mk('Вера'), Dd = mk('Галя');
          A.wife27588 = { n: 1, t: t - 1000, end: t - 850 }; Bb.wife27588 = { n: 2, t: t - 900, end: t - 650 }; C.wife27588 = { n: 3, t: t - 700, end: t - 450 }; Dd.wife27588 = { n: 4, t: t - 500, end: t - 300 };
          const H = { people: [A, Bb, C, Dd] };
          if (typeof B27589 === 'object' && B27589.facts309) { const keep = B27589.facts309; B27589.facts309 = () => []; try { out.fact4 = (facts309({ H }) || []).find(f => f.k === 'poly27588')?.text || ''; } finally { B27589.facts309 = keep; } }
        }
        // 2 (по проверке). Развод с женой, которая жила отдельно: дети остаются у неё
        {
          const kr2 = react88; react88 = () => 'stay';
          const W3 = __person('Знакомый', 70, 31, 'f'); const K3 = __kid(5, 'f', W3); K3.bio27.parents = ['player', W3.id];
          s.div27581.c[W3.id] = { st: 'done', w: W3.id, kids: [K3.id], t: t - 60, how: 'deal', n: 0 };
          try { marry27588(W3); } finally { react88 = kr2; }
          out.divMarried = with27581(K3)?.id === W3.id;
          try { endPair27579(W3, 'partner'); } catch (e) { out.e3 = String(e); }
          out.divAfter = with27581(K3)?.id === W3.id; out.divCase = JSON.stringify(s.div27581.c[W3.id]);
        }
        out.key = typeof personKey277 !== 'undefined' && personKey277.test('Содержание не выплачено · Нур');
        // 3. содержание: денег нет
        s.cash = 0; if (s.poly27588) s.poly27588.paid = -1;
        rel(W2, {}); /* первый rel приводит inner к модели отношений */ const strain0 = W2.inner.strain, stop = __rand();
        const lines = maintAll88().map(z => z.w.id);
        charge88();
        out.rand = stop();
        out.lines = lines.length;
        out.owed = s.poly27588?.owed?.[W2.id] || 0;
        out.dStrain = W2.inner.strain - strain0;
        out.owedRec = s.log.slice(0, 6).some(e => /^Содержание не выплачено · /.test(e.title));
        out.cls = recordClass277('Содержание не выплачено · Нур', 'Семья', false, [], null);
        out.bad = __bad();
        return out;
      });
      if (r.error || r.e) check(false, '3–5. сценарий', r);
      else {
        check(r.kid, '4. ребёнок жены, которая живёт отдельно, — у мамы', r);
        check(r.kidHome, '4. жена переехала к вам — ребёнок с вами', r);
        check(r.ok, '5. второй брак прошёл', r);
        check(/ и [^,.]* — тоже ваши жёны/.test(r.rec) && !/, [^—]* — тоже/.test(r.rec), '5. «А и Б — тоже ваши жёны», когда прежних жён две', r.rec);
        check(r.w1.end == null && Array.isArray(r.w1.h) && r.w1.h.length === 1 && r.cp, '5. снова жена: устаревший конец снят, прежний период — в истории, она — «главная»', r.w1);
        check(r.side, '5. признанный ребёнок третьей жены (живёт отдельно) — у мамы', r);
        check(/на трёх женщинах одновременно/.test(r.fact || '') && / и /.test(r.fact || ''), '5. финал 309: три жены одновременно, по истории браков', r.fact);
        check(/на двух женщинах одновременно — и не раз: Анна, Белла, Вера и Галя/.test(r.fact4 || ''), '5. четыре жены, одновременно — по две: «на двух одновременно — и не раз»', r.fact4);
        check(r.divMarried && r.divAfter, '4. развод со второй женой, которая жила отдельно, — дети остаются у неё (дело 275.81 открыто с «жили у мамы»)', { m: r.divMarried, a: r.divAfter, c: r.divCase, e: r.e3 });
        check(r.key, '3. «Содержание не выплачено · Имя» — ключ по жене (personKey277)', r.key);
        check(r.lines >= 1, '3. есть строка «Содержание · Имя»', r.lines);
        check(r.owed > 0 && r.dStrain > 0 && r.owedRec, '3. денег не хватило — недоплата копится, напряжение, запись', r);
        check(r.cls === 'answer', '3. запись — класс «ответ» (director277-data.js)', r.cls);
        check(r.rand === 0, '3. случайные числа игры не тратятся', r.rand);
        check(!r.bad.length, '3–5. NaN и бесконечностей нет', r.bad);
      }
      check(!errors.length, '3–5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 11. Продолжение учёбы 274: язык ----------
    {
      const t = D('continue274.js');
      check(/langOk89/.test(t) && /275\.89/.test(t), '11. startContinueStudy274: программа на другом языке — только при нужном уровне языка');
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
