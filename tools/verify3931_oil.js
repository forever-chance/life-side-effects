// Проверки сборки 393.1 «Масло: география, хронология, родня» (oil3931.css, oil3931.js).
//   node tools/verify3931_oil.js         — с индексом цен 294
//   INF=off node tools/verify3931_oil.js — без индекса
//   BASE=1 — index.html без oil3931.*: проверки вида падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, без Math.random, верхних let/var и записи в s.
//  1. s побайтово одинаков с файлами 393.1 и без после 24 мес. (все разделы «Личного дела», «Весь мир», страна).
//  2. Отрисовка разделов «Личного дела» не тратит Math.random.
//  3. География: карта (страны закрашены, точки, дуги, пунктир поездок), «Сейчас живёте», «Где жили», поездки по странам;
//     хронология: год плашкой, метка темы, миниатюра и «Открыть карточку»; древо: вы и умершие; досье: родители рядом,
//     абзац-факт склеен с соседним списком.
//  4. 1440, iPad Mini, iPhone 13: без горизонтальной прокрутки, ошибок страницы нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO = INDEX0.replace(/<link rel="stylesheet" href="oil3931\.css[^"]*">/g, '').replace(/<script src="oil3931\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { seed = 3931, index = INDEX, vp = { width: 1440, height: 900 }, mobile = false } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(seed => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'fr'); set('startAge', '18'); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__sections = () => { setTab('world'); for (const sec of ['dossier', 'timeline', 'geography', 'family', 'dossier']) { dossierSelect88(sec); render(); }
      dossierSelect88('geography'); if (typeof geoToggle3931 === 'function') { geoToggle3931(); geoToggle3931(); } render(); setTab('story'); render(); };
  }, seed);
  return { pg, ctx, errors };
}
// синтетическая география и хронология — только для проверки вида, после сравнения s
const FILL = () => {
  const x = path16(), T = s.clock.ticks;
  const fr = Object.keys(atlasLocations103('fr')), es = Object.keys(atlasLocations103('es')), de = Object.keys(atlasLocations103('de'));
  x.residenceHistory.push({ country: 'fr', city: fr[1], from: T - 10, basis: 'Переезд' });
  s.travel52 = s.travel52 || {}; s.travel52.trips = s.travel52.trips || [];
  const add = (cc, city, t) => s.travel52.trips.push({ id: 't3931' + t + cc, country: cc, city, status: 'completed', departed: t, closed: t + 1 });
  add('es', es[2], T - 20); add('es', es[2], T - 8); add('es', es[0], T - 5); add('de', de[1], T - 6); add('fr', fr[2], T - 3);
  const A = timelineState88(), P = s.people.find(p => /Мать|Отец/.test(p.role));
  const id = ++A.serial; A.events[id] = { id, year: s.year - 1, month: 3, age: s.age - 1, title: 'Умерла бабушка', text: 'Тихо, дома.', topic: 'family', person: P.id, place: null };
};

(async () => {
  console.log(BASE ? 'BASE: без oil3931.*' : 'код: oil3931.css, oil3931.js');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const j = order.indexOf('oil3931.js'), o = order.indexOf('oil393.js'), f = order.indexOf('forks306.js');
    check(!BASE && j === o + 1 && j < f && order.slice(j + 1, f).every(x => /^oil393\d+\.js$/.test(x)), '0. oil3931.js — сразу после oil393.js, перед forks306.js', order.slice(Math.max(0, o - 1), o + 3));
    check(!BASE && /href="oil393\.css[^"]*"><link rel="stylesheet" href="oil3931\.css\?v=393\.1">/.test(INDEX0), '0. oil3931.css — сразу после oil393.css');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['oil3931.css', 'oil3931.js'].every(x => off.includes(x)) && !/\n/.test(D('offline-assets.json').trim()), '0. offline-assets: oil3931.* (одна строка)');
    check(!BASE && /life-offline-317\.(16[5-9]|1[7-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.165 или новее)');
    const src = BASE ? '' : D('oil3931.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$.]+\s*(=[^=]|\+\+|--)/.test(src), '0. oil3931.js: без Math.random, lookbehind, верхних let/var и записи в s');
    const css = BASE ? '' : D('oil3931.css');
    check(!BASE && css && css.split('}').filter(r => r.includes('{') && !/^\s*@media/.test(r)).every(r => /html\.oil393/.test(r.split('{').slice(-2, -1)[0] || r)), '0. oil3931.css: всё под html.oil393');
    check(!BASE && /393\.1/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-393.1.txt')), '0. CLAUDE.md и CHANGES-393.1.txt');
  }
  const browser = await chromium.launch();
  try {
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, seed: 39311 });
        const r = await ev(pg, async () => {
          for (let i = 0; i < 24; i++) { __month(); if (i % 6 === 5) __sections(); else render(); }
          __sections();
          try { atlasOpen89('fr'); render(); atlasOpen89(null); render(); } catch (e) {}
          setTab('story'); render();
          return SNAP();
        });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO);
      check(!BASE && typeof a.r === 'string' && a.r === b.r, '1. 24 мес., все разделы «Личного дела»: s побайтово как без файлов 393.1', typeof a.r === 'string' ? a.r.length + ' / ' + (b.r || '').length : a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }
    if (want(2) || want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 39312 });
      const r = await ev(pg, async FILL => {
        for (let i = 0; i < 8; i++) __month();
        eval('(' + FILL + ')')();
        const o = {};
        let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
        const snap0 = SNAP();
        try { __sections(); } finally { Math.random = R; }
        o.rand = n; o.same = SNAP() === snap0;
        setTab('world'); dossierSelect88('geography'); render();
        const g = document.querySelector('#app .geo3931');
        o.map = !!g?.querySelector('.map3931 svg path.g-land3931');
        o.lived = g?.querySelectorAll('.map3931 .g-cur3931,.map3931 .g-lived3931').length || 0;
        o.vis = g?.querySelectorAll('.map3931 path.g-vis3931').length || 0;
        o.pts = g?.querySelectorAll('.map3931 circle.g-pt3931').length || 0;
        o.moves = g?.querySelectorAll('.map3931 .g-move3931').length || 0;
        o.trips = g?.querySelectorAll('.map3931 .g-trip3931').length || 0;
        o.now = g?.querySelector('.geo-now3931')?.textContent || '';
        o.lived2 = [...(g?.querySelectorAll('.geo-dl3931 dt') || [])].map(e => e.textContent);
        o.tc = [...(g?.querySelectorAll('.geo-tc3931>summary') || [])].map(e => e.textContent);
        o.cols = getComputedStyle(g?.querySelector('.geo-trips3931') || document.body).gridTemplateColumns.split(' ').length;
        g?.querySelector('.geo-tc3931').setAttribute('open', '');
        o.li = g?.querySelector('.geo-tc3931 li')?.textContent || '';
        const btn = g?.querySelector('.head3931 button'); o.btn0 = btn?.textContent; btn?.click();
        const vb1 = document.querySelector('#app .map3931 svg')?.getAttribute('viewBox'); o.btn1 = document.querySelector('#app .geo3931 .head3931 button')?.textContent; o.world = vb1 === '0 0 720 290';
        document.querySelector('#app .geo3931 .head3931 button')?.click();
        // страна по клику — прежний atlasOpen89
        document.querySelector('#app .map3931 path[role=button]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        o.country = typeof atlasCountry89 === 'string' && !!document.querySelector('#app .atlas-country89'); atlasOpen89(null);
        dossierSelect88('timeline'); render();
        const t = document.querySelector('#app .tl3931');
        o.yr = t?.querySelectorAll('.yr3931 span').length || 0;
        o.mk = t?.querySelectorAll('li.tle3931 .tmk3931').length || 0;
        o.pic = t?.querySelectorAll('li.tle3931 .tpic3931').length || 0;
        o.open = [...(t?.querySelectorAll('.tbtn3931 button') || [])].some(b => /^Открыть карточку · /.test(b.textContent) && /timelinePerson88/.test(b.getAttribute('onclick')));
        o.star = !!t?.querySelector('.timeline-star88[onclick^="timelineTogglePin88"]');
        o.h3 = getComputedStyle(t?.querySelector('li.tle3931 h3') || document.body).fontFamily;
        dossierSelect88('family'); render();
        o.me = !!document.querySelector('#app .tree3931 .tree-node90.me3931[data-node="player"]');
        o.round = getComputedStyle(document.querySelector('#app .tree3931 .tree-person90 .portrait-button33, #app .tree3931 .tree-person90 .portrait-child33') || document.body).clipPath;
        dossierSelect88('dossier'); render();
        const pair = document.querySelector('#app .dossier87 .dossier-parents207');
        o.pairCols = pair ? getComputedStyle(pair).gridTemplateColumns.split(' ').length : 0;
        o.tile = [...document.querySelectorAll('#app .dossier87 dl.tile3931 dt')].map(e => e.textContent);
        o.pLeft = [...document.querySelectorAll('#app .dossier87 p')].some(p => /^Уровень цен предложения жилья:/.test(p.textContent));
        return o;
      }, FILL.toString());
      if (want(2)) check(r.rand === 0 && r.same, '2. разделы «Личного дела» не тратят Math.random и не пишут в s', r);
      if (want(3)) {
        check(!BASE && r.map && r.lived >= 1 && r.vis >= 1 && r.pts >= 3 && r.moves >= 1 && r.trips >= 1, '3. карта: закрашены страны, точки, дуги переездов, пунктир поездок', r);
        check(!BASE && /Сейчас живёте/.test(r.now) && r.lived2[0] && /Рождение/.test(r.lived2[0]) && r.lived2.length >= 2, '3. «Сейчас живёте» и «Где жили» по порядку с годами', r);
        check(!BASE && r.tc.length >= 2 && /^Франция/.test(r.tc[0]) && /Испания ?(· )?3 поездки/.test(r.tc.join('|')) && r.cols >= 2, '3. поездки по странам: страна жительства первой, сеткой', r);
        check(!BASE && /^\d{4}\S+.*(Отдых|Командировка|В гости|Прощание)/.test(r.li), '3. внутри — год, город, зачем (393.4)', r.li);
        check(!BASE && r.btn0 === 'Весь мир' && r.btn1 === 'Ближе к дому' && r.world, '3. «Весь мир / Ближе к дому»', r);
        check(!BASE && r.country, '3. клик по стране открывает прежнюю справку страны', r);
        check(!BASE && r.yr >= 2 && r.mk >= 2 && r.pic >= 1 && r.open && r.star && /Oswald/.test(r.h3), '3. хронология: год плашкой, метка темы, миниатюра, «Открыть карточку», заголовок Oswald', r);
        check(!BASE && r.me && /circle/.test(r.round), '3. древо: вы — своей карточкой, портрет круглый', r);
        check(!BASE && r.pairCols >= 2 && r.tile.includes('Уровень цен предложения жилья') && !r.pLeft, '3. досье: родители рядом, «Уровень цен предложения жилья» — в плитке с соседями', r);
      }
      check(errors.length === 0, '2–3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(4)) {
      for (const [name, vp, mobile] of [['1440', { width: 1440, height: 900 }, false], ['iPad Mini', { width: 768, height: 1024 }, true], ['iPhone 13', { width: 390, height: 844 }, true]]) {
        const { pg, ctx, errors } = await page(browser, { seed: 39313, vp, mobile });
        const r = await ev(pg, async FILL => {
          for (let i = 0; i < 4; i++) __month();
          eval('(' + FILL + ')')();
          const o = {}; setTab('world');
          for (const sec of ['dossier', 'timeline', 'geography', 'family']) { dossierSelect88(sec); render(); await new Promise(r => setTimeout(r, 30));
            o[sec] = Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('#app .dossier87')].map(a => a.scrollWidth - a.clientWidth)); }
          return o;
        }, FILL.toString());
        check(Object.values(r).every(v => v <= 0), '4. ' + name + ': без горизонтальной прокрутки во всех разделах', r);
        check(errors.length === 0, '4. ' + name + ': ошибок нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
