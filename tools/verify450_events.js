// Проверки сборки 450 «События каталога II» (events450.js): E0052 — спор о делах, когда в паре правда неравно,
// со своей развязкой; тексты 21 события каталога живым языком; E0081 — и кошки; «новость → решение» E0101–E0104.
// Частота — до и после (BASE=1).
//   node tools/verify450_events.js            — с индексом цен 294
//   INF=off node tools/verify450_events.js    — без индекса
//   BASE=1 — index.html без events450*.js: проверки нового поведения падают.
//   DOCS=1 — без браузера: копия текстов для владелицы docs/plans/events/texts-450.md.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__ev450On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="events450(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['fix425', 'ev449', 'ev450'], index = INDEX } = {}) {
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
};
function docs() {
  const vm = require('vm'), c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'events450-data.js'), 'utf8').replace(/^const /mg, 'var '), c);
  const T = c.T450, L = [];
  L.push('# Тексты 450 «События каталога II»', '', 'Копия для владелицы, собрана из events450-data.js (`DOCS=1 node tools/verify450_events.js`). {N} — имя, {м|ж} — по полу человека.', '');
  L.push('## E0052 «Спор о распределении дел»', '', '- Окно: ' + T.e0052.t);
  for (const [k, v] of Object.entries(T.e0052.why)) L.push('  - повод «' + k + '»: ' + v);
  L.push('- Кнопки: ' + ['more', 'equal', 'explain', 'hours', 'no'].map(k => '«' + T.e0052.opt[k] + '»').join(', '));
  for (const [k, v] of Object.entries(T.e0052.res)) L.push('  - итог «' + k + '»: ' + v);
  L.push('', '## E0081 — кошка', '', '- ' + T.cat.t, '- Чему учится: ' + T.cat.tricks.join('; '));
  for (const [k, v] of Object.entries(T.cat.out)) L.push('  - ' + k + ': ' + v);
  L.push('', '## Тексты 21 события каталога', '');
  for (const [k, v] of Object.entries(T.text)) { L.push('**' + k + '.** ' + v); for (const [o, t] of Object.entries(T.out)) if (o.startsWith(k + '_')) L.push('  - ' + o.replace(k + '_', '') + ': ' + t); L.push(''); }
  L.push('## Строки обработчиков', '');
  for (const [a, b] of Object.entries(T.lines)) L.push('- «' + a + '» → «' + b + '»');
  L.push('', '## «Новость → решение»', '');
  for (const [k, D] of Object.entries(T.news)) {
    L.push('### ' + k + ' «' + D.title + '»', '', '- Новость (' + D.newsTitle + '): ' + D.news, '- Решение: ' + D.text, '- Кнопки: ' + D.opts.map(o => '«' + o + '»').join(', '));
    for (const [r, t] of Object.entries(D.res)) L.push('  - итог «' + r + '»: ' + t);
    L.push('');
  }
  fs.writeFileSync(path.join(ROOT, 'docs/plans/events/texts-450.md'), L.join('\n') + '\n');
  console.log('docs/plans/events/texts-450.md — готово');
}
if (process.env.DOCS === '1') { docs(); process.exit(0); }

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без events450*.js' : 'код: events450.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('events450.js'), d = order.indexOf('events450-data.js'), f = order.indexOf('fixes27590.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && order[d - 1] === 'events449.js' && j < f && ORD.tail(order, j, f), '0. events450-data.js и events450.js — сразу после events449.js, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('events450.js') && off.includes('events450-data.js') && JSON.stringify(off) === JSON.stringify(off.slice().sort()), '0. offline-assets.json: файлы есть, порядок');
      check(BASE || /life-offline-317\.(31[1-9]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш 317.311 и новее');
      check(BASE || /name:'(?:(45\d|4[6-9]\d)|[5-9]\d\d)',title:'[^']+',cache:'317\.(31[1-9]|3[2-9]\d)'/.test(fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8')), '0. build414 — 450 и новее');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'events450.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
      check(BASE || /События каталога II с 450/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-450.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/events/texts-450.md')), '0. CLAUDE.md, CHANGES-450.txt и копия текстов');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['fix425', 'ev449'], index, country: 'de' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __adult({ age: 30 }); const P = __partner(); __kid(0, 'f', P); __friend();
          s.workHours = 50;
          s.pets = [{ id: 'cat450', kind: 'cat', name: 'Мурка', sex38: 'f', months: 10, withYou: 6, trait: petKinds.cat.traits[0], bond: 60, alive: true, life: 150, lastCare: -1, notes: [] }]; try { petHousehold183(s.pets[0]); } catch (e) {}
          s.hobbies = { music: { interest: 80, sessions: 6, skill: 30 } };
          for (let i = 0; i < 24; i++) { for (const it of decisionItems24().filter(x => x?.ref?.kind === 'catalog245')) { try { openDecision24('catalog245', it.ref.id); const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); } catch (e) {} __close(); } __mon(); }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), t: catalog245.events.find(e => e.id === 'E0034').text, n: catalog245.events.length };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.t === b.r.t && a.r.n === b.r.n, '1. флаг выключен: s, тексты и каталог — как без events450*.js (24 мес., партнёр с малышом, кошка, друг)', a.r.error || b.r.error || { t: [a.r.t, b.r.t], n: [a.r.n, b.r.n] });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(EXTRA);
    const freq = [];

    // ---------- 2. E0052: когда в паре неравно ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat(); const P = __partner(); const k = __kid(0, 'f', P);
        const out = { why: typeof reason450 === 'function' ? reason450(P) : null, rBaby: __rate('E0052') };
        k.age = 4; s.workHours = 40; out.rNone = __rate('E0052');
        s.workHours = 50; out.whyOver = typeof reason450 === 'function' ? reason450(P) : null; out.rOver = __rate('E0052');
        k.age = 0; s.workHours = 40;
        if (typeof reason450 !== 'function') return out;
        const x = e52text450(P, 'baby', 't');
        __fresh();
        const q = catalogOffer245('E0052', { person: P.id, oldChores: .5, why450: 'baby', e450: 1, d27522: x.text, what450: x.what }); out.off = !!q;
        if (!q) return out;
        out.log = (s.log.find(e => e.title === 'Спор о распределении дел') || {}).text;
        openDecision24('catalog245', q.id); out.labels = __labels(); out.win = __modal(); out.disabled = /Неделя не сходится/.test(out.win);
        __close();
        const W = window.week276; window.week276 = () => ({ ...W(), free: 30 });
        openDecision24('catalog245', q.id);
        const t0 = P.inner.strain; const rnd = __rand();
        __click(/^Согласиться: взять больше/); out.rand = rnd();
        window.week276 = W;
        out.after = { chores: householdDeal54()?.chores, status: q.status, strain: [t0, P.inner.strain], log: (s.log.find(e => /75%/.test(e.text)) || {}).text, mem: (P.memories || []).slice(-1) };
        __close();
        // поровну: число на кнопке = исход
        __clearCat(); family54().retry = {}; family54().agreements[P.id].chores = .25;
        const q2 = catalogOffer245('E0052', { person: P.id, oldChores: .25, why450: 'share', e450: 1, d27522: 'текст', what450: 'стирка' });
        if (q2) {
          openDecision24('catalog245', q2.id);
          const btn = [...document.querySelectorAll('#modal button')].find(b => /^Предложить делить поровну/.test(b.textContent));
          out.hint = btn?.textContent; const p = e52odds450(q2, 'equal'), ok = chance436('450|e52|equal|' + q2.id, p).ok;
          btn && btn.click(); out.eq = { ok, chores: householdDeal54()?.chores, pct: Math.round(p * 100) };
          __close();
        }
        // перегрузка: кнопка про часы
        __clearCat(); family54().retry = {}; family54().agreements[P.id].chores = .5; k.age = 3; s.workHours = 50;
        const q3 = catalogOffer245('E0052', { person: P.id, oldChores: .5, why450: 'over', e450: 1, d27522: 'текст', what450: 'стирка' });
        if (q3) { openDecision24('catalog245', q3.id); out.overLabels = __labels(); __close(); }
        __clearCat(); family54().retry = {};
        const q4 = catalogOffer245('E0052', { person: P.id, oldChores: .5, why450: 'over', e450: 1, d27522: 'текст', what450: 'стирка' });
        out.direct = q4 ? [catalogChoice245(q4.id, 'E0052_C03'), q4.status, typeof catKnown352 === 'function' && catKnown352('E0101')] : null;
        s.workHours = 40; __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 1400));
      freq.push(['E0052 · малыш', r.rBaby], ['E0052 · перегрузка', r.rOver], ['E0052 · ровно (без повода)', r.rNone]);
      check(!r.error && r.rBaby > 0 && r.rOver > 0 && r.rNone === 0, '2. E0052 приходит при малыше и перегрузке, без повода — нет (было — никогда)', r);
      check(!r.error && (BASE || r.why === 'baby' && r.whyOver === 'over'), '2. повод: малыш, перегрузка', r);
      check(!r.error && (BASE || r.off && /малыш/.test(r.win || '') && (r.labels || []).some(l => /^Согласиться: взять больше/.test(l)) && (r.labels || []).some(l => /^Объяснить/.test(l)) && r.disabled), '2. окно: повод, свои варианты; «взять больше» серая, когда неделя не сходится', r);
      check(!r.error && (BASE || r.after?.chores === .75 && r.after.status === 'resolved' && r.after.strain[1] < r.after.strain[0] && /75%/.test(r.after.log || '') && r.rand === 0), '2. «взять больше»: доля 75%, напряжение ниже, запись, Math.random не тратится', r.after);
      check(!r.error && (BASE || r.eq && new RegExp(r.eq.pct + '%').test(r.hint || '') && (r.eq.ok ? r.eq.chores === .5 : r.eq.chores === .25)), '2. «поровну»: число на кнопке = исход', r.eq);
      check(!r.error && (BASE || (r.overLabels || []).some(l => /Пообещать сократить рабочие часы/.test(l))), '2. перегрузка: «пообещать сократить часы»', r.overLabels);
      check(!r.error && (BASE || r.direct && r.direct[0] === true && r.direct[1] === 'resolved' && r.direct[2] === true), '2. прямой catalogChoice245 (стенд) — тот же исход; E0101 для 352 — известное событие', r.direct);
    }

    // ---------- 3. Тексты 21 события ----------
    {
      const r = await ev(pg, () => {
        const e = id => catalog245.events.find(x => x.id === id), o = id => { for (const x of catalog245.events) for (const c of x.choices) for (const y of c.outcomes) if (y.id === id) return y; };
        const out = { t34: e('E0034').text, t95: o('E0095_C02_alternative')?.text, all: 0, ty: [] };
        if (typeof T450 !== 'undefined') for (const x of catalog245.events) if (T450.text[x.id]) { if (x.text === T450.text[x.id]) out.all++; }
        for (const x of catalog245.events) for (const c of x.choices) for (const y of c.outcomes) if (/(^|[^А-Яа-яЁё])(ты|тебя|тебе|твой|твоё|твоя)([^А-Яа-яЁё]|$)/i.test(y.text) && !/«/.test(y.text)) out.ty.push(y.id);
        // присваивание поверх (как 275.22) — честное
        const E = e('E0057'), keep = E.text; E.text = 'временно'; out.tmp = E.text; E.text = keep; out.back = E.text === keep;
        // строка обработчика
        __fresh(); log('Проверка 450', 'Запланированное занятие или помощь не состоялись: обстоятельства изменились.', 'Быт'); out.line = (s.log.find(e => e.title === 'Проверка 450') || {}).text;
        return out;
      });
      note(JSON.stringify(r).slice(0, 700));
      check(!r.error && (BASE || r.all === 21 && /Можно и порадоваться/.test(r.t34) && !/Получатель/.test(r.t95 || '')), '3. тексты всех 21 события — живым языком', r);
      check(!r.error && !r.ty.length, '3. нигде нет «ты» вне «ёлочек»', r.ty);
      check(!r.error && r.tmp === 'временно' && r.back, '3. временная подмена текста (275.22) работает и возвращается', r);
      check(!r.error && (BASE || r.line === 'Запланированное не состоялось: обстоятельства изменились.'), '3. строки обработчиков — живым языком', r.line);
    }

    // ---------- 4. E0081: кошка ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat(); for (const p of s.people) if (p.role === 'Партнер') p.role = 'Знакомый';
        const p = { id: 'cat450', kind: 'cat', name: 'Мурка', sex38: 'f', months: 14, withYou: 6, trait: petKinds.cat.traits[0], bond: 60, alive: true, life: 150, lastCare: -1, notes: [] };
        s.pets = [p]; try { petHousehold183(p); } catch (e) {}
        const out = { home: petAtHome183(p), r81: __rate('E0081') };
        p.months = 70; out.old = __rate('E0081', 120); p.months = 14;
        if (typeof catBind450 !== 'function') return out;
        __fresh(); const q = catalogOffer245('E0081', catBind450()); out.off = !!q;
        if (!q) return out;
        out.text = extraText27522(q); out.log = (s.log.find(e => /Мурка вдруг начала/.test(e.text)) || {}).text;
        __fresh(); const back = __force(0); catalogChoice245(q.id, 'E0081_C01'); back();
        out.res = (s.log.find(e => /мурлычет/.test(e.text)) || {}).text; out.note = p.notes.slice(-1)[0];
        __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 800));
      freq.push(['E0081 · кошка год с небольшим', r.r81]);
      check(!r.error && r.home && r.r81 > 0 && r.old === 0, '4. молодая кошка дома: «освоила» приходит; взрослая — нет', r);
      check(!r.error && (BASE || r.off && /Мурка вдруг начала/.test(r.text || '') && /мурлычет/.test(r.res || '') && /Научилась/.test(r.note || '')), '4. тексты про кошку: окно, итог, заметка', r);
    }

    // ---------- 5. «Новость → решение» ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 34 }); __clearCat(); for (const p of s.people) if (p.role === 'Партнер') p.role = 'Знакомый';
        const fr = __friend(); s.hobbies = { music: { interest: 80, sessions: 6, skill: 30 } };
        const out = {};
        if (typeof newsBind450 !== 'function') {
          // BASE: событий нет
          out.ids = ['E0101', 'E0102', 'E0103', 'E0104'].filter(id => catalog245.events.some(e => e.id === id)); return out;
        }
        // частота: новости и решения за 240 месяцев без сброса журнала новостей
        { s.pets = []; const st = catalogState245(), t0 = s.clock.ticks, R = Math.random; let x = 7, news = 0, dec = 0; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
          try { for (let i = 0; i < 240; i++) { s.clock.ticks = t0 + 1 + i; const n0 = s.ev450?.news?.length || 0; st.events = []; st.lastMonth = -1; catalogMonth245(); if ((s.ev450?.news?.length || 0) > n0) news++; if (st.events.some(q => q.e450n)) dec++; st.events = []; } }
          finally { Math.random = R; s.clock.ticks = t0; } out.news = news; out.dec = dec; out.avail = catalogAvailable245(); out.trip = travelActive52(); out.z = JSON.stringify(s.ev450); __clearCat(); }
        out.each = {}; const CAP = window.capacity; window.capacity = () => (typeof totalHours === 'function' ? totalHours() : 0) + 30; s.pets = [];
        for (const id of ['E0101', 'E0102', 'E0103', 'E0104']) {
          __clearCat(); const b = newsBind450(id); if (!b) { out.each[id] = 'нет привязки'; continue; }
          b.d450 = newsFill450(b, T450.news[id].text);
          __fresh(); const q = catalogOffer245(id, { ...b, e450n: 1 }); if (!q) { out.each[id] = 'нет предложения'; continue; }
          
          const pick = { E0101: /^Посмотреть вакансии/, E0102: /^Встретиться/, E0103: /^Сходить на открытие/, E0104: /^Подписать и помочь/ }[id];
          openDecision24('catalog245', q.id); const log0 = __modal(); const labels = __labels(); const clicked = __click(pick);
          for (let i = 0; i < 2 && q.status === 'scheduled'; i++) { s.clock.fatigue = 10; __fresh(); __mon(); }
          out.each[id] = { log0, labels, clicked, status: q.status, last: s.log.filter(e => e.title === T450.news[id].title).slice(0, 2).map(e => e.text) };
        }
        window.capacity = CAP; __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 2200));
      freq.push(['новости E0101–E0104', r.news], ['решения по новостям', r.dec]);
      check(!r.error && (BASE ? !(r.ids || []).length : r.news > 0 && r.dec > 0), '5. новости приходят и доходят до решения', r);
      const each = r.each || {};
      check(!r.error && (BASE || ['E0101', 'E0102', 'E0103', 'E0104'].every(id => each[id]?.status === 'resolved' && each[id].labels.length >= 2 && ![each[id].log0, ...each[id].labels, ...each[id].last].some(t => /[{}]|undefined|null/.test(t)) && each[id].last.length)), '5. каждое из четырёх: окно, выбор, итог без пустых подстановок', each);
      check(!r.error && (BASE || /реорганизац/.test(each.E0101?.log0 || '') && /переезжать/.test(each.E0102?.log0 || '')), '5. окно решения — свой текст с подстановками', each);
    }

    console.log('\nЧастота за 240 мес. (контрольная жизнь): ' + freq.map(([k, v]) => k + ' ' + v).join(' · '));
    const bad = await ev(pg, () => __bad());
    check(Array.isArray(bad) && !bad.length, 'нет NaN и бесконечностей в s', bad);
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'сбой теста', String(e.stack || e).slice(0, 800)); }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
