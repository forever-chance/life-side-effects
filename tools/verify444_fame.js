// Проверки сборки 444 «Слава II» (fame444-data.js, fame444.js) — поверх 443 (window.__fame443On всегда включён).
//   node tools/verify444_fame.js            — с индексом цен 294
//   INF=off node tools/verify444_fame.js    — без индекса
//   BASE=1 — index.html без файлов 444: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Без window.__fame444On — s побайтово как без файлов 444 (443 включён; известный герой с партнёром и ребёнком).
//  2. Причина «известность» 275.47: в order27547, реплики, вес 275.84; раз в квартал — напряжение партнёра с этой причиной,
//     не больше предела за год; ссоры 275.86 о ней нет.
//  3. Сцены «Семья в кадре» и «В школе знают»: окно, число на кнопке = исход, ребёнок и партнёр — с последствиями.
//  4. «Уйти в тень»: внимание ниже, мера ниже, репутация сходит к 1; вернуться — не раньше срока; окно «Известность».
//  5. Неделя 276: строка «Гастроли и съёмки», сумма недели с ней; без строки у айдола и в тени; выгорание 281.1 от славы.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fame444(-data)?\.js[^"]*"><\/script>/g, '');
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
  await ctx.addInitScript(on => { window.__fame443On = 1; if (on) window.__fame444On = 1; }, on);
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

// Известный герой: репутация 262, узнаваемость 61, работы 47; lv — примерно уровень меры.
async function famous(pg, lv) {
  return ev(pg, lv => {
    __adult();
    const t = s.clock.ticks, rep = [1, 1.6, 2.3, 3][lv];
    s.reputation262 = { music: { value: rep, last: t, awards: {} } };
    const z = s.life61 ??= { serial: 0, notices: [], seen: {}, nextBills: 0, lastBlock: -24, lastStreet: -12, score: 0, exposure: {} };
    z.score = [0, 20, 40, 70][lv]; z.exposure = { [s.country]: [0, 20, 45, 80][lv] };
    if (lv >= 3) z.exposure.us = 40;
    s.creative47 ??= { version: 1, works: [], offers: [], applications: [], market: null, last: -1 };
    for (let i = 0; i < [0, 3, 8, 14][lv]; i++) s.creative47.works.push({ id: 'w443-' + i, track: 'music', kind: 'paid', tick: t - i * 3, quality: 70, level184: 3, title: 'Работа ' + i });
    return typeof fame443 === 'function' ? fame443() : null;
  }, lv);
}

async function famous(pg, lv) {
  return ev(pg, lv => {
    __adult();
    const t = s.clock.ticks, rep = [1, 1.6, 2.3, 3][lv];
    s.reputation262 = { music: { value: rep, last: t, awards: {} } };
    const z = s.life61 ??= { serial: 0, notices: [], seen: {}, nextBills: 0, lastBlock: -24, lastStreet: -12, score: 0, exposure: {} };
    z.score = [0, 20, 40, 70][lv]; z.exposure = { [s.country]: [0, 20, 45, 80][lv] };
    if (lv >= 3) z.exposure.us = 40;
    s.creative47 ??= { version: 1, works: [], offers: [], applications: [], market: null, last: -1 };
    for (let i = 0; i < [0, 3, 8, 14][lv]; i++) s.creative47.works.push({ id: 'w444-' + i, track: 'music', kind: 'paid', tick: t - i * 3, quality: 70, level184: 3, title: 'Работа ' + i });
    return typeof fame443 === 'function' ? fame443() : null;
  }, lv);
}
// Партнёр, который живёт с вами, и ребёнок 10 лет дома.
async function family(pg) {
  return ev(pg, () => {
    const mk = (role, age, g) => { const p = person(role, age, g); p.country = s.country; p.city18 = residenceCity(); p.alive = true; s.people.push(p); return p; };
    const P = mk('Партнер', s.age, s.gender === 'm' ? 'f' : 'm'); P.cohabit = true; P.married = true; enrichPerson(P); P.inner.strain = 5;
    const K = mk('Ребенок', 10, 'm'); K.bio27 ??= {}; K.bio27.parents = ['player', P.id]; enrichPerson(K);
    return { P: P.id, K: K.id, kids: typeof kidsHome298 === 'function' ? kidsHome298().map(p => p.id) : null };
  });
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), j3 = order.indexOf('fame443.js'), d = order.indexOf('fame444-data.js'), j = order.indexOf('fame444.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d === j3 + 1 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fame444-data.js и fame444.js — сразу после fame443.js, перед fixes27590*.js', order.slice(j3, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fame444.js', 'fame444-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 303, '0. кэш life-offline-317.303 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 444 && +b414[3] === cache, '0. build414 — сборка 444 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /thought277\.own\.fame444/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(30[3-9]|3[1-9]\d|[4-9]\d\d)/.test(INDEX0), '0. director277-data.js: мысль 444, ?v=317.303 и новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fame444-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'fame444-data\.js'/.test(TA), '0. fame444-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /fame444:\s*444/.test(D('tools/order_check.js')), '0. order_check: LATE.fame444');
    const src = BASE ? '' : ['fame444.js', 'fame444-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /444/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-444.txt')) && /verify444_fame/.test(D('docs/handoff/release-suite.sh')) && fs.existsSync(path.join(ROOT, 'docs/plans/fame/texts-444.md')), '0. CLAUDE.md, CHANGES-444.txt, release-suite, тексты для владелицы');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 444' : 'код: файлы 444') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага 444 — как без файлов ----------
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      for (const X of [A, B]) { await famous(X.pg, 3); await family(X.pg); }
      const run = () => { for (let i = 0; i < 24; i++) __month(); try { render(); week276(); schedule23(); } catch (e) {} return SNAP(); };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__fame444On — s побайтово как без файлов 444 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Причина «известность» ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 3); const ids = await family(pg);
      const r = await ev(pg, ids => {
        const P = s.people.find(p => p.id === ids.P);
        const reg = { order: order27547.includes('fame'), after: order27547.indexOf('fame') > order27547.indexOf('traits'), why: Array.isArray(partnerWhy27547.fame) && partnerWhy27547.fame.length >= 2, back: Number.isFinite(cfg27584?.back?.cause?.fame), topic: typeof TOPICS86 === 'undefined' || !TOPICS86.includes('fame') };
        const s0 = P.inner.strain;
        for (let i = 0; i < 24; i++) { __month(); P.inner.strain = Math.min(P.inner.strain, 20); s.reputation262.music.value = 3; Object.assign(life61().exposure, { [s.country]: 80, us: 40 }); }
        const rows = (P.why27547 || []).filter(x => x[1] === 'fame');
        let perYear = 0; const t = s.clock.ticks; for (const x of rows) if (t - x[0] < 12) perYear += x[2];
        return { reg, n: rows.length, perYear, lv: fame443().lv, main: typeof mainWhy27547 === 'function' ? mainWhy27547(P) : null };
      }, ids);
      check(r.reg && r.reg.order && r.reg.after && r.reg.why && r.reg.back && r.reg.topic, '2. «известность» — в order27547 после «черт», реплики, вес 275.84, без темы ссоры 275.86', r.reg);
      check(r.n >= 2 && r.perYear > 0 && r.perYear <= 4, '2. раз в квартал — напряжение партнёра с причиной «известность», не больше 4 за год', r);
      check(r.perYear === 4, '2. у звезды предел за год набирается', r);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Сцены близких ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 2); const ids = await family(pg);
      const r = await ev(pg, ids => {
        __month();
        const P = s.people.find(p => p.id === ids.P), K = s.people.find(p => p.id === ids.K);
        const out = {};
        for (const [k, re] of [['school', /Сходить в школу/], ['family', /Попросить редакцию/]]) {
          s.pending = [{ type: 'fame443', k, t: s.clock.ticks }]; resolvePending();
          const title = $('#modal h2')?.textContent || '', txt = $('#modal').textContent;
          const btn = [...document.querySelectorAll('#modal button')].find(b => re.test(b.textContent));
          const o = T443.sc[k].o.find(o => o.p != null), q = s.pending[0];
          const exp = chance436('443|' + k + '|' + q.t + '|' + o.k, o.p);
          const a0 = K.inner.affection, s0 = P.inner.strain, w0 = (P.why27547 || []).filter(x => x[1] === 'fame').length;
          const stop = __rand(); btn && btn.click(); const used = stop(); if ($('#modal').open) closeModal();
          out[k] = { title, hasName: txt.includes(K.name) || txt.includes(P.name), hint: btn && btn.textContent.includes(exp.pct), ok: exp.ok, dA: K.inner.affection - a0, dS: P.inner.strain - s0, fameCause: (P.why27547 || []).filter(x => x[1] === 'fame').length > w0, used, last: s.log[0]?.title };
        }
        // Повод при показе: без детей сцена «В школе знают» не приходит.
        const kid = s.people.find(p => p.id === ids.K); kid.age = 25;
        s.pending = [{ type: 'fame443', k: 'school', t: s.clock.ticks }]; resolvePending();
        out.gone = !$('#modal').open && !s.pending.length; if ($('#modal').open) closeModal();
        return out;
      }, ids);
      check(r.school && /В школе знают/.test(r.school.title) && r.school.hasName && r.school.hint, '3. «В школе знают»: окно с именем ребёнка и шансом на кнопке', r.school);
      check(r.school && (r.school.ok ? r.school.dA > 0 : r.school.dA < 0), '3. «Сходить в школу»: исход = число на кнопке, тепло ребёнка', r.school);
      check(r.family && /Семья в кадре/.test(r.family.title) && r.family.hint && (r.family.ok ? r.family.dS === 0 : r.family.dS > 0 && r.family.fameCause), '3. «Семья в кадре»: не сняли — напряжение партнёра с причиной «известность»', r.family);
      check(r.school.used === 0 && r.family.used === 0, '3. Math.random на ответы не тратится', [r.school.used, r.family.used]);
      check(r.gone, '3. ребёнок вырос — окно «В школе знают» тихо снимается', r);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. «Уйти в тень» ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 3);
      const r = await ev(pg, () => {
        __month();
        const F0 = fame443(), L0 = attLv443(F0), rep0 = s.reputation262.music.value;
        famMenu443(); const btns0 = [...document.querySelectorAll('#modal button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        const b = [...document.querySelectorAll('#modal button')].find(b => /Уйти в тень/.test(b.textContent)); b && b.click(); if ($('#modal').open) closeModal();
        const on = !!shade444();
        const L1 = attLv443();
        for (let i = 0; i < 2; i++) __month();
        famMenu443(); const back = [...document.querySelectorAll('#modal button')].find(b => /Вернуться к публичной/.test(b.textContent)); const early = back && (back.disabled || back.getAttribute('aria-disabled') === 'true'); if ($('#modal').open) closeModal();
        const early2 = shadeSet444(false);
        for (let i = 0; i < 24; i++) { __month(); Object.assign(life61().exposure, { [s.country]: 80, us: 40 }); }
        const F2 = fame443(), rep2 = s.reputation262.music.value, hours = hours444(s.clock.ticks);
        const off = shadeSet444(false);
        return { L0, L1, on, early, early2, score0: F0.score, score2: F2.score, rep0, rep2, hours: hours.total, off, last: s.log[0]?.title, hasBtn: btns0.some(x => /Уйти в тень/.test(x)) };
      });
      check(r.hasBtn && r.on, '4. в окне «Известность» — «Уйти в тень»', r);
      check(r.L1 === r.L0 - 1, '4. в тени внимание на ступень ниже', r);
      check(r.early && r.early2 === false, '4. вернуться сразу нельзя — кнопка серая', r);
      check(r.score2 < r.score0 && r.rep2 < r.rep0, '4. в тени мера ниже, репутация 262 сходит к 1 (гонорары — прежней формулой)', r);
      check(r.hours === 0, '4. в тени гастролей и съёмок нет', r);
      check(r.off && r.last === 'Известность · Снова на виду', '4. потом можно вернуться — запись', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Неделя и выгорание ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 3);
      const r = await ev(pg, () => {
        __month();
        const t = typeof shownTick284 === 'function' ? shownTick284() : s.clock.ticks + 1;
        const H = hours444(t), w = week276(), line = (w.lines || []).find(l => l.key === 'fame444'), q = schedule23();
        const a = SNAP(); render(); const same = SNAP() === a;
        // Без строки у айдола.
        s.idol = { v: 354, stage: 'artist', cc: 'kr', g: { t0: s.clock.ticks - 3, p0: .5, m: [] } };
        const idolH = hours444(t).total; s.idol = null;
        // Идущий музыкальный заказ — без гастролей (часы уже в неделе).
        s.clock.tasks.push({ id: 't444', kind: 'creativeWork47', track: 'music', state: 'active', hours: 10, progress: 0, duration: 3 });
        const taskH = hours444(t); s.clock.tasks = s.clock.tasks.filter(x => x.id !== 't444');
        // Выгорание от славы: шум 443 при нагрузке.
        const o0 = overNow2811(); s.fame443.sc = { st: 'open', t0: s.clock.ticks, apol: 0, cold: 0, next: 99 }; const o1 = overNow2811(); s.fame443.sc = null;
        return { H, line, q444: q.fame444, same, idolH, taskH, o1 };
      });
      check(r.H.total > 0 && r.line && r.line.hours === r.H.total && /Гастроли и съёмки/.test(r.line.label) && r.q444 === r.H.total, '5. неделя 276: строка «Гастроли и съёмки», та же сумма — в schedule23', r);
      check(r.same, '5. отрисовка не пишет в s', r);
      check(r.idolH === 0, '5. у айдола своя строка 354 — 444 не добавляет', r);
      check(r.taskH.tour === 0 && r.taskH.press > 0, '5. идущий музыкальный заказ — без гастролей (без двойного счёта)', r.taskH);
      check(r.o1 === true, '5. шум 443 при нагрузке — перегрузка для выгорания 281.1', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
