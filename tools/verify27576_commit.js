// Проверки сборки 275.76 «Обязательства: что держит и как выйти» (fixes27576-data.js, fixes27576.js).
//   node tools/verify27576_commit.js            — с индексом цен 294
//   INF=off node tools/verify27576_commit.js    — без индекса
//   BASE=1 — index.html без fixes27576*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit; таблица сроков на 25 стран; без Math.random.
//  1. Панель «Обязательства»: работа, жильё, дела в расписании; часы — из недели 276, деньги — из строк «Финансов»;
//     карточка обязательства (что даёт, сколько стоит, что потеряется) ведёт в прежнее окно выхода; входы — «Нагрузка»,
//     «Расписание и нагрузка», «Найти действие», прежняя вкладка «Планы». Окна и отрисовка не пишут, случайных чисел нет.
//  2. «Отменить» в расписании: подтверждение с «Освободится / Вернётся / Потеряется / Кого заденет»; сумма возврата
//     предоплаты = то, что вернётся; заявка в вуз — «Снова подать» с датой и в записи; встреча каталога — близость −2;
//     «Не отменять» ничего не меняет.
//  3. «Съехать / расторгнуть аренду»: срок уведомления страны, выезд к родителям (прежний залог — сразу) и «пока без жилья»
//     (залог по договору 43 — через 2 мес.); прогноз на полгода = факт (конец аренды, переезд, залог); отзыв уведомления;
//     уведомление снимается, если договор сменили иначе.
//  4. Отмена учёбы: карточка с числами — пройдено, платёж учебного кредита = тот, что поставит activateLoans16, право на
//     учёбу, «Поступить снова».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27576(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27576, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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
    window.__modal = () => { if (!document.getElementById('tt27576')) { const st = document.createElement('style'); st.id = 'tt27576'; st.textContent = '#modal, #modal * { text-transform: none !important; }'; document.head.append(st); } return document.querySelector('#modal')?.innerText || ''; }; /* Сверка №27: «Масло» пишет подписи заглавными через text-transform — читаем текст как он есть */
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27576*.js' : 'код: fixes27576*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27576-data.js'), j = order.indexOf('fixes27576.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes2739.js') && d > order.indexOf('fixes27574.js') && d > order.indexOf('fixes27573.js') && j === d + 1 && (k === j + 1 || require('./order_check').tail(order, j, k) /* 275.89: общая проверка порядка (275.75) */) && order.indexOf('storage304.js') > k, '0. fixes27576-data.js и fixes27576.js — последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27576.js') && off.includes('fixes27576-data.js') && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      check(BASE || /life-offline-(317\.(2[3-9]|[3-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.23 или новее)');
      check(BASE || /'fixes27576-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes27576-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27576.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27576/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.76/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27576_commit/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      let table = null;
      try { const data = fs.readFileSync(path.join(ROOT, 'fixes27576-data.js'), 'utf8'); table = new Function(data + ';return leaseNotice27576;')(); } catch (e) { table = null; }
      const cc = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(BASE || table && cc.every(c => Array.isArray(table[c]) && [1, 2, 3].includes(table[c][0]) && /^[ВСН]$/.test(table[c][1])), '0. срок уведомления — на все 25 стран, 1–3 мес., с уверенностью', table && cc.filter(c => !table[c]));
    }

    // ---------- 1. Панель «Обязательства» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 }); s.cash = c().cost * 5;
        languageTask16('en', 'course');
        const fr = __person('Друг', 60, 30, 'm'); assign('visit', fr.id);
        __close(); render();
        out.has = typeof commitMenu27576 === 'function';
        if (!out.has) return out;
        const snap0 = SNAP(), stop = __rand();
        const items = items27576(); commitMenu27576();
        out.title = document.querySelector('#modal h2')?.textContent || '';
        out.labels = __labels();
        out.text = __modal();
        commitItem27576('work'); out.work = { text: __modal(), labels: __labels() };
        commitItem27576('rent'); out.rent = { text: __modal(), labels: __labels() };
        out.pure = SNAP() === snap0; out.rand = stop();
        const L = week276(), M = at27514(1, lines27514), w = items.find(i => i.key === 'work');
        out.hours = { item: w?.hours, week: L.lines.filter(l => ['work', 'duties'].includes(l.key)).reduce((n, l) => n + l.hours, 0) };
        out.money = { item: w?.inc, lines: M.inc.find(l => l.id === 'own')?.v };
        out.keys = items.map(i => i.key);
        // выход из работы — прежнее окно «Уволиться?»
        __close(); commitItem27576('work'); out.quitClicked = __click(/^Уволиться$/); out.quit = __modal().slice(0, 300); out.stillJob = !!s.job;
        // входы
        __close(); loadMenu29(); out.load = __labels(); out.loadGo = __click(/^Обязательства$/); out.loadTitle = document.querySelector('#modal h2')?.textContent || '';
        __close(); out.panel = /commitMenu27576\(\)/.test(schedulePanel59());
        out.find = actionCatalog24().filter(a => /27576/.test(a.id)).map(a => a.id + ':' + a.label + ':' + (a.reason || ''));
        __close(); const tab0 = tab; { const b = document.createElement('button'); b.setAttribute('onclick', "setTab('plans')"); document.body.append(b); b.click(); b.remove(); } out.plans = { title: document.querySelector('#modal h2')?.textContent || '', tab: tab, tab0 };
        /* 275.76.1: вызов не по нажатию (отрисовка, код) — окна нет, s не меняется */ __close(); const p0 = JSON.stringify(s); setTab('plans'); out.plansQuiet = { open: $('#modal').open, pure: JSON.stringify(s) === p0 }; setTab(tab0);
        __close();
        return out;
      });
      if (r.error || !r.has) check(false, '1. панель «Обязательства»', r);
      else {
        check(r.title === 'Обязательства' && r.labels.some(l => /^Работа · /.test(l)) && r.labels.some(l => /^Аренда/.test(l)) && r.labels.filter(l => /^В расписании · /.test(l)).length >= 2, '1. панель: работа, аренда, дела в расписании', r.labels);
        check(Math.abs(r.hours.item - r.hours.week) < 1e-6 && r.hours.item > 0 && Math.abs(r.money.item - r.money.lines) < 1e-6 && r.money.item > 0, '1. часы — из недели 276, деньги — из строк «Финансов»', { h: r.hours, m: r.money });
        check(/Что даёт/.test(r.work.text) && /Потеряется/.test(r.work.text) && /зарплата/.test(r.work.text) && r.work.labels[0] === 'Уволиться', '1. карточка работы: что даёт, что потеряется, выход — «Уволиться»', r.work);
        check(/Срок уведомления/.test(r.rent.text) && /Залог/.test(r.rent.text) && r.rent.labels.includes('Съехать / расторгнуть аренду'), '1. карточка аренды: срок уведомления, залог, «Съехать / расторгнуть аренду»', r.rent);
        check(r.pure && r.rand === 0, '1. панель и карточки ничего не пишут и не тратят случайные числа', { pure: r.pure, rand: r.rand });
        check(r.quitClicked && /Уволиться\?/.test(r.quit) && r.stillJob, '1. «Уволиться» открывает прежнее окно «Что изменится» — работа на месте', r.quit);
        check(r.load.includes('Обязательства') && r.loadGo && r.loadTitle === 'Обязательства', '1. «Нагрузка» → «Обязательства»', r.load);
        check(r.panel && r.find.some(x => /^commit27576:/.test(x)) && r.find.some(x => /^lease27576:Съехать/.test(x)), '1. «Расписание и нагрузка» и «Найти действие»', r.find);
        check(r.plans.title === 'Обязательства' && r.plans.tab === r.plans.tab0, '1. прежняя вкладка «Планы» открывает «Обязательства», вкладка не меняется', r.plans);
        check(r.plansQuiet && !r.plansQuiet.open && r.plansQuiet.pure, '1. setTab(\'plans\') не по нажатию — без окна и без записи в s (choiceActive)', r.plansQuiet);
      }
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. «Отменить» в расписании ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 30 }); s.cash = c().cost * 5;
        if (typeof cancelAsk27576 !== 'function') return { none: true };
        // a. предоплаченный курс: сумма на кнопке = возврат
        const c0 = s.cash; languageTask16('en', 'course'); const t = s.clock.tasks.find(t => t.kind === 'pathLanguage'); const paid = c0 - s.cash;
        const html = taskList05();
        out.list = { ask: html.includes("cancelAsk27576('" + t.id + "'"), old: html.includes("cancelAsk27573('" + t.id + "')") };
        show('Окно · кто-то', '', []); closeModal();
        const b0 = SNAP(), st = __rand(); cancelAsk27576(t.id); out.pure = SNAP() === b0; out.rand = st();
        out.a = { labels: __labels(), text: __modal(), want: 'Отменить · вернут ' + money(paid) };
        __click(/^Не отменять$/); out.kept = s.clock.tasks.includes(t);
        cancelAsk27576(t.id); __click(/^Отменить · вернут /); out.back = s.cash - c0; out.gone = !s.clock.tasks.includes(t);
        // b. визит к другу: кого заденет
        const fr = __person('Друг', 60, 30, 'm'); assign('visit', fr.id); const tv = s.clock.tasks.find(t => t.kind === 'visit');
        __close(); cancelAsk27576(tv.id); out.b = { labels: __labels(), text: __modal() }; __click(/^Отменить$/); out.bGone = !s.clock.tasks.includes(tv);
        // c. заявка в вуз: снова подать — с даты; в записи — тоже
        const x = path16(), p = programs16.find(p => p.country === s.country && p.level === 'bachelor');
        x.applications.push({ id: 'app27576', program: p.id, status: 'submitted', probability: .5, roll: .9 }); x.retry[p.id] = s.clock.ticks + 12;
        const ta = task16('pathAdmission', 'Заявка · ' + p.id, 3, { application: 'app27576' }, 0);
        __close(); cancelAsk27576(ta.id); out.c = { text: __modal(), want: sinceMonth273(s.clock.ticks + 12) };
        __click(/^Отменить$/); out.cApp = x.applications.find(a => a.id === 'app27576').status; out.cLog = s.log.slice(0, 3).map(e => e.text).find(t => /Снова подать/.test(t)) || '';
        // d. встреча каталога с другом: близость −2
        const P = __person('Друг', 60, 31, 'f');
        const q = { id: 'catalog245-t27576', event: 'E0098', status: 'scheduled', tick: s.clock.ticks, due: s.clock.ticks + 2, hours: 3, person: P.id, country: s.country, city: residenceCity() };
        catalogState245().events.push(q);
        const h2 = taskList05(); out.d = { list: /cancelAsk27576\('catalog245-t27576'/.test(h2) && /cancelCatalog27570\(/.test(h2) };
        __close(); cancelAsk27576(q.id); out.d.text = __modal(); const bond = P.bond; __click(/^Отменить$/); out.d.status = q.status; out.d.bond = P.bond - bond;
        __close();
        return out;
      });
      if (r.error || r.none) check(false, '2. подтверждение отмены', r);
      else {
        check(r.list.ask && r.list.old, '2. «Отменить» в расписании открывает подтверждение (прежний вызов — что сделать по «Да»)', r.list);
        check(r.pure && r.rand === 0, '2. подтверждение ничего не пишет и не тратит случайные числа', r);
        check(r.a.labels[0] === r.a.want && r.a.labels.includes('Не отменять') && /Освободится/.test(r.a.text) && /Вернётся/.test(r.a.text) && /Потеряется/.test(r.a.text), '2. предоплата: «Отменить · вернут N» — сумма на кнопке = оплата, строки последствий', r.a);
        check(r.kept && Math.abs(r.back) < 1e-6 && r.gone, '2. «Не отменять» ничего не меняет; отмена вернула ровно оплату', r);
        check(/Кого заденет/.test(r.b.text) && r.b.labels[0] === 'Отменить' && r.bGone, '2. визит: «Кого заденет» — человек, отмена после подтверждения', r.b);
        check(new RegExp('Снова подать[\\s\\S]*' + r.c.want).test(r.c.text) && r.cApp === 'cancelled' && new RegExp(r.c.want).test(r.cLog), '2. отзыв заявки: срок повтора назван в окне и в записи', r.c);
        check(r.d.list && /близость −2/.test(r.d.text) && (r.d.text.match(/близость −2/g) || []).length === 1 && /Вернётся\s*денег при записи не брали/.test(r.d.text) && r.d.status === 'cancelled' && r.d.bond === -2, '2. встреча каталога: «близость −2» один раз — в «Кого заденет», «Вернётся» — без неё; при отмене −2', r.d);
      }
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Аренда: уведомление, выезд, прогноз = факт ----------
    const leaseCase = async (name, country, prep) => {
      const { pg, ctx, errors } = await page(browser, { country });
      const r = await ev(pg, prep);
      if (r && !r.error && !r.none) {
        const r2 = await ev(pg, () => {
          const F = forecast27514(6), out = { F: F.map(f => ({ cash: f.cash, notes: f.notes, tick: f.tick, label: dateLabel86(f.tick) })), fact: [], logs: [] };
          const rand = Math.random; Math.random = __calm(rand);
          try { for (let k = 0; k < 6; k++) { const n = s.log.length; __month(); out.fact.push(s.cash); out.logs.push(s.log.slice(0, s.log.length - n).map(e => e.title + ': ' + e.text)); if (k === 1) out.after = { mode: s.housing.mode, occ: s.housing.occupant, notice: !!s.lease27576 }; } } finally { Math.random = rand; }
          out.claims = (typeof finance43 === 'function' ? finance43().deposits : []).map(c => ({ due: c.due, status: c.status, amount: c.amount }));
          return out;
        });
        Object.assign(r, r2);
      }
      check(!errors.length, name + ': без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
      return r;
    };
    {
      // a. Испания: месяц уведомления, к маме, прежний залог — сразу
      const r = await leaseCase('3a. Испания, к родителям', 'es', () => {
        const out = {};
        __adult({ age: 30 }); s.cash = c().cost * 4;
        if (typeof leaseExitMenu27576 !== 'function') return { none: true };
        const mom = __person('Мать', 60, 58, 'f'); mom.privateCash = c().cost * 20; mom.inner.trust = 70;
        if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        __close(); render(); homeCost();
        const b0 = SNAP(), st = __rand(); leaseExitMenu27576(); { const b1 = SNAP(); out.pure = b1 === b0; out.diff = __diff(b0, b1); } out.rand = st();
        out.text = __modal(); out.labels = __labels(); out.mom = mom.name;
        out.clicked = __click(new RegExp('^Предупредить хозяина · к родителям · ' + mom.name + '$'));
        out.n = s.lease27576 ? { at: s.lease27576.at - s.clock.ticks, n: s.lease27576.n, to: s.lease27576.to } : null;
        out.dep = s.housing.deposit * fxRate86(s.housing.depositCountry || s.country); out.legacy = !s.housing.deposit43;
        out.rentNote = (at27514(1, lines27514).out.find(l => l.id === 'rent') || {}).note || '';
        out.log = s.log[0]?.title + ': ' + s.log[0]?.text;
        __close(); return out;
      });
      if (!r || r.error || r.none) check(false, '3a. Испания', r);
      else {
        check(r.pure && r.rand === 0 && /Срок уведомления[\s\S]*1 мес\./.test(r.text) && /Выезд/.test(r.text) && r.labels.includes('Предупредить хозяина · пока без жилья'), '3a. окно: срок уведомления 1 мес. (Испания), выезд, варианты; окно ничего не пишет', { pure: r.pure, diff: r.diff, rand: r.rand, labels: r.labels });
        check(r.clicked && r.n && r.n.at === 2 && r.n.to === 'parents' && /Уведомление о выезде/.test(r.log) && /до конца/.test(r.rentNote), '3a. уведомление подано: аренда ещё месяц, выезд в начале второго; запись и строка «Аренда»', { n: r.n, log: r.log, note: r.rentNote });
        const diffs = (r.F || []).map((f, i) => Math.round(f.cash - r.fact[i]));
        check(diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '3a. прогноз на полгода = факт (конец аренды, переезд, залог) — разница ' + diffs.join(', '), (r.F || []).map((f, i) => f.label + ' прогноз ' + Math.round(f.cash) + ' факт ' + Math.round(r.fact[i]) + ' · ' + f.notes.join('; ')));
        check((r.F || [])[1]?.notes.some(n => /аренда закончится/.test(n)) && r.F[1].notes.some(n => /переезд к родителям/.test(n)) && (!r.legacy || r.F[1].notes.some(n => /вернут залог/.test(n))), '3a. прогноз называет месяц выезда: аренда закончится, переезд, залог', r.F && r.F[1]);
        check(r.after?.mode === 'parents' && !r.after.notice && (r.logs || [])[1]?.some(t => /^Аренда закончилась: /.test(t) && t.includes(r.mom)), '3a. в начале второго месяца — у родителей, запись «Аренда закончилась»', { after: r.after, logs: r.logs && r.logs[1] });
      }
    }
    {
      // b. Германия: три месяца уведомления, без жилья, залог по договору 43 — через 2 мес.
      const r = await leaseCase('3b. Германия, без жилья', 'de', () => {
        const out = {};
        __adult({ age: 30 }); s.cash = c().cost * 4;
        if (typeof leaseExitMenu27576 !== 'function') return { none: true };
        s.housing.deposit43 = { id: 'deposit43-t76', months: 2, delay: 2 };
        if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        __close(); leaseExitMenu27576(); out.text = __modal();
        out.clicked = __click(/^Предупредить хозяина · пока без жилья$/);
        out.n = s.lease27576 ? { at: s.lease27576.at - s.clock.ticks, n: s.lease27576.n, to: s.lease27576.to } : null;
        out.dep = s.housing.deposit;
        __close(); return out;
      });
      if (!r || r.error || r.none) check(false, '3b. Германия', r);
      else {
        check(r.clicked && r.n && r.n.n === 3 && r.n.at === 4 && /Срок уведомления[\s\S]*3 мес\./.test(r.text), '3b. Германия: три месяца уведомления', { n: r.n, text: r.text.slice(0, 300) });
        const diffs = (r.F || []).map((f, i) => Math.round(f.cash - r.fact[i]));
        check(diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '3b. прогноз на полгода = факт (без жилья, залог через 2 мес.) — разница ' + diffs.join(', '), (r.F || []).map((f, i) => f.label + ' прогноз ' + Math.round(f.cash) + ' факт ' + Math.round(r.fact[i]) + ' · ' + f.notes.join('; ')));
        check((r.F || [])[3]?.notes.some(n => /аренда закончится/.test(n)) && r.F[5].notes.some(n => /вернут залог/.test(n)) && (r.claims || []).some(c => c.status === 'settled'), '3b. месяц выезда и возврат залога через 2 мес. — в прогнозе и в деле', { F3: r.F && r.F[3], F5: r.F && r.F[5], claims: r.claims });
        check((r.logs || [])[3]?.some(t => /^Аренда закончилась: /.test(t)), '3b. запись «Аренда закончилась» в месяц выезда', r.logs && r.logs[3]);
      }
    }
    {
      // c. отзыв уведомления; уведомление снимается, если переехали другим путём
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 }); s.cash = c().cost * 6;
        if (typeof leaseExitMenu27576 !== 'function') return { none: true };
        leaseExitMenu27576(); __click(/^Предупредить хозяина · пока без жилья$/); out.had = !!s.lease27576;
        __close(); leaseExitMenu27576(); out.labels = __labels(); __click(/^Отозвать уведомление$/); out.cancelled = !s.lease27576; out.log = s.log[0]?.title;
        leaseExitMenu27576(); __click(/^Предупредить хозяина · пока без жилья$/);
        // жилец сменился (въехал друг) — договор тот же, уведомление в силе
        s.housing.occupant = __person('Друг', 60, 30, 'm').id;
        out.keepOcc = !!active27576();
        // договор действительно другой (другой город) — уведомление снимается с записью
        const other = cities[s.country].find(c => c !== s.housing.city); s.housing.city = other;
        out.sigActive = !!active27576();
        const n0 = s.log.length; __month(); out.dropped = !s.lease27576; out.mode = s.housing.mode;
        out.dropLog = s.log.slice(0, s.log.length - n0).map(e => e.title + ': ' + e.text).find(t => /^Уведомление о выезде снято/.test(t)) || '';
        __close(); return out;
      });
      if (r.error || r.none) check(false, '3c. отзыв', r);
      else {
        check(r.had && r.labels.includes('Отозвать уведомление') && r.cancelled && r.log === 'Выезд отменён', '3c. «Отозвать уведомление» — договор продолжается, запись', r);
        check(r.keepOcc, '3c. сменился жилец (въехал, съехал, умер) — уведомление в силе', r);
        check(!r.sigActive && r.dropped && r.mode === 'rent' && /договор найма сменился|больше не снимаете/.test(r.dropLog), '3c. договор сменили другим путём — уведомление снято с записью', r);
      }
      check(!errors.length, '3c. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    {
      // d. проверка 275.76: родитель уехал в другой город — «пока без жилья» с причиной; дети при «пока без жилья» — предупреждение;
      //    устаревшее уведомление (откат) не исполняется; monthlyBudget за месяц до выезда — как было целиком; развилка 306 — игрока.
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32 }); s.cash = c().cost * 5;
        if (typeof leaseExitMenu27576 !== 'function') return { none: true };
        const mom = __person('Мать', 60, 60, 'f'); mom.inner.trust = 70; mom.privateCash = c().cost * 20;
        const kid = __kid(8, 'f');
        __close(); render();
        leaseExitMenu27576(); out.kidsText = __modal(); __click(new RegExp('^Предупредить хозяина · к родителям · ' + mom.name + '$'));
        // monthlyBudget за месяц до выезда — целиком «как было»
        const keep = s.lease27576; const mbWith = JSON.stringify(monthlyBudget()); delete s.lease27576; const mbWithout = JSON.stringify(monthlyBudget()); s.lease27576 = keep;
        out.mbSame = mbWith === mbWithout;
        // мама переехала в другой город до выезда
        const other = cities[s.country].find(c => c !== residenceCity()); mom.city18 = other; delete mom.home59;
        out.fc = forecast27514(3).map(f => f.notes.join('; '));
        const city0 = residenceCity(), n0 = s.log.length;
        __month(); __month();
        out.city = residenceCity() === city0; out.mode = s.housing.mode;
        out.end = s.log.slice(0, s.log.length - n0).map(e => e.title + ': ' + e.text).find(t => /^Аренда закончилась/.test(t)) || '';
        out.forks = (s.forks306?.list || []).filter(x => /^(back|leave|moveCity|move)$/.test(x.kind)).map(x => x.kind + ':' + x.by);
        return out;
      });
      if (r.error || r.none) check(false, '3d. проверка', r);
      else {
        check(/Кого заденет[\s\S]*«пока без жилья» — останутся без своего адреса/.test(r.kidsText), '3d. дети: «пока без жилья» — честно в «Кого заденет»', r.kidsText.slice(0, 600));
        check(r.mbSame, '3d. monthlyBudget за месяц до выезда — целиком как было (без и с уведомлением одинаково)');
        check(r.city && r.mode === 'unstable42' && new RegExp('живёт не в вашем городе').test(r.end) && /Дети — с вами/.test(r.end) && r.fc.some(x => /без своего жилья \(.*живёт не в вашем городе\)/.test(x)), '3d. мама уехала в другой город — «пока без жилья» с причиной, в прогнозе тоже, за ней не едем', r);
      }
      check(!errors.length, '3d. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      // e. развилка 306 при выезде к родителям — решение игрока; устаревшее уведомление не исполняется
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32 }); s.cash = c().cost * 5;
        if (typeof leaseExitMenu27576 !== 'function') return { none: true };
        const mom = __person('Мать', 60, 60, 'f'); mom.inner.trust = 70; mom.privateCash = c().cost * 20;
        __close(); render();
        leaseExitMenu27576(); __click(new RegExp('^Предупредить хозяина · к родителям · ' + mom.name + '$')); __close();
        __month(); __month();
        out.mode = s.housing.mode;
        out.forks = (s.forks306?.list || []).filter(x => x.kind === 'back').map(x => x.kind + ':' + x.by);
        // устаревшее: снова съехать в аренду и подать уведомление «задним числом» (срок прошёл 3 мес. назад)
        moveHome('rent', residenceCity(), 'center'); __close();
        s.lease27576 = { sig: leaseSig27576(), t0: s.clock.ticks - 6, at: s.clock.ticks - 3, to: 'none', pid: null, n: 1, cc: s.country };
        out.staleActive = !!active27576();
        const n0 = s.log.length; __month();
        out.staleMode = s.housing.mode; out.staleGone = !s.lease27576;
        out.staleLog = s.log.slice(0, s.log.length - n0).map(e => e.title).find(t => /^Уведомление устарело/.test(t)) || '';
        return out;
      });
      if (r.error || r.none) check(false, '3e. проверка', r);
      else {
        check(r.mode === 'parents' && r.forks.includes('back:player'), '3e. выезд к родителям по уведомлению — развилка 306 «back» игрока', r);
        check(!r.staleActive && r.staleGone && r.staleMode === 'rent' && r.staleLog, '3e. устаревшее уведомление (больше 2 мес.) не исполняется — запись «Уведомление устарело»', r);
      }
      check(!errors.length, '3e. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Отмена учёбы: числа ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 24 }); s.cash = c().cost * 4;
        const x = path16(), p = programs16.find(p => p.country === s.country && p.level === 'bachelor');
        x.applications.push({ id: 'app76', program: p.id, status: 'enrolled', probability: 1, roll: 0 });
        x.study = { id: 'study76', program: p.id, application: 'app76', progress: 5, status: 'active', payer: 'self', grades: 60, badTerms: 0 };
        x.retry[p.id] = s.clock.ticks + 7;
        s.debts.push({ id: 'loan76', type: 'bank', student: true, pathStudy: true, studyId: 'study76', country: s.country, balance: 6000, principal: 6000, rate: 0, payment: 0, term: 60, paid: 0, missed: 0, started: s.clock.ticks - 5 });
        __close();
        const b0 = SNAP(); studyExitMenu16(); out.pure = SNAP() === b0;
        out.text = __modal(); out.labels = __labels(); out.months = p.months;
        out.again = sinceMonth273(s.clock.ticks + 7);
        __click(/^Прекратить учёбу$/);
        const d = s.debts.find(d => d.id === 'loan76'); out.pay = money(d.payment * debtRatio(d)); out.ended = !path16().study;
        __close(); return out;
      });
      if (r.error) check(false, '4. отмена учёбы', r);
      else {
        check(r.pure && /Прекратить учёбу\?/.test(r.text) && new RegExp('Пройдено[\\s\\S]*5 из ' + r.months).test(r.text) && /Поступить снова[\s\S]*/.test(r.text) && r.text.includes(r.again), '4. карточка: пройдено, «Поступить снова» с датой; окно ничего не пишет', r.text.slice(0, 600));
        check(r.ended && new RegExp('Учебный кредит[\\s\\S]*' + r.pay.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/мес\\.').test(r.text), '4. платёж учебного кредита в окне = тот, что поставил activateLoans16 (' + r.pay + ')', r.text.slice(0, 600));
        check(r.labels.includes('Прекратить учёбу') && r.labels.includes('Начать перевод') && r.labels.includes('Остаться'), '4. подписи прежние', r.labels);
      }
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Отрисовка не пишет при поданном уведомлении ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr' });
      const r = await ev(pg, () => {
        __adult({ age: 30 }); s.cash = c().cost * 6;
        if (typeof leaseExitMenu27576 !== 'function') return { none: true };
        leaseExitMenu27576(); __click(/^Предупредить хозяина · пока без жилья$/); __close();
        render(); try { financeMenu(); } catch (e) {} __close(); try { housingMenu(); } catch (e) {} __close(); forecast27514(6); monthlyBudget(); /* ленивые заготовки прежних окон (finance32 и т. п.) — до снимка */
        const b0 = SNAP(), st = __rand(); render(); try { financeMenu(); } catch (e) {} __close(); try { housingMenu(); } catch (e) {} const h = __modal(); __close(); forecast27514(6); monthlyBudget(); render();
        const b1 = SNAP(); return { diff: __diff(b0, b1), pure: b1 === b0, rand: st(), housing: h.slice(0, 500), n: s.lease27576 && s.lease27576.n };
      });
      if (r.error || r.none) check(false, '5. отрисовка', r);
      else {
        check(r.pure && r.rand === 0, '5. отрисовка, «Финансы», «Жильё и дорога», прогноз и бюджет не пишут и не тратят случайные числа', r);
        check(r.n === 3 && /Выезд/.test(r.housing) && /Съехать \/ расторгнуть аренду/.test(r.housing), '5. «Жильё и дорога»: срок выезда строкой и кнопка (Франция — 3 мес.)', r.housing);
      }
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
