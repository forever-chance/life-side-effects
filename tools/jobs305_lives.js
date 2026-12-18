// Стенд сборки 305: длинные жизни с 305 и без неё (те же зёрна) — доля безработных по возрастам (и 45–54 по странам),
// почему кончается работа (срочный договор, сокращение, болезнь, ушли сами), ординатура и стажировки, NaN и ошибки.
// Игра раздаётся с диска, сервер не нужен. Игрок — tools/harness.js (случайные действия) и тот же policy, что в
// tools/prof295_lives.js: учится и ищет работу по подсказкам игры. Старт — в 18 лет (START=0 — с рождения).
//   node tools/jobs305_lives.js N [до возраста=60] [доля действий=0.3] [зерно=7] [параллельно=2]
//   337: CAREER337=on — включить «Карьеру после перерыва» (под webdriver по умолчанию выключена); CMP337=1 — пары
//   «с 337 / без 337» на тех же зёрнах (305 в обеих), в сводке — медиана законченного поиска работы (мес.) по странам.
//   BASE=1 — только без 305; ONLY=1 — только с 305; ENGAGED=1 — без работы игрок сам включает фоновый поиск; CC=nl,es — страны по кругу; OUT=файл.json — сырые данные.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 6, MAX = +process.argv[3] || 60, ACT = +(process.argv[4] || .3), SEED = +process.argv[5] || 7, PAR = +process.argv[6] || 2;
const START = process.env.START || '18';
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || require('./lib/countries').ALL.join(',')).split(',') /* 356: реестр стран */;

function policy(i) {
  const FIELDS = Object.keys(fields16), my = FIELDS[i % FIELDS.length], lvl = i % 2 ? 'bachelor' : 'vocational';
  const quiet = fn => { const t = toast; toast = () => {}; try { return typeof forceRun276 === 'function' ? forceRun276(fn) : fn(); } catch (e) { console.error('P305 ' + e.message); } finally { toast = t; } };
  window.__P305 = () => {
    if (!s || s.dead) return;
    const x = path16();
    if (x.study && x.study.status === 'paused') quiet(() => pauseStudy16());
    if (x.study && s.clock.ticks - (x.study.started295 ??= s.clock.ticks) > 2 * ((prog16(x.study.program) || {}).months || 48)) quiet(() => endStudy16());
    for (const a of x.applications) { if (a.status === 'offered') quiet(() => acceptStudy16(a.id)); if (a.status === 'accepted' && !x.study) for (const pay of ['family', 'self', 'loan']) { quiet(() => studyStart16(a.id, pay)); if (x.study) break; } }
    if (s.age >= 17 && s.age <= 20 && !x.study && !x.diplomas.some(d => d && !d.legacy) && !x.applications.some(a => ['submitted', 'offered', 'accepted', 'enrolled'].includes(a.status))) {
      const city = residenceCity(), pool = programs16.filter(p => p.country === s.country && p.city === city && p.field === my && p.level === lvl && !p.english2791 && !p.copy27911);
      const pool2 = pool.length ? pool : programs16.filter(p => p.country === s.country && p.city === city && p.level === lvl);
      if (pool2.length) quiet(() => apply16(pool2[(i + s.age) % pool2.length].id));
    }
    if (s.age < 18 || s.job || x.study) return;
    // ENGAGED=1 — игрок без работы включает фоновый поиск сам (своё направление или направление прежней работы).
    if (window.__engaged305 && !x.search && s.age < 67) {
      const last = (x.experience.employment || []).at(-1), lp = last && (last.profession || (professions16.find(p => p.title === last.title) || {}).id);
      Object.assign(x.view, { field: (lp && profession16(lp) ? profession16(lp).field : my), format: 'near', country: s.country, page: 0 });
      quiet(() => toggleSearch16());
    }
    for (const a of x.jobApplications) { if (a.status === 'offered' && a.expires >= s.clock.ticks) { quiet(() => acceptJob16(a.id)); quiet(() => startJob16(a.id)); if (s.job) return; } }
    for (const a of x.jobApplications) if (a.status === 'interview' && a.expires >= s.clock.ticks && x.jobApplications.filter(q => q.status === 'interviewing').length < 2) quiet(() => interview16(a.id));
    const live = () => x.jobApplications.filter(a => ['submitted', 'interviewing'].includes(a.status) || a.status === 'interview' && a.expires >= s.clock.ticks).length;
    if (live() >= 2) return;
    const fs3 = [my, FIELDS[(i + s.age) % FIELDS.length], FIELDS[(i * 7 + s.age * 3) % FIELDS.length]];
    for (const f of fs3) {
      Object.assign(x.view, { field: f, format: 'near', country: s.country, page: 0 }); x.marketKey = null;
      quiet(() => makeVacancies16());
      for (const v of x.vacancies.slice()) {
        const why = jobEligibility16(v).why;
        if (!why.length) { if (live() < 2) quiet(() => applyJob16(v.id)); continue; }
        if (why.length === 1 && /допуск|^После (диплома|курса|ординатуры|стажировки) — /.test(why[0])) quiet(() => license16(v.profession, v.country));
        if (why.length === 1 && /^Нужен курс/.test(why[0]) && typeof startCourse295 === 'function') quiet(() => startCourse295(v.profession, v.country));
        if (why.length === 1 && /^Сначала допуск врача/.test(why[0])) quiet(() => license16('doctor', v.country));
      }
    }
  };
}

async function life(browser, i, off) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const seed = SEED * 1000 + i;
  const cmp = process.env.CMP337 === '1', on337 = cmp ? !off : process.env.CAREER337 === 'on';
  if (on337) await ctx.addInitScript(() => { window.__career337On = 1; });
  if (require('./lib/countries').PENDING.includes(CC[i % CC.length])) await ctx.addInitScript(() => { window.__countries357All = true; }); /* 370: страна, которая заводится (ready:false), — открыта под webdriver */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let now = 1.7e12; Date.now = () => (now += 7); }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (off && !cmp && rel === 'index.html') body = String(body).replace(/<script src="(prof305|jobs305)(-data)?\.js[^"]*"><\/script>/g, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length];
  await pg.evaluate(([cc, age]) => { for (const [k, v] of [['startAge', age], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, [cc, START]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  await pg.evaluate(HARNESS);
  await pg.evaluate(policy, i);
  if (process.env.SEEK) await pg.evaluate(([cc, v]) => { jobs299[cc].seek[0] = v; }, [cc, +process.env.SEEK]); /* 370: проба «до/после» срока поиска страны */
  if (process.env.ENGAGED === '1') await pg.evaluate(() => { window.__engaged305 = true; });
  // 337: помесячный след для срока поиска (только чтение).
  await pg.evaluate(() => {
    window.__sp337 = [];
    const am = advanceMonth;
    advanceMonth = function (...a) {
      const r = am.apply(this, a);
      try {
        const x = s.path16 || {};
        let own = false, ret = false; try { own = typeof owner283 === 'function' && owner283(); ret = typeof retired283 === 'function' && retired283(); } catch (e) {}
        window.__sp337.push([s.clock.ticks, s.age, s.job ? 1 : 0, x.study ? 1 : 0, own ? 1 : 0, ret ? 1 : 0, s.country]);
      } catch (e) {}
      return r;
    };
  });
  const years = {}; let st = { age: 0, dead: false }, nan = [];
  const t0 = Date.now();
  for (let k = 0; k < 4000 && !st.dead && st.age < MAX && Date.now() - t0 < 1500e3; k++) {
    await pg.evaluate(() => { try { __P305(); } catch (e) { console.error('P305 ' + e.message); } });
    st = await pg.evaluate(`__H.run(6,${ACT})`);
    await pg.evaluate('__H.dump()');
    const y = await pg.evaluate(() => {
      const x = s.path16 || {}, bad = [];
      for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health })) if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k);
      const j = s.job, c = j && j.contract45;
      return { age: s.age, cc: s.country, job: !!j, own: !!(typeof owner283 === 'function' && owner283()), retired: !!(typeof retired283 === 'function' && retired283()),
        prof: j && j.professionId || null, contract: c ? c.type : null, trainee: !!(j && j.trainee305), study: !!x.study,
        ends: (x.experience && x.experience.employment || []).map(e => (e.reason || e.type || 'quit') + '@' + e.end),
        resid: x.resid305done ? Object.keys(x.resid305done).join(',') : '', dip: (x.diplomas || []).length, lic: (x.licenses || []).length, bad };
    });
    years[y.age] = y; if (y.bad.length) nan.push(y.age + ':' + y.bad.join(','));
  }
  const sp = await pg.evaluate(() => window.__sp337 || []).catch(() => []);
  await ctx.close();
  return { i, cc, off, years, nan, errors: errors.slice(0, 5), end: st, spells: spells337(sp) };
}

// Законченные периоды поиска: месяцы подряд без работы, учёбы, своего дела и пенсии с 18 до 67, кончились работой.
function spells337(sp) {
  const out = []; let n = 0, cc = null;
  for (const [t, a, j, st, own, ret, c] of sp) {
    const idle = !j && !st && !own && !ret && a >= 18 && a < 67;
    if (idle) { n++; cc = c; continue; }
    if (n && j) out.push([cc, n]);
    n = 0;
  }
  return out;
}
function med337(a) { if (!a.length) return '—'; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; }
function summary337(out) {
  for (const b of [false, true]) {
    const rs = out.filter(r => r.off === b && r.spells), all = [], by = {};
    if (!rs.length) continue; /* 370: срок поиска печатается всегда (был только при CMP337) */
    for (const r of rs) for (const [cc, n] of r.spells) { all.push(n); (by[cc] ??= []).push(n); }
    console.log((b ? 'БЕЗ 337' : 'С 337  ') + ' · поиск работы, мес.: медиана ' + med337(all) + ' (n ' + all.length + ') · по странам: ' + Object.entries(by).map(([k, v]) => k + ' ' + med337(v) + '/' + v.length).join(', '));
  }
}
function summary(out) {
  summary337(out);
  const bands = [[18, 24], [25, 34], [35, 44], [45, 54], [55, 64]];
  for (const b of [true, false]) {
    const rs = out.filter(r => r.off === b && r.years); if (!rs.length) continue;
    // Безработный — без работы, без своего дела, не учится и не на пенсии (как в статистике: «ищет работу»).
    const row = bands.map(([lo, hi]) => { let n = 0, u = 0; for (const r of rs) for (const y of Object.values(r.years)) if (y.age >= lo && y.age <= hi && !y.study && !y.retired) { n++; if (!y.job && !y.own) u++; } return lo + '–' + hi + ': ' + (n ? Math.round(100 * u / n) + '% (' + n + ')' : '—'); });
    const why = {};
    for (const r of rs) { const last = Object.values(r.years).at(-1) || {}; for (const e of last.ends || []) { const k = e.split('@')[0]; why[k] = (why[k] || 0) + 1; } }
    const fix = (() => { let n = 0, f = 0; for (const r of rs) for (const y of Object.values(r.years)) if (y.job) { n++; if (y.contract === 'fixed') f++; } return n ? Math.round(100 * f / n) + '%' : '—'; })();
    console.log((process.env.CMP337 === '1' ? (b ? 'БЕЗ 337' : 'С 337  ') : (b ? 'БЕЗ 305' : 'С 305  ')) + ' · жизней ' + rs.length + ' · ' + row.join(' · ') + ' · срочных среди работающих ' + fix + ' · NaN ' + rs.reduce((n, r) => n + r.nan.length, 0) + ' · ошибок ' + rs.reduce((n, r) => n + r.errors.length, 0));
    // Те, кто уже работал (с первой работы): «первая работа» — отдельная тема, договоры и сокращения — про потерю места.
    const row2 = bands.map(([lo, hi]) => { let n = 0, u = 0; for (const r of rs) { const ys = Object.values(r.years), f = ys.find(y => y.job); if (!f) continue; for (const y of ys) if (y.age >= Math.max(lo, f.age) && y.age <= hi && !y.study && !y.retired) { n++; if (!y.job && !y.own) u++; } } return lo + '–' + hi + ': ' + (n ? Math.round(100 * u / n) + '% (' + n + ')' : '—'); });
    console.log('   после первой работы: ' + row2.join(' · ') + ' · ни разу не работали: ' + rs.filter(r => !Object.values(r.years).some(y => y.job)).length);
    console.log('   концы работы: ' + Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', '));
    const byCc = {};
    for (const r of rs) for (const y of Object.values(r.years)) if (y.age >= 45 && y.age <= 54 && !y.study && !y.retired) { const k = y.cc || r.cc; byCc[k] ??= [0, 0]; byCc[k][0]++; if (!y.job && !y.own) byCc[k][1]++; }
    console.log('   45–54 по странам: ' + Object.entries(byCc).map(([k, [n, u]]) => k + ' ' + Math.round(100 * u / n) + '%/' + n).join(', '));
  }
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(0); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const runs = [];
  for (let i = 0; i < N; i++) { if (process.env.IDX && !process.env.IDX.split(',').includes(String(i))) continue; if (process.env.ONLY !== '1') runs.push([i, true]); if (process.env.BASE !== '1') runs.push([i, false]); }
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (next < runs.length) { const [i, b] = runs[next++]; const r = await life(browser, i, b).catch(e => ({ i, off: b, fatal: String(e).slice(0, 300) })); out.push(r); if (process.env.OUT) fs.writeFileSync(path.resolve(process.env.OUT), JSON.stringify(out)); console.log((b ? 'без 305 ' : 'с 305   ') + i + ' ' + (r.cc || '') + ' до ' + (r.end ? r.end.age : '?') + (r.fatal ? ' ОШИБКА ' + r.fatal : '') + (r.errors && r.errors.length ? ' ошибки: ' + r.errors.join(' | ') : '') + (r.nan && r.nan.length ? ' NaN: ' + r.nan.join(' ') : '')); } }));
  await browser.close();
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
