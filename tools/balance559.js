// 559: баланс источников дохода и расходов героя — доли строк «Финансов» (lines27514) по годам жизни.
// Только инструмент, игру не меняет.
//   node tools/balance559.js run [до возраста=60] [сид=1] [страна]   — прожить жизнь (харнесс, как save_bench) и печатать
//                                                                    доли строк «Приходит» и «Уходит» по пятилеткам
//   node tools/balance559.js file сохранение.json                    — открыть сохранённое s (JSON.stringify(s)) и
//                                                                    напечатать доли строк ближайших шести месяцев
//   FLAGS=__fix559On,__money411On … — включить системы, выключенные под webdriver.  STEP=5 — лет в строке таблицы.
//   JSON=файл — сырые суммы по годам в файл.
// Перекос, который ищем: одна строка больше половины дохода годами, расход, растущий быстрее дохода, «Образ жизни»
// больше остального вместе, деньги к старости без источника.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const countries = require('./lib/countries').ALL;
const MODE = process.argv[2] || 'run';
const STEP = +(process.env.STEP || 5);
const FLAGS = (process.env.FLAGS || '').split(',').filter(Boolean);

function table(byYear) {
  // byYear: {возраст: {inc: {метка: сумма}, out: {метка: сумма}, months}}
  const ages = Object.keys(byYear).map(Number).sort((a, b) => a - b);
  if (!ages.length) return console.log('нет данных');
  const groups = new Map();
  for (const a of ages) { const g = Math.floor(a / STEP) * STEP; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(a); }
  for (const [g, list] of groups) {
    const sum = { inc: {}, out: {} }; let months = 0;
    for (const a of list) {
      months += byYear[a].months;
      for (const side of ['inc', 'out']) for (const [k, v] of Object.entries(byYear[a][side])) sum[side][k] = (sum[side][k] || 0) + v;
    }
    const tot = side => Object.values(sum[side]).reduce((x, y) => x + y, 0);
    const ti = tot('inc'), to = tot('out');
    const fmt = side => {
      const t = side === 'inc' ? ti : to;
      return Object.entries(sum[side]).sort((x, y) => y[1] - x[1]).slice(0, 6)
        .map(([k, v]) => k + ' ' + Math.round(100 * v / Math.max(1, t)) + '%').join(' · ') || '—';
    };
    console.log(`\n${g}–${g + STEP - 1} лет (${months} мес.): приходит ${Math.round(ti / Math.max(1, months))}/мес., уходит ${Math.round(to / Math.max(1, months))}/мес.` + (ti > 0 ? `, расход к доходу ${Math.round(100 * to / ti)}%` : ''));
    console.log('  приходит: ' + fmt('inc'));
    console.log('  уходит:   ' + fmt('out'));
    const top = Object.entries(sum.inc).sort((x, y) => y[1] - x[1])[0];
    if (top && ti > 0 && top[1] / ti > .85 && Object.keys(sum.inc).length > 1) console.log('  ! почти весь доход — «' + top[0] + '»');
    if (ti > 0 && to / ti > 1.1) console.log('  ! расход больше дохода на ' + Math.round(100 * (to / ti - 1)) + '%');
  }
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(f => { for (const k of f) window[k] = 1; }, FLAGS);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  // Одна выборка: строки ближайшего месяца (lines27514) — те же, что видит игрок в «Финансах».
  const sampleSrc = `window.__bal559 = () => { const L = typeof lines27514 === 'function' ? lines27514() : null; if (!L) return null;
    const pack = a => { const o = {}; for (const x of a || []) { const k = String(x.label || x.id).split(' · ')[0]; o[k] = (o[k] || 0) + (+x.v || 0); } return o; };
    return { inc: pack(L.inc), out: pack(L.out) }; };`;
  const byYear = {};
  const addTo = (age, r) => {
    if (!r) return; const y = byYear[age] ??= { inc: {}, out: {}, months: 0 }; y.months++;
    for (const side of ['inc', 'out']) for (const [k, v] of Object.entries(r[side])) y[side][k] = (y[side][k] || 0) + v;
  };
  if (MODE === 'file') {
    const file = process.argv[3];
    if (!file) { console.log('нужен файл сохранения'); process.exit(1); }
    const life = fs.readFileSync(file, 'utf8');
    const r = await pg.evaluate(([L, src]) => {
      window.save = () => true; window.flushSave264 = () => {};
      s = JSON.parse(L); s.clock.running = false; s.pending = [];
      eval(src);
      const out = [];
      for (let k = 1; k <= 6; k++) { try { out.push({ age: s.age, r: at27514(k, () => __bal559()) }); } catch (e) { out.push({ age: s.age, err: String(e.message) }); } }
      return out;
    }, [life, sampleSrc]);
    for (const x of r) addTo(x.age, x.r);
    console.log('Сохранение: ' + path.basename(file) + ', шесть месяцев прогноза');
  } else {
    const AGE = +(process.argv[3] || 60), SEED = +(process.argv[4] || 1), CC = process.argv[5] || countries[SEED % countries.length];
    await pg.evaluate(c => { const e = document.getElementById('country'); e.value = c; e.dispatchEvent(new Event('change', { bubbles: true })); }, CC);
    await pg.click('text=Родиться');
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await pg.evaluate(() => { try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {} });
    await pg.evaluate(fs.readFileSync(path.join(ROOT, 'tools/harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})('));
    await pg.evaluate(sampleSrc);
    console.log('Жизнь: ' + CC + ', сид ' + SEED + ', до ' + AGE + ' лет');
    while (true) {
      const st = await pg.evaluate(() => ({ age: s.age, dead: !!s.dead }));
      if (st.dead || st.age >= AGE) break;
      const batch = await pg.evaluate(() => {
        const out = [];
        for (let i = 0; i < 24 && !s.dead; i++) {
          const t0 = s.clock.ticks; __H.run(1, .25); __H.texts = []; __H.actions = [];
          if (s.clock.ticks !== t0 && s.age >= 18) out.push({ age: s.age, r: __bal559() });
        }
        return out;
      });
      for (const x of batch) addTo(x.age, x.r);
    }
  }
  table(byYear);
  if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(byYear, null, 1));
  if (errors.length) console.log('\nошибки страницы:', errors.slice(0, 5));
  await browser.close();
})();
