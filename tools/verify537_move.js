// Проверки сборки 537 «Переезд: на «немного» и маршрут» (move537-data.js, move537.js) поверх плана 484.
//   node tools/verify537_move.js            — с индексом цен 294
//   INF=off node tools/verify537_move.js    — без индекса
//   BASE=1 — index.html без move537*.js: проверки нового поведения падают.
// ONLY=1,2… — разделы.
//  0. Подключение.
//  1. Без window.__move537On — s побайтово как без файлов 537 («немного» и «заметно», 30 мес.).
//  2. «Немного»: принятое место в другом городе своей страны — план, переезд, выход на работу; прогноз = факт через месяц переезда.
//  3. «Немного»: за границу — плана нет; план, задуманный на «заметно» за границу, на «немного» снимается.
//  4. «Немного» — запас больше, чем на «заметно».
//  5. К маме, которой нужна помощь, — жить у неё (едете один); прогноз = факт.
//  6. Своих денег на переезд не хватает, у мамы или папы — с запасом: платят они; прогноз = факт; приписки.
//  7. Денег хватает — платите сами; решение 382 на предложение с переездом на «немного» — как было.
//  8. Жизнь 22→40 на «немного»: без ошибок и NaN.
//  9. По проверке: у родителя денег почти на пороге, своих — чуть больше резерва: прогноз = факт (деньги родителя на начало месяца).
// 10. По проверке: место за границей не заслоняет место в своей стране; мама в доме с уходом — не «жить у неё»; окно плана — «Нужно иметь» по порогу уровня.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO537 = INDEX0.replace(/<script src="move537(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO537 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && (!ok || process.env.SHOW) ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 484, gender = 'f', on = true, index = INDEX, money = false, lvl = 'some' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on.m484) { window.__move484On = 1; if (on.m537) window.__move537On = 1; } }, { m484: true, m537: on });
  await ctx.addInitScript(l => { window.__auto325Lvl = l; window.__move377On = 1; }, lvl);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

function SETUP() {
  window.__goal = (kind, ctx = {}, key) => {
    key = key || (kind === 'see342' ? 'see342:' + ctx.pid : kind);
    const G = goals296(); G.list = G.list.filter(x => x.key !== key);
    const g = { id: 'goal' + (++G.n), key, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 60, snap: {}, status: 'active' };
    G.list.push(g); return g;
  };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
  window.__other = () => (cities[s.country] || []).find(c => c !== residenceCity());
  // Принятое место работы в другом городе (своя страна) или в другой стране.
  window.__app = (o = {}) => {
    const x = path16(), cc = o.country || s.country, city = o.city || (cc === s.country ? __other() : cities[cc][0]);
    let v = null;
    for (const p of professions16) { let w = []; const f = fakeVac318(p); f.country = cc; f.city = city; f.language = country16[cc][0]; f.allowedCountries = [cc]; f.format = cc === s.country ? 'city' : 'abroad'; f.salary = Math.round(o.salary || c().wage * 1.4); f.employer = 'Компания «Север»'; f.area = 'center'; f.id = 'vac537-' + (o.n || 1);
      try { w = jobEligibility16(f).why; } catch (e) { continue; } if (!w.length && !p.license) { v = f; break; } }
    if (!v) return null;
    if (o.abroad) v.abroad402 = { v: 402, cc, city, how: 'move', salE: v.salary, geo: 1, need: true, m: 3, p: 1, roll: 0, src: 'rec' };
    const a = { id: 'app537-' + (o.n || 1), status: o.status || 'accepted', vacancy: v, expires: s.clock.ticks + 14, created: s.clock.ticks };
    x.jobApplications.push(a); return a;
  };
  window.__toPlan = (n = 24) => { for (let i = 0; i < n && !s.move484?.plan; i++) __month(); return s.move484?.plan || null; };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без move537*.js' : 'код: move537*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('move537-data.js'), j = order.indexOf('move537.js'), m = order.indexOf('move484.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d > m && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. move537*.js — после move484.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['move537.js', 'move537-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(raw), '0. offline-assets.json: оба файла, по порядку, одна строка');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 408), '0. кэш 317.408 или новее');
      check(BASE || /LIVE_DATA = \{[^}]*'move537-data\.js'/.test(D('tools/text_audit.py')), '0. move537-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : D('move537.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /move537: 537/.test(D('tools/order_check.js')), '0. order_check: LATE.move537');
      check(BASE || /move537/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /на «немного» и маршрут с 537/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-537.txt')), '0. CLAUDE.md и CHANGES-537.txt');
      check(BASE || /name:'(53[7-9]|5[4-9]\d|[6-9]\d\d)'/.test(D('launch414-data.js')) && /\['537',/.test(D('ui453-data.js')), '0. build414 и «Что нового» — 537');
    }
    if (want(1)) {
      for (const lvl of ['some', 'much']) {
        const run = async (index, on) => {
          const b = await page(browser, { index, on, seed: 5371, lvl });
          await b.pg.evaluate(SETUP);
          const r = await ev(b.pg, () => { __adult(28); __app(); s.cash = c().cost * 40; for (let i = 0; i < 30; i++) __month(); delete s.savedAt; return SNAP(); });
          await b.ctx.close(); return { r, err: b.errors };
        };
        const a = await run(NO537, false), b = await run(INDEX0, false);
        check(typeof a.r === 'string' && a.r === b.r, '1. ' + lvl + ': без window.__move537On — s побайтово как без файлов 537', typeof a.r === 'string' && typeof b.r === 'string' ? 'разные' : [a.r, b.r]);
        check(!a.err.length && !b.err.length, '1. ' + lvl + ': ошибок страницы нет', [...a.err, ...b.err]);
      }
    }
    if (want(2)) {
      const b = await page(browser, { seed: 5372 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.cash = c().cost * 8; const a = __app(), city = a.vacancy.city;
        const out = { city }; const pl = __toPlan(6);
        out.plan = pl ? { k: pl.k, d: pl.at - s.clock.ticks } : null;
        if (!pl) return out;
        while (s.clock.ticks < pl.at - 2) __month();
        const F2 = forecast27514(6), fact = [];
        __month(); fact.push(s.cash);
        const F1 = forecast27514(6);
        __month(); fact.push(s.cash);
        out.d2 = [Math.round(F2[0].cash - fact[0]), Math.round(F2[1].cash - fact[1])];
        out.d1 = Math.round(F1[0].cash - fact[1]);
        out.now = residenceCity(); out.st = a.status; out.bad = __bad(); out.hist = s.move484.hist;
        return out;
      });
      check(!BASE && r.plan && r.plan.k === 'work' && r.plan.d === 6, '2. «немного»: принятое место в другом городе своей страны — план через полгода', r);
      check(!BASE && r.d2 && r.d2.every(v => Math.abs(v) <= 2) && Math.abs(r.d1) <= 2, '2. «немного»: прогноз = факт через месяц переезда', r);
      check(!BASE && r.now === r.city && r.st === 'employed', '2. «немного»: переезд и выход на работу', r);
      check(!r.bad?.length && !b.errors.length, '2. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    if (want(3)) {
      const b = await page(browser, { seed: 5373 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.pets = []; s.cash = c().cost * 30; const cc = s.country === 'de' ? 'nl' : 'de';
        const x = path16(); x.languages[country16[cc][0]] = 6; x.languages.en = 6;
        x.permits.push({ id: 'perm537', country: cc, basis: 'work', source: 'app537-1', work: true, study: true, start: s.clock.ticks, expires: s.clock.ticks + 60 });
        const a = __app({ country: cc, abroad: true }); if (!a) return { no: 'app' };
        const out = {}; out.planSome = !!__toPlan(10);
        window.__auto325Lvl = 'much'; const pl = __toPlan(6); out.planMuch = !!pl;
        window.__auto325Lvl = 'some'; out.gone = pl ? gone484(pl) : null;
        __month(); out.after = !!s.move484.plan; out.country = s.country === cc;
        return out;
      });
      check(!BASE && r.planSome === false, '3. «немного»: за границу — своего плана нет', r);
      check(!BASE && r.planMuch && r.gone === true && !r.country, '3. план за границу с «заметно» на «немного» снимается', r);
      check(!b.errors.length, '3. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(4)) {
      const b = await page(browser, { seed: 5374 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.cash = c().cost * 30; const a = __app(); const pl = __toPlan(6); if (!pl) return { no: 'plan' };
        const q = quote484(pl), mc = mc484();
        const cash = q.needed + 2.5 * mc;
        const out = {}; window.__auto325Lvl = 'some'; out.some = ready484(pl, cash, pl.at);
        window.__auto325Lvl = 'much'; out.much = ready484(pl, cash, pl.at);
        return out;
      });
      check(!BASE && r.some === 'money' && r.much === '', '4. на «немного» запас больше: денег хватит для «заметно», но не для «немного»', r);
      await b.ctx.close();
    }
    if (want(5)) {
      const b = await page(browser, { seed: 5375 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(34, { job: false }); s.cash = c().cost * 8;
        const m = s.people.find(p => p.role === 'Мать' && p.alive !== false) || s.people.find(p => p.role === 'Отец' && p.alive !== false);
        if (!m) return { no: 'mother' };
        m.city18 = __other(); m.country = s.country; m.inner.trust = 80; m.age = 82; m.health = 25; m.aging58 = { ...(m.aging58 || {}), history: m.aging58?.history || [] };
        __month();
        const city = typeof personCity62 === 'function' ? personCity62(m) : m.city18;
        const pl = __toPlan(60); const out = { city, plan: pl ? pl.k : null };
        if (!pl) return out;
        out.route = route537 ? route537(pl) : null;
        while (s.clock.ticks < pl.at - 1) __month();
        const F = forecast27514(3); __month(); out.d = Math.round(F[0].cash - s.cash);
        out.now = residenceCity(); out.mode = s.housing.mode; out.occ = s.housing.occupant === m.id;
        out.rec = s.log.find(e => /^Вы решили сами · Переезд к семье/.test(e.title))?.text || '';
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.plan === 'family' && r.route?.home === 'family', '5. к маме, которой нужна помощь, — план «жить у неё»', r);
      check(!BASE && r.now === r.city && r.mode === 'parents' && r.occ, '5. переехали — живёте у мамы', r);
      check(!BASE && Math.abs(r.d) <= 2, '5. прогноз = факт в месяц переезда', r);
      check(!BASE && /Жить будете у /.test(r.rec), '5. в записи о плане — «Жить будете у …»', r.rec);
      check(!r.bad?.length && !b.errors.length, '5. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    if (want(6)) {
      const b = await page(browser, { seed: 5376 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(24, { job: false }); s.cash = c().cost * 30;
        const ps = parents17(); if (!ps.length) return { no: 'parents' };
        for (const p of ps) { p.inner.trust = 80; p.privateCash = 0; }
        const m = ps[0]; m.privateCash = c().cost * 6;
        const a = __app(); const pl = __toPlan(6); if (!pl) return { no: 'plan' };
        while (s.clock.ticks < pl.at - 1) __month();
        const mc = mc484(), self = moveQuote68('work', pl.src, 'room', null, []), withP = moveQuote68('work', pl.src, 'room', m.id, []);
        s.cash = withP.needed + 3 * mc + (self.needed - withP.needed) * .4;
        m.privateCash = c().cost * 6;
        const out = { route: route537(pl), mid: m.id, own: Math.round(quote484(pl).own) };
        const pc0 = m.privateCash;
        const F = forecast27514(3); __month(); out.d = Math.round(F[0].cash - s.cash);
        out.now = residenceCity(); out.city = a.vacancy.city; out.st = a.status; out.paid = Math.round(pc0 - m.privateCash);
        out.done = s.log.find(e => e.self484)?.text || '';
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.route?.parent === r.mid && r.own === 0, '6. своих денег не хватает, у мамы или папы с запасом — платят они', r);
      check(!BASE && r.now === r.city && r.st === 'employed' && r.paid > 0, '6. переезд состоялся, разовые расходы списаны с родителя', r);
      check(!BASE && Math.abs(r.d) <= 2, '6. прогноз = факт в месяц переезда', r);
      check(!BASE && /оплатил/.test(r.done), '6. приписка к записи о переезде — кто оплатил', r.done);
      check(!r.bad?.length && !b.errors.length, '6. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    if (want(7)) {
      const b = await page(browser, { seed: 5377 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(24, { job: false }); s.cash = c().cost * 30;
        for (const p of parents17()) { p.inner.trust = 80; p.privateCash = c().cost * 6; }
        const a = __app(); const pl = __toPlan(6); if (!pl) return { no: 'plan' };
        const out = { route: route537(pl) };
        const o = __app({ status: 'offered', n: 2 }); out.y382 = yesWhy382({ key: 'jobOffer', ctx: 'job' }, { q: o });
        return out;
      });
      check(!BASE && r.route && r.route.parent === null && r.route.home === 'room', '7. денег хватает — платите сами, недорогая комната', r);
      check(r.y382 && r.y382 !== '', '7. решение 382 на предложение с переездом на «немного» — как было', r);
      await b.ctx.close();
    }
    if (want(8)) {
      const b = await page(browser, { seed: 5378 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(22); s.cash = c().cost * 4;
        for (let i = 0; i < 12 * 18 && !s.dead; i++) { if (i === 30) __app(); __month(); }
        return { bad: __bad(), age: s.age, err: window.__err484 || '' };
      });
      check(!r.bad?.length && !r.err && !b.errors.length, '8. жизнь 22→40 на «немного»: без ошибок и NaN', [r.bad, r.err, b.errors]);
      await b.ctx.close();
    }
    if (want(9)) {
      for (const [k, margin] of [['под', 1.27], ['над', 1.34]]) {
        const b = await page(browser, { seed: 5379 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, (margin) => {
          window.createIncident56 = () => null;
          __adult(24, { job: false }); s.cash = c().cost * 30;
          const ps = parents17(); if (!ps.length) return { no: 'parents' };
          for (const p of ps) { p.inner.trust = 80; p.privateCash = 0; }
          const m = ps[0];
          const a = __app(); const pl = __toPlan(6); if (!pl) return { no: 'plan' };
          while (s.clock.ticks < pl.at - 1) __month();
          const mc = mc484(), self = moveQuote68('work', pl.src, 'room', null, []);
          s.cash = self.needed - self.upfront + 1.4 * mc;
          m.privateCash = (self.upfront * margin + c().cost * .1) / fxRate86(m.country);
          const out = { route: route537(pl) };
          const F = forecast27514(3); __month(); out.d = Math.round(F[0].cash - s.cash);
          out.moved = residenceCity() === a.vacancy.city;
          out.bad = __bad();
          return out;
        }, margin);
        check(!BASE && Math.abs(r.d) <= 2, '9. родитель ' + k + ' порогом, своих чуть больше резерва: прогноз = факт', r);
        check(!BASE && (k === 'над' ? r.route?.parent && r.moved : !r.route?.parent && !r.moved), '9. ' + k + ' порогом: ' + (k === 'над' ? 'платит родитель, переехали' : 'родитель не платит, переезда нет'), r);
        check(!r.bad?.length && !b.errors.length, '9. NaN и ошибок нет', [r.bad, b.errors]);
        await b.ctx.close();
      }
    }
    if (want(10)) {
      const b = await page(browser, { seed: 5380 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __adult(30); s.pets = []; s.cash = c().cost * 30; const cc = s.country === 'de' ? 'nl' : 'de';
        const x = path16(); x.languages[country16[cc][0]] = 6; x.languages.en = 6;
        x.permits.push({ id: 'perm537b', country: cc, basis: 'work', source: 'app537-1', work: true, study: true, start: s.clock.ticks, expires: s.clock.ticks + 60 });
        const out = {};
        __app({ country: cc, abroad: true, n: 1 }); const dom = __app({ n: 2 });
        const pl = __toPlan(10); out.plan = pl ? { k: pl.k, src: pl.src, dom: dom && dom.id, cc: pl.cc === s.country } : null;
        if (pl) { const rows = []; window.nextCard273 = null; planMenu484(pl.id); out.modal = __modal(); __close();
          out.need = money(quote484(pl).needed + 3 * mc484()); }
        // мама в доме с уходом
        s.move484.plan = null; path16().jobApplications = [];
        __adult(34, { job: false }); s.cash = c().cost * 8;
        const m = s.people.find(p => p.role === 'Мать' && p.alive !== false) || s.people.find(p => p.role === 'Отец' && p.alive !== false);
        if (m) { m.city18 = __other(); m.country = s.country; m.inner.trust = 80;
          const fake = { id: 'pl537', k: 'family', basis: 'family', src: m.id, at: s.clock.ticks + 6, cc0: s.country, city0: residenceCity(), cc: s.country, city: m.city18 };
          out.home0 = route537(fake).home;
          m.aging58 = { ...(m.aging58 || {}), history: m.aging58?.history || [], care: { mode: 'servicePlayer', status: 'active', place338: 1 } };
          out.home1 = route537(fake).home; }
        return out;
      });
      check(!BASE && r.plan && r.plan.k === 'work' && r.plan.src === r.plan.dom && r.plan.cc, '10. место за границей не заслоняет место в своей стране — план к нему', r);
      check(!BASE && r.modal && r.need && r.modal.replace(/\s/g, '').includes(String(r.need).replace(/\s/g, '')), '10. окно плана на «немного» — «Нужно иметь» с запасом уровня', [r.need, r.modal]);
      check(!BASE && /Платит/i.test(r.modal || '') && /Жильё/i.test(r.modal || ''), '10. окно плана — строки «Жильё» и «Платит»', r.modal);
      check(!BASE && r.home0 === 'family' && r.home1 !== 'family', '10. мама в доме с уходом — не «жить у неё»', r);
      check(!b.errors.length, '10. ошибок нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
