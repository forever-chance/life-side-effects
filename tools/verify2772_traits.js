// Проверки сборки 277.2 «Характер» (traits2772.js, prefs2772.js, traits2772-data.js, traits2772-win.js; классы —
// director277-data.js). Без сервера:
//   node tools/verify2772_traits.js        BASE=1 — без traits2772*.js и prefs2772.js (видно, что проверки ловят старое)
// 1. Выбор черт при старте новой жизни (по умолчанию — по зерну); одна функция trait2772 с пределами ×0,5…×1,5 и ±3.
// 2. Эффекты у героя: праздник (подсказка и итог из одной функции), поездка, «Восстановить силы», свободная неделя и
//    переработка, настроение «тянется к 60», шанс разговора о зарплате, привычка сама, тяжёлый период, смерть близкого.
// 3. Сцены от черт близких: свой вид окна с personId, класс в director277-data.js, мягкий вход, лимиты, тексты без
//    хвостов шаблона; деньги сцен 7 и 12 — обычным зачислением и spend231; долг родственнику — пункт «Ожидают ответа».
// 4. Мысли от черт — источники 277.1; «Отмахнуться» от ревнивой — настроение −1.
// 5. Пары противоположностей и «Любит животных» — только новым людям; открытие черт; ценности; pairFit2772; нормы.
// 6. Предпочтения: питомцы (6 значений), жильё, дети (число и childrenWish, по стране), климат, склонность — скрыто.
// 7. Переключатель «Характер: влияет / только подписи»; старое сохранение; случайные числа игры не тратятся.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="(traits2772(-data|-win)?|prefs2772)\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 2772 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  // Время страницы заморожено (как в event_bench): Date.now — счётчик, без разовых расхождений от реальных часов.
  await ctx.addInitScript(() => { let t = 1764000000000; Date.now = () => t++; });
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
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '18', picks = null) {
  const picked = await pg.evaluate(([c, a, picks]) => {
    for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
    const box = document.querySelector('.traits-pick2772');
    if (box && picks) for (const id of picks) { const x = box.querySelector('input[value="' + id + '"]'); if (x && !x.disabled) { x.checked = true; x.dispatchEvent(new Event('change', { bubbles: true })); } }
    return { box: !!box, state: box?.querySelector('.tp-state2772')?.textContent || '', disabled: box ? [...box.querySelectorAll('input:disabled')].map(x => x.value) : [] };
  }, [country, age, picks]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await helpers(pg);
  return picked;
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 1;
    pulse = function () {};
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if (s.clock.yearDue) { s.pending = []; rollYear(); } s.pending = []; if ($('#modal').open) closeModal(); };
    window.__person = (role, bond = 60, age = s.age, gender = null) => { const p = person(role, age, gender || undefined, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__set = (p, ids) => { characterData43(p); p.character43.ids = ids.slice(); p.traitsOpen2772 = 1; };
    window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => (b.firstChild?.textContent || '').trim());
    window.__hints = () => [...document.querySelectorAll('#modal .options button')].map(b => (b.querySelector('small,.hint')?.textContent || '').trim().replace(/\s*\n\s*/g, ' · '));
    window.__open = () => { const st = traits2772(); st.since = s.clock.ticks - 12; st.scenes = []; st.last = {}; st.kinds = {}; st.jealous = []; };
  });
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–4: одна жизнь с выбранными чертами (домосед и трудоголик) ----------
  {
    const { pg, ctx, errors } = await page(browser);
    const picked = await born(pg, 'es', '18', ['trait-45', 'trait-31', 'trait-03']);
    const a = await ev(pg, () => ({ ids: s.character43?.ids, on: typeof traitsOn2772 === 'function' && traitsOn2772(), st: !!s.traits2772 }));
    check(picked.box && /Домосед/.test(picked.state) && picked.disabled.includes('trait-03') && picked.disabled.includes('trait-32') && !picked.disabled.includes('trait-01'), 'выбор черт при старте: до трёх, противоположные (домосед ↔ авантюрный) вместе не выбрать', picked);
    check(JSON.stringify([...(a.ids || [])].sort()) === JSON.stringify(['trait-31', 'trait-45']) && a.on, 'новая жизнь получает выбранные черты, характер влияет по умолчанию', a);

    // 1. trait2772: пределы
    const b = await ev(pg, () => ({ rest: trait2772(s, 'trip.rest'), road: trait2772(s, 'trip.road'), none: trait2772(s, 'incident'), add: (__set(s, ['trait-11', 'trait-41', 'trait-13']), trait2772(s, 'meet.bond')), back: (__set(s, ['trait-45', 'trait-31']), 1) }));
    check(b.rest === .5 && b.road === 3 && b.none === 1 && b.add === 2, 'trait2772: ×0,5·×0,7 → ×0,5 (предел), прибавки складываются, без черты — 1', b);

    // 2. Праздник: подсказка и итог из одной функции
    const c = await ev(pg, () => {
      s.age = 30; s.cash = 1e6; s.clock.fatigue = 50; s.mood = 50;
      const id = 'loc2772', q = { id, status: 'offered', country: s.country, city: residenceCity(), expires: s.clock.ticks + 2, title: 'Праздник улицы', text: 'Тест.', price: 10, holiday130: true };
      s.localEvent99 = q;
      openDecision24('local99', id);
      const out = { labels: __labels(), hints: __hints() };
      closeModal();
      localChoice99(id, 'rest'); out.f = s.clock.fatigue;
      const q2 = { ...q, id: 'loc2772b', status: 'offered' }; s.localEvent99 = q2; const m0 = s.mood, f0 = s.clock.fatigue;
      localChoice99('loc2772b', 'free'); out.dm = s.mood - m0; out.df = s.clock.fatigue - f0;
      return out;
    });
    const restHint = c.hints?.[c.labels?.indexOf('Отдохнуть дома')] || '';
    check(/Усталость −6 · дома вам лучше всего/.test(restHint) && c.f === 44, 'праздник: «Отдохнуть дома» у домоседа — усталость −6 на кнопке и в итоге', { restHint, f: c.f });
    check(c.dm === 1 && c.df === 3 && /Настроение \+1.*усталость \+3/.test(c.hints?.[0] || ''), 'праздник вне дома у домоседа: настроение +1, усталость +3 на большом празднике', c);

    // Поездка: неделя «обычно» у домоседа — без отдыха и с честной записью
    const d = await ev(pg, () => {
      const run = on => {
        traits2772().on = on; s.clock.fatigue = 50; s.mood = 50;
        const x = travel52(); x.lastEnd = s.clock.ticks - 1;
        const t = { id: 'trip2772' + on, country: 'fr', city: 'Лион', days: 7, comfort: 'standard', companion: null, home: s.country, homeCity: residenceCity(), status: 'away', departed: s.clock.ticks, fee: 0 };
        x.trips.push(t); s.country = t.home;
        travelEndMonth52();
        return { rec: t.recovery, f: s.clock.fatigue, m: s.mood, text: s.log[0]?.text || '', title: s.log[0]?.title };
      };
      const off = run(false), on = run(true);
      traits2772().on = true;
      return { off, on };
    });
    check(d.off?.rec === 6 && d.on?.rec === 0 && d.on.f === 50 && d.off.f === 44, 'поездка на неделю: домосед без отдыха (−6 → 0), без черт — как раньше', d);
    check(/Усталость не изменилась — дома вам лучше всего\./.test(d.on?.text || '') || d.on?.title === 'Наконец-то дома', 'запись о поездке говорит правду и почему', d.on);

    // По проверке: усталость после поездки — от прежней (0/1/2), не от номинала; у настроения 99 выход из дома не отнимает
    const d2 = await ev(pg, () => {
      const trip = (f, ids, extra = {}) => {
        __set(s, ids); traits2772().on = true; s.clock.fatigue = f; s.mood = 50;
        const x = travel52(); x.lastEnd = s.clock.ticks - 1;
        const t = { id: 'trip2772f' + f + ids.join('') + Math.random(), country: 'fr', city: 'Лион', days: 7, comfort: 'standard', companion: null, home: s.country, homeCity: residenceCity(), status: 'away', departed: s.clock.ticks, fee: 0, ...extra };
        x.trips.push(t); s.country = t.home;
        travelEndMonth52();
        return { f: s.clock.fatigue, rec: t.recovery };
      };
      const out = { home: [0, 1, 2].map(f => trip(f, ['trait-45'])), work: [0, 1, 2].map(f => trip(f, ['trait-31'])), stay: trip(2, ['trait-45'], { stayHome86: true }) };
      // праздник при настроении 99
      __set(s, ['trait-45']); s.mood = 99; s.clock.fatigue = 1;
      const q = { id: 'loc2772m', status: 'offered', country: s.country, city: residenceCity(), expires: s.clock.ticks + 2, title: 'Праздник улицы', text: 'Тест.', price: 10, holiday130: false };
      s.localEvent99 = q; localChoice99('loc2772m', 'free'); out.local99 = s.mood;
      // встреча вне дома при настроении 99 (база: +3 с обрезкой)
      const fb = traitsBase2772.finishTask; traitsBase2772.finishTask = function (t) { t.state = 'completed'; s.mood = clamp(s.mood + 3); };
      const P = __person('Друг', 60); s.mood = 99;
      finishTask({ kind: 'meeting53', id: 'm2772', state: 'active', meeting53: 'cinema', person53: P.id }); out.meet99 = s.mood;
      s.mood = 50; finishTask({ kind: 'meeting53', id: 'm2772b', state: 'active', meeting53: 'cinema', person53: P.id }); out.meet50 = s.mood;
      traitsBase2772.finishTask = fb;
      return out;
    });
    check(d2.home?.every((r, i) => r.f === Math.max(0, i - r.rec)) && d2.work?.every((r, i) => r.f === Math.max(0, i - r.rec)) && d2.home[0].rec <= 0 && d2.work[2].rec > 2,
      'поездка: усталость 0/1/2 — домосед не получает лишнего, трудоголик отдыхает (от прежней усталости)', d2);
    check(d2.stay?.f === Math.max(0, 2 - d2.stay.rec) && d2.stay.rec === 6, '«Отпуск дома» — не поездка: отдых как без черт', d2.stay);
    check(d2.local99 >= 99 && d2.meet99 >= 99 && d2.meet50 === 52, 'настроение 99: праздник и встреча вне дома у домоседа не отнимают (50 → +2 как раньше)', d2);

    // «Восстановить силы»: ленивый −30
    const e = await ev(pg, () => {
      __set(s, ['trait-32']); s.clock.fatigue = 80; finishTask({ kind: 'rest', id: 'r1', state: 'active', progress: 2, duration: 2 }); const lazy = s.clock.fatigue;
      __set(s, ['trait-11']); s.clock.fatigue = 80; finishTask({ kind: 'rest', id: 'r2', state: 'active', progress: 2, duration: 2 }); const usual = s.clock.fatigue;
      __set(s, ['trait-32']); show('Самочувствие', '', [{ label: 'Сон и восстановление', hint: '2 ч/нед., 2 мес. · усталость −25 · настроение лучше', fn: () => {} }]); const hint = __hints()[0]; closeModal();
      return { lazy, usual, hint };
    });
    check(e.lazy === 50 && e.usual === 55 && /усталость −30/.test(e.hint), '«Восстановить силы»: ленивый −30 (и на кнопке), остальные −25', e);

    // Настроение тянется к 65 у оптимиста; шанс разговора о зарплате; привычка сама; тяжёлый период
    const f = await ev(pg, () => {
      const out = {};
      const nb = traitsBase2772.rollYear; traitsBase2772.rollYear = function () { s.age++; s.mood = clamp(s.mood + (s.mood > 60 ? -2 : 1)); };
      __set(s, ['trait-25']); s.mood = 62; rollYear(); out.opt = s.mood;
      __set(s, ['trait-26']); s.mood = 57; rollYear(); out.pes = s.mood;
      __set(s, ['trait-11']); s.mood = 62; rollYear(); out.usual = s.mood;
      traitsBase2772.rollYear = nb;
      const cb = traitsBase2772.careerChance18; traitsBase2772.careerChance18 = () => ({ why: [], probability: .4, factors: 'стаж' });
      __set(s, ['trait-06']); out.salary = careerChance18('salary').probability; out.promo = careerChance18('promotion').probability; out.fac = careerChance18('salary').factors;
      traitsBase2772.careerChance18 = cb;
      const ab = traitsBase2772.autoHabit2771; let seen = null; traitsBase2772.autoHabit2771 = () => { seen = thought277.auto.base; return null; };
      __set(s, ['trait-05']); autoHabit2771(['mood']); out.imp = seen; out.after = thought277.auto.base;
      traitsBase2772.autoHabit2771 = ab;
      const hb = traitsBase2772.hard2771; traitsBase2772.hard2771 = () => ['tired'];
      __set(s, ['trait-29']); out.calm = hard2771().length; __set(s, ['trait-11']); out.usualHard = hard2771().length;
      traitsBase2772.hard2771 = hb;
      // Фон: общительный без выходов — −1 в месяц, но не ниже 35
      const st = traits2772(); st.since = -999; st.out = s.clock.ticks - 10; __set(s, ['trait-11']);
      const age0 = s.age; s.age = Math.max(s.age, 30);
      st.bg.t = -1; s.mood = 60; bgMonth2772(); out.bgHi = s.mood;
      st.bg.t = -1; s.mood = 35; bgMonth2772(); out.bgLo = s.mood;
      s.age = age0;
      __set(s, ['trait-45', 'trait-31']);
      return out;
    });
    check(f.bgHi === 59 && f.bgLo === 35, 'фон черт: общительный без людей −1 в месяц, но ниже 35 не тянет', f);
    check(f.opt === 63 && f.pes === 55 && f.usual === 60, 'настроение раз в год: оптимист тянется к 65, пессимист к 55', f);
    check(Math.abs(f.salary - .45) < 1e-9 && f.promo === .4 && /характер \+5 п\. п\./.test(f.fac), 'разговор о зарплате: расчётливый +5 п. п. (с причиной), повышение — как было', f);
    check(Math.abs(f.imp - .065) < 1e-9 && f.after === .05, '«привычка сама»: импульсивный ×1,3, таблица после вызова прежняя', f);
    check(f.calm === 0 && f.usualHard === 1, 'тяжёлый период: спокойному нужны две причины', f);

    // Свободная неделя: ленивый −4
    const g = await ev(pg, () => {
      const out = {};
      __set(s, ['trait-32']); const r1 = monthWeek276(); out.lazy = r1?.fatigue;
      traits2772().on = false; const r0 = monthWeek276(); out.off = r0?.fatigue; traits2772().on = true;
      __set(s, ['trait-45', 'trait-31']);
      return out;
    });
    check(g.off === -3 ? g.lazy === -4 : g.lazy === g.off, 'свободная неделя: ленивый отдыхает на 1 больше', g);

    // 3. Сцены: классы, тексты, мягкий вход, лимиты
    const h = await ev(pg, () => {
      const out = { cls: {}, texts: {}, bad: [] };
      for (const k of ['jealous', 'jealousTrip', 'worry', 'grudge', 'gift', 'rival', 'egoSibling', 'workaholic', 'impulse', 'conservative', 'fickle', 'homebody', 'kidsTalk'] /* 454: petPair — мёртвый вид с 275.46, класс снят в 395 (dead395) */) out.cls[k] = pendingClass277[k + '2772'] || null;
      const leak = x => /[{}<>\[\]]/.test(x);
      for (const [k, v] of Object.entries(sceneText2772)) for (const g of ['m', 'f']) for (const pg of ['m', 'f']) {
        s.gender = g; const p = { name: 'Нина', gender: pg };
        for (const fld of ['title', 'text', 'record', 'recordText', 'loanTitle', 'loanText', 'accept', 'acceptTitle', 'done', 'yes', 'no', 'better', 'stay', 'go', 'admit', 'deny', 'short']) if (v[fld]) { const t = fill2772(v[fld], { p, R: 'Мама', X: 'Лион', Y: 'двоих' }); if (leak(t)) out.bad.push(k + '.' + fld + ': ' + t); }
        for (const o of v.opts || []) { const t = fill2772(o, { p, R: 'Мама', X: 'Лион', Y: 'двоих' }); if (leak(t)) out.bad.push(k + '.opt: ' + t); }
      }
      for (const [k, list] of Object.entries(traitThoughts2772)) for (const t of list) { const x = fill2772(t, { p: { name: 'Олег', gender: 'm' }, X: 'хор', Y: 'Пять лет' }); if (leak(x)) out.bad.push('th.' + k + ': ' + x); }
      s.gender = 'f';
      return out;
    });
    check(h.cls && Object.values(h.cls).every(Boolean) && h.cls.jealous === 'answer' && h.cls.egoSibling === 'important' && h.cls.gift === 'ordinary', 'каждая сцена — свой вид окна со своим классом в director277-data.js', h.cls);
    check(h.bad && !h.bad.length, 'тексты сцен и мыслей: без хвостов шаблона при любом поле героя и человека', h.bad);

    const j = await ev(pg, () => {
      const out = {};
      s.age = 30; s.gender = 'f'; s.orientation = 'hetero';
      const P = __person('Партнер', 70, 30, 'm'); P.cohabit = true; P.partnerSince = s.year - 3; __set(P, ['trait-15']);
      const fr = __person('Друг', 60, 30, 'm');
      const st = traits2772();
      // мягкий вход: первые полгода — сцен нет
      st.since = s.clock.ticks; st.scenes = []; st.last = {}; st.jealous = [];
      let n0 = 0; for (let i = 0; i < 60; i++) { jealousTry2772('soft' + i, [fr]); } n0 = s.pending.filter(q => q.type === 'jealous2772').length;
      out.soft = n0;
      __open(); s.pending = [];
      let tries = 0; while (!s.pending.length && tries < 200) { jealousTry2772('t' + tries, [fr]); tries++; }
      out.tries = tries; out.q = s.pending[0] ? { type: s.pending[0].type, personId: s.pending[0].personId === P.id, id: s.pending[0].id ?? null } : null;
      // повтор раньше 4 месяцев — нет
      const q0 = s.pending.length; for (let i = 0; i < 100; i++) jealousTry2772('again' + i, [fr]); out.again = s.pending.length - q0;
      // окно
      if (s.pending.length) { resolvePending(); out.title = $('#modal h2')?.textContent; out.labels = __labels(); out.hints = __hints();
        const st0 = P.inner.strain; [...document.querySelectorAll('#modal .options button')][2].click(); out.strain = Math.round(P.inner.strain - st0); out.left = s.pending.length; }
      if ($('#modal').open) closeModal();
      return out;
    });
    check(j.soft === 0, 'мягкий вход: первые полгода после загрузки сцен нет', j);
    check(j.q && j.q.type === 'jealous2772' && j.q.personId && j.q.id === null, 'ревнивый партнёр: своё окно jealous2772 с personId (не q.id)', j);
    check(j.again === 0, 'ревность не чаще раза в 4 месяца', j);
    check(/Где тебя носило/.test(j.title || '') && j.labels?.length === 3 && j.labels[2] === 'Я не обязана отчитываться' && j.strain >= 6 && j.left === 0, 'окно «Где тебя носило?»: три ответа, «не обязана» — напряжение +6', j);

    // Сцены 7 и 12: деньги; долг родственнику — пункт «Ожидают ответа»
    const k = await ev(pg, () => {
      const out = {};
      __open(); s.pending = []; s.cash = 10000;
      const aunt = __person('Тётя', 60, 55, 'f'); aunt.role = 'Тетя'; __set(aunt, ['trait-41']);
      s.pending.push({ type: 'gift2772', personId: aunt.id, amount: 500, t: s.clock.ticks });
      resolvePending(); out.gtitle = $('#modal h2')?.textContent; out.glabels = __labels();
      [...document.querySelectorAll('#modal .options button')][1].click(); out.cash1 = s.cash;
      const loan = traits2772().loans.at(-1); out.loan = !!loan;
      out.before = decisionItems24().some(i => i.ref.kind === 'loan2772');
      loan.due = s.clock.ticks; const it = decisionItems24().find(i => i.ref.kind === 'loan2772'); out.item = it ? { title: it.title, note: it.note } : null;
      openDecision24('loan2772', loan.id); out.llabels = __labels(); [...document.querySelectorAll('#modal .options button')][0].click(); out.cash2 = s.cash; out.paid = loan.status;
      if ($('#modal').open) closeModal();
      const P = currentPartner(); __set(P, ['trait-05']);
      s.pending.push({ type: 'impulse2772', personId: P.id, amount: 300, t: s.clock.ticks });
      resolvePending(); out.ititle = $('#modal h2')?.textContent; out.itext = $('#modal p')?.textContent || '';
      [...document.querySelectorAll('#modal .options button')][0].click(); out.cash3 = s.cash;
      if ($('#modal').open) closeModal();
      return out;
    });
    check(k.gtitle === '«Это тебе»' && k.glabels?.length === 3 && k.cash1 === 10500 && k.loan, '«Это тебе»: «Взять с условием вернуть» — деньги зачислены, долг записан', k);
    check(!k.before && /^Вернуть долг · /.test(k.item?.title || '') && k.cash2 === 10000 && k.paid === 'paid', 'через год — пункт «Вернуть долг · Имя»; «Вернуть» списывает сумму', k);
    check(k.ititle === 'Сюрприз!' && k.cash3 === 9700, 'импульсивный партнёр: «Обрадоваться» — полмесяца расходов через spend231', k);

    // Все окна сцен открываются и закрываются (по одному на вид)
    const m = await ev(pg, () => {
      const out = {};
      __open(); s.pending = [];
      const P = currentPartner();
      const mom = __person('Мать', 60, 60, 'f'); __set(mom, ['trait-21', 'trait-37']);
      const sib = __person('Брат', 60, 35, 'm'); __set(sib, ['trait-42']);
      const col = __person('Коллега', 50, 35, 'f'); __set(col, ['trait-19']);
      const fr = __person('Друг', 60, 30, 'f'); __set(fr, ['trait-24', 'trait-46']);
      const cases = [['worry', mom, {}], ['grudge', fr, { month: 4 }], ['rival', col, {}], ['workaholic', P, {}], ['conservative', mom, { partnerId: P.id }], ['jealousTrip', P, {}]];
      for (const [kind, p, extra] of cases) {
        s.pending = [{ type: kind + '2772', personId: p.id, t: s.clock.ticks, ...extra }];
        resolvePending(); out[kind] = { title: $('#modal h2')?.textContent || null, n: __labels().length };
        [...document.querySelectorAll('#modal .options button')].at(-1)?.click();
        out[kind].left = s.pending.length; if ($('#modal').open) closeModal();
      }
      // Мёртвый человек — окно тихо уходит
      const dead = __person('Друг', 60, 30, 'm'); dead.alive = false;
      s.pending = [{ type: 'grudge2772', personId: dead.id, t: s.clock.ticks }]; resolvePending(); out.dead = { left: s.pending.length, modal: $('#modal').open };
      if ($('#modal').open) closeModal();
      return out;
    });
    check(m.worry?.title === 'Мама: «Ты почему не звонишь?»' && m.worry.n === 3 && m.worry.left === 0, 'тревожная мама: окно с ролью без склонения имени', m.worry);
    check(/помнит$/.test(m.grudge?.title || '') && m.rival?.n === 3 && /задерж/.test(m.workaholic?.title || '') && /Мы не так тебя воспитывали/.test(m.conservative?.title || '') && m.jealousTrip?.n === 3, 'злопамятный друг, коллега, трудоголик, консервативный родитель, ревность после поездки — окна открываются', m);
    check(m.dead?.left === 0 && !m.dead.modal, 'сцена об умершем человеке тихо уходит из очереди', m.dead);

    // 4. Мысли от черт
    const n = await ev(pg, () => {
      const out = {};
      __set(s, ['trait-15', 'trait-31']);
      const srcs = () => (candidates2771() || []).map(c => c.src);
      out.a = srcs();
      thoughts2771().jobless = s.clock.ticks - 7; const job = s.job; s.job = null; out.b = srcs(); s.job = job;
      const st = thoughts2771(), P = currentPartner(), t = s.clock.ticks;
      st.n++; st.cur = { id: 'tj' + st.n, t, exp: t + 2, text: 'Тест.', src: 'jealous2772', key: 'jealous2772:' + P.id, pid: P.id };
      openThought2771(st.cur.id); out.labels = __labels(); const m0 = s.mood;
      [...document.querySelectorAll('#modal .options button')].at(-1).click(); out.dm = s.mood - m0;
      if ($('#modal').open) closeModal();
      return out;
    });
    check(n.a?.includes('jealous2772') && n.b?.includes('workaholic2772'), 'мысли от черт: ревнивый и трудоголик без работы — источники 277.1', n);
    check(n.labels?.[0] === 'Спросить прямо' && n.labels.at(-1) === 'Отмахнуться' && n.dm === -1, 'ревнивая мысль: «Спросить прямо» или «Отмахнуться» (настроение −1)', n);
    check(!errors.length, 'жизнь с чертами: ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 5–6: каталог, пары, открытие, ценности, предпочтения ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 77 });
    await born(pg, 'kr', '18');
    const a = await ev(pg, () => {
      const out = { both: 0, love: 0, n: 0, wish: { no: 0, later: 0, yes: 0 }, pets: {}, kidsBad: 0 };
      for (let i = 0; i < 400; i++) {
        const p = person('Знакомый', 30, undefined, i % 2 ? 'kr' : 'eg'); enrichPerson(p); characterData43(p);
        const ids = p.character43.ids; out.n++;
        if (ids.includes('trait-45') && ids.includes('trait-03') || ids.includes('trait-23') && ids.includes('trait-22')) out.both++;
        if (ids.includes('trait-47')) out.love++;
        out.wish[p.childrenWish] = (out.wish[p.childrenWish] || 0) + 1;
        const x = prefs2772(p); out.pets[x.pets] = (out.pets[x.pets] || 0) + 1;
        if ((x.kids === 0) !== (p.childrenWish === 'no') || (x.kids == null) !== (p.childrenWish === 'later')) out.kidsBad++;
      }
      // прежний человек с «запрещённой» новой парой остаётся как был
      const old = person('Друг', 30, undefined, 'kr'); old.character43 = { ids: ['trait-45', 'trait-03'], quote: null, nextAge: 99, rotations: 0, history: [] }; characterData43(old); out.old = old.character43.ids;
      // по стране: «ни одного» в Корее чаще, чем в Египте
      const z = { kr: 0, eg: 0 }; for (let i = 0; i < 300; i++) for (const cc of ['kr', 'eg']) { const p = person('Знакомый', 30, undefined, cc); enrichPerson(p); if (prefs2772(p).kids === 0) z[cc]++; }
      out.zero = z;
      return out;
    });
    check(a.both === 0 && JSON.stringify(a.old) === '["trait-45","trait-03"]', 'новые пары противоположностей — только при выдаче; у прежнего человека сочетание остаётся', a);
    check(a.love > 0, '«Любит животных» достаётся новым людям', a.love);
    check(a.kidsBad === 0 && a.wish.no < a.n * .25, 'дети: число и childrenWish согласованы (0 → no, «не знаю» → later); «не хочет» реже трети', a.wish);
    check(a.zero && a.zero.kr > a.zero.eg, 'дети по стране: в Корее «ни одного» чаще, чем в Египте', a.zero);
    check(a.pets && Object.keys(a.pets).every(k => ['indiff', 'dog', 'cat', 'rabbit', 'none', 'all'].includes(k)) && Object.keys(a.pets).length === 6, 'питомцы: шесть значений (индифферентно, собачник, кошатник, кролики, не хочет, любит всех)', a.pets);

    const b = await ev(pg, () => {
      const out = {};
      const p = __person('Знакомый', 20, 30); p.traitsOpen2772 = undefined; characterData43(p); p.character43.ids = ['trait-11', 'trait-25', 'trait-30'];
      out.labels0 = characterLabels43(p).length; out.html0 = /trait-more2772/.test(characterHTML43(p));
      p.bond = 45; out.labels1 = characterLabels43(p).length;
      const mom = s.people.find(x => x.role === 'Мать'); if (mom) { mom.traitsOpen2772 = undefined; out.mom = characterLabels43(mom).length === mom.character43.ids.length; }
      // ценности
      out.hv = values2772(s); const w = __person('Друг', 60, 30); w.want = 'roots'; w.values2772 = undefined; out.pv = values2772(w);
      // совместимость
      const a1 = __person('Партнер', 60, 30); a1.want = 'roots'; a1.values2772 = []; s.values2772 = ['family']; __set(a1, ['trait-12']); __set(s, ['trait-11']);
      out.fit = pairFit2772(s, a1); a1.role = 'Друг';
      out.norm = norm2772('ru', 'family', 2030); /* 331: нормы из профиля страны */ out.n331 = typeof norm331 === 'function' ? norm331('ru', 'axis.family', 2030) : 0; __set(s, ['trait-37']); out.pull = normPull2772(s, 'family');
      out.bent = habitBent2772(s); out.bentKeys = Object.keys(out.bent).join(',');
      return out;
    });
    check(b.labels0 === 1 && b.html0 && b.labels1 === 3, 'новый знакомый: видна одна черта, остальные — с близостью 40', b);
    check(b.mom !== false, 'родня: черты видны сразу', b);
    check(Array.isArray(b.hv) && b.hv.length >= 1 && b.hv.length <= 2 && b.pv?.[0] === 'family', 'ценности: у героя 1–2, у человека первая — его желание (не второе поле)', b);
    check(b.fit?.strain === 0 && b.fit.same.length === 1 && b.fit.opposed.length === 1, 'pairFit2772: общая ценность −1, противоположные черты +1 — только напряжение', b.fit);
    check((b.norm === (b.n331 ?? 0)) && b.pull > 0 && b.bentKeys === 'smoke,drink', 'нормы страны (norm2772 → профиль 331 или 0, normPull2772 по чертам); склонность к привычкам — поле', b);

    // Питомцы: любимое животное дома — +2, партнёр «не хочет животных» — напряжение +3; горе сильнее
    const c = await ev(pg, () => {
      const out = {};
      s.age = 30; const x = prefs2772(s); x.pets = 'dog';
      const P = __person('Партнер', 70, 30); P.cohabit = true; prefs2772(P).pets = 'none';
      rel(P, {}); const st0 = P.inner.strain, m0 = s.mood; out.cp = currentPartner() === P;
      s.pets = s.pets || []; for (const x of s.pets) x.seen2772 = 1; s.pets.push({ id: 'pet2772', kind: 'dog', name: 'Бим', sex38: 'm', alive: true, months: 1, life: 150, notes: [], bond: 50 });
      petNew2772(); out.dm = s.mood - m0; out.ds = Math.round(P.inner.strain - st0);
      if (typeof petDeath260 === 'function') { const m1 = s.mood; try { petDeath260({ p: s.pets.at(-1), home: true, keeper: null }); } catch (e) { out.err = String(e); } out.grief = s.mood - m1; s.pending = []; }
      return out;
    });
    check(c.dm === 2 && c.ds >= 3, 'новый питомец: любимое животное — настроение +2; партнёр, который не хочет животных, — напряжение +3', c);
    check(c.grief === -15, 'смерть любимого животного: горе ×1,25 (−15 вместо −12)', c);

    // Дети: разговор о детях; партнёр может начать расставание
    const d = await ev(pg, () => {
      const out = {};
      __open(); s.pending = []; s.age = 32;
      const P = currentPartner(); P.partnerSince = s.year - 3;
      prefs2772(s).kids = 2; prefs2772(P).kids = 0; P.childrenWish = 'no';
      prefsScene2772(); out.q = s.pending[0]?.type;
      for (let i = 0; i < 3; i++) {
        if (!s.pending.length) s.pending.push({ type: 'kidsTalk2772', personId: P.id, t: s.clock.ticks });
        resolvePending(); out['l' + i] = __labels();
        [...document.querySelectorAll('#modal .options button')][2].click(); if ($('#modal').open) closeModal();
      }
      out.ask = prefsState2772().kidsAsk[P.id];
      s.pending.push({ type: 'kidsTalk2772', personId: P.id, t: s.clock.ticks }); resolvePending(); out.l3 = __labels();
      [...document.querySelectorAll('#modal .options button')][0].click(); out.agreed = prefs2772(s).kids;
      if ($('#modal').open) closeModal();
      return out;
    });
    check(d.q === 'kidsTalk2772' && /^Согласиться: без детей$/.test(d.l0?.[0] || ''), '«Поговорить о детях» — окно при несовпадении (вместе от 2 лет)', d);
    check(d.l2?.length === 4 && d.l3?.includes('Похоже, нам по пути только до этого места') && d.agreed === 0, 'на третий раз — «Похоже, нам по пути только до этого места»; «Согласиться» меняет ваше желание', d);
    // По проверке: желание героя о детях следует за ответами; несовпадение — только когда один хочет ещё, а другой нет
    const k = await ev(pg, () => {
      const out = {}, P = currentPartner(), H = prefsOwn2772(s), Q = prefsOwn2772(P);
      s.gender = 'f'; s.age = 32; P.age = 33; P.partnerSince = s.year - 3; s.pending = [];
      s.threads = s.threads || {}; s.threads.playerChildren = 'no'; kidsSync2772(); out.no = H.kids;
      H.kids = 2; Q.kids = 0; out.mis = !!kidsMismatch2772(P);
      s.parenthood65 = { prep: { status: 'preparing' }, history: [], serial: 1 }; H.kids = 0; kidsSync2772(); out.busyKids = H.kids; out.busyMis = kidsMismatch2772(P);
      s.parenthood65.prep = null;
      H.kids = 2; Q.kids = 0; s.age = 46; out.old = kidsMismatch2772(P); s.age = 32;
      const kid = __person('Дочь', 70, 3); kid.bio27 = { parents: ['player', P.id] };
      H.kids = 2; Q.kids = 1; out.oneMore = kidsMismatch2772(P); Q.kids = 2; out.bothMore = kidsMismatch2772(P);
      kid.alive = false; kid.role = 'Знакомый';
      // долг умершему: отрисовка не меняет сохранение
      const st = traits2772(); st.loans.push({ id: 'loanX', pid: 'nobody', amount: 10, cc: s.country, t: 0, due: 0, status: 'open' });
      decisionItems24(); out.loanStatus = st.loans.at(-1).status; prefsMonth2772(); out.loanAfter = st.loans.at(-1).status;
      // тексты жилья
      out.card = homeText2772({ kind: 'house', area: 'center', city: 'big' }, true);
      P.cohabit = true; Q.home = { kind: 'house', area: 'center', city: 'any' };
      out.offer = String(offerHint27525({ kind: 'flat', area: 'suburb', rooms: 2 }, {}, '') || '');
      return out;
    });
    check(k.no === 0 && k.mis === true && k.busyKids === 1 && k.busyMis === null, '«Я не хочу детей» → 0; подготовка → хотя бы 1, пока идёт — без спора о детях', k);
    check(k.old === null && !!k.oneMore && k.bothMore === null, 'после 45 лет и когда оба хотят ещё — без несовпадения; общие дети считаются', k);
    check(k.loanStatus === 'open' && k.loanAfter === 'forgiven', 'долг умершему прощается в месяце, не при отрисовке', k);
    check(k.card === 'свой дом, в центре, в большом городе' && new RegExp('хочет свой дом в центре$').test(k.offer) && !/ и хочет/.test(k.offer), 'жильё: «Хочется: свой дом, в центре, в большом городе», «Имя хочет свой дом в центре»', k);
    check(!errors.length, 'предпочтения: ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 7. Переключатель, старое сохранение, случайные числа ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 5 });
    await born(pg, 'nl', '18');
    const a = await ev(pg, () => {
      const out = {};
      settings277(); out.set = __labels().find(x => /^Характер · /.test(x)) || null; closeModal();
      traits2772().on = false; __set(s, ['trait-45']); out.off = trait2772(s, 'trip.rest'); out.offScene = sceneOpen2772();
      traits2772().on = true; out.on = trait2772(s, 'trip.rest');
      // случайные числа игры: месяц черт и предпочтений без обращений к Math.random
      s.age = 35; for (const p of s.people) try { enrichPerson(p); } catch (e) {}
      __open(); let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
      try { for (let i = 0; i < 6; i++) { bgMonth2772(); traits2772().bg.t = null; sceneMonth2772(); prefsMonth2772(); candidates2771(); } } finally { Math.random = R; }
      out.rnd = n; s.pending = [];
      return out;
    });
    check(a.set === 'Характер · влияет', '«Помощь» → «Настройки»: «Характер · влияет» по умолчанию', a);
    check(a.off === 1 && a.offScene === false && a.on === .5, '«Только подписи»: числа и сцены черт выключены', a);
    // «Только подписи» выключает и эффекты предпочтений (фильтр жилья по вкусу)
    const a2 = await ev(pg, () => {
      const out = {}; s.age = 30;
      traits2772().on = false; try { out.off = defaults27525('rent', residenceCity())?.pref2772 ?? null; } catch (e) { out.off = 'err ' + e.message; }
      traits2772().on = true; try { const v = defaults27525('rent', residenceCity()); out.on = v ? ('pref2772' in v) : null; } catch (e) { out.on = 'err ' + e.message; }
      return out;
    });
    check(a2.off === null && a2.on !== 'err', '«Только подписи»: окно жилья без фильтров по вкусу', a2);
    // Продолжение жизни: мягкий вход от месяца продолжения, предпочтения и ценности — выбранного человека
    const cont = await ev(pg, () => {
      s.age = 60; for (let i = 0; i < 30; i++) { s.clock.ticks++; }
      const kid = __person('Сын', 70, 30, 'm'); kid.bio27 = { parents: ['player'] }; delete kid.prefs2772; delete kid.habitBent2772;
      __set(kid, ['trait-40', 'trait-11']);
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {} save(); flushSave264();
      const want = JSON.parse(JSON.stringify(prefs2772(kid))), vals = values2772(kid).slice();
      const ok = continueAs274(kid.id);
      const st = s.traits2772;
      return { ok, since: st?.since, ticks: s.clock.ticks, out: st?.out, prefs: s.prefs2772, want, vals, sv: s.values2772, level: typeof life282 === 'function' ? life282()?.level : null, ids: s.character43?.ids };
    });
    const sameP = c => JSON.stringify({ ...c.prefs, kidsSince: undefined }) === JSON.stringify({ ...c.want, kidsSince: undefined });
    check(cont.ok && cont.since === cont.ticks && cont.out === cont.ticks, 'продолжение: сцены черт — не раньше полугода от месяца продолжения', cont);
    check(cont.ok && sameP(cont) && JSON.stringify(cont.sv) === JSON.stringify(cont.vals), 'продолжение: предпочтения и ценности — выбранного человека', cont);
    check(cont.ok && cont.ids?.includes('trait-40') && (cont.level === 'modest' || cont.level === null), 'продолжение: аскетичный — «Скромно» по его чертам', cont);
    check(a.rnd === 0, 'черты и предпочтения не тратят случайные числа игры', a.rnd);
    // Старое сохранение: без полей 277.2
    await pg.evaluate(() => {
      s.age = 30; for (let i = 0; i < 2; i++) __month();
      delete s.traits2772; delete s.prefs2772; delete s.values2772; delete s.habitBent2772;
      for (const p of s.people) { delete p.traitsOpen2772; delete p.prefs2772; delete p.values2772; }
      save(); if (typeof flushSave264 === 'function') flushSave264();
    });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await helpers(pg);
    const b = await ev(pg, () => {
      const out = {};
      /* 275.67: «уже показанные» — люди, которые были при открытии; новый знакомый за эти 4 месяца открывает черты со временем */
      const was = new Set(s.people.map(p => p.id)), old = () => s.people.filter(p => was.has(p.id));
      for (let i = 0; i < 4; i++) __month();
      out.st = !!s.traits2772; out.on = s.traits2772?.on; out.open = old().every(p => p.traitsOpen2772 === 1);
      out.labels = old().every(p => characterLabels43(p).length === (p.character43?.ids || []).length);
      out.since = s.traits2772 ? s.clock.ticks - s.traits2772.since : null;
      return out;
    });
    check(b.st && b.on === true && b.open && b.labels, 'старое сохранение: характер влияет, у всех уже показанных черты открыты', b);
    check(b.since != null && b.since < 6, 'старое сохранение: сцены начнутся не раньше полугода после первой загрузки', b);
    check(!errors.length, 'старое сохранение: ошибок нет', errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без traits2772*.js и prefs2772.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
