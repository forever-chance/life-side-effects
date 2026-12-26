// Проверки сборки 567 «Сверка №35» (стыки сборок 541, 557–565; fixes567-data.js, fixes567.js).
//   node tools/verify567_sverka.js            — с индексом цен 294
//   INF=off node tools/verify567_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 567: проверки нового поведения падают. ONLY=0,1,… — разделы. CCS=de,kr,ph — страны раздела 2.
//  0. Подключение, кэш, build414, «Что нового», LATE, order_check, LIVE_DATA; без Math.random и верхних let/var.
//  1. Без window.__fix567On — s побайтово как без файлов 567 (герой в заключении, 12 месяцев со всеми флагами).
//  2. Прогноз = факт на 12 месяцев со всеми флагами вместе (de, kr, ph): доля в деле 548, огород 558, страховки 529.
//  3. Срок 560: в заключении нет помощи родителей, подарка транспорта, краж и зимней мысли про море (как на службе 561);
//     из происшествий 56 — только «Подвернули ногу»; 558 — исследование, проект и кружок не начать (служба и срок).
//  4. Продолжение 274 за пожизненно осуждённого 564 со всеми флагами: прогноз = факт 12 месяцев, 5 лет без NaN,
//     ошибок и краж.
//  5. Смена валюты 557 (принудительная деноминация, ru) со всеми флагами: суммы на экране делятся, прогноз и s — прежние
//     единицы, 12 месяцев без NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const V = require('./verify538_forecast.js');
const BASE = process.env.BASE === '1';
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes567(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? INDEXB : INDEX0;
const ALL = [...V.ALL.filter(f => f !== '__fix567On')];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = V.ev;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const same = (r, tol = .002) => !!(r && Array.isArray(r.F) && Array.isArray(r.fact) && r.F.length && r.F.length === r.fact.length && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * tol)));
// Настоящие save и flushSave264 (страница теста 538 подменяет их заглушками): для продолжения 274.
const REAL = html => html.replace('</head>', '<script>addEventListener(\'DOMContentLoaded\',()=>{window.__save0=save;window.__flush0=flushSave264;});</script></head>');
const page = (browser, o = {}) => V.page(browser, { on: false, index: INDEX, ...o, flags: [...(o.flags || ALL), ...(o.off567 ? [] : ['__fix567On'])] });

// Взрослый с работой, жильём, партнёром, долей в деле знакомого, огородом и страховками (как 565).
const RICH = () => {
  window.__rich = () => {
    __adult({ age: 36, cashK: 12 });
    const P = __partner();
    const fr = __person('Друг', 70, s.age, 'm'); fr.privateCash = c().cost * 5; if (fr.inner) fr.inner.trust = 80;
    const out = { P: P.id };
    try { out.stake = stakeOpen548(fr.id, c().cost * .5, true); } catch (e) { out.stake = 'E ' + e.message; }
    try { out.garden = gardenStart558(); } catch (e) { out.garden = 'E ' + e.message; }
    try { out.ins = buy529('liab') && buy529('acc'); } catch (e) { out.ins = 'E ' + e.message; }
    __close();
    return out;
  };
  // Герой в заключении: дело суда 94 с лишением свободы (как 'prior274' продолжения), диплом — для исследования 558.
  window.__jail = (months = 36) => {
    __adult({ age: 30, cashK: 6 });
    const T = s.clock.ticks;
    justiceRecord91(courtCases94(), 'case94', { incident: null, key: 'prior274', status: 'convicted', decided: T, sentence: { kind: 'custody', starts: T, ends: T + months }, witnesses: false, complaint: false, roll: 0, fine: 0, compensation: 0, age: s.age, history: [{ tick: T, status: 'convicted', note: '' }] });
    s.job = null; s.workHours = 0;
    try { path16().experience.educationHistory = [...(path16().experience.educationHistory || []), { status: 'completed', field: 'it', level: 'bachelor', program: 'x', year: s.year - 5 }]; } catch (e) {}
    __close();
  };
  // Умерший герой; сын 28 лет отбывает пожизненный срок — продолжение 274 (как 564).
  window.__lifer = cc => {
    const kidAge = 28;
    s.age += 34; s.year += 34; s.birthYear = s.year - s.age; s.clock.ticks += 34 * 12;
    for (const p of s.people) { p.age += 34; if (p.age > 75) p.alive = false; }
    const city = cities[cc][0]; Object.assign(s.housing, { country: cc, city });
    const kid = person('Ребенок', kidAge, 'm', cc); kid.city18 = city; kid.role = 'Ребенок'; kid.birthYear = s.year - kidAge; s.people.push(kid); familyState27();
    kid.bio27.parents = ['player']; kid.bio27.born = s.clock.ticks - kidAge * 12; kid.bond = 70; kid.orientation = 'hetero';
    kid.custody145 = { status: 'serving', life: true, serious: true, hearing: s.clock.ticks - 24, ends: null };
    s.cash = countries[cc].cost * 3;
    window.save = __save0; window.flushSave264 = __flush0;
    s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
    try { estateObserve58(); } catch (e) {}
    save(); flushSave264(); render();
    let ok; try { ok = continueAs274(kid.id); } catch (e) { ok = 'E ' + e.message; }
    __close(); s.clock.running = false;
    window.save = function () { return true; }; window.flushSave264 = function () {};
    return ok;
  };
};

if (require.main === module) (async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes567-data.js'), j = order.indexOf('fixes567.js'), f90 = order.indexOf('fixes27590-data.js'), cur = order.indexOf('fixes565.js');
    check(BASE || d > cur && j === d + 1 && f90 > j, '0. fixes567-data.js и fixes567.js — сразу после fixes565.js, перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || ORD.tail(order, j, f90), '0. order_check: после fixes567.js — только допустимые файлы');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes567.js', 'fixes567-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 440), '0. кэш life-offline-317.440 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && (+b414[1] >= 567 || (x => { const top = (require('fs').readFileSync(require('path').join(__dirname, '..', 'docs/CLAUDE-full.md'), 'utf8').match(/Текущая сборка — (\d+)[^;]*?выходит после (\d+)/) || []); return top[1] === x && +top[2] >= 567; })(b414[1])) /* 562: меньший номер, вышедший после */ && +b414[3] === cache, '0. build414 — сборка 567 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['567','[^']+',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 567');
    check(BASE || /fixes567:\s*(56[7-9]|5[7-9][0-9])/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes567');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes567-data\.js'/.test(D('tools/text_audit.py')), '0. fixes567-data.js — в LIVE_DATA text_audit');
    check(BASE || /Сверка №35/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-567.txt')), '0. CLAUDE.md и CHANGES-567.txt');
    if (!BASE) {
      const code = D('fixes567.js');
      check(!/Math\.random\(\)/.test(code), '0. fixes567.js не зовёт Math.random()');
      const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
      for (const f of ['fixes567.js', 'fixes567-data.js']) {
        const ast = acorn.parse(D(f), { ecmaVersion: 2022 });
        check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
      }
      check(/window\.__fix567On/.test(code) && /T567/.test(D('fixes567-data.js')), '0. флаг — window.__fix567On, тексты — T567');
    }
  }

  const browser = [1, 2, 3, 4, 5].some(want) ? await chromium.launch() : null;
  if (browser) try {
    // ---------- 1. Без флага — s побайтово как без файлов 567 ----------
    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { index, off567: true, seed: 5670, country: 'de' });
        await ev(pg, V.SCEN); await ev(pg, RICH);
        const r = await ev(pg, () => {
          __jail(36);
          const R = Math.random; Math.random = seeded269(5);
          try { for (let k = 0; k < 12; k++) { forecast27514(6); monthlyBudget(); try { createIncident56(); } catch (e) {} __month(); } } finally { Math.random = R; }
          return { snap: SNAP(), jail: onJail560() };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(INDEXB), B = await run(INDEX0);
      check(A.r.snap && A.r.snap === B.r.snap, '1. без window.__fix567On — s побайтово как без файлов 567', A.r.snap && B.r.snap ? 'разница' : [A.r, B.r]);
      check(A.r.jail === true, '1. сценарий: герой в заключении', A.r);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors].slice(0, 3));
    }

    // ---------- 2. Прогноз = факт на 12 месяцев со всеми флагами ----------
    if (want(2)) {
      for (const cc of (process.env.CCS || 'de,kr,ph').split(',')) {
        const { pg, ctx, errors } = await page(browser, { seed: +(process.env.SEED2 || 5651), country: cc });
        await ev(pg, V.SCEN); await ev(pg, RICH);
        const r = await ev(pg, () => {
          const o = __rich();
          // Происшествия 56 (подвернули ногу, кража) — случайная трата вне прогноза (275.44), не стык: на время теста их нет.
          const R = Math.random, keepI = window.createIncident56; Math.random = seeded269(7); window.createIncident56 = () => null;
          let F, fact = [];
          try { F = __fc(12).F; for (let k = 0; k < 12; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; window.createIncident56 = keepI; }
          return { o, F, fact, bad: __bad(), dead: s.dead };
        });
        check(r.o && r.o.stake === true, '2. ' + cc + ': доля в деле знакомого заведена', r);
        check(same(r), '2. ' + cc + ': прогноз на 12 месяцев = факт (все флаги вместе)', r);
        check(!errors.length && r.bad && !r.bad.length, '2. ' + cc + ': без ошибок и NaN', [errors.slice(0, 3), r.bad]);
        await ctx.close();
      }
    }

    // ---------- 3. Срок 560: хвосты 561 и 558 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5673, country: 'ru' });
      await ev(pg, V.SCEN); await ev(pg, RICH);
      const r = await ev(pg, () => {
        __jail(36);
        const out = { jail: onJail560() };
        out.living = livingOffer68 ? livingOffer68() : 'нет функции';
        out.gift = offerVehicleGift56 ? offerVehicleGift56() : 'нет функции';
        out.theft = justiceNewTheft91('burglary');
        out.cult = thoughtCands437();
        // бросок выбора происшествия тот же: из пула с кражами выпадают только «нога» или ничего
        const R = Math.random; const got = new Set();
        try { for (let i = 0; i < 40; i++) { Math.random = () => i / 40; got.add(String(pickIncident112(['ankle', 'phone', 'wallet', 'bikeTheft', 'tire']))); } } finally { Math.random = R; }
        out.inc = [...got];
        out.res = resWhy558(); out.proj = projWhy558('clean');
        out.livingWhy = typeof livingWhy27560 === 'function' ? livingWhy27560() : '';
        out.noise = justiceOffense91('noise');
        out.k507 = Object.keys(keys507({ road: null, build: [{ area: (typeof homeArea507 === 'function' && homeArea507()?.id) || 'x', a: 1 }], jobless: { a: 1 }, fashion: [] }));
        out.pride = offerPride54();
        try { makePet291({ key: 'cat567', kind: 'cat', owner: 'player', keeper: 'player', payer: 'player' }); } catch (e) {}
        out.pets = s.pets.filter(p => ownedPet79(p.id)).length;
        let pe = 0; const keepC = window.chance; window.chance = () => { pe++; return false; };
        try { petHomeEpisodes81(); } finally { window.chance = keepC; }
        out.petEp = pe;
        return out;
      });
      check(r.jail === true, '3. сценарий: герой в заключении', r);
      check(r.living == null && r.gift == null && r.theft == null, '3. в заключении нет помощи родителей, подарка транспорта и краж из жилья', r);
      check(Array.isArray(r.cult) && !r.cult.length, '3. в заключении нет зимней мысли про море 437', r.cult);
      check(r.inc && r.inc.every(k => k === 'ankle' || k === 'null') && r.inc.includes('ankle'), '3. из происшествий 56 — только «Подвернули ногу»', r.inc);
      check(/заключении/.test(r.res || '') && /заключении/.test(r.proj || ''), '3. 558: исследование и проект в заключении — причина у кнопки', [r.res, r.proj]);
      check(/заключении/.test(r.livingWhy || ''), '3. «Помощь родителей на жизнь» — причина «в заключении»', r.livingWhy);
      check(r.noise == null && r.pride == null && Array.isArray(r.k507) && !r.k507.length, '3. в заключении — без мелких нарушений 91, прайда 54 и записей города 507', r);
      check(r.pets >= 1 && r.petEp === 0, '3. в заключении — без сцен питомцев 81 (кошка дома есть)', [r.pets, r.petEp]);
      // служба 417: исследование 558 — «Вы на службе до …»
      const d = await ev(pg, () => {
        s.justice91.cases94 = []; const keep = window.dutyAt417;
        window.dutyAt417 = () => ({ why: 'service', until: s.clock.ticks + 6 });
        try { return { res: resWhy558(), proj: projWhy558('clean') }; } finally { window.dutyAt417 = keep; }
      });
      check(/служб/i.test(d.res || '') && /служб/i.test(d.proj || ''), '3. 558: на службе — причина «Вы на службе до …»', d);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Продолжение за пожизненно осуждённого со всеми флагами ----------
    if (want(4)) {
      for (const cc of ['de', 'kr']) {
        const { pg, ctx, errors } = await page(browser, { seed: 5674, country: cc, index: REAL(INDEX) });
        await ev(pg, V.SCEN); await ev(pg, RICH);
        const r = await ev(pg, cc => {
          const ok = __lifer(cc);
          const out = { ok, jail: onJail560(), hm: s.housing && s.housing.mode };
          const R = Math.random; Math.random = seeded269(7); let F, fact = [];
          try { F = __fc(12).F; for (let k = 0; k < 12; k++) { __month(true); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
          out.F = F; out.fact = fact;
          const seen = new Set(s.log), titles = {};
          const R2 = Math.random; Math.random = seeded269(11);
          try { for (let m = 0; m < 48 && !s.dead; m++) { __month(true); for (const e of s.log) { if (seen.has(e)) continue; seen.add(e); const k = String(e.title).split(' · ')[0]; titles[k] = (titles[k] || 0) + 1; } } } finally { Math.random = R2; }
          out.titles = titles; out.bad = __bad(); out.stillJail = onJail560() || s.dead;
          return out;
        }, cc);
        check(r.ok === true && r.jail === true, '4. ' + cc + ': продолжение за пожизненно осуждённого — новая жизнь в заключении', r);
        check(same(r), '4. ' + cc + ': прогноз = факт 12 месяцев после продолжения (все флаги)', r);
        const odd = Object.keys(r.titles || {}).filter(t => /^(Украли|Кража|Подарок транспорта|Прокололи|Столкновение на велосипеде|Питомец пропал|Шум в запрещённые часы|Безбилетный|Нарушение|Стройка у дома|Стройку закончили|Район в моде|Работы в городе мало|Ремонт дорог|Поиск хозяев|Дома появился новый жилец|Прайд|Животное ищет дом)/.test(t));
        check(!odd.length, '4. ' + cc + ': за 5 лет в заключении — без краж, мелких нарушений, животных с улицы, записей о районе и прайда', [odd, r.titles]);
        check(r.bad && !r.bad.length && r.stillJail && !errors.length, '4. ' + cc + ': без NaN и ошибок страницы', [r.bad, errors.slice(0, 3)]);
        await ctx.close();
      }
    }

    // ---------- 5. Смена валюты 557 со всеми флагами ----------
    if (want(5)) {
      // Одно и то же зерно с принудительной сменой денег и без неё: деньги в сохранении и прогноз — те же числа
      // (смена — только экран). Прогноз = факт здесь не сравнивается: в этом зерне герой 382 нанимает помощницу
      // родне и едет в поездку — это не стык 557 (раздел 2 проверяет прогноз).
      const run5 = async force => {
        const { pg, ctx, errors } = await page(browser, { seed: 5675, country: 'ru' });
        await ev(pg, V.SCEN); await ev(pg, RICH);
        const r = await ev(pg, async force => {
          __rich();
          const y = s.year, m = s.clock.month;
          if (force) window.__cur557Force = { cc: 'ru', k: 'denom', D: 1000, ay: y, am: m, ey: y, em: m };
          const R = Math.random; Math.random = seeded269(9); let F, fact = [];
          try { F = __fc(12).F; for (let k = 0; k < 12; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = R; }
          const d = typeof disp557 === 'function' ? disp557('ru', s.year * 12 + s.clock.month) : null;
          render(); await new Promise(res => setTimeout(res, 60));
          return { F, fact, d, bad: __bad(), cash: s.cash, nan: /NaN|undefined ₽/.test(document.body.innerText) };
        }, force);
        await ctx.close(); return { r, errors };
      };
      const A = await run5(true), B = await run5(false);
      const r = A.r;
      check(r.d && r.d.d === 1000, '5. смена денег пришла (деноминация 1000)', r.d);
      check(Array.isArray(r.F) && JSON.stringify(r.F) === JSON.stringify(B.r.F) && JSON.stringify(r.fact) === JSON.stringify(B.r.fact), '5. со сменой денег и без неё — тот же прогноз и те же деньги в сохранении', [r.F, B.r.F, r.fact, B.r.fact]);
      check(r.bad && !r.bad.length && !r.nan && !A.errors.length && !B.errors.length, '5. без NaN и ошибок страницы', [r.bad, A.errors.slice(0, 3)]);
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
