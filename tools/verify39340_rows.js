// Проверки сборки 393.40 «Масло: кнопки в ряд» (oil39340.css, oil39340.js).
//   node tools/verify39340_rows.js         — с индексом цен 294
//   INF=off node tools/verify39340_rows.js — без индекса
//   BASE=1 — index.html без oil39340.*: проверки раскладки падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: oil39340.css после learn403.css, oil39340.js среди файлов «Масла» перед forks306.js; офлайн-список,
//     кэш, без Math.random, lookbehind, верхних let/var и записи в s.
//  1. 1440 px: окна show() с 2, 3, 4, 5 вариантами — 2 в ряд, 3 тремя, 4 по два, 5 — три и два; длинные подписи — по два
//     или столбиком; карточка 273 — 2 главных в ряд, «Что поменять» поездки — две и одна; текст не обрезан; подписи и choose(i) прежние.
//  2. 390 px: те же окна — столбиком, как было.
//  3. Не трогает: список (12 вариантов), группу с не-кнопкой (placeReference), кнопку с картинкой.
//  4. s побайтово как без файлов 393.40 после 12 мес. и окон; разбор окон не тратит Math.random.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO = INDEX0.replace(/<link rel="stylesheet" href="oil39340\.css[^"]*">/g, '').replace(/<script src="oil39340\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { seed = 39340, index = INDEX, vp = { width: 1440, height: 900 }, startAge = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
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
  await pg.evaluate(([seed, startAge]) => {
    try { window.localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ru'); set('startAge', startAge); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    // ряды группы: сколько кнопок в каждой строке экрана, обрезан ли текст, подписи
    window.__rows = sel => {
      const o = document.querySelector('#modal ' + sel); if (!o) return null;
      const bs = [...o.children].filter(b => b.tagName === 'BUTTON' && getComputedStyle(b).display !== 'none');
      const rows = []; let last = null;
      bs.forEach(b => { const t = Math.round(b.getBoundingClientRect().top); if (last === null || Math.abs(t - last) > 3) { rows.push(0); last = t; } rows[rows.length - 1]++; });
      const cut = bs.filter(b => b.scrollWidth > b.clientWidth + 1 || [...b.querySelectorAll('small')].some(x => x.scrollWidth > x.clientWidth + 1)).map(b => b.textContent.slice(0, 40));
      const W = o.getBoundingClientRect().width, wide = bs.map(b => Math.round(b.getBoundingClientRect().width / W * 100));
      return { rows: rows.join('+'), cut, wide, labels: bs.map(b => optLabel273 ? optLabel273(b) : b.textContent), onclick: bs.map(b => b.getAttribute('onclick')) };
    };
  }, [seed, startAge]);
  return { pg, ctx, errors };
}

// окна для разделов 1–3
async function windows(pg) {
  return ev(pg, async () => {
    const wait = () => new Promise(r => setTimeout(r, 40));
    const o = {}, f = () => {};
    const W = async (k, title, opts, sel = '.options') => { show(title, 'Текст окна.', opts); await wait(); o[k] = __rows(sel); __close(); };
    await W('n2', 'Два', [{ label: 'Да', fn: f }, { label: 'Нет', fn: f }]);
    await W('n3', 'Три', [{ label: 'Пойти', hint: 'настроение +2', fn: f }, { label: 'Остаться дома', fn: f }, { label: 'Позвонить', fn: f }]);
    await W('n4', 'Поломка в дороге', [{ label: 'Заменить колесо · 2 903 kr', fn: f }, { label: 'Оставить машину до ремонта', fn: f }, { label: 'Карточка машины', fn: f }, { label: 'Все происшествия и поиски', fn: f }]);
    await W('n5', 'Пять', [1, 2, 3, 4, 5].map(i => ({ label: 'Вариант ' + i, hint: i === 2 ? 'шанс 40%' : '', fn: f })));
    await W('long3', 'Длинные', [{ label: 'Позвать маму и папу на праздничный ужин в ресторане', fn: f }, { label: 'Отметить тихо, в семье', fn: f }, { label: 'Не отмечать в этом году', fn: f }]);
    await W('huge', 'Очень длинные', [{ label: 'Это очень длинная подпись варианта, которая никак не уместится в узкой колонке рядом с другой', hint: 'И ещё подсказка: что будет, если так сделать, с цифрами, условиями и сроками, длинная-длинная, на несколько строк текста', fn: f }, { label: 'Короткая', fn: f }]);
    await W('list', 'Список', Array.from({ length: 12 }, (_, i) => ({ label: 'Страна ' + (i + 1), fn: f })));
    await W('ref', 'С пояснением', [{ label: 'Первая', fn: f, placeReference: '<div class="place-reference190">Справка</div>' }, { label: 'Вторая', fn: f }]);
    await W('img', 'С картинкой', [{ label: 'Первая', fn: f }, { label: 'Вторая', fn: f }].map(x => x), '.options');
    // кнопка с картинкой — дописываем после показа
    show('Картинка', 'Текст.', [{ label: 'Первая', fn: f }, { label: 'Вторая', fn: f }]);
    const b = document.querySelector('#modal .options>button'); const i = document.createElement('img'); i.src = 'brand/logo-eye-restored.webp'; i.width = 10; b.prepend(i);
    await wait(); await wait(); o.img = __rows('.options'); o.imgCls = document.querySelector('#modal .options').className; __close();
    // карточка 273: 2 главных, 3 в «Что поменять», 2 внизу
    nextCard273 = { kind: 'test39340', area: 'Поездки', title: 'День рождения · Нина', h2: 'hide', build: () => ({ rows: [['Когда', 'ноябрь 2091']], need: [], main: ['Согласиться и запланировать', 'Отказаться без расходов'], settings: [/^Дата · /, 'Выбрать дорогу', /^Питомцы и присмотр/], foot: ['Назад'] }) };
    show('День рождения · Нина', 'Нина зовёт на день рождения.', [{ label: 'Согласиться и запланировать', fn: f }, { label: 'Отказаться без расходов', fn: f }, { label: 'Дата · ноябрь 2091', fn: f }, { label: 'Выбрать дорогу', fn: f }, { label: 'Питомцы и присмотр · Нанять ситтера 1 413 kr', fn: f }, { label: 'Назад', fn: f }]);
    await wait(); await wait();
    o.cMain = __rows('.options.main273'); o.cSet = __rows('.options.setopts273');
    o.cAll = [...document.querySelectorAll('#modal button[onclick^="choose"]')].map(b => b.getAttribute('onclick') + '=' + optLabel273(b)).sort().join('|');
    __close();
    return o;
  });
}

(async () => {
  console.log(BASE ? 'BASE: без oil39340.*' : 'код: oil39340.css, oil39340.js');
  if (want(0)) {
    const order = ORD.scripts(INDEX0);
    const j = order.indexOf('oil39340.js'), f = order.indexOf('forks306.js'), o = order.indexOf('oil393.js');
    check(!BASE && j > o && o > 0 && j < f && order.slice(o, f).every(x => /^oil393\d*\.js$/.test(x)), '0. oil39340.js — среди файлов «Масла», перед forks306.js', order.slice(Math.max(0, j - 2), j + 2));
    check(!BASE && /href="learn403\.css[^"]*">(<link rel="stylesheet" href="launch414\.css[^"]*">)?<link rel="stylesheet" href="oil39340\.css\?v=393\.40">/.test(INDEX0), '0. oil39340.css — сразу после learn403.css (между ними может быть launch414.css)');
    const off = JSON.parse(D('offline-assets.json'));
    check(!BASE && ['oil39340.css', 'oil39340.js'].every(x => off.includes(x)) && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets: oil39340.*, список отсортирован');
    check(!BASE && /life-offline-317\.(23[8-9]|2[4-9]\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (317.238 или новее)');
    const src = BASE ? '' : D('oil39340.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src) && !/\bs\.[a-zA-Z_$]+\s*=[^=]/.test(src), '0. oil39340.js: без Math.random, lookbehind, верхних let/var и записи в s');
    check(!BASE && /@media \(min-width:761px\)/.test(D('oil39340.css')), '0. раскладка в ряд — только шире 760 px');
    check(!BASE && fs.existsSync(path.join(ROOT, 'CHANGES-393.40.txt')) && /393\.40/.test(D('CLAUDE.md').split('\n## ')[0]), '0. CHANGES-393.40.txt и верхняя строка CLAUDE.md');
  }
  const browser = await chromium.launch();
  try {
    if (want(1) || want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      const r = await windows(pg);
      if (r.error) check(false, '1. окна открываются', r.error);
      else {
        if (want(1)) {
          check(r.n2.rows === '2', '1. 2 варианта — в ряд', r.n2);
          check(r.n3.rows === '3', '1. 3 варианта — тремя', r.n3);
          check(r.n4.rows === '2+2', '1. 4 варианта («Поломка в дороге») — 2×2', r.n4);
          check(r.n5.rows === '3+2', '1. 5 вариантов — три и два', r.n5);
          check(r.long3.rows === '2+1' && r.long3.wide[2] > 95, '1. длинная подпись — по два, нечётный последний — во всю ширину', r.long3);
          check(r.huge.rows === '1+1', '1. подпись и подсказка не умещаются в колонке — столбиком, как было', r.huge);
          check(r.cMain && r.cMain.rows === '2', '1. карточка 273: 2 главных — в одну строку', r.cMain);
          check(r.cSet && r.cSet.rows === '2+1' && r.cSet.wide[2] > 95, '1. карточка 273: 3 в «Что поменять» с длинной третьей («Питомцы и присмотр · Нанять ситтера …») — две и одна во весь ряд', r.cSet);
          const all = ['n2', 'n3', 'n4', 'n5', 'long3', 'huge', 'cMain', 'cSet'].map(k => r[k]).filter(Boolean);
          check(all.every(x => !x.cut.length), '1. текст кнопок не обрезан (scrollWidth ≤ clientWidth)', all.map(x => x.cut));
          check(r.n4.labels.join('|') === 'Заменить колесо · 2 903 kr|Оставить машину до ремонта|Карточка машины|Все происшествия и поиски' && r.n4.onclick.join('|') === 'choose(0)|choose(1)|choose(2)|choose(3)', '1. подписи, порядок и choose(i) прежние', r.n4);
          check(/choose\(0\)=Согласиться и запланировать/.test(r.cAll) && /choose\(4\)=Питомцы и присмотр/.test(r.cAll), '1. карточка: подписи и choose(i) прежние', r.cAll);
        }
        if (want(3)) {
          check(r.list.rows === Array(12).fill(1).join('+'), '3. список из 12 вариантов — столбиком', r.list.rows);
          check(r.ref.rows === '1+1', '3. группа с пояснением (placeReference) — столбиком', r.ref.rows);
          check(r.img.rows === '1+1' && !/row39340/.test(r.imgCls), '3. кнопка с картинкой — группа не трогается', r);
        }
      }
      check(errors.length === 0, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { vp: { width: 390, height: 844 } });
      const r = await windows(pg);
      const ks = ['n2', 'n3', 'n4', 'n5', 'long3', 'cMain', 'cSet'];
      check(!r.error && ks.every(k => r[k] && r[k].rows.split('+').every(x => x === '1')), '2. 390 px: все окна — столбиком, как было', r.error || ks.map(k => k + ':' + (r[k] && r[k].rows)));
      check(!r.error && ks.every(k => !r[k].cut.length), '2. 390 px: текст не обрезан', r.error || ks.map(k => r[k].cut));
      check(errors.length === 0, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(4)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, seed: 39341 });
        const r = await ev(pg, async () => {
          const wait = () => new Promise(r => setTimeout(r, 30));
          for (let i = 0; i < 12; i++) { __month(); render(); }
          try { financeMenu(); await wait(); __close(); } catch (e) {}
          try { housingMenu(); await wait(); __close(); } catch (e) {}
          let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
          try { show('Проба', 'Текст.', [{ label: 'А', fn() {} }, { label: 'Б', fn() {} }, { label: 'В', fn() {} }]); await wait(); if (window.oil39340) oil39340.tidy(); __close(); } finally { Math.random = R; }
          return { snap: SNAP(), rand: n };
        });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO);
      check(!BASE && a.r.snap && a.r.snap === b.r.snap, '4. 12 мес. и окна: s побайтово как без файлов 393.40', (a.r.snap || '').length + ' / ' + (b.r.snap || '').length);
      check(!BASE && a.r.rand === 0, '4. разбор окна не тратит Math.random', a.r.rand);
      check(a.errors.length === 0 && b.errors.length === 0, '4. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
