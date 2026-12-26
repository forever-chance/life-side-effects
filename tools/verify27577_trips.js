// Проверки сборки 275.77 «Командировки и поездки: кто платит» (fixes27577-data.js, fixes27577.js).
//   node tools/verify27577_trips.js            — с индексом цен 294
//   INF=off node tools/verify27577_trips.js    — без индекса
//   BASE=1 — index.html без fixes27577*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit; таблица профессий; без Math.random.
//  1. Командировка: у репетитора и продавца её нет, у разработчика и техника — есть (вид по профессии, у техника — «Выезд
//     на объект»); карточка — зачем, сколько, кто платит, из своего кармана, что даст, кто дома; окно ничего не пишет;
//     возвращение ставит ровно те числа, что на карточке.
//  2. Дети и поездка: дети младше 12 с партнёром дома — без просьбы; без партнёра — «договоритесь о присмотре»; няня на
//     время поездки — цена на кнопке = строка «Финансов» на месяц отъезда = списание; возвращение — дописка «Дома: …».
//  3. Уход за родными: не держит поездку; языковая программа — уход не встаёт на паузу навсегда, помощник за ваш счёт —
//     строка = списание; после возвращения уход снова ваш.
//  4. Языковая программа: родитель-одиночка без присмотра — серая с причиной; няня — каждый месяц программы, строка =
//     списание; без присмотра к отъезду — отмена; клубы после возвращения идут снова (и в старом сохранении).
//  5. Кто платит в поездке с другими: «Поровну · по N», «Попросить оплатить · Имя»; ответ не меняется от нажатий; доли =
//     то, что спишет travelPay53; отказ — серая с причиной.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27577(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27577, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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
  /* 454: §7 «клубы старого сохранения» мигал — таймеры и часы до «Родиться» зависели от нагрузки; det27567 с зерном страницы */
  await require('./det27567.js').install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text().slice(0, 400)); });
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
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 5, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      if (o.prof) { s.job.professionId = o.prof; s.job.title = profession16(o.prof)?.title || s.job.title; }
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 60; co.finance = 70; co.manager = 60; co.size = 'medium'; co.budget = 1e9;
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__partner = () => { const P = __person('Партнер', 75, s.age, 'm'); P.cohabit = true; P.privateCash = c().cost * 4; if (P.inner) { P.inner.trust = 75; P.inner.strain = 5; } return P; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__ledger = key => (s.family17?.ledger || []).filter(e => String(e.key || '').includes(key));
    window.__lineV = (id) => { const L = at27514(1, lines27514); return [...(L.out || [])].filter(l => String(l.id).startsWith(id)).reduce((n, l) => n + l.v, 0); };
    window.__elder = (hours = 2) => { const m = __person('Мать', 65, 78, 'f'); m.bio27 = m.bio27 || { parents: [] }; if (!Array.isArray(m.bio27.parents)) m.bio27.parents = []; m.bio27.health = 40; updateAging58(m); m.aging58.need = hours; m.aging58.care = { mode: 'self', helper: null, hours, fee: elderCareFee58(m), country: m.country, city: m.city18 || residenceCity(), status: 'active', until: s.clock.ticks + 6, lastPaid: -1 }; return m; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27577*.js' : 'код: fixes27577*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27577-data.js'), j = order.indexOf('fixes27577.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27576.js') && d > order.indexOf('fixes27310.js') && j === d + 1 && (k === j + 1 || require('./order_check').tail(order, j, k) /* 275.89: общая проверка порядка (275.75) */) && order.indexOf('storage304.js') > k, '0. fixes27577-data.js и fixes27577.js — последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27577.js') && off.includes('fixes27577-data.js') && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      check(BASE || /life-offline-(317\.(2[7-9]|[3-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.27 или новее)');
      check(BASE || /'fixes27577-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes27577-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27577.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27577/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.77/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27577_trips/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      let T = null;
      try { T = new Function(fs.readFileSync(path.join(ROOT, 'fixes27577-data.js'), 'utf8') + ';return {busProfs27577,busKinds27577,busFields27577};')(); } catch (e) { T = null; }
      check(BASE || T && Object.values(T.busProfs27577).every(v => v === 0 || T.busKinds27577[v]) && Object.values(T.busFields27577).every(v => T.busKinds27577[v]) && T.busProfs27577.tutor === 0 && T.busProfs27577.retail === 0, '0. таблица профессий: виды есть, у репетитора и продавца командировок нет');
    }

    // ---------- 1. Командировка ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32, prof: 'tutor' });
        out.tutor = businessEligible54();
        s.job.professionId = 'retail'; out.retail = businessEligible54();
        s.job.professionId = 'technician'; out.tech = businessEligible54();
        const z = events54(); z.lastBusiness = -100; z.business = []; __room();
        const R = Math.random; let q = null; for (let i = 0; i < 60 && !q; i++) { Math.random = () => .5; q = offerBusiness54(); }
        Math.random = R;
        out.techQ = q ? { kind: q.kind27577, purpose: q.purpose, log: s.log[0]?.text } : null;
        s.job.professionId = 'developer'; s.job.title = 'Разработчик ПО';
        z.business = []; z.lastBusiness = -100;
        Math.random = () => .5; q = offerBusiness54(); Math.random = R;
        if (!q) return out;
        out.q = { kind: q.kind27577, days: q.days };
        __close(); render(); B27577.businessOfferMenu54(q.id); __close(); render(); /* ленивые заготовки прежнего окна (romance18) — до снимка */
        const snap0 = SNAP(), stop = __rand();
        businessOfferMenu54(q.id);
        out.text = __modal(); out.labels = __labels(); out.kind = document.querySelector('#modal .more273')?.dataset.kind || '';
        __close();
        out.pure = SNAP() === snap0; out.rand = stop(); out.diff = out.pure ? [] : __diff(snap0, SNAP());
        out.gain = typeof busGain27577 === 'function' ? busGain27577(q) : null;
        respondBusiness54(q.id, true);
        const t = travel52().trips.find(t => t.id === q.trip);
        const co = company18(); const p0 = co.performance, m0 = co.manager;
        t.status = 'away'; t.departed = s.clock.ticks; travel52().lastEnd = s.clock.ticks - 1;
        const head = s.log[0];
        travelEndMonth52();
        out.end = { status: t.status, dp: co.performance - p0, dm: co.manager - m0, log: s.log[0] !== head ? s.log[0].text : '' };
        return out;
      });
      if (r.error) check(false, '1. командировка', r);
      else {
        check(r.tutor === false && r.retail === false && r.tech === true, '1. у репетитора и продавца командировок нет, у техника — есть', r);
        check(!!r.techQ && r.techQ.kind === 'site' && r.techQ.purpose === 'Выезд на объект', '1. у техника — «Выезд на объект» (раньше цель была undefined)', r.techQ);
        check(r.kind === 'business27577' && /Зачем/i.test(r.text) && /Платит работодатель/i.test(r.text) && /Из своего кармана/i.test(r.text) /* 454: прописные «Масла» */ && new RegExp('результаты \\+' + r.gain?.perf).test(r.text), '1. карточка: зачем, кто платит, из своего кармана, что даст', r.text.slice(0, 700));
        check(r.labels.includes('Согласиться') && r.labels.includes('Отказаться без штрафа'), '1. подписи прежние', r.labels);
        check(r.pure && r.rand === 0, '1. окно ничего не пишет и не тратит случайные числа', r.diff);
        check(r.end && r.end.status === 'completed' && r.end.dp === r.gain.perf && r.end.dm === r.gain.mgr && /Результаты \+/.test(r.end.log), '1. возвращение ставит те же числа, что на карточке', r.end);
      }
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Дети и поездка ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, prof: 'developer', cashK: 8 });
        const kid = __kid(5, 'f');
        const z = events54(); z.lastBusiness = -100; z.business = [];
        const R = Math.random; Math.random = () => .5; let q = offerBusiness54(); Math.random = R;
        if (!q) return { noq: true };
        businessOfferMenu54(q.id); out.alone = __modal(); __close();
        const P = __partner();
        businessOfferMenu54(q.id); out.withP = __modal(); __close();
        P.cohabit = false; P.alive = false; if (s.housing?.occupant === P.id) s.housing.occupant = null;
        // Поездка с няней (family270): цена при отъезде — строкой «Финансов» на месяц отъезда.
        const d0 = { country: s.country, city: cities[s.country].find(c => c !== residenceCity()), days: Math.max(...travelDays52(s.country)), comfort: 'standard', party53: [] };
        out.days = d0.days;
        out.whyP2 = travelWhy52(d0).filter(w => /присмотр/.test(w));
        const d = { ...d0, childcare86: { [kid.id]: { helper: 'nanny270', status: 'accepted', tick: s.clock.ticks, until: s.clock.ticks + 5 } }, departure86: s.clock.ticks + 2 };
        out.why2 = travelWhy52(d);
        s.cash = c().cost * 10;
        const ok = bookTravel52(d); out.ok = ok;
        const t = travel52().trips.at(-1);
        if (!t) return out;
        let line = 0; for (let k = 1; k <= 3; k++) { const v = at27514(k, () => (lines27514().out || []).filter(l => String(l.id).startsWith('sitter270:')).reduce((n, l) => n + l.v, 0)); if (v) line = v; }
        out.line = line;
        for (let i = 0; i < 3 && t.status !== 'completed' && t.status !== 'cancelled'; i++) __month();
        out.status = t.status; out.reason = t.reason || ''; out.hold = t.hold57;
        out.paid = __ledger('sitter270:' + t.id).length; out.paidV = t.sitterPaid270;
        out.back = s.log.find(e => /Поездка осталась в памяти/.test(e.title))?.text || '';
        return out;
      });
      if (r.error || r.noq) check(false, '2. дети и поездка', r);
      else {
        check(/договоритесь о присмотре/.test(r.alone) && !/договоритесь о присмотре/.test(r.withP) && /присмотрит партнёр/.test(r.withP), '2. командировка: без партнёра — «договоритесь о присмотре», с партнёром дома — присмотрит партнёр', { alone: r.alone.slice(0, 500), withP: r.withP.slice(0, 500) });
        check(r.whyP2.length > 0 && !(r.why2 || []).some(w => /присмотр/.test(w)), '2. без партнёра дома — нужен присмотр, с няней — решён', r);
        check(r.ok && r.status === 'completed' && r.paid === 1 && Math.abs(r.line - r.paidV) < 0.6 && r.paidV > 0, '2. няня на время поездки: строка «Финансов» на месяц отъезда = списание при отъезде', r);
        check(r.days < 14 || /Дома: [^.]*скучал/.test(r.back || ''), '2. возвращение (' + r.days + ' дн.): дописка «Дома: … скучала» к записи', r.back);
      }
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Уход за родными ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, prof: 'developer', cashK: 8 });
        const m = __elder(2);
        out.selfH = elderSelfHours58();
        const d = { country: s.country, city: cities[s.country].find(c => c !== residenceCity()), days: 7, comfort: 'standard', party53: [] };
        out.why = journeyWhy57(journeyDraft57(d));
        // Языковая программа: работы нет, программа идёт три месяца.
        s.job = null; s.flags.lastSalary = 0;
        const z = languageStays53();
        const t = { id: 'lang77', country: 'fr', months: 3, home: s.country, homeCity: residenceCity(), language: country16.fr[0], fee: 10, visaFee: 1, status: 'ready', created: s.clock.ticks, review: s.clock.ticks + 1, roll: .1, attended: 0 };
        z.trips.push(t);
        // Помощник за ваш счёт на время программы.
        if (typeof elderAwayMenu27577 === 'function') { elderAwayMenu27577(m.id); __click(/^Помощник за ваш счёт/); __close(); }
        out.pref = m.aging58.care.away27577?.mode;
        s.cash = c().cost * 10;
        const lines = [], paid = [];
        for (let i = 0; i < 5; i++) {
          lines.push(at27514(1, () => (lines27514().out || []).filter(l => String(l.id).startsWith('lang27577:elder')).reduce((n, l) => n + l.v, 0)));
          const n0 = __ledger('elder-care58:' + m.id).length;
          __month();
          const e = __ledger('elder-care58:' + m.id).slice(n0);
          paid.push(e.reduce((n, x) => n + (x.parts || []).reduce((a, p) => a + (p.amount || 0), 0), 0) || (e.length ? -1 : 0));
          out['st' + i] = [t.status, m.aging58.care?.mode, m.aging58.care?.status];
        }
        out.lines = lines; out.paid = paid;
        out.after = { mode: m.aging58.care?.mode, status: m.aging58.care?.status, stay: t.status };
        return out;
      });
      if (r.error) check(false, '3. уход', r);
      else {
        check(!(r.why || []).includes('Перед поездкой договоритесь о замене в уходе за пожилым близким'), '3. уход за родными больше не держит поездку', r.why);
        check(r.pref === 'servicePlayer', '3. выбор «Помощник за ваш счёт» на время отъезда', r.pref);
        check(r.after.mode === 'self' && r.after.status === 'active' && r.after.stay === 'returned', '3. после языковой программы уход снова ваш (не на паузе)', r);
        const months = r.paid.filter(v => v !== 0).length, match = r.lines.every((v, i) => Math.abs(v - Math.max(0, r.paid[i])) < 0.6);
        check(months === 3 && match, '3. помощник за ваш счёт: строка «Финансов» = списание, три месяца', { lines: r.lines, paid: r.paid });
      }
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Языковая программа: дети, няня, клубы ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'it' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 33, prof: 'developer', cashK: 12 });
        s.job = null; s.flags.lastSalary = 0;
        const kid = __kid(6, 'm');
        out.why = languageStayWhy53('fr', 3);
        languageStayMenu53(); out.list = __labels(); __close();
        if (typeof kidsLangMenu27577 === 'function') { kidsLangMenu27577(); __click(/^Няня, пока вас нет/); __close(); }
        out.why2 = languageStayWhy53('fr', 3);
        // Клуб дома.
        const st = clubState19(); const type = Object.keys(clubsCatalog19).find(k => !clubsCatalog19[k].language53 && clubAge23(k));
        st.memberships.push({ id: 'club77', type, country: s.country, city: residenceCity(), language: country16[s.country][0], status: 'active', joined: s.clock.ticks - 5, progress: 0, sessions: 0, totalPaid: 0, lastPaid: -1, lastProcessed: -1, lastRoster: s.clock.ticks, roster: [] });
        const z = languageStays53();
        const t = { id: 'lang77', country: 'fr', months: 2, home: s.country, homeCity: residenceCity(), language: country16.fr[0], fee: 10, visaFee: 1, status: 'ready', created: s.clock.ticks, review: s.clock.ticks + 1, roll: .1, attended: 0, kids27577: s.trips27577?.kids ? { who: s.trips27577.kids.who } : undefined };
        z.trips.push(t);
        s.cash = c().cost * 12;
        const lines = [], paid = [];
        for (let i = 0; i < 4; i++) {
          lines.push(at27514(1, () => (lines27514().out || []).filter(l => String(l.id).startsWith('lang27577:nanny')).reduce((n, l) => n + l.v, 0)));
          const n0 = __ledger('lang77:nanny').length; __month(); paid.push(__ledger('lang77:nanny').slice(n0).reduce((n, e) => n + (e.parts || []).reduce((a, p) => a + (p.amount || 0), 0), 0));
        }
        out.lines = lines; out.paid = paid; out.stay = t.status; out.club = st.memberships.find(m => m.id === 'club77')?.status;
        out.back = s.log.find(e => /Возвращение с языковых курсов/.test(e.title))?.text || '';
        // Без присмотра к отъезду — отмена.
        s.trips27577.kids = null;
        const t2 = { id: 'lang78', country: 'fr', months: 1, home: s.country, homeCity: residenceCity(), language: country16.fr[0], fee: 10, visaFee: 1, status: 'ready', created: s.clock.ticks, review: s.clock.ticks + 1, roll: .1, attended: 0 };
        z.trips.push(t2); z.retry = 0;
        __month(); out.t2 = t2.status;
        // Старое сохранение: клуб так и стоит на паузе после давней программы.
        const m2 = { ...st.memberships[0], id: 'club78', status: 'paused', blocked: 'Языковая поездка: клуб дома на паузе' }; st.memberships.push(m2);
        const l1 = at27514(1, () => (lines27514().out || []).find(l => l.id === 'clubs')?.v || 0), l2 = at27514(2, () => (lines27514().out || []).find(l => l.id === 'clubs')?.v || 0);
        __month(); out.old = m2.status; out.oldLines = [l1, l2];
        return out;
      });
      if (r.error) check(false, '4. языковая программа', r);
      else {
        check((r.why || []).some(w => /договоритесь, кто останется с ними/.test(w)) && !(r.why2 || []).some(w => /кто останется/.test(w)), '4. родитель-одиночка: серая с причиной, няня её снимает', r);
        check(r.list.some(l => /^С кем останутся дети/.test(l)), '4. «С кем останутся дети» в «Курсах в стране языка»', r.list);
        const months = r.paid.filter(Boolean).length, match = r.lines.every((v, i) => Math.abs(v - r.paid[i]) < 0.6);
        check(months === 2 && match, '4. няня — каждый месяц программы: строка = списание', { lines: r.lines, paid: r.paid });
        check(r.stay === 'returned' && r.club === 'active' && /Клубы снова идут/.test(r.back), '4. после возвращения клубы снова идут (дописка к записи)', r);
        check(r.t2 === 'cancelled', '4. без присмотра к отъезду программа отменяется', r.t2);
        check(r.old === 'active' && r.oldLines[1] > r.oldLines[0], '4. старое сохранение: клуб на паузе после давней программы идёт снова; прогноз видит взнос', r);
      }
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Кто платит ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34, prof: 'developer', cashK: 10 });
        const P = __partner(); P.privateCash = c().cost * 10;
        const mom = __person('Мать', 70, 62, 'f'); mom.privateCash = c().cost * 30; mom.inner.trust = 85; mom.inner.strain = 0;
        const city = cities[s.country].find(c => c !== residenceCity());
        const d = { country: s.country, city, days: 7, comfort: 'standard', party53: [P.id, mom.id] };
        render(); B27577.paymentMenu53(d); __close(); render(); /* ленивые заготовки новых людей и прежнего окна — до снимка */
        const snap0 = SNAP(), stop = __rand();
        paymentMenu53(d); out.labels = __labels(); out.text = __modal();
        const even = __btn(/^Поровну · по /); out.evenDis = even?.disabled;
        __close(); paymentMenu53(d); out.labels2 = __labels(); out.dis2 = __btn(/^Поровну · по /)?.disabled; __close();
        out.pure = SNAP() === snap0; out.rand = stop();
        const qe = groupQuote53({ ...d, pay53: 'even27577' });
        out.even = { charges: qe.charges, total: qe.total, share: qe.even27577 };
        const qa = groupQuote53({ ...d, pay53: 'ask27577:' + mom.id });
        out.ask = { charges: qa.charges, total: qa.total };
        out.whyAsk = travelWhy52({ ...d, pay53: 'ask27577:' + mom.id });
        // Бедный партнёр: «поровну» серая с причиной.
        P.privateCash = 0;
        paymentMenu53(d); const b = __btn(/^Поровну · по /); out.poor = { dis: b?.disabled, txt: b?.innerText || '' }; __close();
        return out;
      });
      if (r.error) check(false, '5. кто платит', r);
      else {
        check(r.labels.some(l => /^Поровну · по /.test(l)) && r.labels.includes('Я оплачиваю всю поездку') && r.labels.includes('Взрослые за себя, я — за себя и своих детей') && r.labels.some(l => /^Попросить оплатить · /.test(l)), '5. способы: всё сам, поровну, каждый за себя, попросить оплатить', r.labels);
        check(r.pure && r.rand === 0 && r.evenDis === r.dis2 && JSON.stringify(r.labels) === JSON.stringify(r.labels2), '5. ответ не меняется от нажатий, окно не пишет и не тратит случайные числа', r);
        const sum = Object.values(r.even.charges).reduce((n, v) => n + v, 0);
        check(Math.abs(sum - r.even.total) < 1 && Object.keys(r.even.charges).length === 3, '5. «Поровну»: доли трёх взрослых в сумме = цене поездки', r.even);
        const asum = Object.values(r.ask.charges).reduce((n, v) => n + v, 0);
        check(Math.abs(asum - r.ask.total) < 1 && (r.ask.charges.player || 0) < 1, '5. «Попросить оплатить»: платит она одна', r.ask);
        check(r.poor.dis === true && /не хватает денег/.test(r.poor.txt), '5. партнёру не хватает денег — «Поровну» серая с причиной', r.poor);
      }
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Черновик поездки: «Дома, пока вас нет», отрисовка и прогноз не пишут ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'nl' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 38, prof: 'developer', cashK: 10 });
        const P = __partner(); const kid = __kid(4, 'm', P); const m = __elder(2);
        const d = { country: s.country, city: cities[s.country].find(c => c !== residenceCity()), days: 14, comfort: 'standard', party53: [] };
        render(); travelDraftMenu52(d); __close(); render(); try { financeMenu(); } catch (e) {} __close(); forecast27514(6); monthlyBudget();
        /* прежнее окно черновика само берёт id16 (path16.serial) при каждом открытии — это не запись 275.77 */
        const S2 = () => SNAP().replace(/"serial":\d+/g, '');
        const snap0 = S2(), stop = __rand();
        travelDraftMenu52(d); out.text = __modal(); out.labels = __labels(); __close();
        if (typeof elderAwayMenu27577 === 'function') { elderAwayMenu27577(m.id); out.elLabels = __labels(); __close(); }
        render(); try { financeMenu(); } catch (e) {} __close(); forecast27514(6); monthlyBudget(); render();
        out.pure = S2() === snap0; out.rand = stop(); out.diff = out.pure ? [] : __diff(snap0, S2());
        return out;
      });
      if (r.error) check(false, '6. черновик поездки', r);
      else {
        check(/Дома, пока вас нет/i.test(r.text) && /присмотрит партнёр/.test(r.text) && /дети будут скучать/.test(r.text), '6. черновик: «Дома, пока вас нет» — с кем дети и кто будет скучать (14 дней)', r.text.slice(0, 900));
        check(r.labels.some(l => /^Уход, пока вас нет · /.test(l)) && (r.elLabels || []).some(l => /^Помощник за ваш счёт · /.test(l)) && (r.elLabels || []).some(l => /^Пусть справится сама$/.test(l)), '6. «Уход, пока вас нет · Имя»: родня, помощник за ваш счёт, «Пусть справится сама»', { labels: r.labels, el: r.elLabels });
        check(r.pure && r.rand === 0, '6. окна, «Финансы», прогноз и бюджет не пишут и не тратят случайные числа', r.diff);
      }
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. По проверке: окно присмотра после «Согласиться», старая командировка, дописки, отложенная поездка ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 36, prof: 'developer', cashK: 20 });
        const kid = __kid(5, 'f');
        const z = events54(); z.lastBusiness = -100; z.business = [];
        const R = Math.random; Math.random = () => .5; const q = offerBusiness54(); Math.random = R;
        if (!q) return { noq: true };
        businessOfferMenu54(q.id); __click(/^Согласиться$/);
        out.title = document.querySelector('#modal h2')?.textContent || '';
        __close();
        // Командировка, принятая до 275.77 (без kind27577), у профессии, у которой их больше нет, — доезжает.
        const t = travel52().trips.find(t => t.id === q.trip);
        if (t) { t.childcare86 = { [kid.id]: { helper: 'nanny270', status: 'accepted', tick: s.clock.ticks, until: s.clock.ticks + 5 } }; }
        delete q.kind27577; s.job.professionId = 'tutor';
        for (let i = 0; i < 3 && t && !['completed', 'cancelled', 'interrupted'].includes(t.status); i++) __month();
        out.oldTrip = t?.status;
        out.bizRec = s.log.find(e => e.title === 'Командировка завершена')?.text || '';
        return out;
      });
      if (r.error || r.noq) check(false, '7. командировка и дети', r);
      else {
        check(/С кем останутся дети/.test(r.title), '7. «Согласиться» с детьми без присмотра — окно присмотра командировки, без ошибок', r.title);
        check(r.oldTrip === 'completed' && /Результаты \+/.test(r.bizRec), '7. командировка, принятая до 275.77, доезжает у профессии «без выездов»; дописка «Результаты +N» к записи', r);
      }
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 33, prof: 'developer', cashK: 40 });
        s.job = null; s.flags.lastSalary = 0;
        const kid = __kid(6, 'm');
        const z = languageStays53();
        // Пункт «Ожидают ответа» заранее: отъезд через 2 мес., присмотра нет.
        const t = { id: 'lang79', country: 'fr', months: 1, home: s.country, homeCity: residenceCity(), language: country16.fr[0], fee: 50, visaFee: 1, status: 'visa', created: s.clock.ticks, review: s.clock.ticks + 2, roll: .1, attended: 0 };
        z.trips.push(t);
        out.item = (decisionItems24() || []).some(i => i?.ref?.kind === 'lang27577');
        // Выбор после заявки — один источник: няня снимает отмену.
        kidsLangMenu27577(); __click(/^Няня, пока вас нет/); __close();
        out.tk = t.kids27577?.who; out.item2 = (decisionItems24() || []).some(i => i?.ref?.kind === 'lang27577');
        // Денег на программу хватает, на первый месяц няни — нет: отмена без списания.
        s.cash = t.fee + langNannyFee27577() * .3;
        out.why = languageStayWhy53('fr', 1);
        __month(); __month(); out.st = t.status; out.paid = __ledger('lang79').length;
        // Отложенная поездка — без строк ухода и няни.
        s.cash = c().cost * 20;
        const m = __elder(2); elderAwayMenu27577(m.id); __click(/^Помощник за ваш счёт/); __close();
        const tr = { id: 'trip79', country: s.country, city: cities[s.country].find(c => c !== residenceCity()), days: 7, comfort: 'standard', home: s.country, homeCity: residenceCity(), fee: 10, status: 'planned', departure: s.clock.ticks + 1, created: s.clock.ticks, review: s.clock.ticks + 1 };
        travel52().trips.push(tr);
        out.lineFree = at27514(1, () => (lines27514().out || []).filter(l => String(l.id).startsWith('trip27577:trip79')).reduce((n, l) => n + l.v, 0));
        tr.hold57 = { reason: 'тест', tick: s.clock.ticks };
        out.lineHeld = at27514(1, () => (lines27514().out || []).filter(l => String(l.id).startsWith('trip27577:trip79')).reduce((n, l) => n + l.v, 0));
        tr.status = 'cancelled';
        // Клубы старого сохранения — один раз.
        /* 454: мигало — язык клуба — тот, который герой знает (у героя из семьи приезжих по зерну немецкий ниже B2 — clubLanguage19 ложно, клуб не возвращался) */
        const lg454 = [country16[s.country][0], ...Object.keys(path16().languages || {})].find(l => level16(l) >= 3) || country16[s.country][0];
        const st = clubState19(); const type = Object.keys(clubsCatalog19).find(k => !clubsCatalog19[k].language53 && clubAge23(k));
        st.memberships.push({ id: 'c79', type, country: s.country, city: residenceCity(), language: lg454, status: 'paused', blocked: 'Языковая поездка: клуб дома на паузе', joined: 0, progress: 0, sessions: 0, totalPaid: 0, lastPaid: -1, lastProcessed: -1, lastRoster: 0, roster: [] });
        __month(); out.c1 = st.memberships.find(x => x.id === 'c79').status;
        const m2 = st.memberships.find(x => x.id === 'c79'); m2.status = 'paused'; m2.blocked = 'Языковая поездка: клуб дома на паузе';
        __month(); out.c2 = m2.status;
        return out;
      });
      if (r.error) check(false, '7. языковая программа по проверке', r);
      else {
        check(r.item === true && r.item2 === false && r.tk === 'nanny', '7. «Ожидают ответа» заранее; выбор няни после заявки идёт в программу (один источник) и снимает пункт', r);
        check((r.why || []).some(w => /первый месяц няни/.test(w)) && r.st === 'cancelled' && r.paid === 0, '7. на программу и первый месяц няни не хватает — серая при заявке, к отъезду отмена без списания', r);
        check(r.lineFree > 0 && r.lineHeld === 0, '7. отложенная поездка — без строки помощника в прогнозе', r);
        check(r.c1 === 'active' && r.c2 === 'paused', '7. клубы старого сохранения возвращаются один раз', r);
      }
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
