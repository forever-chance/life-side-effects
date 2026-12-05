// Проверки сборки 275.60 (fixes27560.js): «выбор из одного» после продолжения за потомка (помощь родителей на жизнь,
// «Поехать вслед за семьей?», «Питомцы и съезд») и «Переехать вместе» в решении партнёра о переезде (autonomy55).
// node tools/verify27560_continue.js; BASE=1 — без fixes27560.js (сценарии владелицы должны упасть).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

async function page(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
  }, +(process.env.SEED || 27560));
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27560\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
    window.__born = (country, startAge = '18') => {
      if (window.__detBirth) __detBirth(); /* 275.67 */
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', startAge); set('name', ''); set('familyHousehold131', 'both');
      start();
      try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = [];
      if (window.__detAfter) __detAfter(); /* 275.67 */
    };
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    // Умерший отец 48 лет, жена 46, ребёнок kidAge — продолжение за ребёнка.
    window.__heir = (country, kidAge, opts = {}) => {
      __born(country, '18');
      const age = 48, shift = age - 18;
      s.gender = 'm'; s.age = age; s.year += shift; s.birthYear = s.year - age; s.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Брат', 'Сестра'].includes(p.role) && p.age > 75) p.alive = false; }
      const city = cities[country][0]; Object.assign(s.housing, { country, city, mode: 'rent', occupant: null });
      const spouse = person('Партнер', 46, 'f', country); spouse.city18 = city; spouse.married = true; spouse.cohabit = true; spouse.birthYear = s.year - 46; s.people.push(spouse); enrichPerson(spouse);
      familyState27();
      const kid = person('Ребенок', kidAge, 'm', country); kid.city18 = opts.kidCity || city; kid.role = 'Ребенок';
      if (typeof childBirthIdentity166 === 'function') childBirthIdentity166(kid, [s, spouse]);
      kid.birthYear = s.year - kidAge; s.people.push(kid); familyState27();
      kid.bio27.parents = ['player', spouse.id]; kid.bio27.born = s.clock.ticks - kidAge * 12;
      if (spouse.bio27 && !spouse.bio27.children.includes(kid.id)) spouse.bio27.children.push(kid.id);
      s.cash = countries[country].cost * 3;
      s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      const ok = continueAs274(kid.id);
      return { ok, mother: spouse.id };
    };
    window.__items = () => decisionItems24().map(d => (d.ref && d.ref.kind) + ':' + d.title);
    window.__modal = () => ({ open: $('#modal').open, text: $('#modal').innerText.replace(/\s+/g, ' '),
      buttons: [...document.querySelectorAll('#modal .options button, #modal button')].filter(b => b.innerText.trim() && b.innerText.trim() !== '×').map(b => ({ label: (typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim(), off: b.disabled, why: b.querySelector('.why273')?.textContent || '' })) });
  });
  return { pg, errors };
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);
  const shotDir = process.env.SHOTS || '';

  // 1. Сценарий владелицы: продолжение за сына 20 лет, живёт у мамы, у него работа — помощь не нужна.
  const a = await pg.evaluate(() => {
    const r = __heir('ru', 20);
    s.job = { title: 'Монтажник', salary: livingNeed68() * 12 * 3, tenure: 1, format: 'near', workplace: { country: s.country, city: residenceCity(), area: 'center' } };
    render();
    const items = __items();
    if ($('#modal').open) closeModal();
    livingMenu68();
    const m = __modal(); closeModal();
    return { ok: r.ok, mode: s.housing.mode, items, m, offer: students68().offer?.status || null };
  });
  check(a.ok && a.mode === 'parents', 'продолжение за сына 20 лет: живёт у мамы', JSON.stringify([a.ok, a.mode]));
  check(!a.items.some(x => x.startsWith('living68')), 'заработка хватает — пункта «Обсудить ежемесячную помощь родителей» нет', JSON.stringify(a.items));
  const agree = a.m.buttons.find(b => b.label === 'Договориться о ежемесячной помощи');
  check(agree && agree.off && /заработка хватает/.test(agree.why), 'окно из «Финансов»: «Договориться…» серая с настоящей причиной', JSON.stringify(agree));
  check(!a.m.buttons.some(b => /^Справлюсь/.test(b.label)), 'в окне нет одинокой «Справлюсь сам»', JSON.stringify(a.m.buttons.map(b => b.label)));
  check(/Помощь сейчас не нужна: вашего заработка хватает/.test(a.m.text) && !/до 0 /.test(a.m.text), 'текст окна — «Помощь сейчас не нужна…», а не «до 0 ₽/мес.»', a.m.text.slice(0, 400));

  // 1b. У мамы нет свободных денег, работы нет: пункта нет, причина — с ролью и именем.
  const b = await pg.evaluate(() => {
    __heir('ru', 20);
    s.job = null;
    for (const p of parents17()) { p.privateCash = 0; p.finance17.incomeRatio = 0.2; }
    render();
    const items = __items();
    livingMenu68(); const m = __modal(); closeModal();
    const mom = parents17()[0];
    return { items, m, mom: mom && mom.name };
  });
  check(!b.items.some(x => x.startsWith('living68')), 'у мамы нет денег — пункта нет', JSON.stringify(b.items));
  const agree2 = b.m.buttons.find(b2 => b2.label === 'Договориться о ежемесячной помощи');
  check(agree2 && agree2.why === 'У мамы — ' + b.mom + ' сейчас нет свободных денег', 'причина: «У мамы — Имя сейчас нет свободных денег»', JSON.stringify(agree2));

  // 1c. Взрослый у живой небедной мамы, без работы: пункт есть, обе кнопки живые.
  const c = await pg.evaluate(() => {
    __heir('ru', 21);
    s.job = null;
    for (const p of parents17()) { p.privateCash = countries.ru.cost * 5; p.inner.trust = 80; }
    render();
    const items = __items();
    const q = livingOffer68();
    if (q) openDecision24('living68', q.id);
    const m = __modal(); closeModal();
    return { items, m };
  });
  check(c.items.some(x => x.startsWith('living68')), 'мама небедная, работы нет — пункт есть', JSON.stringify(c.items));
  check(c.m.buttons.filter(x => !x.off && /^(Договориться о ежемесячной помощи|Справлюсь са)/.test(x.label)).length === 2, 'и в окне две живые кнопки', JSON.stringify(c.m.buttons));

  // 1d. Продолжение за несовершеннолетнего (15) и за взрослого 30 лет, живущего отдельно: пункта о помощи нет, без ошибок.
  const before = errors.length;
  const d = await pg.evaluate(() => {
    const out = {};
    __heir('ru', 15); out.minor = { mode: s.housing.mode, items: __items() }; __months(3); out.minor.after = __items();
    __heir('ru', 30, { kidCity: cities.ru[1] }); out.adult = { mode: s.housing.mode, city: residenceCity(), items: __items() }; __months(3); out.adult.after = __items();
    return out;
  });
  check(d.minor.mode === 'parents' && !d.minor.items.concat(d.minor.after).some(x => x.startsWith('living68')), 'за несовершеннолетнего: у мамы, пункта о помощи нет', JSON.stringify(d.minor));
  check(d.adult.mode !== 'parents' && !d.adult.items.concat(d.adult.after).some(x => x.startsWith('living68')), 'за взрослого 30 лет в другом городе: живёт отдельно, пункта нет', JSON.stringify(d.adult));
  check(errors.length === before, 'продолжения и 3 месяца без ошибок', errors.slice(before, before + 3).join(' | '));

  // 2. «Поехать вслед за семьей?» без денег на дорогу — окна нет, решение тихое, запись говорит почему.
  const e = await pg.evaluate(() => {
    __born('ru', '18');
    s.age = 22; s.year += 4; s.clock.ticks += 48;
    const mom = s.people.find(p => p.alive && p.role === 'Мать');
    mom.country = 'de';
    s.cash = 0;
    s.pending = [{ type: 'familyMove', id: mom.id, country: 'de', from: 'ru' }];
    resolvePending();
    const r = { open: $('#modal').open, pending: s.pending.length, log: s.log.find(x => x.title === 'Своя география')?.text || '' };
    if ($('#modal').open) closeModal();
    s.cash = countries.ru.cost; s.pending = [{ type: 'familyMove', id: mom.id, country: 'de', from: 'ru' }];
    s.citizenships = [...new Set([...(s.citizenships || []), 'de'])]; /* 275.69: без разрешения на проживание «Присоединиться» серая с причиной */
    resolvePending();
    r.open2 = $('#modal').open; r.m2 = __modal();
    if ($('#modal').open) closeModal(); s.pending = [];
    return r;
  });
  check(!e.open && e.pending === 0 && /не хватает денег/.test(e.log), '«Поехать вслед за семьей?» без денег: окна нет, «Своя география» — с причиной', JSON.stringify(e));
  check(e.open2 && e.m2.buttons.some(x => x.label === 'Присоединиться к семье' && !x.off), 'с деньгами окно приходит, как раньше', JSON.stringify(e.m2.buttons));

  // 2b. «Питомцы и съезд»: в общежитие никого не взять — окна нет, съезд идёт сразу; в квартиру — окно, как раньше.
  const pl = await pg.evaluate(() => {
    if (typeof leaveGate291 !== 'function') return null;
    __born('ru', '18');
    s.age = 19; s.year += 1; s.clock.ticks += 12;
    const mom = parents17()[0];
    Object.assign(s.housing, { mode: 'parents', occupant: mom.id, city: residenceCity() });
    mom.city18 = residenceCity(); mom.country = s.country;
    makePet291({ key: 'v27560', kind: 'cat', owner: mom.id, keeper: mom.id, payer: mom.id });
    const n = petsAtParents291().length;
    let went = 0;
    leaveGate291('dorm', () => { went++; return true; });
    const dorm = { n, went, open: $('#modal').open };
    if ($('#modal').open) closeModal();
    let went2 = 0;
    leaveGate291('rent', () => { went2++; return true; });
    const rent = { went: went2, open: $('#modal').open };
    if ($('#modal').open) closeModal();
    return { dorm, rent };
  });
  if (pl) {
    check(pl.dorm.n > 0 && pl.dorm.went === 1 && !pl.dorm.open, '«Питомцы и съезд» в общежитие: выбирать нечего — окна нет, съезд идёт', JSON.stringify(pl.dorm));
    check(pl.rent.went === 0 && pl.rent.open, 'в квартиру — окно «Питомцы и съезд», как раньше', JSON.stringify(pl.rent));
  }

  // 3. Партнёр хочет переехать: «Переехать вместе» — вдвоём в новом городе.
  const setup = () => pg.evaluate(() => {
    __born('ru', '18');
    s.age = 30; s.year += 12; s.clock.ticks += 144;
    for (const p of s.people) p.age += 12;
    const city = residenceCity();
    Object.assign(s.housing, { mode: 'rent', occupant: null });
    const p = person('Партнер', 30, s.gender === 'f' ? 'm' : 'f', 'ru'); p.role = 'Партнер'; p.city18 = city; p.cohabit = true; p.partnerSince = s.year - 3;
    p.birthYear = s.year - 30; s.people.push(p); enrichPerson(p);
    s.cash = countries.ru.cost * 4;
    p.privateCash = countries.ru.cost;
    const a = adultState55(p); a.plan = null; a.nextReview = s.clock.ticks;
    startAdultPlan55(p, 'home');
    if (typeof partnerMoveTitles2722 === 'function') partnerMoveTitles2722();
    const q = autonomy55().decisions.find(q => q.person === p.id && q.status === 'offered');
    return { id: p.id, q: q && q.id, from: city, to: q && q.city2722, title: q && q.title, log: s.log.find(e => e.decision24?.id === q?.id)?.text || '' };
  });
  const p1 = await setup();
  check(!!p1.q && !!p1.to && p1.to !== p1.from, 'партнёр решил переехать: решение и город', JSON.stringify(p1));
  check(!/совместный план/.test(p1.log), 'запись о решении без «совместного плана»', p1.log);
  const m1 = await pg.evaluate(id => { adultDecisionMenu55(id); const m = __modal(); return m; }, p1.q);
  if (shotDir) await pg.screenshot({ path: path.join(shotDir, 'move27560.png') });
  await pg.evaluate(() => { if ($('#modal').open) closeModal(); });
  const labels = m1.buttons.map(x => x.label);
  check(labels.includes('Переехать вместе · ' + p1.to) && labels.includes('Поддержать, но остаться здесь'), 'в окне — «Переехать вместе · Город» и «Поддержать, но остаться здесь»', JSON.stringify(labels));
  check(!labels.some(l => /общий план/.test(l)), 'подписи «Поддержать и обсудить общий план» больше нет', JSON.stringify(labels));
  const t1 = await pg.evaluate(([id, pid, to]) => {
    startTogether27560(id);
    const listing = { open: $('#modal').open, text: $('#modal').innerText.slice(0, 200) };
    if ($('#modal').open) closeModal();
    const list = market41('rent', 'flat', to).listings.filter(q => !/~/.test(q.area)).sort((x, y) => x.rent - y.rent);
    const q = list[0];
    let card = '';
    try { housingOfferDetails41(q); card = $('#modal').innerText.replace(/\s+/g, ' '); } catch (e) { card = 'ERR ' + e.message; }
    if ($('#modal').open) closeModal();
    const ok = rentHouse41(q);
    if ($('#modal').open) { const m = __modal(); closeModal(); return { gate: m.text.slice(0, 200) }; }
    const p = living(pid), d = autonomy55().decisions.find(x => x.id === id);
    const r = { ok, listing, card, city: residenceCity(), pcity: p.city18, cohabit: !!p.cohabit, status: d.status, plan: adultState55(p).plan, items: __items() };
    __months(4);
    r.later = { city: residenceCity(), pcity: living(pid).city18, cohabit: !!living(pid).cohabit };
    return r;
  }, [p1.q, p1.id, p1.to]);
  check(t1.listing && t1.listing.open && /Аренда · /.test(t1.listing.text) && /вы вдвоём/.test(t1.listing.text), '«Переехать вместе» открывает объявления в городе, подборка на двоих', JSON.stringify(t1.listing));
  check(/Переезжаете вдвоём/.test(t1.card || ''), 'на карточке объявления — «Переезжаете вдвоём»', (t1.card || '').slice(0, 300));
  check(t1.ok && t1.city === p1.to && t1.pcity === p1.to && t1.cohabit, 'после аренды: оба в новом городе, живут вместе', JSON.stringify(t1));
  check(t1.status === 'answered' && !t1.plan && !(t1.items || []).some(x => x.startsWith('agency55')), 'план партнёра закрыт, пункта в «Ожидают ответа» нет', JSON.stringify([t1.status, t1.plan, t1.items]));
  check(t1.later && t1.later.city === p1.to && t1.later.pcity === p1.to && t1.later.cohabit, 'через 4 месяца партнёр не уехал ещё раз', JSON.stringify(t1.later));

  // 3b. «Поддержать, но остаться здесь»: партнёр уехал, вы остались.
  const p2 = await setup();
  const t2 = await pg.evaluate(([id, pid]) => {
    adultDecisionMenu55(id);
    const i = [...document.querySelectorAll('#modal button')].findIndex(b => ((typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim()) === 'Поддержать, но остаться здесь');
    if (i >= 0) [...document.querySelectorAll('#modal button')][i].click();
    if ($('#modal').open) closeModal();
    __months(4);
    const p = living(pid);
    return { clicked: i >= 0, city: residenceCity(), pcity: p.city18, cohabit: !!p.cohabit };
  }, [p2.q, p2.id]);
  check(t2.clicked && t2.city === p2.from && t2.pcity === p2.to && !t2.cohabit, '«Поддержать, но остаться»: партнёр уехал, вы остались', JSON.stringify(t2));

  // 3c. «Переехать вместе», но жильё не выбрали: партнёр ждёт, через полгода решение спрашивается снова.
  const p3 = await setup();
  const t3 = await pg.evaluate(([id, pid]) => {
    startTogether27560(id); if ($('#modal').open) closeModal();
    __months(4);
    const d = autonomy55().decisions.find(x => x.id === id), p = living(pid);
    const mid = { pcity: p.city18, status: d.status, together: !!d.together27560, note: decisionItems24().find(x => x.ref?.id === id)?.note || '' };
    __months(3);
    return { mid, end: { together: !!d.together27560, status: d.status, pcity: living(pid).city18, item: decisionItems24().some(x => x.ref?.id === id) } };
  }, [p3.q, p3.id]);
  check(t3.mid.pcity === p3.from && t3.mid.status === 'offered' && t3.mid.together && /осталось выбрать жильё/.test(t3.mid.note), 'пока ищете жильё, партнёр ждёт; в пункте — «осталось выбрать жильё»', JSON.stringify(t3.mid));
  check(!t3.end.together && t3.end.status === 'offered' && t3.end.item && t3.end.pcity === p3.from, 'через полгода без переезда решение спрашивается снова', JSON.stringify(t3.end));

  check(!errors.length, 'без ошибок на странице', errors.slice(0, 3).join(' | '));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
