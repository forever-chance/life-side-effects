// Проверки сборки 496 «Творчество II» (books496-data.js, books496.js, books496-win.js).
//   node tools/verify496_books.js            — с индексом цен 294
//   INF=off node tools/verify496_books.js    — без индекса
//   BASE=1 — index.html без файлов 496: проверки нового поведения падают.
//   ONLY=0,2 — только эти разделы; DOCS=1 — собрать docs/plans/creative/texts-496.md.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__books496On — s побайтово как без файлов (книга, продолжение готово, дело, 24 мес.).
//  2. Продолжение: кнопка и причины; новая рукопись «… Книга вторая»; выход — интерес тянется к первой книге;
//     первую покупают заново (seg326 'series'), прогноз = факт; после слабой — интерес ниже, чем сам по себе.
//  3. Встречи с читателями: приглашение окном очереди, ответ — настроение, запись, знакомство; своя встреча раз в год.
//  4. Работы, которые можно показать: годы своего дела — строка опыта проектов, карточка и окно.
//  5. Карточка книги: кнопки, отрисовка не пишет в s.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="books496(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 496, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__books496On = 1; }, on);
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

async function helpers(pg) {
  await pg.evaluate(() => {
    window.__book = (aud, crit, cc, title) => {
      const x = creative27(); x.projects = x.projects.filter(p => p.status === 'published' || p.status === 'abandoned');
      const p = createBook27(title || 'Тихий район', genres27[0], 12);
      p.status = 'published'; p.released = s.clock.ticks - 1; p.critics = crit; p.audience = aud; p.route = 'publisher'; p.quality = 70;
      p.contract = { months: 24, total: Math.round(c().wage * .1), country: cc || s.country }; p.paidMonths = 0;
      onPublish326(p, s.clock.ticks - 1); return p.id;
    };
    window.__ready = (id, mr, cr, q) => { const p = book326(id); p.progress = p.scale; p.status = 'review'; p.route = 'publisher'; p.due = s.clock.ticks + 1; p.roll = .05; p.marketRoll = mr; p.criticsRoll = cr; p.quality = q; p.attempts = 1; };
    window.__biz = months => {
      s.cash = 1e8; const keepT = toast; toast = () => {};
      try { startEnterprise152('services', 'Мастерская «Добрые руки»', 'repair'); } finally { toast = keepT; }
      const b = s.enterprise152; if (b) b.opened159 = s.clock.ticks - months;
      if ($('#modal').open) closeModal(); s.pending = [];
      return !!b;
    };
    window.__new = h => { const i = h ? s.log.indexOf(h) : -1; return i >= 0 ? s.log.slice(0, i) : s.log.slice(); };
    window.__opts = () => [...document.querySelectorAll('#modal button')].map(b => ({ t: b.textContent.trim(), d: b.disabled || b.getAttribute('aria-disabled') === 'true' }));
  });
}

(async () => {
  if (process.env.DOCS === '1') {
    global.window = {}; const vm = require('vm'); const ctx = { window: {} }; vm.createContext(ctx);
    vm.runInContext(D('books496-data.js') + ';this.C=cfg496;this.T=T496;', ctx);
    const T = ctx.T, out = ['# 496 «Творчество II» — тексты', '', 'Собрано из books496-data.js (`DOCS=1 node tools/verify496_books.js`). Разметка: {T} — книга, {R} — первая книга серии, {N} — имя, {C} — город, {P} — сколько пришло, [м|ж] — по полу героя, {м|ж} — по полу человека.', ''];
    const walk = (o, p) => { if (typeof o === 'string') out.push('- **' + p + '**: ' + o); else if (Array.isArray(o)) o.forEach((v, i) => walk(v, p + '[' + i + ']')); else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], p ? p + '.' + k : k); };
    walk(T, ''); fs.mkdirSync(path.join(ROOT, 'docs/plans/creative'), { recursive: true });
    fs.writeFileSync(path.join(ROOT, 'docs/plans/creative/texts-496.md'), out.join('\n') + '\n'); console.log('docs/plans/creative/texts-496.md'); return;
  }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без books496*' : 'код: books496*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('books496-data.js'), j = order.indexOf('books496.js'), f = order.indexOf('fixes27590-data.js'), w = order.indexOf('books496-win.js'), g = order.indexOf('gate277b.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('fixes487.js') && j > order.indexOf('books326.js') && ORD.tail(order, j, f), '0. books496*.js — после fixes487 и books326, перед fixes27590*.js', order.slice(j - 2, j + 3));
      check(BASE || w >= 0 && w < g, '0. books496-win.js — до gate277b.js');
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || ['books496.js', 'books496-data.js', 'books496-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      const V = require('./lib/ver454');
      check(BASE || V.cache(D('offline-worker.js'), 355) && V.dv(INDEX0, 355), '0. кэш и ?v director277-data.js — 317.355 или новее');
      check(BASE || /name:'496'/.test(D('launch414-data.js')) && /\['496',/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
      check(BASE || /fn:'books496'/.test(D('director277-data.js')) && /pendingClass277\.readers496/.test(D('director277-data.js')) && /books496-data\.js/.test(D('tools/text_audit.py')) && /books496: 496/.test(D('tools/order_check.js')), '0. director277-data, text_audit, order_check');
      const src = BASE ? '' : D('books496.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Творчество II с 496/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-496.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/creative/texts-496.md')), '0. CLAUDE.md, CHANGES-496.txt, texts-496.md');
    }

    // ---------- 1. Без флага — побайтово ----------
    if (want(1)) {
      let A, B;
      for (let k = 0; k < 3; k++) {
        A = await page(browser, { on: false }); B = await page(browser, { on: false, base: true });
        if (await ev(A.pg, () => SNAP()) === await ev(B.pg, () => SNAP())) break;
        console.log('     (рождение разошлось — ещё раз)'); await A.ctx.close(); await B.ctx.close();
      }
      for (const X of [A, B]) await helpers(X.pg);
      const run = () => { __adult(); const id = __book(72, 70); const p = book326(id); const q = createBook27('Тихий район. Книга вторая', genres27[0], 12); q.series496 = { root: id, prev: id, n: 2 }; p.seq496 = q.id; __ready(q.id, .2, .6, 70); __biz(25); for (let i = 0; i < 24; i++) { s.cash = Math.max(s.cash, 1e7); __month(); } return SNAP(); };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__books496On — s побайтово как без файлов 496 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2) || want(3) || want(4) || want(5)) {
      const X = await page(browser, {}); const pg = X.pg; await helpers(pg);
      await ev(pg, () => { __adult(); s.job = null; });
      if (want(2)) {
        const r = await ev(pg, () => {
          const weak = __book(30, 40, null, 'Чужой ключ'), good = __book(72, 70, null, 'Тихий район');
          const out = { weakWhy: seqWhy496(book326(weak)), goodWhy: seqWhy496(book326(good)) };
          out.ok = startSeq496(good); if ($('#modal').open) closeModal();
          const p = book326(good), q = book326(p.seq496);
          out.title = q?.title; out.sr = q?.series496; out.have = seqWhy496(p);
          return { ...out, id: q?.id, root: good };
        });
        check(r.weakWhy && r.weakWhy.length > 5 && r.goodWhy === '', '2. «Написать продолжение»: у слабой книги — причина, у удачной — можно', r);
        check(r.ok && r.title === 'Тихий район. Книга вторая' && r.sr?.n === 2 && r.sr?.root === r.root && /пишется/.test(r.have || ''), '2. новая рукопись «… Книга вторая», серия помнит первую, второй раз — «уже пишется»', r);
        const pub = await ev(pg, ([id, root]) => {
          __ready(id, .2, .6, 70);
          const R = book326(root), pred = at27514(1, () => royaltyAt326(R)), inc0 = R.income;
          const h = s.log[0]; __month(); const q = book326(id);
          const recs = __new(h).map(e => e.title + ' — ' + e.text);
          const seg = (R.seg326 || []).find(g => g.k === 'series');
          const pred2 = at27514(1, () => royaltyAt326(R)), inc1 = R.income; __month();
          return { st: q.status, aud: q.audience, own: q.series496?.adj?.own, seg: !!seg, recs, pred2: Math.round(pred2), got: Math.round(R.income - inc1), line: lines27514().inc.some(x => x.id === 'book326:' + root) };
        }, [r.id, r.root]);
        check(pub.st === 'published' && pub.aud > pub.own + 8, '2. продолжение вышло: интерес тянется к первой книге (выше, чем сама по себе)', pub);
        check(pub.recs.some(x => /^Серия · «Тихий район\. Книга вторая»/.test(x)) && pub.seg, '2. запись «Серия · …», первую покупают заново (seg326 series)', pub);
        check(pub.pred2 > 0 && Math.abs(pub.pred2 - pub.got) <= 1, '2. авторские первой книги: прогноз = факт', pub);
        const down = await ev(pg, () => {
          const a = __book(36, 75, null, 'Ночь без сна'); const p = book326(a);
          const keep = gate276; const id = (startSeq496(a), book326(a).seq496); if ($('#modal').open) closeModal();
          __ready(id, .9, .1, 40); __month(); const q = book326(id);
          return { st: q.status, aud: q.audience, own: q.series496?.adj?.own, seg: (p.seg326 || []).some(g => g.k === 'series') };
        });
        check(down.st === 'published' && down.aud < down.own, '2. после слабой книги и при слабой критике — интерес ниже, чем сам по себе', down);
      }
      if (want(3)) {
        const r = await ev(pg, () => {
          s.mood = 50; s.clock.fatigue = 10; s.pending = []; s.books496 = null;
          const id = __book(80, 70, null, 'Лето в Эрфурте');
          let T = s.clock.ticks, got = null;
          for (let i = 0; i < 200 && !got; i++) { const z = st496(); z.inv = -999; z.meetT = -999; invite496(z, T + i); got = s.pending.find(q => q.type === 'readers496'); }
          if (!got) return { none: true };
          s.pending = [got]; got.t = s.clock.ticks;
          resolvePending();
          const title = $('#modal h2')?.textContent || '', opts = __opts();
          const h = s.log[0], mood0 = s.mood, people0 = s.people.length, cnt = __rand();
          const i = opts.findIndex(o => /ответить на вопросы/i.test(o.t)); const btn = [...document.querySelectorAll('#modal button')][i]; btn && btn.click();
          const nr = cnt();
          const recs = __new(h).map(e => e.title + ' — ' + e.text);
          return { title, opts: opts.map(o => o.t), mood: s.mood - mood0, recs, pend: s.pending.length, meetT: s.books496?.meetT === s.clock.ticks, nr, friend: s.people.length - people0, why: meetWhy496(book326(id)) };
        });
        check(!r.none && /Встреча с читателями/i.test(r.title), '3. приглашение — окно очереди «Встреча с читателями · …»', r);
        check(r.mood >= 1 && r.recs?.some(x => /^Встреча с читателями · /.test(x)) && r.pend === 0 && r.meetT, '3. ответ: настроение, запись, окно снято', r);
        check(r.nr === 0, '3. Math.random игры не тратится', r);
        check(/Снова можно|Недавно/.test(r.why || ''), '3. своя встреча — не чаще раза в год (причина с датой)', r);
        const r2 = await ev(pg, () => { const id = __book(80, 70, 'us', 'Далёкий берег'); return { why: meetWhy496(book326(id)) }; });
        check(/почти не знают/.test(r2.why || ''), '3. книгу из другой страны здесь не зовут читать', r2);
      }
      if (want(4)) {
        const r = await ev(pg, () => {
          s.enterprise152 = null; s.otherEnterprises168 = []; s.books496 = null; path16().experience.projects = [];
          __biz(25); __month(); __month();
          const P = path16().experience.projects.filter(x => x.k496 === 'biz');
          const html = workOverview58();
          showcase496(); const title = $('#modal h2')?.textContent || ''; if ($('#modal').open) closeModal();
          return { n: P.length, t: P.map(x => x.title + ' · ' + x.field), card: /show496/.test(html), title };
        });
        check(r.n === 1 && /2-й год/.test(r.t[0] || ''), '4. второй год своего дела — строка опыта проектов, один раз', r);
        check(r.card && /показать/i.test(r.title), '4. «Моя работа»: карточка «Что можно показать» и окно', r);
      }
      if (want(5)) {
        const r = await ev(pg, () => {
          const id = __book(72, 70, null, 'Белая ночь'); const snap = SNAP(); bookMenu27(id); const o = __opts().map(x => x.t); const same = SNAP() === snap; if ($('#modal').open) closeModal();
          return { o, same };
        });
        check(r.o.some(t => /продолжение/i.test(t)) && r.o.some(t => /встреча с читателями/i.test(t)) && r.same, '5. карточка книги: «Написать продолжение», «Встреча с читателями»; отрисовка не пишет в s', r);
      }
      check(X.errors.length === 0, '2–5. без ошибок страницы', X.errors);
      await X.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
