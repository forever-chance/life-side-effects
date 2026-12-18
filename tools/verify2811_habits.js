// Проверки сборки 281.1 «Зависимости, выгорание, переработка» (habits2811-data.js, habits2811.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify2811_habits.js   (BASE=1 — без файлов 281.1: проверки
// падают; INF=off — без индекса 294).
// 1. Данные: страны — все 25; записи и мысли — в director277-data.js; психолог — в предоплате 275.73; уговор 275.86.
// 2. Склонность 277.2: «устойчивый» — повтор цепляет не всегда («Не моё · …»), «склонный» — привычка со второго раза
//    («Затягивает · …»); подсказка 273.9 (habitPlan2739) = факт; «Только подписи» — как раньше; случайных чисел нет.
// 3. Партнёр курит: пассивное курение (потолок −1), напряжение «быт» 275.47, мысль «Попросить бросить», окно — числа
//    уговора 275.86 = исход, «да» — бросил (мысль уходит, пассивного курения нет).
// 4. Ставки: эпизод в тяжёлый период; привычка — строка «Ставки» в «Финансах»; прогноз (at27514, monthlyBudget) = списание;
//    пауза — строки нет; меню в «Привычках».
// 5. Выгорание: перегрузка копит счёт, с порога — запись, база настроения ниже, результаты падают; окно помощи; психолог —
//    через «Неделя не сходится», оплата сразу = кнопка; без перегрузки — проходит.
// 6. Привыкание: прибавка радует сразу, за 6 мес. радость уходит; покупка жилья — так же.
// 7. Смысл: цели и одиночество двигают базу настроения 275.45.
// 8. Переработка: 3 мес. от 50 ч — партнёру меньше тепла, напряжение «работа».
// 9. Месяц 281.1 не тратит случайных чисел; продолжение 274 снимает состояние; ошибок страницы нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

async function page(browser, { country = 'de', gender = 'm', age = '18', seed = 2811 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx, { seed });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="habits2811[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([c, g, a]) => { for (const [k, v] of [['startAge', a], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, gender, age]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); };
    window.__titles = () => s.log.map(e => e.title);
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  // ---------- 1–4: данные, склонность, партнёр, ставки ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'm' });
    const r = await pg.evaluate(() => {
      const out = {};
      out.loaded = typeof habits2811Cfg === 'object' && typeof month2811 === 'function';
      if (!out.loaded) return out;
      out.cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.filter(cc => !habits2811Country[cc]);
      out.prepaid = !!prepaid27573.psy2811 && prepaid27573.psy2811.back === true;
      out.persuade = cfg27586.persuade.imp.quit2811 === habits2811Cfg.partner.imp;
      out.thoughtOwn = ['burn2811', 'bet2811', 'smoke2811', 'over2811'].every(k => thought277.own[k] > 0);
      out.cls = { burn: recordClass277('Выгорание', 'Здоровье'), quit: recordClass277('Бросает курить · Нина', 'Привычки'), sk: recordClass277('Дым на балконе · Нина', 'Привычки'), bet: recordClass277('Ставки · привычка', 'Привычки') };
      // ---- 2. Склонность ----
      s.traits2772 = s.traits2772 || {}; s.traits2772.on = true;
      out.traitsOn = traitsOn2772();
      s.habitBent2772 = { smoke: 'resist', drink: 'prone' };
      s.cash = 1e6;
      const hs = habits78();
      hs.smoke = { strength: 0 }; hs.drink = { strength: 0 };
      // «Устойчивый»: эпизоды подряд по месяцам — подсказка = факт, хотя бы раз повтор не цепляет.
      const resist = [], rc0 = window.__rc ?? null;
      let draws = 0; const keep = Math.random; Math.random = function () { draws++; return keep.apply(this, arguments); };
      for (let i = 0; i < 8; i++) {
        s.clock.ticks += 1;
        const plan = habitPlan2739('smoke');
        const st0 = hs.smoke.strength;
        useHabit78('smoke');
        resist.push([st0, plan.next, hs.smoke.strength]);
        if (hs.smoke.strength >= 3) break;
      }
      Math.random = keep;
      out.draws = draws;
      out.resist = resist;
      out.resistPlan = resist.every(([a, p, b]) => p === b);
      out.resistStuck = resist.some(([a, p, b]) => a >= 1 && b === a);
      out.resistRec = __titles().includes('Не моё · Курение');
      // «Склонный»: два раза подряд — привычка; повтор через 5 мес. — ещё повтор.
      const p1 = habitPlan2739('drink'); useHabit78('drink'); s.clock.ticks += 3; const p2 = habitPlan2739('drink'); useHabit78('drink');
      out.prone = [p1.next, p2.next, hs.drink.strength];
      out.proneRec = __titles().includes('Затягивает · Выпивка');
      // «Склонный» на всех выравниваниях: подсказка (next и срок) = факт для повтора через 3…6 мес.
      out.align = [];
      for (const gap of [3, 4, 5, 6]) for (let sh = 0; sh < 3; sh++) {
        while (s.clock.ticks % 3 !== sh) s.clock.ticks++;
        hs.drink = { strength: 0 }; useHabit78('drink'); const u = s.clock.ticks, P1 = habitPlan2739('drink');
        for (let i = 0; i < gap; i++) { s.clock.ticks++; const h = hs.drink; if (h.strength && h.used !== s.clock.ticks && s.clock.ticks - h.used >= 4 && s.clock.ticks % 3 === 0) h.strength--; }
        const P2 = habitPlan2739('drink'); useHabit78('drink');
        out.align.push([gap, sh, P2.next, hs.drink.strength, proneUntil2811(u) - u, s.clock.ticks <= proneUntil2811(u) ? 3 : 1]);
      }
      // «Устойчивый» на «Сокращении» с силой 3: цена по прежней силе = подсказке.
      s.habitBent2772 = { smoke: 'resist', drink: 'resist' }; out.limit = [];
      for (let i = 0; i < 6; i++) { s.clock.ticks++; hs.smoke = { strength: 3, used: s.clock.ticks - 1, mode: 'limit' };
        const P = habitPlan2739('smoke'), c0 = s.cash; useHabit78('smoke'); out.limit.push([P.cost, Math.round((c0 - s.cash) * 100) / 100, P.next, hs.smoke.strength]); }
      s.habitBent2772 = { smoke: 'resist', drink: 'prone' };
      // «Только подписи» — как раньше (+1 за повтор).
      s.traits2772.on = false; hs.drink = { strength: 0 }; s.clock.ticks += 1; useHabit78('drink'); s.clock.ticks += 1; useHabit78('drink');
      out.off = hs.drink.strength;
      s.traits2772.on = true;
      hs.smoke = { strength: 0 }; hs.drink = { strength: 0 };
      // ---- 3. Партнёр курит ----
      let P = currentPartner();
      if (!P) { P = person('Партнер', s.age + 1, s.gender === 'm' ? 'f' : 'm'); s.people.push(P); enrichPerson(P); }
      P.alive = true; P.cohabit = true; P.country = s.country; P.age = s.age + 1;
      P.inner.strain = 10; P.inner.trust = 60; P.inner.affection = 60;
      const row = habits2811Country[s.country]; const keepRow = JSON.stringify(row); row.smoke = [.9, .9]; row.drink = [0, 0];
      delete P.habitBent2772; P.habitBent2772 = { smoke: null, drink: null };
      out.npc = npcHabit2811(P, 'smoke');
      out.passive = passive2811();
      s.habits78.smoke.strength = 0;
      const pen = habitPenalty261(); out.ceil = [pen.passive2811, Math.round(pen.total * 100) / 100];
      const z = st2811(); z.t = s.clock.ticks - 1;
      while (s.clock.ticks % 3) s.clock.ticks++;
      const strain0 = P.inner.strain;
      partnerMonth2811(z, s.clock.ticks, new Set());
      out.strain = [strain0, P.inner.strain];
      // Потолок: 10 лет курящего партнёра — не больше cap сверх прежнего; источник пропал — напряжение уходит назад.
      { P.inner.strain = 10; delete z.rel; const lv = new Set();
        for (let i = 0; i < 120; i++) { s.clock.ticks++; lv.clear(); partnerMonth2811(z, s.clock.ticks, lv); pressIdle2811(z, lv); }
        out.cap10 = P.inner.strain - 10;
        P.quit2811 = { smoke: s.clock.ticks };
        for (let i = 0; i < 36; i++) { s.clock.ticks++; lv.clear(); partnerMonth2811(z, s.clock.ticks, lv); pressIdle2811(z, lv); }
        out.back = P.inner.strain - 10; delete P.quit2811; }
      // Обещал курить меньше — пассивное курение вполовину, до округления.
      P.cut2811 = { smoke: 1 }; out.cutPen = habitPenalty261().passive2811; delete P.cut2811;
      out.why = (P.why27547 || []).some(r => r[1] === 'home' || r[1] === 'smoke'); /* 275.93: своя причина «smoke» (не «быт») */
      const cand = candidateList2771().filter(c => c.src === 'smoke2811');
      out.cand = cand.length;
      // Окно: числа = исход.
      const res = askQuote2811(P, 'smoke');
      out.res = { yes: res.yes, comp: res.comp, out: res.out };
      askMenu2811(P, 'smoke');
      out.title = $('#modal h2,#modal h3')?.textContent || '';
      const btn = [...document.querySelectorAll('#modal button')].find(b => /Поговорить/.test(b.textContent));
      out.hint = btn ? (btn.title || btn.closest('div')?.textContent || '') : '';
      if (btn) btn.click();
      if ($('#modal').open) closeModal();
      out.after = { quit: P.quit2811?.smoke != null, cut: P.cut2811?.smoke != null, rec: __titles().slice(0, 3) };
      out.expect = res.out;
      out.passiveAfter = passive2811();
      out.again = askWhy2811(P, 'smoke');
      Object.assign(row, JSON.parse(keepRow));
      // ---- 4. Ставки ----
      const b = z.bet; b.strength = 3; delete b.mode; b.used = s.clock.ticks;
      out.betLine = (lines27514().out || []).find(l => l.id === 'bet2811')?.v ?? null;
      out.betDue = betAmt2811();
      const fc = at27514(1, () => betDue2811());
      const mb = monthlyBudget();
      out.mb = mb.bet2811;
      const cash0 = s.cash; window.__chg = null;
      const keepCharge = chargeBet2811; let charged = null;
      // Ход месяца: списание = прогноз.
      s.cash = 1e6; __month(); charged = z.bet.paid === s.clock.ticks;
      out.fc = fc; out.charged = charged; out.betGrow = z.bet.strength;
      // Разовые ставки — тем же выключателем, что «привычка сама» 277.1.
      { const A = thought277.auto, b0 = A.base; A.base = 0; const zb = { strength: 0 }; const keepBet = z.bet; z.bet = zb; const h0 = hard2771; hard2771 = () => ['mood', 'loss', 'bills'];
        try { for (let i = 0; i < 24; i++) { s.clock.ticks++; betMonth2811(z, s.clock.ticks, new Set()); } } finally { A.base = b0; hard2771 = h0; z.bet = keepBet; }
        out.betOff = zb.used == null; }
      b.mode = 'pause';
      out.betLinePause = (lines27514().out || []).find(l => l.id === 'bet2811') || null;
      // Меню привычек — пункт «Ставки».
      let items = null; const m65 = menu65; menu65 = function (t, list, ...r) { items = (list || []).map(x => x[0]); return m65.call(this, t, list, ...r); };
      habitsMenu78(); menu65 = m65; if ($('#modal').open) closeModal();
      out.menu = items;
      return out;
    });
    check(r.loaded, 'файлы 281.1 подключены');
    if (r.loaded) {
      check(!r.cc.length, '1. страны — все 25', r.cc);
      check(r.prepaid && r.persuade && r.thoughtOwn, '1. психолог — в предоплате 275.73, уговор 275.86, мысли — в director277-data.js', r);
      check(r.cls.burn === 'important' && r.cls.quit === 'answer' && r.cls.sk === 'sketch' && r.cls.bet === 'important', '1. классы записей', r.cls);
      check(r.traitsOn && r.resistPlan, '2. «устойчивый»: подсказка 273.9 = факт', r.resist);
      check(r.resistStuck && r.resistRec, '2. «устойчивый»: повтор цепляет не всегда, запись «Не моё · Курение»', r);
      check(r.prone[0] === 1 && r.prone[1] === 3 && r.prone[2] === 3 && r.proneRec, '2. «склонный»: привычка со второго раза, «Затягивает · Выпивка»', r.prone);
      check(r.off === 2, '2. «Только подписи» — как раньше', r.off);
      check(r.align.every(([g, sh, n, a, w, want]) => n === a && a === want), '2. «склонный»: повтор через 3–6 мес. на всех выравниваниях — подсказка = факт, срок до снятия силы', r.align);
      check(r.limit.every(([c, p, n, a]) => Math.abs(c - p) < .01 && n === a), '2. «устойчивый» на «Сокращении» с силой 3 — цена по прежней силе = подсказке', r.limit);
      check(r.draws === 0, '2. склонность не тратит случайных чисел', r.draws);
      check(r.npc && r.passive === 1 && r.ceil[0] === 1, '3. партнёр курит: пассивное курение — в сумме habitPenalty261 (потолок −1)', r);
      check(r.strain[1] > r.strain[0] && r.why, '3. напряжение у некурящего — своя причина 275.47 (с 275.93 «smoke», раньше «быт»; раз в квартал)', r);
      check(r.cap10 > 0 && r.cap10 <= 20 + 1e-9 && r.back <= 1e-9, '3. потолок давления: 10 лет — не больше 20 сверх прежнего; бросил — уходит назад', [r.cap10, r.back]);
      check(r.cutPen === .5, '3. «обещал курить меньше» — пассивное вполовину, до округления', r.cutPen);
      check(r.cand >= 1, '3. мысль «Попросить бросить»', r.cand);
      check((r.expect === 'yes' && r.after.quit && r.passiveAfter === 0) || (r.expect === 'comp' && r.after.cut && r.passiveAfter === .5) || (r.expect === 'no' && !r.after.quit && !r.after.cut), '3. исход уговора = числа на кнопке', r);
      check(!!r.again, '3. повтор просьбы — серая с причиной', r.again);
      check(r.betLine === r.betDue && r.mb === r.fc && r.fc === r.betDue && r.charged, '4. ставки: строка «Ставки» = прогноз = списание', r);
      check(!r.betLinePause, '4. пауза — строки нет', r.betLinePause);
      check(r.betGrow === 4, '4. ставки: в месяц оплаты сила +1 (3 → 4)', r.betGrow);
      check(r.betOff, '4. thought277.auto.base = 0 выключает и разовые ставки (тесты «прогноз = факт»)', r.betOff);
      check(Array.isArray(r.menu) && r.menu.includes('Ставки'), '4. «Привычки и поддержка» — пункт «Ставки»', r.menu);
    }
    check(!errors.length, '1–4. ошибок на странице нет', errors);
    await ctx.close();
  }
  // ---------- 5–9: выгорание, привыкание, смысл, переработка, случайные числа ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f', seed: 2812 });
    const r = await pg.evaluate(() => {
      const out = {};
      if (typeof month2811 !== 'function') return out;
      out.loaded = true;
      s.cash = 1e6;
      if (!s.job) { s.job = { title: 'Бухгалтер', salary: 600000, company: 'Тест' }; }
      s.job.salary = s.job.salary || 600000; s.workHours = 60;
      __month();
      s.job = { title: 'Бухгалтер', salary: 600000, company: 'Тест' }; s.workHours = 60;
      const z = st2811();
      // ---- 5. Выгорание ----
      const th = burnTh2811();
      z.burn.sc = th - 1; s.clock.fatigue = 85;
      const base0 = B2811.moodBase27545();
      z.t = s.clock.ticks - 1; s.clock.ticks; burnMonth2811(z, s.clock.ticks);
      for (let i = 0; i < 24; i++) { s.clock.ticks++; burnMonth2811(z, s.clock.ticks); }
      out.cap = [z.burn.sc, th + habits2811Cfg.burn.top];
      out.on = !!z.burn.on;
      out.rec = __titles().includes('Выгорание');
      out.base = [base0, moodBase27545(), meaning2811()];
      // Окно помощи.
      burnMenu2811();
      out.btns = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
      if ($('#modal').open) closeModal();
      // Психолог: оплата = кнопка, 1 ч/нед.
      s.workHours = 40;
      const fee = psyFee2811(), c0 = s.cash;
      const okPsy = forceRun276(() => startPsy2811());
      if ($('#modal').open) closeModal();
      const task = s.clock.tasks.find(t => t.kind === 'psy2811');
      out.psy = { ok: okPsy, task: !!task, hours: task?.hours, paid: Math.round(c0 - s.cash), want: fee * habits2811Cfg.psy.months, early: __titles().includes('Психолог · начало') };
      if (task) { task.state = 'running'; month2811.call(null); z.t = null; psyStart2811(z); out.psy.late = __titles().includes('Психолог · начало'); }
      // Без перегрузки — проходит.
      s.clock.fatigue = 20;
      if (task) task.state = 'cancelled';
      let k = 0; for (; k < 12 && z.burn.on; k++) { s.clock.ticks++; burnMonth2811(z, s.clock.ticks); }
      out.off = !z.burn.on && __titles().includes('Выгорание отступает'); out.offMonths = k;
      // ---- 6. Привыкание к хорошему ----
      s.clock.ticks++; z.t = s.clock.ticks - 1; month2811();
      const m0 = 50; s.mood = m0;
      s.job.salary *= 1.15; s.clock.ticks++; month2811();
      out.joy = [s.mood - m0, Math.round(30 * Math.log(1.15))];
      for (let i = 0; i < 6; i++) { s.clock.ticks++; month2811(); }
      out.joyGone = Math.abs(s.mood - m0) < .01 && !z.joy.length;
      // Смена работы с большей оплатой часа (новая индексация 294 у новой работы) — тоже радость.
      { s.clock.ticks++; month2811(); const m1 = s.mood = 50; s.job = { title: 'Аудитор', salary: s.job.salary * 1.2, company: 'Другая', idx294: { t: s.clock.ticks + 1 } };
        s.clock.ticks++; month2811(); out.jobJoy = s.mood - m1; for (let i = 0; i < 6; i++) { s.clock.ticks++; month2811(); } }
      // ---- 7. Смысл ----
      const P = currentPartner(); if (P) P.role = 'Друг';
      for (const p of s.people) if (p.alive) p.bond = 10;
      out.lonely = [lonely2811(), meaning2811()];
      // ---- 8. Переработка ----
      let Q = currentPartner();
      if (!Q) { Q = person('Партнер', s.age + 1, 'm'); s.people.push(Q); enrichPerson(Q); }
      Q.alive = true; Q.cohabit = true; Q.country = s.country; Q.inner.affection = 60; Q.inner.strain = 10;
      s.workHours = 60; z.ow = 2; const a0 = Q.inner.affection;
      do { s.clock.ticks++; } while (s.clock.ticks % 3); overMonth2811(z, s.clock.ticks, new Set());
      out.over = [a0, Q.inner.affection, (Q.why27547 || []).some(r => r[1] === 'work')];
      out.overCand = candidateList2771().some(c => c.src === 'over2811');
      // 5 лет переработки: тепло — не ниже 60 − aCap; ушла — тепло возвращается.
      { const lv = new Set(); for (let i = 0; i < 60; i++) { s.clock.ticks++; lv.clear(); overMonth2811(z, s.clock.ticks, lv); pressIdle2811(z, lv); }
        out.over5 = Q.inner.affection; s.workHours = 40; for (let i = 0; i < 60; i++) { s.clock.ticks++; lv.clear(); overMonth2811(z, s.clock.ticks, lv); pressIdle2811(z, lv); } out.overBack = Q.inner.affection; }
      // ---- 9. Случайные числа ----
      let n = 0; const keep = Math.random; Math.random = function () { n++; return keep.apply(this, arguments); };
      try { for (let i = 0; i < 6; i++) { s.clock.ticks++; month2811(); } } finally { Math.random = keep; }
      out.draws = n;
      return out;
    });
    check(r.loaded, '5. файлы 281.1 подключены');
    if (r.loaded) {
      check(r.on && r.rec, '5. выгорание с порога — запись «Выгорание»', r);
      check(r.base[1] === r.base[0] + r.base[2] && r.base[2] <= -8, '5. база настроения ниже на время выгорания', r.base);
      check(r.btns.some(b => /Отпуск за свой счёт/.test(b)) && r.btns.some(b => /Психолог/.test(b)) && r.btns.some(b => /меньше часов/.test(b)), '5. окно помощи: отпуск, часы, психолог', r.btns);
      check(r.psy.ok && r.psy.task && r.psy.hours === 1 && r.psy.paid === r.psy.want, '5. психолог: 1 ч/нед., оплата = кнопка', r.psy);
      check(r.cap[0] <= r.cap[1], '5. счёт выгорания — не выше порога + 3, пока выгорание — не копится', r.cap);
      check(!r.psy.early && r.psy.late, '5. «Психолог · начало» — когда встречи начались, не при оплате', r.psy);
      check(r.off && r.offMonths >= 3 && r.offMonths <= 6, '5. без перегрузки выгорание проходит за 3–6 мес. — «Выгорание отступает»', r);
      check(r.joy[0] === r.joy[1] && r.joyGone, '6. прибавка радует сразу и уходит за 6 мес.', r);
      check(r.jobJoy === Math.round(30 * Math.log(1.2)), '6. новая работа дороже — радость (индексация новой работы не мешает)', r.jobJoy);
      check(r.lonely[0] && r.lonely[1] < 0, '7. одиночество опускает базу настроения', r.lonely);
      check(r.over[1] < r.over[0] && r.over[2] && r.overCand, '8. переработка: тепла меньше, напряжение «работа», мысль', r);
      check(r.over5 >= 60 - 25 - 1e-9 && r.overBack > r.over5, '8. переработка 5 лет — тепло не ниже прежнего − 25; ушла — возвращается', [r.over5, r.overBack]);
      check(r.draws === 0, '9. месяц 281.1 не тратит случайных чисел', r.draws);
    }
    check(!errors.length, '5–9. ошибок на странице нет', errors);
    await ctx.close();
  }
  // ---------- 9. Продолжение 274 и настоящие месяцы ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'jp', gender: 'm', seed: 2813 });
    const r = await pg.evaluate(() => {
      const out = {};
      if (typeof month2811 !== 'function') return out;
      out.loaded = true;
      for (let i = 0; i < 36; i++) __month();
      out.state = !!s.habits2811 && s.habits2811.t === s.clock.ticks;
      const F = { habits2811: { v: 1 } }, O = {};
      const tb = B2811.transformLife274; B2811.transformLife274 = () => null;
      const row = habits2811Country.jp, keepRow = JSON.stringify(row); row.smoke = [.95, .95]; row.drink = [0, 0];
      const Rp = { id: 'heir-test', age: 40, gender: 'm', country: 'jp', habitBent2772: { smoke: null, drink: null } };
      const F2 = { habits2811: { v: 1 }, clock: { ticks: 5 } };
      try { transformLife274(F, O); transformLife274(F2, O, Rp); } finally { B2811.transformLife274 = tb; Object.assign(row, JSON.parse(keepRow)); }
      out.cont = !('habits2811' in F);
      out.heir = F2.habits78?.smoke?.strength;
      return out;
    });
    check(r.loaded && r.state, '9. 3 года настоящих месяцев — состояние ведётся');
    check(r.cont, '9. продолжение 274 снимает состояние 281.1', r);
    check(r.heir === 2, '9. продолжение за курящего — привычка силы 2', r.heir);
    check(!errors.length, '9. ошибок на странице нет', errors);
    await ctx.close();
  }
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();
