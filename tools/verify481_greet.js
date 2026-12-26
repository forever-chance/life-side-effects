// Проверки сборки 481 «Поздравления без календаря» (greet481-data.js, greet481.js): годовщины свадьбы, свой день
// рождения, дни рождения своих детей и «Прибавка за стаж» — в «Истории» только в круглые и особые даты; остальное — тихо
// (деньги и отношения прежние), в «Итогах года» — одна фраза.
//   node tools/verify481_greet.js            — с индексом цен 294
//   INF=off node tools/verify481_greet.js    — без индекса
//   BASE=1 — index.html без greet481*: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__greet481On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="greet481(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 481, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['wed359', 'bday361', 'fix413', 'greet481'], index = INDEX } = {}) {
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
  window.__mon = () => {
    __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
    if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
  };
  window.__mk = (age = 29, o = {}) => {
    for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Бывший партнер'; p.married = false; p.cohabit = false; }
    const P = __person('Партнер', 80, age, 'm'); P.birthMonth = s.clock.month; P.inner.trust = 85; P.inner.strain = 3; P.inner.affection = 60; P.character43 = { ids: [] };
    if (o.married) { P.married = true; P.wed359 = { t: s.clock.ticks - o.married * 12 }; }
    if (!s.wed359) __month();
    if (o.pt != null) s.wed359.pt[P.id] = s.clock.ticks - o.pt;
    return P;
  };
  window.__logs = re => s.log.filter(e => re.test(e.title));
  // Записи, появившиеся после отметки.
  window.__mark = () => new Set(s.log);
  window.__new = m => s.log.filter(e => !m.has(e)).map(e => e.title);
  window.__item = id => decisionItems24().find(i => i?.ref && i.ref.id === id) || null;
  // Личная дата 359: открыть пункт и нажать кнопку.
  window.__pd = (key, re) => {
    const it = __item(key); if (!it) return { no: key, items: decisionItems24().map(i => i.ref?.kind + ':' + i.ref?.id) };
    const m = __mark(), P = s.people.find(p => p.id === it.q.person), a0 = P.inner.affection, st0 = P.inner.strain, c0 = s.cash;
    openDecision24('w359', key); const ok = __click(re); __close();
    return { ok, rec: __new(m), aff: [a0, P.inner.affection], strain: [st0, P.inner.strain], spent: Math.round(c0 - s.cash), dt: s.wed359.dt[key] };
  };
  window.__pdKey = (kind, P) => (decisionItems24().find(i => i?.ref?.kind === 'w359' && i.ref.id.startsWith(kind + '|' + P.id + '|')) || {}).ref?.id || kind + '|' + P.id + '|?';
  window.__reset = () => { if (s.wed359) { s.wed359.dt = {}; s.wed359.fg = {}; } if (s.bday361) { s.bday361.cl = null; s.bday361.cd = {}; s.bday361.fg = {}; s.bday361.gv = {}; } if (s.gift401) s.gift401 = null; s.cash = c().cost * 6; if (s.director277) { s.director277.y = null; s.director277.d = null; s.director277.last = {}; s.director277.rep = {}; s.director277.sk = []; } __close(); };
  window.__kidD = (age, gender = 'f') => { const k = __kid(age, gender, currentPartner()); k.bio27 = Object.assign({ children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .5, childrenWish: .5, last: s.clock.ticks, health: 90 }, k.bio27, { born: s.clock.ticks - age * 12 }); return k; };
  // День рождения своего ребёнка 361: готовый выбор и итог (как после дела подготовки).
  window.__kidBd = (k, how = 'gift') => {
    const key = 'k|' + k.id + '|' + s.year, z = st361(); delete z.kd[key];
    z.kd[key] = { how, t: s.clock.ticks, k: k.age, y: s.year, amt: 0, w: 'home' };
    const m = __mark(), a0 = k.inner.affection; kidDone361(key); __close();
    return { rec: __new(m), aff: [a0, k.inner.affection], rk: !!z.rk[k.id], done: !!z.kd[key].done };
  };
  // Свой день рождения 359: выбранный план и сам день рождения.
  window.__bd = (age, how = 'family') => {
    const W = s.wed359; W.bdy = null; W.bd = { age, how, guests: [], amt: 0, t: s.clock.ticks };
    const m = __mark(), mo = s.mood; bday359(age); __close();
    return { rec: __new(m), mood: [mo, s.mood], bdy: W.bdy };
  };
  window.__setup = () => { __adult({ age: 34 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; s.birthMonth = (s.clock.month + 6) % 12; s.clock.ticks += 120; /* пара «с 2036-го»: тик начала не бывает отрицательным */ __month(); };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без greet481*' : 'код: greet481*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('greet481-data.js'), j = order.indexOf('greet481.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('fixes478.js') && j > order.indexOf('fixes413.js') && ORD.tail(order, j, f), '0. greet481*.js — после fixes478 и fixes413, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('greet481.js') && off.includes('greet481-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 336), '0. имя кэша поднято (317.336 или новее)');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'greet481.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Поздравления без календаря с 481/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-481.txt')), '0. CLAUDE.md, CHANGES-481.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    const scenario = () => {
      __setup(); const P = __mk(28, { married: 3 }); P.cohabit = true;
      const k1 = __kidD(9, 'f'), k2 = __kidD(4, 'm'); k1.birthMonth = (s.clock.month + 2) % 12; k2.birthMonth = (s.clock.month + 5) % 12;
      for (let i = 0; i < 26; i++) {
        s.cash = Math.max(s.cash, c().cost * 4);
        const w = decisionItems24().filter(x => x?.ref && ['w359', 'b361'].includes(x.ref.kind));
        for (const it of w) { openDecision24(it.ref.kind, it.ref.id); if (!__click(/^(Подарок · |Только подарок · |Отметить вдвоём)/)) __click(/^Позвонить|^Поздравить/); if (document.querySelector('#modal [data-kind="gift401"]')) __click(/·/); __close(); }
        __month();
      }
    };
    {
      const run = async (index, flags) => {
        const { pg, ctx, errors } = await page(browser, { flags, index, country: 'ru' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, sc => { eval('(' + sc + ')')(); return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), g: !!s.greet481, log: s.log.length, raw: JSON.parse(JSON.stringify(s)) }; }, scenario.toString());
        await ctx.close();
        return { r, errors };
      };
      const FL = ['wed359', 'bday361', 'fix413', 'fix421'];
      const a = await run(INDEX0, FL), b = await run(NOFILES, FL);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.g, '1. флаг выключен: s побайтово как без greet481 (26 мес. с годовщиной и днями рождения)', a.r.error || b.r.error || { diff: a.r.snap !== b.r.snap });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      // ---------- 2. Флаг включён: тот же s, кроме «Истории», учёта режиссёра и своего счёта ----------
      const c = await run(INDEX0, [...FL, 'greet481']);
      const strip = o => { const x = JSON.parse(JSON.stringify(o)); for (const k of ['log', 'director277', 'greet481', 'savedAt', 'eventAudit05', 'feed267', 'timeline88']) delete x[k]; if (x.ui05) delete x.ui05.eventSerial; return x; /* журналы записей: лента, хронология, номер записи */ };
      const diffs = [];
      if (!c.r.error && !b.r.error) { const A = strip(b.r.raw), B = strip(c.r.raw); const walk = (x, y, p) => { if (diffs.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { diffs.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' → ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(A, B, 's'); }
      check(BASE || !c.r.error && !diffs.length && c.r.g && c.r.log < b.r.log, '2. флаг включён: s тот же, кроме «Истории» и её журналов (лента, хронология, номер записи), учёта режиссёра и s.greet481; записей меньше', c.r.error || { diffs, log: [b.r.log, c.r.log] });
      check(!c.errors.length, '2. ошибок страницы нет', c.errors.slice(0, 3));
    }

    // ---------- 3–7. Даты ----------
    {
      const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'fix413', 'fix421', 'greet481'], country: 'ru' });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        const out = {};
        __setup();
        // 3. Годовщина свадьбы: 3-й год, 5-й и 1-й.
        let P = __mk(30, { married: 3, pt: 50 }); P.birthMonth = (s.clock.month + 5) % 12; __reset();
        out.an3 = __pd(__pdKey('an', P), /^Подарок · /);
        P = __mk(30, { married: 5, pt: 70 }); P.birthMonth = (s.clock.month + 5) % 12; __reset();
        out.an5 = __pd(__pdKey('an', P), /^Подарок · /);
        P = __mk(30, { married: 1, pt: 20 }); P.birthMonth = (s.clock.month + 5) % 12; __reset();
        out.an1 = __pd(__pdKey('an', P), /^Подарок · /);
        // 7. «Итоги года» о тихой годовщине.
        s.greet481 = { v: 481, L: [{ t: s.clock.ticks, k: 'an', id: P.id, g: 'm' }, { t: s.clock.ticks, k: 'kid', id: 'x', g: 'f' }] };
        try { out.sum = yearSummary277(''); } catch (e) { out.sum = 'ERR ' + e.message; }
        s.greet481 = { v: 481, L: [] };
        // 4. Свой день рождения: 34 — тихо, 35 и 18 — запись; первый с новым партнёром и в новом городе — запись.
        P = __mk(33, { married: 3, pt: 50 }); __reset();
        s.age = 33; out.b33 = __bd(33); s.age = 34; out.b34 = __bd(34);
        s.age = 35; out.b35 = __bd(35);
        P = __mk(33, { pt: 3 }); __reset(); s.age = 36; out.bFirst = __bd(36);
        P.wed359 = null; s.wed359.pt[P.id] = s.clock.ticks - 30; s.age = 37; out.b37 = __bd(37);
        s.greet481.bc = 'xx|Город'; s.age = 38; out.bMove = __bd(38);
        // 5. Свой ребёнок: 5 лет — запись, 9 лет — тихо (память текста 361 та же).
        const k5 = __kidD(5, 'f'), k9 = __kidD(9, 'm');
        out.k5 = __kidBd(k5); out.k9 = __kidBd(k9);
        // 8. 18-летие взрослого своего ребёнка — не тихое; сестре 31 — тихое (413).
        const k18 = __kidD(18, 'f'), sis = __person('Сестра', 80, 31, 'f');
        out.q18 = closeQuiet413({ p: k18 }); out.q31 = closeQuiet413({ p: sis });
        // 6. Прибавка за стаж: 2-й год — без записи, 5-й — запись.
        s.job.salary = Math.round(c().wage * .6); s.job.title = s.job.title || 'Работа';
        const ten = n => { // шаг 421 — заглушкой (годовщина n-го года и прибавка 2%): проверяется, какие годы пишутся
          const S = tenStepAt421; tenStepAt421 = (j, sal, tag) => ({ sal: Math.round(sal * 1.02), tag: { t0: tag.t0, n }, steps: [{ at: s.clock.ticks, year: n, from: sal, to: Math.round(sal * 1.02), top: false }] });
          const sal = s.job.salary, m = __mark(); try { tenStep421(); } finally { tenStepAt421 = S; } __close(); return { rec: __new(m), up: s.job.salary > sal, n }; };
        out.t2 = ten(2); out.t5 = ten(5); out.t3 = ten(3);
        return out;
      });
      const has = (x, re) => x && (x.rec || []).some(t => re.test(t));
      check(r.an3 && r.an3.ok && r.an3.spent > 0 && r.an3.aff[1] > r.an3.aff[0] && !has(r.an3, /^Годовщина свадьбы/), '3. годовщина свадьбы на 3-й год: подарок и тепло — записи нет', r.an3 || r.error);
      check(r.an5 && r.an5.ok && has(r.an5, /^Годовщина свадьбы · .* · 5 лет$/), '3. на 5-й год — запись', r.an5);
      check(r.an1 && r.an1.ok && has(r.an1, /^Годовщина свадьбы · .* · 1 год$/), '3. первая годовщина — запись', r.an1);
      check(r.b34 && r.b34.bdy === 34 && r.b34.mood[1] !== r.b34.mood[0] && !has(r.b34, /^Ваш день рождения/), '4. свой день рождения в 34 (не первый с партнёром, тот же город): настроение — да, записи нет', r.b34);
      check(r.b35 && has(r.b35, /^Ваш день рождения · 35 лет/), '4. в 35 — запись', r.b35);
      check(r.bFirst && has(r.bFirst, /^Ваш день рождения/), '4. первый с новым партнёром — запись', r.bFirst);
      check(r.b37 && !has(r.b37, /^Ваш день рождения/), '4. следующий с тем же партнёром — тихо', r.b37);
      check(r.bMove && has(r.bMove, /^Ваш день рождения/), '4. первый в новом городе — запись', r.bMove);
      check(r.k5 && r.k5.done && has(r.k5, /^День рождения · .* · 5 лет/), '5. своему ребёнку 5 лет — запись', r.k5);
      check(r.k9 && r.k9.done && r.k9.rk && r.k9.aff[1] > r.k9.aff[0] && !has(r.k9, /^День рождения/), '5. 9 лет — тихо, тепло и память текста 361 как были', r.k9);
      check(r.q18 === false && r.q31 === true, '8. 18-летие своего ребёнка — запись, сестре 31 — тихо', { q18: r.q18, q31: r.q31 });
      check(r.t2 && r.t2.up && !has(r.t2, /^Прибавка за стаж/), '6. прибавка за 2-й год стажа — зарплата выше, записи нет', r.t2);
      check(r.t5 && r.t5.up && has(r.t5, /^Прибавка за стаж/), '6. за 5-й год — запись', r.t5);
      check(r.t3 && !has(r.t3, /^Прибавка за стаж/), '6. за 3-й — без записи', r.t3);
      check(typeof r.sum === 'string' && /Отметили годовщину свадьбы и день рождения дочери\./.test(r.sum), '7. «Итоги года»: «Отметили годовщину свадьбы и день рождения дочери.»', r.sum);
      check(!errors.length, '3–8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Счёт записей за жизнь до и после ----------
    {
      const FL = ['wed359', 'bday361', 'gift401', 'fix413', 'fix421', 'fam340', 'fon375', 'bg350'];
      const life = async (on, seed) => {
        const { pg, ctx, errors } = await page(browser, { flags: on ? [...FL, 'greet481'] : FL, seed, country: 'ru' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __setup(); __grow(28);
          const P = __mk(27, { married: 1 }); P.cohabit = true; P.birthMonth = (s.clock.month + 3) % 12;
          const kids = [__kidD(2, 'f'), __kidD(0, 'm')]; kids[0].birthMonth = (s.clock.month + 4) % 12; kids[1].birthMonth = (s.clock.month + 8) % 12;
          s.job.ten421 = { t0: s.clock.ticks, n: 0 }; s.job.salary = Math.round(c().wage * .6);
          const all = [], seen = new WeakSet();
          const take = () => { for (const e of s.log) if (!seen.has(e)) { seen.add(e); all.push(e.title); } };
          take(); all.length = 0;
          for (let i = 0; i < 240 && !s.dead; i++) {
            s.health = Math.max(s.health, 80); s.cash = Math.max(s.cash, c().cost * 4);
            for (const it of decisionItems24().filter(x => x?.ref && ['w359', 'b361'].includes(x.ref.kind))) {
              try {
                openDecision24(it.ref.kind, it.ref.id);
                if (!__click(/^(Подарок · |Отметить вдвоём|Только подарок · |Тихо, в семье)/)) __click(/^(Позвонить|Поздравить)/);
                if (window.__gift401On && $('#modal').open) __click(/^(?!Назад)[^·]*·/);
              } catch (e) {}
              __close(); take();
            }
            __month(); take();
            const partner = currentPartner(); if (partner) partner.inner.strain = Math.min(partner.inner.strain, 20);
            if (s.job) { s.job.ten421 = s.job.ten421 || { t0: s.clock.ticks, n: 0 }; }
          }
          const re = /^(Годовщина свадьбы|Ваш день рождения|День рождения|Прибавка за стаж)( · |$)/;
          const by = {}; for (const t of all.filter(t => re.test(t))) { const k = t.split(' · ')[0]; by[k] = (by[k] || 0) + 1; }
          const sums = s.log.filter(e => e.title === 'Итоги прожитого года' && /Отметили (годовщину|свой|день|дни)/.test(e.text)).length;
          return { total: all.length, by, age: s.age, sums, bad: __bad() };
        });
        await ctx.close();
        return { r, errors };
      };
      for (const seed of [481, 7]) {
        const a = await life(false, seed), b = await life(true, seed);
        if (a.r.error || b.r.error) { check(false, '9. жизнь ' + seed, a.r.error || b.r.error); continue; }
        note(`жизнь ${seed}, 20 лет (до ${b.r.age}): было ${JSON.stringify(a.r.by)} из ${a.r.total}; стало ${JSON.stringify(b.r.by)} из ${b.r.total}; «Отметили …» в итогах года: ${b.r.sums}`);
        const n = x => Object.values(x.by).reduce((p, q) => p + q, 0);
        check(BASE || n(b.r) < n(a.r) * .6 && (b.r.by['Годовщина свадьбы'] || 0) <= 5 && (b.r.by['Годовщина свадьбы'] || 0) < (a.r.by['Годовщина свадьбы'] || 0), '9. жизнь ' + seed + ': записей о поздравлениях заметно меньше', { off: a.r.by, on: b.r.by });
        check(BASE || b.r.sums > 0, '9. жизнь ' + seed + ': в «Итогах года» — «Отметили …»', b.r.sums);
        check(!a.errors.length && !b.errors.length && !b.r.bad.length, '9. жизнь ' + seed + ': без ошибок и NaN', [...a.errors, ...b.errors, ...b.r.bad].slice(0, 3));
      }
    }
  } finally { await browser.close(); }
  console.log(`\nИТОГ: прошло ${pass}, не прошло ${fail}`);
  process.exit(fail ? 1 : 0);
})();
