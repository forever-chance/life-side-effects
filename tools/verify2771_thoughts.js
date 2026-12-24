// Проверки сборки 277.1 «Мысли» (thoughts2771.js, тексты thoughts2771-data.js, таблицы director277-data.js). Без сервера:
//   node tools/verify2771_thoughts.js        BASE=1 — без thoughts2771*.js (видно, что проверки ловят старое поведение)
// 1. Мысль не останавливает время и не встаёт в очередь окон: пункт «Ожидают ответа» третьей строкой.
// 2. Не чаще раза в 2 месяца («спокойно» — 3), одна за раз; живёт 1–2 месяца и уходит сама, без записи в «Историю».
// 3. Источники: семь примеров владелицы и остальные появляются по состоянию игры; до 14 лет мыслей нет.
// 4. Кнопки ведут в существующие окна (встреча, карточка, питомец, своё дело, переезд, жильё с другим районом,
//    учёба, счета, привычки); «Отмахнуться» и «×» — мысль уходит, тема молчит 3 месяца.
// 5. Случайные числа игры мысли не тратят.
// 6. «Тяжёлый месяц» больше не окно: мысль-соблазн «Закурить» / «Выпить» → useHabit78, раз в 3–4 месяца.
// 7. Привычка сама в тяжёлый период (без окон) и мысль «Мдаа… кажется, это уже привычка» с «Бросить» → пауза, ломка.
// 8. Желание человека в карточке при доверии от 50; меняется изредка.
// 9. Старое сохранение без новых полей открывается; умерший давно питомец мысли не даёт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="thoughts2771(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 2771, ctx = null } = {}) {
  ctx ??= await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  /* 454: мигал (случайные числа и время зависели от нагрузки машины) — det27567 с зерном; SEED= — другое зерно */
  await require('./det27567.js').install(ctx, { seed: Number(process.env.SEED || seed) }); /* зерно страницы — то же, что выше */
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '18') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 1;
    pulse = function () {};
    // Месяц без окон самой жизни: очередь разбирается проверкой, год — сам.
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if (s.clock.yearDue) { s.pending = []; rollYear(); } s.pending = []; if ($('#modal').open) closeModal(); };
    window.__person = (role, bond = 60, age = s.age) => { const p = person(role, age, undefined, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__T = () => s.thoughts2771 || null;
    window.__fresh = () => { if (typeof thoughts2771 !== 'function') return; const st = thoughts2771(); st.cur = null; st.last = -99; st.own = {}; st.tempt = -99; st.mt = null; if (typeof notices59 === 'function') notices59().snoozed = {}; };
    window.__calm = () => { s.mood = 70; s.clock.fatigue = 20; };
    // Тяжёлый период — настроение упало на 25 за три месяца и усталость от 85 (две причины).
    window.__hard = () => { s.mood = 20; s.clock.fatigue = 90; if (s.thoughts2771) s.thoughts2771.moods = [80, 80, 80]; };
    window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => (b.firstChild?.textContent || '').trim());
  });
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–7: одна жизнь ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    await pg.evaluate(() => { s.age = 40; for (let i = 0; i < 2; i++) __month(); });

    // 1. Время не стоит, очередь окон пуста, пункт «Ожидают ответа»
    const a = await ev(pg, () => {
      __fresh(); __hard(); const out = {};
      s.clock.running = true; s.pending = [];
      const q0 = s.pending.length; thoughtMonth2771();
      out.cur = __T()?.cur?.src || null; out.running = s.clock.running; out.pending = s.pending.length - q0; out.modal = $('#modal').open;
      const items = decisionItems24(); out.idx = items.findIndex(i => i.ref.kind === 'thought2771'); out.n = items.length;
      const w = typeof waitingItems270 === 'function' ? waitingItems270() : []; out.strip = w.findIndex(i => i.ref.kind === 'thought2771'); out.stripN = w.length;
      out.title = items[out.idx]?.title || ''; out.note = items[out.idx]?.note || '';
      s.clock.running = false;
      return out;
    });
    check(a.cur && a.running === true && a.pending === 0 && !a.modal, 'мысль не останавливает время и не встаёт в очередь окон', a);
    check(a.idx >= 0 && a.idx === a.n - 1 && /^«.+»$/.test(a.title) && a.note === 'Мысль', 'мысль — пункт «Ожидают ответа» в «ёлочках», после всех настоящих решений', a);
    check(a.strip === a.stripN - 1, 'верхняя полоса: мысль — только когда больше ничего не ждёт (последней)', a);

    // 2. Бюджет: не чаще раза в 2 месяца («спокойно» — 3), одна за раз, живёт 1–2 месяца
    const b = await ev(pg, () => {
      if (typeof thoughtMonth2771 !== 'function') return {};
      const out = { starts: {}, life: [], gone: [] };
      for (const tempo of ['normal', 'frequent', 'rare']) {
        catalogState245().frequency = tempo; __fresh();
        const starts = [];
        for (let i = 0; i < 36; i++) {
          __hard(); const before = __T().cur; __month();
          const cur = __T().cur;
          if (cur && cur !== before) { starts.push(cur.t); out.life.push(cur.exp - cur.t); }
          if (before && cur !== before) out.gone.push(s.clock.ticks - before.t);
        }
        out.starts[tempo] = starts;
      }
      catalogState245().frequency = 'normal';
      const gaps = a => a.slice(1).map((t, i) => t - a[i]);
      out.min = Object.fromEntries(Object.entries(out.starts).map(([k, v]) => [k, Math.min(...gaps(v))]));
      out.count = Object.fromEntries(Object.entries(out.starts).map(([k, v]) => [k, v.length]));
      out.logs = s.log.filter(e => /^«|Мдаа|вот бы закурить/.test(e.title + ' ' + e.text)).length;
      return out;
    });
    check(b.min && b.min.normal >= 2 && b.min.frequent >= 2 && b.min.rare >= 3 && b.count.normal >= 6, 'мысли не чаще раза в 2 месяца («спокойно» — раз в 3), но приходят', b);
    check(b.life && b.life.length && b.life.every(x => x === 1 || x === 2) && b.gone.every(x => x <= 2), 'мысль живёт 1–2 месяца и уходит сама', { life: b.life, gone: b.gone });
    check(b.logs === 0, 'мысль сама в «Историю» не пишется', b.logs);

    // 3. Источники по состоянию игры
    const c = await ev(pg, () => {
      if (typeof candidates2771 !== 'function') return {};
      __fresh(); __calm(); const out = {};
      const t = s.clock.ticks, old = t - 30;
      const srcs = () => new Set(candidates2771().map(c => c.src));
      const g = __person('Внук', 60, 12); g.country = s.country; g.city18 = cities[s.country].find(x => x !== residenceCity()); g.contactTick05 = old;
      const f = __person('Друг', 60); f.contactTick05 = old; f.since27527 = old;
      const pr = __person('Партнер', 70); pr.cohabit = false; pr.country = 'fr'; pr.city18 = cities.fr[0];
      const mom = __person('Мать', 60, 74); mom.city18 = cities[s.country].find(x => x !== residenceCity()); mom.contactTick05 = old;
      for (const x of [g, f, mom]) { x.lastVisit = s.year - 3; if (x.social17) x.social17.last = old; }
      s.pets = s.pets || []; s.pets.push({ id: 'pet-2771', kind: 'dog', name: 'Бим', sex38: 'm', alive: false, months: 120, notes: [], died2771: t - 8, bond: 70, trait: 'Спокойный' });
      s.cash = 5e6;
      s.job = s.job || null;
      let set = srcs(); out.a = [...set];
      // Район: дорога почти час (работа в другом районе города), своё дело — деньги есть, давно на одной работе.
      s.housing.mode = 'rent'; s.housing.active = true; s.housing.city = residenceCity();
      s.job = { title: 'Повар', employer: 'Тест', professionId: 'cook16', salary: c().wage, tenure: 6, format: 'office', workplace: { country: s.country, city: s.housing.city, area: (typeof coarse288 === 'function' ? coarse288(s.housing.area) : s.housing.area) === 'center' ? 'suburb' : 'center' /* 288: район — класс по типу */ }, hours28: 40 };
      s.workHours = 40; s.clock.fatigue = 70;
      set = srcs(); out.b = [...set];
      // Привычка: соблазн в тяжёлый период.
      // 283: безработному герою стенда теперь платят социальную помощь — на неё «привычка сама» (autoHabit2771) за
      // прошлые месяцы проверки успевает дойти до силы 3+, и соблазна уже нет. Соблазн проверяем без сложившейся привычки.
      { const hs = habits78(); for (const k of ['smoke', 'drink']) { hs[k].strength = 0; hs[k].years261 = 0; delete hs[k].mode; } }
      const st = thoughts2771(); __hard(); st.hard = 3; st.last = -99; st.mt = null; st.cur = null; st.tempt = -99; thoughtMonth2771(); out.tempt = st.cur?.src;
      return out;
    });
    const all = new Set([...(c.a || []), ...(c.b || [])]);
    for (const [src, label] of [['grandchild', '«как там внук» — внук в другом городе, давно не виделись'], ['distance', '«отношения на расстоянии» — партнёр в другой стране'],
      ['pet', '«скучаю по собаке» — питомец умер полгода назад'], ['friend', 'друг, с которым давно не виделись'], ['parent', 'пожилая мама в другом городе'],
      ['district', '«не нравится наш район» — дорога до работы почти час'], ['career', '«а может, стать …» — давно на одной работе и устали'],
      ['business', '«если бы я завёл винодельню» — деньги на своё дело']])
      check(all.has(src), 'источник: ' + label, [...all]);
    check(c.tempt === 'tempt', 'источник: «эх, вот бы закурить» — в тяжёлый период', c);

    // 4. Кнопки ведут в существующие окна
    const d = await ev(pg, () => {
      if (typeof openThought2771 !== 'function') return {};
      const out = {}, calls = [];
      const spy = n => { const f = window[n]; window[n] = function (...a) { calls.push(n + (typeof a[0] === 'string' ? ':' + a[0] : '')); return f.apply(this, a); }; return () => { window[n] = f; }; };
      const undo = ['trainingMenu68', 'meetingsMenu53', 'personDetail', 'petDetails', 'petMenu', 'enterpriseSpecialtyMenu153', 'householdMenu54', 'housingSearch41', 'useHabit78', 'habitDetail78', 'launchAction24'].map(spy);
      const t = s.clock.ticks, st = thoughts2771();
      const friend = s.people.find(p => p.role === 'Друг' && p.alive), partner = currentPartner();
      const run = (th, pick = 0) => {
        if ($('#modal').open) closeModal(); calls.length = 0;
        st.n++; st.cur = { id: 'test' + st.n, t, exp: t + 2, text: 'Тест.', ...th };
        if (th.pid && st.cur.c0 == null) st.cur.c0 = contact2771(s.people.find(x => x.id === th.pid)); // контакт при появлении мысли
        openThought2771(st.cur.id);
        const r = { labels: __labels(), title: $('#modal h2')?.textContent };
        [...document.querySelectorAll('#modal .options button')][pick]?.click();
        r.calls = calls.slice(); r.after = $('#modal').open ? $('#modal h2')?.textContent : null; r.left = !!st.cur;
        if ($('#modal').open) closeModal();
        return r;
      };
      s.cash = 5e6; { const hs = habits78(); for (const k of ['smoke', 'drink']) { hs[k].strength = 0; hs[k].years261 = 0; delete hs[k].mode; } } habits78().smoke.used = null; // 283: см. выше — без сложившейся привычки
      out.tempt = run({ src: 'tempt', kind: 'smoke' });
      out.temptUsed = habits78().smoke.used === s.clock.ticks;
      // 275.43: друг в вашем городе — «Связаться» → окно встреч; друг далеко — «Написать» / «Созвониться» (verify27543_distance.js).
      out.friend = (() => { const k0 = friend.country, c0 = friend.city18; friend.country = s.country; friend.city18 = residenceCity(); try { return run({ src: 'friend', pid: friend.id }); } finally { friend.country = k0; friend.city18 = c0; } })();
      out.dist0 = run({ src: 'distance', pid: partner.id });
      out.dist1 = run({ src: 'distance', pid: partner.id }, 1);
      out.pet0 = run({ src: 'pet', petId: 'pet-2771' });
      /* 288: вкус героя «не хочет животных» (prefs2772 по зерну от Date.now) убирает «Подумать о новом питомце» — здесь проверяется 277.1, вкус — в verify2772 */
      out.pet1 = (() => { const t0 = s.traits2772 && s.traits2772.on; if (s.traits2772) s.traits2772.on = false; try { return run({ src: 'pet', petId: 'pet-2771' }, 1); } finally { if (s.traits2772) s.traits2772.on = t0; } })();
      out.biz = run({ src: 'business', type: 'farm253', bz: 'x' });
      const area = (typeof coarse288 === 'function' ? coarse288(s.housing.area) : s.housing.area) === 'center' ? 'suburb' : 'center'; // 288: класс района
      out.dist = run({ src: 'district', op: 'rent', area, hk: s.thoughts2771?.home?.k }); out.view = typeof view27525 !== 'undefined' && view27525 ? view27525.area : null; out.area = area;
      out.career = run({ src: 'career', prof: 'cook16', req: 'vocational', job: s.job?.professionId });
      out.careerTitle = out.career.after;
      const cash = s.cash; s.cash = -100; out.debt = run({ src: 'debt', act: 'finance32' }); s.cash = cash;
      const hs = habits78(); hs.drink.strength = 4; delete hs.drink.mode;
      out.habit = run({ src: 'habit', kind: 'drink' }); out.mode = hs.drink.mode;
      out.wave = run({ src: 'hobby' }, 1); out.waveLabel = out.wave.labels[1];
      // «×» в списке: мысль уходит, тема молчит 3 месяца.
      st.n++; st.cur = { id: 'x' + st.n, t, exp: t + 2, text: 'Тест.', src: 'pet', petId: 'pet-2771' };
      out.x = quickDismiss59('thought2771', st.cur.id); out.xLeft = !!st.cur; out.xMute = (notices59().snoozed['thought2771:pet'] || 0) - t;
      undo.forEach(f => f());
      return out;
    });
    check(d.tempt?.labels?.[0] === 'Закурить' && d.tempt.labels.at(-1) === 'Не сейчас' && d.tempt.calls.includes('useHabit78:smoke') && d.temptUsed && !d.tempt.left, 'соблазн: «Закурить» — та же useHabit78, «Не сейчас»', d.tempt);
    check(d.friend?.calls?.some(x => /^meetingsMenu53:/.test(x)) && /^(Пригласить|Встречи) · /.test(d.friend.after || ''), '«Связаться» → окно встреч человека', d.friend);
    check(d.dist0?.calls?.includes('householdMenu54') && d.dist1?.calls?.some(x => /^meetingsMenu53/.test(x)), 'отношения на расстоянии → «кто к кому переедет» и «общение на расстоянии»', { a: d.dist0, b: d.dist1 });
    check(d.pet0?.calls?.includes('petDetails:pet-2771') && d.pet1?.calls?.includes('petMenu') && d.pet0.labels[0] === 'Вспомнить' && d.pet1.labels[1] === 'Подумать о новом питомце', 'умерший питомец → «Вспомнить» (карточка) и «Подумать о новом питомце»', { a: d.pet0, b: d.pet1 });
    check(d.biz?.calls?.includes('enterpriseSpecialtyMenu153:farm253'), 'своё дело → «Фермы и винодельни» каталога', d.biz);
    check(d.dist?.calls?.includes('housingSearch41:rent') && d.view === d.area, '«Посмотреть жильё в других районах» → объявления с другим районом', { r: d.dist, view: d.view, area: d.area });
    check(d.career?.calls?.includes('trainingMenu68:cook16') && /Повар/.test(d.careerTitle || '') && d.career.labels.includes('Посмотреть вакансии'), '«а может, стать поваром» → «Где учиться · Повар» и вакансии', d);
    check(d.debt?.calls?.includes('launchAction24:finance32'), 'долги → «Деньги, долги и счета»', d.debt);
    check(d.habit?.labels?.[0] === 'Бросить' && d.mode === 'pause' && d.habit.calls.includes('habitDetail78:drink'), '«Мдаа…» → «Бросить»: пауза и окно привычки', { r: d.habit, mode: d.mode });
    check(d.waveLabel === 'Отмахнуться' && !d.wave?.left, '«Отмахнуться» — мысль уходит', d.wave);
    check(d.x === true && !d.xLeft && d.xMute === 3, '«×» — мысль уходит, тема молчит 3 месяца', d);

    // 4б. Мысль о человеке в его карточке — не просьба
    const ak = await ev(pg, () => {
      if (typeof thoughts2771 !== 'function') return {};
      const st = thoughts2771(), f = s.people.find(p => p.role === 'Друг' && p.alive), t = s.clock.ticks;
      st.n++; st.cur = { id: 'ask' + st.n, src: 'friend', pid: f.id, t, exp: t + 2, seen: t, c0: contact2771(f), text: 'Тест.' };
      const out = { inList: decisionItems24().some(i => i.ref.kind === 'thought2771'), asks: asks2731(f).length };
      const c0 = st.cur; st.cur = null; out.asks0 = asks2731(f).length; st.cur = c0; // просьбы самого человека — как были
      // Связались с человеком — мысль уходит сама.
      // Контакт в тот же месяц, после мысли: при её появлении последний контакт был раньше (c0), теперь — этот месяц.
      st.cur.c0 = t - 1; const ct = f.contactTick05; f.contactTick05 = t; out.gone = !current2771(); f.contactTick05 = ct;
      st.cur = null; return out;
    });
    check(ak.inList && ak.asks === ak.asks0, 'мысль о человеке — не «Ждёт вашего ответа» в его карточке', ak);
    check(ak.gone, 'условие ушло (связались с человеком) — мысль снимается', ak);

    // 5. Случайные числа игры не тратятся
    const r = await ev(pg, () => {
      if (typeof thoughtMonth2771 !== 'function') return {};
      const R = Math.random; let n = 0; Math.random = function () { n++; return R(); };
      try {
        for (let i = 0; i < 24; i++) { __fresh(); __calm(); thoughts2771().mt = null; s.clock.ticks++; thoughtMonth2771(); candidates2771(); decisionItems24(); if (__T().cur) { openThought2771(__T().cur.id); closeModal(); } }
        // Соблазн и решение «привычка сама» — по зерну жизни (без самой useHabit78: её траты — прежние).
        const U = useHabit78; useHabit78 = () => true;
        try { for (let i = 0; i < 12; i++) { __fresh(); __hard(); thoughts2771().hard = 3; s.clock.ticks++; thoughtMonth2771(); } } finally { useHabit78 = U; }
      } finally { Math.random = R; s.clock.ticks -= 36; }
      return { n };
    });
    check(r.n === 0, 'мысли не тратят случайные числа игры', r);

    // 6. «Тяжёлый месяц» больше не окно
    const h = await ev(pg, () => {
      const out = { stress: 0, work: 0 }, Q = queueOnce;
      queueOnce = function (q, ...a) { if (q?.type === 'habit78') q.context === 'stress' ? out.stress++ : out.work++; return Q.call(this, q, ...a); };
      const hs = habits78(); hs.prompt = -99;
      try { for (let i = 0; i < 24; i++) { __hard(); hs.prompt = -99; __month(); } } finally { queueOnce = Q; }
      out.tempts = __T()?.st?.shown ?? 0;
      return out;
    });
    check(h.stress === 0, '«Тяжёлый месяц» больше не окно (24 тяжёлых месяца — ни одного окна habit78 stress)', h);

    // 7. Привычка сама + «Мдаа…» + «Бросить»
    const hb = await ev(pg, () => {
      if (typeof thoughtMonth2771 !== 'function') return {};
      const hs = habits78(); for (const k of ['smoke', 'drink']) { hs[k] = { strength: 0, years261: 0 }; }
      __fresh(); s.cash = 5e6; const out = { months: 0, seen: null };
      // 275.44: «сама» — не больше двух раз за тяжёлый период и ×had не ближе 5 месяцев (auto27544, проверяет verify27544); здесь — механика до «Мдаа…» без этих пределов.
      const per0 = typeof auto27544 === 'object' ? { ...auto27544 } : null; if (per0) Object.assign(auto27544, { perPeriod: 99, gap: 0 });
      for (let i = 0; i < 60 && !out.seen; i++) {
        __hard(); hs.prompt = s.clock.ticks; // окна «Перекур с коллегами» / «Ещё по одной?» в этом прогоне не приходят
        __month(); out.months++;
        const cur = __T().cur; if (cur?.src === 'habit') out.seen = { kind: cur.kind, text: cur.text, strength: hs[cur.kind].strength };
      }
      out.auto = __T().st.auto; if (per0) Object.assign(auto27544, per0);
      if (out.seen) {
        openThought2771(__T().cur.id); out.labels = __labels(); [...document.querySelectorAll('#modal .options button')][0].click(); if ($('#modal').open) closeModal();
        const kind = out.seen.kind; out.mode = hs[kind].mode;
        hs[kind].strength = Math.max(hs[kind].strength, 5); // зависимость (пауза за месяц снимает единицу)
        // Ломка начинается в следующем месяце (habitMonth261: смена режима при зависимости).
        __calm(); __month();
        out.withdrawal = (hs[kind].withdrawal261 || 0) > 0 || hs[kind].pauseStart261 != null;
      }
      return out;
    });
    check(hb.auto >= 3 && hb.seen && hb.seen.strength >= 3, 'привычка сама: в тяжёлый период без единого окна сила дошла до привычки', hb);
    check(/^Мдаа… Кажется, это уже привычка/.test(hb.seen?.text || '') && hb.labels?.[0] === 'Бросить' && hb.labels?.at(-1) === 'Не сейчас', 'мысль «Мдаа… кажется, это уже привычка» с «Бросить» и «Не сейчас»', hb);
    check(hb.mode === 'pause' && hb.withdrawal, '«Бросить» — пауза и ломка (habits261)', hb);

    // 8. Желание в карточке
    const w = await ev(pg, async () => {
      if ($('#modal').open) closeModal();
      const p = __person('Друг', 70); p.want = 'travel'; p.inner.trust = 60; delete p.wantSince2771;
      personDetail(p.id); const t1 = $('#modal').innerText; closeModal();
      p.inner.trust = 40; personDetail(p.id); const t2 = $('#modal').innerText; closeModal();
      const out = { shown: /[Дд]авно хочет пожить в другой стране/.test(t1), hidden: !/хочет пожить в другой стране/.test(t2) };
      // Желание меняется изредка: за 30 лет — хотя бы раз и не чаще раза в 3 года (смена включена по умолчанию).
      if (typeof track2771 === 'function') {
        const st = thoughts2771(), t0 = s.clock.ticks;
        const runWants = q => { const ch = []; let w0 = q.want; for (let k = 0; k < 360; k++) { track2771(st, t0 + k); if (q.want !== w0) { ch.push(k); w0 = q.want; } } return ch; };
        const q = __person('Друг', 50); q.want = 'roots'; delete q.wantSince2771; delete q.agency55;
        out.defaultOn = wantsOn2771(); out.changes = runWants(q); out.gap = out.changes.length > 1 ? Math.min(...out.changes.slice(1).map((x, i) => x - out.changes[i])) : 99;
        // Человек в окне очереди (переезд и т. п.) — желание не меняется.
        const q2 = __person('Друг', 50); q2.want = 'roots'; delete q2.wantSince2771; delete q2.agency55; s.pending = [{ type: 'npcMove', id: q2.id }];
        out.busy = runWants(q2).length; s.pending = [];
        // Переезд человека (npcMove), свой проект (projectDue), окно о нём в отложенных шлюза, дело «Переезд: Имя».
        const busyCase = setup => { const x = __person('Друг', 50); x.want = 'roots'; delete x.wantSince2771; delete x.agency55; const undo = setup(x); const n = runWants(x).length; undo?.(); return n; };
        out.busyNpcMove = busyCase(x => { x.npcMove = { country: 'fr' }; });
        out.busyProject = busyCase(x => { x.projectDue = s.year + 40; });
        out.busyHeld = busyCase(x => { const g = s.director277 ??= {}; g.g ??= {}; g.g.held ??= []; const h = { q: { type: 'zzMove', id: x.id }, c: 'important', t: s.clock.ticks }; g.g.held.push(h); return () => { g.g.held = g.g.held.filter(y => y !== h); }; });
        out.busyTask = busyCase(x => { const task = { id: 'tm-' + x.id, kind: 'inviteMove', personId: x.id, state: 'running', label: 'Переезд: ' + x.name }; s.clock.tasks.push(task); return () => { s.clock.tasks = s.clock.tasks.filter(y => y !== task); }; });
        p.inner.trust = 60; p.wantSince2771 = s.clock.ticks; personDetail(p.id); out.fresh = /[Сс] недавних пор хочет/.test($('#modal').innerText); closeModal();
        // Настройка: «Помощь» → «Настройки» → «Желания людей» → «Не меняются».
        settings277(); out.setLabel = __labels().find(l => /^Желания людей/.test(l)) || null;
        [...document.querySelectorAll('#modal .options button')].find(b => /^Желания людей/.test(b.textContent))?.click();
        await new Promise(r => setTimeout(r, 30));
        out.menu = $('#modal').open && $('#modal h2')?.textContent;
        [...document.querySelectorAll('#modal .options button')].find(b => /Больше не меняются/.test(b.textContent))?.click();
        await new Promise(r => setTimeout(r, 30)); out.setLabelOff = __labels().find(l => /^Желания людей/.test(l)) || null; if ($('#modal').open) closeModal();
        out.off = !wantsOn2771() && s.thoughts2771.wantsOff === true;
        const q3 = __person('Друг', 50); q3.want = 'roots'; delete q3.wantSince2771; delete q3.agency55; out.offChanges = runWants(q3).length;
        personDetail(p.id); out.freshOff = /[Сс] недавних пор хочет/.test($('#modal').innerText); closeModal();
        thoughts2771().wantsOff = false;
      }
      return out;
    });
    check(w.shown && w.hidden, 'карточка: «Давно хочет пожить в другой стране» при доверии от 50, ниже — нет', w);
    check(w.defaultOn && w.changes && w.changes.length >= 1 && w.changes.length <= 8 && w.gap >= 36 && w.fresh, 'желание меняется изредка (не чаще раза в 3 года), новое — «с недавних пор»', w);
    check(w.busy === 0 && w.busyNpcMove === 0 && w.busyProject === 0 && w.busyHeld === 0 && w.busyTask === 0, 'желание не меняется: окно в очереди, переезд (npcMove), свой проект, окно в отложенных шлюза, дело «Переезд: Имя»', w);
    check(/^Желания людей · меняются/.test(w.setLabel || '') && w.menu === 'Желания людей' && w.off && w.setLabelOff === 'Желания людей · больше не меняются' && w.offChanges === 0 && !w.freshOff, '«Настройки» → «Желания людей» → «Не меняются»: смены нет, «с недавних пор» не пишется', w);

    // 3б. До 14 лет мыслей нет
    const kid = await ev(pg, () => {
      if (typeof thoughtMonth2771 !== 'function') return {};
      const age = s.age; s.age = 12; __fresh(); let n = 0;
      for (let i = 0; i < 12; i++) { __hard(); thoughts2771().mt = null; s.clock.ticks++; thoughtMonth2771(); if (__T().cur) n++; }
      s.clock.ticks -= 12; s.age = age; return { n };
    });
    check(kid.n === 0, 'до 14 лет мыслей нет', kid);

    // 9б. Продолжение жизни за безработного брата 50 лет — «Первой зарплаты» у него нет.
    const cont = await ev(pg, () => {
      if (typeof continueAs274 !== 'function' || typeof thoughts2771 !== 'function') return {};
      if ($('#modal').open) closeModal();
      const b = __person('Брат', 70, 50); b.occupation = 'Ищет работу'; if (b.bio27) b.bio27.job = null; if (b.agency55) b.agency55.job = null;
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {} save(); if (typeof flushSave264 === 'function') flushSave264();
      const ok = continueAs274(b.id); if ($('#modal').open) closeModal();
      const out = { ok, from: !!s.continuedFrom274, age: s.age };
      out.first = thoughts2771().first;
      s.job = { title: 'Повар', employer: 'Тест', professionId: 'cook16', salary: c().wage, tenure: 0, format: 'office', workplace: { country: s.country, city: residenceCity(), area: 'center' }, hours28: 40 };
      track2771(thoughts2771(), s.clock.ticks + 1);
      out.cand = candidates2771().some(x => x.src === 'firstPay');
      return out;
    });
    check(cont.ok && cont.from && cont.first === -1 && cont.cand === false, 'продолжение за безработного 50 лет — без «Первой зарплаты»', cont);
    check(!errors.length, 'ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 9. Старое сохранение без новых полей ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 77 });
    await born(pg, 'nl', '18');
    await pg.evaluate(() => {
      s.age = 35; for (let i = 0; i < 2; i++) __month();
      delete s.thoughts2771; for (const p of s.people) delete p.wantSince2771;
      s.pets = s.pets || []; s.pets.push({ id: 'pet-old', kind: 'cat', name: 'Мурка', sex38: 'f', alive: false, months: 150, notes: [], bond: 60, trait: 'Ласковая' });
      save(); if (typeof flushSave264 === 'function') flushSave264();
    });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await helpers(pg);
    const o = await ev(pg, () => {
      const out = { pet: [] };
      for (let i = 0; i < 18; i++) { __month(); const c = __T()?.cur; if (c?.src === 'pet') out.pet.push(c.text); }
      out.state = !!__T(); out.age = s.age; out.died = s.pets.find(p => p.id === 'pet-old')?.died2771;
      return out;
    });
    check(o.age >= 35 && (BASE || o.state), 'старое сохранение без новых полей открывается, мысли заводятся сами', o);
    check(o.pet.length === 0 && (BASE || o.died < 0), 'питомец, умерший до 277.1, мысли не даёт', o);
    check(!errors.length, 'старое сохранение: ошибок нет', errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без thoughts2771*.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
