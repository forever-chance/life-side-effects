// Проверки сборки 414 «Отзывы и об игре» (launch414-data.js, launch414.js, launch414.css).
//   node tools/verify414_launch.js     — с индексом цен 294;  INF=off — без индекса;  BASE=1 — без файлов 414: падает.
//   ONLY=0,1… — разделы;  SHOTS=папка — скриншоты (телефон 390×844 и широкий).
//  0. Подключение, версия = кэш offline-worker.js, тексты.
//  1. «Помощь»: «Сообщить о проблеме» перед «Закрыть», строка «Сборка … · кэш …»; s побайтово, Math.random не тратится.
//  2. Окно «Сообщить о проблеме»: что написать, сведения без имени героя и людей, пустой адрес — без «Написать»,
//     со строкой «Отправьте…»; адрес задан — «Написать» есть; «Скопировать сведения» — в буфере то же.
//  3. «Скачать копию этой жизни» — файл формата 275.74 с одной жизнью, читается plan27574; без жизни — копия всех.
//  4. «Об игре»: вступление, версия, «Сообщить о проблеме», «Скачать игру для офлайна» (offline-game.js).
//  5. Тосты «пришлите копию» — с «Помощь» → «Сообщить о проблеме».
//  6. Телефон 390×844 и широкий: окна помещаются, без горизонтальной прокрутки; скриншоты.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO414 = INDEX0.replace(/<script src="launch414(-data)?\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="launch414\.css[^"]*">/g, '');
const INDEX = BASE ? NO414 : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));
const SHOTS = process.env.SHOTS || '';
const shot = async (pg, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, n + '.png') }); } };

async function page(browser, { country = 'de', seed = 1414, age = '18', gender = 'f', inf = process.env.INF || '', index = INDEX, files = {}, vp = { width: 1280, height: 900 }, born = true } = {}) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: vp.width < 600, hasTouch: vp.width < 600, acceptDownloads: true });
  await ctx.addInitScript(([inf]) => { if (inf === 'off') window.__inf294Off = true; }, [inf]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    if (files[rel] != null) return r.fulfill({ status: 200, body: files[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  try { await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://game.local' }); } catch (e) {}
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender, born]) => {
    window.__born = (cc = country, g = gender, a = age) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', a); set('gender', g); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    if (born) __born();
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal .options button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.SNAP = () => s ? JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v)) : 'null';
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
  }, [seed, country, age, gender, born]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без launch414*' : 'код: launch414*') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  try {
    // ---------- 0. Подключение ----------
    if (on(0)) {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('launch414.js');
      check(!BASE && i > 0 && order.indexOf('launch414-data.js') === i - 1 && i < order.indexOf('fixes27590-data.js') && i > order.indexOf('money411.js') && i > order.indexOf('fixes408.js'), '0. launch414-data.js и launch414.js — после money411 и fixes408, перед fixes27590*.js');
      try { const r = ORD.tail ? ORD.tail(order, i, order.indexOf('fixes27590-data.js')) : null; check(r === null || r === true || (Array.isArray(r) && !r.length) || typeof r === 'undefined', '0. порядок файлов (order_check)', r); } catch (e) { check(false, '0. порядок файлов', String(e)); }
      check(/launch414\.css\?v=414/.test(INDEX0) && require('./lib/ver454').fileV(INDEX0,'launch414.js',414,247) && /launch414-data\.js\?v=\d[\d.]*/.test(INDEX0), '0. версии файлов не ниже 414');
      const oa = JSON.parse(D('offline-assets.json')), raw = D('offline-assets.json');
      check(['launch414.js', 'launch414-data.js', 'launch414.css'].every(f => oa.includes(f)) && JSON.stringify(oa) === JSON.stringify([...oa].sort()) && !/\n$/.test(raw), '0. offline-assets.json: три файла, по алфавиту, без перевода строки');
      const cacheW = (D('offline-worker.js').match(/const offlineCache = 'life-offline-([\d.]+)'/) || [])[1];
      const data = D('launch414-data.js'), cacheD = (data.match(/cache:'([\d.]+)'/) || [])[1];
      check(cacheW && cacheW === cacheD, '0. build414.cache = кэш offline-worker.js', { cacheW, cacheD });
      const topBuild = (D('docs/CLAUDE-full.md').match(/Текущая сборка — (\d[\d.]*)/) || [])[1], name = (data.match(/name:'([\d.]+)'/) || [])[1];
      check(name && topBuild && name === topBuild, '0. build414.name = текущая сборка в CLAUDE.md', { name, topBuild });
      check(/'launch414-data\.js'/.test(D('tools/text_audit.py')), '0. LIVE_DATA text_audit');
      check(/launch414/.test(D('tools/order_check.js')), '0. LATE в order_check');
      const code = D('launch414.js');
      check(!/Math\.random/.test(code) && !/\(\?<[=!]/.test(code) && !/^(let|var) /m.test(code), '0. launch414.js: без Math.random, lookbehind и верхних let/var');
      const contact=require('node:vm').runInNewContext(data+'\nfeedback414.url');
      check(typeof contact==='string' && (!contact || /^(https?:\/\/|mailto:|tg:\/\/)\S+$/i.test(contact)), '0. адрес для отзывов допустим или не задан');
      check(fs.existsSync(path.join(ROOT, 'docs/plans/launch/intro-414.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-414.txt')), '0. копия вступления и CHANGES-414.txt');
    }
    // ---------- 1. «Помощь» ----------
    if (on(1)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        const a = SNAP(), stop = __rand();
        helpMenu180();
        const labels = __labels(), ver = (document.querySelector('#modal .ver414') || {}).textContent || '';
        const rnd = stop(), b = SNAP();
        closeModal();
        return { labels, ver, same: a === b, rnd };
      });
      check(r.labels && r.labels.includes('Сообщить о проблеме'), '1. в «Помощи» есть «Сообщить о проблеме»', r);
      check(r.labels && r.labels.indexOf('Сообщить о проблеме') === r.labels.length - 2 && /^Закрыть$/.test(r.labels[r.labels.length - 1]), '1. «Сообщить о проблеме» — перед «Закрыть»', r.labels);
      check(r.labels && r.labels.includes('Об игре') && r.labels.includes('Настройки') && r.labels.includes('Пройти обучение заново'), '1. прежние пункты на месте', r.labels);
      check(/^Сборка \d[\d.]* · кэш 317\.\d+$/.test(r.ver), '1. строка версии в «Помощи»', r.ver);
      check(r.same && r.rnd === 0, '1. окно «Помощи» не меняет s и не тратит Math.random', r);
      // Без жизни.
      const r2 = await ev(pg, () => { save = () => true; s = null; helpMenu180(); const l = __labels(); const v = !!document.querySelector('#modal .ver414'); closeModal(); return { l, v }; });
      check(r2.l && r2.l.includes('Сообщить о проблеме') && r2.v, '1. без открытой жизни — тоже', r2);
      await done(ctx, errors, 1);
    }
    // ---------- 2. Окно «Сообщить о проблеме» ----------
    if (on(2)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        feedback414.url = ''; // Сценарий без адреса проверяется и после его подключения.
        s.name = 'Зинаида'; s.surname = 'Квашнина';
        const p0 = s.people.find(p => p && p.name); const pn = p0 ? String(p0.name).split(/\s+/)[0] : '';
        save = () => true; render();
        const a = SNAP(), stop = __rand();
        helpMenu180(); closeModal(); reportMenu414();
        const d = $('#modal'), title = d.querySelector('h2')?.textContent, labels = __labels();
        const info = d.querySelector('#info414')?.textContent || '', text = d.textContent;
        const eb = d.querySelector('.eyebrow')?.textContent, noUrl = !!d.querySelector('.nourl414'), how = d.querySelectorAll('.how414 li').length, ver = !!d.querySelector('.ver414');
        const rnd = stop(), b = SNAP();
        // error ring: сбой с именем героя — имя вырезается
        try { note414('TypeError: x of Зинаида undefined\n at f (a.js:1)'); } catch (e) {}
        const info2 = infoText414();
        closeModal();
        return { title, eb, labels, info, info2, text, noUrl, how, ver, same: a === b, rnd, pn, cc: s.country, age: s.age, y: s.year };
      });
      check(r.title === 'Сообщить о проблеме' && r.eb === 'Помощь', '2. окно открывается (над заголовком — «Помощь», не «Момент выбора»)', [r.title, r.eb]);
      check(r.how === 3 && r.noUrl && /тому, кто дал вам ссылку/.test(r.text) && r.ver, '2. что написать, строка без адреса, версия', r);
      check(r.labels && r.labels.includes('Скопировать сведения') && r.labels.includes('Скачать копию этой жизни') && !r.labels.includes('Написать'), '2. кнопки: скопировать, копия жизни; адреса нет — «Написать» нет', r.labels);
      check(/Сборка: \d/.test(r.info) && /Кэш: life-offline-317\.\d+/.test(r.info) && new RegExp('\\(' + r.cc + '\\)').test(r.info) && /Возраст героя: \d+/.test(r.info) && new RegExp('В игре: \\S+ ' + r.y).test(r.info) && /Экран: \d+×\d+/.test(r.info) && /Браузер: /.test(r.info), '2. сведения: сборка, кэш, страна, возраст, месяц и год, экран, браузер', r.info);
      check(!/Зинаида|Квашнина/.test(r.info) && !/Зинаида|Квашнина/.test(r.info2) && (!r.pn || r.pn.length < 2 || !r.info2.includes(r.pn)), '2. в сведениях нет имени героя и людей (и в тексте сбоя)', r.info2);
      check(/Сбои: .*TypeError: x of … undefined/.test(r.info2), '2. сбой страницы попадает в сведения без имени', r.info2);
      check(r.same && r.rnd === 0, '2. окно не меняет s и не тратит Math.random', r);
      // Скопировать — в буфере то же, что в окне (буфер браузера — заглушка: страница теста не защищённая).
      await ev(pg, () => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window.__clip = t; return Promise.resolve(); } } }); helpMenu180(); __click(/^Сообщить о проблеме/); __click(/^Скопировать сведения/); });
      await pg.waitForTimeout(300);
      const clip = await ev(pg, () => window.__clip || 'нет');
      // Без navigator.clipboard — execCommand('copy') со скрытым полем.
      const leg = await ev(pg, () => { const n0 = document.querySelectorAll('textarea').length; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }); const ex = document.execCommand; let got = null; document.execCommand = function (c) { if (c === 'copy') { got = document.activeElement && document.activeElement.value; return true; } return ex.apply(this, arguments); }; try { copyInfo414(); } finally { document.execCommand = ex; } return { got: got && got.slice(0, 40), left: document.querySelectorAll('textarea').length - n0 }; });
      check(leg && /^Сборка: /.test(leg.got || '') && leg.left === 0, '2. без буфера браузера — запасной путь execCommand', leg);
      const reopened = await ev(pg, () => $('#modal').open && $('#modal h2').textContent);
      check(typeof clip === 'string' && /^Сборка: /.test(clip) && /Кэш: life-offline-/.test(clip) && !/Зинаида|Квашнина/.test(clip), '2. «Скопировать сведения» — в буфере сведения', String(clip).slice(0, 300));
      check(reopened === 'Сообщить о проблеме', '2. после копирования окно остаётся', reopened);
      // Адрес задан — «Написать».
      const w = await ev(pg, () => { closeModal(); feedback414.url = 'mailto:test@example.org'; helpMenu180(); __click(/^Сообщить о проблеме/); const l = __labels(), nu = !!document.querySelector('#modal .nourl414'); closeModal(); feedback414.url = 'javascript:alert(1)'; const bad = url414(); feedback414.url = ''; return { l, nu, bad }; });
      check(w.l && w.l.includes('Написать') && !w.nu && w.bad === '', '2. адрес задан — «Написать» есть; javascript: не принимается', w);
      await done(ctx, errors, 2);
    }
    // ---------- 3. Копия этой жизни ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser);
      await ev(pg, () => { for (let k = 0; k < 3; k++) { s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); } helpMenu180(); __click(/^Сообщить о проблеме/); });
      const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 8000 }).catch(() => null), ev(pg, () => __click(/^Скачать копию этой жизни/))]);
      check(!!dl, '3. файл скачивается');
      if (dl) {
        const file = await dl.path(), text = fs.readFileSync(file, 'utf8');
        check(/^life-side-effects-life-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), '3. имя файла без имени героя', dl.suggestedFilename());
        const r = await ev(pg, (text) => {
          const j = JSON.parse(text);
          let plan = null; try { const f = fileRead27574(text); plan = { lives: (f.items || []).filter(x => x.life && x.sumOk !== false).length, cut: !!f.meta.cut, tocOk: f.meta.tocOk }; } catch (e) { plan = { error: String(e) }; }
          return { fmt: j.format, count: j.count, n: j.lives.length, same: j.lives[0].saveId === s.saveId && j.lives[0].clock.ticks === s.clock.ticks, sum: j.sum === tocSum27574(j.toc) && fingerprint275(JSON.stringify(j.lives[0])) === j.toc[0].sum, plan };
        }, text);
        check(r.fmt === 'life-side-effects' && r.count === 1 && r.n === 1 && r.same && r.sum, '3. копия — формат 275.74, одна жизнь, суммы сходятся', r);
        check(r.plan && r.plan.lives === 1 && !r.plan.cut && r.plan.tocOk, '3. «Восстановить из файла» читает копию (fileRead27574)', r.plan);
      }
      // Без жизни — копия всех жизней.
      const r0 = await ev(pg, () => { flushSave264(); const id = s.saveId; s = null; helpMenu180(); __click(/^Сообщить о проблеме/); const l = __labels(); return { l, id }; });
      check(r0.l && r0.l.includes('Скачать копию всех жизней') && !r0.l.includes('Скачать копию этой жизни'), '3. без открытой жизни — «Скачать копию всех жизней»', r0.l);
      await done(ctx, errors, 3);
    }
    // ---------- 4. «Об игре» ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        const a = SNAP();
        about();
        const d = $('#modal'), blocks = [...d.querySelectorAll('.block414')].map(b => b.querySelector('h3').textContent), text = d.textContent, labels = __labels(), ver = (d.querySelector('.ver414') || {}).textContent;
        const b = SNAP(); closeModal();
        helpMenu180(); __click(/^Об игре$/); const via = $('#modal h2')?.textContent, n2 = document.querySelectorAll('#modal .block414').length; closeModal();
        return { blocks, text, labels, ver, same: a === b, via, n2 };
      });
      check(r.blocks && r.blocks.length >= 5 && r.blocks.length <= 8, '4. вступление: 5–8 блоков', r.blocks);
      check(/одна жизнь/i.test(r.text) && /пробел/.test(r.text) && /Самостоятельность/.test(r.text) && /Вопросы и ответы/.test(r.text) && /«Домой»/.test(r.text) && /Сообщить о проблеме/.test(r.text), '4. вступление: жизнь, пауза пробелом, «Самостоятельность», обучение и вопросы, «Домой», отзывы', r.text && r.text.slice(0, 300));
      check(!/игров(ая|ой) модел/i.test(r.text) && !/Момент выбора/.test(r.text), '4. без «игровой модели» и «Момента выбора»');
      check(r.labels && r.labels[0] === 'Сообщить о проблеме' && r.labels.includes('Понятно') && r.labels.includes('Скачать игру для офлайна'), '4. кнопки: «Сообщить о проблеме», «Понятно», «Скачать игру для офлайна»', r.labels);
      check(/^Сборка \d[\d.]* · кэш 317\.\d+$/.test(r.ver || ''), '4. строка версии в «Об игре»', r.ver);
      check(r.same && r.via === 'Об игре' && r.n2 >= 5, '4. из «Помощи» открывается то же окно; s не меняется', r);
      // Из «Об игре» — в окно отзыва.
      const r2 = await ev(pg, () => { about(); __click(/^Сообщить о проблеме/); const t = $('#modal h2')?.textContent, ab = $('#modal').classList.contains('about414'); closeModal(); return { t, ab }; });
      check(r2.t === 'Сообщить о проблеме' && !r2.ab, '4. «Сообщить о проблеме» из «Об игре»', r2);
      await done(ctx, errors, 4);
    }
    // ---------- 5. Тосты ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => ({ a: T27598.toast, b: T381.month.toast, c: T381.month.toastNo, d: T381.month.toastOut }));
      check(r && ['a', 'b', 'c', 'd'].every(k => /— как: «Помощь» → «Сообщить о проблеме»\.$/.test(r[k]) && !/\.\s—/.test(r[k])), '5. тосты «пришлите копию» — с «Помощь» → «Сообщить о проблеме»', r);
      await done(ctx, errors, 5);
    }
    // ---------- 6. Телефон и широкий ----------
    if (on(6)) {
      for (const [nm, vp] of [['phone', { width: 390, height: 844 }], ['wide', { width: 1440, height: 900 }]]) {
        const { pg, ctx, errors } = await page(browser, { vp });
        await ev(pg, () => render());
        for (const [k, fn] of [['help', () => helpMenu180()], ['report', () => { helpMenu180(); __click(/^Сообщить о проблеме/); }], ['about', () => about()]]) {
          await ev(pg, fn);
          await pg.waitForTimeout(250);
          const m = await ev(pg, () => { const d = $('#modal'), r = d.getBoundingClientRect(); return { open: d.open, w: r.width, sw: d.scrollWidth, cw: d.clientWidth, vw: innerWidth, docW: document.documentElement.scrollWidth }; });
          check(m.open && m.w <= m.vw + 1 && m.sw <= m.cw + 2, '6. ' + nm + ' · ' + k + ': окно помещается по ширине', m);
          await shot(pg, nm + '-' + k);
          if (k === 'about' || k === 'report') {
            await ev(pg, () => { const d = $('#modal'); d.scrollTop = d.scrollHeight; });
            await pg.waitForTimeout(150);
            await shot(pg, nm + '-' + k + '-end');
          }
          await ev(pg, () => { if ($('#modal').open) closeModal(); });
        }
        await done(ctx, errors, '6 ' + nm);
      }
    }
  } catch (e) { check(false, 'исключение теста', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
