// Проверки сборки 367 «Айдол: Япония» (idol367-data.js, idol367.js на движке 354).
//   node tools/verify367_idol.js            — с индексом цен 294
//   INF=off node tools/verify367_idol.js    — без индекса
//   BASE=1 — index.html без idol367*.js: проверки нового поведения падают (так было до 367).
//   ONLY=0,2,… — разделы; DOCS=1 — пересобрать копию текстов docs/plans/idol/texts-367.md и выйти.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit, order_check), без Math.random и lookbehind, данные.
//  1. Под webdriver без window.__idol367On: s побайтово как без файлов 367 (Япония и Корея).
//  2. Вход: три пути (визитка, объявление, телешоу), «Что скажут дома» и прослушивание — число на кнопке = исход;
//     договор ученика: уроки 10 ч в неделю, живёте дома, долга нет.
//  3. Ученик: шаг месяца = стенд sim367; доля попавших в основной состав — около 18% (4000 карьер).
//  4. Основной состав и первый концерт: «блеск N%» = исход, правило «без отношений», договор участника.
//  5. Прогноз = факт: гонорары группы и долг, после выпуска — сольный договор (8 месяцев).
//  6. Службы нет: ct-06 у японского артиста не приходит.
//  7. Выпуск: окно «Выпуск?» с 22 лет, выпускной концерт — «выйдет N%» = исход, с 28 — дату назначает агентство;
//     фото с партнёром — только с 16, слухи — с 14.
//  8. Отрисовка и карточка не пишут, месяц не тратит Math.random, NaN нет; продолжение 274; финал 309.
//  9. Сторона родителя: pa0j1 → pa0j2 → путь ребёнка; «бывший айдол» — сцены jex.
// 10. Длинный прогон: окна отвечаются по очереди, ошибок и NaN нет.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
if (process.env.DOCS === '1') {
  const T = eval(D('idol367-data.js').replace(/^'use strict';/, '') + ';idol367T');
  const cls = { must: 'обязательное', answer: 'ответ', important: 'важное', ordinary: 'обычное', sketch: 'зарисовка' };
  const out = ['# 367 «Айдол: Япония» — тексты', '', 'Копия для владелицы. Источник — idol367-data.js (собирает `DOCS=1 node tools/verify367_idol.js`). Разметка: [м|ж] — герой, <м|ж> — человек окна, {R}/{r} — роль родителя с заглавной/строчной, {N} {K} — имена, {A} — агентство, {B} — группа, {X} {Z} — числа, {V} — вариант, {D} — дата.', ''];
  for (const [k, v] of Object.entries(T.sc)) {
    out.push('## ' + k + ' · «' + v.t + '»', '', v.x, '');
    if (v.xOne) out.push('Если родитель один: ' + v.xOne, '');
    if (v.V) out.push('Варианты {V}: ' + v.V.map(x => '«' + x + '»').join(' · '), '');
    if (v.Vno) out.push('Если не вышло: ' + v.Vno.map(x => '«' + x + '»').join(' · '), '');
    out.push('Кнопки:', ...v.b.map(b => '- ' + b[0] + (b[1] ? ' — ' + b[1] : '')), '');
    out.push('Записи:', ...v.r.map(r => '- [' + cls[r[0]] + '] ' + r[1] + ' — ' + r[2]), '');
    out.push('Мысли: ' + v.th.map(x => '«' + x + '»').join(' · '), '');
  }
  out.push('## Записи месяца', '');
  for (const [k, v] of Object.entries(T.add)) out.push('- ' + k + ': [' + cls[v[0]] + '] ' + v[1] + ' — ' + v[2]);
  fs.mkdirSync(path.join(ROOT, 'docs/plans/idol'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/idol/texts-367.md'), out.join('\n') + '\n');
  console.log('docs/plans/idol/texts-367.md');
  process.exit(0);
}
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO367 = INDEX0.replace(/<script src="idol367(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO367 : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'jp', seed = 367, gender = 'f', on = true, on354 = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([a, b]) => { if (a) window.__idol354On = 1; if (b) window.__idol367On = 1; }, [on354, on]);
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.mo = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    // Месяц: keep — оставить окна в очереди (их откроет тест), иначе очередь чистится.
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__kid = (age = 13) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 40, 'f'), F = __person('Отец', 70, 42, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      s.hobbies ??= {}; s.hobbies.music = { interest: 70, sessions: 8 };
      s.clock.fatigue = 10; s.health = 90; s.mood = 60;
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    window.__adult = (age = 30) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = null; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x: String(x || ''), o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } return got; };
    // Открыть первое окно очереди 354 и нажать вариант по подписи (regex) — тем же choose, что игрок.
    window.__open = () => { if ($('#modal').open) closeModal(); const i = s.pending.findIndex(q => /^idolx?354$/.test(q.type)); if (i < 0) return null; const q = s.pending.splice(i, 1)[0]; s.pending.unshift(q); return __cap(() => openWin354(q)); };
    window.__pick = (re) => { const b = [...document.querySelectorAll('#modal .options button, #modal button')].filter(x => !x.disabled).find(x => re.test(x.textContent)); if (!b) return false; b.click(); if ($('#modal').open) closeModal(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
    // Артист без прохождения пути: трейни → дебют (кнопка i) с нужной популярностью.
    // Участник японской группы без прохождения пути: ученик → основной состав → первый концерт (кнопка i).
    window.__jartist = (o = {}) => {
      const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = o.sk || 'jtest|' + t;
      startLesson367(z, t, 0); startDebut367(z, t, 'Komorebi'); debut367(z, t, o.i ?? 1);
      if (o.debt != null) z.debt = o.debt;
      if (o.p0 != null) z.g.p0 = o.p0; z.next = null; z.wait = null; s.pending = [];
      return z;
    };
    window.__artist = (o = {}) => {
      const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = o.sk || 'test|' + t;
      startTrainee354(z, t, false);
      startDebut354(z, t, 'Lune 7'); debut354(z, t, 1);
      if (o.debt != null) z.debt = o.debt;
      if (o.p0 != null) z.g.p0 = o.p0; z.next = null; z.wait = null; s.pending = [];
      return z;
    };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const i354 = order.indexOf('idol354.js'), d = order.indexOf('idol367-data.js'), j = order.indexOf('idol367.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > i354 && i354 > 0 && j === d + 1 && f90 > j && k > j && order.indexOf('fixes364.js') < d && ORD.tail(order, j, k), '0. idol367-data.js и idol367.js — после idol354.js и fixes364.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['idol367.js', 'idol367-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по порядку');
    check(BASE || /life-offline-317\.(13[1-9]|1[4-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.131 или новее)');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'idol367-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'idol367-data\.js'/.test(ta) && /ROLE_FILES = \{[^}]*'idol367-data\.js'/.test(ta), '0. idol367-data.js — в LIVE_DATA, MARKUP_FILES и ROLE_FILES text_audit');
    check(BASE || /idol367:\s*367/.test(D('tools/order_check.js')), '0. order_check: LATE.idol367');
    const src = BASE ? '' : D('idol367.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('idol367-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
    check(BASE || /idol367/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-367.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/idol/texts-367.md')), '0. CLAUDE.md, CHANGES-367.txt, docs/plans/idol/texts-367.md');
    const C = eval(D('idol354-data.js').replace(/^'use strict';/, '') + ';idol354Country');
    check(C.jp && C.jp.path === 'yes' && C.jp.engine === 367 && C.jp.agencies.length >= 4, '0. idol354Country.jp — путь есть, движок 367');
    const T = BASE ? null : eval(D('idol367-data.js').replace(/^'use strict';/, '') + ';idol367T');
    check(BASE || Object.keys(T.sc).length === 27 && Object.values(T.sc).every(v => v.t && v.x && v.b.length >= 3 && v.r.length >= 1 && v.th.length === 2), '0. 27 сцен: заголовок, текст, три-четыре кнопки, записи, две мысли');
    check(BASE || !/\d+\s*(кг|килограм)|вес[ау]?\b|взвеш/.test(JSON.stringify(T)), '0. в текстах нет веса и взвешиваний');
    // 369: офлайн-откат — прежняя сборка без idol367*.js не ведёт японский путь по корейским правилам (fixes27590-q.js).
    {
      const vm = require('vm'), q = D('fixes27590-q.js');
      const mk = cfg => { const c = { console, s: { idol: { cc: 'jp', stage: 'trainee' } }, calls: [] };
        c.window = c; vm.createContext(c);
        vm.runInContext('function trainMonth354(z,t){calls.push("t")} function debutMonth354(z,t){calls.push("d")} function artistMonth354(z,t){calls.push("a")} function inc354(t,z){return 5} function pay354(t,z){return 3} function hours354(t){return 22}' + (cfg ? ';var idol367Cfg={}' : ''), c);
        vm.runInContext(q, c); return c; };
      const o = mk(false), r1 = vm.runInContext('trainMonth354(s.idol,1);debutMonth354(undefined,1);artistMonth354(s.idol,1);[inc354(1),pay354(1),hours354(1),calls.length]', o);
      vm.runInContext('s.idol.cc="kr"', o); const r2 = vm.runInContext('trainMonth354(s.idol,1);[inc354(1),pay354(1),hours354(1),calls.length]', o);
      const n = mk(true), r3 = vm.runInContext('trainMonth354(s.idol,1);[inc354(1),pay354(1),hours354(1),calls.length]', n);
      check(JSON.stringify(r1) === '[0,0,0,0]' && JSON.stringify(r2) === '[5,3,22,1]' && JSON.stringify(r3) === '[5,3,22,1]', '0. fixes27590-q.js (369): прежняя сборка — японский путь стоит (месяцы этапов пусто, доход, долг, часы 0), корейский как был; в новой сборке блок не действует', { r1, r2, r3 });
      // 369 (проверка): и весь прежний month354 (цепочка окон 367, 'carry', сцены бывшего трейни) при cc 'jp' не идёт.
      const mm = cfg => { const c = { console, s: { idol: { cc: 'jp', stage: 'audition', next: { k: 'jau02', at: 0 } } }, calls: [] }; c.window = c; vm.createContext(c);
        vm.runInContext('function trainMonth354(z,t){calls.push("t")} function month354(){calls.push("m")}' + (cfg ? ';var idol367Cfg={}' : ''), c); vm.runInContext(q, c); return c; };
      const m1 = vm.runInContext('month354();var a=calls.length;s.idol.cc="kr";month354();[a,calls.length]', mm(false)), m2 = vm.runInContext('month354();calls.length', mm(true));
      check(JSON.stringify(m1) === '[0,1]' && m2 === 1, '0. fixes27590-q.js (369): прежний month354 при японском пути не идёт, при корейском — как был; в новой сборке не тронут', { m1, m2 });
    }
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без idol367*.js' : 'код: idol367*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — побайтово как без файлов ----------
    if (want(1)) {
      const run = async (index, on, country, seed) => {
        const { pg, ctx, errors } = await page(browser, { on, index, country, seed });
        const r = await ev(pg, () => { __kid(13); C354.scout.p = 1; for (let i = 0; i < 8; i++) __month(); return { snap: SNAP(), idol: !!s.idol, on: typeof on367 === 'function' ? on367() : null }; });
        await ctx.close(); return { r, errors };
      };
      for (const cc of ['jp', 'kr']) {
        const a = await run(INDEX0, false, cc, 3671), b = await run(NO367, false, cc, 3671);
        const same = !a.r.error && a.r.snap === b.r.snap;
        check(same && (cc !== 'jp' || a.r.idol === false) && a.r.on !== true, '1. ' + cc + ': без window.__idol367On — s побайтово как без файлов 367' + (cc === 'jp' ? ', визитки нет' : ''), { e: a.r.error, idol: a.r.idol, on: a.r.on, len: [a.r.snap?.length, b.r.snap?.length] });
        check(a.errors.length === 0 && b.errors.length === 0, '1. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors));
      }
    }

    // ---------- 2. Вход ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3672 });
      const r = await ev(pg, () => {
        const out = {};
        const via = {};
        for (const [v, rng] of [['scout', [1, 1]], ['self', [0, 1]], ['tv', [0, 0]]]) {
          __kid(13); s.idol = null; s.pending = []; C367.scout.p = 1; C367.scout.via = rng; __month(true);
          via[v] = s.idol && s.idol.au?.via === v && s.pending.find(q => /^jau0/.test(q.kind))?.kind;
        }
        out.via = via;
        // Путь: телешоу → дома → прослушивание → договор ученика.
        const w1 = __open(); out.w1 = w1 && w1.t; __pick(/^Прийти на съёмки/);
        out.rec1 = s.idol.next?.k === 'jau02';
        __month(true);
        const q2 = s.pending.find(q => q.kind === 'jau02'); out.x2 = q2 && view354(q2, s.idol)?.text; const w2 = __open(); out.w2 = w2 && { t: w2.t, x: w2.x, o: w2.o.map(o => o.label) };
        const z = s.idol, ps = parents354(), p = allow367(z, ps[0], ps[1]), roll = h354(z.sk + '|jau02|0');
        __pick(/^Попросить разрешения/);
        out.ok2 = !!__log(/^Разрешили · /) === (roll < r2_354(p)) && w2.o[0].label.includes(pct354(p) + '%');
        if (!s.idol.next) { s.idol.stage = 'audition'; next354(s.idol, 'jau03', s.clock.ticks + 1); s.idol.wait = null; }
        __month(true);
        const q3 = s.pending.find(q => q.kind === 'jau03'); out.x3v = q3 && view354(q3, s.idol)?.text; const w3 = __open(); out.w3 = w3 && w3.o.map(o => o.label); out.x3 = w3 && w3.x;
        const z3 = s.idol, pp = au03p367(z3, 1), u = h354(z3.sk + '|jau03|' + (z3.au.n + 1) + '|1');
        __pick(/^Станцевать/);
        out.ok3 = !!__log(/^Прослушивание пройдено · /) === (u < pp) && w3.o[1].label.includes(pct354(pp) + '%');
        if (!s.idol.next) { s.idol.stage = 'audition'; next354(s.idol, 'jtr01', s.clock.ticks + 1); s.idol.wait = null; }
        __month(true);
        const w4 = __open(); out.w4 = w4 && w4.o.map(o => o.label); __pick(/^Подписать договор/);
        out.stage = s.idol.stage; out.rec4 = !!__log(/^Ученица агентства · /);
        out.week = (week276().lines || []).find(l => l.key === 'idol354');
        out.sched = schedule23().idol354; out.debt = s.idol.debt;
        out.rows = idolRows354(s.idol).map(x => x.label + ': ' + x.value);
        out.housing = s.housing.mode;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.via.scout === 'jau01' && r.via.self === 'jau0s' && r.via.tv === 'jau0t', '2. три пути входа: визитка, объявление, телешоу', r);
      check(!r.error && r.w1 === 'Отбор на телевидении' && r.rec1 && /Что скажут дома/.test(r.w2?.t) && /письмо с телеканала/.test(r.x2) && r.ok2, '2. «Что скажут дома»: «согласятся N%» = исход', r);
      check(!r.error && r.w3?.length === 4 && /Съёмочный павильон/.test(r.x3v) && r.ok3, '2. прослушивание: «пройти N%» на каждой кнопке = исход, на телешоу — павильон', r);
      check(!r.error && r.stage === 'trainee' && r.rec4 && r.week?.hours === 10 && /^Уроки · /.test(r.week.label) && r.sched === 10 && r.debt === 0 && r.housing === 'parents' && r.rows.some(x => /Дома; уроки после школы/.test(x)), '2. договор ученика: уроки 10 ч в неделю, живёте дома, долга нет', r);
      check(!r.error && r.bad.length === 0, '2. NaN нет', r.bad);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Ученик: шаг = стенд, доля основного состава ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3673 });
      const r = await ev(pg, () => {
        const out = {};
        let deb = 0, n = 4000, ages = [], sch = 0;
        for (let i = 0; i < n; i++) { const x = sim367('k' + i); if (x.deb) { deb++; ages.push(x.age); } if (sim367('k' + i, { school: 1 }).deb) sch++; }
        ages.sort((a, b) => a - b); out.share = deb / n; out.school = sch / n; out.medAge = ages[ages.length >> 1];
        __kid(13);
        const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = 'jstep|1';
        startLesson367(z, t, 0);
        const copy = JSON.parse(JSON.stringify(z)), ranks = [], ranks2 = []; let ok = true;
        for (let m = 0; m < 30 && s.idol.stage === 'trainee'; m++) {
          const T = s.clock.ticks + 1, age = s.age, fat = s.clock.fatigue;
          __month();
          if (s.idol.stage !== 'trainee') break;
          trStep367(copy, T, { age, fat });
          ranks.push(s.idol.rank); ranks2.push(copy.rank);
          if (copy.tr.lu !== s.idol.tr.lu) ok = false;
        }
        out.same = ok && ranks.length > 3 && JSON.stringify(ranks) === JSON.stringify(ranks2);
        out.debt = s.idol.debt; out.bad = __bad();
        return out;
      });
      check(!r.error && r.share >= .14 && r.share <= .23 && r.school < r.share, '3. доля попавших в основной состав — около 18% (стенд 4000 карьер): ' + (r.share * 100).toFixed(1) + '%, «школа на первом месте» — ' + (r.school * 100).toFixed(1) + '%, медианный возраст ' + r.medAge, r);
      check(!r.error && r.same, '3. месяц ученика = шаг стенда (ранг и отборы те же)', r);
      check(!r.error && (r.debt === 0 || r.debt == null) && r.bad.length === 0, '3. долга за уроки нет, NaN нет', r);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Основной состав и первый концерт ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3674 });
      const r = await ev(pg, () => {
        const out = {};
        __kid(15);
        const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = 'jdeb|1';
        startLesson367(z, t, 0);
        let guard = 0; while (z.stage === 'trainee' && guard++ < 80) { z.rank = 100; z.tau = 1; z.tr.ren = s.clock.ticks + 30; z.tr.lu = s.clock.ticks + 1; __month(true); if (z.stage === 'trainee') s.pending = []; }
        out.stage = z.stage; out.members = members354(z).length; out.jp = members354(z).every(p => p.country === 'jp'); out.rec = !!__log(/^Основной состав · «/);
        s.pending = [];
        z.deb.at = s.clock.ticks + 1; __month(true);
        const w = __open(); out.labs = w && w.o.map(o => o.label);
        const u = h354(z.sk + '|jdb03|0'), sh = C367.deb.btn[0][0];
        __pick(/^Выложиться/);
        out.res = z.g.res; out.expect = u < sh ? 0 : u > 1 - C367.deb.btn[0][1] ? 2 : 1;
        out.artist = z.stage === 'artist' && !!z.ban && z.debt > 0 && z.debt < c().cost * .3 && z.take === C367.money.take;
        out.rec2 = !!__log(/^Первый концерт · «/);
        __month(true); const w2 = __open(); out.ct = w2 && w2.t; __pick(/^Подписать(?! с)/);
        out.rec3 = !!__log(/^Договор участника · «/);
        out.week = (week276().lines || []).find(l => l.key === 'idol354');
        return out;
      });
      check(!r.error && r.stage === 'debut' && r.members === 4 && r.jp && r.rec, '4. основной состав: запись, четыре участника — люди мира из Японии', r);
      check(!r.error && r.res === r.expect && r.labs?.[0]?.includes('%'), '4. первый концерт: «блеск N%» на кнопке = исход', r);
      check(!r.error && r.artist && r.rec2 && r.ct === 'Договор участника' && r.rec3 && r.week?.hours === 24, '4. участник группы: малый долг за первый концерт, доля .3, правило «без отношений», неделя 24 ч', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Прогноз = факт ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3675 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(20); try { thought277.auto.base = 0; } catch (e) {}
        const z = __jartist({ p0: .8, debt: c().cost * .15 });
        const run = (key) => {
          const L = at27514(1, lines27514), inc = L.inc.find(l => l.id === 'idol354'), pay = L.out.find(l => l.id === 'idol354d')?.v || 0, mb = monthlyBudget().idol354;
          const pred = []; for (let k = 1; k <= 8; k++) pred.push([at27514(k, () => inc354(s.clock.ticks, z)), at27514(k, () => pay354(s.clock.ticks, z))]);
          const got = [];
          for (let k = 1; k <= 8; k++) { const d0 = z.debt, e0 = z.earn || 0; __month(); got.push([Math.round(((z.earn || 0) - e0) * 100) / 100, Math.round((d0 - z.debt) * 100) / 100]); }
          return { label: inc?.label, inc: inc?.v, pay, mb, pred, got, same: pred.every((p, i) => Math.abs(p[0] - got[i][0]) < .02 && Math.abs(p[1] - got[i][1]) < .02), first: inc && Math.abs(inc.v - got[0][0]) < .02 && Math.abs(mb - (got[0][0] - got[0][1])) < .05 };
        };
        z.scLast = s.clock.ticks + 999; z.tried = { jct03: 1 }; z.grLast = s.clock.ticks + 999;
        out.group = run();
        out.ratio = out.group.inc / (countries.jp.wage / 12);
        out.closed = z.debt === 0 && !!__log(/^Долг закрыт · /);
        // После выпуска — сольный договор.
        z.gradAt = s.clock.ticks; z.solo = { k: 'actor', t0: s.clock.ticks + 1, until: s.clock.ticks + 40, p: .7 };
        out.solo = run();
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.group.inc > 0 && /^Гонорары · «/.test(r.group.label) && r.group.first && r.group.same, '5. группа: строка «Гонорары», monthlyBudget и прогноз на 8 месяцев = то, что пришло', r.group);
      check(!r.error && r.ratio > .3 && r.ratio < 1, '5. доход участника — меньше и ровнее корейского: ' + r.ratio?.toFixed?.(2) + ' средней месячной зарплаты', r.ratio);
      check(!r.error && r.closed, '5. долг за первый концерт гасится и закрывается записью', r);
      check(!r.error && /^Съёмки · /.test(r.solo.label) && r.solo.same && r.solo.first, '5. после выпуска: «Съёмки · …», прогноз = факт', r.solo);
      check(!r.error && r.bad.length === 0, '5. NaN нет', r.bad);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Службы нет ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3676, gender: 'm' });
      const r = await ev(pg, () => {
        __adult(20); const z = __jartist({ p0: .9 });
        const T = s.clock.ticks; s.news333 ??= { v: 333 }; s.news333.young = 1;
        s.news333.dr = { n: 1, plan: { k: 1, t0: T + 3, m: 18, cc: 'jp', pay: .3, part: 0, buy: 0, ask: T, until: T + 2 } };
        let w = null; try { w = __cap(() => openWin333({ type: 'draft333', k: 1 })); } catch (e) {}
        const L6 = SC354.ct06.b.map(b => b[0]); return { svc: idolSvc354(), labs: w ? w.o.map(o => o.label) : [], ct06: !!(w && w.o.some(o => L6.includes(o.label))), view: (() => { try { return drWin333()?.card?.kind || null; } catch (e) { return 'err'; } })() };
      });
      check(!r.error && r.svc === false && r.ct06 === false && r.view !== 'idol354', '6. японский артист: ct-06 не приходит (служба 333 — только Корея)', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Выпуск и правило ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3677 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(23); const z = __jartist({ p0: .8 }); z.tried = { jct03: 1 }; z.scLast = s.clock.ticks + 999;
        C367.grad.p = [1, 1, 1, 1, 1, 1];
        let got = null; for (let i = 0; i < 14 && !got; i++) { __month(true); got = s.pending.find(q => q.kind === 'jgr01'); if (!got) s.pending = s.pending.filter(q => q.kind === 'jgr01'); }
        out.gr01 = !!got;
        const w = __open(); out.labs = w && w.o.map(o => o.label);
        __pick(/^Объявить выпуск/);
        out.at = z.gradAt; out.rec = !!__log(/^Выпуск объявлен · «/);
        out.row = idolRows354(z)[0].value;
        // До выпуска — доход группы, после месяца выпуска — ноль (пока нет решения).
        out.after = inc354(z.gradAt + 1, z); out.before = inc354(z.gradAt, z);
        s.pending = []; for (let i = 0; i < 8 && !s.pending.some(q => q.kind === 'jgr02'); i++) { __month(true); s.pending = s.pending.filter(q => q.kind === 'jgr02'); }
        const w2 = __open(); out.labs2 = w2 && w2.o.map(o => o.label);
        const p = gradOdds367(z, 1), u = h354(z.sk + '|jgr02|1');
        __pick(/^Сниматься в кино/);
        out.solo = !!z.solo === (u < p) && w2.o[1].label.includes(pct354(p) + '%');
        out.soloRec = z.solo ? !!__log(/^Выпуск · «/) : !!__log(/^Не сложилось · /);
        out.stage = z.stage;
        // С 28 лет дату назначает агентство.
        __adult(28); const z2 = __jartist({ p0: .5 }); z2.tried = { jct03: 1 }; z2.scLast = s.clock.ticks + 999; __month(true);
        out.force = z2.gradAt != null && z2.gradWhy === 'force' && !!__log(/^Выпуск назначен · «/);
        // Фото с партнёром — только с 16; до 14 — без слухов.
        const tryAge = (age, partner) => { __adult(Math.max(age, 18)); s.age = age; const zz = __jartist({ p0: 1 }); zz.tried = { jct03: 1 }; C367.artist.sc.rate = 200; C367.artist.sc.gap = 0; zz.grLast = s.clock.ticks + 999;
          if (partner) { const P = __person('Партнер', 70, age, s.gender === 'f' ? 'm' : 'f'); }
          const kinds = new Set(); for (let i = 0; i < 10; i++) { __month(true); for (const q of s.pending) kinds.add(q.kind); s.pending = []; zz.wait = null; zz.next = null; } return [...kinds]; };
        out.k13 = tryAge(13, true); out.k15 = tryAge(15, true); out.k17 = tryAge(17, true);
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.gr01 && r.labs?.length === 4 && r.rec && r.at > 0 && /^Выпуск из «/.test(r.row), '7. «Выпуск?» с 22 лет: объявить — дата выпуска, запись, строка карточки', r);
      check(!r.error && r.before > 0 && r.after === 0, '7. доход группы — до месяца выпуска', r);
      check(!r.error && r.labs2?.length === 4 && r.solo && r.soloRec, '7. выпускной концерт: «выйдет N%» = исход, записи', r);
      check(!r.error && r.force, '7. с 28 лет дату выпуска назначает агентство', r);
      check(!r.error && !r.k13.includes('jsc01') && !r.k13.includes('jsc02') && !r.k15.includes('jsc01') && r.k17.includes('jsc01'), '7. фото с партнёром — только с 16, слухи — с 14', { k13: r.k13, k15: r.k15, k17: r.k17 });
      check(!r.error && r.bad.length === 0, '7. NaN нет', r.bad);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 8. Отрисовка, Math.random, продолжение, финал ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3678 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(19); const z = __jartist({ p0: .7 });
        render(); const A = SNAP(); render(); idolMenu354(); if ($('#modal').open) closeModal(); try { lines27514(); monthlyBudget(); forecast27514(6); week276(); items27576(); } catch (e) { out.err = String(e); }
        out.diff = __diff(A, SNAP());
        const stop = __rand(); try { for (let i = 0; i < 3; i++) month354(); } catch (e) { out.err2 = String(e); } out.rand = stop();
        const stop2 = __rand(); __kid(13); s.idol = newZ354(s.clock.ticks); startLesson367(s.idol, s.clock.ticks, 0); const n0 = stop2();
        const stop3 = __rand(); try { s.clock.ticks++; month354(); } catch (e) {} out.rand2 = stop3();
        const F = {}, O = {};
        carry354(F, O, { id: 'x', country: 'jp', idol354: { st: 'jtrainee', cc: 'jp', a: 'Тэнсэй', t0: 10, end: 60, deb: 0 } });
        out.carry = F.idol?.stage === 'carry' && F.idol.from.cc === 'jp' && F.idol.from.st === 'trainee';
        const zz = { v: 354, stage: 'carry', from: F.idol.from }; s.idol = zz; carryInit354(zz, s.clock.ticks); out.carryInit = zz.stage === 'trainee' && zz.cc === 'jp';
        // Финал 309.
        __adult(30);
        s.idol = { v: 354, cc: 'jp', stage: 'ex', trM: 30, agency: 'Тэнсэй', g: { name: 'Komorebi' }, end: { why: 'grad', stage: 'artist', B: 'Komorebi' } };
        try { const f = facts309(life309(JSON.parse(JSON.stringify(s)), null)); out.facts = f.filter(x => /367/.test(x.k)).map(x => x.k + ':' + x.text); out.kr = f.some(x => /354/.test(x.k)); } catch (e) { out.fe = String(e).slice(0, 300); }
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.diff?.length === 0, '8. отрисовка, карточка, строки, прогноз, неделя и «Обязательства» ничего не пишут', r);
      check(!r.error && r.rand === 0 && r.rand2 === 0, '8. месяц японского пути не тратит Math.random игры', r);
      check(!r.error && r.carry && r.carryInit, '8. продолжение 274: ученица-наследница — снова ученица в Японии', r);
      check(!r.error && r.facts?.length === 3 && !r.kr, '8. финал 309: уроки, первый концерт, выпуск — японские факты вместо корейских', r);
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. Сторона родителя, бывший айдол ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3679 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40);
        const k = __person('Ребенок', 60, 13, 'm'); try { familySchoolState(); childState55(k); } catch (e) {}
        k.child55 ??= {}; k.child55.interests = ['kidsArt23', 'kidsBook23', 'kidsSport23', 'kidsBoard23'];
        C367.pa.p = 1; C354.pa.p = 1;
        __month(true);
        out.pa01 = s.pending.some(q => q.kind === 'pa0j1' && q.n === k.id); out.kr = s.pending.some(q => q.kind === 'pa01');
        const w = __open(); out.t1 = w && w.t; __pick(/^Разрешить(?!,)/);
        out.pa02 = s.pending.some(q => q.kind === 'pa0j2');
        __open(); __pick(/^Подписать/);
        out.track = k.idol354?.st === 'jtrainee' && k.idol354.cc === 'jp' && k.idol354.end > s.clock.ticks;
        out.rec = !!__log(/^Договор ученика · /);
        k.idol354.call = s.clock.ticks + 1; C367.pa.callP = 1; __month(true);
        out.pa03 = s.pending.some(q => q.kind === 'pa0j3'); s.pending = [];
        k.idol354.end = s.clock.ticks + 1; __month(true);
        out.done = k.idol354.st === 'done' && !!__log(k.idol354.deb ? /^Первый концерт · / : /^Без сцены · /);
        s.idol = { v: 354, stage: 'ex', cc: 'jp', sk: 'jex|1', agency: 'Тэнсэй', seen: {}, trM: 30, g: { name: 'Komorebi', m: [] }, end: { why: 'grad', t: s.clock.ticks - 30, age: 25, stage: 'artist', B: 'Komorebi' } };
        C367.ex.p = 1;
        const kinds = new Set(); for (let i = 0; i < 40; i++) { s.pending = []; delete s.idol.exLast; __month(true); const q = s.pending.find(q => /^jex0/.test(q.kind)); if (q) { kinds.add(q.kind); const ww = __open(); if (ww) { s.pending.length; } if ($('#modal').open) closeModal(); s.idol.seen[q.kind] = 1; } }
        out.ex = [...kinds];
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.pa01 && !r.kr && /^Прослушивание · /.test(r.t1 || '') && r.pa02 && r.track && r.rec, '9. ребёнок героя в Японии: pa0j1 → pa0j2 → путь ученика', r);
      check(!r.error && r.pa03 && r.done, '9. звонок ребёнка и конец пути записью', r);
      check(!r.error && r.ex.length >= 2 && r.bad.length === 0, '9. бывший участник: сцены jex', r);
      check(errors.length === 0, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 11. 367.1: выпуск по агентству — прогноз = факт, даты, правило с 14 ----------
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { seed: 36711 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(27); try { thought277.auto.base = 0; } catch (e) {}
        s.birthMonth = (s.clock.month + 1) % 12; // день рождения — в следующем месяце
        const z = __jartist({ p0: .8, debt: c().cost * .1 }); z.tried = { jct03: 1 }; z.scLast = 1e9; z.grLast = 1e9;
        out.forceT = z.forceT; out.fg = forceGrad367(z); out.t0 = s.clock.ticks;
        const pred = []; for (let k = 1; k <= 12; k++) pred.push(at27514(k, () => [inc354(s.clock.ticks, z), pay354(s.clock.ticks, z), hours354(s.clock.ticks)]));
        const got = [], ages = [];
        for (let k = 1; k <= 12; k++) { const d0 = z.debt, e0 = z.earn || 0; __month(); got.push([Math.round(((z.earn || 0) - e0) * 100) / 100, Math.round((d0 - z.debt) * 100) / 100]); ages.push(s.age); if (k === 2) out.row = idolRows354(z)[0].value; }
        out.pred = pred.map(p => [p[0], p[1]]); out.got = got; out.ages = ages;
        out.same = pred.every((p, i) => Math.abs(p[0] - got[i][0]) < .02 && Math.abs(p[1] - got[i][1]) < .02);
        out.zero = pred.slice(out.fg - out.t0).every(p => p[0] === 0 && p[2] === 0) && pred[0][0] > 0;
        out.rec = __log(/^Выпуск назначен · /)?.text || '';
        // Правило «без отношений» — не раньше 14: в основной состав — с 14.
        out.debAge = C367.tr.debAge;
        __kid(13); const t = s.clock.ticks; s.idol = newZ354(t); const y = s.idol; startLesson367(y, t, 0); y.rank = 100; y.tau = 1; y.tr.lu = t + 1; y.tr.ren = t + 30;
        __month(); out.at13 = y.stage;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.forceT === r.t0 + 2 && r.same && r.zero, '11. участница 27 лет, день рождения в следующем месяце: дата выпуска по агентству известна заранее, прогноз на 12 месяцев (доход, долг, часы) = факт', r);
      check(!r.error && /— в [а-яё]+ \d{4}\./.test(r.rec) && / в [а-яё]+ \d{4}$/.test(r.row || ''), '11. даты выпуска — «в мае 2040», а не родительный', { rec: r.rec, row: r.row });
      check(!r.error && r.debAge === 14 && r.at13 === 'trainee', '11. в 13 лет в основной состав не берут (правило группы — с 14)', r);
      check(!r.error && r.bad.length === 0, '11. NaN нет', r.bad);
      check(errors.length === 0, '11. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 10. Длинный прогон ----------
    if (want(10)) {
      for (const seed of [36710, 36711, 36712, 36713]) {
        const { pg, ctx, errors } = await page(browser, { seed, gender: seed % 2 ? 'm' : 'f' });
        const r = await ev(pg, (seed) => {
          __kid(12); C367.scout.p = 1; C367.ex.p = .3; C367.grad.p = [.5, .5, .5, .6, .7, .8];
          if (seed % 4 === 1) { s.idol = newZ354(s.clock.ticks); s.idol.sk = 'jlong|' + seed; startLesson367(s.idol, s.clock.ticks, 0); }
          if (seed % 4 >= 2) { __kid(seed % 4 === 2 ? 16 : 21); __jartist({ sk: 'jlong|' + seed, p0: .7 }); C367.artist.sc.rate = 1; }
          const stages = new Set(), kinds = new Set(); let n = 0;
          for (let m = 0; m < 150 && !s.dead; m++) {
            // Месяц, потом ответы, потом год (как в игре: год ждёт, пока разберут очередь).
            s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal();
            for (let g = 0; g < 4; g++) {
              const i = s.pending.findIndex(q => /^idolx?354$/.test(q.type)); if (i < 0) break;
              kinds.add(s.pending[i].kind);
              const w = __open(); if (!w) { s.pending = s.pending.filter(q => !/^idolx?354$/.test(q.type)); break; }
              const ok = w.o.filter(o => !o.disabled), o = ok[(seed + m + g) % ok.length];
              if (o) { o.fn(); n++; } if ($('#modal').open) closeModal();
            }
            s.pending = s.pending.filter(q => /^idolx?354$/.test(q.type));
            if (s.clock.yearDue && !s.dead) { s.pending = []; try { transact('year', rollYear); } catch (e) {} if ($('#modal').open) closeModal(); s.pending = s.pending.filter(q => /^idolx?354$/.test(q.type)); }
            if (s.idol) stages.add(s.idol.stage + (s.idol.solo ? ':' + s.idol.solo.k : ''));
          }
          return { stages: [...stages], kinds: [...kinds].sort(), n, bad: __bad(), err: window.__err354 || window.__err367 || null, age: s.age, ticks: s.clock.ticks, y98: window.__year27598 || null, pend: s.pending.map(q => q.type + ':' + q.kind), run: s.clock.running, ca: s.clock.choiceActive, z: s.idol && { stage: s.idol.stage, cc: s.idol.cc, end: s.idol.end, hist: s.idol.hist, gradAt: s.idol.gradAt, grLast: s.idol.grLast, wait: s.idol.wait, next: s.idol.next, pause: s.idol.pause } };
        }, seed);
        check(!r.error && !r.err && r.bad.length === 0 && r.n > 0 && (r.kinds || []).every(k => /^(j|pa0j)/.test(k)), '10. длинный прогон (зерно ' + seed + '): этапы ' + (r.stages || []).join(', ') + '; сцен ' + (r.kinds || []).length + ', ответов ' + r.n + '; только японские сцены, ошибок и NaN нет', r);
        check(errors.length === 0, '10. без ошибок страницы (зерно ' + seed + ')', errors);
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
