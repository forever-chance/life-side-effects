// Проверки сборки 493 «Взгляды II» (views493-data.js, views493.js).
//   node tools/verify493_views.js            — с индексом цен 294
//   INF=off node tools/verify493_views.js    — без индекса
//   BASE=1 — index.html без файлов 493: проверки нового поведения падают.   ONLY=0,2 — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__views493On — s побайтово как без файлов (Россия, 18 лет, 24 месяца).
//  2. Дрейф людей от новостей 333: закон о браке сдвигает оси человека его страны; отрисовка не пишет в s.
//  3. Подросток и родители 289: расхождение взглядов — напряжение и запись «Спор о взглядах · Мама».
//  4. Свадьба 359: «Обряд по вере / Без обряда»; без обряда — запись и напряжение верующего партнёра.
//  6. С флагом: 36 месяцев (Турция) без NaN и ошибок, отрисовка не пишет в s.
//  5. Акция 445: «если задержат, уволят — N%» = исход; уволили — история работ, поиск 305; прогноз = факт.
//  7. Увольнение после двадцатого решения 445, история компании, разрешение 174, удалённая работа из другой страны.
//  8. ОАЭ: уволили приезжего — выходное пособие 411, прогноз = факт.
//  9. Дрейф 333 без ступенек (закон старше 20 лет, возраст 30/50), без дрейфа у родителя внутри 383 (depth > 0).
// 10. Обряд: «Обряда не было, хотя …» — о том, с кем свадьба; давняя свадьба без обряда не задевает следующую.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="views493(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 493, gender = 'm', on = true, base = false, age = '18', flags = [] } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__views493On = 1; window.__views445On = 1; window.__view383On = 1; }, on);
  if (flags.length) await ctx.addInitScript(fl => { for (const f of fl) window[f] = 1; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  // Разные зёрна — разный Date.now у «Родиться»: иначе visualSeed33 и все броски h2752 у жизней одинаковые.
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Переезд «как будто сейчас»: страна, город, история проживания, разрешение (как verify332).
    window.__moveTo = cc => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  });
  return { pg, ctx, errors };
}



(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('views493-data.js'), j = order.indexOf('views493.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > order.indexOf('fixes487.js') && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && order.indexOf('views445.js') < d && order.indexOf('childhood289.js') < d && order.indexOf('wedding359.js') < d, '0. views493 — после fixes487.js и систем 289/359/383/445, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['views493.js', 'views493-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по порядку');
    const V = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || V.cache(D('offline-worker.js'), 351), '0. кэш life-offline-317.351 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 493 && +b414[3] === cache, '0. build414 — сборка 493 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /fn:'views493'/.test(dd) && V.dv(INDEX0, 351), '0. director277-data.js: записи 493, ?v по кэшу');
    check(BASE || /LIVE_DATA = \{[^}]*'views493-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'views493-data\.js'/.test(D('tools/text_audit.py')), '0. views493-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /views493:\s*493/.test(D('tools/order_check.js')), '0. order_check: LATE.views493');
    const src = BASE ? '' : ['views493.js', 'views493-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || /493/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-493.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/views/texts-493.md')), '0. CLAUDE.md, CHANGES-493.txt, тексты для владелицы');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 493' : 'код: файлы 493') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__views493On — s побайтово как без файлов 493 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4932 });
      const r = await ev(pg, () => {
        __adult(); __month(); __month();
        const p = s.people.find(x => x.alive !== false && x.id !== 'player' && x.age >= 18 && x.age < 30) || s.people.find(x => x.alive !== false && x.id !== 'player');
        if (!p) return { noP: 1 };
        p.country = s.country;
        const before = personAxes383(p).trad; Z493.t = null; Z493.ev.clear();
        const real = all333, ym = s.year * 12 + s.clock.month - 60;
        all333 = cc => cc === s.country ? [{ id: 'test493|marry', kind: 'marry', v: 'marry', ay: Math.floor(ym / 12), am: ym % 12, cc }] : real(cc);
        const a = SNAP(), done = __rand();
        const after = personAxes383(p).trad, hero = heroAxes383().trad; const dbg = { laws: laws493(s.country), d: drift493(p), live: live493(), pc: p.country, sc: s.country, ym: nowYM493() };
        render();
        const n = done(), same = a === SNAP();
        all333 = real;
        return { before, after, n, same, age: p.age, hero, dbg };
      });
      check(r && !r.noP && r.after < r.before - .02, '2. закон о браке 5 лет назад — у человека этой страны ось «традиции» ниже', r);
      check(r && r.same && r.n === 0, '2. дрейф только читается: s не меняется, Math.random не тратится', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4933 });
      const r = await ev(pg, () => {
        __adult(); __month();
        s.age = 16; s.housing.mode = 'parents';
        const par = homeParents289();
        if (!par.length) return { noPar: 1, mode: s.housing.mode, ps: parents289().length };
        const P = par.find(x => x.gender === 'f') || par[0];
        par.forEach(x => { x.tension289 = 10; delete x.tensionHi289; });
        const realH = heroAxes383, realP = B493.personAxes383;
        heroAxes383 = () => ({ work: 0, trad: -.9, world: .6, save: 0, faith: -.6, trust: 0 });
        B493.personAxes383 = () => ({ work: 0, trad: .7, world: -.5, save: 0, faith: .6, trust: 0 });
        const t0 = P.tension289, L0 = s.log[0];
        const st = s.child289 || {};
        // база: без обёртки 493
        const base = B493.teenDrift289; base(st, s.clock.ticks);
        const tBase = P.tension289; P.tension289 = t0;
        teenDrift289(st, s.clock.ticks);
        const tNew = P.tension289;
        const rec = s.log[0] !== L0 ? s.log[0] : null;
        const L1 = s.log[0]; P.tension289 = t0; teenDrift289(st, s.clock.ticks);
        const again = s.log[0] !== L1;
        heroAxes383 = realH; B493.personAxes383 = realP;
        return { tBase, tNew, rec: rec && { title: rec.title, text: rec.text }, again };
      });
      check(r && !r.noPar && r.tNew > r.tBase + .3, '3. расхождение взглядов — напряжение «родитель — подросток» растёт', r);
      check(r && r.rec && /^Спор о взглядах · (Мама|Папа)$/.test(r.rec.title) && /опять заговорил/.test(r.rec.text), '3. запись «Спор о взглядах · Мама»', r);
      check(r && r.again === false, '3. запись о том же родителе — не чаще раза в год', r);
      check(errors.length === 0, '3. без ошибок', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4934 });
      const r = await ev(pg, () => {
        __adult(); __month();
        let P = currentPartner();
        if (!P) { P = s.people.find(x => x.alive !== false && x.id !== 'player' && x.age >= 18 && x.gender !== s.gender); if (!P) return { noP: 1 }; P.role = 'Партнер'; P.cohabit = true; P.married = false; }
        P.inner = P.inner || {}; P.inner.strain = 10;
        const realP = B493.personAxes383, realH = heroAxes383;
        B493.personAxes383 = p => p && p.id === P.id ? { work: 0, trad: .6, world: 0, save: 0, faith: .8, trust: 0 } : realP(p);
        heroAxes383 = () => ({ work: 0, trad: -.4, world: 0, save: 0, faith: -.5, trust: 0 });
        s.wed359 = s.wed359 || { v: 359, t0: s.clock.ticks, eng: null, fun: {}, mix: {}, hy: {}, dt: {}, pt: {} };
        s.wed359.eng = { pid: P.id, t: s.clock.ticks, at: s.clock.ticks + 4, fmt: 'sign', guests: [], pay: 'month', price: 0, ok: true, st: 'eng', n: 0, cc: s.country };
        if (!engP359()) return { noEng: 1 };
        Z493.t = null; if (typeof memo383clear === 'function') memo383clear();
        wedMenu359();
        const labs = [...document.querySelectorAll('#modal button')].map(b => b.textContent);
        const no = [...document.querySelectorAll('#modal button')].find(b => /Без обряда/.test(b.textContent));
        if (no) no.click();
        const rite = s.wed359.eng.rite493;
        const labs2 = [...document.querySelectorAll('#modal button')].map(b => b.textContent);
        if ($('#modal').open) closeModal();
        const txt = wedFaith445();
        const st0 = P.inner.strain;
        const W = s.wed359.eng; W.at = s.clock.ticks;
        const L0 = s.log[0];
        try { wedDay359(W); } catch (e) { return { err: String(e).slice(0, 200) }; }
        const recs = s.log.slice(0, Math.max(0, s.log.indexOf(L0))).map(e => e.title + ': ' + e.text);
        const st1 = P.inner.strain;
        B493.personAxes383 = realP; heroAxes383 = realH;
        return { labs: labs.filter(x => /обряд/i.test(x)), rite, labs2: labs2.filter(x => /обряд/i.test(x)), txt, st0, st1, recs, wst: W.st };
      });
      check(r && !r.noP && !r.noEng && r.labs && r.labs.some(x => /Обряд по вере/.test(x)) && r.labs.some(x => /Без обряда/.test(x)), '4. в окне свадьбы — «Обряд по вере» и «Без обряда»', r);
      check(r && r.rite === 'no' && r.labs2 && r.labs2.some(x => /✓ Без обряда/.test(x)), '4. «Без обряда» — выбор запомнен, окно открылось снова', r);
      check(r && /Обряда не было/.test(r.txt || '') && r.recs && r.recs.some(x => /Обряда не было/.test(x)), '4. запись свадьбы — без обряда', r);
      check(r && r.wst === 'done' && r.st1 > r.st0, '4. без обряда — напряжение верующего партнёра', r);
      check(errors.length === 0, '4. без ошибок', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4935 });
      const r = await ev(pg, () => {
        __adult();
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.workHours = 40;
        __month(); __month();
        if (!s.job) return { noJob: 1 };
        cfg445.risk[s.country] = { s: [[1990, .99]], c: 'C' };
        s.view383 = s.view383 || {}; s.view383.ax = { work: 0, trad: -.8, world: 0, save: 0, faith: -.6, trust: 0 }; s.view383.f = s.clock.ticks - 1;
        const real = all333;
        all333 = cc => cc === s.country ? [{ id: 'test493|marry', kind: 'marry', v: 'marry', ay: Math.floor((s.year * 12 + s.clock.month) / 12), am: (s.year * 12 + s.clock.month) % 12, cc }] : real(cc);
        const q = { type: 'views445', k: 'law', e: 'test493|marry', t: s.clock.ticks };
        s.pending = [q];
        const pFire = fire493(risk445());
        const done = __rand();
        resolvePending();
        const btn = [...document.querySelectorAll('#modal button')].find(b => b.textContent.includes('Выйти на акцию'));
        const txt = btn ? btn.textContent : '';
        const jail = chance436('445|rally|' + q.e + '|' + q.t, risk445()).ok;
        const fireOk = jail && h2752('493|fire|' + q.e + '|' + q.t) < pFire;
        const emp0 = path16().experience.employment.length;
        if (btn) btn.click();
        if ($('#modal').open) closeModal();
        all333 = real;
        const n = done();
        const fired = !s.job, e = path16().experience.employment.at(-1), emp1 = path16().experience.employment.length;
        // прогноз = факт после нажатия
        s.pending = []; try { thought277.auto.base = 0; } catch (x) {}
        const F = forecast27514(3).map(f => Math.round(f.cash));
        const gen = s0 => { let a = s0 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
        const R0 = Math.random; Math.random = __calm(gen(93)); const fact = [];
        try { for (let k = 0; k < 3; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R0; }
        const search = !!path16().search;
        // 5б: снова работа, новое окно, бросок увольнения «выпал» — уволили наверняка
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.workHours = 40;
        all333 = cc => cc === s.country ? [{ id: 'test493|marry2', kind: 'marry', v: 'marry', ay: Math.floor((s.year * 12 + s.clock.month) / 12), am: (s.year * 12 + s.clock.month) % 12, cc }] : real(cc);
        const q2 = { type: 'views445', k: 'law', e: 'test493|marry2', t: s.clock.ticks }; s.pending = [q2];
        const hk = h493; h493 = () => 0;
        const jail2 = chance436('445|rally|' + q2.e + '|' + q2.t, risk445()).ok;
        resolvePending();
        const b2 = [...document.querySelectorAll('#modal button')].find(b => b.textContent.includes('Выйти на акцию'));
        if (b2) b2.click(); if ($('#modal').open) closeModal();
        h493 = hk; all333 = real;
        const e2 = path16().experience.employment.at(-1);
        const forced = { jail2, fired: !s.job, reason: e2 && e2.reason, rec: s.log.slice(0, 3).map(x => x.title) };
        return { forced, txt, pFire, jail, fireOk, fired, rec: e && { type: e.type, reason: e.reason }, added: emp1 - emp0, n, F, fact, search, why: e && typeof whyWork415 === 'function' ? whyWork415(e) : '' };
      });
      check(r && !r.noJob && !r.noWin && /уволят — \d+%/.test(r.txt) && r.txt.includes(Math.round(r.pFire * 100) + '%'), '5. на кнопке «Выйти на акцию» — «если задержат, уволят — N%»', r);
      check(r && !r.noJob && !r.noWin && r.fired === r.fireOk && (!r.fireOk || (r.rec.type === 'redundancy' && r.rec.reason === 'protest493' && r.added === 1)), '5. число = исход: уволили только при задержании и броске; запись в истории работ', r);
      check(r && r.forced && (!r.forced.jail2 || (r.forced.fired && r.forced.reason === 'protest493' && r.forced.rec.some(t => /^Уволили · /.test(t)))), '5б. задержали и бросок выпал — уволили, запись «Уволили · …»', r && r.forced);
      check(r && (!r.fireOk || (r.search && /уволили/.test(r.why))), '5. уволили — поиск 305 включился, «Трудовая история» знает причину', r);
      check(r && r.n === 0, '5. окно и ответ не тратят Math.random', r && r.n);
      check(r && r.F && r.F.every((x, i) => Math.abs(x - r.fact[i]) <= 1), '5. прогноз = факт 3 месяца после ответа', r && { F: r.F, fact: r.fact });
      check(errors.length === 0, '5. без ошибок', errors);
      await ctx.close();
    }
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4936, country: 'tr' });
      const r = await ev(pg, () => { __adult(); for (let i = 0; i < 36; i++) __month(); const a = SNAP(); render(); return { bad: __bad(), same: a === SNAP(), F: forecast27514(2).length }; });
      check(r && r.bad && r.bad.length === 0 && r.same && r.F === 2, '6. с флагом 493: 36 месяцев без NaN, отрисовка не пишет в s', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }
    // 7–10 — рецензия 493: увольнение после двадцатого решения, разрешение 174, удалённая работа, ОАЭ (выходное пособие 411
    // и прогноз), дрейф без ступенек, обряд — у той помолвки и того партнёра.
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4937 });
      const r = await ev(pg, () => {
        __adult(); __month(); __month();
        const out = {};
        const real = all333, hk = h493;
        cfg445.risk[s.country] = { s: [[1990, .99]], c: 'C' };
        s.view383 = s.view383 || {}; s.view383.ax = { work: 0, trad: -.8, world: 0, save: 0, faith: -.6, trust: 0 }; s.view383.f = s.clock.ticks - 1;
        const law = id => { all333 = cc => cc === s.country ? [{ id, kind: 'marry', v: 'marry', ay: Math.floor((s.year * 12 + s.clock.month) / 12), am: (s.year * 12 + s.clock.month) % 12, cc }] : real(cc); };
        const rally = id => {
          law(id); const q = { type: 'views445', k: 'law', e: id, t: s.clock.ticks }; s.pending = [q];
          const jail = chance436('445|rally|' + id + '|' + q.t, risk445()).ok;
          resolvePending();
          const b = [...document.querySelectorAll('#modal button')].find(x => x.textContent.includes('Выйти на акцию'));
          const txt = b ? b.textContent : '';
          if (b) b.click(); if ($('#modal').open) closeModal();
          all333 = real; return { jail, txt };
        };
        const newJob = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.workHours = 40; try { company18(); } catch (e) {} };
        // 7а. В списке s.views445.acts уже 20 решений — увольнение всё равно случается.
        newJob();
        const z = s.views445 ??= { v: 445 }; z.acts = Array.from({ length: 20 }, (_, i) => ({ t: i, k: 'marry', how: 'quiet', pro: true }));
        h493 = () => 0;
        const a1 = rally('test493|acts');
        out.acts = { jail: a1.jail, fired: !s.job, n: z.acts.length, last: z.acts.at(-1)?.how, reason: path16().experience.employment.at(-1)?.reason };
        // 7б. История компании и часы прежней работы.
        const e = path16().experience.employment.at(-1);
        out.hist = { coHist: (e?.companyHistory || []).some(h => h.protest493 && h.type === 'redundancy') };
        // 7в. Разрешение на работу по этому месту — «Срок на поиск работы» (174), со своими словами.
        newJob(); s.job.application45 = 'app493';
        const x = path16(); x.jobApplications.push({ id: 'app493', status: 'employed', vacancy: { title: s.job.title, city: residenceCity(), country: s.country } });
        x.permits.push({ country: s.country, basis: 'work', source: 'app493', work: true, study: true, expires: s.clock.ticks + 120 });
        const L0 = s.log[0];
        const a2 = rally('test493|permit');
        const pm = x.permits.find(p => p.source === 'app493' && p.basis === 'work'), js = x.permits.find(p => p.jobSearch68 && p.source === 'app493');
        const recs = s.log.slice(0, Math.max(0, s.log.indexOf(L0))).map(e => e.title + ': ' + e.text);
        out.permit = { jail: a2.jail, fired: !s.job, expired: pm && pm.expires <= s.clock.ticks, search: !!js, app: x.jobApplications.find(a => a.id === 'app493')?.status, rec: recs.find(t => /^Срок на поиск работы/.test(t)) || '' };
        // 7г. Удалённая работа на работодателя из другой страны — за задержание здесь не увольняют.
        newJob(); s.job.format = 'remote'; s.job.remote336 = { emp: s.country === 'de' ? 'nl' : 'de', wp: { country: 'de', city: 'Берлин' }, mul: 1, t: s.clock.ticks - 5, cc: s.country };
        const pR = fire493(risk445());
        const a3 = rally('test493|remote');
        out.remote = { p: pR, txt: a3.txt, jail: a3.jail, job: !!s.job };
        h493 = hk;
        return out;
      });
      check(r && r.acts && (!r.acts.jail || (r.acts.fired && r.acts.reason === 'protest493' && r.acts.n === 20 && r.acts.last === 'jail')), '7а. двадцать прежних решений в s.views445.acts — увольнение всё равно случается', r && r.acts);
      check(r && r.hist && r.hist.coHist, '7б. уволили — строка в истории компании', r && r.hist);
      check(r && r.permit && (!r.permit.jail || (r.permit.fired && r.permit.expired && r.permit.search && r.permit.app === 'ended' && /увольнения/.test(r.permit.rec) && !/сокращения/.test(r.permit.rec))), '7в. разрешение на работу по этому месту кончается — «Срок на поиск работы» после увольнения (174)', r && r.permit);
      check(r && r.remote && r.remote.p === 0 && !/уволят/.test(r.remote.txt) && r.remote.job, '7г. удалённо на работодателя из другой страны — ни подсказки, ни увольнения', r && r.remote);
      check(errors.length === 0, '7. без ошибок', errors);
      await ctx.close();
    }
    if (want(8)) {
      // ОАЭ: герой-приезжий (не гражданин) уволен после задержания — выходное пособие 411 в прогнозе = факт.
      const { pg, ctx, errors } = await page(browser, { seed: 4938, flags: ['__money411On'] });
      const r = await ev(pg, () => {
        __adult(); __moveTo('ae'); __month();
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.3); s.workHours = 40; s.job.tenure = 3;
        __month(); __month();
        if (!s.job) return { noJob: 1 };
        cfg445.risk.ae = { s: [[1990, .99]], c: 'C' };
        s.view383 = s.view383 || {}; s.view383.ax = { work: 0, trad: -.8, world: 0, save: 0, faith: -.6, trust: 0 }; s.view383.f = s.clock.ticks - 1;
        const real = all333, hk = h493;
        all333 = cc => cc === s.country ? [{ id: 'test493|ae', kind: 'marry', v: 'marry', ay: Math.floor((s.year * 12 + s.clock.month) / 12), am: (s.year * 12 + s.clock.month) % 12, cc }] : real(cc);
        const q = { type: 'views445', k: 'law', e: 'test493|ae', t: s.clock.ticks }; s.pending = [q];
        const jail = chance436('445|rally|' + q.e + '|' + q.t, risk445()).ok;
        const law = typeof eosLaw411 === 'function' ? eosLaw411(s.job) : null;
        h493 = () => 0;
        resolvePending();
        const b = [...document.querySelectorAll('#modal button')].find(x => x.textContent.includes('Выйти на акцию'));
        if (b) b.click(); if ($('#modal').open) closeModal();
        h493 = hk; all333 = real;
        const fired = !s.job;
        s.pending = []; try { thought277.auto.base = 0; } catch (x) {}
        const fc = forecast27514(3), F = fc.map(f => Math.round(f.cash));
        const gen = s0 => { let a = s0 >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
        const R0 = Math.random; Math.random = __calm(gen(938)); const fact = [], logs = [];
        try { for (let k = 0; k < 3; k++) { const L0 = s.log[0]; __month(); fact.push(Math.round(s.cash)); logs.push(...s.log.slice(0, Math.max(0, s.log.indexOf(L0))).map(e => e.title)); } } finally { Math.random = R0; }
        return { jail, law, fired, F, fact, eos: logs.filter(t => /Выходное пособие/.test(t)) };
      });
      check(r && !r.noJob && (!r.jail || r.fired), '8. ОАЭ: задержали — уволили', r);
      check(r && r.F && r.fact && r.F.every((x, i) => Math.abs(x - r.fact[i]) <= 1), '8. ОАЭ: прогноз = факт 3 месяца после увольнения (выходное пособие 411)', r && { F: r.F, fact: r.fact, eos: r.eos, law: r.law });
      check(r && (!r.fired || !r.law || r.eos.length === 1), '8. ОАЭ: выходное пособие пришло один раз', r && { eos: r.eos, law: r.law });
      check(errors.length === 0, '8. без ошибок', errors);
      await ctx.close();
    }
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4939 });
      const r = await ev(pg, () => {
        __adult(); __month();
        const p = s.people.find(x => x.alive !== false && x.id !== 'player' && x.age >= 18);
        if (!p) return { noP: 1 };
        p.country = s.country;
        const real = all333, age0 = p.age, out = {};
        // Ступени: закон старше 20 лет и возраст 30/50 — оси человека не прыгают от месяца к месяцу.
        const now = s.year * 12 + s.clock.month;
        const at = ym => { all333 = cc => cc === s.country ? [{ id: 'test493|d', kind: 'marry', v: 'marry', ay: Math.floor(ym / 12), am: ym % 12, cc }] : real(cc); Z493.ev.clear(); Z493.t = null; const d = drift493(p); return d ? d.trad : 0; };
        p.age = 25;
        const w = [];
        for (let m = 20 * 12 - 3; m <= 20 * 12 + 2; m++) w.push(at(now - m));
        out.win = w; out.winStep = Math.max(...w.slice(1).map((x, i) => Math.abs(x - w[i])));
        const ages = [];
        for (const a of [28, 29, 30, 31, 32, 48, 49, 50, 51, 52]) { p.age = a; ages.push(at(now - 60)); }
        out.ages = ages; out.ageStep = Math.max(...ages.slice(1).map((x, i) => i === 4 ? 0 : Math.abs(x - ages[i])));
        p.age = age0;
        // depth > 0 (родитель внутри 383) — без дрейфа.
        at(now - 60); Z493.t = null;
        const b1 = B493.personAxes383(p, 1), d1 = personAxes383(p, 1);
        out.depth = { same: JSON.stringify(b1) === JSON.stringify(d1) };
        all333 = real;
        return out;
      });
      check(r && !r.noP && r.winStep < .01, '9. закон, которому 20 лет, уходит без обрыва (шаг за месяц меньше 0,01)', r && { win: r.win, step: r.winStep });
      check(r && !r.noP && r.ageStep < .01 && r.ages[0] < r.ages[9], '9. множитель по возрасту — без ступеньки в 30 и 50 лет', r && { ages: r.ages, step: r.ageStep });
      check(r && r.depth && r.depth.same, '9. personAxes383(p, 1) — без дрейфа (родитель внутри 383 не даёт его ребёнку дважды)', r && r.depth);
      check(errors.length === 0, '9. без ошибок', errors);
      await ctx.close();
    }
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4934 });
      const r = await ev(pg, () => {
        __adult(); __month();
        const others = s.people.filter(x => x.alive !== false && x.id !== 'player' && x.age >= 18);
        const P = others[0], Q = others[1];
        if (!P || !Q) return { noP: 1 };
        P.role = 'Партнер';
        const realP = B493.personAxes383, realH = heroAxes383, realCP = currentPartner;
        B493.personAxes383 = p => p && (p.id === P.id || p.id === Q.id) ? { work: 0, trad: .6, world: 0, save: 0, faith: .8, trust: 0 } : realP(p);
        heroAxes383 = () => ({ work: 0, trad: -.4, world: 0, save: 0, faith: -.5, trust: 0 });
        Z493.t = null; if (typeof memo383clear === 'function') memo383clear();
        s.wed359 = s.wed359 || { v: 359, t0: s.clock.ticks, eng: null, fun: {}, mix: {}, hy: {}, dt: {}, pt: {} };
        // Свадьба с P, а currentPartner — другой человек (второй брак 275.88: старшая жена).
        s.wed359.eng = { pid: P.id, t: s.clock.ticks, at: s.clock.ticks, fmt: 'sign', guests: [], pay: 'month', price: 0, ok: true, st: 'eng', n: 0, cc: s.country, rite493: 'no' };
        currentPartner = () => Q;
        const txt = wedFaith445();
        // Давняя свадьба без обряда не задевает следующую (275.80 и прочие пути «Ваша свадьба»).
        s.wed359.eng = { pid: P.id, t: s.clock.ticks - 40, at: s.clock.ticks - 20, st: 'done', done: s.clock.ticks - 20, rite493: 'no' };
        const stale = wedFaith445();
        currentPartner = realCP; B493.personAxes383 = realP; heroAxes383 = realH;
        return { txt, stale, P: P.name, Q: Q.name };
      });
      check(r && !r.noP && r.txt.includes(r.P) && (r.P === r.Q || !r.txt.includes(r.Q)), '10. «Обряда не было, хотя …» — о том, с кем свадьба', r);
      check(r && !r.noP && !/Обряда не было/.test(r.stale || ''), '10. давняя свадьба без обряда не меняет запись следующей', r);
      check(errors.length === 0, '10. без ошибок', errors);
      await ctx.close();
    }
    if (process.env.PROBE) {
      const out = [];
      for (const cc of ['ru', 'us', 'de', 'tr', 'jp', 'br', 'in', 'eg']) for (const seed of [1, 2, 3]) {
        const { pg, ctx } = await page(browser, { seed: 9000 + seed, country: cc });
        const r = await ev(pg, () => { const h = form383().ax; return parents289().map(p => gap383(h, personAxes383(p))); });
        out.push(cc + ':' + JSON.stringify(r)); await ctx.close();
      }
      console.log(out.join('\n'));
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
