// Проверки сборки 275.10 (fixes27510.js и строка «275.10» в конце expansion95.js). Игра раздаётся с диска, сервер не нужен:
//   node tools/verify27510_fixes.js          (BASE=1 — без fixes27510.js и без строки 275.10 в expansion95.js:
//                                             видно, что проверки ловят старое поведение)
// • Расходы и зарплаты: таблица «зарплата города / расходы одиночки за год» (комната и самая дешёвая квартира) по всем
//   25 странам; Турция и Египет — в коридоре остальных 23 стран; profile поздних стран в той же валюте, что зарплаты
//   (курс profile не дальше 25% от курса economy97); уровень расходов в евро и каталог домов не сдвинулись; плата за
//   учёбу в Турции — от новой tuition (её читают при загрузке). 24 месяца в Стамбуле и Каире у работника с обычной
//   зарплатой города: без NaN и ошибок, деньги не уходят в минус.
// • Покупка жилья с переездом в своём городе: партнёр, с которым живёте, переезжает с вами (ипотека на вас, покупка
//   целиком без банка), в окне «Переезжаете вдвоём»; живёте порознь — не переезжает; покупка в другом городе — как
//   раньше (вместе только по заявке вдвоём).
// • Снятые с производства модели — только с пробегом: «новое» предложение — с пробегом, не моложе лет с конца выпуска,
//   в списке новых — «только с пробегом»; старое новое предложение не купить; нынешние модели — новые; купленная
//   машина не меняется.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);
const COUNTRIES = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
const LATE = ['it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];

function helpers() {
  window.__still = () => { s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
  window.__month = (n = 1) => { for (let i = 0; i < n; i++) { s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} } s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); } s.pending = []; if ($('#modal').open) closeModal(); __still(); };
  window.__flat = t => String(t || '').replace(/\s+/g, ' ').trim();
  window.__card = () => {
    const d = document.getElementById('modal');
    if (!d || !d.open) return null;
    const lbl = b => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
    const btn = b => ({ label: lbl(b), hint: __flat([...b.querySelectorAll('small:not(.why273)')].map(x => x.textContent).join(' · ')), disabled: b.disabled });
    return {
      title: d.querySelector('h2')?.textContent || '',
      top: Object.fromEntries([...d.querySelectorAll('.top273 .row273')].map(r => [r.querySelector('dt')?.textContent || '', __flat(r.querySelector('dd')?.textContent || '')])),
      all: [...d.querySelectorAll('.options button')].map(btn),
      text: __flat(d.textContent)
    };
  };
  window.__nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 7 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk({ cash: s.cash, debts: s.debts, properties: s.properties, transport56: s.transport56, finance43: s.finance43, family54: s.family54, job: s.job, housing: s.housing }, 's', 0); return bad; };
  window.__listing = (kind, price, city = residenceCity()) => { const m = market41('buy', kind, city); const q = m.listings.find(q => !housingState41().used.includes(q.id)); if (price) q.purchase = price; return q; };
  window.__worker = salary => { s.job = s.job || generateJob(); s.job.salary = salary; s.job.workplace = null; s.creditBlockedUntil = 0; for (const d of s.debts) if (d.type === 'bill32') d.balance = 0; };
  window.__partner = (occupation = 'Инженер') => { const p = person('Партнер', s.age, s.gender === 'm' ? 'f' : 'm', s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.occupation = occupation; p.careerVariety = true; p.privateCash = 1e7; p.inner ??= { trust: 80, strain: 5 }; p.inner.trust = 80; s.people.push(p); family54().agreements[p.id] = householdDefault54(p); return p; };
  window.__apart = () => s.log.some(e => e.title === 'Живёте раздельно');
}

async function page(browser, { country = 'ca', seed = 27510, width = 390, height = 844 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27510\.js[^"]*"><\/script>/g, ''));
    if (BASE && rel === 'expansion95.js') body = Buffer.from(body.toString('utf8').replace(/^\/\* 275\.10:.*$/m, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    try { localStorage.clear(); } catch (e) {}
  });
  await pg.evaluate(helpers);
  await pg.evaluate(() => __still());
  return { pg, ctx, errors };
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg);
const sp = t => String(t ?? '').replace(/\s+/g, ' ').trim();
const fmt = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('fixes27510.js');
    /* 275.12: между fixes27510.js и windows273.js могут стоять следующие точечные сборки 275.x (fixes27512.js) */
    check(i > 0 && order[i - 1] === 'fixes2759.js' && order.indexOf('windows273.js') > i && order.slice(i + 1, order.indexOf('windows273.js')).every(f => /^fixes275\d+(-[a-z]+)*\.js$/ /* 275b: и таблицы fixes27522-data, -circle-data */.test(f)), 'подключение: fixes27510.js — сразу после fixes2759.js, перед windows273.js (между ними — только fixes275N.js)', order.slice(i - 2, i + 3));
    check(/<script src="fixes27510\.js\?v=27[5-9][.\d]*"/.test(html) && /<script src="expansion95\.js\?v=27[5-9]\.(1\d|[2-9]\d)[.\d]*"/.test(html), 'подключение: ?v=275.10 или новее у fixes27510.js и expansion95.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes27510.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()), 'офлайн: fixes27510.js в offline-assets.json, список по порядку');
    /* 275.12: кэш поднимается следующими сборками — не ниже 275.10 */
    /* 277a: имя кэша бывает с буквой шага */ check(/'life-offline-(3\d\d|27[5-9]|2[89]\d)[.\da-z]*'/ /* 282: и 28x */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').split('\n')[2] || ''), 'офлайн: кэш поднят (life-offline-275.x и новее)');
    const src = fs.readFileSync(path.join(ROOT, 'fixes27510.js'), 'utf8').replace(/\/\/[^\n]*/g, '');
    check(!/resolvePending\s*=|s\.pending\s*=|s\.pending\.(push|unshift|splice)/.test(src), 'очередь: fixes27510.js не трогает s.pending и resolvePending');
  }

  // ---------- 1. Зарплаты и расходы по 25 странам ----------
  const table = [];
  for (const k of COUNTRIES) {
    const { pg, ctx, errors } = await page(browser, { country: k });
    const r = await ev(pg, () => {
      s.age = 30; for (const a of agreements21().agreements) a.status = 'ended';
      const city = residenceCity(), wage = Math.round(vacancyWage97(s.country, city));
      __worker(wage); s.cash = c().cost * 5; activateHome();
      const snap = JSON.stringify(s), out = {};
      for (const kind of ['room', 'flat']) {
        s = JSON.parse(snap);
        const ls = market41('rent', kind, city).listings.filter(q => validListing41(q, 'rent')).sort((a, b) => a.rent - b.rent);
        const ok = rentHouse41(ls[0]); if ($('#modal').open) closeModal(); s.pending = [];
        out[kind] = ok ? monthlyBudget().cost * 12 : NaN;
      }
      s = JSON.parse(snap);
      const e = typeof expansion95 !== 'undefined' ? expansion95[s.country] : null;
      return { k: s.country, city, cur: c().currency, wage, room: out.room, flat: out.flat, cost: c().cost, eur: c().cost / fxRates86[s.country], fxProfile: e ? e.fx : fxRates86[s.country], fxGame: fxRates86[s.country], house: e ? e.profile.cost / e.fx : null };
    });
    r.rRoom = r.wage / r.room; r.rFlat = r.wage / r.flat;
    table.push(r);
    check(Number.isFinite(r.rRoom) && Number.isFinite(r.rFlat) && errors.length === 0, 'расходы, ' + r.k + ': расчёт конечный, без ошибок', { r, errors });
    await ctx.close();
  }
  console.log('note страна · город · зарплата города в год · расходы одиночки в год: комната (зарплата / расходы) · самая дешёвая квартира (зарплата / расходы)');
  for (const r of table) console.log('note   ' + r.k + ' · ' + r.city + ' · ' + fmt(r.wage) + ' ' + r.cur + ' · ' + fmt(r.room) + ' (' + r.rRoom.toFixed(2) + ') · ' + fmt(r.flat) + ' (' + r.rFlat.toFixed(2) + ')');
  {
    const other = table.filter(r => !['tr', 'eg'].includes(r.k));
    const lo = { room: Math.min(...other.map(r => r.rRoom)), flat: Math.min(...other.map(r => r.rFlat)) }, hi = { room: Math.max(...other.map(r => r.rRoom)), flat: Math.max(...other.map(r => r.rFlat)) };
    note('коридор остальных 23 стран: комната ' + lo.room.toFixed(2) + '–' + hi.room.toFixed(2) + ', квартира ' + lo.flat.toFixed(2) + '–' + hi.flat.toFixed(2));
    for (const k of ['tr', 'eg']) {
      const r = table.find(r => r.k === k);
      check(r.rRoom >= lo.room && r.rRoom <= hi.room && r.rFlat >= lo.flat && r.rFlat <= hi.flat, 'расходы, ' + r.city + ': зарплата / расходы одиночки — в коридоре остальных стран (комната ' + r.rRoom.toFixed(2) + ', квартира ' + r.rFlat.toFixed(2) + ')', { r, lo, hi });
      check(r.rRoom > 1, 'расходы, ' + r.city + ': на обычную зарплату города можно снимать комнату и жить без долгов', r);
    }
    const t = table.find(r => r.k === 'tr'), e = table.find(r => r.k === 'eg');
    check(Math.abs(t.eur / 8500 - 1) < .01 && Math.abs(e.eur / 4500 - 1) < .01, 'расходы в евро прежние: Турция ≈ 8 500 €, Египет ≈ 4 500 € в год (менялась только валюта)', { tr: t.eur, eg: e.eur });
    check(Math.abs(t.house / 8500 - 1) < 1e-9 && Math.abs(e.house / 4500 - 1) < 1e-9, 'каталог домов (расходы / курс profile) не сдвинулся', { tr: t.house, eg: e.house });
    const far = table.filter(r => LATE.includes(r.k) && Math.abs(r.fxProfile / r.fxGame - 1) > .25).map(r => r.k + ': ' + r.fxProfile + ' против ' + r.fxGame);
    check(!far.length, 'поздние страны: profile в той же валюте, что зарплаты и курс игры (расхождение курса не больше 25%)', far);
    note('поздние страны, курс profile / курс игры: ' + table.filter(r => LATE.includes(r.k)).map(r => r.k + ' ' + (r.fxProfile / r.fxGame).toFixed(2)).join(', '));
  }
  // Учёба: плата за программы Турции посчитана при загрузке уже от новой tuition.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'tr' });
    const r = await ev(pg, () => {
      const p = programs16.find(p => p.country === 'tr' && p.level === 'bachelor' && p.field !== 'medicine');
      const u = universities16.find(u => u.id === p.university);
      return { fee: p.fee, want: Math.round(countries.tr.tuition * u.price / 12), tuition: countries.tr.tuition, wage: vacancyWage97('tr', p.city) / 12 };
    });
    check(r.fee === r.want && r.fee < r.wage, 'учёба в Турции: плата за программу — от новой tuition (' + r.tuition + ' ₺), меньше месячной зарплаты города', r);
    check(errors.length === 0, 'учёба в Турции: без ошибок', errors);
    await ctx.close();
  }
  // 24 месяца у работника с обычной зарплатой города (комната): без NaN, без вечного минуса.
  for (const k of ['tr', 'eg']) {
    const { pg, ctx, errors } = await page(browser, { country: k });
    const r = await ev(pg, () => {
      s.age = 26; for (const a of agreements21().agreements) a.status = 'ended';
      const city = residenceCity(), wage = Math.round(vacancyWage97(s.country, city));
      __worker(wage); s.cash = c().cost * .5; activateHome();
      const ls = market41('rent', 'room', city).listings.filter(q => validListing41(q, 'rent')).sort((a, b) => a.rent - b.rent);
      rentHouse41(ls[0]); if ($('#modal').open) closeModal(); __still();
      const cash0 = s.cash, line = [];
      let neg = 0;
      for (let i = 0; i < 24; i++) { if (s.job) s.job.salary = Math.max(s.job.salary, wage); else __worker(wage); __month(1); line.push(Math.round(s.cash)); if (s.cash < 0) neg++; }
      return { city, wage, cash0: Math.round(cash0), cash: Math.round(s.cash), neg, line: line.filter((x, i) => i % 6 === 5), debts: s.debts.filter(d => d.balance > 0).map(d => d.type), nan: __nan(), dead: !!s.dead };
    });
    check(!r.nan.length && errors.length === 0 && !r.dead, '24 месяца, ' + r.city + ': без NaN и ошибок', { nan: r.nan, errors });
    check(r.cash > r.cash0 && r.neg === 0, '24 месяца, ' + r.city + ': обычная зарплата (' + r.wage + ' в год), комната — деньги растут, ни одного месяца в минусе', r);
    note('24 месяца, ' + r.city + ': было ' + r.cash0 + ', через 6/12/18/24 мес. ' + r.line.join(' / '));
    await ctx.close();
  }

  // ---------- 2. Покупка жилья с переездом: партнёр ----------
  // 2.1 Ипотека на вас, свой город, живёте вместе — переезжаете вдвоём.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ca' });
    const r = await ev(pg, () => {
      s.age = 34; __worker(150000);
      const p = __partner(); __month(1);
      const q = __listing('flat', 500000); s.cash = 400000;
      mortgageOptions43(q, .3, 30, true); const card = __card(); if ($('#modal').open) closeModal();
      const x = mortgageQuote43(q, .3, 30, true, null);
      const ok = mortgageBuy43(q, .3, 30, true, null);
      const d = s.debts.find(d => d.mortgage43), prop = s.properties.find(x => x.mortgageId43 === d?.id);
      return { name: p.name, fam: card?.top['Семья'] || '', reasons: x?.reasons, ok, mode: s.housing.mode, home: s.housing.propertyId === prop?.id, occupant: s.housing.occupant === p.id, cohabit: p.cohabit, city: p.city18 === residenceCity(), deal: !!householdDeal54(), apart: __apart(), co: d?.coBorrower2759 || null, nan: __nan() };
    });
    check(sp(r.fam).startsWith('Переезжаете вдвоём: ' + r.name + '.'), 'ипотека на вас в своём городе: в карточке «Семья» — «Переезжаете вдвоём: имя»', r.fam);
    check(r.ok && r.mode === 'own' && r.home, 'ипотека на вас в своём городе: оформлена, вы живёте в купленном', r);
    check(r.occupant && r.cohabit && r.city && r.deal && !r.apart, 'ипотека на вас в своём городе: партнёр переехал с вами — живёте вместе, общие расходы остались, без «Живёте раздельно»', r);
    check(r.co === null, 'ипотека на вас: партнёр не становится созаёмщиком', r.co);
    check(!r.nan.length && errors.length === 0, 'ипотека на вас в своём городе: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }
  // 2.2 Покупка целиком без банка, свой город (задание house2759) — переезжаете вдвоём.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ca' });
    const r = await ev(pg, () => {
      s.age = 40; __worker(90000);
      const p = __partner(); __month(1);
      const q = __listing('flat', 400000); s.cash = q.purchase * 1.03 + c().cost * .015 + 5000;
      const queued = queueCashBuy2759(q, true);
      const task = s.clock.tasks.find(t => t.kind === 'queuedAction' && t.action === 'house2759');
      if (task) { s.clock.tasks = s.clock.tasks.filter(t => t !== task); executeCommand05(task); }
      const prop = s.properties.at(-1);
      return { queued, together: task?.payload?.together ?? null, mode: s.housing.mode, home: s.housing.propertyId === prop?.id, occupant: s.housing.occupant === p.id, cohabit: p.cohabit, deal: !!householdDeal54(), apart: __apart(), nan: __nan() };
    });
    check(r.queued && r.mode === 'own' && r.home, 'покупка целиком в своём городе: жильё куплено, вы в нём живёте', r);
    check(r.occupant && r.cohabit && r.deal && !r.apart, 'покупка целиком в своём городе: партнёр переехал с вами, без «Живёте раздельно»', r);
    check(r.together === null, 'покупка целиком: сохранённое задание не переписано (партнёр определяется при выполнении)', r.together);
    check(!r.nan.length && errors.length === 0, 'покупка целиком в своём городе: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }
  // 2.3 Живёте порознь (у партнёра своё жильё) — партнёр не переезжает.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ca' });
    const r = await ev(pg, () => {
      s.age = 34; __worker(150000);
      const p = __partner(); p.cohabit = false; p.separateHome61 = true; delete family54().agreements[p.id]; __month(1);
      p.cohabit = false;
      const q = __listing('flat', 500000); s.cash = 400000;
      mortgageOptions43(q, .3, 30, true); const card = __card(); if ($('#modal').open) closeModal();
      const ok = mortgageBuy43(q, .3, 30, true, null);
      return { name: p.name, fam: card?.top['Семья'] || '', ok, mode: s.housing.mode, occupant: s.housing.occupant === p.id, cohabit: p.cohabit, nan: __nan() };
    });
    check(r.ok && r.mode === 'own' && !r.occupant && !r.cohabit, 'живёте порознь: после покупки с переездом партнёр к вам не переезжает', r);
    check(!sp(r.fam).includes('Переезжаете вдвоём'), 'живёте порознь: в карточке нет «Переезжаете вдвоём»', r.fam);
    check(!r.nan.length && errors.length === 0, 'живёте порознь: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }
  // 2.4 Покупка в другом городе на вас — как раньше: партнёр остаётся по прежнему адресу.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ca' });
    const r = await ev(pg, () => {
      s.age = 34; __worker(150000);
      const p = __partner(); __month(1);
      const other = cities[s.country].find(c => c !== residenceCity());
      const q = __listing('flat', 500000, other); s.cash = 400000;
      mortgageOptions43(q, .3, 30, true); const card = __card(); if ($('#modal').open) closeModal();
      const ok = mortgageBuy43(q, .3, 30, true, null);
      return { name: p.name, other, here: residenceCity(), fam: card?.top['Семья'] || '', ok, mode: s.housing.mode, occupant: s.housing.occupant === p.id, cohabit: p.cohabit, apart: __apart(), nan: __nan() };
    });
    check(r.ok && r.mode === 'own' && r.here === r.other, 'покупка в другом городе: оформлена, вы переехали', r);
    check(!r.occupant && !r.cohabit && r.apart && sp(r.fam).includes(r.name + ' остаётся по прежнему адресу'), 'покупка в другом городе на вас: партнёр остаётся по прежнему адресу (как раньше), это написано в карточке', r);
    check(!r.nan.length && errors.length === 0, 'покупка в другом городе: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  // ---------- 3. Снятые с производства модели ----------
  {
    const ended = { 'Citroën 2CV': ['fr', 1990], 'Lada 2107': ['ru', 2012], 'Fiat 126p (Maluch)': ['pl', 2000], 'Tofaş Şahin': ['tr', 2002], 'SEAT 600': ['es', 1973], 'Zastava Yugo': ['rs', 2008], 'VW Beetle / Vocho': ['mx', 2003], 'Hindustan Ambassador': ['in', 2014], 'Nasr 128': ['eg', 2009], 'Renault 4L': ['ma', 1992], 'Volvo 240': ['no', 1993], 'FSO Polonez': ['pl', 2002], 'Volkswagen Passat B5': ['pl', 2005] };
    const byCountry = {};
    for (const [n, [k, y]] of Object.entries(ended)) (byCountry[k] ||= []).push([n, y]);
    for (const [k, list] of Object.entries(byCountry)) {
      const { pg, ctx, errors } = await page(browser, { country: k });
      const r = await ev(pg, list => {
        s.age = 30; s.cash = 1e12; transportState56().licenses.push(s.country);
        const out = [];
        for (const [name, end] of list) {
          const m = vehicleCatalog56.find(m => m.name === name);
          const q = vehicleOffer56(m.id, false), u = vehicleOffer56(m.id, true);
          out.push({ name, end, year: s.year, used: q.used, same: q.id === u.id, age: q.age, price: q.price, market: carPrice98(m, s.country, true, q.condition, q.age), newPrice: carPrice98(m, s.country, false, 100, 0) });
        }
        vehicleMarket56('car', false); const list0 = __card(); if ($('#modal').open) closeModal();
        const marks = list.map(([name, end]) => ({ name, hint: list0?.all.find(o => o.label === name)?.hint || '' }));
        return { out, marks };
      }, list);
      for (const o of r.out) {
        check(o.used && o.same && o.age >= o.year - o.end && o.price === o.market && o.price < o.newPrice, 'снята с производства ' + o.name + ' (' + k + ', выпуск до ' + o.end + '): только с пробегом, ' + o.age + ' лет, цена ' + o.price + ' — рынок подержанных', o);
      }
      for (const m of r.marks) check(/только с пробегом: снята с производства в \d{4}/.test(m.hint), 'список новых, ' + m.name + ': пометка «только с пробегом: снята с производства в …»', m.hint);
      check(errors.length === 0, 'снятые модели, ' + k + ': без ошибок', errors);
      await ctx.close();
    }
  }
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await ev(pg, () => {
      s.age = 30; s.cash = 1e12; transportState56().licenses.push(s.country);
      const z = transportState56(), lada = vehicleCatalog56.find(m => m.name === 'Lada 2107'), granta = vehicleCatalog56.find(m => m.name === 'Lada Granta');
      // Нынешняя модель — новая.
      const g = vehicleOffer56(granta.id, false);
      // Новое предложение, выставленное до обновления: его не купить.
      const stale = { id: 'vehicle-offer-old', model: lada.id, kind: 'car', used: false, age: 0, condition: 100, price: 600000, country: s.country, city: residenceCity(), created: s.clock.ticks, expires: s.clock.ticks + 3, status: 'available' };
      z.offers.push(stale);
      const why = purchaseWhy56(stale), bought = buyVehicle56(stale.id, false);
      // Купленная машина (как в старом сохранении — новая 2107) не меняется: ни год, ни цена покупки, ни стоимость.
      const v = { id: 'vehicle-old', model: lada.id, kind: 'car', owner: 'player', country: s.country, city: residenceCity(), area: s.housing.area, priceCountry: s.country, paidPrice: 600000, boughtCondition: 100, condition: 100, year: s.year, acquired: s.clock.ticks, status: 'owned', history: [], damage: null, unfunded: false, lastPay: s.clock.ticks };
      z.vehicles.push(v);
      const before = JSON.stringify(v), value0 = vehicleValue56(v);
      vehicleMarket56('car', false); if ($('#modal').open) closeModal(); vehicleOffer56(lada.id, false); vehicleOffer56(lada.id, true);
      __month(1);
      const after = z.vehicles.find(x => x.id === 'vehicle-old');
      // Год до конца выпуска — новая продаётся как новая.
      const year = s.year; s.year = 2010; const early = vehicleOffer56(lada.id, false); s.year = year;
      return { granta: { used: g.used, age: g.age }, why, bought: !!bought, same: after && after.year === v.year && after.paidPrice === 600000 && after.model === lada.id, value0, value1: after ? vehicleValue56(after) : null, before: JSON.parse(before).year, early: { used: early.used, age: early.age }, nan: __nan() };
    });
    check(r.granta.used === false && r.granta.age === 0, 'нынешняя модель (Lada Granta) — продаётся новой', r.granta);
    check(!r.bought && r.why.some(w => /Снята с производства в 2012 году — только с пробегом/.test(w)), 'новое предложение снятой модели, выставленное до обновления, не купить — «Снята с производства в 2012 году — только с пробегом»', r);
    check(r.same && Number.isFinite(r.value1) && r.value1 > 0, 'купленная машина снятой модели в сохранении не меняется: год, цена покупки, модель', r);
    check(r.early.used === false, 'год до конца выпуска (2010, Lada 2107 — до 2012): продаётся новой', r.early);
    check(!r.nan.length && errors.length === 0, 'снятые модели: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  // Машина родителя (seedParentVehicle56): первая бюджетная модель страны; снятая модель — не новее конца выпуска и по
  // цене подержанной такого возраста; нынешняя модель — как раньше (14 лет).
  for (const [k, name, end] of [['ru', 'Lada 2107', 2012], ['pl', 'Fiat 126p (Maluch)', 2000], ['eg', 'Nasr 128', 2009], ['de', 'Volkswagen Polo', null]]) {
    const { pg, ctx, errors } = await page(browser, { country: k });
    const r = await ev(pg, () => {
      const z = transportState56(), p = parents17().find(p => p.alive) || parents17()[0];
      p.alive = true; p.age = Math.max(p.age, 45); p.country = s.country; p.privateCash = 1e12; delete p.vehicleSeeded56;
      z.vehicles = z.vehicles.filter(v => v.owner !== p.id);
      // Сохранённая машина родителя (до обновления) не меняется.
      const old = { id: 'parent-car-old', model: vehicleCatalog56.find(m => m.kind === 'car' && m.roles[s.country] === 0).id, kind: 'car', owner: 'someone-else', country: s.country, city: residenceCity(), area: 'suburb', priceCountry: s.country, paidPrice: 12345, boughtCondition: 67, condition: 67, year: s.year - 14, acquired: s.clock.ticks, status: 'owned', history: [] };
      z.vehicles.push(old); const oldJson = JSON.stringify(old);
      const cash0 = p.privateCash; seedParentVehicle56(p);
      const v = z.vehicles.find(v => v.owner === p.id), m = v && vehicleModel56(v.model);
      return { model: m?.name, year: v?.year, now: s.year, paid: v?.paidPrice, spent: cash0 - p.privateCash, market: m ? carPrice98(m, s.country, true, v.condition, s.year - v.year) : null, value: v ? vehicleValue56(v) : null, oldSame: JSON.stringify(z.vehicles.find(x => x.id === 'parent-car-old')) === oldJson, nan: __nan() };
    });
    if (end) check(r.model === name && r.year <= end && Math.abs(r.paid - r.market) < 1 && Math.abs(r.spent - r.paid) < 1 && r.value <= r.paid, 'машина родителя, ' + k + ': ' + name + ' — не новее ' + end + ' года, цена покупки ' + r.paid + ' = рынок подержанных такого возраста', r);
    else check(r.model === name && r.year === r.now - 14 && Math.abs(r.paid - r.market) < 1, 'машина родителя, ' + k + ': нынешняя модель — как раньше, 14 лет', r);
    check(r.oldSame, 'машина родителя, ' + k + ': сохранённая машина не меняется', r);
    check(!r.nan.length && errors.length === 0, 'машина родителя, ' + k + ': без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
