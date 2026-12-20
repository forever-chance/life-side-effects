// Проверки сборки 354 «Айдол: Корея» (idol354-data.js, idol354.js, idol354-win.js).
//   node tools/verify354_idol.js            — с индексом цен 294
//   INF=off node tools/verify354_idol.js    — без индекса
//   BASE=1 — index.html без idol354*.js: проверки нового поведения падают (так было до 354).
//   ONLY=0,2,… — разделы; DOCS=1 — пересобрать копию текстов для владелицы docs/plans/idol/texts-354.md и выйти.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit, order_check), без Math.random и lookbehind, 25 стран.
//  1. Под webdriver без window.__idol354On всё выключено.
//  2. Путь: визитка → дома → подготовка → отбор → результат → второй этап → контракт трейни (на зёрнах), число = исход.
//  3. Трейни: шаг месяца = стенд (sim354), неделя 276, место в списке; доля дебюта около 12% (стенд на 4000 карьер).
//  4. Дебют: число на кнопке db-03 = исход, группа — люди мира, контракт артиста.
//  5. Прогноз = факт: доход и долг артиста (строки, monthlyBudget, 6 месяцев прогноза), долг гасится и закрывается.
//  6. Служба 333: окно «Повестка» — ct-06, отсрочка только при живой группе, пауза, срок контракта заморожен, долг стоит.
//  7. До 14 — без романтики (фото, запрет), до 16 — без них же; ребёнок 12 лет трейни — ни одной такой сцены.
//  8. Отрисовка и карточка не пишут, месяц не тратит Math.random, NaN нет; продолжение 274 снимает s.idol.
//  9. Сторона родителя: ребёнок героя просится в агентство, подпись, путь ребёнка; «бывший трейни» — сцены ex.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
if (process.env.DOCS === '1') {
  const T = eval(D('idol354-data.js').replace(/^'use strict';/, '') + ';idol354T');
  const cls = { must: 'обязательное', answer: 'ответ', important: 'важное', ordinary: 'обычное', sketch: 'зарисовка' };
  const out = ['# 354 «Айдол: Корея» — тексты', '', 'Копия для владелицы. Источник — idol354-data.js (собирает `DOCS=1 node tools/verify354_idol.js`). Тексты приняты 17.12; разметка: [м|ж] — герой, <м|ж> — человек окна, {R}/{r} — роль родителя с заглавной/строчной, {N} {K} — имена, {A} — агентство, {B} — группа, {X} {Z} — числа, {V} — вариант исхода.', ''];
  for (const [k, v] of Object.entries(T.sc)) {
    out.push('## ' + k + ' · «' + v.t + '»', '', v.x, '');
    if (v.out) out.push('Исходы: ' + v.out.map(x => '«' + x + '»').join(' · '), '');
    if (v.V) out.push('Варианты {V}: ' + v.V.map(x => '«' + x + '»').join(' · '), '');
    out.push('Кнопки:', ...v.b.map(b => '- ' + b[0] + (b[1] ? ' — ' + b[1] : '')), '');
    out.push('Записи:', ...v.r.map(r => '- [' + cls[r[0]] + '] ' + r[1] + ' — ' + r[2]), '');
    if (v.recAlt) out.push('Вариант записи: ' + v.recAlt, '');
    if (v.recAdult) out.push('Взрослому герою: ' + v.recAdult, '');
    out.push('Мысли: ' + v.th.map(x => '«' + x + '»').join(' · '), '');
  }
  out.push('## Дописано сборщиком (на просмотр)', '');
  for (const [k, v] of Object.entries(T.add)) out.push('- ' + k + ': ' + (Array.isArray(v) ? (v.length === 3 ? '[' + cls[v[0]] + '] ' + v[1] + ' — ' + v[2] : v.join(' — ')) : typeof v === 'object' ? Object.entries(v).map(([a, b]) => a + ': ' + b).join(' · ') : v));
  fs.mkdirSync(path.join(ROOT, 'docs/plans/idol'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/idol/texts-354.md'), out.join('\n') + '\n');
  console.log('docs/plans/idol/texts-354.md');
  process.exit(0);
}
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="idol354(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'kr', seed = 354, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__idol354On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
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
    const d = order.indexOf('idol354-data.js'), j = order.indexOf('idol354.js'), w = order.indexOf('idol354-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    const prev = ['fixes351.js', 'fixes353.js', 'followups352.js', 'volunteer348.js'].map(x => order.indexOf(x)).filter(i => i >= 0);
    check(BASE || d > 0 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. idol354-data.js и idol354.js — после fixes351/352, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
    check(BASE || w > 0 && w < g && order.indexOf('mirror342-win.js') < w, '0. idol354-win.js — после mirror342-win.js, до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['idol354.js', 'idol354-data.js', 'idol354-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    check(BASE || /life-offline-317\.(11[7-9]|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.117 или новее)');
    const dd = D('director277-data.js');
    check(BASE || /fn:'idol354m'/.test(dd) && /pendingClass277\.idol354='answer'/.test(dd) && /freqTable277\.idol354/.test(dd) && /thought277\.own\.idol354/.test(dd) && /director277-data\.js\?v=317\.(11[7-9]|1[2-9]\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: классы записей, окна, частота, мысли 354; ?v=317.117 или новее');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'idol354-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'idol354-data\.js'/.test(ta), '0. idol354-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /idol354:\s*354/.test(D('tools/order_check.js')), '0. order_check: LATE.idol354');
    const src = BASE ? '' : D('idol354.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src.replace(/Math\.random=function/g, '')) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('idol354-data.js')), '0. новый код случайных чисел игры не бросает (свой генератор — calm354), без lookbehind');
    check(BASE || /delete F\.idol/.test(src) && /carry354\(F,O,R\)/.test(src), '0. продолжение 274 снимает s.idol');
    check(BASE || /354/.test(D('CLAUDE.md')) && /idol354/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-354.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/idol/texts-354.md')), '0. CLAUDE.md, CHANGES-354.txt, docs/plans/idol/texts-354.md');
    check(BASE || /89\. КАРЬЕРА АЙДОЛА[\s\S]{0,4000}17\.12/.test(D('docs/handoff/owner-requests-2511.md')), '0. решения владелицы #89 (12.12, 17.12) — в owner-requests');
    const data = BASE ? null : eval(D('idol354-data.js').replace(/^'use strict';/, '') + ';({C:idol354Country,T:idol354T})');
    const ccs = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
    check(BASE || ccs.every(cc => data.C[cc] && ['yes', 'later', 'no'].includes(data.C[cc].path)) && Object.keys(data.C).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */ && ccs.filter(cc => data.C[cc].path === 'yes' && !(data.C[cc].engine && data.C[cc].engine !== 354)).join() === 'kr' /* 367: у Японии путь есть, но свой движок (engine:367) */, '0. idol354Country — все 25 стран, путь движка 354 только у Кореи (jp — вторая пачка, idol367.js; остальное позже или нет)');
    check(BASE || Object.keys(data.T.sc).length === 45 && Object.entries(data.T.sc).every(([k, v]) => v.t && v.x && v.b.length >= 3 && (k === 'au04' || v.r.length >= 1 && v.th.length === 2)), '0. 45 сцен: заголовок, текст, кнопки, записи и две мысли (au-04 — без них: исход пишет au-05)');
    const bodyTxt = BASE ? '' : JSON.stringify(data.T);
    check(BASE || !/\d+\s*(кг|килограм)|вес[ау]?\b|взвеш/.test(bodyTxt), '0. в текстах нет веса, килограммов и взвешиваний');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без idol354*.js' : 'код: idol354*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Под webdriver без флага — выключено ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { on: false });
      const r = await ev(pg, () => {
        __kid(13); C354.scout.p = 1;
        for (let i = 0; i < 6; i++) __month();
        return { idol: !!s.idol, on: on354(), inc: typeof inc354 === 'function' ? inc354(s.clock.ticks + 1) : null };
      });
      check(!r.error && r.on === false && r.idol === false && r.inc === 0, '1. без window.__idol354On: визитки нет, s.idol не заводится, доход 0', r);
      check(errors.length === 0, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. Путь прослушивания ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3541 });
      const r = await ev(pg, () => {
        const out = { runs: [] };
        __kid(13); C354.scout.p = 1;
        __month(true);
        out.scout = !!s.idol && s.idol.stage === 'audition' && s.pending.some(q => q.kind === 'au01');
        out.a01 = __open();
        out.take = __pick(/^Взять визитку/);
        out.rec01 = !!__log(/^Визитка · /);
        __month(true);
        const w2 = __open(); out.a02 = w2 && { t: w2.t, o: w2.o.map(o => o.label) };
        // Число на кнопке = исход: подпись «согласятся N%» и бросок h2752 того же ключа.
        const z = s.idol, ps = parents354(), p = allow354(z, ps[0], ps[1]), roll = h354(z.sk + '|au02|0');
        out.p02 = [pct354(p), roll];
        out.lab02 = w2 && w2.o[0].label;
        __pick(/^Просить разрешения/);
        out.ok02 = !!__log(/^Разрешили · /) === (roll < r2_354(p));
        // Пропуск неразрешённого пути: разрешение — в тест прямо.
        if (s.idol.stage !== 'audition' || !s.idol.next) { s.idol.stage = 'audition'; next354(s.idol, 'au03', s.clock.ticks + 1); s.idol.wait = null; }
        __month(true); __open(); __pick(/^Заниматься по три часа/);
        out.prep = s.idol.au.prep;
        __month(true);
        const w4 = __open(); out.lab04 = w4 && w4.o.map(o => o.label);
        const z4 = s.idol, n = z4.au.n + 1, pp = au04p354(z4, 0), u = h354(z4.sk + '|au04|' + n + '|0');
        __pick(/^Танец, потом вокал/);
        out.ok04 = (s.idol.au.res === 'pass') === (u < pp) && (w4.o[0].label.includes(pct354(pp) + '%'));
        // Дальше — по ветке «прошли» (принудительно, если нет): второй этап и контракт.
        if (s.idol.au.res !== 'pass') s.idol.au.res = 'pass';
        __month(true); const w5 = __open(); out.lab05 = w5 && w5.o.map(o => o.label); __pick(/^Согласиться на второй этап/);
        out.rec05 = !!__log(/^Приняты на второй этап · /);
        __month(true); const w6 = __open();
        const p6 = au06p354(s.idol, 1), u6 = h354(s.idol.sk + '|au06|1');
        __pick(/^Сказать то, что хотят слышать/);
        out.ok06 = !!__log(/^Приняты трейни · /) === (u6 < p6) && w6.o[1].label.includes(pct354(p6) + '%');
        if (!__log(/^Приняты трейни · /)) { s.idol.stage = 'audition'; next354(s.idol, 'tr01', s.clock.ticks + 1); }
        __month(true); const w7 = __open(); out.lab07 = w7 && w7.o.map(o => o.label); __pick(/^Подписать/);
        out.stage = s.idol.stage; out.rec07 = !!__log(/^Контракт трейни · /);
        out.room = !!s.people.find(p => p.id === s.idol.room);
        out.week = (() => { const w = week276(); return (w.lines || []).find(l => l.key === 'idol354'); })();
        out.sched = schedule23().idol354;
        out.forks = (s.forks306?.list || []).filter(x => x.kind === 'idol354').length;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.scout && r.a01 && r.take && r.rec01, '2. визитка: подросток 13 лет с музыкой в Корее, окно au-01, «Взять визитку» — запись', r);
      check(!r.error && r.a02 && /Что скажут дома/.test(r.a02.t) && r.lab02.includes(r.p02[0] + '%') && r.ok02, '2. «Что скажут дома»: «согласятся N%» на кнопке = исход', r);
      check(!r.error && r.prep === 1 && r.ok04 && r.lab04?.length === 4, '2. подготовка; отбор — «пройти N%» на каждой кнопке, исход = бросок', r);
      check(!r.error && r.rec05 && r.ok06, '2. результат — «Приняты на второй этап», второй этап — «примут N%» = исход', r);
      check(!r.error && r.stage === 'trainee' && r.rec07 && r.room && r.week && r.week.hours === 22 && r.sched === 22, '2. контракт трейни: стадия, запись, сосед по комнате, неделя 276 «Зал · …» 22 ч', r);
      check(!r.error && r.forks >= 2 && r.bad.length === 0, '2. развилки 306 записаны, NaN нет', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Трейни: шаг = стенд, доля дебюта ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3543 });
      const r = await ev(pg, () => {
        const out = {};
        // Доля дебюта на стенде (те же trStep354, ответы по умолчанию).
        let deb = 0, n = 4000, ages = [];
        for (let i = 0; i < n; i++) { const x = sim354('k' + i); if (x.deb) { deb++; ages.push(x.age); } }
        ages.sort((a, b) => a - b);
        out.share = deb / n; out.medAge = ages[ages.length >> 1];
        // Настоящий месяц = стенд: трейни 13 лет, 30 месяцев; на копии — те же шаги с тем же возрастом и усталостью.
        __kid(13);
        const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = 'step|1';
        startTrainee354(z, t, false);
        const copy = JSON.parse(JSON.stringify(z)), ranks = [], ranks2 = [];
        let lus = 0, ok = true;
        for (let m = 0; m < 30 && s.idol.stage === 'trainee'; m++) {
          const T = s.clock.ticks + 1, age = s.age, fat = s.clock.fatigue;
          __month();
          if (s.idol.stage !== 'trainee') break;
          trStep354(copy, T, { age, fat });
          ranks.push(s.idol.rank); ranks2.push(copy.rank);
          if (copy.tr.lu !== s.idol.tr.lu) ok = false;
        }
        out.same = ok && JSON.stringify(ranks) === JSON.stringify(ranks2); out.ranks = ranks.slice(0, 6); out.ranks2 = ranks2.slice(0, 6);
        out.debt = s.idol.debt > 0; out.stage = s.idol.stage;
        out.place = place354(s.idol) >= 1 && place354(s.idol) <= s.idol.Z;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.share >= .095 && r.share <= .15, '3. доля дебюта среди подписавших — около 12% (стенд 4000 карьер): ' + (r.share * 100).toFixed(1) + '%, медианный возраст дебюта ' + r.medAge, r);
      check(!r.error && r.same, '3. месяц трейни = шаг стенда (ранг и отборы те же)', r);
      check(!r.error && r.debt && r.place && r.bad.length === 0, '3. долг за обучение копит агентство, место в списке в пределах, NaN нет', r);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Дебют ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3544 });
      const r = await ev(pg, () => {
        const out = {};
        __kid(16);
        const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = 'deb|1';
        startTrainee354(z, t, false);
        // Отбор: месяц решает чистым шагом; при «sel» — группа из четырёх людей мира. Первое место в списке и отбор каждый
        // месяц — пока не возьмут (продление — не в этот раз).
        let guard = 0; while (z.stage === 'trainee' && guard++ < 60) { z.rank = 100; z.tau = 1; z.tr.ren = s.clock.ticks + 30; z.tr.lu = s.clock.ticks + 1; __month(true); if (z.stage === 'trainee') s.pending = []; }
        out.tries = guard;
        out.stage = z.stage; out.members = members354(z).length; out.rec = !!__log(/^Дебют · «/);
        out.db01 = s.pending.some(q => q.kind === 'db01') || z.tried?.db01 != null; // обычное окно: шлюз может не пропустить
        s.pending = [];
        // Дебютная сцена: «блеск N%» на кнопке = исход.
        z.deb.at = s.clock.ticks + 1; __month(true);
        const w = __open(); out.labs = w && w.o.map(o => o.label);
        const u = h354(z.sk + '|db03|0'), sh = C354.deb.btn[0][0];
        __pick(/^Выложиться/);
        out.res = z.g.res; out.expect = u < sh ? 0 : u > 1 - C354.deb.btn[0][1] ? 2 : 1;
        out.artist = z.stage === 'artist' && z.contract.kind === 'artist' && z.contract.until === z.contract.from + 84;
        out.rec2 = !!__log(/^Дебют состоялся · /);
        __month(true); const w2 = __open(); out.ct01 = w2 && w2.o.map(o => o.label); __pick(/^Подписать/);
        out.rec3 = !!__log(/^Контракт артиста · /);
        return out;
      });
      check(!r.error && r.stage === 'debut' && r.members === 4 && r.rec && r.db01, '4. отбор в группу: запись «Дебют · «…»», четыре участника — люди мира, окно db-01', r);
      check(!r.error && r.res === r.expect && r.labs?.[0]?.includes('%'), '4. дебютная сцена: «блеск N%» на кнопке = исход', r);
      check(!r.error && r.artist && r.rec2 && r.ct01?.length === 4 && r.rec3, '4. артист: контракт на 7 лет, записи о дебюте и контракте', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Прогноз = факт ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3545, gender: 'f' });
      const r = await ev(pg, () => {
        const out = { rows: [] };
        __adult(20); s.thought277 = s.thought277; try { thought277.auto.base = 0; } catch (e) {}
        const z = __artist({ p0: .8, debt: c().cost * .4 });
        // Строки на ближайший месяц и monthlyBudget = то, что придёт.
        const L = at27514(1, lines27514), inc = L.inc.find(l => l.id === 'idol354')?.v || 0, pay = L.out.find(l => l.id === 'idol354d')?.v || 0;
        const mb = monthlyBudget().idol354;
        const fc = forecast27514(6).map(row => { const l = row.L || row.lines || null; return row; });
        const pred = []; for (let k = 1; k <= 8; k++) pred.push([at27514(k, () => inc354(s.clock.ticks, z)), at27514(k, () => pay354(s.clock.ticks, z))]);
        const debt0 = z.debt;
        const got = [];
        for (let k = 1; k <= 8; k++) {
          const c0 = s.cash, d0 = z.debt, e0 = z.earn || 0;
          __month();
          got.push([Math.round(((z.earn || 0) - e0) * 100) / 100, Math.round((d0 - z.debt) * 100) / 100]);
        }
        out.inc = inc; out.pay = pay; out.mb = mb; out.pred = pred; out.got = got;
        out.same = pred.every((p, i) => Math.abs(p[0] - got[i][0]) < .02 && Math.abs(p[1] - got[i][1]) < .02);
        out.first = Math.abs(inc - got[0][0]) < .02 && Math.abs(pay - got[0][1]) < .02 && Math.abs(mb - (got[0][0] - got[0][1])) < .05;
        out.closed = z.debt === 0 && !!__log(/^Долг закрыт · /);
        out.debt0 = debt0;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.inc > 0 && r.pay > 0 && r.first, '5. строки «Гонорары» и «Долг агентству» и monthlyBudget на ближайший месяц = зачисление', r);
      check(!r.error && r.same, '5. прогноз на 8 месяцев вперёд (доход и платёж по долгу) = то, что пришло', r);
      check(!r.error && r.closed && r.bad.length === 0, '5. долг гасится из дохода и закрывается записью, NaN нет', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Служба 333 ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3546, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(20);
        const z = __artist({ p0: .9, debt: c().cost * 3 });
        if (!s.citizenships?.includes('kr')) s.citizenships = [...(s.citizenships || []), 'kr'];
        // Повестка: окно 333 открывается как ct-06.
        s.news333 ??= { v: 333 }; s.news333.v = 333; s.news333.young = 1;
        const T = s.clock.ticks;
        s.news333.dr = { n: 1, plan: { k: 1, t0: T + 3, m: 18, cc: 'kr', pay: .6, part: 0, buy: 0, ask: T, until: T + 2 } };
        const w = __cap(() => openWin333({ type: 'draft333', k: 1 }));
        out.title = w && w.t; out.labs = w && w.o.map(o => o.label + (o.disabled ? ' [x]' : ''));
        out.deferOn = w && !w.o[1].disabled;
        // Группа «не взлетела» — отсрочки нет.
        const keep = z.g.p0; z.g.p0 = .2;
        const w2 = __cap(() => openWin333({ type: 'draft333', k: 1 })); out.deferOff = w2 && w2.o[1].disabled && /группа/.test(w2.o[1].why);
        z.g.p0 = keep; if ($('#modal').open) closeModal();
        // Служить в срок: служба с t0, пауза, срок контракта заморожен, долг не растёт и не гасится.
        const ww = __cap(() => openWin333({ type: 'draft333', k: 1 })); ww.o[0].fn();
        out.rec = !!__log(/^Повестка · «/);
        const until0 = z.contract.until, debt0 = z.debt;
        // Служба идёт (как dr.serve в 333).
        s.news333.dr.serve = { ...s.news333.dr.plan, t0: s.clock.ticks + 1 }; s.news333.dr.plan = null;
        const pred = at27514(1, () => inc354(s.clock.ticks, z));
        for (let i = 0; i < 4; i++) __month();
        out.pred = pred; out.until = z.contract.until - until0; out.debt = z.debt === debt0; out.pause = z.pause?.why;
        out.pauseRec = !!__log(/^Пауза по службе · «/);
        out.inc = inc354(s.clock.ticks + 1, z);
        // Служба закончилась — через 1–3 месяца окно «Возвращение в группу».
        s.news333.dr.serve = null; s.news333.dr.done = { how: 'served', t: s.clock.ticks };
        for (let i = 0; i < 4 && !s.pending.some(q => q.kind === 'ct07'); i++) __month(true);
        out.ct07 = s.pending.some(q => q.kind === 'ct07');
        return out;
      });
      check(!r.error && r.title === 'Повестка' && r.labs?.length === 4 && r.deferOn && r.deferOff, '6. окно «Повестка» 333 у артиста — ct-06; отсрочка только пока группа выступает', r);
      check(!r.error && r.rec && r.pred === 0 && r.until === 4 && r.debt && r.pause === 'service' && r.pauseRec && r.inc === 0, '6. служба: пауза группы, запись, срок контракта сдвинулся на 4 мес. службы, долг стоит, дохода нет', r);
      check(!r.error && r.ct07, '6. после службы — окно «Возвращение в группу»', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. До 14/16 — без романтики ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3547 });
      const r = await ev(pg, () => {
        const out = { kinds: new Set() };
        __kid(12);
        const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = 'kid|1';
        startTrainee354(z, t, false);
        for (let m = 0; m < 24 && z.stage === 'trainee'; m++) { __month(true); for (const q of s.pending) out.kinds.add(q.kind); s.pending = []; }
        // Артист 14 лет с партнёром: скандал с фото и «запрет» не приходят до 16.
        __kid(14); const z2 = __artist({ p0: 1 }); C354.sc.rate = 12; C354.artist.ct03 = 1;
        const P = __person('Партнер', 70, 14, 'm');
        for (let m = 0; m < 12; m++) { __month(true); for (const q of s.pending) out.kinds.add(q.kind); s.pending = []; }
        out.kinds = [...out.kinds];
        out.romance = out.kinds.filter(k => k === 'sc01' || k === 'ct03');
        return out;
      });
      check(!r.error && r.romance.length === 0 && r.kinds.length > 0, '7. трейни 12 лет и артист 14 лет — ни фото с партнёром, ни «запрета» (с 16)', r);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 8. Отрисовка не пишет, месяц не тратит Math.random, продолжение ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3548 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(19); const z = __artist({ p0: .7 });
        render(); const A = SNAP(); render(); idolMenu354(); if ($('#modal').open) closeModal(); try { lines27514(); monthlyBudget(); forecast27514(6); week276(); } catch (e) { out.err = String(e); }
        out.diff = __diff(A, SNAP());
        const stop = __rand(); try { month354(); } catch (e) { out.err2 = String(e); } out.rand = stop();
        // Продолжение 274: s.idol у новой жизни снимается; наследник-трейни получает своё.
        const F = { idol: { v: 354 } }, O = { idol: { v: 354 } };
        try { carry354(F, O, { id: 'x', idol354: { st: 'done', a: 'Нури Ent.', t0: 10, endT: 40, deb: 0 } }, 'p'); } catch (e) { out.tl = String(e).slice(0, 200); }
        out.carry = F.idol && F.idol.stage === 'carry';
        const F2 = { idol: { v: 354 } }; try { carry354(F2, O, { id: 'y' }); } catch (e) {}
        out.gone = !('idol' in F2) || F2.idol == null;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.diff?.length === 0, '8. отрисовка, карточка, строки, прогноз и неделя ничего не пишут', r);
      check(!r.error && r.rand === 0, '8. месяц 354 не тратит Math.random игры', r);
      check(!r.error && r.carry && r.gone && r.bad.length === 0, '8. продолжение 274: s.idol снимается, бывший трейни-наследник — своё состояние', r);
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. Сторона родителя и «бывший трейни» ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3549 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40);
        const k = __person('Ребенок', 60, 13, 'f'); try { familySchoolState(); childState55(k); } catch (e) {}
        k.child55 ??= {}; k.child55.interests = ['kidsArt23', 'kidsBook23', 'kidsSport23', 'kidsBoard23'];
        C354.pa.p = 1;
        __month(true);
        out.pa01 = s.pending.some(q => q.kind === 'pa01' && q.n === k.id);
        __open(); __pick(/^Разрешить(?!,)/);
        out.pa02 = s.pending.some(q => q.kind === 'pa02');
        __open(); __pick(/^Подписать(?! с)/);
        out.track = k.idol354?.st === 'trainee' && k.idol354.end > s.clock.ticks;
        out.rec = !!__log(/^Подпись · /);
        k.idol354.end = s.clock.ticks + 1; k.idol354.called = 1;
        __month(true);
        out.done = k.idol354.st === 'done' && !!__log(k.idol354.deb ? /^Дебют · / : /^Снова дома · /);
        // Бывший трейни: сцена ex приходит взрослому.
        s.idol = { v: 354, stage: 'ex', cc: 'kr', sk: 'ex|1', agency: 'Нури Ent.', seen: {}, trM: 30, end: { why: 'age', t: s.clock.ticks - 30, age: 19, stage: 'trainee' } };
        C354.ex.p = 1; s.job = generateJob();
        let got = null; for (let i = 0; i < 6 && !got; i++) { s.pending = []; delete s.idol.exLast; __month(true); got = s.pending.find(q => /^ex0/.test(q.kind)); }
        out.ex = got?.kind; out.dbg = { freq: freq354(), pend: s.pending.map(q => q.type + ':' + q.kind), exLast: s.idol.exLast, w: waiting354() };
        if (got) { const w = __open(); out.exLab = w && w.o.length; }
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.pa01 && r.pa02 && r.track && r.rec, '9. ребёнок героя просится в агентство: pa-01 → pa-02 → путь ребёнка', r);
      check(!r.error && r.done, '9. путь ребёнка кончается записью (дебют или дома)', r);
      check(!r.error && r.ex && r.exLab >= 3 && r.bad.length === 0, '9. «бывший трейни»: сцена ex взрослому', r);
      check(errors.length === 0, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 10. Длинный прогон: окна отвечаются по очереди, ошибок и NaN нет ----------
    if (want(10)) {
      for (const seed of [35410, 35411, 35412, 35413, 35414]) {
        const { pg, ctx, errors } = await page(browser, { seed, gender: seed % 2 ? 'm' : 'f' });
        const r = await ev(pg, (seed) => {
          __kid(12); C354.scout.p = 1; C354.ex.p = .3;
          if (seed % 3 === 1) { s.idol = newZ354(s.clock.ticks); s.idol.sk = 'long|' + seed; startTrainee354(s.idol, s.clock.ticks, false); }
          if (seed % 3 === 2) { __kid(16); __artist({ sk: 'long|' + seed, p0: .7 }); C354.sc.rate = 1; }
          const stages = new Set(), kinds = new Set(); let n = 0;
          for (let m = 0; m < 150 && !s.dead; m++) {
            __month(true);
            for (let g = 0; g < 4; g++) {
              const i = s.pending.findIndex(q => /^idolx?354$/.test(q.type)); if (i < 0) break;
              kinds.add(s.pending[i].kind);
              const w = __open(); if (!w) { s.pending = s.pending.filter(q => !/^idolx?354$/.test(q.type)); break; }
              const ok = w.o.filter(o => !o.disabled), o = ok[(seed + m + g) % ok.length];
              if (o) { o.fn(); n++; } if ($('#modal').open) closeModal();
            }
            s.pending = s.pending.filter(q => /^idolx?354$/.test(q.type));
            if (s.idol) stages.add(s.idol.stage);
          }
          return { stages: [...stages], kinds: [...kinds].sort(), n, bad: __bad(), err: window.__err354 || null, age: s.age, z: s.idol && { stage: s.idol.stage, debt: s.idol.debt, end: s.idol.end } };
        }, seed);
        check(!r.error && !r.err && r.bad.length === 0 && r.n > 0, '10. длинный прогон (зерно ' + seed + '): этапы ' + (r.stages || []).join(', ') + '; сцен ' + (r.kinds || []).length + ', ответов ' + r.n + '; ошибок и NaN нет', r);
        check(errors.length === 0, '10. без ошибок страницы (зерно ' + seed + ')', errors);
        await ctx.close();
      }
    }

    // ---------- 11. По проверке: соцпомощь, мысли, проба 351, повестка, память месяца, даты и род ----------
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { seed: 35411, gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(22); const z = __artist({ p0: .8, debt: c().cost * 3 }); s.cash = 10;
        out.ben = at27514(1, () => ben283().own); out.owner = at27514(1, () => owner283());
        // Мысли: только показанные сцены, люди подставлены.
        z.seen = { tr01: 1, tr07: 1, ct05: null }; z.lastSc = null; const th = new Set();
        for (let d = 0; d < 60; d++) { s.clock.ticks++; for (const c of thoughtCands354()) th.add(c.make().text); }
        out.th = [...th]; out.thBad = out.th.filter(x => /\{|\s\s|<|\[/.test(x));
        // Проба 351: варианты с броском помечены.
        s.idol.au = { n: 0, pf: 0 }; s.idol.stage = 'audition';
        const v = W354.au04({}, s.idol) || { opts: [] }; out.noTry = v.opts.filter(o => /%/.test(o.label)).every(o => o.noTry351) && v.opts.some(o => o.noTry351);
        out.dec = !/noTry351/.test(String(hints351)) ? 'no' : 'ok';
        // Даты и род.
        s.idol.stage = 'artist'; out.date = date354(s.clock.ticks + 9); out.ex = (s.idol.stage = 'ex', idolRows354(s.idol)[0].value);
        // Память месяца: копия прошлого месяца — тот же тик, месяц 354 идёт.
        s.idol.stage = 'trainee'; startTrainee354(s.idol, s.clock.ticks, false); const m0 = s.idol.trM;
        const snap = JSON.stringify(s); __month(); const m1 = s.idol.trM; s = JSON.parse(snap); __month(); out.mem = [m0, m1, s.idol.trM];
        return out;
      });
      check(!r.error && r.ben === 0 && r.owner === true, '11. взрослый артист с доходом — без пособия и соцпомощи 283 (owner283, тот же тик, что прогноз)', r);
      check(!r.error && r.th.length > 0 && r.thBad.length === 0, '11. мысли — только показанных сцен, люди подставлены', r);
      check(!r.error && r.noTry && r.dec === 'ok', '11. варианты с броском — noTry351 (проба 351 их не проигрывает)', r);
      check(!r.error && /^[а-я]+ \d{4}$/.test(r.date) && /ая|ий/.test(r.ex) && r.mem[2] === r.mem[1], '11. даты — «месяца года», «[Бывший|Бывшая] трейни», копия прошлого месяца — месяц 354 идёт', r);
      check(errors.length === 0, '11. без ошибок страницы', errors);
      await ctx.close();
    }
    if (want(12)) {
      const { pg, ctx, errors } = await page(browser, { seed: 35412, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(20); const z = __artist({ p0: .9, debt: c().cost * 3 });
        if (!s.citizenships?.includes('kr')) s.citizenships = [...(s.citizenships || []), 'kr'];
        s.news333 ??= { v: 333 }; s.news333.v = 333; s.news333.young = 1;
        const T = s.clock.ticks; s.news333.dr = { n: 1, plan: { k: 1, t0: T + 3, m: 18, cc: 'kr', pay: .6, part: 0, buy: 0, ask: T, until: T + 2 } };
        const n0 = s.log.length;
        const w = __cap(() => openWin333({ type: 'draft333', k: 1 })); w.o[2].fn();
        out.logs = s.log.slice(0, s.log.length - n0).map(e => e.title + ' | ' + e.text);
        out.t0 = s.news333.dr.plan.t0 - T; out.D = ymLabel333(tickYM333(s.news333.dr.plan.t0), 'in');
        // Вторая повестка: отсрочка уже была.
        z.defer = { used: 1, until: 0 }; s.news333.dr.plan = { k: 2, t0: T + 3, m: 18, cc: 'kr', pay: .6, part: 0, buy: 0, ask: T, until: T + 2 };
        const w2 = __cap(() => openWin333({ type: 'draft333', k: 2 })); out.why = w2.o[1].why;
        return out;
      });
      check(!r.error && r.logs.length === 1 && /^Повестка · «/.test(r.logs[0]) && r.logs[0].includes(r.D) && r.t0 === 7, '12. «Сначала альбом»: служба на 4 мес. позже, одна запись «Повестка · «…»» с верной датой', r);
      check(!r.error && /уже была/.test(r.why), '12. вторая повестка — «Отсрочка уже была»', r);
      check(errors.length === 0, '12. без ошибок страницы', errors);
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
