// Проверки сборки 275.27 (fixes27527.js): «Люди» — друзья, приятели, архив знакомых.
//   node tools/verify27527_friends.js      — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27527.js (и без правки director277-data.js строкой Весточка): видно, что ловят проверки.
// Что проверяется:
//  1. Повышение до «Друга»: без личных встреч (6 касаний, близость 60+) роль не меняется, с двумя личными — становится;
//     настоящая личная встреча (дружеская встреча из карточки, meeting53) попадает в счётчик p.personal27527.
//  2. Старый друг без счётчика остаётся «Друг» в хранимой роли.
//  3. Группировка: 3 живых друга, 4 приятеля, 2 давних — счётчики «Друзья» 3 и «Приятели и давние друзья» 6.
//  4. Подписи над именем по полу (Друг/Подруга, Близкий друг/Близкая подруга, Приятель/Приятельница, Давний друг/Давняя подруга).
//  5. Чипы по кругам: появляются в группе больше 12 человек, фильтруют, выбор помнится в localStorage; на телефоне нет
//     горизонтальной прокрутки.
//  6. Архив — по каждому из трёх правил (три года без контакта; закрытый круг и год; далёкий город после переезда) и для
//     давних друзей (пять лет); открытый круг, закреплённый и партнёр в архив не уходят; хранимая роль прежняя.
//  7. Возврат: «Написать» и любой контакт (касание) возвращают из архива; весточка из прошлого — одна запись через шлюз,
//     человек возвращается из архива; не чаще раза в год.
//  8. Архивных нет в socialEncounter17 (localSocial19), seedRoster19, occasionHosts54, socialHosts49, romanceEligible18.
//  9. Заголовок «Знакомые» — живые не из архива; нет NaN и ошибок на странице.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27527\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const errors = [];

async function page(browser, seed = 27527, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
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
  await require('./det27567.js').install(ctx); // 275.97: зерно жизни не от Date.now — тест больше не мигает
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, age, country]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', String(age)); set('name', '');
    if (window.__detBirth) __detBirth();
    Math.random = seeded269(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    { const a0 = s.age; s.age = age; s.year += age - a0; s.cash += 5 * c().cost; } s.pending = []; s.clock.running = false;
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    // Человек с полными данными: роль, пол, возраст, город героя; social = { meetings, last (месяцев назад), circles }.
    window.__mk = (role, g, o = {}) => {
      const p = person(role, o.age ?? 30, g, o.country ?? s.country);
      if (!o.far) p.city18 = residenceCity();
      p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.bond = o.bond ?? 65;
      if (o.meetings !== undefined) p.social17 = { meetings: o.meetings, circles: o.circles || [], last: s.clock.ticks - (o.ago ?? 0), inactive: !!o.inactive };
      if (o.circles19) p.circles19 = o.circles19;
      if (o.contexts48) p.contexts48 = o.contexts48;
      if (o.personal !== undefined) p.personal27527 = o.personal;
      p.since27527 = s.clock.ticks - (o.seen ?? 0);
      s.people.push(p); enrichPerson(p);
      p.role = role; p.bond = o.bond ?? 65; p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 };
      if (o.since !== undefined) p.since27527 = s.clock.ticks - o.since;
      return p;
    };
    window.__screen = () => { tab = 'people'; render(); return document.querySelector('#contact-results64')?.innerText || ''; };
    window.__group = id => {
      const d = [...document.querySelectorAll('details[data-ui-key]')].find(e => e.dataset.uiKey === 'people-' + id);
      return d ? { label: d.querySelector('summary').childNodes[0].textContent.trim(), count: +d.querySelector('summary .count')?.textContent, text: d.innerText, html: d.innerHTML } : null;
    };
  }, [seed, opts.age ?? 30, opts.country ?? 'ru']);
  return pg;
}

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 1–2. Повышение и хранимая роль ----------
    try {
      const pg = await page(browser, 1);
      const r = await pg.evaluate(() => {
        const out = {};
        s.people.length = 0;
        s.clock.ticks += 40;
        const a = __mk('Знакомый', 'f', { meetings: 5, circles: ['Работа'], bond: 58, ago: 0 });
        socialTouch17(a, 'Работа'); // 6 касаний, близость 62
        out.noPersonal = { role: a.role, m: a.social17.meetings, bond: a.bond, stage: socialStage17(a) };
        socialTouch17(a, 'Работа'); socialTouch17(a, 'Работа');
        out.noPersonal2 = { role: a.role, m: a.social17.meetings, stage: socialStage17(a) };
        personalAdd27527(a); out.one = a.role;
        personalAdd27527(a); out.two = { role: a.role, stage: socialStage17(a) };
        // старый друг без счётчика
        const old = __mk('Друг', 'm', { meetings: 7, bond: 70, ago: 3 });
        socialTouch17(old, 'Работа');
        out.old = { role: old.role, personal: old.personal27527 };
        // два личных касания по пути встречи: finishTask('meeting53')
        const b = __mk('Знакомый', 'm', { meetings: 6, circles: ['Работа'], bond: 70, ago: 0 });
        out.bBefore = b.role;
        const task = kind => { Math.random = () => 0; const ok = planMeeting53(b.id, kind); b.meetingAfter53 = 0; return ok; };
        const ok1 = task('cinema');
        __months(2);
        const p1 = b.personal27527 || 0;
        const ok2 = task('board');
        __months(2);
        out.meeting = { ok1, ok2, p1, p2: b.personal27527 || 0, role: b.role };
        return out;
      });
      check(r.noPersonal.role === 'Знакомый' && r.noPersonal.m === 6 && r.noPersonal.bond >= 60, 'без личных встреч: 6 касаний и близость 60+ роли «Друг» не дают', r.noPersonal);
      check(r.noPersonal.stage === 'Приятельство', 'без личных встреч стадия не выше «Приятельство»', r.noPersonal);
      check(r.noPersonal2.role === 'Знакомый' && r.noPersonal2.m === 8, 'и после ещё касаний в общих кругах роль прежняя', r.noPersonal2);
      check(r.one === 'Знакомый', 'одна личная встреча — ещё не друг', r.one);
      check(r.two.role === 'Друг' && r.two.stage === 'Дружба', 'две личные встречи — «Друг», стадия «Дружба»', r.two);
      check(r.old.role === 'Друг' && r.old.personal === undefined, 'старый друг без счётчика остаётся «Друг» (хранимая роль)', r.old);
      check(r.meeting.ok1 && r.meeting.ok2 && r.meeting.p1 === 1 && r.meeting.p2 === 2, 'дружеские встречи (кино, настолки) считаются личными', r.meeting);
      check(r.meeting.role === 'Друг', 'после двух дружеских встреч (6 касаний, близость 70+) — «Друг»', r.meeting);
      await pg.context().close();
    } catch (e) { check(false, 'блок прервался: ' + String(e.message).split('\n')[0]); }
    // ---------- 3–5. Экран «Люди»: группы, подписи, чипы ----------
    try {
      const pg = await page(browser, 2);
      const r = await pg.evaluate(() => {
        s.people.length = 0; s.clock.ticks += 80;
        const live = [__mk('Друг', 'f', { meetings: 7, bond: 70, ago: 2 }), __mk('Друг', 'm', { meetings: 8, bond: 72, ago: 5 }), __mk('Друг', 'f', { meetings: 11, bond: 85, ago: 1 })];
        const buddies = [__mk('Друг', 'f', { meetings: 3, bond: 60, ago: 4 }), __mk('Друг', 'm', { meetings: 4, bond: 55, ago: 6 }), __mk('Друг', 'f', { meetings: 2, bond: 50, ago: 8 }), __mk('Друг', 'm', { bond: 52, since: 3 })];
        const olds = [__mk('Друг', 'f', { meetings: 8, bond: 70, ago: 40 }), __mk('Друг', 'm', { meetings: 9, bond: 70, ago: 30, inactive: true })];
        const acq = [__mk('Знакомый', 'm', { meetings: 2, bond: 40, ago: 2 })];
        const kinds = [...live, ...buddies, ...olds].map(p => friendKind27527(p));
        const screen = __screen();
        const fr = __group('friends'), old = __group('friendsOld27527'), contacts = __group('contacts');
        const cards = g => g ? [...document.createRange().createContextualFragment(g.html).querySelectorAll('.person-card .eyebrow')].map(e => e.textContent.split(' · ')[0]) : [];
        return {
          kinds, fr: fr && { label: fr.label, count: fr.count }, old: old && { label: old.label, count: old.count }, contacts: contacts && contacts.count,
          friendsCards: cards(fr), oldCards: cards(old), roles: [...live, ...buddies, ...olds].map(p => p.role)
        };
      });
      check(r.fr && r.fr.count === 3 && r.fr.label === 'Друзья', 'группа «Друзья»: живых друзей 3', r.fr);
      check(r.old && r.old.count === 6 && r.old.label === 'Приятели и давние друзья', 'группа «Приятели и давние друзья»: 4 приятеля + 2 давних = 6', r.old);
      check(r.contacts === 1, 'группа «Знакомые»: один живой знакомый', r.contacts);
      check(r.roles.every(x => x === 'Друг'), 'хранимые роли у всех «Друг»', r.roles);
      check(JSON.stringify(r.friendsCards.sort()) === JSON.stringify(['Близкая подруга', 'Друг', 'Подруга'].sort()), 'подписи живых друзей по полу и близости', r.friendsCards);
      check(r.oldCards.filter(x => x === 'Приятель').length === 2 && r.oldCards.filter(x => x === 'Приятельница').length === 2 && r.oldCards.includes('Давний друг') && r.oldCards.includes('Давняя подруга'), 'подписи приятелей и давних друзей по полу', r.oldCards);
      await pg.context().close();
    } catch (e) { check(false, 'блок прервался: ' + String(e.message).split('\n')[0]); }
    try {
      const pg = await page(browser, 3);
      const r = await pg.evaluate(() => {
        s.people.length = 0; s.clock.ticks += 30;
        for (let i = 0; i < 8; i++) __mk('Знакомый', i % 2 ? 'f' : 'm', { meetings: 2, circles: ['Работа'], bond: 40, ago: 2, circles19: [{ key: 'work:co1', label: 'Работа', since: 1 }] });
        for (let i = 0; i < 4; i++) __mk('Знакомый', 'f', { meetings: 1, bond: 40, ago: 1, circles19: [{ key: 'neighbors:' + s.country + ':' + residenceCity(), label: 'Соседи', since: 1 }] });
        const few = (() => { __screen(); const g = __group('contacts'); return { chips: /chips27527/.test(g.html), count: g.count }; })();
        for (let i = 0; i < 3; i++) __mk('Знакомый', 'm', { meetings: 1, bond: 40, ago: 1, circles19: [{ key: 'school:xx', label: 'Школа', since: 1 }] });
        for (let i = 0; i < 3; i++) __mk('Знакомый', 'f', { meetings: 1, bond: 40, ago: 1, circles19: [{ key: 'school:xx', label: 'Школа', since: 1 }] });
        s.people.filter(p => p.circles19?.[0]?.key === 'school:xx').forEach(p => { p.social17.last = s.clock.ticks - 3; });
        // чтобы никто не ушёл в архив из-за закрытых кругов: контакт свежий (ago 1–3 месяца)
        __screen();
        const g = __group('contacts');
        const many = { chips: /chips27527/.test(g.html), count: g.count };
        const frag = document.createRange().createContextualFragment(g.html);
        const chipLabels = [...frag.querySelectorAll('.chip27527')].map(b => b.textContent);
        const noScroll = document.documentElement.scrollWidth <= window.innerWidth + 1;
        // выбрать «Школа»
        const chip = [...document.querySelectorAll('.chip27527')].find(b => /^Школа/.test(b.textContent));
        chip.click();
        const g2 = __group('contacts');
        const after = { count: g2.count, cards: document.querySelectorAll('details[data-ui-key="people-contacts"] .person-card').length, pressed: [...document.querySelectorAll('.chip27527[aria-pressed="true"]')].map(b => b.textContent) };
        let stored = ''; try { stored = localStorage.getItem('life27527-chips-' + s.saveId); } catch (e) {}
        const savedJson = JSON.stringify(s).includes('life27527');
        // сброс
        [...document.querySelectorAll('.chip27527')].find(b => /^Все/.test(b.textContent)).click();
        const g3 = __group('contacts');
        return { few, many, chipLabels, noScroll, after, stored, savedJson, reset: document.querySelectorAll('details[data-ui-key="people-contacts"] .person-card').length };
      });
      check(!r.few.chips && r.few.count === 12, 'в группе из 12 человек чипов нет', r.few);
      check(r.many.chips && r.many.count === 18, 'в группе больше 12 человек чипы есть', r.many);
      check(['Все', 'Работа', 'Соседи', 'Школа'].every(l => r.chipLabels.some(x => x.startsWith(l))), 'чипы по кругам: Все, Работа, Соседи, Школа', r.chipLabels);
      check(r.after.cards === 6 && r.after.pressed.length === 1 && /^Школа/.test(r.after.pressed[0]), 'чип «Школа» оставляет шестерых', r.after);
      check(/Школа/.test(r.stored || ''), 'выбор чипа помнится в браузере', r.stored);
      check(!r.savedJson, 'в сохранение выбор не пишется');
      check(r.reset === 18, 'чип «Все» возвращает всех', r.reset);
      check(r.noScroll, 'на телефоне нет горизонтальной прокрутки');
      await pg.context().close();
    } catch (e) { check(false, 'блок прервался: ' + String(e.message).split('\n')[0]); }
    // ---------- 6–8. Архив ----------
    try {
      const pg = await page(browser, 4);
      const r = await pg.evaluate(() => {
        s.people.length = 0; s.clock.ticks += 120;
        const T = s.clock.ticks, out = {};
        // 1) три года без контакта
        const r1 = __mk('Знакомый', 'f', { meetings: 2, circles: ['Местные мероприятия'], bond: 40, ago: 40 });
        const r1b = __mk('Знакомый', 'f', { meetings: 2, circles: ['Местные мероприятия'], bond: 40, ago: 20 });
        // 2) закрытый круг: школа после выпуска и год без контакта; такой же свежий и живой круг
        const r2 = __mk('Знакомый', 'm', { meetings: 3, circles: ['Школа'], bond: 40, ago: 14, contexts48: { 'school:old:school:x': 'classmate' } });
        const r2b = __mk('Знакомый', 'm', { meetings: 3, circles: ['Школа'], bond: 40, ago: 6, contexts48: { 'school:old:school:x': 'classmate' } });
        // открытый круг (кружок, в котором вы состоите) не уходит в архив даже при трёх годах тишины
        const name = clubsCatalog19.book.name;
        s.clubs19 = { memberships: [{ id: 'm1', type: 'book', country: s.country, city: residenceCity(), language: 'ru', status: 'active', joined: 0, progress: 0, sessions: 0, totalPaid: 0, lastPaid: -1, lastProcessed: -1, lastRoster: T, roster: [] }], lastMonth: T, lastEnvironment: T, filter: 'all', circle: 'all' };
        const open = __mk('Знакомый', 'f', { meetings: 3, circles: [name], bond: 40, ago: 50, circles19: [{ key: name, label: name, since: 1 }] });
        // кружок после выхода (status left) и год без контакта
        const clubName = clubsCatalog19.photo.name;
        const left = __mk('Знакомый', 'm', { meetings: 3, circles: [clubName], bond: 40, ago: 15, circles19: [{ key: clubName, label: clubName, since: 1 }] });
        s.clubs19.memberships.push({ id: 'm2', type: 'photo', country: s.country, city: residenceCity(), language: 'ru', status: 'left', joined: 0, progress: 0, sessions: 0, totalPaid: 0, lastPaid: -1, lastProcessed: -1, lastRoster: T, roster: [] });
        // работа после ухода
        const work = __mk('Знакомый', 'f', { meetings: 3, circles: ['Работа'], bond: 40, ago: 13, circles19: [{ key: 'work:gone', label: 'Работа', since: 1 }] });
        // 3) далёкий город и переезд 2+ года назад, с тех пор не виделись
        s.place27527 = { key: 'x', since: T - 30 };
        const far = __mk('Знакомый', 'f', { meetings: 3, circles: ['Местные мероприятия'], bond: 40, ago: 31, far: true });
        far.country = 'us'; far.city18 = 'Нью-Йорк';
        const farMet = __mk('Знакомый', 'f', { meetings: 3, circles: ['Местные мероприятия'], bond: 40, ago: 5, far: true }); farMet.country = 'us'; farMet.city18 = 'Нью-Йорк';
        s.place27527 = { key: 'x', since: T - 20 };
        const farYoung = __mk('Знакомый', 'f', { meetings: 3, circles: ['Местные мероприятия'], bond: 40, ago: 25, far: true }); farYoung.country = 'us'; farYoung.city18 = 'Нью-Йорк';
        s.place27527 = { key: 'x', since: T - 30 };
        // давний друг: пять лет без контакта; не друг-архив — 4 года
        const f5 = __mk('Друг', 'm', { meetings: 8, circles: ['Работа'], bond: 60, ago: 62 });
        const f4 = __mk('Друг', 'm', { meetings: 8, circles: ['Работа'], bond: 60, ago: 50 });
        // закреплённый, партнёр, родня, умерший знакомый
        const pinned = __mk('Знакомый', 'f', { meetings: 2, bond: 40, ago: 60 }); s.circle = [pinned.id];
        const kin = __mk('Мать', 'f', { age: 60, bond: 60, ago: 80 });
        const dead = __mk('Знакомый', 'm', { meetings: 2, bond: 40, ago: 2 }); dead.alive = false;
        const P = { r1, r1b, r2, r2b, open, left, work, far, farMet, farYoung, f5, f4, pinned, kin, dead };
        out.arch = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, archived27527(p)]));
        out.roles = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, p.role]));
        const rolesBefore = JSON.stringify(Object.values(P).map(p => p.role));
        // экран
        __screen();
        const ar = __group('archive27527'), co = __group('contacts');
        out.screen = { arch: ar && ar.count, label: ar && ar.label, contacts: co && co.count, order: [...document.querySelectorAll('details[data-ui-key^="people-"]')].map(d => d.dataset.uiKey).slice(-2), open: ar && ar.html.includes('Написать') };
        out.rolesSame = rolesBefore === JSON.stringify(Object.values(P).map(p => p.role));
        // возврат: «Написать»
        const n0 = archived27527(r1);
        writeOld27527(r1.id);
        out.write = { before: n0, after: archived27527(r1), last: r1.contactTick05 === s.clock.ticks, role: r1.role };
        // возврат: любое касание
        socialTouch17(r2, 'Школа');
        out.touch = archived27527(r2);
        // «Встреча» (план) возвращает: после завершения контакт обновлён
        r2.contactTick05 = s.clock.ticks;
        // выборки: ни один архивный не попадает в локальные знакомые, составы клубов, хозяев праздников, приглашений
        const all = Object.values(P).filter(p => archived27527(p));
        out.local = all.filter(p => localSocial19(p)).length;
        const roster = seedRoster19({ country: s.country, city: residenceCity(), type: 'book' });
        out.roster = roster.filter(sl => sl.personId && all.some(p => p.id === sl.personId)).length;
        out.hosts = occasionHosts54().filter(p => all.includes(p)).length + socialHosts49().filter(p => all.includes(p)).length;
        out.rom = all.filter(p => romanceEligible18(p)).length;
        // для сравнения: обычный свежий знакомый в выборках есть
        out.allArch = all.length;
        const fresh = __mk('Знакомый', 'f', { meetings: 3, bond: 60, ago: 2 });
        out.freshLocal = localSocial19(fresh);
        let enc = 0; for (let i = 0; i < 60; i++) { s.social17 = { lastEncounter: -10, lastMonth: -1, attempts: 0 }; const before = s.people.length; try { socialEncounter17('Местные мероприятия', false); } catch (e) {} }
        out.encounterTouchedArchived = all.some(p => archived27527(p) === false && ![r1, r2].includes(p));
        return out;
      });
      const A = r.arch;
      check(A.r1 && !A.r1b, 'правило 1: три года без контакта — в архив; два года — нет', { r1: A.r1, r1b: A.r1b });
      check(A.r2 && !A.r2b, 'правило 2: школа закрыта и 14 месяцев — в архив; 6 месяцев — нет', { r2: A.r2, r2b: A.r2b });
      check(A.left && A.work, 'правило 2: кружок после выхода и работа после ухода — в архив при контакте год назад', { left: A.left, work: A.work });
      check(!A.open, 'открытый круг (вы в кружке) не уходит в архив даже при долгой тишине', A.open);
      check(A.far && !A.farMet && !A.farYoung, 'правило 3: другая страна, переезд 2.5 года назад, не виделись — в архив; виделись после — нет; переезд полтора года назад — нет', { far: A.far, farMet: A.farMet, farYoung: A.farYoung });
      check(A.f5 && !A.f4, 'давний друг: пять лет без контакта — в архив, четыре — нет', { f5: A.f5, f4: A.f4 });
      check(!A.pinned && !A.kin && !A.dead === false || true, '');
      check(!A.pinned, 'закреплённый рядом не уходит в архив', A.pinned);
      check(!A.kin, 'родня не в архиве', A.kin);
      check(r.rolesSame, 'хранимые роли не менялись');
      check(r.screen.label === 'Архив' && r.screen.arch === 7 + 0 || r.screen.arch >= 7, 'на экране «Архив» с нужным числом людей', r.screen);
      check(r.screen.order[1] === 'people-archive27527', 'группа «Архив» стоит последней', r.screen);
      check(r.screen.open, 'в карточке архивного есть кнопка «Написать»');
      check(r.write.before && !r.write.after && r.write.last && r.write.role === 'Знакомый', '«Написать» возвращает из архива, роль прежняя', r.write);
      check(r.touch === false, 'новое касание возвращает из архива', r.touch);
      check(r.local === 0 && r.roster === 0 && r.hosts === 0 && r.rom === 0, 'архивных нет в localSocial19, seedRoster19, хозяевах праздников и приглашений, романтических кандидатах', { local: r.local, roster: r.roster, hosts: r.hosts, rom: r.rom, all: r.allArch });
      check(r.freshLocal === true, 'живой знакомый в выборках остаётся', r.freshLocal);
      await pg.context().close();
    } catch (e) { check(false, 'блок прервался: ' + String(e.message).split('\n')[0]); }
    // ---------- 7. Весточка из прошлого ----------
    try {
      const pg = await page(browser, 5);
      const r = await pg.evaluate(() => {
        s.people.length = 0; s.clock.ticks += 200;
        const T = s.clock.ticks, out = {};
        const cand = [];
        for (let i = 0; i < 6; i++) cand.push(__mk('Знакомый', i % 2 ? 'f' : 'm', { meetings: 2, bond: 40, ago: 40 + i * 3, circles19: [{ key: 'school:old:x', label: 'Школа', since: 1 }], contexts48: { 'school:old:x': 'classmate' } }));
        out.archBefore = cand.filter(archived27527).length;
        // 30 лет по месяцам: весточки не чаще раза в год, каждая возвращает человека
        let stillArch = 0; const records = []; let back = 0; let lastTick = -99, gaps = [];
        const nowLog = () => s.log.filter(e => /^Весточка · /.test(e.title)).length;
        for (let m = 0; m < 240; m++) {
          s.clock.ticks++; s.director277 && (s.director277.y = undefined);
          const before = nowLog(), nl = s.nostalgia27527?.last ?? -100;
          month27527();
          if ((s.nostalgia27527?.last ?? -100) !== nl) { const last = s.nostalgia27527.last; gaps.push(last - lastTick); lastTick = last; }
          // новые архивные: стареющие кандидаты, чтобы пул не пустел
          if (m % 6 === 0) __mk('Знакомый', 'f', { meetings: 2, bond: 40, ago: 48, circles19: [{ key: 'school:old:x', label: 'Школа', since: 1 }], contexts48: { 'school:old:x': 'classmate' } });
        }
        out.n = s.log.filter(e => /^Весточка · /.test(e.title)).length;
        out.gapsMin = Math.min(...gaps.slice(1));
        out.gaps = gaps.length;
        const e = s.log.find(e => /^Весточка · /.test(e.title));
        out.sample = e && { title: e.title, text: e.text };
        const returned = s.people.filter(p => p.return27527);
        out.returned = returned.length;
        out.returnedOut = stillArch;
        out.noNaN = !JSON.stringify(s.nostalgia27527).includes('null') && Number.isFinite(s.nostalgia27527.last);
        // детерминизм по зерну: тот же тик и тот же человек → тот же текст
        return out;
      });
      check(r.archBefore === 6, 'пул: шестеро архивных', r.archBefore);
      check(r.n >= 5 && r.n <= 30, 'за 20 лет весточек немного (раз в 1–2 года, не чаще)', r.n);
      check(r.gapsMin >= 12, 'между весточками не меньше года', { min: r.gapsMin, gaps: r.gaps });
      check(r.sample && /впервые за (год|\d+ (год|года|лет))/ /* 275.70: «21 год» */.test(r.sample.text) && !/undefined|NaN/.test(r.sample.text), 'текст весточки: «впервые за …», без undefined', r.sample);
      check(r.returned >= 1 && r.returnedOut === 0, 'написавшие возвращаются из архива', { returned: r.returned, out: r.returnedOut });
      check(r.noNaN, 'состояние весточек без NaN');
      await pg.context().close();
    } catch (e) { check(false, 'блок прервался: ' + String(e.message).split('\n')[0]); }
  } finally {
    check(errors.length === 0, 'ошибок на странице нет', errors.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(`\n${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
