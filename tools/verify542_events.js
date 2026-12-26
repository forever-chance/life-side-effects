// Проверки сборки 542 «События и тексты» (events542-data.js, events542.js).
//   node tools/verify542_events.js            — с индексом цен 294
//   INF=off node tools/verify542_events.js    — без индекса
//   BASE=1 — index.html без файлов 542: проверки нового поведения падают.
//  0. Подключение, кэш, build414, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__ev542On — s побайтово как без файлов (встречи, 24 месяца).
//  2. Голос персонажа, место и время у законченной встречи; голос по черте и возрасту; без разметки.
//  3. Развилка при жизни: письмо из прежнего города, письмо от уехавшего, встреча с бывшим, вопрос ребёнка; месяц.
//  4. Отзвук «оставить как есть»: слагаемое обычного уровня и строка 351 (сумма сходится).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="events542(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 542, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__ev542On = 1; }, on);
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
  console.log((BASE ? 'BASE: без events542*' : 'код: events542*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('events542-data.js'), j = order.indexOf('events542.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && ORD.tail(order, j, f), '0. events542*.js — перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || off.includes('events542.js') && off.includes('events542-data.js'), '0. offline-assets.json: файлы есть');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 413), '0. кэш — 317.413 или новее');
      check(BASE || /name:'(?:5(4[2-9]|[5-9]\d)|[6-9]\d\d)'/.test(D('launch414-data.js')) && /\['542',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /events542-data\.js/.test(D('tools/text_audit.py')) && /events542: 542/.test(D('tools/order_check.js')), '0. text_audit, order_check');
      const src = BASE ? '' : D('events542.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /События и тексты с 542/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-542.txt')), '0. CLAUDE.md, CHANGES-542.txt');
    }
    const setup = () => {
      __adult();
      const P = person('Друг', 30); P.orientation = 'hetero'; P.inner = { affection: 70, trust: 70, strain: 5 }; P.bond = 70; P.city18 = residenceCity(); P.country = s.country;
      try { enrichPerson(P); } catch (e) {} s.people.push(P); window.__P = P.id;
      window.__meet = kind => { const p = s.people.find(x => x.id === __P); p.meetingAfter53 = -9; task16('meeting53', 'Встреча · ' + p.name, 1, { person53: p.id, meeting53: kind || 'home', home53: s.country, city53: residenceCity(), partner53: false, startCostRatio: 0 }, 2); const t = s.clock.tasks.at(-1); t.progress = t.duration; s.cash = Math.max(s.cash, 1e6); const h = s.log[0]; finishTask(t); const out = []; for (const e of s.log) { if (e === h) break; out.push(e); } return out; };
      return true;
    };
    if (want(1)) {
      let A, B;
      for (let k = 0; k < 3; k++) {
        A = await page(browser, { on: false }); B = await page(browser, { on: false, base: true });
        if (await ev(A.pg, () => SNAP()) === await ev(B.pg, () => SNAP())) break;
        console.log('     (рождение разошлось — ещё раз)'); await A.ctx.close(); await B.ctx.close();
      }
      const go = pg => ev(pg, a => { (0, eval)('(' + a + ')')(); const kinds = Object.keys(meetingKinds53).filter(k => !meetingKinds53[k].intimate && !meetingKinds53[k].romantic && !meetingKinds53[k].couple); for (let i = 0; i < 24; i++) { if (i % 4 === 0) try { __meet(kinds[i % kinds.length]); } catch (e) {} s.cash = Math.max(s.cash, 1e6); __month(); } try { moodParts351(); } catch (e) {} return SNAP(); }, setup.toString());
      const a = await go(A.pg), b = await go(B.pg);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__ev542On — s побайтово как без файлов 542 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    if (want(2) || want(3) || want(4)) {
      const X = await page(browser, {}); const pg = X.pg;
      await ev(pg, src => { (0, eval)('(' + src + ')')(); return true; }, setup.toString());
      if (want(2)) {
        const r = await ev(pg, () => {
          const kinds = Object.keys(meetingKinds53).filter(k => !meetingKinds53[k].intimate && !meetingKinds53[k].romantic && !meetingKinds53[k].couple);
          const texts = [];
          for (let i = 0; i < 30; i++) { s.clock.ticks++; const L = __meet(kinds[i % kinds.length]); for (const e of L) if (e.v542) texts.push(e.text); }
          const place = texts.filter(x => /^(Январский|Февральский|Мартовский|Апрельский|Майский|Июньский|Июльский|Августовский|Сентябрьский|Октябрьский|Ноябрьский|Декабрьский) (вечер|день), [^,]+, [а-яё]+\./.test(x)).length;
          const voice = texts.filter(x => /: «[^»]+»$/.test(x)).length;
          const raw = texts.filter(x => /[<>\[\]{}|]/.test(x));
          const p = s.people.find(x => x.id === __P);
          const g = id => { p.character43 = { ids: [id] }; p.age = 30; return voice542(p, 'good', 'x'); };
          const kid = (() => { p.age = 8; const v = voice542(p, 'good', 'x'); p.age = 30; return v; })();
          const old = (() => { p.age = 80; const v = voice542(p, 'good', 'x'); p.age = 30; return v; })();
          const sn = SNAP(); place542('cinema', 'k'); voice542(p, 'bad', 'k'); const ro = SNAP() === sn;
          return { n: texts.length, place, voice, raw, warm: g('trait-43'), bold: g('trait-03'), anxious: g('trait-21'), kid, old, ro, ex: texts.slice(0, 3) };
        });
        check(typeof r === 'object' && r.n >= 10, '2. законченные встречи помечены (v542)', r);
        check(r.place >= 2, '2. место и время впереди записи: «Октябрьский вечер, Город, прохладно.»', r);
        check(r.voice >= 3, '2. реплика человека в конце записи', r);
        check(r.raw && r.raw.length === 0, '2. в записях нет неразобранной разметки', r.raw);
        check(r.warm !== r.bold && r.bold !== r.anxious && r.warm && r.kid && r.old && r.kid !== r.warm && r.old !== r.warm, '2. голос — по черте и по возрасту', r);
        check(r.ro === true, '2. голос и место — только чтение s', r.ro);
      }
      if (want(3)) {
        const r = await ev(pg, () => {
          const t = s.clock.ticks, here = residenceCity(), other = (cities[s.country] || []).find(c => c !== here) || 'Кёльн';
          s.forks306 ??= { list: [], seq: 0 }; s.forks306.list ??= [];
          const mk = (kind, dt, extra) => { const i = 9000 + s.forks306.list.length; s.forks306.list.push({ i, kind, t: t - dt, by: 'player', pick: {}, alt: [], who: [], ...extra }); return i; };
          // письмо из прежнего города
          const L = person('Друг', 35); L.bond = 60; L.country = s.country; L.city18 = other; try { enrichPerson(L); } catch (e) {} s.people.push(L);
          mk('moveCity', 72, { alt: [{ stay: 1, cc: s.country, city: other }] });
          // уехавший
          const S = person('Друг', 33); S.bond = 55; S.country = s.country === 'de' ? 'fr' : 'de'; S.city18 = countries[S.country].city; try { enrichPerson(S); } catch (e) {} s.people.push(S);
          mk('stay', 60, { who: [S.id], alt: [{ cc: S.country, follow: 1 }] });
          // бывший
          const E = person('Бывший партнер', 31); E.country = s.country; E.city18 = here; try { enrichPerson(E); } catch (e) {} s.people.push(E);
          mk('split', 80, { who: [E.id] });
          // ребёнок
          const K = person('Ребенок', 12); K.country = s.country; K.city18 = here; K.bio27 = { parents: ['player'] }; try { enrichPerson(K); } catch (e) {} s.people.push(K);
          const realKids = window.kidsHome298; window.kidsHome298 = () => [K];
          s.ev542 = { v: 542, t0: t - 100, mt: t - 1, last: t - 100, n: 0, done: [], tr: -99 };
          const C = cands542(s.ev542, t), kinds = [...new Set(C.map(c => c.k))].sort().join('');
          const recs = [];
          for (const k of ['l', 's', 'e', 'k']) { const c = C.find(x => x.k === k); if (!c) continue; if (s.director277) { s.director277.y = null; s.director277.sk = []; } const h = s.log[0]; const ok = tail542(c, t + recs.length); recs.push({ k, ok, title: s.log[0] !== h ? s.log[0].title : null, text: s.log[0] !== h ? s.log[0].text : null }); }
          window.kidsHome298 = realKids;
          const raw = recs.filter(x => /[<>\[\]{}|]/.test(x.text || ''));
          // месяц: снимок в первый месяц, потом не чаще промежутка
          const z0 = s.ev542; s.ev542 = null; month542(); const snap = !!s.ev542 && s.ev542.n === 0 && s.ev542.last === s.clock.ticks; s.ev542 = z0;
          return { kinds, recs, raw, snap };
        });
        check(r.kinds === 'ekls', '3. кандидаты: письмо из города, от уехавшего, бывший, вопрос ребёнка', r);
        const T = k => (r.recs || []).find(x => x.k === k) || {};
        check(T('l').ok && /^Из прежнего города · /.test(T('l').title) && /пишет — /.test(T('l').text) && /Прошло 6 лет/.test(T('l').text), '3. письмо из прежнего города', T('l'));
        check(T('s').ok && /^Письмо издалека · /.test(T('s').title) && /Прошло 5 лет/.test(T('s').text), '3. письмо от того, кто уехал', T('s'));
        check(T('e').ok && /^Столкнулись на улице · /.test(T('e').title) && /по-прежнему|своя семья|детей|ребёнок/.test(T('e').text), '3. встреча с бывшим', T('e'));
        check(T('k').ok && /^Детский вопрос · /.test(T('k').title) && /спрашивает: «(Мама|Папа), /.test(T('k').text), '3. вопрос ребёнка', T('k'));
        check(r.raw && r.raw.length === 0, '3. без неразобранной разметки', r.raw);
        check(r.snap === true, '3. первый месяц — только снимок', r);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          const t = s.clock.ticks; s.character43 = { ids: ['trait-29'] };
          const b0 = moodBase27545(); s.turn379 = s.turn379 || {}; const keep = s.turn379.hist; s.turn379.hist = [{ k: 't40', c: 'keep', t: t - 2 }];
          const b1 = moodBase27545(), P = moodParts351(), sum = P.rows.reduce((n, x) => n + x.v, 0), row = P.rows.find(x => x.k === 'keep542');
          s.character43 = { ids: ['trait-21'] }; const b2 = moodBase27545();
          s.turn379.hist = [{ k: 't40', c: 'keep', t: t - 20 }]; const b3 = moodBase27545();
          s.turn379.hist = keep;
          return { d1: b1 - b0, d2: b2 - b0, d3: b3 - b0, sum, T: P.T, row };
        });
        check(Math.abs(r.d1 - .5) < 1e-6 && Math.abs(r.d2 + .5) < 1e-6 && Math.abs(r.d3) < 1e-6, '4. «оставить как есть»: +0,5 год, у тревожного −0,5, потом 0', r);
        check(r.row && Math.abs(r.sum - r.T) < 1e-6, '4. строка 351 и сумма = обычный уровень', r);
      }
      check(X.errors.length === 0, 'ошибок страницы нет', X.errors);
      await X.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
