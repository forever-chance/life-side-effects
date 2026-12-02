// Проверки сборки 275.44 (сверка №4): fixes27544.js и точечные правки 275.44 (pensions283.js, traits2772.js,
// traits2772-data.js, prefs2772.js, fixes27514.js, fixes27536.js, game.js, life-milestones166.js, director277-data.js).
// node tools/verify27544_sverka.js; BASE=1 — index.html без fixes27544.js (проверки его частей падают, точечные — нет).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };

async function page(browser, { country = 'de', seed = +(process.env.SEED || 27544), viewport = { width: 1280, height: 900 }, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    // Таймеры и обработчики событий берут случайные числа из своего потока (как verify27514).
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
    if (BASE && rel === 'index.html') body = Buffer.from(body.toString('utf8').replace(/<script src="fixes27544\.js[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  return { pg, ctx, errors, born: () => born(pg, country, seed, gender) };
}
async function born(pg, country, seed, gender) {
  await pg.evaluate(([c, g]) => { for (const [k, v] of [['startAge', '18'], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, gender]);
  await pg.evaluate(seed => { Math.random = seeded269(seed); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.save = function () {}; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
  });
  await pg.evaluate(helpers);
  await pg.evaluate(seed => { for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0; window.__seed = seed; }, seed);
}
function helpers() {
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__calm = rand => () => .5 + .49 * rand();
  window.__adult = (o = {}) => {
    Math.random = seeded269(window.__seed || 27544);
    o = Object.assign({ salary: 1.2, age: 40, gender: 'm', job: true, cashK: 3 }, o);
    s.gender = o.gender; s.age = o.age; s.birthYear = s.year - s.age; s.birthMonth = (s.clock.month + 6) % 12;
    for (const p of s.people) if (p.alive) p.age += o.age - 18;
    s.job = o.job ? generateJob() : null; if (s.job) s.job.salary = Math.round(c().wage * o.salary);
    activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
    s.cash = c().cost * o.cashK; s.pending = []; s.clock.running = false; s.illness = null;
    delete s.pension283; const st = st283(); const T = s.clock.ticks;
    st.rec = o.rec || {}; st.est = false; st.wt = []; for (let k = 30; k >= 1; k--) st.wt.push(T - k);
    st.job = s.job ? { sal: s.job.salary, cc: s.country, tick: T, title: s.job.title } : null;
    st.claim = null; st.ret = null; st.widow = null; st.tick = null; st.res = o.res || {};
  };
  window.__month = () => { __close(); s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  window.__fire = () => { path16().experience.employment.push({ type: 'redundancy', title: s.job.title, end: s.clock.ticks }); s.job = null; s.workHours = null; };
  // Переехали в страну cc месяц назад (история проживания), родились не в ней.
  window.__arrive = (cc, ago) => {
    s.country = cc; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
    s.birthCountry = cc === 'de' ? 'pl' : 'de';
    const h = path16().residenceHistory; h.length = 0;
    h.push({ country: s.birthCountry, from: s.clock.ticks - ago - 120, source: 'Начало жизни' }, { country: cc, from: s.clock.ticks - ago, basis: 'test' });
  };
}

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];

  // ---------- A, B, 8, 15–18: пенсии и пособия ----------
  {
    const { pg, ctx, errors, born: b } = await page(browser, { country: 'de' }); await b();
    const r = await pg.evaluate(() => {
      const out = {}, rand = Math.random;
      try {
        Math.random = __calm(rand);
        // A. Социальная помощь — после 12 месяцев жизни в стране (nl, без работы, денег нет).
        __adult({ age: 40, job: false, cashK: 0 }); __arrive('nl', 3); s.cash = 0;
        out.a3 = Math.round(ben283().assist);
        const F = forecast27514(12);
        out.aNote = F.map(f => f.notes.join(','));
        __arrive('nl', 12); out.a12 = Math.round(ben283().assist);
        s.birthCountry = 'nl'; path16().residenceHistory.splice(1); path16().residenceHistory[0].country = 'nl'; out.born = Math.round(ben283().assist);
        // A. Минимальная пенсия «всем» без проверки нуждаемости (Мексика) — тоже после года.
        __adult({ age: 70, job: false, cashK: 0 }); __arrive('mx', 2); s.pension283.ret = { tick: s.clock.ticks, cut: 0 };
        out.mx2 = Math.round(pensionCalc283().floor); __arrive('mx', 13); out.mx13 = Math.round(pensionCalc283().floor);
        // B. Пенсионер из Нидерландов (40 лет жизни там) в Германии — AOW не пропадает.
        __adult({ age: 70, job: false, cashK: 30, res: { nl: 600 } }); __arrive('nl', 600); s.birthCountry = 'nl';
        s.pension283.ret = { tick: s.clock.ticks, cut: 0 };
        const nl = pensionCalc283(); out.nl = Math.round(nl.amount);
        __arrive('de', 2); s.cash = countries.de.cost * 30;
        const de = pensionCalc283(); out.de = { amount: Math.round(de.amount), base: de.parts.filter(p => p.base).map(p => p.cc), text: pensionText283(de) };
        out.aow = Math.round(floor283(s.pension283, 'nl') * fxRate86('nl', 'de'));
        // 8. monthlyBudget в месяц, когда работа кончается по возрасту с месяцами (nl 2030 — 67 лет и 3 мес.).
        s.country = 'nl'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); s.birthCountry = 'nl'; path16().residenceHistory.splice(0, 9, { country: 'nl', from: 0, source: 'Начало жизни' });
        __adult({ age: 67, salary: 1, cashK: 6, rec: { nl: { m: 480, p: 480, x: 480 } } }); s.year = 2030; s.birthMonth = (s.clock.month + 12 - 1) % 12;
        const bud = [];
        for (let k = 0; k < 4; k++) { const m = monthlyBudget(), c0 = s.cash, job = !!s.job; __month(); bud.push({ free: Math.round(m.free), delta: Math.round(s.cash - c0), job, after: !!s.job }); }
        out.bud = bud;
        out.ritm = s.log.filter(e => e.title === 'Другой ритм').map(e => e.text);
        out.nlMenu = (() => { pensionMenu283(); const t = document.querySelector('#modal').innerText; __close(); return t; })();
        // 16. Одна дата конца пособия: строка «Финансов», подсказка, окно, запись.
        s.country = 'es'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); s.birthCountry = 'es'; path16().residenceHistory.splice(0, 9, { country: 'es', from: 0, source: 'Начало жизни' });
        __adult({ age: 40, salary: 1.2, cashK: 5 }); __month(); __fire(); __month(); __month();
        const P = plan27514(), line = P.L.inc.find(l => l.label === 'Пособие по безработице');
        const rec = s.log.find(e => e.title === 'Пособие по безработице');
        pensionMenu283(); const win = document.querySelector('#modal').innerText; __close();
        const until = t => (String(t || '').match(/до конца [а-яё]+ \d{4}/) || [])[0] || null;
        out.ub = { line: until(line?.note), hint: until(pensionHint283()), rec: until(rec?.text), win: until(win) };
        // 17–18. Тексты: без стажа — «стажа пока нет»; стаж сверх полного; «мес..».
        __adult({ age: 30, job: false, cashK: 0 }); s.country = 'mx'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close(); s.birthCountry = 'mx'; path16().residenceHistory.splice(0, 9, { country: 'mx', from: 0, source: 'Начало жизни' });
        s.pension283.rec = {}; out.zero = pensionNowText283(pensionCalc283({ early: false }));
        s.country = 'ma'; s.pension283.rec = { ma: { m: 528, p: 528, x: 528 } }; out.over = pensionText283(pensionCalc283({ early: false })) + ' || ' + pensionNowText283(pensionCalc283({ early: false }));
      } finally { Math.random = rand; }
      return out;
    });
    check(r.a3 === 0 && r.a12 > 0 && r.born > 0, 'A. социальная помощь — после 12 месяцев жизни в стране (3 мес. — нет, 12 — есть, родился в стране — сразу)', r);
    check(r.aNote.findIndex(n => /социальная помощь/.test(n)) === 8, 'A. прогноз: «социальная помощь» в месяц, когда исполнится год', r.aNote);
    check(r.mx2 === 0 && r.mx13 > 0, 'A. минимальная пенсия «всем» (Мексика) — после года жизни в стране', { mx2: r.mx2, mx13: r.mx13 });
    check(r.de.base.includes('nl') && r.de.amount >= r.aow && r.aow > 0 && /из других стран/.test(r.de.text), 'B. пенсионер nl → de: базовая пенсия по годам жизни в Нидерландах (AOW) платится и в Германии', r);
    const B = r.bud, endI = B.findIndex(x => x.job && !x.after);
    check(endI >= 0 && B.every(x => Math.abs(x.free - x.delta) <= 2), '8. monthlyBudget = факт и в месяц конца работы в 67 лет и 3 мес. (' + B.map(x => x.free + '/' + x.delta).join(', ') + ')', B);
    check(r.ritm.length === 1 && !/пенси/i.test(r.ritm[0]), '14. «Другой ритм» — без «Появилась пенсия»', r.ritm);
    check(!/мес\.\./.test(r.nlMenu), '15. «Пенсия и пособия»: без «мес..»', r.nlMenu.slice(0, 400));
    const u = r.ub;
    check(u.line && u.line === u.hint && u.line === u.rec && u.line === u.win, '16. одна дата конца пособия: строка, подсказка, запись, окно (' + [u.line, u.hint, u.rec, u.win].join(' / ') + ')', u);
    check(/Это минимальная пенсия: стажа пока нет/.test(r.zero) && !/0 средней/.test(r.zero), '17. без стажа — «Это минимальная пенсия: стажа пока нет»', r.zero);
    check(/44 года, для полной хватает 30 лет/.test(r.over) && !/из 30/.test(r.over), '18. стаж сверх полного — «44 года, для полной хватает 30 лет»', r.over);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 1, 2, 3, 4, 5, 7, 9, 11: характер и мысли ----------
  {
    const { pg, ctx, errors, born: b } = await page(browser, { country: 'de' }); await b();
    const r = await pg.evaluate(() => {
      const out = {}, rand = Math.random;
      try {
        Math.random = __calm(rand);
        __adult({ age: 30, job: true, cashK: 5 });
        traits2772().since = -100;
        // 1. Устаревшая сцена (ревность не о партнёре): время идёт, а не стоит без окна.
        const p = person('Друг', 30, 'f', s.country); s.people.push(p); p.role = 'Друг';
        s.pending = [{ type: 'jealous2772', personId: p.id, t: s.clock.ticks }];
        s.clock.running = false; s.clock.resumeAfterChoice = true;
        resolvePending();
        out.stale = { running: s.clock.running, modal: $('#modal').open, pending: s.pending.length };
        __close();
        // 2. «Только подписи»: childrenWish новых людей — как без 277.2 (база enrichPerson), без своей раздачи.
        const draw = (on) => {
          s.traits2772.on = on; const seed = 777;
          const a = person('Знакомый', 30, 'm', s.country); delete a.inner; Math.random = seeded269(seed); let n1 = 0; const r1 = Math.random; Math.random = () => { n1++; return r1(); };
          enrichPerson(a); Math.random = rand;
          const b2 = person('Знакомый', 30, 'm', s.country); b2.id = a.id; delete b2.inner; Math.random = seeded269(seed); let n2 = 0; const r2 = Math.random; Math.random = () => { n2++; return r2(); };
          prefsBase2772.enrichPerson(b2); Math.random = __calm(rand);
          return { wish: a.childrenWish, base: b2.childrenWish, n1, n2, kidsNew: !!a.kidsNew2772 };
        };
        out.off = []; out.on = [];
        for (let i = 0; i < 6; i++) { out.off.push(draw(false)); }
        s.traits2772.on = true; out.on.push(draw(true));
        // 3. Черта «Осторожный» (происшествия ×0,7): несостоявшееся происшествие тратит столько же случайных чисел.
        // Из одного и того же состояния (s восстанавливается из снимка) — с чертой и без, на тиках, где черта гасит происшествие.
        const ids0 = s.character43.ids.slice(), ti0 = s.clock.ticks, per = [];
        const once = (on, tick) => {
          s.traits2772.on = on; s.character43.ids = ['trait-02']; s.clock.ticks = tick;
          const z = incidents56(); z.lastEvent = -99; z.lastMonth = -1; z.events = z.events.filter(q => q.status !== 'offered');
          let n = 0; Math.random = () => { n++; return .001; };
          try { incidentMonth56(); } catch (e) {} finally { Math.random = __calm(rand); }
          if ($('#modal').open) closeModal(); return n;
        };
        const snap = JSON.stringify(s);
        for (let k = 0; k < 30; k++) { const tick = ti0 + 100 + k; const a = once(false, tick); s = JSON.parse(snap); const b2 = once(true, tick); s = JSON.parse(snap); per.push([a, b2, h2772('inc-|' + tick) >= .7]); }
        s.clock.ticks = ti0; s.character43.ids = ids0;
        const sup = per.filter(x => x[2]), nOff = sup.reduce((n, x) => n + x[0], 0), nOn = sup.reduce((n, x) => n + x[1], 0);
        out.inc = { nOff, nOn, sup: sup.length, cut: traitFx2772['trait-02']?.incident };
        // 4. Сцена, которую шлюз отбросил, лимиты не тратит; показанная — тратит.
        const st = traits2772(); st.scenes = []; st.last = {}; st.kinds = {}; st.book27544 = [];
        const col = person('Коллега', 35, 'm', s.country); s.people.push(col); col.role = 'Коллега';
        pushScene2772('rival', col); s.pending = [];
        (typeof sceneBook27544 === 'function' ? sceneBook27544 : () => {})(); out.dropped = { scenes: st.scenes.length, last: st.last[col.id] ?? null, kind: st.kinds.rival ?? null };
        pushScene2772('rival', col); resolvePending(); out.shownModal = $('#modal').open; __close(); s.pending = [];
        (typeof sceneBook27544 === 'function' ? sceneBook27544 : () => {})(); out.shown = { scenes: st.scenes.length, last: st.last[col.id] ?? null };
        // 5. Мысли черт: до 18 — только о секциях; партнёр родни — нет; личное имя.
        s.character43.ids = ['trait-11', 'trait-30']; st.out = s.clock.ticks - 10; st.since = -100;
        s.age = 16; const teen = candidateList2771().map(c => c.src).filter(x => /2772$/.test(x));
        s.age = 30; const adult = candidateList2771().map(c => c.src).filter(x => /2772$/.test(x));
        out.teen = teen; out.adult = adult;
        s.character43.ids = ['trait-24'];
        const ex = person('Друг', 40, 'm', s.country); s.people.push(ex); ex.role = 'Партнёр близкого'; ex.bond = 30; ex.grudge2772 = s.clock.ticks - 40; ex.inner = ex.inner || {}; ex.inner.strain = 15;
        out.inlaw = candidateList2771().some(c => c.src === 'grudge2772');
        ex.role = 'Друг'; out.friend = candidateList2771().some(c => c.src === 'grudge2772');
        const named = { name: 'Евгения Авдеева', givenName166: 'Евгения', gender: 'f' };
        out.name = tthText2772('grudge', 1, { p: named });
        // answered27536: ответ кнопкой на мысль черты снимает удвоение.
        const th = s.thoughts2771 || thoughts2771(); th.ign27536 = { 'sociable2772:': 2 };
        const acts = acts2771({ src: 'sociable2772', key: 'sociable2772:', t: s.clock.ticks });
        try { acts[0].fn(); } catch (e) {} __close();
        out.answered = !(th.ign27536 && th.ign27536['sociable2772:']);
        // 7. Состояние при открытии: старое сохранение без s.traits2772 — заводится сразу.
        delete s.traits2772; if (typeof open27544 === 'function') open27544(); out.open = !!s.traits2772 && s.people.filter(q => q.alive).every(q => q.traitsOpen2772 === 1);
        traits2772().since = -100;
        // 9. Долг щедрому родственнику — строкой в «Долгах».
        const aunt = person('Тетя', 55, 'f', s.country); s.people.push(aunt); aunt.role = 'Тетя';
        traits2772().loans = [{ id: 'loanT', pid: aunt.id, amount: 1500, cc: s.country, t: s.clock.ticks, due: s.clock.ticks + 12, status: 'open' }];
        const D = debts27514(6).find(q => q.loan27544 === 'loanT');
        out.loan = D ? { name: D.name, left: Math.round(D.left), pays: D.pays.reduce((a, v) => a + v, 0) } : null;
        financeMenu(); out.loanBtn = [...document.querySelectorAll('#modal .debts27514 button')].map(x => x.textContent.replace(/\s+/g, ' ').trim()); __close();
        // 11. Привычка сама: ×had не ближе 5 месяцев к прошлому разу, не больше двух раз за тяжёлый период.
        const T = thought277.auto, keep = { base: T.base, cap: T.cap }; T.base = 1; T.cap = 1;
        const hs = habits78(); for (const k of ['smoke', 'drink']) { hs[k].strength = 0; hs[k].used = null; hs[k].mode = null; }
        const th2 = thoughts2771(); th2.auto27544 = null; s.cash = 1e6; const t0 = s.clock.ticks, got = [];
        for (let k = 0; k < 10; k++) { s.clock.ticks = t0 + 200 + k; th2.hard = k + 1; got.push(autoHabit2771(['jobless']) ? 1 : 0); }
        th2.hard = 0; s.clock.ticks = t0 + 220; th2.hard = 1; got.push(autoHabit2771(['jobless']) ? 1 : 0);
        out.auto = got;
        // had: прошлый раз 2 месяца назад — без ×had; 6 месяцев назад — с ним.
        const spy = [];
        if (typeof fixes27544Base === 'object') {
          const b0 = fixes27544Base.autoHabit2771; fixes27544Base.autoHabit2771 = () => { spy.push(thought277.auto.had); return null; };
          th2.auto27544 = null; th2.hard = 1; s.clock.ticks = t0 + 300; hs.smoke.used = t0 + 298; autoHabit2771(['jobless']);
          hs.smoke.used = t0 + 294; autoHabit2771(['jobless']);
          fixes27544Base.autoHabit2771 = b0;
        }
        out.had = spy;
        s.clock.ticks = t0; T.base = keep.base; T.cap = keep.cap;
      } finally { Math.random = rand; }
      return out;
    });
    check(r.stale.running === true && !r.stale.modal && r.stale.pending === 0, '1. устаревшая сцена: время снова идёт (settleChoice), окна нет', r.stale);
    check(r.off.every(x => x.wish === x.base && x.n1 === x.n2 && !x.kidsNew) && r.on[0].kidsNew, '2. «Только подписи»: childrenWish новых людей и случайные числа — как у базы enrichPerson; «влияет» — своя раздача', r);
    check(r.inc.cut < 1 && r.inc.sup > 0 && r.inc.nOff === r.inc.nOn && r.inc.nOff > 0, '3. осторожный: несостоявшееся происшествие тратит те же случайные числа (' + r.inc.nOff + ' / ' + r.inc.nOn + ')', r.inc);
    check(r.dropped.scenes === 0 && r.dropped.last === null && r.dropped.kind === null && r.shownModal && r.shown.scenes === 1 && r.shown.last != null, '4. сцена, отброшенная шлюзом, лимиты не тратит; показанная — тратит', r);
    check(r.teen.every(x => ['curious2772', 'fickle2772'].includes(x)) && r.adult.includes('sociable2772'), '5. мысли черт до 18 лет — только о секциях и учёбе', { teen: r.teen, adult: r.adult });
    check(!r.inlaw && r.friend, '5. мысль черты о партнёре родни (близость < 70) — нет; о друге — есть', r);
    check(/Евгения тогда/.test(r.name) && !/Авдеева/.test(r.name), '5. в мыслях черт — личное имя', r.name);
    check(r.answered, '5. ответ кнопкой на мысль черты снимает удвоение срока (answered27536)', r);
    check(r.open, '7. s.traits2772 заводится при открытии сохранения (черты прежних людей открыты)', r);
    check(r.loan && r.loan.pays === 0 && r.loan.left === 1500 && r.loanBtn.some(x => /1\s?500/.test(x) && /вернуть до/.test(x)), '9. долг щедрому родственнику — в «Долгах и залогах», «вернуть до …», без графика', r);
    check(r.auto.slice(0, 10).reduce((a, v) => a + v, 0) === 2 && r.auto[10] === 1, '11. привычка сама — не больше двух раз за тяжёлый период (новый период — снова)', r.auto);
    check(r.had[0] === 1 && r.had[1] > 1, '11. ×had — только если прошлый раз не ближе 5 месяцев', r.had);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 6, 14: записи о конце работы ----------
  {
    const { pg, ctx, errors, born: b } = await page(browser, { country: 'de' }); await b();
    const r = await pg.evaluate(() => {
      const out = {}, rand = Math.random;
      try {
        Math.random = __calm(rand);
        out.cls = recordClass277('Другой ритм', 'Пенсия', true);
        // de 2040: пенсия в 67; день рождения в этом месяце — работа кончается, веха 67 — одной записью.
        __adult({ age: 66, salary: 1, cashK: 5, rec: { de: { m: 480, p: 480, x: 480 } } }); s.year = 2040; s.birthMonth = (s.clock.month + 1) % 12;
        s.milestones166 = {}; const n0 = s.log.length;
        for (let k = 0; k < 3; k++) __month();
        const L = s.log.slice(0, s.log.length - n0);
        out.titles = L.map(e => e.title);
        out.mile = L.find(e => e.title === 'Время выбирать свой ритм')?.text || '';
        out.job = !!s.job;
      } finally { Math.random = rand; }
      return out;
    });
    check(r.cls === 'must', '6. «Другой ритм» — обязательная запись', r.cls);
    check(!r.job && !r.titles.includes('Другой ритм') && /^Постоянная работа завершена\./.test(r.mile) && !/В игре|пенси/i.test(r.mile) && r.titles.filter(t => t === 'Пенсия назначена').length === 1,
      '14. конец работы в 67 — веха с концом работы одной записью, без «В игре» и обещания пенсии; потом «Пенсия назначена»', r);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- 13, 19, 20, 22, 23: экран 360×740 ----------
  {
    const { pg, ctx, errors, born: b } = await page(browser, { country: 'es', viewport: { width: 360, height: 740 } });
    // 13. Выбор черт: галочка рядом с названием, подписи — по полу героини.
    const pick = await pg.evaluate(() => {
      const d = document.querySelector('.traits-pick2772'); if (!d) return null; d.open = true;
      const g = document.getElementById('gender'); g.value = 'f'; g.dispatchEvent(new Event('change', { bubbles: true }));
      const inp = d.querySelector('input[type=checkbox]'), lab = inp.closest('label'), w = inp.getBoundingClientRect().width;
      const names = [...d.querySelectorAll('label')].map(l => l.textContent.trim());
      const gap = lab.querySelector('.tp-name27544') ? lab.querySelector('.tp-name27544').getBoundingClientRect().left - inp.getBoundingClientRect().right : 999;
      return { w, gap, home: names.includes('Домоседка'), sociable: names.some(n => /Общительная/.test(n)) };
    });
    check(pick && pick.w < 40 && pick.gap < 20 && pick.home && pick.sociable, '13. выбор черт: галочка рядом с названием, у героини — «Домоседка», «Общительная»', pick);
    await b();
    const r = await pg.evaluate(() => {
      const out = {};
      // 19. Черты героя-ребёнка: без взрослых подсказок.
      const age0 = s.age; s.age = 3; s.character43.ids = ['trait-34', 'trait-30'];
      out.kid = heroRows27542().map(x => x[1]); s.age = age0; out.adult = heroRows27542().map(x => x[1]);
      // 20. Тексты.
      out.t38 = traitCard2772['trait-38']; out.set = traitSettings2772.text;
      // 22. «Образ жизни»: тёмная — выбранный уровень.
      life282().level = 'usual'; lifestyleMenu282();
      out.life = [...document.querySelectorAll('#modal .main273 button')].map(b => ({ t: optLabel273(b), sel: b.classList.contains('sel27544'), bg: getComputedStyle(b).backgroundColor }));
      __close();
      // 23. «Пенсия и пособия» — карточка: строки и кнопки на первом экране.
      __adult({ age: 50, salary: 1.2, cashK: 5 });
      pensionMenu283();
      const d = document.querySelector('#modal');
      out.rows = [...d.querySelectorAll('.top273 dt, .rows273 dt, dt')].map(x => x.textContent.trim()).slice(0, 12);
      const btn = [...d.querySelectorAll('button')].find(x => /^Выйти на пенсию/.test(optLabel273(x)));
      const back = [...d.querySelectorAll('button')].find(x => optLabel273(x) === 'Назад к финансам');
      out.btn = btn ? Math.round(btn.getBoundingClientRect().bottom) : null; out.back = back ? Math.round(back.getBoundingClientRect().bottom) : null;
      out.card = !!d.querySelector('.main273');
      out.scroll = document.documentElement.scrollWidth <= 360;
      return out;
    });
    check(/Скажется во взрослой жизни/.test(r.kid[0]) && !/своём деле/.test(r.kid.join(' ')) && /своём деле/.test(r.adult[0]), '19. черты героя-ребёнка — без подсказок о своём деле', r);
    check(r.t38 === 'Легче втягиваетесь в привычки.' && /как раньше/.test(r.set) && !/277/.test(r.set), '20. тексты черты «Азартный» и «Только подписи»', r);
    const sel = r.life.filter(x => x.sel);
    check(sel.length === 1 && /^Как все · выбрано/.test(sel[0].t) && r.life.filter(x => !x.sel).every(x => x.bg !== sel[0].bg), '22. «Образ жизни»: тёмной кнопкой — выбранный уровень', r.life);
    check(r.card && ['Пенсия', 'Стаж', 'Досрочно', 'Если потеряете работу'].every(x => r.rows.includes(x)) && r.btn && r.btn <= 740 && r.scroll, '23. «Пенсия и пособия» — карточка 273: строки, кнопка на первом экране 360×740', r);
    errorsAll.push(...errors); await ctx.close();
  }

  // ---------- оформление ----------
  {
    const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = [...idx.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const i = order.indexOf('fixes27544.js');
    check(BASE || i > order.indexOf('prefs2772.js') && i > order.indexOf('fixes27543.js') && i > order.indexOf('fixes27541.js') && i < order.indexOf('bootstrap61.js'), 'fixes27544.js — после prefs2772.js и fixes2754x, перед bootstrap61.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes27544.js') && /'life-offline-(275\.(4[4-9]|[5-9]\d)|27[7-9][.\da-z]*|28\d[.\da-z]*)'/ /* 275.45: и новее */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), 'офлайн: fixes27544.js в offline-assets.json, кэш life-offline-275.44');
    const ch = fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8');
    check(/^СБОРКА 275\.44/m.test(ch.slice(0, 40000)), 'CHANGES-275.txt: раздел 275.44 сверху' /* 275.45: над ним — раздел 275.45 */);
  }

  check(!errorsAll.length, 'ошибок страницы нет', errorsAll.slice(0, 5));
  await browser.close();
  console.log((fail ? 'FAIL' : 'ok') + ' — verify27544: ' + pass + ' прошло, ' + fail + ' не прошло');
  process.exit(fail ? 1 : 0);
})();
