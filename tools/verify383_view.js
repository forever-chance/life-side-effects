// Проверки сборки 383 «Мировоззрение» (view383-data.js, view383.js).
//   node tools/verify383_view.js            — с индексом цен 294
//   INF=off node tools/verify383_view.js    — без индекса
//   BASE=1 — index.html без view383*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей, без Math.random, lookbehind и верхних let/var;
//     таблица стран — все страны реестра.
//  1. Под webdriver без window.__view383On — s побайтово как без файлов 383 (с 18 лет 36 мес. и с 10 лет 24 мес.).
//  2. Детство: взгляды разные у разных стран и семей (страна, родители, бедность, переезд); к 18 — снимок и одна запись.
//  3. Брат и сестра: похожи (ближе, чем чужие люди той же страны), но не одинаковы.
//  4. Эмиграция: взгляды тянутся к нормам новой страны (и s.norms2772.drift); «Здесь думают иначе» — один раз.
//  5. Партнёр с другими взглядами: напряжение с причиной 'views' (275.47), с похожими — нет; 316 — строка «Помогает/Мешает».
//  6. Профиль «Взгляды» и раздел карточки человека (доверие от 50); отрисовка не пишет и случайных чисел не тратит.
//  7. Смысл 281.1: «живу не ради работы» и 50 ч в неделю — минус; «Почему настроение такое» 351 сходится.
//  8. Старое сохранение: снимок в первом месяце (с годами в другой стране), записи нет; продолжение 274 — взгляды выбранного.
//  9. Мысли 277.1 (источник view383) и ссора 275.86 о взглядах.
// 10. 382 «Характер решает» (если char382.js в игре): оси — множители решения героя, строка «почему».
// 11. Правки по проверке: страна, где вырос человек; напряжение с потолком; тексты мыслей, ссоры, записи и профиля;
//     382 при оплате ниже; «копить» со вложениями 378; move383; точность осей; под стражей; хвосты Cfg.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO383 = INDEX0.replace(/<script src="view383(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO383 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 383, gender = 'f', on = true, index = INDEX, money = false, startAge = '18', keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__view383On = 1; } }, on);
  await ctx.addInitScript(k => { if (k) window.__keepSave = 1; }, keepSave);
  await ctx.addInitScript(m => { if (m) window.__money344On = 1; }, money);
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
  await pg.evaluate(([seed, country, gender, startAge]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', startAge); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    if (!window.__keepSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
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
  }, [seed, country, gender, startAge]);
  return { pg, ctx, errors };
}


function SETUP() {
  window.__vmonth = (n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; if (s.view383) s.view383.t = -1; __room(); month383(); } };
  window.__mk = (role, age, g, cc, o = {}) => { const p = person(role, age, g, cc || s.country); p.role = role; p.alive = true; p.age = age; p.gender = g; p.country = cc || s.country; p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.age = age; p.gender = g; p.country = cc || s.country; if (o.ids) { p.character43 = p.character43 || {}; p.character43.ids = o.ids; } if (o.parents) p.bio27 = { ...(p.bio27 || {}), parents: o.parents }; if (o.trust != null) { p.inner.trust = o.trust; } return p; };
  window.__ax = A => A ? Object.fromEntries(Object.entries(A).map(([k, v]) => [k, Math.round(v * 100) / 100])) : null;
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без view383*.js' : 'код: view383*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('view383-data.js'), j = order.indexOf('view383.js'), t79 = order.indexOf('turn379.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > t79 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. view383-data.js и view383.js — после turn379.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['view383.js', 'view383-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 156), '0. имя кэша поднято (life-offline-317.156 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'view383-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'view383-data\.js'/.test(D('tools/text_audit.py')), '0. view383-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /view383: 383/.test(D('tools/order_check.js')), '0. LATE.view383 = 383 в order_check.js');
      const src = BASE ? '' : D('view383.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('view383-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      const dd = D('director277-data.js');
      check(BASE || /\['answer',\{fn:'view383'\}\]/.test(dd) && /thought277\.own\.view383/.test(dd) && require('./lib/ver454').dv(INDEX0, 156), '0. классы записей и мыслей — в director277-data.js, ?v=317.156+');
      const C = require('./lib/countries.js');
      const vm = require('vm'), box = {}; vm.createContext(box); vm.runInContext(D('view383-data.js') + ';this.V=view383Country;', box);
      check(BASE || C.ALL.every(cc => box.V && box.V[cc] && Number.isFinite(box.V[cc].world) && Number.isFinite(box.V[cc].trust)), '0. view383Country — все страны реестра', C.ALL.filter(cc => !box.V?.[cc]));
      // ?v у правленых самой 383 — по её коммитам (от первого, где появился view383.js, до последнего, где правился CHANGES-383.txt), а не всё после main.
      const cp = require('child_process'), git = c => { try { return cp.execSync('git ' + c, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return ''; } };
      const first = git('log --diff-filter=A --format=%H -- view383.js').split('\n').filter(Boolean).pop(), last = git('log -1 --format=%H -- CHANGES-383.txt');
      let mine = first && last ? git('diff --name-only ' + first + '^ ' + last + ' -- "*.js"').split('\n').filter(f => f && !f.includes('/') && order.includes(f)) : [];
      /* 454: в мелкой копии репозитория (git clone --depth) первого коммита 383 нет — тогда список правленых файлов берётся из шапки CHANGES-383.txt («Файлы», «Точечно»), проверка не зависит от глубины истории */
      if (!mine.length) { const ch = D('CHANGES-383.txt').split('Тест —')[0], seg = ((ch.match(/Файлы: ([^—]*)/) || [])[1] || '') + ' ' + ((ch.match(/Точечно: ([^\n]*)/) || [])[1] || ''); mine = [...new Set((seg.match(/[\w-]+\.js/g) || []).filter(f => order.includes(f)))]; }
      const vOf = f => (INDEX0.match(new RegExp('src="' + f.replace(/\./g, '\\.') + '\\?v=([^"]*)"')) || [])[1] || '';
      const badV = mine.filter(f => f === 'director277-data.js' ? !/^317\.(15[6-9]|1[6-9]\d|[2-9]\d\d)/.test(vOf(f)) : !(parseFloat(vOf(f)) >= 383));
      check(BASE || (mine.length >= 3 && !badV.length), '0. ?v=383 у правленых самой 383 (по её коммитам; director277-data.js — 317.x)', mine.map(f => f + '=' + vOf(f)));
      check(BASE || /view383/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-383.txt')) && /verify383_view/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-383.txt, release-suite');
    }

    if (want(1)) {
      const run = async (index, age0) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3831, country: 'ru', startAge: age0 });
        await pg.evaluate(SETUP);
        const r = await ev(pg, a0 => { delete s.savedAt; for (let i = 0; i < (a0 === '0' ? 24 : 36); i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} try { const P = s.people.find(p => p.alive && p.id !== 'player'); if (P) { personDetail(P.id); __close(); } } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.view383 }; }, age0);
        await ctx.close(); return { r, errors };
      };
      for (const age0 of ['18', '0']) {
        const a = await run(INDEX0, age0), b = await run(NO383, age0);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__view383On: с ' + age0 + ' лет — s побайтово как без файлов 383', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    // Детство: взгляды в 17 лет (form383) при разных стране и семье.
    const kid = async (country, seed, fam) => {
      const { pg, ctx, errors } = await page(browser, { country, seed, startAge: '0' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, fam => {
        if (typeof form383 !== 'function') return { none: true };
        const d = 17 - s.age; s.age = 17; for (const p of s.people) p.age += d; __close();
        const ps = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
        if (fam === 'A') { for (const p of ps) { p.character43 = p.character43 || {}; p.character43.ids = ['trait-37', 'trait-06']; } s.background = 'low'; s.child298 = { tr: { 1: 24, 2: 24, 3: 12 } }; }
        if (fam === 'B') { for (const p of ps) { p.character43 = p.character43 || {}; p.character43.ids = ['trait-36', 'trait-03', 'trait-44']; } s.background = 'high'; s.path16 = s.path16 || {}; s.path16.residenceHistory = [{ country: s.country, from: s.clock.ticks - 204 }, { country: 'uk', from: s.clock.ticks - 144 }, { country: s.country, from: s.clock.ticks - 84 }]; }
        memo383clear();
        const F = form383(), bro = __mk('Брат', 15, 'm', s.country, { parents: ps.map(p => p.id) });
        const strangers = []; for (let i = 0; i < 8; i++) strangers.push(__mk('Знакомый', 17, i % 2 ? 'm' : 'f', s.country));
        memo383clear();
        const gB = gap383(F.ax, personAxes383(bro)), gS = strangers.map(p => gap383(F.ax, personAxes383(p)));
        const parents = ps.map(p => __ax(personAxes383(p)));
        // В 18: снимок и запись — один раз.
        const L0 = s.log.length;
        s.age = 18; __vmonth(1); __vmonth(1);
        const recs = s.log.slice(0, s.log.length - L0).filter(e => e.title === 'Взгляды сложились');
        return { ax: __ax(F.ax), src: F.src, cc: F.cc, gB, gS: gS.reduce((a, b) => a + b, 0) / gS.length, parents, f: s.view383?.f, recs: recs.map(e => e.text), html: heroTraitsHTML2772() };
      }, fam);
      await ctx.close(); return { r, errors };
    };
    const gap = (a, b) => { const W = { work: .8, trad: 1.2, world: .7, save: .8, faith: 1, trust: .5 }; let n = 0, w = 0; for (const k in W) { n += W[k] * Math.abs(a[k] - b[k]); w += W[k]; } return n / w; };

    if (want(2) || want(3)) {
      const ke = await kid('ke', 3832, 'A'), no = await kid('no', 3832, 'A'), ruA = await kid('ru', 3833, 'A'), ruB = await kid('ru', 3833, 'B');
      if (want(2)) {
        const ok = [ke, no, ruA, ruB].every(x => x.r && !x.r.error && !x.r.none);
        check(ok, '2. взгляды считаются', [ke, no, ruA, ruB].map(x => x.r));
        if (ok) {
          const g1 = gap(ke.r.ax, no.r.ax), g2 = gap(ruA.r.ax, ruB.r.ax);
          check(g1 >= .25, '2. Кения и Норвегия (одна семья по чертам) — разные взгляды (gap ≥ 0,25): ' + g1.toFixed(2), { ke: ke.r.ax, no: no.r.ax });
          check(g2 >= .25, '2. одна страна, разные семьи (консервативная и бедная — свободная, обеспеченная, с переездом) — разные (gap ≥ 0,25): ' + g2.toFixed(2), { A: ruA.r.ax, B: ruB.r.ax });
          check(ruA.r.ax.trad > ruB.r.ax.trad && ruA.r.ax.save > ruB.r.ax.save && ruB.r.ax.world > ruA.r.ax.world, '2. стороны верные: традиции и «копить» — у консервативной бедной семьи, «мир» — у переехавшей', { A: ruA.r.ax, B: ruB.r.ax });
          check(ke.r.ax.faith > no.r.ax.faith && no.r.ax.trust > ke.r.ax.trust, '2. вера выше в Кении, доверие — в Норвегии', { ke: ke.r.ax, no: no.r.ax });
          const srcB = Object.values(ruB.r.src).flat().map(x => x[0]);
          check(['parents', 'rich', 'move'].every(k => srcB.includes(k)), '2. «откуда» знает родителей, достаток и переезд', srcB);
          check(ruA.r.f != null && ruA.r.recs.length === 1 && /сложились свои взгляды/.test(ruA.r.recs[0]), '2. в 18 — снимок и одна запись «Взгляды сложились»', ruA.r.recs);
          check(/Взгляды/.test(ruA.r.html) && /Откуда/.test(ruA.r.html), '2. профиль — раздел «Взгляды» с «Откуда»');
        }
        check([ke, no, ruA, ruB].every(x => !x.errors.length), '2. ошибок страницы нет', [ke, no, ruA, ruB].flatMap(x => x.errors).slice(0, 3));
      }
      if (want(3)) {
        const xs = [ke, no, ruA, ruB].map(x => x.r).filter(r => r && !r.none && !r.error);
        check(xs.length === 4 && xs.every(r => r.gB > .02), '3. брат — не копия (gap > 0,02)', xs.map(r => r.gB));
        check(xs.length === 4 && xs.every(r => r.gB < r.gS), '3. брат ближе, чем чужие люди той же страны', xs.map(r => [r.gB.toFixed(2), r.gS.toFixed(2)]));
      }
    }

    if (want(4) || want(5) || want(6) || want(7) || want(9) || want(10)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3834 });
      await pg.evaluate(SETUP);
      if (want(4)) {
        const r = await ev(pg, () => {
          if (typeof form383 !== 'function') return { none: true };
          __vmonth(1); const z = s.view383, a0 = { ...z.ax };
          const T = {}; for (const a of view383Cfg.axes) T[a] = norm383('no', a, s.year);
          const dist = A => view383Cfg.axes.reduce((n, a) => n + Math.abs(A[a] - T[a]), 0);
          s.path16 = s.path16 || {}; s.path16.residenceHistory = (s.path16.residenceHistory || []).concat([{ country: 'no', from: s.clock.ticks + 1 }]);
          s.country = 'no'; s.norms2772 = { cc: 'ru', since: s.clock.ticks, drift: {} };
          const L0 = s.log.length;
          __vmonth(80);
          const recs = s.log.slice(0, s.log.length - L0).filter(e => /^Здесь думают иначе/.test(e.title)).map(e => e.title + ' — ' + e.text);
          return { d0: dist(a0), d1: dist(z.ax), a0: __ax(a0), a1: __ax(z.ax), T: __ax(T), drift: s.norms2772.drift, recs, ds: z.ds, html: heroTraitsHTML2772() };
        });
        check(r && !r.error && !r.none && r.d1 < r.d0 * .75, '4. за 80 месяцев в Норвегии взгляды ближе к нормам Норвегии', r);
        check(r && r.drift && Object.keys(r.drift).length >= 3 && Object.values(r.drift).some(v => Math.abs(v) > .02), '4. s.norms2772.drift — тот же дрейф', r && r.drift);
        check(r && r.recs && r.recs.length === 1 && /Норвегия/.test(r.recs[0]), '4. «Здесь думают иначе · Норвегия» — одна запись', r && r.recs);
        check(r && /Норвегия/.test(r.html || ''), '4. «Откуда» называет жизнь в Норвегии');
      }
      if (want(5)) {
        const r = await ev(pg, () => {
          if (typeof form383 !== 'function') return { none: true };
          s.country = 'ru'; s.view383 = null; __vmonth(1);
          const P = __partner({ trust: 80, strain: 10 }); P.cohabit = true;
          const B = personAxes383(P), z = s.view383;
          const out = {};
          // Далёкие взгляды: ось героя — против партнёра.
          for (const a of view383Cfg.axes) z.ax[a] = B[a] >= 0 ? -.9 : .9; memo383clear();
          out.gapFar = gapWith383(P); out.sparkFar = (spark316(P).f || []).find(x => x[0] === 'view383'); out.pairFar = (pairOdds316(P).f || []).find(x => x[0] === 'view383');
          P.why27547 = []; const s0 = P.inner.strain; out.trace = [];
          for (let i = 0; i < 12; i++) { __vmonth(1); out.trace.push(P.inner.strain); for (const a of view383Cfg.axes) z.ax[a] = B[a] >= 0 ? -.9 : .9; }
          out.far = { strain: (P.why27547 || []).filter(x => x[1] === 'views').reduce((n, x) => n + x[2], 0), why: (P.why27547 || []).filter(x => x[1] === 'views').length, main: mainWhy27547(P), reply: typeof replyWhy27547 === 'function' ? replyWhy27547('views', 'x') : '' };
          // Похожие.
          for (const a of view383Cfg.axes) z.ax[a] = B[a]; memo383clear();
          out.gapNear = gapWith383(P); out.sparkNear = (spark316(P).f || []).find(x => x[0] === 'view383');
          P.why27547 = []; const s1 = P.inner.strain;
          for (let i = 0; i < 12; i++) { __vmonth(1); for (const a of view383Cfg.axes) z.ax[a] = B[a]; }
          out.near = { strain: P.inner.strain - s1, why: (P.why27547 || []).filter(x => x[1] === 'views').length };
          out.factors = typeof factors316 === 'function' ? factors316(P, [['view383', -.06]]) : '';
          return out;
        });
        check(r && !r.error && !r.none && r.far.why >= 2 && r.far.strain >= 2.5 && r.far.main === 'views', '5. взгляды врозь — напряжение партнёра с причиной «взгляды» (275.47)', r);
        check(r && r.far && /«/.test(r.far.reply || ''), '5. у причины «взгляды» — своя реплика', r && r.far);
        check(r && r.near && r.near.why === 0, '5. похожие взгляды — напряжения из-за них нет', r && r.near);
        check(r && r.sparkFar && r.sparkFar[1] < 0 && r.sparkNear && r.sparkNear[1] > 0 && r.pairFar && r.pairFar[1] < 0, '5. 316: «Помогает/Мешает» — взгляды (симпатия и «да»)', r);
        check(r && /по-разному смотрите на жизнь/.test(r.factors || ''), '5. строка «Мешает: вы по-разному смотрите на жизнь»', r && r.factors);
      }
      if (want(6)) {
        const r = await ev(pg, () => {
          if (typeof form383 !== 'function') return { none: true };
          const P = s.people.find(p => p.role === 'Партнер' && p.alive) || __partner();
          P.inner.trust = 80; render(); try { personDetail(P.id); } catch (e) {} __close();
          const snap = SNAP(), stop = __rand();
          const html = heroTraitsHTML2772(); const card = personBuild2731(P, {}); for (let i = 0; i < 3; i++) { personAxes383(P); heroAxes383(); form383(); gapWith383(P); meaning383(); }
          const n = stop(); const snap2 = SNAP(), same = snap2 === snap, diff = same ? '' : __diff(snap, snap2);
          let modal = ''; try { personDetail(P.id); modal = __modal(); } catch (e) {} __close();
          P.inner.trust = 20; const card2 = personBuild2731(P, {});
          return { html, more: (card.more || []).filter(x => x.title === 'Взгляды').map(x => x.text), more2: (card2.more || []).filter(x => x.title === 'Взгляды').length, n, same, diff, modal: /Взгляды/.test(modal) };
        });
        check(r && !r.error && /<summary>Взгляды<\/summary>/.test(r.html) && /Главное/.test(r.html), '6. профиль героя — свёрнутый раздел «Взгляды»', r && r.html);
        check(r && r.more && r.more.length === 1 && r.more2 === 0, '6. карточка человека — «Взгляды» с доверия 50', r);
        check(r && r.same && r.n === 0, '6. отрисовка не пишет и случайных чисел не тратит', r);
      }
      if (want(7)) {
        const r = await ev(pg, () => {
          if (typeof form383 !== 'function') return { none: true };
          const z = s.view383; if (!s.job) s.job = generateJob(); s.workHours = 50; z.ax.work = -.8; memo383clear();
          const m = meaning383(), R = moodParts351(), sum = R.rows.reduce((n, x) => n + x.v, 0), T2 = moodBase27545();
          z.ax.work = .1; const m0 = meaning383();
          return { m, m0, T: R.T, sum, T2, row: R.rows.find(x => x.k === 'view383') };
        });
        check(r && !r.error && r.m < 0 && r.m0 === 0, '7. «работать, чтобы жить» и 50 ч в неделю — смысл ниже', r);
        check(r && r.row && r.row.v < 0 && Math.abs(r.sum - r.T) < 1e-9 && Math.abs(r.T - r.T2) < 1e-9, '7. «Почему настроение такое» 351: строка «Взгляды…», сумма = обычный уровень', r);
      }
      if (want(9)) {
        const r = await ev(pg, () => {
          if (typeof form383 !== 'function') return { none: true };
          const z = s.view383; if (!s.job) s.job = generateJob(); s.workHours = 50; z.ax.work = -.8; memo383clear();
          const cands = candidateList2771().filter(c => c.src === 'view383').map(c => c.key);
          const acts = acts2771({ src: 'view383', k: 'over' }).map(x => x.label);
          const P = s.people.find(p => p.role === 'Партнер' && p.alive) || __partner();
          P.why27547 = []; note27547(P, 'views', 6);
          let opener = ''; try { opener = quarrelView86({ topic: topic86(P), t: s.clock.ticks }, P).opener; } catch (e) { opener = 'ERR ' + e; }
          return { cands, acts, topic: topic86(P), opener, still: still2771({ src: 'view383', k: 'over' }) };
        });
        check(r && !r.error && (r.cands || []).includes('view383:over') && r.acts[0] === 'Рабочая неделя' && r.still === true, '9. мысль 277.1 о переработке у «работать, чтобы жить» — кнопка «Рабочая неделя»', r);
        check(r && r.topic === 'views' && /«/.test(r.opener || ''), '9. ссора 275.86 о взглядах', r);
      }
      if (want(10)) {
        const r = await ev(pg, () => {
          if (typeof form383 !== 'function') return { none: true };
          if (typeof factors382 !== 'function') return { no382: true };
          const z = s.view383 ??= { v: 383 }; if (!z.ax || z.f == null) { z.ax = { ...form383().ax }; z.f = s.clock.ticks; } z.ax.work = -.8; z.ax.save = .7; memo383clear();
          const F = factors382({ key: 'test383', ctx: 'x', opts: [] }, { ref: { kind: 'x', id: 1 }, q: {} });
          const why = typeof char382T === 'object' ? char382T.why['w383.work-'] : '';
          return { F: F.filter(f => /^w383/.test(f.w)), why };
        });
        if (r && r.no382) console.log('—    10. 382 «Характер решает» не в игре — проверка множителей пропущена');
        else check(r && !r.error && r.F.some(f => f.tag === 'work' && f.mul < 1 && f.w === 'w383.work-') && r.F.some(f => f.tag === 'thrift' && f.mul > 1) && /жизнь/.test(r.why || ''), '10. 382: взгляды — множители решения героя и строка «почему»', r);
        // Та же развилка, разные взгляды — разный выбор: партнёр уезжает в другую страну («остаться» или «на расстоянии»),
        // у оффера в другой стране «мир» — множитель («да» самой развилки решают ещё право работать и выход на место — 382), в своём городе — нет.
        const r2 = await ev(pg, () => {
          if (typeof form383 !== 'function' || typeof pick382 !== 'function' || typeof K382 !== 'object') return { no382: true };
          const z = s.view383 ??= { v: 383 }; if (!z.ax || z.f == null) { z.ax = { ...form383().ax }; z.f = s.clock.ticks; } const keep = { ...z.ax };
          const opts = [{ label: 'Поддержать, но остаться здесь', i: 0 }, { label: 'Попробовать отношения на расстоянии', i: 1 }];
          const it = { ref: { kind: 'agency55', id: 'v383' }, q: { kind: 'move' } };
          const run = w => { for (const a of Object.keys(z.ax)) z.ax[a] = 0; z.ax.world = w; memo383clear(); const p = pick382(K382.partnerMove, it, opts); return p && p.label; };
          const home = run(-.9), world = run(.9);
          const vac = cc => ({ ref: { kind: 'job', id: 'v383' + cc }, q: { id: 'v383' + cc, status: 'offered', vacancy: { country: cc, city: cc === s.country ? residenceCity() : 'x', format: cc === s.country ? 'office' : 'abroad', salary: 0 } } });
          const fw = (w, cc) => { for (const a of Object.keys(z.ax)) z.ax[a] = 0; z.ax.world = w; memo383clear(); return factors382(K382.jobOffer, vac(cc)).filter(f => /^w383\.world/.test(f.w)).map(f => f.tag + ':' + f.mul); };
          const abroad = fw(.9, s.country === 'de' ? 'fr' : 'de'), local = fw(.9, s.country);
          Object.assign(z.ax, keep); memo383clear();
          return { home, world, abroad, local };
        });
        if (r2 && r2.no382) console.log('—    10. 382 не в игре — разный выбор по взглядам не проверяется');
        else {
          check(r2 && !r2.error && /остаться/.test(r2.home || '') && /на расстоянии/.test(r2.world || ''), '10. партнёр уезжает в другую страну: «своя страна» — остаться, «мир» — отношения на расстоянии', r2);
          check(r2 && !r2.error && r2.abroad.length >= 2 && !r2.local.length, '10. оффер в другой стране — «мир» участвует, в своём городе — нет', r2);
        }
      }
      check(!errors.length, '4–9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3835, keepSave: true });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        if (typeof form383 !== 'function') return { none: true };
        const out = {};
        __adult(40);
        s.path16 = s.path16 || {}; s.path16.residenceHistory = [{ country: 'ru', from: -264 }, { country: 'de', from: s.clock.ticks - 120 }];
        s.country = 'de'; delete s.view383; memo383clear();
        const F = { ...form383().ax }; const L0 = s.log.length;
        __vmonth(1);
        const z = s.view383; out.old = !!z.old; out.f = z.f != null; out.F = __ax(F); out.ax = __ax(z.ax);
        const T = {}; for (const a of view383Cfg.axes) T[a] = norm383('de', a, s.year);
        const dist = A => view383Cfg.axes.reduce((n, a) => n + Math.abs(A[a] - T[a]), 0);
        out.closer = dist(z.ax) < dist(F); out.rec = s.log.slice(0, s.log.length - L0).filter(e => e.title === 'Взгляды сложились').length;
        out.cc0 = z.cc0; out.srcCc = z.src?.cc;
        __vmonth(4); out.retro = s.log.slice(0, s.log.length - L0).filter(e => /^Здесь думают иначе/.test(e.title)).length;
        // Продолжение 274: ребёнок — его взгляды.
        s.country = 'ru';
        const kid = __mk('Ребенок', 30, 'f', 'ru', { parents: ['player'] }); kid.bio27.born = s.clock.ticks - 360;
        const sib = __mk('Ребенок', 27, 'm', 'ru', { parents: ['player'] }); sib.bio27.born = s.clock.ticks - 324;
        memo383clear(); out.kidAx = __ax(personAxes383(kid)); out.sib0 = __ax(personAxes383(sib)); const sibId = sib.id;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { finalizePlayerEstate58(); } catch (e) { out.err = String(e); }
        try { estateObserve58(); } catch (e) {}
        try { continueAs274(kid.id); } catch (e) { out.err2 = String(e).slice(0, 300); }
        if ($('#modal').open) closeModal();
        memo383clear(); const sib2 = s.people.find(p => p.id === sibId); out.sib1 = sib2 ? __ax(personAxes383(sib2)) : null;
        out.newAx = __ax(s.view383?.ax); out.e383 = window.__err383 || null; out.src = s.view383?.src; out.heroAx = __ax(heroAxes383());
        for (let i = 0; i < 3 && !s.dead; i++) __month();
        out.bad = __bad(); out.html = (heroTraitsHTML2772().split('view383-box')[1] || '');
        return out;
      });
      check(r && !r.error && !r.none && r.old && r.f && r.closer && r.rec === 0, '8. старое сохранение: снимок в первом месяце, годы в Германии учтены, записи нет', r);
      check(r && r.retro === 0, '8. старое сохранение с давним переездом — «Здесь думают иначе» задним числом не пишется', r && r.retro);
      check(r && r.cc0 === 'ru' && r.srcCc === 'ru', '8. z.cc0 — страна, где сложились взгляды (Россия), а не нынешняя (Германия)', r && [r.cc0, r.srcCc]);
      check(r && r.sib0 && JSON.stringify(r.sib0) === JSON.stringify(r.sib1), '8. продолжение 274: взгляды брата наследника не меняются (умерший — по своим осям)', r && [r.sib0, r.sib1]);
      check(r && !r.err2 && JSON.stringify(r.newAx) === JSON.stringify(r.kidAx) && JSON.stringify(r.heroAx) === JSON.stringify(r.kidAx), '8. продолжение 274: взгляды нового героя — взгляды выбранного человека', r);
      check(r && /жизнь до того, как история семьи продолжилась/.test(r.html || ''), '8. «Откуда» у наследника — его жизнь до продолжения', r && r.html);
      check(r && !(r.bad || []).length, '8. без NaN', r && r.bad);
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3836, keepSave: true });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        if (typeof form383 !== 'function') return { none: true };
        __adult(45); __vmonth(1);
        const kid = __mk('Ребенок', 12, 'm', 'ru', { parents: ['player'] }); kid.bio27.born = s.clock.ticks - 144;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { finalizePlayerEstate58(); } catch (e) {}
        try { estateObserve58(); } catch (e) {}
        try { continueAs274(kid.id); } catch (e) { return { err: String(e).slice(0, 300) }; }
        if ($('#modal').open) closeModal();
        const z = s.view383, out = { age: s.age, f: z?.f ?? null, heir: z?.heir, dead: !!z?.dead?.ax };
        __vmonth(1); out.f2 = s.view383?.f ?? null; out.ax = __ax(heroAxes383());
        return out;
      });
      check(r && !r.error && !r.err && r.age < 18 && r.f == null && r.f2 == null && r.dead && r.ax, '8. несовершеннолетний наследник — взгляды ещё складываются (снимка нет до 18)', r);
      check(!errors.length, '8. ошибок страницы нет (наследник-подросток)', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3839 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        if (typeof form383 !== 'function') return { none: true };
        const out = {}, C = view383Cfg, T = view383T;
        __adult(32); __vmonth(1); const z = s.view383;
        // 1. Партнёр переезжает вместе с героем — его взгляды те же.
        const P = __partner({ trust: 75, strain: 20, married: true }); P.cohabit = true; delete P.birthCountry; delete P.lastMove;
        __vmonth(1); memo383clear(); out.g0 = gapWith383(P); out.pa0 = __ax(personAxes383(P));
        P.country = 'no'; s.country = 'no'; memo383clear(); out.g1 = gapWith383(P); out.pa1 = __ax(personAxes383(P));
        s.country = 'ru'; P.country = 'ru'; memo383clear();
        // 2. Напряжение: разница ~.9, 10 лет — не выше stop + шаг, по году не больше cap, с годами слабее.
        const B = personAxes383(P);
        P.why27547 = []; P.inner.strain = 20; const tr = [], per = [];
        for (let y = 0; y < 10; y++) { for (let m = 0; m < 12; m++) { for (const a of C.axes) z.ax[a] = B[a] >= 0 ? -.9 : .9; __vmonth(1); } tr.push(Math.round(P.inner.strain * 10) / 10); }
        out.gap = gapWith383(P); out.tr = tr;
        P.inner.strain = 10; P.why27547 = []; const s10 = P.inner.strain;
        for (let m = 0; m < 12; m++) { for (const a of C.axes) z.ax[a] = B[a] >= 0 ? -.9 : .9; __vmonth(1); }
        out.late = Math.round((P.inner.strain - s10) * 100) / 100;
        // под стражей — нет
        const J = window.jailed303; window.jailed303 = p => p === P; P.inner.strain = 10; P.why27547 = [];
        for (let m = 0; m < 6; m++) __vmonth(1); out.jail = P.inner.strain - 10; window.jailed303 = J;
        // 3–4, мелочи: тексты.
        const th = []; for (const [k, v] of Object.entries(T.th)) if (Array.isArray(v)) th.push(...v);
        out.thQuotes = th.filter(x => /[«»]/.test(x)); out.thHome = T.th.home[0]; out.rich = T.th.saveRich.join(' ');
        out.open = JSON.stringify(T.open); out.why = JSON.stringify(T.why);
        const save = { ...z.ax }; for (const a of C.axes) z.ax[a] = 0; memo383clear();
        out.recMid = fill383(T.recFormedText, { L: '' }); out.recMidText = T.recFormedMid; out.recL = fill383(T.recFormedText, { L: 'традиции, вера' });
        z.ax.trad = .8; z.ax.faith = .7; memo383clear(); out.hero = heroBlock383(); out.papa = T.likeRole['Отец'];
        const Q = __partner({ trust: 80 }); for (const a of C.axes) z.ax[a] = 0; z.ax.trad = .9; memo383clear(); out.apart = personText383(Q);
        Object.assign(z.ax, save); memo383clear();
        // 382: оплата ниже нынешней — взгляды «work» > 1 не добавляют.
        if (typeof factors382 === 'function' && typeof K382 === 'object') {
          for (const a of C.axes) z.ax[a] = 0; z.ax.work = .9; memo383clear();
          const v = { country: s.country, city: residenceCity(), format: 'office', salary: Math.round((s.job?.salary || c().wage) * .5), profession: s.job?.profession };
          const F = factors382(K382.jobOffer, { ref: { kind: 'job', id: 'low383' }, q: { id: 'low383', status: 'offered', vacancy: v } });
          out.low = { paylow: F.some(f => /^x\.pay/.test(f.w)), w383work: F.filter(f => f.tag === 'work' && /^w383/.test(f.w)).map(f => f.mul) };
          Object.assign(z.ax, save); memo383clear();
        }
        // «копить»: счёт + вложения 378.
        const L378 = window.liq378; window.liq378 = () => c().cost * 10; const cash0 = s.cash; s.cash = 0;
        for (const a of C.axes) z.ax[a] = 0; z.ax.save = .8; memo383clear();
        out.saveLowWithInv = thCond383('saveLow'); out.meanWithInv = meaning383();
        window.liq378 = L378; out.saveLowNoInv = typeof L378 === 'function' ? null : thCond383('saveLow'); s.cash = cash0; Object.assign(z.ax, save); memo383clear();
        // move383.
        const here = residenceCity(), other = (cities[s.country] || []).map(x => x.name || x).find(x => x && x !== here) || 'X';
        out.mv = {
          pmSame: move383(K382?.partnerMove || { key: 'partnerMove' }, { q: { city2722: here } }),
          pmCity: move383(K382?.partnerMove || { key: 'partnerMove' }, { q: { city2722: other } }),
          remote: move383({ ctx: 'job' }, { q: { vacancy: { country: 'de', city: 'Берлин', format: 'remote' } } }),
          abroad: move383({ ctx: 'job' }, { q: { vacancy: { country: 'de', city: 'Берлин', format: 'abroad' } } }),
          city: move383({ ctx: 'job' }, { q: { vacancy: { country: s.country, city: other, format: 'city' } } })
        };
        out.r = [r383(.00031), r383(.0012345)];
        out.cfg = { lim: C.drift.lim, why382: C.why382, mid: C.love.mid };
        out.bad = __bad();
        return out;
      });
      if (r && r.none) console.log('—    11. без 383');
      else {
        check(r && !r.error && Math.abs(r.g0 - r.g1) < 1e-9 && JSON.stringify(r.pa0) === JSON.stringify(r.pa1), '11. партнёр переехал вместе с героем — его взгляды те же (страна, где вырос)', r && [r.g0, r.g1, r.pa0, r.pa1]);
        check(r && r.gap >= .8 && Math.max(...r.tr) <= 40 + 2.5 && r.tr.slice(1).every((x, i) => x - r.tr[i] <= 3.01), '11. разница ~.9 за 10 лет: напряжение не выше ~40, по году не больше 3', r && [r.gap, r.tr]);
        check(r && r.late >= 0 && r.late <= 3 * .5, '11. через 10 лет вместе вклад «взглядов» слабее', r && r.late);
        check(r && r.jail === 0, '11. партнёру под стражей напряжение от взглядов не идёт', r && r.jail);
        check(r && r.thQuotes && !r.thQuotes.length && /^Скучаю/.test(r.thHome) && !/лежат/.test(r.rich), '11. мысли — без «», от первого лица, не повторяют 378', r && [r.thQuotes, r.thHome, r.rich]);
        check(r && !/\{\|а\}/.test(r.open) && /<\|а>/.test(r.open) && /\{\|а\}/.test(r.why), '11. ссора 275.86 — <|а> (говорит партнёр), реплика 275.47 — {|а}', r && r.open);
        check(r && /взгляды: традиции, вера\.$/.test(r.recL) && /спокойные, без крайностей\.$/.test(r.recMidText), '11. «Взгляды сложились» — «…свои взгляды: {L}.», середина — своей фразой', r && [r.recL, r.recMidText]);
        check(r && /Вы держитесь за семью|Вера — часть вашей жизни/.test(r.hero || '') && !/Держится за семью/.test(r.hero || '') && r.papa === 'папа', '11. профиль героя — на «вы», «мама и папа»', r && r.hero);
        check(r && /^Расходитесь в главном: /m.test((r.apart || '').split('. ').find(x => /Расходитесь/.test(x)) || ''), '11. «Расходитесь в главном: …»', r && r.apart);
        if (r && r.low) check(r.low.paylow && !r.low.w383work.some(m => m > 1), '11. 382: оплата ниже — «work» > 1 от взглядов не добавляется', r.low);
        check(r && r.saveLowWithInv === false && r.meanWithInv >= 0, '11. «копить» — счёт и вложения 378 (мысль и смысл)', r && [r.saveLowWithInv, r.meanWithInv]);
        check(r && r.mv && r.mv.pmSame === 0 && r.mv.pmCity === .5 && r.mv.remote === 0 && r.mv.abroad === 1 && r.mv.city === .5, '11. move383: переезд партнёра — по городу плана, удалённая работа — не переезд', r && r.mv);
        check(r && r.r[0] === .0003 && r.r[1] === .0012, '11. точность осей — 1e-4', r && r.r);
        check(r && r.cfg.lim === undefined && r.cfg.why382 === undefined && r.cfg.mid === .2, '11. Cfg: без drift.lim и why382, love.mid .2', r && r.cfg);
        check(r && !(r.bad || []).length, '11. без NaN', r && r.bad);
      }
      check(!errors.length, '11. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
