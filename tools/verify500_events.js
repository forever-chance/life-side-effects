// Проверки сборки 500 «События профессий» (events500.js): рабочие события E0120–E0133 у сервиса 440, рабочих 441 и силовых
// 488, вахта и промысел (где герой 278/416, неделя 276, усталость), «Где учиться» без колледжа — курс, организации 271.
//   node tools/verify500_events.js            — с индексом цен 294
//   INF=off node tools/verify500_events.js    — без индекса
//   BASE=1 — index.html без events500*.js: проверки нового поведения падают.
//   DOCS=1 — без браузера: копия текстов для владелицы docs/plans/events/texts-500.md.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__ev500On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="events500(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['ev500'], index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__auto325Lvl = flags.includes('char382') ? 'some' : undefined; }, flags);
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
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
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
  window.__mon = () => { __month(); };
  window.__fresh = () => { __room(); if (s.director277) { s.director277.last = {}; s.director277.rep = {}; } };
  window.__clearCat = () => { const f = catalogState245(); f.events = []; f.cooldowns = {}; };
  // Работа нужной профессии: та же организация company18 (заведена тестом), профессия и место — свои.
  window.__worker = (pid, o = {}) => { __adult({ age: o.age || 34 }); s.job.professionId = pid; s.job.title = profession16(pid)?.title || pid; s.job.employer = o.employer || 'Тестовая «Ника»'; s.job.workplace = { country: s.country, city: residenceCity() }; const co = company18(); co.months = o.months ?? 30; co.performance = 60; co.manager = 60; __clearCat(); return s.job; };
  window.__setMonth = m => { s.clock.month = m; };
  window.__offer = id => { __clearCat(); __fresh(); const b = typeof bind500 === 'function' ? bind500(id, s.clock.ticks) : null; if (!b) return null; b.e500 = 1; b.d500 = T500.ev[id].text; return catalogOffer245(id, b); };
  window.__resolve = q => { const t0 = s.clock.ticks; s.clock.ticks = q.due; try { catalogResolve245(q); } finally { s.clock.ticks = t0; } };
  window.__rate500 = (N = 240) => { const st = catalogState245(), t0 = s.clock.ticks, m0 = s.clock.month, R = Math.random, seen = {}; let x = 500, n = 0; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
    try { for (let i = 0; i < N; i++) { s.clock.ticks = t0 + i; s.clock.month = (m0 + i) % 12; st.events = st.events.filter(q => q.status !== 'offered'); st.lastMonth = -1; catalogMonth245(); const q = st.events.find(q => q.status === 'offered' && q.e500); if (q) { n++; seen[q.event] = (seen[q.event] || 0) + 1; q.status = 'expired'; } } }
    finally { Math.random = R; s.clock.ticks = t0; s.clock.month = m0; __clearCat(); }
    return { n, seen }; };
};
function docs() {
  const vm = require('vm'), c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'events500-data.js'), 'utf8').replace(/^const /mg, 'var '), c);
  const T = c.T500, C = c.cfg500, L = [];
  L.push('# Тексты 500 «События профессий»', '', 'Копия для владелицы, собрана из events500-data.js (`DOCS=1 node tools/verify500_events.js`).', '');
  for (const [k, D] of Object.entries(T.ev)) {
    L.push('## ' + k + ' «' + D.title + '» — ' + C.ev[k].g.join(', '), '', '- Окно: ' + D.text);
    D.opts.forEach((o, i) => { const r = D.res[i]; L.push('- «' + o + '»: ' + Object.entries(r).map(([a, b]) => a + ' — ' + b).join(' | ')); });
    L.push('');
  }
  L.push('## Вахта и промысел', '', ...Object.values(T.at).map(t => '- ' + t), ...Object.values(T.line).map(t => '- строка недели:' + t), ...Object.values(T.bdWin || {}).map(t => '- свой день рождения: ' + t), '', '## «Где учиться» без колледжа', '', '- ' + T.study, '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/events/texts-500.md'), L.join('\n') + '\n');
  console.log('docs/plans/events/texts-500.md — готово');
}
if (process.env.DOCS === '1') { docs(); process.exit(0); }

const IDS = ['E0120', 'E0121', 'E0122', 'E0123', 'E0124', 'E0125', 'E0126', 'E0127', 'E0128', 'E0129', 'E0130', 'E0131', 'E0132', 'E0133'];
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без events500*.js' : 'код: events500.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('events500.js'), d = order.indexOf('events500-data.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && order.indexOf('fixes487.js') < d && j < f && ORD.tail(order, j, f), '0. events500-data.js и events500.js — после fixes487.js, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('events500.js') && off.includes('events500-data.js') && JSON.stringify(off) === JSON.stringify(off.slice().sort()), '0. offline-assets.json: файлы есть, порядок');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 359), '0. кэш 317.359 и новее');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'events500.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /События профессий с 500/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-500.txt')), '0. CLAUDE.md и CHANGES-500.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: [], index, country: 'ru' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __worker('miner');
          for (let i = 0; i < 18; i++) { for (const it of decisionItems24().filter(x => x?.ref?.kind === 'catalog245')) { try { openDecision24('catalog245', it.ref.id); const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); } catch (e) {} __close(); } __mon(); }
          let w = ''; try { w = employerFor271('ru', residenceCity(), 'chef') + '|' + employerFor271('ru', residenceCity(), 'fisher') + '|' + heroAt278().at + '|' + jobHours27516(); } catch (e) { w = 'ERR ' + e.message; }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), n: catalog245.events.length, w };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.n === b.r.n && a.r.w === b.r.w, '1. флаг выключен: s, каталог, организации и «где герой» — как без events500*.js (шахтёр, 18 мес.)', a.r.error || b.r.error || { n: [a.r.n, b.r.n], w: [a.r.w, b.r.w] });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(EXTRA);

    // ---------- 2. События в каталоге и кому они ----------
    {
      const r = await ev(pg, (IDS) => {
        const out = { inCat: IDS.filter(id => catalog245.events.some(e => e.id === id)), bind: {} };
        const probe = (pid, mo) => { __worker(pid); if (mo != null) __setMonth(mo); const t = s.clock.ticks; return IDS.filter(id => bind500(id, t)); };
        out.bind.waiterDec = probe('waiter', 11);
        out.bind.waiterJul = probe('waiter', 6);
        out.bind.farmSep = probe('farmhand', 8);
        out.bind.farmMar = probe('farmhand', 2);
        out.bind.fishMay = probe('fisher', 3); // рецензия: «Путина» — в апреле, перед сезоном (в мае герой уже в море)
        out.bind.fishMay5 = probe('fisher', 4);
        out.bind.fireJul = probe('firefighter', 6);
        out.bind.plumber = probe('plumber', 6);
        out.bind.clerk = probe('accountant', 6);
        __worker('waiter', { months: 6 }); __setMonth(6); out.bind.newbie = IDS.filter(id => bind500(id, s.clock.ticks));
        __worker('waiter'); s.job.company18 = null; out.bind.noCo = IDS.filter(id => bind500(id, s.clock.ticks));
        return out;
      }, IDS);
      note('2. ' + JSON.stringify(r.bind || r));
      check(!r.error && r.inCat?.length === 14, '2. 14 событий E0120–E0133 в каталоге 245', r.inCat || r);
      check(!r.error && r.bind.waiterDec.includes('E0120') && !r.bind.waiterJul.includes('E0120') && r.bind.waiterJul.includes('E0121'), '2. официант: наплыв — в декабре, не в июле; трудный клиент — всегда', r.bind);
      check(!r.error && r.bind.farmSep.includes('E0123') && !r.bind.farmMar.includes('E0123'), '2. работник фермы: сезон уборки — в сентябре, не в марте', r.bind);
      check(!r.error && r.bind.fishMay.includes('E0124') && !r.bind.fishMay5.includes('E0124') && r.bind.fireJul.includes('E0127') && r.bind.plumber.includes('E0126'), '2. путина у рыбака в апреле (не в мае, когда он уже в море), опасная смена у пожарного, ночной вызов у сантехника', r.bind);
      check(!r.error && !r.bind.clerk.length && !r.bind.noCo.length, '2. бухгалтеру и без сохранённой организации — ничего', r.bind);
      check(!r.error && r.bind.waiterJul.includes('E0130') && !r.bind.newbie.includes('E0130'), '2. «Новичок» — только от двух лет на месте', r.bind);
    }

    // ---------- 3. Окно, шанс = исход, последствия ----------
    {
      const r = await ev(pg, () => {
        const out = {};
        __worker('builder'); __setMonth(6);
        const q = __offer('E0122'); out.q = !!q;
        const L0 = s.log.find(e => e.title === 'Авария на объекте'); out.log = L0 ? L0.title + ' | ' + L0.text : (s.log[0]?.title + ' | ' + s.log[0]?.text);
        const snap0 = SNAP(); openDecision24('catalog245', q.id); out.pure = SNAP() === snap0;
        out.labels = __labels(); out.modal = __modal().slice(0, 300);
        const key = '500|E0122|1|' + q.id, ch = chance436(key, cfg500.ev.E0122.o[1].p);
        out.pct = ch.n; out.hint = [...document.querySelectorAll('#modal button')].map(b => b.innerText).join(' / ').slice(0, 400);
        const co = s.job.company18, h0 = s.health, p0 = co.performance;
        __click(/^Доделать самостоятельно/);
        out.ok = ch.ok; out.dh = s.health - h0; out.dp = co.performance - p0; out.st = q.status; out.rec = s.log[0]?.text;
        // вариант с часами: результат — в следующем месяце
        __worker('waiter'); __setMonth(11); const q2 = __offer('E0120'); openDecision24('catalog245', q2.id);
        const p1 = s.job.company18.performance; __click(/^Взять дополнительные смены/);
        out.sched = [q2.status, q2.hours, q2.due - s.clock.ticks]; out.th = totalHours();
        __resolve(q2); out.after = [q2.status, s.job.company18.performance - p1]; out.rec2 = s.log[0]?.text;
        // деньги — только кнопкой: «Купить свой инструмент»
        __worker('carpenter'); __setMonth(6); const q3 = __offer('E0133'); openDecision24('catalog245', q3.id);
        const c0 = s.cash; out.cost = Math.round(c().cost * cfg500.ev.E0133.o[2].cost); __click(/^Купить свой инструмент/); out.paid = Math.round(c0 - s.cash);
        out.bad = __bad();
        return out;
      });
      note('3. ' + JSON.stringify({ labels: r.labels, pct: r.pct, ok: r.ok, dh: r.dh, dp: r.dp, sched: r.sched, after: r.after, cost: r.cost, paid: r.paid }));
      check(!r.error && r.q && r.rec && !/\{|\}/.test(r.rec) && /Рискнули|Доделали/.test(r.rec), '3. событие предложено, итог — запись без разметки', r.error || r.rec);
      check(!r.error && r.pure, '3. открытие окна s не меняет');
      check(!r.error && (r.labels || []).some(l => /^Остановить работу/.test(l)) && (r.labels || []).some(l => /^Доделать самостоятельно/.test(l)) && /Тестовая «Ника»/.test(r.modal), '3. окно: варианты и строка работодателя', r);
      check(!r.error && new RegExp(r.pct + '%').test(r.hint), '3. на кнопке — число шанса', r.hint);
      check(!r.error && r.st === 'resolved' && (r.ok ? r.dp === 4 && r.dh === 0 : r.dh < 0 && r.dp === 0), '3. исход = бросок на кнопке: ' + (r.ok ? 'обошлось — результаты выше' : 'травма — здоровье ниже'), r);
      check(!r.error && r.sched?.[0] === 'scheduled' && r.sched[1] === 6 && r.sched[2] === 1 && r.after?.[0] === 'resolved' && r.after[1] > 0, '3. дополнительные смены — часы на месяц, итог в следующем месяце', r);
      check(!r.error && r.cost > 0 && r.paid === r.cost, '3. «Купить свой инструмент» — сумма на кнопке = списание', r);
      check(!r.error && !(r.bad || []).length, '3. без NaN', r.bad);
    }

    // ---------- 4. Вахта и промысел ----------
    {
      const r = await ev(pg, () => {
        const out = {};
        __worker('miner'); __setMonth(3);
        const t = s.clock.ticks, v0 = vakhta500(t), v1 = vakhta500(t + 1);
        out.alt = [v0?.k, v0?.on, v1?.on];
        const tOn = v0.on ? t : t + 1;
        out.at = heroAt278(tOn); out.away = heroAway416(tOn); out.home = heroAway416(tOn + 1);
        out.block = heroBlock278(tOn);
        out.forecastOn = JSON.stringify(at27514(1, lines27514));
        window.__ev500On = false; out.forecastOff = JSON.stringify(at27514(1, lines27514)); window.__ev500On = true;
        // строка работы недели — по текущему тику
        if (!vakhta500(s.clock.ticks).on) s.clock.ticks++;
        out.line = (week276().lines.find(l => l.key === 'work') || {}).label; out.jh = jobHours27516();
        out.fat = (() => { const r = monthWeek276(); return timeState276().month.vk500; })();
        // шахтёр в Германии — без вахты, нефтяник — всегда
        __worker('miner'); s.job.workplace.country = 'de'; out.de = vakhta500(s.clock.ticks); s.job.workplace.country = 'ru';
        __worker('oilop'); out.oil = vakhta500(s.clock.ticks)?.k;
        // рыбак: в море в сезон
        __worker('fisher'); __setMonth(6); out.fishJul = vakhta500(s.clock.ticks); __setMonth(1); out.fishFeb = vakhta500(s.clock.ticks);
        // отпуск — не вахта
        __worker('miner'); s.hours302 = s.hours302 || {}; 
        return out;
      });
      note('4. ' + JSON.stringify({ alt: r.alt, at: r.at, away: r.away, home: r.home, line: r.line, jh: r.jh, fat: r.fat, de: r.de, oil: r.oil, fishJul: r.fishJul, fishFeb: r.fishFeb }));
      check(!r.error && r.alt?.[0] === 'vakhta' && r.alt[1] !== r.alt[2], '4. шахтёр в России: месяц на вахте, месяц дома', r.alt);
      check(!r.error && r.at?.at === 'shift500' && /на вахте/.test(r.at.text) && r.away?.why === 'shift' && !r.home, '4. на вахте: где герой 278 — «на вахте», 416 — не дома; следующий месяц — дома', r);
      check(!r.error && /на вахте/.test(r.block || ''), '4. встречи на вахте — нельзя (heroBlock278)', r.block);
      check(!r.error && r.forecastOn === r.forecastOff, '4. деньги месяца те же с вахтой и без', [r.forecastOn, r.forecastOff]);
      check(!r.error && /на вахте/.test(r.line || '') && /на вахте/.test(r.jh || '') && r.fat > 0, '4. неделя 276: строка работы и часы знают о вахте, усталость месяца выше', r);
      check(!r.error && !r.de && r.oil === 'vakhta', '4. шахтёр в Германии — без вахты, нефтяник — вахтой', r);
      check(!r.error && r.fishJul?.on && r.fishJul.k === 'fish' && r.fishFeb && !r.fishFeb.on, '4. рыбак: в июле в море, в феврале на берегу', r);
    }

    // ---------- 5. Прогноз = факт на вахте ----------
    {
      const r = await ev(pg, () => {
        __worker('miner', { age: 40 }); s.cash = c().cost * 2; if (typeof thought277 !== 'undefined') thought277.auto.base = 0;
        __month();
        const F = forecast27514(6), fact = [], rand = Math.random; Math.random = __calm(rand);
        const at = [];
        try { for (let k = 0; k < 6; k++) { at.push(heroAt278().at); __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), at, bad: __bad() };
      });
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      note('5. ' + JSON.stringify({ at: r.at, diffs }));
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && (r.at || []).includes('shift500'), '5. прогноз = факт шесть месяцев с вахтой (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && !(r.bad || []).length, '5. без NaN', r.bad);
    }

    // ---------- 6. «Где учиться»: колледжа нет — курс ----------
    {
      const r = await ev(pg, () => {
        __worker('waiter');
        const out = {};
        trainingMenu68('pastrychef', 'ph'); out.ph = { labels: __labels(), text: __modal().slice(0, 400) }; __close();
        trainingMenu68('makeupartist', 'nl'); out.nl = { labels: __labels(), text: __modal().slice(0, 400) }; __close();
        trainingMenu68('pastrychef', 'ru'); out.ru = { labels: __labels().length }; __close();
        return out;
      });
      note('6. ' + JSON.stringify({ ph: r.ph?.labels, nl: r.nl?.labels, ru: r.ru }));
      const onlyCourse = L => (L || []).filter(l => !/^(Как стать|Курс ·|Закрыть|×)/.test(l) && l).length === 0 && (L || []).some(l => /^Курс ·/.test(l));
      check(!r.error && onlyCourse(r.ph?.labels) && /курс/.test(r.ph.text), '6. Филиппины, кондитер: колледжа нет — только курс и честный текст', r.ph);
      check(!r.error && onlyCourse(r.nl?.labels) && /колледжа с этой специальностью/.test(r.nl.text), '6. Нидерланды, визажист: чужие колледжи не показываются, ведёт на курс', r.nl);
      check(!r.error && r.ru?.labels > 2, '6. где колледж есть — список прежний', r.ru);
    }

    // ---------- 7. Организации 271 ----------
    {
      const r = await ev(pg, () => {
        const out = {};
        for (const cc of ['ru', 'de', 'jp', 'br', 'ph']) { const city = cities[cc][0]; out[cc] = ['chef', 'waiter', 'fisher', 'miner', 'farmhand', 'builder', 'police'].map(p => employerFor271(cc, city, p)); }
        return out;
      });
      note('7. ' + JSON.stringify(r.ru) + ' ' + JSON.stringify(r.jp));
      const bad = r.error ? [r.error] : Object.entries(r).flatMap(([cc, L]) => [
        !/^Ресторан «/.test(L[0]) && cc + ' chef ' + L[0], !/^Ресторан «/.test(L[1]) && cc + ' waiter ' + L[1], !/^Рыболовецкая артель «/.test(L[2]) && cc + ' fisher ' + L[2],
        !/^Шахта «/.test(L[3]) && cc + ' miner ' + L[3], !/^Ферма «/.test(L[4]) && cc + ' farm ' + L[4], !/^Строительная компания «/.test(L[5]) && cc + ' builder ' + L[5]]).filter(Boolean);
      check(!bad.length, '7. своя организация: ресторан, артель, шахта, ферма, строительная компания (5 стран)', bad);
      check(!r.error && Object.values(r).every(L => L[6] && !/^(Ресторан|Ферма|Шахта)/.test(L[6])), '7. силовые 488 — прежней организацией', r);
    }

    // ---------- 8. Частота и чистота ----------
    {
      const r = await ev(pg, () => {
        const out = {};
        __worker('waiter'); out.waiter = __rate500(240);
        __worker('farmhand'); out.farm = __rate500(240);
        __worker('police'); out.police = __rate500(240);
        __worker('accountant'); out.clerk = __rate500(120);
        __worker('builder'); __setMonth(6);
        const n0 = (() => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; try { for (const id of cfg500.order) bind500(id, s.clock.ticks); vakhta500(s.clock.ticks); heroAt278(); jobHours27516(); } finally { Math.random = R; } return n; })();
        out.rand = n0;
        render(); const snap = SNAP(); render(); out.renderPure = SNAP() === snap; out.renderDiff = out.renderPure ? [] : __diff(snap, SNAP());
        return out;
      });
      note('8. ' + JSON.stringify(r));
      check(!r.error && r.waiter.n >= 10 && r.waiter.n <= 80 && r.farm.seen?.E0123 > 0 && r.police.n > 0, '8. частота за 20 лет: официант ' + r.waiter?.n + ', ферма ' + r.farm?.n + ', полицейский ' + r.police?.n, r);
      check(!r.error && r.clerk.n === 0, '8. бухгалтеру — ни одного', r.clerk);
      check(!r.error && r.rand === 0 && r.renderPure, '8. проверки и отрисовка: без Math.random и без записи в s', r);
    }
    // ---------- 10. Рецензия: «не дома» в fixes416, поездка в месяц вахты, месяц дома, планы рыбака, работодатели ----------
    {
      const r = await ev(pg, () => {
        const out = {};
        __worker('miner'); __setMonth(3);
        const t = s.clock.ticks, tOn = vakhta500(t)?.on ? t : t + 1;
        // fixes416 спрашивает away416 — копию heroAway416 со своей загрузки: вахту видит через away0_416
        out.a416 = typeof away416 === 'function' ? away416(tOn) : 'нет away416';
        out.a416home = typeof away416 === 'function' ? away416(tOn + 1) : 'нет';
        out.where = T416.where.shift; out.whereKeys = Object.keys(T416.where);
        try { bdAwayMenu416(35, tOn, heroAway416(tOn)); out.bd = __modal(); out.bdLabels = __labels(); } catch (e) { out.bd = 'ERR ' + e.message; }
        __close();
        // отрисовка на вахте: s не пишется, Math.random не тратится
        s.clock.ticks = tOn; render(); { const sn = SNAP(); const R0 = __rand(); render(); heroAway416(tOn); away416(tOn); heroAway341(); out.randVk = R0(); out.pureVk = SNAP() === sn; }
        // поездка в месяц вахты: это поездка, а не вахта (и встреча с детьми 341 — пропуск, а не «уважительно»)
        const tr = { id: 'trip500', status: 'planned', departure: tOn, country: s.country, city: residenceCity(), home: s.country };
        travel52().trips.push(tr);
        out.trip = { at: heroAt278(tOn).at, vk: vakhta500(tOn), away: heroAway416(tOn)?.why, a341: typeof heroAway341 === 'function' ? heroAway341() : 'нет', line: jobHours27516() };
        travel52().trips = travel52().trips.filter(x => x !== tr);
        out.noTrip = { at: heroAt278(tOn).at, a341: typeof heroAway341 === 'function' ? heroAway341() : 'нет' };
        // городские события 99 и заметки 105 — не на вахте (как в поездке), дома — как были
        { const n = { ev: 0, note: 0 }, e0 = B500.localEvent99, l0 = B500.lifeNote105; B500.localEvent99 = () => { n.ev++; }; B500.lifeNote105 = () => { n.note++; };
          try { s.clock.ticks = tOn; localEvent99(); lifeNote105(); out.cityOn = { ...n }; s.clock.ticks = tOn + 1; localEvent99(); lifeNote105(); out.cityHome = { ev: n.ev - out.cityOn.ev, note: n.note - out.cityOn.note }; }
          finally { B500.localEvent99 = e0; B500.lifeNote105 = l0; s.clock.ticks = tOn; } }
        // месяц дома между вахтами — рабочих событий нет, на вахте — есть
        out.evOn = cfg500.order.filter(id => bind500(id, tOn));
        out.evHome = cfg500.order.filter(id => bind500(id, tOn + 1));
        // работа на паузе — событий нет: отпуск 302 (и служба 333 через него), декрет, больничный 284
        __worker('builder'); __setMonth(6);
        out.offWork = {};
        for (const [name, key, fake] of [['leave', 'leaveNow302', () => true], ['decree', 'parentalLeave54', () => ({ person: 'player' })], ['sick', 'sickMonth284', () => ({ days: 12 })]]) {
          const old = window[key]; window[key] = fake;
          try { out.offWork[name] = cfg500.order.filter(id => bind500(id, s.clock.ticks)); } finally { window[key] = old; }
        }
        out.offWork.work = cfg500.order.filter(id => bind500(id, s.clock.ticks));
        // рыбак: план, весь шаг которого в море, не задумывается
        __worker('fisher');
        const T0 = s.clock.ticks;
        __setMonth(10); out.seaMay = typeof sea500 === 'function' ? sea500(T0 + 6, 2) : 'нет sea500'; // ноябрь + 6 = май: май, июнь, июль — в море
        __setMonth(1); out.seaAug = typeof sea500 === 'function' ? sea500(T0 + 6, 2) : 'нет sea500';  // февраль + 6 = август: октябрь уже на берегу
        __worker('miner'); out.seaMiner = typeof sea500 === 'function' ? [0, 1, 2, 3].some(k => sea500(s.clock.ticks + k, 2)) : 'нет sea500';
        out.wrapped = [String(cands385.home), String(cands412.travel), String(plan482)].map(f => /sea500/.test(f));
        // работодатели: зерно 297 даёт другого работодателя той же профессии; без зерна — прежний
        __worker('chef'); const city = residenceCity();
        const own = employerFor271(s.country, city, 'chef'); s.job.employer = own; s.job.company18.name = own;
        out.org = { own, again: employerFor271(s.country, city, 'chef'), seeds: [0, 1, 2, 3, 4, 5].map(k => employerFor271(s.country, city, 'chef', 'o297|x|' + k)) };
        const v = { country: s.country, city, profession: 'chef' }; employer297(v, 'x'); out.org.offer = v.employer || '';
        return out;
      });
      note('10. ' + JSON.stringify({ a416: r.a416, where: r.where, trip: r.trip, noTrip: r.noTrip, evOn: r.evOn, evHome: r.evHome, sea: [r.seaMay, r.seaAug, r.seaMiner], wrapped: r.wrapped, org: r.org }));
      check(!r.error && r.a416?.why === 'shift' && !r.a416home && r.where === 'на вахте' && !r.whereKeys.includes('shift'), '10. fixes416 (away416) видит вахту: why «shift», текст «на вахте»; месяц дома — дома', r.error || r);
      check(!r.error && /на вахте/.test(r.bd || '') && !/поездке/.test(r.bd || '') && !(r.bdLabels || []).some(l => /гост/i.test(l)), '10. свой день рождения на вахте — «на вахте», без гостей', r.bd);
      check(!r.error && r.pureVk && r.randVk === 0, '10. отрисовка и «где герой» на вахте: s не пишется, без Math.random', { pure: r.pureVk, rand: r.randVk });
      check(!r.error && r.trip.at === 'trip' && r.trip.vk === null && r.trip.away === 'trip' && r.trip.a341 === 'away' && !/на вахте/.test(r.trip.line || '') && r.noTrip.at === 'shift500' && r.noTrip.a341 === 'ok', '10. поездка в месяц вахты — поездка, а не вахта (341 — пропуск); без поездки — вахта (341 — уважительно)', r);
      check(!r.error && r.evOn.includes('E0122') && r.evOn.includes('E0131') && !r.evHome.length, '10. месяц дома между вахтами — без рабочих событий', { on: r.evOn, home: r.evHome });
      check(!r.error && r.cityOn?.ev === 0 && r.cityOn.note === 0 && r.cityHome?.ev === 1 && r.cityHome.note === 1, '10. на вахте — без городских событий 99 и заметок 105, дома — как были', { on: r.cityOn, home: r.cityHome });
      check(!r.error && r.offWork.work.length > 0 && !r.offWork.leave.length && !r.offWork.decree.length && !r.offWork.sick.length, '10. отпуск, декрет, больничный — рабочих событий нет', r.offWork);
      check(!r.error && r.seaMay === true && r.seaAug === false && r.seaMiner === false && r.wrapped.every(Boolean), '10. планы 385, 412, 482: шаг целиком в море не задумывается (рыбак); шахтёру вахта через месяц не мешает', r);
      check(!r.error && r.org.own === r.org.again && r.org.seeds.some(n => n !== r.org.own) && r.org.offer && r.org.offer !== r.org.own && /^Ресторан «/.test(r.org.offer), '10. входящее предложение 297 — другой ресторан той же профессии (зерно), без зерна — прежний', r.org);
    }
    check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 5));
    await ctx.close();

    // ---------- 11. Рецензия: старое сохранение не переименовывает работодателя; откат на сборку без 500 ----------
    {
      const a = await page(browser, { flags: [], index: NOFILES, country: 'ru' });
      await a.pg.evaluate(EXTRA);
      const dump = await ev(a.pg, () => {
        __worker('chef'); const city = residenceCity();
        s.job.employer = employerFor271('ru', city, 'chef'); s.job.company18.name = s.job.employer; delete s.job.company18.employer271;
        return { s: SNAP(), emp: s.job.employer, co: s.job.company18.name };
      });
      await a.ctx.close();
      const b = await page(browser, { country: 'ru' });
      await b.pg.evaluate(EXTRA);
      const r = await ev(b.pg, d => {
        s = JSON.parse(d.s); s.pending = []; s.clock.running = false;
        for (let i = 0; i < 4; i++) __month();
        render();
        return { emp: s.job?.employer, co: s.job?.company18?.name, prof: s.job?.professionId, vac: (path16().vacancies || []).filter(v => v.profession === 'chef').map(v => v.employer).slice(0, 3) };
      }, dump);
      note('11. ' + JSON.stringify({ was: [dump.emp, dump.co], now: r }));
      check(!dump.error && !r.error && r.emp === dump.emp && r.co === dump.co && r.prof === 'chef', '11. старое сохранение: s.job.employer и имя организации прежние (4 мес. с 500)', { dump: dump.error || [dump.emp, dump.co], r });
      check(!a.errors.length && !b.errors.length, '11. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));

      // откат: сохранение с событиями 500 (предложено и запланировано) и вахтой — в сборке без events500*.js
      const c = await page(browser, { country: 'ru' });
      await c.pg.evaluate(EXTRA);
      const saved = await ev(c.pg, () => {
        __worker('waiter'); __setMonth(11);
        const q2 = __offer('E0120'); openDecision24('catalog245', q2.id); __click(/^Взять дополнительные смены/); __close(); // запланировано
        __fresh(); const b0 = bind500('E0121', s.clock.ticks); if (b0) { b0.e500 = 1; b0.d500 = T500.ev.E0121.text; catalogOffer245('E0121', b0); } // предложено
        return { s: SNAP(), st: catalogState245().events.filter(x => x.e500).map(x => x.status) };
      });
      await c.ctx.close();
      const d = await page(browser, { flags: [], index: NOFILES, country: 'ru' });
      await d.pg.evaluate(EXTRA);
      const rb = await ev(d.pg, x => {
        s = JSON.parse(x.s); s.pending = []; s.clock.running = false;
        let items = 0; try { items = decisionItems24().length; render(); } catch (e) { return { error: 'render ' + e.message }; }
        for (let i = 0; i < 3; i++) __month();
        render();
        return { items, st: catalogState245().events.filter(q => q.e500).map(q => q.status), bad: __bad() };
      }, saved);
      note('11. откат: было ' + JSON.stringify(saved.st) + ' → ' + JSON.stringify(rb.st));
      check(!saved.error && !rb.error && (saved.st || []).length >= 2 && (rb.st || []).every(x => !['offered', 'scheduled'].includes(x)) && !(rb.bad || []).length, '11. откат: прежняя сборка с событиями 500 в сохранении не падает, события тихо закрываются', saved.error || rb);
      check(!c.errors.length && !d.errors.length, '11. откат: ошибок страницы нет', [...c.errors, ...d.errors].slice(0, 3));
    }

    // ---------- 12. Рецензия: окно своего дня рождения 359 по-настоящему (bdMenu359 → fixes416 → away416) ----------
    {
      const bd = async flags => {
        const { pg: p2, ctx: c2, errors: e2 } = await page(browser, { country: 'ru', flags });
        await p2.evaluate(EXTRA);
        const r = await ev(p2, () => {
          __worker('miner'); __setMonth(3); window.__ev500On = true;
          const t = s.clock.ticks, tOn = vakhta500(t)?.on ? t : t + 1;
          window.__ev500On = !!window.__bd500On;
          s.birthMonth = (s.clock.month + (tOn === t ? 2 : 1)) % 12;
          const at = bdAt416();
          bdMenu359();
          return { at, tOn: tOn === t ? t + 2 : t + 1, text: __modal(), labels: __labels() };
        });
        await c2.close();
        return { r, e2 };
      };
      const on = await bd(['ev500', 'fix416', 'wed359', 'bd500']), off = await bd(['fix416', 'wed359']);
      note('12. на вахте: ' + JSON.stringify(on.r.labels) + ' · без 500: ' + JSON.stringify(off.r.labels));
      check(!on.r.error && on.r.at === on.r.tOn && /на вахте/.test(on.r.text) && !/поездке/.test(on.r.text) && !(on.r.labels || []).some(l => /гост|близкими/i.test(l)) && (on.r.labels || []).some(l => /^Позвонить домой/.test(l)), '12. свой день рождения в месяц вахты (окно 359 через fixes416): «на вахте», без гостей и ужина, «Позвонить домой»', on.r.error || on.r);
      check(!off.r.error && (off.r.labels || []).some(l => /гост/i.test(l)), '12. без 500 — прежнее окно с гостями', off.r.error || off.r.labels);
      check(!on.e2.length && !off.e2.length, '12. ошибок страницы нет', [...on.e2, ...off.e2].slice(0, 3));
    }
  } finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
