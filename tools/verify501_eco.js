// Проверки сборки 501 «Экология и контраст стран» (eco501-data.js, eco501.js, eco501-win.js).
//   node tools/verify501_eco.js            — с индексом цен 294
//   INF=off node tools/verify501_eco.js    — без индекса
//   BASE=1 — index.html без файлов 501: проверки нового поведения падают.
//   ONLY=0,3 — только эти разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var; бытовые сцены —
//     по четыре у каждой страны реестра, заголовки свои (и после нормализации замера an2412).
//  1. Под webdriver без window.__eco501On — s побайтово как без файлов (норвежец переезжает в Марокко, поездка, 24 мес.).
//  2. Ось eco: норвежец в Марокко — страна «проще» его, марокканец в Норвегии — «зеленее»; немец в Нидерландах — почти ровно.
//  3. Впечатления impress501: Осло → Марракеш в июле — пыль; Белград → Амстердам — цены выше; Амстердам → Белград — ниже;
//     Осло → Дубай летом — жара; Осло → Дели зимой — смог; Марракеш → Осло — чистый воздух; та же страна и город — пусто.
//  4. Поездка: впечатление дописано к «Поездка осталась в памяти» (норвежец в Марракеше — кашель от пыли).
//  5. Сцена экологии: окно через очередь, «объяснить» — число на кнопке = исход; «подстроиться» сдвигает ось к стране;
//     Math.random не тратится.
//  6. Бытовые сцены страны: в Японии за 6 лет — все четыре японские заголовка, класс «обычное».
//  7. Переезд: через месяц — «Первые недели · Город» с впечатлением.
//  8. Отрисовка не пишет в s; мысль 277.1 с кнопкой «Как здесь принято»; продолжение 274 снимает s.eco501.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="eco501(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'no', seed = 501, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__eco501On = 1; }, on);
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
    window.__moveTo = (cc, city) => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = city || countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, city: s.housing.city, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
    // Поездка «прямо сейчас»: завершается в этом месяце (travelEndMonth52 без хода месяца).
    window.__trip = (cc, city, m, days = 7) => { const x = travel52(); x.lastEnd = -1; s.clock.month = m; const t = { id: 'trip501-' + s.clock.ticks, status: 'away', departed: s.clock.ticks, home: s.country, country: cc, city, days, comfort: 'standard', fee: 0 }; x.trips.push(t); travelEndMonth52(); return t; };
  });
  return { pg, ctx, errors };
}
// Нормализация заголовка, как в замере tools/diversity/an2412.py (head).
function head(t) {
  const a = t.split(' · ')[0].replace(/\d+/g, '#');
  if (!/^[A-ZА-ЯЁ][a-zа-яё]+ /.test(t)) return a.replace(/[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+/g, 'X').trim();
  return a.replace(/(?:[A-ZА-ЯЁ][a-zа-яёA-ZА-ЯЁ'’\-]+ ?)+/, 'X ').trim();
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('eco501-data.js'), j = order.indexOf('eco501.js'), w = order.indexOf('eco501-win.js'), g = order.indexOf('gate277b.js'), f487 = order.indexOf('fixes487.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f487 && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g && order.indexOf('country331.js') < d && order.indexOf('trips477.js') < d && order.indexOf('fixes435.js') < d, '0. eco501-data.js и eco501.js — после fixes487.js, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['eco501.js', 'eco501-data.js', 'eco501-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 360, '0. кэш life-offline-317.360 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 501 && +b414[3] === cache, '0. build414 — сборка 501 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'eco501a'\}\]/.test(dd) && /\['ordinary',\{fn:'eco501o'\}\]/.test(dd) && /pendingClass277\.eco501='answer'/.test(dd) && /freqTable277\.eco501/.test(dd) && /thought277\.own\.eco501/.test(dd), '0. director277-data.js: записи, окно, частота, мысли 501');
    check(BASE || require('./lib/ver454').dv(INDEX0, 360), '0. director277-data.js — ?v=317.360 и новее');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'eco501-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'eco501-data\.js'/.test(ta), '0. eco501-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /eco501:\s*501/.test(D('tools/order_check.js')), '0. order_check: LATE.eco501');
    const src = BASE ? '' : ['eco501.js', 'eco501-win.js', 'eco501-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /501/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-501.txt')) && /verify501_eco/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-501.txt, release-suite');
    check(BASE || /\['501',/.test(D('ui453-data.js')), '0. строка «Что нового» 501');
    if (!BASE) {
      const vm = require('vm'), c = {}; vm.createContext(c); vm.runInContext(D('eco501-data.js') + ';this.T=T501;this.C=cfg501', c);
      const reg = {}; vm.createContext(reg); reg.window = reg; vm.runInContext(D('countries-registry.js'), reg);
      const known = (D('countries-registry.js').match(/const known = \[([^\]]*)\]/) || [0, ''])[1].match(/'([a-z]{2})'/g).map(x => x.slice(1, 3));
      const L = c.T.life, bad = known.filter(cc => !Array.isArray(L[cc]) || L[cc].length < 4);
      check(!bad.length, '0. бытовые сцены — не меньше четырёх у каждой страны реестра (' + known.length + ')', bad);
      const titles = Object.values(L).flat().map(x => x[0]), heads = Object.entries(L).flatMap(([cc, v]) => v.map(x => [cc, head(x[0])]));
      const dupT = titles.filter((x, i) => titles.indexOf(x) !== i);
      const byHead = {}; for (const [cc, h] of heads) (byHead[h] ??= new Set()).add(cc);
      const dupH = Object.entries(byHead).filter(([, v]) => v.size > 1).map(([h, v]) => h + ':' + [...v]);
      check(!dupT.length && !dupH.length, '0. заголовки бытовых сцен свои у каждой страны (и после нормализации замера)', { dupT, dupH });
      const sc = c.T.sc, badSc = Object.entries(sc).filter(([, S]) => !S.head || !S.text || !S.o?.yes || !S.o?.self || !/\{P\}%/.test(S.o?.talk || '') || !['yes', 'self', 'ok', 'no'].every(k => S.rec?.[k]));
      check(!badSc.length, '0. у каждой сцены экологии — три кнопки (у третьей число) и четыре итога', badSc.map(x => x[0]));
      const cT = Object.keys(c.C.time), noT = known.filter(cc => !cT.includes(cc));
      check(!noT.length, '0. отношение ко времени — у всех стран реестра', noT);
    }
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 501' : 'код: файлы 501') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — как без файлов ----------
    if (want(1)) {
      const run = () => { __adult(); for (let i = 0; i < 2; i++) __month(); __moveTo('ma', 'Марракеш'); __trip('ma', 'Марракеш', 6); for (let i = 0; i < 24; i++) __month(); __trip('eg', 'Каир', 6); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__eco501On — s побайтово как без файлов 501 (Норвегия → Марокко, поездки, 24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ось eco ----------
    if (want(2)) {
      const one = async (cc, to, city, seed) => {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed });
        const r = await ev(pg, ([to, city]) => { if (typeof heroEco501 !== 'function') return { none: 1 }; __adult(); __month(); const h0 = heroEco501(); __moveTo(to, city); __month(); return { h0, h: heroEco501(), gap: gap501(), n: norm331(to, 'axis.eco', s.year) }; }, [to, city]);
        await ctx.close(); return { r, errors };
      };
      const NM = await one('no', 'ma', 'Марракеш', 5012), MN = await one('ma', 'no', 'Осло', 5013), DN = await one('de', 'nl', 'Амстердам', 5014);
      console.log('     ось eco: норвежец ' + NM.r.h + ' в Марокко (расхождение ' + NM.r.gap + '); марокканец ' + MN.r.h + ' в Норвегии (' + MN.r.gap + '); немец в Нидерландах (' + DN.r.gap + ')');
      check(!NM.r.none && !NM.r.error && NM.r.gap <= -.25 && MN.r.gap >= .25 && Math.abs(DN.r.gap) < .35, '2. норвежец в Марокко — страна «проще» его, марокканец в Норвегии — «зеленее», немец в Нидерландах — почти ровно', [NM.r, MN.r, DN.r]);
      check([NM, MN, DN].every(x => !x.errors.length), '2. без ошибок страницы', [NM, MN, DN].map(x => x.errors));
    }

    // ---------- 3. Впечатления ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'no', seed: 5015 });
      const r = await ev(pg, () => {
        if (typeof impress501 !== 'function') return { none: 1 };
        __adult();
        const done = __rand();
        const I = (hc, hcity, dc, dcity, m, noise = 30) => impress501({ cc: hc, city: hcity, noise, grew: hc }, { cc: dc, city: dcity, m }, { mode: 'trip', key: hc + dc + m }).map(x => x.k + (x.X ? ':' + x.X : '') + (x.R ? ':' + x.R : ''));
        const out = {
          'Осло→Марракеш 7': I('no', 'Осло', 'ma', 'Марракеш', 6),
          'Белград→Амстердам 5': I('rs', 'Белград', 'nl', 'Амстердам', 4),
          'Амстердам→Белград 5': I('nl', 'Амстердам', 'rs', 'Белград', 4),
          'Осло→Дубай 7': I('no', 'Осло', 'ae', 'Дубай', 6),
          'Осло→Пекин 1': I('no', 'Осло', 'cn', 'Пекин', 0),
          'Марракеш→Осло 7': I('ma', 'Марракеш', 'no', 'Осло', 6),
          'Москва→Москва': I('ru', 'Москва', 'ru', 'Москва', 3),
          'Берлин→Мехико': I('de', 'Берлин', 'mx', 'Мехико', 3)
        };
        const txt = tripImpression501({ id: 'x', home: 'no', country: 'ma', city: 'Марракеш' }, 6).text;
        return { out, txt, rnd: done() };
      });
      if (r && r.out) for (const [k, v] of Object.entries(r.out)) console.log('     ' + k.padEnd(22) + ' ' + v.join(', '));
      const O = r?.out || {}, has = (k, x) => (O[k] || []).some(y => y.startsWith(x));
      check(r && !r.none && !r.error && O['Осло→Марракеш 7']?.[0] === 'dust', '3. Осло → Марракеш летом — главное впечатление пыль', r);
      check(has('Белград→Амстердам 5', 'priceHi') && has('Амстердам→Белград 5', 'priceLo'), '3. Белград → Амстердам — всё дороже, Амстердам → Белград — дешевле', O);
      check(has('Осло→Дубай 7', 'heat') && has('Осло→Пекин 1', 'smog') && has('Марракеш→Осло 7', 'clean'), '3. Дубай летом — жара, Пекин зимой — смог, Осло после Марракеша — чистый воздух', O);
      check(Array.isArray(O['Москва→Москва']) && !O['Москва→Москва'].length && has('Берлин→Мехико', 'time'), '3. та же страна и город — пусто; Берлин → Мехико — отношение ко времени', O);
      check(r && /пыль/.test(r.txt || '') && r.rnd === 0, '3. текст впечатления о Марракеше — о пыли; Math.random не тратится', r && { txt: r.txt, rnd: r.rnd });
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Поездка ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'no', seed: 5016 });
      const r = await ev(pg, () => {
        __adult(); s.housing.city = 'Осло'; __month(); __room();
        const t = __trip('ma', 'Марракеш', 6);
        const e = s.log.find(x => /^Поездка осталась в памяти/.test(x.title));
        return { st: t.status, imp: t.imp501, text: e?.text || null };
      });
      check(r && !r.error && r.st === 'completed' && Array.isArray(r.imp) && r.imp[0] === 'dust' && /пыль/.test(r.text || ''), '4. норвежец в Марракеше: к «Поездка осталась в памяти» дописана пыль', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Сцена экологии ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'no', seed: 5017 });
      const r = await ev(pg, () => {
        if (typeof openWin501 !== 'function') return { none: 1 };
        __adult(); __month(); __moveTo('ma', 'Марракеш'); for (let i = 0; i < 3; i++) __month();
        const z = s.eco501; if (!z) return { noState: 1 };
        const got = [], n0 = __rand();
        let n = 0;
        for (let k = 0; k < 2; k++) {
          let q = null; z.last = null;
          for (let i = 0; i < 60 && !q; i++) { __month(true); q = s.pending.find(x => x.type === 'eco501'); if (!q) s.pending = []; }
          if (!q) { got.push({ noScene: 1 }); continue; }
          s.pending = [q];
          const sh0 = z.sh || 0, hero0 = heroEco501();
          resolvePending();
          const btns = [...document.querySelectorAll('#modal .options button, #modal button')].map(b => b.textContent.trim());
          const talk = btns.find(t => /%/.test(t)) || '';
          const shownP = +(/(\d+)%/.exec(talk) || [0, -1])[1], wantP = Math.round(cfg501 && T501.sc[q.k] ? (function(){ const O = cfg501.eco.odds, a = arrival332(); const y = a && a.cc === s.country ? Math.max(0, (s.clock.ticks - a.t) / 12) : s.age / 2; return Math.max(O.min, Math.min(O.max, O.base + Math.min(O.maxYears, y) * O.years)); })() * 100 : -1);
          const how = k === 0 ? 'talk' : 'yes', S = T501.sc[q.k];
          const lab = how === 'talk' ? talk : S.o.yes;
          const b = [...document.querySelectorAll('#modal button')].find(x => x.textContent.trim().toLowerCase() === lab.toLowerCase());
          const ok = h2752('501|roll|' + q.k + '|' + q.cc + '|' + q.t) < shownP / 100;
          const cnt = __rand();
          if (b) b.click();
          n += cnt();
          if ($('#modal').open) closeModal();
          const rec = s.log.find(e => e.title === S.head + ' · ' + countries[q.cc].name);
          got.push({ k: q.k, how, shownP, wantP, okExp: ok, rec: rec?.text || null, recOk: rec ? rec.text === (how === 'talk' ? S.rec[ok ? 'ok' : 'no'] : S.rec.yes) : false, sh0, sh1: z.sh || 0, hero0, hero1: heroEco501(), nc: norm331(q.cc, 'axis.eco', s.year), btn: !!b });
          s.pending = [];
        }
        n0();
        // Сам месяц 501 (без хода месяца других систем): случайных чисел не тратит.
        for (let i = 0; i < 12; i++) { z.mt = -1; z.last = null; s.pending = []; const c = __rand(); monthEco501(); n += c(); }
        return { got, rnd: n };
      });
      const G = r?.got || [];
      check(r && !r.error && !r.none && G.length === 2 && G.every(x => !x.noScene && x.btn), '5. две сцены экологии пришли окном через очередь', r);
      check(G[0] && G[0].shownP === G[0].wantP && G[0].recOk, '5. «объяснить по-своему»: число на кнопке = шанс, итог записи = исход броска', G[0]);
      check(G[1] && G[1].recOk && G[1].sh1 !== G[1].sh0 && Math.abs(G[1].hero1 - G[1].nc) < Math.abs(G[1].hero0 - G[1].nc), '5. «подстроиться» — ось сдвинулась к норме страны', G[1]);
      check(r && r.rnd === 0, '5. ответ на сцену и месяц 501 не тратят Math.random', r && r.rnd);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Бытовые сцены ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'jp', seed: 5018 });
      const r = await ev(pg, () => {
        __adult(); const L = (typeof T501 === 'object' ? T501.life.jp : []).map(x => x[0]), cls = {};
        for (let i = 0; i < 72; i++) { __month(); }
        const got = L.filter(t => s.log.some(e => e.title === t));
        for (const t of got) cls[t] = recordClass277(t, 'Город', false, ['eco501o']);
        return { L, got, cls };
      });
      check(r && !r.error && r.L.length === 4 && r.got.length === 4, '6. в Японии за 6 лет — все четыре японские бытовые сцены', r);
      check(r && r.got && Object.values(r.cls).every(c => c === 'ordinary'), '6. класс бытовой сцены — обычное', r && r.cls);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Переезд ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'no', seed: 5019 });
      const r = await ev(pg, () => {
        __adult(); s.housing.city = 'Осло'; s.clock.month = 5; __month(); __month();
        __moveTo('ma', 'Марракеш');
        __month(); __month(); __month();
        const e = s.log.find(x => /^Первые недели · /.test(x.title));
        return { e: e ? { title: e.title, text: e.text } : null, mvs: s.eco501?.mvs };
      });
      check(r && !r.error && r.e && /Марракеш/.test(r.e.title) && Array.isArray(r.mvs) && r.mvs.length, '7. через месяц после переезда — «Первые недели · Марракеш» с впечатлением', r);
      check(errors.length === 0, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 8. Отрисовка, мысль, продолжение ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'no', seed: 5020 });
      const r = await ev(pg, () => {
        __adult(); __month(); __moveTo('ma', 'Марракеш'); for (let i = 0; i < 3; i++) __month();
        const A = SNAP(); render(); const L = candidateList2771().filter(c => c.src === 'eco501'); const B = SNAP();
        const c = L[0], cur = c ? { ...c.make(), src: c.src, key: c.key } : null;
        const F = { eco501: { v: 501 } }; let del = null;
        try { const T = transformLife274; del = /F\.eco501/.test(String(T)) || null; } catch (e) {}
        return { same: A === B, th: !!c, text: cur?.text, acts: cur ? acts2771(cur).map(a => a.label) : [], still: cur ? still2771(cur) : null, del };
      });
      check(r && !r.error && r.same, '8. отрисовка и список мыслей не пишут в s', r);
      check(r && r.th && r.acts.includes('Как здесь принято') && r.still === true, '8. мысль 277.1 о мусоре с кнопкой «Как здесь принято»', r);
      check(BASE || /F\.eco501\)\s*delete F\.eco501/.test(D('eco501.js')), '8. продолжение 274 снимает s.eco501');
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
