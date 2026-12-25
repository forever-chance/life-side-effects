// Проверки сборки 503 «Черты от выборов» (traits503-data.js, traits503.js).
//   node tools/verify503_traits.js           — с индексом цен 294
//   INF=off node tools/verify503_traits.js   — без индекса
//   BASE=1 — index.html без файлов 503: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, «Что нового», без Math.random и верхних let/var, данные правил.
//  1. Пять осторожных решений — «Осторожная» приходит, «Авантюрная» уходит; запись, строка в «Характер и предпочтения»,
//     числа trait2772 читают новую черту; пары 275.65 соблюдены.
//  2. Не чаще gap, не больше max за жизнь; несочетаемое не выдаётся; до 18 — нет; черты людей мира не меняются.
//  3. Источники: решения героя 382 (s.char382.h), развилки 306, ваш ответ в окне (настоящее окно «Украли телефон»).
//  4. «Характер · только подписи» — черта меняется, чисел нет; продолжение 274 снимает s.traits503.
//  5. Без window.__traits503On — s побайтово как без файлов 503 (24 мес.); с флагом — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="traits503(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 503, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__traits503On = 1; }, on);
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
    const order = ORD.scripts(INDEX0), g = order.indexOf('fixes487.js'), d = order.indexOf('traits503-data.js'), j = order.indexOf('traits503.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. traits503-data.js и traits503.js — после fixes487.js, перед fixes27590*.js', order.slice(g, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(off.includes('traits503.js') && off.includes('traits503-data.js') && !raw.endsWith('\n') && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets');
    check(V454.cache(D('offline-worker.js'), 317.362), '0. кэш не меньше 317.362');
    check(V454.dv(INDEX0, 362), '0. ?v у director277-data.js не меньше 317.362');
    check(/build414=\{name:'(50[3-9]|5[1-9]\d)/.test(D('launch414-data.js')) && D('ui453-data.js').includes("['503',"), '0. build414 и «Что нового»');
    const code = D('traits503.js') + D('traits503-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
    check(/traits503:\s*(50[3-9]|5[1-9]\d)\b/.test(D('tools/order_check.js')) && /'traits503-data\.js'/.test(D('tools/text_audit.py')), '0. LATE и LIVE_DATA');
  }
  const browser = await chromium.launch();
  try {
    const setup = () => {
      // Герой 30 лет, черты — заданные; журнал 503 заведён месяц назад.
      window.__hero = (ids, age) => {
        s.age = age || 30; s.character43.ids = ids.slice(); s.character43.quote = null;
        s.traits2772 = s.traits2772 || {}; s.traits2772.on = true;
        delete s.traits503; __month();
      };
      window.__push = (tags, n, src, step) => { const z = s.traits503; for (let i = 0; i < n; i++) z.log.push({ t: s.clock.ticks - i * (step || 6), g: tags.slice(), s: src || 'win', k: 'test' }); };
    };
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5031 });
      await ev(pg, setup);
      const r = await ev(pg, () => {
        __hero(['trait-03', 'trait-11'], 30);
        const before = typeof trait2772 === 'function' ? trait2772(s, 'char.safe') : null;
        __push(['safe', 'home'], 7);
        s.log = []; __month();
        const rec = s.log.find(e => /^Характер меняется · /.test(e.title));
        const html = typeof heroTraitsHTML2772 === 'function' ? heroTraitsHTML2772() : '';
        const ids = s.character43.ids.slice();
        const ok = ids.every((a, i) => ids.every((b, j) => i === j || compatibleTraits43([a], b)));
        return { ids, rec: rec ? rec.title + ' / ' + rec.text : null, row: /Характер меняется/.test(html) && /Осторожная — с \d{4} года, вместо «Авантюрная»/.test(html), ok,
          before, after: typeof trait2772 === 'function' ? trait2772(s, 'char.safe') : null, quote: s.character43.quote ? ids.includes(s.character43.quote.traitId) : true, hist: s.traits503 && s.traits503.hist.length };
      });
      check(r.ids && r.ids.includes('trait-02') && !r.ids.includes('trait-03') && r.ids.includes('trait-11'), '1. пять осторожных решений: «Осторожная» пришла, «Авантюрная» ушла', r);
      check(r.rec && /Характер меняется · Осторожная/.test(r.rec) && /семь/.test(r.rec) && /больше не авантюрная/.test(r.rec), '1. запись «Характер меняется · Осторожная»', r.rec);
      check(r.row, '1. строка в «Характер и предпочтения»', r);
      check(r.ok, '1. черты сочетаются (275.65)', r.ids);
      check(r.before !== null && r.after > r.before, '1. trait2772(s, «char.safe») читает новую черту', r);
      check(r.quote, '1. реплика — от оставшейся черты', r);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5032 });
      await ev(pg, setup);
      const r = await ev(pg, () => {
        const out = {};
        __hero(['trait-11', 'trait-31'], 30);
        __push(['safe'], 7); __month();
        out.first = s.character43.ids.includes('trait-02');
        // Сразу снова — не раньше gap.
        __push(['social', 'family', 'care'], 15, 'win', 4); __month();
        out.noGap = !s.character43.ids.includes('trait-43');
        for (let i = 0; i < cfg503.gap; i++) __month();
        __push(['social', 'family', 'care'], 15, 'win', 4); __month();
        out.second = s.character43.ids.includes('trait-43');
        for (let i = 0; i < cfg503.gap; i++) __month();
        __push(['thrift'], 17, 'win', 4); __month();
        out.third = s.character43.ids.includes('trait-39');
        for (let i = 0; i < cfg503.gap; i++) __month();
        __push(['home'], 17, 'win', 4); __month();
        out.max = s.traits503.n === cfg503.max && !s.character43.ids.includes('trait-45');
        out.n = s.traits503.n; out.ids = s.character43.ids.slice();
        // Несочетаемое: «Домосед» не приходит к «Авантюрной» (277.2), до 18 — ничего.
        __hero(['trait-03', 'trait-12'], 30);
        __push(['home'], 9); __month();
        out.incomp = !s.character43.ids.includes('trait-45') && s.character43.ids.includes('trait-03');
        __hero(['trait-03', 'trait-12'], 21);
        __push(['safe'], 9); __month();
        out.young = !s.character43.ids.includes('trait-02');
        // Черты людей мира.
        const was = new Map(s.people.map(p => [p.id, JSON.stringify(p.character43 && p.character43.ids)]));
        __hero(['trait-03', 'trait-12'], 30); __push(['safe'], 9); __month();
        out.changedHero = s.character43.ids.includes('trait-02');
        out.world = s.people.filter(p => was.has(p.id)).every(p => JSON.stringify(p.character43 && p.character43.ids) === was.get(p.id));
        return out;
      });
      check(r.first && r.noGap && r.second, '2. вторая смена — не раньше gap', r);
      check(r.third && r.max, '2. не больше max за жизнь', r);
      check(r.incomp, '2. несочетаемое не выдаётся', r);
      check(r.young, '2. до 23 лет — без смены', r);
      check(r.world && r.changedHero, '2. черты людей мира не меняются (у героя — меняются)', r);
      check(!errors.length, '2. без ошибок', errors);
      await ctx.close();
    }
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5033 });
      await ev(pg, setup);
      const r = await ev(pg, () => {
        const out = {};
        __hero(['trait-03', 'trait-11'], 30);
        // 382: решения героя — подпись варианта сверяется с таблицей 382.
        s.char382 = s.char382 || { v: 382, h: [] }; s.char382.h = s.char382.h || [];
        const T = s.clock.ticks;
        s.char382.h.push({ t: T, k: 'jobOffer', o: 'Отказаться', g: 'no', w: 'x' }, { t: T, k: 'career', o: 'Принять', g: 'yes', w: 'x' });
        // 306: ваша развилка.
        const F = typeof ensure306 === 'function' ? ensure306() : s.forks306;
        if (F) F.list.push({ i: ++F.seq, k: 'quit|t503', t: T, a: s.age, y: s.year, kind: 'quit', by: 'player', w: 3 }), F.list.push({ i: ++F.seq, k: 'job|l503', t: T, a: s.age, y: s.year, kind: 'job', by: 'life', w: 3 });
        __month();
        const L = s.traits503.log;
        out.j382 = L.some(e => e.s === '382' && e.k === 'jobOffer' && e.g.includes('safe') && e.g.includes('home'));
        out.c382 = L.some(e => e.s === '382' && e.k === 'career' && e.g.includes('work'));
        out.f306 = L.some(e => e.s === '306' && e.k === 'quit' && e.g.includes('bold'));
        out.notLife = !L.some(e => e.s === '306' && e.k === 'job');
        // Ваш ответ в настоящем окне: «Украли телефон».
        const z = incidents56(); z.lastEvent = -99;
        const q = createIncident56('phone');
        out.q = !!q;
        if (q) {
          openDecision24('incident56', q.id);
          const btn = [...document.querySelectorAll('#modal button[onclick^="choose("]')].find(b => /^Заблокировать/.test(optLabel273(b)));
          out.btn = btn ? optLabel273(btn) : [...document.querySelectorAll('#modal button')].map(b => b.textContent).join(' | ');
          if (btn) btn.click();
          out.win = s.traits503.log.some(e => e.s === 'win' && e.k === 'incident' && e.g.includes('safe'));
        }
        if ($('#modal').open) closeModal();
        return out;
      });
      check(r.j382 && r.c382, '3. решения героя 382 — по смыслу варианта', r);
      check(r.f306 && r.notLife, '3. развилки 306 — только ваши', r);
      check(r.q && r.win, '3. ваш ответ в окне «Украли телефон» засчитан', r);
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5034 });
      await ev(pg, setup);
      const r = await ev(pg, () => {
        __hero(['trait-03', 'trait-11'], 30);
        s.traits2772.on = false;
        __push(['safe'], 7); __month();
        const out = { ids: s.character43.ids.slice(), num: trait2772(s, 'char.safe') };
        const F = JSON.parse(JSON.stringify(s));
        const keep = B503.transformLife274; B503.transformLife274 = () => null; try { transformLife274(F, {}); } catch (e) { out.err = String(e); } finally { B503.transformLife274 = keep; }
        out.del = !('traits503' in F);
        return out;
      });
      check(Array.isArray(r.ids) && r.ids.includes('trait-02') && r.num === 1, '4. «только подписи»: черта меняется, чисел нет', r);
      check(r.del, '4. продолжение 274 снимает s.traits503', r);
      await ctx.close();
    }
    if (want(5)) {
      const snap = async (base, on) => {
        const { pg, ctx, errors } = await page(browser, { seed: 5035, on, base, age: '18' });
        const out = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return SNAP(); });
        await ctx.close(); return { out, errors };
      };
      const a = await snap(false, false), b = await snap(true, false);
      check(typeof a.out === 'string' && a.out === b.out, '5. без флага — s побайтово как без файлов 503', a.out && b.out && a.out.length + ' / ' + b.out.length);
      const { pg, ctx, errors } = await page(browser, { seed: 5036, on: true });
      const c = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); return { bad: __bad(), z: !!s.traits503 }; });
      check(c.z && c.bad && !c.bad.length, '5. с флагом 36 мес. — без NaN', c);
      check(!errors.length && !a.errors.length && !b.errors.length, '5. без ошибок', [errors, a.errors, b.errors]);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
