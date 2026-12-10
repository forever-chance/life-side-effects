// Проверки сборки 275.59 (fixes27559.js): питомцы и поездки — «странные блоки».
// 1) «Отпуск дома» с собакой: ни одного окна ухода, «Запланировать отдых» не серая, отпуск проходит; отпуск дома, который
//    прежние сборки поставили на паузу из-за питомцев, в начале месяца начинается;
// 2) настоящая поездка: выбор ухода — окно один раз, после выбора причина уходит, поездка едет, списано ровно по карточке;
// 3) память выбора (s.trips272) не перебивает уход домочадцев: «Оставить близкому» и «Зоогостиница», выбранные, когда дома
//    никого не было, при партнёре дома — «Дома с домочадцами», без денег и без «нет действующего согласия близкого»;
//    гостиница, выбранная при партнёре дома, помнится; близкий после отказа (пауза полгода) не вспоминается;
// 4) приглашение, где всё оплачивает приглашающий, а денег нет только на зоогостиницу, — причина называет питомца и ведёт
//    к выбору ухода; после договорённости с близким кнопка согласия живая;
// 5) приглашение или черновик, собранные до появления питомца, — без «Состав питомцев изменился»;
// 6) командировка с собакой: у «Согласиться» — уход и цена, после согласия паузы «Поездка ожидает решения» нет, при отъезде
//    списано ровно столько;
// 7) чужие питомцы (собака мамы, кошка партнёра) и питомец, который живёт не с вами, поездку не трогают.
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27559_trips.js   (BASE=1 — без fixes27559.js)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 278: детерминизм — без него раздел 3 мигал и на main
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };

async function page(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="fixes27559\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    window.__calm = () => { if ($('#modal').open) closeModal(); s.pending = []; if (s.clock) s.clock.running = false; };
    window.__born = (country = 'nl', startAge = '18') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
      set('country', country); set('startAge', startAge); set('gender', 'f'); set('familyOrigin17', 'local'); set('familyHousehold131', 'two');
      if (window.__detBirth) __detBirth(); start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      __calm(); s.namesake270 = { on: false, at: 0, done: true };
    };
    // Взрослый без работы, живёт один в съёмной квартире, родители в другом городе: дома никто не остаётся.
    window.__base = () => {
      __born(); s.age = 30; s.cash = 5e6; s.job = null; activateHome(); moveHome('rent', cities[s.country][0], 'center');
      for (const q of parents17()) q.city18 = cities[s.country][3];
      if (s.incidents56) s.incidents56.injury = null; s.illness = null; s.trips272 = undefined; __calm();
      /* 278: происшествия (incidents56 «Рекс пропал») в этих проверках только мешают — пул пуст */ if (typeof incidentPool56 === 'function') incidentPool56 = () => [];
    };
    window.__opts = () => [...document.querySelectorAll('#modal button')].map(b => (b.disabled ? '[x] ' : '') + b.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
    window.__need = () => [...document.querySelectorAll('#modal .need273 .fix273, #modal .ready272 .ready272-item')].map(e => e.textContent.replace(/\s+/g, ' ').trim());
    window.__title = () => document.querySelector('#modal h2')?.textContent || '';
    window.__click = src => { const re = new RegExp(src); const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => re.test(b.textContent.replace(/\s+/g, ' '))); if (!b) return false; b.click(); return true; };
    window.__adult = (role, age, trust = 90, gender = 'f') => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); p.inner.trust = trust; p.inner.strain = 5; p.bond = Math.max(p.bond || 0, trust); return p; };
    window.__partner = () => { const P = __adult('Партнер', 31, 95, 'm'); Object.assign(P, { bond: 90, partnerSince: s.year, cohabit: true }); P.inner.affection = 90; return P; };
    window.__pet = (name, kind = 'dog') => { const roll = shelterRoll38(kind); placePet79({ ...roll, id: 'pet-' + name, kind, name, sex38: 'm', months: 30 }, 'shelter', 0); return s.pets.find(p => p.name === name); };
    window.__trip = (i = 0, extra = {}) => ({ country: s.country, city: cities[s.country].filter(c => c !== residenceCity())[i], days: 7, comfort: 'simple', companion: null, party53: [], pay53: 'all', ...extra });
    window.__stay = () => ({ country: s.country, city: residenceCity(), days: 7, comfort: 'standard', stayHome86: true, party53: [], pay53: 'all' });
    window.__plans = d => { const x = journeyDraft57(d); return (x.journey57.pets || []).map(q => ({ pet: s.pets.find(p => p.id === q.pet)?.name, mode: q.mode, fee: journeyPetFee57(x, q) })); };
    window.__month = (n = 1) => { for (let i = 0; i < n; i++) { __calm(); if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} } __calm(); advanceMonth(); } __calm(); };
    window.__titles = [];
    const real = show; show = function (title, ...r) { window.__titles.push(String(title)); return real.call(this, title, ...r); };
    window.__petWins = () => __titles.filter(x => /^(Питомцы на время поездки|На время поездки · |Кого попросить|Присмотр · )/.test(x));
    window.__runTrip = t => { const seen = []; for (let i = 0; i < 3; i++) { __month(1); seen.push(t.status + (t.hold57 ? ':hold' : '')); } return seen; };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);
  const ev = (fn, arg) => pg.evaluate(fn, arg);
  try {
    // ---------- 1. Отпуск дома ----------
    const a = await ev(() => {
      __base(); __pet('Рекс'); __titles.length = 0;
      const d = __stay(); const why = travelWhy52(d);
      travelDraftMenu52(d); const need = __need(), opts = __opts();
      const tryFix = __click('Питомцы и присмотр');
      const after = __title();
      __calm(); travelDraftMenu52(d);
      const booked = __click('^Запланировать отдых'); __calm();
      const t = travel52().trips.at(-1), cash0 = s.cash;
      const seen = t ? __runTrip(t) : [];
      return { why, need, opts, tryFix, after, booked, seen, wins: __petWins(), care: s.pets[0]?.tripCare57 || null, extra: t?.journey57?.quote?.extra57 || 0, plans: t?.journey57?.pets?.length ?? null };
    });
    check(!a.why.length && !a.need.length, 'отпуск дома с собакой: причин «не хватает» нет', a);
    check(a.opts.some(o => o === 'Запланировать отдых'), 'отпуск дома: «Запланировать отдых» не серая', a.opts);
    check(!a.tryFix && a.after === 'Отпуск дома', 'отпуск дома: кнопки ухода за питомцами нет', a);
    check(a.booked && a.seen.includes('completed') && !a.seen.some(x => /hold/.test(x)), 'отпуск дома запланирован и прошёл без паузы', a.seen);
    check(!a.wins.length, 'отпуск дома: ни одного окна ухода за питомцами', a.wins);
    check(!a.care && !a.extra && a.plans === 0, 'отпуск дома: денег за уход нет, питомец не «на передержке»', a);

    const a2 = await ev(() => {
      __base(); __pet('Рекс'); const d = __stay();
      const ok = bookTravel52(d); const t = travel52().trips.at(-1);
      if (!t) return { ok, fail: 'не забронировалось' };
      t.hold57 = { created: s.clock.ticks, reason: 'Состав питомцев изменился; пересмотрите уход' }; t.departure = s.clock.ticks + 1;
      return { ok, seen: __runTrip(t) };
    });
    check(a2.seen && a2.seen.includes('completed'), 'отпуск дома на паузе из-за питомцев (старое сохранение) начинается сам', a2);

    // ---------- 2. Настоящая поездка: окно выбора один раз ----------
    const b = await ev(() => {
      __base(); __pet('Рекс'); __titles.length = 0;
      travelDraftMenu52(__trip());
      const steps = [__click('^Питомцы и присмотр'), __click('^Рекс'), __click('^Взять с собой')];
      const back = __title(), need = __need(), card = document.querySelector('#modal')?.innerText || '';
      const fee = journeyPetFee57(journeyDraft57({ ...__trip(), journey57: { route: 'public', car: null, pets: [] } }), { pet: s.pets[0].id, mode: 'bring' });
      const booked = __click('^Запланировать'); __calm();
      const t = travel52().trips.at(-1), cash0 = s.cash;
      const seen = t ? __runTrip(t) : [];
      const paid = (ensureFamily17().ledger || []).filter(e => e.key === 'expense23:' + t?.id || e.key === 'group-trip53:' + t?.id).flatMap(e => e.parts).filter(x => x.payer === 'player').reduce((n, x) => n + x.amount, 0);
      return { steps, back, need, booked, plan: t?.journey57?.pets?.map(q => q.mode), seen, wins: __petWins(), fee: t?.fee, paid };
    });
    check(b.steps.every(Boolean) && /^Поездка · /.test(b.back) && !b.need.length, 'поездка: уход выбран — вернулись к поездке, причин нет', b);
    check(b.wins.length === 2 && b.wins[0] === 'Питомцы на время поездки', 'поездка: окна ухода — по одному разу (список, питомец)', b.wins);
    check(b.booked && b.plan?.[0] === 'bring' && b.seen.includes('completed') && !b.seen.some(x => /hold/.test(x)), 'поездка с выбранным уходом запланирована и прошла', b);
    check(Math.abs(b.paid - b.fee) < 1e-6 && b.fee > 0, 'поездка: при отъезде списано ровно цена с карточки', [b.paid, b.fee]);

    // ---------- 3. Память выбора и домочадцы ----------
    const c = await ev(() => {
      __base(); const pet = __pet('Рекс'); const F = __adult('Друг', 30, 95, 'f');
      const keep = Math.random; Math.random = () => 0.01;
      let d = journeyDraft57(__trip());
      try { tripAskAll272(d, F.id, [pet.id]); } finally { Math.random = keep; }
      __calm();
      const ag = journeys57().agreements.filter(q => q.pet === pet.id && q.person === F.id).at(-1);
      d.journey57.pets = [{ pet: pet.id, mode: 'relative', helper: F.id, agreement: ag?.id, manual62: true }];
      const ok = bookTravel52(d); const t = travel52().trips.at(-1); __runTrip(t);
      const mem = s.trips272?.pets?.[pet.id]?.mode;
      const P = __partner();
      const d2 = __trip(1); const plans = __plans(d2), why = travelWhy52(d2);
      travelDraftMenu52(d2); const need = __need(); __calm();
      return { ok, ag: ag?.status, mem, plans, why, need, partner: P.name };
    });
    check(c.ok && c.mem === 'relative', 'память: в прошлой поездке Рекс был у близкого', c);
    check(c.plans[0]?.mode === 'household' && c.plans[0]?.fee === 0, 'память «у близкого» при партнёре дома — «Дома с домочадцами», бесплатно', c.plans);
    check(!c.why.some(w => /согласия близкого/.test(w)) && !c.need.some(w => /согласия близкого/.test(w)), 'память «у близкого» при партнёре дома — без «нет действующего согласия близкого»', c);

    const c2 = await ev(() => {
      __base(); const pet = __pet('Рекс');
      const ok = bookTravel52(journeyDraft57(__trip())); const t = travel52().trips.at(-1); __runTrip(t);
      const mem = s.trips272?.pets?.[pet.id]?.mode;
      const P = __partner(); const p1 = __plans(__trip(1));
      // Гостиница, выбранная при партнёре дома, помнится.
      const d = journeyDraft57(__trip(1)); d.journey57.pets = [{ pet: pet.id, mode: 'hotel', helper: null, agreement: null, manual62: true, auto59: false }];
      const ok2 = bookTravel52(d); const t2 = travel52().trips.at(-1); __runTrip(t2);
      const p2 = __plans(__trip(2));
      return { ok, mem, p1, ok2, p2 };
    });
    check(c2.ok && c2.mem === 'hotel' && c2.p1[0]?.mode === 'household', 'память «гостиница» (дома никого не было) при партнёре дома — уход домочадцев', c2);
    check(c2.ok2 && c2.p2[0]?.mode === 'hotel', 'гостиница, выбранная при партнёре дома, в следующей поездке помнится', c2);

    const c3 = await ev(() => {
      __base(); const pet = __pet('Рекс'); const F = __adult('Друг', 30, 95, 'f');
      s.trips272 = { version: 1, pets: { [pet.id]: { mode: 'relative', helper: F.id, tick: s.clock.ticks } }, bulk: null };
      const z = journeys57(); z.retry[pet.id + ':' + F.id] = s.clock.ticks + 6;
      z.agreements.push({ id: 'ag-ref', key: 'x:' + pet.id + ':' + F.id, plan: 'x', pet: pet.id, person: F.id, days: 7, country: s.country, city: residenceCity(), status: 'refused', roll: .9, created: s.clock.ticks, expires: s.clock.ticks + 12 });
      const plans = __plans(__trip()), why = travelWhy52(__trip());
      return { plans, why };
    });
    check(c3.plans[0]?.mode !== 'relative' && !c3.why.some(w => /согласия близкого/.test(w)), 'близкий, который отказал (пауза полгода), в новом черновике не вспоминается', c3);

    // ---------- 4. Приглашение: денег нет только на зоогостиницу ----------
    const d4 = await ev(() => {
      __base(); const P = __partner(); const pet = __pet('Рекс'); const F = __adult('Друг', 35, 95, 'f'); s.cash = 0;
      const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8;
      const q = offerTravel53(P, 'gift'); if (!q) return { fail: 'нет приглашения' };
      travelInviteMenu53(q.id); const need = __need(), opts = __opts();
      const fixed = __click('^Рекс: .*Выбрать уход'); const t1 = __title(); const o1 = __opts();
      const keep = Math.random; Math.random = () => 0.01;
      let asked; try { asked = __click('^Попросить · ' + F.name); } finally { Math.random = keep; }
      __calm(); travelInviteMenu53(q.id); const need2 = __need(), opts2 = __opts(); __calm();
      return { need, opts, fixed, t1, o1, asked, need2, opts2, plan: invite53(q.id)?.journey57?.pets?.map(p => p.mode) };
    });
    check(!d4.fail && d4.need.length === 1 && /^Рекс: на зоогостиницу не хватает/.test(d4.need[0]) && /Выбрать уход$/.test(d4.need[0]), 'приглашение: причина называет питомца и ведёт к выбору ухода', d4);
    check(!d4.need.some(w => /На выбранный бюджет|на вашу часть/.test(w)), 'приглашение: без общего «На выбранный бюджет не хватает доступных средств»', d4.need);
    check(d4.fixed && /^На время поездки · Рекс/.test(d4.t1), 'кнопка причины открывает уход за Рекс', [d4.t1, d4.o1]);
    check(d4.asked && !d4.need2.length && d4.opts2.some(o => o === 'Согласиться и запланировать'), 'после договорённости с близким кнопка согласия живая', d4);

    // ---------- 5. Новый питомец после приглашения или черновика ----------
    const e5 = await ev(() => {
      __base(); const F = __adult('Друг', 30, 95, 'f');
      const x = familyTravel53(); x.lastOffer = -100; x.hosts = {}; x.invitations = []; s.clock.ticks += 8;
      const q = offerTravel53(F, 'gift'); if (!q) return { fail: 'нет приглашения' };
      travelInviteMenu53(q.id); __calm();
      const d = journeyDraft57(__trip());
      __pet('Рекс');
      return { inv: travelWhy52({ ...q.draft, invite53: q.id }), draft: travelWhy52(d) };
    });
    check(!e5.fail && !e5.inv.some(w => /Состав питомцев/.test(w)), 'приглашение до появления питомца — без «Состав питомцев изменился»', e5);
    check(!e5.draft?.some(w => /Состав питомцев/.test(w)), 'черновик до появления питомца — без «Состав питомцев изменился»', e5);

    // ---------- 6. Командировка ----------
    const f6 = await ev(() => {
      __base(); __pet('Рекс');
      const prof = professions16.find(p => p.field === 'computing');
      s.job = { title: prof.title, employer: 'Контур', professionId: prof.id, salary: c().wage, tenure: 1, format: 'office', language: country16[s.country][0], allowedCountries: [s.country], workplace: { country: s.country, city: residenceCity(), area: 'center' } };
      s.workHours = 40; const co = company18(); co.budget = 1e6; co.months = 12;
      events54().business.push({ id: 'bo-59', employer: co.id, home: s.country, homeCity: residenceCity(), country: s.country, city: cities[s.country].filter(c => c !== residenceCity())[0], days: 3, comfort: 'standard', companion: null, fee: 500, purpose: 'Встреча с клиентами', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3, visaRoll: .5 });
      businessOfferMenu54('bo-59'); const opts = __opts();
      const yes = __click('^Согласиться'); __calm();
      const t = travel52().trips.at(-1); const fee = t?.journey57?.quote?.extra57 || 0;
      const seen = t ? __runTrip(t) : [];
      const paid = (ensureFamily17().ledger || []).filter(e => e.key === 'expense23:journey57:' + t?.id).flatMap(e => e.parts).filter(x => x.payer === 'player').reduce((n, x) => n + x.amount, 0);
      return { opts, yes, fee, money: money(fee), seen, paid };
    });
    check(f6.opts.some(o => /^Согласиться.*в зоогостинице.*за ваш счёт/.test(o)), 'командировка: у «Согласиться» — уход и цена', f6.opts);
    check(f6.yes && !f6.seen.some(x => /hold/.test(x)) && f6.seen.includes('completed'), 'командировка с собакой — без паузы «Поездка ожидает решения»', f6.seen);
    check(f6.fee > 0 && f6.opts.some(o => o.includes(f6.money)), 'командировка: цена на кнопке = уход в плане', f6);
    check(Math.abs(f6.paid - f6.fee) < 1e-6, 'командировка: при отъезде за уход списано ровно столько', [f6.paid, f6.fee]);

    // ---------- 7. Чужие питомцы ----------
    const g7 = await ev(() => {
      __born(); s.age = 22; s.cash = 5e6; s.job = null; if (s.incidents56) s.incidents56.injury = null; s.illness = null;
      const mom = parents17().find(p => p.role === 'Мать');
      makePet291({ key: 'm59', kind: 'dog', owner: mom.id, keeper: mom.id, payer: mom.id });
      const momTrip = __trip(0, { party53: [mom.id] });
      const r1 = { live: livePets57().length, why: travelWhy52(momTrip).filter(w => /Рекс|питом|уход/i.test(w)) };
      __base(); const P = __partner();
      makePet291({ key: 'p59', kind: 'cat', owner: P.id, keeper: P.id, payer: P.id });
      const both = __trip(0, { party53: [P.id] });
      const r2 = { live: livePets57().length, why: travelWhy52(both).filter(w => /питом|уход/i.test(w)), fee: quoteJourney57(journeyDraft57(both)).extra57 };
      return { r1, r2 };
    });
    check(g7.r1.live === 0 && !g7.r1.why.length, 'собака мамы (живёте у родителей) поездку не трогает', g7.r1);
    check(g7.r2.live === 0 && !g7.r2.why.length && !g7.r2.fee, 'кошка партнёра (едете вместе) поездку не трогает, денег нет', g7.r2);

    check(!errors.length, 'ошибок на странице нет', errors.slice(0, 3));
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
