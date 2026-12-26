// Проверки сборки 448 «Айдол в новых странах» (idol448-data.js, idol448.js на движке 354).
//   node tools/verify448_idol.js            — с индексом цен 294
//   INF=off node tools/verify448_idol.js    — без индекса
//   BASE=1 — index.html без idol448*.js: проверки нового поведения падают (так было до 448).
//   ONLY=0,2,… — разделы; DOCS=1 — пересобрать копию текстов docs/plans/idol/texts-448.md и выйти.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit, order_check), без Math.random и lookbehind, данные стран.
//  1. Под webdriver без window.__idol448On: s побайтово как без файлов 448 (Китай, США, Корея, Япония).
//  2. Страны агентств (Китай): визитка своей страны, люди и менеджер — из страны пути, своя сцена трейни, родитель.
//  3. Шоу-путь: кастинг, «Что скажут дома», прослушивание — число на кнопке = исход; лагерь; эфир = шаг стенда sim448;
//     доли стенда (финал, победа, контракт).
//  4. Финал — «победа N%» = исход; контракт с лейблом; без долга; прогноз = факт 8 месяцев; неделя.
//  5. Отрисовка и карточка не пишут, месяц не тратит Math.random; продолжение 274; финал 309; известность 443.
//  6. Сторона родителя: pa0w1 → эфир → итог записью; бывший участник — сцены wex.
//  7. Длинный прогон: США и Китай, окна отвечаются по очереди, ошибок и NaN нет.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
if (process.env.DOCS === '1') {
  const T = eval(D('idol448-data.js').replace(/^'use strict';/, '') + ';idol448T');
  const cls = { must: 'обязательное', answer: 'ответ', important: 'важное', ordinary: 'обычное', sketch: 'зарисовка' };
  const out = ['# 448 «Айдол в новых странах» — тексты', '', 'Копия для владелицы. Источник — idol448-data.js (собирает `DOCS=1 node tools/verify448_idol.js`). Разметка: [м|ж] — герой, <м|ж> — человек окна, {R}/{r} — роль родителя, {N} — имя, {K} — название шоу, {A} — агентство или лейбл, {B} — группа, {V} — вариант.', ''];
  out.push('## Визитка в странах агентств (кнопки — как у Кореи, au-01)', '');
  for (const [k, v] of Object.entries(T.agency)) out.push('### ' + k + ' — ' + v.say, '', v.au01, '');
  for (const [k, v] of Object.entries(T.sc)) {
    out.push('## ' + k + ' · «' + v.t + '»', '', v.x, '');
    if (v.xCall) out.push('Если позвали продюсеры: ' + v.xCall, '');
    if (v.V) out.push('Варианты {V}: ' + v.V.map(x => '«' + x + '»').join(' · '), '');
    out.push('Кнопки:', ...v.b.map(b => '- ' + b[0] + (b[1] ? ' — ' + b[1] : '')), '');
    out.push('Записи:', ...v.r.map(r => '- [' + cls[r[0]] + '] ' + r[1] + ' — ' + r[2]), '');
    out.push('Мысли: ' + v.th.map(x => '«' + x + '»').join(' · '), '');
  }
  out.push('## Записи месяца', '');
  for (const [k, v] of Object.entries(T.add)) out.push('- ' + k + ': [' + cls[v[0]] + '] ' + v[1] + ' — ' + v[2]);
  fs.mkdirSync(path.join(ROOT, 'docs/plans/idol'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/idol/texts-448.md'), out.join('\n') + '\n');
  console.log('docs/plans/idol/texts-448.md');
  process.exit(0);
}
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO448 = INDEX0.replace(/<script src="idol448(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO448 : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'us', seed = 448, gender = 'f', on = true, on354 = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([a, b]) => { if (a) { window.__idol354On = 1; window.__idol367On = 1; } if (b) window.__idol448On = 1; }, [on354, on]);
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


const HELP = () => {
  window.__wartist = (o = {}) => {
    const t = s.clock.ticks; s.idol = newShow448(t); const z = s.idol; z.sk = o.sk || 'wtest|' + t;
    z.au = { n: 0 }; startShow448(z, t, 1); z.sh.res = o.res || 'win'; z.sh.deal = 1;
    if (o.band != null) C448.show.band = o.band ? 1 : 0;
    sign448(z, o.how || 0); if (o.p0 != null) z.g.p0 = o.p0;
    z.next = null; z.wait = null; s.pending = []; return z;
  };
};

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const i354 = order.indexOf('idol354.js'), d = order.indexOf('idol448-data.js'), j = order.indexOf('idol448.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > order.indexOf('views445.js') && d > order.indexOf('idol367.js') && i354 > 0 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. idol448-data.js и idol448.js — после idol367.js и views445.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['idol448.js', 'idol448-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по порядку');
    check(BASE || /life-offline-317\.(30[89]|3[1-9]\d|[4-9]\d\d)/.test(D('offline-worker.js')) && (+((D('launch414-data.js').match(/name:'(\d+)'/)||[])[1])||0) >= 448, '0. кэш 317.308 и build414 448 и новее');
    const ta = D('tools/text_audit.py');
    check(BASE || ['LIVE_DATA', 'MARKUP_FILES', 'ROLE_FILES'].every(n => new RegExp(n + " = \\{[^}]*'idol448-data\\.js'").test(ta)), '0. idol448-data.js — в LIVE_DATA, MARKUP_FILES и ROLE_FILES text_audit');
    check(BASE || /idol448:\s*448/.test(D('tools/order_check.js')), '0. order_check: LATE.idol448');
    const src = BASE ? '' : D('idol448.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('idol448-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
    check(BASE || /idol448/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-448.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/idol/texts-448.md')), '0. CLAUDE.md, CHANGES-448.txt, docs/plans/idol/texts-448.md');
    const C = BASE ? {} : eval(D('idol448-data.js').replace(/^'use strict';/, '') + ';idol448Country');
    check(BASE || ['cn', 'th', 'id', 'ph'].every(c => C[c].kind === 'agency' && C[c].engine === 448 && C[c].agencies.length >= 3) && ['us', 'uk', 'ca', 'au'].every(c => C[c].kind === 'show' && C[c].shows.length >= 3 && C[c].agencies.length >= 2), '0. страны: четыре агентских, четыре шоу');
    const C0 = eval(D('idol354-data.js').replace(/^'use strict';/, '') + ';idol354Country');
    check(['cn', 'th', 'id', 'ph', 'us', 'uk', 'ca', 'au'].every(c => C0[c].path === 'later'), '0. idol354-data.js не тронут: без файлов 448 страны — «позже»');
    const T = BASE ? null : eval(D('idol448-data.js').replace(/^'use strict';/, '') + ';idol448T');
    check(BASE || Object.values(T.sc).every(v => v.t && v.x && v.b.length >= 3 && v.r.length >= 1 && v.th.length === 2) && Object.keys(T.agency).length === 4, '0. сцены: заголовок, текст, кнопки, записи, две мысли; визитки четырёх стран');
    check(BASE || !/\d+\s*(кг|килограм)|вес[ау]?\b|взвеш/.test(JSON.stringify(T)), '0. в текстах нет веса');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без idol448*.js' : 'код: idol448*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — побайтово как без файлов ----------
    if (want(1)) {
      const run = async (index, country, seed, age) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, country, seed });
        const r = await ev(pg, (age) => { __kid(age); C354.scout.p = 1; if (typeof C448 !== 'undefined') { C448.scout.p = 1; C448.pa.p = 1; } if (typeof C367 !== 'undefined') C367.scout.p = 1; for (let i = 0; i < 8; i++) __month(); return { snap: SNAP(), idol: !!s.idol, on: typeof on448 === 'function' ? on448() : null }; }, age);
        await ctx.close(); return { r, errors };
      };
      for (const [cc, age] of [['cn', 13], ['us', 15], ['kr', 13], ['jp', 13]]) {
        const a = await run(INDEX0, cc, 4481, age), b = await run(NO448, cc, 4481, age);
        const same = !a.r.error && a.r.snap === b.r.snap;
        check(same && a.r.on !== true && (!['cn', 'us'].includes(cc) || a.r.idol === false), '1. ' + cc + ': без window.__idol448On — s побайтово как без файлов 448' + (['cn', 'us'].includes(cc) ? ', пути нет' : ''), { e: a.r.error, idol: a.r.idol, on: a.r.on });
        check(a.errors.length === 0 && b.errors.length === 0, '1. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors));
      }
    }

    // ---------- 2. Страны агентств ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'cn', seed: 4482 });
      const r = await ev(pg, () => {
        const out = {};
        __kid(13); s.idol = null; C354.scout.p = 1; __month(true);
        out.au01 = s.pending.find(q => q.kind === 'au01') && s.idol?.cc === 'cn';
        out.ag = idol448Country.cn.agencies.includes(s.idol?.agency);
        const q1 = s.pending.find(q => q.kind === 'au01'); out.x = q1 && view354(q1, s.idol)?.text; const w = __open(); out.labs = w && w.o.map(o => o.label);
        // Сразу трейни: люди — из Китая.
        const t = s.clock.ticks; s.pending = []; s.idol.stage = 'audition'; startTrainee354(s.idol, t, false); s.idol.wait = null; s.idol.next = null;
        const z = s.idol, rp = person354(z.room);
        out.room = rp && rp.country; out.mgr = z.mgr?.name;
        out.cnName = (() => { try { return !!name('cn', 'f'); } catch (e) { return false; } })();
        // Своя сцена трейни — после полугода, раз за контракт.
        C448.agency.p = 1; z.tr.sign = s.clock.ticks - 7; z.tr.lu = s.clock.ticks + 40; z.tr.ren = s.clock.ticks + 40;
        let got = null; for (let i = 0; i < 4 && !got; i++) { __month(true); got = s.pending.find(q => q.kind === 'xcn01'); if (!got) s.pending = []; }
        out.x1 = !!got;
        const r0 = z.rank, w2 = __open(); out.t2 = w2 && w2.t; __pick(/^Выложиться/); out.rank = z.rank - r0; out.rec2 = !!__log(/^Шоу на выживание · /);
        s.pending = []; for (let i = 0; i < 4; i++) __month(true); out.again = s.pending.some(q => q.kind === 'xcn01');
        out.stage2 = z.stage; out.debt = z.debt > 0; out.week = (week276().lines || []).find(l => l.key === 'idol354')?.hours;
        // Родитель: агентство страны.
        __adult(40); const k = __person('Ребенок', 60, 13, 'm'); try { familySchoolState(); childState55(k); } catch (e) {}
        k.child55 ??= {}; k.child55.interests = ['kidsArt23', 'kidsSport23']; C354.pa.p = 1; s.idol = null;
        __month(true); out.pa = s.pending.some(q => q.kind === 'pa01') && idol448Country.cn.agencies.includes(k.idol354?.a) && k.idol354?.cc === 'cn';
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.au01 && r.ag && /чаем с молоком/.test(r.x || '') && r.labs?.[0] === 'Взять визитку', '2. Китай: визитка своей страны, агентство из списка Китая, кнопки как у Кореи', r);
      check(!r.error && r.room === 'cn' && r.cnName && r.mgr, '2. сосед по комнате и менеджер — из Китая', r);
      check(!r.error && r.x1 && r.t2 === 'Шоу на выживание' && Math.abs(r.rank - 6) < .01 && r.rec2 && !r.again, '2. своя сцена трейни: шоу на выживание — раз за контракт, место растёт', r);
      check(!r.error && r.debt && r.week === 22, '2. остальное — по правилам Кореи: долг за зал, 22 ч в неделю', r);
      check(!r.error && r.pa, '2. сторона родителя: агентство из списка Китая', r);
      check(!r.error && r.bad.length === 0, '2. NaN нет', r.bad);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Шоу-путь: вход, лагерь, эфиры = стенд ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4483 });
      const r = await ev(pg, () => {
        const out = {};
        __kid(15); s.idol = null; C448.scout.p = 1; __month(true);
        out.wau01 = !!s.pending.find(q => q.kind === 'wau01') && idol448Country.us.shows.includes(s.idol?.show) && s.idol.stage === 'audition';
        const w1 = __open(); out.t1 = w1 && w1.t; __pick(/^Подать заявку/);
        out.rec1 = !!__log(/^Заявка на шоу · «/) && s.idol.next?.k === 'wau02';
        __month(true);
        const w2 = __open(); out.w2 = w2 && w2.o.map(o => o.label);
        const z = s.idol, ps = parents354(), p = allow354(z, ps[0], ps[1]), roll = h354(z.sk + '|wau02|0');
        __pick(/^Попросить разрешения/);
        out.ok2 = !!__log(/^Разрешили · «/) === (roll < r2_354(p)) && w2.o[0].label.includes(pct354(p) + '%');
        if (z.stage !== 'audition' || !z.next) { z.stage = 'audition'; next354(z, 'wau03', s.clock.ticks + 1); z.wait = null; }
        __month(true);
        const w3 = __open(); out.w3 = w3 && w3.o.map(o => o.label);
        const pp = au03p448(z, 1), u = h354(z.sk + '|wau03|' + (z.au.n + 1) + '|1');
        __pick(/^Спеть известный/);
        out.ok3 = (z.stage === 'show') === (u < pp) && w3.o[1].label.includes(pct354(pp) + '%');
        if (z.stage !== 'show') { s.pending = []; startShow448(z, s.clock.ticks, 1); }
        out.camp = !!person354(z.camp448);
        s.pending = []; __month(true);
        out.wbc = s.pending.some(q => q.kind === 'wbc01'); const wb = __open(); out.tb = wb && wb.t; __pick(/^Делать всё/);
        out.week = (week276().lines || []).find(l => l.key === 'idol354'); out.debt = z.debt; out.rows = idolRows354(z).map(x => x.label + ': ' + x.value);
        // Эфиры = шаг стенда.
        const copy = JSON.parse(JSON.stringify(z)), sc1 = [], sc2 = []; let ok = true, end = null;
        for (let m = 0; m < 10 && z.stage === 'show' && !z.sh.res && z.sh.fin == null; m++) {
          const T = s.clock.ticks + 1, fat = s.clock.fatigue;
          __month(true);
          const ev = showStep448(copy, T, { fat });
          sc1.push(z.sh.score); sc2.push(copy.sh.score);
          if (ev.out || ev.fin) { end = ev.out || 'fin'; break; }
        }
        out.same = sc1.length > 0 && JSON.stringify(sc1) === JSON.stringify(sc2);
        out.end = end; out.zres = z.sh.res || (z.sh.fin != null ? 'fin' : null); out.stage = z.stage;
        // Стенд: доли.
        let fin = 0, win = 0, deal = 0; const n = 4000;
        for (let i = 0; i < n; i++) { const x = sim448('k' + i); if (x.res === 'fin' || x.res === 'win') fin++; if (x.res === 'win') win++; if (x.deal) deal++; }
        out.fin = fin / n; out.win = win / n; out.deal = deal / n;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.wau01 && r.t1 === 'Кастинг шоу' && r.rec1, '3. США: кастинг шоу из списка страны, заявка — запись', r);
      check(!r.error && r.w2?.length === 3 && r.ok2, '3. «Что скажут дома»: «согласятся N%» = исход', r);
      check(!r.error && r.w3?.length === 4 && r.ok3, '3. прослушивание: «пройти N%» на кнопке = исход', r);
      check(!r.error && r.camp && r.wbc && r.tb === 'Тренировочный лагерь' && r.week?.hours === 18 && /^Шоу «/.test(r.week.label) && r.debt === 0 && r.rows.some(x => /Дома; съёмки/.test(x)), '3. лагерь, 18 ч в неделю, живёте дома, долга нет', r);
      check(!r.error && r.same, '3. эфир месяца = шаг стенда sim448', r);
      check(!r.error && r.fin > .08 && r.fin < .4 && r.win > .02 && r.win < .15 && r.deal > .06 && r.deal < .3, '3. стенд 4000 участников: финал ' + (r.fin * 100).toFixed(1) + '%, победа ' + (r.win * 100).toFixed(1) + '%, контракт ' + (r.deal * 100).toFixed(1) + '%', r);
      check(!r.error && r.bad.length === 0, '3. NaN нет', r.bad);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Финал, контракт, прогноз = факт ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4484 });
      await ev(pg, HELP);
      const r = await ev(pg, () => {
        const out = {};
        __kid(16); const t = s.clock.ticks; s.idol = newShow448(t); const z = s.idol; z.sk = 'wfin|1'; z.au = { n: 0 }; startShow448(z, t, 1);
        z.sh.camp = 1; z.sh.fin = t; s.pending = []; push354('wfi01'); wait354(z, 'wfi01');
        const w = __open(); out.labs = w && w.o.map(o => o.label);
        const p = winP448(z, 0), u = h354(z.sk + '|wfi01|0');
        __pick(/^Рискнуть/);
        out.res = z.sh.res; out.expect = u < p ? 'win' : 'fin'; out.lab0 = w.o[0].label.includes(pct354(p) + '%');
        out.next = z.sh.deal ? z.next?.k : 'none';
        if (z.sh.deal) { __month(true); const w2 = __open(); out.ct = w2 && w2.t; __pick(/^Подписать$/); out.stage = z.stage; out.rec = !!__log(/^Контракт · /); out.debt = z.debt; }
        // Прогноз = факт: артист лейбла.
        __adult(20); try { thought277.auto.base = 0; } catch (e) {}
        const a = __wartist({ p0: .8, band: false }); a.scLast = 1e9;
        const L = at27514(1, lines27514), inc = L.inc.find(l => l.id === 'idol354'), payL = L.out.find(l => l.id === 'idol354d');
        const mb = monthlyBudget().idol354;
        const pred = []; for (let k = 1; k <= 8; k++) pred.push([at27514(k, () => inc354(s.clock.ticks, a)), at27514(k, () => pay354(s.clock.ticks, a))]);
        const got = []; for (let k = 1; k <= 8; k++) { const e0 = a.earn || 0, c0 = s.cash; __month(); got.push(Math.round(((a.earn || 0) - e0) * 100) / 100); }
        out.label = inc?.label; out.pay = payL; out.inc = inc?.v; out.mb = mb; out.pred = pred; out.got = got;
        out.same = pred.every((p, i) => Math.abs(p[0] - got[i]) < .02 && p[1] === 0) && inc && Math.abs(mb - got[0]) < .02;
        out.ratio = inc?.v / (countries.us.wage / 12);
        out.week = (week276().lines || []).find(l => l.key === 'idol354');
        out.rows = idolRows354(a).map(x => x.label + ': ' + x.value);
        // Группа из финалистов.
        __adult(21); const b = __wartist({ p0: .7, band: true });
        out.band = b.g.kind === 'band' && members354(b).length === 3 && members354(b).every(p => p.country === 'us');
        out.bandLabel = at27514(1, lines27514).inc.find(l => l.id === 'idol354')?.label;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.labs?.length === 4 && r.res === r.expect && r.lab0, '4. финал: «выиграть N%» на кнопке = исход', r);
      check(!r.error && (r.next === 'none' || r.next === 'wct01' && r.ct === 'Контракт с лейблом' && r.stage === 'artist' && r.rec && r.debt === 0), '4. контракт с лейблом: запись, без долга', r);
      check(!r.error && r.same && /^Гонорары · /.test(r.label || '') && !r.pay, '4. прогноз = факт 8 месяцев: строка «Гонорары · лейбл», monthlyBudget; платежа по долгу нет', r);
      check(!r.error && r.ratio > .3 && r.ratio < 1.3, '4. доход ровнее: ' + r.ratio?.toFixed?.(2) + ' средней месячной зарплаты', r.ratio);
      check(!r.error && r.week?.hours === 20 && /^Сцена · /.test(r.week.label) && r.rows.some(x => /^Лейбл: /.test(x)), '4. неделя 20 ч, карточка с лейблом', r);
      check(!r.error && r.band && /^Гонорары · «/.test(r.bandLabel || ''), '4. группа из финалистов: три участника из США, «Гонорары · «Группа»»', r);
      check(!r.error && r.bad.length === 0, '4. NaN нет', r.bad);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Отрисовка, Math.random, продолжение, финал, известность ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4485 });
      await ev(pg, HELP);
      const r = await ev(pg, () => {
        const out = {};
        __adult(19); const z = __wartist({ p0: .7 });
        render(); const A = SNAP(); render(); idolMenu354(); if ($('#modal').open) closeModal(); try { lines27514(); monthlyBudget(); forecast27514(6); week276(); items27576(); fame443(s.clock.ticks); } catch (e) { out.err = String(e); }
        out.diff = __diff(A, SNAP());
        const stop = __rand(); try { for (let i = 0; i < 3; i++) { s.clock.ticks++; month354(); } } catch (e) { out.err2 = String(e); } out.rand = stop();
        out.fame = (() => { try { const f = fame443(s.clock.ticks); return f.parts?.idol ?? null; } catch (e) { return 'err ' + e; } })();
        const F = {}, O = {};
        carry354(F, O, { id: 'x', country: 'us', idol354: { st: 'done', cc: 'us', k: 'Новая сцена', a: 'Лайт Рок Рекордс', t0: 10, end: 16, fin: 1, sign: 0 } });
        out.carry = F.idol?.stage === 'carry' && F.idol.from.cc === 'us';
        const zz = { v: 354, stage: 'carry', from: F.idol.from }; s.idol = zz; carryInit354(zz, s.clock.ticks); out.carryInit = zz.stage === 'ex' && zz.cc === 'us' && zz.show === 'Новая сцена';
        // Финал 309.
        __adult(30);
        s.idol = { v: 354, cc: 'us', stage: 'ex', show: 'Новая сцена', agency: 'Лайт Рок Рекордс', sh: { res: 'win' }, g: { name: null }, end: { why: 'contract', stage: 'artist' } };
        try { const f = facts309(life309(JSON.parse(JSON.stringify(s)), null)); out.facts = f.filter(x => /448/.test(x.k)).map(x => x.k + ':' + x.text); out.kr = f.some(x => /354/.test(x.k)); } catch (e) { out.fe = String(e).slice(0, 300); }
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.diff?.length === 0 && !r.err, '5. отрисовка, карточка, строки, прогноз, неделя, «Обязательства» и известность ничего не пишут', r);
      check(!r.error && r.rand === 0, '5. месяц шоу-пути не тратит Math.random игры', r);
      check(!r.error && r.fame > 0, '5. известность 443: артист лейбла даёт вклад «айдол»', r);
      check(!r.error && r.carry && r.carryInit, '5. продолжение 274: участник шоу — бывший участник', r);
      check(!r.error && r.facts?.length === 2 && !r.kr, '5. финал 309: победа в шоу и контракт — вместо корейских фактов', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Сторона родителя, бывший участник ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4486 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(42);
        const k = __person('Ребенок', 60, 15, 'f'); try { familySchoolState(); childState55(k); } catch (e) {}
        k.child55 ??= {}; k.child55.interests = ['kidsArt23', 'kidsSport23']; C448.pa.p = 1;
        __month(true);
        out.pa = s.pending.some(q => q.kind === 'pa0w1' && q.n === k.id);
        const w = __open(); out.t = w && w.t; out.lab = w && w.o.map(o => o.label); out.picked = __pick(/^Разрешить(?!,)/);
        out.track = k.idol354?.st === 'wshow' && k.idol354.cc === 'us' && !!__log(/^Кастинг · /);
        k.idol354.call = s.clock.ticks + 1; C448.pa.call = 1; __month(true);
        out.pa2 = s.pending.some(q => q.kind === 'pa0w2'); s.pending = [];
        k.idol354.end = s.clock.ticks + 1; __month(true);
        out.done = k.idol354.st === 'done' && !!__log(/^(Финал|Шоу позади|Контракт) · /);
        s.idol = { v: 354, stage: 'ex', cc: 'us', sk: 'wex|1', show: 'Новая сцена', agency: 'Лайт Рок Рекордс', seen: {}, sh: { rd: 4, res: 'late' }, end: { why: 'late', t: s.clock.ticks - 30, age: 18, stage: 'show' } };
        C448.ex.p = 1;
        const kinds = new Set(); for (let i = 0; i < 30; i++) { s.pending = []; delete s.idol.exLast; __month(true); const q = s.pending.find(q => /^wex0/.test(q.kind)); if (q) { kinds.add(q.kind); const ww = __open(); if (ww) __pick(/./); } if (kinds.size >= 2) break; }
        out.ex = [...kinds]; out.bad = __bad();
        return out;
      });
      check(!r.error && r.pa && r.t === 'Хочу на шоу' && r.track, '6. ребёнок героя в США просится на шоу: pa0w1 → участие', r);
      check(!r.error && r.pa2 && r.done, '6. эфир и итог записью', r);
      check(!r.error && r.ex.length >= 2 && r.bad.length === 0, '6. бывший участник: сцены wex', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Длинный прогон ----------
    if (want(7)) {
      for (const [seed, country] of [[44871, 'us'], [44872, 'uk'], [44873, 'cn'], [44874, 'ph'], [44875, 'us']]) {
        const { pg, ctx, errors } = await page(browser, { seed, country, gender: seed % 2 ? 'm' : 'f' });
        const r = await ev(pg, (seed) => {
          __kid(14); C354.scout.p = 1; C448.scout.p = 1; C448.ex.p = .3; C448.agency.p = .5; C448.sc.rate = 1;
          const t0 = s.clock.ticks, cc = s.country;
          if (cc === 'uk') { s.idol = newShow448(t0); s.idol.sk = 'wlong|' + seed; s.idol.au = { n: 0 }; startShow448(s.idol, t0, 1); C448.show.offer.fin = 1; C448.show.offer.late = 1; }
          if (cc === 'ph') { s.idol = newZ354(t0); s.idol.sk = 'xlong|' + seed; startTrainee354(s.idol, t0, false); }
          if (cc === 'us' && seed % 2) { __kid(17); s.idol = newShow448(s.clock.ticks); s.idol.sk = 'walong|' + seed; s.idol.au = { n: 0 }; startShow448(s.idol, s.clock.ticks, 1); s.idol.sh.res = 'win'; s.idol.sh.deal = 1; sign448(s.idol, 1); }
          const stages = new Set(), kinds = new Set(); let n = 0;
          for (let m = 0; m < 120 && !s.dead; m++) {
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
            if (s.idol) stages.add(s.idol.stage);
          }
          return { stages: [...stages], kinds: [...kinds].sort(), n, bad: __bad(), err: window.__err354 || window.__err448 || null };
        }, seed);
        const deep = { us: seed % 2 ? ['artist'] : [], uk: ['show'], ph: ['trainee'], cn: [] }[country];
        check(!r.error && deep.every(x => (r.stages || []).includes(x)), '7. ' + country + ': прогон проходит этап ' + deep.join(', ') + ' и дальше', r.stages);
        check(!r.error && !r.err && r.bad.length === 0 && r.n > 0, '7. длинный прогон ' + country + ' (зерно ' + seed + '): этапы ' + (r.stages || []).join(', ') + '; сцен ' + (r.kinds || []).length, r);
        check(errors.length === 0, '7. без ошибок страницы (' + country + ')', errors);
        await ctx.close();
      }
    }
    // ---------- 8. Служба 333 у артиста агентской страны: 430 работает ----------
    if (want(8)) {
      for (const cc of ['th', 'kr']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 4488, gender: 'm' });
        const r = await ev(pg, (cc) => {
          window.__fix430On = 1;
          __adult(20); try { thought277.auto.base = 0; } catch (e) {}
          if (!s.citizenships?.includes(cc)) s.citizenships = [...(s.citizenships || []), cc];
          const z = __artist({ p0: .45, debt: c().cost * 2 });
          z.scLast = s.clock.ticks + 100000; z.flopAt = null; z.tried = Object.assign(z.tried || {}, { db04: 0, ct03: 0, ct02: s.clock.ticks + 100000 });
          s.news333 ??= { v: 333 }; s.news333.v = 333; s.news333.young = 1;
          const t0 = z.g.t0, S = { k: 1, t0: t0 + 6, m: 20, cc, pay: .6, part: 0, buy: 0 };
          s.news333.dr = { n: 1, serve: S };
          const out = { app430: typeof app430 === 'function' ? app430(z) : null };
          for (let i = 0; i < 36; i++) { const dr = s.news333.dr; if (dr.serve && s.clock.ticks + 1 >= S.t0 + S.m) { dr.serve = null; dr.done = { how: 'served', t: S.t0 + S.m, cc, m: S.m }; } __month(); }
          out.stage = z.stage; out.why = z.end?.why; out.svc = !!z.g?.svc430;
          return out;
        }, cc);
        check(!r.error && r.app430 === true && r.stage === 'artist' && r.svc, '8. ' + cc + ': артист на службе 333 — исправление 430 действует, группа после службы не распадается', r);
        check(errors.length === 0, '8. ' + cc + ': без ошибок страницы', errors);
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
