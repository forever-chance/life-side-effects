// Проверки сборки 522 «Кино и книги вместе» (films522-data.js, films522.js).
//   node tools/verify486_fame.js            — с индексом цен 294
//   INF=off node tools/verify486_fame.js    — без индекса
//   BASE=1 — index.html без файлов 522: проверки нового поведения падают.
//  0. Подключение, кэш, build414, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__int522On — s побайтово как без файлов (поход в кино с партнёром, 24 месяца).
//  2. Вкус спутника в афише: «любит …» / «такое не любит» по жанрам человека; только чтение.
//  3. «Смотрели вместе» и «наш» фильм: запись, приписка, годовщина, расставание, карточка.
//  4. Полка прочитанного и «Наш фильм» в профиле.
//  5. Подарок взрослому по вкусу: любимый фильм вместо запасной вещи.
//  6. Своё кино не берёт названий премьер 269.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="films522(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 522, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__int522On = 1; }, on);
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
  console.log((BASE ? 'BASE: без films522*' : 'код: films522*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('films522-data.js'), j = order.indexOf('films522.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('interests521.js') && ORD.tail(order, j, f), '0. films522*.js — после interests521, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || off.includes('films522.js') && off.includes('films522-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 384) && V.dv(INDEX0, 384), '0. кэш и ?v director277-data.js — 317.384 или новее');
      check(BASE || /name:'(?:5(2[2-9]|[3-9]\d)|[6-9]\d\d)'/.test(D('launch414-data.js')) && /\['522',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /films522-data\.js/.test(D('tools/text_audit.py')) && /films522: 522/.test(D('tools/order_check.js')), '0. text_audit, order_check');
      const src = BASE ? '' : D('films522.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Кино и книги вместе с 522/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-522.txt')), '0. CLAUDE.md, CHANGES-522.txt');
    }
    const setup = () => {
      window.__new = h => { const i = h ? s.log.indexOf(h) : -1; return i >= 0 ? s.log.slice(0, i) : s.log.slice(); };
      __adult();
      const P = person('Партнер', 30); P.gender = s.gender === 'm' ? 'f' : 'm'; P.orientation = 'hetero'; P.inner = { affection: 70, trust: 70, strain: 5 }; P.bond = 80; P.cohabit = true; P.city18 = residenceCity(); P.country = s.country;
      P.partnerSince = s.year; try { enrichPerson(P); } catch (e) {} P.sceneFlags ??= {}; s.people.push(P);
      window.__P = P.id; return true;
    };
    const cinema = () => {
      const p = s.people.find(x => x.id === __P); p.meetingAfter53 = -9;
      task16('meeting53', 'Свидание в кино · ' + p.name, 1, { person53: p.id, meeting53: 'dateCinema255', home53: s.country, city53: residenceCity(), partner53: true, startCostRatio: 0, film269: 'F0001' }, 2);
      const t = s.clock.tasks.at(-1); t.film269 = 'F0001'; t.progress = t.duration; s.cash = Math.max(s.cash, 1e6); const h = s.log[0]; finishTask(t); return { t, h };
    };
    if (want(1)) {
      let A, B;
      for (let k = 0; k < 3; k++) {
        A = await page(browser, { on: false }); B = await page(browser, { on: false, base: true });
        if (await ev(A.pg, () => SNAP()) === await ev(B.pg, () => SNAP())) break;
        console.log('     (рождение разошлось — ещё раз)'); await A.ctx.close(); await B.ctx.close();
      }
      const go = pg => ev(pg, ([a, b]) => { (0, eval)('(' + a + ')')(); const cin = (0, eval)('(' + b + ')'); for (let i = 0; i < 24; i++) { if (i % 6 === 0) cin(); s.cash = Math.max(s.cash, 1e6); __month(); } try { heroRows27542(); usedTitles2752(); } catch (e) {} return SNAP(); }, [setup.toString(), cinema.toString()]);
      const a = await go(A.pg), b = await go(B.pg);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__int522On — s побайтово как без файлов 522 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    if (want(2) || want(3) || want(4) || want(5) || want(6)) {
      const X = await page(browser, {}); const pg = X.pg;
      await ev(pg, src => { (0, eval)('(' + src + ')')(); return true; }, setup.toString());
      if (want(2)) {
        const r = await ev(pg, () => {
          const p = s.people.find(x => x.id === __P), G = personGenres522(p);
          let opts = null; const real = show; show = (t, x, o) => { opts = o; };
          try { meetingList255(__P, true); Z522.comp = null; filmPicker269({ title: 'Свидание в кино' }, () => {}); } finally { show = real; }
          const sn = SNAP(); show = (t, x, o) => { opts = o; };
          try { meetingList255(__P, true); filmPicker269({ title: 'Свидание в кино' }, () => {}); } finally { show = real; }
          const rows = (opts || []).filter(o => /^«/.test(o.label)).map(o => ({ l: o.label, h: o.hint }));
          let ok = 0, bad = 0, seen = 0;
          for (const o of rows) { const g = o.h.split(' · ').find(x => Object.keys(filmGenrePlural269).includes(x)); if (!g) continue; seen++; const w = G.like.includes(g) ? 'любит' : G.no.includes(g) ? 'не любит' : ''; if (w && o.h.includes(w)) ok++; else if (w) bad++; if (!w && /любит/.test(o.h)) bad++; }
          const s2 = SNAP(); return { G, rows, ok, bad, seen, ro: s2 === sn, dif: s2 === sn ? null : __diff(sn, s2) };
        });
        check(r.seen > 0 && r.bad === 0 && r.ok >= 0, '2. афиша: подсказки по жанрам спутника без ошибок', r);
        check(r.ro === true, '2. афиша со спутником не пишет в s', r.ro);
        const r2 = await ev(pg, () => {
          const p = s.people.find(x => x.id === __P), G = personGenres522(p);
          let opts = null; const real = show; show = (t, x, o) => { opts = o; };
          const g = G.like[0], f = filmCatalog269.find(x => x.genre === g && x.minAge <= s.age);
          const keep = window.poster269; window.poster269 = () => [{ f, rerun: true }];
          try { meetingList255(__P, true); filmPicker269({ title: 'Свидание в кино' }, () => {}); } finally { show = real; window.poster269 = keep; }
          return { g, hint: opts && opts[0] && opts[0].hint, name: p.name };
        });
        check(!!r2.hint && r2.hint.includes(r2.name + ' любит'), '2. любимый жанр спутника — «Нина любит …»', r2);
      }
      if (want(3)) {
        const r = await ev(pg, ([src]) => {
          const cin = (0, eval)('(' + src + ')'); const { t, h } = cin();
          const z = s.int522, p = s.people.find(x => x.id === __P), txt = __new(h).map(e => e.title + ': ' + e.text).join(' | ');
          cfg522.our.anniv = 1; const h2 = s.log[0]; log('Годовщина свадьбы · ' + p.name + ' · 5 лет', 'Вы отметили годовщину.', 'Семья', true); const an = s.log[0] !== h2 ? s.log[0].text : '';
          const h3 = s.log[0]; log('Расставание · ' + p.name, 'Вы расстались.', 'Отношения', true); const br = s.log[0] !== h3 ? s.log[0].text : '';
          let card = ''; try { const c = personBuild2731(p, { opts: [], raw2731: null }); card = JSON.stringify(c.more); } catch (e) { card = String(e); }
          return { state: t.state, wt: z && z.wt[__P], our: z && z.our[__P], txt, an, br, card };
        }, [cinema.toString()]);
        check(r.state === 'completed' && Array.isArray(r.wt) && r.wt[0] && r.wt[0][0] === 'F0001', '3. «смотрели вместе» помнится', r);
        check(r.our && r.our.f === 'F0001' && /ваш с (ним|ней) фильм/.test(r.txt), '3. первый фильм на свидании — «наш», приписка к записи', r);
        check(/«наш» фильм|ваш фильм/.test(r.an) && /Побег из Шоушенка/.test(r.an), '3. годовщина вспоминает «наш» фильм', r.an);
        check(/Побег из Шоушенка/.test(r.br), '3. расставание — про «наш» фильм', r.br);
        check(/Смотрели вместе: «Побег из Шоушенка»/.test(r.card) && /«Наш» фильм/.test(r.card), '3. карточка: «Кино вместе»', r.card);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          const keep = window.heroItems292, B = catalog245.books.slice(0, 5);
          window.heroItems292 = k => k === 'books' ? B.map((b, i) => ({ id: b.id, l: i, n: 1, bonus: 0 })) : keep(k);
          let rows; try { rows = heroRows27542().map(x => x[0] + ': ' + x[1]); } finally { window.heroItems292 = keep; }
          return { rows, last: '«' + B[4].title + '»' };
        });
        const sh = (r.rows || []).find(x => /^Прочитано:/.test(x)) || '';
        check(/5 книг/.test(sh) && sh.includes(r.last) && /и ещё 2/.test(sh), '4. полка «Прочитано»: пять книг, последняя первой', r.rows);
        check((r.rows || []).some(x => /^Наш фильм: «Побег из Шоушенка»/.test(x)) || !want(3), '4. строка «Наш фильм»', r.rows);
      }
      if (want(5)) {
        const r = await ev(pg, () => {
          const Q = person('Друг', 40); Q.inner = { affection: 60, trust: 60, strain: 5 }; Q.bond = 60; Q.agency55 = { interests: [], history: [] }; s.people.push(Q);
          const F = personFav292(Q); const e = { p: Q, y: s.year, k: 40 };
          const keep = window.personFav292; window.personFav292 = p => p === Q ? { film: F.film } : keep(p);
          let its; try { its = items401(e, 'close', false); } finally { window.personFav292 = keep; }
          return { film: F.film && F.film.title, hobby: its.hobby };
        });
        check(!r.film || (r.hobby && r.hobby.gen === false && r.hobby.item.includes(r.film)), '5. взрослому без увлечения — любимый фильм в подарок', r);
      }
      if (want(6)) {
        const r = await ev(pg, () => {
          const u = usedTitles2752(), P = premTitles522();
          const st = storyFull327('test522|' + s.clock.ticks);
          return { cat: u.has(filmCatalog269[0].title), n: P.size, st: st && st.title, clash: st ? P.has(st.title) : null };
        });
        check(r.cat === true && r.n > 200, '6. названия каталога 269 заняты для своего кино', r);
        check(r.clash === false || r.st == null, '6. сюжет полного метра 327 не берёт название премьеры', r);
      }
      check(X.errors.length === 0, 'ошибок страницы нет', X.errors);
      await X.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
