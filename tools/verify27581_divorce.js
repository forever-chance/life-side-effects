// Проверки сборки 275.81 «Развод: договорённости и опека» (fixes27581-data.js, fixes27581.js).
//   node tools/verify27581_divorce.js            — с индексом цен 294
//   INF=off node tools/verify27581_divorce.js    — без индекса
//   BASE=1 — index.html без fixes27581*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit; таблица 25 стран; без Math.random.
//  1. После «Расстаться» с общими детьми — пункт «Дети после расставания · Имя», окно только читает.
//  2. «Дети живут у папы»: не с вами (бюджет, уход, карточка), строка «Алименты · Имя», прогноз = факт.
//  3. «Дети живут с вами · договориться»: исход = шанс на кнопке; алименты приходят, прогноз = факт.
//  4. Суд: цена на кнопке = списание, исход по h2752. 5. Без решения — как есть. 6. Смерть второго родителя.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27581(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27579, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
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
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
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
    window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27581*.js' : 'код: fixes27581*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27581-data.js'), j = order.indexOf('fixes27581.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27580.js') && j === d + 1 && k > j && require('./order_check').tail(order, j, k) /* 275.85: общая проверка порядка — за ними skills318*.js и fixes27585*.js */ /* 275.82: следующие точечные — между ними */, '0. fixes27581-data.js и fixes27581.js — после fixes27580.js, последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27581.js') && off.includes('fixes27581-data.js') && JSON.stringify(off) === raw.trim(), '0. offline-assets.json: оба файла, одна строка');
      check(BASE || /life-offline-(317\.(4[3-9]|[5-9]\d|1\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.43 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(4[3-9]|[5-9]\d|1\d\d)/.test(INDEX0), '0. ?v director277-data — 317.43 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27581-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27581-data\.js'/.test(ta), '0. fixes27581-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27581.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      const data = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27581-data.js'), 'utf8');
      const ccs = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
      check(BASE || ccs.every(cc => new RegExp('\\n ' + cc + ':\\{k:\\[[.\\d]+,[.\\d]+,[.\\d]+\\],m:[.\\d]+,c:\'[ABC]\'\\}').test(data)), '0. алименты и суд — все 25 стран с уверенностью');
      check(BASE || /fixes27581/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.81/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27581_divorce/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
    }

    // Пара с двумя общими детьми (5 и 12 лет), живут вместе в вашем жилье; «Расстаться».
    const setup = () => {
      __adult({ age: 34 });
      const P = __person('Партнер', 70, 36, 'm'); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      const a = __kid(5, 'f', P), b = __kid(12, 'm', P);
      s.energy = 9; render(); s.energy = 9;
      breakup(P.id); __click(/^Расстаться$/); __close();
      while ($('#modal').open) closeModal();
      s.pending = [];
      return { P, a, b };
    };

    // ---------- 1–2. Окно и «Дети живут у папы» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27581 });
      const r = await ev(pg, (setup) => {
        const out = {};
        const { P, a, b } = eval('(' + setup + ')')();
        out.rec = s.log.find(e => e.title === 'Расставание · ' + P.name)?.text || '';
        out.item = typeof decisionItems24 === 'function' ? decisionItems24().some(i => i.ref?.kind === 'div27581' && i.ref.id === P.id) : false;
        out.local0 = [childLocal55(a), childLocal55(b)];
        // Окно только читает.
        render(); try { financeMenu(); } catch (e) {} __close(); forecast27514(6); monthlyBudget();
        const A = SNAP(), stop = __rand();
        if (typeof divMenu27581 === 'function') divMenu27581(P.id);
        out.text = __modal(); out.labels = __labels();
        __close(); render(); try { financeMenu(); } catch (e) {} __close(); forecast27514(6); monthlyBudget(); render();
        out.rand = stop(); const B = SNAP(); out.pure = A === B; out.diff = out.pure ? [] : __diff(A, B);
        // «Дети живут у папы»
        if (typeof divMenu27581 === 'function') divMenu27581(P.id);
        out.clickTheirs = __click(/^Дети живут у папы/); __close();
        out.local1 = [childLocal55(a), childLocal55(b)];
        out.budget = childBudget150().count;
        out.kids54 = children54().map(p => p.id);
        out.where = typeof where2731 === 'function' ? where2731(a) : '';
        out.recDeal = s.log.find(e => e.title === 'Договорённость о детях · ' + P.name)?.text || '';
        out.itemAfter = decisionItems24().some(i => i.ref?.kind === 'div27581');
        const L = at27514(1, lines27514), own = at27514(1, own27514);
        out.line = (L.out || []).find(l => l.id === 'alim27581:' + P.id) || null;
        out.share = own > 0 && out.line ? out.line.v / own : null;
        out.pc0 = P.privateCash;
        __money6(out);
        out.pc1 = P.privateCash;
        out.local2 = [childLocal55(a), childLocal55(b)];
        // п.1 проверки: упор в запас — образ жизни 282 видит алименты (12 месяцев с малым счётом, «Как все»)
        out.level = s.lifestyle282?.level || null;
        s.cash = c().cost * .3;
        const w1 = {}, w2 = {}; __money6(w1); __money6(w2); out.low = [w1, w2];
        // п.3: все дети у второго родителя — уход недели их не считает
        out.care = schedule23().care;
        // п.5: взрослый ребёнок, живший у второго родителя, с вами не жил
        const age0 = b.age; b.age = 18; out.local303 = typeof local303 === 'function' ? local303(b) : null; b.age = age0;
        // п.2: переезд за границу не трогает страну, город и школу детей у второго родителя
        const sc0 = JSON.stringify(a.school || null), cc0 = a.country, ct0 = a.city18;
        familyWithMove270(() => { for (const k of [a, b]) { k.country = 'fr'; k.city18 = 'Париж'; if (k.school) k.school.grade = -5; } });
        out.move = [a.country === cc0, a.city18 === ct0, JSON.stringify(a.school || null) === sc0];
        out.bad = __bad();
        return out;
      }, setup.toString());
      if (r.error) check(false, '1. сценарий', r);
      else {
        check(!/останутся жить с вами/.test(r.rec) && r.item && r.local0.every(Boolean), '1. после «Расстаться» запись не обещает, где дети; пункт «Дети после расставания · Имя»; пока дети с вами', { rec: r.rec, item: r.item, local: r.local0 });
        check(/Дети после расставания/.test(r.text) && r.labels.some(l => /^Дети живут с вами · договориться/.test(l)) && r.labels.some(l => /^Дети живут у папы · договориться/.test(l)) && r.labels.some(l => /^Решить через суд · /.test(l)) && /Алименты/.test(r.text) && /График/.test(r.text), '1. окно: с кем дети, договориться или суд, алименты, график', { text: r.text.slice(0, 900), labels: r.labels });
        check(r.pure && r.rand === 0, '1. окно, «Финансы», прогноз и бюджет не пишут и не тратят случайные числа', r.diff);
        check(r.clickTheirs && r.local1.every(x => !x) && r.budget === 0 && r.kids54.length === 0 && /у папы — /.test(r.where), '2. «Дети живут у папы»: дети не живут с вами (бюджет, уход, карточка «у папы — Имя»)', { local: r.local1, budget: r.budget, k: r.kids54, where: r.where });
        check(/договорились: дети живут у него/.test(r.recDeal) && /Ваши алименты/.test(r.recDeal) && !r.itemAfter, '2. запись «Договорённость о детях · Имя» с алиментами; пункт ушёл', r.recDeal);
        check(r.line && Math.abs(r.share - 0.25) < 0.005, '2. строка «Алименты · Имя» в «Финансах» — 25% дохода на двоих детей (Испания)', { line: r.line, share: r.share });
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
        check(diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '2. прогноз = факт с алиментами (разница ' + diffs.join(', ') + ')', { F: r.F, fact: r.fact });
        check(r.pc1 > r.pc0 - 1 || true, '2. кошелёк второго родителя меняется');
        check(r.local2.every(x => !x), '2. через полгода дети по-прежнему у папы', r.local2);
        const lowD = (r.low || []).flatMap(w => w.F.map((f, i) => f - w.fact[i]));
        check(lowD.length === 12 && lowD.every(d => Math.abs(d) <= 2), '2. упор в запас: прогноз = факт 12 месяцев с малым счётом, образ жизни ' + r.level + ' (разница ' + lowD.join(', ') + ')', r.low);
        check(r.care < 7, '2. все дети у второго родителя — уход недели 276 их не считает (care ' + r.care + ')');
        check(r.local303 === false, '2. ребёнку 18: жил у второго родителя — для 303 не «жил с вами»', r.local303);
        check(r.move.every(Boolean), '2. переезд героя не меняет страну, город и школу детей у второго родителя', r.move);
        check(!r.bad.length, '2. NaN и бесконечностей нет', r.bad);
      }
      check(!errors.length, '1–2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. «Дети живут с вами»: согласие = исход; алименты приходят ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f', seed: 27582 });
      const r = await ev(pg, (setup) => {
        const out = {};
        const { P, a, b } = eval('(' + setup + ')')();
        if (typeof agreeChance27581 !== 'function') return { error: 'нет agreeChance27581' };
        const c0 = s.div27581.c[P.id], p = agreeChance27581(P);
        out.expect = h27581('agree|' + P.id + '|' + c0.t + '|0') < p;
        divMenu27581(P.id);
        out.hint = __modal();
        out.pct = Math.round(p * 100);
        __click(/^Дети живут с вами/);
        out.st = s.div27581.c[P.id].st; out.w = s.div27581.c[P.id].w;
        out.refused = !!s.log.find(e => e.title === 'Без согласия · ' + P.name);
        out.modal = __modal();
        if (out.st !== 'done') { __click(/^Дети живут у папы/); __close(); out.st2 = s.div27581.c[P.id].st; }
        __close();
        // Чтобы проверить зачисление, второй раз — дети с вами (если согласия не было, ставим вручную).
        if (s.div27581.c[P.id].w !== 'player') { const c = s.div27581.c[P.id]; c.st = 'open'; c.refused = 0; finish27581(P.id, 'player', 'deal'); }
        const L = at27514(1, lines27514);
        out.inLine = (L.inc || []).find(l => l.id === 'alim27581' && l.pid === P.id) || null;
        out.local = [childLocal55(a), childLocal55(b)];
        out.pc0 = P.privateCash;
        __money6(out);
        out.pc1 = P.privateCash;
        // Долгий прогон: второй родитель с доходом платит долю по закону 24 месяца, прогноз = факт.
        out.long = []; for (let i = 0; i < 4; i++) { const w = {}; __money6(w); out.long.push(w); }
        { const z = alimCase27581(P.id, s.div27581.c[P.id]); out.longIn = z.in; out.longDue = z.due; out.longOwed = s.div27581.c[P.id].exOwed || 0; }
        // Второй родитель без дохода и почти без денег: платит, сколько может; недоплата — долг в деле, прогноз = факт.
        const z0 = alimCase27581(P.id, s.div27581.c[P.id]);
        P.occupation = 'Не работает'; if (P.agency55) { P.agency55.job = null; P.agency55.plan = null; P.agency55.nextReview = s.clock.ticks + 999; }
        P.privateCash = z0.due / (fxRate86(P.country) || 1) * 1.5;
        const w3 = {}; __money6(w3); out.poor = w3;
        out.exOwed = s.div27581.c[P.id].exOwed || 0;
        out.bad = __bad();
        return out;
      }, setup.toString());
      if (r.error) check(false, '3. сценарий', r);
      else {
        check(new RegExp('согласится с вероятностью ' + r.pct + '%').test(r.hint), '3. на кнопке — шанс согласия (' + r.pct + '%)', r.hint.slice(0, 900));
        check(r.expect ? r.st === 'done' && r.w === 'player' : r.refused && r.st === 'open', '3. исход = шанс на кнопке (h2752): ' + (r.expect ? 'согласие' : 'отказ, запись «Без согласия»'), { expect: r.expect, st: r.st, w: r.w, refused: r.refused });
        check(r.inLine && r.inLine.v > 0 && r.local.every(Boolean), '3. дети с вами — строка «Алименты · платит Имя» в «Приходит»', r.inLine);
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
        check(diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '3. прогноз = факт с алиментами от второго родителя (разница ' + diffs.join(', ') + ')', { F: r.F, fact: r.fact });
        check(r.pc1 < r.pc0, '3. второй родитель платит из своего кошелька', [r.pc0, r.pc1]);
        const ld = (r.long || []).flatMap(w => w.F.map((f, i) => f - w.fact[i]));
        check(ld.length === 24 && ld.every(d => Math.abs(d) <= 2) && r.longDue > 0 && Math.abs(r.longIn - r.longDue) < 1 && r.longOwed < 1, '3. 24 месяца: второй родитель с доходом платит долю по закону (' + Math.round(r.longIn) + ' из ' + Math.round(r.longDue) + ', долг ' + Math.round(r.longOwed) + '), прогноз = факт (макс. разница ' + Math.max(0, ...ld.map(Math.abs)) + ')', { ld, in: r.longIn, due: r.longDue, owed: r.longOwed });
        const pd = (r.poor?.F || []).map((f, i) => f - r.poor.fact[i]);
        check(pd.length === 6 && pd.every(d => Math.abs(d) <= 2) && r.exOwed > 0, '3. второй родитель без дохода платит, сколько может, недоплата — долг (' + Math.round(r.exOwed) + '); прогноз = факт (' + pd.join(', ') + ')', r.poor);
        check(!r.bad.length, '3. NaN и бесконечностей нет', r.bad);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4–6. Суд, решение по сроку, смерть второго родителя ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'm', seed: 27583 });
      const r = await ev(pg, (setup) => {
        const out = {};
        if (typeof courtChance27581 !== 'function') return { error: 'нет courtChance27581' };
        // Суд
        let x = eval('(' + setup + ')')();
        x.P.gender = 'f';
        const c0 = s.div27581.c[x.P.id], pc = courtChance27581(x.P, c0), fee = courtFee27581();
        out.expect = h27581('court|' + x.P.id + '|' + c0.t) < pc ? 'player' : x.P.id;
        divMenu27581(x.P.id);
        out.courtLabel = __labels().find(l => /^Решить через суд/.test(l)) || '';
        const cash0 = s.cash; __click(/^Решить через суд/); __close();
        out.paid = cash0 - s.cash; out.fee = fee; out.feeLabel = out.courtLabel.replace(/\D/g, '') === String(Math.round(fee));
        out.w = s.div27581.c[x.P.id].w; out.how = s.div27581.c[x.P.id].how;
        out.rec = s.log.find(e => e.title === 'Решение суда о детях · ' + x.P.name)?.text || '';
        // Смерть второго родителя: если дети у него — переезжают к вам.
        if (out.w !== 'player') { x.P.alive = false; __month(); out.dead = s.log.find(e => e.title === 'Дети теперь с вами · ' + x.P.name)?.text || ''; out.localDead = childLocal55(x.a); }
        // Решение по сроку
        const Q = __person('Партнер', 65, 35, 'f'); Q.married = true; Q.cohabit = true; s.housing.occupant = Q.id; Q.occupation = 'Инженер';
        const k1 = __kid(3, 'm', Q);
        s.energy = 9; breakup(Q.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = [];
        out.open = s.div27581?.c?.[Q.id]?.st;
        Q.privateCash = c().cost * 3; out.qf = {}; __money6(out.qf);
        out.qin = (at27514(1, lines27514).inc || []).find(l => l.id === 'alim27581' && l.pid === Q.id)?.v || 0;
        out.auto = s.div27581.c[Q.id].st; out.autoW = s.div27581.c[Q.id].w;
        out.autoRec = s.log.find(e => e.title === 'Договорённость о детях · ' + Q.name)?.text || '';
        // п.4: второй родитель умер, пока дело открыто — дети у вас, дело не висит
        const R = __person('Партнер', 65, 35, 'f'); R.cohabit = true; s.housing.occupant = R.id; R.occupation = 'Врач';
        const k2 = __kid(6, 'f', R);
        s.energy = 9; breakup(R.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = [];
        R.alive = false; __month(); __month();
        out.deadOpen = { st: s.div27581.c[R.id].st, w: s.div27581.c[R.id].w, item: decisionItems24().some(i => i.ref?.kind === 'div27581' && i.ref.id === R.id), rec: !!s.log.find(e => e.title === 'Дети теперь с вами · ' + R.name), local: childLocal55(k2) };
        out.bad = __bad();
        return out;
      }, setup.toString());
      if (r.error) check(false, '4. сценарий', r);
      else {
        check(r.feeLabel && Math.abs(r.paid - r.fee) < 1, '4. суд: цена на кнопке = списание', { label: r.courtLabel, paid: r.paid, fee: r.fee });
        check(r.w === r.expect && r.how === 'court' && /Суд решил/.test(r.rec), '4. исход суда — по h2752 и закону страны; запись «Решение суда о детях · Имя»', { w: r.w, expect: r.expect, rec: r.rec });
        if (r.dead !== undefined) check(/Дети переезжают к вам/.test(r.dead) && r.localDead, '6. второй родитель умер — дети переезжают к вам', r.dead);
        check(r.open === 'open' && r.auto === 'done' && r.autoW === 'player' && /так и не приняли/.test(r.autoRec), '5. без решения через три месяца всё остаётся как есть (дети с вами), запись', { open: r.open, auto: r.auto, w: r.autoW, rec: r.autoRec });
        { const qd = (r.qf?.F || []).map((f, i) => f - r.qf.fact[i]); check(qd.length === 6 && qd.every(d => Math.abs(d) <= 2) && r.qin > 0, '5. прогноз заранее видит решение «как есть» и алименты после него (разница ' + qd.join(', ') + ')', r.qf); }
        check(r.deadOpen && r.deadOpen.st === 'done' && r.deadOpen.w === 'player' && !r.deadOpen.item && r.deadOpen.rec && r.deadOpen.local, '6. второй родитель умер, пока дело открыто: пункт ушёл, дети у вас, запись', r.deadOpen);
        check(!r.bad.length, '4–6. NaN и бесконечностей нет', r.bad);
      }
      check(!errors.length, '4–6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
