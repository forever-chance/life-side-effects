// Проверки сборки 482 «Самостоятельная пара» (couple482-data.js, couple482.js).
//   node tools/verify482_couple.js · INF=off · BASE=1 (без файлов — падает) · ONLY=0,1…
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO482 = INDEX0.replace(/<script src="couple482(-data)?\.js[^"]*"><\/script>\n?/g, '');
const INDEX = BASE ? NO482 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 385, gender = 'f', on = true, index = INDEX, money = false, lvl = 'some' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__plans385On = 1; if (on) { window.__couple482On = 1; } }, on);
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
  window.__goal = (kind, ctx = {}) => {
    let g = null; try { g = setGoal296(kind === 'together' ? 'together:' + ctx.pid : kind, kind, ctx); } catch (e) {}
    if (!g) { const G = goals296(); g = { id: 'goal' + (++G.n), key: kind === 'together' ? 'together:' + ctx.pid : kind, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 36, snap: {}, status: 'active' }; G.list.push(g); }
    return !!g;
  };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
  /* месяц без случайного больничного 284: болезнь, начавшаяся в месяце, прогноз заранее не видит (это не 482) */
  /* и без своего переезда партнёра (план autonomy55 «home» — случайное событие, прогноз его не видит) */
  window.__mns = () => { if (s.health284) s.health284.sick = null; const P = currentPartner(); if (P?.agency55?.plan?.kind === 'home') P.agency55.plan = null; __month(); };
}

function PREP() {
  window.__couple = (o = {}) => {
    __adult(o.age ?? 27, { home: false, job: o.job }); s.workHours = 40; s.plans385 = null; s.lease27576 = null; s.couple482 = null; s.move377 = null;
    s.pets = (s.pets || []).filter(p => !(p && p.alive !== false && typeof familyPetMine270 === 'function' && familyPetMine270(p)));
    if (s.housing?.mode !== 'parents') {
      const P = s.people.find(p => p.alive !== false && ['Мать', 'Отец'].includes(p.role));
      if (P) { P.country = s.country; P.city18 = residenceCity(); P.inner.trust = 90; s.cash = c().cost * 3; try { moveHome('parents', residenceCity(), 'suburb', null, P.id); } catch (e) {} }
    }
    __close(); s.cash = c().cost * (o.cashK ?? 6);
    const P = __partner({ married: o.married !== false, trust: o.trust ?? 90, strain: 5 });
    P.partnerSince = s.year - 3; P.wed359 = { t: s.clock.ticks - 24 };
    /* у партнёра есть запас — его доля общих расходов не упирается в кошелёк */
    P.privateCash = countries[P.country].cost * 20;
    /* без детей: попытки зачатия — случайный исход, прогноз денег рождения не видит */
    if (o.kids === 'no') { P.childrenWish = 'no'; s.childrenWish = 'no'; try { if (typeof prefsOwn2772 === 'function') { prefsOwn2772(P).kids = 0; prefsOwn2772(s).kids = 0; } } catch (e) {} }
    return { mode: s.housing?.mode, P: P.id };
  };
  window.__plan = (n = 36) => { for (let i = 0; i < n && !(s.plans385?.plan?.x?.c482); i++) __month(); return s.plans385?.plan || null; };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
}
(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без couple482*.js' : 'код: couple482*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('couple482-data.js'), j = order.indexOf('couple482.js'), a = order.indexOf('fixes478.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > a && j === d + 1 && f90 > j && require('./order_check').tail(order, j, f90) && k > j, '0. couple482-data.js и couple482.js — после fixes478.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || ['couple482.js', 'couple482-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 337) && require('./lib/ver454').dv(INDEX0, 337), '0. кэш 317.337 и ?v director277-data.js');
      check(BASE || /build414=\{name:'(4(8[2-9]|9\d)|[5-9]\d\d)'/.test(D('launch414-data.js')) && /\['482','Самостоятельная пара'/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /LIVE_DATA = \{[^}]*'couple482-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'couple482-data\.js'/.test(D('tools/text_audit.py')), '0. text_audit: LIVE_DATA и MARKUP_FILES');
      const src = BASE ? '' : D('couple482.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /delete F\.couple482/.test(src) && /thought277\.own\.couple482/.test(D('director277-data.js')) && /couple482: 482/.test(D('tools/order_check.js')), '0. продолжение 274, мысль 277.1, LATE');
      check(BASE || /couple482/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-482.txt')), '0. CLAUDE.md и CHANGES-482.txt');
    }
    // ---------- 1. без флага — побайтово ----------
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 4821 });
        await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
        const r = await ev(b.pg, () => { __couple(); for (let i = 0; i < 30; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO482, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__couple482On — s побайтово как без файлов 482 (30 мес., «немного», женат, у родителей)', typeof a.r === 'string' && typeof b.r === 'string' ? (a.r.length + ' / ' + b.r.length) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    // ---------- 2. снять вдвоём: план, прогноз = факт, партнёр с вами ----------
    if (want(2)) {
      const b = await page(browser, { seed: 4822 });
      await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
      const r = await ev(b.pg, () => {
        const out = { c0: __couple({ kids: 'no' }) };
        const pl = __plan(); if (!pl) return { ...out, noplan: 1, z: s.plans385, lvl: lvl325() };
        const P = living(pl.x.pid);
        out.plan = { k: pl.k, d: pl.at - s.clock.ticks, id: pl.x.q?.id, rent: pl.x.q?.rent };
        out.rec = __titles(40).filter(t => /^Вы решили сами · Свой дом вдвоём/.test(t)).length;
        out.item = decisionItems24().some(it => it.ref?.kind === 'plan385');
        const T = s.clock.ticks, at = pl.at;
        const rows = forecast27514(12); out.rowNote = rows.find(f => f.tick === at)?.notes || [];
        const F = rows.map(f => f.cash), fact = [];
        for (let k = 0; k < 12; k++) { __mns(); fact.push(s.cash); }
        out.F = F; out.fact = fact;
        out.mode = s.housing.mode; out.lid = s.housing.listing41?.id; out.coh = P.cohabit; out.deal = !!householdDeal54();
        out.fail = __titles(80).filter(t => /^Не вышло/.test(t)); out.bad = __bad();
        return out;
      });
      check(r.c0?.mode === 'parents' && r.plan && r.plan.k === 'home' && r.plan.d === 6 && r.plan.id && r.rec === 1, '2. «немного», женаты, у родителей: план «Свой дом вдвоём» через полгода, запись «Вы решили сами»', r);
      check(r.item && r.rowNote.includes('свой план: своё жильё'), '2. пункт «Свой план» и пометка прогноза в месяц шага', r);
      check(r.F && r.F.every((f, i) => Math.abs(f - r.fact[i]) < 1), '2. прогноз = факт до единицы на 12 месяцев (шаг и аренда вдвоём после него)', r.F ? r.F.map((f, i) => Math.round(f) + '/' + Math.round(r.fact[i])) : r);
      check(r.mode === 'rent' && r.lid === r.plan?.id && r.coh && r.deal, '2. сняли то объявление, партнёр живёт с вами, договорённость о быте есть', r);
      check(!r.fail?.length && !r.bad?.length, '2. без «Не вышло» и NaN', r);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 3. к партнёру: согласие = исход, прогноз = факт ----------
    if (want(3)) {
      const r = {}, errs = [];
      /* жизнь без чужих смертей и наследства родителям: их (и долю родителей в быту после них) прогноз не видит — это не 482 */
      for (const want of [true, false]) for (const seed of (want ? [4823, 4827, 4829] : [4826, 4828, 4830, 4831])) {
        if (r[want] && !r[want].noisy) break;
        const b = await page(browser, { seed });
        await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
        r[want] = await ev(b.pg, (want) => {
          const out = {}; __couple({ job: false, kids: 'no' });
          const pl = __plan(); if (!pl) return { noplan: 1, why: toPartnerWhy377(currentPartner()), z: s.plans385, c: s.couple482, mode: s.housing.mode };
          const P = living(pl.x.pid);
          let n = 0; for (; n < 40; n++) { s.move377 = { v: 377, n: { [P.id]: n }, retry: {} }; if (consent482(pl, pl.at) === want) break; }
          out.plan = { k: pl.k, d: pl.at - s.clock.ticks, n };
          out.rec = __titles(40).filter(t => /^Вы решили сами · Переезд к партнёру/.test(t)).length;
          const rows = forecast27514(12); out.note = rows.find(f => f.tick === pl.at)?.notes || [];
          const F = rows.map(f => f.cash), fact = [];
          let noisy = 0; for (let k = 0; k < 12; k++) { const L0 = s.log[0]; __mns(); fact.push(s.cash); const nw = []; for (const e of s.log) { if (e === L0) break; nw.push(e.title); } if (nw.some(x => /^(Умер|Умерла) |^Имущество после утраты|^Наследство/.test(x))) noisy = 1; }
          out.noisy = noisy;
          out.F = F; out.fact = fact; out.mode = s.housing.mode; out.occ = s.housing.occupant === P.id; out.coh = P.cohabit;
          out.bad = __bad(); return out;
        }, want);
        errs.push(...b.errors); await b.ctx.close();
      }
      const b = { errors: errs };
      const y = r.true || {}, n = r.false || {};
      check(y.plan?.k === 'together' && y.plan.d === 6 && y.rec === 1, '3. без работы, жильё партнёра подходит: план «Переезд к партнёру», запись', y);
      check(y.F && y.F.every((f, i) => Math.abs(f - y.fact[i]) < 1) && y.mode === 'host' && y.occ && y.coh && y.note.includes('свой план: переезд к партнёру'), '3. согласится: прогноз = факт на 12 месяцев, живёте у партнёра', y.F ? { cmp: y.F.map((f, i) => Math.round(f) + '/' + Math.round(y.fact[i])), mode: y.mode, note: y.note } : y);
      check(n.F && n.F.every((f, i) => Math.abs(f - n.fact[i]) < 1) && n.mode === 'parents' && n.note.includes('свой план «к партнёру» не выйдет'), '3. не согласится: прогноз = факт, остаётесь у родителей, пометка заранее', n.F ? { cmp: n.F.map((f, i) => Math.round(f) + '/' + Math.round(n.fact[i])), mode: n.mode, note: n.note } : n);
      check(!y.bad?.length && !n.bad?.length && !b.errors.length, '3. без NaN и ошибок', [y.bad, n.bad, b.errors]);
    }
    // ---------- 4. дети: разговор, попытка, ЭКО только «заметно» ----------
    if (want(4)) {
      const res = {};
      for (const lvl of ['some', 'much']) {
        const b = await page(browser, { seed: 4824, lvl });
        await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
        res[lvl] = await ev(b.pg, () => {
          const out = {}; __couple(); const P = currentPartner();
          P.cohabit = true; P.childrenWish = 'yes'; P.childConsent = false; s.childrenWish = 'yes';
          try { if (typeof prefsOwn2772 === 'function') { prefsOwn2772(P).kids = 2; prefsOwn2772(s).kids = 2; } } catch (e) {}
          s.plans385 = { v: 385, t0: s.clock.ticks, n: {}, ok: {}, no: { home: s.clock.ticks, together: s.clock.ticks }, plan: null, last: s.clock.ticks, hist: [] };
          let i = 0; for (; i < 30 && !__titles(60).some(t => /^Вы решили сами · Разговор о детях/.test(t)); i++) __month();
          out.talk = i < 30; out.prep = parentState65().prep?.status || null;
          // год подготовки позади
          const z = parentState65(); z.prep = { id: 'p', partner: P.id, status: 'ready', started: s.clock.ticks - 12, due: s.clock.ticks };
          P.childConsent = true;
          __month(); out.task = (s.clock.tasks || []).filter(t => t.kind === 'fertility').map(t => t.method);
          out.baby = __titles(40).some(t => /^Вы решили сами · Ребёнок/.test(t));
          // возраст 41: ЭКО — только «заметно»
          s.clock.tasks = (s.clock.tasks || []).filter(t => t.kind !== 'fertility'); s.familyLife.birth = null; s.flags.childPending = false;
          (s.gender === 'f' ? s : P).age = 41; s.cash = c().cost * 5; const c0 = s.cash;
          __month(); out.ivf = (s.clock.tasks || []).filter(t => t.kind === 'fertility').map(t => t.method); out.spent = c0 - s.cash;
          out.bad = __bad(); return out;
        });
        res[lvl].err = b.errors; await b.ctx.close();
      }
      const S = res.some || {}, M = res.much || {};
      check(S.talk && ['preparing', null].includes(S.prep), '4. «немного»: хотят детей — сами заводят разговор (год подготовки или «подумать»)', S);
      check(S.task?.includes('natural') && S.baby, '4. год подготовки позади — попытка зачатия, запись «Ребёнок»', S);
      check(!S.ivf?.includes('ivf') && M.ivf?.includes('ivf'), '4. ЭКО — только на «заметно»', { some: S.ivf, much: M.ivf });
      check(!S.bad?.length && !M.bad?.length && !S.err?.length && !M.err?.length, '4. без NaN и ошибок', [S.bad, M.bad, S.err, M.err]);
    }
    // ---------- 5. мысль: родители напоминают; продолжение 274; отрисовка не пишет ----------
    if (want(5)) {
      const b = await page(browser, { seed: 4825, lvl: 'off' });
      await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
      const r = await ev(b.pg, () => {
        __couple(); for (let i = 0; i < 3; i++) __month();
        const out = { cand: candidateList2771().some(c => c.src === 'couple482') };
        out.plan = !!s.plans385?.plan; // «нет» — пара сама не съезжает
        const A = SNAP(); render(); out.renderSame = A === SNAP();
        return out;
      });
      check(r.cand && !r.plan && r.renderSame, '5. мысль 277.1 у женатого героя у родителей (и на «нет»), на «нет» плана нет, отрисовка не пишет', r);
      check(!b.errors.length, '5. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 6. по рецензии: партнёр не рядом или под стражей; новая подготовка; одна запись разговора; слова плана ----------
    if (want(6)) {
      const b = await page(browser, { seed: 4822 });
      await b.pg.evaluate(SETUP); await b.pg.evaluate(PREP);
      const r = await ev(b.pg, () => {
        const out = {};
        // а) партнёр живёт в другом городе — «Свой дом вдвоём» не задумывается и никого не перевозит
        __couple(); let P = currentPartner(); P.city18 = cities[s.country].find(c => c !== residenceCity());
        for (let i = 0; i < 24; i++) __mns();
        out.far = { plan: !!s.plans385?.plan?.x?.c482, coh: P.cohabit, mode: s.housing.mode };
        // б) план есть, потом партнёр под стражей — план тихо уходит
        __couple(); P = currentPartner(); const pl = __plan();
        out.planK = pl?.k; out.item = decisionItems24().find(it => it.ref?.kind === 'plan385')?.title || '';
        out.line = at27514(Math.max(1, (pl?.at || 0) - s.clock.ticks), () => (lines27514().out || []).find(l => l.id === 'plans385')?.label || '');
        if (pl) { P.custody145 = { status: 'serving', ends: s.clock.ticks + 60 }; for (let k = 0; k < 8; k++) __mns(); }
        out.jail = { coh: P.cohabit, mode: s.housing.mode, plan: !!s.plans385?.plan };
        // в) новый год подготовки после конца прошлых попыток — попытки заново
        __couple(); P = currentPartner(); P.cohabit = true; P.childConsent = true; P.childrenWish = 'yes';
        s.plans385 = { v: 385, t0: s.clock.ticks, n: {}, ok: {}, no: { home: s.clock.ticks, together: s.clock.ticks }, plan: null, last: s.clock.ticks, hist: [] };
        __month();
        s.couple482.fert = { pid: P.id, t0: s.clock.ticks - 30, n: 12, ivf: 0, k0: 0, end: s.clock.ticks - 10, prep: 'old' };
        parentState65().prep = { id: 'p2', partner: P.id, status: 'ready', started: s.clock.ticks - 12, due: s.clock.ticks };
        __month(); out.again = (s.clock.tasks || []).filter(t => t.kind === 'fertility').length; out.fert = s.couple482.fert?.prep;
        out.th = couple482T.th.every(x => !/«/.test(x));
        return out;
      });
      const b2 = await page(browser, { seed: 4824 });
      await b2.pg.evaluate(SETUP); await b2.pg.evaluate(PREP);
      const r2 = await ev(b2.pg, () => {
        const out = {}; let P;
        // г) разговор о детях — одна запись
        __couple(); P = currentPartner(); P.cohabit = true; P.childrenWish = 'yes'; P.childConsent = false; s.childrenWish = 'yes';
        try { if (typeof prefsOwn2772 === 'function') { prefsOwn2772(P).kids = 2; prefsOwn2772(s).kids = 2; } } catch (e) {}
        s.plans385 = { v: 385, t0: s.clock.ticks, n: {}, ok: {}, no: { home: s.clock.ticks, together: s.clock.ticks }, plan: null, last: s.clock.ticks, hist: [] };
        const L0 = s.log.length; let i = 0; for (; i < 30 && !__titles(60).some(t => /^Вы решили сами · Разговор о детях/.test(t)); i++) __month();
        const nw = s.log.slice(0, s.log.length - L0).map(e => e.title);
        out.talk = { n: nw.filter(t => /^Вы решили сами · Разговор о детях/.test(t)).length, prep: nw.filter(t => /^Год на подготовку|^Разговор о ребёнке/.test(t)).length };
        out.diag = { dead: s.dead, why: kidsWhy323(P), me: want482(s, P), them: want482(P, P), free: free385(), z: s.couple482 && s.couple482.kT, lvl: lvl325() };
        return out;
      });
      r.talk = r2.talk; r.diag = r2.diag; b.errors.push(...b2.errors); await b2.ctx.close();
      check(r.far && !r.far.plan && !r.far.coh && r.far.mode === 'parents', '6а. партнёр в другом городе — плана «вдвоём» нет, никто не переезжает', r.far);
      check(r.planK === 'home' && /Свой дом вдвоём/.test(r.item) && /Свой дом вдвоём/.test(r.line), '6б. пункт и строка «Финансов» называют план «Свой дом вдвоём»', r);
      check(r.jail && !r.jail.coh && r.jail.mode === 'parents' && !r.jail.plan, '6б. партнёр под стражей — план тихо уходит, переезда нет', r.jail);
      check(r.again === 1 && r.fert === 'p2', '6в. новый год подготовки — попытки зачатия заново', r);
      check(r.talk && r.talk.n === 1 && r.talk.prep === 0, '6г. разговор о детях — одна запись с исходом', { talk: r.talk, diag: r.diag });
      check(r.th, '6д. мысль без двойных «ёлочек»');
      check(!b.errors.length, '6. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
