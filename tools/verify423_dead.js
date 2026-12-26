// Проверки сборки 423 «Мёртвые окна» (fixes423.js, clock.js, director277-data.js).
//   node tools/verify423_dead.js            — с индексом цен 294
//   INF=off node tools/verify423_dead.js    — без индекса
//   BASE=1 — index.html без fixes423.js, clock.js и director277-data.js из REF (по умолчанию feaab21b — сборка 420):
//            проверки сборки падают.
//  0. Подключение: порядок, офлайн, кэш 317.263, ?v, build414, CLAUDE.md, CHANGES-423.txt.
//  1. Старое сохранение с мёртвыми видами preparedGoal и move (в очереди и в отложенных шлюза) открывается без ошибок
//     в обоих режимах хранилища (база 304 и STORE=off), виды сняты, живое окно осталось, месяц идёт; у мёртвых видов
//     нет строк pendingClass277 и обработчика preparedGoal.
//  2. Почему мёртвые: ни на одной вкладке нет кнопок action(…), целей (advanceGoal, newGoalMenu, createGoal) и
//     «Второй связки» (beginRentStory) — ни при tab==='plans'.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const REF = process.env.REF || 'feaab21b';
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const CHANGED = ['clock.js', 'director277-data.js'];
const OLD = {};
if (BASE) for (const f of CHANGED) { try { OLD[f] = cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, maxBuffer: 64e6 }); } catch (e) {} }
const INDEX = BASE ? INDEX0.replace(/<script src="fixes423\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + JSON.stringify(extra).slice(0, 1200) : '')); };

async function page(browser, store) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(([inf, st]) => { if (inf === 'off') window.__inf294Off = true; if (st === 'off') window.__store304Off = true; }, [process.env.INF || '', store]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    if (BASE && OLD[rel]) return r.fulfill({ status: 200, body: OLD[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: 423 });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { ctx, pg, errors };
}
const born = () => {
  try { localStorage.clear(); } catch (e) {}
  s = null; intro();
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
  set('country', 'de'); set('startAge', '18'); set('gender', 'f');
  if (window.__detBirth) __detBirth(423);
  start(); if (window.__detAfter) __detAfter();
  try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
  if ($('#modal').open) closeModal();
  s.clock.running = false;
};

(async () => {
  // 0. Подключение.
  {
    const scripts = [...INDEX.matchAll(/src="([^"?]+)\?v=([^"]*)"/g)].map(m => [m[1], m[2]]);
    const names = scripts.map(x => x[0]);
    const i = names.indexOf('fixes423.js');
    check(i > names.indexOf('fixes420.js') && i > names.indexOf('fixes395.js') && i < names.indexOf('fixes27590-data.js') && i < names.indexOf('forks306.js'), '0. fixes423.js — после fixes420.js и fixes395.js, перед fixes27590*.js и forks306.js');
    let ok = true; try { if (typeof order.tail === 'function') ok = order.tail(names, i, names.indexOf('fixes27590-data.js')) !== false; } catch (e) { ok = false; }
    check(ok, '0. order_check: порядок допустим');
    check(/'life-offline-317\.(26[3-9]|2[7-9]\d|[3-9]\d\d)'/.test(D('offline-worker.js')), '0. кэш офлайн — 317.263 и новее');
    const assets = JSON.parse(D('offline-assets.json'));
    check(assets.includes('fixes423.js') && !D('offline-assets.json').endsWith('\n'), '0. fixes423.js в offline-assets.json');
    const v = Object.fromEntries(scripts);
    check(v['fixes423.js'] === '423' && parseFloat(v['clock.js']) >= 423 && /^317\.(26[3-9]|2[7-9]\d|[3-9]\d\d)$/.test(v['director277-data.js']), '0. ?v=423 у правленых файлов (у director277-data — номер кэша)', v);
    check(/(Текущая сборка —|до неё) 423 «Мёртвые окна»/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: сборка 423 наверху (текущая или «до неё»)');
    check(fs.existsSync(path.join(ROOT, 'CHANGES-423.txt')), '0. CHANGES-423.txt');
  }

  const browser = await chromium.launch();
  // 1. Старое сохранение — оба режима хранилища.
  for (const store of ['', 'off']) {
    const tag = store === 'off' ? ' (STORE=off)' : '';
    const { ctx, pg, errors } = await page(browser, store);
    await pg.evaluate(born);
    await pg.evaluate(() => {
      s.goals = s.goals || [];
      s.goals.push({ id: 'goal-old423', type: 'move', step: 2, status: 'active', destination: 'fr', detail: 'Франция' });
      s.pending = [{ type: 'preparedGoal', goalId: 'goal-old423' }, { type: 'move', country: 'fr', cost: 100 },
        { type: 'habit78', kind: 'smoke', context: 'stress' }];
      s.director277 = s.director277 || {}; s.director277.g = s.director277.g || {};
      s.director277.g.held = [{ q: { type: 'preparedGoal', goalId: 'goal-old423' }, c: 'answer', t: s.clock.ticks },
        { q: { type: 'move', country: 'fr', cost: 100 }, c: 'answer', t: s.clock.ticks }];
      save(); if (typeof flushSave264 === 'function') flushSave264();
    });
    await pg.waitForTimeout(800);
    await pg.reload();
    await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock", null, { timeout: 30000 });
    await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => {
      const out = {};
      out.pend = (s.pending || []).map(q => q.type);
      out.held = ((s.director277 && s.director277.g && s.director277.g.held) || []).map(x => x && x.q && x.q.type);
      out.cls = ['preparedGoal', 'move'].filter(k => k in pendingClass277);
      out.handler = /preparedGoal/.test(String(resolvePending));
      for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
      s.pending = s.pending.filter(q => q.type !== 'habit78');
      const t0 = s.clock.ticks; advanceMonth(); for (let i = 0; i < 4 && $('#modal').open; i++) closeModal();
      out.moved = s.clock.ticks > t0;
      return out;
    });
    check(!r.pend.includes('preparedGoal') && !r.pend.includes('move'), '1. мёртвые виды сняты из очереди при открытии' + tag, r);
    check(!r.held.includes('preparedGoal') && !r.held.includes('move'), '1. мёртвые виды сняты из отложенных шлюза' + tag, r);
    check(r.pend.includes('habit78'), '1. живое окно (habit78) осталось в очереди' + tag, r);
    check(!r.cls.length, '1. pendingClass277 — без preparedGoal и move' + tag, r);
    check(!r.handler, '1. обработчика preparedGoal в resolvePending нет' + tag, r);
    check(r.moved, '1. месяц идёт' + tag, r);
    check(!errors.length, '1. ошибок нет' + tag, errors);
    await ctx.close();
  }
  // 2. Почему мёртвые: входов нет.
  {
    const { ctx, pg, errors } = await page(browser, '');
    await pg.evaluate(born);
    const r = await pg.evaluate(() => {
      const pats = ["action('", 'advanceGoal', 'newGoalMenu', 'createGoal', 'beginRentStory'];
      const seen = {};
      const scan = lbl => { const h = document.body.innerHTML; for (const p of pats) if (h.includes(p)) (seen[p] = seen[p] || []).push(lbl); };
      const tabs = [...new Set([...document.querySelectorAll('[onclick*="setTab("]')].map(b => (b.getAttribute('onclick').match(/setTab\('([^']+)'/) || [])[1]).filter(Boolean))];
      for (const t of tabs) { try { setTab(t); } catch (e) {} render(); scan('tab:' + t); for (let i = 0; i < 3 && $('#modal').open; i++) closeModal(); }
      tab = 'plans'; render(); scan('tab:plans'); tab = 'story'; render();
      return { tabs, seen };
    });
    check(r.tabs.length >= 3 && !Object.keys(r.seen).length, '2. на вкладках нет кнопок action(…), целей и «Второй связки»', r);
    check(!errors.length, '2. ошибок нет', errors);
    await ctx.close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
