// Проверки сборки 275.98 «Год не крутится по кругу» (fixes27598.js).
//   node tools/verify27598_year.js          — с индексом цен 294
//   INF=off node tools/verify27598_year.js  — без индекса
//   BASE=1 — index.html без fixes27598.js: проверки нового поведения падают.
// Разделы: 0 — подключение; 1 — обычный год (возраст, год, «Итоги прожитого года»); 2 — исключение после s.age++:
// возраст растёт ровно на 1, yearDue снят, время стоит, 20 пульсов — ничего; 3 — день рождения, ждущий окна,
// проживается после ответа; 4 — повтор в тот же месяц при висящем yearDue — отказ; 4б — исключение в обёртке
// rollYear до базы (без s.age++): возраст прежний, yearDue снят, за 20 пульсов ничего; «До следующего важного» и
// списки, которые сами возвращают ход, сняты.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27598\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALLFLAGS = ['__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On', '__adm345On', '__circ347On', '__vol348On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));

async function page(browser, { country = 'es', seed = 2798, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, flags]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = 1; }, [process.env.INF || '', ALLFLAGS]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    window.__pulse0 = pulse;
    __detBirth(seed); start(); __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => { __close(); s.clock.running = false; advanceMonth(); __close(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __close(); } };
    // До месяца перед днём рождения (следующий advanceMonth — день рождения).
    window.__toEve = () => { let g = 0; while (s.clock.month !== ((s.birthMonth ?? 0) + 11) % 12 && g++ < 14) __month(); };
    // Пульс часов, как у страницы: ход идёт, окна нет; ошибки пульса глотаем (как необработанные у rAF).
    window.__pulses = n => { let thrown = 0, t = 1e6; for (let i = 0; i < n; i++) { t += 300; try { __pulse0(t); } catch (e) { thrown++; } } return thrown; };
    // Месяц, в котором ход сам кладёт окно в очередь (как у недельных событий): день рождения тогда ждёт — yearDue.
    window.__monthQ = () => { const AM = autonomousMonth; autonomousMonth = function (...a) { const r = AM.apply(this, a); s.pending.push({ type: 'teen', name: 'Тест' }); return r; }; try { advanceMonth(); } finally { autonomousMonth = AM; } };
    window.__years = () => s.log.filter(e => e.title === 'Итоги прожитого года').length;
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27598.js' : 'код: fixes27598.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = ORD.scripts(INDEX0);
      const a = order.indexOf('fixes27597.js'), j = order.indexOf('fixes27598.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(a >= 0 && j === a + 1 && q > j && k > q && ORD.tail(order, j, order.indexOf('bootstrap61.js')), '0. fixes27598.js — после fixes27597.js, перед fixes27590*.js и forks306.js', order.slice(a, q + 1));
      const off = JSON.parse(D('offline-assets.json'));
      check(off.includes('fixes27598.js') && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(D('offline-assets.json')), '0. offline-assets.json: fixes27598.js, по алфавиту, одна строка');
      check(/life-offline-317\.(11[1-9]|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. кэш offline-worker.js — 317.111 или новее' /* 350: ≥ */);
      check(/year27598/.test(D('tools/harness.js')), '0. tools/harness.js считает __year27598 ошибкой');
    }
    const { pg, ctx, errors } = await page(browser);
    // ---------- 1. Обычный год ----------
    {
      const r = await ev(pg, () => {
        __toEve(); const a0 = s.age, y0 = s.year, n0 = __years(), t0 = s.clock.ticks;
        __month();
        return { a0, a1: s.age, y0, y1: s.year, n0, n1: __years(), due: s.clock.yearDue, t: s.clock.ticks - t0, y98: s.clock.y27598 || null, W: window.__year27598 || null };
      });
      check(!r.error && r.a1 === r.a0 + 1 && r.n1 === r.n0 + 1 && !r.due && !r.W, '1. обычный день рождения: возраст +1, «Итоги прожитого года», ошибок года нет', r);
      check(BASE || (r.y98 && r.y98.age === r.a1), '1. отметка дня рождения s.clock.y27598 — тик и возраст', r);
    }
    // ---------- 2. Исключение после s.age++ ----------
    {
      const r = await ev(pg, () => {
        __toEve();
        // день рождения ждёт окна: пульс сначала разберёт очередь, потом — rollYear
        const kid = person('Знакомый', 30); kid.alive = true; s.people.push(kid);
        __monthQ(); // окно легло в очередь в ходе месяца, а день рождения в этом месяце: yearDue
        const due0 = s.clock.yearDue; __close();
        const R = randomEvent; let calls = 0;
        randomEvent = function () { calls++; throw new Error('test 275.98: годовой пересчёт сломался'); };
        const a0 = s.age, y0 = s.year, deaths0 = s.log.length, n0 = __years();
        s.clock.running = true;
        const thrown1 = __pulses(1);
        const a1 = s.age, due1 = s.clock.yearDue, run1 = s.clock.running;
        s.clock.running = true; // даже если ход снова пустить — год второй раз не пересчитывается без нового месяца
        const thrown2 = __pulses(20);
        randomEvent = R;
        return { due0, a0, a1, a2: s.age, y0, y2: s.year, due1, run1, thrown1, thrown2, calls, n0, n2: __years(), W: window.__year27598 ? { n: window.__year27598.n, e: window.__year27598.err.length } : null };
      });
      check(!r.error && r.due0 === true, '2. день рождения при непустой очереди ждёт (yearDue)', r);
      check(r.a1 === r.a0 + 1 && r.a2 === r.a0 + 1, '2. исключение после s.age++: возраст вырос ровно на 1 и за 20 пульсов больше не растёт', r);
      check(r.due1 === false && r.run1 === false, '2. yearDue снят, время остановлено', r);
      check(r.calls === 1 && r.y2 === r.y0, '2. годовой пересчёт прошёл один раз, календарный год прежний', r);
      check(r.W && r.W.n >= 1 && r.W.e >= 1, '2. счётчик window.__year27598 под webdriver', r);
      check(r.n2 === r.n0, '2. «Итоги прожитого года» за сломанный год не пишутся', r);
      // дальше жизнь идёт обычным образом
      const r2 = await ev(pg, () => { window.__year27598 = null; const a0 = s.age; for (let i = 0; i < 12; i++) __month(); return { a0, a1: s.age, W: window.__year27598 }; });
      check(!r2.error && r2.a1 === r2.a0 + 1 && !r2.W, '2. следующий год — обычный', r2);
    }
    // ---------- 3. День рождения ждёт окна и проживается после ответа ----------
    {
      const r = await ev(pg, () => {
        __toEve();
        __monthQ();
        const due0 = s.clock.yearDue, a0 = s.age, n0 = __years();
        s.clock.running = true; __pulses(1); // пульс открывает окно очереди
        const open = $('#modal').open;
        const btn = [...document.querySelectorAll('#modal button')].find(b => !b.disabled && !b.classList.contains('close'));
        if (btn) btn.click(); __close();
        s.clock.running = true; __pulses(3);
        return { due0, open, a0, a1: s.age, n0, n1: __years(), due1: s.clock.yearDue, W: window.__year27598 || null };
      });
      check(!r.error && r.due0 && r.a1 === r.a0 + 1 && r.n1 === r.n0 + 1 && !r.due1 && !r.W, '3. день рождения, ждавший окна, прожит после ответа: возраст +1, «Итоги прожитого года»', r);
    }
    // ---------- 4. Повтор в тот же месяц при висящем yearDue ----------
    {
      const r = await ev(pg, () => {
        __toEve(); __month();
        const a0 = s.age, n0 = __years(), t0 = s.clock.ticks;
        s.clock.yearDue = true; // как будто его не сняли
        let th = 0; try { transact('year', rollYear); } catch (e) { th++; }
        return { a0, a1: s.age, n0, n1: __years(), due: s.clock.yearDue, run: s.clock.running, t: s.clock.ticks - t0, th, W: window.__year27598 ? window.__year27598.n : 0 };
      });
      check(!r.error && r.a1 === r.a0 && r.n1 === r.n0 && r.due === false && r.run === false && r.W >= 1, '4. второй пересчёт года в тот же месяц — отказ: возраст прежний, yearDue снят, время стоит', r);
    }
    // ---------- 4б. Исключение в обёртке rollYear до базы ----------
    {
      const r = await ev(pg, () => {
        window.__year27598 = null; __toEve();
        __monthQ(); const due0 = s.clock.yearDue; __close();
        // обёртка «перед базой» бросает: базу (и s.age++) не зовёт — как pension27512/irrPending282 без try
        const P = pension27512; let calls = 0;
        pension27512 = function () { calls++; throw new Error('test 275.98: обёртка до базы'); };
        const a0 = s.age, n0 = __years();
        s.clock.stop27563 = [{ kind: 'x', id: 'y' }]; s.clock.gone27567 = 1; try { skip277 = { evt: 'x', from: 0 }; } catch (e) {}
        s.clock.running = true; const th = __pulses(1);
        const due1 = s.clock.yearDue, run1 = s.clock.running, st = 'stop27563' in s.clock || 'gone27567' in s.clock; let sk = null; try { sk = skip277; } catch (e) {}
        pension27512 = P; const RY = rollYear; let th2 = 0; rollYear = function (...a) { th2++; return RY.apply(this, a); };
        s.clock.running = true; __pulses(20); rollYear = RY;
        return { due0, a0, a1: s.age, n0, n1: __years(), due1, run1, st, sk, th, th2, calls, W: window.__year27598 ? window.__year27598.n : 0 };
      });
      check(!r.error && r.due0 && r.th === 1 && r.calls >= 1, '4б. обёртка rollYear до базы бросила (проверка задела)', r);
      check(r.a1 === r.a0 && r.n1 === r.n0 && r.th2 === 0, '4б. возраст прежний, итогов нет, за 20 пульсов rollYear больше не зовётся', r);
      check(r.due1 === false && r.run1 === false && !r.st && r.sk === null && r.W >= 1, '4б. yearDue снят, время стоит, stop27563/gone27567 и skip277 сняты, счётчик', r);
      // ход дальше — обычный год
      const r2 = await ev(pg, () => { window.__year27598 = null; const a0 = s.age; for (let i = 0; i < 13; i++) __month(); return { a0, a1: s.age, W: window.__year27598 }; });
      check(!r2.error && r2.a1 >= r2.a0 + 1 && !r2.W, '4б. дальше годы идут обычным образом', r2);
    }
    check(!errors.filter(x => !/Failed to load resource|275\.98|test 275\.98/.test(x)).length, '2–4. без других ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'исключение теста', String(e.stack || e)); }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
