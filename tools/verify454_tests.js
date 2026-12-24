// Проверки сборки 454 «Тесты и техника».
//   node tools/verify454_tests.js            — с индексом цен 294
//   INF=off node tools/verify454_tests.js    — без индекса
//   ONLY=0,1,2 — разделы.
//  0. Тесты без браузера: проверки «кэш не ниже своего номера» в tools/verify*.js — каждая регулярка с номером
//     кэша принимает и нынешний кэш offline-worker.js (раньше часть потолков кончалась на 317.299 / 3xx);
//     verify383 §0 не зависит от глубины истории git (мелкая копия); побайтовые сверки с REF
//     (356–399, 397.1, verify_newcountry) сравнивают тексты без разницы «е/ё».
//  1. Отсрочки «×» (s.notices59.snoozed): прошедшие снимаются в ходе месяца (pruneSnoozed270 в autonomousMonth с 270),
//     действующие остаются; за два года жизни карта не растёт (число ключей — только действующие).
//  2. Жизнь ru с 18 лет: 24 месяца без ошибок и NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const INF = process.env.INF || '';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const on = n => !ONLY || ONLY.includes(n);
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };

(async () => {
  console.log('454' + (INF ? ' · INF=off' : ' · с индексом'));
  if (on(0)) {
    const worker = D('offline-worker.js'), cache = (worker.match(/'life-offline-([\d.]+)'/) || [])[1] || '';
    check(/^317\.\d+$/.test(cache), '0. имя кэша в offline-worker.js читается', cache);
    // Регулярки вида /life-offline-317\.(…)/ в тестах: каждая должна принимать нынешний кэш.
    const bad = [];
    for (const f of fs.readdirSync(path.join(ROOT, 'tools')).filter(f => /^verify.*\.js$/.test(f) && f !== 'verify454_tests.js')) {
      const src = D('tools/' + f);
      for (const m of src.matchAll(/\/(life-offline-317\\\.\([^/]*?\))\/\.test\(/g)) {
        let re; try { re = new RegExp(m[1]); } catch (e) { continue; }
        if (!re.test('life-offline-' + cache)) bad.push(f + ': ' + m[1].slice(0, 70));
      }
      for (const m of src.matchAll(/\/(director277-data\\\.js\\\?v=317\\\.\([^/]*?\))\/\.test\(/g)) {
        let re; try { re = new RegExp(m[1]); } catch (e) { continue; }
        const dv = (D('index.html').match(/director277-data\.js\?v=([\d.]+)/) || [])[1];
        if (!re.test('director277-data.js?v=' + dv)) bad.push(f + ': ' + m[1].slice(0, 70));
      }
    }
    check(!bad.length, '0. проверки кэша и ?v director277-data в тестах принимают нынешние ' + cache, bad.slice(0, 12));
    const V = require('./lib/ver454.js');
    check(V.cache("'life-offline-317.310'", 156) && V.cache("'life-offline-317.1000'", 156) && V.cache("'life-offline-318.1'", 156) && !V.cache("'life-offline-317.155'", 156) && V.dv('director277-data.js?v=317.310"', 229) && !V.dv('director277-data.js?v=317.99"', 229), '0. tools/lib/ver454.js: «не меньше своего номера» (и 317.1000, и 318.x)');
    const uses = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => /^verify.*\.js$/.test(f)).filter(f => /lib\/ver454/.test(D('tools/' + f))).length;
    check(uses >= 90, '0. проверки кэша в тестах — через ver454 (одно правило)', uses);
    const t383 = D('tools/verify383_view.js');
    check(/CHANGES-383\.txt'\)\.split\('Тест —'\)\[0\], seg/.test(t383), '0. verify383 §0: в мелкой копии git список файлов — из шапки CHANGES-383.txt');
    const ref = ['356_registry', '357_kz', '358_kz', '360_kz', '366_ke', '370_ke', '374_ar', '384_ae', '396_ph', '397_ph', '398_ph', '399_ph', '3971_divorce', '_newcountry'];
    check(ref.every(t => /SNAP = \(\) => JSON\.stringify[^\n]*replace\(\/ё\/g/.test(D('tools/verify' + t + '.js'))), '0. сверки с REF — без разницы «е/ё» (правки текста 433 и позже)', ref.filter(t => !/replace\(\/ё\/g/.test(D('tools/verify' + t + '.js'))));
  }

  if (!on(1) && !on(2)) { console.log('\n' + pass + ' ok, ' + fail + ' FAIL'); process.exit(fail ? 1 : 0); }
  const browser = await chromium.launch();
  async function page(seed = 454) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, INF);
    await ctx.route('**/*', r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'game.local') return r.abort();
      const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
      if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
      const f = path.join(ROOT, rel);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || /\.(webp|png|jpg)$/.test(rel)) return r.fulfill({ status: 404, body: '' });
      r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
    });
    await det.install(ctx, { seed });
    const pg = await ctx.newPage(); const errors = [];
    pg.on('pageerror', e => errors.push(String(e.message)));
    await pg.goto('http://game.local/index.html');
    await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
    await pg.evaluate(seed => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', 'ru'); set('startAge', '18'); set('gender', 'f'); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
      for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
      window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
      window.__month = () => {
        if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      };
      window.__bad = () => { const out = []; (function w(o, p, d) { if (d > 9 || !o || typeof o !== 'object') return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'number' && Number.isNaN(v)) out.push(p + '.' + k); else if (v && typeof v === 'object') w(v, p + '.' + k, d + 1); } })(s, 's', 0); return out; };
    }, seed);
    return { ctx, pg, errors };
  }
  try {
    if (on(1) || on(2)) {
      const { ctx, pg, errors } = await page();
      const r = await pg.evaluate(() => {
        const z = notices59().snoozed, t = s.clock.ticks;
        z['test454:old'] = t - 5; z['test454:now'] = t; z['test454:soon'] = t + 3; z['test454:far'] = t + 40; z['test454:nan'] = NaN;
        __month();
        const a = { old: 'test454:old' in z, now: 'test454:now' in z, soon: 'test454:soon' in z, far: 'test454:far' in z, nan: 'test454:nan' in z };
        for (let i = 0; i < 4; i++) __month();
        a.soon2 = 'test454:soon' in z; a.far2 = 'test454:far' in z;
        delete z['test454:far'];
        // Два года жизни: в карте — только действующие отсрочки.
        let worst = 0;
        for (let i = 0; i < 19; i++) { __month(); const left = Object.entries(z).filter(([k, v]) => !(v > s.clock.ticks)).length; worst = Math.max(worst, left); }
        return { a, worst, keys: Object.keys(z).length, bad: __bad(), age: s.age };
      });
      if (on(1)) {
        check(!r.a.old && !r.a.now && !r.a.nan && r.a.soon && r.a.far, '1. месяц снимает прошедшие отсрочки «×» (и испорченные), действующие остаются', r.a);
        check(!r.a.soon2 && r.a.far2, '1. отсрочка уходит, когда её срок прошёл; дальняя держится', r.a);
        check(r.worst === 0, '1. два года жизни: прошедших отсрочек в карте после хода месяца нет', r);
      }
      if (on(2)) {
        check(!r.bad.length, '2. ru с 18: 24 месяца без NaN', r.bad.slice(0, 5));
        check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      }
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
