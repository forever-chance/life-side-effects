// Проверки сборки 413 «Тихие поздравления» (fixes413.js): в «Истории» — только круглые даты (кратные 5), годовщины
// свадьбы, «Забыли» и первый день рождения партнёра; остальные поздравления — без записи, но с деньгами и отношениями.
//   node tools/verify413_quiet.js            — с индексом цен 294
//   INF=off node tools/verify413_quiet.js    — без индекса
//   BASE=1 — index.html без fixes413.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__fix413On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes413\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 413, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['wed359', 'bday361', 'fix413'], index = INDEX } = {}) {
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
  window.__setup = () => { __adult({ age: 34 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; s.birthMonth = (s.clock.month + 6) % 12; s.clock.ticks += 120; /* пара «с 2036-го»: тик начала не бывает отрицательным */ __month(); };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes413.js' : 'код: fixes413.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('fixes413.js'), f = order.indexOf('fixes27590.js'), ORD = require('./order_check');
      check(BASE || j >= 0 && j < f && j > order.indexOf('fixes408.js') && j > order.indexOf('gift401.js') && ORD.tail(order, j, f), '0. fixes413.js — после 401 и 408, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('fixes413.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файл есть, по алфавиту');
      check(BASE || /life-offline-317\.(24[7-9]|2[5-9]\d|[3-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.247 или новее)');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes413.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Тихие поздравления с 413/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-413.txt')) && /verify413_quiet/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-413.txt, release-suite.sh');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файла ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'gift401'], index, country: 'ru' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __setup(); const P = __mk(28, { married: 3 }); const sis = __person('Сестра', 85, 30, 'f'); sis.birthMonth = (s.clock.month + 1) % 12;
          for (let i = 0; i < 14; i++) {
            const w = decisionItems24().filter(x => x?.ref && ['w359', 'b361'].includes(x.ref.kind));
            for (const it of w) { openDecision24(it.ref.kind, it.ref.id); if (!__click(/^Подарок · /)) __click(/^Позвонить|^Поздравить/); if (document.querySelector('#modal [data-kind="gift401"]')) __click(/·/); __close(); }
            __month();
          }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), f: !!s.fix413, n: __logs(/^(День рождения|Годовщина|Подарок) /).length };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.f && a.r.n > 0, '1. флаг выключен: s побайтово как без fixes413.js (14 мес. с поздравлениями)', a.r.error || b.r.error || { n: a.r.n, diff: a.r.snap !== b.r.snap });
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    // ---------- 2–8. Личные даты и близкие ----------
    {
      const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'fix413'], country: 'ru' });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        const out = {};
        __setup();
        // 2. Обычный день рождения партнёра (не первый, не круглый).
        let P = __mk(27, { pt: 40 }); __reset();
        out.ord = __pd(__pdKey('pb', P), /^Подарок · /);
        // 3. Тридцатилетие.
        P = __mk(30, { pt: 40 }); __reset();
        out.r30 = __pd(__pdKey('pb', P), /^Подарок · /);
        // 4. Первый день рождения после начала отношений и следующий.
        P = __mk(27, { pt: 3 }); __reset();
        out.first = __pd(__pdKey('pb', P), /^Подарок · /);
        out.firstMark = !!s.fix413?.first?.[P.id];
        P.age = 28; delete s.wed359.dt['pb|' + P.id + '|' + s.year];
        out.second = __pd(__pdKey('pb', P), /^Устроить праздник · /);
        // Первый забыт — следующий уже не первый.
        P = __mk(23, { pt: 2 }); __reset(); pdMiss359({ key: 'pb|' + P.id + '|0', kind: 'pb', p: P }, false);
        out.afterMiss = __pd(__pdKey('pb', P), /^Подарок · /);
        // 5. Годовщина свадьбы на 3-й год.
        P = __mk(27, { married: 3, pt: 50 }); P.birthMonth = (s.clock.month + 5) % 12; __reset();
        out.wed = __pd(__pdKey('an', P), /^Подарок · /);
        // 6. Годовщина пары не в браке: 3-й и 5-й год.
        P = __mk(27, { pt: 36 }); P.birthMonth = (s.clock.month + 5) % 12; __reset();
        out.mt3 = __pd(__pdKey('mt', P), /^Подарок · /);
        P = __mk(27, { pt: 60 }); P.birthMonth = (s.clock.month + 5) % 12; __reset();
        out.mt5 = __pd(__pdKey('mt', P), /^Подарок · /);
        // 7. Родители: обычный и круглый.
        const M = s.people.find(p => p.role === 'Мать') || __person('Мать', 80, 58, 'f'); M.alive = true; M.country = s.country; M.bond = 80; M.birthMonth = s.clock.month; M.age = 57; __reset();
        out.mom = __pd('pb|' + M.id + '|' + s.year, /^Позвонить и поздравить/);
        M.age = 60; __reset();
        out.mom60 = __pd('pb|' + M.id + '|' + s.year, /^Позвонить и поздравить/);
        // 8. Забытая дата.
        P = __mk(27, { pt: 40 }); P.character43 = { ids: ['trait-24'] }; __reset();
        const a0 = P.inner.strain, m = __mark();
        out.missed = { r: pdMiss359({ key: 'pb|' + P.id + '|' + s.year, kind: 'pb', p: P }, false), rec: __new(m), strain: [a0, P.inner.strain] };
        return out;
      });
      const has = (x, re) => x && (x.rec || []).some(t => re.test(t));
      check(r.ord && r.ord.ok && r.ord.spent > 0 && r.ord.dt === 'gift' && r.ord.aff[1] > r.ord.aff[0] && !has(r.ord, /^День рождения · /), '2. обычный день рождения партнёра: деньги и отношения — да, записи нет', r.ord || r.error);
      check(r.r30 && r.r30.ok && has(r.r30, /^День рождения · /), '3. тридцатилетие — запись', r.r30);
      check(r.first && r.first.ok && has(r.first, /^День рождения · /) && r.firstMark, '4. первый день рождения нового партнёра — запись', r.first);
      check(r.second && r.second.ok && r.second.spent > 0 && !has(r.second, /^День рождения · /), '4. следующий (28 лет) — без записи', r.second);
      check(r.afterMiss && r.afterMiss.ok && !has(r.afterMiss, /^День рождения · /), '4. первый забыт — следующий уже не первый', r.afterMiss);
      check(r.wed && r.wed.ok && has(r.wed, /^Годовщина свадьбы · .* · 3 года$/), '5. годовщина свадьбы на 3-й год — запись', r.wed);
      check(r.mt3 && r.mt3.ok && r.mt3.spent > 0 && r.mt3.aff[1] > r.mt3.aff[0] && !has(r.mt3, /^Годовщина/), '6. годовщина пары не в браке на 3-й год — без записи', r.mt3);
      check(r.mt5 && r.mt5.ok && has(r.mt5, /^Годовщина · .* · 5 лет$/), '6. на 5-й — запись', r.mt5);
      check(r.mom && r.mom.ok && r.mom.aff[1] > r.mom.aff[0] && !has(r.mom, /^День рождения/), '7. мама 57 — без записи, отношения растут', r.mom);
      check(r.mom60 && r.mom60.ok && has(r.mom60, /^День рождения · /), '7. маме 60 — запись', r.mom60);
      check(r.missed && r.missed.r && r.missed.rec.some(t => /^Забыли · /.test(t)) && r.missed.strain[1] > r.missed.strain[0], '8. забытая дата — обида и запись «Забыли», как было', r.missed);
      check(!errors.length, '2–8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Близкие 361 (и выбор подарка 401) и праздник друга ----------
    for (const g401 of [false, true]) {
      const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'fix413', ...(g401 ? ['gift401'] : [])], country: 'ru' });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        const out = {};
        __setup();
        const sis = __person('Сестра', 80, 30, 'f'); sis.bio27 = sis.bio27 || {}; sis.bio27.parents = sis.bio27.parents || [];
        const run = age => {
          __reset(); sis.age = age; sis.bio27.born = s.clock.ticks - age * 12; // родилась в этом месяце: возраст в карточке — age
          const it = decisionItems24().find(i => i?.ref?.kind === 'b361' && i.ref.id.includes(sis.id));
          if (!it) return { no: decisionItems24().map(i => i.ref?.kind + ':' + i.ref?.id) };
          const m = __mark(), a0 = sis.inner.affection, c0 = s.cash;
          openDecision24('b361', it.ref.id); const row = document.querySelector('#modal')?.innerText || '';
          __click(/^Подарок · /); if (window.__gift401On) __click(/^(?!Назад)[^·]*·/); __close();
          return { rec: __new(m), aff: [a0, sis.inner.affection], spent: Math.round(c0 - s.cash), how: s.bday361.cd[it.ref.id]?.how, row };
        };
        out.q = run(31);
        out.r = run(30);
        // Праздник друга (occasion54).
        const fr = __person('Друг', 80, 33, 'f');
        const party = age => {
          fr.age = age; const m = __mark(), a0 = fr.inner.affection;
          const q = { id: 'occ413-' + age, host: fr.id, kind: 'birthday', country: s.country, city: residenceCity(), local: true, paid: true, status: 'active', created: s.clock.ticks, expires: s.clock.ticks + 3, fee: 0, title: 'День рождения · ' + fr.name };
          events54().invitations.push(q);
          const t = task16('occasion54', q.title, 1, { occasion54: q.id }, 2); t.self408 = { w: '', k: 'x', title: 'Вы решили сами · ' + q.title, text: 't' }; t.progress = t.duration; finishTask(t); __close();
          return { st: q.status, rec: __new(m), aff: [a0, fr.inner.affection] };
        };
        out.p33 = party(33); out.p35 = party(35);
        return out;
      });
      const tag = g401 ? ' (с выбором подарка 401)' : '';
      const g = /^Подарок · /;
      check(r.q && r.q.how === 'gift' && r.q.spent > 0 && r.q.aff[1] > r.q.aff[0] && !r.q.rec.some(t => g.test(t)), '9. сестре 31: подарок куплен, отношения растут — записи нет' + tag, r.q || r.error);
      check(r.r && r.r.how === 'gift' && r.r.rec.some(t => g.test(t)), '9. сестре 30 — запись' + tag, r.r);
      check(r.q && /31 год/.test(r.q.row || ''), '9. окно говорит тот же возраст, что карточка (31 год, а не 32)' + tag, r.q && (r.q.row || '').slice(0, 300));
      if (!g401) {
        check(r.p33 && r.p33.st === 'completed' && r.p33.aff[1] > r.p33.aff[0] && !r.p33.rec.some(t => /День рождения|Вы решили сами/.test(t)), '9. праздник друга в 33: были, отношения растут — записи нет', r.p33);
        check(r.p35 && r.p35.rec.some(t => /^День рождения · /.test(t)), '9. в 35 — запись', r.p35);
      }
      check(!errors.length, '9. ошибок страницы нет' + tag, errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. Решение героя 382: тихое поздравление — без «Вы решили сами» ----------
    {
      const { pg, ctx, errors } = await page(browser, { flags: ['wed359', 'bday361', 'fix413', 'char382', 'fix408'], country: 'ru' });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        const out = [];
        __setup();
        for (let k = 0; k < 6; k++) {
          const P = __mk(23 + k, { pt: 40 }); __reset(); s.cash = c().cost * 20; s.char382 = s.char382 || {}; s.char382.t0 = 0; delete s.char382.md;
          const key = 'pb|' + P.id + '|' + s.year, m = __mark(), a0 = P.inner.affection, c0 = s.cash;
          const has = !!__item(key);
          month382();
          out.push({ has, dt: s.wed359.dt[key] || null, rec: __new(m).filter(t => /День рождения|Вы решили сами/.test(t)), aff: P.inner.affection - a0, spent: Math.round(c0 - s.cash), age: P.age });
        }
        return out;
      });
      const done = Array.isArray(r) ? r.filter(x => x.dt && x.dt !== 'skip') : [];
      check(done.length >= 3 && done.some(x => x.spent > 0 || x.aff > 0), '10. герой сам поздравляет (решение 382)', r);
      check(Array.isArray(r) && r.filter(x => x.age % 5).every(x => !x.rec.length), '10. без записи и без «Вы решили сами» (кроме круглых)', r);
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 11. Двадцать лет жизни: доля таких записей ----------
    {
      const FL = ['wed359', 'bday361', 'gift401', 'fam340', 'fon375', 'bg350', 'kin339', 'circ347', 'money344', 'step363', 'fu352', 'fon381', 'turn379', 'view383', 'mir342', 'fate334', 'elder338', 'career337', 'div341', 'vol348', 'fix388', 'fix408'];
      const life = async (on, seed) => {
        const { pg, ctx, errors } = await page(browser, { flags: on ? [...FL, 'fix413'] : FL, seed, country: 'ru' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __setup(); __grow(28);
          const P = __mk(27, { married: 1 }); P.cohabit = true; P.birthMonth = (s.clock.month + 3) % 12;
          for (const [role, age, g, bond] of [['Сестра', 30, 'f', 85], ['Брат', 25, 'm', 80], ['Друг', 29, 'f', 90], ['Друг', 28, 'm', 90], ['Друг', 31, 'f', 85]]) { const p = __person(role, bond, age, g); p.birthMonth = Math.floor(h2752('413t|' + p.id) * 12); }
          const all = [], seen = new WeakSet();
          const take = () => { for (const e of s.log) if (!seen.has(e)) { seen.add(e); all.push(e.title); } };
          take(); all.length = 0;
          for (let i = 0; i < 240 && !s.dead; i++) {
            s.health = Math.max(s.health, 80); s.cash = Math.max(s.cash, c().cost * 3);
            // Отвечаем на поздравления, как игрок: подарок, иначе поздравить.
            for (const it of decisionItems24().filter(x => x?.ref && ['w359', 'b361', 'occasion54'].includes(x.ref.kind))) {
              try {
                openDecision24(it.ref.kind, it.ref.id);
                if (!__click(/^(Подарок · |Отметить вдвоём|Пойти$|Праздник дома · |Тихо, в семье)/)) __click(/^(Позвонить|Поздравить)/);
                if (window.__gift401On && document.querySelector('#modal') && $('#modal').open) __click(/^(?!Назад)[^·]*·/);
              } catch (e) {}
              __close(); take();
            }
            __month(); take();
            const partner = currentPartner(); if (partner) partner.inner.strain = Math.min(partner.inner.strain, 20);
          }
          const re = /^(День рождения|Годовщина свадьбы|Годовщина|Подарок|Забыли) · /;
          const hit = all.filter(t => re.test(t));
          const by = {}; for (const t of hit) { const k = t.split(' · ')[0]; by[k] = (by[k] || 0) + 1; }
          return { total: all.length, hit: hit.length, by, age: s.age, bad: __bad() };
        });
        await ctx.close();
        return { r, errors };
      };
      let sum = { off: [0, 0], on: [0, 0] };
      for (const seed of [413, 7]) {
        const a = await life(false, seed), b = await life(true, seed);
        if (a.r.error || b.r.error) { check(false, '11. жизнь ' + seed, a.r.error || b.r.error); continue; }
        note(`жизнь ${seed}, 20 лет (до ${b.r.age}): было ${a.r.hit} из ${a.r.total} (${Math.round(100 * a.r.hit / a.r.total)}%) ${JSON.stringify(a.r.by)}`);
        note(`жизнь ${seed}, 20 лет (до ${b.r.age}): стало ${b.r.hit} из ${b.r.total} (${Math.round(100 * b.r.hit / b.r.total)}%) ${JSON.stringify(b.r.by)}`);
        sum.off[0] += a.r.hit; sum.off[1] += a.r.total; sum.on[0] += b.r.hit; sum.on[1] += b.r.total;
        check(!a.errors.length && !b.errors.length && !b.r.bad.length, '11. жизнь ' + seed + ': без ошибок и NaN', [...a.errors, ...b.errors, ...b.r.bad].slice(0, 3));
      }
      const share = x => x[1] ? x[0] / x[1] : 0;
      note(`итого: было ${Math.round(100 * share(sum.off))}% (${sum.off[0]}/${sum.off[1]}), стало ${Math.round(100 * share(sum.on))}% (${sum.on[0]}/${sum.on[1]})`);
      check(sum.off[0] > 0 && share(sum.on) < share(sum.off) * .7 && sum.on[0] < sum.off[0] * .6, '11. доля записей о поздравлениях заметно ниже', sum);
    }
  } finally { await browser.close(); }
  console.log(`\nИТОГ: прошло ${pass}, не прошло ${fail}`);
  process.exit(fail ? 1 : 0);
})();
