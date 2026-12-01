// Проверки сборки 275.25 «Выбор жилья» (fixes27525.js; makeHouse41 в housing41.js — параметр opt.size). Игра раздаётся
// с диска, сервер не нужен:
//   node tools/verify27525_housing.js          (BASE=1 — без fixes27525.js: видно, что проверки ловят старое поведение)
//   SHOTS=папка — снимки окна (телефон 390×844 и широкий экран).
// • Подключение: после money2734.js и fixes27514.js; ?v=275.25; в offline-assets.json по порядку.
// • Рынок: 8–12 объявлений на выдачу; квартиры 1–2 комнаты есть во всех 25 странах (где каталог их даёт); число комнат,
//   площадь и цена — из каталога (makeHouse41: цена в коридоре типа или по городу economy97).
// • Фильтры: тип, комнат, бюджет (три наверху), район и город — в «Ещё фильтрах»; каждый реально сужает выдачу.
// • Подборка по семье: одиночка — «1–2 комн.», семья с двумя детьми — «3–4 комн.»; подпись «Подходит для вас: …».
// • Деньги: на карточке «с оформлением» = списание buyHouse41; «в ипотеку: сразу …» = списание mortgageBuy43 с тем же
//   вариантом; «при переезде» = списание rentHouse41; цена в подписи = q.purchase / q.rent.
// • Переезд вдвоём (275.10): ипотека с переездом в своём городе из новой выдачи — партнёр переезжает с вами.
// • Старое сохранение: рынок на 4 объявления (без ключа 27525) не меняется, его объявление можно купить.
// • Телефон 390×844: фильтры и первое объявление целиком на первом экране.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);
const COUNTRIES = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];

function helpers() {
  window.__still = () => { s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__month = (n = 1) => { for (let i = 0; i < n; i++) { s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} } s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); } s.pending = []; if ($('#modal').open) closeModal(); __still(); };
  window.__worker = salary => { s.job = s.job || generateJob(); s.job.salary = salary; s.job.workplace = null; s.creditBlockedUntil = 0; for (const d of s.debts) if (d.type === 'bill32') d.balance = 0; };
  window.__partner = () => { const p = person('Партнер', s.age, s.gender === 'm' ? 'f' : 'm', s.country); p.role = 'Партнер'; p.cohabit = true; p.city18 = residenceCity(); p.occupation = 'Инженер'; p.careerVariety = true; p.privateCash = 1e7; p.inner ??= { trust: 80, strain: 5 }; p.inner.trust = 80; s.people.push(p); family54().agreements[p.id] = householdDefault54(p); return p; };
  window.__kid = age => { const k = person('Ребенок', age, Math.random() < .5 ? 'm' : 'f', s.country); k.role = 'Ребенок'; k.city18 = residenceCity(); k.bio27 = { parents: ['player'] }; s.people.push(k); return k; };
  window.__apart = () => s.log.some(e => e.title === 'Живёте раздельно');
  window.__nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 7 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk({ cash: s.cash, debts: s.debts, properties: s.properties, housing: s.housing, market: s.housingMarket41 }, 's', 0); return bad; };
  // Окно списка объявлений: подписи, подсказки, фильтры.
  window.__list = () => {
    const d = document.getElementById('modal'); if (!d || !d.open) return null;
    const lbl = b => [...b.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim();
    const offers = [...d.querySelectorAll('.options > button')].filter(b => b.classList.contains('offer27525') || b.classList.contains('house-offer41'));
    return {
      title: d.querySelector('h2')?.textContent || '',
      offers: offers.map(b => ({ label: lbl(b), hint: (b.querySelector('small')?.textContent || '').replace(/[   ]+/g, ' '), id: b.dataset.listing || '', near: b.classList.contains('near27525') || b.classList.contains('over27525') })),
      buttons: [...d.querySelectorAll('.options > button')].map(lbl),
      filters: Object.fromEntries([...d.querySelectorAll('.list27525 select')].map(x => [x.getAttribute('aria-label'), { value: x.value, options: [...x.options].map(o => [o.value, o.textContent]) }])),
      main: [...d.querySelectorAll('.main27525 select')].map(x => x.getAttribute('aria-label')),
      more: [...d.querySelectorAll('details.more27525 select')].map(x => x.getAttribute('aria-label')),
      fit: d.querySelector('.fit27525')?.textContent || '',
      count: d.querySelector('.count27525')?.textContent || '',
      text: d.textContent.replace(/\s+/g, ' ')
    };
  };
  window.__pick = (name, value) => { const x = [...document.querySelectorAll('#modal .list27525 select')].find(x => x.getAttribute('aria-label') === name); if (!x) return false; x.value = value; x.dispatchEvent(new Event('change', { bubbles: true })); return true; };
  window.__byId = id => Object.values(housingState41().markets).flatMap(m => m.listings).find(q => q.id === id);
  window.__num = t => Number(String(t).replace(/[^\d,]/g, '').replace(',', '.'));
}

async function page(browser, { country = 'ca', seed = 27525, width = 390, height = 844, base = BASE, start = 25 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (base && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27525\.js[^"]*"><\/script>/g, ''));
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
  await pg.evaluate(age => { __still(); s.age = age; for (const a of agreements21().agreements) a.status = 'ended'; activateHome(); }, start);
  return { pg, ctx, errors };
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg);

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Подключение ----------
  if (!BASE) {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('fixes27525.js');
    check(i > order.indexOf('money2734.js') && i > order.indexOf('fixes27514.js') && order.indexOf('money2734.js') > 0 && i < order.indexOf('bootstrap61.js'), 'подключение: fixes27525.js — после money2734.js и fixes27514.js, перед bootstrap61.js', order.slice(i - 2, i + 2));
    check(/<script src="fixes27525\.js\?v=275\.25"/.test(html) && /<script src="housing41\.js\?v=275\.25"/.test(html), 'подключение: ?v=275.25 у fixes27525.js и housing41.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes27525.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()), 'офлайн: fixes27525.js в offline-assets.json, список по порядку');
    const src = fs.readFileSync(path.join(ROOT, 'fixes27525.js'), 'utf8').replace(/\/\/[^\n]*/g, '');
    check(!/\(\?<[!=]/.test(src), 'Safari: без lookbehind в регулярках');
    check(!/purchase\s*\*\s*\(?\s*\d|rent\s*\*\s*\d/.test(src.replace(/q\.purchase\*1\.03/g, '')), 'цена: в fixes27525.js нет своих формул цены (только q.purchase × 1,03, как buyHouse41)');
  }

  // ---------- 1. Одиночка: выдача, фильтры, деньги ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ca' });
    const r = await ev(pg, () => {
      __worker(90000); s.cash = 60000;
      const out = {};
      purchaseMenu(); out.buy = __list();
      __close(); rentalMenu(); out.rent = __list();
      out.nan = __nan();
      if (typeof fixes27525Base === 'undefined') return out;
      // Фильтры: каждый сужает выдачу.
      const f = {};
      __pick('Тип', 'flat'); f.flat = __list();
      __pick('Тип', 'any'); __pick('Комнат', '3-4'); f.rooms34 = __list();
      __pick('Комнат', 'any'); __pick('Бюджет', 'any'); f.any = __list();
      const levels = f.any.filters['Бюджет'].options.map(o => o[0]).filter(v => /^\d+$/.test(v));
      __pick('Бюджет', levels[0]); f.cheap = __list(); f.cheapCap = Number(levels[0]);
      __pick('Бюджет', 'any'); __pick('Район', 'suburb'); f.suburb = __list();
      __pick('Район', 'any'); const other = cities[s.country].find(c => c !== residenceCity()); __pick('Город', other); f.city = __list(); f.other = other;
      // «К предложениям» из объявления — тот же список с теми же фильтрами.
      __pick('Тип', 'flat'); const before = __list(); housingOfferDetails41(__byId(before.offers[0].id));
      const back = [...document.querySelectorAll('#modal .options button')].find(b => /К предложениям/.test(b.textContent)); back?.click(); f.back = { had: !!back, before: before.offers.map(o => o.id), after: (__list()?.offers || []).map(o => o.id), type: __list()?.filters['Тип'].value, city: __list()?.title };
      out.f = f;
      out.price = {}; for (const k of ['flat', 'cheap', 'rooms34', 'suburb', 'city']) out.price[k] = f[k].offers.map(o => { const q = __byId(o.id); return q ? { kind: q.kind, type: type27525(q), rooms: q.rooms, area: q.area, city: q.city, rent: q.rent, near: o.near } : null; });
      out.nan = __nan();
      return out;
    });
    if (BASE) {
      check(r.buy && r.buy.offers.length >= 8, 'одиночка, покупка: в выдаче 8–12 объявлений', r.buy?.offers.length ?? r.buy?.title);
      check(r.rent && r.rent.filters && r.rent.filters['Тип'], 'одиночка: фильтры наверху', r.rent?.title);
    } else {
      check(r.buy.offers.length >= 8 && r.buy.offers.length <= 12, 'одиночка, покупка: в выдаче 8–12 объявлений', r.buy.offers.length);
      check(r.rent.offers.length >= 8 && r.rent.offers.length <= 12, 'одиночка, аренда: в выдаче 8–12 объявлений', r.rent.offers.length);
      check(JSON.stringify(r.buy.main) === JSON.stringify(['Тип', 'Комнат', 'Бюджет']) && JSON.stringify(r.buy.more) === JSON.stringify(['Район', 'Город']), 'фильтры: тип, комнат и бюджет — наверху; район и город — в «Ещё фильтрах»', { main: r.buy.main, more: r.buy.more });
      check(r.buy.filters['Комнат'].value === '1-2' && r.rent.filters['Комнат'].value === '1-2', 'одиночка: по умолчанию «1–2 комн.»', [r.buy.filters['Комнат'].value, r.rent.filters['Комнат'].value]);
      check(/^Подходит для вас: вы (один|одна) — 1–2 комн\.$/.test(r.buy.fit.trim()), 'одиночка: «Подходит для вас: вы один — 1–2 комн.»', r.buy.fit);
      const rooms = l => l.offers.filter(o => !o.near).map(o => +((o.label.match(/(\d+) комн\./) || [, 1])[1]));
      check(rooms(r.buy).every(n => n >= 1 && n <= 2) && rooms(r.rent).every(n => n >= 1 && n <= 2), 'одиночка: ровно под фильтр — только 1–2 комнаты (не 9-комнатный дом)', { buy: rooms(r.buy), rent: rooms(r.rent) });
      check(!r.buy.offers.some(o => /\b([5-9]|1\d) комн\./.test(o.label)), 'одиночка, покупка: ни одного дома на 5+ комнат', r.buy.offers.map(o => o.label));
      check(r.rent.filters['Тип'].options.some(o => o[0] === 'room') && !r.buy.filters['Тип'].options.some(o => o[0] === 'room'), 'тип: «Комната» — в аренде, не в покупке', [r.rent.filters['Тип'].options, r.buy.filters['Тип'].options]);
      check(r.rent.filters['Тип'].options.some(o => o[0] === 'townhouse'), 'тип: «Таунхаус» есть в Канаде (кирпичный городской таунхаус в каталоге)', r.rent.filters['Тип'].options);
      const p = r.price;
      check(p.flat.length && p.flat.every(x => x.kind === 'flat'), 'фильтр «Тип: Квартира» — только квартиры', p.flat);
      check(p.rooms34.length && p.rooms34.filter(x => !x.near).every(x => x.rooms >= 3 && x.rooms <= 4), 'фильтр «Комнат: 3–4» — 3–4 комнаты', p.rooms34);
      check(p.cheap.length && p.cheap.every(x => x.rent <= r.f.cheapCap), 'фильтр «Бюджет: до N» — аренда не дороже N', { cap: r.f.cheapCap, got: p.cheap.map(x => x.rent) });
      check(p.suburb.length && p.suburb.every(x => x.area === 'suburb'), 'фильтр «Район: Пригород» — только пригород', p.suburb);
      check(p.city.length && p.city.every(x => x.city === r.f.other) && r.f.city.title.includes(r.f.other), 'фильтр «Город» — объявления другого города', { other: r.f.other, title: r.f.city.title });
      check(r.f.back.had && JSON.stringify(r.f.back.before) === JSON.stringify(r.f.back.after) && r.f.back.type === 'flat' && r.f.back.city.includes(r.f.other), '«К предложениям» из объявления — тот же список, фильтры и город на месте', r.f.back);
      check(r.f.any.offers.length >= r.rent.offers.length, 'фильтры «любое» — выдача не меньше подборки', [r.f.any.offers.length, r.rent.offers.length]);
    }
    check(!r.nan.length && !errors.length, 'одиночка: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  // ---------- 2. Семья с двумя детьми ----------
  if (!BASE) {
    const { pg, ctx, errors } = await page(browser, { country: 'de', start: 38 });
    const r = await ev(pg, () => {
      __worker(120000); s.cash = 150000; __partner(); __kid(6); __kid(9); __month(1);
      const out = {};
      purchaseMenu(); out.buy = __list(); __close(); rentalMenu(); out.rent = __list();
      out.nan = __nan(); return out;
    });
    check(r.buy.filters['Комнат'].value === '3-4' && r.rent.filters['Комнат'].value === '3-4', 'семья с двумя детьми: по умолчанию «3–4 комн.»', [r.buy.filters['Комнат'].value, r.rent.filters['Комнат'].value]);
    check(/^Подходит для вас: 2 взрослых и двое детей — 3–4 комн\.$/.test(r.buy.fit.trim()), 'семья: «Подходит для вас: 2 взрослых и двое детей — 3–4 комн.»', r.buy.fit);
    const rooms = l => l.offers.filter(o => !o.near).map(o => +((o.label.match(/(\d+) комн\./) || [, 0])[1]));
    check(rooms(r.buy).length && rooms(r.buy).every(n => n >= 3 && n <= 4) && rooms(r.rent).every(n => n >= 3 && n <= 4), 'семья: ровно под фильтр — 3–4 комнаты, без комнат в квартире', { buy: rooms(r.buy), rent: rooms(r.rent) });
    check(r.buy.offers.length >= 8 && r.buy.offers.length <= 12 && r.rent.offers.length >= 8 && r.rent.offers.length <= 12, 'семья: 8–12 объявлений в покупке и аренде', [r.buy.offers.length, r.rent.offers.length]);
    check(!r.nan.length && !errors.length, 'семья: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  // ---------- 3. 25 стран: рынок ----------
  if (!BASE) {
    const rows = [];
    for (const k of COUNTRIES) {
      const { pg, ctx, errors } = await page(browser, { country: k });
      const r = await ev(pg, () => {
        __worker(vacancyWage97(s.country, residenceCity()) * 1.2); s.cash = c().cost * 3;
        const city = residenceCity(), out = { k: s.country, city };
        for (const op of ['rent', 'buy']) for (const kind of op === 'rent' ? ['room', 'flat', 'house'] : ['flat', 'house']) {
          const m = market41(op, kind, city), ls = m.listings;
          const bad = ls.filter(q => { const r = houseType41(q.catalogId); if (!r) return true; if (q.kind !== 'room' && (q.rooms < r.rooms[0] || q.rooms > r.rooms[1] || q.areaM2 < r.area[0] - 1 || q.areaM2 > r.area[1] + 1)) return true; return !(q.purchase > 0 && q.rent > 0); });
          out[op + ':' + kind] = { n: ls.length, rooms: [...new Set(ls.map(q => q.rooms))].sort((a, b) => a - b), bad: bad.length, valid: ls.every(q => validListing41(q, op)) };
        }
        // «По карману» делением пополам = проверка каждого объявления по отдельности (целиком или ипотека 275.9).
        { const ctx = context27525('buy', city); out.mono = ctx.all.filter(q => fit27525(q, ctx).ok !== !!buyHow27525(q)).length; }
        purchaseMenu(); out.buy = __list().offers.length; out.buyRooms = __list().filters['Комнат'].value; __close();
        rentalMenu(); out.rent = __list().offers.length; __close();
        const r0 = houseCatalog41.filter(r => r.country === s.country && r.kind === 'flat');
        out.minFlat = Math.min(...r0.map(r => r.rooms[0]));
        out.nan = __nan();
        return out;
      });
      r.errors = errors.length;
      rows.push(r);
      await ctx.close();
    }
    const bad = rows.filter(r => Object.keys(r).filter(k => k.includes(':')).some(k => r[k].bad || !r[k].valid || r[k].n < (k.endsWith('room') ? 4 : 8)) || r.nan.length || r.errors);
    check(!bad.length, '25 стран: рынок — до 16 квартир и домов, 10 комнат; комнаты и площадь в пределах типа каталога; все объявления действуют; без NaN и ошибок', bad);
    check(rows.every(r => r.mono === 0), '25 стран: «по карману» (делением пополам по цене) совпадает с проверкой каждого объявления', rows.filter(r => r.mono).map(r => r.k + ':' + r.mono));
    const small = rows.filter(r => !r['buy:flat'].rooms.includes(r.minFlat));
    check(!small.length, '25 стран: в продаже есть квартира с самым маленьким числом комнат, какое даёт каталог страны', small.map(r => r.k + ':' + r['buy:flat'].rooms.join(',') + ' min ' + r.minFlat));
    const few = rows.filter(r => r.buy < 8 || r.buy > 12 || r.rent < 8 || r.rent > 12);
    check(!few.length, '25 стран: одиночке — 8–12 объявлений в покупке и в аренде', few.map(r => r.k + ' ' + r.buy + '/' + r.rent));
    note('выдача (покупка/аренда): ' + rows.map(r => r.k + ' ' + r.buy + '/' + r.rent).join(', '));
  }

  // ---------- 4. Деньги: карточка = списание ----------
  if (BASE) check(false, 'деньги: на карточке новой выдачи — то, что спишут (без fixes27525.js выдачи нет)');
  else {
    const { pg, ctx, errors } = await page(browser, { country: 'ca', start: 34 });
    const r = await ev(pg, () => {
      __worker(140000); s.cash = 2e6; const out = {};
      const snap = JSON.stringify(s);
      purchaseMenu(); __pick('Бюджет', 'any'); __pick('Комнат', 'any'); let L = __list();
      out.buyN = L.offers.length;
      // Покупка целиком: «с оформлением» = списание buyHouse41; цена в подписи = q.purchase.
      const o = L.offers.find(o => /хватает целиком/.test(o.hint)) || L.offers[0], q = __byId(o.id);
      out.cash = { label: __num(o.label.split(' · ').at(-1)), price: Math.round(q.purchase), hint: __num((o.hint.match(/с оформлением ([\d\s  ]+)/) || [])[1] || '') };
      const before = s.cash; out.cash.ok = buyHouse41(q); out.cash.spent = Math.round(before - s.cash);
      __close();
      // Ипотека: «в ипотеку: сразу U, P/мес.» = mortgageBuy43 с вариантом, который проходит.
      s = JSON.parse(snap); __still(); s.cash = 60000;
      purchaseMenu(); __pick('Бюджет', 'fit'); __pick('Комнат', 'any'); L = __list();
      const om = L.offers.find(o => /в ипотеку/.test(o.hint));
      out.mort = { found: !!om };
      if (om) {
        const qm = __byId(om.id), m = om.hint.match(/сразу ([\d\s  ]+)\D+([\d\s  ]+)\D*\/мес/);
        const best = mortgageBest2759(qm, true), b0 = s.cash;
        out.mort.hintUp = __num(m[1]); out.mort.hintPay = __num(m[2]);
        out.mort.ok = mortgageBuy43(qm, best.down, best.years, true);
        const d = s.debts.find(d => d.mortgage43);
        out.mort.spent = Math.round(b0 - s.cash); out.mort.pay = Math.round(d ? d.payment * debtRatio(d) : -1);
      }
      __close();
      // Аренда: «при переезде» = списание rentHouse41; цена в подписи = q.rent.
      s = JSON.parse(snap); __still(); s.cash = 30000;
      rentalMenu(); __pick('Бюджет', 'any'); L = __list();
      const or = L.offers.find(o => /при переезде [\d]/.test(o.hint)) || L.offers[0], qr = __byId(or.id);
      out.rent = { label: __num(or.label.split(' · ').at(-1)), price: Math.round(qr.rent), hint: __num((or.hint.match(/при переезде ([\d\s  ]+)/) || [])[1] || '') };
      const r0 = s.cash; out.rent.ok = rentHouse41(qr); out.rent.spent = Math.round(r0 - s.cash); out.rent.now = Math.round(homeCost());
      __close();
      out.nan = __nan();
      return out;
    });
    {
      check(r.cash.ok && r.cash.label === r.cash.price && Math.abs(r.cash.hint - r.cash.spent) <= 1, 'покупка целиком: цена в подписи = объявление, «с оформлением» = списание buyHouse41', r.cash);
      check(r.mort.found && r.mort.ok && Math.abs(r.mort.hintUp - r.mort.spent) <= 1 && Math.abs(r.mort.hintPay - r.mort.pay) <= 1, 'ипотека: «сразу» и платёж на карточке = списание и платёж mortgageBuy43', r.mort);
      check(r.rent.ok && r.rent.label === r.rent.price && Math.abs(r.rent.hint - r.rent.spent) <= 1 && Math.abs(r.rent.now - r.rent.price) <= 1, 'аренда: цена в подписи = аренда месяца, «при переезде» = списание rentHouse41', r.rent);
    }
    check(!r.nan.length && !errors.length, 'деньги: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  // ---------- 5. Переезд вдвоём (275.10) из новой выдачи ----------
  if (!BASE) {
    const { pg, ctx, errors } = await page(browser, { country: 'ca', start: 34 });
    const r = await ev(pg, () => {
      __worker(150000); const p = __partner(); __month(1); s.cash = 400000;
      purchaseMenu(); __pick('Тип', 'flat'); __pick('Бюджет', 'fit'); const L = __list(); __close();
      const q = __byId(L.offers.find(o => /в ипотеку/.test(o.hint))?.id || L.offers[0].id);
      const best = mortgageBest2759(q, true);
      const ok = best && mortgageBuy43(q, best.down, best.years, true, null);
      const d = s.debts.find(d => d.mortgage43), prop = s.properties.find(x => x.mortgageId43 === d?.id);
      return { ok: !!ok, mode: s.housing.mode, home: s.housing.propertyId === prop?.id, occupant: s.housing.occupant === p.id, cohabit: p.cohabit, deal: !!householdDeal54(), apart: __apart(), nan: __nan() };
    });
    check(r.ok && r.mode === 'own' && r.home, 'вдвоём: ипотека с переездом из новой выдачи оформлена, вы живёте в купленном', r);
    check(r.occupant && r.cohabit && r.deal && !r.apart, 'вдвоём: партнёр переехал с вами (275.10), без «Живёте раздельно»', r);
    check(!r.nan.length && !errors.length, 'вдвоём: без NaN и ошибок', { nan: r.nan, errors });
    await ctx.close();
  }

  // ---------- 6. Старое сохранение: прежний рынок на 4 объявления ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', base: true });
    const raw = await ev(pg, () => { __worker(2e6); s.cash = 5e8; market41('buy', 'flat', residenceCity()); market41('rent', 'flat', residenceCity()); return JSON.stringify(s); });
    await ctx.close();
    const P = await page(browser, { country: 'ru' });
    const r = await ev(P.pg, raw => {
      s = JSON.parse(raw); __still();
      const f = housingState41(), keys = Object.keys(f.markets), before = JSON.stringify(f.markets);
      const old = Object.values(f.markets).find(m => m.operation === 'buy'), q = old.listings[0];
      purchaseMenu(); const L = __list(); __close();
      const kept = JSON.stringify(Object.fromEntries(keys.map(k => [k, f.markets[k]]))) === before;
      const valid = validListing41(q, 'buy'); const ok = buyHouse41(q);
      return { n: old.listings.length, keys: keys.length, kept, valid, ok, newKeys: Object.keys(f.markets).filter(k => k.endsWith('27525')).length, shown: L?.offers.length || 0, nan: __nan() };
    }, raw);
    check(r.n === 4 && r.kept, 'старое сохранение: прежние рынки (4 объявления) лежат как лежали', r);
    check(r.valid && r.ok, 'старое сохранение: уже показанное объявление действует, его можно купить', r);
    if (!BASE) check(r.newKeys >= 2 && r.shown >= 8, 'старое сохранение: новая выдача — под своим ключом, 8–12 объявлений', r);
    check(!r.nan.length && !P.errors.length, 'старое сохранение: без NaN и ошибок', { nan: r.nan, errors: P.errors });
    await P.ctx.close();
  }

  // ---------- 7. Телефон 390×844 и широкий экран ----------
  for (const [w, h] of [[390, 844], [1280, 860]]) {
    const { pg, ctx, errors } = await page(browser, { country: 'ca', width: w, height: h });
    await ev(pg, () => { __worker(90000); s.cash = 60000; purchaseMenu(); });
    await pg.waitForTimeout(250);
    const r = await ev(pg, () => {
      const d = $('#modal'); d.scrollTop = 0;
      const box = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
      const first = d.querySelector('.options > button.offer27525');
      return { vh: innerHeight, vw: innerWidth, filters: box(d.querySelector('.main27525')), first: box(first), modal: box(d), scrollW: document.documentElement.scrollWidth, modalW: d.scrollWidth - d.clientWidth };
    });
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, 'buy-' + w + (BASE ? '-before' : '') + '.png') }); }
    if (BASE) { check(!!r.filters, `экран ${w}×${h}: фильтры наверху`, r); await ctx.close(); continue; }
    check(r.filters && r.first && r.filters.top >= 0 && r.first.bottom <= Math.min(r.vh, r.modal.bottom), `экран ${w}×${h}: фильтры и первое объявление целиком на первом экране`, r);
    check(r.scrollW <= r.vw && r.modalW <= 1, `экран ${w}×${h}: без горизонтальной прокрутки`, r);
    check(!errors.length, `экран ${w}×${h}: без ошибок`, errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
