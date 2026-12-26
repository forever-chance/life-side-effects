// Проверки сборки 519 «Свои планы — отдельно» (plans519-data.js, plans519.js, plans519.css).
//   node tools/verify519_plans.js            — с индексом цен 294
//   INF=off node tools/verify519_plans.js    — без индекса
//   BASE=1 — index.html без plans519*: проверки нового поведения падают. SHOTS=папка — снимки 390 и 1440 px.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение.  1. Без window.__fix519On — прежний вид и s побайтово; отрисовка с флагом s не пишет.
//  2. Панель: блок сверху, число без планов, шлюз их не считает, полоса и сводка; «×» без 519 не прятал.
//  3. «Свернуть» настоящим кликом: пункт исчез, план выполнился в срок, отсрочка снята; свёрнутый — в «Целях».
//  4. «Отменить план» кликом из панели и из окна плана.
//  5. Учёба без цели: «Цели», профиль, «Почему».  6. Планы 412 и 484.  7. Снимки.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO519 = INDEX0.replace(/<script src="plans519(-data)?\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="plans519\.css[^"]*">/g, '');
const INDEX = BASE ? NO519 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 385, gender = 'f', fix = true, index = INDEX, lvl = 'much', flags = ['__plans385On'], vw = 1280, vh = 900 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(a => { for (const f of a.flags) window[f] = 1; if (a.fix) window.__fix519On = 1; }, { flags, fix });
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
    key = key || (kind === 'together' ? 'together:' + ctx.pid : kind === 'see342' ? 'see342:' + ctx.pid : kind);
    const G = goals296(); G.list = G.list.filter(x => x.key !== key);
    const g = { id: 'goal' + (++G.n), key, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 60, snap: {}, status: 'active' };
    G.list.push(g); return g;
  };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
  window.__keepPat = () => { const G = s.goals296; if (G) for (const p of Object.values(G.pats || {})) if (p) p.last = s.clock.ticks; };
  // Жизнь с планом 385 «Своё дело» (как verify385).
  window.__biz = () => {
    __adult(34); s.enterprise152 = null; s.otherEnterprises168 = []; s.plans385 = null; s.notices59 = null; s.workHours = 20; if (s.job) s.job.hours28 = 20; __goal('business'); s.cash = c().cost * 30;
    for (let i = 0; i < 18 && !s.plans385?.plan; i++) __month();
    return s.plans385?.plan || null;
  };
  window.__keys = () => Object.keys(s.notices59?.snoozed || {}).filter(k => /^plan(385|412|484)/.test(k));
  window.__panel = () => {
    render();
    const sec = document.querySelector('#app section.attention58'); if (!sec) return null;
    const block = sec.querySelector('.plans519'), rows = [...sec.querySelectorAll('.attention-row59')];
    const cnt = (sec.querySelector('.attention-count70') || {}).textContent;
    return {
      block: !!block,
      first: !!(block && rows.length && block.compareDocumentPosition(rows[0]) & Node.DOCUMENT_POSITION_FOLLOWING),
      titles: block ? [...block.querySelectorAll('.plan519-title')].map(e => e.textContent) : [],
      text: block ? block.textContent : '',
      others: rows.map(r => r.textContent), planRows: rows.filter(r => /Свой план/.test(r.textContent)).length,
      cnt: cnt == null ? null : +cnt,
      real: decisionItems24().filter(i => !/^plan(385|412|484)$/.test(i.ref.kind)).length,
      all: (sec.querySelector('.all395') || {}).textContent || ''
    };
  };
  window.__click519 = sel => { const b = document.querySelector('#app .plans519 ' + sel); if (!b) return false; b.click(); return true; };
  window.__goals = () => { goalsMenu296(); const t = __modal(), lab = __labels(); return { t, lab }; };
  window.__why = () => { const t = __modal(); return t; };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без plans519*' : 'код: plans519*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('plans519-data.js'), j = order.indexOf('plans519.js'), a = order.indexOf('fixes487.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d > a && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. plans519-data.js и plans519.js — после fixes487.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      check(BASE || /<link rel="stylesheet" href="plans519\.css\?v=519">/.test(INDEX0), '0. plans519.css подключён');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['plans519.js', 'plans519-data.js', 'plans519.css'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === raw, '0. offline-assets.json: три файла, по порядку, одной строкой без перевода строки');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 366) && require('./lib/ver454').dv(INDEX0, 366), '0. кэш 317.366 и ?v director277-data.js');
      check(BASE || /LIVE_DATA = \{[^}]*'plans519-data\.js'/.test(D('tools/text_audit.py')), '0. plans519-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : D('plans519.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. Math.random не трогает, без lookbehind и верхних let/var');
      check(BASE || /plans519: 519/.test(D('tools/order_check.js')), '0. order_check: LATE.plans519');
      check(BASE || /\['519','Свои планы — отдельно'/.test(D('ui453-data.js')), '0. строка в «Что нового»');
      check(BASE || /plans519/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-519.txt')), '0. CLAUDE.md и CHANGES-519.txt');
    }

    // ---------- 1. без флага — прежний вид и s побайтово ----------
    if (want(1)) {
      const run = async (index, fix) => {
        const b = await page(browser, { index, fix, seed: 3853 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => {
          __biz(); const id = s.plans385?.plan?.id; if (id) quickDismiss59('plan385', id);
          s.notices59.snoozed = {};
          for (let i = 0; i < 2; i++) __month();
          render(); const html = document.querySelector('#app section.attention58')?.outerHTML || '';
          const prof = typeof goalsHTML296 === 'function' ? goalsHTML296() : '';
          for (let i = 0; i < 8; i++) __month();
          delete s.savedAt; return { snap: SNAP(), html, prof };
        });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO519, false), b = await run(INDEX0, false);
      check(a.r.snap && a.r.snap === b.r.snap, '1. без window.__fix519On — s побайтово как без файлов 519', a.r.snap ? 'разные' : a.r);
      check(a.r.html && a.r.html === b.r.html && a.r.prof === b.r.prof, '1. без флага — панель и блок «Цели» прежние', { a: a.r.html?.slice(0, 300), b: b.r.html?.slice(0, 300) });
      const d = await page(browser, { seed: 3853 });
      await d.pg.evaluate(SETUP);
      const r = await ev(d.pg, () => {
        __biz(); render(); const A = SNAP(); const back = __rand();
        render(); goalsHTML296(); waitingItems270(); summary272(); stripWaitingRow270(waitingItems270()); __close();
        const n = back(); return { same: A === SNAP(), n, diff: __diff(A, SNAP()) };
      });
      check(r.same && r.n === 0, '1. с флагом отрисовка не пишет в s и не тратит Math.random', r);
      check(!a.err.length && !b.err.length && !d.errors.length, '1. ошибок страницы нет', [...a.err, ...b.err, ...d.errors]);
      await d.ctx.close();
    }

    // ---------- 2. панель ----------
    if (want(2)) {
      // Причина: пункты планов дописываются снаружи фильтров отсрочки — без 519 «×» писал отсрочку, а пункт возвращался.
      const o = await page(browser, { index: NO519, seed: 3853 });
      await o.pg.evaluate(SETUP);
      const old = await ev(o.pg, () => {
        const pl = __biz(); if (!pl) return { no: 1 };
        const dk = dismissKind59({ kind: 'plan385', id: pl.id }); quickDismiss59('plan385', pl.id);
        return { dk, keys: __keys(), still: decisionItems24().some(i => i.ref.kind === 'plan385') };
      });
      check(old.dk === 'snooze' && old.keys.length === 2 && old.still, '2. без 519: «×» у плана пишет отсрочку, а пункт остаётся (причина найдена)', old);
      await o.ctx.close();
      const b = await page(browser, { seed: 3853 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const pl = __biz(); if (!pl) return { no: 1 };
        const P = __panel();
        const gate = gate277Base.decisionItems24().some(i => /^plan(385|412|484)$/.test(i.ref.kind));
        const W = waitingItems270(), planI = W.find(i => i.ref.kind === 'plan385'), others = W.filter(i => i !== planI);
        const strip = stripWaitingRow270(W), only = stripWaitingRow270([planI]);
        const sum = summary272();
        decisionsMenu24(); const lab = __labels(); closeModal();
        return { P, gate, strip, only, sum, lab, others: others.length, d: pl.at - s.clock.ticks, dstr: dIn385(pl.at) };
      });
      check(r.P?.block && r.P.first, '2. блок «Свои планы» — сверху панели, перед остальными пунктами', r.P || r);
      check(r.P?.titles.length === 1 && r.P.titles[0] === 'Свой план · Своё дело · через ' + r.d + ' мес.' && r.P.text.includes('Свои планы') && r.P.text.includes('Выполнится ' + r.dstr), '2. строка «Свой план · Своё дело · через N мес.» и дата шага', r.P);
      check(r.P?.planRows === 0 && /Отменить план/.test(r.P.text) && /Свернуть/.test(r.P.text), '2. в строках с «×» плана нет; у плана «Отменить план» и «Свернуть»', r.P);
      check(r.others > 0 && r.P?.cnt === r.P?.real && r.P.cnt === r.others - 0, '2. число в шапке планы не считает', { cnt: r.P?.cnt, real: r.P?.real, others: r.others });
      check(r.gate === false, '2. шлюз 277b пункты планов не видит и в бюджет не считает', r.gate);
      check(new RegExp('strip-count270">' + r.others + '<').test(r.strip || '') && /Свой план · выполнится сам/.test(r.only || '') && !/strip-count270/.test(r.only || '') && /Свой план · Своё дело/.test(r.only || ''), '2. верхняя полоса: число без планов; один план — подписан «Свой план»', { strip: r.strip?.slice(0, 300), only: r.only?.slice(0, 300), others: r.others });
      check(new RegExp('sum-count272">' + r.others + '<').test(r.sum || ''), '2. «Что произошло» на широком экране: число без планов', r.sum?.slice(0, 500));
      check(r.lab?.[0] && /^Свой план · Своё дело · через/.test(r.lab[0]), '2. «Все ответы и состояния»: план — первым, с подписью', r.lab);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 3. «Свернуть» настоящим кликом ----------
    if (want(3)) {
      const b = await page(browser, { seed: 3853 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => { const pl = __biz(); if (!pl) return { no: 1 }; __panel(); return { t: s.clock.ticks, at: pl.at, title: document.querySelector('#app .plan519-fold')?.getAttribute('title') || '', d: dIn385(pl.at) }; });
      check(r.title === 'Свернуть: план всё равно выполнится ' + r.d + '; отменить — «Отменить план»', '3. подсказка «Свернуть»: план всё равно выполнится, отменить — «Отменить план»', r);
      let clicked = false; try { await b.pg.click('#app .plans519 .plan519-fold', { timeout: 5000 }); clicked = true; } catch (e) {}
      const r2 = await ev(b.pg, () => {
        const P = __panel();
        return { P, waiting: waitingItems270().some(i => i.ref.kind === 'plan385'), items: decisionItems24().some(i => i.ref.kind === 'plan385'), plan: !!s.plans385?.plan, snooze: s.notices59?.snoozed || {}, open: $('#modal').open };
      });
      const id = await ev(b.pg, () => s.plans385?.plan?.id);
      const until = r2.snooze?.['plan385:' + id];
      check(clicked && !r2.P?.block && !r2.waiting && !r2.items && r2.plan && !r2.open, '3. клик «Свернуть»: пункт исчез из панели и полосы, план на месте', { clicked, r2 });
      check(until > r.t && until <= r.at - 1 && until <= r.t + 3, '3. прячет на 3 месяца и не позже чем за месяц до шага', { until, t: r.t, at: r.at });
      const r3 = await ev(b.pg, () => {
        const G = __goals(); closeModal(); const prof = goalsHTML296();
        const out = { G, prof, back: null };
        let i = 0; for (; i < 8 && s.plans385?.plan; i++) { __month(); if (s.plans385?.plan && out.back == null && decisionItems24().some(x => x.ref.kind === 'plan385')) out.back = s.clock.ticks; }
        out.hist = s.plans385.hist.slice(-1)[0]; out.owned = ownedEnterprises168().length; out.keys = __keys();
        return out;
      });
      check(r3.G?.lab.some(l => l === 'Свой план · Своё дело') && /Свой план/i.test(r3.G.t) && /Своё дело · /.test(r3.prof), '3. свёрнутый план виден в «Целях» (окно и блок профиля)', r3);
      check(r3.back === until, '3. свёрнутый пункт возвращается в свой месяц', { back: r3.back, until });
      check(r3.hist?.k === 'biz' && r3.hist.ok === 1 && r3.hist.t === r.at && r3.owned === 1, '3. план выполнился в срок (дело открыто)', { hist: r3.hist, at: r.at, owned: r3.owned });
      check(r3.keys?.length === 0, '3. выполнен — отсрочка снята', r3.keys);
      check(!b.errors.length, '3. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 4. «Отменить план» ----------
    if (want(4)) {
      const b = await page(browser, { seed: 3853 });
      await b.pg.evaluate(SETUP);
      const r0 = await ev(b.pg, () => { const pl = __biz(); if (!pl) return { no: 1 }; __panel(); return { at: pl.at, running: s.clock.running }; });
      let clicked = false; try { await b.pg.click('#app .plans519 .plan519-cancel', { timeout: 5000 }); clicked = true; } catch (e) {}
      const r = await ev(b.pg, () => {
        const out = { plan: s.plans385?.plan || null, no: s.plans385?.no?.biz, t: s.clock.ticks, open: $('#modal').open, rec: __titles(5), hist: s.plans385?.hist.slice(-1)[0], running: s.clock.running, block: !!__panel()?.block };
        for (let i = 0; i < 8; i++) __month(); out.owned = ownedEnterprises168().length; out.again = s.plans385?.plan?.k === 'biz'; return out;
      });
      check(clicked && !r.plan && r.no === r.t && r.hist?.why === 'cancel' && r.rec.includes('План отменён · Своё дело') && !r.block, '4. клик «Отменить план» в панели: план снят, z.no, запись «План отменён · Своё дело»', { clicked, r });
      check(!r.open && r.running === r0.running && r.owned === 0 && !r.again, '4. без окна, время как было, дело не открыто', r);
      // свернули, потом отменили из «Целей» → окно плана
      const r2 = await ev(b.pg, () => {
        const pl = __biz(); if (!pl) return { no: 1 }; __panel(); __click519('.plan519-fold'); const before = __keys().length;
        goalsMenu296(); const ok = __click(/^Свой план · Своё дело$/); const lab = __labels(); __click(/^Отменить план/);
        return { before, ok, lab, plan: s.plans385?.plan || null, keys: __keys(), rec: __titles(5) };
      });
      check(r2.before === 2 && r2.ok && r2.lab?.includes('Отменить план') && !r2.plan && r2.keys.length === 0 && r2.rec.includes('План отменён · Своё дело'), '4. свёрнутый план отменяется из «Целей» в окне плана; отсрочка снята', r2);
      check(!b.errors.length, '4. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 5. учёба без цели ----------
    if (want(5)) {
      const b = await page(browser, { lvl: 'some', seed: 3854 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(16, { job: false, home: false }); s.job = null; s.cash = c().cost; path16().applications = []; s.goals296 = null;
        for (let i = 0; i < 12 && !s.plans385?.plan; i++) __month();
        const pl = s.plans385?.plan; if (!pl) return { no: 1 };
        const G0 = goals296(); G0.list = []; G0.pats = {};
        const out = { k: pl.k, w: pl.w, label: pl.x.label, d: dIn385(pl.at) };
        goalsMenu296(); out.goals = __modal(); out.lab = __labels(); __click(/^Свой план · Подать на учёбу/); out.win = __modal(); closeModal();
        out.prof = goalsHTML296();
        __goal('work'); goalsMenu296(); __click(/^Свой план · Подать на учёбу/); out.winGoal = __modal(); closeModal(); out.name = name296(active296()[0]);
        const G = goals296(); G.list = []; G.pats = { work: { kind: 'work', key: 'work', ctx: {}, last: s.clock.ticks, n: 3 } };
        planMenu385(pl.id); out.winPat = __modal(); closeModal();
        return out;
      });
      check(r.k === 'study' && r.w === 'school', '5. в 16 лет — план учёбы без цели', r);
      check(/Целей пока нет, зато есть свой план/.test(r.goals || '') && r.goals.includes('Подать на учёбу · ' + r.d) && r.goals.includes(r.label) && r.lab?.includes('Свой план · Подать на учёбу'), '5. «Цели» без целей: про план, строка «Подать на учёбу · когда · что», кнопка', { g: r.goals, lab: r.lab });
      check(r.win && r.win.includes('Без цели — вы решили сами: школа скоро кончится.'), '5. «Почему» — честно: без цели', r.win);
      check(/<summary>Цели<\/summary>/.test(r.prof || '') && r.prof.includes('Свой план') && r.prof.includes('Подать на учёбу · ' + r.d), '5. блок «Цели» профиля — строка про план (и без целей)', r.prof);
      check(r.winGoal?.includes('Из вашей цели «' + r.name + '».') && /Школа скоро кончится/.test(r.winGoal), '5. с целью — «Из вашей цели «…»»', r.winGoal);
      check(r.winPat?.includes('Вы давно об этом думаете.'), '5. с давней мыслью — «Вы давно об этом думаете»', r.winPat);
      check(!b.errors.length, '5. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }

    // ---------- 6. планы 412 и 484 ----------
    if (want(6)) {
      const b = await page(browser, { lvl: 'much', seed: 4121, flags: ['__plans412On'] });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); __goal('travel'); s.cash = c().cost * 12;
        for (let i = 0; i < 24 && s.plans412?.plan?.k !== 'travel'; i++) { __keepPat(); __month(); }
        const pl = s.plans412?.plan; if (!pl) return { no: 1 };
        const P = __panel(); const out = { P, at: pl.at, t: s.clock.ticks };
        planMenu412(pl.id); out.win = __modal(); closeModal(); out.name = name296(active296().find(g => g.kind === 'travel'));
        __panel(); __click519('.plan519-fold'); out.after = !!__panel()?.block; out.items = decisionItems24().some(i => i.ref.kind === 'plan412');
        for (let i = 0; i < 10 && s.plans412?.plan?.id === pl.id; i++) { __keepPat(); __month(); }
        out.hist = s.plans412.hist.slice(-1)[0]; out.trip = (s.travel52?.trips || []).some(t => t.plans412); out.keys = __keys();
        return out;
      });
      check(r.P?.block && /^Свой план · Поездка · через \d+ мес\.$/.test(r.P.titles[0] || ''), '6. план 412 — тоже в блоке', r.P || r);
      check(r.win?.includes('Из вашей цели «' + r.name + '».'), '6. 412: «Почему» — из цели', r.win);
      check(!r.after && !r.items && r.hist?.ok === 1 && r.trip && r.keys?.length === 0, '6. 412: свёрнут — план выполнился в срок, отсрочка снята', r);
      check(!b.errors.length, '6. 412: ошибок страницы нет', b.errors);
      await b.ctx.close();
      const m = await page(browser, { lvl: 'much', seed: 4841, flags: ['__move484On'] });
      await m.pg.evaluate(SETUP);
      const r2 = await ev(m.pg, () => {
        __adult(30); s.cash = c().cost * 12;
        const other = (cities[s.country] || []).find(x => x !== residenceCity());
        let v = null;
        for (const p of professions16) { const f = fakeVac318(p); f.country = s.country; f.city = other; f.language = country16[s.country][0]; f.allowedCountries = [s.country]; f.format = 'city'; f.salary = Math.round(c().wage * 1.6); f.employer = 'Компания «Север»'; f.area = 'center'; f.id = 'vac519'; let w; try { w = jobEligibility16(f).why; } catch (e) { continue; } if (!w.length && !p.license) { v = f; break; } }
        path16().jobApplications = [{ id: 'app519', status: 'accepted', vacancy: v, expires: s.clock.ticks + 14, created: s.clock.ticks }];
        for (let i = 0; i < 24 && !s.move484?.plan; i++) __month();
        const pl = s.move484?.plan; if (!pl) return { no: 1, v: !!v };
        const P = __panel(); goalsMenu296(); const lab = __labels(), g = __modal(); closeModal();
        __panel(); const ok = __click519('.plan519-cancel');
        return { P, lab, g, ok, plan: s.move484.plan, rec: __titles(5), city: other };
      });
      check(r2.P?.block && /^Свой план · Переезд ради работы · через/.test(r2.P.titles[0] || '') && r2.lab?.includes('Свой план · Переезд ради работы') && r2.g.includes(r2.city), '6. план 484 — в блоке и в «Целях» с городом', r2);
      check(r2.ok && !r2.plan && r2.rec.includes('План отменён · Переезд ради работы'), '6. 484: «Отменить план» из панели', r2);
      check(!m.errors.length, '6. 484: ошибок страницы нет', m.errors);
      await m.ctx.close();
    }

    // ---------- 7. снимки и раскладка ----------
    if (want(7)) {
      for (const [vw, vh] of [[390, 844], [1440, 900]]) {
        const b = await page(browser, { seed: 3853, vw, vh });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => {
          __biz(); if (s.ui05) s.ui05.panel = 'right'; render();
          const block = document.querySelector('#app .plans519'); if (!block) return { no: 1 };
          block.scrollIntoView({ block: 'center' });
          const R = block.getBoundingClientRect(), P = block.closest('.game-panel')?.getBoundingClientRect();
          const bts = [...block.querySelectorAll('button')].map(x => { const q = x.getBoundingClientRect(); return { w: Math.round(q.width), h: Math.round(q.height), in: q.left >= R.left - 1 && q.right <= R.right + 1, over: x.scrollWidth - x.clientWidth }; });
          return { l: R.left, r: R.right, pl: P?.left, pr: P?.right, over: document.documentElement.scrollWidth - innerWidth, bts };
        });
        check(!r.no && r.over <= 0 && r.l >= r.pl - 1 && r.r <= r.pr + 1 && r.bts.every(x => x.in && x.w > 60 && x.h >= 16 && x.over <= 1), '7. ' + vw + ' px: блок в пределах панели, кнопки не режутся, горизонтальной прокрутки нет', r);
        if (SHOTS) {
          fs.mkdirSync(SHOTS, { recursive: true });
          await b.pg.screenshot({ path: path.join(SHOTS, 'panel-' + vw + '.png') });
          await ev(b.pg, () => { goalsMenu296(); });
          await b.pg.screenshot({ path: path.join(SHOTS, 'goals-' + vw + '.png') });
          await ev(b.pg, () => { closeModal(); planMenu385(s.plans385.plan.id); });
          await b.pg.screenshot({ path: path.join(SHOTS, 'window-' + vw + '.png') });
          await ev(b.pg, () => { closeModal(); render(); oilSetTheme393('day'); render(); document.querySelector('#app .plans519')?.scrollIntoView({ block: 'center' }); });
          await b.pg.screenshot({ path: path.join(SHOTS, 'panel-day-' + vw + '.png') });
        }
        check(!b.errors.length, '7. ' + vw + ' px: ошибок страницы нет', b.errors);
        await b.ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log('\nпройдено ' + pass + ', провалено ' + fail);
  process.exit(fail ? 1 : 0);
})();
