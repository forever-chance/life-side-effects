// Стенд 296 «Мысли-паттерны и цели»: сколько мыслей становится повторяющимися (паттернами), сколько целей ставится,
// сбывается, не сбывается и отпускается за жизнь. Игра раздаётся с диска, сервер не нужен.
//
//   node tools/goals296_bench.js [ЖИЗНЕЙ=4] [ДО_ВОЗРАСТА=80] [ЗЕРНО=7]
//   GOAL=0.5 — доля случаев, когда случайный игрок жмёт «Сделать целью» у повторяющейся мысли (через окно мысли);
//   ANSWER=0.3 — доля новых мыслей, на которые игрок отвечает кнопкой (сброс «пропущенная — вдвое реже» 275.36);
//   DROP=0.02 — шанс в месяц отпустить одну из целей; ACT=0.25 — доля месяцев со случайным действием (tools/harness.js);
//   POLICY=full — как в event_bench.js: работа 40 ч с 18 до 65, своё дело «сам» с 30, партнёр с 27, двое детей в 30 и 33;
//   COUNTRIES=es,ru,br,… (по кругу), PAR=2 (жизней одновременно), OUT=файл.jsonl — сырые данные.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const N = +(process.argv[2] || 4), MAX_AGE = +(process.argv[3] || 80), SEED = +(process.argv[4] || 7);
const ANSWER = +(process.env.ANSWER ?? .3), GOAL = +(process.env.GOAL ?? .5), DROP = +(process.env.DROP ?? .02), ACT = +(process.env.ACT ?? .25), PAR = +(process.env.PAR || 2);
const COUNTRIES = (process.env.COUNTRIES || 'es,ru,br,tr,jp,de,no,nl,it').split(',');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };

const POLICY = process.env.POLICY || 'random';
function policyCode() {
  if (POLICY !== 'full') return '';
  const src = fs.readFileSync(path.join(ROOT, 'tools', 'event_bench.js'), 'utf8');
  const body = (src.match(/function policyCode\(\) \{([\s\S]*?)\n\}/) || [])[1] || '';
  const { WORKER, FAMILY } = new Function('fs', 'path', 'ROOT', body)(fs, path, ROOT);
  return WORKER + ';' + FAMILY;
}
function rng(seed) { let x = seed >>> 0 || 1; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 2 ** 32); }
function serve(ctx) {
  return ctx.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'game.local') return route.abort();
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    let body = fs.readFileSync(file);
    if (rel === 'offline-game.js') body = Buffer.from('');
    route.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' } });
  });
}

async function life(browser, idx) {
  const r = rng(SEED * 31 + idx * 7); r(); r();
  const cfg = { startAge: '0', country: COUNTRIES[idx % COUNTRIES.length], gender: r() < .5 ? 'f' : 'm', background: ['low', 'mid', 'mid', 'high'][Math.floor(r() * 4)] };
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await serve(ctx);
  await ctx.addInitScript(seed => { let x = seed >>> 0 || 1; Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    let t = 1764000000000; Date.now = () => t++; const si = window.setInterval; window.setInterval = (f, ms, ...q) => ms === 250 ? 0 : si(f, ms, ...q); }, (SEED * 7919 + idx * 104729) >>> 0);
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message || e).slice(0, 300)));
  const t0 = Date.now(), res = { idx, cfg };
  try {
    await pg.goto('http://game.local/index.html', { waitUntil: 'load' });
    await pg.waitForFunction("typeof start==='function' && document.querySelector('#country')");
    for (const [k, v] of Object.entries(cfg))
      await pg.evaluate(([k, v]) => { const e = document.getElementById(k); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [k, v]);
    await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
    await pg.waitForFunction("typeof s!=='undefined' && s && s.clock", null, { timeout: 15000 });
    await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
    await pg.evaluate(fs.readFileSync(path.join(ROOT, 'tools', 'harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})('));
    await pg.evaluate(() => {
      try { localStorage.clear(); } catch (e) {}
      // Учёт поверх игры: темы мыслей, паттерны, цели (все закрытия, не только последние 12).
      const B = window.__B296 = { thoughts: {}, pats: {}, set: [], closed: [], seen: new Set(), times: {} };
      const o2 = open2771; open2771 = function (...a) { const c = o2.apply(this, a); try { if (c) { B.thoughts[c.src] = (B.thoughts[c.src] || 0) + 1; if (c.pat296) B.pats[c.pat296] = (B.pats[c.pat296] || 0) + 1; const th = theme296(c); if (th) (B.times[th.key] ??= []).push(s.clock.ticks); } } catch (e) {} return c; };
      const c2 = close296; close296 = function (g, how, ...a) { B.closed.push([g.kind, how, s.age, g.t, s.clock.ticks]); return c2.call(this, g, how, ...a); };
    });
    while (true) {
      const POL = policyCode(); if (POL) await pg.evaluate(() => { window.__wBiz = true; });
      const st = await pg.evaluate(([act, goal, drop, rs, answer, pol]) => {
        let n = 0; const a0 = s.age, B = window.__B296;
        let x = rs >>> 0 || 1; const R = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2 ** 32; };
        while (!s.dead && s.age === a0 && n++ < 400) {
          if (pol) eval(pol);
          if (s.clock) s.clock.running = true;
          __H.run(1, act);
          // Игрок увидел повторяющуюся мысль — иногда делает её целью (как кнопка в окне мысли).
          const cur = s.thoughts2771?.cur;
          if (cur && !B.seen.has(cur.id)) {
            B.seen.add(cur.id);
            if (!cur.pat296 && R() < answer) { s.thoughts2771.cur = null; s.thoughts2771.st.acted++; try { answered27536(cur); } catch (e) {} continue; }
            if (!cur.pat296) continue;
            const p = s.goals296?.pats?.[cur.pat296];
            if (p && R() < goal && !why296(p.kind, p.ctx)) { const g = setGoal296(cur.pat296, p.kind, p.ctx); if (g) { s.thoughts2771.cur = null; B.set.push([g.kind, s.age]); } }
          }
          const act296 = active296();
          if (act296.length && R() < drop) close296(act296[Math.floor(R() * act296.length)], 'drop');
        }
        return { age: s.age, dead: s.dead, rs: x };
      }, [ACT, GOAL, DROP, Math.floor(r() * 2 ** 31), ANSWER, POL]);
      if (st.dead || st.age >= MAX_AGE) { res.end = st; break; }
      if (Date.now() - t0 > 60 * 60e3) { res.timeout = true; res.end = st; break; }
    }
    res.b = await pg.evaluate(() => ({ times: __B296.times, thoughts: __B296.thoughts, pats: __B296.pats, set: __B296.set, closed: __B296.closed, st: s.goals296?.st || null,
      active: (s.goals296?.list || []).filter(g => g.status === 'active').map(g => g.kind), shown: s.thoughts2771?.st?.shown || 0, err: window.__err296 || null }));
  } catch (e) { res.error = String(e.message || e).slice(0, 400); }
  res.errors = errors.slice(0, 5); res.sec = Math.round((Date.now() - t0) / 1000);
  await ctx.close();
  return res;
}

(async () => {
  const browser = await chromium.launch();
  const out = [];
  for (let i = 0; i < N; i += PAR) out.push(...await Promise.all(Array.from({ length: Math.min(PAR, N - i) }, (_, k) => life(browser, i + k))));
  await browser.close();
  if (process.env.OUT) fs.writeFileSync(process.env.OUT, out.map(x => JSON.stringify(x)).join('\n') + '\n');
  const sum = (f) => out.reduce((n, x) => n + (f(x) || 0), 0);
  const byKind = {}, by = (k, v) => { byKind[k] ??= { set: 0, done: 0, fail: 0, gone: 0, drop: 0 }; byKind[k][v]++; };
  for (const x of out) { for (const [k] of x.b?.set || []) by(k, 'set'); for (const [k, how] of x.b?.closed || []) by(k, how); }
  const patKeys = {}; for (const x of out) for (const k of Object.keys(x.b?.pats || {})) patKeys[k.split(':')[0]] = (patKeys[k.split(':')[0]] || 0) + 1;
  for (const x of out) console.log(`#${x.idx} ${x.cfg.country} ${x.cfg.gender} до ${x.end?.age ?? '?'}${x.end?.dead ? ' †' : ''} · мыслей ${x.b?.shown ?? '?'} · паттернов-тем ${x.b?.st?.pat ?? 0} · целей ${x.b?.set?.length ?? 0} → ${JSON.stringify((x.b?.closed || []).map(c => c[0] + ':' + c[1]))} · активны ${JSON.stringify(x.b?.active || [])}${x.errors?.length ? ' · ОШИБКИ ' + x.errors.join(' | ') : ''}${x.b?.err ? ' · err296 ' + x.b.err.slice(0, 200) : ''} · ${x.sec} с`);
  console.log('\nВсего жизней', out.length, '· мыслей', sum(x => x.b?.shown), '· тем стало паттерном', sum(x => x.b?.st?.pat), '· на жизнь', (sum(x => x.b?.st?.pat) / out.length).toFixed(1));
  console.log('Паттерны по темам (жизней):', JSON.stringify(patKeys));
  console.log('Цели по видам:', JSON.stringify(byKind));
  const thoughts = {}; for (const x of out) for (const [k, v] of Object.entries(x.b?.thoughts || {})) thoughts[k] = (thoughts[k] || 0) + v;
  console.log('Мысли по источникам:', JSON.stringify(thoughts));
  // Промежутки между мыслями одной темы (мес.) — чтобы видеть, сколько повторов даёт окно.
  const gaps = {}; for (const x of out) for (const [k, l] of Object.entries(x.b?.times || {})) for (let i = 1; i < l.length; i++) (gaps[k.split(':')[0]] ??= []).push(l[i] - l[i - 1]);
  console.log('Промежутки между мыслями темы, мес. (медиана · все):', JSON.stringify(Object.fromEntries(Object.entries(gaps).map(([k, v]) => { v.sort((a, b) => a - b); return [k, v[v.length >> 1] + ' · ' + v.join(',')]; }))));
})().catch(e => { console.error(e); process.exit(1); });
