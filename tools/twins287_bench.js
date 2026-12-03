// Стенд сборки 287 «Двойня»: частота двоен и троен на 1000 рождений по настоящему пути рождения у родни (birthKin27 со
// всеми обёртками), против таблицы twinRates287 с тем же распределением возраста матерей.
//   node tools/twins287_bench.js [рождений на страну] [страны через запятую]
// Возраст матери — 20…44, около 29 в среднем (как у первых и вторых детей). Дети после подсчёта убираются.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const N = Number(process.argv[2] || 3000);
const LIST = (process.argv[3] || 'jp,cn,in,nl,us,ru,za,eg').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { const e = document.getElementById('startAge'); if (e) { e.value = '18'; e.dispatchEvent(new Event('change', { bubbles: true })); } Math.random = seeded269(42); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); });
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { if ($('#modal').open) closeModal(); s.clock.running = false; window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; });
  console.log('страна  рождений  двойни/1000 (ждём)  тройни/1000 (ждём)  разнополых среди двоен  однояйцевых среди двоен');
  for (const cc of LIST) {
    const r = await pg.evaluate(({ cc, N }) => {
      familyState27();
      const mk = (g, age) => { const p = person('Родственник', age, g, cc); p.role = 'Родственник'; p.country = cc; p.city18 = cities[cc][0]; s.people.push(p); return p; };
      const a = mk('f', 29), b = mk('m', 31); familyState27();
      const u = { a: a.id, b: b.id, status: 'together', due: s.clock.ticks, since: s.clock.ticks };
      let births = 0, twins = 0, trip = 0, mixed = 0, mz = 0, exp2 = 0, exp3 = 0;
      const t0 = s.clock.ticks;
      for (let i = 0; i < N; i++) {
        s.clock.ticks = t0 + i + 1;
        const age = Math.max(18, Math.min(44, Math.round(20 + 9 * (Math.random() + Math.random() + Math.random() - 1.5) * 1.6 + 9)));
        a.age = age; u.due = s.clock.ticks; u.finished = null;
        const o = naturalOdds287(a.birthCountry || a.country, age); exp2 += o.p2; exp3 += o.p3;
        const before = new Set(s.people.map(p => p.id));
        const p = birthKin27(u, false);
        const kids = s.people.filter(q => !before.has(q.id));
        if (!p || !kids.length) continue;
        births++;
        if (kids.length === 2) { twins++; if (kids[0].gender !== kids[1].gender) mixed++; if (kids[0].mz287 && kids[0].mz287 === kids[1].mz287) mz++; }
        if (kids.length === 3) trip++;
        const gone = new Set(kids.map(k => k.id));
        s.people = s.people.filter(q => !gone.has(q.id));
        for (const x of [a, b]) if (x.bio27?.children) x.bio27.children = x.bio27.children.filter(id => !gone.has(id));
      }
      s.clock.ticks = t0;
      s.people = s.people.filter(q => q !== a && q !== b);
      return { cc, births, twins, trip, mixed, mz, exp2: exp2 / N * 1000, exp3: exp3 / N * 1000, table: twinRates287[cc].r };
    }, { cc, N });
    const per = x => (x / r.births * 1000).toFixed(1);
    console.log(`${r.cc.padEnd(6)}  ${String(r.births).padStart(8)}  ${per(r.twins).padStart(6)} (${r.exp2.toFixed(1)}; табл. ${r.table})  ${per(r.trip).padStart(6)} (${r.exp3.toFixed(2)})  ${r.twins ? (r.mixed / r.twins * 100).toFixed(0) + '%' : '—'}  ${r.twins ? (r.mz / r.twins * 100).toFixed(0) + '%' : '—'}`);
  }
  if (errors.length) console.log('ошибки страницы:', errors.slice(0, 5));
  await browser.close();
})();
