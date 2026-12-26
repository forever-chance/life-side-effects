// Проверки сборки 451 «События каталога III» (events451.js): свои события E0105–E0114 — защита проекта после E0001,
// новый руководитель, клиент торопит, правки заказчика, конец сезона в клубе, питомец приболел, соседи жалуются,
// увлечение остывает (и мысль 277.1), совет взрослому ребёнку, внуки на выходные; просьба одолжить (344) с причиной.
//   node tools/verify451_events.js            — с индексом цен 294
//   INF=off node tools/verify451_events.js    — без индекса
//   BASE=1 — index.html без events451*.js: проверки нового поведения падают.
//   DOCS=1 — без браузера: копия текстов для владелицы docs/plans/events/texts-451.md.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__ev451On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="events451(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['fix425', 'ev449', 'ev450', 'ev451', 'money344'], index = INDEX } = {}) {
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
  window.__force = v => { const R = Math.random; Math.random = () => v; return () => { Math.random = R; }; };
  window.__clearCat = () => { const f = catalogState245(); f.events = []; f.cooldowns = {}; if (s.ev450) { s.ev450.news = []; s.ev450.last = -100; } };
  window.__partner = () => { for (const p of s.people) if (p.role === 'Партнер') p.role = 'Знакомый'; const P = __person('Партнер', 70, s.age, 'm'); P.role = 'Партнер'; P.cohabit = true; P.city18 = residenceCity(); P.country = s.country; return P; };
  window.__friend = (bond = 70) => { const p = __person('Друг', bond, s.age, 'f'); p.role = 'Друг'; p.country = s.country; p.social17 = { meetings: 8, circles: ['work:x450'], last: s.clock.ticks }; return p; };
  // Частота: сколько раз событие предлагается за N месяцев (тик идёт, окна не копятся; новости 450 доходят до решения).
  window.__rate = (id, N = 240) => { let n = 0; const st = catalogState245(); const t0 = s.clock.ticks; const R = Math.random; let x = 450; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
    try { for (let i = 0; i < N; i++) { s.clock.ticks = t0 + i; st.events = st.events.filter(q => false); st.cooldowns = {}; st.lastMonth = -1; if (s.family54) s.family54.retry = {}; catalogMonth245(); if (st.events.some(q => q.event === id)) n++; } } finally { Math.random = R; s.clock.ticks = t0; st.events = []; st.cooldowns = {}; if (s.ev450) { s.ev450.news = []; s.ev450.last = -100; } }
    return n; };
  window.__clear451 = () => { const f = catalogState245(); f.events = []; f.cooldowns = {}; if (s.ev451) { s.ev451.def = []; s.ev451.loan = -100; for (const r of Object.values(s.ev451.hs || {})) { delete r.ask; } } if (s.money344) s.money344.req = null; };
  // Частота своего события: сколько раз предложено за N месяцев (окна не копятся, паузы сбрасываются).
  window.__rate451 = (id, N = 240) => { let n = 0; const H0 = JSON.stringify(s.hobbies || {}), Z0 = JSON.stringify(s.ev451?.hs || {}); const st = catalogState245(); const t0 = s.clock.ticks; const R = Math.random; let x = 451; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
    try { for (let i = 0; i < N; i++) { s.clock.ticks = t0 + i; st.events = []; st.cooldowns = {}; st.lastMonth = -1; s.hobbies = JSON.parse(H0); if (s.ev451) { s.ev451.hs = JSON.parse(Z0); s.ev451.loan = -100; } if (s.money344) s.money344.req = null; catalogMonth245(); if (st.events.some(q => q.event === id)) n++; } }
    finally { Math.random = R; s.clock.ticks = t0; s.hobbies = JSON.parse(H0); if (s.ev451) s.ev451.hs = JSON.parse(Z0); __clear451(); }
    return n; };
  window.__offer = (id, extra = {}) => { __clear451(); __fresh(); const b = typeof bind451 === 'function' ? bind451(id) : null; if (!b) return null; Object.assign(b, extra, { e451: 1 }); b.d451 = text451(b, T451.ev[id].text); return catalogOffer245(id, b); };
  window.__resolve = q => { const t0 = s.clock.ticks; s.clock.ticks = q.due; try { catalogResolve245(q); } finally { s.clock.ticks = t0; } };
};
function docs() {
  const vm = require('vm'), c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'events451-data.js'), 'utf8').replace(/^const /mg, 'var '), c);
  const T = c.T451, L = [];
  L.push('# Тексты 451 «События каталога III»', '', 'Копия для владелицы, собрана из events451-data.js (`DOCS=1 node tools/verify451_events.js`). {N} — имя, {pet} — кличка, {м|ж} — по полу человека.', '');
  for (const [k, D] of Object.entries(T.ev)) {
    L.push('## ' + k + ' «' + D.title + '»', '', '- Окно: ' + D.text);
    if (D.topics) L.push('- О чём: ' + D.topics.join('; '));
    L.push('- Кнопки: ' + D.opts.map(o => '«' + o + '»').join(', '));
    for (const [r, t] of Object.entries(D.res)) L.push('  - итог «' + r + '»: ' + t);
    L.push('');
  }
  L.push('## Просьба одолжить (344)', '', '- Запись: ' + T.loan.rec, '- В окне 344: ' + T.loan.lead, '- Причины: ' + T.loan.why.join('; '), '');
  L.push('## Мысль «давно не брались за увлечение»', '', ...T.th.hob.map(t => '- ' + t), '- Кнопка: «' + T.th.act + '»', '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/events/texts-451.md'), L.join('\n') + '\n');
  console.log('docs/plans/events/texts-451.md — готово');
}
if (process.env.DOCS === '1') { docs(); process.exit(0); }

const IDS = ['E0105', 'E0106', 'E0107', 'E0108', 'E0109', 'E0110', 'E0111', 'E0112', 'E0113', 'E0114'];
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без events451*.js' : 'код: events451.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('events451.js'), d = order.indexOf('events451-data.js'), f = order.indexOf('fixes27590.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && order[d - 1] === 'events450.js' && j < f && ORD.tail(order, j, f), '0. events451-data.js и events451.js — сразу после events450.js, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('events451.js') && off.includes('events451-data.js') && JSON.stringify(off) === JSON.stringify(off.slice().sort()), '0. offline-assets.json: файлы есть, порядок');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 319), '0. кэш 317.319 и новее'); /* 541: ver454 */
      check(BASE || +(/name:'(\d+)'/.exec(fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8')) || [0, 0])[1] >= 451, '0. build414 — 451 и новее'); /* 541: без потолка кэша */
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'events451.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /События каталога III с 451/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-451.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/events/texts-451.md')), '0. CLAUDE.md, CHANGES-451.txt и копия текстов');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['fix425', 'ev449', 'ev450', 'money344'], index, country: 'de' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __adult({ age: 48 }); const P = __partner(); const c = __kid(0, 'm', P); c.age = 24; const g = __kid(0, 'f'); delete c.bio27; delete g.bio27; g.role = 'Внучка'; g.parentId = c.id; c.parentId = P.id; familyState27(); g.age = 4; __friend();
          s.pets = [{ id: 'dog451', kind: 'dog', name: 'Рекс', sex38: 'm', months: 20, withYou: 6, trait: petKinds.dog.traits[0], bond: 60, alive: true, life: 150, lastCare: -1, notes: [] }]; try { petHousehold183(s.pets[0]); } catch (e) {}
          s.hobbies = { music: { interest: 80, sessions: 6, skill: 30 } };
          for (let i = 0; i < 24; i++) { for (const it of decisionItems24().filter(x => x?.ref?.kind === 'catalog245')) { try { openDecision24('catalog245', it.ref.id); const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); } catch (e) {} __close(); } __mon(); }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), n: catalog245.events.length };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.n === b.r.n, '1. флаг выключен: s и каталог — как без events451*.js (24 мес., взрослый сын с внучкой, собака, увлечение)', a.r.error || b.r.error || { n: [a.r.n, b.r.n] });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(EXTRA);
    const freq = [];

    // ---------- 2. Частота ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 50 }); const P = __partner(); const c = __kid(0, 'm', P); c.age = 26; c.bond = 70; const g = __kid(0, 'f'); delete c.bio27; delete g.bio27; g.role = 'Внучка'; g.parentId = c.id; c.parentId = P.id; familyState27(); g.age = 5; __friend();
        s.pets = [{ id: 'dog451', kind: 'dog', name: 'Рекс', sex38: 'm', months: 20, withYou: 6, trait: petKinds.dog.traits[0], bond: 60, alive: true, life: 150, lastCare: -1, notes: [] }]; try { petHousehold183(s.pets[0]); } catch (e) {}
        s.hobbies = { music: { interest: 80, sessions: 6, skill: 30 } };
        // творческий заказ в работе
        const o = { id: 'o451', title: 'Обложка для сборника', track: 'illustration', country: s.country, hours: 4, duration: 3, fee: 50000 };
        const t = task16('creativeWork47', o.title, 3, { track: o.track, title47: o.title, country47: s.country, offer47: o }, 4); t.state = 'active'; t.progress = 1;
        // клуб
        window.clubLanguage19 = () => true; const ct = Object.keys(clubsCatalog19)[0]; clubState19().memberships.push({ id: 'club451', type: ct, status: 'active', country: s.country, city: residenceCity(), sessions: 6, progress: 0, roster: [] });
        __clear451(); __mon(); // снимок учёта увлечений
        if (s.ev451) s.ev451.hs.music.t = s.clock.ticks - 13;
        const out = {}; for (const id of ['E0106', 'E0107', 'E0108', 'E0109', 'E0110', 'E0111', 'E0112', 'E0113', 'E0114']) out[id] = __rate451(id);
        out.ids = catalog245.events.filter(e => /^E01(0[5-9]|1[0-4])$/.test(e.id)).length;
        return out;
      });
      note(JSON.stringify(r));
      for (const id of ['E0106', 'E0107', 'E0108', 'E0109', 'E0110', 'E0111', 'E0112', 'E0113', 'E0114']) freq.push([id, r[id]]);
      check(!r.error && r.ids === 10 && ['E0106', 'E0107', 'E0108', 'E0109', 'E0110', 'E0111', 'E0112', 'E0113', 'E0114'].every(id => r[id] > 0), '2. все девять событий приходят (было — ни одного)', r);
    }

    // ---------- 3. Каждое событие: окно, выбор, итог ----------
    {
      const r = await ev(pg, () => {
        if (typeof bind451 !== 'function') return { base: true };
        const out = {}; const CAP = window.capacity; window.capacity = () => (typeof totalHours === 'function' ? totalHours() : 0) + 40;
        const W = window.week276; window.week276 = () => ({ ...W(), free: 40 }); const G = window.gate276; window.gate276 = () => true;
        const pick = { E0106: [0, /^Сразу показать/], E0107: [0, /^Задержаться/], E0108: [1, /^Попросить доплату/], E0109: [0, /^Готовиться к выступлению/], E0110: [0, /^К ветеринару/], E0111: [0, /^Позаниматься/], E0112: [0, /^Вернуться к занятиям/], E0113: [1, /^Отговаривать/], E0114: [0, /^Посидеть с внуками/] };
        for (const id of Object.keys(pick)) {
          const co = s.job?.company18, perf0 = co?.performance, mgr0 = co?.manager, cash0 = s.cash, task = s.clock.tasks.find(t => t.id && t.offer47?.id === 'o451'), dur0 = task?.duration, fee0 = task?.offer47?.fee;
          const pet = s.pets[0], cond0 = pet?.care39?.condition ?? 100, h0 = { ...(s.hobbies.music || {}) };
          if (id === 'E0112' && s.ev451) { s.ev451.hs.music.t = s.clock.ticks - 13; delete s.ev451.hs.music.ask; delete s.ev451.hs.music.off; }
          const q = __offer(id); if (!q) { out[id] = 'нет предложения: ' + JSON.stringify([bind451(id), s.ev451?.hs, s.hobbies, clubState19().memberships.map(m => [m.status, m.sessions, clubLocal19(m), m.blocked]), s.age, catalogAvailable245()]); continue; }
          const log0 = (s.log.find(e => e.title === T451.ev[id].title) || {}).text || '';
          openDecision24('catalog245', q.id); const win = __modal(), labels = __labels();
          const rnd = __rand(); const clicked = __click(pick[id][1]); const used = rnd(); __close();
          if (q.status === 'scheduled') { s.clock.fatigue = 10; __fresh(); __resolve(q); }
          const lastLogs = s.log.filter(e => e.title === T451.ev[id].title).slice(0, 2).map(e => e.text);
          out[id] = { win, labels, clicked, used, status: q.status, log0, lastLogs,
            perf: [perf0, co?.performance], mgr: [mgr0, co?.manager], cash: [cash0, s.cash], dur: [dur0, task?.duration], fee: [fee0, task?.offer47?.fee], cond: [cond0, pet?.care39?.condition], hob: [h0.sessions, s.hobbies.music?.sessions, h0.interest, s.hobbies.music?.interest] };
        }
        window.capacity = CAP; window.week276 = W; window.gate276 = G; __clear451();
        return out;
      });
      note(JSON.stringify(r).slice(0, 3500));
      const ids = ['E0106', 'E0107', 'E0108', 'E0109', 'E0110', 'E0111', 'E0112', 'E0113', 'E0114'];
      check(!r.error && (BASE || ids.every(id => r[id]?.clicked && r[id].status === 'resolved' && r[id].labels.length >= 3 && r[id].lastLogs.length && ![r[id].win, r[id].log0, ...r[id].labels, ...r[id].lastLogs].some(t => /[{}]|undefined|null|NaN/.test(t)))), '3. каждое событие: окно, выбор, итог без пустых подстановок', r);
      check(!r.error && (BASE || ids.every(id => r[id]?.used === 0)), '3. выбор не тратит Math.random', ids.map(id => r[id]?.used));
      check(!r.error && (BASE || r.E0106?.perf?.[1] > r.E0106?.perf?.[0] && r.E0107?.perf?.[1] > r.E0107?.perf?.[0]), '3. руководитель и дедлайн: результаты работы растут после месяца', [r.E0106?.perf, r.E0107?.perf]);
      check(!r.error && (BASE || r.E0108?.dur?.[1] === r.E0108?.dur?.[0] + 1 && (r.E0108.fee[1] === r.E0108.fee[0] || r.E0108.fee[1] === Math.round(r.E0108.fee[0] * 1.15))), '3. правки: заказ на месяц дольше, гонорар — тем же путём (выше при согласии)', r.E0108);
      check(!r.error && (BASE || r.E0110?.cash?.[1] < r.E0110?.cash?.[0] && r.E0110.cond[1] >= r.E0110.cond[0]), '3. ветеринар: деньги по кнопке, питомцу лучше', r.E0110);
      check(!r.error && (BASE || r.E0112?.hob?.[1] === r.E0112?.hob?.[0] + 1 && r.E0112.hob[3] > r.E0112.hob[2] - 1), '3. вернуться к увлечению: занятие и интерес', r.E0112?.hob);
    }

    // ---------- 4. Защита проекта после E0001 ----------
    {
      const r = await ev(pg, () => {
        const prog = programs16.find(p => p.country === s.country && p.city === residenceCity()); if (!prog) return { skip: 'нет программы в городе' };
        __clear451(); s.job = null; path16().study = { id: 'study451', program: prog.id, payer: 'self', application: 'app451', status: 'active', grades: 60 };
        const W = window.week276; window.week276 = () => ({ ...W(), free: 40 }); const G = window.gate276; window.gate276 = () => true; const CAP = window.capacity; window.capacity = () => (typeof totalHours === 'function' ? totalHours() : 0) + 40;
        __fresh(); const q = catalogOffer245('E0001', { study: 'study451', program: prog.id, application: 'app451' }); if (!q) { window.week276 = W; window.gate276 = G; window.capacity = CAP; return { skip: 'нет E0001' }; }
        const back = __force(0); catalogChoice245(q.id, 'E0001_C01'); back();
        const out = { st1: q.status, op: q.operation };
        __resolve(q); out.proj = (path16().study.projects246 || []).length; out.def = JSON.stringify(s.ev451?.def || []);
        const g0 = path16().study.grades;
        if (s.ev451?.def?.length) { const t0 = s.clock.ticks; s.clock.ticks = s.ev451.def[0].due; catalogState245().lastMonth = -1; catalogState245().cooldowns = {}; __fresh(); const bk = __force(.99); try { catalogMonth245(); } finally { bk(); } const d = catalogState245().events.find(x => x.event === 'E0105'); out.offered = !!d;
          if (d) { openDecision24('catalog245', d.id); out.labels = __labels(); out.win = __modal(); __click(/^Готовиться к защите/); __close(); out.st2 = d.status; __resolve(d); out.st3 = d.status; out.res = s.log.filter(e => e.title === 'Защита проекта').slice(0, 2).map(e => e.text); }
          s.clock.ticks = t0; }
        out.grades = [g0, path16().study.grades];
        window.week276 = W; window.gate276 = G; window.capacity = CAP; path16().study = null; __clear451();
        return out;
      });
      note(JSON.stringify(r).slice(0, 1500));
      check(!r.error && (r.skip || BASE || r.offered && r.st2 === 'scheduled' && r.st3 === 'resolved' && r.grades[1] !== r.grades[0] && (r.labels || []).length === 3), '4. проект E0001 → через месяц «Защита проекта»; подготовка — оценка учёбы меняется', r);
    }

    // ---------- 5. Увлечение остывает и мысль; просьба одолжить ----------
    {
      const r = await ev(pg, () => {
        if (typeof bind451 !== 'function') return { base: true };
        const out = {};
        s.hobbies = { music: { interest: 60, sessions: 6, skill: 30 } }; s.ev451.hs = { music: { n: 6, t: s.clock.ticks - 13 } };
        const i0 = s.hobbies.music.interest; hobbyTrack451(); out.decay = [i0, s.hobbies.music.interest];
        const L = candidateList2771().filter(x => x.src === 'hob451'); out.th = L.length; if (L[0]) { const m = L[0].make(); out.thText = m.text; out.acts = acts2771({ src: 'hob451', ...m }).map(a => a.label); out.still = still2771({ src: 'hob451', ...m }); }
        // просьба одолжить
        __clear451(); const fr = s.people.find(p => p.role === 'Друг'); if (fr) { fr.inner.trust = 80; fr.privateCash = 0; fr.country = s.country; fr.city18 = residenceCity(); if (fr.social17) fr.social17.inactive = false; fr.alive = true; }
        s.cash = c().cost * 5; const tk = s.clock.ticks; let made = null;
        for (let i = 0; i < 400 && !made; i++) { s.clock.ticks = tk + i; if (fr && typeof touchContact27527 === 'function') try { touchContact27527(fr, true); } catch (e) {} s.ev451.loan = -100; if (s.money344) s.money344.req = null; loanMonth451(); if (s.money344?.req?.why451) made = s.money344.req; }
        if (!made && fr) out.loanWhy = [loanWhy344('player', fr, askAmt344(fr)), askAmt344(fr), typeof on344 === 'function' && on344(), catalogFriend245(fr), fr.age, s.cash, fr.alive, fr.role, fr.social17?.inactive, fr.country, s.country, fr.city18, residenceCity()];
        out.loan = made && { why: made.why451, amt: made.amt, rec: (s.log.find(e => /^Просьба одолжить/.test(e.title)) || {}).text };
        if (made) { s.clock.ticks = made.t; try { lendMenu344(made.id); out.card = __modal(); } catch (e) { out.card = 'ошибка ' + e; } __close(); }
        s.clock.ticks = tk; if (s.money344) s.money344.req = null;
        return out;
      });
      note(JSON.stringify(r).slice(0, 1200));
      check(!r.error && (BASE || r.decay[1] < r.decay[0] && r.th >= 1 && /музык|Музык/.test(r.thText || '') && (r.acts || []).length === 1 && r.still === true), '5. увлечение без занятий: интерес гаснет, мысль с кнопкой', r);
      check(!r.error && (BASE || r.loan && /Деньги нужны/.test(r.card || '') && !/[{}]|undefined/.test(r.loan.rec || '')), '5. просьба одолжить: запрос 344 с причиной, в окне 344 — причина', r.loan || r.card);
    }

    console.log('\nЧастота за 240 мес. (контрольная жизнь, BASE — 0): ' + freq.map(([k, v]) => k + ' ' + v).join(' · '));
    const bad = await ev(pg, () => __bad());
    check(Array.isArray(bad) && !bad.length, 'нет NaN и бесконечностей в s', bad);
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'сбой теста', String(e.stack || e).slice(0, 800)); }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
