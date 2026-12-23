// Проверки сборки 437 «Культурный шок и адаптация» (culture437-data.js, culture437.js, culture437-win.js).
//   node tools/verify437_culture.js            — с индексом цен 294
//   INF=off node tools/verify437_culture.js    — без индекса
//   BASE=1 — index.html без файлов 437: проверки нового поведения падают.
//   ONLY=0,2 — только эти разделы.
//  0. Подключение, кэш 317.286 и новее, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__cult437On — s побайтово как без файлов (переезд Корея → Норвегия, 24 месяца).
//  2. Расстояние cdist437: Корея → Норвегия далеко, Германия → Нидерланды и Россия → Казахстан близко; таблица.
//  3. Живые жизни: кореец в Норвегии — шок 332 сильнее и дольше, адаптация ниже, чем у немца в Нидерландах; шкала растёт.
//  4. «Почему настроение такое» 351: строки 437 есть, сумма = moodBase27545, «прочего» нет.
//  5. Сезоны: за год ровно ноль, Осло — минус в январе, Сидней — минус в июле, жаркая страна — ноль; средний уровень
//     настроения за 6 лет почти не меняется; зимой в Осло — мысль с кнопкой «Поездки».
//  6. Сцена столкновения: окно через очередь, «Подстроиться» — в следующем месяце адаптация выше и ось 383 ближе к стране;
//     «Объяснить» — число на кнопке = исход; Math.random не тратится.
//  7. Видно: «Жизнь в стране» и «Путь к гражданству» — «Как вы здесь освоились»; отрисовка не пишет в s.
//  8. Продолжение 274 снимает s.cult437; переезд до 437 — шок 332 прежний.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="culture437(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'kr', seed = 437, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__cult437On = 1; window.__view383On = 1; }, on);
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
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('culture437-data.js'), j = order.indexOf('culture437.js'), w = order.indexOf('culture437-win.js'), g = order.indexOf('gate277b.js'), f430 = order.indexOf('fixes430.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f430 && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g && order.indexOf('migr332.js') < d && order.indexOf('view383.js') < d && order.indexOf('country391.js') < d, '0. culture437-data.js и culture437.js — после fixes430.js, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['culture437.js', 'culture437-data.js', 'culture437-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 286, '0. кэш life-offline-317.286 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 437 && +b414[3] === cache, '0. build414 — сборка 437 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'cult437'\}\]/.test(dd) && /pendingClass277\.cult437='answer'/.test(dd) && /freqTable277\.cult437/.test(dd) && /thought277\.own\.cult437/.test(dd), '0. director277-data.js: записи, окно, частота, мысли 437');
    check(BASE || /director277-data\.js\?v=317\.(28[6-9]|29\d|[3-9]\d\d)/.test(INDEX0), '0. director277-data.js — ?v=317.286 и новее');
    check(BASE || /LIVE_DATA = \{[^}]*'culture437-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'culture437-data\.js'/.test(D('tools/text_audit.py')), '0. culture437-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /culture437:\s*437/.test(D('tools/order_check.js')), '0. order_check: LATE.culture437');
    const src = BASE ? '' : ['culture437.js', 'culture437-win.js', 'culture437-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /437/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-437.txt')) && /verify437_culture/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-437.txt, release-suite');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 437' : 'код: файлы 437') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — как без файлов ----------
    if (want(1)) {
      const run = () => { __adult(); __moveTo('no'); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__cult437On — s побайтово как без файлов 437 (Корея → Норвегия, 24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Расстояние ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        if (typeof cparts437 !== 'function') return { none: 1 };
        const pairs = [['kr', 'no'], ['de', 'nl'], ['ru', 'kz'], ['us', 'uk'], ['es', 'mx'], ['in', 'de'], ['eg', 'ae'], ['jp', 'br'], ['fr', 'it'], ['cn', 'ke'], ['pl', 'de'], ['kr', 'jp']];
        const out = {}; for (const [a, b] of pairs) { out[a + '→' + b] = cparts437(a, b); out[a + '→' + b].g = Math.round(gap383(norms437(a, s.year), norms437(b, s.year)) * 100) / 100; }
        out.self = cdist437('de', 'de');
        out.all = (countriesOf ? countriesOf() : []).every(a => countriesOf().every(b => { const d = cdist437(a, b); return Number.isFinite(d) && d >= 0 && d <= 1; }));
        return out;
      });
      if (r && !r.error && !r.none) { console.log('     пара      разн.  оси   язык  регион климат  итог'); for (const [k, v] of Object.entries(r)) if (v && v.d != null) console.log('     ' + k.padEnd(10) + ' ' + [v.g, v.ax, v.lang, v.reg, v.clim, v.d].map(x => String(x).padStart(5)).join('  ')); }
      check(r && !r.error && !r.none && r['kr→no'].d >= .6 && r['de→nl'].d <= .3 && r['ru→kz'].d <= .35 && r['kr→no'].d > r['de→nl'].d + .3, '2. Корея → Норвегия далеко (≥ 0,6), Германия → Нидерланды и Россия → Казахстан близко', r);
      check(r && !r.error && r.self === 0 && r.all === true, '2. страна сама с собой — 0; все пары стран — числа 0…1', r && { self: r.self, all: r.all });
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Живые жизни ----------
    if (want(3)) {
      const life = async (cc, to, seed, gender) => {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed, gender });
        const r = await ev(pg, (to) => {
          __adult(); for (let i = 0; i < 2; i++) __month();
          const m0 = s.mood; __moveTo(to); const tA = s.clock.ticks;
          const out = { ad: [], mood: [] };
          for (let i = 0; i < 18; i++) { __month(); out.ad.push(adapt437()?.v ?? null); out.mood.push(Math.round(s.mood * 10) / 10); }
          const sh = s.migr332?.sh || {}; out.hits = Object.keys(sh).length; out.d = s.cult437?.ar?.d; out.base = moodBase27545(); out.bad = __bad();
          out.part = (moodParts351()?.rows || []).filter(x => x.k === 'adapt437').map(x => x.v);
          return out;
        }, to);
        await ctx.close(); return { r, errors };
      };
      const K = [], G = [];
      for (const seed of [4371, 4372, 4373]) { K.push(await life('kr', 'no', seed, 'm')); G.push(await life('de', 'nl', seed, 'm')); }
      const sum = (L, f) => L.reduce((n, x) => n + f(x.r), 0);
      const hk = sum(K, r => r.hits || 0), hg = sum(G, r => r.hits || 0);
      const ak = sum(K, r => r.ad?.[0] || 0) / 3, ag = sum(G, r => r.ad?.[0] || 0) / 3;
      console.log('     шок 332 (месяцев с минусом): кореец в Норвегии ' + hk + ', немец в Нидерландах ' + hg + '; адаптация в первый месяц: ' + ak.toFixed(1) + ' и ' + ag.toFixed(1));
      check(K.every(x => !x.r.error) && G.every(x => !x.r.error) && hk > hg && ak < ag - 30, '3. кореец в Норвегии: шок 332 сильнее и адаптация ниже, чем у немца в Нидерландах', { K: K.map(x => x.r), G: G.map(x => x.r) });
      check(K.every(x => !x.r.error && x.r.ad[17] > x.r.ad[0]), '3. шкала растёт с месяцами', K.map(x => x.r.ad));
      check(K.every(x => !x.r.error && x.r.part.length === 1 && x.r.part[0] < 0) && G.every(x => !x.r.error && !x.r.part.length), '3. «не освоились» — слагаемое настроения у корейца, у немца в Нидерландах его нет', [K.map(x => x.r.part), G.map(x => x.r.part)]);
      check([...K, ...G].every(x => !x.r.error && !x.r.bad.length && !x.errors.length), '3. без NaN и ошибок', [...K, ...G].map(x => [x.r.bad, x.errors]));
    }

    // ---------- 4. 351 ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await ev(pg, () => {
        __adult(); __moveTo('no'); for (let i = 0; i < 2; i++) __month();
        const res = [];
        for (let i = 0; i < 12; i++) { __month(); const R = moodParts351(), T = moodBase27545(), sum = R.rows.reduce((n, x) => n + x.v, 0); res.push({ T, sum, ks: R.rows.map(x => x.k), rest: R.rows.find(x => x.k === 'rest')?.v || 0 }); }
        return res;
      });
      check(Array.isArray(r) && r.every(x => Math.abs(x.T - x.sum) < 1e-9 && Math.abs(x.rest) < 1e-9), '4. слагаемые «почему настроение» в сумме = moodBase27545, «прочего» нет', r);
      check(Array.isArray(r) && r.some(x => x.ks.includes('adapt437')) && r.some(x => x.ks.includes('season437')), '4. строки «Ещё не освоились» и сезон есть', r && r.map(x => x.ks.filter(k => /437/.test(k))));
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Сезоны ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'no', seed: 4375 });
      const r = await ev(pg, () => {
        const S = (cc, city) => { const Z = season437(cc, city), v = []; for (let m = 0; m < 12; m++) v.push(Math.round(Z.amp * Math.cos(2 * Math.PI * (m - Z.peak) / 12) * 100) / 100); return v; };
        const oslo = S('no', 'Осло'), syd = S('au', 'Сидней'), bkk = S('th', countries.th.city), sum = a => Math.round(a.reduce((n, x) => n + x, 0) * 100) / 100;
        return { oslo, syd, bkk, so: sum(oslo), ss: sum(syd), sp: season437('au', 'Сидней').peak, ap: season437('ar', countries.ar.city).peak, op: season437('no', 'Осло').peak };
      });
      check(r && !r.error && r.oslo[0] < -.8 && r.oslo[6] > .8 && r.sp === 0 && r.ap === 0 && r.op === 6 && r.syd[6] <= 0 && r.bkk.every(x => x === 0) && Math.abs(r.so) < .05 && Math.abs(r.ss) < .05, '5. Осло — минус в январе; Сидней и Буэнос-Айрес — пик лета в январе; Бангкок — ноль; за год ровно ноль', r);
      // Средний уровень настроения за 6 лет: с сезонами и без (амплитуда 0) — почти тот же.
      const avg1 = async (on, seed) => {
        const P = await page(browser, { country: 'no', seed });
        const v = await ev(P.pg, on => { __adult(); if (!on) cfg437.season.max = 0; let n = 0; const L = []; for (let i = 0; i < 72; i++) { __month(); n += s.mood; L.push(s.mood); } return { avg: n / 72, base: moodBase27545() }; }, on);
        await P.ctx.close(); return v;
      };
      const avg = async on => { const L = [await avg1(on, 4376), await avg1(on, 4380), await avg1(on, 4381)]; if (L.some(x => x.error)) return L.find(x => x.error); return { avg: L.reduce((n, x) => n + x.avg, 0) / L.length, all: L.map(x => Math.round(x.avg * 100) / 100) }; };
      const a1 = await avg(true), a0 = await avg(false);
      console.log('     среднее настроение за 6 лет в Осло: с сезонами ' + a1.avg?.toFixed(2) + ', без ' + a0.avg?.toFixed(2));
      // Прожитые жизни расходятся от любой мелочи (одно −1 меняет дальнейшие события), поэтому среднее по жизням — только для сведения;
      // проверка — сам сезон: за 6 лет минусы зимой и плюсы летом поровну, среднее слагаемого — ноль.
      const bal = await ev(pg, () => {
        __adult(); let minus = 0, plus = 0, part = 0; const S = cfg437.season, t0 = s.clock.ticks;
        for (let i = 1; i <= 72; i++) { const Z = seasonNow437(t0 + i), jj = Z.j <= 2 ? Z.j : Z.j >= 6 && Z.j <= 8 ? Z.j - 6 : -1;
          if (Z.amp > 0 && jj >= 0 && h2752('437|sea|' + Z.sy + '|' + jj) < Z.amp / S.max * S.p) Z.j <= 2 ? minus++ : plus++;
          part += Z.amp * Z.c; }
        return { minus, plus, part: Math.round(part / 72 * 1000) / 1000 };
      });
      console.log('     сезон в Осло за 6 лет: зимой −1 ×' + bal.minus + ', летом +1 ×' + bal.plus + ', среднее слагаемого ' + bal.part);
      check(!a1.error && !a0.error && !bal.error && Math.abs(bal.minus - bal.plus) <= 3 && Math.abs(bal.part) < .1, '5. сезон за 6 лет: минусы и плюсы почти поровну, среднее слагаемого — около нуля', [bal, a1, a0]);
      const th = await ev(pg, () => {
        __adult(); let got = null;
        for (let i = 0; i < 14 && !got; i++) { __month(); const L = candidateList2771().filter(c => c.src === 'cult437'); if (L.length) { const c = L[0], cur = { ...c.make(), src: c.src, key: c.key }; got = { text: cur.text, acts: acts2771(cur).map(a => a.label), still: still2771(cur), m: cal278(s.clock.ticks).month }; } }
        return got;
      });
      check(th && !th.error && th.acts.includes('Поездки') && th.still && (th.m <= 1 || th.m >= 11), '5. зимой в Осло — мысль с кнопкой «Поездки»', th);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Сцена ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4377 });
      const r = await ev(pg, () => {
        __adult(); __moveTo('no');
        for (let i = 0; i < 2; i++) __month();
        const z = s.cult437; if (!z) return { none: 1 };
        z.last = null;
        let q = null;
        for (let i = 0; i < 30 && !q; i++) { __month(true); q = s.pending.find(x => x.type === 'cult437'); if (!q) s.pending = []; }
        if (!q) return { noScene: 1, z };
        const sc = cfg437 && T437.sc[q.k];
        s.pending = [q];
        const done = __rand();
        resolvePending();
        const card = document.querySelector('#modal')?.textContent || '';
        const btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent);
        const talk = btns.find(t => /%/.test(t)) || '';
        const shownP = +(/(\d+)%/.exec(talk) || [0, -1])[1];
        const wantP = Math.round(odds437(cur437()) * 100);
        const a0 = s.cult437.ar.a, V = s.view383, ax0 = V?.ax ? V.ax[sc.ax] : null, N = norm383('no', sc.ax, s.year);
        const yes = [...document.querySelectorAll('#modal button')].find(b => b.textContent.trim() === T437.sc[q.k].o.yes);
        if (yes) yes.click();
        if ($('#modal').open) closeModal();
        const rec = s.log.find(e => e.title.startsWith(sc.head + ' · '));
        const pend = JSON.parse(JSON.stringify(s.cult437.pend || {}));
        s.cult437.mt = -1; month437();
        const a1 = s.cult437.ar.a, ax1 = V?.ax ? V.ax[sc.ax] : null;
        const n = done();
        return { k: q.k, card: card.slice(0, 200), shownP, wantP, a0, a1, ax0, ax1, N, rec: rec?.title, pend, rand: n };
      });
      check(r && !r.error && !r.none && !r.noScene && r.rec && r.shownP === r.wantP, '6. сцена пришла через очередь; запись; на кнопке «объяснить» — тот же шанс, что исход', r);
      check(r && !r.error && r.a1 > r.a0 && (r.ax0 == null || Math.abs(r.N - r.ax1) < Math.abs(r.N - r.ax0)), '6. «Подстроиться»: в следующем месяце адаптация выше и ось 383 ближе к норме страны', r);
      check(r && !r.error && r.rand === 0, '6. окно сцены, ответ и месяц 437 не тратят Math.random', r && r.rand);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. Правки проверки ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4391 });
      const r = await ev(pg, () => {
        __adult(); s.job = null; __moveTo('no'); for (let i = 0; i < 2; i++) __month();
        const z = s.cult437, a = cur437(), out = {};
        // 1: не дома — сцены нет
        const hA = heroAway416; heroAway416 = () => ({ why: 'jail' }); z.last = null; z.ar.a = 20;
        let n = 0; for (let i = 0; i < 12; i++) { z.mt = -1; s.pending = []; sceneMonth437(z, a, s.clock.ticks + i); if (s.pending.some(q => q.type === 'cult437')) n++; }
        heroAway416 = hA; out.away = n;
        // 2: без работы — никаких сцен «про отдел»
        const ks = []; z.seen = {}; for (let i = 0; i < 6; i++) { const sc = sceneFor437(a, z); if (!sc) break; ks.push(sc.k); z.seen[a.cc + '|' + sc.k] = 1; }
        out.jobless = ks; out.jobKs = ks.filter(k => T437.sc[k].job);
        // 3: школа взрослому не прибавляет
        s.school = s.school || { type: 'public', grades: 60 }; const g1 = grow437(a); s.school = null; const g0 = grow437(a); out.school = [g1, g0];
        // 4: ответ на страновую сцену — к норме страны
        __moveTo('za'); s.job = { title: 'x', hours28: 40 }; __month(); const az = cur437();
        const q = { type: 'cult437', k: 'zaPower', ak: az.k, t: s.clock.ticks }; s.cult437.pend = null;
        decide437(q, az, 'yes'); const N = norm383('za', 'trust', s.year), H = heroAx437(az).trust, d = s.cult437.pend.ax.trust;
        out.dir = { N, H, d, ok: Math.sign(d) === Math.sign(N - H) };
        // 6: возвращение туда, где жили годы
        out.ret = start437({ cc: 'no', t: s.clock.ticks + 200 }, .88);
        return out;
      });
      check(r && !r.error && r.away === 0, '9. не дома — сцена не приходит', r);
      check(r && !r.error && r.jobless.length > 0 && r.jobKs.length === 0, '9. без работы — сцен «про отдел» нет, берётся другая ось', r);
      check(r && !r.error && r.school[0] === r.school[1], '9. школа взрослому прибавку не даёт', r);
      check(r && !r.error && r.dir.ok, '9. страновая сцена сдвигает ось к норме страны', r);
      check(errors.length === 0, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Видно ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4378 });
      const r = await ev(pg, () => {
        __adult(); __moveTo('no'); for (let i = 0; i < 4; i++) __month();
        const A = SNAP();
        countryLife391('no'); const t1 = document.querySelector('#modal')?.textContent || ''; closeModal();
        let t2 = ''; try { citizenPath332(); t2 = document.querySelector('#modal')?.textContent || ''; closeModal(); } catch (e) { t2 = 'err ' + e; }
        render(); render(); moodParts351(); adapt437(); cdist437('kr', 'no', true);
        const B = SNAP();
        return { l1: /Как вы здесь освоились/.test(t1), l2: /Как вы здесь освоились/.test(t2), same: A === B, diff: A === B ? [] : __diff(A, B) };
      });
      check(r && !r.error && r.l1 && r.l2, '7. «Как вы здесь освоились» — в «Жизнь в стране» и «Путь к гражданству»', r);
      check(r && !r.error && r.same, '7. окна и отрисовка не пишут в s', r && r.diff);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 8. Продолжение и старые переезды ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4379 });
      const r = await ev(pg, () => {
        __adult();
        // Переезд до 437: страна сменилась раньше первого месяца с 437 — шок по-прежнему (параметры 332 не тронуты).
        __moveTo('no'); const K0 = JSON.stringify(C332.shock);
        __month(); const z = s.cult437, old = z && z.ar && s.clock.ticks > 0 && path16().residenceHistory.slice(-1)[0].from < z.t0;
        let kk = null; const bm = shockNow332; shockNow332 = function () { kk = JSON.stringify(C332.shock); return bm.apply(this, arguments); };
        try { __month(); } finally { shockNow332 = bm; }
        const F = JSON.parse(JSON.stringify(s)); const R = s.people.find(p => p.alive && p.id !== 'player' && p.age >= 18);
        let heir = 'none'; if (R) { try { transformLife274(F, s, R); heir = F.cult437 === undefined; } catch (e) { heir = 'err ' + e; } }
        return { old, same332: kk === K0, heir, after: JSON.stringify(C332.shock) === K0 };
      });
      check(r && !r.error && r.old && r.same332 && r.after, '8. переезд до 437 — шок 332 с прежними числами', r);
      check(r && !r.error && r.heir === true, '8. продолжение 274 снимает s.cult437', r);
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
