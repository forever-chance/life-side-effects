// Проверки сборки 442 «Сверка №29» (fixes442-data.js, fixes442.js).
//   node tools/verify442_sverka.js            — с индексом цен 294
//   INF=off node tools/verify442_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 442: проверки нового поведения падают.
//  0. Подключение, кэш, build414, order_check, text_audit, без Math.random и верхних let/var.
//  1. Мера известности: «страна» — с репутации 1,6 и меры 30; «мир» — у «известного имени», которого знают дома.
//  2. Работодатели сервиса: «Цветочный магазин «…»», «Колл-центр», «Фитнес-клуб», «Ивент-агентство»; набор города прежний.
//  3. «Гастроли и съёмки» 444: строка «Обязательств» с выходом «Уйти в тень», подсказка в неделе.
//  4. Телефон 390 px: окна «Известность» и «Обязательства» без горизонтальной прокрутки.
//  5. Без window.__fix442On — s побайтово как без файлов 442 (24 мес.); с флагом и всеми системами 438–444 — 36 мес. без NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes442(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const ALL = ['__fame443On', '__fame444On', '__fix438On', '__prof440On', '__prof441On'];

async function page(browser, { country = 'ru', seed = 442, gender = 'f', on = true, base = false, age = '18', flags = ALL, width = 1280 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix442On = 1; }, [on, flags]);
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
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = () => { s.age = 40; s.birthYear = s.year - 40; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  });
  return { pg, ctx, errors };
}
// Известный художник: репутация rep, n заметных заказов, узнаваемость дома expo.
async function famous(pg, rep, n, expo, track = 'finearts') {
  return ev(pg, ([rep, n, expo, track]) => {
    __adult();
    const t = s.clock.ticks;
    s.reputation262 = { [track]: { value: rep, last: t, awards: {} } };
    const z = s.life61 ??= { serial: 0, notices: [], seen: {}, nextBills: 0, lastBlock: -24, lastStreet: -12, score: 0, exposure: {} };
    z.exposure = { [s.country]: expo };
    s.creative47 ??= { version: 1, works: [], offers: [], applications: [], market: null, last: -1 };
    s.creative47.works = [];
    for (let i = 0; i < n; i++) s.creative47.works.push({ id: 'w442-' + i, track, kind: 'paid', tick: t - i * 3, quality: 80, level184: 5, title: 'Работа ' + i, rev313: { done: 1, tone: 'rave' } });
    const F = fame443(); return { lv: F.lv, score: F.score, big: F.big, world: F.world };
  }, [rep, n, expo, track]);
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), j4 = order.indexOf('fame444.js'), d = order.indexOf('fixes442-data.js'), j = order.indexOf('fixes442.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > j4 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes442-data.js и fixes442.js — после fame444.js (445 может стоять между), перед fixes27590*.js', order.slice(j4, j + 2));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['fixes442.js', 'fixes442-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 303, '0. кэш life-offline-317.303 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 442 && +b414[3] === cache, '0. build414 — сборка 442 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes442-data\.js'/.test(TA), '0. fixes442-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes442:\s*442/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes442');
    const src = BASE ? '' : ['fixes442.js', 'fixes442-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 442/.test(head) && /Сверка №29 с 442/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-442.txt')) && /verify442_sverka/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-442.txt, release-suite');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 442' : 'код: файлы 442') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Мера известности ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, {});
      const a = await famous(pg, 1.65, 6, 100);
      check(a.lv === 2 && a.big, '1. «знают в профессии» (1,65), заметные работы, мера от 30 — «знают в стране»', a);
      const b = await famous(pg, 1.4, 6, 100);
      check(b.lv === 1, '1. репутация 1,4 — по-прежнему «в городе»', b);
      const c = await ev(pg, () => { s.reputation262.finearts.value = 2.4; for (let i = 0; i < 30; i++) s.creative47.works.push({ id: 'x' + i, track: 'finearts', kind: 'paid', tick: s.clock.ticks, quality: 90, level184: 6, title: 'X' + i, rev313: { done: 1, tone: 'rave' } }); s.stage328 = { tr: { past: Array.from({ length: 6 }, (_, i) => ({ t: s.clock.ticks - i })) } }; const F = fame443(); return { lv: F.lv, score: F.score, world: F.world, local: F.local }; });
      check(c.lv === 3 && c.world && c.score >= 60, '1. репутация 2,4, мера от 60, знают дома — «знают в мире»', c);
      const d = await ev(pg, () => { s.life61.exposure = { [s.country]: 3 }; const F = fame443(); return { lv: F.lv, local: F.local }; });
      check(d.lv <= 1, '1. переехали туда, где вас почти не знают, — не выше «города»', d);
      check(errors.length === 0, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. Работодатели сервиса ----------
    if (want(2)) {
      const A = await page(browser, {}), B = await page(browser, { on: false });
      const f = () => { const city = residenceCity(), cc = s.country; return { names: ['florist', 'callcenter', 'fitness', 'eventplanner', 'chef', 'plumber'].map(p => employerFor271(cc, city, p)), roster: cityEmployers271(cc, city), de: employerFor271('de', countries.de.city, 'fitness') }; };
      const a = await ev(A.pg, f), b = await ev(B.pg, f);
      check(/^Цветочный магазин «/.test(a.names?.[0]) && /^Колл-центр «/.test(a.names?.[1]) && /^Фитнес-клуб «/.test(a.names?.[2]) && /^Ивент-агентство «/.test(a.names?.[3]) && /^Фитнес-клуб «/.test(a.de), '2. флорист, колл-центр, фитнес-тренер, организатор — своя организация', a.names);
      check(a.names?.[4] === b.names?.[4] && a.names?.[5] === b.names?.[5], '2. остальные профессии — прежние работодатели', [a.names, b.names]);
      check(JSON.stringify(a.roster) === JSON.stringify(b.roster), '2. набор работодателей города не сдвинулся');
      check(!/^Цветочный магазин/.test(b.names?.[0] || ''), '2. без __fix442On — как прежде', b.names);
      const r = await ev(A.pg, () => { const x = []; for (let i = 0; i < 3; i++) x.push(employerFor271(s.country, residenceCity(), 'florist')); return new Set(x).size; });
      check(r === 1, '2. одна профессия в одном городе — всегда одна организация', r);
      check(A.errors.length === 0 && B.errors.length === 0, '2. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 3. «Гастроли и съёмки» в «Обязательствах» ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      await famous(pg, 2.3, 12, 100, 'music');
      const r = await ev(pg, () => {
        const H = hours444(shownTick284());
        const it = items27576().find(x => x.key === 'fame444'), w = week276().lines.find(l => l.key === 'fame444');
        let opened = false; if (it?.exit?.fn) { it.exit.fn(); opened = $('#modal').open && /Известность/.test($('#modal').textContent); closeModal(); }
        return { h: H.total, it: it ? { label: it.label, hours: it.hours, exit: it.exit?.label } : null, lighten: w?.lighten, opened, save: JSON.stringify(s).length };
      });
      check(r.h > 0 && r.it && r.it.hours === r.h && r.it.exit === 'Уйти в тень', '3. «Обязательства»: строка «Гастроли и съёмки» с теми же часами и выходом «Уйти в тень»', r);
      check(!!r.lighten, '3. неделя 276: у строки — как её облегчить', r.lighten);
      check(r.opened, '3. выход открывает окно «Известность»', r);
      const n = await ev(pg, () => { const a = SNAP(); items27576(); week276(); render(); return a === SNAP(); });
      check(n === true, '3. отрисовка и «Обязательства» не пишут в s');
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Телефон 390 px ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { width: 390 });
      await pg.setViewportSize({ width: 390, height: 844 });
      await famous(pg, 2.3, 12, 100, 'music');
      const r = await ev(pg, () => {
        const out = {};
        const wide = () => { const m = $('#modal'); const els = [...m.querySelectorAll('*')]; return els.filter(e => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'hidden' && getComputedStyle(e).overflowX !== 'clip' && e.clientWidth > 0).map(e => e.tagName + '.' + e.className).slice(0, 4); };
        famMenu443(); out.fame = wide(); out.fameW = $('#modal').getBoundingClientRect().width; closeModal();
        if (typeof commitMenu27576 === 'function') { commitMenu27576(); out.commit = wide(); closeModal(); }
        return out;
      });
      check(r.fame && r.fame.length === 0 && r.fameW <= 391, '4. «Известность» на 390 px — без горизонтальной прокрутки', r);
      check(!r.commit || r.commit.length === 0, '4. «Обязательства» на 390 px — без горизонтальной прокрутки', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Без флага — как без файлов; с флагом — без NaN ----------
    if (want(5)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = () => { for (let i = 0; i < 24; i++) __month(); try { render(); week276(); items27576(); } catch (e) {} return SNAP(); };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '5. без window.__fix442On — s побайтово как без файлов 442 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '5. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
      for (const [cc, age] of [['ru', '0'], ['de', '18'], ['us', '18']]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, age, seed: 442 + cc.charCodeAt(0) });
        const r = await ev(pg, () => { for (let i = 0; i < 36; i++) { __month(); if (s.dead) break; } try { render(); week276(); items27576(); } catch (e) { return { err: String(e) }; } return { bad: __bad(), cash: s.cash, age: s.age }; });
        check(r && !r.err && r.bad && r.bad.length === 0 && Number.isFinite(r.cash), `5. ${cc}, ${age} лет, все системы 438–444 и 442: 36 мес. без NaN`, r);
        check(errors.length === 0, `5. ${cc}: без ошибок страницы`, errors);
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
