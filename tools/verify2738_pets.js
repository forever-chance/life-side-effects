// Проверки сборки 273.8 «Питомцы: окна и правила семьи» (fixes2738.js, fixes2738-data.js; классы записей — director277-data.js).
//   node tools/verify2738_pets.js           — без сервера, игра раздаётся с диска (с индексом цен 294)
//   INF=off node tools/verify2738_pets.js   — без индекса цен и вклада
//   BASE=1 — index.html без fixes2738*.js: проверки того, что делает сборка, падают (видно, что они ловят).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes2738(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 27380, country = 'de', age = '18', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg);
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
    if (!s.traits2772) s.traits2772 = {}; s.traits2772.on = true;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__alone = (to = 32) => {
      __grow(to);
      s.job = null; s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 6; s.pending = []; s.clock.running = false; s.illness = null;
    };
    let n = 0;
    window.__pet = (kind, owner = 'player', extra = {}) => {
      const p = { id: 'tp' + (++n) + kind, kind, name: ({ cat: 'Мурка', dog: 'Рекс', rabbit: 'Пух' })[kind] + n, sex38: 'f', alive: true, months: 24, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1, trait: 'Спокойная', ...extra };
      p.household183 = { owner, keeper: extra.keeper || 'player', payer: extra.payer || 'player', country: s.country, city: extra.city || residenceCity() };
      delete p.keeper; delete p.payer; delete p.city; s.pets.push(p); return p;
    };
    window.__partner = () => {
      let P = currentPartner(); if (!P) P = __person('Партнер', 70, s.age, s.gender === 'f' ? 'm' : 'f');
      P.cohabit = true; P.city18 = residenceCity(); P.country = s.country; P.role = 'Партнер'; P.alive = true; s.housing.occupant = P.id;
      return P;
    };
    window.__rand = fn => { const R = Math.random; let calls = 0; Math.random = () => { calls++; return R(); }; let out; try { out = fn(); } finally { Math.random = R; } return { out, calls }; };
    window.__btns = () => [...document.querySelectorAll('#modal button')].map(b => ({ t: optLabel273 ? optLabel273(b) : b.textContent.trim(), d: b.disabled, why: b.querySelector('.why273')?.textContent || '', small: [...b.querySelectorAll('small')].map(x => x.textContent).join(' | '), main: !!b.closest('.main273'), set: !!b.closest('.setopts273'), foot: !!b.closest('.foot273') }));
    window.__title = () => document.querySelector('#modal h2')?.textContent || '';
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes2738-data.js'), f = order.indexOf('fixes2738.js');
      check(d > order.indexOf('fixes27573.js') && f === d + 1 && f < order.indexOf('forks306.js') && order.indexOf('forks306.js') < order.indexOf('bootstrap61.js'), '0. fixes2738-data.js и fixes2738.js — после fixes27573.js, перед forks306.js', order.slice(-6));
      check(/fixes2738\.js\?v=(273\.8|[45]\d\d)/ /* 436 */.test(INDEX_RAW) && /fixes2738-data\.js\?v=273\.8/.test(INDEX_RAW) && (m => !!m && m[1].split('.').map(Number).reduce((a, n, i) => a + n / Math.pow(1000, i), 0) >= 317.014)(/director277-data\.js\?v=([\d.]+)/.exec(INDEX_RAW)) /* 273.9: не ниже 317.14 числом — файл правят и следующие сборки */, '0. ?v=273.8 у новых файлов, director277-data.js — 317.14');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(['fixes2738.js', 'fixes2738-data.js'].every(x => list.includes(x)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: оба файла, одна строка, по алфавиту, без \\n');
      { const m = /'life-offline-([\d.]+)'/.exec(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), v = x => x.split('.').map(Number).reduce((a, n, i) => a + n / Math.pow(1000, i), 0); check(!!m && v(m[1]) >= v('317.14'), '0. кэш life-offline не ниже 317.14', m && m[1]); } /* 275.70: числом — следующие сборки поднимают кэш */
      check(['fixes2738.js', 'fixes2738-data.js'].every(x => !/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, x), 'utf8'))), '0. без lookbehind');
      check(/'fixes2738-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit: fixes2738-data.js в LIVE_DATA');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(/273\.8/.test(dd) && /Незапланированный помёт/.test(dd) && /Питомцы на время курсов/.test(dd), '0. director277-data.js: классы записей 273.8');
      check(/fixes2738/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /273\.8/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-273.txt'), 'utf8')), '0. CLAUDE.md и CHANGES-273.txt');
      check(/verify2738_pets/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. release-suite.sh: verify2738_pets');
    }

    // ---------- 1. Чужой питомец: часы, места, приют, стерилизация, вязка ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const P = __partner();
        const h0 = petHours(), sl0 = petSlots38();
        const dog = __pet('dog', P.id, { keeper: P.id, payer: P.id, breed38: 'labrador', sex38: 'f' });
        const out = { atHome: petAtHome183(dog), dh: +(petHours() - h0).toFixed(2), ds: petSlots38() - sl0, breed: canBreed79(dog) };
        petDetails(dog.id);
        const b = __btns();
        out.card = !!document.querySelector('#modal .top273');
        out.shelter = b.find(x => x.t === 'Организовать передачу в приют');
        out.status = document.querySelector('#modal .status273')?.textContent || '';
        out.rows = [...document.querySelectorAll('#modal .top273 .row273')].map(e => e.textContent);
        __close();
        petVet79(dog.id);
        out.fix = __btns().find(x => /^(Стерилизация|Кастрация) · /.test(x.t));
        out.breedOpt = __btns().some(x => /предложения о вязке/.test(x.t));
        __close();
        out.rehome = rehomePet39(dog.id); __close();
        out.still = s.pets.includes(dog);
        // Свой кот рядом — его часы на вас (или пополам с партнёром), место занимает.
        const cat = __pet('cat', 'player');
        out.catSlot = petSlots38() - sl0;
        out.catHours = Math.abs(petHours() - h0 - petKinds.cat.hours * heroShare291(cat)) < 1e-6;
        return out;
      });
      check(r.atHome === true && r.dh === 0 && r.ds === 0, '1. собака партнёра дома: ваших часов и места не берёт', r);
      check(r.breed === false && r.breedOpt === false, '1. чужого питомца нельзя пустить на вязку', r);
      check(r.card && r.shelter && r.shelter.d && /решает/.test(r.shelter.small + r.shelter.why), '1. карточка: «Организовать передачу в приют» серая с причиной', r);
      check(r.fix && r.fix.d && /решает/.test(r.fix.small + r.fix.why), '1. «Ветеринар»: стерилизация чужого — серая с причиной', r.fix);
      check(r.rehome === false && r.still, '1. приют: чужой питомец остаётся', r);
      check(r.catSlot === 1 && r.catHours, '1. свой кот: место и часы — ваши', r);
      check(/решения о нём принимает/.test(r.status) && r.rows.some(x => /Чей/.test(x)), '1. карточка: строка «Чей» и статус чужого питомца', r);
      check(!errors.length, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. Вязка — по галочке ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const cat = __pet('cat', 'player', { breed38: 'british', sex38: 'f', months: 30 });
        const old = __pet('cat', 'player', { breed38: 'british', sex38: 'f', months: 30, breeding80: { enabled: true, next: 0 } });
        const offers = [];
        for (let i = 0; i < 10; i++) { __month(); offers.push(!!cat.breeding80?.offer || !!old.breeding80?.offer); }
        const out = { none: offers.every(x => !x), on: cat.breeding80?.enabled, old: old.breeding80?.enabled };
        petDetails(cat.id);
        const t = __btns().find(x => x.t === 'Получать предложения о вязке');
        out.toggle = t && { set: t.set, d: t.d };
        out.row = [...document.querySelectorAll('#modal .top273 .row273')].map(e => e.textContent).find(x => /Вязка/.test(x));
        __close();
        breedToggle2738(cat.id); __close();
        let got = false;
        for (let i = 0; i < 6 && !got; i++) { __month(); got = !!cat.breeding80?.offer; }
        out.got = got;
        return out;
      });
      check(r.none && r.on === false && r.old === false, '2. без галочки предложений о вязке нет, у прежней «молча включённой» — выключена', r);
      check(r.toggle && r.toggle.set && !r.toggle.d && /не приходят/.test(r.row || ''), '2. карточка: «Получать предложения о вязке» в «Что поменять», строка «Вязка»', r);
      check(r.got, '2. с галочкой предложение приходит', r);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. «Питомец пропал» — только дома ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const mom = parents17()[0] || __person('Мать', 60, 60, 'f');
        mom.city18 = Object.values(cities[s.country]).find(c => c !== residenceCity()) || 'Другой';
        if (mom.city18 === residenceCity()) mom.city18 = 'Другой город';
        const dog = __pet('dog', mom.id, { keeper: mom.id, payer: mom.id, city: mom.city18 });
        const z = incidents56(); z.lastEvent = -99; z.events = []; z.missing = [];
        const out = { home: petAtHome183(dog), pool: incidentPool56().includes('petEscape'), made: !!createIncident56('petEscape') };
        const cat = __pet('cat', 'player');
        z.lastEvent = -99; z.events = [];
        const order = s.pets.map(p => p.id);
        const rr = __rand(() => createIncident56('petEscape'));
        out.lost = z.missing.map(m => m.pet.id);
        out.cat = cat.id; out.dogStill = s.pets.some(p => p.id === dog.id);
        out.order = s.pets.map(p => p.id).join() === order.filter(id => id !== cat.id).join();
        return out;
      });
      check(r.home === false && r.pool === false && r.made === false, '3. собака мамы в другом городе не может «пропасть»', r);
      check(r.lost.length === 1 && r.lost[0] === r.cat && r.dogStill && r.order, '3. пропадает свой кот, который живёт дома; порядок питомцев прежний', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Передать — только с согласия ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const mom = parents17()[0];
        mom.city18 = residenceCity(); mom.country = s.country; mom.inner.trust = 60; mom.age = 60;
        const cat = __pet('cat', 'player');
        prefsOwn2772(mom).pets = 'none';
        const lo = consentP2738(mom, cat, 'give');
        prefsOwn2772(mom).pets = 'cat';
        const hi = consentP2738(mom, cat, 'give');
        prefsOwn2772(mom).pets = 'none';
        const key = 'give|' + cat.id + '|' + mom.id;
        const expect = h2752('2738|ask|' + key + '|0') < lo;
        const head = s.log[0];
        const rr = __rand(() => assignPetHome183(cat.id, mom.id));
        const out = { lo, hi, expect, done: rr.out, calls: rr.calls, owner: cat.household183.owner, rec: s.log[0] !== head ? s.log[0].title : '' };
        if (!expect) {
          out.wait = !!s.pets2738?.ask?.[key] && s.pets2738.ask[key].until > s.clock.ticks;
          petDetails(cat.id);
          out.btn = __btns().find(x => x.t === 'Передать питомца · ' + mom.name);
          __close();
        }
        // Передача близкому (estates58): прежний бросок — по зерну, без Math.random игры.
        const cat2 = __pet('cat', 'player');
        const friend = __person('Друг', 70, 33, 'f'); friend.inner.trust = 70;
        const t2 = __rand(() => transferPetToNPC58(cat2.id, friend.id));
        out.t2calls = t2.calls;
        return out;
      });
      check(r.lo < r.hi, '4. «не хочет животных» — согласие ниже, чем у любящей кошек', r);
      check(r.done === r.expect && r.calls === 0, '4. «Передать питомца» — по согласию (h2752), случайные числа игры не тратятся', r);
      check(r.expect ? r.owner !== 'player' : (r.owner === 'player' && /не могут принять/.test(r.rec) && r.wait && r.btn && r.btn.d), '4. отказ — запись, кнопка серая до срока «спросить снова»', r);
      check(r.t2calls === 0, '4. передача близкому (estates58) без Math.random игры', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Подарок родителей — ваш в 18 ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        const mom = parents17()[0];
        for (const q of parents17()) { q.privateCash = 0; q.city18 = residenceCity(); q.country = s.country; }
        mom.privateCash = c().cost * 3;
        const age0 = s.age; s.age = 17;
        const R = Math.random; Math.random = () => .01;
        let asked; try { asked = askParent67('dog'); } finally { Math.random = R; }
        __close();
        const dog = s.pets.find(p => p.kind === 'dog');
        const h = dog && dog.household183;
        const out = { asked, owner0: h && h.owner, foreignHours: dog ? petHours() : -1, slots: petSlots38() };
        s.pets2738 = { ask: {}, age: 17 }; s.age = 18;
        const head = s.log[0];
        giftMonth2738();
        out.owner = h.owner; out.keeper = h.keeper; out.payer = h.payer; out.rec = s.log[0] !== head ? s.log[0].title + ': ' + s.log[0].text : '';
        out.slots1 = petSlots38();
        s.age = age0;
        return out;
      });
      check(r.asked && r.owner0 !== 'player' && r.foreignHours === 0 && r.slots === 0, '5. подарок до 18 — питомец родителя: ваших часов и места не берёт', r);
      check(r.owner === 'player' && r.keeper === 'player' && r.payer !== 'player' && /^Теперь ваша? · /.test(r.rec) && r.slots1 === 1, '5. в 18 — ваш: владелец и дом — вы, уход оплачивает прежний плательщик, запись', r);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Разведённые родители: где «дома» собака ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        const ps = parents17(); const mom = ps.find(p => p.role === 'Мать') || ps[0], dad = ps.find(p => p !== mom) || __person('Отец', 60, 45, 'm');
        for (const q of [mom, dad]) { q.city18 = residenceCity(); q.country = s.country; }
        s.age = 12; s.housing.mode = 'parents'; s.housing.occupant = mom.id;
        s.family17 = s.family17 || {}; s.family17.separation132 = { otherParentId: dad.id };
        const dDog = __pet('dog', dad.id, { keeper: dad.id, payer: dad.id });
        const mCat = __pet('cat', mom.id, { keeper: mom.id, payer: mom.id });
        const gift = __pet('dog', dad.id, { keeper: dad.id, payer: dad.id, familyGift67: true });
        const out = { dad: petAtHome183(dDog), mom: petAtHome183(mCat) };
        giftHome2738(gift);
        out.gift = { keeper: gift.household183.keeper === mom.id, payer: gift.household183.payer === mom.id, owner: gift.household183.owner === dad.id };
        petDetails(dDog.id);
        out.where = [...document.querySelectorAll('#modal .top273 .row273')].map(e => e.textContent).find(x => /Где живёт/.test(x)) || '';
        __close();
        return out;
      });
      check(r.dad === false && r.mom === true, '6. собака папы, который живёт отдельно, — не дома; кошка мамы, с которой живёте, — дома', r);
      check(r.gift.keeper && r.gift.payer && r.gift.owner, '6. подарок по просьбе живёт у того, с кем живёт ребёнок, он и платит', r);
      check(/У папы/.test(r.where), '6. карточка: «Где живёт — У папы — Имя · Город»', r);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. Языковая программа: кто присмотрит за питомцами ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __grow(30); s.job = null; s.cash = c().cost * 8; s.clock.tasks = []; s.studyTrack = null;
        try { path16().study = null; } catch (e) {}
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close(); s.cash = c().cost * 8;
        const cat = __pet('cat', 'player');
        const why = languageStayWhy53('fr', 1);
        applyLanguageStay53('fr', 1); languageStayMenu53();
        const out = { why, title: __title(), btns: __btns().map(b => b.t), card: !!document.querySelector('#modal .top273'), trips0: languageStays53().trips.length };
        const b = [...document.querySelectorAll('#modal button')].find(x => /^Зоогостиница · /.test(optLabel273(x)));
        if (b) b.click();
        const t = languageStays53().trips.at(-1);
        out.plan = t && t.pets2738 && t.pets2738.mode; out.fee0 = t && t.pets2738 && t.pets2738.fee;
        out.after = __title();
        if (t) { t.status = 'ready'; t.review = s.clock.ticks; }
        const cash0 = s.cash, head = s.log[0];
        __month();
        out.away = t && t.status; out.lang = cat.lang2738 && cat.lang2738.mode;
        out.paid = ensureFamily17().ledger.some(e => String(e.key).includes(':pets2738')); out.fee1 = t && t.pets2738 && t.pets2738.paid;
        out.rec = s.log.slice(0, 8).map(e => e.title).filter(x => /Питомцы на время курсов/.test(x)).length;
        out.lost = incidentPool56().includes('petEscape');
        return out;
      });
      check(!r.why.length && r.title === 'Питомцы на время курсов' && r.card && r.btns.some(x => /^Зоогостиница · /.test(x)) && r.trips0 === 0, '7. заявка на курсы с котом — сначала окно «Питомцы на время курсов» (карточка)', r);
      check(r.plan === 'hotel' && r.after === 'Курсы в стране языка', '7. выбор ухода — заявка подана с планом, дальше список курсов', r);
      check(r.away === 'away' && r.lang === 'hotel' && r.paid && r.rec >= 1 && r.fee0 > 0 && r.fee1 === r.fee0, '7. отъезд: оплачена цена, закреплённая при заявке, у кота — «на время курсов», запись', r);
      check(!errors.length, '7. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 8. Беременность — от настоящего контакта ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const f = __pet('cat', 'player', { sex38: 'f', months: 30 });
        const z = petFamily79(); const t0 = s.clock.ticks;
        // Одна самка: помёта нет никогда.
        for (let k = 0; k < 120; k++) { s.clock.ticks = t0 + k; mateMonth2738(); }
        const out = { alone: z.litters.length };
        // Самец, кастрированный: тоже нет.
        const m = __pet('cat', 'player', { sex38: 'm', months: 30, fixed79: true });
        for (let k = 0; k < 120; k++) { s.clock.ticks = t0 + k; mateMonth2738(); }
        out.fixed = z.litters.length;
        m.fixed79 = false;
        let k = 0; for (; k < 400 && !z.litters.length; k++) { s.clock.ticks = t0 + k; mateMonth2738(); }
        const l = z.litters[0];
        out.mate = l && { why: l.accident2738, father: l.father === m.id, due: l.due - s.clock.ticks };
        out.rec = s.log[0]?.title || '';
        if (l) { s.clock.ticks = l.due; const rr = __rand(() => birth2738(l)); petFamilyMonth79(); out.born = { st: l.status, n: l.young.length, calls: rr.calls }; }
        // Вернулась после пропажи: беременность по зерну пропажи (метисы).
        const g = __pet('dog', 'player', { sex38: 'f', months: 30 });
        let started = -1; for (let i = 0; i < 400; i++) if (h2752('2738|stray|' + g.id + '|' + i) < .2) { started = i; break; }
        s.clock.ticks = started + 3;
        const q = { id: 'inc-test', rolls: [0], status: 'acknowledged' }, mm = { id: 'inc-test', pet: g, country: s.country, city: residenceCity(), status: 'searching', started, attempts: 0 };
        s.pets = s.pets.filter(p => p !== g); incidents56().events.push(q); incidents56().missing.push(mm);
        returnPet56(q, mm);
        const sl = z.litters.find(x => x.mother === g.id);
        out.stray = sl && { why: sl.accident2738, breed: sl.breed38, ped: sl.pedigree81 };
        out.strayText = s.log.slice(0, 3).map(e => e.text).join(' ');
        // Без галочки и без самца — плановых помётов «из воздуха» нет: 24 месяца одна самка.
        return out;
      });
      check(r.alone === 0 && r.fixed === 0, '8. одна самка или кастрированный самец — помёта нет', r);
      check(r.mate && r.mate.why === 'mate' && r.mate.father && r.mate.due === 2 && /^Незапланированный помёт · /.test(r.rec), '8. самка и самец дома — незапланированный помёт, запись со стерилизацией', r);
      check(r.born && r.born.st === 'born' && r.born.n >= 1 && r.born.calls === 0, '8. роды своего помёта — без случайных чисел игры', r);
      check(r.stray && r.stray.why === 'stray' && !r.stray.breed && !r.stray.ped && /беременной/.test(r.strayText), '8. вернулась после пропажи — беременна (метисы), в записи — стерилизация', r);
      check(!errors.length, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 9. Карточки окон, причины, возраст просьб, отрисовка не пишет ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const dog = __pet('dog', 'player', { sex38: 'm', months: 30 });
        petDetails(dog.id); __close(); petMenu(); __close(); render();
        const before = JSON.stringify(s);
        petDetails(dog.id);
        const out = { card: !!document.querySelector('#modal .top273'), main: __btns().filter(b => b.main).map(b => b.t), foot: __btns().filter(b => b.foot).map(b => b.t), profile: !!document.querySelector('#modal .infos273 .pet-profile201'), art: !!document.querySelector('#modal .card2738 .pet-art38') };
        __close();
        petMenu(); out.menu = { card: !!document.querySelector('#modal .top273'), main: __btns().filter(b => b.main).map(b => b.t), rows: [...document.querySelectorAll('#modal .top273 .row273')].map(e => e.textContent) }; __close();
        render();
        out.same = JSON.stringify(s) === before;
        petAcquireMenu38(petOffer38('cat')); out.get = { card: !!document.querySelector('#modal .top273'), main: __btns().filter(b => b.main).map(b => b.t), name: !!document.querySelector('#modal #petName38') }; __close();
        const fr = __person('Друг', 70, 33, 'f'); fr.inner.trust = 70; fr.privateCash = c().cost;
        /* 275.75: о передержке просит только тот, у кого есть свой питомец (estates58) */ estates58().pets.push({ id: 'rec2738', owner: fr.id, status: 'owned', pet: { id: 'npc2738', kind: 'cat', name: 'Мурка', sex38: 'f', alive: true, months: 30, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1 } });
        const q = makeSittingOffer38(fr, 'cat', 2); __close();
        if (q) { sittingDetails38(q.id); out.sit = { card: !!document.querySelector('#modal .top273'), main: __btns().filter(b => b.main).map(b => b.t) }; __close(); }
        petVet79(dog.id); out.vet = { card: !!document.querySelector('#modal .top273'), main: __btns().filter(b => b.main).map(b => b.t) }; __close();
        // Причина у «Принять в свою семью» для ребёнка.
        const w = why273.filter(x => typeof x.title === 'function' && x.title('Мурка · кому заботиться дальше'));
        const a0 = s.age; s.age = 12; out.estate = w.map(x => x.why('Принять в свою семью', {}, 'Мурка · кому заботиться дальше')).join(''); s.age = a0;
        // Возраст просьб.
        out.ages = [wishes67.cat[1], wishes67.rabbit[1], wishes67.dog[1]];
        s.age = 6; out.dog6 = requestWhy67('dog'); s.age = a0;
        const k = __person('Ребенок', 70, 6, 'm'); k.birth49 = { method: 'birth', parents: ['player'] };
        let kidDog = false; const base = k.id; for (let i = 0; i < 80; i++) { k.id = base + 'x' + i; if (petAskKind46(k) === 'dog') { kidDog = true; break; } }
        out.kid6 = kidDog ? childKinds55(k).includes('pet') : 'n/a';
        // Тексты: «Животные дома · N» — только кто дома.
        const mom = parents17()[0]; mom.city18 = 'Другой город';
        __pet('cat', mom.id, { keeper: mom.id, payer: mom.id, city: 'Другой город' });
        const html = activitiesView();
        out.dash = (/Животные( дома)? · (\d+)/.exec(html) || [])[2];
        return out;
      });
      check(r.card && r.main.includes('Прогулка по району') && r.foot.includes('Все животные') && r.profile && r.art, '9. карточка питомца: прогулка — главной, анкета — в «Подробнее», картинка на месте', r);
      check(r.menu.card && r.menu.main.includes('Взять из приюта') && r.menu.rows.some(x => /Места дома/.test(x)), '9. «Животные дома» — карточка: места, часы, «Взять из приюта»', r.menu);
      check(r.same, '9. отрисовка карточек ничего не пишет в сохранение', r);
      check(r.get.card && r.get.main.includes('Подготовить переезд домой') && r.get.name, '9. «завести» — карточка, поле клички на месте', r.get);
      check(r.sit && r.sit.card && r.sit.main.includes('Согласиться'), '9. передержка — карточка', r.sit);
      check(r.vet.card && r.vet.main.some(x => /^Кастрация · /.test(x)), '9. «Ветеринар и разведение» — карточка, операция главной', r.vet);
      check(/До 18 лет/.test(r.estate), '9. «Принять в свою семью» у ребёнка — серая с причиной', r.estate);
      check(JSON.stringify(r.ages) === '[5,6,7]' && /возрасту/.test(r.dog6), '9. просьба героя: кошка с 5, кролик с 6, собака с 7', r);
      check(r.kid6 === false || r.kid6 === 'n/a', '9. ребёнок героя в 6 лет собаку не просит', r.kid6);
      check(r.dash === '1', '9. «Животные дома · N» — только кто дома', r.dash);
      check(!errors.length, '9. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 10. По проверке: подросток, черта, ожидание отказа, умерший хранитель, порядок, цена курсов ----------
    {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, () => {
        __alone(32);
        const out = {};
        // Беременность у героя до 18: роды и пристройство родителями (окон помёта нет).
        const g = __pet('cat', 'player', { sex38: 'f', months: 30 });
        let started = -1; for (let i = 0; i < 400; i++) if (h2752('2738|stray|' + g.id + '|' + i) < .35) { started = i; break; }
        s.age = 15; s.clock.ticks = started + 3;
        const q = { id: 'inc-t10', rolls: [0], status: 'acknowledged' }, mm = { id: 'inc-t10', pet: g, country: s.country, city: residenceCity(), status: 'searching', started, attempts: 0 };
        s.pets = s.pets.filter(p => p !== g); incidents56().events.push(q); incidents56().missing.push(mm);
        returnPet56(q, mm);
        const l = petFamily79().litters.find(x => x.mother === g.id);
        if (l) { s.clock.ticks = l.due; s.pending = []; petFamilyMonth79(); out.born = l.status; out.win = s.pending.filter(x => x.type === 'litter260').length; s.clock.ticks = l.ready; petFamilyMonth79(); out.left = l.young.filter(y => y.status === 'available').length; }
        s.age = 32;
        // Черта (traitsBase2772) — тот же порядок: пропадает тот, кто дома.
        const mom = parents17()[0]; mom.city18 = 'Другой город';
        const far = __pet('dog', mom.id, { keeper: mom.id, payer: mom.id, city: 'Другой город' });
        s.pets = [far, ...s.pets.filter(p => p !== far)];
        const z = incidents56(); z.lastEvent = -99; z.events = []; z.missing = [];
        out.trait = typeof traitsBase2772 === 'object' ? (traitsBase2772.createIncident56('petEscape'), z.missing.map(m => m.pet.id)) : 'n/a';
        out.far = far.id; out.farStill = s.pets.includes(far);
        // Ожидание после отказа: номер попытки не растёт.
        const cat = __pet('cat', 'player'); const fr = __person('Друг', 70, 33, 'f'); fr.inner.trust = 46;
        prefsOwn2772(fr).pets = 'none';
        let tries = 0; for (; tries < 40; tries++) { s.pets2738 = { ask: {} }; delete generations58().retry['pet-transfer:' + cat.id + ':' + fr.id]; cat.id = cat.id.replace(/x\d+$/, '') + 'x' + tries; if (h2752('2738|ask|give|' + cat.id + '|' + fr.id + '|0') >= consentP2738(fr, cat, 'give')) break; }
        transferPetToNPC58(cat.id, fr.id); const n1 = s.pets2738.ask['give|' + cat.id + '|' + fr.id]?.n;
        transferPetToNPC58(cat.id, fr.id); transferPetToNPC58(cat.id, fr.id);
        out.n = [n1, s.pets2738.ask['give|' + cat.id + '|' + fr.id]?.n];
        // Подарок, хранитель умер: текст без пустого «у — .», питомец ваш и живёт с вами.
        const dad = __person('Отец', 60, 60, 'm');
        const gift = __pet('dog', dad.id, { keeper: dad.id, payer: dad.id, familyGift67: true });
        dad.alive = false;
        s.pets2738.age = 17; s.age = 18; const head = s.log[0]; giftMonth2738();
        out.gift = { rec: s.log[0] !== head ? s.log[0].text : '', keeper: gift.household183.keeper, payer: gift.household183.payer, mine: mine2738(gift) };
        s.age = 32;
        petDetails(gift.id); out.giftRows = [...document.querySelectorAll('#modal .top273 .row273')].map(e => e.textContent); __close();
        // «Получать предложения о вязке» — после «Все животные».
        const b = __pet('cat', 'player', { sex38: 'f', months: 30, breed38: 'british' });
        let order = null; const old = show; show = function (title, text, opts, ...rest) { if (!order) order = opts.map(o => o.label); return old.call(this, title, text, opts, ...rest); };
        try { petDetails(b.id); } finally { show = old; } __close();
        out.order = order && order.slice(-2);
        return out;
      });
      check(r.born === 'born' && r.win === 0 && r.left === 0, '10. у героя до 18: роды и малышей пристраивают родители, окон помёта нет', r);
      check(r.trait === 'n/a' || r.trait.length === 1 && r.trait[0] !== r.far && r.farStill, '10. черта (traitsBase2772): пропадает тот, кто дома', r);
      check(r.n[0] === 1 && r.n[1] === 1, '10. клики во время ожидания отказа не тратят попытки', r.n);
      check(!/у\s+—|у —\s*\./.test(r.gift.rec) && r.gift.keeper === 'player' && r.gift.payer === 'player' && r.gift.mine && !r.giftRows.some(x => /Отец|умер/.test(x)), '10. подарок при умершем хранителе: ваш, живёт с вами, текст и карточка без него', r);
      check(r.order && r.order[0] === 'Все животные' && /предложения о вязке/.test(r.order[1]), '10. «Получать предложения о вязке» — после «Все животные»', r.order);
      check(!errors.length, '10. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally {
    await browser.close();
    console.log(`\n${pass} ok, ${fail} fail`);
    process.exit(fail ? 1 : 0);
  }
})();
