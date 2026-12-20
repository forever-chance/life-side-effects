// Проверки сборки 359 «Свадьба и свои праздники» (wedding359-data.js, wedding359.js, wedding359-win.js).
//   node tools/verify359_wedding.js            — с индексом цен 294
//   INF=off node tools/verify359_wedding.js    — без индекса
//   BASE=1 — index.html без wedding359*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__wed359On.
//  0. Подключение, офлайн-список, кэш, text_audit, таблица на 25 стран, без Math.random и lookbehind.
//  1. Флаг выключен: s побайтово как без файлов (предложение, брак, полгода).
//  2. Помолвка → свадьба в дату: брак в день свадьбы, запись, окно фамилии; окно не пишет.
//  3. Деньги в месяц свадьбы: прогноз = факт, monthlyBudget; не хватило — роспись вдвоём.  4. Оплата сразу.
//  5. «Свадьбы не будет» и расторжение.  6. Предложение партнёра и ультиматум — помолвка.  7. Старая свадьба 275.80.
//  8. Родня: союз → свадьба 270.  9. День рождения.  10. Новоселье.  11. Прощание с партнёром.
//  12. Смешанные праздники.  13. Гость без визы.  14. Личные даты и забытая годовщина.  NaN — нет.
//  15. Правки проверки: расставание и смерть до свадьбы, откат, всё или ничего на краевом остатке, переспрос,
//      шум дней рождения и забытых дат, лимит пар 350, прощание «вместе», лента и подписи.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="wedding359(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 359, age = '18', gender = 'f', inf = process.env.INF || '', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(on => { if (on) window.__wed359On = true; }, on);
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

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без wedding359*.js' : 'код: wedding359*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const w = order.indexOf('wedding359-win.js'), g = order.indexOf('gate277b.js'), d = order.indexOf('wedding359-data.js'), j = order.indexOf('wedding359.js'), k = order.indexOf('forks306.js');
      check(BASE || w >= 0 && w < g && d >= 0 && j === d + 1 && j < k && d > order.indexOf('fixes27599.js') && require('./order_check').tail(order, j, k), '0. wedding359-win.js до gate277b.js; wedding359-data.js и wedding359.js — после 357, перед forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['wedding359.js', 'wedding359-data.js', 'wedding359-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-317\.(12[3-9]|1[3-9]\d|[2-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.123 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'wedding359-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'wedding359-data\.js'/.test(ta), '0. wedding359-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['wedding359.js', 'wedding359-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /wedding359/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-359.txt')) && /verify359_wedding/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')) && fs.existsSync(path.join(ROOT, 'docs/plans/wedding/texts-359.md')), '0. CLAUDE.md, CHANGES-359.txt, release-suite.sh, тексты для владелицы');
      if (!BASE) {
        const c = {}; new Function('ctx', fs.readFileSync(path.join(ROOT, 'wedding359-data.js'), 'utf8') + ';ctx.W=wed359Country;ctx.D=wed359Def;')(c);
        const CC = require('./lib/countries').ALL.slice();
        check(CC.every(x => c.W[x] && c.W[x].lead > 0 && ['sign', 'dinner', 'party'].includes(c.W[x].fmt) && c.W[x].marry > 0 && c.W[x].marry <= 1 && /^[ABC]$/.test(c.W[x].c)) && Object.keys(c.W).every(x => require('./lib/countries').KNOWN ? require('./lib/countries').KNOWN.includes(x) : true) && Object.keys(c.W).length >= 25 && c.D && c.D.lead > 0, '0. таблица страны — на все 25 и запасной вариант для новой страны');
      }
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index });
        const r = await ev(pg, () => {
          __adult({ age: 30 });
          const P = __person('Партнер', 85, 31, 'm'); P.partnerSince = s.year - 3; P.inner.trust = 85; P.inner.strain = 3;
          const H = window.h316; if (H) window.h316 = () => 0;
          marriageDialog(P.id); __click(/^Сделать предложение$/); __click(/^Оставить свою/); __close();
          if (H) window.h316 = H;
          for (let k = 0; k < 6; k++) __month();
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), married: P.married };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap, '1. флаг выключен: s побайтово как без wedding359*.js (предложение, брак, полгода)', a.r.error || b.r.error || (a.r.snap !== b.r.snap ? (() => { const x = JSON.parse(a.r.snap), y = JSON.parse(b.r.snap), out = []; const walk = (u, v, p) => { if (out.length > 8 || u === v) return; if (typeof u !== 'object' || typeof v !== 'object' || !u || !v) { out.push(p + ': ' + JSON.stringify(u)?.slice(0, 80) + ' → ' + JSON.stringify(v)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) walk(u[k], v[k], p + '.' + k); }; walk(x, y, 's'); return out; })() : ''));
      check(a.r.married === true, '1. без флага брак — сразу, как раньше', a.r.married);
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
    await pg.evaluate(EXTRA);
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 30 });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      const t0 = () => s.clock.ticks;
      // 2. Помолвка → свадьба в дату.
      const P = __mk('m');
      const H = window.h316; if (H) window.h316 = () => 0;
      marriageDialog(P.id); out.click2 = __click(/^Сделать предложение$/); __close();
      if (H) window.h316 = H;
      const W = s.wed359?.eng;
      out.eng = { married: P.married, st: W?.st, rec: __rec('Помолвка · ' + P.name)?.text || null, items: __w(), pend: s.pending.filter(q => q.type === 'marriageName271').length, mem: (P.memories || []).slice(-2) };
      render(); __close(); const A = SNAP(); openDecision24('w359', 'eng'); const B = SNAP();
      out.write2 = __diff(A, B); out.labels2 = __labels(); out.modal2 = __modal();
      out.date = __click(/^Дата · /); __close();
      out.at = W ? W.at - t0() : null;
      out.before = [];
      for (let k = 0; k < 2; k++) { __month(); out.before.push(P.married); }
      const pend = __mon();
      out.wed = { married: P.married, st: W?.st, rec: __rec('Ваша свадьба')?.text || null, w275: s.wed27580?.st, v359: s.wed27580?.v359, name: pend.some(q => q.type === 'marriageName271' && q.id === P.id), items: __w() };
      out.profile = (bioRows().find(x => x[0] === 'marital') || [])[2];
      // 3. Деньги в месяц свадьбы — прогноз = факт.
      __clear();
      const P3 = __mk('m');
      s.cash = c().cost * 3;
      engage359(P3, 'hero');
      const W3 = s.wed359.eng;
      W3.at = t0() + 1; W3.fmt = 'dinner'; W3.guests = []; W3.price = wedQuote27580('dinner', 0).total; W3.ok = true;
      const mb = monthlyBudget();
      out.mb3 = { v: mb.wed359, price: W3.price };
      W3.at = t0() + 2;
      out.f3 = {}; __money6(out.f3);
      out.w3 = { st: W3.st, amt: s.wed27580?.amt, price: W3.price, married: P3.married };
      // Не хватило денег — роспись вдвоём.
      __clear();
      const P3b = __mk('m');
      engage359(P3b, 'hero');
      const W3b = s.wed359.eng; W3b.at = t0() + 1; W3b.price = wedQuote27580('party', 0).total; W3b.fmt = 'party';
      s.cash = Math.round(W3b.price / 3); W3b.ok = s.cash >= W3b.price;
      out.line3b = at27514(1, () => (lines27514().out || []).some(x => x.id === 'wed359'));
      const cash3b = s.cash; __mon();
      out.cut3 = { st: W3b.st, cut: W3b.cut, married: P3b.married, rec: (s.log.find(e => e.title === 'Ваша свадьба')?.text || ''), chg: W3b.chg };
      // 4. Оплата сразу.
      __clear();
      const P4 = __mk('m'); s.cash = c().cost * 3;
      engage359(P4, 'hero');
      const W4 = s.wed359.eng;
      openDecision24('w359', 'eng');
      const payB = __btn(/^Оплатить сейчас · /); out.payLabel = payB ? payB.textContent : null;
      const c4 = s.cash; out.pay4 = __click(/^Оплатить сейчас · /); __close();
      out.spent4 = Math.round(c4 - s.cash); out.price4 = W4.price; out.pay4st = W4.pay;
      W4.at = t0() + 1; __mon();
      out.w4 = { st: W4.st, married: P4.married, amt: s.wed27580?.amt };
      // 5. «Свадьбы не будет» и расторжение.
      __clear();
      const P5 = __mk('m'); engage359(P5, 'hero'); const s5 = P5.inner.strain;
      openDecision24('w359', 'eng'); out.off5 = __click(/^Свадьбы не будет, остаёмся вместе$/); __close();
      out.w5 = { st: s.wed359.eng?.st, strain: P5.inner.strain - s5, rec: __rec('Свадьбы не будет · ' + P5.name)?.text || null, partner: currentPartner()?.id === P5.id };
      engage359(P5, 'hero');
      P5.role = 'Бывший партнер'; __mon();
      out.lost5 = { st: s.wed359.eng?.st, rec: __rec('Помолвка расторгнута · ' + P5.name)?.text || null };
      // 6. Предложение партнёра — помолвка; ультиматум — помолвка.
      __clear();
      const P6 = __mk('f');
      const IW = initiativeWhy68; initiativeWhy68 = () => '';
      const z = initiatives68(), q = { id: 'ini359', person: P6.id, kind: 'marry', status: 'offered', created: t0(), expires: t0() + 4 };
      z.offers.push(q);
      out.ini = respondInitiative68(q.id, true);
      initiativeWhy68 = IW;
      out.w6 = { married: P6.married, st: s.wed359.eng?.st, q: q.status, name: s.pending.filter(x => x.type === 'marriageName271').length, why: initiativeWhy68(P6, 'marry') };
      __close(); s.wed359.eng = null;
      if (typeof marry85 === 'function') { marry85(P6); out.ult = { married: P6.married, st: s.wed359.eng?.st }; }
      // 7. Старая свадьба 275.80 доигрывается.
      __clear();
      const P7 = __mk('m'); P7.married = true;
      s.wed27580 = { pid: P7.id, t: t0(), until: t0() + 12, st: 'open' };
      out.old7 = { item: decisionItems24().filter(i => i?.ref?.kind === 'wed27580').length, mine: __w() };
      s.cash = c().cost * 3;
      openDecision24('wed27580', P7.id); __click(/^Оплатить свадьбу$/); __close();
      __mon();
      out.old7.st = s.wed27580?.st; out.old7.rec = !!__rec('Ваша свадьба');
      P7.married = false; P7.role = 'Бывший партнер';
      // 8. Родня: союз → свадьба 270.
      const sis = __person('Сестра', 70, 28, 'f'), bf = __person('Партнёр близкого', 40, 30, 'm');
      adultState55(sis).partner = bf.id; adultState55(bf).partner = sis.id; adultState55(sis).pairedAt = t0() - 14;
      familyState27(); const u = { id: 'union359t', a: sis.id, b: bf.id, status: 'together', since: t0() - 14, nextChild: t0() + 12, generation58: true, f335u: 1 };
      s.family27.unions.push(u);
      const mk0 = wed359Country[s.country].marry; wed359Country[s.country].marry = 1;
      const w8 = kinUnion359(sis, bf, u);
      wed359Country[s.country].marry = mk0;
      out.kin8 = { w: !!w8, due: w8 ? w8.due - t0() : null, rec: __recRe(/^Помолвка в семье · /)?.text || null, planned: socialFix270().weddings.some(x => x.host === sis.id && x.status === 'planned') };
      for (let k = 0; k < 8; k++) __month();
      out.kin8.married = !!sis.npcMarried54;
      out.kin8.wedRec = !!s.log.find(e => e.title === 'Свадьба · ' + sis.name);
      // 9. День рождения.
      const G = __person('Друг', 75, 30, 'm');
      s.birthMonth = (s.clock.month + 1) % 12;
      out.bd9 = { open: bdOpen359(), items: __w() };
      render(); __close(); const A9 = SNAP(); openDecision24('w359', 'bd'); const B9 = SNAP(); out.bd9.write = __diff(A9, B9); out.bd9.labels = __labels();
      const c9 = s.cash; out.bd9.click = __click(/^Позвать гостей · /); __close(); out.bd9.spent = Math.round(c9 - s.cash);
      out.bd9.plan = s.wed359.bd ? s.wed359.bd.how : null;
      const age9 = s.age; __month();
      out.bd9.age = s.age - age9; out.bd9.rec = __recRe(/^Ваш день рождения · /)?.text || null;
      { const keep = s.people; s.people = s.people.filter(p => !['Мать', 'Отец', 'Брат', 'Сестра', 'Друг', 'Партнер', 'Ребенок'].includes(p.role)); const y = s.wed359.bdy, q0 = s.wed359.bdq; s.wed359.bdq = null; __room(); try { bday359(s.age + 1); } finally { s.people = keep; s.wed359.bdy = y; s.wed359.bdq = q0; } out.bd9.alone = __recRe(/^День рождения в одиночестве · /)?.text || null; }
      // 10. Новоселье.
      s.wed359.hwT = null;
      if (s.housing.listing41) s.housing.listing41 = { ...s.housing.listing41, id: 'new359' }; else s.housing.propertyId = 'new359';
      __mon();
      out.hw10 = { st: s.wed359.hw?.st, items: __w() };
      openDecision24('w359', 'hw'); const c10 = s.cash; out.hw10.click = __click(/^Позвать на новоселье · /); __close(); out.hw10.spent = Math.round(c10 - s.cash);
      __mon(); out.hw10.rec = __rec('Новоселье')?.text || null; out.hw10.st2 = s.wed359.hw?.st;
      // 11. Прощание с партнёром.
      __clear();
      const F = __mk('m'); F.married = true;
      const inl = __person('Родственник', 55, 60, 'f'); F.bio27 = F.bio27 || {}; F.bio27.parents = [inl.id];
      F.alive = false; F.died54 = { tick: t0(), year: s.year, age: F.age };
      const pend11 = __mon();
      out.fun11 = { q: pend11.filter(x => x.type === 'fun359').length };
      const q11 = pend11.find(x => x.type === 'fun359');
      if (q11) {
        s.pending = [q11]; resolvePending();
        out.fun11.title = document.querySelector('#modal h2,#modal h3')?.textContent || __modal().split('\n')[0];
        out.fun11.labels = __labels();
        const c11 = s.cash; out.fun11.click = __click(/^Организовать прощание · /); __close();
        out.fun11.spent = Math.round(c11 - s.cash); out.fun11.price = funPrice359('full');
        out.fun11.rec = __rec('Прощание · ' + F.name)?.text || null;
      }
      // 12. Смешанные праздники.
      const X = __mk('m'); X.birthCountry = 'in'; X.cohabit = true; s.birthCountry = 'es';
      const pend12 = __mon();
      const q12 = pend12.find(x => x.type === 'mix359');
      out.mix12 = { q: !!q12 };
      if (q12) {
        s.pending = [q12]; resolvePending(); out.mix12.labels = __labels();
        out.mix12.click = __click(/^И тот и другой$/); __close();
        out.mix12.st = s.wed359.mix[X.id]?.st; out.mix12.rec = __rec('Праздники в семье · ' + X.name)?.text || null;
        const a0 = X.inner.affection;
        s.clock.month = holidayM303('in', s.year); __mon();
        out.mix12.year = !!s.wed359.hy[X.id + '|' + s.year] || Object.keys(s.wed359.hy).length > 0; out.mix12.aff = X.inner.affection - a0;
      }
      // 13. Гость без визы.
      const G2 = __person('Сестра', 70, 33, 'f'); G2.country = 'in'; G2.citizenships = ['in']; G2.birthCountry = 'in';
      out.g13 = { soon: guestWhy359(G2, t0() + 1), late: guestWhy359(G2, t0() + 6), kind: visaKind359(G2, t0() + 6) };
      { __clear(); const P13 = __mk('m'); s.cash = c().cost * 3; engage359(P13, 'hero'); const W13 = s.wed359.eng; W13.fmt = 'dinner'; W13.guests = [G2.id]; W13.price = wedQuote27580('dinner', 1).total; W13.ok = true; W13.at = t0() + 3;
        for (let k = 0; k < 3; k++) __month(); out.g13.wed = { st: W13.st, rec: (s.log.find(e => e.title === 'Ваша свадьба')?.text || '') }; }
      // 14. Личные даты и забытая годовщина.
      __clear();
      const Y = __mk('f'); Y.married = true; Y.wed359 = { t: t0() - 12 }; Y.character43 = { ids: ['trait-28'] }; Y.birthMonth = (s.clock.month + 6) % 12;
      out.pd14 = { items: __w() };
      const s14 = Y.inner.strain; __mon();
      out.pd14.miss = __rec('Забыли · ' + Y.name)?.text || null; out.pd14.strain = Y.inner.strain - s14;
      Y.birthMonth = s.clock.month;
      out.pd14.items2 = __w();
      const key = (decisionItems24().find(i => i?.ref?.kind === 'w359' && /^pb\|/.test(i.ref.id)) || {}).ref?.id;
      if (key) { openDecision24('w359', key); const c14 = s.cash; out.pd14.gift = __click(/^Подарок · /); __close(); out.pd14.spent = Math.round(c14 - s.cash); out.pd14.rec = __rec('День рождения · ' + Y.name)?.text || null; out.pd14.done = s.wed359.dt[key]; }
      // Союз — «в гражданском союзе» в профиле.
      Y.union27580 = { t: t0() }; out.union = (bioRows().find(x => x[0] === 'marital') || [])[2];
      out.bad = __bad();
      return out;
    });
    if (r.error) check(false, 'сценарий', r.error);
    else {
      note('дата: через ' + r.at + ' мес. · прогноз ' + JSON.stringify(r.f3?.F) + ' · факт ' + JSON.stringify(r.f3?.fact));
      check(r.click2 && r.eng.married === false && r.eng.st === 'eng' && /пожениться/.test(r.eng.rec || '') && r.eng.items.some(t => /^Свадьба · /.test(t)) && r.eng.pend === 0, '2. согласие — помолвка: брака нет, запись «Помолвка», пункт «Свадьба · Имя», окна фамилии нет', r.eng);
      check(!r.write2.length, '2. окно свадьбы ничего не пишет', r.write2);
      check(r.labels2.some(l => /^Оплатить сейчас · /.test(l)) && r.labels2.some(l => /^Свадьбы не будет/.test(l)) && r.labels2.some(l => /^Дата · /.test(l)), '2. в окне — оплата, дата, отмена', r.labels2);
      check(r.date && r.at === 3 && r.before.every(x => x === false), '2. дата через 3 мес.; до дня свадьбы брака нет', { d: r.date, at: r.at, b: r.before });
      check(r.wed.married && r.wed.st === 'done' && r.wed.rec && r.wed.w275 === 'done' && r.wed.v359 === 1 && r.wed.name && !r.wed.items.some(t => /^Свадьба · /.test(t)), '2. в день свадьбы — брак, «Ваша свадьба», окно фамилии; пункт ушёл', r.wed);
      check(!r.mb3 || r.mb3.v === r.mb3.price, '3. monthlyBudget видит свадьбу в ближайший месяц', r.mb3);
      check(r.f3 && JSON.stringify(r.f3.F) === JSON.stringify(r.f3.fact), '3. прогноз = факт через месяц свадьбы', r.f3);
      check(r.w3.st === 'done' && r.w3.amt === r.w3.price && r.w3.married, '3. в месяц свадьбы списано ровно по плану', r.w3);
      check(r.line3b === false && r.cut3.st === 'done' && r.cut3.cut === 1 && r.cut3.married && /расписались вдвоём/.test(r.cut3.rec) && r.cut3.chg && r.cut3.chg.v === 0, '3. денег не хватило — строки нет, роспись вдвоём, ничего не списано', { l: r.line3b, c: r.cut3 });
      check(r.pay4 && r.spent4 === Math.round(r.price4) && r.pay4st === 'now' && r.w4.st === 'done' && r.w4.married && Math.round(r.w4.amt) === Math.round(r.price4), '4. оплата сразу: сумма на кнопке = списание, в месяц свадьбы — без второго списания', { p: r.pay4, sp: r.spent4, pr: r.price4, w: r.w4, l: r.payLabel });
      check(r.off5 && r.w5.st === 'off' && r.w5.strain > 0 && r.w5.rec && r.w5.partner, '5. «Свадьбы не будет»: остаётесь вместе, обида, запись', r.w5);
      check(r.lost5.st === 'lost' && r.lost5.rec, '5. расстались до свадьбы — «Помолвка расторгнута»', r.lost5);
      check(r.ini === true && r.w6.married === false && r.w6.st === 'eng' && r.w6.q === 'accepted' && r.w6.name === 0 && /помолвлены/.test(r.w6.why || ''), '6. «Согласиться» на предложение партнёра — помолвка, без окна фамилии; новое предложение — серая причина', r.w6);
      check(!r.ult || r.ult.married === false && r.ult.st === 'eng', '6. ультиматум «пожениться» — помолвка', r.ult);
      check(r.old7.item === 1 && !r.old7.mine.some(t => /^Свадьба · /.test(t)) && r.old7.st === 'done' && r.old7.rec, '7. старая свадьба 275.80 (брак уже есть) доигрывается как была', r.old7);
      check(r.kin8.w && r.kin8.planned && /решили пожениться/.test(r.kin8.rec || '') && r.kin8.married, '8. союз родни — помолвка и свадьба 270 в свой срок', r.kin8);
      check(r.bd9.open && r.bd9.items.includes('Ваш день рождения') && !r.bd9.write.length && r.bd9.click && r.bd9.spent > 0 && r.bd9.plan === 'party' && r.bd9.age === 1 && r.bd9.rec, '9. день рождения: пункт, окно не пишет, гости — запись в день рождения', r.bd9);
      check(/Никто не вспомнил/.test(r.bd9.alone || ''), '9. никого рядом — «День рождения в одиночестве»', r.bd9.alone);
      check(r.hw10.st === 'open' && r.hw10.items.includes('Новоселье') && r.hw10.click && r.hw10.spent > 0 && r.hw10.rec && r.hw10.st2 === 'done', '10. новоселье после переезда: пункт, оплата, праздник в следующем месяце', r.hw10);
      check(r.fun11.q === 1 && /^Прощание · /.test(r.fun11.title || '') && r.fun11.labels?.some(l => /^Пусть организуют родные · /.test(l)) && r.fun11.click && r.fun11.spent === Math.round(r.fun11.price) && r.fun11.rec, '11. прощание с партнёром: окно через шлюз, родные могут взять на себя, сумма = списание, запись', r.fun11);
      check(r.mix12.q && r.mix12.click && r.mix12.st === 'both' && r.mix12.rec && r.mix12.year && r.mix12.aff > 0, '12. смешанные праздники: окно, выбор, праздник партнёра в его месяц', r.mix12);
      check(r.g13.soon.block && /виза/.test(r.g13.soon.why) && !r.g13.late.block && /успеет/.test(r.g13.late.why) && r.g13.kind === 'visa', '13. гость из Индии на свадьбу в Испании: без времени на визу — серая с причиной, с запасом — успеет', r.g13);
      check(r.g13.wed && r.g13.wed.st === 'done' && /Из-за границы приехали: /.test(r.g13.wed.rec), '13. в день свадьбы гость с визой приехал из-за границы — в записи', r.g13.wed);
      check(r.pd14.items.some(t => /^Годовщина свадьбы · /.test(t)) && /забыли/.test(r.pd14.miss || '') && r.pd14.strain > 0, '14. годовщина свадьбы: пункт; забыли — сентиментальный партнёр обижен', r.pd14);
      check(r.pd14.items2.some(t => /^День рождения · /.test(t)) && r.pd14.gift && r.pd14.spent > 0 && r.pd14.rec && r.pd14.done === 'gift', '14. день рождения партнёра: подарок — сумма, запись, дата закрыта', r.pd14);
      check(/гражданском союзе/.test(r.union || ''), 'в профиле — «В гражданском союзе · Имя»', r.union);
      check(!r.bad.length, 'NaN и бесконечности в сохранении — нет', r.bad);
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();

    // ---------- 15. Правки проверки 359 ----------
    if (!BASE) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 3591 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        const out = {}, t0 = () => s.clock.ticks;
        __adult({ age: 30 });
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        // а) расстались до свадьбы — сразу «расторгнута», правда о деньгах, в месяц свадьбы ничего не списано.
        const P = __mk('m'); s.cash = c().cost * 3;
        engage359(P, 'hero'); const W = s.wed359.eng; W.at = t0() + 1; W.ok = true;
        endPair27579(P, 'player');
        out.a = { st: W.st, rec: __rec('Помолвка расторгнута · ' + P.name)?.text || null, line: at27514(1, () => (lines27514().out || []).some(x => x.id === 'wed359')), mb: monthlyBudget().wed359 || 0 };
        const ca = s.cash; __mon(); out.a.chg = W.chg || null;
        // б) партнёр умер — сразу после хода, без списания.
        __clear();
        const P2 = __mk('m'); engage359(P2, 'hero'); const W2 = s.wed359.eng; W2.at = t0() + 2;
        P2.alive = false; P2.died54 = { tick: t0(), year: s.year, age: P2.age };
        __mon();
        out.b = { st: W2.st, rec: __rec('Помолвка расторгнута · ' + P2.name)?.text || null, chg: W2.chg || null };
        // в) пара уже в браке (откат на 357 и обратно) — помолвка закрыта тихо, без списания.
        __clear();
        const P3 = __mk('m'); engage359(P3, 'hero'); const W3 = s.wed359.eng; W3.at = t0() + 1; W3.ok = true;
        P3.married = true; const n3 = s.log.length;
        out.c = { line: at27514(1, () => (lines27514().out || []).some(x => x.id === 'wed359')) };
        const c3 = s.cash; __mon();
        out.c.st = W3.st; out.c.chg = W3.chg || null; out.c.rec = s.log.slice(0, s.log.length - n3).some(e => /^Помолвка расторгнута/.test(e.title));
        // г) запись «Помолвка» не ссылается на снятое окно; ожидания «подождать» и пауза 316 сняты.
        __clear();
        const P4 = __mk('m');
        const I = initiatives68(); I.wait27580 = [{ id: P4.id, kind: 'marry', until: t0() + 6 }, { id: P4.id, kind: 'children', until: t0() + 6 }];
        P4.rom316 = { marry: { ans: 'wait', t: t0() - 6, until: t0() - 1, n: 1 } };
        const H = window.h316; if (H) window.h316 = () => 0;
        marriageDialog(P4.id); __click(/^Сделать предложение$/); __close();
        if (H) window.h316 = H;
        const e4 = __rec('Помолвка · ' + P4.name);
        out.d = { rec: !!e4, dec: e4 ? (e4.decision24 || null) : 'none', wait: (s.initiatives68.wait27580 || []).map(w => w.kind), rom: P4.rom316?.marry || null };
        // д) прогноз = факт на краевом остатке: цена ровно на границе «хватит» и на единицу выше.
        out.e = [];
        for (const extra of [-1, 2]) {
          __clear();
          const P5 = __mk('m'); s.cash = c().cost * 4;
          engage359(P5, 'hero'); const W5 = s.wed359.eng; W5.fmt = 'dinner'; W5.guests = []; W5.at = t0() + 2;
          const F1 = forecast27514(1)[0].cash;
          const net = at27514(2, netMonth359, F1), res = reserve359();
          const debt = debts27514(2).reduce((n, q) => n + (q.pays[1] || 0), 0);
          W5.price = Math.round(F1 + net - debt - res) + extra; W5.pay = 'month';
          const F = forecast27514(3);
          const fline = at27514(2, () => (lines27514().out || []).find(x => x.id === 'wed359')?.v || 0, F[0].cash);
          const o = {}; __money6(o);
          out.e.push({ extra, F: o.F, fact: o.fact, fline: Math.round(fline), price: W5.price, st: W5.st, cut: W5.cut, chg: W5.chg?.v });
        }
        // е) смешанные праздники: окно пропало до показа — переспросим; показанное без ответа — нет.
        __clear();
        const X = __mk('m'); X.birthCountry = 'in'; X.cohabit = true; s.birthCountry = 'es';
        const p1 = __mon(); out.f = { q1: p1.filter(q => q.type === 'mix359').length, st1: s.wed359.mix[X.id]?.st };
        s.wed359.mix[X.id].st = 'q'; /* окно не открылось (очередь очистили) */
        const p2 = __mon(); out.f.q2 = p2.filter(q => q.type === 'mix359').length;
        out.f.st3 = s.wed359.mix[X.id]?.st;
        const p4 = __mon(); out.f.q4 = p4.filter(q => q.type === 'mix359').length;
        X.role = 'Бывший партнер'; X.cohabit = false;
        // ж) шум: тихий день рождения — не каждый год; забытый день рождения мамы — не чаще раза в три года.
        const z = s.wed359; z.bdq = null;
        const before = s.log.length; const ages = [];
        const tk = s.clock.ticks, yr = s.year;
        for (let a = 31; a <= 39; a++) { z.bdy = null; z.bd = null; s.clock.ticks += 12; s.year++; __room(); const n = s.log.length; bday359(a); if (s.log.length > n) ages.push(a); }
        s.clock.ticks = tk; s.year = yr;
        out.g = { ages };
        const M = __person('Мать', 70, 60, 'f'); M.character43 = { ids: ['trait-28'] };
        let misses = 0;
        for (let y = 0; y < 3; y++) { const x = { key: 'pb|' + M.id + '|' + (s.year + y), kind: 'pb', p: M }; s.clock.ticks += 12; if (pdMiss359(x, false)) misses++; }
        s.clock.ticks -= 36;
        out.g.misses = misses;
        // з) союз родни — под лимитом пар 350: в месяц, когда пара уже записана, «Помолвки в семье» нет.
        const sis = __person('Сестра', 70, 28, 'f'), bf = __person('Партнёр близкого', 40, 30, 'm');
        adultState55(sis).partner = bf.id; adultState55(bf).partner = sis.id;
        familyState27(); const u = { id: 'union359z', a: sis.id, b: bf.id, status: 'together', since: t0(), nextChild: t0() + 12, f335u: 1 };
        s.family27.unions.push(u);
        if (typeof st350 === 'function') st350().pr.push(t0());
        const mk0 = wed359Country[s.country].marry; wed359Country[s.country].marry = 1;
        window.__bg350On = true; const w8 = kinUnion359(sis, bf, u); window.__bg350On = false;
        wed359Country[s.country].marry = mk0;
        out.h = { w: !!w8, rec: !!s.log.find(e => e.title === 'Помолвка в семье · ' + sis.name + ' и ' + bf.name), lim: typeof pairOk350 === 'function' };
        // и) прощание «вместе»: вторая половина — из денег родных; у родных нет денег — вариант серый.
        const F2 = __mk('m'); F2.married = true;
        const inl = __person('Родственник', 55, 60, 'f'); F2.bio27 = F2.bio27 || {}; F2.bio27.parents = [inl.id];
        inl.privateCash = 0;
        F2.alive = false; F2.died54 = { tick: t0(), year: s.year, age: F2.age };
        s.cash = c().cost * 3;
        const pend = __mon(); const q11 = pend.find(x => x.type === 'fun359');
        out.i = { q: !!q11 };
        if (q11) {
          s.pending = [q11]; resolvePending();
          const hb = __btn(/^Вместе · /); out.i.grey = hb ? hb.disabled || hb.getAttribute('aria-disabled') === 'true' || /серая|disabled/.test(hb.className) : null;
          __close();
          inl.privateCash = c().cost; const w0 = inl.privateCash, c0 = s.cash;
          s.pending = [q11]; resolvePending(); out.i.click = __click(/^Вместе · /); __close();
          out.i.kin = Math.round(w0 - inl.privateCash); out.i.me = Math.round(c0 - s.cash);
          out.i.rec = __rec('Прощание · ' + F2.name)?.text || null;
        }
        // к) лента и подписи «Что изменилось».
        out.k = { tl: typeof timelineTopic88 === 'function' ? [timelineTopic88({ title: 'Ваша свадьба' }), timelineTopic88({ title: 'Гражданский союз' })] : null, lab: typeof label351 === 'function' ? label351('wedding359') : null };
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '15. сценарий', r.error);
      else {
        check(r.a.st === 'lost' && /ничего не заплатили/.test(r.a.rec || '') && r.a.line === false && !r.a.mb && !(r.a.chg && r.a.chg.v > 0), '15а. расстались до свадьбы: сразу «Помолвка расторгнута» с правдой о деньгах, строки и списания нет', r.a);
        check(r.b.st === 'lost' && /больше нет/.test(r.b.rec || '') && !(r.b.chg && r.b.chg.v > 0), '15б. партнёра не стало — помолвка закрыта сразу, без списания', r.b);
        check(r.c.line === false && r.c.st === 'closed' && !(r.c.chg && r.c.chg.v > 0) && !r.c.rec, '15в. пара уже в браке (откат) — помолвка закрыта тихо, без списания и записи', r.c);
        check(r.d.rec && !r.d.dec && JSON.stringify(r.d.wait) === '["children"]' && !r.d.rom, '15г. «Помолвка» без «Решение закрыто…»; «подождать» о браке и пауза 316 сняты', r.d);
        for (const e of r.e) check(JSON.stringify(e.F) === JSON.stringify(e.fact) && (e.extra < 0 ? e.fline === Math.round(e.price) && e.cut === 0 : e.fline === 0 && e.cut === 1 && !e.chg), '15д. краевой остаток (цена ' + (e.extra < 0 ? 'ровно влезает' : 'на 2 выше') + '): прогноз = факт, всё или ничего', e);
        check(r.f.q1 === 1 && r.f.q2 === 1 && r.f.st3 === 'shown' && r.f.q4 === 0, '15е. смешанные праздники: окно не открылось — переспросили; показали — больше не спрашиваем', r.f);
        check(r.g.ages.length >= 2 && r.g.ages.length <= 4 && r.g.ages[0] === 31, '15ж. тихий день рождения — не каждый год', r.g);
        check(r.g.misses === 1, '15ж. забытый день рождения мамы — запись и обида не чаще раза в три года', r.g);
        check(r.h.lim && r.h.w && !r.h.rec, '15з. союз родни под лимитом пар 350 — свадьба назначена, второй записи нет', r.h);
        check(r.i.q && r.i.grey === true && r.i.click && r.i.kin > 0 && r.i.kin === r.i.me && r.i.rec, '15и. прощание «вместе»: у родных нет денег — серая; есть — половина из их денег', r.i);
        check(r.k.tl && r.k.tl[0] === 'relationships' && r.k.tl[1] === 'relationships' && r.k.lab === 'Свадьба и праздники', '15к. лента — «Ваша свадьба» и «Гражданский союз» в отношениях; «Что изменилось» — «Свадьба и праздники»', r.k);
        check(!r.bad.length, '15. NaN — нет', r.bad);
      }
      check(!errors.length, '15. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
