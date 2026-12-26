// Проверки сборки 391 «Жизнь в стране» (country391-data.js, country391.js).
//   node tools/verify391_country.js            — с индексом цен 294
//   INF=off node tools/verify391_country.js    — без индекса
//   BASE=1 — index.html без country391*.js: проверки падают (так было до 391).
//   SHOTS=папка — скриншоты окна на 400 и 1440 px.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit), без Math.random и lookbehind, CLAUDE.md.
//  1. Все страны реестра: окно открывается без ошибок и NaN; числа — те же, что функции игры (зарплата, пенсия, брак по году).
//  2. Экран новой жизни: кнопка у выбора страны; открытие не меняет s (и без жизни, и при открытой жизни) и не тратит Math.random.
//  3. В жизни: окно не пишет в s и не тратит Math.random; входы — «Найти действие», «Документы и переезд», выбор страны переезда.
//  4. s побайтово с файлами 391 и без них после 24 месяцев жизни (окно не открывали).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="country391(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { index = INDEX, country = 'de', seed = 391, width = 1280, born = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; }; });
  if (born) await pg.evaluate(([seed, country]) => {
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', 'f'); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  }, [seed, country]);
  return { ctx, pg, errors };
}

(async () => {
  // 0. Подключение
  {
    const order = ORD.scripts(INDEX0), i = order.indexOf('country391.js'), d = order.indexOf('country391-data.js');
    check(BASE || (d >= 0 && i === d + 1 && i < order.indexOf('fixes27590-data.js') && ORD.tail(order, i, order.indexOf('bootstrap61.js'))), '0. country391-data.js и country391.js — после файлов сборок, перед fixes27590*.js и forks306.js', ORD.bad(order, i, order.indexOf('bootstrap61.js')));
    const assets = JSON.parse(D('offline-assets.json'));
    check(assets.includes('country391.js') && assets.includes('country391-data.js'), '0. офлайн-список');
    check(/life-offline-317\.16[2-9]|life-offline-317\.1[7-9]\d|life-offline-317\.[2-9]\d\d/.test(D('offline-worker.js')), '0. кэш поднят');
    check(/'country391-data\.js'/.test(D('tools/text_audit.py')), '0. data в LIVE_DATA text_audit');
    check(ORD.major('country391.js') === 391, '0. LATE.country391 = 391');
    const src = D('country391.js') + D('country391-data.js');
    check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random и lookbehind');
    const top = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(/391 «Жизнь в стране»/.test(top) && /Жизнь в стране с 391/.test(D('docs/CLAUDE-full.md')), '0. CLAUDE.md: сборка наверху и раздел');
  }
  const browser = await chromium.launch();
  try {
    // 1 и 3. Все страны в жизни
    {
      const { ctx, pg, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        if (typeof countryLife391 !== 'function') return { none: 1 };
        const list = countryRegistry356.known.filter(cc => countries[cc] && !countryHidden357(cc));
        const out = [], bad = [];
        countryLife391(s.country); closeModal(); // первое окно жизни заводит своё (meet277: romanceState18) — не 391
        const before = JSON.stringify(s), stop = __rand();
        for (const cc of list) {
          try {
            countryLife391(cc);
            const d = $('#modal'), txt = d.innerText;
            const F = facts391(cc);
            const Y = s.year, t = table283(cc);
            const want = { wage: economy97.countries[cc].salary, pension: nrr283(t, 1) * wage283(cc) / 12, retire: [retireAge283(cc, Y, 'm'), retireAge283(cc, Y, 'f')], wed: law27580(cc, Y) };
            const okNum = Math.abs(F.nums.wage - want.wage) < 1e-6 && Math.abs(F.nums.pension - want.pension) < 1e-6 && F.nums.retire[0] === want.retire[0] && F.nums.retire[1] === want.retire[1] && F.nums.wed === want.wed;
            const title = d.querySelector('.title273')?.textContent || '';
            const tiles = d.querySelectorAll('.top273 .row273').length, secs = d.querySelectorAll('.info273').length;
            const nan = /NaN|undefined|\{[A-Z]\}|Infinity/.test(txt);
            const wageShown = txt.includes(round391(want.wage).toLocaleString('ru-RU'));
            if (!okNum || nan || tiles < 6 || secs < 6 || !title.includes(countries[cc].name) || !wageShown) bad.push({ cc, okNum, nan, tiles, secs, title, wageShown, nums: F.nums, want, txt: nan ? txt.slice(0, 400) : '' });
            out.push(cc);
            closeModal();
          } catch (e) { bad.push({ cc, err: String(e.message || e) }); }
        }
        const rand = stop(), diff = JSON.stringify(s) !== before;
        // Входы
        const cat = actionCatalog24().find(a => a.id === 'country391');
        const mob = typeof mobilityView16 === 'function' ? mobilityView16() : '';
        // «Документы и переезд», «Найти действие»
        cat && cat.fn(); const catOk = $('#modal').open && /Жизнь в стране/.test($('#modal').innerText); closeModal();
        // Выбор страны переезда — «Документы и переезд» → «Переезд»: «Переехать · / Вернуться · Страна»
        s.age = 30;
        const h = mobilityView16(), box = document.createElement('div'); box.innerHTML = h;
        const moves = [...box.querySelectorAll('button')].filter(b => /move16\('return'/.test(b.getAttribute('onclick') || ''));
        const refs = moves.filter(b => b.nextElementSibling?.classList.contains('ref391'));
        let refOk = false;
        if (refs[0]) { const cc = (refs[0].getAttribute('onclick').match(/'([a-z]{2})'\)/) || [])[1]; const r2 = refs[0].nextElementSibling; document.body.append(box); r2.click(); refOk = $('#modal').open && $('#modal').innerText.includes(countries[cc].name); box.remove(); closeModal(); }
        const n = moves.length;
        // «Назад» (окна выбора страны с placeReference)
        window.__back2 = false; countryLife391('fr', { back: () => { window.__back2 = true; } });
        const bb = [...$('#modal').querySelectorAll('button')].find(x => /Назад к выбору страны/.test(x.textContent)); if (bb) bb.click();
        closeModal();
        return { n: list.length, bad, rand, diff, cat: !!cat, catOk, mob: /countryLife391\((?:'|&#39;)de(?:'|&#39;)\)/.test(mob), refs: refs.length, want: n, refOk };
      });
      await pg.waitForTimeout(50);
      const back2 = await ev(pg, () => window.__back2);
      if (r.none) check(false, '1. countryLife391 нет');
      else {
        check(r.n >= 29 && !r.bad.length, '1. все ' + r.n + ' стран: окно открывается, 6+ фактов, 6+ разделов, без NaN, числа = функции игры', r.bad.slice(0, 3));
        check(r.rand === 0 && !r.diff, '3. окна всех стран не пишут в s и не тратят Math.random', [r.rand, r.diff]);
        check(r.cat && r.catOk, '3. «Найти действие» → «Жизнь в стране»');
        check(r.mob, '3. «Документы и переезд» — кнопка');
        check(r.want > 0 && r.refs === r.want && r.refOk && back2 === true, '3. «Документы и переезд»: «Как там живут» у каждой страны переезда; «Назад» в окно выбора', [r.refs, r.want, r.refOk, back2]);
      }
      // По году: брак пар одного пола в Германии — 2017
      const y = await ev(pg, () => { if (typeof facts391 !== 'function') return null; const keep = s.year; s.year = 2015; const a = facts391('de').nums.wed; s.year = 2020; const b = facts391('de').nums.wed; s.year = keep; return [a, b, law27580('de', 2015), law27580('de', 2020)]; });
      check(y && y[0] === y[2] && y[1] === y[3] && y[0] !== y[1], '1. брак — по закону года (Германия 2015 и 2020)', y);
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // 2. Экран новой жизни
    {
      const { ctx, pg, errors } = await page(browser, { born: false });
      const r = await ev(pg, () => {
        s = null; intro();
        const b = document.getElementById('life391');
        if (!b) return { none: 1 };
        const sel = document.getElementById('country');
        sel.value = 'random'; sel.dispatchEvent(new Event('change'));
        const hidRandom = b.hidden;
        const list = countryRegistry356.known.filter(cc => countries[cc] && !countryHidden357(cc));
        const stop = __rand(), bad = [];
        for (const cc of list) {
          sel.value = cc; sel.dispatchEvent(new Event('change'));
          b.click();
          const d = $('#modal'), txt = d.innerText;
          if (!d.open || /NaN|undefined|\{[A-Z]\}|Infinity/.test(txt) || !txt.includes(countries[cc].name) || d.querySelectorAll('.top273 .row273').length < 6) bad.push({ cc, open: d.open, txt: txt.slice(0, 300) });
          closeModal();
        }
        const rand = stop(), sNull = s === null, intro0 = !!document.getElementById('country');
        return { hidRandom, bad, rand, sNull, intro0 };
      });
      if (r.none) check(false, '2. кнопки «Как здесь живут» на экране новой жизни нет');
      else {
        check(r.hidRandom, '2. «Случайная страна» — без кнопки');
        check(!r.bad.length, '2. экран новой жизни: справка всех стран без NaN, 6+ фактов', r.bad.slice(0, 3));
        check(r.rand === 0 && r.sNull && r.intro0, '2. без жизни: s остаётся null, Math.random не тратится, экран тот же', r);
      }
      check(!errors.length, '2. без ошибок страницы (экран новой жизни)', errors.slice(0, 3));
      await ctx.close();
    }
    {
      // при открытой жизни: экран новой жизни поверх неё
      const { ctx, pg, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        for (let i = 0; i < 3; i++) __month();
        const before = JSON.stringify(s);
        intro();
        const b = document.getElementById('life391'); if (!b) return { none: 1 };
        const sel = document.getElementById('country');
        const stop = __rand(); const nums = {};
        for (const cc of ['de', 'ae', 'ke', 'ru']) { sel.value = cc; sel.dispatchEvent(new Event('change')); b.click(); nums[cc] = $('#modal').innerText.length; closeModal(); }
        const rand = stop();
        return { rand, same: JSON.stringify(s) === before, intro0: !!document.getElementById('country'), nums };
      });
      if (r.none) check(false, '2. кнопки нет при открытой жизни');
      else check(r.rand === 0 && r.same && r.intro0, '2. при открытой жизни: справка на экране новой жизни не меняет s и не тратит Math.random', r);
      check(!errors.length, '2. без ошибок страницы (открытая жизнь)', errors.slice(0, 3));
      await ctx.close();
    }
    // 4. s побайтово с файлами и без
    {
      const run = async index => {
        const { ctx, pg, errors } = await page(browser, { index, country: 'mx', seed: 3911 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return JSON.stringify(s); });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(strip(INDEX0));
      const same = typeof a.r === 'string' && a.r === b.r;
      let at = -1; if (!same && typeof a.r === 'string' && typeof b.r === 'string') { for (let i = 0; i < a.r.length; i++) if (a.r[i] !== b.r[i]) { at = i; break; } }
      check(!BASE && same, '4. 24 месяца жизни: s побайтово с файлами 391 и без', at >= 0 ? a.r.slice(at - 120, at + 120) + ' ‖ ' + b.r.slice(at - 120, at + 120) : [typeof a.r, typeof b.r, a.r?.error, b.r?.error]);
      check(!a.errors.length, '4. без ошибок страницы', a.errors.slice(0, 3));
    }
    // Скриншоты
    if (process.env.SHOTS) {
      fs.mkdirSync(process.env.SHOTS, { recursive: true });
      for (const w of [400, 1440]) {
        const { ctx, pg } = await page(browser, { country: 'de', width: w });
        await ev(pg, () => { countryLife391('kz'); });
        await pg.screenshot({ path: path.join(process.env.SHOTS, 'country391-' + w + '.png') });
        await ev(pg, () => { const m = $('#modal .more273'); if (m) m.open = true; });
        await pg.screenshot({ path: path.join(process.env.SHOTS, 'country391-' + w + '-more.png'), fullPage: false });
        await ev(pg, () => { $('#modal .more273')?.scrollIntoView(); });
        await pg.screenshot({ path: path.join(process.env.SHOTS, 'country391-' + w + '-more2.png') });
        await ev(pg, () => { closeModal(); s.age = 30; tab = 'path'; try { openPath16('mobility'); } catch (e) {} document.querySelector('.ref391')?.scrollIntoView({ block: 'center' }); });
        await pg.screenshot({ path: path.join(process.env.SHOTS, 'country391-' + w + '-docs.png') });
        await ev(pg, () => { closeModal(); s = null; intro(); const sel = document.getElementById('country'); sel.value = 'ae'; sel.dispatchEvent(new Event('change')); });
        await pg.screenshot({ path: path.join(process.env.SHOTS, 'country391-' + w + '-intro.png') });
        await ev(pg, () => { document.getElementById('life391').click(); });
        await pg.screenshot({ path: path.join(process.env.SHOTS, 'country391-' + w + '-start.png') });
        await ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
