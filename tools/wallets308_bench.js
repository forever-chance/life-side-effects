// Стенд сборки 308 «Кошельки людей»: настоящие жизни с рождения до 80 лет — деньги людей (privateCash) по возрасту, роли и
// стране в месяцах расходов страны (cost/12), бедность 298 героя-ребёнка (s.child298.tr), сюжет «друг просит в долг»
// (stories.js 'loan'), покупки жилья роднёй (estates58), наследство и продолжение 274 за старшего взрослого ребёнка.
//   node tools/wallets308_bench.js [жизней на страну=2] [страны=nl,ru,us,br,in,de] [до возраста=80] [достаток=mid]
//   BASE=1 — index.html без wallets308*.js (как до 308); INF=off — без индекса 294; OUT=файл.json — сырые данные;
//   PAR=2 — параллельно (страницы); KIDS=1 — герою к 30 годам партнёр и двое детей (для продолжения).
// Окна отвечаются случайной доступной кнопкой (зерно жизни), время идёт по месяцам (advanceMonth, rollYear).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +(process.argv[2] || 2);
const CC = (process.argv[3] || 'nl,ru,us,br,in,de').split(',');
const MAX = +(process.argv[4] || 80);
const BG = (process.argv[5] || 'mid').split(',');
const PAR = +(process.env.PAR || 2);
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="wallets308(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;

async function page(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors };
}

async function life(pg, cc, bg, seed) {
  await pg.evaluate(([cc, bg, seed]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', cc); set('startAge', '0'); set('gender', seed % 2 ? 'f' : 'm'); set('name', ''); set('background', bg);
    window.__rng = seeded269(seed); Math.random = window.__rng;
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.speed = 1; pulse = function () {};
    window.__W = { snaps: [], loan: [], nan: 0, buys: 0, err: '' };
  }, [cc, bg, seed]);
  const t0 = Date.now();
  for (let chunk = 0; chunk < 200; chunk++) {
    const st = await pg.evaluate(([MAX, KIDS]) => {
      const W = window.__W, rng = window.__rng;
      const cm = p => { const C = countries[p.country]; return C && C.cost > 0 ? (p.privateCash || 0) / (C.cost / 12) : 0; };
      const role = p => parents17().includes(p) ? 'par' : (p.role === 'Партнер' ? 'mate' : (['Друг', 'Знакомый', 'Знакомство'].includes(p.role) ? 'fr' : (p.bio27 || kin27(p) ? 'kin' : 'oth')));
      for (let k = 0; k < 24 && !s.dead && s.age < MAX; k++) {
        if ($('#modal').open) closeModal(); s.clock.running = false;
        const age0 = s.age;
        try { advanceMonth(); } catch (e) { W.err = String(e.message || e).slice(0, 200); }
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
        for (let j = 0; j < 12 && $('#modal').open; j++) {
          const bs = [...document.querySelectorAll('#modal .options button')].filter(b => !b.disabled && !b.hidden && !b.closest('.foot273'));
          if (!bs.length) { closeModal(); break; }
          bs[Math.floor(rng() * bs.length)].click();
        }
        s.pending = []; if ($('#modal').open) closeModal();
        for (const p of s.people) if (p.alive && p.privateCash != null && !Number.isFinite(p.privateCash)) W.nan++;
        if (s.age !== age0) {
          const rows = [];
          for (const p of s.people) if (p.alive && p.age >= 18 && typeof p.privateCash === 'number') rows.push([Math.round(p.age), role(p), +cm(p).toFixed(1), p.country]);
          const a = s.stories?.active;
          W.snaps.push({ age: s.age, cash: +(s.cash / (c().cost / 12)).toFixed(1), rows, pov: s.child298?.tr ? { ...s.child298.tr } : null, loan: (s.stories?.completed || []).filter(e => e.type === 'loan').map(e => e.ending), loanActive: a?.type === 'loan' ? a.route || 'open' : null });
        }
      }
      return { dead: s.dead, age: s.age };
    }, [MAX, process.env.KIDS === '1']);
    if (st.dead || st.age >= MAX || Date.now() - t0 > 1200e3) break;
  }
  // Конец: наследство (estates58), продолжение за старшего взрослого ребёнка или партнёра.
  return pg.evaluate(() => {
    const W = window.__W, z = s.estates58 || { cases: [], assets: [] };
    const cases = (z.cases || []).filter(q => q.person !== 'player').map(q => { const C = countries[q.country]; return { name: q.name, cash: +((q.openingCash || 0) / (C.cost / 12)).toFixed(1) }; });
    const props = (z.assets || []).filter(a => a.type === 'property').length;
    let cont = null;
    try {
      if (!s.dead) { s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); }
      estateObserve58(); render(); if ($('#modal').open) closeModal();
      const list = continueCandidates274().filter(x => !x.disabled && x.age >= 18);
      const pick = list.find(x => x.rel?.kind === 'blood') || list[0];
      if (pick) {
        const had = pick.p.privateCash || 0, cost0 = countries[pick.p.country].cost;
        const pq = (s.estates58?.cases || []).find(q => q.person === 'player');
        const heroEstate = pq ? +((pq.openingCash || 0) / (countries[pq.country].cost / 12)).toFixed(1) : null;
        const ok = continueAs274(pick.id);
        for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
        cont = { ok, rel: pick.label, age: pick.age, had: +(had / (cost0 / 12)).toFixed(1), heroEstate, cash: +(s.cash / (c().cost / 12)).toFixed(1), eur: Math.round(s.cash / (fxRate86(s.country) || 1)), sav: s.savings27545 || null, heir: s.heir27567 || null };
      }
    } catch (e) { W.err = W.err || String(e.message || e).slice(0, 200); }
    const kinBorn = s.people.filter(p => p.birth49 && Array.isArray(p.birth49.parents) && !p.birth49.parents.includes('player') && p.bio27 && (p.bio27.born || 0) > 0).length;
    const loans = (s.people || []).reduce((n, p) => n + (p.debts58 || []).filter(d => d.pay308).length, 0);
    return { snaps: W.snaps, nan: W.nan, err: W.err, cases, props, cont, kinBorn, loans };
  });
}

function pct(a, q) { if (!a.length) return '—'; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(q * b.length))]; }
function summary(out) {
  const bands = [[18, 29], [30, 44], [45, 59], [60, 74], [75, 120]];
  const all = [];
  for (const r of out) for (const sn of r.snaps || []) for (const [a, ro, m, cc] of sn.rows) all.push({ a, ro, m, cc });
  console.log('Деньги людей, месяцев расходов страны (медиана / 90-й перцентиль / максимум), по возрасту:');
  for (const ro of ['par', 'kin', 'mate', 'fr', 'oth', '*']) {
    const row = bands.map(([lo, hi]) => { const v = all.filter(x => (ro === '*' || x.ro === ro) && x.a >= lo && x.a <= hi).map(x => x.m); return lo + '–' + hi + ': ' + (v.length ? pct(v, .5) + '/' + pct(v, .9) + '/' + Math.round(Math.max(...v)) + ' (' + v.length + ')' : '—'); });
    console.log('  ' + ro.padEnd(4) + ' ' + row.join(' · '));
  }
  const byCc = {};
  for (const x of all) if (x.a >= 40 && x.a <= 70) (byCc[x.cc] ??= []).push(x.m);
  console.log('  40–70 по странам (медиана/90%): ' + Object.entries(byCc).map(([k, v]) => k + ' ' + pct(v, .5) + '/' + pct(v, .9)).join(', '));
  const lowShare = (() => { const v = all.filter(x => x.a >= 25 && x.a <= 65); return v.length ? Math.round(100 * v.filter(x => x.m < 1).length / v.length) + '%' : '—'; })();
  console.log('  25–65: меньше месяца расходов — ' + lowShare);
  let pov = { n: 0, any: 0, m1: 0, m2: 0, m3: 0 };
  for (const r of out) { const s18 = (r.snaps || []).find(x => x.age === 18); if (!s18?.pov) continue; const t = s18.pov; pov.n++; pov.m1 += t[1] || 0; pov.m2 += t[2] || 0; pov.m3 += t[3] || 0; if ((t[1] || 0) + (t[2] || 0) + (t[3] || 0) >= 12) pov.any++; }
  console.log(`Бедность 298 героя-ребёнка: ≥1 года ${pov.any}/${pov.n} · мес. туго ${(pov.m1 / (pov.n || 1)).toFixed(1)} тяжело ${(pov.m2 / (pov.n || 1)).toFixed(1)} очень ${(pov.m3 / (pov.n || 1)).toFixed(1)}`);
  const loans = {}; let lives = 0;
  for (const r of out) { lives++; const last = (r.snaps || []).at(-1); for (const e of last?.loan || []) loans[e] = (loans[e] || 0) + 1; }
  console.log('Сюжет «друг просит в долг» (исходы на жизнь): ' + JSON.stringify(loans) + ' из ' + lives + ' жизней');
  const cs = out.flatMap(r => r.cases || []).map(q => q.cash);
  console.log('Наследство родни (деньги при смерти, мес. расходов): медиана ' + pct(cs, .5) + ' · 90% ' + pct(cs, .9) + ' · максимум ' + (cs.length ? Math.round(Math.max(...cs)) : '—') + ' (' + cs.length + ') · домов у людей в estates58 на конец (среднее) ' + (out.reduce((n, r) => n + (r.props || 0), 0) / (out.length || 1)).toFixed(1));
  console.log('Детей у родни за жизнь (birthKin27, среднее) ' + (out.reduce((n, r) => n + (r.kinBorn || 0), 0) / (out.length || 1)).toFixed(1) + ' · ипотек родни 308 (среднее) ' + (out.reduce((n, r) => n + (r.loans || 0), 0) / (out.length || 1)).toFixed(1));
  for (const r of out) if (r.cont) console.log('  продолжение: ' + r.cc + ' ' + r.cont.rel + ' ' + r.cont.age + ' лет · было ' + r.cont.had + ' мес. · наследство героя ' + r.cont.heroEstate + ' мес. · стало ' + r.cont.cash + ' мес. (' + r.cont.eur + ' в валюте страны/курс)' + (r.cont.heir ? ' · срезано ' + JSON.stringify(r.cont.heir) : ''));
  console.log('NaN ' + out.reduce((n, r) => n + (r.nan || 0), 0) + ' · ошибки ' + [...new Set(out.map(r => r.err).filter(Boolean))].slice(0, 5).join(' | '));
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(0); }
(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const jobs = [];
  for (const bg of BG) for (const cc of CC) for (let i = 0; i < N; i++) jobs.push({ cc, bg, seed: 30800 + i * 17 + cc.charCodeAt(0) * 3 + cc.charCodeAt(1) + bg.length * 101 });
  const out = []; let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => {
    const { pg, ctx, errors } = await page(browser);
    while (next < jobs.length) {
      const j = jobs[next++], t = Date.now();
      const r = await life(pg, j.cc, j.bg, j.seed).catch(e => ({ fatal: String(e).slice(0, 300) }));
      Object.assign(r, j, { perr: errors.splice(0).slice(0, 3) });
      out.push(r); if (process.env.OUT) fs.writeFileSync(path.resolve(process.env.OUT), JSON.stringify(out));
      const last = (r.snaps || []).at(-1);
      console.log(j.cc + ' ' + j.bg + ' ' + j.seed + ' до ' + (last ? last.age : '?') + ' · ' + Math.round((Date.now() - t) / 1000) + ' с' + (r.fatal ? ' ОШИБКА ' + r.fatal : '') + (r.err ? ' err ' + r.err : '') + (r.perr.length ? ' pageerror ' + r.perr.join(' | ') : ''));
    }
    await ctx.close();
  }));
  await browser.close();
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
