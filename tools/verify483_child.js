// Проверки сборки 483 «Детство — пустые годы» (child483-data.js, child483.js): свои вехи и мелочи детства и приоритет
// записей о герое до 18 лет в годовом лимите режиссёра 277.
//   node tools/verify483_child.js            — с индексом цен 294
//   INF=off node tools/verify483_child.js    — без индекса
//   BASE=1 — index.html без child483*: проверки нового поведения падают.
//   LIVES=0 — без замера детств (раздел 6).
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__child483On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="child483(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
// Все системы, которые в детстве пишут записи (как стенд замера 24.12).
const ALL = ['fate334', 'remote336', 'career337', 'elder338', 'kin339', 'fam340', 'div341', 'mir342', 'prac343', 'money344', 'adm345', 'circ347', 'vol348', 'fu352', 'chg351', 'w353', 'idol354', 'idol367', 'wed359', 'bday361', 'step363', 'bg350', 'fon375', 'fon381', 'abroad402', 'auto386', 'char382', 'fix388', 'fix408', 'fix413', 'fix415', 'fix416', 'fix417', 'fix420', 'gift401', 'money411', 'nk390', 'ofw410', 'plans385', 'plans412', 'turn379', 'view383', 'fix422', 'fix425', 'fix431', 'fix432', 'fix434', 'fix435', 'cult437', 'fix438', 'views445', 'custody446', 'care447', 'idol448', 'ev449', 'ev450', 'ev451', 'kids452', 'money455', 'health458', 'rel459', 'know460', 'fr461', 'sport474', 'pets475', 'dreams476', 'trips477', 'fix478', 'quiet480', 'greet481'];

async function page(browser, { country = 'ru', seed = 483, age = '0', gender = 'f', inf = process.env.INF || '', flags = [], index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__news333Def = 'rand'; window.__auto325Def = 'some'; }, flags);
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
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.L483 = [];
    const lg = log;
    log = function (title) { const b = s.log[0]; window.__cls277 = ''; const r = lg.apply(this, arguments); if (s.log[0] && s.log[0] !== b) L483.push({ a: s.age, t: String(s.log[0].title), x: String(s.log[0].text || ''), c: window.__cls277 || '?', g: String(s.log[0].tag || ''), m: typeof ctx277 !== 'undefined' && Array.isArray(ctx277) && ctx277.includes('child483') }); return r; };
    // Пассивный ребёнок: окна закрываются последним вариантом.
    window.__ans = () => { for (let k = 0; k < 6; k++) { if (!$('#modal').open && s.pending && s.pending.length) { try { resolvePending(); } catch (e) {} } if (!$('#modal').open) break; const bs = [...document.querySelectorAll('#modal .options button')].filter(b => !b.disabled && /choose\(/.test(b.getAttribute('onclick') || '')); if (!bs.length) { closeModal(); break; } try { bs[bs.length - 1].click(); } catch (e) { closeModal(); } } if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { s.clock.running = false; advanceMonth(); __ans(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __ans(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const OWN = ['must', 'answer', 'important', 'ordinary'];
function quiet(L, a0, a1) { let q = 0; for (let a = a0; a < a1; a++) { const n = L.filter(l => l.a === a && OWN.includes(l.c) && !/^Итоги/.test(l.t)).length; q += n <= 1 ? 1 : 0; } return q; }

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без child483*' : 'код: child483*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('child483-data.js'), j = order.indexOf('child483.js'), f = order.indexOf('fixes27590-data.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && j === d + 1 && j < f && j > order.indexOf('greet481.js') && j > order.indexOf('director277.js') && ORD.tail(order, j, f), '0. child483*.js — после greet481, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('child483.js') && off.includes('child483-data.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы есть, по алфавиту');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 338) && require('./lib/ver454').dv(INDEX0, 338), '0. имя кэша и ?v у director277-data.js — 317.338 или новее');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'child483.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      check(BASE || /Детство — пустые годы с 483/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-483.txt')), '0. CLAUDE.md, CHANGES-483.txt');
      check(BASE || /fn:'child483'/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. правило записи child483 в director277-data.js');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async (index, cc) => {
        const { pg, ctx, errors } = await page(browser, { index, country: cc, flags: ALL });
        const r = await ev(pg, () => { for (let i = 0; i < 40; i++) __month(); return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), z: !!s.child483 }; });
        await ctx.close(); return { r, errors };
      };
      for (const cc of ['ru', 'in']) {
        const a = await run(INDEX0, cc), b = await run(NOFILES, cc);
        check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.z, '1. ' + cc + ': флаг выключен — s побайтово как без child483 (40 мес. с рождения)', a.r.error || b.r.error || { same: a.r.snap === b.r.snap });
        check(!a.errors.length && !b.errors.length, '1. ' + cc + ': ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    // ---------- 2. Тексты всех событий: разметка раскрыта, род героя и человека ----------
    {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, 'child483'] });
      const r = await ev(pg, () => {
        if (typeof ev483 === 'undefined') return { no: 1 };
        const bad = [], P = { id: 'x1', name: 'Нина Петрова', gender: 'f', role: 'Бабушка', alive: true }, Pm = { id: 'x2', name: 'Пётр Иванов', gender: 'm', role: 'Брат', alive: true }, pet = { id: 'p1', name: 'Рекс', sex38: 'm', kind: 'dog' };
        for (const g of ['m', 'f']) {
          s.gender = g;
          for (const [k, e] of Object.entries(ev483)) for (const ctx of [{ p: P, role: 'Бабушка' }, { p: Pm, role: 'Брат' }, { p: pet, pet: 1 }, {}]) {
            const out = [fill483(k, e.title, ctx), ...e.t.map(x => fill483(k, x, ctx))];
            for (const o of out) if (/[{}\[\]|]|undefined|null/.test(o) || o !== o.charAt(0).toUpperCase() + o.slice(1)) bad.push(k + ': ' + o);
          }
        }
        return { bad: bad.slice(0, 6), n: Object.keys(ev483).length, t: Object.values(ev483).every(e => e.t.length >= 2) };
      });
      check(BASE || !r.no && !r.error && !r.bad.length && r.n >= 40 && r.t, '2. ' + (r.n || 0) + ' событий, у каждого не меньше двух текстов, разметка раскрыта у героя и героини', r);
      await ctx.close();
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
    }

    // ---------- 3. Приоритет записей о герое до 18 лет ----------
    {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, 'child483'], age: '18' });
      const r = await ev(pg, () => {
        const t = s.clock.ticks, d = director277();
        const at = (age, n) => { s.age = age; d.y = { age, start: t, n, sk: 0, list: [] }; d.last = {}; d.rep = {}; };
        const out = {};
        at(10, 12); out.heroKid = decide277('ordinary', 'Тайник', false, 'Детство', '', false);
        at(10, 16); out.heroKidFull = decide277('ordinary', 'Тайник', false, 'Детство', '', false);
        at(10, 7); out.bgKid = decide277('ordinary', 'Юбилей · Нина', false, 'Семья', '', false);
        at(10, 6); out.bgKidRoom = decide277('ordinary', 'Юбилей · Нина', false, 'Семья', '', false);
        at(10, 12); d.last[titleKey277('Тайник', '')] = t - 1; out.heroCool = decide277('ordinary', 'Тайник', false, 'Детство', '', false);
        at(30, 12); out.heroAdult = decide277('ordinary', 'Тайник', false, 'Детство', '', false);
        at(30, 7); out.bgAdult = decide277('ordinary', 'Юбилей · Нина', false, 'Семья', '', false);
        at(10, 12); out.must = decide277('must', 'Мир размером с дом', false, 'События', '', false);
        return out;
      });
      check(BASE || r.heroKid === true && r.heroKidFull === false, '3. герой 10 лет: запись о себе проходит лимит 12 своих за год, но не больше 16', r);
      check(BASE || r.bgKid === false && r.bgKidRoom === true, '3. герой 10 лет: «Юбилей · Нина» уступает место — не больше 7 за год', r);
      check(r.heroCool === false, '3. «раз в полгода» не снимается', r);
      check(r.heroAdult === false && r.bgAdult === true && r.must === true, '3. взрослый — как было; обязательная запись — как была', r);
      await ctx.close();
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
    }

    // ---------- 4. Флаг включён: детство ru с рождения — вехи, ничего чужого не тронуто, случайные числа не тратятся ----------
    {
      const run = async (flags) => {
        const { pg, ctx, errors } = await page(browser, { flags, country: 'ru', seed: 4831 });
        const r = await ev(pg, () => {
          let rnd = 0; const R0 = Math.random; window.__cnt = () => { const R = Math.random; Math.random = () => { rnd++; return R(); }; return () => { Math.random = R; return rnd; }; };
          for (let i = 0; i < 40; i++) __month();
          // Случайные числа: отдельный ход month483 их не тратит.
          let used = -1; if (typeof month483 === 'function') { const stop = __cnt(); month483(); used = stop(); }
          const raw = JSON.parse(JSON.stringify(s));
          return { raw, L: L483, bad: __bad(), z: s.child483 || null, used, age: s.age };
        });
        await ctx.close(); return { r, errors };
      };
      const a = await run(ALL), b = await run([...ALL, 'child483']);
      const L = b.r.L || [];
      const kid = L.filter(l => l.m);
      const titles = kid.map(l => l.t);
      check(BASE || titles.includes('Первые шаги') && titles.includes('Первое слово') && new Set(titles).size === titles.length, '4. вехи раннего детства записаны, каждая — один раз', titles);
      check(BASE || b.r.used === 0, '4. ход month483 случайных чисел не тратит', b.r.used);
      check(!(b.r.bad || []).length && !b.errors.length, '4. без NaN и ошибок страницы', [...(b.r.bad || []), ...b.errors].slice(0, 4));
      // Кроме «Истории» и её следов (лента, хронология, итог месяца, номер записи, учёт режиссёра), свой учёт — s тот же.
      const strip = o => { const x = JSON.parse(JSON.stringify(o)); for (const k of ['log', 'logSeq', 'director277', 'child483', 'feed267', 'timeline88', 'eventAudit05', 'chg351', 'receipts']) delete x[k]; if (x.ui05) delete x.ui05.eventSerial; return JSON.stringify(x); };
      const same = !a.r.error && !b.r.error && strip(a.r.raw) === strip(b.r.raw);
      let diff = [];
      if (!same && a.r.raw && b.r.raw) { const walk = (x, y, p) => { if (diff.length > 6 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { diff.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' → ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(JSON.parse(strip(a.r.raw)), JSON.parse(strip(b.r.raw)), 's'); }
      check(BASE || same, '4. деньги, люди, здоровье и всё остальное — как без 483 (40 мес.)', diff);
      check(BASE || (b.r.z && b.r.z.v === 483), '4. свой учёт s.child483', b.r.z);
    }

    // ---------- 5. Старт с 18: ничего не заводится ----------
    {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, 'child483'], age: '18', country: 'us' });
      const r = await ev(pg, () => { for (let i = 0; i < 6; i++) __month(); return { z: !!s.child483, n: L483.filter(l => l.g === 'Детство').length }; });
      check(!r.error && !r.z && r.n === 0, '5. жизнь с 18 лет: s.child483 нет, детских записей нет', r);
      await ctx.close();
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
    }

    // ---------- 6. Замер: детства ru, in, us с рождения до 18 — «тихие» годы до и после ----------
    if (process.env.LIVES !== '0') {
      const specs = [['ru', 11, 'f'], ['in', 21, 'm'], ['us', 31, 'f']];
      const T = { off: [0, 0, 0, 0], on: [0, 0, 0, 0] }, bg = { off: [0, 0], on: [0, 0] };
      const segs = [[0, 6], [6, 12], [12, 18]];
      let errs = [], bad = [], dup = [], late = [];
      for (const [cc, seed, g] of specs) for (const on of [false, true]) {
        const { pg, ctx, errors } = await page(browser, { flags: on ? [...ALL, 'child483'] : ALL, country: cc, seed, gender: g });
        const r = await ev(pg, () => { let n = 0; while (s.age < 18 && !s.dead && n < 240) { n++; try { __month(); } catch (e) {} } return { L: L483, bad: __bad(), age: s.age }; });
        await ctx.close();
        errs.push(...errors); if (r.error) { errs.push(r.error); continue; }
        bad.push(...r.bad);
        const k = on ? 'on' : 'off';
        segs.forEach(([a0, a1], i) => { T[k][i] += quiet(r.L, a0, Math.min(a1, r.age)); });
        T[k][3] += Math.min(18, r.age);
        const early = r.L.filter(l => l.a < 6);
        bg[k][0] += early.filter(l => ['summary', 'sketch'].includes(l.c) || ['Жизнь близких', 'Новости близких', 'Маленькое событие', 'Между делами'].includes(l.g)).length; bg[k][1] += early.length;
        if (on) { const kid = r.L.filter(l => l.m); const seen = {}; for (const l of kid) { if (seen[l.t]) dup.push(cc + ': ' + l.t); seen[l.t] = 1; if (l.a >= 18) late.push(cc + ': ' + l.t); } }
      }
      const pct = (k, i) => Math.round(100 * T[k][i] / (3 * (i === 0 ? 6 : 6)));
      note('тихие годы (своих записей не больше одной) без 483 → с 483: 0–5 ' + pct('off', 0) + '% → ' + pct('on', 0) + '%; 6–11 ' + pct('off', 1) + '% → ' + pct('on', 1) + '%; 12–17 ' + pct('off', 2) + '% → ' + pct('on', 2) + '%');
      note('фон в 0–5: ' + Math.round(100 * bg.off[0] / Math.max(1, bg.off[1])) + '% → ' + Math.round(100 * bg.on[0] / Math.max(1, bg.on[1])) + '%');
      check(BASE || T.on[0] < T.off[0] && pct('on', 0) <= 35, '6. 0–5 лет: тихих лет заметно меньше (не больше 35%)', T);
      check(BASE || T.on[1] <= T.off[1] && T.on[2] <= T.off[2], '6. 6–11 и 12–17: тихих лет не больше, чем без 483', T);
      check(!errs.length && !bad.length, '6. без ошибок страницы и NaN', [...errs, ...bad].slice(0, 4));
      check(!dup.length && !late.length, '6. каждое событие детства — раз за жизнь, после 18 — ни одного', [...dup, ...late].slice(0, 6));
    }
  } catch (e) { check(false, 'исключение', String(e.stack || e)); }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
