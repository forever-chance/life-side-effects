// Проверки сборки 528 «Техника: хвосты» (fixes528.js, fixes528.css; правки traj518.js и мёртвых экранов 16; таблица — CHANGES-528.txt).
//   node tools/verify528_tech.js            — с индексом цен 294
//   INF=off node tools/verify528_tech.js    — без индекса
//   BASE=1 — index.html без файлов 528: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, «Что нового», стенды с W=390 и критериями ударов, мёртвых экранов 16 в коде нет.
//  1. Имя не из пула происхождения: у человека без p.origins замена полного тёзки (names270) берёт пул из аргумента
//     assignFamilyName166 — у татарского происхождения все имена из татарского пула; без флага — как было.
//  2. «История» большой жизни: с флагом у html класс cv528 и правило content-visibility; без флага — нет.
//  3. Экран «Траектория» и прежние разделы учёбы, заявок и работы рисуются (workspaces58), подписи отрезков 518 не пустые
//     там, где помещаются; render не пишет в s.
//  4. Без window.__fix528On — s побайтово как без файлов 528 (24 мес.); с флагом — 24 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes528\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
// Ход жизни для полос «Траектории» — тот же, что в verify518 (FILL).
const FILL518 = (() => { const v = D('tools/verify518_trajectory.js'); const a = v.indexOf('const FILL = () => {'), b = v.indexOf('\n};\n', a); return v.slice(a + 'const FILL = '.length, b + 2); })();
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 528, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fix528On = 1; }, on);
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
    const order = ORD.scripts(INDEX0), p = order.indexOf('people524.js'), j = order.indexOf('fixes528.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || j > p && f90 > j && ORD.tail(order, j, f90), '0. fixes528.js — после people524.js, перед fixes27590*.js', order.slice(p, j + 2));
    check(BASE || /href="fixes528\.css\?v=528"/.test(INDEX0), '0. fixes528.css подключён');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes528.js', 'fixes528.css'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ow = D('offline-worker.js'), cache = +(/life-offline-317\.(\d+)/.exec(ow) || [0, 0])[1];
    check(BASE || V454.cache(ow, 397), '0. кэш life-offline-317.397 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 528 && +b414[3] === cache, '0. build414 — сборка 528 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || V454.dv(INDEX0, 398), '0. director277-data.js — ?v не меньше своего номера (541)');
    check(BASE || /\['528','Техника: хвосты',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 528');
    check(BASE || /fixes528:\s*528/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes528');
    const src = BASE ? '' : D('fixes528.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 528/.test(head) && /Техника: хвосты с 528/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-528.txt')), '0. CLAUDE.md и CHANGES-528.txt');
    // Мёртвые экраны 16: ни объявления, ни обёртки, ни вызова в файлах игры.
    const files = order.filter(f => fs.existsSync(path.join(ROOT, f)));
    const live = files.filter(f => /[^A-Za-z0-9_.](educationView16|applicationsView16|jobsView16)\s*[(=,}]/.test(D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')));
    check(BASE || !live.length, '0. educationView16, applicationsView16, jobsView16 — в коде игры их больше нет', live);
    check(BASE || !files.some(f => /140 вымышленных/.test(D(f))), '0. текста «140 вымышленных вузов» в игре нет');
    // Стенды: ширина телефона и критерии ударов.
    check(BASE || /W=390/.test(D('tools/run_lives.py')) && /vp528/.test(D('tools/diversity/run1912.js')) && /vp528/.test(D('tools/fate334_lives.js')), '0. run_lives, run1912, fate334_lives — W=390');
    check(BASE || /verdict528/.test(D('tools/fate334_lives.js')) && /CRIT528 = \{ share: \.6, gap: 30 \}/.test(D('tools/fate334_lives.js')), '0. fate334_lives: критерии «60% с ударом до 60» и «нет 30 лет без плохого года»');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 528' : 'код: файлы 528') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Имя не из пула происхождения ----------
    if (want(1)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on, age: '30' });
        const r = await ev(pg, () => {
          const pool = g => String(extendedFamilyNames167['татарское'][g === 'm' ? 1 : 0] || '').split(' ').filter(Boolean);
          // Каждое имя «уже занято» один раз — names270 меняет его на другое из пула, который найдёт givenPool270.
          const keep = nameTaken270, seen = new WeakSet();
          nameTaken270 = (p, full) => { if (!seen.has(p) && full === p.name) { seen.add(p); return true; } return false; };
          const bad = {}; let n = 0;
          try {
            for (const g of ['f', 'm']) for (const age of [25, 55, 80]) for (let i = 0; i < 600; i++) {
              const p = { age, gender: g }; assignFamilyName166(p, 'ru', 'татарское'); n++;
              if (!pool(g).includes(p.givenName166)) bad[p.givenName166] = (bad[p.givenName166] || 0) + 1;
            }
          } finally { nameTaken270 = keep; }
          return { n, bad: Object.keys(bad).length, sample: Object.entries(bad).slice(0, 6) };
        });
        if (on) check(!BASE && r.n === 3600 && r.bad === 0, '1. с флагом: замена тёзки у татарского происхождения — имена только из татарского пула', r);
        else check(r.n === 3600 && r.bad > 0, '1. без флага — как было: часть замен уходит в чужой пул (так и видно, что проверка ловит)', r);
        check(errors.length === 0, '1. без ошибок страницы (' + (on ? 'с флагом' : 'без флага') + ')', errors);
        await ctx.close();
      }
    }
    // ---------- 2. «История» большой жизни ----------
    if (want(2)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on, age: '30' });
        const r = await ev(pg, () => {
          setTab('story');
          for (let i = 0; i < 80; i++) log('Проверка ' + i, 'Запись для проверки длинной «Истории».', 'Жизнь');
          render(); const before = SNAP(); render(); const after = SNAP();
          const ev = [...document.querySelectorAll('#app article.event')];
          const cv = e => getComputedStyle(e).contentVisibility;
          return { cls: document.documentElement.classList.contains('cv528'), n: ev.length, first: cv(ev[0]), late: cv(ev[ev.length - 1]), same: before === after };
        });
        if (on) check(!BASE && r.cls && r.n > 40 && r.first === 'visible' && r.late === 'auto', '2. с флагом: первые записи как были, старые — content-visibility:auto', r);
        else check(!r.cls && r.late !== 'auto', '2. без флага — как было', r);
        check(r.same === true, '2. отрисовка не пишет в s (' + (on ? 'с флагом' : 'без флага') + ')', r);
        check(errors.length === 0, '2. без ошибок страницы', errors);
        await ctx.close();
      }
    }
    // ---------- 3. «Траектория» и разделы 58 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { on: true, age: '30' });
      const r = await ev(pg, FILL => {
        const out = { gone: ['educationView16', 'applicationsView16', 'jobsView16'].filter(n => typeof window[n] === 'function') };
        const before = SNAP();
        out.sections = {};
        for (const sec of ['education', 'applications', 'jobs', 'languages', 'mobility']) {
          try { path16().view.section = sec; setTab('trajectory'); render(); out.sections[sec] = (document.querySelector('#app .center')?.innerText || '').length; } catch (e) { out.sections[sec] = 'ERR ' + String(e.message || e).slice(0, 200); }
        }
        out.after = SNAP().replace(/"section":"[a-z]+"/g, '');
        (0, eval)('(' + FILL + ')')(); path16().view.section = 'education'; setTab('trajectory'); render();
        const btns = [...document.querySelectorAll('.tl518 button.sg518[data-f518]')];
        out.segs = btns.length; out.wideEmpty = btns.filter(b => b.clientWidth > 120 && !b.textContent).length;
        out.over = btns.filter(b => { if (!b.firstChild) return false; const rg = document.createRange(); rg.selectNodeContents(b); return rg.getBoundingClientRect().width + 10 > b.clientWidth + 1; }).length;
        out.same = before.replace(/"section":"[a-z]+"/g, '') === out.after;
        return out;
      }, FILL518);
      check(!BASE ? Array.isArray(r.gone) && r.gone.length === 0 : true, '3. прежних экранов 16 на странице нет', r.gone);
      check(r.sections && Object.values(r.sections).every(v => typeof v === 'number' && v > 50), '3. разделы «Траектории» (учёба, заявки, работа, языки, переезд) рисуются', r.sections);
      check(r.segs > 0 && r.wideEmpty === 0 && r.over === 0, '3. «Траектория» 518: подписи отрезков не вылезают, широкие не пустые', r);
      check(r.same === true, '3. отрисовка разделов не пишет в s (кроме выбранного раздела)', r);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Без флага — побайтово; с флагом — без NaN ----------
    if (want(4)) {
      const snaps = [];
      for (const [on, base] of [[false, false], [false, true]]) {
        const { pg, ctx, errors } = await page(browser, { on, base, age: '18', seed: 5281 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return SNAP(); });
        snaps.push(r); check(errors.length === 0, '4. 24 мес. без ошибок страницы (' + (base ? 'без файлов' : 'с файлами, без флага') + ')', errors);
        await ctx.close();
      }
      check(!BASE && typeof snaps[0] === 'string' && snaps[0] === snaps[1], '4. без __fix528On — s побайтово как без файлов 528', [snaps[0]?.length, snaps[1]?.length]);
      for (const cc of ['ru', 'de']) {
        const { pg, ctx, errors } = await page(browser, { on: true, country: cc, age: '18', seed: 5282 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { bad: __bad(), age: s.age, dead: !!s.dead }; });
        check(Array.isArray(r.bad) && !r.bad.length, '4. с флагом, ' + cc + ': 24 мес. без NaN', r);
        check(errors.length === 0, '4. с флагом, ' + cc + ': без ошибок страницы', errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log('\nИтог: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
