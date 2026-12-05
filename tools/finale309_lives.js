// Стенд сборки 309 «Финал»: длинные жизни до смерти (случайный игрок tools/harness.js + поиск работы по подсказкам, как
// prof295_lives.js), в конце — экран финала текстом (finaleText309) и сохранение жизни в OUT/<i>-<страна>.json.
//   node tools/finale309_lives.js N [доля действий=0.3] [зерно=9] [параллельно=2]
//   CC=ru,es,us — страны по кругу; OUT=папка — куда сложить жизни (по умолчанию не пишет); AGE=0|18 — возраст старта.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 3, ACT = +(process.argv[3] || .3), SEED = +process.argv[4] || 9, PAR = +process.argv[5] || 2;
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || 'ru,es,us,jp,br,de').split(',');
const OUT = process.env.OUT ? path.resolve(process.env.OUT) : null;

function policy(i) {
  const quiet = fn => { const t = toast; toast = () => {}; try { return typeof forceRun276 === 'function' ? forceRun276(fn) : fn(); } catch (e) { } finally { toast = t; } };
  window.__P309 = () => {
    if (!s || s.dead || s.age < 18) return;
    const x = path16();
    for (const a of x.applications) { if (a.status === 'offered') quiet(() => acceptStudy16(a.id)); if (a.status === 'accepted' && !x.study) for (const pay of ['family', 'self', 'loan']) { quiet(() => studyStart16(a.id, pay)); if (x.study) break; } }
    if (s.job || x.study || s.age > 64) return;
    for (const a of x.jobApplications) { if (a.status === 'offered' && a.expires >= s.clock.ticks) { quiet(() => acceptJob16(a.id)); quiet(() => startJob16(a.id)); if (s.job) return; } }
    for (const a of x.jobApplications) if (a.status === 'interview' && a.expires >= s.clock.ticks && x.jobApplications.filter(q => q.status === 'interviewing').length < 2) quiet(() => interview16(a.id));
    const live = () => x.jobApplications.filter(a => ['submitted', 'interviewing'].includes(a.status) || a.status === 'interview' && a.expires >= s.clock.ticks).length;
    if (live() >= 2) return;
    const F = Object.keys(fields16), f = F[(i * 5 + s.age) % F.length];
    Object.assign(x.view, { field: f, format: 'near', country: s.country, page: 0 }); x.marketKey = null;
    quiet(() => makeVacancies16());
    for (const v of x.vacancies.slice()) if (!jobEligibility16(v).why.length && live() < 2) quiet(() => applyJob16(v.id));
  };
}

async function life(browser, i) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seed = SEED * 1000 + i;
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let now = 1.7e12 + seed * 1e6; Date.now = () => (now += 7); window.__store304Off = true; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length], age = process.env.AGE || (i % 2 ? '18' : '0');
  await pg.evaluate(([cc, age]) => { for (const [k, v] of [['startAge', age], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, [cc, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  await pg.evaluate(HARNESS);
  await pg.evaluate(policy, i);
  let st = { age: 0, dead: false };
  const t0 = Date.now();
  for (let k = 0; k < 20000 && !st.dead && Date.now() - t0 < 3600e3; k++) {
    await pg.evaluate(() => { try { __P309(); } catch (e) {} });
    st = await pg.evaluate(`__H.run(12,${ACT})`);
    await pg.evaluate('__H.dump()');
  }
  const res = await pg.evaluate(() => {
    try { if ($('#modal').open) closeModal(); } catch (e) {}
    let text = null; try { text = typeof finaleText309 === 'function' ? finaleText309() : null; } catch (e) { text = 'ОШИБКА ' + e.message; }
    return { text, save: JSON.stringify(s) };
  });
  if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, i + '-' + cc + '.json'), res.save); }
  await ctx.close();
  return { i, cc, age, end: st, text: res.text, errors: errors.slice(0, 5) };
}

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const runs = []; for (let i = 0; i < N; i++) if (!process.env.IDX || process.env.IDX.split(',').includes(String(i))) runs.push(i);
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (next < runs.length) { const i = runs[next++]; const r = await life(browser, i).catch(e => ({ i, fatal: String(e).slice(0, 300) })); console.log('— жизнь ' + i + ' ' + (r.cc || '') + ' до ' + (r.end ? r.end.age : '?') + (r.fatal ? ' ОШИБКА ' + r.fatal : '') + (r.errors && r.errors.length ? ' ошибки: ' + r.errors.join(' | ') : '')); if (r.text) console.log(r.text + '\n'); } }));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
