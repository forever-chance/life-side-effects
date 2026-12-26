// Проверки сборки 521 «Интересы и вкусы» (interests521-data.js, interests521.js).
//   node tools/verify486_fame.js            — с индексом цен 294
//   INF=off node tools/verify486_fame.js    — без индекса
//   BASE=1 — index.html без файлов 521: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__int521On — s побайтово как без файлов (увлечения, партнёр, 24 месяца).
//  2. Профиль вкусов: интересы, «Когда-то», жанры; отрисовка не пишет в s.
//  3. Практика растит интерес; угасание — одна запись «Увлечение угасло».
//  4. Заражение от партнёра: новое увлечение или «Снова потянуло»; Math.random не тратится.
//  5. Общее увлечение сближает: встреча по нему — близость больше; подсказка в списке встреч; карточка.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="interests521(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 521, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__int521On = 1; }, on);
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


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без interests521*' : 'код: interests521*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('interests521-data.js'), j = order.indexOf('interests521.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('fixes516.js') && j > order.indexOf('plans519.js') && ORD.tail(order, j, f), '0. interests521*.js — после fixes516, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || off.includes('interests521.js') && off.includes('interests521-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 383) && V.dv(INDEX0, 383), '0. кэш и ?v director277-data.js — 317.383 или новее');
      check(BASE || /name:'(?:5(2[1-9]|[3-9]\d)|[6-9]\d\d)'/.test(D('launch414-data.js')) && /\['521',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /fn:'int521'/.test(D('director277-data.js')) && /interests521-data\.js/.test(D('tools/text_audit.py')) && /interests521: 521/.test(D('tools/order_check.js')), '0. director277-data, text_audit, order_check');
      const src = BASE ? '' : D('interests521.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Интересы и вкусы с 521/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-521.txt')), '0. CLAUDE.md, CHANGES-521.txt');
    }
    const setup = () => {
      window.__new = h => { const i = h ? s.log.indexOf(h) : -1; return i >= 0 ? s.log.slice(0, i) : s.log.slice(); };
      __adult(); s.hobbies = { music: { interest: 70, sessions: 6 }, photo: { interest: 22, sessions: 5 }, film: { interest: 60, sessions: 3 } };
      const P = person('Партнер', 30); P.gender = s.gender === 'm' ? 'f' : 'm'; P.inner = { affection: 70, trust: 70, strain: 5 }; P.bond = 80; P.cohabit = true; P.city18 = residenceCity(); P.country = s.country;
      P.agency55 = { interests: ['cooking'], history: [] }; P.interests18 = ['cooking']; P.partnerSince = s.year; try { enrichPerson(P); } catch (e) {} P.sceneFlags ??= {}; s.people.push(P);
      const Fr = person('Друг', 29); Fr.inner = { affection: 60, trust: 60, strain: 5 }; Fr.bond = 60; Fr.interests18 = ['film']; Fr.city18 = residenceCity(); Fr.country = s.country; try { enrichPerson(Fr); } catch (e) {} s.people.push(Fr);
      const Fb = person('Друг', 29); Fb.inner = { affection: 60, trust: 60, strain: 5 }; Fb.bond = 60; Fb.interests18 = ['garden']; Fb.city18 = residenceCity(); Fb.country = s.country; try { enrichPerson(Fb); } catch (e) {} s.people.push(Fb);
      window.__P = P.id; window.__Fr = Fr.id; window.__Fb = Fb.id; return true;
    };
    if (want(1)) {
      let A, B;
      for (let k = 0; k < 3; k++) {
        A = await page(browser, { on: false }); B = await page(browser, { on: false, base: true });
        if (await ev(A.pg, () => SNAP()) === await ev(B.pg, () => SNAP())) break;
        console.log('     (рождение разошлось — ещё раз)'); await A.ctx.close(); await B.ctx.close();
      }
      const run = setup.toString();
      const go = pg => ev(pg, src => { (0, eval)('(' + src + ')')(); for (let i = 0; i < 24; i++) { s.cash = Math.max(s.cash, 1e6); __month(); } try { heroRows27542(); } catch (e) {} return SNAP(); }, run);
      const a = await go(A.pg), b = await go(B.pg);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__int521On — s побайтово как без файлов 521 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    if (want(2) || want(3) || want(4) || want(5)) {
      const X = await page(browser, {}); const pg = X.pg;
      await ev(pg, src => { (0, eval)('(' + src + ')')(); return true; }, setup.toString());
      if (want(2)) {
        const r = await ev(pg, () => { s.films269 = s.films269 || { seen: {}, recent: [], fav: null, favScore: -1, seed: 7 }; s.films269.seen = { F0001: 2, F0002: 1, F0005: 1 }; const sn = SNAP(); const rows = heroRows27542().map(x => x[0] + ': ' + x[1]); return { rows, ro: SNAP() === sn }; });
        const txt = JSON.stringify(r.rows || r);
        check(/Интересы: [^"]*Музыка/.test(txt) && /Интересы: [^"]*Кино/.test(txt), '2. «Интересы» — Музыка и Кино', r.rows);
        check(/Когда-то: Фотография/.test(txt), '2. «Когда-то» — Фотография', r.rows);
        check(/Любимые жанры: [^"]*драмы/.test(txt), '2. «Любимые жанры» — драмы (два фильма)', r.rows);
        check(r.ro === true, '2. отрисовка профиля не пишет в s');
      }
      if (want(3)) {
        const r = await ev(pg, () => {
          const t = { id: 'hobby-t521', kind: 'hobby', hobby: 'music', label: 'Разучить любимую композицию', duration: 1, progress: 1, hours: 2, state: 'active' };
          s.clock.tasks.push(t); const i0 = s.hobbies.music.interest; finishTask(t); const i1 = s.hobbies.music.interest;
          s.hobbies.photo = { interest: 55, sessions: 5 }; __month(); s.hobbies.photo.interest = 20; const h = s.log[0]; __month(); __month();
          const n = __new(h).filter(e => /^Увлечение угасло · Фотография/.test(e.title)).length;
          return { i0, i1, n };
        });
        check(r.i1 === r.i0 + 2, '3. законченное занятие — интерес +2', r);
        check(r.n === 1, '3. угасание — одна запись «Увлечение угасло · Фотография»', r);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          cfg521.catch.partner = 1; cfg521.catch.cap = 1; s.int521.ct = -999; delete s.hobbies.cooking;
          const h = s.log[0], stop = __rand(); __month(); const nr = stop();
          const got = s.hobbies.cooking, rec = __new(h).find(e => /Увлечение от близкого · Кулинария/.test(e.title));
          return { got: !!got && got.from521 === __P, rec: rec && rec.text, nr };
        });
        check(r.got && !!r.rec, '4. партнёр «заразил» кулинарией — новое увлечение и запись', r);
      }
      if (want(5)) {
        const r = await ev(pg, () => {
          const res = {};
          for (const id of [__Fr, __Fb]) {
            const p = s.people.find(x => x.id === id); p.meetingAfter53 = -9; const b0 = p.bond;
            task16('meeting53', 'Сходить в кино · ' + p.name, 1, { person53: id, meeting53: 'cinema', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2);
            const t = s.clock.tasks.at(-1); t.progress = t.duration; s.cash = 1e6; finishTask(t);
            res[id === __Fr ? 'shared' : 'other'] = { db: p.bond - b0, state: t.state };
          }
          const p = s.people.find(x => x.id === __Fr); p.inner.trust = 60;
          let hint = ''; const real = show; show = (t, x, o) => { hint = JSON.stringify(o.map(z => z.label + ' | ' + z.hint)); }; try { meetingList255(__Fr, false); } finally { show = real; }
          let card = null; try { const c = personBuild2731(p, { opts: [], raw2731: null }); card = JSON.stringify(c.rows.find(r => r.label === 'Сейчас')) + JSON.stringify(c.more); } catch (e) { card = String(e); }
          res.hint = /Сходить в кино[^"]*общее увлечение/.test(hint); res.card = card; return res;
        });
        check(r.shared && r.other && r.shared.db > r.other.db, '5. кино с тем, кто любит кино, — близости больше', r);
        check(r.hint === true, '5. подсказка «общее увлечение» в списке встреч', r);
        check(/общее увлечение: Кино/.test(r.card || '') && /Интересы/.test(r.card || ''), '5. карточка: «Интересы» и «общее увлечение»', r.card);
      }
      check(X.errors.length === 0, 'ошибок страницы нет', X.errors);
      await X.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
