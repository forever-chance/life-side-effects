// Проверки сборки 476 «Мечты и переломы II» (dreams476-data.js, dreams476.js, dreams476-win.js).
//   node tools/verify476_dreams.js            — с индексом цен 294
//   INF=off node tools/verify476_dreams.js    — без индекса
//   BASE=1 — index.html без dreams476*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, build414, text_audit, классы, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__dreams476On — s побайтово как без файлов 476 (с переломами 379 включёнными).
//  2. Посев детской мечты в 7–10 лет: запись, строка в «Целях», веса по увлечениям и родителям.
//  3. Пересмотр в 16–18 и около тридцати: окно через шлюз, держаться / отпустить / сделать целью 296.
//  4. Мечта сбылась: запись «Мечта сбылась», факт финала 309.
//  5. Переломы II: «Рано опустевший дом», «Шестьдесят», «Семьдесят» — окно 379, варианты, «Пустое гнездо» потом не приходит.
//  6. «А если бы…»: через годы после развилки — мысль 277.1 с честным «что было бы» и окно с «Траекторией».
//  7. Месяц не тратит Math.random; отрисовка, «Цели» и окна не пишут в s.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO476 = INDEX0.replace(/<script src="dreams476(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO476 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 476, gender = 'f', on = true, index = INDEX, startAge = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__turn379On = 1; window.__mir342On = 1; window.__vol348On = 1; if (on) { window.__dreams476On = 1; window.__fork439On = 1; } }, on);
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
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.__title = () => (document.querySelector('#modal')?.open ? (document.querySelector('#modal h2, #modal h3')?.textContent || '').trim() : '');
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    // Месяц 476 без хода времени: тик вперёд и проход month476.
    window.__m476 = (n = 1) => { for (let i = 0; i < n; i++) { s.clock.ticks++; month476(); } };
    window.__kid = (role, age, g, city) => { const p = person(role, age, g, s.country); p.role = role; p.alive = true; p.age = age; p.gender = g; p.country = s.country; p.city18 = city || residenceCity(); p.bio27 = { parents: ['player'], born: s.clock.ticks - age * 12 }; s.people.push(p); return p; };
  }, [seed, country, gender, startAge]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без dreams476*.js' : 'код: dreams476*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('dreams476-data.js'), j = order.indexOf('dreams476.js'), w57 = order.indexOf('work457.js'), f90 = order.indexOf('fixes27590-data.js');
    const w = order.indexOf('dreams476-win.js'), g = order.indexOf('gate277b.js'), ww = order.indexOf('work457-win.js');
    check(d > w57 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. dreams476-data.js и dreams476.js — после work457.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    check(w > ww && w < g, '0. dreams476-win.js — после work457-win.js, до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(['dreams476.js', 'dreams476-data.js', 'dreams476-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const ld = D('launch414-data.js'), cm = D('offline-worker.js').match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)'/), lm = ld.match(/cache:'317\.(\d+)'/);
    check(!!cm && +cm[1] >= 326 && !!bm && +bm[1] >= 476 && !!lm && lm[1] === cm[1], '0. кэш 317.326+ и build414 — 476+', [cm && cm[0], bm && bm[0], lm && lm[0]]);
    check(require('./lib/ver454').dv(INDEX0, 326), '0. director277-data.js?v — номер кэша (317.326+)');
    const ta = D('tools/text_audit.py');
    check(/LIVE_DATA = \{[^}]*'dreams476-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'dreams476-data\.js'/.test(ta), '0. dreams476-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(/dreams476: 476/.test(D('tools/order_check.js')), '0. LATE.dreams476 = 476');
    const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
    for (const f of ['dreams476.js', 'dreams476-win.js']) {
      const code = D(f), ast = acorn.parse(code, { ecmaVersion: 2022 }), src = code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(code), '0. ' + f + ': без Math.random и lookbehind');
    }
    check(!/\(\?<[!=]/.test(D('dreams476-data.js')), '0. данные без lookbehind');
    const dd = D('director277-data.js');
    check(/pendingClass277\.dream476='answer'/.test(dd) && /fn:'dreams476i'/.test(dd) && /thought277\.own\.fork476/.test(dd) && /freqTable277\.dreams476/.test(dd), '0. классы окна, записей, мысли и частоты — director277-data.js');
    check(/delete F\.dreams476/.test(D('dreams476.js')), '0. продолжение 274 снимает s.dreams476');
    check(/(Текущая сборка —|до неё) 476/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-476.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/dreams/texts-476.md')), '0. CLAUDE.md, CHANGES-476.txt, копия текстов');
    check(/'476'/.test(D('ui453-data.js')), '0. строка в whatsNew453');
  }
  if (ONLY && [...ONLY].every(x => x === '0')) { console.log(`\n${pass} ok, ${fail} FAIL`); process.exit(fail ? 1 : 0); }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const run = async (index, mode) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4761, startAge: mode === 'kid' ? '0' : '18' });
        const r = await ev(pg, mode => {
          delete s.savedAt;
          if (mode === 'old') { __adult(59); }
          if (mode === 'kid') { s.age = 8; }
          for (let i = 0; i < 30; i++) __month();
          render(); try { goalsMenu296(); __close(); } catch (e) {} delete s.savedAt;
          return { snap: SNAP(), z: !!s.dreams476 };
        }, mode);
        await ctx.close(); return { r, errors };
      };
      for (const mode of ['young', 'old', 'kid']) {
        const a = await run(INDEX0, mode), b = await run(NO476, mode);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__dreams476On (' + mode + ', 30 месяцев) — s побайтово как без файлов 476', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет (' + mode + ')', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4762 });
      const r = await ev(pg, () => {
        if (typeof month476 !== 'function') return { none: true };
        s.age = 8; s.job = null; s.hobbies = { music: { sessions: 3 } };
        const w0 = seedW476('band'); s.hobbies = {}; const w1 = seedW476('band'); s.hobbies = { music: { sessions: 3 } };
        const L0 = s.log.length;
        month476(); const init = !!s.dreams476 && s.dreams476.d == null;
        __m476(30);
        const z = s.dreams476, d = z.d;
        const rec = s.log.slice(0, s.log.length - L0).find(e => /^Детская мечта · /.test(e.title));
        const html = goalsHTML296();
        render(); const snap = SNAP(); render(); goalsHTML296(); const s1 = SNAP(); goalsMenu296(); const menu = __modal(); __close(); const same = SNAP() === snap; const dif = same ? null : [__diff(snap, s1), __diff(s1, SNAP())];
        return { init, d, rec: rec && { title: rec.title, text: rec.text }, html: /dream476/.test(html) && html.includes(T476.name[d?.k]), menu: menu.toLowerCase().includes('детская мечта'), menuText: menu.slice(0, 400), w0, w1, same, dif };
      });
      check(r && !r.none && r.init, '2. первый месяц — только снимок', r);
      check(r && r.d && r.d.k && r.d.a0 >= 7 && r.d.a0 <= 10 && r.d.st === 'on', '2. в 7–10 лет появилась детская мечта', r && r.d);
      check(r && r.rec && /[а-яё]/.test(r.rec.text), '2. запись «Детская мечта · …»', r && r.rec);
      check(r && r.html && r.menu, '2. строка «Детская мечта» — в профиле и в окне «Цели»', r);
      check(r && r.w0 > r.w1, '2. увлечение музыкой поднимает «свою группу»', r && [r.w0, r.w1]);
      check(r && r.same, '2. отрисовка и окно «Цели» не пишут в s');
      check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4763 });
      const r = await ev(pg, () => {
        if (typeof month476 !== 'function') return { none: true };
        const out = {};
        const z = st476(); z.init = 0; z.d = { k: 'doctor', t0: s.clock.ticks - 120, a0: 8, cc0: s.country, city0: residenceCity(), dogs0: [], st: 'on' }; z.rv = {};
        s.job = null;
        // Первый пересмотр — в 16–18.
        s.age = 18; __room();
        for (let i = 0; i < 20 && !(s.pending || []).some(q => q.type === 'dream476'); i++) __m476(1);
        out.q1 = (s.pending || []).some(q => q.type === 'dream476');
        resolvePending(); out.title1 = __title(); out.labels1 = __labels(); out.text1 = __modal();
        out.goal1 = __btn(/^Сделать целью/);
        const m0 = s.mood, L0 = s.log.length;
        out.click1 = __click(/^Держаться/); out.st1 = z.d.st; out.rec1 = s.log.length > L0 ? s.log[0].title : null; out.dm1 = s.mood - m0;
        // Второй — около тридцати: сделать целью.
        const snap = SNAP();
        s.age = 30; __close(); __room();
        for (let i = 0; i < 20 && !(s.pending || []).some(q => q.type === 'dream476'); i++) __m476(1);
        resolvePending(); out.title2 = __title(); out.goal2 = __btn(/^Сделать целью/);
        out.click2 = __click(/^Сделать целью/); out.st2 = s.dreams476.d.st; out.goals = (s.goals296?.list || []).map(g => g.key); out.rec2 = s.log[0]?.text;
        // Или отпустить — горько.
        s = JSON.parse(snap); __close(); s.age = 30; __room();
        for (let i = 0; i < 20 && !(s.pending || []).some(q => q.type === 'dream476'); i++) __m476(1);
        resolvePending(); const m1 = s.mood; out.click3 = __click(/^Отпустить/); out.st3 = s.dreams476.d.st; out.dm3 = s.mood - m1;
        out.row = goalsHTML296();
        return out;
      });
      check(r && !r.none && r.q1 && r.title1 === 'Детская мечта', '3. в 18 — окно пересмотра «Детская мечта» через очередь', r);
      check(r && r.labels1?.some(l => /^Держаться/.test(l)) && r.labels1?.some(l => /^Отпустить/.test(l)) && r.goal1, '3. варианты: держаться, сделать целью, отпустить', r && r.labels1);
      check(r && r.click1 && r.st1 === 'keep' && /^Детская мечта · Стать врачом$/.test(r.rec1 || '') && r.dm1 === 1, '3. «Держаться» — мечта остаётся, запись, настроение +1', r);
      check(r && r.goal2 && !r.goal2.disabled && r.click2 && r.st2 === 'goal' && r.goals?.includes('work'), '3. в тридцать — «Сделать целью» ставит цель 296 «Перемены в работе»', r);
      check(r && r.click3 && r.st3 === 'let' && r.dm3 === -1 && !/dream476/.test(r.row || ''), '3. «Отпустить» в тридцать — горчит (−1), строки в «Целях» больше нет', r);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4764 });
      const r = await ev(pg, () => {
        if (typeof month476 !== 'function') return { none: true };
        const out = {};
        const z = st476(); z.init = 0; z.d = { k: 'doctor', t0: s.clock.ticks - 200, a0: 8, cc0: s.country, city0: residenceCity(), dogs0: [], st: 'keep' };
        s.age = 31; __room(); s.job = generateJob(); s.job.title = 'Врач-терапевт';
        const L0 = s.log.length; __m476(1);
        out.st = z.d.st; out.rec = s.log.length > L0 ? { title: s.log[0].title, text: s.log[0].text } : null;
        let f = []; try { f = facts309(life309(s, s)) || []; } catch (e) { out.err = String(e); }
        out.fact = (f.find(x => x.k === 'dream476') || {}).text || '';
        // Море: поездка к морю.
        z.d = { k: 'sea', t0: s.clock.ticks - 10, a0: 8, cc0: 'ru', city0: 'Москва', dogs0: [], st: 'on' };
        s.travel52 = { trips: [{ status: 'completed', closed: s.clock.ticks, country: 'es', city: 'Барселона' }] };
        out.seaPlace = typeof seaPlace435 === 'function' && seaPlace435('es', 'Барселона');
        __m476(1); out.sea = z.d.st;
        return out;
      });
      check(r && !r.none && r.st === 'done' && /^Мечта сбылась · Стать врачом$/.test(r.rec?.title || ''), '4. работа врачом — «Мечта сбылась»', r);
      check(r && /В 8 лет вы мечтали стать врачом/.test(r.fact), '4. факт финала 309', r && [r.fact, r.err]);
      check(r && (!r.seaPlace || r.sea === 'done'), '4. поездка к морю — мечта «увидеть море» сбылась', r);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const EXP = { nestE: { age: 35, head: /^Рано опустевший дом/, rec: 'Дом опустел рано' }, t60: { age: 60, head: /^Шестьдесят: что дальше/, rec: 'Шестьдесят лет' }, t70: { age: 71, head: /^Семьдесят/, rec: 'Семьдесят лет' } };
      for (const [k, E] of Object.entries(EXP)) {
        const { pg, ctx, errors } = await page(browser, { seed: 4765 });
        const r = await ev(pg, ([k, age]) => {
          if (typeof cond476 !== 'function') return { none: true };
          const out = {};
          __adult(age);
          const other = (cities[s.country] || []).find(x => x !== residenceCity()) || residenceCity();
          const kid = __kid(k === 'nestE' ? 'Сын' : 'Дочь', k === 'nestE' ? 19 : age - 28, k === 'nestE' ? 'm' : 'f', other);
          if (k === 'nestE') { s.parents303 = s.parents303 || {}; s.parents303.kids = { [kid.id]: { out: s.clock.ticks - 2 } }; }
          window.__dreams476On = 0; out.off = cond379(k); window.__dreams476On = 1;
          out.cond = !!cond379(k);
          const z = st379(); z.init = 0; z.mt = null; z.plan = { k, t: s.clock.ticks, at: s.clock.ticks }; s.pending = []; __room();
          month379(); out.q = (s.pending || []).some(q => q.type === 'turn379');
          resolvePending(); out.title = __title(); out.labels = __labels();
          const L0 = s.log.length;
          out.click = __click(/^(Привыкать|Жить, как|Ценить)/); out.rec = s.log.length > L0 ? s.log[0].title : null;
          out.done = (s.turn379.done[k] || []).length;
          if (k === 'nestE') { s.age = 45; out.nestAfter = cond379('nest'); }
          out.max = turn379Cfg.max;
          return out;
        }, [k, E.age]);
        check(r && !r.none && r.off === null && r.cond, '5. ' + k + ': повод — только с __dreams476On', r);
        check(r && r.q && E.head.test(r.title || '') && r.labels?.length >= 3, '5. ' + k + ': окно перелома через очередь, варианты', r);
        check(r && r.click && r.rec === E.rec && r.done === 1, '5. ' + k + ': «оставить как есть» — запись «' + E.rec + '»', r);
        if (k === 'nestE') check(r && r.nestAfter === null, '5. после раннего «опустевшего дома» «Пустое гнездо» не приходит', r);
        check(r && r.max === 6, '5. за жизнь — до шести переломов', r && r.max);
        check(errors.length === 0, '5. ' + k + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4766 });
      const r = await ev(pg, () => {
        if (typeof forkMonth476 !== 'function') return { none: true };
        const out = {};
        __adult(40);
        const t = s.clock.ticks;
        s.forks306 = s.forks306 || { list: [], seq: 0 };
        const P = person('Бывший партнер', 41, s.gender === 'f' ? 'm' : 'f', s.country); P.role = 'Бывший партнер'; P.alive = true; P.age = 41; s.people.push(P);
        s.forks306.list.push({ i: 901, k: 'split|x', kind: 'split', t: t - 96, y: s.year - 8, a: 32, by: 'player', who: [P.id], pick: {}, alt: [] });
        s.forks306.list.push({ i: 902, k: 'job|x', kind: 'job', t: t - 30, y: s.year - 2, a: 37, by: 'player', pick: {}, alt: [] });
        const z = st476(); z.init = 0; z.mt = null;
        cfg476.fork.p = 99;
        const stop = __rand(); out.got = forkMonth476(z, t); out.rnd = stop();
        out.fk = z.fk; out.done = z.fkDone.slice();
        out.view = !!forkView476(s.forks306.list[0]);
        const C = thoughtCands476(); out.cand = C.length; out.text = C[0] ? C[0].make().text : '';
        if (z.fk) {
          out.acts = acts2771({ src: 'fork476', i: z.fk.i }).map(a => a.label);
          acts2771({ src: 'fork476', i: z.fk.i })[0].fn(); out.title = __title(); out.labels = __labels(); out.modal = __modal(); __close();
        }
        // Развилка, которой меньше пяти лет, не вспоминается.
        out.young = forkCands476({ fkDone: [] }, t).map(r => r.i);
        return out;
      });
      check(r && !r.none && r.rnd === 0, '6. месяц «А если бы…» не тратит Math.random', r);
      check(r && r.young && !r.young.includes(902) && r.young.includes(901), '6. вспоминается развилка 5–15 лет назад, свежая — нет', r && r.young);
      check(r && (r.got ? !!r.fk?.what : !r.view), '6. мысль появляется только с честным «что было бы»', r);
      if (r && r.fk) {
        check(r.cand === 1 && /[а-яё]/.test(r.text), '6. мысль 277.1 «А если бы…»', r);
        check(r.title === 'А если бы…' && r.labels?.some(l => /Траектори/.test(l)) && r.modal.includes(r.fk.what.slice(0, 20)), '6. окно развилки: что было бы и «Траектория»', r);
      }
      check(errors.length === 0, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4767, startAge: '0' });
      const r = await ev(pg, () => {
        if (typeof month476 !== 'function') return { none: true };
        s.age = 9; const out = {};
        const stop = __rand(); month476(); __m476(24); out.rnd = stop();
        out.d = !!s.dreams476?.d;
        render(); try { profile05(); } catch (e) {} const snap = SNAP(); render(); goalsHTML296(); try { profile05(); } catch (e) {} out.same = SNAP() === snap; if (!out.same) out.dif = __diff(snap, SNAP());
        return out;
      });
      check(r && !r.none && r.rnd === 0 && r.d, '7. месяц 476 не тратит Math.random (мечта появилась)', r);
      check(r && r.same, '7. отрисовка и профиль не пишут в s', r);
      check(errors.length === 0, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
