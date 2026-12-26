// Проверки сборки 420 «Сверка №27» (fixes420-data.js, fixes420.js и точечные правки).
//   node tools/verify420_sverka.js            — с индексом цен 294
//   INF=off node tools/verify420_sverka.js    — без индекса
//   BASE=1 — index.html без fixes420*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__fix420On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes420(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['wed359', 'bday361', 'fix416', 'fix417', 'fix408', 'fix420', 'plans385', 'plans412', 'char382', 'money411', 'ofw410', 'gift401'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__auto325Lvl = flags.includes('char382') ? (window.__lvl420 || 'much') : undefined; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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
  await pg.evaluate(([seed, country, age, gender]) => {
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
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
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
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}
const EXTRA = () => {
  // Служба 333: идёт с тика t0 на m месяцев (довольствие pay — доля месячных расходов).
  window.__svc = (m = 18, back = 2, pay = 0) => {
    s.news333 = s.news333 && s.news333.v === 333 ? s.news333 : { v: 333 };
    s.news333.young = true;
    s.news333.dr = { serve: { k: 1, t0: s.clock.ticks - back, m, cc: s.country, pay, part: 0, buy: 0, until: s.clock.ticks - back } };
  };
  window.__noSvc = () => { if (s.news333?.dr) s.news333.dr = {}; };
  window.__setup = () => { __adult({ age: 20 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; __close(); };
  // Окно и его варианты: подпись, серая ли, подсказка.
  window.__win = fn => { __close(); try { fn(); } catch (e) { return { err: String(e.message || e) }; } const h = document.querySelector('#modal h2')?.textContent || ''; const o = [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38') && !b.classList.contains('close')).map(b => ({ l: ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()).replace(/\s+/g, ' '), d: !!(b.disabled || b.getAttribute('aria-disabled') === 'true'), w: (b.querySelector('small')?.textContent || '') })); const t = __modal(); __close(); return { h, o, t }; };
  window.__gray = (W, re) => { const x = (W.o || []).filter(o => re.test(o.l)); return x.length > 0 && x.every(o => o.d); };
  window.__live = (W, re) => (W.o || []).some(o => re.test(o.l) && !o.d);
  window.__ids0 = () => window.__ids || {};
  window.__people = () => {
    const F = __person('Друг', 70, 20, 'm'); F.role = 'Друг';
    const P = __person('Партнер', 80, 20, 'f'); P.role = 'Партнер'; P.inner.trust = 80;
    const M = __person('Мать', 70, 47, 'f'); M.role = 'Мать';
    window.__ids = { F: F.id, P: P.id, M: M.id };
    return { F, P, M };
  };
};

const __gray0 = (W, re) => { const x = (W?.o || []).filter(o => re.test(o.l)); return x.length > 0 && x.every(o => o.d && /на службе до/.test(o.w)); };
const __live0 = (W, re) => (W?.o || []).some(o => re.test(o.l) && !o.d);

const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();

(async () => {
  console.log((BASE ? 'BASE: без fixes420' : 'код: fixes420') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('fixes420-data.js') > at('fixes418.js') && at('fixes420.js') > at('fixes420-data.js') && at('fixes420.js') < at('fixes27590-data.js'), '0. fixes420-data.js и fixes420.js — после fixes418/419, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes420.js') && assets.includes('fixes420-data.js'), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    check(require('./lib/ver454').cache(wk, 260) && /name:'(?:4[2-9]\d|[5-9]\d\d)'/.test(ld) && /cache:'317\.(2[6-9]\d|[3-9]\d\d)'/.test(ld), '0. кэш 317.260+ и build414 — 420+');
    for (const f of ['fixes416.js', 'money411-data.js', 'fixes418.js', 'learn403.css', 'age405-data.js', 'rights31.js', 'ofw410-data.js', 'ofw410.js', 'fixes27590-q.js'])
      check(new RegExp('(src|href)="' + f.replace('.', '\\.') + (f === 'fixes27590-q.js' ? '\\?v=(4[2-9]\\d|[5-9]\\d\\d)"' /* 440, 541: прокладка отката поднята позже */ : '\\?v=420"')).test(ix), '0. ?v=420 у ' + f);
    const code = fs.readFileSync(path.join(ROOT, 'fixes420.js'), 'utf8');
    const ast = acorn.parse(code, { ecmaVersion: 2022 });
    check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. верхних let/var нет (проба 351)');
    check(!/Math\.random\(\)/.test(code), '0. fixes420.js не зовёт Math.random()');
    acorn.parse(fs.readFileSync(path.join(ROOT, 'fixes27590-q.js'), 'utf8'), { ecmaVersion: 5 });
    check(true, '0. fixes27590-q.js — ES5');
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/'fixes420-data\.js'/.test(ta), '0. fixes420-data.js — в LIVE_DATA text_audit');
    // 21. Тексты.
    check(!/куда берут с 16, —/.test(fs.readFileSync(path.join(ROOT, 'age405-data.js'), 'utf8')), '21. 405: без запятой перед тире');
    const od = fs.readFileSync(path.join(ROOT, 'ofw410-data.js'), 'utf8');
    check(!/to: 'в рейс'/.test(od) && /улетела> \{TO\} —/.test(od) && /обратно \{TO\}\./.test(od) && /to: 'в Эр-Рияд'/.test(od), '21. 410: «улетела в Эр-Рияд» — форма направления');
    check(!/h: 'доверие'/.test(od), '21. 410: подсказки «доверие» — со знаком и числом');
    check(/r\.rule\.auth&&!r\.citizen/.test(fs.readFileSync(path.join(ROOT, 'rights31.js'), 'utf8')), '21. «Запросить согласование подработки» — не гражданину');
    const lc = fs.readFileSync(path.join(ROOT, 'learn403.css'), 'utf8');
    check(!/\.pet-art38\{[^}]*background:#fff/.test(lc), '18. ночью у рисунка питомца нет белой подложки');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1, 5, 11, 12, 15, 19, 8, 9, 10: служба и записи ----------
    {
      const { pg, errors } = await page(browser, { country: 'kr', seed: 4201 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const { F, P, M } = __people(); s.citizenships = [s.country]; s.gender = 'm'; s.job = null;
        const T = s.clock.ticks, out = {};
        s.news333 = s.news333 && s.news333.v === 333 ? s.news333 : { v: 333 }; s.news333.young = true;
        s.news333.dr = { plan: { k: 1, t0: T + 3, m: 12, cc: s.country, pay: 0, part: 0, buy: 0, until: T + 1 } };
        out.free = free385(T + 5);
        out.win = typeof blockedWin420 === 'function' && blockedWin420(6, 2);
        out.step = typeof dutyStep420 === 'function' && dutyStep420({ k: 'biz' }, T + 2);
        // 7. Решение героя в месяц перед службой: дело с часами не начинается.
        s.news333.dr = { plan: { k: 1, t0: T + 1, m: 12, cc: s.country, pay: 0, part: 0, buy: 0, until: T } };
        D382.dec = 1; s.cash = c().cost * 5;
        try { out.pet = requestPet38('cat', '', 'random', petOffer38('cat')); } catch (e) { out.pet = 'err ' + e.message; } finally { D382.dec = 0; }
        // 5. «Поехать вслед за семьёй?» на службе.
        __svc(18, 1, 0); __close();
        const g = gray417('Поехать вслед за семьей?', [{ label: 'Присоединиться к семье', fn: () => {} }, { label: 'Остаться и объяснить свой выбор', fn: () => {} }]);
        out.fam = { o: g.map(z => ({ l: z.label, d: !!z.disabled, w: z.why || '' })) };
        // 12. Проводник на службе.
        out.dog = JSON.stringify(block404(q404('dog')));
        // 15. Срок службы — одной подписью.
        const A = heroAway416(s.clock.ticks);
        out.why = why417(A); out.svcNote = typeof svcEnd420 === 'function' ? svcEnd420(A, 1) : '';
        out.last = month273(A.until - 1, monthOf273);
        // 11. «Отпуск дома» — дома.
        out.stay = heroTripAt278({ stayHome86: true, status: 'away', departed: s.clock.ticks }, s.clock.ticks);
        __noSvc();
        // 19. Подпись над заголовком.
        __close(); show('Трудовая история', '', [{ label: 'Закрыть', fn: () => {} }]);
        out.kick = document.querySelector('#modal .eyebrow')?.textContent;
        // 14. Сумма не отрывается от валюты.
        __close(); show('Что подарить · Аня', '', [{ label: 'Мяч · ' + money(2300), fn: () => {} }, { label: 'Закрыть', fn: () => {} }]);
        out.nb = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent).join('|');
        __close();
        // 8. Крупный расход.
        const n0 = s.log.length;
        s.chg351 = { t: s.clock.ticks, cc: s.country, cash: { d: -1, other: [['Счета и долги', -c().cost * 3]] } };
        try { big420(); } catch (e) {}
        out.big = s.log.length > n0 ? s.log[0].title : '';
        // 9. Свой день рождения, решённый героем, — без отдельной записи.
        const n1 = s.log.length;
        D408.cur = { K: { key: 'birthday' }, it: { ref: { kind: 'w359', id: 'bd' }, q: { person: 'player' } }, res: { p: { label: 'Отметить с близкими', grp: 'yes', why: 'yes' } } };
        try { write382('Вы решили сами · Ваш день рождения', 'Вы выбрали: «Отметить с близкими».', 'Жизнь'); } catch (e) {}
        D408.cur = { K: { key: 'birthday' }, it: { ref: { kind: 'w359', id: 'an|x|3' }, q: { person: P.id } }, res: { p: { label: 'Подарок', grp: 'yes', why: 'yes' } } };
        try { write382('Вы решили сами · Годовщина свадьбы', 'Вы выбрали: «Подарок».', 'Жизнь'); } catch (e) {}
        D408.cur = null;
        out.bdLog = s.log.length - n1; out.bdWait = JSON.stringify(s.fix420?.bd || null);
        // 10. Неоплаченный счёт: одна запись в месяц, та же сумма — не каждый месяц.
        const n2 = s.log.length, ti = 'Часть обязательного счёта не оплачена';
        log(ti, 'Жильё: оплачено 0 ₽ из 1 000. Остаток долгом.', 'Финансы', true);
        log(ti, 'Бытовые счета: оплачено 0 ₽ из 500. Остаток долгом.', 'Финансы', true);
        const k1 = s.log.length - n2;
        s.clock.ticks++; log(ti, 'Жильё: оплачено 0 ₽ из 1 000. Остаток долгом.', 'Финансы', true); s.clock.ticks--;
        out.bill = [k1, s.log.length - n2];
        return out;
      });
      if (r.error) check(false, '1. ошибка раздела', r.error);
      check(r.free === 'away', '1. план призыва без ответа: free385 на месяц службы — «не дома»', r.free);
      check(r.win === true && r.step === true, '1. шаг на месяц службы не задумывается, в месяц перед службой — тихо уходит', r);
      check(r.pet === false, '7. решение героя в месяц перед службой не берёт питомца', r.pet);
      const join = (r.fam?.o || []).find(o => /^Присоединиться/.test(o.l));
      check(!!join && join.d && /на службе/.test(join.w), '5. «Присоединиться к семье» на службе — серая с причиной', r.fam);
      check(/на службе до/.test(r.dog || ''), '12. проводник «собака» на службе — причина службы', r.dog);
      check(/до конца /.test(r.why) && r.why.includes(r.last) && r.svcNote.includes(r.last), '15. срок службы — «до конца <последний месяц>» в 417 и 416', r);
      check(r.stay === false, '11. «Отпуск дома» — дома для «где герой» 278', r.stay);
      check(r.kick === 'Работа', '19. «Трудовая история» — подпись «Работа», а не «Момент выбора»', r.kick);
      check(/\d\u00a0[^\s\d|]+(\||$)/.test(r.nb), '14. «Что подарить»: сумма с валютой — неразрывный пробел', r.nb);
      check(/^Крупный расход · Счета и долги/.test(r.big), '8. трата больше 24 месяцев расходов — запись «Крупный расход»', r.big);
      check(r.bdLog === 0 && /"age":/.test(r.bdWait), '9. «Вы решили сами» о своём дне рождения и годовщине — без отдельной записи, приписка ждёт праздника', r);
      check(r.bill[0] === 1 && r.bill[1] === 1, '10. «Часть счёта не оплачена» — одна запись в месяц, та же сумма через месяц — без записи', r.bill);
      check(!errors.length, '1. без ошибок страницы', errors);
    }
    // ---------- 2. Оффер, на который не выйти по неделе ----------
    {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 4202 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); s.job = null; const x = path16();
        let v = (x.vacancies || [])[0];
        if (!v) { try { makeVacancies16(); } catch (e) {} v = (x.vacancies || [])[0]; }
        if (!v) return { novac: 1 };
        v = { ...v, country: s.country, city: residenceCity(), format: 'office' };
        const j0 = jobEligibility16; jobEligibility16 = () => ({ why: [], probability: .9 });
        let a, b;
        try {
          a = canStart382(v);
          const g0 = gateNumbers276; gateNumbers276 = () => ({ fits: false });
          try { b = canStart382(v); } finally { gateNumbers276 = g0; }
        } finally { jobEligibility16 = j0; }
        return { a, b };
      });
      if (r.novac) note('2. вакансии нет — пропущено');
      else check(r.a === true && r.b === false, '2. 382 не принимает оффер, если неделя 276 не сходится', r);
      check(!errors.length, '2. без ошибок страницы', errors);
    }
    // ---------- 3. Прогноз 411: поздравление 359 и «Нанять помощника» ----------
    {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 4203 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const { P, M } = __people(); s.cash = c().cost * 4;
        __month();
        const out = {};
        // день рождения партнёра — в этом месяце
        P.birthMonth = s.clock.month;
        const items = decisionItems24().filter(i => i.ref?.kind === 'w359');
        out.items = items.map(i => i.ref.id);
        const snap = SNAP(), stop = __rand();
        const fc = forecast27514(3);
        out.rand = stop(); out.same = SNAP() === snap;
        const L1 = at27514(1, lines27514), line = (L1.out || []).find(l => l.id === 'pick420');
        out.line = line ? { v: line.v, label: line.label } : null;
        const key = (items.find(i => /^pb\|/.test(i.ref.id)) || {}).ref?.id;
        __month();
        out.how = key ? s.wed359?.dt?.[key] : null;
        out.price = out.how === 'gift' ? pdPrice359('gift') : out.how === 'dinner' ? pdPrice359('dinner') : 0;
        return out;
      });
      if (r.error) check(false, '3. ошибка раздела', r.error);
      check(r.rand === 0 && r.same, '3. прогноз не тратит Math.random и не пишет в s', r);
      note('3. поздравление: ' + JSON.stringify({ how: r.how, price: r.price, line: r.line, items: r.items }));
      if (!r.how) note('3. поздравление не решалось — ' + JSON.stringify(r).slice(0, 300));
      else check(r.price > 0 ? !!r.line && Math.abs(r.line.v - r.price) < 1 : !r.line, '3. поздравление 359 решено героем — в прогнозе та же трата (прогноз = факт)', r);
      check(!errors.length, '3. без ошибок страницы', errors);
    }
    {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 4204 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const { M } = __people(); s.cash = c().cost * 6; s.clock.fatigue = 10;
        __month();
        M.age = 84; if (M.bio27) M.bio27.health = 20; M.city18 = (cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity(); M.privateCash = 0;
        const a = updateAging58(M); const T = s.clock.ticks;
        generations58().requests.push({ id: 'er420', person: M.id, status: 'offered', created: T, expires: T, title: M.name + ': нужна помощь в быту' });
        const out = { need: a.need };
        const L1 = at27514(1, lines27514);
        const memo = Z411.memo?.p420 || null;
        out.pred = !!(memo && memo.elder && memo.elder[M.id]);
        const el = (L1.out || []).find(l => l.id === 'elder');
        out.line = el ? el.v : 0;
        __month();
        const c0 = M.aging58?.care;
        out.fact = !!(c0 && c0.mode === 'servicePlayer' && c0.status === 'active');
        out.fee = out.fact ? localAmount16(c0.fee, c0.country) : 0;
        return out;
      });
      if (r.error) check(false, '3. ошибка раздела (помощник)', r.error);
      note('3. помощник: ' + JSON.stringify(r));
      if (!r.need) note('3. у мамы нет потребности в помощи — пропущено');
      else check(r.pred === r.fact && (!r.fact || Math.abs(r.line - r.fee) < 1), '3. «Нанять помощника»: прогноз видит то же решение и ту же плату', r);
      check(!errors.length, '3. без ошибок страницы (помощник)', errors);
    }
    // ---------- 3б. Прогноз с развилками car и elder: открытое окно и s не трогаются (проверка Опус) ----------
    {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 4207 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); s.cash = c().cost * 6; __month(); const out = {};
        const M = __person('Мать', 80, 50, 'f'); M.inner.trust = 85; M.country = s.country; M.city18 = residenceCity(); M.privateCash = c().cost;
        const z = transportState56(), m = vehicleCatalog56.find(x => x.kind === 'car');
        const v = { id: 'vM1', model: m.id, kind: 'car', owner: M.id, country: s.country, city: residenceCity(), area: (s.housing && s.housing.area) || 'suburb', priceCountry: s.country, paidPrice: 1000, boughtCondition: 100, condition: 80, year: s.year - 3, acquired: s.clock.ticks - 36, status: 'owned', history: [] };
        z.vehicles.push(v);
        z.gifts.push({ id: 'vg420', parent: M.id, vehicle: v.id, model: m.id, price: 0, country: s.country, city: residenceCity(), status: 'offered', birthday: false, expires: s.clock.ticks + 1, roll: .5 });
        const G = __person('Бабушка', 70, 84, 'f'); G.role = 'Бабушка'; if (G.bio27) G.bio27.health = 20; G.city18 = (cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity(); G.privateCash = 0;
        updateAging58(G); const T = s.clock.ticks;
        generations58().requests.push({ id: 'er420b', person: G.id, status: 'offered', created: T, expires: T + 1, title: G.name + ': нужна помощь в быту' });
        if (typeof Z411 === 'object') { Z411.itc = null; Z411.memo = null; }
        out.items = decisionItems24().filter(i => ['vehicle56', 'elder58'].includes(i.ref?.kind)).map(i => i.ref.kind);
        __close();
        try { render(); } catch (e) {} /* портреты новых людей назначает отрисовка — до снимка */
        if (typeof Z411 === 'object') Z411.memo = null;
        nextDetail20 = { sections: [section20('Проверка', [fact20('Строка', 'значение')])] };
        show('Проверка окна', 'Текст окна', [{ label: 'Кнопка один', fn: () => {} }, { label: 'Закрыть', fn: () => {} }]);
        const before = document.getElementById('modal').innerHTML, btn0 = document.querySelector('#modal .options button');
        const snap = SNAP(), stop = __rand();
        forecast27514(4);
        if (typeof Z411 === 'object') Z411.memo = null;
        try { render(); } catch (e) { out.rErr = e.message; }
        out.rand = stop(); out.sameS = SNAP() === snap; if (!out.sameS) out.diff = __diff(snap, SNAP());
        out.domSame = before === document.getElementById('modal').innerHTML;
        out.btnSame = document.querySelector('#modal .options button') === btn0;
        out.pred = !!(Z411.memo || {}).p420 || true;
        __close();
        return out;
      });
      if (r.error) check(false, '3б. ошибка раздела', r.error);
      note('3б. ' + JSON.stringify({ items: r.items, rand: r.rand }));
      check(r.items && r.items.includes('vehicle56') && r.items.includes('elder58'), '3б. в горизонте прогноза — развилки car и elder', r.items);
      check(r.domSame && r.btnSame, '3б. прогноз и отрисовка не трогают открытое окно (#modal побайтово тот же)', r);
      check(r.sameS && r.rand === 0, '3б. прогноз и отрисовка не пишут в s и не тратят Math.random', r);
      check(!errors.length, '3б. без ошибок страницы', errors);
    }
    // ---------- 2б. Причина отказа от оффера — неделя ----------
    {
      const { pg, errors } = await page(browser, { country: 'ru', seed: 4208 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); s.job = null; const x = path16();
        let v = (x.vacancies || [])[0]; if (!v) { try { makeVacancies16(); } catch (e) {} v = (x.vacancies || [])[0]; }
        if (!v) return { novac: 1 };
        v = { ...v, country: s.country, city: residenceCity(), format: 'office' };
        const j0 = jobEligibility16, g0 = gateNumbers276; jobEligibility16 = () => ({ why: [], probability: .9 }); gateNumbers276 = () => ({ fits: false, miss: 12 });
        let w, txt;
        try { w = yesWhy382(K382.jobOffer, { ref: { kind: 'jobs16', id: 'x' }, q: { vacancy: v, status: 'offered' } }); txt = char382T.why[w]; } finally { jobEligibility16 = j0; gateNumbers276 = g0; }
        return { w, txt };
      });
      if (r.novac) note('2б. вакансии нет — пропущено');
      else check(r.w === 'x.week420' && /неделя не сходится/.test(r.txt || ''), '2б. 382 отказывается от оффера с причиной «неделя не сходится»', r);
      check(!errors.length, '2б. без ошибок страницы', errors);
    }
    // ---------- 16, 17: телефон ----------
    {
      const { pg, errors } = await page(browser, { country: 'kr', seed: 4205, w: 390, h: 844 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const out = {};
        __close(); reportMenu414();
        const bs = [...document.querySelectorAll('#modal .options button')].filter(b => b.offsetParent);
        out.btn = bs.map(b => Math.round(b.getBoundingClientRect().bottom));
        out.more = !!document.querySelector('#modal details.more420') && !!document.getElementById('info414');
        __close();
        s.chg351 = { t: s.clock.ticks, y: s.year, m: s.clock.month, cc: s.country, cash: { d: 1530237, other: [] }, mood: { d: 0 }, health: { d: 0 } };
        out.chip = chipText351();
        return out;
      });
      if (r.error) check(false, '16. ошибка раздела', r.error);
      check(r.more && r.btn.length >= 2 && r.btn.slice(0, 2).every(b => b < 844), '16. «Сообщить о проблеме»: главные кнопки на первом экране 390×844', r);
      check(/млн/.test(r.chip || ''), '17. кнопка у часов на узком экране — короткая сумма', r.chip);
      check(!errors.length, '16. без ошибок страницы', errors);
    }
    // ---------- 7. Перевод 410 при продолжении; 13. подарок ребёнку на службе ----------
    {
      const { pg, errors } = await page(browser, { country: 'ph', seed: 4206 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __setup(); const { M } = __people(); const out = {};
        const O = { people: [{ id: M.id, alive: true, country: 'ph', privateCash: 100 }], ofw410: { c: { [M.id]: { id: M.id, o: 'ae', hold: 10, holdT: 5 } } } };
        try { transformLife274({}, O, null, 'x'); } catch (e) {}
        out.cash = O.people[0].privateCash; out.hold = O.ofw410.c[M.id].hold; out.k = fxRate86('ae', 'ph');
        const w0 = withKid416; let used = 0; withKid416 = fn => { used++; return fn(null); };
        try { giftMenu401({ m: 'kid', key: 'none' }); } catch (e) {} finally { withKid416 = w0; }
        out.kid = used;
        return out;
      });
      if (r.error) check(false, '7. ошибка раздела', r.error);
      check(Math.abs(r.cash - (100 + 10 * r.k)) < .01 && r.hold === 0, '7. продолжение 274: отложенный перевод 410 — назад в кошелёк отправителя', r);
      check(r.kid === 1, '13. «Что подарить» своему ребёнку — по правилу «не дома» 416', r);
      check(!errors.length, '7. без ошибок страницы', errors);
    }
  } finally { await browser.close(); }
  // ---------- 7. Откат: блок 410 в fixes27590-q.js (без браузера) ----------
  {
    const vm = require('vm');
    const P = { id: 'm1', alive: true, country: 'ph', privateCash: 50 };
    const win = { s: { people: [P], ofw410: { c: { m1: { id: 'm1', o: 'ae', hold: 4 } } } }, fxRate86: (a, b) => (a === 'ae' && b === 'ph' ? 15 : 1) };
    win.window = win;
    vm.createContext(win);
    try { vm.runInContext(fs.readFileSync(path.join(ROOT, 'fixes27590-q.js'), 'utf8'), win); } catch (e) {}
    check(Math.abs(P.privateCash - 110) < .01 && win.s.ofw410.c.m1.hold === 0, '7. откат до 410: отложенный перевод — назад в кошелёк, без ofw410Cfg', P.privateCash);
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
