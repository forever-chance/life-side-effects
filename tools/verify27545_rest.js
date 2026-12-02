// Проверки сборки 275.45 (остатки сверки №4): fixes27545.js — сбережения близкого при продолжении жизни, желание детей
// «позже» у партнёра, который живёт отдельно, настроение тянется к своей базе.
// node tools/verify27545_rest.js; BASE=1 — index.html без fixes27545.js (проверки его частей падают).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };

async function page(browser, seed = +(process.env.SEED || 27545)) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
    let d = 1764000000000; Date.now = () => d++;
  }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27545\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => {
    window.__born = (country, household = 'both') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', '18'); set('name', ''); set('familyHousehold131', household);
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    // Счётчик случайных чисел игры: файл их не тратит.
    window.__rnd = fn => { const r = Math.random; let n = 0; Math.random = () => { n++; return r(); }; try { const out = fn(); return { out, n }; } finally { Math.random = r; } };
    // Герой `age` лет умирает; у него отец и мать (из рождения), супруга живёт вместе.
    window.__dead = (country, age) => {
      __born(country);
      const shift = age - 18, P = s;
      P.gender = 'm'; P.age = age; P.year += shift; P.birthYear = P.year - age; P.clock.ticks += shift * 12;
      for (const p of s.people) p.age += shift;
      const city = cities[country][0]; Object.assign(s.housing, { country, city });
      const spouse = person('Партнер', age - 2, 'f', country); spouse.city18 = city; spouse.married = true; spouse.cohabit = true; spouse.role = 'Партнер';
      s.people.push(spouse); enrichPerson(spouse); familyState27();
      spouse.privateCash = 0;
      const father = s.people.find(p => p.role === 'Отец');
      father.alive = true; father.age = 69; father.country = country; father.city18 = city; father.privateCash = 0;
      father.aging58 = { ...(father.aging58 || {}), retired: true, pensionRatio: .5 }; if (father.bio27) { father.bio27.pension = .5; father.bio27.job = null; }
      s.cash = countries[country].cost; s.dead = true; s.ending = 'Жизнь закончилась.';
      log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      return { spouse: spouse.id, father: father.id };
    };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);
  await pg.evaluate(() => __born('br'));

  // ---------- 1. Оценка сбережений ----------
  const est = await pg.evaluate(() => {
    if (typeof savingsEstimate27545 !== 'function') return null;
    const m = (R, cc) => { const v = savingsEstimate27545(R, cc, 'test'); return +(v / (countries[cc].cost / 12)).toFixed(1); };
    const r = __rnd(() => ({
      grandpa: m({ id: 'g', age: 69, aging58: { retired: true, pensionRatio: .5 }, bio27: { pension: .5 } }, 'br'),
      mid60: m({ id: 'm', age: 60, agency55: { job: { incomeRatio: 1 } } }, 'nl'),
      poor: m({ id: 'p', age: 60, agency55: { job: { incomeRatio: .45 } } }, 'nl'),
      rich: m({ id: 'r', age: 60, agency55: { job: { incomeRatio: 3 } } }, 'us'),
      young: m({ id: 'y', age: 26, agency55: { job: { incomeRatio: 1 } } }, 'de'),
      old90: m({ id: 'o', age: 90, aging58: { retired: true, pensionRatio: .5 } }, 'de'),
      minor: m({ id: 'k', age: 15 }, 'de'),
      same: savingsEstimate27545({ id: 'g', age: 69, aging58: { retired: true, pensionRatio: .5 } }, 'br', 'x') === savingsEstimate27545({ id: 'g', age: 69, aging58: { retired: true, pensionRatio: .5 } }, 'br', 'x')
    }));
    return { ...r.out, rnd: r.n };
  });
  console.log('     месяцев расходов:', JSON.stringify(est));
  check(!!est, '1. savingsEstimate27545 есть');
  if (est) {
    check(est.grandpa >= 6 && est.grandpa <= 30, '1. дед 69 лет (br) на пенсии 0,5 средней — сбережения на 6–30 месяцев расходов', est.grandpa);
    check(est.mid60 >= 5 && est.mid60 <= 16, '1. средний заработок, 60 лет (nl) — несколько месяцев расходов (5–16)', est.mid60);
    check(est.poor <= 1, '1. бедным — мало (не больше месяца)', est.poor);
    check(est.rich >= 24 && est.rich <= 60, '1. богатым — годы, но не больше пяти лет', est.rich);
    check(est.young < 3 && est.minor === 0, '1. молодым — мало, детям — ничего', [est.young, est.minor]);
    check(est.old90 < est.grandpa * 1.3 && est.old90 > 0, '1. в 90 лет запас подтаял, но есть', est.old90);
    check(est.same && est.rnd === 0, '1. оценка детерминирована, случайные числа игры не тратятся', est.rnd);
  }

  // ---------- 2. Продолжение за деда и за супругу ----------
  const cont = await pg.evaluate(() => {
    const out = {};
    let f = __dead('br', 44);
    const cost = countries.br.cost / 12;
    out.ok = continueAs274(f.father);
    out.cash = Math.round(s.cash); out.age = s.age; out.months = +(s.cash / cost).toFixed(1); out.mark = s.savings27545 || null;
    f = __dead('br', 44);
    out.ok2 = continueAs274(f.spouse);
    out.cash2 = Math.round(s.cash); out.mark2 = s.savings27545 || null;
    return out;
  });
  console.log('     продолжение:', JSON.stringify(cont));
  check(cont.ok && cont.age === 69 && cont.months >= 6, '2. продолжение за деда 69 лет (без своих денег) — на счёте сбережения на полгода и больше', cont);
  check(!!cont.mark && cont.mark.had === 0 && cont.mark.add === cont.mark.est && cont.mark.est > 0, '2. отметка s.savings27545 {est, had, add}', cont.mark);
  check(cont.ok2 && !cont.mark2, '2. супруга, которая жила вместе, — без отдельной оценки (деньги — наследством)', cont.mark2);

  // ---------- 3. Желание детей «позже» ----------
  const kids = await pg.evaluate(() => {
    __born('nl');
    s.age = 30; s.gender = 'f'; s.housing.mode = 'parents';
    if (s.traits2772) s.traits2772.on = true;
    const mk = (i, wish) => {
      const p = person('Партнер', 30, 'm', 'nl'); p.role = 'Партнер'; p.cohabit = false; s.people.push(p); enrichPerson(p);
      p.childrenWish = wish; delete p.prefs2772; prefsOwn2772(p); p.prefs2772.kids = wish === 'later' ? null : 2; delete p.prefs2772.kidsSince;
      delete p.agency55?.plan; p.npcMove = null; p.projectDue = 0;
      return p;
    };
    const later = Array.from({ length: 24 }, (_, i) => mk(i, 'later'));
    const t0 = s.clock.ticks;
    const r = __rnd(() => {
      for (let k = 0; k < 72; k++) { s.clock.ticks = t0 + k; for (const p of later) { p.age = 30 + Math.floor(k / 12); kidsDrift2772(p, s.clock.ticks); } }
    });
    s.clock.ticks = t0;
    const by = n => later.filter(p => Number.isFinite(p.prefs2772.later27545 ?? NaN) && p.prefs2772.later27545 - t0 < n).length;
    return { n: later.length, decided: later.filter(p => p.prefs2772.kids != null).length, yes: later.filter(p => p.childrenWish === 'yes').length,
      no: later.filter(p => p.childrenWish === 'no').length, by36: by(36), rnd: r.n, apart: later.every(p => p.cohabit === false) };
  });
  console.log('     «позже»:', JSON.stringify(kids));
  check(kids.decided >= Math.ceil(kids.n * .75), '3. партнёр «позже», с которым не живёте (герой у родителей), к 36 годам чаще решает', kids);
  check(kids.by36 >= Math.ceil(kids.n * .5), '3. больше половины — за первые три года (30–33)', kids.by36);
  check(kids.yes > kids.no && kids.no >= 1, '3. решают по-разному: «да» чаще, «нет» бывает', [kids.yes, kids.no]);
  check(kids.rnd === 0 && kids.apart, '3. дрейф не тратит случайные числа игры и не меняет «живут вместе»', kids);

  // ---------- 4. Настроение ----------
  const mood = await pg.evaluate(() => {
    __born('de');
    if (typeof moodMonth27545 !== 'function') return null;
    const out = {}; const t0 = s.clock.ticks;
    const run = (m0, n) => { s.mood = m0; for (let k = 1; k <= n; k++) { s.clock.ticks = t0 + 1000 + k + Math.round(m0) * 100; moodMonth27545(); } return Math.round(s.mood); };
    const r = __rnd(() => { out.from0 = run(0, 24); out.from100 = run(100, 24); out.from60 = run(60, 12); });
    out.rnd = r.n; out.base = moodBase27545();
    // Кружок: выше базы прибавка убывает, ниже — целиком.
    const keep = fixes27545Base.clubMonth19; fixes27545Base.clubMonth19 = () => { s.mood = clamp(s.mood + 5); };
    try { s.mood = 40; clubMonth19(); out.club40 = +(s.mood - 40).toFixed(2); s.mood = 92; clubMonth19(); out.club92 = +(s.mood - 92).toFixed(2); }
    finally { fixes27545Base.clubMonth19 = keep; }
    // Месяц двигает настроение один раз.
    s.clock.ticks = t0; s.mood = 10; moodMonth27545(); const a = s.mood; moodMonth27545(); out.once = s.mood === a;
    return out;
  });
  console.log('     настроение:', JSON.stringify(mood));
  check(!!mood, '4. moodMonth27545 есть');
  if (mood) {
    check(mood.from0 >= 20 && mood.from0 < mood.base, '4. с нуля за два года поднимается к базе (не мгновенно)', mood.from0);
    check(mood.from100 <= 85 && mood.from100 > mood.base, '4. со 100 за два года опускается к базе', mood.from100);
    check(Math.abs(mood.from60 - mood.base) <= 1 + Math.abs(60 - mood.base), '4. у базы стоит на месте', mood);
    check(mood.club40 === 5 && mood.club92 > 0 && mood.club92 <= 1.5, '4. кружок: ниже базы +5 целиком, у 92 — не больше 1,5', [mood.club40, mood.club92]);
    check(mood.once && mood.rnd === 0, '4. раз в месяц, без случайных чисел игры', mood);
  }

  // ---------- 5. Месяц и год без ошибок ----------
  const run = await pg.evaluate(() => {
    __born('fr'); const m0 = s.mood;
    for (let i = 0; i < 30 && !s.dead; i++) {
      s.pending = []; if ($('#modal').open) closeModal(); s.clock.running = false; advanceMonth();
      s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
    }
    return { mood: s.mood, ok: Number.isFinite(s.mood) && Number.isFinite(s.cash), m0, t: s.mood27545?.t ?? null, ticks: s.clock.ticks };
  });
  check(run.ok && (BASE || run.t === run.ticks), '5. 30 месяцев: настроение и деньги — числа, поправка месяца стоит', run);
  check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3).join(' | '));

  // ---------- оформление ----------
  {
    const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...idx.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('fixes27545.js');
    check(BASE || i > order.indexOf('fixes27544.js') && i > order.indexOf('prefs2772.js') && i < order.indexOf('bootstrap61.js'), 'fixes27545.js — после fixes27544.js, перед bootstrap61.js');
    check(/fixes27545\.js\?v=275\.45/.test(idx), 'index.html: ?v=275.45');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), assets = JSON.parse(raw);
    check(assets.includes('fixes27545.js') && !raw.endsWith('\n') && JSON.stringify(assets) === raw && assets.join('\n') === [...assets].sort().join('\n'), 'офлайн: fixes27545.js в offline-assets.json (одна строка, по алфавиту)');
    check(/'life-offline-(275\.(4[5-9]|[5-9]\d)(\.\d+)*|27[7-9][.\da-z]*|2[89]\d[.\da-z]*)'/ /* и новее: 275.4x, 28x, 29x с точкой */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'офлайн: кэш life-offline-275.45');
    const ch = fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8');
    check(/^СБОРКА 275\.45/m.test(ch.slice(0, 40000)), 'CHANGES-275.txt: раздел 275.45');
    check(/fixes27545\.js/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')), 'CLAUDE.md: абзац о fixes27545.js');
  }

  await browser.close();
  console.log((fail ? 'FAIL' : 'ok') + ' — verify27545: ' + pass + ' прошло, ' + fail + ' не прошло');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
