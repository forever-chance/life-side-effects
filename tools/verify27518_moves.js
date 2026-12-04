// Проверки сборки 275.18 «Что за переезд» (fixes27518.js; «Важное» из changes68.js).
// Без сервера:  node tools/verify27518_moves.js   (BASE=1 — без fixes27518.js: карточки прежние, «Изменилось место жительства»).
// • Каждый вид переезда — свой заголовок и текст «Город, район · что было → что стало»: другая квартира, другой район, снимали →
//   купили, своё → съёмное, съехались с партнёром (имя), разъехались после расставания, к маме / папе / брату / сестре («у мамы — Имя»),
//   от родителей в своё жильё, другой город, другая страна, общежитие, временное жильё у близкого, без адреса и снова нашли.
// • Дубли: пропажа объявления аренды без переезда (ensureHome) карточки не даёт и игру не ставит на паузу; та же карточка подряд
//   в тот же год не повторяется; в окне «Важные изменения» одинаковые старые записи сводятся в одну.
// • Старые записи и снимки без новых полей не падают: показываются как раньше (год без месяца), смена считается по ключу home.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('note ' + t);

async function page(browser, { country = 'ca', seed = 7 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27518\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.stack || e.message).slice(0, 500)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    s.age = 30; s.birthYear = s.year - 30;
    // Помощники сценариев: жильё задаётся прямо в s.housing, потом observeChanges68 сравнивает снимки.
    window.__mk = (role, gender, name) => { const p = person(role, role === 'Мать' || role === 'Отец' ? 58 : 30, gender, s.country); p.role = role; p.name = name; p.city18 = residenceCity(); p.inner = p.inner || { trust: 80, affection: 60 }; s.people.push(p); return p; };
    window.__home = (o) => { const h = s.housing; h.active = true; delete h.listing41; delete h.display59; h.occupant = null; h.propertyId = null; h.room40 = false; Object.assign(h, o); if (h.listing41) h.listing41 = Object.assign({ country: s.country, city: h.city, area: h.area }, h.listing41); };
    window.__reset = () => { s.changes68 = { baseline: null, items: [], serial: 0 }; observeChanges68(); };
    window.__last = () => { const z = changes68(); return z.items.filter(q => q.type === 'home').at(-1) || null; };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Подключение ----------
  {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const w = order.indexOf('windows273.js'), f7 = order.indexOf('fixes2757.js'), me = order.indexOf('fixes27518.js');
    check(me > f7 && f7 > 0 && me < w && order.slice(me + 1, w).every(f => /^fixes275\d+\.js$/.test(f)), 'подключение: fixes27518.js — после fixes2757.js, перед windows273.js');
    check(/fixes27518\.js\?v=275\.(18|32|36)/.test(html), 'index.html: fixes27518.js?v=275.18 (с 275.32 — 275.32, с 275.36 — 275.36)');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes27518.js') && JSON.stringify(assets) === JSON.stringify([...assets].sort()) && !/\s/.test(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8').trim().replace(/"[^"]*"/g, '')), 'офлайн: fixes27518.js в offline-assets.json (одна строка, по порядку)');
    check(/life-offline-(3\d\d|27[5-9]|2[89]\d)[.\da-z]*'/ /* 282: и 28x */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), "офлайн: кэш 'life-offline-275.18'");
    const src = fs.readFileSync(path.join(ROOT, 'fixes27518.js'), 'utf8').replace(/\/\/[^\n]*/g, '');
    check(!/s\.pending\s*=|s\.pending\.(push|unshift|splice)|Math\.random|\(\?<[=!]/.test(src), 'fixes27518.js: без очереди окон, случайных чисел и lookbehind');
  }

  // ---------- 1. Виды переезда ----------
  const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 7 });
  const R = await pg.evaluate(() => {
    const out = {}, H = s.housing, city = residenceCity(), other = cities[s.country].find(c => c !== city);
    const flat = (id, area, extra) => ({ mode: 'rent', city: H.city, area, listing41: Object.assign({ id, kind: 'flat' }, extra || {}) });
    const step = (name, from, to, after) => { __home(from); __reset(); const base = changes68().serial; __home(to); if (after) after(); s.clock.running = true; observeChanges68(); const q = __last(); out[name] = { title: q?.title, text: q?.text, kind: q?.moveKind, month: q?.month, added: changes68().serial > base, running: s.clock.running }; };
    const mama = __mk('Мать', 'f', 'Мина Павлович'), papa = __mk('Отец', 'm', 'Пётр Павлович'), brother = __mk('Брат', 'm', 'Антон Павлович'), sister = __mk('Сестра', 'f', 'Лена Павлович');
    const mate = __mk('Партнер', 'f', 'Нина Орлова'), mateM = __mk('Партнер', 'm', 'Олег Орлов'), friend = __mk('Друг', 'm', 'Сева Лисов');
    const prop = { id: 'prop-1', country: s.country, city: H.city, area: 'suburb', kind: 'flat', price: 1000, rented: false };
    s.properties.push(prop);
    const house = { id: 'prop-2', country: s.country, city: H.city, area: 'center', kind: 'house', price: 1000, rented: false };
    s.properties.push(house);
    step('rent2own', flat('L1', 'suburb'), { mode: 'own', area: 'suburb', propertyId: 'prop-1' });
    step('own2rent', { mode: 'own', area: 'suburb', propertyId: 'prop-1' }, flat('L2', 'suburb'));
    step('own2house', { mode: 'own', area: 'suburb', propertyId: 'prop-1' }, { mode: 'own', area: 'center', propertyId: 'prop-2' });
    step('rent2area', flat('L1', 'suburb'), flat('L3', 'center'));
    step('rent2flat', flat('L1', 'suburb'), flat('L4', 'suburb'));
    step('rent2room', flat('L1', 'suburb'), { mode: 'rent', area: 'suburb', listing41: { id: 'L5', kind: 'room' } });
    step('rent2house', flat('L1', 'suburb'), { mode: 'rent', area: 'suburb', listing41: { id: 'L6', kind: 'house' } });
    step('together', flat('L1', 'suburb'), flat('L1', 'suburb'), () => { s.housing.occupant = mate.id; mate.cohabit = true; });
    step('togetherM', flat('L1', 'suburb'), flat('L1', 'suburb'), () => { s.housing.occupant = mateM.id; mateM.cohabit = true; });
    step('roommate', flat('L1', 'suburb'), flat('L1', 'suburb'), () => { s.housing.occupant = friend.id; });
    step('apart', Object.assign(flat('L1', 'suburb'), { occupant: mate.id }), flat('L1', 'suburb'), () => { });
    step('breakup', Object.assign(flat('L1', 'suburb'), { occupant: mate.id }), flat('L1', 'suburb'), () => { mate.role = 'Бывший партнер'; mate.cohabit = false; });
    mate.role = 'Партнер';
    step('moveTogether', flat('L1', 'suburb'), Object.assign(flat('L7', 'center'), { occupant: mate.id }));
    step('toMama', flat('L1', 'suburb'), { mode: 'parents', area: 'suburb', occupant: mama.id });
    step('toPapa', flat('L1', 'suburb'), { mode: 'parents', area: 'suburb', occupant: papa.id });
    step('toBrother', flat('L1', 'suburb'), { mode: 'host', area: 'suburb', occupant: brother.id });
    step('toSister', flat('L1', 'suburb'), { mode: 'host', area: 'suburb', occupant: sister.id });
    step('toPartner', flat('L1', 'suburb'), { mode: 'host', area: 'suburb', occupant: mate.id });
    step('fromParents', { mode: 'parents', area: 'suburb', occupant: mama.id }, flat('L8', 'suburb'));
    step('fromParentsOwn', { mode: 'parents', area: 'suburb', occupant: papa.id }, { mode: 'own', area: 'suburb', propertyId: 'prop-1' });
    step('fromBrother', { mode: 'host', area: 'suburb', occupant: brother.id }, flat('L9', 'suburb'));
    step('parentGone', { mode: 'parents', area: 'suburb', occupant: sister.id }, flat('L10', 'suburb'), () => { sister.alive = false; });
    sister.alive = true;
    step('lost', flat('L1', 'suburb'), { mode: 'unstable42', area: 'suburb' });
    step('found', { mode: 'unstable42', area: 'suburb' }, flat('L11', 'suburb'));
    step('dorm', flat('L1', 'suburb'), { mode: 'rent', area: 'suburb', listing41: { id: 'D1', kind: 'room', dorm68: true } });
    step('dormEnd', { mode: 'rent', area: 'suburb', listing41: { id: 'D1', kind: 'room', dorm68: true } }, flat('L12', 'suburb'));
    const realStay = window.activeStay42;
    window.activeStay42 = () => ({ personId: brother.id });
    step('temp', { mode: 'unstable42', area: 'suburb' }, { mode: 'host', area: 'suburb', occupant: brother.id });
    step('tempEnd', { mode: 'host', area: 'suburb', occupant: brother.id }, { mode: 'unstable42', area: 'suburb' });
    window.activeStay42 = realStay;
    step('city', flat('L1', 'suburb'), Object.assign(flat('L13', 'center'), { city: other }));
    // другая страна: в другой стране свой город и своя страна снимка
    { __reset(); __home(flat('L1', 'suburb')); observeChanges68(); const c0 = s.country, to = c0 === 'ca' ? 'nl' : 'ca'; s.country = to; s.housing.country = to; s.housing.city = cities[to][0]; s.housing.area = 'suburb'; delete s.housing.listing41; s.clock.running = true; observeChanges68(); const q = __last(); out.abroad = { title: q?.title, text: q?.text, kind: q?.moveKind, month: q?.month, running: s.clock.running }; s.country = c0; s.housing.country = c0; s.housing.city = city; }
    out.city0 = city; out.other = other; out.names = { mama: mama.name };
    // 288: прежние «центр» и «пригород» — районы города (один и тот же район класса на жизнь); названия — как есть.
    const nm = cls => typeof pickArea288 === 'function' ? districts[pickArea288(city, cls, 'legacy|' + seed288())].name : cls === 'center' ? 'центр' : 'пригород';
    out.sub = nm('suburb'); out.cen = nm('center');
    return out;
  });
  for (const [k, v] of Object.entries(R)) if (v && v.title) note(k + ': ' + v.title + ' | ' + v.text);
  const T = n => R[n]?.title, X = n => R[n]?.text || '';
  const has = (n, ...parts) => parts.every(p => X(n).includes(p));
  check(T('rent2own') === 'Переезд в своё жильё' && has('rent2own', R.city0 + ', ' + R.sub, 'съёмная квартира → своя квартира'), 'снимали → купили: «Переезд в своё жильё · Город, пригород · съёмная квартира → своя квартира»', R.rent2own);
  check(T('own2rent') === 'Переезд в съёмное жильё' && has('own2rent', 'своя квартира → съёмная квартира'), 'своя → съёмная', R.own2rent);
  check(T('own2house') === 'Переезд в другое своё жильё' && has('own2house', 'своя квартира → свой дом', R.sub + ' → ' + R.cen), 'своя квартира → свой дом, район и вид', R.own2house);
  check(T('rent2area') === 'Переезд в другой район' && has('rent2area', R.sub + ' → ' + R.cen), 'другой район: «пригород → центр»', R.rent2area);
  check(T('rent2flat') === 'Переезд в другую квартиру' && has('rent2flat', 'съёмная квартира'), 'другая квартира в том же районе', R.rent2flat);
  check(T('rent2room') === 'Переезд в другую комнату' && has('rent2room', 'съёмная квартира → съёмная комната'), 'квартира → комната', R.rent2room);
  check(T('rent2house') === 'Переезд в другой дом' && has('rent2house', 'съёмная квартира → съёмный дом'), 'квартира → дом', R.rent2house);
  check(T('together') === 'Съехались с партнёршей' && has('together', 'Нина Орлова'), 'съехались с партнёршей (имя)', R.together);
  check(T('togetherM') === 'Съехались с партнёром' && has('togetherM', 'Олег Орлов'), 'съехались с партнёром (имя)', R.togetherM);
  check(T('roommate') === 'Теперь живёте вместе' && has('roommate', 'Сева Лисов'), 'сосед не партнёр: «Теперь живёте вместе»', R.roommate);
  check(T('apart') === 'Разъехались' && has('apart', 'Нина Орлова больше не живёт с вами'), 'разъехались по согласию', R.apart);
  check(T('breakup') === 'Разъехались после расставания' && has('breakup', 'после расставания'), 'разъехались после расставания', R.breakup);
  check(T('moveTogether') === 'Переехали вместе' && has('moveTogether', 'Живёте вместе: Нина Орлова', R.sub + ' → ' + R.cen), 'переехали вдвоём в новое жильё', R.moveTogether);
  check(T('toMama') === 'Теперь живёте у мамы' && has('toMama', 'у мамы — Мина Павлович', 'съёмная квартира → у мамы — Мина Павлович'), 'к маме: «у мамы — Имя»', R.toMama);
  check(T('toPapa') === 'Теперь живёте у папы' && has('toPapa', 'у папы — Пётр Павлович'), 'к папе', R.toPapa);
  check(T('toBrother') === 'Теперь живёте у брата' && has('toBrother', 'у брата — Антон Павлович'), 'к брату', R.toBrother);
  check(T('toSister') === 'Теперь живёте у сестры' && has('toSister', 'у сестры — Лена Павлович'), 'к сестре', R.toSister);
  check(/^Теперь живёте у партнёрши$/.test(T('toPartner')) && has('toPartner', 'Нина Орлова'), 'к партнёрше', R.toPartner);
  check(T('fromParents') === 'Съехали от мамы' && has('fromParents', 'у мамы — Мина Павлович → съёмная квартира'), 'от родителей в съёмное', R.fromParents);
  check(T('fromParentsOwn') === 'Съехали от папы' && has('fromParentsOwn', 'у папы — Пётр Павлович → своя квартира'), 'от родителей в своё', R.fromParentsOwn);
  check(T('fromBrother') === 'Съехали от брата' && has('fromBrother', 'у брата — Антон Павлович → съёмная квартира'), 'от брата', R.fromBrother);
  check(/^Закончилось жильё у сестры$/.test(T('parentGone')), 'человек, у кого жили, умер: «Закончилось жильё у …»', R.parentGone);
  check(T('lost') === 'Остались без жилья' && has('lost', 'съёмная квартира → без адреса'), 'потеряли адрес', R.lost);
  check(T('found') === 'Нашли жильё' && has('found', 'без адреса → съёмная квартира'), 'нашли жильё после «без адреса»', R.found);
  check(T('dorm') === 'Переезд в общежитие' && has('dorm', 'общежитие'), 'общежитие', R.dorm);
  check(T('dormEnd') === 'Съехали из общежития', 'из общежития', R.dormEnd);
  check(T('temp') === 'Временное жильё у брата' && has('temp', 'временно у брата — Антон Павлович'), 'временное жильё у брата', R.temp);
  check(T('tempEnd') === 'Закончилось временное жильё' && has('tempEnd', 'без адреса'), 'временное жильё закончилось', R.tempEnd);
  check(T('city') === 'Переезд в другой город' && has('city', R.city0 + ' → ' + R.other), 'другой город: «Город → Город»', R.city);
  check(T('abroad') === 'Переезд в другую страну' && /→/.test(X('abroad')) && /Канада|Нидерланды/.test(X('abroad')), 'другая страна', R.abroad);
  const allTitles = Object.entries(R).filter(([, v]) => v && v.title).map(([k, v]) => v.title + '|' + v.text);
  check(new Set(allTitles).size === allTitles.length, 'каждый вид переезда — своя карточка (нет двух одинаковых заголовка и текста)');
  check(Object.entries(R).filter(([, v]) => v && v.title).every(([, v]) => v.title !== 'Изменилось место жительства'), 'нет прежней подписи «Изменилось место жительства»');
  // 275.32: «Важное» больше не ставит игру на паузу — приходит пунктом «Ожидают ответа» (fixes27532.js); без него — пауза, как в 275.18.
  const paused = !fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').includes('fixes27532.js');
  check(Object.entries(R).filter(([, v]) => v && v.title).every(([, v]) => v.month != null && v.running === !paused), 'у записи есть месяц, ' + (paused ? 'игра на паузе' : 'время идёт (275.32)'), Object.entries(R).filter(([, v]) => v && v.title && !(v.month != null && v.running === !paused)).map(([k, v]) => k + ':' + v.month + ':' + v.running));
  check(!/[а-яё]\s*\{|undefined|NaN|\[object/.test(JSON.stringify(R)), 'в текстах нет undefined / NaN');
  check(!errors.length, 'сценарии: без ошибок', errors);
  await ctx.close();

  // ---------- 2. Дубли ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ca', seed: 11 });
    const r = await pg.evaluate(() => {
      const out = {}, H = s.housing;
      const flat = (id, area) => ({ mode: 'rent', city: H.city, area, listing41: { id, kind: 'flat' } });
      // Пропажа объявления без переезда (ensureHome): та же квартира, но снимок другой.
      __home(flat('L1', 'suburb')); __reset(); const z = changes68(); const serial = z.serial;
      s.clock.running = true; delete s.housing.listing41; observeChanges68();
      out.phantom = { added: z.serial !== serial, items: z.items.length, running: s.clock.running };
      // Город объявления разошёлся с адресом (repairHome62, старые данные): ensureHome сам снимает объявление, жильё то же.
      __home(flat('L1', 'suburb')); __reset(); const s1 = changes68().serial;
      s.housing.listing41.city = 'Другой город'; s.clock.running = true; ensureHome(); observeChanges68();
      out.areaMismatch = { added: changes68().serial !== s1, hasListing: !!s.housing.listing41, running: s.clock.running };
      // Та же смена подряд в тот же год — одна карточка; другая смена между ними — отдельные.
      __home(flat('L1', 'suburb')); __reset();
      __home(flat('L2', 'suburb')); observeChanges68();
      __home(flat('L3', 'suburb')); s.clock.running = true; observeChanges68();
      out.twice = { n: changes68().items.filter(q => q.type === 'home').length, running: s.clock.running, serialIds: changes68().items.map(q => q.id) };
      __home(flat('L1', 'suburb')); __reset();
      __home({ mode: 'unstable42', area: 'suburb' }); observeChanges68();
      __home(flat('L4', 'suburb')); observeChanges68();
      __home({ mode: 'unstable42', area: 'suburb' }); observeChanges68();
      out.cycle = changes68().items.filter(q => q.type === 'home').map(q => q.title);
      // Окно «Важные изменения»: старые одинаковые записи сводятся в одну, новые показывают месяц.
      __reset(); const zz = changes68();
      for (const [y, id] of [[2074, 1], [2075, 2], [2079, 3], [2079, 4]]) zz.items.push({ id: 'change68-' + id, type: 'home', title: 'Изменилось место жительства', text: 'Ванкувер · Канада', age: 50, year: y, tick: id, read: false });
      zz.serial = 4;
      __home(flat('L9', 'suburb')); observeChanges68(); __home(flat('L10', 'center')); observeChanges68();
      let opts = null; const sh = window.show; window.show = function (t, x, o) { opts = o; return sh.apply(this, arguments); };
      changesMenu68(); window.show = sh; if ($('#modal').open) closeModal();
      out.menu = (opts || []).map(o => o.label + ' | ' + o.hint);
      out.unread = changes68().items.filter(q => !q.read).length;
      return out;
    });
    note('дубли: ' + JSON.stringify(r));
    check(!r.phantom.added && r.phantom.running === true && r.phantom.items === 0, 'пропажа объявления без переезда: карточки нет, игра не на паузе', r.phantom);
    check(!r.areaMismatch.added && !r.areaMismatch.hasListing && r.areaMismatch.running === true, 'ensureHome снял объявление при разошедшемся городе объявления: карточки нет, игра не на паузе', r.areaMismatch);
    check(r.twice.n === 1 && r.twice.running === true, 'тот же переезд подряд в тот же год (другая квартира → ещё одна такая же): без лишней карточки и без паузы', r.twice);
    check(r.twice.serialIds.every((id, i, a) => a.indexOf(id) === i), 'id записей не повторяются после отброшенной', r.twice);
    check(JSON.stringify(r.cycle) === JSON.stringify(['Остались без жилья', 'Нашли жильё', 'Остались без жилья']), 'цикл «потеряли → нашли → потеряли» — три карточки: подряд идущие одинаковые склеиваются, через другую — нет', r.cycle);
    check(r.menu.length === 5 && r.menu.filter(l => /Ванкувер · Канада/.test(l)).length === 3, 'окно: старые 2079/2079 свелись в одну, 2075 и 2074 остались', r.menu);
    check(r.menu.some(l => /Ванкувер · Канада · 2079 год/.test(l)) && r.menu.some(l => /(январь|февраль|март|апрель|май|июнь|июль|август|сентябрь|октябрь|ноябрь|декабрь) \d{4}$/.test(l)), 'старая запись — «2079 год», новая — «месяц год»', r.menu);
    check(!errors.length, 'дубли: без ошибок', errors);
    await ctx.close();
  }

  // ---------- 3. Старые записи и снимки без новых полей ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3 });
    const r = await pg.evaluate(() => {
      const out = {}, mama = __mk('Мать', 'f', 'Мина Павлович');
      const city = residenceCity();
      // Старый снимок: без hs, с прежним ключом home.
      __reset(); const z = changes68();
      z.baseline = { country: s.country, city, home: 'parents|' + mama.id + '||', job: null, jobTitle: null, children: [] };
      __home({ mode: 'rent', area: 'suburb', listing41: { id: 'L1', kind: 'flat' } });
      let thrown = null; try { observeChanges68(); } catch (e) { thrown = String(e); }
      const q = __last();
      out.legacyMove = { thrown, title: q?.title, text: q?.text };
      // Старый снимок: объявление пропало — переезда нет.
      __reset(); const z2 = changes68();
      z2.baseline = { country: s.country, city, home: 'rent|||L1', job: null, jobTitle: null, children: [] };
      __home({ mode: 'rent', area: 'suburb' }); const k0 = z2.serial;
      try { observeChanges68(); } catch (e) { thrown = String(e); }
      out.legacyPhantom = { added: z2.serial !== k0, thrown };
      // Старый снимок: другой город.
      __reset(); const z3 = changes68(); const other = cities[s.country].find(c => c !== city);
      z3.baseline = { country: s.country, city: other, home: 'rent|||', job: null, jobTitle: null, children: [] };
      __home({ mode: 'rent', area: 'suburb' }); observeChanges68();
      out.legacyCity = { title: __last()?.title, text: __last()?.text };
      // Новые поля в записи
      __reset(); __home({ mode: 'rent', area: 'suburb', listing41: { id: 'L1', kind: 'flat' } }); observeChanges68(); __home({ mode: 'parents', area: 'suburb', occupant: mama.id }); observeChanges68();
      const n = __last(); out.fields = n && { moveKind: n.moveKind, month: n.month, place: n.place, from: n.from, to: n.to, year: n.year };
      // Снимок сохраняется как данные: туда и обратно через JSON.
      out.json = !!changes68().baseline.hs && JSON.stringify(changes68().baseline.hs).length < 600;
      // Сохранение и разбор: записи без hs у baseline после JSON
      const back = JSON.parse(JSON.stringify(changes68()));
      out.roundtrip = back.items.length === changes68().items.length && !!back.baseline.hs;
      // Меню по записи без полей, без падения
      __reset(); changes68().items.push({ id: 'change68-9', type: 'home', title: 'Изменилось место жительства', text: 'Москва · Россия', age: 20, year: 2050, tick: 3, read: false }); changes68().serial = 9;
      let menuErr = null; try { changesMenu68(); } catch (e) { menuErr = String(e); } if ($('#modal').open) closeModal();
      out.menuErr = menuErr;
      return out;
    });
    note('старые: ' + JSON.stringify(r));
    check(!r.legacyMove.thrown && r.legacyMove.title === 'Съехали от мамы' && /у мамы — Мина Павлович → съёмная квартира/.test(r.legacyMove.text || ''), 'старый снимок (parents) → аренда: «Съехали от мамы»', r.legacyMove);
    check(!r.legacyPhantom.thrown && !r.legacyPhantom.added, 'старый снимок: пропажа объявления — не переезд', r.legacyPhantom);
    check(r.legacyCity.title === 'Переезд в другой город' && / → /.test(r.legacyCity.text || ''), 'старый снимок: другой город', r.legacyCity);
    check(r.fields && r.fields.moveKind === 'host' && r.fields.month != null && r.fields.from === 'съёмная квартира' && /мамы/.test(r.fields.to) && !!r.fields.place, 'в записи новые поля: moveKind, month, place, from, to', r.fields);
    check(r.json && r.roundtrip, 'снимок жилья маленький и переживает JSON (сохранение)', r);
    check(!r.menuErr, 'окно «Важные изменения» с записью без полей не падает', r.menuErr);
    check(!errors.length, 'старые записи: без ошибок', errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
