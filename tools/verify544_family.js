// Проверки сборки 544 «Дети и семья» (family544-data.js, family544.js, family544-win.js).
//   node tools/verify544_family.js            — с индексом цен 294
//   INF=off node tools/verify544_family.js    — без индекса
//   BASE=1 — index.html без файлов 544: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Взрослый ребёнок: первая подработка (16–17), окно «Куда после школы» (17), совет меняет educationWish, первая
//     работа (18–22) — запись; карточка — «Первые шаги».
//  2. Жильё с питомцем: правило объявления; залог за животных в houseMoveQuote41 = списание rentHouse41; «нельзя» —
//     серая «Снять и переехать», rentHouse41 отказывает; строки на карточке объявления.
//  3. Уход за питомцем пополам с партнёром: строка «Приходит», кошелёк партнёра, прогноз = факт 4 мес.; «Финансы» —
//     питомцы, за которых платит семья.
//  4. Школы: частная — строка «Школа» = списание, прогноз = факт; «Возить в школу другого района» — рейтинг, часы
//     недели 276 (младше 12), дорога ребёнка (старше 12), «Перевести в школу своего района».
//  5. Без window.__fam544On — s побайтово как без файлов 544 (12 мес.); с ним — 12 мес. без NaN и ошибок.
//  6. (проверка) Съезд от родителей с питомцем: «нельзя с животными» не держит — окно 291 «Питомцы и съезд» не даёт взять
//     питомца, он остаётся у родителей, залога за животных нет; «залог за животных» — только за тех, кого берёте.
//  7. (проверка) Уход пополам, когда у партнёра почти нет денег (без работы; с работой и пустым кошельком): прогноз = факт
//     6 мес. — партнёр отдаёт половину в начале месяца из денег на начало месяца, прогноз ведёт его деньги так же.
//  8. (проверка) Двое детей в школах двух других районов — часы за каждый район; «Неделя не сходится» — «Школа своего
//     района · Имя» освобождает часы.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="family544(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 534, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fam544On = 1; }, [on, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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
  // 531 по проверке: startAge — аргументом (раньше в браузер уходило String(startAge) элемента #startAge — «[object …]»,
  // и все страницы рождались с нуля лет); в «Начале жизни» только 0 и 18.
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // 531 по проверке (как 478, 507, 508): зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами
  // таймеры и их микрозадачи сдвигали счётчик Date.now — под нагрузкой раздел 10 мигал.
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 4) => { const F = forecast27514(n), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact }; };
    window.btns = () => [...document.querySelectorAll('#modal button')];
    window.__kid = (age, g = 'm') => { const p = person('Ребенок', age, g); p.id = 'kid544-' + age + g; p.bio27 = { parents: ['player'], educationWish: .4, skill: 30, education: [], ambition: .5, childrenWish: .5, health: 80 }; p.inner = { trust: 60, affection: 60, strain: 0 }; p.city18 = residenceCity(); p.privateCash = 0; p.school = { type: 'public', grades: 65, badTerms: 0, country: s.country, independence: 0 }; s.people.push(p); return p; };
    window.__pet = () => { const p = { id: 'pet544', name: 'Рекс', kind: 'dog', alive: true, age: 3, sex38: 'm', source38: 'shelter', months: 36, withYou: 0, trait: pick(petKinds.dog.traits), bond: 60, life: 150, lastCare: -1, notes: [], art38: typeof petArtFor38 === 'function' ? petArtFor38('dog', null, 'pet544') : null, care39: { strain: 0, condition: 100 } }; s.pets = s.pets || []; s.pets.push(p); try { petHousehold183(p); } catch (e) {} return p; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), e = order.indexOf('events542.js'), d = order.indexOf('family544-data.js'), j = order.indexOf('family544.js'), f90 = order.indexOf('fixes27590-data.js'), w = order.indexOf('family544-win.js'), g = order.indexOf('gate277b.js');
    check(BASE || d > e && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. family544-data.js и family544.js — после events542, перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || w > 0 && w < g, '0. family544-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['family544.js', 'family544-data.js', 'family544-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 415), '0. кэш life-offline-317.415 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 544 && +b414[3] === cache, '0. build414 — сборка 544 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || ver.dv(INDEX0, 415), '0. director277-data.js — ?v=317.415 или новее');
    check(BASE || /\['544','Дети и семья',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 544');
    check(BASE || /LIVE_DATA = \{[^}]*'family544-data\.js'/.test(D('tools/text_audit.py')), '0. family544-data.js — в LIVE_DATA text_audit');
    check(BASE || /family544:\s*544/.test(D('tools/order_check.js')), '0. order_check: LATE.family544');
    const src = BASE ? '' : ['family544.js', 'family544-data.js', 'family544-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-544.txt')), '0. CHANGES-544.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 544' : 'код: файлы 544') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Взрослый ребёнок ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5441 });
      const r = await ev(pg, () => {
        __adult(45);
        const out = {};
        if (typeof cfg544 === 'undefined') return { none: 1 };
        cfg544.kid.gig.share = 1; cfg544.kid.gig.span = 1;
        const k = __kid(16), cash0 = s.cash;
        for (let i = 0; i < 3; i++) __month();
        out.gig = s.log.slice(0, 40).some(e => /^Первая подработка · /.test(e.title));
        out.wallet = k.privateCash;
        // Окно «Куда после школы».
        k.age = 17;
        let q = null;
        for (let i = 0; i < 8 && !q; i++) { __month(true); q = s.pending.find(x => x.type === 'fam544'); if (!q) s.pending = []; }
        out.q = !!q;
        if (q) {
          s.pending = [q]; resolvePending();
          const B = btns();
          out.win = $('#modal').open && /Куда после школы/.test($('#modal').textContent);
          out.hint = /послушает — \d+%/.test($('#modal').textContent);
          out.pay = B.some(b => /Оплатить учёбу/i.test(b.textContent));
          const st = B.find(b => /Посоветовать учиться дальше/i.test(b.textContent));
          if (st) st.click();
          out.adv = s.fam544?.kid?.[k.id]?.adv;
          out.wish = k.bio27.educationWish;
          out.rec = s.log.slice(0, 5).some(e => /^Куда после школы · /.test(e.title));
          if ($('#modal').open) closeModal();
        }
        // Первая работа.
        k.age = 19; k.bio27.job = { profession: 'cashier', title: 'Кассир', incomeRatio: .7, months: 0 };
        __month();
        out.job = s.log.slice(0, 20).find(e => /^Первая работа · /.test(e.title))?.text || '';
        const secs = personSections42(k);
        out.card = (secs || []).some(x => x.title === 'Первые шаги');
        out.bad = __bad();
        return out;
      });
      check(r.gig && r.wallet > 0, '1. первая подработка 16–17 — запись, деньги в кошелёк ребёнка', r);
      check(r.q && r.win && r.hint && r.pay, '1. окно «Куда после школы» — «послушает — N%», «Оплатить учёбу»', r);
      check(r.adv && r.adv.k === 'study' && (r.adv.ok ? r.wish >= .7 : r.wish === .4) && r.rec, '1. совет: исход по шансу, educationWish, запись', r);
      check(/Кассир/.test(r.job) && /Вы советовали|Как вы|$/.test(r.job), '1. первая работа — запись с профессией и заработком', r.job);
      check(r.card, '1. карточка ребёнка — «Первые шаги»', r);
      check(!r.bad?.length && !errors.length, '1. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 2. Жильё с питомцем ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5442 });
      const r = await ev(pg, () => {
        __adult(30);
        if (typeof petRule544 === 'undefined') return { none: 1 };
        const out = {}; const pet = __pet();
        out.h = petHousehold183(pet).keeper;
        const city = residenceCity();
        const L = [];
        for (const kind of ['flat', 'room', 'house']) { const m = market41('rent', kind, city); if (m) L.push(...m.listings); }
        out.n = L.length;
        const no = L.find(q => petRule544(q) === 'no'), dep = L.find(q => petRule544(q) === 'dep'), ok = L.find(q => petRule544(q) === 'ok');
        out.kinds = [!!no, !!dep, !!ok];
        if (dep) {
          const x = houseMoveQuote41(dep);
          out.dep = { pet: x.pet544, want: Math.min(cfg544.pets.depMax, cfg544.pets.depK) * dep.rent, needed: x.needed, calc: Math.max(0, x.moving + x.deposit - x.refund) };
          s.cash = x.needed + 1e6;
          const c0 = s.cash; let okRent = rentHouse41(dep);
          if (!okRent && $('#modal').open) { const b = btns().find(b => /^\s*Переехать/i.test(b.textContent)); if (b) { b.click(); okRent = s.housing.mode === 'rent' && s.housing.listing41?.id === dep.id; } if ($('#modal').open) closeModal(); }
          out.rentDep = { ok: okRent, spent: c0 - s.cash, deposit: s.housing.deposit, want: x.deposit };
        }
        if (no) {
          s.cash = 1e9;
          offerBuild2734(no, {});
          const card = offerBuild2734(no, {});
          out.cardNo = (card.need || []).some(n => /не сдаёт с животными/.test(n.text)) && card.rows.some(r => r.label === 'Животные');
          housingOfferDetails41(no);
          const b = btns().find(b => /Снять и переехать/i.test(b.textContent));
          out.btnOff = !!b && (b.disabled || b.getAttribute('aria-disabled') === 'true');
          if ($('#modal').open) closeModal();
          const h0 = JSON.stringify(s.housing);
          out.rentNo = rentHouse41(no);
          out.housingSame = JSON.stringify(s.housing) === h0;
        }
        out.bad = __bad();
        return out;
      });
      check(r.h === 'player' && r.kinds && r.kinds.every(Boolean), '2. у объявлений есть все три правила', r);
      check(r.dep && Math.abs(r.dep.pet - r.dep.want) < .01 && Math.abs(r.dep.needed - r.dep.calc) < .01, '2. залог за животных — в houseMoveQuote41', r.dep);
      check(r.rentDep && r.rentDep.ok && Math.abs(r.rentDep.deposit - r.rentDep.want) < .01, '2. rentHouse41 берёт залог с животными (как на карточке)', r.rentDep);
      check(r.cardNo && r.btnOff, '2. «нельзя с животными» — причина на карточке, «Снять и переехать» серая', r);
      check(r.rentNo === false && r.housingSame, '2. rentHouse41 отказывает, жильё не меняется', r);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 3. Уход пополам ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5443 });
      const r = await ev(pg, () => {
        __adult(35);
        if (typeof splitSet544 === 'undefined') return { none: 1 };
        const out = {};
        const P = person('Партнер', 34, s.gender === 'f' ? 'm' : 'f'); P.id = 'pt544'; P.inner = { trust: 70, affection: 70, strain: 0 }; P.cohabit = true; P.city18 = residenceCity(); P.privateCash = 1e8; P.partnerSince = s.clock.ticks - 24;
        s.people.push(P);
        const pet = __pet();
        s.cash = 5e6;
        petDetails(pet.id);
        out.btn = btns().some(b => /Платить за уход пополам/i.test(b.textContent));
        if ($('#modal').open) closeModal();
        splitSet544(pet.id, true); if ($('#modal').open) closeModal();
        const L = lines27514();
        out.line = (L.inc || []).find(x => x.id === 'pet544');
        out.half = (typeof petMonthly98 === 'function' ? petMonthly98('dog') : 0) / 2;
        const w0 = P.privateCash;
        out.fc = __fcFact(4);
        out.paid = w0 - P.privateCash;
        // Семья платит: питомец мамы у вас дома.
        petHousehold183(pet).payer = 'pt544';
        const card = financeBuild2734({});
        out.fam = (card.rows || []).some(r => r.label === 'Питомцы — платит семья');
        out.bad = __bad();
        return out;
      });
      check(r.btn, '3. в карточке питомца — «Платить за уход пополам · Имя»', r);
      check(r.line && Math.abs(r.line.v - r.half) < .5, '3. строка «Приходит» — половина ухода', r);
      check(r.fc && r.fc.F.every((f, i) => Math.abs(f.cash - r.fc.fact[i]) <= 2), '3. прогноз = факт 4 мес. (уход пополам)', r.fc);
      check(r.paid > 0, '3. партнёр платит из своего кошелька', r);
      check(r.fam, '3. «Финансы» — питомцы, за которых платит семья', r);
      check(!r.bad?.length && !errors.length, '3. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 4. Школы ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5444, flags: ['__sport474On'] });
      const r = await ev(pg, () => {
        __adult(38);
        const out = {};
        s.cash = 5e7;
        const k = __kid(8, 'f'), o = __kid(13, 'm');
        k.school.type = 'private';
        out.fc = __fcFact(3);
        out.line = (lines27514().out || []).find(x => x.id === 'school')?.v;
        out.fee = c().cost * schools.private.fee / 12;
        k.school.type = 'public';
        __month();
        out.d474 = k.school.d474 ? { r: k.school.d474.r, a: k.school.d474.a } : null;
        if (typeof farCands544 !== 'function' || !k.school.d474) return out;
        k.school.d474.r = 1; o.school.d474 = o.school.d474 || { ...k.school.d474 }; o.school.d474.r = 1;
        const C = farCands544(k);
        out.cands = C.map(x => x.r);
        schoolMenu(k.id);
        out.btn = btns().some(b => /Возить в школу другого района/i.test(b.textContent));
        out.privHint = /строка «Школа»/.test($('#modal').textContent);
        if ($('#modal').open) closeModal();
        const h0 = schedule23().total;
        if (C[0]) { doFar544(k.id, C[0]); if ($('#modal').open) closeModal(); }
        out.far = k.school.d474?.far544 || null; out.rNew = k.school.d474?.r;
        out.sch = schedule23().fam544; out.dh = schedule23().total - h0;
        out.wk = (week276().lines || []).some(l => l.key === 'fam544');
        __month();
        out.keep = k.school.d474?.far544 || null;
        const w0 = childWeek27526(o).total ?? JSON.stringify(childWeek27526(o));
        if (C[0]) doFar544(o.id, C[0]); if ($('#modal').open) closeModal();
        const w1 = childWeek27526(o).total ?? JSON.stringify(childWeek27526(o));
        out.road = [w0, w1];
        backFar544(k.id); if ($('#modal').open) closeModal();
        out.back = !k.school.d474?.far544 && k.school.d474?.a === out.d474.a;
        out.bad = __bad();
        return out;
      });
      check(r.fc && r.fc.F.every((f, i) => Math.abs(f.cash - r.fc.fact[i]) <= 2), '4. частная школа — прогноз = факт 3 мес.', r.fc);
      check(r.line && Math.abs(r.line - r.fee) < .5, '4. строка «Школа» = плата частной школы', [r.line, r.fee]);
      check(r.d474 && r.cands && r.cands.length > 0 && r.btn && r.privHint, '4. «Возить в школу другого района» — кандидаты с рейтингом выше, кнопка; подсказка частной', r);
      check(r.far && r.rNew > 1 && r.sch === 3 && r.wk, '4. школа другого района: рейтинг, часы родителя в неделе 276', r);
      check(r.keep === r.far, '4. ход месяца 474 не возвращает школу района', r);
      check(r.road && r.road[1] !== r.road[0], '4. ребёнку старше 12 — дорога длиннее', r.road);
      check(r.back, '4. «Перевести в школу своего района»', r);
      check(!r.bad?.length && !errors.length, '4. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 5. Без флага — побайтово ----------
    if (want(5)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { index, on, seed: 5445, startAge: 18 });
        const r = await ev(pg, () => { for (let i = 0; i < 12; i++) __month(); return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const A = await run(INDEX0, false), B = await run(INDEXB, false), C = await run(INDEX0, true);
      check(!BASE && typeof A.s === 'string' && A.s === B.s, '5. без window.__fam544On — s побайтово как без файлов 544', A.s && B.s ? (() => { let i = 0; while (i < A.s.length && A.s[i] === B.s[i]) i++; return [A.s.length, B.s.length, A.s.slice(Math.max(0, i - 200), i + 200), B.s.slice(Math.max(0, i - 200), i + 200)]; })() : [A.error, B.error]);
      check(typeof C.s === 'string' && !C.bad.length && !C.errors.length, '5. с флагом — 12 мес. без NaN и ошибок', [C.bad, C.errors, C.error]);
    }
    // ---------- 6. Съезд от родителей с питомцем ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5446 });
      const r = await ev(pg, () => {
        if (typeof movers544 === 'undefined') return { none: 1 };
        const out = {};
        s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null;
        out.mode = s.housing.mode; out.parents = homeParents291().length;
        const pet = __pet();
        out.atp = petsAtParents291().length;
        const city = residenceCity(), L = [];
        for (const kind of ['flat', 'room', 'house']) { const m = market41('rent', kind, city); if (m) L.push(...m.listings); }
        const no = L.find(q => petRule544(q) === 'no'), dep = L.find(q => petRule544(q) === 'dep');
        out.kinds = [!!no, !!dep];
        s.cash = 1e9;
        const snap = JSON.stringify(s);
        if (no) {
          out.blocked = petBlock544(no);
          const card = offerBuild2734(no, {});
          out.cardNeed = (card.need || []).some(n => /не сдаёт с животными/.test(n.text));
          out.cardRow = (card.rows.find(x => x.label === 'Животные') || {}).value;
          out.r1 = rentHouse41(no);
          out.win = $('#modal').open && /Питомцы и съезд/.test($('#modal').textContent);
          const tb = btns().find(b => /Забрать с собой/i.test(b.textContent));
          out.takeOff = !!tb && (tb.disabled || tb.getAttribute('aria-disabled') === 'true');
          out.takeWhy = /останется у родителей/i.test(tb?.closest('.opt,li,div')?.textContent || $('#modal').textContent);
          const go = btns().find(b => /^\s*Переехать/i.test(b.textContent));
          if (go) go.click();
          for (let i = 0; i < 3 && $('#modal').open; i++) { const b = btns().find(b => /^\s*Переехать|Понятно|^\s*Да/i.test(b.textContent)); if (b) b.click(); else closeModal(); }
          out.rented = s.housing.mode === 'rent' && s.housing.listing41?.id === no.id;
          out.dep = s.housing.deposit; out.depBase = no.rent * (typeof depositTerms43 === 'function' ? depositTerms43(no.country).months : 1);
        }
        return out;
      });
      // Пункт «питомец остался у родителей» — finishLeave291 (setTimeout).
      await pg.waitForTimeout(80);
      const r2 = await ev(pg, () => { const p = (s.pets || []).find(x => x.id === 'pet544' && x.alive); return { mine: !!p && p.household183?.keeper === 'player', rec: s.log.slice(0, 12).some(e => /^Остаётся у родителей · Рекс/.test(e.title)), bad: __bad() }; });
      check(r.mode === 'parents' && r.parents > 0 && r.atp > 0 && r.kinds?.every(Boolean), '6. герой у родителей, питомец дома, объявления «нельзя» и «залог» есть', r);
      check(r.blocked === false && !r.cardNeed && /оставить у родителей: Рекс/.test(r.cardRow || ''), '6. «нельзя с животными» у родителей не держит — строка «останутся у родителей»', r);
      // Взять некого — окно с одной кнопкой не спрашивает (275.60 oneChoice27560): съезд идёт сразу, питомец остаётся.
      check(r.win ? r.takeOff : r.r1 === false && r.rented, '6. окно 291: взять питомца нельзя — хозяин не сдаёт с животными (или съезд сразу)', r);
      check(r.rented && Math.abs(r.dep - r.depBase) < .5 && !r2.mine && r2.rec, '6. сняли без питомца: залог без доплаты, питомец у родителей', [r, r2]);
      check(!r2.bad?.length && !errors.length, '6. без NaN и ошибок', [r2.bad, errors]);
      await ctx.close();
      const { pg: pg2, ctx: ctx2, errors: err2 } = await page(browser, { country: 'de', seed: 5446 });
      const d = await ev(pg2, () => {
        if (typeof movers544 === 'undefined') return { none: 1 };
        const out = {}; __pet(); s.cash = 1e9;
        const city = residenceCity(), L = [];
        for (const kind of ['flat', 'room', 'house']) { const m = market41('rent', kind, city); if (m) L.push(...m.listings); }
        const dep = L.find(q => petRule544(q) === 'dep'); if (!dep) return out;
        const q0 = houseMoveQuote41(dep);
        out.cardDep = q0.pet544;
        rentHouse41(dep);
        out.text = /залог: .* за каждое/.test($('#modal').textContent);
        // не брать питомца
        const tb = btns().find(b => /Забрать с собой/i.test(b.textContent)); if (tb && /Едет с вами/i.test(tb.textContent + (tb.title || ''))) tb.click();
        const tb2 = btns().find(b => /Забрать с собой/i.test(b.textContent));
        out.on = /Едет с вами/i.test($('#modal').textContent);
        if (out.on && tb2) tb2.click();
        const go = btns().find(b => /^\s*Переехать/i.test(b.textContent)); if (go) go.click();
        for (let i = 0; i < 3 && $('#modal').open; i++) { const b = btns().find(b => /^\s*Переехать|Понятно|^\s*Да/i.test(b.textContent)); if (b) b.click(); else closeModal(); }
        out.rented = s.housing.listing41?.id === dep.id;
        out.dep = s.housing.deposit; out.base = q0.deposit - q0.pet544;
        return out;
      });
      check(d.cardDep > 0 && d.text && d.rented && Math.abs(d.dep - d.base) < .5, '6. «залог за животных» — на карточке по умолчанию, в окне 291 — правило; питомца не взяли — залог без доплаты', d);
      check(!err2.length, '6. без ошибок (залог)', err2);
      await ctx2.close();
    }
    // ---------- 7. Уход пополам при почти пустом кошельке партнёра ----------
    if (want(7)) {
      for (const job of [false, true]) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5447 + (job ? 1 : 0) });
        const r = await ev(pg, job => {
          __adult(35);
          if (typeof splitSet544 === 'undefined') return { none: 1 };
          const P = person('Партнер', 34, s.gender === 'f' ? 'm' : 'f'); P.id = 'pt544'; P.inner = { trust: 70, affection: 70, strain: 0 }; P.cohabit = true; P.city18 = residenceCity(); P.partnerSince = s.clock.ticks - 24;
          P.occupation = job ? 'Кассир' : 'Поиск работы';
          s.people.push(P);
          const pet = __pet(); s.cash = 5e6;
          const half = petMonthly98('dog') / 2;
          P.privateCash = job ? 0 : half * 2.4;
          splitSet544(pet.id, true); if ($('#modal').open) closeModal();
          const F = forecast27514(6), fact = [], wal = [];
          for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); wal.push(P.privateCash); }
          return { F: F.map(f => f.cash), fact, wal, half, bad: __bad() };
        }, job);
        check(r.F && r.F.every((f, i) => Math.abs(f - r.fact[i]) <= 2), '7. уход пополам, партнёр ' + (job ? 'с работой и пустым кошельком' : 'без работы, денег на два месяца') + ' — прогноз = факт 6 мес.', r);
        check(r.wal && r.wal.every(w => w >= 0) && !r.bad?.length && !errors.length, '7. кошелёк партнёра не уходит в минус, без NaN и ошибок', [r.wal, r.bad, errors]);
        await ctx.close();
      }
    }
    // ---------- 8. Два района, «Неделя не сходится» ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5444, flags: ['__sport474On'] });
      const r = await ev(pg, () => {
        __adult(38);
        if (typeof farCands544 !== 'function') return { none: 1 };
        const out = {}; s.cash = 5e7;
        const a = __kid(7, 'f'), b = __kid(9, 'm');
        __month();
        if (!a.school.d474 || !b.school.d474) return { d474: 0 };
        a.school.d474.r = 1; b.school.d474.r = 1;
        const C = farCands544(a);
        out.n = C.length;
        if (C.length < 2) return out;
        doFar544(a.id, C[0]); if ($('#modal').open) closeModal();
        doFar544(b.id, C[0]); if ($('#modal').open) closeModal();
        out.same = schedule23().fam544;
        doFar544(b.id, C[1]); if ($('#modal').open) closeModal();
        out.two = schedule23().fam544;
        const L = week276();
        const o = lightenOptions276(L, () => {}, true).find(x => /Школа своего района/.test(x.label));
        out.opt = !!o;
        if (o) o.fn();
        out.after = schedule23().fam544 || 0;
        out.back = !a.school.d474?.far544 && !b.school.d474?.far544;
        out.bad = __bad();
        return out;
      });
      check(r.n >= 2 && r.same === 3 && r.two === 6, '8. одна дорога на район: двое в одном районе — 3 ч, в двух — 6 ч', r);
      check(r.opt && r.after === 0 && r.back, '8. «Неделя не сходится» — «Школа своего района · Имя» освобождает часы', r);
      check(!r.bad?.length && !errors.length, '8. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
