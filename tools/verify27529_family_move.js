// Проверки сборки 275.29 (fixes27529.js): семья переезжает за границу реже и не в случайную страну.
//   node tools/verify27529_family_move.js        — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27529.js: видно, что ловят проверки (шанс 6%, страны поровну, ~57% до 18).
// Что проверяется:
//  1. Шанс в год — 0,7…1,6% во всех 25 странах, в бедной выше, чем в богатой.
//  2. Страна: веса конечны и положительны у всех 24 стран; родина родителя (birthCountry) — самая вероятная;
//     из бедной страны в богатую чаще, чем в беднее; связанные страны migrantOrigins17 — заметно чаще остальных.
//  3. Детство 0→18 по правилу autonomousFamilyMove (раз в год, не чаще раза в 5 лет, одобрение 80%, как
//     family17.js): доля детей с переездом семьи — в среднем по 25 странам ≤ 15%, в любой стране ≤ 25%.
//  4. Цепочка игры: переезд семьи несовершеннолетнего через beginFamilyMove17 доходит до конца (страна сменилась,
//     ошибок нет), случайных чисел autonomousFamilyMove тратит столько же, сколько прежняя (2 при броске).
//  5. 3 года жизни ребёнка месяцами — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27529\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const errors = [];

async function page(browser, seed, country, age = '0') {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
  }, [seed, country, age]);
  return { pg, ctx };
}

(async () => {
  const browser = await chromium.launch();
  try {
    const { pg, ctx } = await page(browser, 27529, 'eg');
    const all = await pg.evaluate(() => (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */);
    check(all.length === require('./lib/countries').ALL.length /* 360: и kz */, 'все готовые страны', all.length);

    // 1–3. Шанс, веса, доля детств с переездом — правилом autonomousFamilyMove, переезд подменён счётчиком.
    const r = await pg.evaluate((all) => {
      const out = { rate: {}, dest: {}, share: {}, draws: null };
      const realBegin = beginFamilyMove, realRandom = Math.random;
      const parent = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role));
      let moved = null;
      beginFamilyMove = (p, cc) => { moved = cc; };
      Math.random = seeded269(91);
      for (const cc of all) {
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.country = cc; p.birthCountry = cc; p.citizenships = [cc]; p.alive = true; p.age = 35; }
        // шанс: 4000 бросков в год без ограничения «раз в 5 лет»
        let hits = 0; const dest = {};
        for (let i = 0; i < 4000; i++) {
          s.pending = []; s.clock.ticks = 1200 + i * 12; s.mobility.lastFamilyTick = -999; moved = null;
          autonomousFamilyMove();
          if (moved) { hits++; dest[moved] = (dest[moved] || 0) + 1; }
        }
        out.rate[cc] = hits / 4000;
        // веса стран (если есть функция 275.29), иначе — по фактическим выборам
        out.dest[cc] = typeof familyMoveWeights27529 === 'function' ? Object.fromEntries(familyMoveWeights27529(cc, parent)) : dest;
        // детство 0→18: раз в год, «раз в 5 лет», одобрение 80%
        let kids = 0; const N = 600;
        for (let k = 0; k < N; k++) {
          s.mobility.lastFamilyTick = 120000 + k * 300; let away = false; // как в игре: отсчёт «раз в 5 лет» — с рождения
          for (let y = 1; y <= 18; y++) {
            s.pending = []; s.clock.ticks = 120000 + k * 300 + y * 12; moved = null;
            autonomousFamilyMove();
            if (moved) { s.mobility.lastFamilyTick = s.clock.ticks; if (Math.random() < .8) away = true; }
          }
          if (away) kids++;
        }
        out.share[cc] = kids / N;
      }
      // родина родителя
      for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.country = 'nl'; p.birthCountry = 'nl'; p.citizenships = ['nl']; }
      parent.birthCountry = 'ma';
      out.home = typeof familyMoveWeights27529 === 'function' ? Object.fromEntries(familyMoveWeights27529('nl', parent)) : null;
      // случайных чисел на один бросок с переездом
      let n = 0; Math.random = () => { n++; return 0; };
      s.pending = []; s.clock.ticks = 999996; s.mobility.lastFamilyTick = -999; moved = null;
      autonomousFamilyMove(); out.draws = n; out.drawMoved = moved;
      n = 0; Math.random = () => { n++; return .99; };
      s.clock.ticks = 999984; autonomousFamilyMove(); out.drawsNo = n;
      for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.country = 'eg'; p.birthCountry = 'eg'; }
      Math.random = realRandom; beginFamilyMove = realBegin;
      return out;
    }, all);

    const rates = Object.entries(r.rate);
    check(rates.every(([, v]) => v >= .004 && v <= .022), 'шанс переезда в год 0,7…1,6% во всех странах (±шум)', r.rate);
    check(r.rate.eg > r.rate.no * 1.5, 'из Египта переезжают чаще, чем из Норвегии', { eg: r.rate.eg, no: r.rate.no });
    const finite = Object.values(r.dest).every(d => Object.keys(d).length === require('./lib/countries').ALL.length - 1 /* 360 */ && Object.values(d).every(w => Number.isFinite(w) && w > 0));
    check(finite, 'веса: все страны, кроме своей, конечны и положительны', r.dest.eg);
    const w = r.dest.eg || {};
    check((w.us || 0) > (w.rs || 0) * 2 && (w.no || 0) > (w.mx || 0) * 2, 'из Египта в богатую страну вероятнее, чем в бедную', w);
    const wr = r.dest.rs || {};
    check((wr.nl || 0) > (wr.it || 0) && (wr.de || 0) > (wr.it || 0), 'связанные страны migrantOrigins17 (Сербия → Нидерланды, Германия) вероятнее прочих равных', wr);
    const sal = await pg.evaluate(() => Object.fromEntries((typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.map(k => [k, typeof salaryEur27529 === 'function' ? salaryEur27529(k) : economy97.countries[k].salary / economy97.countries[k].fx])));
    const poorer = {};
    for (const cc of ['nl', 'de', 'uk', 'jp', 'fr', 'kr']) { const d = r.dest[cc] || {}, tot = Object.values(d).reduce((a, b) => a + b, 0); poorer[cc] = tot ? Object.entries(d).filter(([k]) => sal[k] < sal[cc]).reduce((a, [, v]) => a + v, 0) / tot : 1; }
    check(Object.values(poorer).every(v => v <= .6), 'из богатой страны (есть куда богаче) местная семья уезжает в страну беднее не в большинстве случаев (≤ 60%)', poorer);
    const wn = r.dest.no || {}, wu = r.dest.us || {};
    const share = (d, k) => (d[k] || 0) / Object.values(d).reduce((a, b) => a + b, 0);
    check(share(wn, 'pl') <= .25 && share(wu, 'mx') <= .25, 'связанная страна беднее (Норвегия → Польша, США → Мексика) — не больше четверти переездов', { pl: share(wn, 'pl'), mx: share(wu, 'mx') });
    const h = r.home || {};
    const hTop = Object.entries(h).sort((a, b) => b[1] - a[1])[0];
    check(hTop && hTop[0] === 'ma', 'родина родителя (Марокко) — самая вероятная страна', h);
    const shares = Object.values(r.share), mean = shares.reduce((a, b) => a + b, 0) / shares.length;
    console.log('     доля детей с переездом семьи к 18 (без очереди окон): средняя ' + (mean * 100).toFixed(1) + '%, ' + Object.entries(r.share).map(([k, v]) => k + ' ' + Math.round(v * 100)).join(' '));
    check(mean >= .03 && mean <= .15, 'в среднем по 25 странам 3…15% детей переезжают с семьёй до 18', mean);
    check(shares.every(v => v <= .25), 'в любой стране ≤ 25%', r.share);
    check(r.draws === 2 && r.drawsNo === 1, 'случайных чисел — как прежде: 2 при переезде, 1 без', { draws: r.draws, drawsNo: r.drawsNo, moved: r.drawMoved });
    // ход месяца зовёт новую функцию: шанс 100% → beginFamilyMove на годовом тике
    const viaMonth = await pg.evaluate(() => {
      if (typeof familyMoveRate27529 !== 'function') return { skip: true };
      const rate = familyMoveRate27529, begin = beginFamilyMove; let called = null;
      familyMoveRate27529 = () => 1; beginFamilyMove = (p, cc) => { called = cc; };
      s.mobility.lastFamilyTick = -999;
      for (let i = 0; i < 12 && !called; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth(); }
      familyMoveRate27529 = rate; beginFamilyMove = begin;
      return { called };
    });
    check(!viaMonth.skip && !!viaMonth.called, 'ход месяца (autonomousMonth) вызывает новую autonomousFamilyMove', viaMonth);
    await ctx.close();

    // 4. Цепочка игры: переезд семьи ребёнка 10 лет из Египта.
    {
      const { pg, ctx } = await page(browser, 2752910, 'eg');
      await pg.evaluate(() => window.__months(12 * 10));
      const before = await pg.evaluate(() => ({ cc: s.country, age: s.age }));
      await pg.evaluate(() => {
        const parent = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role));
        for (const p of s.people.filter(p => p.alive && ['Мать', 'Отец'].includes(p.role))) p.privateCash = Math.max(p.privateCash || 0, countries[p.country].cost * 3);
        const cc = typeof pickFamilyCountry27529 === 'function' ? pickFamilyCountry27529(parent.country, parent) : 'us';
        window.__to = cc;
        beginFamilyMove(parent, cc);
        const f = s.family17?.familyMove; if (f) f.roll = 0;
      });
      await pg.evaluate(() => window.__months(5));
      const after = await pg.evaluate(() => ({ cc: s.country, to: window.__to, log: s.log.slice(0, 12).map(e => e.title) }));
      check(before.age === 10 && after.cc === after.to && after.cc !== 'eg', 'переезд семьи ребёнка доходит до конца', { before, after });
      await pg.evaluate(() => window.__months(12 * 3));
      const nan = await pg.evaluate(() => { const bad = []; const walk = (o, p, d) => { if (d > 6 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad.slice(0, 10); });
      check(!nan.length, '3 года после переезда — без NaN', nan);
      await ctx.close();
    }
    check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
