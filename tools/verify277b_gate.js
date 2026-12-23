// Проверки сборки 277b «Шлюз и темп» (gate277b.js, таблицы director277-data.js). Без сервера:
//   node tools/verify277b_gate.js        BASE=1 — без gate277b.js (видно, что проверки ловят старое поведение)
// 1. Окна очереди: обязательное — всегда сразу; ответ без места ждёт и приходит не позже чем через 2 месяца; важное
//    без места откладывается целиком (те же поля) и возвращается, когда место есть; не дождалось 3 месяца — тихо
//    пропадает (ни окна, ни записи); умер человек (q.id) или нет питомца (petId) — не возвращается; повтор не копится;
//    отложенных не больше 20; уход сотрудника (последствие уже наступило) — сразу и затишье после него; окно,
//    положенное делом из расписания, не трогается.
// 2. Бюджет: «обычно» — не больше 10 важных за 12 месяцев и не больше 2 в месяц, «спокойно» — 6 и 1, «насыщенно» —
//    12 и 3; после тихих месяцев — пачка.
// 3. Обычное окно: животное на улице и соболезнование в «обычно» — пунктом «Ожидают ответа» со сроком (время идёт,
//    пункт открывает то же окно, не ответили — тихо истекает), в «насыщенно» — окном; «Тяжёлый месяц» — раз в полгода.
// 4. «Ожидают ответа»: приглашений не больше 2 в месяц («спокойно» — 1 и только от близких), одно и то же — раз в
//    полгода; спрятанное не видно и истекает само; пункт с последствием по сроку не прячется.
// 5. Время: каталог в «обычно» не останавливает идущее время, в «насыщенно» — останавливает; инициатива близкого
//    (важное) — останавливает.
// 6. Таблица частоты: темп, тихий год до ×1,5, тяжёлое ×1 при любом темпе, «пониже» ×0,6, без места — 0.
// 7. Удары судьбы: сокращение, кражи ×0,6; расставание по инициативе партнёра — реже; болезни не трогаются.
// 8. Настройки: «Помощь» → «Настройки»: темп, удары, «До следующего важного»; «Частота новых событий» ушла из
//    «Ожидают ответа»; старое сохранение «Реже» → «спокойно».
// 9. «До следующего важного»: месяцы идут сами до первого важного окна.
// 10. Режиссёр не тратит случайные числа игры.
// 11. Обновление страницы с отложенными событиями: отложенные на месте, приходят после.
// 12. Старое сохранение с очередью всех видов: открывается, очередь как была (шлюз её не трогает), отвечается.
// 14. Правки по проверке: «Нет права работать» — обязательное; окна без id различаются по содержанию (оффер, подросток);
//     прощание и поводы родни в «Ожидают ответа» не прячутся.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
// BASE=1: функций шлюза нет — раздел падает целиком, его проверки считаются проваленными.
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="gate277b\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 2770, ctx = null } = {}) {
  ctx ??= await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    /* 277.1: зерно жизни (visualSeed33) берётся из Date.now — без счётчика жизнь каждый прогон своя, и разделы флакали */
    let d = 1764000000000; Date.now = () => d++; }, seed);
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
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'es', age = '18') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await det.beforeBirth(pg);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 1;
    // Часы в реальном времени (clock.js: pulse раз в 250 мс) выключены: месяцы идут только по проверке. Иначе там, где
    // проверка оставляет время идущим, между шагами сами проходят месяцы и жизнь расходится от прогона к прогону.
    pulse = function () {};
    window.__G =() => typeof gate277 === 'function' ? gate277() : { held: [], st: {}, last: {}, hide: {}, imp: [] };
    // Внутри месяца — свои события: __inj — функции, которые месяц вызовет (как источник события).
    window.__inj = [];
    if (!window.__injOn) { window.__injOn = 1; const b = autonomousMonth; autonomousMonth = function (...a) { const r = b.apply(this, a); for (const f of window.__inj.splice(0)) f(); return r; }; }
    // Месяц: очередь окон до месяца пуста (её разбирает проверка), окно закрыто; год, отложенный очередью, — сами.
    // __month(inj, true) — окна самой жизни этого месяца (их autonomousMonth кладёт раньше наших) убираются до шлюза:
    // проверке бюджета нужны только свои окна.
    window.__month = (inj = [], only = false) => { if ($('#modal').open) closeModal(); window.__inj = (only ? [() => { s.pending.length = 0; }] : []).concat(inj); const before = s.pending.slice(); s.pending = []; advanceMonth(); const got = s.pending.slice(); if (s.clock.yearDue) { s.pending = []; rollYear(); } s.pending = before.concat([]); return got; };
    window.__still = () => { s.clock.running = false; s.clock.resumeAfterChoice = false; };
    window.__friend = (bond = 70, role = 'Друг') => { const p = person(role, s.age, undefined, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.inner.trust = 60; p.inner.strain = 5; return p; };
    window.__room = (w = 2) => { const g = __G(); g.w = w; g.calm = -1; g.imp = []; g.mi = 0; };
    window.__quietMonth = () => { s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); if (s.clock.yearDue) { s.pending = []; rollYear(); } s.pending = []; if ($('#modal').open) closeModal(); };
  });
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 1–10: одна жизнь ----------
  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    await pg.evaluate(() => { s.age = 30; for (let i = 0; i < 2; i++) __quietMonth(); });

    // 1. Окна очереди
    const w = await ev(pg, () => {
      const out = {}, p = __friend(60, 'Друг'), kid = __friend(10, 'Ребенок'); kid.age = 18;
      // Обязательное при пустом стакане и в затишье — сразу.
      __room(0); __G().calm = s.clock.ticks + 5;
      out.must = __month([() => s.pending.push({ type: 'child', id: kid.id })]).map(q => q.type);
      // Ответ без места: откладывается и приходит не позже чем через 2 месяца, даже без места.
      __room(0); const offer = { type: 'offer', job: { title: 'Тест', salary: 1000, tenure: 0 }, mark277: 'a' };
      out.ans0 = __month([() => s.pending.push(offer)], true).length; /* 303: окна самой жизни (герой 30 лет у родителей) — вне счёта */ out.ansHeld = __G().held.some(h => h.q === offer || h.q?.mark277 === 'a');
      __G().w = 0; const g1 = __month([], true); out.ans1 = g1.length; __G().w = 0; const got = __month();
      /* 275.67: доставлен — пришёл в очередь в любом из двух месяцев (окна самой жизни второго месяца — не помеха) и больше не лежит в отложенных */
      const dl = [...g1, ...got, ...s.pending].find(q => q.mark277 === 'a'); out.ans2 = !!dl && !__G().held.some(h => h.q?.mark277 === 'a'); out.ansSame = dl?.job?.title === 'Тест';
      // Важное без места: целиком в отложенные (те же поля), возвращается, когда место есть.
      __room(0); const rom = { type: 'zzImportant277', id: p.id, extra: { a: 1 } };
      out.imp0 = __month([() => s.pending.push(rom)], true).length;
      const h = __G().held.find(h => h.q.type === 'zzImportant277'); out.impSame = !!h && JSON.stringify(h.q) === JSON.stringify(rom);
      __room(2); const back = __month(); out.impBack = back.some(q => q.type === 'zzImportant277' && q.extra?.a === 1);
      // Не дождалось 3 месяца — тихо пропадает: ни окна, ни записи.
      __room(0); const gone0 = __G().st?.gone || 0;
      __month([() => s.pending.push({ type: 'zzGone277', id: p.id, n: 2 })]);
      // Запись о пропавшем шлюз не пишет: следим за log() в ходе этих месяцев.
      const L = log, S = step277; let inStep = 0, mine = 0;
      log = function (...r) { if (inStep) mine++; return L.apply(this, r); }; step277 = function (...r) { inStep++; try { return S.apply(this, r); } finally { inStep--; } };
      const seen = []; for (let i = 0; i < 4; i++) { __G().w = 0; seen.push(...__month()); }
      log = L; step277 = S;
      out.goneNoWin = !seen.some(q => q.n === 2); out.goneNoHeld = !__G().held.some(h => h.q.n === 2); out.goneLog = mine; out.gone = (__G().st?.gone || 0) - gone0;
      // Умер человек — не возвращается; нет питомца (petId) — тоже.
      __room(0); const d = __friend(40, 'Знакомый');
      __month([() => s.pending.push({ type: 'zzDead277', id: d.id, n: 3 }, { type: 'zzPet277', petId: 'nopet-1', n: 4 })]);
      d.alive = false; __room(2); const back2 = __month();
      out.deadBack = back2.some(q => q.n === 3); out.petBack = back2.some(q => q.n === 4); out.lost = __G().st?.lost;
      // Повтор того же события не копится; отложенных не больше 20.
      __room(0); __month([() => s.pending.push({ type: 'zzDup277', id: p.id, n: 5 })]); __G().w = 0;
      __month([() => s.pending.push({ type: 'zzDup277', id: p.id, n: 6 })]);
      out.dup = __G().held.filter(h => h.q.type === 'zzDup277' && h.q.id === p.id).length;
      __G().held = []; __room(0);
      const many = []; for (let i = 0; i < 25; i++) { const x = __friend(30, 'Знакомый'); many.push({ type: 'zzMany277', id: x.id, i }); }
      __month([() => s.pending.push(...many)]); out.cap = __G().held.length;
      __G().held = [];
      // Уход сотрудника (последствие уже наступило) — сразу даже без места; потом затишье: важное ждёт, ответ — нет.
      // Окно уходит в resolvePending внутри месяца (дела 'b-none' нет — окно закрывается само): смотрим след шлюза.
      __room(0); window.__gate277 = []; __month([() => s.pending.push({ type: 'staffLeave266', businessId: 'b-none', personId: p.id })]);
      out.heavy = window.__gate277.filter(x => x[2] === 'win' && x[3] === 'staffLeave266').map(x => x[5]); window.__gate277 = null;
      out.calm = (__G().calm ?? -1) - s.clock.ticks;
      // Место — три (как в «насыщенно»), чтобы ответы самой жизни в этот месяц не заняли всё.
      catalogState245().frequency = 'frequent'; __G().w = 3; __G().mi = 0; window.__gate277 = [];
      const c1 = __month([() => s.pending.push({ type: 'zzCalm277', id: p.id, n: 7 }, { type: 'offer', job: { title: 'В затишье', salary: 1, tenure: 0 } })]);
      // Оффер после окна уходит в «Ожидают ответа» (trajectory16) — смотрим след шлюза.
      out.calmTr = (window.__gate277 || []).filter(x => x[2] === 'win').map(x => x[3] + ':' + x[5]).join(' '); window.__gate277 = null;
      out.calmImp = c1.some(q => q.n === 7) || /zzCalm277:deliver/.test(out.calmTr); out.calmAns = /offer:deliver/.test(out.calmTr); catalogState245().frequency = 'normal';
      __G().held = []; __room(2);
      // Окно, положенное делом из расписания (итог вашего плана), шлюз не трогает.
      __room(0);
      // Задача, которая при разборе кладёт окно (как дело из расписания) — через настоящий finishTask.
      let pushed = 0; const ownT = { id: 'task-277b', kind: 'zz277', progress: 1, duration: 1, hours: 0 };
      Object.defineProperty(ownT, 'state', { get() { if (!pushed) { pushed = 1; s.pending.push({ type: 'zzOwn277', id: p.id, own: 1 }); } return 'completed'; } });
      out.own = __month([() => finishTask(ownT)]).some(q => q.own === 1);
      __G().held = []; __room(2);
      // Повтор того же окна (вид и человек) раньше полугода.
      const q2 = __friend(55, 'Друг'); const cnt = got => got.filter(q => q.type === 'zzRep277').length;
      out.rep = { first: cnt(__month([() => s.pending.push({ type: 'zzRep277', id: p.id })], true)) };
      __room(2); out.rep.again = cnt(__month([() => s.pending.push({ type: 'zzRep277', id: p.id })], true));
      out.rep.held = __G().held.filter(h => h.q.type === 'zzRep277').length;
      __room(2); out.rep.other = cnt(__month([() => s.pending.push({ type: 'zzRep277', id: q2.id })], true));
      __G().held = []; __room(2);
      return out;
    });
    check(w.must.filter(x => x === 'child').length === 1 /* 275.75: в тот же месяц может прийти и окно самой жизни (303) */, 'окна: обязательное (18 лет ребёнку) — сразу, даже без места и в затишье', w);
    check(w.ans0 === 0 && w.ansHeld && w.ans2 && w.ansSame, 'окна: ответ без места ждёт и приходит через 2 месяца даже без места, поля те же', w);
    check(w.imp0 === 0 && w.impSame && w.impBack, 'окна: важное без места — в отложенные целиком (те же поля) и возвращается, когда место есть', w);
    check(w.goneNoWin && w.goneNoHeld && w.goneLog === 0 && w.gone === 1, 'окна: важное, не нашедшее места 3 месяца, тихо пропадает (ни окна, ни записи)', w);
    check(!w.deadBack && !w.petBack && w.lost >= 2, 'окна: умер человек (q.id) или нет питомца (petId) — отложенное не возвращается', w);
    check(w.dup === 1 && w.cap === 20, 'окна: повтор того же события не копится; отложенных не больше 20', w);
    check(JSON.stringify(w.heavy) === '["deliver"]' && w.calm >= 2 && w.calm <= 4 && !w.calmImp && w.calmAns, 'окна: уход сотрудника — сразу, потом затишье 2–3 месяца: важное ждёт, ответ приходит', w);
    check(w.own, 'окна: окно из дела в расписании (итог вашего плана) — не откладывается', w);
    check(w.rep && w.rep.first === 1 && w.rep.again === 0 && w.rep.other === 1 && w.rep.held === 0, 'окна: то же окно с тем же человеком раньше полугода не приходит и не ждёт; с другим человеком — приходит', w.rep);

    // 2. Бюджет по темпу: 24 месяца с важным событием каждый месяц
    const b = await ev(pg, () => {
      const out = {}, p = __friend(60, 'Друг');
      for (const [mode, n] of [['normal', 3], ['rare', 1], ['frequent', 4]]) {
        catalogState245().frequency = mode; __G().held = []; __room(0); __G().w = 0;
        const per = [];
        // Важные самой жизни (инициативы, происшествия) тоже берут место: считаем всё, что ушло из бюджета, — g.imp.
        let adv = 0; for (let m = 0; m < 24; m++) { __G().calm = -1; const tk = s.clock.ticks; const got = __month([() => { for (let i = 0; i < n; i++) s.pending.push({ type: 'zzBudget277_' + m + '_' + i, id: p.id }); }]); per.push(got.filter(q => /^zzBudget/.test(q.type)).length); if (s.clock.ticks !== tk) adv++; }
        const y2 = __G().imp.filter(x => s.clock.ticks - x < 12).length;
        out[mode] = { year: y2, maxMonth: Math.max(...per), per: per.join(''), adv, dead: !!s.dead, held: __G().held.map(h => h.q.type).slice(0, 5), modal: $('#modal').open && $('#modal h2')?.textContent, ill: s.illness?.name };
      }
      // Пачка: после 4 тихих месяцев в «обычно» — два важных в один месяц.
      catalogState245().frequency = 'normal'; __G().held = []; __room(0); __G().w = 0;
      const q0 = __G().st.imp; for (let m = 0; m < 4; m++) { __G().calm = -1; __month([], true); } out.quietSpent = __G().st.imp - q0; /* пункты самой жизни, которые сами останавливают время */
      // Важные самой жизни в этот месяц тоже из стакана: пачка — сколько всего ушло из бюджета в этом месяце.
      __G().calm = -1; const n0 = __G().st.imp;
      const got = __month([() => s.pending.push({ type: 'zzBurst1', id: p.id }, { type: 'zzBurst2', id: p.id }, { type: 'zzBurst3', id: p.id })], true);
      out.burst = __G().st.imp - n0; out.burstZz = got.length;
      __G().held = [];
      return out;
    });
    // Нижняя граница — на единицу ниже темпа: пункт самой жизни, который сам останавливает время (инициатива,
    // происшествие), берёт место и из пустого стакана (в долг), и следующее место приходит на месяц-два позже.
    check(b.normal && b.normal.year <= 10 && b.normal.year >= 5 && b.normal.maxMonth <= 2, '«обычно»: важных за 12 месяцев не больше 10 (от 5), в месяц не больше 2', b.normal);
    check(b.rare && b.rare.year <= 6 && b.rare.year >= 3 && b.rare.maxMonth <= 1, '«спокойно»: важных за 12 месяцев не больше 6 (от 3), в месяц не больше 1', b.rare);
    check(b.frequent && b.frequent.year <= 12 && b.frequent.year >= 8 && b.frequent.maxMonth <= 3, '«насыщенно»: важных за 12 месяцев не больше 12 (от 8), в месяц не больше 3', b.frequent);
    // Пункт, который сам останавливает время (инициатива, происшествие), бюджет только считает — burst может быть больше.
    check((b.burstZz === 2 || b.quietSpent > 0 && b.burstZz >= 1) && b.burstZz <= 2 && b.burst >= b.burstZz, 'пачка: после тихих месяцев — два важных в одном месяце', b);

    // 3. Обычное окно и «Тяжёлый месяц». Решение владелицы 01.12: в «обычно» и «спокойно» животное на улице и
    // соболезнование — пунктом «Ожидают ответа» (время не останавливают), «Тяжёлый месяц» — окном раз в полгода.
    const o = await ev(pg, () => {
      const out = {}, p = __friend(60, 'Друг');
      if (typeof parkTerm277 === 'undefined') return out;
      const labels = () => [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim());
      const parked = () => decisionItems24().filter(i => i.ref.kind === 'gate277');
      catalogState245().frequency = 'normal'; __room(2); __G().last = {}; __G().park = [];
      /* 277.2 (по слиянию): окно, оставшееся открытым от месяцев раздела 2 (в части жизней — «Украли кошелёк»,
         происшествие incidentMonth56), закрывается до того, как время пущено: иначе __month закрывает его сам, settleChoice
         ставит running = resumeAfterChoice (false), и проверка видела остановку, которой шлюз не делал. Какая жизнь
         выпадет, зависит от зерна visualSeed33 (Date.now — счётчик, который до «Родиться» дёргает и pulse раз в 250 мс,
         то есть от времени загрузки страницы); с 277.2 черты двигают шанс происшествий. */
      s.pending = []; if ($('#modal').open) closeModal();
      // Время идёт: окна в этот месяц нет (окна самой жизни убраны), а пункты появились.
      s.clock.running = true; s.clock.resumeAfterChoice = false;
      /* 277.1: происшествие или инициатива самой жизни в этот месяц тоже останавливает время (и с другим ходом случайных
         чисел после мыслей проверка падала) — здесь проверяются только пункты шлюза: эти источники на месяц выключены */
      const CI = createIncident56, OI = typeof offerInitiative68 === 'function' ? offerInitiative68 : null;
      createIncident56 = () => null; if (OI) offerInitiative68 = () => null;
      let g2; try { g2 = __month([() => s.pending.push({ type: 'street79', findId: 'f1', kind: 'cat', city: 'Тест', country: s.country, owner: false }, { type: 'petCondolence260', personId: p.id, petName: 'Рыжик' })], true); }
      finally { createIncident56 = CI; if (OI) offerInitiative68 = OI; }
      out.running = s.clock.running && !$('#modal').open; __still();
      out.win = g2.filter(q => ['street79', 'petCondolence260'].includes(q.type)).map(q => q.type);
      out.items = parked().map(i => i.title.split(' · ')[0] + '|' + (i.expires - s.clock.ticks));
      // Пункт открывает то же окно, что пришло бы само (подписи те же).
      const it = parked().find(i => i.q.q.type === 'street79');
      openDecision24('gate277', it.ref.id); out.openTitle = $('#modal').open && $('#modal h2')?.textContent; out.openLabels = labels(); out.openSame = s.pending[0]?.findId === 'f1';
      closeModal(); s.pending = [];
      s.pending.push({ type: 'street79', findId: 'f9', kind: 'cat', city: 'Тест', country: s.country, owner: false }); resolvePending(); out.directLabels = labels(); closeModal(); s.pending = [];
      // Не ответили — тихо истекает: животное через месяц, соболезнование через два; записи нет.
      const L = log; let logged = 0; log = function (...r) { if (/Рыжик/.test(r.join(' ')) || ['Поиск хозяев', 'У близких'].includes(r[0])) logged++; return L.apply(this, r); };
      __month([], true); out.after1 = parked().map(i => i.title.split(' · ')[0]);
      __month([], true); out.after2 = parked().map(i => i.title.split(' · ')[0]);
      __month([], true); out.after3 = parked().length; log = L; out.logged = logged; out.parkLeft = __G().park.length;
      // В месяц важного пункт тоже появляется (окна нет), в «насыщенно» — окном, как раньше.
      __room(2); __G().last = {};
      out.withImp = __month([() => s.pending.push({ type: 'zzImportant277', id: p.id, n: 9 }, { type: 'street79', findId: 'f2', kind: 'cat' })], true).map(q => q.type);
      out.withImpItem = parked().length; __G().park = [];
      catalogState245().frequency = 'frequent'; __room(2); __G().last = {};
      out.rich = __month([() => s.pending.push({ type: 'zzImportant277', id: p.id, n: 10 }, { type: 'street79', findId: 'f3', kind: 'cat' })], true).map(q => q.type);
      out.richItem = parked().length;
      catalogState245().frequency = 'normal'; __G().last = {}; __G().held = []; __G().park = [];
      let hab = 0; for (let m = 0; m < 24; m++) { __room(2); hab += __month([() => s.pending.push({ type: 'habit78', kind: 'smoke', context: 'stress' })]).filter(q => q.type === 'habit78').length; }
      out.habit = hab;
      return out;
    });
    check(o.running && o.win && o.win.length === 0 && JSON.stringify(o.items) === '["На улице замечено животное|1","Сообщение|2"]', '«обычно»: животное на улице и соболезнование — пунктом «Ожидают ответа» (1 и 2 мес.), время идёт', o);
    check(o.openTitle === 'На улице замечено животное' && o.openSame && o.openLabels?.length && JSON.stringify(o.openLabels) === JSON.stringify(o.directLabels), 'пункт открывает то же окно с теми же вариантами', o);
    check(JSON.stringify(o.after1) === '["Сообщение"]' && JSON.stringify(o.after2) === '["Сообщение"]' && o.after3 === 0 && o.logged === 0 && o.parkLeft === 0, 'не ответили — тихо истекает (животное — через месяц, соболезнование — через два), без записи', { after1: o.after1, after2: o.after2, after3: o.after3, logged: o.logged, parkLeft: o.parkLeft });
    check(o.withImp?.includes('zzImportant277') && !o.withImp.includes('street79') && o.withImpItem === 1 && o.rich?.includes('zzImportant277') && o.rich.includes('street79') && o.richItem === 0, 'в месяц важного — пунктом; в «насыщенно» — окном, как раньше', o);
    check(o.habit >= 3 && o.habit <= 4, '«Тяжёлый месяц» — не чаще раза в полгода (24 месяца — не больше 4)', o);

    // 4. «Ожидают ответа»: приглашения
    const n = await ev(pg, () => {
      const out = {}, t = s.clock.ticks, close = __friend(80, 'Друг'), far = __friend(15, 'Знакомый'), far2 = __friend(15, 'Знакомый'), far3 = __friend(15, 'Знакомый');
      far2.social17 = { circles: [], last: s.clock.ticks, ...(far2.social17 || {}), meetings: 3 };
      if (typeof gate277Base === 'undefined') return out;
      // Только свои пункты (приглашения самой жизни в эти месяцы заняли бы места): шлюз видит список целиком.
      const fake = [], orig = gate277Base.decisionItems24;
      gate277Base.decisionItems24 = function () { return fake.filter(i => i.q.expires >= s.clock.ticks); };
      __G().last = {};
      const inv = (id, host, title, kind = 'social49') => ({ ref: { kind, id }, q: { id, host: host.id, status: 'offered', expires: s.clock.ticks + 2 }, title, note: '' });
      catalogState245().frequency = 'normal'; __G().inv = 0;
      __month([() => fake.push(inv('i1', close, 'Прогулка · ' + close.name), inv('i2', far, 'Кофе · ' + far.name), inv('i3', far2, 'Компания · ' + far2.name))]);
      const vis = () => decisionItems24().map(i => i.ref.id);
      out.normal = ['i1', 'i2', 'i3'].filter(x => vis().includes(x));
      // То же приглашение (тот же заголовок) через 2 месяца — прячется.
      __month(); __month([() => fake.push(inv('i4', close, 'Прогулка · ' + close.name))]);
      out.sameTitle = vis().includes('i4');
      // «Спокойно»: только от близких и одно в месяц.
      catalogState245().frequency = 'rare';
      __month([() => fake.push(inv('i5', far3, 'Ярмарка · ' + far3.name), inv('i6', close, 'Концерт · ' + close.name))]);
      out.rare = ['i5', 'i6'].filter(x => vis().includes(x));
      // Спрятанное истекает само: через 3 месяца пункта нет и в списке модуля (у фейка — по сроку).
      __month(); __month(); __month();
      // Пункт с последствием по сроку (аренда, помощь пожилым) не прячется никогда.
      catalogState245().frequency = 'rare';
      __month([() => fake.push(inv('r1', far, 'Аренда', 'rent'), inv('e1', far, 'Помощь пожилым', 'elder58'), inv('r2', far2, 'Счёт', 'estate58'))]);
      out.must = ['r1', 'e1', 'r2'].filter(x => vis().includes(x));
      // Настоящее приглашение social49 от дальнего знакомого в «спокойно» — прячется, но лежит в модуле.
      gate277Base.decisionItems24 = orig; __G().last = {};
      const x = social49(); x.lastOffer = -100; x.invitations = [];
      __month([() => { x.lastOffer = -100; x.hosts = {}; x.invitations = x.invitations.filter(q => !['offered', 'active'].includes(q.status)); out.inv = !!socialInvite49(far2); }]);
      const q = x.invitations.at(-1);
      out.real = q ? [q.status, q.host === far2.id, vis().includes(q.id), !!__G().hide['social49:' + q.id]] : null;
      out.realHidden = !!q && q.status === 'offered' && !vis().includes(q.id) && !!__G().hide['social49:' + q.id];
      catalogState245().frequency = 'normal';
      return out;
    });
    check(JSON.stringify(n.normal) === '["i1","i2"]', '«Ожидают ответа»: в «обычно» новых приглашений не больше 2 в месяц, третье спрятано', n);
    check(n.sameTitle === false, '«Ожидают ответа»: то же приглашение раньше чем через полгода — спрятано', n);
    check(JSON.stringify(n.rare) === '["i6"]', '«спокойно»: приглашения только от близких', n);
    check(JSON.stringify(n.must) === '["r1","e1","r2"]', 'пункты с последствием по сроку (аренда, помощь пожилым, наследство) не прячутся никогда', n);
    check(n.realHidden, 'настоящее приглашение (social49) спрятано, но ждёт своего срока в модуле — не «×»', n);

    // 5. Время: каталог (обычное) не останавливает, инициатива близкого (важное) — останавливает
    const tm = await ev(pg, () => {
      const out = {}, f = __friend(70, 'Друг');
      const cat = () => { const st = catalogState245(); st.events.forEach(q => { if (q.status === 'offered') q.status = 'expired'; }); st.cooldowns = {}; return catalogOffer245('E0091', { person: f.id }); };
      const run = (inj, mode) => { s.pending = []; if ($('#modal').open) closeModal(); catalogState245().frequency = mode; __room(2); __G().last = {}; window.__inj = [inj]; s.clock.running = true; s.clock.resumeAfterChoice = false; advanceMonth(); const r = s.clock.running; s.pending = []; if ($('#modal').open) closeModal(); return r; };
      // Время смотрим сразу после события внутри месяца: в тот же месяц время может остановить и сама жизнь.
      run(() => { s.clock.running = true; out.q1 = !!cat(); out.normal = s.clock.running; }, 'normal');
      run(() => { s.clock.running = true; out.q2 = !!cat(); out.rich = s.clock.running; }, 'frequent');
      catalogState245().frequency = 'normal'; __room(2);
      const z = initiatives68(); z.offers = []; z.cooldowns = {}; z.lastOffer = -100;
      /* 275.75: партнёр, с которым брак возможен (ориентация, возраст, закон, 316) — иначе инициатива не приходит вовсе */
      for (const x of s.people) if (x.alive && (x.married || x.role === 'Партнер')) { x.married = false; if (x.role === 'Партнер') x.alive = false; } /* 275.75: прежний брак героя (по ходу жизни) закрывает инициативу брака (316) */
      let P = null; const pick = () => { for (let i = 0; i < 20; i++) { P = __friend(80, 'Партнер'); P.inner.trust = 80; P.inner.strain = 5; if (typeof initiativeWhy68 !== 'function' || !initiativeWhy68(P, 'marry')) break; P.alive = false; } }; /* 275.75: согласие 316 — бросок на месяц: партнёра выбираем в том же месяце, где инициатива */
      // Своя инициатива жизни в этот же месяц (одна за раз) или её место в бюджете — снимаем перед своей.
      run(() => { z.offers = []; z.cooldowns = {}; z.lastOffer = -100; __room(2); pick(); s.clock.running = true; out.q3 = !!offerInitiative68(P, 'marry'); out.init = s.clock.running; }, 'normal');
      z.offers = []; P.alive = false;
      __still(); return out;
    });
    check(tm.q1 && tm.normal === true, 'время: предложение каталога в «обычно» не останавливает идущее время', tm);
    check(tm.q2 && tm.rich === false, 'время: в «насыщенно» обычное останавливает время, как раньше', tm);
    check(tm.q3 && tm.init === false, 'время: инициатива близкого (важное) останавливает время', tm);

    // 6–7. Таблица частоты и удары судьбы
    const fq = await ev(pg, () => {
      if (typeof freq277 !== 'function') return {};
      const out = {}, heavyE = businessEvents254.find(e => e.kind === 'inspection'), mildE = businessEvents254.find(e => e.kind === 'loyalty');
      const g = __G();
      for (const m of ['rare', 'normal', 'frequent']) { catalogState245().frequency = m; g.since = s.clock.ticks - 24; g.imp = Array.from({ length: 12 }, (_, i) => s.clock.ticks - i); __room(2); g.imp = Array.from({ length: 9 }, (_, i) => s.clock.ticks - i); out[m] = [freq277('catalog245'), freq277('business254', heavyE)]; }
      catalogState245().frequency = 'normal'; g.imp = []; g.since = s.clock.ticks - 24; out.quiet = freq277('catalog245');
      g.imp = [s.clock.ticks]; g.w = 0; out.noRoom = freq277('business254', mildE); out.noRoomHeavy = freq277('business254', heavyE);
      g.fate = 'low'; out.lowHeavy = freq277('business254', heavyE);
      const co = typeof company18 === 'function' ? { finance: 50, size: 'small' } : null;
      g.fate = 'normal'; const l1 = layoffRisk231(co), t1 = theftFactor112(); g.fate = 'low'; const l2 = layoffRisk231(co), t2 = theftFactor112();
      out.layoff = +(l2 / l1).toFixed(2); out.theft = +(t2 / t1).toFixed(2);
      // Расставание по инициативе партнёра: из 200 месяцев «пониже» пропускает примерно 40%.
      const P = __friend(70, 'Партнер'); let a = 0, b = 0; const z = initiatives68(), t0 = s.clock.ticks;
      for (const fate of ['normal', 'low']) {
        g.fate = fate;
        for (let i = 0; i < 200; i++) { s.clock.ticks = t0 + 1000 + i; g.since = s.clock.ticks; z.offers = []; z.cooldowns = {}; const q = offerInitiative68(P, 'breakup'); if (q) fate === 'low' ? b++ : a++; }
      }
      s.clock.ticks = t0; z.offers = []; P.alive = false; g.fate = 'normal';
      out.breakup = [a, b];
      // Болезни не трогаются: «пониже» не меняет здоровье и смертность (функции те же).
      out.illness = typeof mortality258 === 'function' && !/fate277/.test(String(mortality258));
      g.imp = []; __room(2);
      return out;
    });
    check(fq.rare?.[0] === .55 && fq.normal?.[0] === 1 && fq.frequent?.[0] === 1.65, 'частота: каталог по темпу ×0,55 / ×1 / ×1,65', fq);
    check(fq.rare?.[1] === 1 && fq.normal?.[1] === 1 && fq.frequent?.[1] === 1, 'частота: тяжёлое событие дела ×1 при любом темпе', fq);
    check(fq.quiet === 1.5, 'частота: тихий год (ни одного важного за 12 месяцев) — каталог ×1,5', fq);
    check(fq.noRoom === 0 && fq.noRoomHeavy === 1 && fq.lowHeavy === .6, 'частота: без места событие дела не приходит, тяжёлое — приходит; «пониже» — ×0,6', fq);
    check(fq.layoff === .6 && fq.theft === .6, '«Удары судьбы · пониже»: сокращение и кражи ×0,6', fq);
    check(fq.breakup && fq.breakup[0] === 200 && fq.breakup[1] >= 100 && fq.breakup[1] <= 140, '«пониже»: расставание по инициативе партнёра — примерно ×0,6', fq);
    check(fq.illness, 'болезни и смертность «Удары судьбы» не трогают', fq);

    // 8. Настройки
    const st = await ev(pg, () => {
      const out = {}; if ($('#modal').open) closeModal();
      const labels = () => [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim());
      helpMenu180(); out.help = labels(); closeModal();
      if (typeof settings277 === 'function') { settings277(); out.settings = labels(); closeModal(); tempoMenu277(); out.tempo = labels(); [...document.querySelectorAll('#modal .options button')].find(b => /Спокойно/.test(b.textContent))?.click(); out.freq = catalogState245().frequency; if ($('#modal').open) closeModal(); catalogState245().frequency = 'normal'; }
      decisionsMenu24(); out.decisions = labels(); closeModal();
      return out;
    });
    check(st.help && st.help.indexOf('Настройки') === st.help.indexOf('Об игре') + 1, '«Помощь»: «Настройки» сразу после «Об игре», прежние строки на месте', st.help);
    check(st.settings && st.settings.some(x => /^Темп жизни · обычно/.test(x)) && st.settings.some(x => /^Удары судьбы · обычно/.test(x)) && st.settings.some(x => /До следующего важного/.test(x)), '«Настройки»: темп, удары судьбы, «До следующего важного»', st.settings);
    check(st.freq === 'rare', '«Темп жизни» → «Спокойно» хранится там же, где прежняя частота (Реже)', st);
    check(st.decisions && !st.decisions.some(x => /Частота новых событий/.test(x)), '«Ожидают ответа»: строки «Частота новых событий» больше нет', st.decisions);

    // 9. «До следующего важного»
    const sk = await ev(pg, async () => {
      if (typeof skipToImportant277 !== 'function') return {};
      const p = __friend(60, 'Друг'); s.pending = []; __room(2); if ($('#modal').open) closeModal();
      const t0 = s.clock.ticks, speed = s.clock.speed;
      // Перемотку останавливает и всё, что шлюз пропустил в этот месяц (ответ, обязательное, важный пункт), — это
      // свой счётчик g.evt. Здесь шлюз выключен: проверяем сам ход перемотки — месяцы идут, окно её останавливает.
      const S = step277; step277 = function () {};
      const b = autonomousMonth; autonomousMonth = function (...a) { const r = b.apply(this, a); if (s.clock.ticks === t0 + 4) s.pending.push({ type: 'zzImportant277', id: p.id, skip: 1 }); return r; };
      // 275.92: окно незнакомого вида с 275.90 снимается (fixes27590-q.js) — у тестового окна своё открытие.
      const RP = resolvePending; resolvePending = function (...a) { if (s.pending[0]?.type === 'zzImportant277' && !$('#modal').open) { show('Важное', 'Тестовое окно.', [{ label: 'Понятно', fn: () => {} }]); return; } return RP.apply(this, a); };
      skipToImportant277();
      for (let i = 0; i < 200 && skip277; i++) await new Promise(r => setTimeout(r, 30));
      autonomousMonth = b; step277 = S; resolvePending = RP;
      const out = { why1: typeof skipWhy277 !== 'undefined' ? skipWhy277 : null, months: s.clock.ticks - t0, pend: s.pending.some(q => q.skip === 1), other: s.pending.map(q => q.type), speed: s.clock.speed === speed, running: s.clock.running };
      // Счётчик важного сменился — перемотка встаёт на следующем шаге.
      s.pending = []; if ($('#modal').open) closeModal(); await new Promise(r => setTimeout(r, 120)); s.pending = []; if ($('#modal').open) closeModal(); __still();
      step277 = function () { gate277().evt++; (out.stk ??= []).push(String(new Error().stack).split('\n').slice(1, 9).map(x => x.trim().replace(/http:\/\/game\.local\//, '')).join(' < ')); };
      const t1 = s.clock.ticks; skipToImportant277(); for (let i = 0; i < 100 && skip277; i++) await new Promise(r => setTimeout(r, 30));
      step277 = S; out.m2 = s.clock.ticks - t1; out.p2 = s.pending.map(q => q.type); out.modal2 = $('#modal').open && $('#modal h2')?.textContent; out.why2 = typeof skipWhy277 !== 'undefined' ? skipWhy277 : null; out.evtStop = (out.stk || []).length === 1 && s.clock.ticks - t1 <= 1; /* шаг — месяц или год (год месяц не двигает) */
      s.pending = []; if ($('#modal').open) closeModal(); __still();
      return out;
    });
    // Раньше четвёртого месяца перемотку может остановить и сама жизнь (её окно или важное) — это тоже правильно.
    check((sk.months === 4 && sk.pend || sk.months < 4 && (sk.other?.length > 0 || ['modal', 'evt', 'pending'].includes(sk.why1))) && sk.speed && sk.running === false && sk.evtStop, '«До следующего важного»: месяцы идут сами и встают на первом важном; скорость прежняя', sk);

    // 10. Случайные числа игры шлюз не тратит
    const rn = await ev(pg, () => {
      if (typeof windows277 !== 'function') return {};
      const p = __friend(60, 'Друг'); __room(0);
      const R = Math.random; let n = 0; Math.random = function () { n++; return R(); };
      try {
        s.pending = [{ type: 'zzImportant277', id: p.id }, { type: 'offer', job: { title: 'x', salary: 1, tenure: 0 } }, { type: 'habit78', kind: 'smoke', context: 'stress' }];
        windows277(new Set()); notices277(new Set(), false); freq277('catalog245'); room277(); quiet277();
      } finally { Math.random = R; }
      const out = { n }; s.pending = []; __G().held = []; __room(2); return out;
    });
    check(rn.n === 0, 'режиссёр не тратит случайные числа игры', rn);

    // 13. Семейные события родни пишутся всегда (регрессия 277a: «Свадьба · брат» в насыщенный год иногда пропадала).
    const fam = await ev(pg, () => {
      const out = {}, y = year277(); y.n = 13; // за год уже 13 записей — лимит 12 исчерпан
      const bro = __friend(60, 'Брат'), wife = __friend(20, 'Знакомый'), sis = __friend(60, 'Сестра');
      const d = director277(), t = s.clock.ticks;
      // «6 за 10 лет» тоже не мешает: тот же заголовок уже был 6 раз.
      d.rep['Расставание'] = [t - 1, t - 2, t - 3, t - 4, t - 5, t - 6]; d.last['Расставание'] = t - 1;
      time277++;
      try {
        marrySoc270(bro, wife);
        log(sis.name + ': своя жизнь', 'Расстались: ' + sis.name + ' и Кто-то.', 'Жизнь близких');
        log('Брак завершен', 'Тест: развод оформлен.', 'Семья', true);
      } finally { time277--; }
      out.wedding = s.log.find(e => e.title === 'Свадьба · ' + bro.name)?.text || null;
      out.breakup = s.log.find(e => e.title === 'Расставание · ' + sis.name || e.title === sis.name + ': своя жизнь')?.text || null;
      out.divorce = !!s.log.find(e => e.title === 'Брак завершен' && /Тест/.test(e.text));
      time277++; try { log('Работа закончилась', 'Тест 277b: право работать не появилось.', 'Работа', false); } finally { time277--; }
      out.jobEnd = !!s.log.find(e => e.title === 'Работа закончилась' && /Тест 277b/.test(e.text));
      // Обычная запись в тот же переполненный год — по-прежнему не пишется.
      time277++; try { log('Тестовая мелочь 277b', 'Не должна попасть в год.', 'Повседневность', false); } finally { time277--; }
      out.plain = !!s.log.find(e => e.title === 'Тестовая мелочь 277b');
      d.y = null;
      return out;
    });
    check(fam.wedding && /поженились/.test(fam.wedding), 'семья: свадьба брата в году, где уже 13 записей, — записана', fam);
    check(!!fam.breakup && fam.divorce, 'семья: расставание сестры (и при 6 таких заголовках за 10 лет) и ваш развод — записаны', fam);
    check(fam.jobEnd, 'работа: «Работа закончилась» в переполненный год — записана (деньги и работа — обязательное)', fam);
    check(fam.plain === false, 'семья: обычная запись в переполненный год по-прежнему не пишется', fam);

    // 14. Правки по проверке 277b: «Нет права работать» — обязательное; окна без устойчивого id различаются по
    // содержанию; прощание и поводы родни не прячутся.
    const fx = await ev(pg, () => {
      const out = {};
      if (typeof pendingClass277 === 'undefined' || typeof gate277 !== 'function') return out;
      // Таблица: деньги, работа, документы, жильё, право работать, своё дело — не ниже ответа.
      const money = ['workRight2756', 'housingNotice42', 'bzFinal272', 'familyMove', 'child', 'offer', 'rentScene', 'bzModel272', 'bzHire272', 'businessMode263', 'cinemaReport269', 'staffLeave266', 'landlord266', 'competitor266']; /* 423: preparedGoal и move — мёртвые виды (fixes423.js), строк в pendingClass277 нет */
      out.low = money.filter(k => !['must', 'answer'].includes(pendingClass277[k]));
      // «Нет права работать» без места и в затишье — сразу.
      __G().held = []; __room(0); __G().calm = s.clock.ticks + 5;
      // Окно открывает сам fixes2756 (без работы оно закрывается сразу), поэтому смотрим решение шлюза по его следу.
      window.__gate277 = []; __month([() => s.pending.push({ type: 'workRight2756' })], true);
      out.wr = window.__gate277.filter(x => x[3] === 'workRight2756').map(x => x[4] + ' ' + x[5]); window.__gate277 = undefined;
      out.wrHeld = __G().held.some(h => h.q.type === 'workRight2756');
      // Два оффера и два события подростка с разными именами: оба ждут и оба приходят.
      __G().held = []; __room(0); __G().calm = -1;
      __month([() => s.pending.push({ type: 'offer', job: { title: 'Оффер А', salary: 1000, tenure: 0 } })], true); __G().w = 0;
      __month([() => s.pending.push({ type: 'offer', job: { title: 'Оффер Б', salary: 900, tenure: 0 } })], true);
      out.offersHeld = __G().held.filter(h => h.q.type === 'offer').map(h => h.q.job.title);
      const got = []; for (let i = 0; i < 3; i++) { __G().w = 0; got.push(...__month([], true)); }
      out.offersBack = got.filter(q => q.type === 'offer').map(q => q.job.title).sort();
      __G().held = []; __room(0);
      __month([() => s.pending.push({ type: 'teen', name: 'Анна' })], true); __G().w = 0;
      __month([() => s.pending.push({ type: 'teen', name: 'Пётр' })], true);
      out.teen = __G().held.filter(h => h.q.type === 'teen').map(h => h.q.name).sort();
      out.dupSame = (() => { const a = { type: 'offer', job: { title: 'X', salary: 1 } }; return same277(a, { type: 'offer', job: { title: 'X', salary: 1 } }) && !same277(a, { type: 'offer', job: { title: 'Y', salary: 1 } }); })();
      __G().held = []; __room(2);
      // Прощание и свадьба брата в «спокойно», сверх лимита приглашений, от дальнего знакомого и с тем же заголовком —
      // видны; обычное приглашение от дальнего знакомого — прячется.
      const fake = [], orig = gate277Base.decisionItems24;
      gate277Base.decisionItems24 = function () { return fake.filter(i => i.q.expires >= s.clock.ticks); };
      const far = __friend(10, 'Знакомый'), bro = __friend(40, 'Брат'), dead = __friend(10, 'Знакомый'); dead.alive = false;
      const occ = (id, q, title) => ({ ref: { kind: 'occasion54', id }, q: { id, status: 'offered', expires: s.clock.ticks + 2, ...q }, title, note: '' });
      catalogState245().frequency = 'rare'; __G().inv = 5; __G().last = { ['n:occasion54|Прощание']: s.clock.ticks, ['n:occasion54|Свадьба']: s.clock.ticks };
      __month([() => fake.push(occ('f1', { kind: 'funeral', host: far.id, deceased: dead.id }, 'Прощание · ' + dead.name), occ('w1', { kind: 'wedding', host: bro.id }, 'Свадьба · ' + bro.name), occ('b1', { kind: 'birthday', host: far.id }, 'День рождения · ' + far.name))], true);
      const vis = decisionItems24().map(i => i.ref.id);
      out.occ = { funeral: vis.includes('f1'), wedding: vis.includes('w1'), plain: vis.includes('b1') };
      // Прощание, спрятанное сборкой 277b до правки (отметка в сохранении), снова видно.
      __G().hide['occasion54:f1'] = s.clock.ticks; out.unhide = decisionItems24().some(i => i.ref.id === 'f1');
      gate277Base.decisionItems24 = orig; catalogState245().frequency = 'normal'; __G().last = {}; __G().inv = 0;
      return out;
    });
    check(fx.low && fx.low.length === 0, 'таблица: деньги, работа, жильё, право работать, своё дело — не ниже ответа', fx.low);
    check(JSON.stringify(fx.wr) === '["must deliver"]' && !fx.wrHeld, '«Нет права работать» — обязательное: сразу, без места и в затишье', fx);
    check(JSON.stringify(fx.offersHeld) === '["Оффер А","Оффер Б"]' && JSON.stringify(fx.offersBack) === '["Оффер А","Оффер Б"]' && fx.dupSame, 'окна без id: два разных оффера ждут оба и приходят оба', fx);
    check(JSON.stringify(fx.teen) === '["Анна","Пётр"]', 'окна без id: подростки Анна и Пётр — два окна, не повтор', fx);
    check(fx.occ && fx.occ.funeral && fx.occ.wedding && !fx.occ.plain && fx.unhide, '«Ожидают ответа»: прощание и свадьба брата не прячутся (лимит, «спокойно», заголовок); обычное — прячется', fx);

    const err = await pg.evaluate(() => window.__err277b || null);
    check(!errors.length && !err, 'одна жизнь: ошибок страницы нет', errors.concat(err || []));
    await ctx.close();
  }

  // ---------- 11. Обновление страницы с отложенными событиями ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
    const { pg, errors } = await page(browser, { ctx });
    await born(pg, 'ru', '18');
    const before = await pg.evaluate(() => {
      s.age = 25; for (let i = 0; i < 2; i++) __quietMonth();
      const p = __friend(60, 'Друг'); __room(0);
      __month([() => s.pending.push({ type: 'zzImportant277', id: p.id, keep: 1 }, { type: 'offer', job: { title: 'Сохранено', salary: 500, tenure: 0 }, keep: 2 })]);
      __G().held = __G().held.filter(h => h.q.keep); /* только свои: важное самой жизни заняло бы место после обновления */
      save(); if (typeof flushSave264 === 'function') flushSave264();
      return { held: __G().held.map(h => JSON.stringify(h.q)), saveId: s.saveId };
    });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock"); await helpers(pg);
    const after = await pg.evaluate(() => {
      const out = { held: __G().held.map(h => JSON.stringify(h.q)) };
      // Место — три (как в «насыщенно»): ответы самой жизни в этот месяц не должны занять всё.
      catalogState245().frequency = 'frequent'; __room(3); out.back = __month().filter(q => q.keep).map(q => q.keep).sort(); catalogState245().frequency = 'normal';
      out.left = __G().held.length; return out;
    });
    check(BASE ? false : before.held.length === 2 && JSON.stringify(before.held) === JSON.stringify(after.held), 'обновление страницы: отложенные события на месте, поля те же', { before, after });
    check(JSON.stringify(after.back) === '[1,2]' && after.left === 0, 'обновление страницы: отложенные приходят, когда есть место', after);
    check(!errors.length, 'обновление страницы: ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 12. Старое сохранение с очередью всех видов ----------
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
    const { pg, errors } = await page(browser, { ctx, seed: 2771 });
    await born(pg, 'de', '18');
    const q0 = await pg.evaluate(() => {
      s.age = 35; for (let i = 0; i < 2; i++) __quietMonth();
      const P = __friend(70, 'Партнер'), F = __friend(60, 'Друг'), M = __friend(50, 'Мать'), K = __friend(30, 'Ребенок'); K.age = 18;
      s.pending = [
        { type: 'offer', job: { title: 'Старый оффер', salary: 900, tenure: 0 } },
        { type: 'romance', id: F.id }, { type: 'conflict', id: P.id }, { type: 'distance', id: P.id }, { type: 'intimacy', id: P.id },
        { type: 'familyContact05', id: M.id }, { type: 'teen', name: 'Анна' }, { type: 'child', id: K.id },
        { type: 'habit78', kind: 'smoke', context: 'stress' }, { type: 'street79', findId: 'st-1', kind: 'cat', country: s.country, city: residenceCity(), owner: false },
        { type: 'petCondolence260', personId: F.id, petName: 'Мурка' }, { type: 'craving261', kind: 'smoke' }, { type: 'concern261', kind: 'smoke', personId: M.id },
        { type: 'preparedGoal', goalId: 'nope' }, { type: 'lifeStory', storyId: 'nope' }
      ];
      // Как жизнь до 277b: состояния шлюза нет, частота — «Реже».
      if (s.director277) delete s.director277.g;
      window.__valid0 = s.pending.filter(q => pendingValid05(q)).map(q => q.type);
      catalogState245().frequency = 'rare';
      save(); if (typeof flushSave264 === 'function') flushSave264();
      return window.__valid0;
    });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await pg.evaluate(() => { window.__pend0 = s.pending.slice(); });
    await helpers(pg);
    const r = await pg.evaluate(async () => {
      const out = {};
      // Очередь, с которой открылась жизнь (helpers её очистили — возвращаем).
      out.saved = window.__pend0.map(q => q.type);
      s.pending = window.__pend0;
      out.tempo = typeof tempoOf277 === 'function' ? tempoOf277().name : null;
      let n = 0;
      while (s.pending.length && n++ < 80) {
        if ($('#modal').open) closeModal();
        const len = s.pending.length; resolvePending();
        const b = [...document.querySelectorAll('#modal .options button:not([disabled])')][0];
        if (b) b.click();
        if ($('#modal').open) { const c = [...document.querySelectorAll('#modal .options button:not([disabled])')][0]; if (c) c.click(); }
        if ($('#modal').open) closeModal();
        if (s.pending.length === len && s.pending[0]) s.pending.shift();
      }
      out.left = s.pending.length; out.held = (s.director277?.g?.held || []).length; out.gateHeld = s.director277?.g?.st?.held || 0;
      __quietMonth(); __quietMonth();
      save(); if (typeof flushSave264 === 'function') flushSave264();
      out.age = s.age;
      return out;
    });
    const q0x = q0.filter(k => k !== 'conflict'); /* 395: мёртвый вид conflict снимается при открытии жизни (fixes395.js) */
    check(JSON.stringify(r.saved) === JSON.stringify(q0x), 'старое сохранение: очередь всех видов открылась как была (недействительные уходят, как раньше; мёртвые 395 сняты)', { q0, saved: r.saved });
    check(r.left === 0 && r.held === 0 && r.gateHeld === 0, 'старое сохранение: очередь отвечается, шлюз её не откладывает', r);
    check(BASE ? false : r.tempo === 'спокойно', 'старое сохранение: «Реже» → темп «спокойно»', r);
    check(!errors.length, 'старое сохранение: ошибок нет', errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без gate277b.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
