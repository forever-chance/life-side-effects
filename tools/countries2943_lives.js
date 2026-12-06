// Стенд сборки 294.3 «Богатые и бедные страны»: длинные жизни с прежними уровнями стран (без fixes2943*.js) и с новыми,
// те же зёрна. По годам: зарплата и деньги героя к стоимости жизни страны, доля лет без денег (на счёте меньше месяца
// расходов), долги, NaN и ошибки. Игрок — tools/harness.js (случайные действия) и простой policy: учится и ищет работу.
//   node tools/countries2943_lives.js N [до возраста=70] [доля действий=0.3] [зерно=7] [параллельно=2]
//   CC=ru,de,in,us — страны по кругу; BASE=1 — только прежние уровни; ONLY=1 — только новые; OUT=файл.json; SUMMARY=файл.json
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 4, MAX = +process.argv[3] || 70, ACT = +(process.argv[4] || .3), SEED = +process.argv[5] || 7, PAR = +process.argv[6] || 2;
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || 'ru,de,in,us').split(',');

function policy(i) {
  const FIELDS = Object.keys(fields16), my = FIELDS[i % FIELDS.length], lvl = i % 2 ? 'bachelor' : 'vocational';
  const quiet = fn => { const t = toast; toast = () => {}; try { return typeof forceRun276 === 'function' ? forceRun276(fn) : fn(); } catch (e) { console.error('P2943 ' + e.message); } finally { toast = t; } };
  window.__P2943 = () => {
    if (!s || s.dead) return;
    const x = path16();
    for (const a of x.applications) { if (a.status === 'offered') quiet(() => acceptStudy16(a.id)); if (a.status === 'accepted' && !x.study) for (const pay of ['family', 'self', 'loan']) { quiet(() => studyStart16(a.id, pay)); if (x.study) break; } }
    if (s.age >= 18 && s.age <= 20 && !x.study && !x.diplomas.some(d => d && !d.legacy) && !x.applications.some(a => ['submitted', 'offered', 'accepted', 'enrolled'].includes(a.status))) {
      const city = residenceCity(), pool = programs16.filter(p => p.country === s.country && p.city === city && p.field === my && p.level === lvl && !p.english2791 && !p.copy27911);
      const pool2 = pool.length ? pool : programs16.filter(p => p.country === s.country && p.city === city && p.level === lvl);
      if (pool2.length) quiet(() => apply16(pool2[(i + s.age) % pool2.length].id));
    }
    if (s.age < 18 || s.job || x.study || s.age >= 66) return;
    for (const a of x.jobApplications) { if (a.status === 'offered' && a.expires >= s.clock.ticks) { quiet(() => acceptJob16(a.id)); quiet(() => startJob16(a.id)); if (s.job) return; } }
    for (const a of x.jobApplications) if (a.status === 'interview' && a.expires >= s.clock.ticks) quiet(() => interview16(a.id));
    const live = () => x.jobApplications.filter(a => ['submitted', 'interviewing'].includes(a.status) || a.status === 'interview' && a.expires >= s.clock.ticks).length;
    if (live() >= 2) return;
    for (const f of [my, FIELDS[(i + s.age) % FIELDS.length]]) {
      Object.assign(x.view, { field: f, format: 'near', country: s.country, page: 0 }); x.marketKey = null;
      quiet(() => makeVacancies16());
      for (const v of x.vacancies.slice()) if (!jobEligibility16(v).why.length && live() < 2) quiet(() => applyJob16(v.id));
    }
  };
}

async function life(browser, i, off) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seed = SEED * 1000 + i;
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let now = 1764000000000 + seed; Date.now = () => now++; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (off && rel === 'index.html') body = String(body).replace(/<script src="fixes2943(-data)?\.js[^"]*"><\/script>/g, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length];
  await pg.evaluate(([cc]) => { for (const [k, v] of [['startAge', '18'], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, [cc]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  await pg.evaluate(HARNESS);
  await pg.evaluate(policy, i);
  const years = {}; let st = { age: 0, dead: false }; const nan = [];
  const t0 = Date.now();
  for (let k = 0; k < 4000 && !st.dead && st.age < MAX && Date.now() - t0 < 1800e3; k++) {
    await pg.evaluate(() => { try { __P2943(); } catch (e) { console.error('P2943 ' + e.message); } });
    st = await pg.evaluate(`__H.run(6,${ACT})`);
    await pg.evaluate('__H.dump()');
    const y = await pg.evaluate(() => {
      const bad = [], cost = c().cost;
      for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health })) if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k);
      const debt = (s.debts || []).reduce((n, d) => n + (Number.isFinite(d.balance) ? d.balance : Number.isFinite(d.amount) ? d.amount : 0), 0);
      let ret = 0; try { ret = typeof retired283 === 'function' && retired283() ? (typeof ownBenefit283 === 'function' ? ownBenefit283() : 0) : 0; } catch (e) {}
      return { age: s.age, year: s.year, cc: s.country, job: !!s.job, sal: s.job ? s.job.salary / cost : 0, cash: s.cash / cost, debt: debt / cost,
        mode: s.housing?.mode || '', ret: ret * 12 / cost, study: !!path16().study, apps: (path16().jobApplications || []).map(a => a.status).join(','), bad };
    });
    years[y.age] = y; if (y.bad.length) nan.push(y.age + ':' + y.bad.join(','));
  }
  await ctx.close();
  return { i, cc, off, years, nan, errors: errors.slice(0, 5), end: st };
}

function summary(out) {
  const med = a => { const b = a.filter(Number.isFinite).sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : NaN; };
  const f2 = v => Number.isFinite(v) ? v.toFixed(2) : '—';
  console.log('жизнь  страна  уровни   | зарплата/стоимость жизни (в годах работы, медиана) 20–34 · 35–49 · 50–66 | деньги/стоимость жизни в 30 · 45 · 60 · 70 | лет без денег | долг макс | пенсия/стоимость | у родителей лет | до | NaN · ошибки');
  for (const r of out.sort((a, b) => a.i - b.i || (a.off ? -1 : 1))) {
    if (!r.years) { console.log(r.i + ' ' + (r.off ? 'прежние' : 'новые') + ' ' + (r.fatal || '')); continue; }
    const ys = Object.values(r.years);
    const band = (lo, hi) => med(ys.filter(y => y.age >= lo && y.age <= hi && y.job).map(y => y.sal));
    const at = a => { const y = ys.find(y => y.age === a) || ys.filter(y => y.age <= a).at(-1); return y ? y.cash : NaN; };
    const broke = ys.filter(y => y.age >= 20 && y.cash < 1 / 12).length;
    const debt = Math.max(0, ...ys.map(y => y.debt || 0));
    const ret = med(ys.filter(y => y.age >= 68 && y.ret > 0).map(y => y.ret));
    const par = ys.filter(y => y.mode === 'parents').length;
    console.log(String(r.i).padEnd(6) + r.cc.padEnd(8) + (r.off ? 'прежние ' : 'новые   ') + ' | ' + [band(20, 34), band(35, 49), band(50, 66)].map(f2).join(' · ') + ' | ' + [30, 45, 60, 70].map(at).map(f2).join(' · ') + ' | ' + broke + ' | ' + f2(debt) + ' | ' + f2(ret) + ' | ' + par + ' | ' + (r.end?.age ?? '') + (r.end?.dead ? '†' : '') + ' | ' + r.nan.length + ' · ' + r.errors.length);
  }
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(0); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const runs = [];
  for (let i = 0; i < N; i++) { if (process.env.ONLY !== '1') runs.push([i, true]); if (process.env.BASE !== '1') runs.push([i, false]); }
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (next < runs.length) { const [i, b] = runs[next++]; const r = await life(browser, i, b).catch(e => ({ i, cc: CC[i % CC.length], off: b, fatal: String(e).slice(0, 300) })); out.push(r); if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(out)); } }));
  await browser.close();
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
