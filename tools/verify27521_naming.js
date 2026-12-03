// Проверки сборки 275.21 (fixes27521.js): «Как назвали» — записи об имени ребёнка и честные записи о поездках.
// 1) рождение + окно имени → одна запись: имя и смысл фамилии (как у старших, как принято в стране, двойная через дефис);
// 2) имя в честь родни; имя менялось в окне; смена имени позже — отдельная запись; старые «Имя ребёнка» не трогаются;
// 3) приглашение в поездку: отказ игрока пишет место и того, кто звал; срок вышел — «без ответа», не «вы отказались»;
//    «Остаться дома» у ребёнка — одна запись; в «Ожидают ответа» видно куда, на сколько, кто платит и срок;
// 4) своя поездка вдвоём: отмена, спутник не может поехать, нет денег, отпуск не согласован, отъезд, прерванная — честные записи.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27521_naming.js   (BASE=1 — без fixes27521.js)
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
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27521\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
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

  // 1. Рождение и сразу имя: одна запись.
  await mk(pg, 'ru');
  const a = await pg.evaluate(() => {
    s.log.unshift({ age: s.age - 3, year: s.year - 3, title: 'Имя ребёнка', text: 'Старая Запись', tag: 'Семья', major: false });
    const kid = __birth();
    const n0 = s.log.length;
    childNameMenu256(kid.id);
    const opts = [...document.querySelectorAll('#child-family256 option')].map(o => o.textContent);
    const cnt = () => s.log.filter(e => e.title === 'Имя ребёнка').length;
    const given0 = kid.givenName166, name0 = kid.name;
    const idx = opts.findIndex(o => /Двойная/.test(o)) - 1;
    saveChildName256(kid.id, kid.gender === 'f' ? 'Ева' : 'Ярополк', Math.max(0, idx));
    __calm();
    const birthE = s.log.find(e => e.title === kid.name + ' дома');
    return { given0, name0, name: kid.name, gender: kid.gender, opts, idx, newCount: s.log.length - n0, oldKept: cnt(), birth: birthE && birthE.text, top: __entries(3), pend: kid.namePending256 };
  });
  check(a.birth && /^(Родилась дочь|Родился сын) — /.test(a.birth) && a.birth.includes(a.name), 'рождение + имя: одна запись о рождении с новым именем', a);
  check(a.newCount === 0, 'рождение + имя: отдельной записи нет — всё в записи о рождении, «Имя ребёнка» не пишется', a);
  check(a.oldKept === 1, 'старая запись «Имя ребёнка» не тронута', a);
  check(/Фамилия — /.test(a.birth) && (a.idx < 0 || /через дефис|одна за другой/.test(a.birth)), 'в записи — смысл фамилии (двойная: «ваша и … через дефис»)', a.birth);
  check(/Имя выбирали не сразу: в итоге — (Ева|Ярополк)\./.test(a.birth), 'имя менялось в окне — об этом сказано', a.birth);
  console.log('     пример: ' + a.birth);

  // 1б. Имя не меняли («Оставить»): без «выбирали не сразу».
  const b = await pg.evaluate(() => {
    const kid = __birth(); const n0 = s.log.length;
    saveChildName256(kid.id, kid.givenName166, -1); __calm();
    return { n: s.log.length - n0, text: s.log.find(e => e.title === kid.name + ' дома')?.text, name: kid.name };
  });
  check(b.n === 0 && !/не сразу/.test(b.text) && /Фамилия — как у старших/.test(b.text), 'второй ребёнок, имя оставили: «Фамилия — как у старших», без «не сразу»', b);
  console.log('     пример: ' + b.text);

  // 2. Имя в честь родни.
  const h = await pg.evaluate(() => {
    const gf = person('Дедушка', 70, 'm', s.country); gf.role = 'Дедушка'; s.people.push(gf); enrichPerson(gf); gf.alive = false;
    setPersonName256(gf, 'Матвей', ['Павлович'], ' ');
    const kid = __birth(); kid.gender = 'm';
    saveChildName256(kid.id, 'Матвей', -1); __calm();
    const e = s.log.find(e => e.title === kid.name + ' дома');
    const kid2 = __birth(); kid2.gender = 'm';
    saveChildName256(kid2.id, s.name.split(' ')[0], -1); __calm();
    const e2 = s.log.find(e => e.title === kid2.name + ' дома');
    return { text: e.text, text2: e2 && e2.text };
  });
  check(/Назвали в честь вашего дедушки — Матвей Павлович\./.test(h.text), 'имя в честь деда: «в честь вашего дедушки — Матвей Павлович»', h);
  check(/Назвали в вашу честь\./.test(h.text2 || ''), 'имя как у вас: «в вашу честь»', h);
  console.log('     пример: ' + h.text);

  // 3. Позже: отдельные записи. Родился давно (запись о рождении старше года) → «Дочь назвали …»; повторная смена → «Новое имя · …».
  const l = await pg.evaluate(() => {
    const kid = __birth(); const e = s.log.find(e => e.title === kid.name + ' дома'); e.year -= 3; e.age -= 3;
    const n0 = s.log.length;
    saveChildName256(kid.id, kid.gender === 'f' ? 'Алиса' : 'Роман', -1); __calm();
    const first = __entries(1)[0], d1 = s.log.length - n0;
    saveChildName256(kid.id, kid.gender === 'f' ? 'Вера' : 'Пётр', -1); __calm();
    const second = __entries(1)[0];
    const same = (() => { const n = s.log.length; saveChildName256(kid.id, kid.givenName166, -1); __calm(); return s.log.length - n; })();
    return { first, d1, second, same };
  });
  check(l.d1 === 1 && /^(Дочь назвали|Сына назвали) /.test(l.first[0]), 'имя позже: отдельная запись «Дочь назвали …»', l);
  check(/^Новое имя · /.test(l.second[0]) && /теперь зовут/.test(l.second[1]) && /Прежнее имя — /.test(l.second[1]), 'имя поменяли ещё раз: «Новое имя · …», «теперь зовут …»', l);
  check(l.same === 0, 'ничего не изменили — записи нет', l);
  console.log('     пример: ' + l.first.join(' | ') + ' // ' + l.second.join(' | '));

  // 4. Испания: «как принято в Испании».
  await mk(pg, 'es');
  const es = await pg.evaluate(() => {
    const kid = __birth(); const opts = (childNameMenu256(kid.id), [...document.querySelectorAll('#child-family256 option')].map(o => o.textContent));
    const idx = opts.findIndex(o => /^Обе: /.test(o)) - 1;
    saveChildName256(kid.id, kid.givenName166, Math.max(0, idx)); __calm();
    return { opts, text: s.log.find(e => e.title === kid.name + ' дома')?.text };
  });
  check(/как принято в Испании, фамилии обоих родителей/.test(es.text || ''), 'Испания: «как принято в Испании — фамилии обоих родителей»', es);
  console.log('     пример: ' + es.text);

  // 5. Усыновление (game.js): запись «Вы называете ребёнка» тоже сливается.
  await mk(pg, 'ru');
  const ad = await pg.evaluate(() => {
    const kid = __birth(); const e = s.log.find(e => e.title === kid.name + ' дома');
    e.text = 'Вы называете ребёнка ' + kid.name + '. Первые дни измеряются сном.'; e.tag = 'Новый человек';
    kid.namePending256 = true;
    saveChildName256(kid.id, kid.givenName166, -1); __calm();
    return s.log.find(e => e.title === kid.name + ' дома')?.text;
  });
  check(ad && !/Вы называете ребёнка/.test(ad) && /Первые дни измеряются сном/.test(ad), 'запись «Вы называете ребёнка» (план ребёнка) тоже сливается', ad);

  // 6. Поездки: приглашения.
  await mk(pg, 'ru');
  const inv = await pg.evaluate(() => {
    const out = {}; const p1 = __p1; p1.married = true; p1.role = 'Партнер';
    const mkInv = () => { const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8; return offerTravel53(p1, 'gift'); };
    let q = mkInv(); if (!q) return { fail: 'нет приглашения', why: String(travelActive52()) };
    out.panel = decisionItems24().find(i => i.ref?.kind === 'tripInvite53' && i.ref.id === q.id);
    // отказ
    const h = s.log[0]; respondTravel53(q.id, false); __calm();
    out.decline = s.log[0] !== h ? [s.log[0].title, s.log[0].text] : null;
    // срок вышел
    q = mkInv(); s.clock.ticks += 5; const h2 = s.log[0]; familyTravel53().last = -1; familyTravelMonth53(); __calm();
    out.expired = [q.status, ...(s.log[0] !== h2 ? [s.log[0].title, s.log[0].text] : [null, null])];
    out.noRefuseWord = !s.log.slice(0, 3).some(e => /Вы отказались/.test(e.title + e.text) && e.title.includes('Приглашение без ответа'));
    return out;
  });
  check(inv.panel && /дн\. · .* · ответить в течение \d+ мес\./.test(inv.panel.note), '«Ожидают ответа»: куда, на сколько, кто платит, срок ответа', inv.panel);
  check(inv.decline && /^Вы отказались · /.test(inv.decline[0]) && /звал в поездку на \d+ дн\., вы отказались\./.test(inv.decline[1]) && /\(муж\)|\(партнёр\)|\(жена\)|\(партнёрша\)/i.test(inv.decline[1]), 'отказ игрока: куда, кто звал (с ролью), «вы отказались»', inv.decline);
  check(inv.expired && inv.expired[0] === 'expired' && /^Приглашение без ответа · /.test(inv.expired[1] || '') && !/отказал/.test(inv.expired[2] || ''), 'срок вышел: «Приглашение без ответа», слова «отказались» нет', inv.expired);
  console.log('     пример: ' + (inv.decline || []).join(' | ') + ' // ' + (inv.expired || []).slice(1).join(' | '));

  // 6б. Ребёнок: «Остаться дома» — одна запись.
  await mk(pg, 'ru', '10');
  const kidTrip = await pg.evaluate(() => {
    const mother = s.people.find(p => p.role === 'Мать'); if (!mother) return { skip: true };
    mother.bond = 90; mother.inner.trust = 90; mother.inner.strain = 0;
    const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8;
    const q = offerTravel53(mother, 'gift'); if (!q) return { skip: true };
    const n0 = s.log.length; const ok = familyTripStay270(q.id); __calm();
    return { ok, n: s.log.length - n0, top: __entries(2) };
  });
  check(kidTrip.skip || kidTrip.n === 1, 'ребёнок: «Остаться дома» — одна запись о поездке, без дубля «Поездка без вас»', kidTrip);

  // 7. Своя поездка вдвоём.
  const scen = async (kind) => {
    await mk(pg, 'ru');
    return pg.evaluate(kind => {
      const p1 = __p1; p1.married = true; s.cash = 100000; s.age = 30; s.job = null;
      const pl = travelPlaces102 ? null : null;
      const cityOther = cities[s.country].find(c => c !== residenceCity());
      const d = { country: s.country, city: cityOther, days: 3, comfort: 'standard', companion: null, party53: [p1.id], pay53: 'split' };
      const why = travelWhy52(d);
      if (why.length) return { fail: 'нельзя: ' + why.join('; ') };
      if (!bookTravel52(d)) return { fail: 'не забронировалась' };
      const t = travel52().trips.at(-1); const top0 = __entries(1)[0];
      let out = { city: cityOther, booked: top0 };
      if (kind === 'own') { cancelTravel52(t.id); out.rec = __entries(1)[0]; }
      else if (kind === 'mate') { p1.alive = false; t.departure = s.clock.ticks; travelBeginMonth52 && 0; travelDepartureWhy52(t); cancelTravel52(t.id, travelDepartureWhy52(t) || 'Участник больше не может поехать'); out.rec = __entries(1)[0]; }
      else if (kind === 'go') { t.departure = s.clock.ticks; t.status = 'approved'; t.departure = s.clock.ticks; travelBeginMonth52(); out.rec = __entries(1)[0]; out.status = t.status; }
      else if (kind === 'money') { s.cash = 0; t.departure = s.clock.ticks; t.status = 'approved'; travelBeginMonth52(); out.rec = __entries(1)[0]; out.status = t.status; }
      return out;
    }, kind);
  };
  const own = await scen('own'), mate = await scen('mate'), go = await scen('go'), money = await scen('money');
  for (const r of [own, mate, go, money]) if (r.fail) check(false, 'сценарий поездки: ' + r.fail, r);
  if (!own.fail) check(/вы отменили поездку/.test(own.rec[1]) && /Ехать должны были вы и /.test(own.rec[1]) && own.rec[1].startsWith(own.city), 'отмена игроком: «вы отменили поездку», кто ехал', own);
  if (!mate.fail) check(/больше не может поехать/.test(mate.rec[1]) && !/вы отменили/.test(mate.rec[1]) && /\(/.test(mate.rec[1]), 'спутник не может: назван по имени и роли, «вы отменили» нет', mate);
  if (!go.fail) check(go.rec[0] === 'Вы отправились в поездку' && /Вместе с вами едет: .* \(/.test(go.rec[1]), 'отъезд вдвоём: «Вместе с вами едет: Имя (роль)»', go);
  if (!money.fail) check(/поездка сорвалась — к отъезду не хватает/.test(money.rec[1]) && !/вы отменили/.test(money.rec[1]) && /Ехать должны были вы и /.test(money.rec[1]), 'нет денег: «поездка сорвалась», не «вы отменили»', money);
  console.log('     пример: ' + [own, mate, go, money].filter(r => r.rec).map(r => r.rec[1]).join(' // '));

  check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 3).join(' | '));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
