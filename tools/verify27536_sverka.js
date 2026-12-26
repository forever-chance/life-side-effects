// Проверки сборки 275.36 «по сверке №3» (fixes27536.js и точечные правки 275.36).
//   node tools/verify27536_sverka.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27536.js: падают проверки того, что делает fixes27536.js (пенсия и залог в образе
//   жизни, «Экономить максимально», «Остаётся», карточка «Образ жизни», мысли, продолжение,
//   обрезка notice61, переезд семьи ребёнком, «Предложить другое», встречи с роднёй, «Найти действие»).
//   Строки в director277-data.js и точечные правки старых файлов с BASE=1 не снимаются — их проверки проходят и так.
// Каждая проверка — на воспроизведении находки сверки №3 (scratchpad sverka3: money-time, saves, joints, phone-texts,
// long-lives).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27536\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };

async function page(browser, { seed = 27536, country = 'de', age = '18', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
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
    window.__seed = seed;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__months = n => { for (let i = 0; i < n && !s.dead; i++) __month(); };
    window.__calm = () => { const r0 = seeded269(seed + 9); Math.random = () => .5 + .49 * r0(); };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    // Взрослый с работой и съёмным жильём (как сценарии сверки «деньги и время»).
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 2));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
    };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение и правила файлов ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27536.js');
      check(i > order.indexOf('lifestyle282.js') && i > order.indexOf('thoughts2771.js') && require('./order_check').tail(order, i, order.indexOf('bootstrap61.js')) /* 275.75: общая проверка порядка */ /* 283: за ним только pensions283 */, '0. fixes27536.js — после lifestyle282.js и thoughts2771.js, перед bootstrap61.js (с 283 за ним только pensions283, с 277.2 — характер)', order.slice(i - 2, i + 2));
      check(/fixes27536\.js\?v=275\.(3[6-9]|[4-9]\d)/ /* 275.44: и новее */.test(INDEX_RAW), '0. index.html: fixes27536.js?v=275.36');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27536.js') && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: fixes27536.js, одна строка, по алфавиту');
      check(/'life-offline-(275\.(3[6-9]|[4-9]\d)|27[7-9][.\da-z]*|28\d[.\da-z]*|29\d[.\da-z]*|3\d\d[.\da-z]*)'/ /* 283: и новее; 290: и 29x */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. офлайн: кэш life-offline-275.36');
      const files = ['fixes27536.js', 'game.js', 'decisions61.js', 'gate277b.js', 'journeys57.js', 'work2732.js', 'travel52.js', 'time276.js', 'director277-data.js', 'thoughts2771-data.js'];
      const lb = files.filter(f => /\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
      check(!lb.length, '0. без lookbehind в новых и правленых файлах', lb);
      const gate = fs.readFileSync(path.join(ROOT, 'gate277b.js'), 'utf8');
      // 17 (J8): возврат хода, когда шлюз отложил всё, помечен __gateRestore277, как остальные места шлюза.
      check(/if\(!s\.pending\.length\)\{if\(s\.clock&&!s\.clock\.running&&s\.clock\.resumeAfterChoice\)\{[^}]*window\.__gateRestore277=1;try\{s\.clock\.running=true;\}finally\{window\.__gateRestore277=0;\}/.test(gate), '17. gate277b.js: «всё отложено» — возврат хода с __gateRestore277');
      const t276 = fs.readFileSync(path.join(ROOT, 'time276.js'), 'utf8');
      check(/bzText272\(b,' · меньше заказов'\)/.test(t276), '22. time276.js: «Частично · меньше заказов» в окне недели — через bzText272');
      const audit = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(/LIVE_DATA = \{[^}]*'thoughts2771-data\.js'/.test(audit), '27. text_audit: thoughts2771-data.js в LIVE_DATA');
      const md = fs.readFileSync(path.join(ROOT, 'docs/plans/2771/texts.md'), 'utf8');
      check(!/«Не меняются»/.test(md) && /«Больше не меняются»/.test(md), '27. texts.md: «Больше не меняются», как в игре');
    }

    // ---------- 1–5. Деньги: пенсия, залог, «Экономить максимально», кэш, «Остаётся» ----------
    {
      const { pg: pg1, ctx: ctx1, errors: errors1 } = await page(browser, { country: 'jp', viewport: { width: 1280, height: 900 } });
      // 1 (M1). Пенсионер в Японии переезжает в Нидерланды, месяц — без отрисовки между переездом и месяцем.
      const r1 = await ev(pg1, () => {
        __adult({ age: 66, salary: 2, cashK: 30 }); __calm();
        __months(1); s.birthMonth = (s.clock.month + 1) % 12; __months(4);
        const run = draw => {
          const to = 'nl', fx = fxRate86(s.country, to);
          activateHome(); leaveHome(); s.cash *= fx; s.country = to; ensureHome();
          Object.assign(s.housing, { country: to, city: countries[to].city, area: 'suburb', mode: 'rent', active: true, occupant: null, deposit: 0 });
          const x = path16(); x.residence = x.location = to; x.residenceHistory.push({ country: to, city: countries[to].city, from: s.clock.ticks, basis: 'citizen' });
          if (draw) render();
          __month();
          return { amt: Math.round(s.lifestyle282.amt), inc: Math.round(s.lifestyle282.inc), pension: Math.round((s.flags.lastSalary || 0) * .38 / 12), country: s.flags.lastSalaryCountry };
        };
        const snap = JSON.stringify(s), job = !!s.job, last = s.flags.lastSalary;
        const a = run(false);
        s = JSON.parse(snap); __calm();
        const b = run(true);
        return { job, last, a, b };
      });
      await ctx1.close();
      const { pg, ctx, errors } = await page(browser, { country: 'de', viewport: { width: 1280, height: 900 } });
      check(r1 && r1.a && r1.b && !r1.job && r1.a.country === 'nl' && Math.abs(r1.a.amt - r1.b.amt) <= Math.max(2, r1.b.amt * .02) && r1.a.inc <= r1.b.inc * 1.02 + 2,
        '1. пенсионер jp → nl без отрисовки: образ жизни первого месяца = как с отрисовкой (пенсия в евро, не в иенах)', r1);

      // 2 (M2). Возврат залога в месяц списания: строка «Образ жизни» = списанное.
      const r2 = await ev(pg, () => {
        __adult({ age: 34, salary: 2.5, cashK: 3 }); __calm(); __months(2);
        const n0 = next282(), dep = c().cost / 12 * 2;
        finance43().deposits.push({ id: 'dep-27536', status: 'pending', due: s.clock.ticks + 1, amount: dep, creditor: 'Старый хозяин', country: s.country });
        s.cash = n0.reserve - n0.flow + n0.amount * .2;
        const P = plan27514(), line = P.L.out.find(l => l.id === 'lifestyle')?.v || 0, b = monthlyBudget(), F = forecast27514(6);
        __month();
        return { amount: Math.round(n0.amount), line: Math.round(line), budget: Math.round(b.lifestyle282 || 0), fc: Math.round(F[0].lifestyle282 || 0), paid: Math.round(s.lifestyle282.paid) };
      });
      check(r2 && r2.paid > 0 && Math.abs(r2.line - r2.paid) <= 1 && Math.abs(r2.budget - r2.paid) <= 1, '2. залог вернут в месяц списания: строка и monthlyBudget = списанному', r2);

      // 3 (J3). «Экономить максимально» — не выше «Скромно».
      const r3 = await ev(pg, () => {
        __adult({ age: 34, salary: 3, cashK: 40 }); __calm(); __months(2);
        const usual = next282();
        finance40().strategy = 'frugal';
        const fr = next282(), modest = next282('modest');
        const line = plan27514().L.out.find(l => l.id === 'lifestyle');
        lifestyleMenu282(); const txt = $('#modal').innerText; __close();
        __months(3); const after = s.lifestyle282.share;
        finance40().strategy = 'essentials';
        return { usual: Math.round(usual.target), frug: Math.round(fr.target), modest: Math.round(modest.target), level: fr.level, note: line?.note || '', txt: /Экономить максимально/.test(txt), after, modestShare: lifestyleLevels282.modest.share };
      });
      check(r3 && r3.level === 'modest' && r3.frug === r3.modest && r3.frug < r3.usual, '3. «Экономить максимально»: цель образа жизни — как у «Скромно»', r3);
      check(r3 && /экономите максимально/.test(r3.note) && r3.txt, '3. пометка в строке «Образ жизни» и в окне', r3);
      check(r3 && r3.after <= r3.modestShare + .1, '3. через три месяца доля опустилась к «Скромно»', r3);
      // 3 (по проверке). «С размахом» при «Экономить максимально» — без прибавки настроения (тратится как «Скромно»).
      const r3m = await ev(pg, () => {
        __adult({ age: 34, salary: 3, cashK: 200 }); __calm(); __months(2); setLifestyle282('lavish'); __months(2);
        const st = s.lifestyle282, snap = JSON.stringify(st);
        const run = frugal => {
          Object.assign(st, JSON.parse(snap));
          finance40().strategy = frugal ? 'frugal' : 'essentials';
          const r = next282(); s.cash = c().cost * 200; s.mood = 50; st.tick = -1;
          charge282(st, r);
          return { mood: Math.round((s.mood - 50) * 100) / 100, paid: Math.round(st.paid), fr: !!r?.frugal27536, level: st.level };
        };
        const a = run(true), b = run(false);
        finance40().strategy = 'essentials';
        return { a, b };
      });
      check(r3m && r3m.a.paid > 0 && r3m.a.level === 'lavish' && r3m.a.fr && r3m.a.mood === 0 && r3m.b.mood > 0, '3. «С размахом» + «Экономить максимально»: настроения «С размахом» нет, без экономии — есть', r3m);

      // 5 (T6/T12). Богатый счёт, доход упал: «−N/мес. · траты на жизнь снижаются постепенно», «расходы и образ жизни».
      const r5 = await ev(pg, () => {
        __adult({ age: 40, salary: 4, cashK: 300 }); __calm(); if (s.inf294) s.inf294.dep = false; /* 275.75: проценты по вкладу на 300 месяцев расходов — не про этот раздел */ __months(3);
        s.job.salary = Math.round(c().wage * .9);
        financeMenu();
        const rows = [...document.querySelectorAll('#modal .top273 .row273')].map(r => [r.querySelector('dt')?.textContent, r.querySelector('dd')?.textContent]);
        __close();
        // гонорары в среднем: подпись под прогнозом
        s.lifestyle282.irr.rate = c().wage / 12 * 2;
        financeMenu(); const fc = $('#modal .fcnote27514')?.textContent || ''; __close();
        s.lifestyle282.irr.rate = 0;
        return { rows, fc };
      });
      const left = r5?.rows?.find(r => r[0] === 'Остаётся')?.[1] || '', out = r5?.rows?.find(r => r[0] === 'Уходит')?.[1] || '';
      check(/^−/.test(left) && /траты на жизнь снижаются постепенно/.test(left) && !/не хватает/.test(left), '5. «Остаётся» при богатом счёте и падении дохода — «−N/мес. · траты на жизнь снижаются постепенно»', r5);
      check(/образ жизни/.test(out), '5. «Уходит» — «расходы и образ жизни»', out);
      check(/гонораров/.test(r5?.fc || ''), '5. под прогнозом при гонорарах — «без … гонораров»', r5?.fc);
      check(!errors.length && !errors1.length, '1–5. без ошибок страницы', [...errors1, ...errors].slice(0, 3));
      await ctx.close();
    }

    // ---------- 6 (T1). Окно «Образ жизни» на телефоне 360×740 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us', viewport: { width: 360, height: 740 } });
      const r = await ev(pg, () => {
        __adult({ age: 34, salary: 3, cashK: 40 }); __calm(); __months(2); render();
        lifestyleMenu282();
        const d = $('#modal'), main = [...d.querySelectorAll('.main273 button')];
        const labels = [...d.querySelectorAll('.options button')].map(b => (b.firstChild?.textContent || b.textContent).trim());
        const all = d.innerText;
        const bottoms = main.map(b => Math.round(b.getBoundingClientRect().bottom));
        const more = d.querySelector('.more273')?.textContent || '';
        const scrollW = document.documentElement.scrollWidth;
        __close();
        return { n: main.length, bottoms, labels, top: d.querySelector('.sub273')?.textContent || '', more, all: all.slice(0, 600), scrollW };
      });
      check(r && (BASE ? false : r.n === 3) && r.bottoms.every(b => b <= 740), '6. «Образ жизни»: три уровня главными кнопками на первом экране 360×740', r);
      check(r && ['Скромно', 'Как все', 'С размахом'].every(l => r.labels.some(x => x.startsWith(l))) && r.labels.includes('Назад к финансам'), '6. подписи вариантов прежние', r?.labels);
      check(r && /Если выбрать «Скромно»/.test(r.more) && !/Выбрали «Скромно»/.test(r.more + r.all), '6. «Если выбрать «Скромно», …» — в «Подробнее»', r?.more?.slice(0, 300));
      check(r && r.scrollW <= 360, '6. без горизонтальной прокрутки', r?.scrollW);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7–13. Мысли ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      // 7 (J4). «Первая настоящая зарплата!» → «Образ жизни».
      const r7 = await ev(pg, () => {
        __adult({ age: 22, salary: 1.2, cashK: 3 });
        const acts = acts2771({ src: 'firstPay', key: 'firstPay:', id: 'thX', t: s.clock.ticks, exp: s.clock.ticks + 2 });
        const label = acts[0]?.label; acts[0]?.fn();
        const title = $('#modal h2')?.textContent || ''; __close();
        return { label, title, n: acts.length };
      });
      check(r7 && r7.title === 'Образ жизни', '7. мысль «Первая настоящая зарплата!» ведёт в «Образ жизни»', r7);

      // 9 (T3). Личное имя в мысли; 27 — неразрывный пробел перед « — ».
      const r9 = await ev(pg, () => {
        const p = __person('Сын', 60, 25, 'm'); p.name = 'Святослав Калинин'; delete p.givenName166;
        const q = __person('Друг', 70, 30, 'f'); q.name = 'Мария дель Кармен Герреро Касас'; q.givenName166 = 'Мария дель Кармен';
        return { a: fill2771('Как там {N}? Что-то давно не <звонил|звонила>.', { p }), b: fill2771('{N}… Сто лет не виделись.', { p: q }), c: fill2771('А может, открыть своё? {X} — почему бы и нет.', { X: 'Театр в подвале' }) };
      });
      check(r9 && r9.a === 'Как там Святослав? Что-то давно не звонил.' && r9.b === 'Мария дель Кармен… Сто лет не виделись.', '9. в мыслях о людях — личное имя', r9);
      check(r9 && /подвале\u00a0— почему/.test(r9.c), '27. неразрывный пробел перед « — » в тексте мысли', r9?.c);

      // 10 (L2). Пропущенная мысль того же ключа ждёт вдвое дольше (до ×4), ответили — как было.
      const r10 = await ev(pg, () => {
        const st = thoughts2771(), t = s.clock.ticks, f = __person('Друг', 70, s.age, 'm'), key = 'friend:' + f.id, own = thought277.own.friend;
        const mk = t0 => { st.own[key] = t0; st.cur = { src: 'friend', key, pid: f.id, text: 'x', id: 'th' + t0, t: t0, exp: t0 + 1, seen: t0, c0: contact2771(f) }; st.mt = null; };
        const out = {};
        mk(t - 1); st.mt = t - 1; s.clock.ticks = t; try { thoughtMonth2771(); } catch (e) { out.e = String(e); }
        out.wait1 = st.own[key] + own - (t - 1);
        mk(t); wave2771(st.cur.id, true); out.wait2 = st.own[key] + own - t;
        mk(t); wave2771(st.cur.id, false); out.wait3 = st.own[key] + own - t;
        mk(t); const acts = acts2771(st.cur); st.cur = null; try { acts[0].fn(); } catch (e) {} __close(); out.ign = st.ign27536?.[key] ?? 0;
        out.own = own;
        return out;
      });
      check(r10 && r10.wait1 === r10.own * 2 && r10.wait2 === r10.own * 4 && r10.wait3 === r10.own * 4, '10. пропущенная мысль (истекла, «×», «Отмахнуться») — ждёт ×2, потом ×4, не больше', r10);
      check(r10 && r10.ign === 0, '10. ответили кнопкой — срок снова обычный', r10);

      // 10 (по проверке). Годовщина вне удвоения; связались между появлениями — удвоение снимается; оценка контакта по
      // году lastVisit (растёт сама каждый месяц) — не связь.
      const r10b = await ev(pg, () => {
        const st = thoughts2771(), t = s.clock.ticks, out = {};
        const sis = __person('Сестра', 70, 60, 'f'); sis.alive = false; sis.died54 = { tick: t - 12, year: s.year - 1, age: 60 };
        const ak = 'anniversary:' + sis.id;
        st.own[ak] = t; st.cur = { src: 'anniversary', key: ak, pid: sis.id, text: 'x', id: 'thA' + t, t, exp: t + 1 }; st.mt = t;
        wave2771(st.cur.id, false); out.annOwn = st.own[ak] - t; out.annIgn = st.ign27536?.[ak] ?? 0;
        // год 2: годовщина снова в списке и проходит срок own
        s.people.splice(s.people.indexOf(sis), 1);
        const f = __person('Друг', 70, s.age, 'm'); f.lastVisit = s.year - 3;
        for (const k of ['contactTick05', 'personalLast27527', 'return27527']) delete f[k]; if (f.social17) delete f.social17.last;
        const fk = 'friend:' + f.id, own = thought277.own.friend;
        st.own[fk] = t; const cur = open2771(st, { src: 'friend', key: fk, pid: f.id, text: 'x', seen: t, c0: contact2771(f) }, t); cur.exp = t + 2;
        s.clock.ticks = t + 1; out.alive = !!current2771(cur.id); // через месяц мысль ещё на месте: связи не было
        s.clock.ticks = t;
        wave2771(cur.id, false); out.ign1 = st.ign27536?.[fk] ?? 0; out.wait1 = st.own[fk] + own - t;
        s.clock.ticks = t + 1; st.mt = t; thoughtMonth2771(); out.ign2 = st.ign27536?.[fk] ?? 0;
        f.contactTick05 = t + 2; s.clock.ticks = t + 2; thoughtMonth2771();
        out.ign3 = st.ign27536?.[fk] ?? 0; out.own3 = st.own[fk] - t; out.own = own;
        st.cur = null;
        return out;
      });
      check(r10b && r10b.annOwn === 0 && r10b.annIgn === 0, '10. пропущенная годовщина не удваивает срок: 2-я и 5-я придут', r10b);
      check(r10b && r10b.alive, '10. мысль о друге без связи живёт свой срок: оценка контакта по году lastVisit — не связь', r10b);
      check(r10b && r10b.ign1 === 1 && r10b.wait1 === r10b.own * 2 && r10b.ign2 === 1, '10. пропустили — ×2, месяц без связи — по-прежнему ×2', r10b);
      check(r10b && r10b.ign3 === 0 && r10b.own3 === 0, '10. связались после пропущенной мысли — срок снова обычный', r10b);

      // 10 (L2), 11 (J5). Годовщины — только 1, 2, 3, 5, 10…; партнёр близкого — только от близости 70; подросток — без годовщин.
      const r11 = await ev(pg, () => {
        const t = s.clock.ticks, dead = (role, years, bond) => { const p = __person(role, bond, 70, 'f'); p.alive = false; p.died54 = { tick: t - years * 12, year: s.year - years, age: 70 }; return p; };
        const has = p => candidateList2771().some(c => c.src === 'anniversary' && c.key === 'anniversary:' + p.id);
        const sis4 = dead('Сестра', 4, 70), sis5 = dead('Сестра', 5, 70), pg60 = dead('Партнер близкого', 1, 60), pg75 = dead('Партнер близкого', 1, 75);
        const out = { y4: has(sis4), y5: has(sis5), pg60: has(pg60), pg75: has(pg75) };
        // по древу: партнёрша дедушки (kind 'inlaw') с ролью «Бабушка»
        const gm = dead('Бабушка', 2, 55), gm75 = dead('Бабушка', 3, 75), keep = kinRelation2757;
        kinRelation2757 = p => p && (p.id === gm.id || p.id === gm75.id) ? { kind: 'inlaw', role: 'Партнёр близкого' } : keep(p);
        try { out.inlaw = has(gm); out.inlaw75 = has(gm75); } finally { kinRelation2757 = keep; }
        out.blood = has(gm);
        const age = s.age; s.age = 16; out.teen = candidateList2771().map(c => c.src); s.age = age;
        for (const p of [sis4, sis5, pg60, pg75, gm, gm75]) s.people.splice(s.people.indexOf(p), 1);
        return out;
      });
      check(r11 && !r11.y4 && r11.y5, '10. годовщины — 5 лет есть, 4 года нет', r11);
      check(r11 && !r11.pg60 && !r11.inlaw && r11.inlaw75 && r11.blood, '11. годовщина о партнёре близкого / партнёрше дедушки — только от близости 70', r11);
      check(r11 && Array.isArray(r11.teen) && r11.teen.every(x => ['friend', 'hobby', 'language', 'pet'].includes(x)), '10. до 18 — только друг, секции, язык, питомец', r11?.teen);

      // 11, 19 (по проверке). Бывший партнёр сестры (союз 'former' в g.partners) — не «партнёр родни»: мысли и «Встречи»
      // как у обычного человека; нынешний — как был.
      const r11b = await ev(pg, () => {
        const out = {}, sis = s.people.find(p => p.alive && p.role === 'Сестра') || __person('Сестра', 60, s.age - 2, 'f');
        s.family27 ??= { version: 1 }; s.family27.unions ??= [];
        const mk = (status, alive = true, bond = 60) => { const p = __person('Партнёр близкого', bond, s.age, 'm'); p.alive = alive; s.family27.unions.push({ id: 'u27536-' + p.id, a: sis.id, b: p.id, status, since: s.clock.ticks - 60 }); return p; };
        const ex = mk('separated'), cur = mk('together');
        out.exRel = kinRelation2757(ex)?.kind; out.curRel = kinRelation2757(cur)?.kind;
        out.exInlaw = typeof inlaw27536 === 'function' ? inlaw27536(ex) : null; out.curInlaw = typeof inlaw27536 === 'function' ? inlaw27536(cur) : null;
        const menu = p => { meetingsMenu53(p.id); const l = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim().split('\n')[0]); __close(); return l; };
        out.exMenu = menu(ex); out.curMenu = menu(cur);
        // годовщина: бывший партнёр сестры с близостью 60 — как не родня (нужно 70)
        const t = s.clock.ticks, dex = mk('separated', false, 60); dex.died54 = { tick: t - 24, year: s.year - 2, age: s.age };
        out.exAnn = candidateList2771().some(c => c.key === 'anniversary:' + dex.id);
        const ids = new Set([ex.id, cur.id, dex.id]);
        s.family27.unions = s.family27.unions.filter(u => !ids.has(u.b)); s.people = s.people.filter(p => !ids.has(p.id));
        return out;
      });
      check(r11b && r11b.exRel === 'inlaw' && r11b.curRel === 'inlaw', '11. древо: и бывший, и нынешний партнёр сестры — inlaw', r11b);
      check(r11b && r11b.exInlaw === false && r11b.curInlaw === true, '11. бывший партнёр сестры — не «партнёр родни» для мыслей, нынешний — да', r11b);
      check(r11b && r11b.exMenu.some(l => /^Свидания/.test(l)) && !r11b.curMenu.some(l => /^Свидания/.test(l)), '19. «Встречи»: с бывшим партнёром сестры «Свидания» есть, с нынешним — нет', r11b);
      check(r11b && r11b.exAnn === false, '11. годовщина бывшего партнёра сестры при близости 60 — нет (как у не родни)', r11b);

      // 13 (J7). «На новом месте» — только если переехал ребёнок.
      const r13 = await ev(pg, () => {
        const st = thoughts2771(), kid = __person('Сын', 60, 20, 'm'), home = s.housing.city;
        const other = (cities[s.country] || []).find(x => x !== home);
        const step = () => { s.clock.ticks++; track2771(st, s.clock.ticks); return st.away[kid.id]; };
        step();
        s.housing.city = other; const heroMoved = step();
        s.housing.city = home; step();
        kid.city18 = other; const kidMoved = step();
        return { other, heroMoved, kidMoved, t: s.clock.ticks };
      });
      check(r13 && r13.other && r13.heroMoved === -9999, '13. уехали вы — у ребёнка не «новое место»', r13);
      check(r13 && r13.kidMoved === r13.t, '13. уехал ребёнок — «на новом месте»', r13);
      check(!errors.length, '7–13. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8 (S1). Старое сохранение без s.thoughts2771: давняя безработица и счета — не свежий тяжёлый период ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        __grow(34); if (s.character43) s.character43.ids = []; /* 291: черты героя зависят от зерна жизни (счётчик Date.now) — без них п. 8 не плавает */ s.job = null; s.cash = 1e6; __months(2);
        s.debts.push({ id: 'bill-27536', type: 'bill32', billKind32: 'utility', creditor32: 'Свет', country: s.country, balance: 100, principal: 0, rate: 0, payment: 0, paid: 0, missed: 1, started: s.clock.ticks, due: s.clock.ticks, history32: [] });
        delete s.thoughts2771;
        if (typeof adoptOld27536 !== 'function') return { base: true };
        adoptOld27536();
        const st = s.thoughts2771, a = { jobless: st?.jobless, bills: st?.bills };
        const hard = [];
        for (let i = 0; i < 6; i++) { __month(); hard.push(hard2771().join(',')); }
        // Новая жизнь: поле создаётся в первом месяце, как раньше.
        return { a, hard };
      });
      check(r && r.a && r.a.jobless === -9999 && r.a.bills === -9999, '8. открытие старой жизни: безработица и счета, которые уже есть, — давние (-9999)', r);
      check(r && Array.isArray(r.hard) && r.hard.every(x => !/jobless|bills/.test(x)), '8. полгода после открытия — без «тяжёлого периода» из-за давней безработицы и счетов', r?.hard);
      const r2 = await ev(pg, () => { s.job = null; const st = s.thoughts2771; st.jobless = null; __months(4); return { j: st.jobless, hard: hard2771() }; });
      check(r2 && r2.j > 0 && r2.hard.includes('jobless'), '8. новая безработица после открытия — как раньше, с месяца, когда замечена', r2);
      check(!errors.length, '8. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 8 (по проверке). Новая жизнь, открытая заново до первого месяца, — не старое сохранение ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = { ticks: s.clock.ticks };
        __grow(34); s.job = null; s.cash = 1e6; delete s.thoughts2771;
        save(); flushSave264(); loadCharacter(s.saveId);
        out.afterLoad = !!s.thoughts2771;
        adoptOld27536(); out.afterAdopt = !!s.thoughts2771;
        __month(); out.jobless = s.thoughts2771?.jobless;
        return out;
      });
      check(r && r.ticks === 0 && !r.afterLoad && !r.afterAdopt, '8. новая жизнь до первого месяца, перезагрузка: не старое сохранение (поле не создаётся заранее)', r);
      check(r && Number.isFinite(r.jobless) && r.jobless !== -9999, '8. новая жизнь: безработица — с первого месяца, не «давняя»', r);
      check(!errors.length, '8. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 12 (J6). Продолжение: у прежнего героя есть день смерти ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        __grow(40); s.year += 22; s.clock.ticks += 22 * 12;
        const mother = s.people.find(p => p.alive && p.role === 'Мать');
        if (!mother) return { skip: true };
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); flushSave264(); render();
        const ok = continueAs274(mother.id);
        const D = s.people.find(p => p.died274);
        return { ok, died54: D?.died54 || null, ticks: s.clock.ticks, role: D?.role };
      });
      check(r && r.ok && r.died54 && r.died54.tick === r.ticks, '12. продолжение: прежнему герою — died54 (годовщина о нём будет)', r);
      // 8 (по проверке). Продолжение за безработного взрослого, перезагруженное до первого месяца, — не старое сохранение.
      const r8 = await ev(pg, () => {
        if (!s.continuedFrom274) return { skip: true };
        __close(); s.job = null; s.cash = 1e6; delete s.thoughts2771;
        const out = { ticks: s.clock.ticks, since: s.feed267?.since, age: s.age };
        save(); flushSave264(); loadCharacter(s.saveId);
        out.cont = !!s.continuedFrom274; out.afterLoad = !!s.thoughts2771;
        __month(); out.jobless = s.thoughts2771?.jobless; out.t = s.clock.ticks;
        return out;
      });
      check(r8 && !r8.skip && r8.cont && r8.since === r8.ticks && !r8.afterLoad && r8.jobless !== -9999 && (r8.age < 20 || r8.age >= 65 || r8.jobless === r8.t), '8. продолжение за безработного, перезагрузка до первого месяца: jobless не -9999', r8);
      check(!errors.length, '12. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 15 (L1). notice61: приглашения без записи, «Вас узнали» — зарисовка, вехи — обязательные; обрезка ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr' });
      const r = await ev(pg, () => {
        __grow(34);
        const cls = (t, fn) => recordClass277(t, 'События', true, fn);
        const out = {
          pub: cls('Открытие выставки', ['publicityMonth61', 'offerPublic61', 'notice61']),
          iv: cls('Приглашение на интервью', ['publicityMonth61', 'notice61']),
          rec: cls('Вас узнали на улице', ['recognition61', 'notice61']),
          mile: cls('Вам 35', ['notice61']),
          book: cls('Книга закончена · «Сад»', ['respondBlock61', 'notice61'])
        };
        // Запись приглашения не пишется — и метка решения не садится на чужую запись.
        const head = s.log[0], tag0 = JSON.stringify(head?.decision24 || null);
        time277++;
        try { offerPublic61({ id: 'w-27536', country: s.country, duration: 10, progress: 10 }, 'finearts'); } finally { time277--; }
        out.same = s.log[0] === head; out.tag = JSON.stringify(head?.decision24 || null) !== tag0;
        out.notice = life61().notices.some(q => q.sourceTask === 'w-27536');
        // Обрезка: 300 закрытых пунктов → последние 100 закрытых и все открытые.
        const z = life61(); const open = z.notices.filter(q => liveNotice61(q)).length;
        for (let i = 0; i < 300; i++) z.notices.unshift({ id: 'life61-old' + i, type: 'recognition', title: 'x', status: 'answered', created: 0, expires: 1 });
        __month();
        out.len = life61().notices.length; out.open = life61().notices.filter(q => liveNotice61(q)).length; out.open0 = open;
        return out;
      });
      check(r && r.pub === 'routine' && r.iv === 'routine', '15. приглашение на открытие выставки и на интервью — без записи (только итог)', r);
      check(r && r.rec === 'sketch', '15. «Вас узнали на улице» — зарисовка', r);
      check(r && r.mile === 'must' && r.book === 'must', '15. вехи и прочие notice61 — обязательные, как были', r);
      check(r && r.same && !r.tag && r.notice, '15. пункт есть, записи нет, чужая запись без метки решения', r);
      check(r && (BASE ? r.len > 300 : r.len <= 110) && r.open >= r.open0, '15. life61().notices — открытые и последние 100 закрытых', r);
      check(!errors.length, '15. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 16 (J1). Переезд семьи ребёнком: без «Жилищная договоренность закончилась» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'rs', age: '0', seed: 52 });
      const r = await ev(pg, () => {
        __months(1); __grow(9); __months(1);
        const parent = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role) && p.id === s.housing.occupant) || s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role));
        if (!parent) return { skip: 'нет родителя' };
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) p.privateCash = Math.max(p.privateCash || 0, 1e7);
        const n0 = s.log.length, head = s.log[0];
        beginFamilyMove17(parent, 'de');
        const m = s.family17?.familyMove; if (m) m.roll = 0;
        for (let i = 0; i < 8 && s.country === 'rs'; i++) __month();
        const i = s.log.indexOf(head);
        const logs = s.log.slice(0, i < 0 ? 20 : i).map(e => e.title);
        return { to: s.country, logs, mode: s.housing.mode, host: s.housing.occupant === parent.id, age: s.age };
      });
      check(r && r.to === 'de' && r.logs.includes('Семья переехала'), '16. ребёнок 9 лет переехал с семьёй', r);
      check(r && r.to === 'de' && !r.logs.includes('Жилищная договоренность закончилась') && r.mode === 'parents' && r.host, '16. без записи «Жилищная договоренность закончилась», живёт у родителя', r);
      check(!errors.length, '16. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 18–27. Окна и тексты ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        __adult({ age: 30, salary: 2, cashK: 10 });
        const out = {};
        // 18 (L3). «Предложить другое»: нечего предложить — серая с причиной; иначе в окне вариантов «Назад».
        const p = __person('Знакомый', 60, 30, s.gender === 'f' ? 'm' : 'f'); p.orientation = 'bi'; s.orientation = 'bi';
        const q = { type: 'romance', id: p.id, date2755: 'dateWalk' };
        const pick = () => romanceWindow2755(q, p, []).opts.find(o => o.label === 'Предложить другое');
        const keep = p.meetingAfter53; p.meetingAfter53 = s.clock.ticks + 5;
        const grey = pick(); out.grey = { disabled: !!grey?.disabled, hint: grey?.hint || '' };
        p.meetingAfter53 = keep; s.cash = 1e6;
        const ok = pick(); out.ok = { disabled: !!ok?.disabled };
        try { ok.fn(); } catch (e) { out.e = String(e); }
        out.other = { title: $('#modal h2')?.textContent || '', back: [...document.querySelectorAll('#modal .options button')].some(b => /^Назад/.test(b.textContent.trim())) };
        __close();
        // 19 (T2). Встречи с мамой — без свиданий; с другом — как были.
        const mom = s.people.find(x => x.alive && x.role === 'Мать') || __person('Мать', 60, 56, 'f');
        meetingsMenu53(mom.id); out.mom = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim().split('\n')[0]); __close();
        const fr = __person('Друг', 60, 30); meetingsMenu53(fr.id); out.friend = [...document.querySelectorAll('#modal .options button')].map(b => b.textContent.trim()); __close();
        // 20 (T4). «живёт во Франции», «вернулись во Францию».
        out.cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.filter(cc => !toCountry27536[cc] || !where27519[cc]);
        out.into = intoCountry27536('fr'); out.in = inCountry27536('fr');
        const pt = __person('Партнер', 70, 30); pt.country = 'fr'; pt.cohabit = false;
        try { householdMenu54(); out.house = $('#modal').innerText.slice(0, 400); } catch (e) { out.house = 'ERR ' + e.message; } __close();
        pt.role = 'Друг';
        // 21 (T5). Подпись гостя по полу.
        const gf = __person('Друг', 80, 30, 'f'), gk = __person('Знакомый', 40, 30, 'f');
        out.guest = [guestInfo27517(gf).who, guestInfo27517(gk).who];
        // 23 (T8). «Найти действие».
        const find = w => { const d = document.createElement('div'); d.innerHTML = actionResults24(w); return [...d.querySelectorAll('button')].map(b => b.getAttribute('onclick')); };
        out.search = {}; for (const w of ['финансы', 'расходы', 'траты', 'образ жизни', 'желания', 'важные изменения', 'оборудование', 'настройки', 'район']) out.search[w] = find(w).length;
        // 25 (T10). Электромонтёр.
        out.yo = yoText269('Электромонтер · давно хочет пожить в другой стране');
        // 26 (T11). «Поездки и отпуск».
        travelMenu52(); out.travel = $('#modal').innerText; __close();
        // 27. «Важные изменения» без пересказа интерфейса.
        changesMenu68(); out.changes = $('#modal').innerText.slice(0, 300); __close();
        return out;
      });
      check(r && r.grey && (BASE ? false : r.grey.disabled) && /Встреча уже назначена|Следующая встреча — с /.test(r.grey.hint) /* 380: с 273.10 причина с датой — «Следующая встреча — с …» */, '18. «Предложить другое»: ни одной доступной встречи — серая, с причиной', r?.grey);
      check(r && r.ok && !r.ok.disabled && /^Предложить другое · /.test(r.other.title) && r.other.back, '18. в окне вариантов — «Назад»', r?.other);
      check(r && Array.isArray(r.mom) && !r.mom.some(l => /^Свидания|^Близость и время пары/.test(l)) && r.mom.some(l => /^Дружеские встречи/.test(l)), '19. «Встречи» с мамой — без «Свиданий» и «Близости»', r?.mom);
      check(r && Array.isArray(r.friend) && r.friend.some(l => /^Свидания/.test(l)), '19. со взрослым другом «Свидания» на месте', r?.friend);
      check(r && !r.cc.length && r.into === 'во Францию' && r.in === 'во Франции', '20. падеж страны: таблицы на все 25 стран, «во Францию», «во Франции»', r);
      check(r && /живёт во Франции/.test(r.house || '') && !/в Франция/.test(r.house || ''), '20. «Быт и договорённости»: «живёт во Франции»', r?.house);
      check(r && /^подруга/.test(r.guest[0]) && /знакомая/.test(r.guest[1]), '21. выбор гостей: «подруга», «знакомая»', r?.guest);
      const miss = r?.search ? Object.entries(r.search).filter(([, n]) => !n).map(([w]) => w) : ['?'];
      check(!miss.length, '23. «Найти действие» находит: финансы, расходы, траты, образ жизни, желания, важные изменения, оборудование, настройки, район', miss);
      check(r && r.yo === 'Электромонтёр · давно хочет пожить в другой стране', '25. «Электромонтёр» с ё на экране', r?.yo);
      check(r && /дней отпуска|дня отпуска|день отпуска/.test(r.travel) && !/Игровая шкала|Цены условные|накопленных рабочих дней/.test(r.travel), '26. «Поездки и отпуск»: «N дней отпуска», без «игровой шкалы» и «Цены условные»', r?.travel?.slice(0, 400));
      check(r && !/независимо от открытой вкладки/.test(r.changes), '27. «Важные изменения» — подзаголовок без пересказа интерфейса', r?.changes);
      check(!errors.length, '18–27. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 24, 27. Тексты записей ----------
    {
      const src = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
      check(!/'С '\+p\.name\+' осталось общее воспоминание\.'/.test(src('travel52.js')) && /'Вы и '\+p\.name\+' привезли общие воспоминания\.'/.test(src('travel52.js')), '24. «Поездка осталась в памяти»: «Вы и Имя привезли общие воспоминания.»');
      check(/journeySummary57\(t\.journey57,t\.days\)\.replace\(\/\\\.\$\/,''\)/.test(src('journeys57.js')) && /pets\.length\?'Дорога и питомцы':'Дорога'/.test(src('journeys57.js')), '27. «Дорога и питомцы»: без «дн..» и «0 ₽ входят», без питомцев — «Дорога»');
      check(/years\(died\.age\)\.replace\(' ','\\u00a0'\)/.test(src('people2731.js')), '27. «в 52 года» в карточке умершего не рвётся');
      check(/' мин в пути'/.test(src('work2732.js')), '27. «Моя работа»: дорога недели и минуты в одну сторону — без двойной «дороги»');
      const cm = src('docs/CLAUDE-full.md');
      check(/275\.36/.test(cm) && /fixes27536/.test(cm), '27. CLAUDE.md: строка о 275.36');
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
