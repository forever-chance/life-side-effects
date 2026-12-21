// Проверки сборки 401 «Что подарить» (gift401-data.js, gift401.js) поверх 361 «Дни рождения детей и подарки».
//   node tools/verify401_gift.js            — с индексом цен 294
//   INF=off node tools/verify401_gift.js    — без индекса
//   BASE=1 — index.html без gift401*.js: проверки нового поведения падают.
//   DOCS=1 — ещё и пересобрать docs/plans/birthday/texts-401.md из gift401-data.js.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__gift401On (361 — __bday361On).
//  0. Подключение, офлайн-список, кэш, text_audit, порядок файлов, без Math.random и lookbehind, документы.
//  1. Флаг выключен: s побайтово как без файлов (подарок ребёнку и сестре, 14 мес.).
//  2. Ребёнок: «Только подарок · от N» открывает «Что подарить» — окна не пишут и случайных чисел не тратят;
//     вариант по увлечению, цена на кнопке = списание; запись, тепло, память подаренного.
//  3. Попали в желание — теплее, чем мимо.  4. Тот же подарок через год — радует меньше, в окне подсказка.
//  5. Близкий: «Подарок · от N» → деньги: из ваших денег в кошелёк человека ровно столько, сколько на кнопке.
//  6. Ребёнок живёт далеко: «Отправить подарок» — сертификат, запись «Отправили».
//  7. Решение героя 382 (D382.dec): окна нет, подарок выбран сам.  8. Продолжение 274 снимает состояние.  NaN и ошибки — нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="gift401(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 361, age = '18', gender = 'f', inf = process.env.INF || '', on = true, gift = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(([on, gift]) => { if (on) { window.__wed359On = true; window.__bday361On = true; } if (gift) window.__gift401On = true; }, [on, gift]);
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
}const EXTRA = () => {
  window.__mon = () => {
    __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
    const pend = [...s.pending]; s.pending = []; if ($('#modal').open) closeModal();
    if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    return pend;
  };
  window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
  window.__mk = (g = 'm', bond = 80, age = 32) => { const P = __person('Партнер', bond, age, g); P.partnerSince = s.year - 3; P.lastVisit = s.year; P.lastBond = P.bond; P.inner.trust = 85; P.inner.strain = 3; P.inner.affection = 85; P.character43 = { ids: [] }; return P; };
  window.__rec = t => s.log.find(e => e.title === t) || null;
  window.__recRe = re => s.log.find(e => re.test(e.title)) || null;
  window.__w = () => decisionItems24().filter(i => i?.ref?.kind === 'w359').map(i => i.title);
  window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
  window.__clear = () => { for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Бывший партнер'; p.married = false; } if (s.wed359) { s.wed359.eng = null; } __close(); };
};
const EXTRA361 = () => {
  window.__b = () => decisionItems24().filter(i => i?.ref?.kind === 'b361');
  window.__bdKid = (age, g = 'f') => { const k = __kid(age, g); k.bio27.born = s.clock.ticks - age * 12; return k; }; // день рождения — в этом месяце
  window.__snapOn = () => { if (!s.bday361) __month(); };
  window.__recAll = re => s.log.filter(e => re.test(e.title));
};

const EXTRA401 = () => {
  window.__g = () => decisionItems24().filter(i => i?.ref?.kind === 'b361');
  window.__price = l => Number(((l || '').match(/· ([\d\s  ]+)[^·]*$/) || [])[1]?.replace(/\D/g, '')) || 0;
  window.__aff = p => p.inner.affection;
};
function docs() {
  const c = {}; new Function('ctx', fs.readFileSync(path.join(ROOT, 'gift401-data.js'), 'utf8') + ';ctx.I=gift401Items;ctx.T=gift401T;ctx.C=gift401Cfg;')(c);
  const L = [];
  L.push('# 401 «Что подарить» — тексты', '', 'Копия текстов из gift401-data.js (правьте обе; эту собирает `DOCS=1 node tools/verify401_gift.js`).', '',
    'Разметка: {N} — имя, {A} — возраст, {S} — сумма, {X} — подарок (винительный), {Y} — подарок (именительный), {W} — чего хотелось, {Z} — год прошлого такого подарка; <м|ж> — род того, кому дарят, [м|ж] — род героя.', '');
  const walk = (o, h) => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string') L.push('- **' + h + k + '**: ' + v); else if (Array.isArray(v)) { L.push('- **' + h + k + '**:'); for (const x of v) L.push('  - ' + (Array.isArray(x) ? JSON.stringify(x) : x)); } else if (v && typeof v === 'object') walk(v, h + k + '.'); } };
  L.push('## Подарки', ''); walk(c.I, ''); L.push('', '## Окно и записи', ''); walk(c.T, ''); L.push('');
  fs.mkdirSync(path.join(ROOT, 'docs/plans/birthday'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/birthday/texts-401.md'), L.join('\n'));
}

(async () => {
  if (process.env.DOCS === '1') { docs(); console.log('docs/plans/birthday/texts-401.md — собран'); }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без gift401*.js' : 'код: gift401*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('gift401-data.js'), j = order.indexOf('gift401.js'), f = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d >= 0 && j === d + 1 && d > order.indexOf('birthday361.js') && d > order.indexOf('country391.js') && d > order.indexOf('char382.js') && j < f && j < k && ORD.tail(order, j, f), '0. gift401-data.js и gift401.js — после файлов сборок (361, 382, 391), перед fixes27590*.js и forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      check(BASE || /gift401:\s*401/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. order_check.js: gift401 в LATE');
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['gift401.js', 'gift401-data.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по алфавиту');
      check(BASE || /life-offline-317\.(22[3-9]|2[3-9]\d|[3-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.223 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'gift401-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'gift401-data\.js'/.test(ta), '0. gift401-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'gift401.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind и верхних let/var');
      check(BASE || /delete F\.gift401/.test(src), '8. продолжение 274 снимает s.gift401 (обёртка transformLife274)');
      check(BASE || /gift401/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-401.txt')) && /verify401_gift/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')) && fs.existsSync(path.join(ROOT, 'docs/plans/birthday/texts-401.md')), '0. CLAUDE.md, CHANGES-401.txt, release-suite.sh, тексты для владелицы');
      if (!BASE) {
        const c = {}; new Function('ctx', fs.readFileSync(path.join(ROOT, 'gift401-data.js'), 'utf8') + ';ctx.I=gift401Items;ctx.T=gift401T;ctx.C=gift401Cfg;')(c);
        const all = JSON.stringify([c.T, c.I]);
        check(!/\{N\} (у|с|к|от|для|о|про|без) /.test(all) && !/(^|[^А-Яа-яЁё])(у|с|к|от|для|о|про|без) \{N\}/i.test(all), '0. имя не после предлога (не склоняется)');
        const keys = ['art', 'sport', 'literature', 'board', 'music', 'photo', 'cooking', 'garden', 'film', 'theatre'];
        check(['kid', 'teen', 'adult'].every(b => keys.every(h => c.I[b].hobby[h] && c.I[b].exp[h])), '0. на каждое увлечение — вещь и впечатление (ребёнок, подросток, взрослый)');
        const labels = ['kid', 'teen', 'adult'].map(b => [...Object.values(c.I[b].hobby), ...c.I[b].hobbyGen, ...(c.I[b].practicalOld || []), ...c.I[b].practical]);
        check(labels.every(L => { const n = L.map(x => x.split('/')[0]); return true; }) && c.C.kinds.join() === 'hobby,practical,exp,money', '0. виды подарков: по увлечению, нужная вещь, впечатление, деньги');
      }
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { gift: false, index, country: 'ru' });
        await pg.evaluate(EXTRA361); await pg.evaluate(EXTRA401);
        const r = await ev(pg, () => {
          __adult({ age: 34 }); s.birthMonth = (s.clock.month + 7) % 12; __month();
          const k = __bdKid(8, 'f'); const it = __b().find(i => i.ref.id.includes(k.id)); const out = {};
          if (it) { openDecision24('b361', it.ref.id); out.l = __labels(); __click(/^Только подарок · /); __close(); }
          const sis = __person('Сестра', 70, s.age + 2, 'f'); sis.birthMonth = s.clock.month; if (sis.bio27) delete sis.bio27.born; s.bday361.cl = null;
          const ic = __b().find(i => i.ref.id.startsWith('c|')); if (ic) { openDecision24('b361', ic.ref.id); out.lc = __labels(); __click(/^Подарок · /); __close(); }
          for (let i = 0; i < 14; i++) __month();
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), st: !!s.gift401, out };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.st && (a.r.out.l || []).some(l => /^Только подарок · /.test(l)), '1. флаг выключен: s побайтово как без gift401*.js (подарок ребёнку и сестре, 14 мес.)', a.r.error || b.r.error || (a.r.snap !== b.r.snap ? (() => { const x = JSON.parse(a.r.snap), y = JSON.parse(b.r.snap), out = []; const walk = (u, v, p) => { if (out.length > 8 || u === v) return; if (typeof u !== 'object' || typeof v !== 'object' || !u || !v) { out.push(p + ': ' + JSON.stringify(u)?.slice(0, 60) + ' → ' + JSON.stringify(v)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) walk(u[k], v[k], p + '.' + k); }; walk(x, y, 's'); return out; })() : a.r.out));
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
    await pg.evaluate(EXTRA); await pg.evaluate(EXTRA361); await pg.evaluate(EXTRA401);
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 34 }); s.cash = c().cost * 4;
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      s.birthMonth = (s.clock.month + 7) % 12;
      __month();
      // 2. Ребёнок с увлечением «рисование».
      const k = __bdKid(8, 'f'); (typeof childState55 === 'function' ? childState55(k) : k.child55).interests = ['art'];
      const it = __b().find(i => i.ref.id.includes(k.id));
      __close(); render(); __close();
      if (it) openDecision24('b361', it.ref.id);
      out.labels361 = __labels();
      const A = SNAP(), rnd = __rand();
      __click(/^Только подарок · /);
      out.rand2 = rnd(); out.write2 = __diff(A, SNAP());
      out.labels = __labels(); out.modal = __modal().slice(0, 600);
      const hl = out.labels.find(l => /^Набор красок/.test(l)) || '';
      const c0 = s.cash, a0 = __aff(k);
      out.click = __click(/^Набор красок/); __close();
      out.spent = { price: __price(hl), spent: c0 - s.cash };
      out.kd = s.bday361.kd[it && it.ref.id] || null;
      out.rec = __recRe(/^День рождения · .* · 8 лет$/)?.text || null;
      out.aff = [a0, __aff(k)]; out.mem = (k.memories || []).some(m => /подарок на день рождения/.test(String(m.text || m)));
      out.hist = (s.gift401?.g?.[k.id] || []).length; out.after = __b().filter(i => i.ref.id.includes(k.id)).length;
      // 3. Попали в желание — теплее, чем мимо. Два ребёнка того же возраста и месяца.
      const pickFor = (kid, good) => {
        const e = kidNow361().find(x => x.p.id === kid.id); if (!e) return null;
        const o = opts401(e, 'kid', false), its = items401(e, 'kid', false), w = want401(e, 'kid', its);
        const rank = x => ({ match: 2, near: 1, meh: 0 })[level401(x.kind, w, x.gen)];
        const list = o.slice().sort((a, b) => good ? rank(b) - rank(a) : rank(a) - rank(b));
        const ch = list[0]; const a = __aff(kid); s.cash = c().cost * 4;
        giftPick401({ m: 'kid', key: e.key, how: 'gift' }, ch.kind); __close();
        return { want: w, kind: ch.kind, lv: level401(ch.kind, w, ch.gen), d: __aff(kid) - a };
      };
      const g1 = __bdKid(11, 'm'), g2 = __bdKid(11, 'm'); for (const x of [g1, g2]) { x.inner.affection = 50; x.character43 = { ids: [] }; }
      out.good = pickFor(g1, true); out.bad3 = pickFor(g2, false);
      // 6. Ребёнок живёт далеко.
      const E = __person('Знакомый', 40, 35, 'm'); E.role = 'Бывший партнер';
      const kf = __bdKid(12, 'f'); kf.bio27.parents = ['player', E.id];
      s.div27581 = s.div27581 || { c: {} }; s.div27581.c = s.div27581.c || {}; s.div27581.c[E.id] = { t: s.clock.ticks - 30, st: 'done', kids: [kf.id], w: E.id, how: 'deal', inc0: 0, cc: s.country, w0: E.id, paid: 0, owed: 0 };
      const itf = __b().find(i => i.ref.id.includes(kf.id));
      out.far = {};
      if (itf) {
        openDecision24('b361', itf.ref.id); out.far.l361 = __labels(); __click(/^Отправить подарок · /);
        out.far.labels = __labels(); out.far.modal = __modal().slice(0, 400);
        __room(); const ex = out.far.labels.find(l => /^Сертификат/.test(l)); out.far.ex = ex; if (ex) __click(new RegExp('^' + ex.split(' · ')[0])); __close();
        out.far.rec = __recRe(/^День рождения · .* · 12 лет$/)?.text || null; out.far.name = kf.name;
      }
      // 7. Решение героя 382: окна нет.
      const k7 = __bdKid(9, 'm'); const it7 = __b().find(i => i.ref.id.includes(k7.id)); const c7 = s.cash;
      if (typeof D382 !== 'undefined') { D382.dec = 1; try { kidPick361(it7.ref.id, 'gift'); } finally { D382.dec = 0; } }
      out.auto = { modal: !!$('#modal').open, kd: !!s.bday361.kd[it7.ref.id]?.g401, spent: c7 - s.cash, k: s.bday361.kd[it7.ref.id]?.g401?.k };
      const e7 = { p: k7, k: 9, y: s.year, key: it7.ref.id }; out.auto.fit = typeof ok382_401 === 'function' ? ok382_401({ m: 'kid' }, out.auto.spent) : null;
      // 9. Подросток 14+ дома: денег среди вариантов нет (в окне 361 — «Деньги на праздник»).
      const k9 = __bdKid(14, 'm'); const it9 = __b().find(i => i.ref.id.includes(k9.id)); out.teen = {};
      if (it9) { openDecision24('b361', it9.ref.id); out.teen.l361 = __labels(); __click(/^Только подарок · /); out.teen.labels = __labels(); __close(); }
      __close();
      // 5. Близкий: сестра, деньги в подарок.
      const sis = __person('Сестра', 70, s.age + 2, 'f'); sis.birthMonth = s.clock.month; if (sis.bio27) delete sis.bio27.born; s.bday361.cl = null;
      sis.agency55 = sis.agency55 || { interests: [] }; sis.agency55.interests = ['cooking']; sis.privateCash = c().cost; sis.country = s.country;
      const ic = __b().find(i => i.ref.id.startsWith('c|') && i.ref.id.includes(sis.id));
      out.close = {};
      if (ic) {
        openDecision24('b361', ic.ref.id); out.close.l361 = __labels(); __click(/^Подарок · /);
        out.close.labels = __labels();
        const ml = out.close.labels.find(l => /^Деньги в конверте · /.test(l)) || '';
        __room(); if (s.director277) s.director277.sk = [s.clock.ticks]; const c5 = s.cash, w5 = sis.privateCash; __click(/^Деньги в конверте · /); __close();
        out.close.price = __price(ml); out.close.spent = c5 - s.cash; out.close.got = sis.privateCash - w5;
        out.close.cd = s.bday361.cd[ic.ref.id] || null; out.close.rec = __recRe(new RegExp('^Подарок · ' + sis.name + '$'))?.text || null;
        out.close.hobby = out.close.labels.some(l => /^Кулинарная книга/.test(l)); try { out.close.cls = recordClass277('Подарок · ' + sis.name, 'Семья', true, ['gift401a']); } catch (e) { out.close.cls = String(e); }
      }
      // 4. Тот же подарок через год.
      for (let i = 0; i < 12; i++) __month();
      const it4 = __b().find(i => i.ref.id.includes(k.id));
      out.rep = { item: !!it4 };
      if (it4) {
        openDecision24('b361', it4.ref.id); __click(/^Только подарок · /);
        const l4 = __labels(); out.rep.hint = __modal().slice(0, 800);
        const hl4 = l4.find(l => /^Набор красок/.test(l)); const a4 = __aff(k);
        __click(/^Набор красок/); __close();
        out.rep.d = __aff(k) - a4; out.rep.lv = s.bday361.kd[it4.ref.id]?.g401?.lv; out.rep.first = out.kd?.g401?.lv; out.rep.hist = (s.gift401.g[k.id] || []).length;
        out.rep.rec = s.log.find(e => /^День рождения · .* · 9 лет$/.test(e.title) && /набор красок/i.test(e.text))?.text || null;
      }
      out.bad = __bad();
      return out;
    });
    note(JSON.stringify(r).slice(0, 4000));
    check(!r.error && (r.labels361 || []).some(l => /^Только подарок · от /.test(l)), '2. в окне дня рождения ребёнка — «Только подарок · от N»', r.error || r.labels361);
    check(r.rand2 === 0 && r.write2 && r.write2.length === 0, '2. окна не пишут и случайных чисел не тратят', { rand: r.rand2, w: r.write2 });
    check((r.labels || []).length >= 4 && r.labels.some(l => /^Набор красок/.test(l)) && r.labels.includes('Назад') && /Что подарить|Увлечения/.test(r.modal || ''), '2. «Что подарить»: варианты по увлечению, нужная вещь, впечатление, «Назад»', r.labels);
    check(r.spent && r.spent.price > 0 && r.spent.price === r.spent.spent, '2. цена на кнопке = списание', r.spent);
    check(r.kd && r.kd.g401 && r.kd.g401.k === 'hobby' && r.rec && /набор красок/i.test(r.rec) && r.aff[1] > r.aff[0] && r.mem && r.hist === 1 && r.after === 0, '2. запись, тепло, память подаренного, пункт ушёл', { kd: r.kd, rec: r.rec, aff: r.aff, mem: r.mem, hist: r.hist, after: r.after });
    check(r.good && r.bad3 && r.good.lv === 'match' && r.bad3.lv !== 'match' && r.good.d > r.bad3.d, '3. попали в желание — теплее, чем мимо', { good: r.good, bad: r.bad3 });
    check(r.far && (r.far.l361 || []).some(l => /^Отправить подарок · от /.test(l)) && r.far.ex && /не рядом/i.test(r.far.modal || '') && !/можно спросить/i.test(r.far.modal || '') && r.far.rec && /Отправили/.test(r.far.rec) && r.far.rec.split(r.far.name).length === 2, '6. ребёнок не рядом: сертификат посылкой, запись «Отправили», имя — один раз, без «можно спросить»', r.far);
    check(r.auto && !r.auto.modal && r.auto.kd && r.auto.spent > 0 && r.auto.fit !== false, '7. решение героя 382: окна нет, подарок выбран сам и по карману по правилу 382', r.auto);
    check(r.teen && (r.teen.l361 || []).some(l => /^Деньги на праздник/.test(l)) && (r.teen.labels || []).length >= 3 && !(r.teen.labels || []).some(l => /^Деньги в конверте/.test(l)), '9. подросток 14+ дома: деньги — только «Деньги на праздник» 361', r.teen);
    check(r.close && (r.close.l361 || []).some(l => /^Подарок · от /.test(l)) && r.close.hobby && r.close.price > 0 && r.close.price === r.close.spent && Math.abs(r.close.got - r.close.spent) < 1 && r.close.cd && r.close.cd.g401 && r.close.cd.g401.k === 'money' && r.close.rec && r.close.cls === 'answer', '5. близкий: «Подарок · от N» → деньги — ровно в кошелёк, запись — ответ (лимит зарисовок её не режет)', r.close);
    check(r.rep && r.rep.item && /уже дарили в/.test(r.rep.hint || '') && r.rep.hist === 2 && r.rep.lv !== 'match' && r.rep.rec && /уже|Такое уже было/.test(r.rep.rec) && !/(хотел|ждал)[^.]*(для своего увлечения|набор красок)/i.test(r.rep.rec), '4. тот же подарок через год — подсказка, радости меньше, запись', r.rep);
    check(r.bad && !r.bad.length, '2–7. NaN нет', r.bad);
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
