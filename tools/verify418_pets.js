// Проверки сборки 418 «Окно животных: свои наверху» (fixes418.js, fixes418.css).
//   node tools/verify418_pets.js           — без сервера, игра раздаётся с диска (с индексом цен 294)
//   INF=off node tools/verify418_pets.js   — без индекса цен и вклада
//   BASE=1 — index.html без fixes418.js и fixes418.css: проверки того, что делает сборка, падают.
//   SHOTS=папка — снимки окна (день и ночь, 1440 и 390, один и три питомца).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const order = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes418\.js[^"]*"><\/script>/g, '').replace(/<link rel="stylesheet" href="fixes418\.css[^"]*">/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 41800, country = 'ru', age = '18', gender = 'f', viewport = { width: 1440, height: 900 }, theme = 'day' } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, theme]) => { if (inf === 'off') window.__inf294Off = true; try { localStorage.setItem('life393-theme', theme); } catch (e) {} }, [process.env.INF || '', theme]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg);
  await pg.evaluate(([seed, country, age, gender]) => {
    try { window.localStorage.removeItem('life403-learn'); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__adult = (to = 32) => {
      const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.job = null; s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 6; s.pending = []; s.clock.running = false; s.illness = null;
    };
    let n = 0;
    window.__pet = (kind, owner = 'player', extra = {}) => {
      const p = { id: 'tp' + (++n) + kind, kind, name: ({ cat: 'Кнопка', dog: 'Рекс', rabbit: 'Пух' })[kind] + n, sex38: 'f', alive: true, months: 30, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1, trait: 'Спокойная', ...extra };
      p.household183 = { owner, keeper: extra.keeper || 'player', payer: extra.payer || 'player', country: s.country, city: extra.city || residenceCity() };
      s.pets.push(p); return p;
    };
    window.__rand = fn => { const R = Math.random; let calls = 0; Math.random = () => { calls++; return R(); }; let out; try { out = fn(); } finally { Math.random = R; } return { out, calls }; };
    const vis = e => !!e && !e.closest('details:not([open])') && !e.closest('[hidden]') && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    window.__vis = vis;
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(optLabel273(b)));
    window.__state = () => {
      const d = document.querySelector('#modal'), h2 = d.querySelector('h2');
      const tiles = [...d.querySelectorAll('button[data-pet418]')];
      const getB = ['^Взять из приюта', '^Взять у прежних хозяев', '^Найти заводчика'].map(r => __btn(r));
      const pos = e => e ? e.getBoundingClientRect() : null;
      return {
        title: h2?.textContent || '', kind: card273?.kind || '',
        tiles: tiles.map(b => ({ name: b.querySelector('strong')?.textContent || '', vis: vis(b), top: Math.round(pos(b).top), onclick: b.getAttribute('onclick') || '', inBox: !!b.closest('.pets418') })),
        tilesFirst: !!(tiles[0] && d.querySelector('.top273') && (tiles[0].compareDocumentPosition(d.querySelector('.top273')) & Node.DOCUMENT_POSITION_FOLLOWING) && (h2.compareDocumentPosition(tiles[0]) & Node.DOCUMENT_POSITION_FOLLOWING)),
        get: getB.map(b => b ? { l: optLabel273(b), main: !!b.closest('.main273'), vis: vis(b), dis: b.disabled, why: b.querySelector('.why273')?.textContent || '', oc: b.getAttribute('onclick') } : null),
        getHead: vis(d.querySelector('h4.get418')),
        sit: (b => b ? { vis: vis(b), set: !!b.closest('.set273'), oc: b.getAttribute('onclick') } : null)(__btn('^Просьбы о передержке')),
        need: [...d.querySelectorAll('.need273 .fix273')].map(e => e.textContent),
        needVis: vis(d.querySelector('.need273')),
        othersPets: d.querySelectorAll('.others273 button[onclick^="petDetails("]').length,
        sw: document.documentElement.scrollWidth, vw: innerWidth, msw: d.scrollWidth, mcw: d.clientWidth
      };
    };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}
const settle = pg => pg.evaluate(() => new Promise(r => setTimeout(r, 30)));

(async () => {
  // ---------- 0. Подключение ----------
  {
    const list = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = list.indexOf('fixes418.js');
    check(i > list.indexOf('fixes415.js') && i > list.indexOf('fixes416.js') && i < list.indexOf('fixes27590-data.js') && list.indexOf('fixes415.js') > 0, '0. fixes418.js — после fixes415/416, перед fixes27590*.js', list.slice(i - 2, i + 2));
    check(/fixes418\.js\?v=4(1[89]|[2-9]\d)"/.test(INDEX_RAW) /* 420: fixes418.js поднят */ && /<link rel="stylesheet" href="fixes418\.css\?v=418">/.test(INDEX_RAW), '0. ?v=418 у fixes418.js и fixes418.css');
    const lk = [...INDEX_RAW.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m => m[1]);
    check(lk.indexOf('fixes418.css') > lk.indexOf('oil393.css') && lk.indexOf('fixes418.css') > lk.indexOf('learn403.css'), '0. fixes418.css — после стилей «Масла» и learn403.css');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(['fixes418.js', 'fixes418.css'].every(x => assets.includes(x)) && !/\s/.test(raw) && JSON.stringify(assets) === JSON.stringify([...assets].sort()), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
    const src = fs.readFileSync(path.join(ROOT, 'fixes418.js'), 'utf8');
    check(!/\(\?<[!=]/.test(src) && !/^(let|var)\s/m.test(src), '0. без lookbehind и без верхних let/var');
    const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
    check(!/Math\.random/.test(code) && !/\bs\.[a-zA-Z0-9_$.]+\s*=[^=]/.test(code), '0. fixes418.js не пишет в s и не зовёт Math.random');
    let ok = true; try { ok = order.LATE ? order.LATE.fixes418 === 418 : /fixes418: 418/.test(fs.readFileSync(path.join(__dirname, 'order_check.js'), 'utf8')); } catch (e) { ok = /fixes418: 418/.test(fs.readFileSync(path.join(__dirname, 'order_check.js'), 'utf8')); }
    check(ok, '0. LATE.fixes418 = 418 в order_check.js');
  }

  const lock = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  const browser = lock;
  try {
    // ---------- 1. Один питомец, широкий экран: плитка сверху, кликается в карточку ----------
    {
      const { pg, ctx, errors } = await page(browser);
      await ev(pg, () => { __adult(32); __pet('cat'); render(); petMenu(); });
      await settle(pg);
      const st = await ev(pg, () => __state());
      check(st.kind === 'pets2738' && st.title === 'Животные дома', '1. окно «Животные дома» — карточка 273 pets2738', st.kind);
      check(st.tiles.length === 1 && st.tiles[0].vis && st.tiles[0].inBox && /^Кнопка/.test(st.tiles[0].name), '1. своя кошка — видимая плитка в блоке .pets418', st.tiles);
      check(st.tilesFirst, '1. плитка — сразу под заголовком, выше строк карточки и кнопок');
      check(st.othersPets === 0, '1. в «Подробнее → Другие действия» картинок питомцев нет', st.othersPets);
      const txt = await ev(pg, () => document.querySelector('#modal .pet418')?.textContent || '');
      check(/Беспородная кошка/.test(txt) && /2 года/.test(txt) && /Привыкает к вам/.test(txt), '1. на плитке — вид, возраст и строка состояния', txt);
      check(st.get.every(g => g && g.main && g.vis && !g.dis), '1. «Взять из приюта», «Взять у прежних хозяев», «Найти заводчика» — видимые главные кнопки', st.get);
      check(st.get.map(g => g && g.oc).join() === 'choose(0),choose(1),choose(2)', '1. порядок вариантов и choose(i) прежние', st.get.map(g => g && g.oc));
      check(st.getHead, '1. над ними — заголовок «Завести животное»');
      check(st.sit && st.sit.vis && st.sit.set && st.sit.oc === 'choose(3)', '1. «Просьбы о передержке» — видимо ниже, в «Ещё», choose(3)', st.sit);
      const t1 = await ev(pg, () => { const rows = [...document.querySelectorAll('#modal button[data-pet418], #modal .main273 button')].map(b => b.getBoundingClientRect().top); return rows; });
      check(Array.isArray(t1) && t1.length === 4 && t1[0] < Math.min(...t1.slice(1)), '1. плитка выше кнопок «Завести»', t1);
      // Клик по плитке — карточка питомца.
      await pg.click('#modal button[data-pet418]', { timeout: 3000 }).catch(() => {});
      const op = await ev(pg, () => ({ kind: card273?.kind || '', title: document.querySelector('#modal h2')?.textContent || '' }));
      check(op.kind === 'pet2738' && /^Кнопка/.test(op.title), '1. клик по плитке — карточка питомца (petDetails)', op);
      // Клик «Найти заводчика» — выбор вида животного.
      await ev(pg, () => { __close(); petMenu(); }); await settle(pg);
      await pg.click('#modal .main273 button:nth-child(3)', { timeout: 3000 }).catch(() => {});
      const br = await ev(pg, () => document.querySelector('#modal h2')?.textContent || '');
      check(br === 'Выбрать вид животного', '1. «Найти заводчика» открывает выбор вида', br);
      // Отрисовка не пишет и не тратит случайные числа.
      const same = await ev(pg, () => { __close(); render(); const before = JSON.stringify(s); const r = __rand(() => { petMenu(); }); __close(); render(); return { same: JSON.stringify(s) === before, calls: r.calls }; });
      check(same.same && same.calls === 0, '1. окно не пишет в s и не тратит Math.random', same);
      check(!errors.length, '1. ошибок страницы нет', errors);
      await ctx.close();
    }
    // ---------- 2. Три питомца: в ряд на широком, по два на телефоне, без горизонтальной прокрутки ----------
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      for (const theme of ['day', 'night']) {
        const { pg, ctx, errors } = await page(browser, { viewport: vp, theme });
        await ev(pg, () => { __adult(32); __pet('cat'); __pet('dog', 'player', { months: 42 }); __pet('rabbit', 'player', { months: 50, bond: 80 }); render(); petMenu(); });
        await settle(pg);
        const st = await ev(pg, () => __state());
        const tops = st.tiles.map(t => t.top);
        const tag = vp.width + ' ' + theme;
        check(st.tiles.length === 3 && st.tiles.every(t => t.vis && t.inBox) && st.tilesFirst, '2. ' + tag + ': три плитки сверху', st.tiles);
        if (vp.width > 600) check(tops[0] === tops[1] && tops[1] === tops[2], '2. ' + tag + ': три плитки в один ряд', tops);
        else check(tops[0] === tops[1] && tops[2] > tops[0], '2. ' + tag + ': на телефоне — по две в ряд', tops);
        check(st.sw <= st.vw && st.msw <= st.mcw + 1, '2. ' + tag + ': без горизонтальной прокрутки', { sw: st.sw, vw: st.vw, msw: st.msw, mcw: st.mcw });
        check(st.get.every(g => g && g.main && g.vis && !g.dis), '2. ' + tag + ': три кнопки «Завести» — главные и видны', st.get);
        if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.locator('#modal').screenshot({ path: path.join(SHOTS, `v418-${theme}-${vp.width}-3.png`) }); }
        if (SHOTS) {
          await ev(pg, () => { __close(); s.pets.splice(1); render(); petMenu(); }); await settle(pg);
          await pg.locator('#modal').screenshot({ path: path.join(SHOTS, `v418-${theme}-${vp.width}-1.png`) });
        }
        check(!errors.length, '2. ' + tag + ': ошибок страницы нет', errors);
        await ctx.close();
      }
    }
    // ---------- 3. Серые «Завести» объясняют: до 18 лет и когда пять мест заняты ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '0' });
      await ev(pg, () => { s.age = 12; s.birthYear = s.year - 12; s.clock.running = false; s.pending = []; render(); petMenu(); });
      await settle(pg);
      const st = await ev(pg, () => __state());
      check(st.get.every(g => g && g.main && g.vis && g.dis && /18 лет/.test(g.why)), '3. до 18 лет: три кнопки серые, с причиной «с 18 лет»', st.get);
      check(st.needVis && st.need.some(t => /Попросить у родителей/.test(t)), '3. до 18 лет: «Пока нельзя» с кнопкой «Попросить у родителей»', st.need);
      check(!errors.length, '3. ребёнок: ошибок страницы нет', errors);
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser);
      await ev(pg, () => { __adult(30); for (const k of ['cat', 'dog', 'rabbit', 'cat', 'dog']) __pet(k); render(); petMenu(); });
      await settle(pg);
      const st = await ev(pg, () => __state());
      check(st.get.every(g => g && g.dis && /мест/.test(g.why)), '3. пять мест заняты: кнопки серые, причина — места', st.get);
      check(st.tiles.length === 5 && st.tiles.every(t => t.vis), '3. пять питомцев — пять плиток', st.tiles.length);
      // Событие о питомце (животное из района) — своим рядом над «Завести животное», choose(i) прежний.
      await ev(pg, () => { __close(); s.pets.splice(2); const z = petFamily79(); z.find = { status: 'available', country: s.country, city: residenceCity(), kind: 'cat', name: 'Найдёныш', findId: 'f418' }; render(); petMenu(); });
      await settle(pg);
      const e = await ev(pg, () => { const b = __btn('^Животное из вашего района$'), h = document.querySelector('#modal h4.get418'); return b ? { vis: __vis(b), inEv: !!b.closest('.ev418'), above: !!(h && (b.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING)), oc: b.getAttribute('onclick') } : null; });
      check(e && e.vis && e.inEv && e.above && e.oc === 'choose(4)', '3. «Животное из вашего района» — над «Завести животное», choose(4)', e);
      check(!errors.length, '3. ошибок страницы нет', errors);
      await ctx.close();
    }
  } finally {
    await browser.close();
    console.log(`\n${pass} ok, ${fail} fail`);
    process.exit(fail ? 1 : 0);
  }
})();
