// Проверки сборки 306 «Журнал развилок» (forks306.js): s.forks306 копит решения, где жизнь поворачивает.
// node tools/verify306_forks.js; BASE=1 — index.html без forks306.js (проверки журнала падают, сравнение «как до 306»
// пропускается); INF=off — без индекса 294; STORE=off — сохранения в localStorage, как до 304; LONG=0 — без жизни до 80.
// Проверяется: каждая развилка пишется ровно раз (обёртка и сравнение снимков — один ключ), отрисовка не пишет, случайные
// числа игры не тратятся (жизнь с журналом и без него — одно и то же состояние), размер журнала ограничен, старое
// сохранение восстанавливается один раз, продолжение 274 кладёт журнал прежнего героя умершему, перезагрузка (304).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = html => html.replace(/<script src="forks306\.js[^"]*"><\/script>/, '');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

async function page(browser, { base = BASE, seed = 306 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && base ? strip(INDEX) : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage();
  /* 393.11: прописные в «Масле» — только вид (text-transform меняет innerText); тест читает подписи как в игре */
  await pg.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '*{text-transform:none!important}'; document.head.append(st); }); });
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await helpers(pg, seed);
  return { ctx, pg, errors };
}
async function helpers(pg, seed) {
  await pg.evaluate(seed => {
    if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
    window.__close = () => { if ($('#modal').open) closeModal(); };
    window.__born = (country = 'ru', startAge = '18') => {
      if (window.__detBirth) __detBirth(seed);
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', startAge); set('name', ''); set('familyHousehold131', 'both');
      start();
      try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      __close(); s.pending = [];
      if (window.__detAfter) __detAfter();
    };
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; __close();
        s.clock.running = false; advanceMonth();
        s.pending = []; __close();
        if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} s.pending = []; __close(); }
      }
    };
    window.__grow = age => { const d = age - s.age; s.age = age; s.year += d; s.birthYear = s.year - age; s.clock.ticks += d * 12; for (const p of s.people) p.age += d; };
    window.__kinds = () => (s.forks306?.list || []).map(r => r.kind);
    window.__n = kind => (s.forks306?.list || []).filter(r => r.kind === kind).length;
    window.__last = kind => (s.forks306?.list || []).filter(r => r.kind === kind).slice(-1)[0] || null;
    window.__chk = () => { if (typeof forksCheck306 === 'function') forksCheck306(); };
    window.__life = fn => { let on = false; try { life306++; on = true; } catch (e) {} try { fn(); } finally { if (on) life306--; } };
    window.__opt = re => { const b = [...document.querySelectorAll('#modal button')].find(b => new RegExp(re).test(((typeof optLabel273 === 'function' && optLabel273(b)) || b.textContent).trim()) && !b.disabled); if (b) b.click(); return !!b; };
    window.__btns = () => [...document.querySelectorAll('#modal button')].map(b => ((typeof optLabel273 === 'function' && optLabel273(b)) || b.textContent).trim() + (b.disabled ? ' [x]' : ''));
    window.__act = (label, fn) => { show('Проверка', '', [{ label, fn }]); __opt('^' + label); __close(); };
    window.__clean = o => JSON.stringify(o, (k, v) => (k === 'forks306' || k === 'f306') ? undefined : v);
  }, seed);
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без forks306.js' : 'код: forks306.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом') + (process.env.STORE === 'off' ? ' · STORE=off' : ''));

  // 0. Подключение и офлайн.
  {
    const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('forks306.js'), st = order.indexOf('storage304.js'), b = order.indexOf('bootstrap61.js');
    const fixes = order.filter(f => /^fixes275\d+\.js$/.test(f)).map(f => order.indexOf(f));
    const later = order.filter(f => /^(prof305|jobs305)/.test(f)).map(f => order.indexOf(f));
    check(i > 0 && st === i + 1 && b === st + 1, 'forks306.js — сразу перед storage304.js и bootstrap61.js', JSON.stringify(order.slice(i - 2, i + 3)));
    check(fixes.every(x => x < i) && later.every(x => x < i), 'после всех fixes275xx и prof305/jobs305');
    const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
    check(off.includes('forks306.js') && !raw.includes('\n'), 'офлайн: файл в offline-assets.json (одна строка)');
    check(/life-offline-(30[6-9]|3[1-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'кэш офлайн-версии поднят');
    check(!/\(\?<[=!]/.test(fs.readFileSync(path.join(ROOT, 'forks306.js'), 'utf8')), 'без lookbehind');
  }

  const { pg, errors } = await page(browser);

  // 1. Новая жизнь: пустой журнал со снимком, без восстановления.
  const a = await pg.evaluate(() => { __born('ru', '18'); return { F: s.forks306 ? { n: (s.forks306?.list || []).length, snap: !!s.forks306.snap, reb: s.forks306?.rebuilt306 } : null }; });
  check(a.F && a.F.n === 0 && a.F.snap && a.F.reb == null, 'новая жизнь: журнал пустой, снимок есть, восстановления нет', JSON.stringify(a));

  // 2. Работа: принять оффер (две ставки и нынешняя работа) — одна развилка с отвергнутыми вариантами и их числами.
  const b = await pg.evaluate(() => {
    __born('ru', '18'); __grow(30);
    const X = path16();
    s.job = generateJob(); s.workHours = 40; activateHome(); __close();
    X.view = { ...X.view, section: 'jobs', country: s.country, format: 'near' }; X.marketKey = null; makeVacancies16();
    const ok = X.vacancies.filter(v => !jobEligibility16(v).why.length);
    if (ok.length < 2) return { skip: true };
    __chk();
    X.jobApplications.push({ id: 'f306-a', vacancy: { ...ok[0], city: residenceCity(), format: 'near', salary: s.job.salary * 1.5 }, status: 'accepted', probability: .5 });
    X.jobApplications.push({ id: 'f306-b', vacancy: { ...ok[1], city: residenceCity(), format: 'near', salary: s.job.salary * 1.2 }, status: 'offered', probability: .5, expires: s.clock.ticks + 3 });
    const old = s.job.title, sal = X.jobApplications[0].vacancy.salary, n0 = __n('job');
    startJob16('f306-a'); __close();
    const r1 = { n: __n('job') - n0, last: __last('job'), old, sal, title: s.job?.title };
    __chk(); __months(2);
    r1.n2 = __n('job') - n0;
    // Отказ от оффера.
    const id = 'f306-b'; X.jobApplications.find(q => q.id === id).expires = s.clock.ticks + 3;
    declineDecision24('job', id); __close(); __chk();
    r1.nojob = { n: __n('nojob'), last: __last('nojob') };
    return r1;
  });
  if (!b.skip) {
    check(b.n === 1 && b.n2 === 1 && b.title !== b.old, 'новая работа: одна развилка «job», и после проверки и двух месяцев — одна', JSON.stringify([b.n, b.n2]));
    const alt = b.last?.alt || [];
    check(alt.some(x => x.stay && x.t === b.old) && alt.some(x => !x.stay && x.sal > 0) && Math.round(b.last?.pick.sal) === Math.round(b.sal), 'отвергнуто: «остаться» с прежней должностью и вторая ставка с зарплатой; выбранное — с зарплатой оффера', JSON.stringify(b.last));
    check(b.last?.ctx && b.last?.ctx.job === b.old && b.last?.ctx.cc === 'ru' && b.last?.by === 'player', 'контекст — до решения (прежняя работа, страна), by player', JSON.stringify(b.last?.ctx));
    check(b.nojob.n === 1 && b.nojob.last?.alt?.[0].sal > 0 && b.nojob.last?.pick.stay, 'отказ от оффера — «nojob» с зарплатой отвергнутого', JSON.stringify(b.nojob));
  } else check(false, 'нет подходящих вакансий для проверки работы');

  // 3. Уволиться кнопкой (настоящий клик) — «quit» by player; потеря работы в ходе месяца (сокращение) — не развилка.
  const c = await pg.evaluate(() => {
    __born('ru', '18'); __grow(30);
    s.job = generateJob(); __close(); __chk();
    const t = s.job.title;
    show('Проверка', '', [{ label: 'Уволиться (проверка)', fn: () => { path16().experience.employment.push({ title: s.job.title, end: s.clock.ticks, months: 12 }); s.job = null; } }]);
    const btn = [...document.querySelectorAll('#modal button')].find(x => /Уволиться \(проверка\)/.test(x.innerText));
    btn.click(); __close();
    const r = { quit: __n('quit'), last: __last('quit'), t };
    s.job = generateJob(); __close(); __chk();
    const before = (s.forks306?.list || []).length;
    __life(() => { path16().experience.employment.push({ title: s.job.title, end: s.clock.ticks, months: 12, type: 'redundancy' }); s.job = null; __chk(); });
    advanceMonth(); __close();
    r.lost = (s.forks306?.list || []).slice(before).map(x => x.kind);
    return r;
  });
  check(c.quit === 1 && c.last?.by === 'player' && c.last?.alt?.[0].t === c.t, 'клик «Уволиться»: одна развилка «quit» by player, отвергнуто — прежняя работа', JSON.stringify(c.last));
  check(!c.lost.includes('quit'), 'сокращение в ходе месяца — не развилка «quit»', JSON.stringify(c.lost));

  // 4. Переезд, отказ ехать за семьёй, съезд от родителей.
  const d = await pg.evaluate(() => {
    __born('ru', '18'); __grow(19); __chk();
    const from = residenceCity(), to = cities.ru.find(x => x !== from);
    const mom = s.people.find(p => p.alive && p.role === 'Мать');
    const r = { modeBefore: s.housing.mode };
    s.housing.mode = 'parents'; s.housing.occupant = mom?.id || null; __chk();
    s.housing.mode = 'rent'; s.housing.occupant = null; __chk();
    r.leave = __last('leave');
    s.housing.city = to; __chk();
    r.move = __last('moveCity'); r.nMove = __n('moveCity');
    __chk(); __months(1); r.nMove2 = __n('moveCity');
    // «Остаться и объяснить свой выбор» настоящей кнопкой.
    mom.country = 'de'; s.pending = [{ type: 'familyMove', id: mom.id, country: 'de', from: 'ru' }]; document.body.click(); resolvePending();
    r.fmB = __btns(); __opt('^Остаться'); __close();
    r.stay = __last('stay'); r.nStay = __n('stay');
    return { ...r, from, to };
  });
  check(d.leave && d.leave?.pick.home === 'rent', 'съехали от родителей — «leave»', JSON.stringify(d.leave));
  check(d.nMove === 1 && d.nMove2 === 1 && d.move?.pick.city === d.to && d.move?.alt?.[0].city === d.from, 'переезд в другой город — одна «moveCity»: выбрано новое, отвергнуто — остаться', JSON.stringify(d.move));
  check(d.nStay === 1 && d.stay?.alt?.[0].cc === 'de' && d.stay?.alt?.[0].follow, '«Остаться и объяснить свой выбор» — одна «stay» с отвергнутой страной', JSON.stringify([d.fmB, d.stay]));

  // 4б. «Присоединиться к семье»: без разрешения (тост, окно снято) — ничего; с разрешением и кошкой (второе окно) — одна «move».
  const d2 = await pg.evaluate(() => {
    __born('ru', '18'); __grow(21); s.cash = c().cost * 30; __chk();
    const mom = s.people.find(x => x.alive && x.role === 'Мать');
    Object.assign(s.housing, { mode: 'parents', occupant: mom.id }); document.body.click();
    const n0 = (s.forks306?.list || []).length;
    mom.country = 'de'; s.pending = [{ type: 'familyMove', id: mom.id, country: 'de', from: 'ru' }]; document.body.click(); resolvePending();
    __opt('^Присоединиться'); __close();
    const r = { noPermit: (s.forks306?.list || []).slice(n0).map(x => x.kind), cc0: s.country };
    path16().permits.push({ country: 'de', basis: 'Семейное разрешение', work: true, study: true, expires: s.clock.ticks + 60 });
    s.pets.push({ id: 'pet-fj', kind: 'cat', name: 'Мурка', alive: true, age: 3, household183: { owner: 'player', keeper: 'player', payer: 'player', country: 'ru', city: residenceCity() } });
    document.body.click();
    const n1 = (s.forks306?.list || []).length;
    s.pending = [{ type: 'familyMove', id: mom.id, country: 'de', from: 'ru' }]; document.body.click(); resolvePending();
    __opt('^Присоединиться'); r.b2 = __btns(); __opt('^Взять с собой'); __close();
    r.join = (s.forks306?.list || []).slice(n1).map(x => x.kind + '/' + x.by + (x.pick?.fam ? '/fam' : ''));
    r.cc = s.country;
    return r;
  });
  check(d2.cc0 === 'ru' && !d2.noPermit.length, 'нет разрешения — «Присоединиться» снимает окно тостом: развилки нет', JSON.stringify(d2));
  check(d2.cc === 'de' && JSON.stringify(d2.join) === '["move/player/fam"]', 'присоединились к семье с кошкой (два окна) — одна «move» с fam, без stay/leave/back', JSON.stringify(d2));

  // 4в. Задуманное игроком исполняет месяц: переезд по работе (pathMove), «Завести питомца» (очередь) — by player;
  // съезд в ходе месяца без решения (родитель-хозяин) — не развилка.
  const d3 = await pg.evaluate(() => {
    __born('ru', '18'); __grow(25); s.cash = c().cost * 40; __chk();
    const X = path16(), other = cities.ru.find(x => x !== residenceCity());
    X.view = { ...X.view, section: 'jobs', country: s.country, format: 'near' }; X.marketKey = null; makeVacancies16();
    const v = X.vacancies.find(v => !jobEligibility16(v).why.length) || X.vacancies[0];
    X.jobApplications.push({ id: 'mv-1', vacancy: { ...v, city: other, country: 'ru', format: 'near' }, status: 'accepted', probability: .5, expires: s.clock.ticks + 12 });
    show('Проверка', '', [{ label: 'Подготовить переезд', fn: () => move16('work', 'mv-1') }]); __opt('^Подготовить переезд');
    const r = { w: [] };
    for (let i = 0; i < 3 && $('#modal').open && !s.clock.tasks.some(t => t.kind === 'pathMove'); i++) { r.w.push(__btns()); __opt('^(?!×|\\?|Назад|Отмена|Закрыть)'); }
    __close();
    r.tasks = s.clock.tasks.filter(t => t.kind === 'pathMove').length;
    __months(4);
    r.city = residenceCity(); r.other = other; r.move = __last('moveCity');
    __act('Завести', () => requestPet38('cat', 'Мурка'));
    r.q = s.clock.tasks.filter(t => t.kind === 'queuedAction').map(t => t.action);
    __months(2);
    r.pet = __last('pet'); r.petN = __n('pet');
    const mom = s.people.find(x => x.alive && x.role === 'Мать');
    Object.assign(s.housing, { mode: 'parents', occupant: mom.id }); __chk();
    const n0 = (s.forks306?.list || []).length;
    __life(() => { Object.assign(s.housing, { mode: 'rent', occupant: null }); __chk(); });
    r.lifeLeave = (s.forks306?.list || []).slice(n0).map(x => x.kind);
    return r;
  });
  check(d3.tasks === 1 && d3.city === d3.other && d3.move?.by === 'player', 'запланированный переезд исполнил месяц — «moveCity» by player', JSON.stringify(d3));
  check(d3.q.includes('pet') && d3.petN === 1 && d3.pet?.by === 'player', '«Завести питомца» через очередь — «pet» by player', JSON.stringify(d3.pet));
  check(!d3.lifeLeave.length, 'съезд от родителей в ходе месяца без решения — не развилка', JSON.stringify(d3.lifeLeave));

  // 5. Партнёр: отношения, брак, отказ на предложение, расставание по инициативе партнёра (в ходе месяца), «больше детей не будет».
  const e = await pg.evaluate(() => {
    __born('ru', '18'); __grow(28); __chk();
    const p = person('Партнер', 28, s.gender === 'f' ? 'm' : 'f', 'ru'); p.role = 'Партнер'; p.city18 = residenceCity(); p.partnerSince = s.year;
    p.birthYear = s.year - 28; s.people.push(p); enrichPerson(p);
    __chk(); const r = { pair: __n('pair') };
    p.cohabit = true; __chk(); r.co = __n('cohabit');
    const z = initiatives68();
    z.offers.push({ id: 'f306-ini', person: p.id, kind: 'marry', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 3 });
    r.valid = initiativeValid68(z.offers.slice(-1)[0]);
    respondInitiative68('f306-ini', false); __close(); __chk();
    r.ini = __last('ini');
    p.married = true; __chk(); r.wed = __n('wed');
    p.noKids27561 = { tick: s.clock.ticks, by: 'player' }; __chk(); r.nk = __n('nokids');
    // Партнёр уходит сам (в ходе месяца).
    __life(() => { p.role = 'Бывший партнер'; p.cohabit = false; __chk(); });
    advanceMonth(); __close();
    r.split = __last('split'); r.splitN = __n('split');
    p.married = false; __chk(); r.div = __last('divorce');
    __chk(); __months(1);
    r.again = [__n('pair'), __n('wed'), __n('split'), __n('divorce'), __n('nokids')];
    return r;
  });
  check(e.pair === 1 && e.co === 1, 'начало отношений и съехались — по одной развилке', JSON.stringify(e));
  check(!e.valid || (e.ini && e.ini.pick.no === 'marry' && e.ini.alt[0].yes === 'marry'), 'отказ на предложение брака — «ini» (выбрано «нет», отвергнуто «да»)', JSON.stringify(e.ini));
  check(e.wed === 1 && e.nk === 1, 'брак и «больше детей не будет» — по одной', JSON.stringify(e));
  check(e.splitN === 1 && e.split?.by === 'partner', 'партнёр ушёл сам в ходе месяца — «split» by partner', JSON.stringify(e.split));
  check(e.div && JSON.stringify(e.again) === '[1,1,1,1,1]', 'развод — одна; повторная проверка и месяц не пишут ничего заново', JSON.stringify(e.again));

  // 5б. Партнёр хочет переехать, вы остаётесь («Попробовать отношения на расстоянии») — «stay» с отвергнутым городом.
  const e2 = await pg.evaluate(() => {
    __born('ru', '18'); __grow(30);
    const city = residenceCity();
    Object.assign(s.housing, { mode: 'rent', occupant: null });
    const p = person('Партнер', 30, s.gender === 'f' ? 'm' : 'f', 'ru'); p.role = 'Партнер'; p.city18 = city; p.cohabit = true; p.partnerSince = s.year - 3;
    p.birthYear = s.year - 30; s.people.push(p); enrichPerson(p);
    s.cash = countries.ru.cost * 4; p.privateCash = countries.ru.cost;
    const a = adultState55(p); a.plan = null; a.nextReview = s.clock.ticks;
    startAdultPlan55(p, 'home');
    if (typeof partnerMoveTitles2722 === 'function') partnerMoveTitles2722();
    const q = autonomy55().decisions.find(q => q.person === p.id && q.status === 'offered');
    if (!q) return null;
    __chk();
    respondAdult55(q.id, 'distance'); __close(); __chk();
    return { stay: __last('stay'), n: __n('stay'), to: q.city2722 };
  });
  if (e2) check(e2.n === 1 && e2.stay?.alt?.[0]?.together && e2.stay?.pick?.ans === 'distance', 'партнёр переезжает, вы остаётесь — одна «stay», отвергнуто «вместе» в его город', JSON.stringify(e2));
  else check(false, 'нет решения партнёра о переезде для проверки');

  // 6. Родительство, дети, своё дело, питомец, уход за родными, учёба, отказ от повышения.
  const f = await pg.evaluate(() => {
    __born('ru', '18'); __grow(32); __chk();
    const r = {};
    s.clock.tasks.push({ id: 'fertility-f306a', kind: 'fertility', method: 'natural', parentId: null, probability: .2, country: s.country, duration: 1, progress: 0, hours: 1, label: 'Попытка зачатия' });
    __chk();
    s.clock.tasks = s.clock.tasks.filter(t => t.id !== 'fertility-f306a');
    s.clock.tasks.push({ id: 'fertility-f306b', kind: 'fertility', method: 'natural', parentId: null, probability: .2, country: s.country, duration: 1, progress: 0, hours: 1, label: 'Попытка зачатия' });
    __chk(); r.parent = __n('parent');
    s.clock.tasks.push({ id: 'parent27519-f306', kind: 'parent27519', via: 'adopt', cost: 1000, probability: .7, country: s.country, duration: 6, progress: 0, hours: 0 });
    __chk(); r.parent2 = __n('parent');
    s.clock.tasks = s.clock.tasks.filter(t => !/f306/.test(t.id));
    const kid = person('Ребенок', 0, 'f', 'ru'); kid.role = 'Ребенок'; s.people.push(kid); familyState27(); kid.bio27.parents = ['player']; kid.bio27.born = s.clock.ticks;
    __chk(); r.kid = __n('kid');
    s.enterprise152 = { id: 'f306-bz', title: 'Проверка', type: 'service', status: 'active', cash: 100, opened159: s.clock.ticks, city: residenceCity() };
    __chk(); r.bz = __n('bz');
    s.enterprise152.status = 'closed'; __chk(); r.bzx = __last('bzx');
    s.pets.push({ id: 'f306-pet', kind: 'cat', name: 'Мурка', alive: true });
    __chk(); r.pet = __n('pet');
    s.pets = s.pets.filter(p => p.id !== 'f306-pet'); __chk(); r.petx = __n('petx');
    const mom = s.people.find(p => p.alive && p.role === 'Мать');
    if (mom) { mom.aging58 = { care: { mode: 'none' } }; __chk(); mom.aging58.care.mode = 'servicePlayer'; __chk(); r.elder = __last('elder'); }
    const X = path16();
    X.study = { id: 'f306-st', program: programs16[0].id, status: 'active', progress: 0 }; __chk(); r.study = __n('study');
    X.educationHistory.push({ ...X.study, status: 'withdrawn', ended: s.clock.ticks }); X.study = null; __chk(); r.studyx = __last('studyx');
    s.job = generateJob(); __close(); __chk();
    company18(); __chk();
    s.job.company18.offers.push({ id: 'f306-off', kind: 'promotion', status: 'declined', title: 'Старший ' + s.job.title, salary: s.job.salary * 1.2, oldTitle: s.job.title, oldSalary: s.job.salary });
    __chk(); __chk(); r.nopromo = __n('nopromo');
    __months(2);
    r.again = ['parent', 'kid', 'bz', 'bzx', 'pet', 'petx', 'study', 'studyx', 'nopromo'].map(__n);
    return r;
  });
  check(f.parent === 1 && f.parent2 === 2, 'попытки зачатия подряд — одна развилка «parent», усыновление — ещё одна', JSON.stringify([f.parent, f.parent2]));
  check(f.kid === 1 && f.bz === 1 && f.bzx && f.bzx?.pick.st === 'closed', 'ребёнок, открыть и закрыть дело', JSON.stringify([f.kid, f.bz, f.bzx]));
  check(f.pet === 1 && f.petx === 1, 'питомец: завести и отдать', JSON.stringify([f.pet, f.petx]));
  check(!!f.elder && (f.elder?.pick.care === 'servicePlayer' && f.elder?.alt?.[0].care === 'none'), 'уход за мамой — «elder» с прежним решением', JSON.stringify(f.elder));
  check(f.study === 1 && f.studyx && f.studyx?.alt?.[0].pr, 'учёба: начали и бросили', JSON.stringify([f.study, f.studyx]));
  check(f.nopromo === 1 && JSON.stringify(f.again) === '[2,1,1,1,1,1,1,1,1]', 'отказ от повышения — одна; через два месяца всё по одной', JSON.stringify(f.again));

  // 6б. Числа карточки и пути: цикл ЭКО (кнопкой) — цена, усыновление без задачи — parent, вакансия в другой стране — валюта и
  // пересчёт, учёба — плата; ctx.cash и ctx.mo — одни деньги; входящее предложение без работодателя — одна «job»;
  // «Уйти с работы» без права работать — quit.
  const f2 = await pg.evaluate(() => {
    __born('ru', '18'); __grow(32); s.gender = 'f'; s.cash = c().cost * 20; __chk();
    const p = person('Партнер', 32, 'm', 'ru'); p.role = 'Партнер'; p.city18 = residenceCity(); p.cohabit = true; p.partnerSince = s.year - 3; p.birthYear = s.year - 32; s.people.push(p); enrichPerson(p);
    p.childConsent = true; p.childrenWish = 'yes'; p.inner.trust = 90; p.inner.strain = 0; try { prefsOwn2772(p).kids = 3; } catch (e) {}
    document.body.click();
    const r = {};
    fertilityMenu('ivf'); r.fm = __btns(); __opt('^Оплатить цикл ЭКО'); __close();
    r.ivf = __last('parent'); r.ivfCost = Math.round(c().cost * .12 * (typeof costW2943 === 'function' ? costW2943() : 1));
    r.mo = r.ivf && Math.abs(r.ivf.ctx.mo - Math.round(r.ivf.ctx.cash / (c().cost / 12) * 10) / 10) < .11;
    s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'fertility'); __chk();
    const n0 = __n('parent');
    __act('Усыновить', () => startAdoption27519('pair'));
    r.adopt = __n('parent') - n0 === 1 ? __last('parent') : null; r.birth = s.familyLife?.birth?.method;
    s.familyLife.birth = null; __chk();
    // Вакансия в Германии: зарплата в евро и пересчёт.
    const X = path16();
    X.view = { ...X.view, section: 'jobs', country: s.country, format: 'near' }; X.marketKey = null; makeVacancies16();
    const v = X.vacancies.find(v => !jobEligibility16(v).why.length) || X.vacancies[0];
    X.jobApplications.push({ id: 'de-1', vacancy: { ...v, country: 'de', city: cities.de[0], salary: 50000 }, status: 'offered', probability: .5, expires: s.clock.ticks + 3 });
    declineDecision24('job', 'de-1'); __close();
    r.de = __last('nojob')?.alt?.[0]; r.deLoc = Math.round(localAmount16(50000, 'de'));
    // Входящее без работодателя.
    X.jobApplications.push({ id: 'in-1', vacancy: { ...v, employer: undefined, city: residenceCity(), country: 'ru', format: 'near', inbound297: { kind: 'same' } }, status: 'accepted', probability: .5 });
    const j0 = __n('job');
    startJob16('in-1'); __close(); __chk(); __months(1);
    r.inbound = __n('job') - j0; r.inLast = __last('job');
    // Плата за учёбу.
    const prog = programs16.find(q => q.country === 'ru' && q.fee > 0);
    r.prog = typeof prog306 === 'function' && prog ? prog306(prog.id) : null; r.fee = prog && Math.round(tuition16(prog));
    // «Уйти с работы» (275.6).
    if (!s.job) { s.job = generateJob(); __close(); }
    __chk(); const q0 = __n('quit');
    __act('Да, уйти', () => endJob2756('quit'));
    r.quit2756 = __n('quit') - q0;
    return r;
  });
  check(f2.ivf && Math.round(f2.ivf.pick.cost) === f2.ivfCost && f2.ivf.pick.via === 'ivf' && f2.mo, 'цикл ЭКО кнопкой — «parent» с ценой цикла; ctx.mo по тем же деньгам, что ctx.cash', JSON.stringify([f2.fm, f2.ivf, f2.ivfCost]));
  check(f2.birth === 'adoption' && f2.adopt?.pick.via === 'adoption' && f2.adopt.pick.cost > 0, 'усыновление (без задачи) — «parent» с ценой', JSON.stringify(f2.adopt));
  check(f2.de && f2.de.sal === 50000 && f2.de.cur && Math.round(f2.de.loc) === f2.deLoc, 'вакансия в другой стране — зарплата в её валюте и пересчёт', JSON.stringify([f2.de, f2.deLoc]));
  check(f2.inbound === 1, 'входящее предложение без работодателя — одна «job»', JSON.stringify([f2.inbound, f2.inLast]));
  check(f2.prog && Math.round(f2.prog.fee) === f2.fee && f2.fee > 0, 'учёба — плата как на карточке (tuition16)', JSON.stringify([f2.prog, f2.fee]));
  check(f2.quit2756 === 1, '«Уйти с работы» без права работать — quit', JSON.stringify(f2.quit2756));

  // 7. Отрисовка не пишет, случайные числа не тратятся.
  const g = await pg.evaluate(() => {
    __born('ru', '18'); __grow(30); s.job = generateJob(); __close(); render(); __chk(); // первая отрисовка игры сама дописывает работе workplace (не 306)
    const j0 = JSON.stringify(s);
    render(); tab = 'story'; render();
    const j1 = JSON.stringify(s);
    let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
    try { s.housing.city = cities.ru.find(x => x !== residenceCity()); s.job = null; __chk(); if (typeof forkSummary306 === 'function') forkSummary306(s); } finally { Math.random = R; }
    const j2 = JSON.stringify(s); if (typeof forkSummary306 === 'function') forkSummary306(s);
    let at = -1; for (let i = 0; i < j0.length; i++) if (j0[i] !== j1[i]) { at = i; break; }
    return { diff: at < 0 ? '' : j0.slice(at - 150, at + 60) + ' ≠ ' + j1.slice(at - 150, at + 60), render: j0 === j1, rnd: n, sum: j2 === JSON.stringify(s), kinds: __kinds() };
  });
  check(g.render, 'отрисовка не меняет состояние', g.diff);
  check(g.rnd === 0 && g.kinds.includes('moveCity') && g.kinds.includes('quit'), 'запись развилок не тратит случайных чисел', JSON.stringify(g));
  check(g.sum, 'forkSummary306 ничего не пишет');

  // 8. Потолок: 500 развилок — не больше 200, последние на месте, сжатие старых маловажных.
  const h = await pg.evaluate(() => {
    if (typeof put306 !== 'function') return null;
    __born('ru', '18'); __grow(40);
    for (let i = 0; i < 500; i++) { s.clock.ticks++; put306(i % 5 ? 'pet' : 'move', { k: 'syn|' + i, pick: { cc: 'de', city: 'Берлин', t: 'x'.repeat(200) }, alt: [{ a: 1 }, { b: 2 }, { c: 3 }, { d: 4 }, { e: 5 }, { f: 6 }] }); }
    const L = (s.forks306?.list || []);
    return { n: L.length, last: L.slice(-1)[0].k, moves: L.filter(r => r.kind === 'move').length, size: JSON.stringify(s.forks306).length, alt: Math.max(...L.map(r => (r.alt || []).length)), str: Math.max(...L.map(r => (r.pick?.t || '').length)), z: L.filter(r => r.z).length };
  });
  if (h) {
    check(h.n <= 200 && h.last === 'syn|499', 'потолок 200, последняя развилка на месте', JSON.stringify(h));
    check(h.moves === 100 && h.alt <= 4 && h.str <= 60 && h.size < 120000, 'вытесняются маловажные (переезды остались), ≤4 альтернативы, строки ≤60, размер ограничен', JSON.stringify(h));
  }

  // 9. forkSummary306: 3–5 самых весомых, только данные.
  const k = await pg.evaluate(() => {
    if (typeof forkSummary306 !== 'function') return null;
    __born('ru', '18'); __grow(25); __chk();
    s.housing.city = cities.ru.find(x => x !== residenceCity()); __chk();
    const p = person('Партнер', 25, s.gender === 'f' ? 'm' : 'f', 'ru'); p.role = 'Партнер'; p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); __chk();
    s.pets.push({ id: 'f306-p2', kind: 'dog', name: 'Рекс', alive: true }); __chk();
    s.job = generateJob(); __close(); __chk();
    s.clock.ticks += 60; __grow(30);
    const kid = person('Ребенок', 0, 'm', 'ru'); kid.role = 'Ребенок'; s.people.push(kid); familyState27(); kid.bio27.parents = ['player', p.id]; kid.bio27.born = s.clock.ticks;
    __chk();
    const sum = forkSummary306(s);
    return { sum, n: (s.forks306?.list || []).length };
  });
  if (k) check(k && k.sum.length >= 3 && k.sum.length <= 5 && k.sum.every(x => x.i && x.kind && Number.isFinite(x.score) && Array.isArray(x.why)) && k.sum[0].score >= k.sum[k.sum.length - 1].score && !k.sum.some(x => x.kind === 'pet'), 'forkSummary306: 3–5 развилок по весу, питомец не в итогах', JSON.stringify(k));

  // 10. Старое сохранение: восстановление один раз, без выдумок.
  const m = await pg.evaluate(() => {
    __born('ru', '18'); __grow(40);
    const X = path16();
    X.experience.employment.push({ title: 'Бухгалтер', profession: 'accountant', end: s.clock.ticks - 24, months: 60 });
    X.residenceHistory.push({ country: 'de', city: 'Берлин', from: s.clock.ticks - 100, basis: 'work' });
    const p = person('Партнер', 40, s.gender === 'f' ? 'm' : 'f', 'ru'); p.role = 'Партнер'; p.partnerSince = s.year - 10; s.people.push(p); enrichPerson(p);
    const kid = person('Ребенок', 5, 'f', 'ru'); kid.role = 'Ребенок'; s.people.push(kid); familyState27(); kid.bio27.parents = ['player', p.id]; kid.bio27.born = s.clock.ticks - 60;
    s.log.unshift({ age: 35, year: s.year - 5, title: 'Предложение отклонено', text: 'Инженер', tag: 'Работа' });
    delete s.forks306;
    save(); if (typeof flushSave264 === 'function') flushSave264();
    const id = s.saveId;
    loadCharacter(id); __close();
    const F = s.forks306;
    const r = { reb: F?.rebuilt306, kinds: (F?.list || []).map(x => x.kind + (x.r ? ':r' : '')), all: (F?.list || []).every(x => x.r) };
    const n = F?.list.length;
    if (typeof ensure306 === 'function') ensure306();
    __chk(); __months(1);
    r.same = s.forks306?.list.length === n;
    return r;
  });
  check(m.reb != null && m.all && ['job:r', 'move:r', 'pair:r', 'kid:r', 'nojob:r'].every(x => m.kinds.includes(x)), 'старое сохранение: работа, переезд, партнёр, ребёнок, отказ — восстановлены с отметкой r', JSON.stringify(m));
  check(m.same, 'восстановление один раз: повторное открытие и месяц ничего не дописывают', JSON.stringify(m));

  // 11. Продолжение 274: журнал прежнего героя — у умершего, у нового героя — пустой.
  const n = await pg.evaluate(() => {
    __born('ru', '18'); __grow(48); s.gender = 'm'; __chk();
    const city = residenceCity();
    const sp = person('Партнер', 46, 'f', 'ru'); sp.city18 = city; sp.married = true; sp.cohabit = true; sp.birthYear = s.year - 46; s.people.push(sp); enrichPerson(sp);
    __chk();
    const kid = person('Ребенок', 20, 'm', 'ru'); kid.city18 = city; kid.role = 'Ребенок'; kid.birthYear = s.year - 20; s.people.push(kid); familyState27();
    kid.bio27.parents = ['player', sp.id]; kid.bio27.born = s.clock.ticks - 240;
    __chk();
    s.housing.city = cities.ru.find(x => x !== city); __chk();
    const before = (s.forks306?.list || []).length, kinds = __kinds();
    s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
    estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
    const ok = continueAs274(kid.id);
    const dead = s.people.find(p => p.forks306);
    const who = dead ? [...new Set(dead.forks306.list.flatMap(r => r.who || []))] : [];
    const kidRec = dead && dead.forks306.list.find(r => r.kind === 'kid');
    return { ok, before, kinds, kidWho: kidRec?.who, spId: sp.id, whoOk: who.every(w => w === 'player' || s.people.some(p => p.id === w)), dead: dead ? { n: dead.forks306.list.length, total: dead.forks306.n, id: dead.id } : null, mine: s.forks306 ? { n: (s.forks306?.list || []).length, from: s.forks306.from274, snap: !!s.forks306.snap } : null };
  });
  check(n.ok && n.dead && n.dead.n === n.before && n.dead.n > 0, 'продолжение: журнал прежнего героя — у умершего', JSON.stringify(n));
  check(n.kidWho && n.kidWho[0] === 'player' && n.kidWho.includes(n.spId) && n.whoOk, 'в журнале умершего id — как в новой жизни: продолжатель — player, остальные люди есть в мире', JSON.stringify([n.kidWho, n.whoOk]));
  check(n.mine && n.mine.n === 0 && n.mine.from === n.dead?.id && n.mine.snap, 'у нового героя — свой пустой журнал со снимком', JSON.stringify(n.mine));
  const n2 = await pg.evaluate(() => { __months(3); return __kinds(); });
  check(!n2.some(x => ['pair', 'wed', 'kid', 'move', 'moveCity', 'job'].includes(x)), 'после продолжения перенесённый мир не пишется развилками нового героя', JSON.stringify(n2));

  // 11б. Откат: прежняя сборка играла без журнала (снимок со старым тиком) — при открытии снимок заново, без развилок.
  const rb = await pg.evaluate(() => {
    __born('ru', '18'); __grow(30); __chk();
    const n0 = (s.forks306?.list || []).length;
    s.job = generateJob(); __close(); s.housing.city = cities.ru.find(x => x !== residenceCity()); s.clock.ticks += 3;
    save(); if (typeof flushSave264 === 'function') flushSave264();
    loadCharacter(s.saveId); __close(); __chk(); document.body.click();
    return { added: (s.forks306?.list || []).slice(n0).map(r => r.kind), t: s.forks306?.snap?.t === s.clock.ticks };
  });
  check(!rb.added.length && rb.t, 'откат на прежнюю сборку: изменения без журнала не пишутся развилками', JSON.stringify(rb));

  // 11в. Старое продолжение 274 (до 306): перенесённый мир — не развилки; «Уволиться» career18 (без месяцев) восстанавливается.
  const oc = await pg.evaluate(() => {
    __born('ru', '18'); __grow(40);
    s.continuedFrom274 = { saveId: 'old', name: 'Х', id: 'life274-old', label: 'Мать', year: s.year - 2, age: 70 };
    const p = person('Партнер', 40, s.gender === 'f' ? 'm' : 'f', 'ru'); p.role = 'Партнер'; p.partnerSince = s.year - 10; s.people.push(p); enrichPerson(p);
    const kid = person('Ребенок', 8, 'f', 'ru'); kid.role = 'Ребенок'; s.people.push(kid); familyState27(); kid.bio27.parents = ['player', p.id]; kid.bio27.born = s.clock.ticks - 96;
    const X = path16();
    X.experience.employment.push({ title: 'Старая работа', profession: 'accountant', end: s.clock.ticks - 60, months: 48 });
    X.experience.employment.push({ employerId: 'e1', title: 'Кассир', end: s.clock.ticks - 6, companyHistory: [] });
    delete s.forks306;
    save(); if (typeof flushSave264 === 'function') flushSave264();
    loadCharacter(s.saveId); __close();
    return (s.forks306?.list || []).map(r => r.kind + (r.r ? ':r' : '') + ':' + (r.pick?.t || r.alt?.[0]?.t || ''));
  });
  check(JSON.stringify(oc) === '["quit:r:Кассир"]', 'старое продолжение: партнёр, ребёнок и работа до продолжения — не развилки; увольнение career18 — quit', JSON.stringify(oc));

  // 12. 304: журнал переживает перезагрузку страницы.
  await pg.evaluate(() => { __born('ru', '18'); __grow(25); __chk(); s.housing.city = cities.ru.find(x => x !== residenceCity()); __chk(); save(); if (typeof flushSave264 === 'function') flushSave264(); });
  await pg.evaluate(() => (typeof store304 !== 'undefined' && store304.idle) ? store304.idle() : null);
  const k0 = await pg.evaluate(() => JSON.stringify(s.forks306 && (s.forks306?.list || []).map(r => r.k)));
  await pg.reload();
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.age!=null", null, { timeout: 30000 });
  await helpers(pg, 306);
  const k1 = await pg.evaluate(() => JSON.stringify(s.forks306 && (s.forks306?.list || []).map(r => r.k)));
  check(k0 === k1 && JSON.parse(k1 || '[]').length >= 1, 'после перезагрузки журнал тот же' + (process.env.STORE === 'off' ? ' (STORE=off)' : ' (IndexedDB)'), k1);

  // 13. Как до 306: та же жизнь с журналом и без — одно и то же состояние (кроме самого журнала).
  if (!BASE) {
    const run = async base => {
      const P = await page(browser, { base, seed: 3061 });
      const j = await P.pg.evaluate(() => {
        __born('de', '18');
        for (let i = 0; i < 30; i++) { __months(1); if (i === 6) { s.housing.city = cities.de.find(x => x !== residenceCity()); } if (i === 12) { s.job = null; } }
        return __clean(s);
      });
      await P.ctx.close();
      return j;
    };
    const j0 = await run(true), j1 = await run(false);
    let at = -1; for (let i = 0; i < Math.max(j0.length, j1.length); i++) if (j0[i] !== j1[i]) { at = i; break; }
    check(j0 === j1, '30 месяцев с журналом и без — одинаковое состояние (случайные числа игры не тратятся)', at < 0 ? '' : j0.slice(Math.max(0, at - 120), at + 80) + ' ≠ ' + j1.slice(Math.max(0, at - 120), at + 80));
  }

  // 14. Долгая жизнь до 80: журнал ограничен, без ошибок.
  if (process.env.LONG !== '0') {
    const L = await pg.evaluate(() => {
      __born('es', '18');
      const t0 = Date.now();
      let moves = 0;
      for (let y = 18; y < 80 && !s.dead; y++) {
        __months(12);
        if (s.dead) break;
        if (y % 7 === 0) { s.housing.city = cities.es[(++moves) % cities.es.length]; __chk(); }
        if (y % 5 === 0) { s.job = s.job ? null : generateJob(); __close(); __chk(); }
      }
      return { age: s.age, dead: !!s.dead, n: s.forks306?.list.length, size: JSON.stringify(s.forks306 || {}).length, total: JSON.stringify(s).length };
    });
    check(L.n > 5 && L.n <= 200 && L.size < 120000, 'жизнь до 80: журнал копится и ограничен', JSON.stringify(L));
  }

  check(!errors.length, 'без ошибок на странице', errors.slice(0, 3).join(' | '));
  console.log(`\n${pass} ok, ${fail} FAIL`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
