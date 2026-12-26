// Проверки сборки 458 «Здоровье: настроение, менопауза, мягкий режим» (health458-data.js, health458.js).
//   node tools/verify458_health.js            — с индексом цен 294
//   INF=off node tools/verify458_health.js    — без индекса
//   BASE=1 — index.html без health458*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__health458On (мягкий режим до выбора кнопкой — ещё __health458Soft).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="health458(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['health458'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true;  }, flags);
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
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
const EXTRA = () => {
  window.__mate = (g = 'm') => { const P = __person('Партнер', 70, s.age + 1, g); P.role = 'Партнер'; P.cohabit = true; P.married = true; return P; };
  // Таблица дожития с 16 лет по риску года deathChance258 (сглаженное здоровье — у потолка возраста).
  window.__life = () => {
    const keep = { age: s.age, t: s.clock.ticks }; s.clock.ticks += 40; let alive = 1, sum = 0;
    try {
      for (let a = 16; a < 100; a++) {
        s.age = a; const tr = Math.min(95, typeof ageCeiling259 === 'function' ? ageCeiling259(a) : 80);
        const q = Math.max(0, Math.min(1, deathChance258(a, tr)));
        sum += alive * q * (a + .5); alive *= 1 - q;
      }
      sum += alive * 100;
    } finally { s.age = keep.age; s.clock.ticks = keep.t; }
    return sum;
  };
  window.__risks = () => { const keep = { age: s.age, t: s.clock.ticks }; s.clock.ticks += 40; const out = [];
    try { for (const a of [20, 40, 60, 75, 85]) { s.age = a; out.push(deathChance258(a, 70)); } } finally { s.age = keep.age; s.clock.ticks = keep.t; } return out; };
};
async function setup(browser, opt = {}) { const r = await page(browser, opt); await r.pg.evaluate(EXTRA); return r; }

(async () => {
  console.log((BASE ? 'BASE: без health458' : 'код: health458') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('health458-data.js') > at('events449.js') && at('health458.js') > at('health458-data.js') && at('health458.js') < at('fixes27590-data.js'), '0. health458-data.js и health458.js — после последних сборок, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['health458.js', 'health458-data.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 320 && !!bm && +bm[1] >= 458 && !!lm && lm[1] === cm[1], '0. кэш 317.320+ и build414 — 458+', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    for (const f of ['health458.js', 'health458-data.js']) {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      check(!/Math\.random\(\)/.test(code), '0. ' + f + ' не зовёт Math.random()');
    }
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/LIVE_DATA = \{[^}]*'health458-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'health458-data\.js'/.test(ta), '0. health458-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(/health458: 458/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.health458 = 458');
    check(/fn:'health458'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. записи 458 — строкой в director277-data.js');
    check(/(Текущая сборка —|до неё) 458/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. CLAUDE.md: 458 в верхней строке');
    check(/fertEnd458/.test(fs.readFileSync(path.join(ROOT, 'outcomes.js'), 'utf8')) && /fertEnd27562/.test(fs.readFileSync(path.join(ROOT, 'fixes27562.js'), 'utf8')), '0. 275.62 читает конец фертильности через fertEnd458');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4581, gender: 'f', flags: [], index });
        const r = await ev(pg, () => {
          __grow(49); __mate(); s.job = generateJob(); const co = company18(); co.manager = 85;
          for (let i = 0; i < 14; i++) __month();
          return { snap: SNAP(), risks: __risks() };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = BASE ? A : await run(INDEX0);
      check(!A.r.error && !B.r.error && A.r.snap === B.r.snap, '1. без window.__health458On — s побайтово как без файлов 458 (героиня 49 лет, 14 мес.)', A.r.error || B.r.error || '');
      check(JSON.stringify(A.r.risks) === JSON.stringify(B.r.risks), '1. без флага риск смерти тот же', [A.r.risks, B.r.risks]);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors]);
    }
    // ---------- 2. Настроение: партнёр, родные, работа ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4582, gender: 'm' });
      const r = await ev(pg, () => {
        __grow(34); const P = __mate('f'); P.inner.affection = 85; P.inner.strain = 5;
        s.job = generateJob(); const co = company18(); co.manager = 80; s.time276 = s.time276 || {}; s.time276.strain = 0;
        const T1 = moodBase27545(), R1 = moodParts351();
        const sum1 = R1.rows.reduce((n, r) => n + r.v, 0);
        P.inner.strain = 70; co.manager = 20; s.time276.strain = 2;
        const T2 = moodBase27545(), R2 = moodParts351();
        const sum2 = R2.rows.reduce((n, r) => n + r.v, 0);
        render(); const before = SNAP(); moodParts351(); moodBase27545(); const d1 = __diff(before, SNAP()); render(); const same = before === SNAP(); const d2 = __diff(before, SNAP());
        return { T1, T2, sum1, sum2, k1: R1.rows.map(r => r.k + ':' + r.v), k2: R2.rows.map(r => r.k + ':' + r.v), same, d1, d2 };
      });
      check(!r.error && Math.abs(r.sum1 - r.T1) < 1e-6 && Math.abs(r.sum2 - r.T2) < 1e-6, '2. сумма строк «Почему настроение такое» = moodBase27545', r);
      check(!r.error && r.k1.some(k => /^partner458:1\.5$/.test(k)) && r.k1.some(k => /^work458hi:/.test(k)), '2. тёплый партнёр и хороший руководитель — строки с плюсом', r.k1);
      check(!r.error && r.k2.some(k => /^partner458:-2$/.test(k)) && r.k2.some(k => /^work458lo:/.test(k)) && r.k2.some(k => /^work458strain:/.test(k)), '2. напряжение, плохой руководитель и перегрузка — строки с минусом', r.k2);
      check(!r.error && r.T2 < r.T1 - 3, '2. обычный уровень настроения падает', [r.T1, r.T2]);
      check(!r.error && r.same, '2. расчёт и отрисовка не пишут в s', [r.d1, r.d2]);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Менопауза ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4583, gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        const keep = s.visualSeed33, ages = [];
        for (let i = 0; i < 300; i++) { s.visualSeed33 = 'v458-' + i; ages.push(meno458()); }
        s.visualSeed33 = keep;
        out.min = Math.min(...ages); out.max = Math.max(...ages); out.mean = ages.reduce((a, b) => a + b, 0) / ages.length;
        // фертильность: найти зерно с менопаузой в 53
        let seed53 = null; for (let i = 0; i < 400 && !seed53; i++) { s.visualSeed33 = 'w458-' + i; if (meno458() === 53) seed53 = s.visualSeed33; }
        s.visualSeed33 = seed53;
        __grow(51); const P = __mate('m'); P.inner.trust = 80; P.inner.strain = 5;
        out.M = meno458(); out.c51 = conceptionChance('natural', P); out.i51 = conceptionChance('ivf', P);
        s.age = 53; out.c53 = conceptionChance('natural', P); out.why53 = ownWhy27562('natural');
        s.age = 51; out.why51 = ownWhy27562('natural');
        const pth = () => { const L = paths27519(); const n = L.find(o => o.id === 'natural') || {}, i = L.find(o => o.id === 'ivf') || {}; return { nd: !!n.disabled, nw: n.why || '', nh: n.hint || '', ih: i.hint || '' }; };
        out.p51 = pth(); s.age = 53; out.p53 = pth(); s.age = 51;
        { const keep2 = s.visualSeed33; let sd = null; for (let i = 0; i < 400 && !sd; i++) { s.visualSeed33 = 'x458-' + i; if (meno458() === 46) sd = s.visualSeed33; }
          s.visualSeed33 = sd; s.age = 47; out.p47 = pth(); out.M46 = meno458(); s.visualSeed33 = keep2; s.age = 51; }
        // приливы: за год до менопаузы
        __grow(52); s.clock.fatigue = 10; const t0 = s.clock.ticks;
        __month(); __month();
        out.pre = s.log.slice(0, 12).some(e => e.title === 'Приливы');
        out.st = s.health458?.m?.st; out.flush = flushNow458();
        { const f0 = s.clock.fatigue; s.health458.mt = -1; month458(); out.fat = s.clock.fatigue - f0; }
        const c = candidateList2771().filter(x => x.src === 'health458'); out.th = c.length;
        out.cat = actionCatalog24().some(a => a.id === 'health458');
        const before = SNAP(); menoMenu458(); out.labels = __labels(); out.modalSame = SNAP() === before;
        out.cash0 = s.cash; out.clicked = __click(/^Врач по страховке/); out.docAt = s.health458.m.docAt; out.doc = s.log.slice(0, 3).some(e => /^Врач · менопауза$/.test(e.title)); __close();
        // менопауза наступила
        s.age = 53; __month();
        out.meno = s.log.slice(0, 12).some(e => e.title === 'Менопауза'); out.st2 = s.health458.m.st;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.min >= 45 && r.max <= 55 && r.mean > 48.5 && r.mean < 52, '3. возраст менопаузы по зерну — 45–55, в среднем около 50', r.error || [r.min, r.max, r.mean]);
      check(!r.error && r.M === 53 && r.c51 > 0 && r.i51 > 0 && r.c53 === 0, '3. своими клетками — до менопаузы (в 51 при менопаузе в 53 шанс есть, в 53 — нет)', [r.M, r.c51, r.i51, r.c53]);
      check(!r.error && /менопаузы/.test(r.why53 || '') && !/После 50/.test(r.why51 || ''), '3. причина серой кнопки — менопауза, а не «после 50»', [r.why51, r.why53]);
      check(!r.error && !r.p51.nd && /шанс/.test(r.p51.nh) && !/50/.test(r.p51.ih), '3. «Стать родителем»: в 51 при менопаузе в 53 — своими клетками можно', r.p51);
      check(!r.error && r.p53.nd && /менопаузы/.test(r.p53.nw), '3. «Стать родителем»: после менопаузы в 53 — серая с причиной', r.p53);
      check(!r.error && r.M46 === 46 && r.p47.nd && /менопаузы/.test(r.p47.nw) && !/после 50/.test(r.p47.ih), '3. «Стать родителем»: менопауза в 46, героине 47 — серая, без «после 50»', r.p47);
      check(!r.error && r.pre && r.st === 'pre' && r.fat > 0, '3. за год до менопаузы — запись «Приливы» и усталость', [r.pre, r.st, r.fat]);
      check(!r.error && r.th >= 1 && r.cat, '3. мысль 277.1 и «Найти действие» ведут к врачу', [r.th, r.cat]);
      check(!r.error && r.labels.some(l => /^Врач по страховке/.test(l)) && r.modalSame, '3. окно врача — цена кнопкой, отрисовка не пишет в s', r.labels);
      check(!r.error && r.clicked && Number.isFinite(r.docAt) && r.doc, '3. врач: запись и приливы закончатся', [r.clicked, r.docAt, r.doc]);
      check(!r.error && r.meno && r.st2 === 'post', '3. в год менопаузы — запись «Менопауза»', [r.meno, r.st2]);
      check(!r.error && !r.bad.length, '3. без NaN', r.bad);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Мягкий режим смертности ----------
    {
      const run = async (index, flags) => {
        const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4584, gender: 'm', flags, index });
        const r = await ev(pg, soft => { if (soft) window.__health458Soft = true; __grow(30); return { life: __life(), risks: __risks() }; }, flags.includes('soft'));
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES, []), L = BASE ? A : await run(INDEX0, ['health458']), S = BASE ? A : await run(INDEX0, ['health458', 'soft']);
      check(!L.r.error && JSON.stringify(A.r.risks) === JSON.stringify(L.r.risks), '4. «как в жизни» — риск года тот же, что без 458', [A.r.risks, L.r.risks]);
      const ratio = S.r.risks.map((v, i) => v / A.r.risks[i]);
      check(!S.r.error && ratio.every(x => x > .45 && x < .56), '4. «мягче» — риск года около половины', ratio);
      check(!S.r.error && S.r.life > A.r.life + 3, '4. «мягче» — средний возраст смерти выше (таблица дожития)', [A.r.life, S.r.life]);
      note('средний возраст смерти с 16: как в жизни ' + A.r.life.toFixed(1) + ', мягче ' + S.r.life.toFixed(1));
      check(!A.errors.length && !L.errors.length && !S.errors.length, '4. без ошибок страницы', [...A.errors, ...L.errors, ...S.errors]);
      // настройка
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4585, gender: 'm' });
      const q = await ev(pg, () => {
        __grow(40); settings277(); const lab = __labels(); const has = lab.some(l => /^Здоровье · как в жизни/.test(l));
        __click(/^Здоровье · /); return new Promise(res => setTimeout(() => { const l2 = __labels(); __click(/Мягче/); setTimeout(() => { const mode = s.health458?.mode; let soft = false; try { soft = soft458(); } catch (e) {} __close(); res({ has, l2, mode, soft }); }, 50); }, 50));
      });
      check(!q.error && q.has && q.mode === 'soft' && q.soft, '4. «Помощь → Настройки → Здоровье» — режим в s', q);
      check(/mode\) F\.health458 = \{ v: 458, t0: null, mt: null, mode \}/.test(fs.readFileSync(path.join(ROOT, 'health458.js'), 'utf8')), '4. режим переходит в продолжение 274, остальное — нет');
      check(!errors.length, '4. настройка без ошибок', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
