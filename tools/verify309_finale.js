// Проверки сборки 309 «Финал: побочные эффекты» (finale309-data.js, finale309.js).
// node tools/verify309_finale.js; BASE=1 — index.html без файлов 309 (проверки финала падают); INF=off — без индекса 294;
// STORE=off — сохранения в localStorage, как до 304; DUMP=1 — тексты финалов в консоль.
// Проверяется: финал после смерти в разных странах и возрастах (итоги, титулы, развилки с «что было бы», люди), без
// пустых подстановок и разметки; отрисовка не пишет в s и не тратит случайные числа; старое сохранение без журнала 306;
// продолжение 274 (итоги прежнего героя у записи «История семьи продолжается», судьбы — из мира продолжения);
// «Персонажи» → «Итоги»; телефон 390 px без горизонтальной прокрутки; карточка-картинка (PNG).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', DUMP = process.env.DUMP === '1';
const strip = html => html.replace(/<script src="finale309(-data)?\.js[^"]*"><\/script>/g, '');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

async function page(browser, { base = BASE, seed = 309 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && base ? strip(INDEX) : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await helpers(pg, seed);
  return { ctx, pg, errors };
}
async function helpers(pg, seed) {
  await pg.evaluate(seed => {
    window.__close = () => { if ($('#modal').open) closeModal(); };
    window.__born = (country = 'ru', startAge = '18', gender = null) => {
      if (window.__detBirth) __detBirth(seed);
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', startAge); set('name', ''); set('familyHousehold131', 'both');
      start();
      try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      __close(); s.pending = [];
      if (gender) s.gender = gender;
      if (window.__detAfter) __detAfter();
    };
    window.__grow = age => { const d = age - s.age; s.age = age; s.year += d; s.birthYear = s.year - age; s.clock.ticks += d * 12; for (const p of s.people) p.age += d; };
    window.__p = (role, age, gender, cc) => { const p = person(role, age, gender, cc || s.country); p.role = role; p.birthYear = s.year - age; p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} return p; };
    window.__kid = (other, age, gender) => { const k = __p('Ребенок', age, gender); try { familyState27(); } catch (e) {} k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', other].filter(Boolean); k.bio27.born = s.clock.ticks - age * 12; return k; };
    window.__fork = (kind, o) => { const F = s.forks306 || (s.forks306 = { v: 1, list: [], seq: 0, snap: null }); const r = { i: ++F.seq, k: kind + '|' + F.seq, t: o.t, a: s.age - Math.round((s.clock.ticks - o.t) / 12), y: s.year - Math.round((s.clock.ticks - o.t) / 12), kind, by: o.by || 'player', w: o.w || 3, ...o }; F.list.push(r); return r; };
    window.__die = (cause = 'старость') => { s.deathCause2758 = cause; s.dead = true; s.ending = 'Жизнь закончилась раньше, чем закончились все планы.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {} save(); if (typeof flushSave264 === 'function') flushSave264(); setTab('story'); };
    window.__fd = () => (typeof finaleData309 === 'function' ? finaleData309(s) : null);
    window.__text = () => (typeof finaleText309 === 'function' ? finaleText309() : '');
    window.__bad = t => /undefined|NaN|null|\{[A-Z0-9]+\}|\[[^\]]*\|[^\]]*\]|<[^<>]*\|[^<>]*>|Infinity|\[object/.test(t);
    window.__opt = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(((typeof optLabel273 === 'function' && optLabel273(b)) || b.textContent).trim()) && !b.disabled); if (b) b.click(); return !!b; };
  }, seed);
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без finale309' : 'код: finale309') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом') + (process.env.STORE === 'off' ? ' · STORE=off' : ''));

  // 0. Подключение и офлайн.
  {
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('finale309-data.js'), f = order.indexOf('finale309.js'), k = order.indexOf('forks306.js'), st = order.indexOf('storage304.js'), b = order.indexOf('bootstrap61.js');
    check(d > 0 && f === d + 1 && k === f + 1 && st === k + 1 && b === st + 1, 'finale309-data.js, finale309.js — сразу перед forks306.js (он перед storage304.js и bootstrap61.js)', JSON.stringify(order.slice(d - 1, d + 5)));
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
    check(off.includes('finale309.js') && off.includes('finale309-data.js') && !raw.includes('\n'), 'офлайн: оба файла в offline-assets.json (одна строка)');
    check(/life-offline-(309|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'кэш офлайн-версии поднят');
    const src = fs.readFileSync(path.join(ROOT, 'finale309.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'finale309-data.js'), 'utf8');
    check(!/\(\?<[=!]/.test(src), 'без lookbehind');
    check(/finale309-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), 'тексты 309 — в LIVE_DATA text_audit.py');
  }

  const { pg, errors } = await page(browser);
  const texts = [];

  // 1. Полная жизнь (Россия, 82 года): партнёр 50 лет, трое детей, внуки, отвергнутый человек живёт своей жизнью,
  //    работы, переезд, учёба. Итоги, титулы, развилки с «что было бы», люди.
  const a = await pg.evaluate(() => {
    __born('ru', '18', 'f'); __grow(82);
    const T = s.clock.ticks, at = age => T - (82 - age) * 12, city = residenceCity(), other = cities.ru.find(x => x !== city);
    const ex = __p('Бывший партнер', 83, 'm'); ex.city18 = 'Казань';
    ex.lifeEvents54 = { wedding: at(27) }; const exKid = __p('Знакомый', 54, 'f'); exKid.bio27 = { parents: [ex.id, 'x'], born: at(28) }; exKid.birthYear = s.year - 54;
    const P = __p('Партнер', 84, 'm'); P.married = true; P.partnerSince = s.year - 52; P.cohabit = true;
    const k1 = __kid(P.id, 50, 'f'), k2 = __kid(P.id, 47, 'm'), k3 = __kid(P.id, 44, 'f');
    for (const [k, n] of [[k1, 2], [k2, 3], [k3, 1]]) for (let i = 0; i < n; i++) { const g = __p('Внук', 10 + i * 3, i % 2 ? 'm' : 'f'); g.bio27 = { parents: [k.id], born: T - (10 + i * 3) * 12 }; }
    k2.city18 = 'Санкт-Петербург'; k2.occupation = 'Инженер';
    const X = s.path16 || path16();
    __fork('split', { t: at(25), who: [ex.id], pick: { apart: 1 }, alt: [{ stay: 1 }], ctx: { cc: 'ru', city } });
    __fork('pair', { t: at(30), who: [P.id], pick: { with: 1 }, alt: [{ alone: 1 }], ctx: { cc: 'ru', city } });
    __fork('job', { t: at(24), pick: { t: 'Учитель', e: 'Школа № 57', sal: 600000, cc: 'ru', city, p: 'teacher' }, alt: [{ t: 'Бухгалтер', e: 'ООО «Север»', sal: 700000, cc: 'ru', city, p: 'accountant' }], ctx: { cc: 'ru', city } });
    __fork('moveCity', { t: at(35), pick: { cc: 'ru', city: other }, alt: [{ stay: 1, cc: 'ru', city }], ctx: { cc: 'ru', city } });
    __fork('kid', { t: at(32), who: [k1.id, P.id], pick: { adopt: 0 }, ctx: { cc: 'ru', city }, by: 'life', w: 5 });
    X.residenceHistory.push({ country: 'ru', city: other, from: at(35), basis: 'Переезд' });
    __die();
    const sec = document.querySelector('#app .finale309');
    return { t: __text(), sec: !!sec, w: document.documentElement.scrollWidth, d: __fd() };
  });
  texts.push(a.t);
  check(a.sec, 'после смерти: блок итогов в «Завершённой жизни»');
  check(a.d && a.d.facts.length >= 3 && a.d.facts.length <= 7, 'итогов 3–7', a.d && a.d.facts.map(f => f.k).join(','));
  check(a.d && a.d.titles.length >= 1 && a.d.titles.length <= 3, 'титулов 1–3', a.d && a.d.titles.map(t => t.text).join(' | '));
  check(a.d && a.d.facts.some(f => f.k === 'grand') && a.d.facts.some(f => f.k === 'longPair'), 'внуки и «долго вместе» — среди итогов', a.d && a.d.facts.map(f => f.text).join(' | '));
  check(a.d && a.d.forks.length >= 2 && a.d.forks.length <= 5 && a.d.forks.every(f => f.pick && f.what), 'развилки: 2–5, у каждой — выбор и «что было бы»', a.d && a.d.forks.map(f => f.kind).join(','));
  const ex = a.d && a.d.forks.find(f => f.kind === 'split');
  check(ex && /женился/.test(ex.what) && /Казань/.test(ex.what), 'отвергнутый человек — его настоящая жизнь: свадьба, дети, город', ex && ex.what);
  const job = a.d && a.d.forks.find(f => f.kind === 'job');
  check(job && /около/.test(job.what) && /бухгалтер/.test(job.what) && /учитель/.test(job.what), 'отвергнутая работа — где бы вы были по зарплате (обе профессии, «около»)', job && job.what);
  const mv = a.d && a.d.forks.find(f => f.kind === 'moveCity');
  check(mv && /аренда/.test(mv.what), 'переезд — зарплата и аренда в обоих городах', mv && mv.what);
  check(a.d && a.d.people.length >= 3 && a.d.people.some(p => /рядом/.test(p.text)), 'люди, чьи жизни вы задели: 3+, партнёр до конца', a.d && a.d.people.map(p => p.name + ': ' + p.text).join(' | '));
  check(!pg.__x && !(await pg.evaluate(() => __bad(__text()))), 'без пустых подстановок, разметки рода и NaN', a.t.slice(0, 200));
  check(a.w <= 390, 'телефон 390 px: без горизонтальной прокрутки', String(a.w));

  // 2. Отрисовка не пишет в s и не тратит случайные числа.
  const b = await pg.evaluate(() => {
    try { finaleMemo309 = null; } catch (e) {}
    const j0 = JSON.stringify(s);
    let n = 0; const R = Math.random; Math.random = function () { n++; return R.apply(this, arguments); };
    try { render(); render(); __fd(); __text(); } finally { Math.random = R; }
    return { same: JSON.stringify(s) === j0, n };
  });
  check(b.same, 'отрисовка и сборка финала не пишут в s');
  check(b.n === 0, 'случайные числа игры не тратятся', String(b.n));

  // 3. Карточка-картинка: PNG создаётся, окно «Скачать картинку».
  const c = await pg.evaluate(async () => {
    window.__finaleCard309 = null;
    const btn = document.querySelector('#app .finale309-card'); if (btn) btn.click();
    for (let i = 0; i < 50 && !window.__finaleCard309; i++) await new Promise(r => setTimeout(r, 50));
    const x = window.__finaleCard309;
    const head = x ? new Uint8Array(await x.blob.slice(0, 8).arrayBuffer()) : [];
    const r = { size: x && x.size, png: head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47, modal: $('#modal').open, btns: [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim()), w: document.documentElement.scrollWidth };
    __close();
    return r;
  });
  check(c.size > 5000 && c.png, 'карточка: PNG создаётся', JSON.stringify({ size: c.size, png: c.png }));
  check(c.modal && c.btns.some(t => /Скачать картинку/.test(t)), 'окно карточки: «Скачать картинку» (и «Поделиться», где можно)', c.btns.join(' | '));
  check(c.w <= 390, 'окно карточки на телефоне без горизонтальной прокрутки', String(c.w));

  // 4. Ранняя смерть (Япония, 34): короткая жизнь — без ошибок, что есть.
  const d = await pg.evaluate(() => {
    __born('jp', '18', 'm'); __grow(34);
    const T = s.clock.ticks, city = residenceCity();
    __fork('job', { t: T - 100, pick: { t: 'Программист', e: 'Студия «Сакура»', sal: 5000000, cc: 'jp', city, p: 'programmer' }, alt: [{ stay: 1, t: 'Продавец', e: 'Магазин', sal: 3000000, p: 'cashier' }], ctx: { cc: 'jp', city } });
    __die('несчастный случай');
    return { t: __text(), sec: !!document.querySelector('#app .finale309'), d: __fd(), bad: __bad(__text()), w: document.documentElement.scrollWidth };
  });
  texts.push(d.t);
  check(d.sec && d.d && !d.bad, 'ранняя смерть (Япония, 34): финал без пустых мест', d.t.slice(0, 300));
  check(d.d && d.d.cause === 'несчастный случай' && d.d.facts.length >= 1, 'причина смерти и хотя бы один итог', JSON.stringify(d.d && d.d.facts.map(f => f.k)));

  // 5. Долгая жизнь (Испания, 96): долголетие, много работ, свои животные с улицы, три страны.
  const e = await pg.evaluate(() => {
    __born('es', '18', 'm'); __grow(96);
    const T = s.clock.ticks, city = residenceCity(), X = s.path16 || path16();
    for (let i = 0; i < 16; i++) __fork('job', { t: T - (70 - i * 3) * 12, pick: { t: 'Повар', e: 'Ресторан ' + i, sal: 30000, cc: 'es', city, p: 'cook16' }, ctx: { cc: 'es', city } });
    X.residenceHistory.push({ country: 'de', city: 'Берлин', from: T - 600, basis: 'Переезд' }, { country: 'pl', city: 'Варшава', from: T - 400, basis: 'Переезд' }, { country: 'es', city, from: T - 200, basis: 'Переезд' });
    for (let i = 0; i < 3; i++) s.pets.push({ id: 'pet309-' + i, kind: 'cat', name: 'Мурка' + i, source38: 'street', alive: false, months: 100, household183: { owner: 'player', keeper: 'player' } });
    __die();
    return { t: __text(), d: __fd(), bad: __bad(__text()) };
  });
  texts.push(e.t);
  const ek = e.d ? e.d.facts.map(f => f.k) : [];
  check(['longevity', 'jobs', 'countries', 'street'].every(k => ek.includes(k)), 'долгая жизнь: долголетие, работы, страны, животные с улицы — в итогах', ek.join(','));
  check(e.d && e.d.titles.some(t => /Кошачий приют|Долгожитель|паспортных|Трудовая/.test(t.text)) && !e.bad, 'титулы по фактам, текст без пустых мест', e.d && e.d.titles.map(t => t.text).join(' | '));
  check(e.d && e.d.facts.find(f => f.k === 'street')?.text.includes('трёх уличных кошек'), 'склонение: «трёх уличных кошек»', e.d && e.d.facts.find(f => f.k === 'street')?.text);

  // 6. Старое сохранение без журнала 306: восстановление и финал без ошибок.
  const f = await pg.evaluate(() => {
    __born('de', '18', 'f'); __grow(77);
    const X = s.path16 || path16();
    X.experience.employment.push({ title: 'Бухгалтер', profession: 'accountant', end: s.clock.ticks - 120, months: 360 });
    const P = __p('Партнер', 79, 'm'); P.partnerSince = s.year - 45; P.married = true;
    __kid(P.id, 45, 'm');
    delete s.forks306;
    s.dead = true; s.ending = 'Конец.'; s.deathCause2758 = 'старость'; log('Последняя запись', s.ending, 'Конец', true);
    save(); if (typeof flushSave264 === 'function') flushSave264();
    const id = s.saveId;
    loadCharacter(id); __close(); setTab('story');
    return { t: __text(), sec: !!document.querySelector('#app .finale309'), d: __fd(), bad: __bad(__text()), reb: s.forks306?.rebuilt306 };
  });
  texts.push(f.t);
  check(f.sec && f.d && !f.bad && f.d.facts.some(x => x.k === 'tenure'), 'старое сохранение без журнала: финал по восстановленному, «30 лет на одной работе»', f.t.slice(0, 300));

  // 7. «Персонажи» → «Итоги» у завершённой жизни.
  const g = await pg.evaluate(() => {
    const dead = s.saveId;
    __born('ru', '18');
    save(); if (typeof flushSave264 === 'function') flushSave264();
    openLives();
    const btn = [...document.querySelectorAll('#modal .life-finale309')];
    const n = btn.length;
    const mine = btn.find(b => (b.getAttribute('onclick') || '').includes(dead));
    if (mine) mine.click();
    return { n, ok: !!mine, now: s.saveId === dead, sec: !!document.querySelector('#app .finale309'), modal: $('#modal').open };
  });
  check(g.n >= 1 && g.ok && g.now && g.sec && !g.modal, '«Персонажи»: у завершённой жизни кнопка «Итоги» открывает её финал', JSON.stringify(g));

  // 8. Продолжение 274: у записи «История семьи продолжается» — итоги прежнего героя; судьбы — из мира продолжения.
  const h = await pg.evaluate(() => {
    __born('ru', '18', 'm'); __grow(70);
    const city = residenceCity(), T = s.clock.ticks;
    const sp = __p('Партнер', 68, 'f'); sp.married = true; sp.cohabit = true; sp.partnerSince = s.year - 40;
    const kid = __kid(sp.id, 38, 'f'); kid.city18 = city;
    __fork('pair', { t: T - 480, who: [sp.id], pick: { with: 1 }, alt: [{ alone: 1 }], ctx: { cc: 'ru', city } });
    __fork('kid', { t: T - 456, who: [kid.id, sp.id], pick: { adopt: 0 }, ctx: { cc: 'ru', city }, by: 'life', w: 5 });
    __die();
    const oldId = s.saveId, kidName = kid.name;
    const ok = continueAs274(kid.id); __close();
    save(); if (typeof flushSave264 === 'function') flushSave264(); setTab('story'); render();
    const btn = [...document.querySelectorAll('#app .event button')].find(b => /^Итоги жизни · /.test(b.textContent.trim()));
    if (btn) btn.click();
    const m = $('#modal'), sec = m.open && !!m.querySelector('.finale309'), mt = m.open ? m.innerText : '';
    const w = document.documentElement.scrollWidth;
    __close();
    // Прежняя жизнь из «Персонажей»: судьба продолжателя — из сохранения продолжения (он там герой).
    if (typeof finaleOpen309 === 'function') finaleOpen309(oldId);
    const dd = __fd();
    return { ok, btn: !!btn, sec, mt: mt.slice(0, 400), w, oldNow: s.saveId === oldId, cont: dd && dd.continued, kidLine: dd && dd.people.find(p => p.name === kidName)?.text, t: __text() };
  });
  texts.push(h.t);
  check(h.ok && h.btn && h.sec, 'продолжение: «Итоги жизни · …» у записи «История семьи продолжается» открывает финал прежнего героя', JSON.stringify({ ok: h.ok, btn: h.btn, sec: h.sec }));
  check(h.w <= 390, 'окно итогов прежнего героя на телефоне без горизонтальной прокрутки', String(h.w));
  check(h.oldNow && h.cont && h.kidLine, 'прежняя жизнь: мир продолжения читается для судеб людей', JSON.stringify({ cont: h.cont, kid: h.kidLine }));

  if (DUMP) for (const t of texts) console.log('\n' + t);
  check(!errors.length, 'без ошибок на странице', errors.slice(0, 3).join(' | '));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
