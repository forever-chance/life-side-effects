// Проверки сборки 275.32 «Важные изменения — пунктом» (fixes27532.js; «Важное» из changes68.js, тексты 275.18).
// Без сервера:  node tools/verify27532_changes.js   (BASE=1 — без fixes27532.js: игра встаёт на паузу, пункта нет — проверки падают).
// • Переезд → пункт «Ожидают ответа» «Важные изменения · …», не пауза и не окно; время идёт (render и advanceMonth на нём не встают).
// • Клик по пункту открывает то же окно «Важные изменения» с тем же текстом, что кнопка у часов; после него пункт уходит.
// • Два изменения подряд — один пункт («2 перемены»); то же изменение в следующем месяце не повторяется (baseline не застревает).
// • Срок: пункт уходит через 3 месяца после последнего изменения; «×» — «Убрать из списка», следующее изменение — новый пункт.
// • Шлюз 277b: класс noticeClass277.changes68 = 'ordinary', не прячется, не останавливает время; шлюз видит пункт.
// • Старое сохранение: непрочитанные записи последних месяцев (игра стояла на паузе) переходят в пункт, давние — нет; без ошибок.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);

async function page(browser, { country = 'ca', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27532\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.stack || e.message).slice(0, 500)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    s.age = 30; s.birthYear = s.year - 30;
    window.__home = (o) => { const h = s.housing; h.active = true; delete h.listing41; delete h.display59; h.occupant = null; h.propertyId = null; h.room40 = false; Object.assign(h, o); if (h.listing41) h.listing41 = Object.assign({ country: s.country, city: h.city, area: h.area }, h.listing41); };
    window.__flat = (id, area, extra) => ({ mode: 'rent', city: s.housing.city, area, listing41: Object.assign({ id, kind: 'flat' }, extra || {}) });
    window.__reset = () => { s.changes68 = { baseline: null, items: [], serial: 0 }; observeChanges68(); };
    window.__item = () => (decisionItems24() || []).find(i => i.ref.kind === 'changes68') || null;
    window.__items = () => (decisionItems24() || []).filter(i => i.ref.kind === 'changes68');
    // Окно: что показал бы show (заголовок, текст, подписи и подсказки вариантов), без открытия.
    window.__capture = fn => { const sh = window.show; let got = null; window.show = (t, x, o) => { got = { t, x, o: (o || []).map(v => ({ label: v.label, hint: v.hint })) }; }; try { fn(); } finally { window.show = sh; } if ($('#modal').open) closeModal(); return got; };
    const prop = { id: 'prop-1', country: s.country, city: s.housing.city, area: 'suburb', kind: 'flat', price: 1000, rented: false };
    s.properties.push(prop);
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Подключение и таблицы ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const me = order.indexOf('fixes27532.js'), f6 = order.indexOf('fixes2756.js'), t6 = order.indexOf('time276.js'), g = order.indexOf('gate277b.js'), f18 = order.indexOf('fixes27518.js'), c68 = order.indexOf('changes68.js');
    check(me > 0 && me === f6 + 1 && me + 1 === t6 && me > f18 && f18 > c68 && me < g, 'подключение: fixes27532.js — после fixes2756.js, перед time276.js (после fixes27518.js, раньше шлюза gate277b.js)', { me, f6, t6, g });
    check(/fixes27532\.js\?v=275\.32/.test(html) && /director277-data\.js\?v=275\.32/.test(html), 'index.html: fixes27532.js и director277-data.js — ?v=275.32');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(assets.includes('fixes27532.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()) && !/\s/.test(raw.trim().replace(/"[^"]*"/g, '')), 'офлайн: fixes27532.js в offline-assets.json (одна строка, по порядку)');
    check(/life-offline-275\.32'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), "офлайн: кэш 'life-offline-275.32'");
    const src = fs.existsSync(path.join(ROOT, 'fixes27532.js')) ? fs.readFileSync(path.join(ROOT, 'fixes27532.js'), 'utf8').replace(/\/\/[^\n]*/g, '') : '';
    check(!!src && !/s\.pending\s*=|s\.pending\.(push|unshift|splice)|Math\.random|\(\?<[=!]|clock\.running\s*=\s*false/.test(src), 'fixes27532.js: без очереди окон, случайных чисел, lookbehind и паузы');
  }

  const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 7 });
  const R = await pg.evaluate(() => {
    const out = {}, cnt = () => changes68().items.filter(q => q.type === 'home').length;
    // 1. Переезд → пункт, время идёт (путь как в игре: render → observeChanges68).
    __home(__flat('L1', 'suburb')); __reset();
    s.pending = []; s.clock.running = true;
    __home({ mode: 'own', area: 'suburb', propertyId: 'prop-1' });
    render();
    const it = __item(), last = changes68().items.at(-1);
    out.move = { running: s.clock.running, pending: s.pending.length, modal: !!$('#modal').open, item: it && { title: it.title, note: it.note, expires: it.expires ?? null, kind: it.ref.kind }, rec: last && { title: last.title, text: last.text }, n: __items().length };
    out.gateSees = typeof gate277Base === 'object' ? (gate277Base.decisionItems24() || []).some(i => i.ref.kind === 'changes68') : null;
    out.cls = { cls: typeof noticeClass277 === 'object' ? noticeClass277.changes68 : null, hide: typeof hideable277 === 'object' ? hideable277.has('changes68') : null, stop: typeof stopKinds277 === 'object' ? !!stopKinds277.changes68 : null };
    // Список «Ожидают ответа» и полоса — без падения, пункт в них есть
    try { const html = groupedActions(); out.panel = { ok: /Важные изменения/.test(html), label: /Убрать из списка/.test(html) }; } catch (e) { out.panel = { err: String(e) }; }
    try { const d = __capture(() => decisionsMenu24()); out.allMenu = d && d.o.some(o => /^Важные изменения/.test(o.label)) && !d.o.some(o => /Ответить до/.test(o.hint || '')); } catch (e) { out.allMenu = String(e); }
    // 2. Месяц идёт: advanceMonth не встаёт на «Важном», повтора в следующем месяце нет.
    const t0 = s.clock.ticks, homes0 = cnt(); let stops = 0;
    for (let k = 0; k < 2; k++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = true; advanceMonth(); if (!s.clock.running && !s.pending.length && !$('#modal').open) stops++; }
    out.month = { dt: s.clock.ticks - t0, homes: cnt() - homes0, stops, still: !!__item() };
    // 3. Второе изменение, пока пункт висит, — в тот же пункт.
    s.pending = []; if ($('#modal').open) closeModal();
    const id1 = __item()?.ref.id;
    s.clock.running = true; __home(__flat('L2', 'center')); render();
    const two = __item();
    out.two = { n: __items().length, same: two?.ref.id === id1, title: two?.title, note: two?.note, running: s.clock.running };
    // 4. Клик → то же окно, что кнопка у часов.
    const unread = () => changes68().items.filter(q => !q.read).map(q => q.id);
    const u0 = unread();
    const viaItem = __capture(() => openDecision24('changes68', two?.ref.id));
    const after = !!__item(), un = unread().length;
    for (const q of changes68().items) if (u0.includes(q.id)) q.read = false;
    const direct = __capture(() => changesMenu68());
    out.click = { same: !!viaItem && JSON.stringify(direct) === JSON.stringify(viaItem), title: viaItem?.t, labels: viaItem?.o.map(o => o.label), after, unread: un };
    // 5. Срок — 3 месяца после последнего изменения.
    s.clock.running = true; __home(__flat('L3', 'suburb')); render();
    const e0 = __item(), tk = s.clock.ticks;
    s.clock.ticks = tk + 2; const at2 = !!__item(); s.clock.ticks = tk + 3; const at3 = !!__item(); render(); const boxGone = s.changes68.box27532 == null;
    s.clock.ticks = tk;
    out.expire = { had: !!e0, at2, at3, boxGone, stillUnread: changes68().items.filter(q => !q.read).length };
    for (const q of changes68().items) q.read = true;
    // 6. «×» — «Убрать из списка»; следующее изменение — новый пункт.
    s.clock.running = true; __home(__flat('L4', 'center')); render();
    const d0 = __item(); let card = '';
    try { card = quickCard59(d0); } catch (e) { card = 'ERR ' + e; }
    const ok = d0 ? quickDismiss59('changes68', d0.ref.id) : false;
    out.dismiss = { had: !!d0, label: /Убрать из списка/.test(card), ok, after: !!__item(), read: changes68().items.every(q => q.read) };
    s.clock.ticks++; s.clock.running = true; __home(__flat('L5', 'suburb')); render();
    const d1 = __item();
    out.dismiss.next = { has: !!d1, other: d1 && d1.ref.id !== d0?.ref.id, title: d1?.title };
    // 7. Сохранение: туда и обратно через JSON
    const back = JSON.parse(JSON.stringify(s.changes68));
    out.json = !!back.box27532 && back.box27532.ids.length === s.changes68.box27532.ids.length;
    return out;
  });
  note('переезд: ' + JSON.stringify(R.move));
  note('два: ' + JSON.stringify(R.two));
  check(R.move.item && R.move.item.title === 'Важные изменения · ' + R.move.rec?.title && R.move.item.note === R.move.rec?.text && R.move.n === 1, 'переезд → один пункт «Важные изменения · <что произошло>», подсказка — текст записи', R.move);
  check(R.move.running === true && R.move.pending === 0 && !R.move.modal, 'переезд: игра не встала, окна нет, очередь пуста', R.move);
  check(R.move.item && R.move.item.expires == null, 'пункт без «Ответить до» (сортируется после пунктов со сроком)', R.move.item);
  check(R.cls.cls === 'ordinary' && R.cls.hide === false && R.cls.stop === false, 'шлюз 277b: noticeClass277.changes68 = ordinary, не hideable, не stopKinds', R.cls);
  check(R.gateSees === true, 'шлюз 277b видит пункт в своей базе decisionItems24', R.gateSees);
  check(R.panel && R.panel.ok && R.panel.label, 'панель «Ожидают ответа»: пункт есть, «×» — «Убрать из списка»', R.panel);
  check(R.allMenu === true, '«Все ответы и состояния»: пункт есть, без срока ответа', R.allMenu);
  check(R.month.dt === 2 && R.month.stops === 0 && R.month.homes === 0 && R.month.still, 'два месяца идут: «Важное» не останавливает, изменение не повторяется, пункт висит', R.month);
  check(R.two.n === 1 && R.two.same && /^Важные изменения · 2 перемены$/.test(R.two.title || '') && (R.two.note || '').split(' · ').length === 2 && R.two.running === true, 'второе изменение — в тот же пункт: «Важные изменения · 2 перемены», в подсказке оба заголовка', R.two);
  check(R.click.same && R.click.title === 'Важные изменения' && R.click.labels?.length >= 2, 'клик по пункту — то же окно «Важные изменения», тот же текст, что у кнопки у часов', R.click);
  check(R.click.after === false && R.click.unread === 0, 'после окна записи прочитаны, пункт ушёл', R.click);
  check(R.expire.had && R.expire.at2 && !R.expire.at3 && R.expire.boxGone, 'срок: через 2 месяца пункт ещё есть, через 3 — ушёл сам', R.expire);
  check(R.dismiss.had && R.dismiss.label && R.dismiss.ok && !R.dismiss.after && R.dismiss.read, '«×» — «Убрать из списка»: пункт ушёл, записи прочитаны', R.dismiss);
  check(R.dismiss.next.has && R.dismiss.next.other, 'после «×» следующее изменение — новый пункт', R.dismiss.next);
  check(R.json, 'пункт переживает сохранение (JSON)', R.json);
  check(!errors.length, 'сценарии: без ошибок', errors);

  // ---------- Старое сохранение (до 275.32: игра стоит на паузе, «! N» у часов, окна в очереди нет) ----------
  {
    const r = await pg.evaluate(() => {
      const t = s.clock.ticks, out = {};
      s.changes68 = { baseline: changes68().baseline, items: [
        { id: 'change68-1', type: 'home', title: 'Изменилось место жительства', text: 'Москва · Россия', age: 29, year: s.year - 1, tick: t - 10, read: false },
        { id: 'change68-2', type: 'job', title: 'Новое место работы', text: 'Бариста', age: 30, year: s.year, tick: t - 1, read: false },
        { id: 'change68-3', type: 'home', title: 'Переезд в другой район', text: 'Город, центр', age: 30, year: s.year, tick: t - 2, read: true }
      ], serial: 3 };
      s.pending = []; s.clock.running = false;
      let err = null; try { render(); } catch (e) { err = String(e); }
      const it = __item();
      out.item = it && { title: it.title, note: it.note };
      out.err = err; out.v = s.changes68.v27532; out.ids = s.changes68.box27532?.ids;
      // Окно у часов — как раньше
      const w = __capture(() => changesMenu68()); out.menu = w && w.t; out.after = !!__item();
      // Повторный разбор не добавляет давнее
      s.changes68.items[0].read = false; render(); out.again = __items().length;
      return out;
    });
    note('старое: ' + JSON.stringify(r));
    check(!r.err && r.v === 1 && r.item && r.item.title === 'Важные изменения · Новое место работы' && JSON.stringify(r.ids) === '["change68-2"]', 'старое сохранение: свежая непрочитанная запись → пункт, давняя (10 мес.) и прочитанная — нет', r);
    check(r.menu === 'Важные изменения' && r.after === false && r.again === 0, 'старое сохранение: окно у часов открывается как раньше; разбор один раз', r);
    check(!errors.length, 'старое сохранение: без ошибок', errors);
  }
  await ctx.close();

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
