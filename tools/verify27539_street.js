// Проверки сборки 275.39 «Уличное животное — забрать к себе» (fixes27539.js и точечная правка pet-family79.js).
//   node tools/verify27539_street.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27539.js: окно снова с двумя кнопками, ответ службы без пункта, фразы нет;
//   проверки того, что делает fixes27539.js, падают. Строки в director277-data.js и правка текста записи в
//   pet-family79.js с BASE=1 не снимаются — их проверки проходят и так.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27539\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };

async function page(browser, { seed = 27536, country = 'de', age = '18', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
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
    window.__seed = seed;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__months = n => { for (let i = 0; i < n && !s.dead; i++) __month(); };
    window.__calm = () => { const r0 = seeded269(seed + 9); Math.random = () => .5 + .49 * r0(); };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    // Взрослый с работой и съёмным жильём (как сценарии сверки «деньги и время»).
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 2));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
    };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}


const TAKE = 'Забрать к себе, пока ищут хозяина';

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27539.js');
      check(i > order.indexOf('prefs2772.js') && i > order.indexOf('thoughts2771.js') && i > order.indexOf('gate277b.js') && i > order.indexOf('pet-family79.js') && order.slice(i + 1, order.indexOf('bootstrap61.js')).every(f => /^(fixes275[4-7]\d(-data)?|fixes273[89](-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|mortality2581(-data)?|fixes2943(-data)?|twins287(-data)?|business2861?(-data)?|[a-z]+(28[4-9]|29\d|2831|30\d|31\d)(-[a-z]+)?)\.js$/ /* 283.1; 300; 273.8: и 31x, 2757x, 2738 */.test(f)) /* 275.42: за ним — только точечные 2754x; 287: и двойня */, '0. fixes27539.js — после pet-family79, шлюза, мыслей и характера, перед bootstrap61.js (за ним только fixes2754x)');
      check(/fixes27539\.js\?v=275\.(39|6[7-9])/.test(INDEX_RAW) && /pet-family79\.js\?v=275\.39/.test(INDEX_RAW) && /director277-data\.js\?v=(275\.(39|[456]\d)|28\d|29\d|3\d\d)[.\da-z]*/ /* 275.61 */ /* 275.44: и новее; 287 */.test(INDEX_RAW), '0. index.html: ?v=275.39 у fixes27539, pet-family79, director277-data');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27539.js') && !/\s/.test(assets.trim()) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: fixes27539.js, одна строка, по алфавиту');
      const lb = ['fixes27539.js', 'pet-family79.js', 'director277-data.js'].filter(f => /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
      check(!lb.length, '0. без lookbehind', lb);
      const cm = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
      check(/275\.39/.test(cm) && /fixes27539/.test(cm), '0. CLAUDE.md: абзац о 275.39');
      const ch = fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8');
      check(/^СБОРКА 275\.39/m.test(ch) /* 275.42: выше могут стоять более новые */, '0. CHANGES-275.txt: раздел 275.39');
    }

    // ---------- 1. Окно: три кнопки, серая с причиной ----------
    const { pg, ctx, errors } = await page(browser, { country: 'nl', viewport: { width: 1280, height: 900 } });
    await ev(pg, () => {
      window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0].textContent.trim());
      window.__btn = l => [...document.querySelectorAll('#modal .options button')].find(b => b.childNodes[0].textContent.trim() === l);
      window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
      window.__stray = (o = {}) => ({ type: 'street79', findId: o.id || 'st1', kind: o.kind || 'cat', art38: petArtFor38(o.kind || 'cat', null, o.id || 'st1'), country: s.country, city: residenceCity(), owner: !!o.owner });
      window.__open = q => { __close(); s.pending = [q]; resolvePending(); };
      window.__find = () => s.petFamily79?.find;
      window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.slice(0, 5); };
      window.__last = () => s.log.slice(0, 6).map(e => e.title + ' | ' + e.text);
      window.__btnInfo = l => { const b = __btn(l); return b ? { d: b.disabled, h: b.querySelector('small')?.textContent || '' } : null; };
    });
    const r1 = await ev(pg, () => {
      __adult({ age: 34, cashK: 30 }); __calm();
      __open(__stray({ id: 'a1' }));
      return { labels: __labels(), take: __btnInfo('Забрать к себе, пока ищут хозяина'), title: $('#modal h2')?.textContent, text: $('#modal p')?.textContent };
    });
    check(JSON.stringify(r1.labels) === JSON.stringify(['Сообщить местной службе', TAKE, 'Пройти мимо']), '1. окно: «Сообщить местной службе» / «Забрать к себе, пока ищут хозяина» / «Пройти мимо» (подписи прежних не менялись)', r1);
    check(r1.title === 'На улице замечено животное' && /Во дворе вы заметили кошку без видимого хозяина\./.test(r1.text || ''), '1. заголовок и текст окна прежние', [r1.title, r1.text]);
    check((r1.take && !r1.take.d && /Обустройство/.test(r1.take.h)), '1. кнопка доступна и называет цену обустройства', r1.take);
    // Серая с причиной: нет денег, возраст, все пять мест.
    const r1b = await ev(pg, () => {
      const out = {}, keep = s.cash, age = s.age;
      s.cash = 0; __open(__stray({ id: 'a2' })); out.money = __btnInfo('Забрать к себе, пока ищут хозяина');
      s.cash = keep; s.age = 16; __open(__stray({ id: 'a3' })); out.age = __btnInfo('Забрать к себе, пока ищут хозяина');
      s.age = age;
      const pets = s.pets; s.pets = Array.from({ length: 5 }, (_, i) => ({ id: 'px' + i, kind: 'cat', name: 'К' + i, alive: true, notes: [], months: 24, life: 200 }));
      __open(__stray({ id: 'a4' })); out.full = __btnInfo('Забрать к себе, пока ищут хозяина');
      s.pets = pets; __close();
      return out;
    });
    check((r1b.money?.d && /средств/.test(r1b.money.h)), '1. нет денег — серая, причина «Не хватает средств на обустройство»', r1b.money);
    check((r1b.age?.d && /с 18 лет/.test(r1b.age.h)), '1. до 18 лет — серая, причина — возраст', r1b.age);
    check((r1b.full?.d && /пять мест/.test(r1b.full.h)), '1. все пять мест заняты — серая, причина названа', r1b.full);

    check(!BASE, '2–3. (нужен fixes27539.js) «Забрать к себе» и итоги месяца проверяются только с файлом');
    // ---------- 2. Забрать → хозяин нашёлся ----------
    const r2 = BASE ? null : await ev(pg, () => {
      s.cash = c().cost * 30; __close(); s.pets = []; delete petFamily79().find;
      const out = {};
      const c00 = s.cash; __month(); out.base = Math.round(s.cash - c00); // месяц без питомца — для сравнения
      const cash0 = s.cash;
      __open(__stray({ id: 'b1', owner: true }));
      out.clicked = __click('Забрать к себе, пока ищут хозяина');
      const pet = s.pets[0];
      out.pets = s.pets.length; out.kind = pet?.kind; out.alive = pet?.alive; out.pay = Math.round(cash0 - s.cash); out.price = Math.round(c().cost * petKinds.cat.adopt);
      out.status = __find()?.status; out.taken = !!__find()?.taken27539; out.pending = s.pending.length; out.modal = $('#modal').open;
      out.log1 = __last().slice(0, 3);
      // Хвосты, которые должны уйти вместе с питомцем.
      s.clock.tasks.push({ id: 'tt1', kind: 'petCare38', petId: pet.id, state: 'planned' });
      try { trips272().pets[pet.id] = { mode: 'home', tick: s.clock.ticks }; } catch (e) {}
      out.name = pet.name; out.id = pet.id;
      const cashBefore = s.cash;
      __month();
      out.after = { pets: s.pets.length, rehomed: finance39().rehomed.some(p => p.id === pet.id && p.rehomed39?.owner27539), tasks: s.clock.tasks.some(t => t.petId === pet.id), trips: (() => { try { return !!trips272().pets[pet.id]; } catch (e) { return false; } })(), status: __find()?.status, cashDelta: Math.round(s.cash - cashBefore), pending: s.pending.length, modal: $('#modal').open };
      out.log2 = __last();
      out.cls = recordClass277('Хозяин нашёлся', 'Животные', false, [], null);
      out.nan = __nan();
      return out;
    });
    if (r2) {
      check(r2.clicked && r2.pets === 1 && r2.kind === 'cat' && r2.alive, '2. «Забрать к себе» — животное сразу ваш питомец', r2);
      check(r2.pay === r2.price, '2. обустройство списано как у «Забрать домой» (c().cost × adopt)', [r2.pay, r2.price]);
      check(r2.status === 'checking' && r2.taken && r2.pending === 0 && !r2.modal, '2. служба проверяет чип (checking, отметка taken27539), окно закрыто', r2);
      check(r2.log1.some(l => /^Поиск хозяев \|/.test(l) && l.includes(r2.name) && /пока живёт у вас/.test(l)), '2. запись «Поиск хозяев»: кличка и «пока живёт у вас»', r2.log1);
      check(r2.after.pets === 0 && r2.after.rehomed && !r2.after.tasks && !r2.after.trips, '2. хозяин нашёлся — питомец ушёл: нет в s.pets, в «Истории животных», дела ухода и память поездок убраны', r2.after);
      check(Math.abs(r2.after.cashDelta - r2.base) < r2.price * .6, '2. деньги на обустройство не возвращаются (месяц с питомцем дал столько же, сколько без него)', [r2.after.cashDelta, r2.base, r2.price]);
      check(r2.log2.some(l => /^Хозяин нашёлся \|/.test(l) && l.includes(r2.name) && /вернул(ся|ась) домой/.test(l)), '2. запись «Хозяин нашёлся»: «<кличка> вернулся/вернулась домой»', r2.log2);
      check(r2.after.status === 'returned' && r2.after.pending === 0 && !r2.after.modal, '2. второго окна нет', r2.after);
      check(r2.cls === 'must', '2. «Хозяин нашёлся» — обязательная запись (director277-data.js)', r2.cls);
      check(!r2.nan.length, '2. NaN нет', r2.nan);
    }

    // ---------- 3. Забрать → не нашёлся ----------
    const r3 = BASE ? null : await ev(pg, () => {
      s.cash = c().cost * 30; __close(); s.pets = []; delete petFamily79().find;
      const out = {};
      __open(__stray({ id: 'c1', owner: false, kind: 'dog' }));
      out.clicked = __click('Забрать к себе, пока ищут хозяина');
      const pet = s.pets[0]; out.name = pet?.name; out.kind = pet?.kind;
      __month();
      out.after = { pets: s.pets.length, same: s.pets[0]?.id === pet.id, status: __find()?.status, pending: s.pending.length, modal: $('#modal').open };
      out.log = __last();
      out.cls = recordClass277('Хозяин не нашёлся', 'Животные', false, [], null);
      out.item = decisionItems24().some(i => i.ref.kind === 'street79');
      return out;
    });
    if (r3) {
      check(r3.clicked && r3.kind === 'dog' && r3.after.pets === 1 && r3.after.same && r3.after.status === 'placed', '3. хозяина нет — питомец остаётся у вас', r3);
      check(r3.log.some(l => /^Хозяин не нашёлся \|/.test(l) && l.includes(r3.name) && /остаётся у вас/.test(l)) && r3.after.pending === 0 && !r3.after.modal && !r3.item, '3. запись «<кличка> остаётся у вас», без второго окна и пункта', [r3.log, r3.after]);
      check(r3.cls === 'must', '3. «Хозяин не нашёлся» — обязательная запись', r3.cls);
    }

    // ---------- 4. «Сообщить»: ответ службы — пунктом «Ожидают ответа» ----------
    const r4 = await ev(pg, () => {
      s.cash = c().cost * 30; __close(); s.pets = []; delete petFamily79().find;
      const out = {};
      if (s.director277) s.director277.y = null; // 277: годовой лимит записей — как в новом году
      __open(__stray({ id: 'd1', owner: false }));
      out.reported = __click('Сообщить местной службе');
      out.status0 = __find()?.status; out.item0 = decisionItems24().some(i => i.ref.kind === 'street79');
      __month();
      const f = __find();
      out.status = f.status; out.until = f.until - s.clock.ticks;
      out.logOut = s.log.slice(0, 14).map(e => e.title + ' | ' + e.text).filter(l => /^Животное ищет дом/.test(l));
      const it = decisionItems24().find(i => i.ref.kind === 'street79');
      out.item = it ? { title: it.title, note: it.note, exp: it.expires - s.clock.ticks, id: it.ref.id === f.id } : null;
      out.cls = noticeClass277.street79;
      out.rec = !!decisionRecord24({ kind: 'street79', id: f.id }) && decisionActive24({ kind: 'street79', id: f.id });
      // Пункт открывает то же окно, что раздел «Животные дома».
      openDecision24('street79', f.id);
      out.open = { title: $('#modal h2')?.textContent, labels: __labels(), text: $('#modal p')?.textContent };
      const cash = s.cash; __click('Забрать домой');
      out.placed = { status: f.status, pets: s.pets.length, paid: Math.round(cash - s.cash) };
      out.itemAfter = decisionItems24().some(i => i.ref.kind === 'street79');
      out.nan = __nan();
      return out;
    });
    check(r4.reported && r4.status0 === 'checking' && !r4.item0, '4. «Сообщить» — служба проверяет, пункта пока нет', r4);
    check(r4.status === 'available' && r4.item && r4.item.title === 'Животное из вашего района' && /Хозяина не нашли/.test(r4.item.note) && r4.item.id, '4. хозяина не нашли — пункт «Животное из вашего района» в «Ожидают ответа»', r4.item);
    check((r4.item && r4.item.exp === r4.until && r4.until >= 3 && r4.until <= 4), '4. срок пункта — прежние 4 месяца (до q.until)', [r4.item, r4.until]);
    check(r4.logOut.length === 1 && !/Животные дома/.test(r4.logOut[0]) && /Хозяина не нашли/.test(r4.logOut[0]), '4. запись «Животное ищет дом» не отсылает в раздел «Животные дома»', r4.logOut);
    check((r4.cls === 'ordinary' && r4.rec), '4. noticeClass277.street79 = ordinary; запись и активность пункта', [r4.cls, r4.rec]);
    check((r4.open.title === 'Животное из вашего района' && r4.open.labels.includes('Забрать домой') && r4.open.labels.includes('Оставить на попечении службы')), '4. пункт открывает streetHome79 с «Забрать домой»', r4.open);
    check((r4.placed.status === 'placed' && r4.placed.pets === 1 && r4.placed.paid > 0 && !r4.itemAfter), '4. «Забрать домой» из пункта — питомец дома, пункт ушёл', r4.placed);
    check(!(r4.nan || []).length, '4. NaN нет', r4.nan);
    // «×» откладывает по теме; срок ответа службы выходит — пункт тихо уходит.
    const r4b = await ev(pg, () => {
      s.cash = c().cost * 30; __close(); s.pets = []; delete petFamily79().find;
      __open(__stray({ id: 'd2', owner: false })); __click('Сообщить местной службе'); __month();
      const f = __find(), id = f.id, out = { before: decisionItems24().some(i => i.ref.kind === 'street79') };
      out.mode = dismissKind59({ kind: 'street79', id });
      quickDismiss59('street79', id);
      out.hidden = !decisionItems24().some(i => i.ref.kind === 'street79');
      out.topic = typeof topic270 === 'function' ? topic270({ kind: 'street79', id }, f) : 'нет';
      for (let i = 0; i < 5; i++) __month();
      out.status = __find().status; out.gone = !decisionItems24().some(i => i.ref.kind === 'street79');
      return out;
    });
    if (!BASE) {
      check(r4b.before && r4b.mode === 'snooze' && r4b.hidden && r4b.topic === 'street79', '4. «×» — отложить на 3 месяца по теме street79', r4b);
      check(r4b.status === 'shelter' && r4b.gone, '4. срок вышел — животное у службы, пункта нет', r4b);
    }

    // ---------- 5. Фраза о прошлом питомце и мысль ----------
    const r5 = await ev(pg, () => {
      s.cash = c().cost * 30; __close(); delete petFamily79().find; finance39().rehomed = [];
      const t = s.clock.ticks, out = {}, text = () => $('#modal p')?.textContent || '';
      const dead = (kind, ago, name) => ({ id: 'dead' + name, kind, name, sex38: 'm', alive: false, died2771: t - ago, notes: [], months: 100, life: 100 });
      s.pets = []; __open(__stray({ id: 'e0', kind: 'cat' })); out.none = text();
      s.pets = [dead('cat', 5, 'Рыжик')]; __open(__stray({ id: 'e1', kind: 'cat' })); out.dead = text(); __open(__stray({ id: 'e1', kind: 'cat' })); out.deadAgain = text();
      s.pets = [dead('cat', 30, 'Рыжик')]; __open(__stray({ id: 'e2', kind: 'cat' })); out.old = text();
      s.pets = [dead('dog', 5, 'Бобик')]; __open(__stray({ id: 'e3', kind: 'cat' })); out.otherKind = text();
      // Вернувшийся к хозяину.
      s.pets = []; finance39().rehomed = [{ id: 'gone1', kind: 'cat', name: 'Мурка', sex38: 'f', alive: true, rehomed39: { tick: t - 3, year: s.year, country: s.country, owner27539: true } }];
      __open(__stray({ id: 'e4', kind: 'cat' })); out.returned = text();
      finance39().rehomed = [{ id: 'gone2', kind: 'cat', name: 'Мурка', alive: true, rehomed39: { tick: t - 3, year: s.year, country: s.country } }];
      __open(__stray({ id: 'e5', kind: 'cat' })); out.givenAway = text();
      finance39().rehomed = [];
      // Мысль 277.1 о питомце (скучание по умершему).
      const st = thoughts2771();
      const mourn = { src: 'pet', key: 'pet:deadК', petId: 'deadК', text: 'Скучаю по нашей кошке.', id: 'th900', t, exp: t + 2 };
      s.pets = [{ ...dead('cat', 40, 'К'), id: 'deadК', died2771: t - 40 }]; st.cur = mourn;
      out.thoughtValid = !!current2771();
      __open(__stray({ id: 'e6', kind: 'dog' })); out.thought = text();
      // Забрать — мысль снимается.
      __open(__stray({ id: 'e7', kind: 'cat' })); out.thoughtText2 = text();
      out.click = __click('Забрать к себе, пока ищут хозяина');
      out.afterCur = !!thoughts2771().cur; out.own = thoughts2771().own['pet:deadК'] > t + 50;
      out.nan = __nan();
      return out;
    });
    const likeRe = /Чем-то похожа на питомца, которого вы потеряли, — Рыжик\.|Вы сразу вспомнили: Рыжик\.|Невольно вспоминается Рыжик\./;
    const wantRe = /Вы давно думали о новом питомце\.|Дом без питомца давно кажется слишком тихим\.|Вы давно скучаете по тому, кто встречал бы вас у двери\./;
    const base = 'Во дворе вы заметили кошку без видимого хозяина.';
    check(r5.none === base, '5. без прошлого питомца и мысли фразы нет', r5.none);
    if (!BASE) {
      check(likeRe.test(r5.dead) && r5.dead.startsWith(base), '5. умер кот того же вида (5 мес.) — фраза с кличкой', r5.dead);
      check(r5.dead === r5.deadAgain, '5. выбор фразы устойчив (зерно жизни), окно открывается тем же текстом', [r5.dead, r5.deadAgain]);
      check(r5.old === base, '5. питомец умер 30 месяцев назад — фразы нет', r5.old);
      check(r5.otherKind === base, '5. умер питомец другого вида — фразы нет', r5.otherKind);
      check(/Мурка\.$/.test(r5.returned) && r5.returned.startsWith(base), '5. питомец, вернувшийся к хозяину (3 мес. назад), — фраза с кличкой', r5.returned);
      check(r5.givenAway === base, '5. переданный в приют по своей воле — фразы нет', r5.givenAway);
      check(r5.thoughtValid && wantRe.test(r5.thought) && r5.thought.startsWith('Во дворе вы заметили собаку'), '5. висит мысль 277.1 о питомце — фраза о новом питомце', [r5.thoughtValid, r5.thought]);
      check(r5.click && !r5.afterCur && r5.own, '5. «Забрать к себе» снимает мысль и не даёт ей вернуться по тому же питомцу', r5);
      check(!r5.nan.length, '5. NaN нет', r5.nan);
    } else check(r5.thought === 'Во дворе вы заметили собаку без видимого хозяина.', '5. (BASE) без файла фразы нет', r5.thought);

    // ---------- 6. Случайные числа игры не тратятся ----------
    const r6 = await ev(pg, () => {
      s.cash = c().cost * 30; __close(); delete petFamily79().find; s.pets = [{ id: 'deadZ', kind: 'cat', name: 'Зайка', sex38: 'f', alive: false, died2771: s.clock.ticks - 4, notes: [], months: 100, life: 100 }];
      thoughts2771().cur = { src: 'pet', key: 'pet:deadZ', petId: 'deadZ', text: 'Скучаю.', id: 'th901', t: s.clock.ticks, exp: s.clock.ticks + 2 };
      const R = Math.random; let n = 0; Math.random = () => { n++; return R(); };
      try {
        __open(__stray({ id: 'f1', kind: 'cat' }));
        const win = n; closeModal();
        petFamily79().find = { id: 'f2', status: 'available', until: s.clock.ticks + 3, country: s.country, city: residenceCity(), kind: 'cat', type: 'street79' };
        decisionItems24(); decisionRecord24({ kind: 'street79', id: 'f2' }); openDecision24('street79', 'f2');
        return { win, all: n };
      } finally { Math.random = R; __close(); }
    });
    check(r6.win === 0 && r6.all === 0, '6. окно с фразой и пункт «Ожидают ответа» не тратят случайные числа игры', r6);

    check(!errors.length, '1–6. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
