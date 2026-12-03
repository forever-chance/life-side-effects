// Проверки сборки 275.17 (fixes27517.js): «Кого позвать» — выбор гостей премьеры и премьеры клуба.
//   node tools/verify27517_guests.js          — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27517.js: видно, что ловят проверки.
// Что проверяется:
//  1. Окно премьеры при 40+ знакомых: сразу не больше десяти гостей — партнёр и семья, до трёх лучших друзей, знакомые по
//     проекту; у каждого подсказка «кто это» (подпись родства, «друг · близки», «по проекту · …»); подписи кнопок прежние.
//  2. «Другие…» → поиск по имени находит любого знакомого из города; выбор, «✓ Имя», лимит «до пяти», цена билета прежние;
//     «Запланировать посещение» берёт выбранных гостей.
//  3. Экран 390×844: «Запланировать посещение» и первые гости видны без прокрутки.
//  4. Премьера клуба (social86.js): то же — список с подсказками, «Другие…», приглашённый — серый «Имя · приглашён».
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27517\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); };
const errors = [];

async function page(browser, seed = 2757) {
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
  const pg = await ctx.newPage();
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(seed => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', 'ca'); set('startAge', '18'); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    window.__lab = p => typeof kinLabel2757 === 'function' ? kinLabel2757(p) : (kinLabel274(p) || roleWord2731(p));
    window.__btns = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => {
      const own = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('') || b.textContent;
      return { label: (b.classList.contains('fix273') ? (b.querySelector('small')?.textContent || '') : own).replace(/\s+/g, ' ').trim(), off: !!b.disabled };
    });
    // Семья: мама, папа, бабушка (мамина мама) и её мама, тётя с мужем, двоюродная сестра с мужем, сестра и её дочь, супруг
    // игрока с родителями, друг. Роли — как в игре (у двоюродной «Родственник», у мужа тёти «Партнёр близкого»).
    window.__family = spouseGender => {
      const mk = (role, age, g, extra = {}) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); Object.assign(p, extra); p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.privateCash = 20000; p.professionalYears = 5; p.want = Object.keys(personalWants)[0]; s.people.push(p); return p; };
      s.people.length = 0;
      const mother = mk('Мать', 64, 'f'), father = mk('Отец', 66, 'm'), gran = mk('Бабушка', 88, 'f'), ggran = mk('Родственник', 100, 'f'), aunt = mk('Тетя', 60, 'f'),
        auntH = mk('Партнёр близкого', 62, 'm'), cous = mk('Родственник', 35, 'f'), sis = mk('Сестра', 38, 'f'), niece = mk('Племянница', 12, 'f'), cousH = mk('Партнёр близкого', 37, 'm'),
        spouse = mk('Партнер', 38, spouseGender, { married: true, partnerSince: 2020, cohabit: true, sceneFlags: {}, sharedPlace: 'Дома' }),
        mil = mk('Родственник', 68, 'f'), fil = mk('Родственник', 70, 'm'), friend = mk('Друг', 70, 'f', { bond: 70 }), acq = mk('Знакомый', 71, 'm', { bond: 70 });
      familyState27();
      for (const p of s.people) if (!p.bio27 && p !== friend && p !== acq) p.bio27 = { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 30, ambition: .5, educationWish: .3, childrenWish: .3, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 };
      for (const p of s.people) if (p.bio27) { p.bio27.parents = []; p.bio27.children = []; }
      const link = (c, ps) => { c.bio27.parents = ps.map(x => x.id); for (const x of ps) if (!x.bio27.children.includes(c.id)) x.bio27.children.push(c.id); };
      link(mother, [gran]); link(gran, [ggran]); link(aunt, [gran]); link(cous, [aunt, auntH]); link(sis, [mother, father]); link(niece, [sis]); link(spouse, [mil, fil]);
      s.family27.unions = [{ id: 'u1', a: aunt.id, b: auntH.id, status: 'together', married270: true, since: 0 }, { id: 'u2', a: cous.id, b: cousH.id, status: 'together', married270: true, since: 0 }];
      enrichLife();
      window.__fam = { mother, father, gran, ggran, aunt, auntH, cous, sis, niece, cousH, spouse, mil, fil, friend, acq };
      window.__roles0 = Object.fromEntries(Object.entries(window.__fam).map(([k, p]) => [k, p.role]));
    };
  }, seed);
  return pg;
}


// Жизнь: семья из fixture 275.7 + 45 знакомых и друзей, заказчик и работа в «Моя работа».
async function setup(browser, seed) {
  const pg = await page(browser, seed);
  await pg.evaluate(() => {
    __family('m');
    const mk = (role, age, g, extra = {}) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); Object.assign(p, extra); p.inner = { trust: 60, affection: 60, strain: 5, desire: 50 }; p.privateCash = 20000; p.professionalYears = 5; p.want = Object.keys(personalWants)[0]; s.people.push(p); return p; };
    const F = __fam;
    for (const p of [F.mother, F.father, F.sis, F.spouse, F.cous, F.aunt]) { p.bond = 80; p.country = s.country; }
    F.friend.bond = 40; F.friend.country = s.country; F.friend.age = 30;
    const friends = [F.friend];
    for (let i = 0; i < 5; i++) friends.push(mk('Друг', 25 + i, i % 2 ? 'f' : 'm', { bond: 50 + i * 8 }));
    const acq = [];
    for (let i = 0; i < 40; i++) acq.push(mk(i % 5 ? 'Знакомый' : 'Знакомство', 20 + (i % 30), i % 2 ? 'f' : 'm', { bond: 35 + (i % 25) }));
    for (const p of s.people) p.country = s.country;
    // заказчик по этой работе
    const client = { id: 'cl-test', country: s.country, track: 'theatre', slot: 0, name: 'Театральная лаборатория', contact: null, completed: [], history: [] };
    const rep = mk('Знакомый', 41, 'f', { bond: 36, client50: 'cl-test', occupation: 'Представитель · Театральная лаборатория' });
    client.contact = rep.id;
    clients50().clients['cl-test'] = client;
    creative47().works.push({ id: 'w-test', title: 'Венецианский купец', track: 'theatre', quality: 70, tick: s.clock.ticks, kind: 'paid', country: s.country, clientId50: 'cl-test' });
    window.__ids = { friends: friends.map(p => p.id), acq: acq.map(p => p.id), rep: rep.id };
    const q = notice61('public', 'Премьера спектакля «Венецианский купец»', 'Работа готова. Можно прийти и пригласить близких.', { sourceTask: 'w-test', track: 'theatre', country: s.country, city: residenceCity(), guests: [] }, s.clock.ticks + 6);
    window.__qid = q.id;
    window.__pool = publicGuests61().length;
    if ($('#modal').open) closeModal();
    window.__open = () => { if ($('#modal').open) closeModal(); publicEventMenu61(__qid); };
    window.__cards = () => [...document.querySelectorAll('#modal .options button')].map(b => {
      const own = [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
      const r = b.getBoundingClientRect();
      return { label: own, hint: (b.querySelector('small')?.textContent || '').replace(/\s+/g, ' ').trim(), off: !!b.disabled, bottom: Math.round(r.bottom), top: Math.round(r.top) };
    });
  });
  return pg;
}

(async () => {
  const browser = await chromium.launch();
  try {
    const pg = await setup(browser, 27517);
    const pool = await pg.evaluate(() => __pool);
    check(pool >= 45, 'в жизни 45+ знакомых из города, к которым можно позвать', pool);

    // ---------- 1. Первое окно ----------
    await pg.evaluate(() => __open());
    const first = await pg.evaluate(() => __cards());
    const guests = first.filter(b => /^(✓ |Пригласить · )/.test(b.label));
    check(first[0]?.label === 'Запланировать посещение', 'первая кнопка — «Запланировать посещение»', first[0]?.label);
    check(first[first.length - 1]?.label === 'Отказаться', 'последняя кнопка — «Отказаться»', first[first.length - 1]?.label);
    check(guests.length >= 5 && guests.length <= 10, 'сразу видно 5–10 гостей', guests.length);
    check(guests.every(b => b.hint.length >= 3), 'у каждого гостя есть подсказка «кто это»', JSON.stringify(guests.filter(b => b.hint.length < 3)));
    const other = first.find(b => b.label === 'Другие…');
    check(!!other && /Ещё \d+/.test(other.hint), 'есть «Другие…» с числом остальных', JSON.stringify(other));
    const hints = guests.map(b => b.hint);
    console.log('     гости:', guests.map(b => b.label.replace('Пригласить · ', '') + ' — ' + b.hint).join(' | '));
    const kin = await pg.evaluate(() => { const F = __fam; return { spouse: __lab(F.spouse).toLowerCase(), mother: __lab(F.mother).toLowerCase(), spouseName: F.spouse.name, motherName: F.mother.name, friendsTop: __ids.friends.map(id => living(id)).sort((a, b) => b.bond - a.bond).slice(0, 3).map(p => p.name), friendsOut: __ids.friends.map(id => living(id)).sort((a, b) => b.bond - a.bond).slice(3).map(p => p.name), repName: living(__ids.rep).name }; });
    const hintOf = n => guests.find(b => b.label === 'Пригласить · ' + n)?.hint;
    check(guests[0].label === 'Пригласить · ' + kin.spouseName, 'партнёр — первым', guests[0].label);
    check((hintOf(kin.spouseName) || '').startsWith(kin.spouse), 'у партнёра подпись родства «' + kin.spouse + '»', hintOf(kin.spouseName));
    check((hintOf(kin.motherName) || '').startsWith(kin.mother), 'у мамы подпись родства «' + kin.mother + '»', hintOf(kin.motherName));
    check(kin.friendsTop.every(n => /^(друг|подруга)/.test(hintOf(n) || '')) /* 275.36: по полу */, 'три лучших друга — наверху, «друг · …» / «подруга · …»', JSON.stringify(kin.friendsTop.map(hintOf)));
    check(kin.friendsOut.every(n => hintOf(n) === undefined), 'остальные друзья — не в первом окне', JSON.stringify(kin.friendsOut.map(hintOf)));
    check(/по проекту «Театральная лаборатория»/.test(hintOf(kin.repName) || ''), 'заказчик этой работы — «по проекту «Театральная лаборатория»»', hintOf(kin.repName));
    const text = await pg.evaluate(() => document.querySelector('#modal .dialog-copy20')?.textContent||document.querySelector('#modal').textContent);
    const price = await pg.evaluate(() => money(c().cost * .0004));
    check(text.includes('Билет каждого гостя: ' + price) && text.includes('Выбраны: никто') && text.includes('до пяти близких'), 'цена билета, «Выбраны» и «до пяти» прежние', text);

    // ---------- 2. Другие… и поиск ----------
    const tgt = await pg.evaluate(guestLabels => { const shown = new Set([...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent.trim())); const rest = s.people.filter(p => !shown.has('Пригласить · ' + p.name) && publicGuests61().includes(p)); return rest.slice(0, 3).map(p => ({ id: p.id, name: p.name })); }, 0);
    await pg.evaluate(() => [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.startsWith('Другие…')).click());
    const win = await pg.evaluate(() => ({ h: document.querySelector('#modal h2').textContent, search: !!document.querySelector('#guest-q27517'), n: document.querySelectorAll('#guest-res27517 button').length, back: [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim()) }));
    check(win.h === 'Другие знакомые' && win.search, 'окно «Другие знакомые» с поиском', JSON.stringify(win));
    check(win.n > 0 && win.n <= 8, 'без запроса показаны первые гости (≤ 8)', win.n);
    check(win.back.includes('Назад'), 'есть «Назад»', JSON.stringify(win.back));
    // каждого знакомого из города можно найти по имени
    const everyone = await pg.evaluate(() => {
      const bad = [];
      const rest = guestState27517.rest;
      for (const p of rest) { guestFind27517(p.name); const labels = [...document.querySelectorAll('#guest-res27517 button strong')].map(x => x.textContent); if (!labels.includes('Пригласить · ' + p.name)) bad.push(p.name); }
      guestFind27517('');
      return { bad, total: rest.length };
    });
    check(everyone.bad.length === 0, 'поиск находит каждого из ' + everyone.total + ' остальных по имени', JSON.stringify(everyone.bad.slice(0, 4)));
    const miss = await pg.evaluate(() => { guestFind27517('ЯЯЯяяя'); const t = document.querySelector('#guest-res27517').textContent; guestFind27517(''); return t; });
    check(/Никого с таким именем/.test(miss), 'нет такого имени — понятное сообщение', miss);
    const partial = await pg.evaluate(id => { const p = living(id); const part = p.name.split(' ').slice(-1)[0].slice(0, 4).toLowerCase(); guestFind27517(part); return [...document.querySelectorAll('#guest-res27517 strong')].map(x => x.textContent).includes('Пригласить · ' + p.name); }, tgt[0].id);
    check(partial, 'поиск по части фамилии нижним регистром');
    // выбор в «Другие»
    await pg.evaluate(id => { const p = living(id); guestFind27517(p.name); document.querySelector('#guest-res27517 button').click(); }, tgt[0].id);
    const picked = await pg.evaluate(id => ({ guests: life61().notices.find(q => q.id === __qid).guests.slice(), label: document.querySelector('#guest-res27517 strong').textContent }), tgt[0].id);
    check(picked.guests.length === 1 && picked.guests[0] === tgt[0].id && picked.label.startsWith('✓ '), 'выбор в «Другие» ставит гостя и «✓»', JSON.stringify(picked));
    await pg.evaluate(() => [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.trim() === 'Назад').click());
    const back = await pg.evaluate(() => __cards());
    const mark = back.filter(b => b.label.startsWith('✓ '));
    check(mark.length === 1 && mark[0].label === '✓ ' + tgt[0].name && mark[0].hint.length >= 3, 'после «Назад» выбранный из «Других» виден с «✓» и подсказкой', JSON.stringify(mark));
    const text2 = await pg.evaluate(() => document.querySelector('#modal .dialog-copy20')?.textContent||document.querySelector('#modal').textContent);
    check(text2.includes('Выбраны: ' + tgt[0].name), 'в тексте «Выбраны: …» назван выбранный', text2);
    // лимит «до пяти»
    await pg.evaluate(() => { const top = [...document.querySelectorAll('#modal .options button')].filter(b => b.textContent.startsWith('Пригласить · ')); top[0].click(); });
    for (let i = 0; i < 6; i++) await pg.evaluate(() => { const top = [...document.querySelectorAll('#modal .options button')].filter(b => b.textContent.startsWith('Пригласить · ')); if (top[0]) top[0].click(); });
    const lim = await pg.evaluate(() => life61().notices.find(q => q.id === __qid).guests.length);
    check(lim === 5, 'больше пяти гостей выбрать нельзя', lim);
    // выбранный гость снимается повторным нажатием
    const unsel = await pg.evaluate(() => { const b = [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.startsWith('✓ ')); b.click(); return life61().notices.find(q => q.id === __qid).guests.length; });
    check(unsel === 4, 'повторное нажатие снимает гостя', unsel);
    // «Запланировать посещение» берёт выбранных
    const reserved = await pg.evaluate(() => { const g = life61().notices.find(q => q.id === __qid).guests.slice(); [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.trim() === 'Запланировать посещение').click(); const q = life61().notices.find(q => q.id === __qid); return { status: q.status, same: JSON.stringify(g.sort()) === JSON.stringify(q.guests.slice().sort()), n: q.guests.length }; });
    check(reserved.status === 'reserved' && reserved.same && reserved.n === 4, '«Запланировать посещение» сохраняет выбранных', JSON.stringify(reserved));
    await pg.context().close();

    // ---------- 3. Экран телефона ----------
    {
      const p2 = await setup(browser, 27518);
      await p2.evaluate(() => __open());
      const cards = await p2.evaluate(() => __cards());
      const plan = cards[0], g1 = cards[1], g2 = cards[2];
      check(plan.label === 'Запланировать посещение' && plan.bottom <= 844, '390×844: «Запланировать посещение» на первом экране', JSON.stringify(plan));
      check(g1.bottom <= 844 && g2.bottom <= 844, '390×844: первые два гостя на первом экране', JSON.stringify([g1.bottom, g2.bottom]));
      const total = cards.filter(b => /^Пригласить · /.test(b.label)).length;
      check(total <= 10, '390×844: гостей в списке не больше десяти', total);
      await p2.context().close();
    }

    // ---------- 4. Без «Других»: мало знакомых ----------
    {
      const p3 = await setup(browser, 27519);
      await p3.evaluate(() => { const keep = new Set([__fam.spouse.id, __fam.mother.id]); s.people = s.people.filter(p => keep.has(p.id)); __open(); });
      const cards = await p3.evaluate(() => __cards());
      check(!cards.some(b => b.label === 'Другие…') && cards.filter(b => /^Пригласить · /.test(b.label)).length === 2, 'всего двое знакомых — «Других» нет', JSON.stringify(cards.map(b => b.label)));
      await p3.context().close();
    }

    // ---------- 5. Премьера клуба ----------
    {
      const p4 = await setup(browser, 27520);
      const r = await p4.evaluate(() => {
        const roster = __ids.acq.slice(0, 4).map(id => ({ personId: id, seen: 3 }));
        const m = { id: 'club-t', type: 'theatre', status: 'active', city: residenceCity(), language: 'en', roster, sessions: 6, joined: s.clock.ticks, lastPaid: s.clock.ticks, fee: 0 };
        clubState19().memberships.push(m);
        for (const p of s.people) p.bond = Math.max(p.bond || 0, 45);
        if ($('#modal').open) closeModal();
        premiereGuests86('club-t');
        return { n: __cards().length, h: document.querySelector('#modal h2').textContent };
      });
      const cards = await p4.evaluate(() => __cards());
      const gs = cards.filter(b => b.label !== 'Другие…');
      check(r.h === 'Пригласить на премьеру', 'окно клуба открывается', r.h);
      check(gs.length >= 5 && gs.length <= 10, 'клуб: сразу видно 5–10 гостей', gs.length);
      check(gs.every(b => b.hint.length >= 3), 'клуб: у каждого подсказка «кто это»', JSON.stringify(gs.filter(b => b.hint.length < 3)));
      check(gs.some(b => /из клуба «Театральная студия»/.test(b.hint)), 'клуб: участники студии — «из клуба «Театральная студия»»', JSON.stringify(gs.map(b => b.hint)));
      check(gs.every(b => !/^(Пригласить · |✓ )/.test(b.label)), 'клуб: подписи — только имена, как раньше');
      check(cards.some(b => b.label === 'Другие…'), 'клуб: есть «Другие…»');
      await p4.evaluate(() => { [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled && b.textContent.trim() !== 'Другие…' && !b.textContent.startsWith('Другие')).click(); });
      const after = await p4.evaluate(() => ({ inv: clubProject86(clubState19().memberships.find(m => m.id === 'club-t')).invited.length, cards: __cards() }));
      check(after.inv === 1 && after.cards.filter(b => /· приглашён$/.test(b.label) && b.off).length === 1, 'клуб: приглашённый — серая кнопка «Имя · приглашён»', JSON.stringify(after));
      await p4.evaluate(() => [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.startsWith('Другие…')).click());
      const found = await p4.evaluate(() => { const p = guestState27517.rest[3]; guestFind27517(p.name); const out = [...document.querySelectorAll('#guest-res27517 strong')].map(x => x.textContent); guestTap27517(guestState27517.rest.indexOf(p)); return { has: out.includes(p.name), inv: clubProject86(clubState19().memberships.find(m => m.id === 'club-t')).invited.includes(p.id) }; });
      check(found.has && found.inv, 'клуб: «Другие…» → поиск → приглашение', JSON.stringify(found));
      await p4.context().close();
    }

    // ---------- 6. Другие виды (интервью, узнали) прежние ----------
    {
      const p5 = await setup(browser, 27521);
      const r = await p5.evaluate(() => {
        const q = notice61('interview', 'Приглашение на интервью', 'Редакция.', { country: s.country, city: residenceCity(), guests: [] }, s.clock.ticks + 3);
        if ($('#modal').open) closeModal();
        publicEventMenu61(q.id);
        return __cards().map(b => b.label);
      });
      check(r[0] === 'Согласиться на интервью' && !r.some(l => /Пригласить|Другие/.test(l)), 'интервью — без гостей, как раньше', JSON.stringify(r));
      await p5.context().close();
    }
    // ---------- 7. Выбор попутчиков ----------
    {
      const p6 = await setup(browser, 27522);
      const r = await p6.evaluate(() => {
        const mate = living(__ids.friends[5]);
        travel52().trips.push({ id: 'trip-old', status: 'completed', country: s.country, city: residenceCity(), party53: [mate.id], days: 7 });
        window.__d = { country: s.country === 'ca' ? 'us' : 'ca', city: Object.keys(countries[s.country === 'ca' ? 'us' : 'ca'].cities || {})[0] || countries[s.country === 'ca' ? 'us' : 'ca'].city, days: 7, comfort: 'standard', party53: [], pay53: 'all' };
        window.__cand = s.people.filter(partyCandidate53).length;
        window.__mate = mate.name;
        if ($('#modal').open) closeModal();
        partyMenu53(__d);
        return { h: document.querySelector('#modal h2').textContent };
      });
      const cards = await p6.evaluate(() => __cards());
      const gs = cards.filter(b => !/^(Готово|Добавить|Поехать|Другие)/.test(b.label));
      const cand = await p6.evaluate(() => __cand);
      check(r.h === 'Кто едет', 'окно «Кто едет» открывается', r.h);
      check(cand >= 20, 'в жизни 20+ возможных попутчиков', cand);
      check(cards[0].label === 'Готово · участников 1' && cards[0].bottom <= 844, '390×844: «Готово · участников 1» первой кнопкой, на первом экране', JSON.stringify(cards[0]));
      check(cards[1].label === 'Добавить партнёра и своих детей' && cards[2].label === 'Поехать самостоятельно', 'за «Готово» — прежние «Добавить партнёра…» и «Поехать самостоятельно»', cards.slice(1, 3).map(b => b.label).join('|'));
      check(gs.length >= 5 && gs.length <= 10, 'попутчики: сразу видно 5–10 человек', gs.length);
      check(gs.every(b => b.hint.length >= 3 && /лет|год/.test(b.hint)), 'у каждого подсказка «кто это» и возраст', JSON.stringify(gs.filter(b => !(b.hint.length >= 3 && /лет|год/.test(b.hint)))));
      check(gs.some(b => /ездили вместе/.test(b.hint)), 'с кем уже ездили — наверху с подсказкой «ездили вместе»', JSON.stringify(gs.map(b => b.hint)));
      console.log('     попутчики:', gs.map(b => b.label + ' — ' + b.hint).join(' | '));
      check(cards.some(b => b.label === 'Другие…'), 'есть «Другие…»');
      const flow = await p6.evaluate(() => {
        const out = {};
        [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.startsWith('Другие…')).click();
        const p = guestState27517.rest[2];
        guestFind27517(p.name);
        out.found = [...document.querySelectorAll('#guest-res27517 strong')].map(x => x.textContent).includes(p.name);
        guestTap27517(guestState27517.rest.indexOf(p));
        [...document.querySelectorAll('#modal .options button')].find(b => b.textContent.trim() === 'Назад').click();
        const cs = __cards();
        out.checked = cs.some(b => b.label === '✓ ' + p.name && b.hint.length >= 3);
        out.done = cs[0].label;
        cs[0].label;
        [...document.querySelectorAll('#modal .options button')][0].click();
        out.after = document.querySelector('#modal h2')?.textContent;
        return out;
      });
      check(flow.found, 'попутчики: «Другие…» → поиск находит по имени');
      check(flow.checked && flow.done === 'Готово · участников 2', 'выбранный из «Других» отмечен «✓», счётчик «участников 2»', JSON.stringify(flow));
      check(flow.after && flow.after !== 'Кто едет', '«Готово» ведёт на проверку поездки', flow.after);
      await p6.context().close();
    }
  } finally {
    check(errors.length === 0, 'ошибок на странице нет', errors.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(`\n${pass}/${pass + fail}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
