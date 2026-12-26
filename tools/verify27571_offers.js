// Проверки сборки 275.71 (fixes27571.js, fixes27571-win.js): предложение, на которое нужно ответить, — окном и пунктом
// «Ожидают ответа», а не строкой «ответ доступен в разделе …» в «Истории».
// node tools/verify27571_offers.js; BASE=1 — без файлов 275.71 (сценарии должны упасть); INF=off — без индекса 294.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const T0 = Date.now();
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + String(extra).slice(0, 600) : '')); };

async function page(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27571(-win)?\.js[^"]*"><\/script>/g, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed: +(process.env.SEED || 27571) });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await helpers(pg);
  return { pg, errors };
}
async function helpers(pg) {
  await pg.evaluate(() => {
    window.__born = (country, startAge = '18') => {
      if (window.__detBirth) __detBirth(27571);
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', startAge); set('name', ''); set('familyHousehold131', 'both');
      start();
      try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = [];
      if (window.__detAfter) __detAfter();
    };
    // Взрослый 30 лет с тремя годами опыта в «Прикладных технологиях» — профиль докладчика, без работы (неделя свободна).
    window.__speaker = () => {
      __born('ru', '18');
      const shift = 12; s.age += shift; s.year += shift; s.birthYear = s.year - s.age; s.clock.ticks += shift * 12;
      s.cash = countries.ru.cost * 2; s.job = null;
      const p = professions16.find(p => p.field === 'computing');
      path16().experience.jobs[p.id] = 40;
      const st = conferenceState197(); st.last = -100; st.offer = null;
      render(); if ($('#modal').open) closeModal();
      return p.id;
    };
    // Приглашение «наверняка»: тот же conferenceMonth197, бросок — 0.
    window.__forceConf = () => {
      const f = conferenceMonth197;
      conferenceMonth197 = function (...a) { const r = Math.random; Math.random = () => 0.001; try { return f.apply(this, a); } finally { Math.random = r; conferenceMonth197 = f; } };
    };
    window.__items = () => decisionItems24().map(d => (d.ref && d.ref.kind) + ':' + d.title + ' · ' + d.note);
    window.__modal = () => ({ open: $('#modal').open, title: ($('#modal h2') || {}).textContent || '', text: $('#modal').innerText.replace(/\s+/g, ' '),
      buttons: [...document.querySelectorAll('#modal .options button')].map(b => ({ label: (typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim(), off: b.disabled, why: b.querySelector('.why273')?.textContent || '' })) });
    window.__clickLabel = label => {
      const opts = [...document.querySelectorAll('#modal .options button')];
      const i = opts.findIndex(b => ((typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim()) === label);
      if (i < 0) return false; opts[i].click(); return true;
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);

  // 1. Ход месяца: приглашение приходит окном (через шлюз) и пунктом, в «Истории» нет «ответ доступен в разделе».
  const a = await pg.evaluate(() => {
    __speaker(); __forceConf();
    const n0 = s.log.length;
    s.clock.running = false; advanceMonth();
    const offer = conferenceState197().offer;
    const seen = [];
    // Окна, которые пришли раньше, закрываем ответом «первая доступная кнопка», пока не дойдём до приглашения.
    for (let k = 0; k < 12 && $('#modal').open; k++) {
      const m = __modal(); seen.push(m.title);
      if (m.title === 'Приглашение с докладом') break;
      const b = [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled);
      if (b) b.click(); else closeModal();
    }
    const m = __modal();
    const held = (s.director277?.g?.held || []).some(q => q && q.type === 'conf27571');
    const queued = s.pending.some(q => q.type === 'conf27571');
    return { offer: offer && { status: offer.status, title: offer.title, ends: offer.ends }, ticks: s.clock.ticks, m, seen, held, queued,
      items: __items(), logs: s.log.slice(0, s.log.length - n0 + 5).map(e => e.title + ': ' + e.text) };
  });
  check(a.offer && a.offer.status === 'available', '1. приглашение пришло (conferenceMonth197)', JSON.stringify(a.offer));
  check(!a.logs.some(t => /в разделе|ответ доступен/.test(t)), '1. в «Истории» нет «ответ доступен в разделе …»', JSON.stringify(a.logs.filter(t => /доклад/i.test(t))));
  check(a.m.open && a.m.title === 'Приглашение с докладом' || a.held || a.queued, '1. окно «Приглашение с докладом» пришло (или ждёт в шлюзе)', JSON.stringify([a.m.title, a.seen, a.held, a.queued]));
  check(a.items.some(x => x.startsWith('conf27571:Приглашение с докладом')), '1. пункт «Ожидают ответа» — приглашение с докладом', JSON.stringify(a.items));
  check(!a.items.some(x => x.startsWith('pending:')) || !a.items.some(x => /Событие с выбором/.test(x)), '1. окно в очереди — не второй пункт «Событие с выбором»', JSON.stringify(a.items));

  // 2. Окно: условия и кнопки.
  const b = await pg.evaluate(() => {
    if (!$('#modal').open || ($('#modal h2') || {}).textContent !== 'Приглашение с докладом') {
      const q = s.pending.find(q => q.type === 'conf27571') || (s.director277?.g?.held || []).find(q => q && q.type === 'conf27571');
      if ($('#modal').open) closeModal();
      if (q) { s.pending = s.pending.filter(x => x !== q); s.pending.unshift(q); resolvePending(); }
      else { const it = decisionItems24().find(i => i.ref.kind === 'conf27571'); if (it) openDecision24(it.ref.kind, it.ref.id); }
    }
    return __modal();
  });
  const labels = b.buttons.map(x => x.label);
  check(b.title === 'Приглашение с докладом', '2. окно открыто', b.title);
  check(['Принять — подготовить доклад', 'Отказаться', 'Позже'].every(l => labels.includes(l)), '2. кнопки «Принять — подготовить доклад» / «Отказаться» / «Позже»', JSON.stringify(labels));
  check(/2 мес\. по 3 ч\/нед/.test(b.text) && /Гонорар/i.test(b.text) && /Ответить/i.test(b.text) /* 562: регистр «Масла» */ && /до конца/.test(b.text), '2. в окне — подготовка 2 мес. по 3 ч, гонорар, срок ответа', b.text.slice(0, 400));
  check(!/в разделе/.test(b.text), '2. окно без «в разделе»', b.text.slice(0, 300));

  // 3. «Принять» — доклад в подготовке, запись «Доклад в подготовке», пункт уходит.
  const c = await pg.evaluate(() => {
    const n0 = s.log[0];
    const ok = __clickLabel('Принять — подготовить доклад');
    const m = __modal();
    const t = s.clock.tasks.find(t => t.kind === 'conference197' && t.state !== 'cancelled');
    const added = []; for (const e of s.log) { if (e === n0) break; added.push(e.title + ': ' + e.text); }
    return { ok, m: m.open ? m.title : '', status: conferenceState197().offer?.status, task: !!t, invited: t?.invited197, hours: t?.hours, added, items: __items(), queued: s.pending.some(q => q.type === 'conf27571') };
  });
  check(c.ok && c.status === 'accepted' && c.task && c.invited && c.hours === 3, '3. «Принять» — приглашение принято, дело «доклад» 3 ч/нед.', JSON.stringify(c));
  check(c.added.some(t => /^Доклад в подготовке: .+Два месяца подготовки по 3 ч/.test(t)), '3. запись «Доклад в подготовке»', JSON.stringify(c.added));
  check(!c.items.some(x => x.startsWith('conf27571')) && !c.queued, '3. пункт и окно ушли', JSON.stringify(c.items));

  // 4. Отказ: запись «Без доклада», пункта нет.
  const d = await pg.evaluate(() => {
    s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'conference197');
    const st = conferenceState197(); st.offer = { ...conferenceTerms197(conferenceProfile197()), status: 'available' };
    if ($('#modal').open) closeModal();
    const it = decisionItems24().find(i => i.ref.kind === 'conf27571');
    if (it) openDecision24(it.ref.kind, it.ref.id);
    const n0 = s.log[0];
    __clickLabel('Отказаться');
    const added = []; for (const e of s.log) { if (e === n0) break; added.push(e.title + ': ' + e.text); }
    return { status: st.offer.status, added, items: __items() };
  });
  check(d.status === 'declined' && d.added.some(t => /^Без доклада: .+вы отказались/.test(t)), '4. «Отказаться» — запись «Без доклада»', JSON.stringify(d));
  check(!d.items.some(x => x.startsWith('conf27571')), '4. после отказа пункта нет', JSON.stringify(d.items));

  // 5. Неделя не сходится — окно 276, а не «Проверьте подготовку…»; «Взять всё равно» принимает приглашение.
  const e = await pg.evaluate(() => {
    const st = conferenceState197(); st.offer = { ...conferenceTerms197(conferenceProfile197()), status: 'available' };
    const f = week276; week276 = function (...a) { const L = f.apply(this, a); return { ...L, free: -20 }; };
    try {
      if ($('#modal').open) closeModal();
      if (typeof confMenu27571 === "function") confMenu27571();
      __clickLabel('Принять — подготовить доклад');
    } finally {}
    return new Promise(res => setTimeout(() => {
      const m = __modal();
      const take = __clickLabel('Взять всё равно');
      week276 = f;
      res({ m: m.title, labels: m.buttons.map(b => b.label), take, status: st.offer.status, task: s.clock.tasks.some(t => t.kind === 'conference197' && t.state !== 'cancelled') });
    }, 30));
  });
  check(/Неделя не сходится/.test(e.m), '5. часов не хватает — «Неделя не сходится»', JSON.stringify(e));
  check(e.take && e.status === 'accepted' && e.task, '5. «Взять всё равно» — доклад в подготовке', JSON.stringify(e));

  // 6. Старое сохранение: висящее приглашение без окна в очереди — пункт после открытия, окна задним числом нет; «×» — до срока.
  const f = await pg.evaluate(() => {
    s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'conference197');
    const st = conferenceState197(); st.offer = { ...conferenceTerms197(conferenceProfile197()), status: 'available' };
    s.pending = []; if ($('#modal').open) closeModal();
    save(); if (typeof flushSave264 === 'function') flushSave264();
    return { id: s.saveId || s.id || null, ends: st.offer.ends, ticks: s.clock.ticks };
  });
  await pg.evaluate(() => typeof store304 !== 'undefined' && store304.idle ? store304.idle() : null);
  await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&s.age>=18", null, { timeout: 60000 });
  await helpers(pg);
  const g = await pg.evaluate(() => {
    if (window.__detAfter) __detAfter();
    const items = __items(), m = __modal();
    const it = decisionItems24().find(i => i.ref.kind === 'conf27571');
    let until = null;
    if (it) { quickDismiss59(it.ref.kind, it.ref.id); until = notices59().snoozed[it.ref.kind + ':' + it.ref.id]; }
    return { items, modal: m.open ? m.title : '', pending: s.pending.map(q => q.type), until, after: __items(), ticks: s.clock.ticks };
  });
  check(g.items.some(x => x.startsWith('conf27571:')), '6. старое сохранение: пункт «Приглашение с докладом» после открытия', JSON.stringify(g.items));
  check(g.modal !== 'Приглашение с докладом' && !g.pending.includes('conf27571'), '6. окна задним числом нет', JSON.stringify([g.modal, g.pending]));
  check(g.until != null && g.until <= f.ends - 2 && !g.after.some(x => x.startsWith('conf27571:')), '6. «×» прячет пункт, но не дальше месяца до срока', JSON.stringify([g.until, f.ends, g.after]));

  // 7. Пункты без прежнего пункта: передержка, вязка, гражданство; кнопка открывает прежнее окно.
  const h = await pg.evaluate(() => {
    const out = {};
    /* 275.75: просит тот, кто живёт отдельно и держит своего питомца */
    const friend = (() => { const p = person('Друг', 30, 'f', s.country); s.people.push(p); return p; })();
    friend.country = s.country; friend.city18 = residenceCity(); friend.privateCash = 1e7;
    estates58().pets.push({ id: 'rec27571', owner: friend.id, status: 'owned', pet: { id: 'npc27571', kind: 'cat', name: 'Мурка', sex38: 'f', alive: true, months: 30, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1 } });
    const q = makeSittingOffer38(friend, 'cat', 2);
    out.sit = __items().filter(x => x.startsWith('sitting27571:'));
    const it = decisionItems24().find(i => i.ref.kind === 'sitting27571');
    if (it) { openDecision24(it.ref.kind, it.ref.id); out.sitModal = __modal().title; closeModal(); }
    // Гражданство семьи: документы готовы, нужно согласие.
    const par = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role)); if (par) { par.country = s.country; par.alive = true; }
    s.citizenships = (s.citizenships || []).filter(c => c !== s.country);
    ensureFamily17().citizenship231 = { ...(ensureFamily17().citizenship231 || {}), arrivalAge: 8, application: { status: 'consent', country: s.country, due: s.clock.ticks, parentId: par && par.id } };
    out.cit = __items().filter(x => x.startsWith('citizen27571:'));
    // Переехал взрослым (не семейное оформление) — пункта нет; гражданство уже есть — пункта нет; родителя в стране нет — пункта нет.
    const C = ensureFamily17().citizenship231;
    C.arrivalAge = 25; out.citAdult = __items().filter(x => x.startsWith('citizen27571:')).length; C.arrivalAge = 8;
    s.citizenships.push(s.country); out.citHave = __items().filter(x => x.startsWith('citizen27571:')).length; s.citizenships.pop();
    const pc = par && par.country; if (par) par.country = 'zz'; out.citNoPar = __items().filter(x => x.startsWith('citizen27571:')).length; if (par) par.country = pc;
    const ic = decisionItems24().find(i => i.ref.kind === 'citizen27571');
    if (ic) { openDecision24(ic.ref.kind, ic.ref.id); out.citModal = __modal().title; out.citText = __modal().text; out.citButtons = __modal().buttons.map(b => b.label); closeModal(); }
    ensureFamily17().citizenship231.application.status = 'completed';
    out.citAfter = __items().filter(x => x.startsWith('citizen27571:'));
    // Вязка: питомец-кошка своей породы с предложением.
    const pet = makePet291({ key: 'v27571', kind: 'cat', sex38: 'f', months: 30, owner: 'player', keeper: 'player', payer: 'player', source: 'shelter' });
    pet.breed38 = 'siamese';
    pet.breeding80 = { enabled: true, next: s.clock.ticks + 4, offer: { id: 'match-27571', kind: 'cat', breed38: pet.breed38, sex38: 'm', owner: 'Сосед', name: 'Барсик', months: 30, country: s.country, city: residenceCity(), expires: s.clock.ticks + 4 } };
    out.breed = __items().filter(x => x.startsWith('breed27571:'));
    out.breedOk = typeof breedingOffer80 === 'function' && !!breedingOffer80(pet) && canBreed79(pet);
    const ib = decisionItems24().find(i => i.ref.kind === 'breed27571');
    if (ib) { openDecision24(ib.ref.kind, ib.ref.id); out.breedModal = __modal().title; closeModal(); }
    s.pets = s.pets.filter(p => p !== pet);
    return out;
  });
  check(h.sit.length === 1 && /^sitting27571:Передержка · /.test(h.sit[0]), '7. просьба о передержке — пункт «Передержка · кличка»', JSON.stringify(h.sit));
  check(/^Передержка · /.test(h.sitModal || ''), '7. пункт открывает прежнее окно передержки', h.sitModal);
  check(h.cit.length === 1 && /^citizen27571:Гражданство семьи · .*нужно ваше согласие/.test(h.cit[0]), '7. гражданство семьи: «нужно ваше согласие» — пункт «Гражданство семьи · …»', JSON.stringify(h.cit));
  check(h.citAdult === 0 && h.citHave === 0 && h.citNoPar === 0, '7. гражданство: не семейное оформление, гражданство уже есть, родителя в стране нет — пункта нет', JSON.stringify([h.citAdult, h.citHave, h.citNoPar]));
  check(!/Упрощённые правила игры/.test(h.citText || ''), '7. «Гражданство семьи» без служебной строки', (h.citText || '').slice(0, 200));
  check(h.citModal === 'Гражданство семьи' && h.citButtons.includes('Согласиться на оформление'), '7. пункт открывает «Гражданство семьи»', JSON.stringify([h.citModal, h.citButtons]));
  check(!h.citAfter.length, '7. оформлено — пункта нет', JSON.stringify(h.citAfter));
  check(!h.breedOk || h.breed.length === 1 && /^breed27571:Вязка · /.test(h.breed[0]) && /^Предложение о вязке · /.test(h.breedModal || ''), '7. предложение о вязке — пункт и прежнее окно', JSON.stringify(h));

  // 8. Тексты записей о предложениях: переписываются в конце хода месяца, к записи без кнопки — ссылка на решение.
  const k = await pg.evaluate(() => {
    const samples = [
      ['Работодатель предлагает новые условия', 'Повышение зарплаты. Можно принять или отклонить в разделе текущей работы. До согласия условия не меняются.'],
      ['Есть предложение об условиях работы', 'Откройте «Обязанности и условия». До вашего согласия ничего не меняется.'],
      ['Родители предлагают временную помощь', 'Мама: 100/мес. на полгода. Ответьте в разделе семейных соглашений; без согласия перевода не будет.'],
      ['Семья предложила условия', 'Помощь: 100/мес. на 6 мес. Примите или отклоните в семейных соглашениях. До согласия платежей нет.'],
      ['Компания предлагает оплату образования', 'Бакалавриат · 50% стоимости. Требуется принять условия в разделе «Образование за счёт компании».'],
      ['Предложение по творческому проекту', 'Обложка · заказ: условия доступны в разделе «Портфолио и заказы». Принять можно в течение трёх месяцев.'],
      ['Заказчик вернулся', 'Ника предлагает новую работу. Обложка. Условия нужно принять отдельно.'],
      ['Приглашение в новый проект', 'После работы «А» вам предложили проект «Б». Ответить можно в разделе «Портфолио и заказы».'],
      ['Приглашение в смежный проект', 'Работа «А» привлекла внимание. В «Портфолио и заказах» появилось предложение «Б».'],
      ['Предложение о зачислении', 'Университет · Право. Результат в разделе заявок.'],
      ['Приглашение на собеседование', 'Юрист · Москва. Ответ в разделе работы.'],
      ['Семейные документы готовы', 'Вы уже совершеннолетний персонаж. Подтвердите оформление в разделе «Гражданство семьи».'],
      ['Предложение о вязке', 'Мурка · кандидат той же породы. Ответить можно в меню животных.'],
      ['Просится в труппу · Ия', '«Театр» · после рецензий Ия просится в труппу: опытная актриса. Ответить можно в окне «Труппа» до мая 2090.'],
      ['Предложено продление договора', 'Работодатель предлагает ещё 12 месяцев. Примите предложение в напоминаниях до окончания договора.']];
    const f = autonomousMonth;
    autonomousMonth = function (...a) { const r = f.apply(this, a); for (const [t, x] of samples) log(t, x, 'Работа', true); return r; };
    const head = s.log[0];
    if ($('#modal').open) closeModal(); s.pending = [];
    if (s.director277) s.director277.y = null; // 277: годовой лимит записей — проверка пишет за месяц больше
    s.clock.running = false;
    try { advanceMonth(); } finally { autonomousMonth = f; }
    const got = []; for (const e of s.log) { if (e === head) break; if (samples.some(([t]) => t === e.title)) got.push({ title: e.title, text: e.text, ref: e.decision24 || e.offer23 || null }); }
    // Все образцы — и напрямую (правило записи), без лимитов режиссёра.
    const direct = samples.map(([t, x]) => { const e = { title: t, text: x }; try { tidyEntry27571(e); } catch (err) { e.err = String(err); } return e; });
    return { got, n: samples.length, direct };
  });
  const badD = k.direct.filter(x => x.err || /в разделе|Откройте|ответ доступен|принять отдельно|в напоминаниях|в меню животных|в окне «Труппа»|Портфолио и заказах/.test(x.text));
  check(!badD.length, '8. все образцы: правила убирают отсылки «в разделе …»', JSON.stringify(badD));
  check(k.direct.every(x => !/\s{2}|\.\.|^\s|\s$/.test(x.text)), '8. тексты без двойных пробелов и «..»', JSON.stringify(k.direct.map(x => x.text)));
  check(k.got.length >= Math.ceil(k.n / 2), '8. записи-образцы попали в «Историю»', k.got.length + ' из ' + k.n);
  const bad = k.got.filter(x => /в разделе|Откройте|ответ доступен|принять отдельно|в напоминаниях|в меню животных|в окне «Труппа»|Портфолио и заказах/.test(x.text));
  check(k.got.length && !bad.length, '8. в текстах нет отсылок «в разделе …»', JSON.stringify(bad));
  const tr = k.direct.find(x => /^Просится в труппу/.test(x.title));
  check(!tr || /Ответить — до мая 2090\.$/.test(tr.text), '8. труппа — «Ответить — до …»', tr && tr.text);
  const cit = k.direct.find(x => x.title === 'Семейные документы готовы');
  check(cit && /только с вашего согласия/.test(cit.text), '8. гражданство — текст по смыслу', cit && cit.text);

  // 9. Отрисовка и пункты не пишут в s и не тратят случайные числа.
  const r9 = await pg.evaluate(() => {
    const st = conferenceState197(); st.offer = { ...conferenceTerms197(conferenceProfile197()), status: 'available', ends: s.clock.ticks + 3 };
    delete notices59().snoozed['conf27571']; for (const k of Object.keys(notices59().snoozed)) if (k.startsWith('conf27571')) delete notices59().snoozed[k];
    if ($('#modal').open) closeModal();
    render();
    const before = JSON.stringify(s);
    const r = Math.random; let used = 0; Math.random = () => { used++; return r(); };
    try { render(); decisionItems24(); render(); } finally { Math.random = r; }
    return { same: JSON.stringify(s) === before, used, items: __items().filter(x => x.startsWith('conf27571')).length };
  });
  check(r9.same, '9. отрисовка не пишет в s');
  check(r9.used === 0, '9. отрисовка не тратит случайные числа', r9.used);
  check(r9.items === 1, '9. пункт приглашения на месте', r9.items);

  // 10. Порядок пунктов: мысль 277.1 — в конце, прежние пункты не переставлены; без права работать — «без гонорара».
  const r10 = await pg.evaluate(() => {
    const base = (typeof base27571 !== 'undefined' ? base27571.decisionItems24 : decisionItems24)().map(i => i.ref.kind + ':' + i.ref.id);
    const all = decisionItems24().map(i => i.ref.kind + ':' + i.ref.id);
    const kept = all.filter(k => base.includes(k));
    const th = all.map((k, i) => k.startsWith('thought2771') ? i : -1).filter(i => i >= 0);
    const notTh = all.map((k, i) => k.startsWith('thought2771') ? -1 : i).filter(i => i >= 0);
    const p16 = permission16; permission16 = (cc, w) => w === 'work' ? false : p16(cc, w);
    let note = '', hint = '';
    try {
      note = (decisionItems24().find(i => i.ref.kind === 'conf27571') || {}).note || '';
      if ($('#modal').open) closeModal(); if (typeof confMenu27571 === 'function') { confMenu27571(); hint = __modal().text; closeModal(); }
    } finally { permission16 = p16; }
    return { same: JSON.stringify(kept) === JSON.stringify(base), thoughtsLast: !th.length || !notTh.length || Math.min(...th) > Math.max(...notTh), note, hint, all };
  });
  check(r10.same, '10. свои пункты вставлены, прежние не переставлены', JSON.stringify(r10.all));
  check(r10.thoughtsLast, '10. мысль 277.1 — в конце списка', JSON.stringify(r10.all));
  check(/без гонорара — нет права работать в стране/.test(r10.note) && !/гонорар 0/.test(r10.note) && !/гонорар 0/.test(r10.hint), '10. без права работать — «без гонорара», не «гонорар 0»', r10.note);

  // 11. Тексты записей: старые записи (до хода) не переписываются и ссылок не получают; rollYear внутри месяца — без своей отрисовки.
  const r11 = await pg.evaluate(() => {
    const old = { title: 'Предложение о зачислении', text: 'Старый университет · Право. Результат в разделе заявок.', tag: 'Образование', uiId: 'old27571' };
    s.log.splice(3, 0, old);
    const f = autonomousMonth;
    autonomousMonth = function (...a) { const r = f.apply(this, a); log('Предложение о зачислении', 'Новый университет · Право. Результат в разделе заявок.', 'Образование', true); return r; };
    if ($('#modal').open) closeModal(); s.pending = [];
    if (s.director277) s.director277.y = null;
    const rr = render; let renders = 0; window.render = function (...a) { renders++; return rr.apply(this, a); };
    const ry = window.rollYear; let inner = 0;
    s.clock.running = false;
    try { advanceMonth(); inner = renders; renders = 0; transact('year', rollYear); } finally { autonomousMonth = f; window.render = rr; }
    const fresh = s.log.find(e => e.title === 'Предложение о зачислении' && /Новый университет/.test(e.text));
    return { oldText: old.text, oldRef: !!(old.decision24 || old.offer23), fresh: fresh && fresh.text, yearRenders: renders };
  });
  check(r11.oldText === 'Старый университет · Право. Результат в разделе заявок.' && !r11.oldRef, '11. запись до хода не переписана и ссылку не получила', JSON.stringify(r11));
  check(!r11.fresh || !/в разделе/.test(r11.fresh), '11. новая запись хода — без «в разделе»', r11.fresh);

  check(!errors.length, 'ошибок страницы нет', JSON.stringify(errors.slice(0, 5)));
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1: без файлов 275.71)' : ''}${process.env.INF === 'off' ? ' · INF=off' : ''} · ${Math.round((Date.now() - T0) / 1000)} с`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
