// Проверки сборки 275.64 «Скорость нажатий» (fixes27564.js, точечная правка «275.64» в modal38.js).
//   node tools/verify27564_speed.js        — с файлом
//   BASE=1 node tools/verify27564_speed.js — index.html без fixes27564.js: проверки файла падают, замер — эталон
//   THR=4 — замедление CPU как у телефона (CDP), по умолчанию 1.
// Пороги времени — не абсолютные: клик со сведёнными отрисовками сравнивается с тем же кликом на той же странице, где
// сведение выключено (click27564.off), попеременно, по медиане. Равенство — та же жизнь, те же случайные числа и часы:
// харнесс отвечает на окна и жмёт кнопки с выключенным и включённым сведением, состояние и экран должны совпасть.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', THR = +(process.env.THR || 1);
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27564\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('     ' + t);

async function page(browser, { seed = 27564, country = 'de', age = '18', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 400, height: 850 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */
  await ctx.addInitScript(() => { window.__now = 1764000000000; Date.now = () => window.__now++; });
  await ctx.addInitScript(ctl => { window.__ctl = ctl; }, process.env.CTL === '1');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
  }, [seed, country, age, gender]);
  await pg.evaluate(fs.readFileSync(path.join(ROOT, 'tools/harness.js'), 'utf8').replace(/console\.log\(/g, '(()=>{})('));
  return { ctx, pg, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE=1: без fixes27564.js' : 'с fixes27564.js') + (THR > 1 ? ' · CPU ×' + THR : ''));
  const has = !BASE;

  // 0. Подключение и офлайн.
  {
    const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const at = f => order.indexOf(f);
    check(!BASE ? at('fixes27564.js') > at('fixes27563.js') && at('fixes27564.js') < at('bootstrap61.js') : true, '0. fixes27564.js — после fixes27563.js, перед bootstrap61.js (обёртки render из файлов после него отложенная отрисовка видит: она идёт через глобальный render)');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes27564.js') && /life-offline-(30[2-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файл в списке, кэш поднят');
    check(/modal38\.js\?v=275\.64/.test(INDEX_RAW), '0. modal38.js?v=275.64');
  }

  const { pg, errors } = await page(browser);
  // Прожить до 30: харнесс жмёт кнопки экрана и отвечает на окна — клики идут через choose.
  await pg.evaluate(() => { let n = 0; while (s.age < 30 && !s.dead && n++ < 6000) __H.run(1, .3); __H.texts = []; __H.actions = []; });

  // 1. Посылка сведения: отрисовки клика после первой (после варианта) не тратят случайных чисел и не меняют
  //    состояние. Харнесс живёт со сведением, выключенным на время клика: такие отрисовки идут как раньше, и каждую
  //    проверяем — JSON состояния до и после и счётчик Math.random. Затем со сведением: после клика экран — тот же,
  //    что даёт новая отрисовка того же состояния (последний кадр не отстаёт).
  async function premise(pg, label, act, steps1, steps2) {
    const res = await pg.evaluate(([has, act, steps1, steps2]) => {
      const strip = j => j.replace(/"savedAt":"[^"]*",?/g, '');
      const out = { clicks: 0, later: 0, rnd: 0, changed: [], stale: [], onClicks: 0, first: 0, memo: 0, memoBad: [], win303: 0, click303: 0, types303: {} };
      // 303: окна сцен жизни у родителей (openWin303) и клики по ним.
      const ow = typeof openWin303 === 'function' ? openWin303 : null; let in303 = false;
      if (ow) openWin303 = function (q, ...a) { out.win303++; out.types303[q?.type] = (out.types303[q?.type] || 0) + 1; in303 = true; return ow.call(this, q, ...a); };
      const R = Math.random; let draws = 0; Math.random = function () { draws++; return R.apply(this, arguments); };
      let depth = 0, post = false, passed = false;
      const ch = choose, rd = render;
      choose = function (i, ...rest) {
        if (depth) return ch.call(this, i, ...rest);
        const list = modalFns, fn = list[i]; let w = null;
        if (typeof fn === 'function') { w = function (...a) { try { return fn.apply(this, a); } finally { post = true; } }; list[i] = w; }
        depth = 1; post = false; passed = false; out.clicks++; if (in303 && $('#modal').open) out.click303++; in303 = false;
        try { return ch.call(this, i, ...rest); } finally { if (w && list[i] === w) list[i] = fn; depth = 0; post = false; }
      };
      render = function (...a) {
        if (!(depth && post && s)) return rd.apply(this, a);
        if (!passed) { passed = true; out.first++; return rd.apply(this, a); }
        out.later++;
        const before = strip(JSON.stringify(s)), d0 = draws;
        const r = rd.apply(this, a);
        out.rnd += draws - d0;
        const after = strip(JSON.stringify(s));
        if (before !== after && out.changed.length < 3) { let i = 0; while (before[i] === after[i]) i++; out.changed.push('…' + before.slice(Math.max(0, i - 100), i + 60) + ' → …' + after.slice(Math.max(0, i - 100), i + 60)); }
        return r;
      };
      if (has) click27564.off = true;
      let n = 0; while (n++ < steps1 && !s.dead) __H.run(1, act);
      if (has) click27564.off = false;
      render = rd; choose = ch;
      // Со сведением: экран после клика = новая отрисовка.
      let top = 0;
      choose = function (...a) {
        top++;
        try { return ch.apply(this, a); }
        finally {
          if (--top === 0 && s) {
            out.onClicks++;
            const h1 = document.getElementById('app').innerHTML; rd(); const h2 = document.getElementById('app').innerHTML;
            if (h1 !== h2 && out.stale.length < 3) { let i = 0; while (h1[i] === h2[i]) i++; out.stale.push('…' + h1.slice(Math.max(0, i - 80), i + 60) + ' ≠ …' + h2.slice(Math.max(0, i - 80), i + 60)); }
            // Пропуск повторных ensurePortraits33 внутри отрисовки: та же отрисовка без пропуска даёт тот же экран и то же состояние.
            if (has) {
              const j2 = strip(JSON.stringify(s)); memo27564.off = true; rd(); memo27564.off = false;
              const h3 = document.getElementById('app').innerHTML, j3 = strip(JSON.stringify(s));
              out.memo++;
              if ((h3 !== h2 || j3 !== j2) && out.memoBad.length < 3) out.memoBad.push(h3 !== h2 ? 'экран' : 'состояние');
            }
          }
        }
      };
      n = 0; while (n++ < steps2 && !s.dead) __H.run(1, act);
      choose = ch; Math.random = R; if (ow) openWin303 = ow;
      out.age = s.age; out.mode = s.housing?.mode;
      return out;
    }, [has, act, steps1, steps2]);
    note(`${label}: кликов ${res.clicks} (с проверкой экрана ${res.onClicks}), отрисовок после варианта: первых ${res.first}, следующих ${res.later}, возраст ${res.age}, жильё ${res.mode}; окон 303 ${res.win303} (кликов ${res.click303}) ${JSON.stringify(res.types303)}`);
    check(res.clicks >= 30 && res.later >= 30, `1. харнесс прошёл клики по окнам · ${label}`, res);
    check(res.rnd === 0, `1. отрисовки клика после первой не тратят случайных чисел · ${label}`, res);
    check(!res.changed.length, `1. и не меняют состояние · ${label}`, res.changed);
    check(res.onClicks >= 10 && !res.stale.length, `1. со сведением экран после клика — то же, что новая отрисовка · ${label}`, res.stale);
    check(has && res.memo >= 10 && !res.memoBad.length, `1. отрисовка с пропуском повторных ensurePortraits33 — тот же экран и то же состояние, что без него · ${label}`, res.memoBad);
    return res;
  }
  const r1 = await premise(pg, 'герой до 30', .6, 260, 120);
  // Герой 18–28 у родителей (Италия, мало действий — чаще живёт дома): приходят окна 303 «Жизнь у родителей».
  {
    const p2 = await page(browser, { seed: 30364, country: 'it', age: '18', gender: 'm' });
    await p2.pg.evaluate(() => { let n = 0; while (s.age < 24 && !s.dead && n++ < 3000) __H.run(1, .05); __H.texts = []; __H.actions = []; });
    const r2 = await premise(p2.pg, 'у родителей 24+', .08, 160, 220) /* 562: за 90 шагов харнесс иногда делал меньше 10 кликов с проверкой экрана */;
    check(!has || r2.click303 >= 1, '1. окна 303 пришли и на них ответили кликом (с проверкой сведения)', { win: r2.win303, click: r2.click303, mode: r2.mode, age: r2.age });
    check(!p2.errors.length, '1. у родителей: ошибок на странице нет', p2.errors.slice(0, 5));
    await p2.ctx.close();
  }

  // 1б. Обёртка render, подключённая после fixes27564.js, срабатывает и на сведённой отрисовке (последний кадр — через неё);
  //     ошибка отложенной отрисовки перед окном очереди не мешает resolvePending.
  {
    const r = await pg.evaluate(has => {
      if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
      const rd = render; let calls = 0, mark = 0;
      render = function (...a) { calls++; const out = rd.apply(this, a); const app = document.getElementById('app'); if (app) app.dataset.late27564 = String(++mark); return out; };
      show('Замер', 'Окно.', [{ label: 'Вариант', fn: () => {} }]); choose(0);
      const out = { calls, last: +document.getElementById('app').dataset.late27564, mark };
      render = rd;
      if (has) {
        // Отложенная отрисовка бросает — resolvePending всё равно доходит до прежнего.
        const rp = B27564.resolvePending; let reached = 0;
        B27564.resolvePending = function (...a) { reached++; s.pending = []; return undefined; };
        const oe = window.onerror; window.onerror = () => true;
        render = function (...a) { if (click27564.flushing) throw new Error('проба 275.64'); return rd.apply(this, a); };
        try { show('Замер', 'Окно.', [{ label: 'Вариант', fn: () => { s.pending = [{ type: 'probe27564' }]; } }]); choose(0); }
        catch (e) { out.err = String(e.message); }
        render = rd; B27564.resolvePending = rp; out.reached = reached;
        setTimeout(() => { window.onerror = oe; }, 100);
        if ($('#modal').open) closeModal(); s.pending = [];
      }
      return out;
    }, has);
    await new Promise(r => setTimeout(r, 200));
    note(`поздняя обёртка render: вызовов ${r.calls}, последний кадр — её отметка ${r.last} из ${r.mark}; ошибка отложенной отрисовки — resolvePending дошёл ${r.reached ?? '—'} раз`);
    check(r.calls >= 2 && r.last === r.mark, '1б. поздняя обёртка render срабатывает и на сведённой (последней) отрисовке', r);
    check(has && r.reached >= 1 && !r.err, '1б. ошибка отложенной отрисовки не мешает resolvePending', r);
  }

  // 2. Клик: настоящих отрисовок (capturePanels — одна на отрисовку) 2 вместо 4; время — против той же страницы без сведения.
  {
    const cdp = await pg.context().newCDPSession(pg);
    if (THR > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: THR });
    const r = await pg.evaluate(has => {
      if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
      const t = f => { const a = performance.now(); f(); return performance.now() - a; };
      const med = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
      const click = () => { show('Замер', 'Окно для замера.', [{ label: 'Вариант', fn: () => {} }]); choose(0); };
      const renders = off => { if (has) click27564.off = off; let n = 0; const cp = capturePanels; capturePanels = function (...a) { n++; return cp.apply(this, a); }; click(); capturePanels = cp; if (has) click27564.off = false; return n; };
      const out = { rendersOn: renders(false), rendersOff: renders(true), on: [], off: [] };
      for (let i = 0; i < 3; i++) click();
      for (let i = 0; i < 15; i++) for (const off of [false, true]) { if (has) click27564.off = off; (off ? out.off : out.on).push(t(click)); if (has) click27564.off = false; }
      out.on = med(out.on); out.off = med(out.off);
      // Месяц — не дороже: та же пара, попеременно.
      const month = () => { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); };
      out.month = med([...Array(7)].map(() => t(month)));
      out.render = med([...Array(7)].map(() => t(() => render())));
      out.bytes = JSON.stringify(s).length;
      // ensurePortraits33 за отрисовку: один полный проход (было — по разу на каждую карточку человека).
      { let n = 0; const e = ensurePortraits33; const a0 = assignPortrait33; assignPortrait33 = function (...x) { n++; return a0.apply(this, x); };
        render(); out.assignOn = n; n = 0; if (has) memo27564.off = true; render(); if (has) memo27564.off = false; out.assignOff = n; assignPortrait33 = a0; }
      // modal38: подпись кадра — по запросу, та же.
      show('Замер', 'Окно.', [{ label: 'Вариант', fn: () => {} }]);
      const f = modalFrame38(); out.noSig = !('signature' in f);
      closeModal();
      return out;
    }, has);
    note(`клик: ${r.on.toFixed(1)} мс со сведением, ${r.off.toFixed(1)} без него; отрисовок ${r.rendersOn} / ${r.rendersOff}; assignPortrait33 ${r.assignOn} / ${r.assignOff}; render ${r.render.toFixed(1)}, месяц ${r.month.toFixed(1)}; состояние ${r.bytes} байт`);
    check(has ? r.rendersOn === 2 && r.rendersOff === 4 : r.rendersOff === 2, '2. отрисовок на клик: 2 (было 4)', r);
    check(has && r.on <= r.off * 0.8, '2. клик не меньше чем на 20% быстрее, чем без сведения на той же странице', r);
    check(has && r.assignOn * 3 < r.assignOff, '2. ensurePortraits33: назначений портрета за отрисовку меньше в разы', { on: r.assignOn, off: r.assignOff });
    check(r.noSig, '2. modal38: у кадра «назад» нет поля signature (JSON.stringify(s) на каждый клик)', r);
  }

  // 3. Клик настоящей кнопкой: время до следующего кадра — для отчёта.
  {
    const r = await pg.evaluate(async has => {
      const one = async off => {
        if (has) click27564.off = off;
        show('Замер', 'Окно для замера.', [{ label: 'Вариант', fn: () => {} }]);
        const b = document.querySelector('#modal .options button');
        const a = performance.now(); b.click(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
        if (has) click27564.off = false;
        return performance.now() - a;
      };
      const on = [], off = [];
      for (let i = 0; i < 9; i++) { on.push(await one(false)); off.push(await one(true)); }
      const med = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
      return { on: med(on), off: med(off) };
    }, has);
    note(`кнопкой до кадра: ${r.on.toFixed(1)} мс со сведением, ${r.off.toFixed(1)} без него`);
    // Только для отчёта: «до кадра» включает отрисовку браузера и сильно шумит на нагруженной машине.
  }

  // 4. Прокрутка панелей после клика — та же, что была (со сведением и без), на широком экране и на телефоне.
  //    Панелям даётся длина (хвост 3000 px через CSS — переживает отрисовку); на телефоне видна одна панель —
  //    s.ui05.panel, поэтому каждую показываем по очереди. На каждом экране нужна хотя бы одна прокручиваемая панель.
  await pg.addStyleTag({ content: '[data-panel]::after{content:"";display:block;height:3000px}' });
  for (const vp of [{ width: 1280, height: 700 }, { width: 400, height: 850 }]) {
    await pg.setViewportSize(vp);
    const r = await pg.evaluate(has => {
      if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
      const out = [], was = s.ui05.panel;
      for (const key of ['left', 'center', 'right']) {
        s.ui05.panel = key; render();
        for (const off of [true, false]) {
          const el = document.querySelector('[data-panel="' + key + '"]');
          if (!el) continue;
          el.scrollTop = 0; el.scrollTop = 240;
          const want = el.scrollTop;
          if (want < 50) continue;
          if (has) click27564.off = off;
          show('Замер', 'Окно.', [{ label: 'Вариант', fn: () => {} }]); choose(0);
          if (has) click27564.off = false;
          const now = document.querySelector('[data-panel="' + key + '"]');
          out.push({ key, off, want, got: now.scrollTop, fresh: now !== el });
        }
      }
      s.ui05.panel = was; render();
      return out;
    }, has);
    note(vp.width + ': ' + r.map(x => `${x.key}${x.off ? '/без' : ''} ${x.want}→${x.got}`).join(', '));
    check(r.length >= 2 && r.every(x => Math.abs(x.got - x.want) <= 2 && x.fresh), `4. ${vp.width} px: прокрутка панели после клика сохранилась (хотя бы одна прокручиваемая панель)`, r);
  }

  check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
