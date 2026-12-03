// Проверки сборки 275.31 (fixes27531.js): «Кто звал в поездку» — своя поездка с партнёром не оставляет записи «он звал, вы отказались».
// 1) приглашение от того, с кем вы сами собрали поездку (и «Состав поездки», и «Попутчик»), закрывается: в «Ожидают ответа» его нет,
//    «×» и отказ записи не пишут, срок ответа не делает «Приглашения без ответа»;
// 2) весь путь поездки (отъезд, возвращение, полгода месяцев) — ни «звал», ни «вы отказались», ни «без ответа»;
// 3) запись о постановке своей поездки (без «Семейная поездка запланирована», которую режиссёр прячет) называет инициатором вас;
// 4) настоящие приглашения не тронуты: отказ пишет «звал … вы отказались», срок — «Приглашение без ответа»; приглашение
//    другого человека и новое приглашение после поездки живы; «вы отменили» — только когда отменили вы.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27531_trip.js   (BASE=1 — без fixes27531.js)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };

async function page(browser) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27531\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await inject(pg);
  return { pg, errors, ctx };
}
async function inject(pg) {
  await pg.evaluate(() => {
    window.__calm = () => { if ($('#modal').open) closeModal(); s.pending = []; if (s.clock) s.clock.running = false; };
    window.__born = (country, startAge = '0', gender = 'f', household = 'two', typed = '') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
      set('country', country); set('startAge', startAge); set('name', typed); set('gender', gender); set('familyOrigin17', 'local'); set('familyHousehold131', household);
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      __calm(); s.orientation = 'hetero';
    };
    // Повтор фамилии внутри составной: части и половины через дефис, мужская и женская форма — одно слово.
    window.__key = x => String(genderSurname256(String(x || ''), 'm', 'ru')).toLowerCase().replace(/ё/g, 'е').trim();
    window.__dup = p => {
      if (p.nameStyle271 === 'chain') return false;
      const parts = (p.surnameParts256?.length ? p.surnameParts256 : [p.surname]).flatMap(x => String(x).split('-')).map(__key).filter(Boolean);
      return parts.length !== new Set(parts).size;
    };
    window.__form = (parts, joiner, gender, culture) => parts.map(n => genderSurname256(n, gender, culture)).join(joiner || ' ');
    window.__parents = () => ({ mother: s.people.find(p => p.role === 'Мать'), father: s.people.find(p => p.role === 'Отец') });
    // Пара родни (брат игрока и его жена) со своим союзом: дети — через birthKin27.
    window.__kinPair = country => {
      const a = person('Брат', 30, 'm', country); a.role = 'Брат'; s.people.push(a); enrichPerson(a);
      const b = person('Партнёр близкого', 29, 'f', country); s.people.push(b); enrichPerson(b);
      familyState27();
      for (const p of [a, b]) p.bio27 ??= { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 35, ambition: .5, educationWish: .3, childrenWish: 1, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 };
      if (typeof coupleName271 === 'function') coupleName271(b, a, country);
      const u = { id: 'u27511-' + a.id, a: a.id, b: b.id, status: 'together', since: s.clock.ticks - 60 };
      s.family27.unions.push(u);
      return { a, b, u };
    };
    window.__kinBirth = u => { u.due = s.clock.ticks; u.finished = -1; return birthKin27(u); };
    window.__move = (list, cc) => { for (const p of list) { p.country = cc; p.city18 = cities[cc][0]; } };
  });
}

const mk = (pg, country, age = '18') => pg.evaluate(([country, age]) => {
  __born(country, age, 'f'); s.age = 28;
  const p1 = person('Партнер', 29, 'm', s.country); s.people.push(p1); enrichPerson(p1);
  Object.assign(p1, { bond: 90, partnerSince: s.year, childrenWish: 'yes', orientation: 'hetero' }); p1.inner.trust = 95; p1.inner.strain = 0; p1.inner.affection = 90;
  window.__p1 = p1;
  window.__birth = () => { s.familyLife.birth = null; s.flags.childPending = null; startBirth(p1.id, 'birth'); s.familyLife.birth.due = s.clock.ticks; s.familyLife.birth.multi287 = { n: 1, mz: [], g: [], ivf: 0 }; /* 287: один ребёнок — план двойни идёт по зерну жизни */ const before = new Set(s.people.map(p => p.id)); autonomousMonth(); __calm(); return s.people.find(p => !before.has(p.id) && p.role === 'Ребенок'); };
  window.__entries = n => s.log.slice(0, n).map(e => [e.title, e.text, e.tag]);
}, [country, age]);

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);

  // Общий набор: герой 30 лет, партнёр (муж), деньги, приглашение партнёра висит; затем своя поездка с ним.
  const setup = (kind) => pg.evaluate(kind => {
    const p1 = __p1; p1.married = true; p1.role = 'Партнер'; s.cash = 300000; s.age = 30; s.job = null;
    const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8;
    const q = offerTravel53(p1, 'gift'); if (!q) return { fail: 'нет приглашения' };
    const cityOther = cities[s.country].find(c => c !== residenceCity() && c !== q.draft.city);
    const d = kind === 'companion'
      ? { country: s.country, city: cityOther, days: 3, comfort: 'standard', companion: p1.id }
      : { country: s.country, city: cityOther, days: 3, comfort: 'standard', companion: null, party53: [p1.id], pay53: 'split' };
    const why = travelWhy52(d); if (why.length) return { fail: 'нельзя: ' + why.join('; ') };
    const n0 = s.log.length;
    if (!bookTravel52(d)) return { fail: 'не забронировалась' };
    window.__qid = q.id; window.__tid = travel52().trips.at(-1).id;
    return { ok: true, city: cityOther, partner: p1.name, booked: s.log.slice(0, Math.max(0, s.log.length - n0)).map(e => [e.title, e.text]) };
  }, kind);

  for (const kind of ['party', 'companion']) {
    await mk(pg, 'ru');
    const a = await setup(kind);
    if (a.fail) { check(false, kind + ': ' + a.fail, a); continue; }
    // 1. Приглашение закрыто для игрока.
    const b = await pg.evaluate(() => {
      const q = invite53(__qid);
      return { avail: invitationAvailable53(q), panel: decisionItems24().filter(i => i.ref.kind === 'tripInvite53').length, status: q.status };
    });
    check(!b.avail && b.panel === 0, kind + ': приглашение партнёра при своей поездке с ним не висит в «Ожидают ответа»', b);
    // 2. «×» и «Отказаться» записи не пишут.
    const c = await pg.evaluate(() => {
      const n = s.log.length;
      quickDismiss59('tripInvite53', __qid); respondTravel53(__qid, false); __calm();
      return { n: s.log.length - n, top: s.log.slice(0, 3).map(e => e.title + ' :: ' + e.text) };
    });
    check(c.n === 0 && !c.top.some(t => /вы отказались/i.test(t)), kind + ': «×» / отказ по такому приглашению ничего не пишут', c);
    // 3. Месяцы: отъезд, возвращение, срок ответа на приглашение (4 мес.) — ни «звал», ни «вы отказались».
    const m = await pg.evaluate(() => {
      const t = travel52().trips.find(t => t.id === __tid), q = invite53(__qid), seen = [];
      for (let i = 0; i < 8; i++) {
        s.clock.running = true; const n = s.log.length;
        try { advanceMonth(); } catch (e) { seen.push('ОШИБКА ' + e); break; }
        __calm();
        for (const e of s.log.slice(0, Math.max(0, s.log.length - n))) seen.push(e.title + ' :: ' + e.text);
      }
      return { status: t.status, inv: q.status, seen, ticks: s.clock.ticks };
    });
    check(m.status === 'completed', kind + ': своя поездка состоялась', m.status);
    const bad = m.seen.filter(t => /^(Вы отказались|Приглашение без ответа)/.test(t) || /звал[аи]? в поездку/.test(t));
    check(!bad.length, kind + ': за 8 месяцев нет «звал в поездку … вы отказались» и «Приглашения без ответа»', bad);
    check(m.inv === 'cancelled', kind + ': приглашение закрыто тихо', m.inv);
    const plan = a.booked.find(e => /^(Поездка запланирована|Запрошен отпуск)/.test(e[0]));
    console.log('     ' + kind + ': ' + (plan ? plan.join(' | ') : '(запись о постановке — рутина, в «Историю» не идёт)') + ' // ' + m.seen.filter(t => /^Вы отправились/.test(t)).join(' | '));
    if (kind === 'companion') check(plan && plan[1].startsWith(a.city + ': вы и ') && /Поездку задумали вы\./.test(plan[1]), 'своя поездка с попутчиком: запись называет инициатором вас («вы и Имя (муж) … Поездку задумали вы»)', a.booked);
  }

  // 3а. Игрок ничего не нажимал: срок ответа на приглашение партнёра вышел при своей поездке с ним.
  await mk(pg, 'ru');
  const e = await setup('party');
  if (e.fail) check(false, 'срок без нажатия: ' + e.fail, e);
  else {
    const m = await pg.evaluate(() => {
      const seen = [];
      for (let i = 0; i < 8; i++) {
        s.clock.running = true; const n = s.log.length; advanceMonth(); __calm();
        for (const x of s.log.slice(0, Math.max(0, s.log.length - n))) seen.push(x.title + ' :: ' + x.text);
      }
      return { seen: seen.filter(t => /отказ|без ответа|звал/.test(t)), inv: invite53(__qid).status };
    });
    check(!m.seen.length && m.inv === 'cancelled', 'ничего не нажимали, срок ответа вышел: ни «Приглашения без ответа», ни «звал», ни «вы отказались»', m);
  }

  // 3б. Запись о постановке своей поездки (групповой путь): текст из ownTripLine27531.
  await mk(pg, 'ru');
  const g = await setup('party');
  if (g.fail) check(false, 'групповая запись: ' + g.fail, g);
  else {
    const line = await pg.evaluate(() => (typeof ownTripLine27531 === 'function' ? ownTripLine27531('Семейная поездка запланирована', travel52().trips.at(-1).city + ' · 3 дн. Участников: 2. Ваша часть: 100 ₽. Оплата при отъезде.') : null));
    check(line && line.startsWith(g.city + ': вы и ') && /\(муж\)/.test(line) && /Поездку задумали вы\. Участников: 2\./.test(line), 'групповая запись: «Город: вы и Имя (муж), 3 дн. Поездку задумали вы. Участников: 2. …»', line);
    console.log('     ' + line);
  }

  // 4. Настоящие приглашения не тронуты.
  await mk(pg, 'ru');
  const t4 = await pg.evaluate(() => {
    const out = {}; const p1 = __p1; p1.married = true; p1.role = 'Партнер'; s.cash = 300000; s.age = 30; s.job = null;
    const mkInv = () => { const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8; return offerTravel53(p1, 'gift'); };
    let q = mkInv(); if (!q) return { fail: 'нет приглашения' };
    out.panel = decisionItems24().filter(i => i.ref.kind === 'tripInvite53').length;
    const h = s.log[0]; respondTravel53(q.id, false); __calm();
    out.decline = s.log[0] !== h ? s.log[0].text : null;
    q = mkInv(); s.clock.ticks += 5; const h2 = s.log[0]; familyTravel53().last = -1; familyTravelMonth53(); __calm();
    out.expired = [q.status, s.log[0] !== h2 ? s.log[0].title : null];
    return out;
  });
  if (t4.fail) check(false, 'настоящие приглашения: ' + t4.fail, t4);
  else {
    check(t4.panel === 1, 'без своей поездки приглашение партнёра в «Ожидают ответа»', t4);
    check(/звал в поездку на \d+ дн\., вы отказались\./.test(t4.decline || ''), 'отказ от настоящего приглашения: «звал … вы отказались» сохранён', t4.decline);
    check(t4.expired[0] === 'expired' && /^Приглашение без ответа/.test(t4.expired[1] || ''), 'срок вышел без своей поездки: «Приглашение без ответа» сохранено', t4.expired);
    console.log('     ' + t4.decline);
  }

  // 5. Приглашение другого человека, поводы и приглашение после состоявшейся поездки.
  await mk(pg, 'ru');
  const t5 = await pg.evaluate(() => {
    const out = {}; const p1 = __p1; p1.married = true; p1.role = 'Партнер'; s.cash = 400000; s.age = 30; s.job = null;
    const fr = person('Друг', 31, 'm', s.country); s.people.push(fr); enrichPerson(fr); fr.bond = 90; fr.inner.trust = 95; fr.inner.strain = 0;
    const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8;
    const city = cities[s.country].find(c => c !== residenceCity());
    const d = { country: s.country, city, days: 3, comfort: 'standard', companion: null, party53: [p1.id], pay53: 'split' };
    if (!bookTravel52(d)) return { fail: 'не забронировалась' };
    // приглашение друга, пришедшее во время своей поездки с партнёром (в обход offerTravel53), остаётся живым
    const q2 = { id: 'inv-friend', host: fr.id, pay: 'gift', home: s.country, homeCity: residenceCity(), draft: { country: s.country, city, days: 3, comfort: 'standard', party53: [fr.id], pay53: 'gift', host53: fr.id }, quote: { rows: [], charges: {}, player: 0, total: 0 }, signature: 'x', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4, title: 'Приглашение в поездку · ' + fr.name };
    x.invitations.push(q2);
    out.friendAlive = invitationAvailable53(q2);
    for (let i = 0; i < 3; i++) { s.clock.running = true; advanceMonth(); __calm(); }
    const t = travel52().trips.at(-1);
    s.clock.ticks += 8; x.lastOffer = -100; x.hosts = {}; x.invitations = x.invitations.filter(q => q.id !== 'inv-friend');
    const q3 = offerTravel53(p1, 'gift');
    out.tripStatus = t.status; out.afterTrip = q3 ? invitationAvailable53(q3) : null;
    out.plain = typeof plainInvite27531 === 'function' ? [plainInvite27531({ host: p1.id }), plainInvite27531({ host: p1.id, occasion54: 'x' }), plainInvite27531({ host: p1.id, funeral27523: true })] : null;
    return out;
  });
  if (t5.fail) check(false, 'приглашения 5: ' + t5.fail, t5);
  else {
    check(t5.friendAlive === true, 'приглашение другого человека при своей поездке с партнёром остаётся живым', t5);
    check(t5.tripStatus === 'completed' && t5.afterTrip === true, 'новое приглашение партнёра после состоявшейся поездки — живое', t5);
    check(JSON.stringify(t5.plain) === JSON.stringify([true, false, false]), 'повод (свадьба) и прощание не считаются обычным приглашением', t5.plain);
  }

  // 6. «Вы отменили» — только когда отменили вы; поездку отменили — приглашение партнёра снова живое (до закрытия месяцем).
  await mk(pg, 'ru');
  const c6 = await pg.evaluate(() => {
    const p1 = __p1; p1.married = true; p1.role = 'Партнер'; s.cash = 300000; s.age = 30; s.job = null;
    const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8;
    const q = offerTravel53(p1, 'gift');
    const city = cities[s.country].find(c => c !== residenceCity() && c !== q.draft.city);
    bookTravel52({ country: s.country, city, days: 3, comfort: 'standard', companion: null, party53: [p1.id], pay53: 'split' });
    const t = travel52().trips.at(-1);
    cancelTravel52(t.id); __calm();
    return { own: s.log[0].text, live: invitationAvailable53(q) };
  });
  check(/вы отменили поездку/.test(c6.own) && !/звал|отказ/.test(c6.own), 'вы сами отменили поездку: «вы отменили», без «звал»', c6.own);
  check(c6.live === true, 'своя поездка отменена — приглашение партнёра снова живое', c6);

  check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 3).join(' | '));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
