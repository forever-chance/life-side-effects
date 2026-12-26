// Проверки сборки 485 «Мёртвые окна III» (fixes485-data.js, fixes485.js; разбор всех 50 видов — CHANGES-485.txt).
//   node tools/verify485_dead.js            — с индексом цен 294
//   INF=off node tools/verify485_dead.js    — без индекса
//   BASE=1 — index.html без файлов 485: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. «Конфликтный коллега» (rival2772): коллега по кругу работы 48 с чертой «Конфликтный» — с флагом сцена приходит;
//     без флага, без черты, в другой стране, ушедший из круга — нет.
//  2. Живые виды (вердикт «живое, редкое» в CHANGES-485): с подставленным состоянием и броском 0 окно приходит —
//     kidRun289, kidPreg289, kidDrunk289, run289, found289, ls300, lsp300, conservative2772, petParent291.
//  3. Без window.__fix485On — s побайтово как без файлов 485 (24 мес.); с флагом — 24 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes485(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 485, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix485On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Человек «как настоящий»: заводит игра (socialPerson115, enrichPerson), правим только нужные поля.
    window.__mk = (role, age, gender, extra) => { const p = socialPerson115(role, age, s.country, residenceCity(), 'family'); p.role = role; p.gender = gender; p.age = age; p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); Object.assign(p, extra || {}); return p; };
    // Бросок 0 на время вызова (все шансы «выпали»): так видно, что условие сходится и окно встаёт в очередь.
    window.__zero = (names, fn) => { const keep = names.map(n => window[n]); names.forEach(n => { window[n] = () => 0; }); try { return fn(); } finally { names.forEach((n, i) => { window[n] = keep[i]; }); } };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g = order.indexOf('greet481.js'), d = order.indexOf('fixes485-data.js'), j = order.indexOf('fixes485.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes485-data.js и fixes485.js — после greet481.js, перед fixes27590*.js', order.slice(g, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes485.js', 'fixes485-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ow = D('offline-worker.js'), cache = +(/life-offline-317\.(\d+)/.exec(ow) || [0, 0])[1];
    check(BASE || V454.cache(ow, 340), '0. кэш life-offline-317.340 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 485 && +b414[3] === cache, '0. build414 — сборка 485 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || V454.dv(INDEX0, 340), '0. director277-data.js — ?v по номеру кэша');
    check(BASE || /\['485','Мёртвые окна III',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 485');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes485-data\.js'/.test(D('tools/text_audit.py')), '0. fixes485-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes485:\s*485/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes485');
    const src = BASE ? '' : ['fixes485.js', 'fixes485-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 485/.test(head) && /Мёртвые окна III с 485/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-485.txt')), '0. CLAUDE.md и CHANGES-485.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 485' : 'код: файлы 485') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Конфликтный коллега ----------
    if (want(1)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on });
        const r = await ev(pg, () => {
          s.age = 30; const st = traits2772(); st.since = -100; st.scenes = [];
          s.job = s.job || {}; s.job.tenure = 2; s.job.company18 = { id: 'c485', name: 'Цех' };
          const key = 'work:c485', out = {};
          const run = () => { st.scenes = []; st.last = {}; delete st.kinds.rival; s.pending = []; __zero(['h2772'], () => sceneMonth2772()); return s.pending.filter(q => q.type === 'rival2772').map(q => q.personId); };
          const p = __mk('Знакомый', 33, 'm', { contexts48: { [key]: 'colleague' }, character43: { ids: ['trait-19'] } });
          out.yes = run().includes(p.id);
          // Окно сцены: заголовок и три варианта (scenes2772.rival).
          if (out.yes) { s.pending = [{ type: 'rival2772', personId: p.id, t: s.clock.ticks }]; resolvePending();
            out.win = { h: ($('#modal h2') || {}).textContent || '', n: document.querySelectorAll('#modal .options button, #modal button.option, #modal .main273 button').length }; __close(); }
          const q = s.people.find(x => x.id === p.id); out.same = q === p; const pp = q || p;
          pp.character43 = { ids: ['trait-20'] }; out.noTrait = run().length;
          pp.character43 = { ids: ['trait-19'] }; const cc0 = pp.country; pp.country = s.country === 'de' ? 'fr' : 'de'; out.far = run().length; pp.country = cc0;
          pp.left347 = { key, t: 0 }; out.left = run().length; delete pp.left347;
          pp.contexts48 = { 'work:other': 'colleague' }; out.otherJob = run().length;
          return out;
        });
        if (on) {
          check(r.yes === true, '1. коллега по кругу работы с чертой «Конфликтный» — сцена «Это была моя идея» приходит', r);
          check(/моя идея/.test(r.win?.h || '') && r.win?.n >= 3, '1. окно сцены: заголовок и три варианта', r.win);
          check(r.noTrait === 0 && r.far === 0 && r.left === 0 && r.otherJob === 0, '1. без черты, в другой стране, ушёл из круга, прежняя работа — сцены нет', r);
        } else check(r.yes === false, '1. без __fix485On — как прежде (сцены нет)', r);
        check(errors.length === 0, '1. без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 2. Живые виды ----------
    if (want(2)) {
      const cases = [
        ['kid289', '18', () => {
          s.age = 45; const st = child289(); st.since = -10;
          const d = __mk('Дочь', 16, 'f', { bio27: { parents: ['player'], children: [] }, tension289: 95, tensionHi289: -100, teen289: { since: -50 }, orientation: 'hetero' });
          const out = {};
          __zero(['h289'], () => {
            s.pending = []; kidsMonth289(st, s.clock.ticks); out.run = s.pending.map(q => q.type);
            const b = __mk('Знакомый', 16, 'm', { orientation: 'hetero' }); d.child55 = d.child55 || {}; d.child55.relationship = { status: 'together', person: b.id };
            s.pending = []; kidsMonth289(st, s.clock.ticks + 1); out.preg = s.pending.map(q => q.type);
            d.child55.relationship = null; d.tension289 = 10; s.pending = []; kidsMonth289(st, s.clock.ticks + 30); out.try = s.pending.map(q => q.type);
          });
          return out;
        }, r => r.run?.includes('kidRun289') && r.preg?.includes('kidPreg289') && r.try?.includes('kidDrunk289'), 'kidRun289, kidPreg289, kidDrunk289 (ребёнок героя 16 лет)'],
        ['hero289', '0', () => {
          s.age = 16; s.birthYear = s.year - 16; const st = child289(); st.since = -10;
          for (const p of parents289()) { p.tension289 = 95; p.tensionHi289 = -100; }
          const out = {};
          __zero(['h289'], () => {
            s.pending = []; teenMonth289(st, s.clock.ticks); out.run = s.pending.map(q => q.type);
            st.foundQ = { t: s.clock.ticks - 1, kind: 'smoke', how: 'call' }; st.run = null; s.pending = []; teenMonth289(st, s.clock.ticks + 20); out.found = s.pending.map(q => q.type);
          });
          return out;
        }, r => r.run?.includes('run289') && r.found?.includes('found289'), 'run289, found289 (герой 16 лет у родителей)'],
        ['ls300', '0', () => {
          s.age = 10; s.birthYear = s.year - 10; const st = st300(); st.init = 1; st.mig300 = 1;
          const M = s.people.find(p => p.role === 'Мать'); M.alive = false;
          return __zero(['h300'], () => { s.pending = []; st.mt = -1; month300(); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('ls300'), 'ls300 (умерла мама героя 10 лет)'],
        ['lsp300', '18', () => {
          s.age = 40; const st = st300(); st.init = 1; st.mig300 = 1;
          const P = __mk('Партнер', 40, 'm', {}); __mk('Сын', 8, 'm', { bio27: { parents: ['player', P.id], children: [] } });
          P.alive = false;
          return __zero(['h300'], () => { s.pending = []; st.mt = -1; month300(); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('lsp300'), 'lsp300 (вдовство с сыном 8 лет дома)'],
        ['conservative2772', '18', () => {
          s.age = 30; const st = traits2772(); st.since = -100; st.scenes = [];
          const P = __mk('Партнер', 30, 'f', { partnerSince: s.year }); P.cohabit = true;
          s.people.find(p => p.role === 'Мать').character43 = { ids: ['trait-37'] };
          return __zero(['h2772'], () => { s.pending = []; sceneMonth2772(); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('conservative2772'), 'conservative2772 (новый партнёр того же пола, мама «Консервативная»)'],
        ['petParent291', '0', () => {
          s.age = 12; s.birthYear = s.year - 12; const st = st291(); st.parent = -100;
          return __zero(['h291'], () => { s.pending = []; parentMonth291(st); return s.pending.map(q => q.type); });
        }, r => Array.isArray(r) && r.includes('petParent291'), 'petParent291 (родитель приносит животное)'],
      ];
      for (const [name, age, fn, ok, label] of cases) {
        const { pg, ctx, errors } = await page(browser, { age, gender: name === 'conservative2772' ? 'f' : 'f' });
        const r = await ev(pg, fn);
        check(ok(r), '2. живое: ' + label, r);
        check(errors.length === 0, '2. ' + name + ': без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 3. Без флага — побайтово; с флагом — без NaN ----------
    if (want(3)) {
      const snaps = [];
      for (const [on, base] of [[false, false], [false, true]]) {
        const { pg, ctx, errors } = await page(browser, { on, base, age: '18', seed: 4851 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return SNAP(); });
        snaps.push(r); check(errors.length === 0, '3. 24 мес. без ошибок страницы (' + (base ? 'без файлов' : 'с файлами, без флага') + ')', errors);
        await ctx.close();
      }
      check(!BASE && typeof snaps[0] === 'string' && snaps[0] === snaps[1], '3. без __fix485On — s побайтово как без файлов 485', [snaps[0]?.length, snaps[1]?.length]);
      for (const cc of ['ru', 'de']) {
        const { pg, ctx, errors } = await page(browser, { on: true, country: cc, age: '18', seed: 4852 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { bad: __bad(), age: s.age, dead: !!s.dead }; });
        check(Array.isArray(r.bad) && !r.bad.length, '3. с флагом, ' + cc + ': 24 мес. без NaN', r);
        check(errors.length === 0, '3. с флагом, ' + cc + ': без ошибок страницы', errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log('\nИтог: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
