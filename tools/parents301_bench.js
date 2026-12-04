// Стенд сборки 301 «Деньги родителей: расходы на детей»: настоящие детства с рождения до 18 лет — сколько месяцев
// семья была «туго» / «тяжело» / «очень тяжело» (ступени 298, s.child298.tr) по стране и достатку.
//   node tools/parents301_bench.js [жизней на пару=4] [страны=br,in,ru,us,za,mx,tr,nl,eg,de] [достаток=low,mid,high]
//   BASE=1 — index.html без family301*.js (как до 301); INF=off — без индекса 294.
// Окна отвечаются случайной доступной кнопкой (зерно жизни), время идёт по месяцам (advanceMonth, rollYear).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +(process.argv[2] || 4);
const CC = (process.argv[3] || 'br,in,ru,us,za,mx,tr,nl,eg,de').split(',');
const BG = (process.argv[4] || 'low,mid,high').split(',');
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="family301(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const rows = [];
  for (const bg of BG) for (const cc of CC) {
    const agg = { cc, bg, n: 0, any: 0, hard: 0, m1: 0, m2: 0, m3: 0, kids: 0, cash: 0, nan: 0, wins: 0 };
    for (let i = 0; i < N; i++) {
      const seed = 30100 + i * 13 + cc.charCodeAt(0) * 3 + cc.charCodeAt(1) + bg.length * 101;
      const r = await pg.evaluate(([cc, bg, seed]) => {
        try { localStorage.clear(); } catch (e) {}
        s = null; intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', cc); set('startAge', '0'); set('gender', seed % 2 ? 'f' : 'm'); set('name', ''); set('background', bg);
        const rng = seeded269(seed); Math.random = rng;
        start();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        if ($('#modal').open) closeModal();
        s.pending = []; s.clock.running = false; s.clock.speed = 1; pulse = function () {};
        let nan = 0, wins = 0, maxKids = 0;
        for (let k = 0; k < 18 * 12 + 2 && !s.dead && s.age < 18; k++) {
          if ($('#modal').open) closeModal(); s.clock.running = false;
          try { advanceMonth(); } catch (e) { window.__err301 = String(e.message || e); }
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
          for (let j = 0; j < 12 && $('#modal').open; j++) {
            const q = s.pending[0]; if (q && /298$/.test(String(q.type || ''))) wins++;
            const bs = [...document.querySelectorAll('#modal .options button')].filter(b => !b.disabled && !b.hidden && !b.closest('.foot273'));
            if (!bs.length) { closeModal(); break; }
            bs[Math.floor(rng() * bs.length)].click();
          }
          s.pending = []; if ($('#modal').open) closeModal();
          for (const p of parents17()) if (!Number.isFinite(p.privateCash)) nan++;
          try { maxKids = Math.max(maxKids, sibs298().length + 1); } catch (e) {}
        }
        const tr = s.child298?.tr || {}, cost = countries[s.country].cost;
        return { tr, nan, wins, kids: maxKids, cash: parents17().reduce((n, p) => n + (p.privateCash || 0), 0) / cost, age: s.age, err: window.__err301 || '' };
      }, [cc, bg, seed]);
      agg.n++; const t1 = r.tr[1] || 0, t2 = r.tr[2] || 0, t3 = r.tr[3] || 0;
      agg.m1 += t1; agg.m2 += t2; agg.m3 += t3; agg.any += t1 + t2 + t3 >= 12 ? 1 : 0; agg.hard += t2 + t3 >= 12 ? 1 : 0;
      agg.kids += r.kids; agg.cash += r.cash; agg.nan += r.nan; agg.wins += r.wins;
      if (r.err) errors.push(r.err);
      if (process.env.VERBOSE) console.log(cc, bg, seed, JSON.stringify(r));
    }
    rows.push(agg);
    const f = x => (x / agg.n).toFixed(1);
    console.log(`${bg.padEnd(4)} ${cc}: жизней ${agg.n} · бедность ≥1 года ${agg.any}/${agg.n} · «тяжело»+ ≥1 года ${agg.hard}/${agg.n} · мес. туго ${f(agg.m1)} тяжело ${f(agg.m2)} очень ${f(agg.m3)} · детей до ${f(agg.kids)} · запас родителей в 18 ${f(agg.cash)} cost · окон 298 ${f(agg.wins)} · NaN ${agg.nan}`);
  }
  for (const bg of BG) {
    const R = rows.filter(r => r.bg === bg), n = R.reduce((a, r) => a + r.n, 0);
    const sum = k => R.reduce((a, r) => a + r[k], 0);
    console.log(`ИТОГО ${bg}: бедность ≥1 года ${sum('any')}/${n} · «тяжело»+ ≥1 года ${sum('hard')}/${n} · мес. на жизнь: туго ${(sum('m1') / n).toFixed(1)} тяжело ${(sum('m2') / n).toFixed(1)} очень ${(sum('m3') / n).toFixed(1)}`);
  }
  if (errors.length) console.log('Ошибки:', [...new Set(errors)].slice(0, 8).join(' | '));
  await browser.close();
})();
