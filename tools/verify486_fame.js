// Проверки сборки 486 «Известность не только у творцов» (fame486-data.js, fame486.js).
//   node tools/verify486_fame.js            — с индексом цен 294
//   INF=off node tools/verify486_fame.js    — без индекса
//   BASE=1 — index.html без файлов 486: проверки нового поведения падают.
//   ONLY=0,2 — только эти разделы; LONG=0 — без длинных жизней (раздел 6).
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__fame486On — s побайтово как без файлов (учитель 20 лет и своё дело, 24 месяца).
//  2. Мера: учитель 20 лет, дело 15 лет, волонтёрство, акции — «знают в городе»; учитель 8 лет и продавец 25 лет — 0;
//     сам по себе нетворческий вклад — не выше «города»; творца не поднимает; «тень» 444 режет; только чтение.
//  3. Кого знают только за нетворческое: внимание 61 по творческому уровню, давления 444 и гастролей нет.
//  4. Сцены: у нетворческих — только «Слово на празднике» и «Просьба соседей», у творцов — их нет; окно и запись.
//  5. «Узнали в городе»: зарисовка своими словами; у творца и у неизвестного — нет; Math.random не тратится.
//  6. Длинные жизни: учитель 20 лет и дело 15 лет — уровень 1, продавец 20 лет — 0.
//  7. Профиль: строка «Известность» с источником; отрисовка не пишет в s.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fame486(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 443, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__fame443On = 1; window.__fame444On = 1; window.__fix442On = 1; if (on) window.__fame486On = 1; }, on);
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
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  });
  return { pg, ctx, errors };
}

// Помощники в странице: работа по профессии (как verify406), своё дело, волонтёрство, творец.
async function helpers(pg) {
  await pg.evaluate(() => {
    window.__job = (pid, years) => {
      s.job = null; const x = path16(), city = residenceCity(), p = profession16(pid), n = window.__jn = (window.__jn || 0) + 1;
      const v = { id: 'vac-486-' + pid + n, profession: p.id, title: p.title, employer: 'Городская школа', country: s.country, city, area: 'center', format: 'near', language: country16[s.country][0], allowedCountries: [s.country], salary: Math.round(vacancyWage97(s.country, city) * p.salary), hours28: 40, fullHours28: 40, fraction28: 1, expires: s.clock.ticks + 6 };
      x.jobApplications.push({ id: 'app-486-' + pid + n, vacancy: v, status: 'accepted', probability: 1 });
      const keepE = jobEligibility16, keepT = toast, keepG = window.gate276; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {};
      try { startJob16('app-486-' + pid + n); } finally { jobEligibility16 = keepE; toast = keepT; }
      if (s.job) { s.job.tenure = years; if (s.job.ten421) s.job.ten421.t0 = s.clock.ticks - years * 12; }
      if ($('#modal').open) closeModal(); s.pending = [];
      return !!s.job;
    };
    window.__biz = years => {
      s.cash = 1e8; const keepT = toast; toast = () => {};
      try { startEnterprise152('services', 'Мастерская «Добрые руки»', 'repair'); } finally { toast = keepT; }
      const b = s.enterprise152; if (b) b.opened159 = s.clock.ticks - Math.round(years * 12);
      if ($('#modal').open) closeModal(); s.pending = [];
      return !!b;
    };
    window.__vol = years => { const t = s.clock.ticks; s.vol348 = { v: 348, t0: t, cur: { k: 'shelter', h: 4, t0: t - years * 12 }, past: [], runs: [[t - Math.round(years * 12), t - 1]], mo: 0, don: { n: 0, last: null, auto: false }, sk: {}, rej: {}, sch: { h: 0, done: null }, inv: { last: null, it: null } }; };
    window.__creator = lv => {
      const t = s.clock.ticks, rep = [1, 1.6, 2.3, 3][lv];
      s.reputation262 = { music: { value: rep, last: t, awards: {} } };
      const z = s.life61 ??= { serial: 0, notices: [], seen: {}, nextBills: 0, lastBlock: -24, lastStreet: -12, score: 0, exposure: {} };
      z.score = [0, 20, 40, 70][lv]; z.exposure = { [s.country]: [0, 20, 45, 80][lv] };
      s.creative47 ??= { version: 1, works: [], offers: [], applications: [], market: null, last: -1 };
      for (let i = 0; i < [0, 3, 8, 14][lv]; i++) s.creative47.works.push({ id: 'w486-' + i, track: 'music', kind: 'paid', tick: t - i * 3, quality: 70, level184: 3, title: 'Работа ' + i });
    };
    window.__new = h => { const i = h ? s.log.indexOf(h) : -1; return i >= 0 ? s.log.slice(0, i) : s.log.slice(); };
    window.__F = () => { const F = fame443(); return { lv: F.lv, score: F.score, civ: !!F.civ486, parts: F.parts, src: F.src.map(x => x.label) }; };
  });
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fame486*' : 'код: fame486*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fame486-data.js'), j = order.indexOf('fame486.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('greet481.js') && j > order.indexOf('sport474.js') && j > order.indexOf('fame444.js') && ORD.tail(order, j, f), '0. fame486*.js — после fame444, sport474 и greet481, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || off.includes('fame486.js') && off.includes('fame486-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 341) && V.dv(INDEX0, 341), '0. кэш и ?v director277-data.js — 317.341 или новее');
      check(BASE || /name:'(?:4(8[6-9]|9\d)|[5-9]\d\d)'/.test(D('launch414-data.js')) && /\['486',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /fn:'fame486'/.test(D('director277-data.js')) && /fame486-data\.js/.test(D('tools/text_audit.py')) && /fame486: 486/.test(D('tools/order_check.js')), '0. director277-data, text_audit, order_check');
      const src = BASE ? '' : D('fame486.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Известность не только у творцов с 486/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-486.txt')), '0. CLAUDE.md, CHANGES-486.txt');
    }

    // ---------- 1. Без флага — побайтово ----------
    if (want(1)) {
      // Рождение под нагрузкой машины иногда расходится (пульс часов det27567) — это не 486: такие пары пересоздаются.
      let A, B;
      for (let k = 0; k < 3; k++) {
        A = await page(browser, { on: false }); B = await page(browser, { on: false, base: true });
        if (await ev(A.pg, () => SNAP()) === await ev(B.pg, () => SNAP())) break;
        console.log('     (рождение разошлось — ещё раз)'); await A.ctx.close(); await B.ctx.close();
      }
      for (const X of [A, B]) await helpers(X.pg);
      const run = () => { __adult(); __job('teacher', 20); __biz(15); __vol(6); for (let i = 0; i < 24; i++) { s.cash = Math.max(s.cash, 1e7); __month(); } return SNAP(); };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__fame486On — s побайтово как без файлов 486 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2–5, 7 ----------
    if (want(2) || want(3) || want(4) || want(5) || want(7)) {
      const X = await page(browser, {}); const pg = X.pg; await helpers(pg);
      const fresh = async () => ev(pg, () => { __adult(); s.job = null; s.enterprise152 = null; s.otherEnterprises168 = []; s.vol348 = null; s.views445 = null; s.reputation262 = {}; s.creative47 = null; s.life61 = null; s.fame443 = null; s.fame486 = null; s.fame444 = null; s.pending = []; return __F(); });
      if (want(2)) {
        const r0 = await fresh();
        check(r0.lv === 0, '2. обычный взрослый без дела — никто не знает', r0);
        const r = {};
        r.t20 = await ev(pg, () => { __job('teacher', 20); const snap = SNAP(); const F = __F(); return { ...F, ro: SNAP() === snap }; });
        check(r.t20.lv === 1 && r.t20.parts.job486 > 0 && r.t20.civ && r.t20.ro, '2. учитель 20 лет в одной школе — «знают в городе», только чтение', r.t20);
        await fresh(); r.t8 = await ev(pg, () => { __job('teacher', 8); return __F(); });
        check(r.t8.lv === 0 && r.t8.parts.job486 > 0, '2. учитель 8 лет — пока нет', r.t8);
        await fresh(); r.ret = await ev(pg, () => { __job('retail', 25); return __F(); });
        check(r.ret.lv === 0 && !r.ret.parts.job486, '2. продавец 25 лет — никто не знает', r.ret);
        await fresh(); r.doc = await ev(pg, () => { __job('doctor', 22); return __F(); });
        check(r.doc.lv === 1, '2. врач 22 года — «знают в городе»', r.doc);
        await fresh(); r.b15 = await ev(pg, () => { __biz(15.5); return __F(); });
        check(r.b15.lv === 1 && r.b15.parts.biz486 > 0, '2. своё дело 15 лет — «знают в городе»', r.b15);
        await fresh(); r.b5 = await ev(pg, () => { __biz(5); return __F(); });
        check(r.b5.lv === 0, '2. своё дело 5 лет — пока нет', r.b5);
        await fresh(); r.v8 = await ev(pg, () => { __vol(8); return __F(); });
        check(r.v8.lv === 1 && r.v8.parts.vol486 > 0, '2. волонтёрство 8 лет — «знают в городе»', r.v8);
        await fresh(); r.civ = await ev(pg, () => { s.views445 = { v: 445, acts: [{ t: s.clock.ticks - 2, k: 'marry', how: 'rally' }, { t: s.clock.ticks - 1, k: 'marry', how: 'sign' }] }; return __F(); });
        check(r.civ.parts.civ486 > 0 && r.civ.lv === 0, '2. две акции — вклад есть, но «никто» пока', r.civ);
        await fresh(); r.all = await ev(pg, () => { __job('principal', 30); __biz(20); __vol(10); s.views445 = { v: 445, acts: Array.from({ length: 8 }, (_, i) => ({ t: s.clock.ticks - i, k: 'x', how: 'jail' })) }; return __F(); });
        check(r.all.lv === 1 && r.all.score >= 35, '2. всё сразу (score ' + r.all.score + ') — всё равно не выше «города»', r.all);
        await fresh(); r.cr = await ev(pg, () => { __creator(2); const a = fame443().lv; __job('teacher', 25); const b = fame443().lv; return { a, b }; });
        check(r.cr.a === r.cr.b, '2. творца нетворческий вклад не поднимает', r.cr);
        await fresh(); r.sh = await ev(pg, () => { __job('teacher', 20); const a = fame443(); const T = s.clock.ticks; s.fame444 = { v: 444, shade: { on: true, t0: T - 60, end: null } }; const b = fame443(); return { a: a.parts.job486, b: b.parts.job486, lv: b.lv, k: typeof shadeK444 === 'function' ? shadeK444(T) : 1 }; });
        check(r.sh.b < r.sh.a || r.sh.k >= 1, '2. «тень» 444 режет нетворческий вклад', r.sh);
        await fresh(); r.mv = await ev(pg, () => { __job('teacher', 25); const pid = s.job.professionId; path16().experience.employment.push({ title: 'Учитель', profession: pid, end: s.clock.ticks, months: 300 }); s.job = null; const a = fame443().lv; path16().residenceHistory.push({ country: s.country, from: s.clock.ticks + 1, basis: 'Переезд' }); const b = fame443().lv; return { a, b }; });
        check(r.mv.a === 1 && r.mv.b === 0, '2. учительницу на пенсии помнят, пока не переехала', r.mv);
      }
      if (want(3)) {
        await fresh();
        const r = await ev(pg, () => { __job('teacher', 22); const F = fame443(); return { lv: F.lv, att: attLv443(), hrs: typeof hours444 === 'function' ? hours444(s.clock.ticks).total : 0 }; });
        check(r.lv === 1 && r.att === 0 && r.hrs === 0, '3. внимание 61 — по творческому уровню, гастролей нет', r);
        const p = await ev(pg, () => { const P = { id: 'p486', name: 'Лина', role: 'Партнер', alive: true, age: 30, gender: 'f', country: s.country, city18: residenceCity(), cohabit: true, bond: 70, memories: [], trait: ['', ''], inner: { trust: 60, affection: 60, strain: 0, desire: 0 }, sceneFlags: {}, partnerSince: s.year }; s.people.push(P); for (let i = 0; i < 6; i++) __month(); const q = s.people.find(x => x.id === 'p486'); const n = (q?.why27547 || []).filter(w => w[1] === 'fame').length; s.people = s.people.filter(x => x.id !== 'p486'); return n; });
        check(p === 0, '3. давления 444 на пару нет', p);
      }
      if (want(4)) {
        await fresh();
        const r = await ev(pg, () => { __job('teacher', 22); s.fame443 = { v: 443, t0: 0, mt: -1, seen: {}, n: 0, last: null }; const F = fame443(); return cands443(s.fame443, s.clock.ticks, F); });
        check(Array.isArray(r) && r.length && r.every(k => k === 'loc1' || k === 'loc2'), '4. нетворческим — только свои сцены', r);
        await fresh();
        const c = await ev(pg, () => { __creator(1); s.fame443 = { v: 443, t0: 0, mt: -1, seen: {}, n: 0, last: null }; const F = fame443(); return { lv: F.lv, c: cands443(s.fame443, s.clock.ticks, F) }; });
        check(c.lv === 1 && !c.c.includes('loc1') && !c.c.includes('loc2') && c.c.length > 0, '4. у творцов своих сцен 486 нет', c);
        await fresh();
        const w = await ev(pg, () => {
          __job('teacher', 22); s.fame443 = { v: 443, t0: 0, mt: -1, seen: {}, n: 0, last: null };
          const q = { type: 'fame443', k: 'loc1', t: s.clock.ticks }; s.pending = [q]; resolvePending();
          const title = $('#modal h2')?.textContent || ''; const btn = [...document.querySelectorAll('#modal button')].find(b => /Согласиться и выступить/i.test(b.textContent));
          const n0 = s.log.length; if (btn) btn.click(); if ($('#modal').open) closeModal();
          return { title, btn: !!btn, rec: s.log.slice(0, 3).map(e => e.title), grew: s.log.length > n0 };
        });
        check(/Слово на празднике/.test(w.title) && w.btn && w.rec.some(t => /Известность · Слово на празднике/.test(t)), '4. окно «Слово на празднике» и запись', w);
      }
      if (want(5)) {
        await fresh();
        const r = await ev(pg, () => {
          __job('teacher', 22); const H = s.log[0], rec = [], stop = __rand(); let calls = 0;
          const keep = window.month486; let n0 = 0;
          for (let i = 0; i < 60; i++) { __month(); }
          calls = stop();
          const got = __new(H).filter(e => e.title === 'Узнали в городе').map(e => e.text);
          // Math.random — только в самом month486 (весь месяц тратит его и без 486).
          const R = Math.random; let k = 0; Math.random = () => { k++; return R(); };
          try { if (s.fame486 && typeof month486 === 'function') { s.fame486.mt = -5; s.fame486.last = -999; month486(); } } finally { Math.random = R; }
          return { got, k };
        });
        if (!r.got) console.log(r);
        check(r.got && r.got.length >= 1 && r.got.length <= 8, '5. «Узнали в городе» у учителя за 5 лет: ' + r.got.length, r.got);
        check(r.got && r.got.every(t => !/\{|\[|\|/.test(t)), '5. тексты без разметки', r.got);
        check(r.k === 0, '5. month486 не тратит Math.random', r.k);
        await fresh();
        const c = await ev(pg, () => { __creator(1); const H = s.log[0]; for (let i = 0; i < 36; i++) __month(); return __new(H).filter(e => e.title === 'Узнали в городе').length; });
        check(c === 0, '5. у творца «Узнали в городе» нет', c);
      }
      if (want(7)) {
        await fresh();
        const r = await ev(pg, () => { __job('teacher', 22); const snap = SNAP(); const rows = bioRows(); fame443(); attLv443(); civic486(); const ok = SNAP() === snap; const row = rows.find(x => x[0] === 'fame443'); return { row, ok }; });
        check(r.row && /годы на одном месте/.test(r.row[3] || '') && r.ok, '7. профиль: «Известность» с источником, расчёт не пишет в s', r);
      }
      check(X.errors.length === 0, '2–7. без ошибок страницы', X.errors);
      await X.ctx.close();
    }

    // ---------- 6. Длинные жизни ----------
    if (want(6) && process.env.LONG !== '0') {
      const life = async (kind, months, seed) => {
        const X = await page(browser, { seed }); await helpers(X.pg);
        const r = await ev(X.pg, ([kind, months]) => {
          __adult(); s.age = 25; s.birthYear = s.year - 25;
          if (kind === 'biz') __biz(0); else __job(kind, 0);
          const lv = [];
          for (let i = 0; i < months && !s.dead; i++) { s.cash = Math.max(s.cash, 1e7); if (s.enterprise152) s.enterprise152.cash = Math.max(s.enterprise152.cash || 0, 1e6); __month(); if (i % 60 === 59) lv.push(fame443().lv); }
          const F = fame443();
          return { lv: F.lv, score: F.score, parts: F.parts, path: lv, job: s.job?.professionId || null, tenure: s.job?.tenure, biz: s.enterprise152?.status, age: s.age, bad: __bad() };
        }, [kind, months]);
        await X.ctx.close(); return { r, errors: X.errors };
      };
      const T = await life('teacher', 246, 4861);
      check(T.r.lv === 1 && T.errors.length === 0 && !T.r.bad?.length, '6. учитель 20 лет (живой ход месяцев) — уровень 1', T);
      const Bz = await life('biz', 186, 4862);
      check(Bz.r.lv === 1 && Bz.errors.length === 0, '6. своё дело 15 лет — уровень 1', Bz);
      const W = await life('retail', 246, 4863);
      for (const [n, x] of [['учитель', T], ['дело', Bz], ['продавец', W]]) console.log('     ' + n + ': уровень по 5 лет ' + JSON.stringify(x.r.path) + ', score ' + x.r.score + ', работа ' + x.r.job + ' стаж ' + x.r.tenure + ', дело ' + x.r.biz);
      check(W.r.lv === 0 && W.errors.length === 0, '6. продавец 20 лет — уровень 0', W);
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
