// Проверки сборки 552 «Город II» (city552-data.js, city552.js, city552-win.js).
//   node tools/verify552_city.js            — с индексом цен 294
//   INF=off node tools/verify552_city.js    — без индекса
//   BASE=1 — index.html без файлов 552: проверки нового поведения падают.
//  0. Подключение, кэш, build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__city552On — s побайтово как без файлов (24 мес. с работой).
//  2. state552 — чистая функция месяца; эпизоды всех видов есть (снег в Москве, жара и отключения в Индии, грипп каждую зиму).
//  3. Снегопад: дорога в неделе дольше (schedule23), происшествия чуть вероятнее, нога — чаще; деньги («Финансы») те же.
//  4. Забастовка: дорога у тех, кто ездит общественным транспортом, дольше; окно «Работать из дома» — число = исход, да —
//     дорога 0; на машине — без прибавки.
//  5. Жара: усталость и настроение месяца, тепловой удар пожилым: о близком — новость, о дальнем — тихо.
//  6. Отключения: спрос кафе ниже модификатором 254 на время месяца (после — модификатор снят).
//  7. Грипп: герой заболевает через s.illness (Math.random не тратится), ребёнок — запись и оценки.
//  8. Ярмарка: окно, «Сходить одному · сумма» — деньги кнопкой, запись; строка города 453 и «Город сейчас» 391;
//     отрисовка не пишет в s.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="city552(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 552, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__city552On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  // По проверке 507–508: зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами часы игры
  // (pulse раз в 250 мс) берут Date.now, счётчик det сдвигается — под нагрузкой жизнь выходила другой (мигал раздел
  // «побайтово как без файлов»).
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__moveTo = (cc, city) => { const from = s.country; s.country = cc; try { s.housing.country = cc; s.housing.city = city || countries[cc].city; } catch (e) {} for (const p of s.people) if (p.role === 'Партнер') p.country = cc; path16().residenceHistory.push({ country: cc, city: s.housing.city, from: s.clock.ticks, basis: 'Переезд' }); try { recordResidence231(from); } catch (e) {} path16().permits.push({ country: cc, basis: 'work', work: true, study: true, expires: s.clock.ticks + 600 }); };
    window.__adult = () => { s.age = 28; s.birthYear = s.year - 28; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
    // Поездка «прямо сейчас»: завершается в этом месяце (travelEndMonth52 без хода месяца).
    window.__trip = (cc, city, m, days = 7) => { const x = travel52(); x.lastEnd = -1; s.clock.month = m; const t = { id: 'trip501-' + s.clock.ticks, status: 'away', departed: s.clock.ticks, home: s.country, country: cc, city, days, comfort: 'standard', fee: 0 }; x.trips.push(t); travelEndMonth52(); return t; };
  });
  return { pg, ctx, errors };
}


// Первый эпизод вида в ближайшие 60 лет в городе героя (или в заданном).
const find = (pg, kind, city) => ev(pg, ([k, city]) => {
  if (typeof eps552 !== 'function') return null;
  const cc = s.country; city = city || residenceCity();
  const now = nowYM552(), e = eps552(k, cc, city).find(x => x.a > now + 1 && x.a < now + 720);
  return e ? { ...e, cc, city, now } : null;
}, [kind, city]);
const at = (pg, ym) => ev(pg, ym => { s.year = Math.floor(ym / 12); s.clock.month = ym % 12; }, ym);

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('city552-data.js'), j = order.indexOf('city552.js'), p543 = order.indexOf('people543.js'), f90 = order.indexOf('fixes27590-data.js');
    const w = order.indexOf('city552-win.js'), g = order.indexOf('gate277b.js');
    check(BASE || d > p543 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. city552-data.js и city552.js — после people543.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    check(BASE || w > 0 && w < g, '0. city552-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['city552.js', 'city552-data.js', 'city552-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы, одна строка, по порядку');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 423, '0. кэш life-offline-317.423 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 552 && +b414[3] === cache, '0. build414 — сборка 552 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['ordinary',\{fn:'city552'\}\]/.test(D('director277-data.js')) && /pendingClass277\.city552='answer'/.test(D('director277-data.js')), '0. director277-data.js: записи и окно 552');
    check(BASE || require('./lib/ver454').dv(INDEX0, 423), '0. director277-data.js — ?v=317.423 и новее');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'city552-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'city552-data\.js'/.test(ta), '0. city552-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || (+((D('tools/order_check.js').match(/city552:\s*(\d+)/) || [])[1] || 0) >= 552), '0. order_check: LATE.city552');
    const src = BASE ? '' : ['city552.js', 'city552-data.js', 'city552-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    check(BASE || /552/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-552.txt')) && /verify552_city/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-552.txt, release-suite');
    check(BASE || /\['552',/.test(D('ui453-data.js')), '0. строка «Что нового» 552');
  }
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 552' : 'код: файлы 552') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__city552On — s побайтово как без файлов 552 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }
    const P = await page(browser, { on: true, base: BASE });
    const { pg } = P;
    await ev(pg, () => {
      __adult();
      window.__job = () => { s.job = s.job || { title: 'Бухгалтер', professionId: 'accountant', salary: 40000 * 12, format: 'office', hours28: 40 }; s.job.format = 'office'; s.job.workplace = { country: s.country, city: residenceCity(), area: 'center' }; s.workHours = 40; };
    });
    if (want(2)) {
      const r = await ev(pg, () => {
        if (typeof state552 !== 'function') return null;
        const done = __rand(), before = SNAP(), cc = s.country, city = residenceCity(), now = nowYM552();
        const a = JSON.stringify(state552(cc, city, now + 30)), b = JSON.stringify(state552(cc, city, now + 30));
        const n = {}; for (const k of ['snow', 'heat', 'strike', 'outage', 'flu', 'fest']) n[k] = eps552(k, cc, city).filter(e => e.b > now && e.a < now + 600).length;
        const india = {}; for (const k of ['heat', 'outage', 'snow']) india[k] = eps552(k, 'in', 'Нью-Дели').filter(e => e.b > now && e.a < now + 600).length;
        const za = eps552('outage', 'za', 'Кейптаун').length;
        return { same: a === b, still: before === SNAP(), rnd: done(), n, india, za, city };
      });
      check(r && r.same && r.still && r.rnd === 0, '2. state552 — тот же ответ, s не меняется, Math.random не тратится', r);
      check(r && r.n.snow > 10 && r.n.strike > 0 && r.n.flu >= 49 && r.n.fest > 10 && r.n.heat === 0 && r.n.outage === 0, '2. Москва: снег, забастовки, грипп каждую зиму, ярмарки; без жары и отключений', r && r.n);
      check(r && r.india.heat > 10 && r.india.outage > 3 && r.india.snow === 0 && r.za === 0, '2. Нью-Дели: жара и отключения, без снега; ЮАР — без отключений 552 (это 437)', r && { india: r.india, za: r.za });
    }
    if (want(3)) {
      const e = await find(pg, 'snow');
      const r = e && await ev(pg, e => {
        __job(); s.transport56 = null;
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12;
        const q0 = schedule23(), ir0 = incidentRate288(), lines0 = JSON.stringify(lines27514());
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12;
        const q1 = schedule23(), ir1 = incidentRate288(), pool = incidentPool56(), lines1 = JSON.stringify(lines27514());
        return { r0: q0.road, r1: q1.road, add: q1.snow552, ir0, ir1, ankle: pool.filter(x => x === 'ankle').length, money: lines0 === lines1, ice: e.ice };
      }, e);
      check(r && r.r0 > 0 && r.r1 > r.r0 && r.add > 0, '3. снегопад: дорога в неделе дольше', r || e);
      check(r && r.ir1 > r.ir0 && r.ankle >= 2, '3. снегопад: происшествия на улице вероятнее, нога — чаще', r);
      check(r && r.money, '3. деньги месяца (строки «Финансов») те же', r);
    }
    if (want(4)) {
      const e = await find(pg, 'strike');
      const r = e && await ev(pg, e => {
        __job(); s.transport56 = null; s.age = 30;
        const off = eps552('snow', e.cc, e.city).some(x => e.a >= x.a && e.a < x.b);
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; const q0 = schedule23().road;
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; const q1 = schedule23();
        // Окно: сразу «да» по шансу.
        delete s.city552; s.clock.ticks += 1; month552(); s.clock.ticks += 1; s.pending = []; __room();
        // Ставим окно руками, как это сделал бы месяц.
        const key = e.city + '|' + e.a; s.pending.push({ type: 'city552', k: 'strike', key, t: s.clock.ticks });
        const p = strikeP552(), ok = chance436('552|strike|' + key, p).ok;
        resolvePending();
        const btn = [...document.querySelectorAll('#modal button')].find(b => /работать из дома/i.test(b.textContent));
        const hint = btn ? btn.textContent : '';
        const i = btn ? [...document.querySelectorAll('#modal .options button, #modal button')].indexOf(btn) : -1;
        btn && btn.click(); if ($('#modal').open) closeModal();
        const home = !!s.city552?.home?.[key], q2 = schedule23().road;
        // На машине — забастовка не задевает.
        delete s.city552.home[key]; s.transport56 = { selected: 'car' }; const keepSel = window.selectedVehicle56; window.selectedVehicle56 = () => ({ kind: 'car' });
        const q3 = schedule23().strike552; window.selectedVehicle56 = keepSel; s.transport56 = null;
        // Пока вас нет дома, окно, которое придержал шлюз, не приходит.
        if ($('#modal').open) closeModal();
        s.pending = [{ type: 'city552', k: 'strike', key, t: s.clock.ticks }];
        const keepA = window.heroAway416; window.heroAway416 = () => ({ why: 'trip' });
        try { resolvePending(); } finally { window.heroAway416 = keepA; }
        const awayWin = $('#modal').open && /Забастовка/.test($('#modal').textContent), awayLeft = s.pending.length;
        if ($('#modal').open) closeModal();
        return { awayWin, awayLeft, q0, q1: q1.road, add: q1.strike552, p, ok, home, q2, car: q3, hint, log: s.log[0]?.title, snow: off };
      }, e);
      check(r && r.q1 > r.q0 && r.add > 0, '4. забастовка: дорога на общественном транспорте дольше', r || e);
      check(r && /\d+%/.test(r.hint) && r.home === r.ok && (r.ok ? r.q2 === 0 : r.q2 > 0) && r.log === 'Работа из дома · забастовка', '4. окно «Работать из дома»: число на кнопке = исход', r);
      check(r && !r.car, '4. на своей машине — без прибавки забастовки', r);
      check(r && !r.awayWin && r.awayLeft === 0, '4. окно забастовки не приходит, пока вас нет дома', r);
    }
    if (want(5)) {
      const r = await ev(pg, () => {
        s.country = 'in'; s.housing.country = 'in'; s.housing.city = 'Нью-Дели'; s.city18 = 'Нью-Дели';
        const now = nowYM552(), e = eps552('heat', 'in', 'Нью-Дели').find(x => x.a > now + 1);
        if (!e) return null;
        const mk = (name, role, g) => { const p = person(role, g); p.name = name; p.age = 78; p.alive = true; p.country = 'in'; p.city18 = 'Нью-Дели'; delete p.parentHealth143; return p; };
        const near = mk('Ближняя', 'Мать', 'f'), far = mk('Дальняя', 'Родственник', 'f'); far.inner = { ...(far.inner || {}), bond: 70 };
        const other = mk('Другая', 'Родственник', 'f'); other.city18 = 'Мумбаи'; other.inner = { ...(other.inner || {}), bond: 70 };
        s.people.push(near, far, other);
        const keepC = window.close350; window.close350 = p => p === near || p.role === 'Мать' && p === near;
        const n0 = (s.life61?.notices || []).length;
        C552.heat.ill = 1; C552.heat.illMax = 5;
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; delete s.city552; s.clock.ticks += 1; month552();
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; s.clock.ticks += 1; __room();
        const f0 = s.clock.fatigue, m0 = s.mood; month552();
        const res = { fat: s.clock.fatigue - f0, mood: s.mood - m0, title: s.log.find(x => /^Жара · /.test(x.title))?.title, nearH: near.parentHealth143?.name, farH: far.parentHealth143?.name, farQ: !!far.city552q, notices: (s.life61?.notices || []).length - n0, need: diagNeed27578(far), otherH: other.parentHealth143?.name || null };
        window.close350 = keepC; C552.heat.ill = .04; C552.heat.illMax = 1;
        return res;
      });
      check(r && r.fat > 0 && r.mood < 0 && r.title === 'Жара · Нью-Дели', '5. жара: усталость и настроение месяца, запись', r);
      check(r && r.nearH === 'Тепловой удар' && r.farH === 'Тепловой удар' && r.farQ && r.need === 0, '5. жара: тепловой удар пожилым — дальний болеет тихо', r);
      check(r && r.otherH === null, '5. жара: человек из другого города теплового удара не получает', r);
    }
    if (want(6)) {
      const r = await ev(pg, () => {
        const now = nowYM552(), e = eps552('outage', 'in', 'Нью-Дели').find(x => x.a > now + 1);
        if (!e) return null;
        s.country = 'in'; s.housing.city = 'Нью-Дели';
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12;
        const b = { status: 'active', last: s.clock.ticks - 1, type: 'food253', country: 'in', city: 'Нью-Дели', cases254: { modifiers: [], cases: [] } };
        let seen = null; const keep = B552.enterpriseLocationMonth168; B552.enterpriseLocationMonth168 = bb => { seen = JSON.stringify(bb.cases254.modifiers); };
        const keepK = window.bzKind272; window.bzKind272 = () => 'food';
        try { enterpriseLocationMonth168(b); } finally { B552.enterpriseLocationMonth168 = keep; window.bzKind272 = keepK; }
        return { seen, after: b.cases254.modifiers.length };
      });
      check(r && /city552/.test(r.seen || '') && /"demand":0\.85/.test(r.seen) && r.after === 0, '6. отключения: спрос кафе ниже на месяц, модификатор снят после', r);
    }
    if (want(7)) {
      const r = await ev(pg, () => {
        s.country = 'ru'; s.housing.country = 'ru'; s.housing.city = countries.ru.city; s.city18 = s.housing.city;
        const now = nowYM552(), e = eps552('flu', 'ru', residenceCity()).find(x => x.a > now + 1);
        s.illness = null; s.lastIllnessTick = -99;
        const kid = person('Ребенок', 'f'); kid.name = 'Ася'; kid.age = 10; kid.alive = true; kid.country = 'ru'; kid.city18 = residenceCity(); kid.bio27 = { ...(kid.bio27 || {}), parents: ['player'] }; kid.school = { grades: 70 };
        s.people.push(kid);
        C552.flu.hero = 99; C552.flu.kid = 99; C552.rec.max = 9;
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; delete s.city552; s.clock.ticks += 1; month552();
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; s.clock.ticks += 1; __room();
        const done = __rand(); month552(); const rnd = done();
        C552.flu.hero = .06; C552.flu.kid = .12; C552.rec.max = 2;
        const kidG = kid.school.grades; s.people = s.people.filter(p => p !== kid);
        return { ill: s.illness?.name, flu: !!s.illness?.flu552, last: s.lastIllnessTick === s.clock.ticks, kidG, titles: s.log.slice(0, 4).map(x => x.title), rnd };
      });
      check(r && r.ill === 'Респираторная инфекция' && r.flu && r.last && r.titles.includes('Грипп'), '7. грипп: герой заболел через s.illness, запись «Грипп»', r);
      check(r && r.kidG === 69 && r.titles.includes('Грипп · Ася'), '7. грипп: ребёнок — запись и оценки', r);
    }
    if (want(8)) {
      const e = await find(pg, 'fest');
      const r = e && await ev(pg, e => {
        s.illness = null; s.age = 30; s.cash = 1e7;
        s.year = Math.floor((e.a - 1) / 12); s.clock.month = (e.a - 1) % 12; delete s.city552; s.clock.ticks += 1; month552();
        s.year = Math.floor(e.a / 12); s.clock.month = e.a % 12; s.clock.ticks += 1; __room(); s.pending = [];
        month552();
        const q = s.pending.find(x => x.type === 'city552' && x.k === 'fest');
        if (!q) return { q: false };
        const c0 = s.cash; resolvePending();
        const btn = [...document.querySelectorAll('#modal button')].find(b => /одному/i.test(b.textContent));
        btn && btn.click(); if ($('#modal').open) closeModal();
        const res = { q: true, spent: c0 - s.cash, fee: feeOf552(), title: s.log[0]?.title };
        render(); const before = SNAP(); render();
        const line = cityLine453();
        const F = facts391(s.country), sec = F.secs.find(x => x.key === 'city507' || x.key === 'city552');
        return { ...res, still: before === SNAP(), line, sec: sec?.text };
      }, e);
      check(r && r.q && Math.abs(r.spent - r.fee) < 1 && /^Ярмарка · /.test(r.title || ''), '8. ярмарка: окно, деньги кнопкой, запись', r || e);
      check(r && /ярмарка/.test(r.line || ''), '8. строка города 453: «ярмарка»', r && r.line);
      check(r && /Городская ярмарка/.test(r.sec || ''), '8. «Жизнь в стране» — «Город сейчас»', r && r.sec);
      check(r && r.still, '8. отрисовка не пишет в s', r);
    }
    check(P.errors.length === 0, 'без ошибок страницы', P.errors);
    await P.ctx.close();
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
