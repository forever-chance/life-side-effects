// Стенд сборки 334 «Удары судьбы и арки»: длинные жизни с 18 лет до MAX (60) — с ударами 334 и без (те же зёрна).
// Без 334 файлы подключены, но система выключена (window.__fate334On не задан под webdriver): учёт крупных ударов
// majors334 работает и считает прежние удары (281, 315, 331, 312, сокращения, уход партнёра, смерть партнёра/ребёнка).
// Игрок — tools/harness.js (случайные действия, доля ACT). Игра раздаётся с диска, сервер не нужен.
//   node tools/fate334_lives.js N [до возраста=60] [доля действий=0.08] [зерно=7] [параллельно=3]
//   BASE=1 — только без 334; ONLY=1 — только с 334; CC=de,ru — страны по кругу; OUT=файл.json; SUMMARY=файл.json;
//   NEWS333=rand|life — «Будущее» новостей страны 333 (без него под webdriver — «как в жизни», тихо).
//   CFG334='{"base":[.02,.04],"quiet":{"from":18,"full":25,"max":1,"floor":.6}}' — поправки fate334Cfg (верхний уровень целиком) для подбора частоты.
// Что считает:
//   • доля жизней хотя бы с одним крупным ударом до 60 (цель — от 60%);
//   • самый длинный отрезок лет без крупного удара и без «плохого года» (цель — ни у кого нет 30 лет подряд);
//     плохой год — крупный удар, смерть близкого (родитель, брат, сестра, партнёр, ребёнок или близость от 50),
//     происшествие 56 (кража, травма), тяжёлая болезнь, настроение ниже 20 хотя бы в один месяц;
//   • крупных за жизнь (свои 334 и прежние), арок, удачи; разброс денег к 60 между жизнями.
//   528: в конце — «КРИТЕРИИ: да/НЕТ» по обоим условиям у жизней с 334, доживших до 60; НЕТ — код выхода 1 (CHECK=0 — без кода).
//   W=390 — на ширине телефона.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
// 528: W=390 — стенд на ширине телефона (высота 844, касания); без W — 1280×900, как было.
const vp528 = () => { const w = +(process.env.W || 1280); return w < 700 ? { viewport: { width: w, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: w, height: 900 } }; };
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const N = +process.argv[2] || 6, MAX = +process.argv[3] || 60, ACT = +(process.argv[4] || .08), SEED = +process.argv[5] || 7, PAR = +process.argv[6] || 3;
const HARNESS = fs.readFileSync(path.join(__dirname, 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})(');
const CC = (process.env.CC || 'de,ru,us,es,jp,br,in,pl,nl,fr,uk,mx').split(',');

function tracker() {
  window.__T334 = { m: [] };
  const base = advanceMonth;
  advanceMonth = function (...a) {
    const out = base.apply(this, a);
    try {
      const t = s.clock.ticks, close = new Set(['Мать', 'Отец', 'Брат', 'Сестра', 'Партнер', 'Сын', 'Дочь', 'Ребенок']);
      const death = (s.people || []).some(p => p && p.alive === false && p.died54 && p.died54.tick === t && (close.has(p.role) || (p.bond || 0) >= 50));
      const inc = (s.incidents56?.events || []).some(q => q && q.created === t);
      const ill = !!(s.illness && s.lastIllnessTick === t && s.illness.severity === 'тяжёлая');
      window.__T334.m.push([s.age, Math.round(s.mood || 0), death ? 1 : 0, inc ? 1 : 0, ill ? 1 : 0]);
    } catch (e) {}
    return out;
  };
}

async function life(browser, i, off) {
  const ctx = await browser.newContext(vp528());
  const seed = SEED * 1000 + i;
  await ctx.addInitScript(([seed, on]) => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; let now = 1.7e12 + seed * 9973000; Date.now = () => (now += 7); if (on) window.__fate334On = 1; }, [seed, !off]);
  if (process.env.NEWS333) await ctx.addInitScript(v => { window.__news333Def = v; }, process.env.NEWS333); /* 333: NEWS333=rand|life — «Будущее» новостей страны */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/plain' } });
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(), errors = [];
  pg.on('pageerror', e => errors.push(String(e.message).slice(0, 200)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  const cc = CC[i % CC.length];
  await pg.evaluate(cc => { for (const [k, v] of [['startAge', '18'], ['country', cc]]) { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } } }, cc);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
  // CFG334='{"base":[…],"quiet":{…}}' — поправки fate334Cfg (верхний уровень, значение целиком) для подбора частоты.
  if (process.env.CFG334) await pg.evaluate(c => { const o = JSON.parse(c); for (const [k, v] of Object.entries(o)) fate334Cfg[k] = v; }, process.env.CFG334);
  await pg.evaluate(HARNESS);
  await pg.evaluate(tracker);
  let st = { age: 0, dead: false };
  const t0 = Date.now(), issues = [];
  for (let k = 0; k < 4000 && !st.dead && st.age < MAX && Date.now() - t0 < 2400e3; k++) {
    st = await pg.evaluate(`__H.run(12,${ACT})`);
    const d = await pg.evaluate(() => __H.dump().issues.filter(x => ['exception', 'nonfinite', 'range', 'pending-after-death'].includes(x.kind)).map(x => x.kind + ': ' + String(x.detail).slice(0, 160)));
    for (const x of d) if (issues.length < 5) issues.push(x);
  }
  const res = await pg.evaluate(() => {
    const a = adultT334(), list = majors334().filter(x => x.t >= a).map(x => ({ age: 18 + Math.floor((x.t - a) / 12), src: x.src, own: !!x.own }));
    const z = s.fate334 || {};
    return { list, m: __T334.m, arcs: (z.done || []).length + (z.arc ? 1 : 0), luck: (z.luck || []).map(x => x.k), cash: Math.round(s.cash / Math.max(1, c().cost)), err334: window.__err334 || null,
      helped: (z.done || []).reduce((n, d) => n + (d.help || []).length, 0), absent: (z.done || []).reduce((n, d) => n + (d.absent || []).length, 0) };
  });
  await ctx.close();
  return { i, cc, off, ...res, errors: [...errors.slice(0, 5), ...issues], end: st };
}

function gaps(r, MAXA) {
  const maj = new Set(r.list.filter(x => x.age < MAXA).map(x => x.age));
  const bad = new Set(maj);
  for (const [age, mood, death, inc, ill] of r.m || []) if (age < MAXA && (death || inc || ill || mood < 20)) bad.add(age);
  const longest = set => { let best = 0, cur = 0; const top = Math.min(MAXA, r.end?.age ?? MAXA); for (let a = 18; a < top; a++) { if (set.has(a)) cur = 0; else best = Math.max(best, ++cur); } return best; };
  return { maj: maj.size > 0, gapMaj: longest(maj), gapBad: longest(bad) };
}
// 528: критерии ROADMAP «Удары судьбы» закреплены проверкой: у жизней с 334, доживших до 60, — не меньше 60% с крупным ударом
// до 60 и ни одной с 30 годами подряд без плохого года. Не выполнено — код выхода 1 (CHECK=0 — только напечатать).
const CRIT528 = { share: .6, gap: 30 };
function verdict528(out) {
  const rs = out.filter(r => r.off === false && r.list && ((r.end?.age ?? 0) >= 59 || r.end?.dead));
  if (!rs.length) return null;
  const G = rs.map(r => gaps(r, 60)), share = G.filter(g => g.maj).length / rs.length, long = G.filter(g => g.gapBad >= CRIT528.gap).length;
  return { n: rs.length, share, long, ok: share >= CRIT528.share && long === 0 };
}
function summary(out) {
  const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : '—';
  for (const off of [true, false]) {
    const rs = out.filter(r => r.off === off && r.list); if (!rs.length) continue;
    const G = rs.map(r => gaps(r, 60)), full = rs.filter(r => (r.end?.age ?? 0) >= 59 || r.end?.dead);
    const n60 = rs.filter((r, k) => G[k].maj).length;
    const per = rs.reduce((n, r) => n + r.list.filter(x => x.age < 60).length, 0) / rs.length;
    const own = rs.reduce((n, r) => n + r.list.filter(x => x.own && x.age < 60).length, 0) / rs.length;
    const by = {}; for (const r of rs) for (const x of r.list) if (x.age < 60) by[x.src] = (by[x.src] || 0) + 1;
    const gm = G.map(g => g.gapMaj), gb = G.map(g => g.gapBad);
    const cash = rs.map(r => r.cash).sort((a, b) => a - b), q = p => cash[Math.min(cash.length - 1, Math.floor(p * cash.length))];
    console.log((off ? 'БЕЗ 334 ' : 'С 334   ') + 'крупный удар до 60: ' + pct(n60, rs.length) + ' · крупных на жизнь ' + per.toFixed(2) + ' (свои ' + own.toFixed(2) + ')' +
      ' · без крупного подряд: макс ' + Math.max(...gm) + ' лет, ≥30 лет — ' + gm.filter(x => x >= 30).length +
      ' · без плохого года подряд: макс ' + Math.max(...gb) + ', ≥30 — ' + gb.filter(x => x >= 30).length + ' · дожили до 60: ' + full.length + '/' + rs.length);
    console.log('   по источникам: ' + Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ') +
      ' · арок ' + rs.reduce((n, r) => n + r.arcs, 0) + ' (помогли ' + rs.reduce((n, r) => n + r.helped, 0) + ', не появились ' + rs.reduce((n, r) => n + r.absent, 0) + ')' +
      ' · удача ' + rs.reduce((n, r) => n + r.luck.length, 0) + ' · деньги в годовых расходах к концу: 10% ' + q(.1) + ', медиана ' + q(.5) + ', 90% ' + q(.9) +
      ' · ошибок ' + rs.reduce((n, r) => n + (r.errors || []).length + (r.err334 ? 1 : 0), 0));
  }
  const v = verdict528(out);
  if (v) {
    console.log((v.ok ? 'КРИТЕРИИ: да' : 'КРИТЕРИИ: НЕТ') + ' — крупный удар до 60 у ' + Math.round(100 * v.share) + '% (нужно от ' + Math.round(100 * CRIT528.share) + '%), 30+ лет без плохого года — ' + v.long + ' из ' + v.n + ' (нужно 0)');
    if (!v.ok && process.env.CHECK !== '0') process.exitCode = 1;
  }
}

if (process.env.SUMMARY) { summary(JSON.parse(fs.readFileSync(path.resolve(process.env.SUMMARY), 'utf8'))); process.exit(process.exitCode || 0); }
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const runs = [];
  for (let i = 0; i < N; i++) { if (process.env.ONLY !== '1') runs.push([i, true]); if (process.env.BASE !== '1') runs.push([i, false]); }
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: PAR }, async () => { while (next < runs.length) { const [i, b] = runs[next++]; const t = Date.now(); const r = await life(browser, i, b).catch(e => ({ i, off: b, fatal: String(e).slice(0, 300) })); out.push(r); if (process.env.OUT) fs.writeFileSync(path.resolve(process.env.OUT), JSON.stringify(out)); const g = r.list ? gaps(r, 60) : {}; console.log((b ? 'без 334 ' : 'с 334   ') + i + ' ' + (r.cc || '') + ' до ' + (r.end ? r.end.age : '?') + ' · крупных ' + (r.list ? r.list.filter(x => x.age < 60).map(x => x.src + '@' + x.age).join(' ') : '—') + ' · без плохого года макс ' + g.gapBad + ' · ' + Math.round((Date.now() - t) / 1000) + ' с' + (r.fatal ? ' ОШИБКА ' + r.fatal : '') + (r.errors && r.errors.length ? ' ошибки: ' + r.errors.join(' | ') : '') + (r.err334 ? ' 334: ' + r.err334.slice(0, 200) : '')); } }));
  await browser.close();
  summary(out);
})().catch(e => { console.error(e); process.exit(1); });
