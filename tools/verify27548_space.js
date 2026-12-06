// Проверки сборки 275.48 «Пробел — пауза» (fixes27548.js).
//   node tools/verify27548_space.js   — без сервера, игра раздаётся с диска; время настоящее (Date.now не подменяется)
//   BASE=1 — index.html без fixes27548.js: проверки того, что делает файл, падают (пробел ничего не делает,
//   клик, потерянный перерисовкой между нажатием и отпусканием, не срабатывает).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27548\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function page(browser, { viewport = { width: 1280, height: 800 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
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
  await pg.evaluate(() => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'de'); set('startAge', '34'); set('gender', 'f'); set('name', '');
    Math.random = seeded269(27548);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; render();
    window.__prevented = [];
    document.addEventListener('keydown', e => { setTimeout(() => window.__prevented.push([e.code, e.defaultPrevented]), 0); });
  });
  return { pg, ctx, errors };
}
const run = (pg, fn, arg) => pg.evaluate(fn, arg);
const state = pg => run(pg, () => ({ running: !!s.clock.running, ticks: s.clock.ticks, modal: !!$('#modal').open }));

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27548.js');
      check(i >= 0 && order.slice(i + 1, order.indexOf('bootstrap61.js')).every(f => /^(fixes27573(-data)?|fixes2738(-data)?|fixes2739(-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|mortality2581(-data)?|fixes2943(-data)?|fixes27574(-data)?|fixes275[56]\d|inflation294|prof295|pensions2831|goals296|offers297|childhood298|childhood300|jobs299|family301|hours302|fixes27565|parents303|fixes27564|prof305|jobs305|camps307|wallets308|finale309|elder311|reviews313|emigr310|goals314|biz312|injury315|troupe317|romance316|fixes27571|fixes27570|forks306|storage304)(-data)?\.js$/ /* 283.1: и pensions2831*.js; 296, 297, 298, 300 */ /* 295: и prof295*.js */.test(f)) /* 275.52: за ним — только точечные 2755x; 294 — и inflation294*.js */ && order.indexOf('fixes27547.js') < i, '0. fixes27548.js — последним перед bootstrap61.js (за ним только 2755x)', order.slice(-5));
      const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(assets.includes('fixes27548.js') && /'life-offline-(275\.(4[8-9]|[5-9]\d)|2[89]\d[.\da-z]*|3\d\d[.\da-z]*)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: файл в offline-assets.json, кэш поднят');
      check(/fixes27548\.js\?v=275\.(4[89]|5\d)/ /* 275.53: пробел на сенсорном экране */.test(INDEX_RAW), '0. ?v=275.48');
    }

    const { pg, ctx, errors } = await page(browser);
    await pg.evaluate(() => window.scrollTo(0, 0));

    // ---------- 1. Подпись и подсказка ----------
    {
      const r = await run(pg, () => { const b = document.querySelector('.clock-bar .clock-controls button.primary'); return { text: b?.textContent.trim(), title: b?.title || '' }; });
      check(r.text === '▶ Продолжить', '1. подпись кнопки не изменилась (пауза)', r);
      check(/· пробел/.test(r.title), '1. title кнопки: «· пробел»', r);
      await run(pg, () => { s.clock.running = true; render(); });
      const r2 = await run(pg, () => { const b = document.querySelector('.clock-bar .clock-controls button.primary'); return { text: b?.textContent.trim(), title: b?.title || '' }; });
      check(r2.text === '❚❚ Пауза' && /Пауза · пробел/.test(r2.title), '1. на ходу: подпись «❚❚ Пауза», title «Пауза · пробел»', r2);
      await run(pg, () => { s.clock.running = false; render(); });
      const help = await run(pg, () => { helpMenu180(); const t = $('#modal').textContent; closeModal(); return /Пробел — пауза и продолжение/.test(t); });
      check(help, '1. «Помощь»: строка «Пробел — пауза и продолжение»');
    }

    // ---------- 2. Пробел: пауза и продолжение ----------
    {
      await pg.evaluate(() => { document.activeElement?.blur?.(); window.__prevented.length = 0; });
      await pg.keyboard.press('Space');
      let st = await state(pg);
      check(st.running === true, '2. пробел запускает ход', st);
      await pg.keyboard.press('Space');
      st = await state(pg);
      check(st.running === false, '2. второй пробел ставит паузу', st);
      await sleep(30);
      const pv = await run(pg, () => window.__prevented.slice());
      check(pv.length >= 2 && pv.every(x => x[1] === true), '2. keydown пробела погашен (preventDefault)', pv);
    }

    // ---------- 3. Страница не прокручивается ----------
    {
      await run(pg, () => { const d = document.createElement('div'); d.id = '__tall'; d.style.cssText = 'height:6000px'; document.body.appendChild(d); document.activeElement?.blur?.(); window.scrollTo(0, 0); });
      await pg.keyboard.press('Space'); await pg.keyboard.press('Space');
      await sleep(80);
      const y = await run(pg, () => window.scrollY);
      check(y === 0, '3. пробел не прокручивает страницу', y);
      await run(pg, () => document.getElementById('__tall').remove());
    }

    // ---------- 4. Сфокусированная кнопка: одно срабатывание, не двойное ----------
    {
      await run(pg, () => { s.clock.running = false; render(); document.querySelector('.clock-bar .clock-controls button.primary').focus(); });
      await pg.keyboard.press('Space');
      const st = await state(pg);
      check(st.running === true, '4. пробел на сфокусированной кнопке паузы — один раз (не двойное срабатывание)', st);
      await run(pg, () => { s.clock.running = false; render(); });
    }

    // ---------- 5. Где пробел не работает ----------
    {
      await sleep(60);
      await run(pg, () => { s.clock.running = false; const i = document.createElement('input'); i.id = '__in'; document.body.appendChild(i); i.focus(); window.__prevented.length = 0; });
      await pg.keyboard.press('Space');
      let st = await state(pg);
      check(st.running === false, '5. в поле ввода пробел ход не трогает', st);
      await sleep(30);
      const pv = await run(pg, () => window.__prevented.slice());
      check(pv.length === 1 && pv[0][1] === false, '5. в поле ввода пробел остаётся пробелом (не погашен)', pv);
      await run(pg, () => { document.getElementById('__in').remove(); const t = document.createElement('textarea'); t.id = '__ta'; document.body.appendChild(t); t.focus(); });
      await pg.keyboard.press('Space');
      st = await state(pg); check(st.running === false, '5. в textarea — нет', st);
      await run(pg, () => { document.getElementById('__ta').remove(); const d = document.createElement('div'); d.id = '__ce'; d.contentEditable = 'true'; d.tabIndex = 0; document.body.appendChild(d); d.focus(); });
      await pg.keyboard.press('Space');
      st = await state(pg); check(st.running === false, '5. в contenteditable — нет', st);
      await run(pg, () => { document.getElementById('__ce').remove(); const e = document.createElement('select'); e.id = '__se'; e.innerHTML = '<option>a</option>'; document.body.appendChild(e); e.focus(); });
      await pg.keyboard.press('Space');
      st = await state(pg); check(st.running === false, '5. в select — нет', st);
      await run(pg, () => { document.getElementById('__se').remove(); document.activeElement?.blur?.(); });

      // открытое окно
      await run(pg, () => { show('Проверка', 'Окно для проверки пробела.', [{ label: 'Закрыть', fn: () => {} }]); });
      await pg.evaluate(() => document.activeElement?.blur?.());
      await pg.keyboard.press('Space');
      st = await state(pg);
      check(st.modal && st.running === false, '5. при открытом окне — нет', st);
      await run(pg, () => { closeModal(); s.pending = []; s.clock.running = false; });

      // Ctrl+Space, зажатая клавиша
      await pg.keyboard.press('Control+Space');
      st = await state(pg); check(st.running === false, '5. Ctrl+Пробел — нет', st);
      const rep = await run(pg, () => { document.activeElement?.blur?.(); const e = new KeyboardEvent('keydown', { code: 'Space', key: ' ', repeat: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return { running: !!s.clock.running, prevented: e.defaultPrevented }; });
      check(rep.running === false && rep.prevented === false, '5. зажатая клавиша (repeat) — нет', rep);

      // смерть и экран без игры
      const dead = await run(pg, () => { const was = s.dead; s.dead = true; const e = new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true }); document.body.dispatchEvent(e); const r = { running: !!s.clock.running, prevented: e.defaultPrevented }; s.dead = was; return r; });
      check(dead.running === false && dead.prevented === false, '5. после смерти — нет', dead);
      const nogame = await run(pg, () => { const keep = s; s = null; const e = new KeyboardEvent('keydown', { code: 'Space', key: ' ', bubbles: true, cancelable: true }); let err = null; try { document.body.dispatchEvent(e); } catch (x) { err = String(x); } s = keep; return { prevented: e.defaultPrevented, err }; });
      check(nogame.prevented === false && !nogame.err, '5. без игры (s отсутствует) — нет, без ошибок', nogame);
      const ev = await run(pg, () => { document.activeElement?.blur?.(); const e = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }); document.body.dispatchEvent(e); const r = { running: !!s.clock.running, prevented: e.defaultPrevented }; s.clock.running = false; return r; });
      check(ev.running === true && ev.prevented === true, '5. key===" " без code тоже работает', ev);
    }

    // ---------- 6. Клик мышью и перерисовка между нажатием и отпусканием ----------
    {
      await run(pg, () => { s.clock.running = false; render(); });
      const box = await pg.locator('.clock-bar .clock-controls button.primary').boundingBox();
      await pg.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      let st = await state(pg);
      check(st.running === true, '6. обычный клик по кнопке — ход пошёл ровно один раз', st);
      await run(pg, () => { s.clock.running = false; render(); });
      // нажатие → перерисовка (как месяц на ×4) → отпускание
      const b2 = await pg.locator('.clock-bar .clock-controls button.primary').boundingBox();
      await pg.mouse.move(b2.x + b2.width / 2, b2.y + b2.height / 2);
      await pg.mouse.down();
      await run(pg, () => render());
      await pg.mouse.up();
      await sleep(50);
      st = await state(pg);
      check(st.running === true, '6. кнопка срабатывает, даже если экран перерисовали между нажатием и отпусканием', st);
      await run(pg, () => { s.clock.running = false; render(); });
      // и клик по скорости сразу после — не гасится
      await sleep(1100);
      const sb = await pg.locator('.clock-bar .clock-controls button', { hasText: '2×' }).boundingBox();
      await pg.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2);
      const sp = await run(pg, () => s.clock.speed);
      check(sp === 2, '6. клик по кнопке скорости (не по паузе) не гасится', sp);
      await run(pg, () => setSpeed(1));
    }

    // ---------- 7. На ×4 после пробела месяц больше не наступает ----------
    {
      await run(pg, () => { s.pending = []; if ($('#modal').open) closeModal(); setSpeed(4); s.clock.running = false; render(); document.activeElement?.blur?.(); });
      await pg.keyboard.press('Space');
      let st = await state(pg);
      check(st.running === true, '7. пробел запускает ход на ×4', st);
      // ждём первый месяц (на ×4 — около 1,25 с)
      const t0 = Date.now(); let t1 = st.ticks;
      while ((await state(pg)).ticks === t1 && Date.now() - t0 < 6000) await sleep(40);
      st = await state(pg);
      check(st.ticks > t1 || st.modal, '7. на ×4 месяцы идут', { t1, st, ms: Date.now() - t0 });
      if (st.modal) { await run(pg, () => { closeModal(); s.pending = []; }); }
      await run(pg, () => { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = true; });
      await sleep(50);
      await pg.keyboard.press('Space');
      st = await state(pg);
      const ticks = st.ticks;
      await sleep(3200);
      const after = await state(pg);
      check(st.running === false && after.ticks === ticks, '7. после пробела на ×4 месяц больше не наступает (3,2 с)', { st, after });
      await run(pg, () => setSpeed(1));
    }

    check(errors.length === 0, 'без ошибок страницы', errors.slice(0, 3));

    // ---------- 8. Замер: сколько занимает месяц на ×4 и как далеко кнопка от нажатия до паузы ----------
    if (process.env.MEASURE === '1') {
      const m = await run(pg, () => {
        for (let i = 0; i < 360 && !s.dead; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; try { advanceMonth(); } catch (e) {} }
        const times = [];
        for (let i = 0; i < 6; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; const t = performance.now(); try { advanceMonth(); } catch (e) {} times.push(Math.round(performance.now() - t)); }
        const r = []; for (let i = 0; i < 6; i++) { const t = performance.now(); render(); r.push(Math.round(performance.now() - t)); }
        return { advanceMs: times, renderMs: r };
      });
      console.log('замер после 30 лет игры (ms), возраст ' + await run(pg, () => s.age) + ':', JSON.stringify(m));
    }
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
