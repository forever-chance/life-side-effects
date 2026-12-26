// Проверки сборки 288 «Районы, городки и деревни» (districts288-data.js, districts288.js). Игра раздаётся с диска:
//   node tools/verify288_districts.js          (BASE=1 — без файлов 288: видно, что проверки ловят старое поведение)
//   SHOTS=папка — снимки «Жильё и дорога» и объявления в деревне на телефоне 360×740.
// • Подключение: districts288-data.js и districts288.js — перед bootstrap61.js; ?v=288 у правленых; offline-assets, кэш.
// • Данные: 25 стран, у каждого города игры 4–7 районов и cityGeo, вокруг — городки и деревни; districts перечисляет
//   только «Центр» и «Пригород» (старые меню), а называет любой район.
// • Цена: район = цена города × множитель района; деревня дешевле города; на рынке — районы города и места рядом.
// • Старое сохранение: «центр» / «пригород» → район того же класса по зерну, у жилья и его объявления вместе; плата за
//   жильё и стоимость своей недвижимости не меняются; случайные числа игры не тратятся.
// • Деревня: дорога до работы и часы в неделе 276 растут, без машины там, где она почти обязательна, — дольше;
//   «Финансы» = прогноз = факт; переезд за город и обратно — ребёнок и питомец с вами, «Важное» — «Переезд за город» /
//   «Переезд в город»; школьный автобус в неделе ребёнка.
// • Последствия района: шум — усталость, кражи по криминалу, мысли 277.1; климат — по городу (Сочи ≠ Россия).
// • Продолжение жизни 274: район — у дома. Нигде нет NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('note ' + t);

function helpers() {
  window.__still = () => { s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__month = (n = 1) => { for (let i = 0; i < n; i++) { s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} } s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); } s.pending = []; if ($('#modal').open) closeModal(); __still(); };
  window.__worker = salary => { s.job = s.job || generateJob(); s.job.salary = salary; s.job.format = 'near'; s.job.workplace = { country: s.country, city: residenceCity(), area: 'center' }; s.creditBlockedUntil = 0; for (const d of s.debts) if (d.type === 'bill32') d.balance = 0; };
  window.__calm = rand => () => .1 + .89 * rand();
  window.__nan = () => { const bad = []; const walk = (o, p, d) => { if (d > 7 || !o || typeof o !== 'object') return; for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk({ cash: s.cash, mood: s.mood, health: s.health, clock: s.clock, debts: s.debts, properties: s.properties, housing: s.housing, market: s.housingMarket41, d288: s.districts288 }, 's', 0); return bad; };
  window.__randCount = fn => { const r = Math.random; let n = 0; Math.random = function () { n++; return r(); }; try { fn(); } finally { Math.random = r; } return n; };
  window.__road = () => { const L = week276(); const w = L.lines.find(l => l.key === 'work'); return { min: commuteMinutes(), work: w ? w.work : 0, road: w ? w.road : 0 }; };
}

async function page(browser, { country = 'nl', seed = 288, width = 390, height = 844, start = 25 } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="districts288(-data)?\.js[^"]*"><\/script>/g, ''));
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

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];

  // ---------- 0. Подключение ----------
  if (!BASE) {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('districts288-data.js'), j = order.indexOf('districts288.js'), b = order.indexOf('bootstrap61.js');
    check(d > 0 && d < order.indexOf('housing.js') && d > order.indexOf('saves.js') && j < b && j > order.indexOf('fixes27544.js') && j > order.indexOf('prefs2772.js') && j > order.indexOf('fixes27525.js') && j > order.indexOf('thoughts2771.js') && j > order.indexOf('lifestyle282.js'),
      'подключение: districts288-data.js — перед housing.js (сохранение открывается раньше), districts288.js — после prefs2772, fixes27544 и мыслей, перед bootstrap61.js', [order.slice(d - 1, d + 2), order.slice(j - 1, j + 2)]);
    check(/registerDistricts288\(districts\)/.test(fs.readFileSync(path.join(ROOT, 'housing.js'), 'utf8')), 'housing.js записывает районы в districts сразу после объявления таблицы');
    const v = f => new RegExp('<script src="' + f.replace('.', '\\.') + '\\?v=(28[89]|29\\d|[345]\\d\\d|278|275\\.(6[7-9]|[7-9]\\d)|275\\d\\d)[.\\d]*"').test(html); /* 288 и новее (dossier87 — 289) */
    check(['districts288-data.js', 'districts288.js', 'housing.js', 'fixes27525.js', 'thoughts2771.js', 'thoughts2771-data.js', 'prefs2772.js', 'incidents56.js', 'vehicles56.js', 'dossier87.js'].every(v), 'подключение: ?v=288 у новых и правленых файлов');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(assets.includes('districts288-data.js') && assets.includes('districts288.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()) && !/\s/.test(raw), 'офлайн: оба файла в offline-assets.json, одна строка, по алфавиту, без перевода строки');
    check(/life-offline-(28[89]|29\d|3\d\d)[.\d]*'/ /* 288 и новее */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'офлайн: кэш life-offline-288');
    const src = ['districts288.js', 'districts288-data.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
    check(!/\(\?<[!=]/.test(src), 'Safari: без lookbehind в регулярках');
    // «Смешанность» не стоит в одной формуле с криминалом.
    const code = fs.readFileSync(path.join(ROOT, 'districts288.js'), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l));
    check(!code.some(l => /\bmixed\b/.test(l) && /\bcrime\b/.test(l) && !/mixed>=72&&a\.crime<45/.test(l) && !/crime:k,mixed:mx|crime:L\.k,mixed:L\.m/.test(l)), 'смешанность и криминал не связаны в формулах (только «не писать рядом»)');
  }

  // ---------- 1. Данные, цены, рынок, старое сохранение, деревня ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl', width: 360, height: 740 });
    const r = await pg.evaluate(() => {
      const out = { base: typeof districtsBase288 === 'undefined' };
      __worker(40000); s.cash = 60000;
      out.enum = Object.keys(districts);
      if (out.base) { out.area = s.housing.area; return out; }
      // Данные на все 25 стран.
      const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.filter(k => cities[k]);
      out.countries = cc.length;
      out.cityMiss = []; out.geoMiss = []; out.placeMiss = []; out.counts = [];
      for (const k of cc) for (const city of cities[k]) {
        const list = cityAreas288(city);
        if (list.length < 4 || list.length > (cities[k][0] === city ? 9 : 7) /* 388: главный город страны (Дубай) — до 9 районов; номера районов лежат в сохранениях — данные не урезаются */ || list.some(a => a.cc !== k)) out.cityMiss.push(k + ':' + city + ':' + list.length);
        const g = cityGeo288(city); if (!g || !['hot', 'cold', 'mild', 'mixed'].includes(g.climate)) out.geoMiss.push(city);
        if (!cityPlaces288(city).length) out.placeMiss.push(city);
        out.counts.push(list.length);
      }
      out.named = districts['Амстердам|1']?.name; out.place = districts['Амстердам~1']?.name;
      // Цена района = цена города × множитель.
      const base = housingQuote97('nl', 'Амстердам', 'center', 60, .5), hist = housingQuote97('nl', 'Амстердам', 'Амстердам|0', 60, .5), far = housingQuote97('nl', 'Амстердам', 'Амстердам~4', 60, .5);
      out.ratio = { hist: hist.rent / base.rent * 1.12, histWant: area288('Амстердам|0').price, far: far.rent / base.rent * 1.12, farWant: area288('Амстердам~4').price, buy: hist.purchase / base.purchase * 1.12 };
      // Рынок: районы города и места рядом.
      const m = market41('rent', 'house', residenceCity()), mf = market41('rent', 'flat', residenceCity());
      const all = [...m.listings, ...mf.listings];
      out.market = { n: all.length, districts: all.filter(q => /\|\d+$/.test(q.area)).length, places: all.filter(q => /~\d+$/.test(q.area)).length, legacy: all.filter(q => q.area === 'center' || q.area === 'suburb').length,
        bad: all.filter(q => !area288(q.area) || area288(q.area).city !== q.city).length };
      const city = all.filter(q => q.kind === 'house' && !isPlace288(q.area)), place = all.filter(q => q.kind === 'house' && isPlace288(q.area));
      const per = l => l.reduce((n, q) => n + q.rent / q.areaM2, 0) / Math.max(1, l.length);
      out.perM2 = { city: per(city), place: per(place) };
      // Фильтр «Район».
      rentalMenu(); const opts = [...document.querySelectorAll('#modal .list27525 select')].find(x => x.getAttribute('aria-label') === 'Район');
      out.filter = { value: opts?.value, options: opts ? [...opts.options].map(o => o.value) : [] };
      out.def = defaults27525('rent', residenceCity()).area; // до мягкого умолчания вкуса 277.2 (prefs2772 при малой выдаче показывает всё)
      const pick = v => { opts.value = v; opts.dispatchEvent(new Event('change', { bubbles: true })); return [...document.querySelectorAll('#modal .options > button.offer27525')].map(b => __byId(b.dataset.listing)).filter(Boolean); };
      window.__byId = id => Object.values(housingState41().markets).flatMap(m => m.listings).find(q => q.id === id);
      out.cityOnly = pick('city288').map(q => q.area);
      const s2 = [...document.querySelectorAll('#modal .list27525 select')].find(x => x.getAttribute('aria-label') === 'Район'); s2.value = 'away288'; s2.dispatchEvent(new Event('change', { bubbles: true }));
      out.awayOnly = [...document.querySelectorAll('#modal .options > button.offer27525')].map(b => __byId(b.dataset.listing)).filter(Boolean).map(q => q.area);
      out.hint = [...document.querySelectorAll('#modal .options > button.offer27525 small')].map(x => x.textContent).slice(0, 2);
      __close();
      // Старое сохранение: «центр» у аренды с объявлением и «пригород» у своей квартиры.
      const q = mf.listings.find(q => !isPlace288(q.area) && validListing41(q, 'rent'));
      rentHouse41(q); __close();
      const h = s.housing; h.area = 'center'; h.listing41.area = 'center';
      const pr = { id: 'home-old', country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: 250000, rented: true, listing41: JSON.parse(JSON.stringify(q)) };
      pr.listing41.area = 'suburb'; pr.listing41.operation = 'buy'; s.properties.push(pr);
      const cost0 = homeCost(), val0 = propertyValue(pr), rent0 = propertyRental41(pr);
      out.oldRand = __randCount(() => normalizeHome288()); ensureHome();
      out.old = { area: h.area, lst: h.listing41?.area, cls: coarse288(h.area), pArea: pr.area, pLst: pr.listing41.area, pCls: coarse288(pr.area), cost: [cost0, homeCost()], val: [val0, propertyValue(pr)], rent: [rent0, propertyRental41(pr)] };
      s.properties = s.properties.filter(p => p !== pr);
      // Деревня: переезд, дорога, неделя.
      const w0 = __road(), o = homeInfo27518();
      const pl = market41('rent', 'house', residenceCity()).listings.filter(q => isPlace288(q.area) && validListing41(q, 'rent')).sort((a, b) => area288(b.area).km - area288(a.area).km)[0];
      out.village = { id: pl?.area, km: pl && area288(pl.area).km, car: pl && area288(pl.area).car };
      // Ребёнок и питомец до переезда.
      const kid = person('Ребенок', 8, 'f', s.country); kid.role = 'Ребенок'; kid.city18 = residenceCity(); kid.bio27 = { parents: ['player'] }; s.people.push(kid);
      out.kidRoad0 = childWeek27526(kid).road;
      s.cash += 50000; rentHouse41(pl); __close();
      const n = homeInfo27518();
      out.away = { title: classify27518(o, n)?.title, area: s.housing.area, w0, w1: __road(), kidLocal: childLocal55(kid), kidRoad: childWeek27526(kid).road, cost: homeCost(), rent: pl.rent };
      // «Финансы» = прогноз = факт три месяца в деревне.
      const F = forecast27514(3), rand = Math.random; Math.random = __calm(rand);
      const fact = [], free = [];
      try { for (let k = 0; k < 3; k++) { const b = monthlyBudget(), c0 = s.cash; __month(); fact.push(s.cash); free.push([Math.round(b.free), Math.round(s.cash - c0)]); } } finally { Math.random = rand; }
      out.fc = { plan: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), free };
      // Обратно в город.
      const o2 = homeInfo27518();
      const back = market41('rent', 'flat', residenceCity()).listings.filter(q => !isPlace288(q.area) && validListing41(q, 'rent'))[0] || market41('rent', 'house', residenceCity()).listings.filter(q => !isPlace288(q.area) && validListing41(q, 'rent'))[0];
      s.cash += 50000; rentHouse41(back); __close();
      out.back = { title: classify27518(o2, homeInfo27518())?.title, kidLocal: childLocal55(kid), kidRoad: childWeek27526(kid).road, w: __road() };
      // Последствия района: шум, кражи, мысли.
      const all2 = cityAreas288(residenceCity());
      const noisy = all2.find(a => a.noise >= 65 && areaFx288(a).mood < 0) || all2.find(a => a.noise >= 65), quiet = all2.find(a => a.noise <= 25) || all2.find(a => a.noise < 65), low = [...all2].sort((a, b) => a.crime - b.crime)[0], high = [...all2].sort((a, b) => b.crime - a.crime)[0];
      out.theft = [areaFx288(low).theft, areaFx288(high).theft, low.crime, high.crime];
      if (noisy) {
        s.housing.area = noisy.id; if (s.housing.listing41) s.housing.listing41.area = noisy.id;
        const t0 = s.clock.ticks; s.clock.ticks += (4 - t0 % 3) % 3; // месяц квартала, когда район трогает настроение
        const f0 = s.clock.fatigue = 40; s.mood = 60; s.districts288.t = -1; s.districts288.area = null; areaMonth288();
        out.noise = { fat: s.clock.fatigue - f0, mood: s.mood - 60, want: areaFx288(noisy).mood, rand: __randCount(() => { s.districts288.t = -1; areaMonth288(); }) };
        s.clock.ticks = t0;
        s.mood = 40; out.thought = districtThought288(0, 0, 30);
      }
      out.nan = __nan();
      return out;
    });
    errorsAll.push(...errors);
    if (r.base) {
      check(false, 'районы есть (districts288.js)', 'area=' + r.area);
    } else {
      check(r.countries === require('./lib/countries').ALL.length /* 360: и kz */ && !r.cityMiss.length && !r.geoMiss.length, 'данные: 25 стран, у каждого города 4–7 районов (главный город — до 9) своей страны и cityGeo', { countries: r.countries, cityMiss: r.cityMiss, geoMiss: r.geoMiss });
      check(!r.placeMiss.length, 'данные: вокруг каждого города есть городки или деревни', r.placeMiss);
      check(JSON.stringify(r.enum) === '["center","suburb"]' && r.named === 'Йордан' && !!r.place, 'districts: перечисляются только «Центр» и «Пригород», а называет любой район («Йордан») и место', { enum: r.enum, named: r.named, place: r.place });
      check(Math.abs(r.ratio.hist - r.ratio.histWant) < .03 && Math.abs(r.ratio.far - r.ratio.farWant) < .03 && Math.abs(r.ratio.buy - r.ratio.histWant) < .03, 'цена: район и деревня = цена города × множитель (' + r.ratio.histWant + ' / ' + r.ratio.farWant + ')', r.ratio);
      check(r.market.districts > 0 && r.market.places > 0 && !r.market.legacy && !r.market.bad, 'рынок: объявления в районах города и в местах рядом, без «центра» и «пригорода»', r.market);
      check(r.perM2.place < r.perM2.city, 'деревня и городок дешевле города (аренда за м²: ' + Math.round(r.perM2.place) + ' против ' + Math.round(r.perM2.city) + ')', r.perM2);
      check(['city288', 'center', 'suburb', 'away288'].includes(r.def) && r.filter.options.includes('away288') && r.filter.options.some(v => /\|\d+$/.test(v)) && r.filter.options.some(v => /~\d+$/.test(v)), 'фильтр «Район»: по умолчанию «Только город» (или вкус 277.2), есть районы, «Городки и деревни рядом» и сами места', { def: r.def, filter: r.filter });
      check(r.cityOnly.length && r.cityOnly.every(a => /\|\d+$/.test(a)) && r.awayOnly.length && r.awayOnly.every(a => /~\d+$/.test(a)), 'фильтр «Район» сужает выдачу: только город / только городки и деревни', { cityOnly: r.cityOnly, awayOnly: r.awayOnly });
      check(r.hint.length && r.hint.every(h => !/опасн/i.test(h)), 'подсказка объявления называет район словами, без «опасный»', r.hint);
      note('подсказки: ' + r.hint.join(' | '));
      check(r.old.cls === 'center' && r.old.area === r.old.lst && /\|\d+$/.test(r.old.area) && r.old.pCls === 'suburb' && r.old.pArea === r.old.pLst, 'старое сохранение: «центр» → центральный район вместе с объявлением, «пригород» своей квартиры → спальный район', r.old);
      check(Math.abs(r.old.cost[0] - r.old.cost[1]) < .01 && Math.abs(r.old.val[0] - r.old.val[1]) < .01 && Math.abs(r.old.rent[0] - r.old.rent[1]) < .01, 'старое сохранение: плата за жильё, стоимость и аренда своей квартиры не меняются', r.old);
      check(r.oldRand === 0, 'старое сохранение: перевод в район не тратит случайные числа игры', r.oldRand);
      note('деревня: ' + JSON.stringify(r.village) + ' · дорога ' + JSON.stringify(r.away.w0) + ' → ' + JSON.stringify(r.away.w1));
      check(r.away.title === 'Переезд за город' && /~\d+$/.test(r.away.area), '«Важное»: «Переезд за город»', r.away);
      check(r.away.w1.min > r.away.w0.min + 15 && r.away.w1.road > r.away.w0.road + 2, 'деревня: дорога до работы и часы в неделе 276 растут (' + r.away.w0.min + ' → ' + r.away.w1.min + ' мин, ' + r.away.w0.road.toFixed(1) + ' → ' + r.away.w1.road.toFixed(1) + ' ч)', r.away);
      check(Math.abs(r.away.cost - r.away.rent) < .01, 'деревня: плата за жильё = аренда объявления', r.away);
      check(r.away.kidLocal && r.back.kidLocal, 'ребёнок переезжает с вами за город и обратно', r);
      check(r.away.kidRoad > r.kidRoad0 && r.back.kidRoad === r.kidRoad0, 'школьный автобус: в неделе ребёнка дорога в деревне больше (' + r.kidRoad0 + ' → ' + r.away.kidRoad + ' → ' + r.back.kidRoad + ')', { a: r.kidRoad0, b: r.away.kidRoad, c: r.back.kidRoad });
      const diffs = r.fc.plan.map((p, i) => p - r.fc.fact[i]);
      check(diffs.every(d => Math.abs(d) <= 2) && r.fc.free.slice(1).every(([a, b]) => Math.abs(a - b) <= 2), 'деревня: прогноз = факт и «Остаётся» = факт со второго месяца (в первый возвращается прежний залог — его видит прогноз, а не monthlyBudget) (' + diffs.join(', ') + ')', r.fc);
      check(r.back.title === 'Переезд в город' && r.back.w.min < r.away.w1.min, '«Важное»: обратно — «Переезд в город», дорога короче', r.back);
      check(r.theft[1] > r.theft[0], 'кражи: в районе с криминалом выше множитель больше (' + r.theft.map(x => +(+x).toFixed(2)).join(' / ') + ')', r.theft);
      if (r.noise) check(r.noise.fat === 0 && r.noise.mood === r.noise.want && r.noise.rand === 0, 'шумный район: настроение ' + r.noise.want + ' раз в квартал (хуже спится), усталость не трогает (граница отдыха 276), случайные числа не тратятся', r.noise);
      if (r.thought !== undefined) check(r.thought && r.thought.kind === 'districtNoise' && r.thought.area === 'other288', 'мысль 277.1: «шумно» → «Посмотреть жильё в других районах» с фильтром «Кроме вашего района»', r.thought);
      check(!r.nan.length, 'нет NaN', r.nan);
    }
    // Телефон 360×740: «Жильё и дорога» — главная кнопка на первом экране, строка района.
    const card = await pg.evaluate(() => {
      __close(); housingMenu();
      const d = document.getElementById('modal'), main = d.querySelector('.main273 button, .options button');
      const rows = [...d.querySelectorAll('.rows273 > div, .row273')].map(x => x.textContent.replace(/\s+/g, ' ').trim());
      return { bottom: main ? main.getBoundingClientRect().bottom : 9999, label: main?.textContent.trim(), text: d.textContent.replace(/\s+/g, ' ').slice(0, 600), rows };
    });
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, 'housing-360.png') }); }
    check(card.bottom <= 740, '«Жильё и дорога» на телефоне 360×740: главная кнопка на первом экране (' + Math.round(card.bottom) + ')', card);
    if (!BASE) check(/Район|Где/.test(card.text) && !/опасн/i.test(card.text), '«Жильё и дорога»: строка района, без «опасный»', card.text);
    note('карточка: ' + card.text.slice(0, 300));
    // Обновление страницы с героем в деревне: districts знает район уже при открытии сохранения (до districts288.js).
    if (!BASE) {
      const before = await pg.evaluate(() => { __close(); const q = market41('rent', 'house', residenceCity()).listings.find(q => isPlace288(q.area) && validListing41(q, 'rent')); s.cash += 90000; if (q) rentHouse41(q); __close(); save(); if (typeof flushSave264 === 'function') flushSave264(); return { area: s.housing.area, cost: homeCost() }; });
      const n0 = errors.length;
      await pg.reload();
      await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&typeof area288==='function'");
      await pg.waitForTimeout(300);
      const after = await pg.evaluate(() => { try { render(); } catch (e) { return { err: String(e) }; } return { area: s.housing.area, cost: homeCost(), name: districts[s.housing.area]?.name }; });
      check(errors.length === n0 && after.area === before.area && /~\d+$/.test(after.area || '') && Math.abs(after.cost - before.cost) < .01 && !!after.name, 'обновление страницы: герой за городом открывается без ошибок, место и плата те же (' + after.name + ')', { before, after, errors: errors.slice(n0, n0 + 3) });
      // «Жильё и дорога» в деревне на телефоне: строка «Где», главная кнопка на первом экране, «Рядом» — в «Подробнее».
      const vc = await pg.evaluate(() => {
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); } catch (e) {}
        if ($('#modal').open) closeModal(); s.pending = []; housingMenu();
        const d = document.getElementById('modal'), main = d.querySelector('.main273 button, .options button');
        return { bottom: main ? main.getBoundingClientRect().bottom : 9999, text: d.textContent.replace(/\s+/g, ' ') };
      });
      if (SHOTS) await pg.screenshot({ path: path.join(SHOTS, 'housing-village-360.png') });
      check(vc.bottom <= 740 && /Где/.test(vc.text) && /Рядом/.test(vc.text) && /(деревня|городок) в \d+ км/.test(vc.text), '«Жильё и дорога» в деревне (телефон 360×740): «Где», «Рядом», главная кнопка на первом экране (' + Math.round(vc.bottom) + ')', vc.text.slice(0, 500));
    }
    await ctx.close();
  }

  // ---------- 2. Климат по городу, машина в деревне, вакансии рядом ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    const r = await pg.evaluate(() => {
      if (typeof climateOf288 !== 'function') return { base: true };
      const out = { sochi: climateOf288('ru', 'Сочи'), moscow: climateOf288('ru', 'Москва'), country: climateCountry2772.ru };
      // climateMonth2772 читает климат города.
      const keep = climateHurts2772; let got = []; climateHurts2772 = (p, cl, se) => { got.push(cl); return null; };
      const h0 = JSON.stringify(s.housing);
      try { s.age = 30; Object.assign(s.housing, { mode: 'rent', occupant: null, active: true, city: 'Сочи' }); s.traits2772 = s.traits2772 || {}; s.traits2772.on = true; out.rc = [residenceCity()]; climateMonth2772(); s.housing.city = 'Москва'; out.rc.push(residenceCity()); climateMonth2772(); } finally { climateHurts2772 = keep; s.housing = JSON.parse(h0); }
      out.got = got;
      // Машина почти обязательна: без машины из деревни дольше.
      __worker(900000);
      const city = residenceCity(), v = cityPlaces288(city).find(a => a.car >= 3 && a.kind === 'village') || cityPlaces288(city)[0];
      const job = { ...s.job, ...s.job.workplace };
      s.housing.area = v.id; if (s.housing.listing41) delete s.housing.listing41;
      out.car = { id: v.id, car: v.car, mul: placeCar288(v.id), min: commuteFor16(job) };
      // Вакансии «рядом с домом» в деревне: в самом месте — меньшая часть.
      const x = path16(); x.view = Object.assign({}, x.view, { country: s.country, format: 'near' }); x.marketKey = null; makeVacancies16();
      const near = x.vacancies.filter(q => q.local288 !== undefined); // 288 по проверке: перенесённые в город — формат «другой конец города»
      out.jobs = { all: near.length, local: near.filter(q => q.area === v.id && q.format === 'near').length, movedNear: near.filter(q => q.area !== v.id && q.format === 'near').length };
      out.nan = __nan();
      return out;
    });
    errorsAll.push(...errors);
    if (!r.base) {
      check(r.sochi === 'mixed' && r.moscow === 'cold' && r.country === 'cold', 'климат по городу: Сочи — mixed, Москва — cold (страна — cold)', r);
      check(r.got[0] === 'mixed' && r.got[1] === 'cold', 'предпочтение «климат» (277.2) читает город, а не страну', r.got);
      check(r.car.car < 3 || r.car.mul > 1, 'деревня, где машина почти обязательна, без машины: дорога ×' + r.car.mul + ' (' + r.car.min + ' мин)', r.car);
      check(r.jobs.all > 0 && r.jobs.local < r.jobs.all && r.jobs.movedNear === 0, 'вакансии «рядом с домом» в деревне: в самом месте только часть (' + r.jobs.local + ' из ' + r.jobs.all + '), перенесённые в город — не «рядом с домом»', r.jobs);
      check(!r.nan.length, 'климат и дорога: нет NaN', r.nan);
    } else check(false, 'климат по городу (climateOf288)');
    await ctx.close();
  }

  // ---------- 3. Продолжение жизни 274: район — у дома ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', start: 50 });
    const r = await pg.evaluate(() => {
      if (typeof area288 !== 'function') return { base: true };
      __worker(50000); s.cash = 900000;
      const city = residenceCity();
      const q = market41('buy', 'flat', city).listings.find(q => !isPlace288(q.area) && validListing41(q, 'buy'));
      buyHouse41(q); __close();
      const p = s.properties.find(p => p.listing41?.id === q.id) || s.properties.at(-1);
      moveHome('own', p.city, p.area, p.id); __close();
      const spouse = person('Партнер', 48, s.gender === 'm' ? 'f' : 'm', s.country); spouse.role = 'Партнер'; spouse.married = true; spouse.cohabit = true; spouse.city18 = city; s.people.push(spouse); enrichPerson(spouse); familyState27();
      const area = s.housing.area, mode = s.housing.mode;
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264();
      const ok = continueAs274(spouse.id); __close();
      return { ok, area, mode, after: s.housing.area, afterMode: s.housing.mode, nan: __nan() };
    });
    errorsAll.push(...errors);
    if (!r.base) {
      check(r.ok && r.mode === 'own' && r.after === r.area, 'продолжение жизни: супруг остаётся в своём доме — в том же районе (' + r.area + ')', r);
      check(!r.nan.length, 'продолжение: нет NaN', r.nan);
    }
    await ctx.close();
  }

  // ---------- 4. По проверке 288 ----------
  // Договор при смене района (временное проживание, долги по аренде, картинка «Дома»), дорога «через весь город»,
  // «рядом с домом» по классу района, зерно района, ворота переезда за город, аренда вдвоём, тексты.
  {
    const { pg, ctx, errors } = await page(browser, { country: 'nl' });
    const r = await pg.evaluate(() => {
      if (typeof keepLease288 !== 'function') return { base: true };
      const out = {};
      s.cash = 80000; for (const d of s.debts) if (d.type === 'bill32') d.balance = 0;
      const h = s.housing, city = residenceCity();
      // A. Старое сохранение: аренда «центра» с долгом по аренде — договор тот же, долг остаётся долгом по этому жилью.
      const q0 = market41('rent', 'flat', city).listings.find(q => validListing41(q, 'rent')); rentHouse41(q0); __close();
      h.area = 'center'; h.listing41.area = 'center';
      { const L = finance40().leases.find(q => q.id === h.lease40 && q.status === 'active'); L.signature = leaseSignature40(); }
      const A0 = ensureLease40();
      s.debts.push({ id: 'probe-bill', type: 'bill32', billKind32: 'rent', country: s.country, creditor32: A0.creditor, balance: 500, principal: 500, paid: 0, rate: 0, missed: 1, due: s.clock.ticks });
      const arr0 = rentArrears42().length;
      ensureHome(); const A1 = ensureLease40();
      out.A = { area: h.area, lease: A1.id === A0.id, status: A0.status, arr0, arr1: rentArrears42().length };
      s.debts = s.debts.filter(d => d.id !== 'probe-bill');
      // B. Временное проживание у близкого (acceptStay42 ставит 'suburb'): договор и взнос прежние.
      const m = parents17().find(p => p.alive && p.age >= 18) || s.people.find(p => p.alive && p.age >= 18);
      m.country = s.country; m.city18 = city; m.inner.trust = 80;
      const f = housingState42(), L = ensureLease40();
      const offer = { id: 'aid42-v288', personId: m.id, kind: 'stay', target: null, amount: 0, country: s.country, personCountry: m.country, created: s.clock.ticks, expires: s.clock.ticks + 2, probability: 1, roll: 0, status: 'offered', lease: L.id, months: 3, contribution: c().cost * .05 / 12, movingHelp: 0 };
      f.offers.push(offer);
      const ok = acceptStay42(offer.id); __close(); render(); __close();
      out.B = { ok, mode: h.mode, area: h.area, district: !!area288(h.area), active: !!activeStay42(), cost: homeCost(), contribution: offer.contribution };
      // C. Аренда без объявления из старого сохранения: картинка «Дома» та же.
      leaveHome(); delete h.listing41; Object.assign(h, { mode: 'rent', area: 'center', occupant: null, active: true }); h.display59 = null;
      const C0 = ensureLease40(), d0 = currentHome59()?.listing, cat0 = d0 && d0.catalogId + '/' + d0.areaM2;
      ensureHome(); const C1 = ensureLease40(), d1 = currentHome59()?.listing, cat1 = d1 && d1.catalogId + '/' + d1.areaM2;
      out.C = { lease: C0.id === C1.id, cat0, cat1, area: h.area };
      // D. Унаследованное жильё ('suburb' и объявление с районом) — район объявления.
      const dl = JSON.parse(JSON.stringify(q0)); dl.operation = 'buy'; dl.area = cityAreas288(city).find(a => a.coarse === 'suburb').id;
      const pr = { id: 'home-v288', country: s.country, city, area: 'suburb', kind: 'flat', price: 250000, rented: false, listing41: dl };
      s.properties.push(pr); ensureHome();
      out.D = { area: pr.area, lst: dl.area };
      s.properties = s.properties.filter(p => p.id !== 'home-v288');
      // E. Дорога и «рядом с домом» у жителя района.
      __worker(900000);
      const all = cityAreas288(city), hist = all.find(a => a.coarse === 'center'), sleep = all.find(a => a.coarse === 'suburb');
      const E = {};
      for (const a of [hist, sleep]) {
        h.area = a.id; if (h.listing41) h.listing41.area = a.id;
        const x = path16(); x.view = Object.assign({}, x.view, { country: s.country, format: 'far' }); x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(q => q.format === 'far');
        const job = (area) => ({ ...s.job, format: 'near', workplace: { country: s.country, city, area } });
        const other = a.coarse === 'center' ? 'suburb' : 'center';
        E[a.coarse] = { far: v && v.area, farMin: v && commuteFor16(v), sameCls: jobFormatNow270(job(a.coarse)), otherCls: jobFormatNow270(job(other)),
          cmp: (jobComparison({ ...s.job, title: 'Т', salary: 1, workplace: { country: s.country, city, area: other } }).match(/→ (\d+) мин/) || [])[1],
          real: commuteFor16({ ...s.job, country: s.country, city, area: other }) };
      }
      out.E = E;
      // F. Зерно района — не saveId и не одно имя; хранится.
      out.F = { seed: seed288(), saveId: s.saveId, stored: s.seed288 === seed288() };
      // G. Тексты.
      out.G = { far: text2771('districtFar', s.clock.ticks, { X: roadWords288(62) }), words: [55, 60, 62, 85, 110, 130, 200].map(roadWords288),
        near: placeNear288(cityPlaces288(city).find(a => !(a.uni > 0)) || cityPlaces288(city)[0]) };
      // H. Аренда в своём городе вдвоём с партнёром, с которым живёте.
      const mate = person('Партнер', 30, s.gender === 'm' ? 'f' : 'm', s.country); mate.role = 'Партнер'; mate.cohabit = true; mate.city18 = city; s.people.push(mate); enrichPerson(mate);
      h.area = hist.id; leaveHome(); Object.assign(h, { mode: 'rent', occupant: null, active: true }); mate.cohabit = true;
      const first0 = s.log[0], q1 = market41('rent', 'flat', city).listings.filter(q => !isPlace288(q.area) && validListing41(q, 'rent'))[1];
      housingOfferDetails41(q1); const hint = ($('#modal').textContent || '') + ' ' + [...document.querySelectorAll('#modal [title]')].map(b => b.title).join(' '); __close();
      const okH = rentHouse41(q1); __close();
      const since = []; for (const e of s.log) { if (e === first0) break; since.push(e); }
      out.H = { ok: okH, cohabit: mate.cohabit, apart: since.some(e => /Живёте раздельно/.test(e.title || '')), together: /Переезжаете вдвоём/.test(hint), stays: /остаётся по прежнему адресу/.test(hint) };
      // I. Переезд в деревню при занятой неделе — окно «Неделя не сходится».
      mate.cohabit = false; mate.role = 'Друг';
      const vq = market41('rent', 'house', city).listings.find(q => isPlace288(q.area) && validListing41(q, 'rent') && moveHours288(q.area) >= 2);
      { const free = week276().free; if (free > 0) { s.workHours = (s.workHours || 40) + Math.ceil(free); if (s.job) s.job.hours28 = s.workHours; } }
      const area0 = h.area;
      out.I = { found: !!vq };
      if (vq) {
        const add = moveHours288(vq.area), L2 = week276(), ok2 = rentHouse41(vq);
        out.I = { found: true, add: Math.round(add * 10) / 10, free: Math.round(L2.free), ok: ok2, stayed: h.area === area0 };
      }
      out.nan = __nan();
      return out;
    });
    await pg.waitForTimeout(50);
    const gate = await pg.evaluate(() => ({ open: $('#modal').open, title: $('#modal h2')?.textContent || '' }));
    errorsAll.push(...errors);
    if (!r.base) {
      check(/\|/.test(r.A.area) && r.A.lease && r.A.status === 'active' && r.A.arr1 === r.A.arr0 && r.A.arr0 > 0, 'старое сохранение: «центр» → район, договор аренды тот же, долг по аренде остаётся (' + r.A.arr1 + ')', r.A);
      check(r.B.ok && r.B.mode === 'host' && r.B.district && r.B.active && Math.abs(r.B.cost - r.B.contribution) < .01, 'временное проживание у близкого: район дома, проживание действует, плата — взнос (' + r.B.cost.toFixed(1) + ')', r.B);
      check(r.C.lease && r.C.cat0 === r.C.cat1 && /\|/.test(r.C.area), 'аренда без объявления: район, договор тот же, картинка «Дома» прежняя (' + r.C.cat1 + ')', r.C);
      check(r.D.area === r.D.lst, 'унаследованное жильё: район — из объявления', r.D);
      check(r.E.center.far === 'suburb' && r.E.suburb.far === 'center' && r.E.center.farMin >= 55 && r.E.suburb.farMin >= 55, '«другой конец города»: противоположный класс района, дорога не меньше 55 мин', r.E);
      check(/рядом с домом/.test(r.E.center.sameCls) && /рядом с домом/.test(r.E.suburb.sameCls) && /другой конец/.test(r.E.center.otherCls) && /другой конец/.test(r.E.suburb.otherCls), 'формат работы: «рядом с домом» — место работы того же класса, что район дома', r.E);
      check(+r.E.center.cmp === r.E.center.real && +r.E.suburb.cmp === r.E.suburb.real, 'предложение работы: дорога — та же, что посчитает неделя (commuteFor16)', r.E);
      check(r.F.stored && r.F.seed !== r.F.saveId && !/^life-/.test(r.F.seed), 'зерно района — из жизни, не saveId; хранится', r.F);
      check(/больше часа/.test(r.G.far) && !/\d+ минут/.test(r.G.far) && r.G.words.join(',') === 'почти час,целый час,больше часа,полтора часа,почти два часа,два часа,три часа', 'мысль о дороге — словами: ' + r.G.far, r.G.words);
      check(!/вуз свой|больница своя|театр свой/.test(r.G.near), 'подсказка места: «есть свой …» — ' + r.G.near);
      check(r.H.ok && r.H.cohabit && !r.H.apart && r.H.together && !r.H.stays, 'аренда в своём городе: партнёр переезжает с вами («Переезжаете вдвоём»), без «Живёте раздельно»', r.H);
      if (r.I.found && r.I.add > r.I.free) check(r.I.ok === false && r.I.stayed && gate.open && /Неделя не сходится/.test(gate.title), 'переезд в деревню, дорога не помещается: окно «Неделя не сходится», адрес прежний', { ...r.I, gate });
      else note('переезд в деревню: неделя помещалась, окно не проверено ' + JSON.stringify(r.I));
      check(!r.nan.length, 'по проверке: нет NaN', r.nan);
    } else check(false, 'по проверке 288 (keepLease288)');
    await ctx.close();
  }

  // ---------- 5. Продолжение жизни: живущий у родителя — район дома родителя ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', start: 50 });
    const r = await pg.evaluate(() => {
      if (typeof keepLease288 !== 'function') return { base: true };
      __still(); s.cash = 200000;
      const city = residenceCity();
      const ex = person('Партнер', 48, s.gender === 'm' ? 'f' : 'm', s.country); ex.role = 'Бывший партнер'; ex.cohabit = false; ex.city18 = city; s.people.push(ex); enrichPerson(ex);
      const kid = person('Ребенок', 20, undefined, s.country); kid.role = 'Ребенок'; kid.city18 = city; kid.birth49 = { ...(kid.birth49 || {}), parents: ['player', ex.id] }; s.people.push(kid); enrichPerson(kid);
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264();
      const ok = continueAs274(kid.id); __close();
      const host = living(s.housing.occupant);
      return { ok, mode: s.housing.mode, area: s.housing.area, host: host && host.id, hostArea: host && npcHome59(host)?.listing?.area };
    });
    errorsAll.push(...errors);
    if (!r.base) {
      if (r.ok && r.mode === 'parents') check(r.area === r.hostArea, 'продолжение: живущий у родителя — в районе его дома (' + r.area + ')', r);
      else note('продолжение у родителя не сложилось: ' + JSON.stringify(r));
    }
    await ctx.close();
  }

  check(!errorsAll.length, 'ошибок на странице нет', errorsAll.slice(0, 5));
  await browser.close();
  console.log(`\n${pass}/${pass + fail}` + (BASE ? ' (BASE=1: без файлов 288)' : ''));
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
