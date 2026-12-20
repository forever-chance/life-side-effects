// Проверки сборки 275.84 «Отношения I: свидания и бывшие» (fixes27584-data.js, fixes27584.js).
//   node tools/verify27584_dates.js            — с индексом цен 294
//   INF=off node tools/verify27584_dates.js    — без индекса
//   BASE=1 — index.html без fixes27584*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit; без Math.random и lookbehind.
//  1. Ваш отказ («Оставить общение дружеским») — не отказ человека: romance не закрыта, человек не зовёт год.
//     Отказ человека после знакомства из поиска — на 24 мес., не навсегда.
//  2. Приглашение при живом партнёре — ни окна, ни записи.
//  3. Бывший с доверием 0 и напряжением 100 не зовёт; бывший, который сам согласился бы, — зовёт.
//  4. Прайд у подростка: новые знакомые — подростки (возраст при создании), не взрослые.
//  5. «Первый шаг с другой стороны» — не всегда один человек; запись называет того, кто в очереди.
//  6. Встреча (meeting53) — визит: lastVisit = год.
//  7. Подростки: «симпатия N%» на кнопках, исход свидания = бросок; «Предложить встречаться» — три ответа 316.
//  8. Тайные отношения: шанс 316 минус «есть партнёр», исход = бросок; «нет» — серая с причиной.
//  9. Сойтись с бывшим: окно с тремя числами и «Помогает / Мешает», исход = бросок; «да» — снова пара; занят — серая.
// 10. Случайные числа игры не тратятся, окна не пишут, NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27584(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27580, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27584*.js' : 'код: fixes27584*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27584-data.js'), j = order.indexOf('fixes27584.js'), k = order.indexOf('forks306.js');
      check(BASE || d === order.indexOf('fixes27583.js') + 1 && j === d + 1 && k > j && require('./order_check').tail(order, j, k) /* 318: общая проверка порядка — за ним skills318*.js */, '0. fixes27584-data.js и fixes27584.js — после fixes27583.js, перед forks306.js (дальше — только точечные и сборки не младше)', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27584.js') && off.includes('fixes27584-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
      check(BASE || /life-offline-(317\.(4[6-9]|[5-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.46 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(4[6-9]|[5-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js — ?v 317.46 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27584-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27584-data\.js'/.test(ta), '0. fixes27584-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27584.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27584/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.84/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27584_dates/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /Вторая попытка · /.test(dd) && /Пока не вместе\|Тайно — нет/.test(dd), '0. записи — строками в director277-data.js');
    }

    // ---------- Взрослые: 1, 2, 3, 5, 6, 8, 9 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 });
        s.orientation = 'hetero';
        s.people.filter(p => ['Партнер'].includes(p.role)).forEach(p => p.alive = false);
        const mk = (role, bond, o = {}) => { const p = __person(role, bond, o.age ?? 31, o.g || 'm'); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); if (o.trust != null) p.inner.trust = o.trust; if (o.strain != null) p.inner.strain = o.strain; if (o.aff != null) p.inner.affection = o.aff; settle(); return p; };
        function settle() { try { ensureRelations(); render(); } catch (e) {} for (const q of s.people) if (q.inner) q.lastBond = q.bond; }
        const btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
        const romQ = () => s.pending.filter(q => q.type === 'romance').map(q => q.id);
        const fresh = () => { s.pending = []; if (s.eventLedger05) s.eventLedger05 = {}; };
        const H = k => h2752('27584|' + k);
        // Записи-приглашения считаем на входе в прежний log (режиссёр 277 мог бы не пустить их в «Историю» по лимиту).
        const said = [];
        const spyOn = () => { if (typeof B27584 === 'object' && B27584.log) { const L = B27584.log; B27584.log = function (t, x, ...r) { said.push([t, String(x)]); return L.call(this, t, x, ...r); }; return () => { B27584.log = L; }; } const L = log; log = function (t, x, ...r) { said.push([t, String(x)]); return L.call(this, t, x, ...r); }; return () => { log = L; }; };
        const invite = p => { said.length = 0; const off = spyOn(); try { queueOnce({ type: 'romance', id: p.id }); log('Первый шаг с другой стороны', p.name + ' приглашает вас на свидание. От вас пока не требуется ничего, кроме ответа.', 'Отношения', true); } finally { off(); } return said.some(([t]) => t === 'Первый шаг с другой стороны'); };
        // 1. Ваш отказ.
        const X = mk('Друг', 60);
        fresh();
        s.pending.push({ type: 'romance', id: X.id });
        try { resolvePending(); } catch (e) { out.err1 = String(e); }
        out.win1 = { title: document.querySelector('#modal h2')?.textContent || '', labels: __labels() };
        out.hint1 = btn(/^Оставить общение дружеским$/)?.textContent || '';
        out.click1 = __click(/^Оставить общение дружеским$/);
        __close();
        out.x1 = { rej: !!X.rejected, no: X.no27584 ? X.no27584.until - s.clock.ticks : null, why: relationshipReasons63(X), elig: romanceEligible18(X) };
        // Он не зовёт снова: ни окна, ни записи.
        fresh();
        out.x1again = { rec: invite(X), q: romQ().length };
        out.x1ini = initiativeWhy68(X, 'date');
        // Отказ человека после знакомства — на 24 мес.
        const F = mk('Друг', 55);
        try { finishDate18({ candidateId: F.id, probability: .1, roll: .9, outcomeRoll: .1, state: 'active' }); } catch (e) { out.errF = String(e); }
        out.f1 = { rej: !!F.rejected, st: F.rom316?.pair ? [F.rom316.pair.ans, F.rom316.pair.until - s.clock.ticks] : null };
        // 2. Живой партнёр: приглашение не пишется, окна нет.
        const Y = mk('Друг', 60);
        fresh(); let top = s.log[0];
        out.y0 = { rec: invite(Y), q: romQ().length };
        const P = mk('Партнер', 70); P.partnerSince = s.year - 2; P.lastVisit = s.year;
        fresh();
        out.y1 = { rec: invite(Y), q: romQ().length, partner: currentPartner()?.id === P.id };
        // 6. Встреча — визит.
        P.lastVisit = s.year - 3;
        const t6 = task16('meeting53', 'Свидание на прогулке · ' + P.name, 1, { person53: P.id, meeting53: 'dateWalk', home53: s.country, city53: residenceCity(), partner53: true, startCostRatio: 0 }, 2);
        if (t6) { t6.progress = t6.duration; try { finishTask(t6); } catch (e) { out.err6 = String(e); } }
        out.v6 = { st: t6?.state, lv: P.lastVisit, y: s.year };
        // 8. Тайные отношения.
        const Z = mk('Знакомый', 65, { trust: 60, aff: 55 }); Z.romance18 = { dates: 3, mutual: true, after: 0 }; Z.relationshipBridge63 = true;
        relationshipMenu63(Z.id);
        out.side0 = __labels();
        const snapW = SNAP();
        out.sideClick0 = __click(/^Предложить тайные отношения$/);
        out.sideWin0 = __diff(snapW, SNAP());
        out.sideWin = { title: document.querySelector('#modal h2')?.textContent || '', text: __modal(), hint: btn(/^Начать тайные отношения$/)?.textContent || '' };
        const snapS = SNAP(); out.sideOdds = typeof sideOdds27584 === 'function' ? sideOdds27584(Z) : null; out.sideW = SNAP() === snapS;
        out.sideP316 = pairOdds316(Z).yes;
        const rd8 = __rand();
        out.sideR = H('side|' + Z.id + '|' + s.clock.ticks + '|0');
        out.sideClick = __click(/^Начать тайные отношения$/);
        out.sideRand = rd8();
        __close();
        out.sideRes = { side: typeof sideRelationship63 === 'function' && !!sideRelationship63(Z.id), pair: Z.rom316?.pair?.ans || null, no: Z.rom27584?.side?.ans || null, why: sideRelationshipReasons63(Z) };
        // 9. Сойтись с бывшим.
        P.alive = false;
        const E = mk('Бывший партнер', 55, { trust: 75, strain: 8, aff: 60 }); E.pair27579 = { t: s.clock.ticks - 24, how: 'life', wed: 0, home: '' };
        const snap9 = SNAP();
        reconcile(E.id);
        out.back = { title: document.querySelector('#modal h2')?.textContent || '', text: __modal(), hint: btn(/^Предложить попробовать снова$/)?.textContent || '', dis: !!btn(/^Предложить попробовать снова$/)?.disabled };
        out.backW = SNAP() === snap9; out.backD = __diff(snap9, SNAP());
        out.backOdds = typeof backOdds27584 === 'function' ? backOdds27584(E) : null;
        out.backR = H('back|' + E.id + '|' + s.clock.ticks + '|0');
        const rd9 = __rand();
        out.backClick = __click(/^Предложить попробовать снова$/);
        out.backRand = rd9();
        out.backAns = document.querySelector('#modal h2')?.textContent || '';
        __close();
        out.backRes = { role: E.role, p27579: !!E.pair27579, st: E.rom27584?.back?.ans || null, prev: !!E.rom27584?.back?.prev, rec: s.log.find(e => /^(Вторая попытка|Пока не вместе) · /.test(e.title))?.title || null };
        // Разные люди — разные ответы: исход всегда = бросок; после «не да» — серая с причиной.
        out.many = [];
        for (let i = 0; i < 8; i++) {
          s.clock.ticks++;
          for (const q of s.people) if (q.role === 'Партнер') q.role = 'Бывший партнер';
          const tr = 30 + i * 8, st = 40 - i * 4, af = 25 + i * 6;
          // тайные: нужен партнёр
          const P2 = mk('Партнер', 70); P2.partnerSince = s.year - 2;
          const Z2 = mk('Знакомый', 60, { trust: tr, strain: st, aff: af }); Z2.romance18 = { dates: 2, mutual: true, after: 0 }; Z2.relationshipBridge63 = true;
          const o1 = typeof sideOdds27584 === 'function' ? sideOdds27584(Z2) : null, R1 = H('side|' + Z2.id + '|' + s.clock.ticks + '|0');
          const rr = __rand(); try { askSide27584(Z2.id, P2.id); } catch (e) { out.errMany = String(e); } const n1 = rr(); __close();
          const e1 = !o1 ? '?' : R1 < o1.yes ? 'yes' : R1 < o1.yes + (1 - o1.yes) * o1.wait ? 'wait' : 'no';
          const g1 = sideRelationship63(Z2.id) ? 'yes' : Z2.rom316?.pair?.ans === 'wait' ? 'wait' : Z2.rom27584?.side?.ans || 'none';
          // бывший: без партнёра
          P2.role = 'Бывший партнер'; P2.alive = false;
          const E5 = mk('Бывший партнер', 55, { trust: tr, strain: st, aff: af }); E5.pair27579 = { t: s.clock.ticks - 8 - i * 6, how: ['player', 'partner', 'life', 'jealous'][i % 4], wed: 0, home: '' };
          const o2 = typeof backOdds27584 === 'function' ? backOdds27584(E5) : null, R2 = H('back|' + E5.id + '|' + s.clock.ticks + '|0');
          const rr2 = __rand(); try { askBack27584(E5.id); } catch (e) { out.errMany = String(e); } const n2 = rr2(); __close();
          const e2 = !o2 ? '?' : R2 < o2.yes ? 'yes' : R2 < o2.yes + (1 - o2.yes) * o2.wait ? 'wait' : 'no';
          const g2 = E5.role === 'Партнер' ? 'yes' : E5.rom27584?.back?.ans || 'none';
          let why2 = '';
          if (g2 !== 'yes') { reconcile(E5.id); const b = btn(/^Предложить попробовать снова$/); why2 = b?.disabled ? (b.textContent || '') : ''; __close(); }
          const why1 = g1 !== 'yes' ? sideRelationshipReasons63(Z2).join('; ') : 'yes';
          out.many.push({ e1, g1, e2, g2, n: n1 + n2, why1: !!why1, why2: g2 === 'yes' || /можно с /.test(why2) });
          if (E5.role === 'Партнер') E5.role = 'Бывший партнер';
          Z2.alive = false; E5.alive = false;
        }
        // Тяжёлое расставание (измена, месяц назад) — «да» ниже; занят — серая с причиной.
        if (currentPartner()) { currentPartner().role = 'Бывший партнер'; }
        const E2 = mk('Бывший партнер', 55, { trust: 75, strain: 8, aff: 60 }); E2.pair27579 = { t: s.clock.ticks - 1, how: 'partner', wed: 0, home: '' }; E2.why27547 = [[s.clock.ticks - 3, 'affair', 20]];
        out.hard = typeof backOdds27584 === 'function' ? backOdds27584(E2).yes : null;
        const E3 = mk('Бывший партнер', 55, { trust: 75, strain: 8, aff: 60 }); E3.npcMarried54 = true;
        for (const q of s.people) if (q.role === 'Партнер') q.role = 'Бывший партнер';
        reconcile(E3.id);
        out.taken = { dis: !!btn(/^Предложить попробовать снова$/)?.disabled, hint: btn(/^Предложить попробовать снова$/)?.textContent || '' };
        __close();
        // 3. Бывший с доверием 0 не зовёт; согласный — зовёт.
        const E0 = mk('Бывший партнер', 70, { trust: 0, strain: 100, aff: 20 }); E0.pair27579 = { t: s.clock.ticks - 24, how: 'partner', wed: 0, home: '' };
        out.e0 = initiativeWhy68(E0, 'date');
        fresh();
        out.e0q = { rec: invite(E0), q: romQ().length };
        const E1 = mk('Бывший партнер', 70, { trust: 80, strain: 5, aff: 65 }); E1.pair27579 = { t: s.clock.ticks - 24, how: 'life', wed: 0, home: '', fr: 'yes' };
        out.e1 = initiativeWhy68(E1, 'date');
        out.e1odds = typeof backOdds27584 === 'function' ? backOdds27584(E1).yes : null;
        // 5. Кто делает первый шаг: в ходе месяца — по весу, не первый в списке; запись называет того, кто в очереди.
        for (const q of s.people) if (q.role === 'Партнер' || q.role === 'Бывший партнер') q.alive = q.role === 'Партнер' ? false : q.alive;
        for (const q of s.people) if (q.role === 'Бывший партнер') q.alive = false;
        X.no27584 = null; Y.alive = false; Z.alive = false; F.alive = false;
        const A = [mk('Друг', 50), mk('Друг', 70, { aff: 60 }), mk('Знакомый', 85, { aff: 75 })];
        const names = {}, mism = [];
        const hasM = typeof month27584 !== 'undefined';
        for (let i = 0; i < 30; i++) {
          s.clock.ticks++; fresh();
          if (hasM) month27584++;
          try { invite(A[0]); } finally { if (hasM) month27584--; }
          const q = romQ()[0], e = said.find(([t]) => t === 'Первый шаг с другой стороны');
          if (q) { const n = living(q)?.name; names[n] = (names[n] || 0) + 1; if (!e || !e[1].startsWith(n)) mism.push([n, e?.[1]?.slice(0, 40)]); }
        }
        out.first = { names, mism };
        // Настоящие месяцы: запись-приглашение называет того, кто в очереди; при партнёре — ни одной.
        const live = { n: 0, bad: [], ids: {} }, TT = new Set(['Приглашение', 'Приглашение на свидание', 'Первый шаг с другой стороны']);
        for (let i = 0; i < 42; i++) {
          __close(); s.clock.running = false; s.illness = null; __room(); said.length = 0;
          const off = spyOn();
          try { advanceMonth(); } catch (e) { live.err = String(e); } finally { off(); }
          const qs = romQ(), ws = said.filter(([t]) => TT.has(t));
          for (const [t, x] of ws) { live.n++; const ok = qs.some(id => x.startsWith(living(id)?.name || '\u0000')); if (!ok) live.bad.push([t, x.slice(0, 50), qs]); }
          for (const id of qs) live.ids[id] = 1;
          s.pending = []; if ($('#modal').open) closeModal();
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
        }
        out.live = live;
        // п.5: бывший в другом городе — серая с причиной; «да» снимает сертификат партнёрства 275.80.
        for (const q of s.people) if (q.role === 'Партнер') q.role = 'Бывший партнер';
        const EF = mk('Бывший партнер', 60, { trust: 80, strain: 5, aff: 65 }); EF.pair27579 = { t: s.clock.ticks - 20, how: 'life', wed: 0, home: '' }; EF.city18 = '__другой';
        reconcile(EF.id); out.far = { dis: !!btn(/^Предложить попробовать снова$/)?.disabled, hint: btn(/^Предложить попробовать снова$/)?.textContent || '' }; __close();
        out.cert = null;
        for (let i = 0; i < 40 && out.cert == null; i++) {
          s.clock.ticks++;
          const EC = mk('Бывший партнер', 60, { trust: 85, strain: 0, aff: 75 }); EC.pair27579 = { t: s.clock.ticks - 20, how: 'life', wed: 0, home: '', fr: 'yes' }; EC.cert27580 = { t: 1 };
          try { askBack27584(EC.id); } catch (e) { out.certErr = String(e); break; } __close();
          if (EC.role === 'Партнер') { out.cert = !EC.cert27580; EC.role = 'Бывший партнер'; }
          EC.alive = false;
        }
        // п.3: продолжение 274 снимает ответы прежнего героя (no27584, rom27584).
        if (typeof B27584 === 'object' && B27584.transformLife274) {
          const keep = B27584.transformLife274; B27584.transformLife274 = () => null;
          const F = { people: [{ id: 'a', no27584: { until: 999 }, rom27584: { back: { ans: 'no', until: 999 } } }, { id: 'b' }] };
          try { transformLife274(F, {}); } finally { B27584.transformLife274 = keep; }
          out.cont = !F.people[0].no27584 && !F.people[0].rom27584;
        } else out.cont = false;
        out.bad = __bad();
        return out;
      });
      if (r.error) { check(false, 'взрослые: страница', r.error); }
      else {
        check(r.click1 && !r.x1.rej && !r.x1.why.some(w => /выбрал остаться знакомыми/.test(w)) && r.x1.elig && r.x1.no === 12, '1. «Оставить общение дружеским» — ваш ответ: романтика не закрыта, «выбрал остаться знакомыми» нет', { c: r.click1, x: r.x1, w: r.win1, e: r.err1 });
        check(/не будет звать снова/.test(r.hint1), '1. у кнопки — подсказка, что это ваш ответ', r.hint1);
        check(r.x1again.q === 0 && !r.x1again.rec && r.x1ini, '1. после вашего ответа человек год не зовёт: ни окна, ни записи, ни инициативы', { a: r.x1again, i: r.x1ini });
        check(r.f1.rej && r.f1.st && r.f1.st[0] === 'friends' && r.f1.st[1] === 24, '1. «Остаться знакомыми» после знакомства — на 24 мес., не навсегда', { f: r.f1, e: r.errF });
        check(r.y0.q === 1 && r.y0.rec, '2. без партнёра приглашение приходит и пишется (контроль)', r.y0);
        check(r.y1.partner && r.y1.q === 0 && !r.y1.rec, '2. при живом партнёре — ни окна, ни записи', r.y1);
        check(r.v6.st === 'completed' && r.v6.lv === r.v6.y, '6. законченная встреча — визит: lastVisit = год', { v: r.v6, e: r.err6 });
        const sp = r.sideOdds ? Math.round(r.sideOdds.yes * 100) : -1;
        check(r.sideClick0 && /^Тайные отношения · /.test(r.sideWin.title) && r.sideWin.hint.includes('«Да» — ' + sp + '%') && /знает, что у вас есть партн/.test(r.sideWin.text) && /«нет» — \d+%/.test(r.sideWin.hint) && !/друзьями/.test(r.sideWin.hint), '8. «Тайные отношения»: три числа на кнопке («да» / «не торопиться» / «нет», не «друзьями»), «знает, что у вас есть партнёр»', { w: r.sideWin, sp, l: r.side0 });
        check(!r.sideWin0.length, '10. окно «Тайные отношения» ничего не пишет', r.sideWin0);
        check(r.sideOdds && Math.abs(r.sideOdds.yes - Math.max(.08, r.sideP316 - .12)) < 1e-6 && r.sideW, '8. шанс — 316 минус «есть партнёр»; расчёт ничего не пишет', { o: r.sideOdds?.yes, p: r.sideP316, w: r.sideW });
        if (r.sideOdds) {
          const exp = r.sideR < r.sideOdds.yes ? 'yes' : r.sideR < r.sideOdds.yes + (1 - r.sideOdds.yes) * r.sideOdds.wait ? 'wait' : 'no';
          const got = r.sideRes.side ? 'yes' : r.sideRes.pair === 'wait' ? 'wait' : r.sideRes.no === 'no' ? 'no' : '?';
          check(r.sideClick && exp === got && r.sideRand === 0, '8. исход тайных отношений = бросок h2752 (' + exp + '), Math.random не тратится', { exp, got, r: r.sideR, rand: r.sideRand });
          if (got !== 'yes') check(r.sideRes.why.length > 0, '8. после отказа — серая с причиной', r.sideRes.why);
        } else check(false, '8. sideOdds27584 нет');
        const bp = r.backOdds ? Math.round(r.backOdds.yes * 100) : -1;
        check(r.back.title.startsWith('Начать заново · ') && r.back.hint.includes('«Да» — ' + bp + '%') && /Помогает:/.test(r.back.text) && !r.back.dis && r.backW, '9. «Начать заново»: три числа, «Помогает», окно ничего не пишет', { b: r.back, bp, w: r.backW, d: r.backD });
        if (r.backOdds) {
          const exp = r.backR < r.backOdds.yes ? 'yes' : r.backR < r.backOdds.yes + (1 - r.backOdds.yes) * r.backOdds.wait ? 'wait' : 'no';
          const got = r.backRes.role === 'Партнер' ? 'yes' : r.backRes.st;
          check(r.backClick && exp === got && r.backRand === 0 && /^Ответ · /.test(r.backAns) && r.backRes.rec, '9. исход = бросок h2752 (' + exp + '), запись, окно ответа, Math.random не тратится', { exp, got, res: r.backRes, rand: r.backRand, a: r.backAns });
          if (got === 'yes') check(!r.backRes.p27579 && r.backRes.prev, '9. «да» — снова пара: pair27579 ушло в rom27584.back.prev', r.backRes);
        } else check(false, '9. backOdds27584 нет');
        check(!r.errMany && r.many.every(x => x.e1 === x.g1 && x.e2 === x.g2 && x.n === 0 && x.why1 && x.why2), '8–9. разные люди: исход тайных отношений и второй попытки = бросок, после отказа — серая с датой', { m: r.many, e: r.errMany });
        note('тайные: ' + r.many.map(x => x.g1).join(', ') + ' · бывшие: ' + r.many.map(x => x.g2).join(', '));
        check(r.hard != null && r.backOdds && r.hard < r.backOdds.yes - .2, '9. после измены и через месяц — «да» намного ниже', { hard: r.hard, base: r.backOdds?.yes });
        check(r.far.dis && /живёт в другом городе/.test(r.far.hint), '9. бывший в другом городе — серая с причиной', r.far);
        check(r.cert === true, '9. «да» снимает сертификат партнёрства прежней пары', { c: r.cert, e: r.certErr });
        check(r.cont, '9. продолжение 274: no27584 и rom27584 у людей снимаются');
        check(r.taken.dis && /в отношениях/.test(r.taken.hint), '9. бывший в новых отношениях — серая с причиной', r.taken);
        check(!!r.e0 && r.e0q.q === 0 && !r.e0q.rec, '3. бывший с доверием 0 и напряжением 100 не зовёт: ни инициативы, ни окна, ни записи', { e0: r.e0, q: r.e0q });
        check(r.e1 === '' && r.e1odds >= .3, '3. бывший, который сам согласился бы, — может позвать', { e1: r.e1, o: r.e1odds });
        const nn = Object.keys(r.first.names);
        check(nn.length >= 2 && !r.first.mism.length, '5. «Первый шаг» — разные люди, запись называет того, кто в очереди', r.first);
        check(!r.live.err && !r.live.bad.length, '5. 42 настоящих месяца: каждая запись-приглашение — о том, кто в очереди (' + r.live.n + ' записей, ' + Object.keys(r.live.ids).length + ' чел.)', r.live);
        check(!r.bad.length, '10. NaN и бесконечности в сохранении — нет', r.bad);
      }
      check(!errors.length, 'взрослые: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 1. Окно romance, отложенное шлюзом 277b, возвращается в месяце за свежим обычным окном ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
      const r = await ev(pg, () => {
        const out = { win: [] };
        __adult({ age: 30 }); s.orientation = 'hetero';
        for (const p of s.people) if (p.role === 'Партнер') p.alive = false;
        const mk = () => { const p = __person('Друг', 60, 31, 'm'); p.orientation = 'hetero'; p.city18 = residenceCity(); ensureRelations(); return p; };
        const run = (X, rest) => {
          for (const q of s.people) if (q !== X && q.alive) q.rejected = true; // других приглашений в этот месяц нет
          const g = gate277(); s.pending = []; if ($('#modal').open) closeModal();
          g.held = [{ q: { type: 'romance', id: X.id }, c: 'important', t: s.clock.ticks - 1 }];
          const AM = autonomousMonth;
          autonomousMonth = function (...a) { const o = AM.apply(this, a); s.pending.unshift({ type: 'habit78', kind: 'smoke', context: 'work' }); return o; };
          try { advanceMonth(); } catch (e) { out.err = String(e); } finally { autonomousMonth = AM; }
          const seen = [];
          for (let k = 0; k < 6 && $('#modal').open; k++) {
            const L = __labels(); seen.push(document.querySelector('#modal h2')?.textContent || '');
            if (L.includes('Оставить общение дружеским')) __click(/^Оставить общение дружеским$/);
            else { const b = [...document.querySelectorAll('#modal .options button:not([disabled])')][0]; if (b) b.click(); else break; }
          }
          s.pending = []; if ($('#modal').open) closeModal();
          for (const q of s.people) if (q !== X && q.rejected === true && !rest.includes(q)) q.rejected = false;
          return seen;
        };
        const X = mk(), keep = s.people.filter(q => q.rejected);
        out.w1 = run(X, keep).filter(t => t.includes(X.name)).length;
        out.x = { rej: !!X.rejected, no: !!X.no27584 };
        // Тот же человек ещё раз: вы недавно ответили — отложенное окно не приходит.
        out.w2 = run(X, keep).filter(t => t.includes(X.name)).length;
        return out;
      });
      if (r.error) check(false, '1. шлюз: страница', r.error);
      else {
        check(r.w1 === 1 && !r.x.rej && r.x.no && !r.err, '1. окно romance, отложенное шлюзом, — за свежим окном: «Оставить общение дружеским» — ваш ответ, не p.rejected', r);
        check(r.w2 === 0, '1. после вашего ответа отложенное шлюзом окно этого человека не приходит', r);
      }
      check(!errors.length, '1. шлюз: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Подростки: 4, 7 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(16); s.orientation = 'hetero';
        try { activateHome(); } catch (e) {}
        s.cash = c().cost;
        const btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
        const H = k => h2752('27584|' + k);
        const mkT = (bond = 50, aff = 45) => { const p = __person('Знакомый', bond, 16, 'm'); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); p.inner.affection = aff; try { ensureRelations(); render(); } catch (e) {} return p; };
        // 7. Свидание подростка: «симпатия N%» на кнопке, исход = бросок.
        const T = mkT();
        const snapT = SNAP();
        teenDateMenu54(T.id);
        out.teenW = __diff(snapT, SNAP());
        const b = btn(/^Позвать погулять$/);
        out.hint = b?.textContent || '';
        __close();
        const rd = __rand();
        out.plan = planTeenDate54(T.id, 'walk');
        out.rand = rd();
        const t = s.clock.tasks.filter(x => ['teenDate54', 'teenMoment68'].includes(x.kind) && x.person54 === T.id).at(-1);
        out.rom = t?.rom27584 || null; out.roll54 = t?.roll54;
        if (t) { t.progress = t.duration; try { finishTask(t); } catch (e) { out.err7 = String(e); } }
        out.mutual = T.teen54?.mutual;
        // «Предложить встречаться»: три ответа 316.
        const res = [];
        for (let i = 0; i < 6; i++) {
          s.clock.ticks++;
          for (const q of s.people) if (q.role === 'Партнер') q.role = 'Друг';
          const U = mkT(55 + i * 5, 40 + i * 6); U.teen54 = { dates: 2, mutual: true };
          teenDateMenu54(U.id);
          const pb = btn(/^Предложить встречаться$/);
          const o = typeof pairOdds316 === 'function' ? pairOdds316(U) : null;
          const R = h2752('316|pair|' + U.id + '|' + s.clock.ticks + '|0');
          const hint = pb?.textContent || '';
          const rr = __rand();
          __click(/^Предложить встречаться$/);
          const nr = rr();
          __close();
          const exp = !o ? '?' : R < o.yes ? 'yes' : R < o.yes + (1 - o.yes) * o.wait ? 'wait' : 'friends';
          const got = U.role === 'Партнер' ? 'yes' : U.rom316?.pair?.ans || 'none';
          if (got === 'friends') res.fr = (res.fr || []).concat([!U.teen54?.mutual && (U.teen54?.dates || 0) === 0]);
          res.push({ exp, got, hint: hint.includes('«Да» — ' + Math.round((o?.yes || 0) * 100) + '%'), nr, why: got !== 'yes' ? relationshipReasons63(U).filter(w => /не торопиться|остаться друзьями/.test(w)).length : 1 });
        }
        out.pair = res; out.pairFr = res.fr || [];
        // 4. Прайд у подростка: новые знакомые — подростки.
        __grow(15);
        const ages = [], made = [];
        const orig = socialPerson115;
        socialPerson115 = function (role, age, ...rest) { ages.push(age); const p = orig.call(this, role, age, ...rest); made.push(p); return p; };
        try {
          for (let i = 0; i < 40; i++) {
            s.clock.ticks++;
            const t4 = task16('community54', 'Прайд · ' + residenceCity(), 1, { community54: null, country54: s.country, city54: residenceCity() }, 2);
            if (!t4) continue;
            t4.progress = t4.duration;
            try { finishTask(t4); } catch (e) { out.err4 = String(e); break; }
          }
        } finally { socialPerson115 = orig; }
        out.ages = ages; out.madeAges = made.map(p => p.age);
        out.bad = __bad();
        return out;
      });
      if (r.error) { check(false, 'подростки: страница', r.error); }
      else {
        const pct = r.rom ? Math.round(r.rom.pr * 100) : -1;
        check(r.hint.includes('симпатия ' + pct + '%'), '7. подросток: «симпатия N%» на кнопке встречи = шанс броска', { h: r.hint, pct });
        check(!r.teenW.length, '10. окно встреч подростка (с шансами) ничего не пишет', r.teenW);
        check(r.plan && r.rom && r.rom.ok === (r.rom.roll < r.rom.pr) && r.roll54 === (r.rom.ok ? 0 : 1) && r.rand === 0, '7. бросок при планировании — h2752, Math.random не тратится', { p: r.plan, rom: r.rom, r54: r.roll54, rand: r.rand });
        check(r.rom && r.mutual === r.rom.ok, '7. итог свидания = бросок', { m: r.mutual, rom: r.rom, e: r.err7 });
        check(r.pair.every(x => x.exp === x.got && x.hint && x.nr === 0 && x.why > 0), '7. «Предложить встречаться» у подростков — три ответа 316, исход = бросок, число на кнопке', r.pair);
        check(r.pairFr.length > 0 && r.pairFr.every(Boolean), '7. подросток: «останемся друзьями» снимает подростковую симпатию (mutual, dates)', r.pairFr);
        note('ответы подростков: ' + r.pair.map(x => x.got).join(', '));
        check(r.ages.length >= 3 && r.ages.every(a => a >= 15 && a <= 17) && r.madeAges.every(a => a < 18), '4. прайд у подростка: новые знакомые создаются подростками (15–17)', { a: r.ages, m: r.madeAges, e: r.err4 });
        check(!r.bad.length, '10. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'подростки: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
