// Проверки сборки 275.43 «Близкие на расстоянии» (fixes27543.js).
//   node tools/verify27543_distance.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27543.js: окно встреч для человека в другом городе снова столбец серых кнопок,
//   мысль о друге далеко ведёт в него; проверки того, что делает fixes27543.js, падают. Человек в своём городе — как было.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27543\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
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

// Окно: заголовок, текст, кнопки (подпись без подсказки, серая ли, подсказка).
const GRAB = `window.__grab = () => {
  const m = $('#modal'); if (!m || !m.open) return null;
  return { title: (m.querySelector('h2,h3')?.textContent || ''), text: m.innerText,
    btns: [...m.querySelectorAll('button')].filter(b => b.textContent.trim() !== '×').map(b => ({ label: (b.childNodes[0]?.textContent || b.textContent).trim(), all: b.textContent, disabled: b.disabled })) };
};
window.__click = (re) => { const b = [...$('#modal').querySelectorAll('button')].find(b => new RegExp(re).test(b.textContent)); if (!b) return false; b.click(); return true; };
window.__thought = (src, p, extra = {}) => { const st = thoughts2771(), t = tick2771(); st.cur = { src, key: src + ':' + p.id, pid: p.id, text: 'Мысль о человеке', t, seen: t, exp: t + 2, id: 'th-v' + t + src + p.id, c0: contact2771(p), ...extra }; return st.cur.id; };
window.__far = (p, cc, city) => { p.country = cc || s.country; p.city18 = city || cities[p.country].find(x => x !== residenceCity()); return p; };`;

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27543.js');
      check(i > order.indexOf('prefs2772.js') && i > order.indexOf('traits2772.js') && i > order.indexOf('thoughts2771.js') && i > order.indexOf('fixes27536.js') && i > order.indexOf('meetings53.js') && i > order.indexOf('social255.js') && i > order.indexOf('fixes27527.js') && i > order.indexOf('visits62.js') && order[i + 1] === 'fixes27539.js' && order.slice(i + 2, order.indexOf('bootstrap61.js')).every(f => /^(fixes2757[0134](-data)?|fixes2738(-data)?|mortality2581(-data)?|fixes2943(-data)?|fixes2739(-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|fixes275[456]\d(-data)?|twins287(-data)?|business2861?(-data)?|[a-z]+(28[4-9]|29\d|2831|3\d\d)(-[a-z]+)?)\.js$/ /* 283.1 */.test(f)) /* 275.42: между ними — точечные 2754x; 287: и двойня */, '0. fixes27543.js — после мыслей, характера, встреч и друзей 275.27, перед fixes27539.js и bootstrap61.js', order.slice(i - 2, i + 3));
      check(/fixes27543\.js\?v=275\.43/.test(INDEX_RAW), '0. index.html: ?v=275.43 у fixes27543');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27543.js') && !/\s/.test(assets.trim()) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: fixes27543.js, одна строка, по алфавиту');
      check(!/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, 'fixes27543.js'), 'utf8')), '0. без lookbehind');
      const cm = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
      check(/275\.43/.test(cm) && /fixes27543/.test(cm), '0. CLAUDE.md: абзац о 275.43');
      const ch = fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8');
      check(/^СБОРКА 275\.43/m.test(ch) /* 275.41: выше могут стоять другие */, '0. CHANGES-275.txt: раздел 275.43');
    }

    const { pg, ctx, errors } = await page(browser, { country: 'rs' });
    await pg.evaluate(GRAB);
    await ev(pg, () => { __adult({ age: 34 }); __calm(); __months(6); });

    // ---------- 1. Подруга в другом городе: окно без столбца серых, рабочие действия ----------
    const r1 = await ev(pg, () => {
      const p = __far(__person('Друг', 70, 34, 'f'));
      window.__fid = p.id;
      meetingsMenu53(p.id); const w = __grab(); __close();
      return { w, city: p.city18, why: meetingWhy53(p, 'cinema') };
    });
    const w1 = (r1 && r1.w) || { btns: [], text: '' };
    const grey = w1.btns.filter(b => b.disabled);
    check(w1.btns.length && !grey.length, '1. окно для подруги в другом городе — без серых кнопок', w1.btns);
    check(!w1.btns.some(b => /^(Сходить в кино|Собраться на настолки|Приготовить ужин вместе|Позвать к себе|Дружеские встречи)/.test(b.label)), '1. очных встреч кнопками нет', w1.btns.map(b => b.label));
    check(w1.btns.some(b => b.label === 'Написать') && w1.btns.some(b => b.label === 'Созвониться') && w1.btns.some(b => b.label === 'Съездить в гости · ' + r1.city), '1. есть «Написать», «Созвониться», «Съездить в гости · Город»', w1.btns.map(b => b.label));
    check(w1.text.includes('живёт в другом городе: ' + r1.city + '.') && /когда окажетесь в одном городе/.test(w1.text), '1. строка — где человек живёт (город именительным) и одна строка про очные встречи', w1.text.slice(0, 300));
    check(!/Нужны живой собеседник/.test(w1.text), '1. нет «Нужны живой собеседник и один город»', w1.text.slice(0, 300));
    check(Array.isArray(r1.why) && r1.why.some(x => /живёт в другом городе$/.test(x)) && !r1.why.some(x => /Нужны живой собеседник/.test(x)), '1. причина серой встречи (где видна) — «Имя живёт в другом городе»', r1.why);

    // ---------- 2. «Написать»: контакт без встречи, раз в месяц; архив ----------
    const r2 = await ev(pg, () => {
      const p = living(__fid), t = s.clock.ticks;
      p.contactTick05 = t - 5; if (p.social17) p.social17.last = t - 5;
      const c0 = contactTick27527(p), pers0 = p.personal27527 || 0, bond0 = p.bond, h0 = s.clock.tasks.length;
      meetingsMenu53(p.id); const ok = __click('^Написать');
      const c1 = contactTick27527(p), bond1 = p.bond, toastText = document.querySelector('#toast,.toast')?.textContent || '';
      meetingsMenu53(p.id); const again = (__grab()?.btns || []).find(b => b.label === 'Написать'); __close();
      // Знакомая в архиве (3 года без контакта): «Написать» — прежний writeOld27527, из архива возвращается.
      const q = __far(__person('Знакомый', 55, 34, 'f')); q.since27527 = t - 60; q.contactTick05 = t - 50; q.lastVisit = s.year - 5; if (q.social17) q.social17.last = t - 50;
      const archBefore = archived27527(q);
      meetingsMenu53(q.id); const qBtn = (__grab()?.btns || []).find(b => b.label === 'Написать'); __click('^Написать'); __close();
      return { ok, c0, c1, t, bond0, bond1, pers0, pers1: p.personal27527 || 0, tasks: s.clock.tasks.length - h0, again, toastText, archBefore, archAfter: archived27527(q), qBtn, qc: contactTick27527(q) };
    });
    check(r2.ok && r2.c0 < r2.t && r2.c1 === r2.t, '2. «Написать» — последний контакт сейчас (contactTick27527)', r2);
    check(r2.pers1 === r2.pers0 && r2.tasks === 0, '2. «Написать» — без встречи (счётчик 275.27 не растёт) и без дела в расписании', r2);
    check(r2.bond1 === r2.bond0 + 1, '2. не общались 3+ месяца — близость +1', r2);
    check(r2.again && r2.again.disabled && /уже писали/.test(r2.again.all), '2. второй раз в тот же месяц — серая «В этом месяце вы уже писали»', r2.again);
    check(/^(Вы переписывались до ночи\.|\S.* (ответила|прислала) .+\.)$/.test(r2.toastText) && !/[<>|]|вы написали|ответил |прислал /.test(r2.toastText), '2. ответ — короткой подсказкой, имя подлежащим, глагол по полу (подруга — «ответила»)', r2.toastText);
    check(r2.archBefore && !r2.archAfter && r2.qc === r2.t && r2.qBtn && !r2.qBtn.disabled, '2. знакомая в архиве: «Написать» (writeOld27527) возвращает из архива', r2);

    // ---------- 3. Мысль о друге далеко: рабочие кнопки, контакт снимает мысль ----------
    const r3 = await ev(pg, () => {
      const p = __far(__person('Друг', 70, 34, 'm')), t = s.clock.ticks;
      p.contactTick05 = t - 14; p.lastVisit = s.year - 2; if (p.social17) p.social17.last = t - 14;
      const id = __thought('friend', p);
      const acts = acts2771(thoughts2771().cur).map(o => ({ label: o.label, disabled: !!o.disabled }));
      openThought2771(id); const w = __grab();
      const c0 = contactTick27527(p); __click('^Написать');
      const after = { cur: thoughts2771().cur, c: contactTick27527(p) };
      // Связались не из мысли (окно «Общение»), а мысль висит: снимается, как раньше (still2771 / contactAfter2771).
      const q = __far(__person('Друг', 70, 34, 'f')); q.contactTick05 = t - 14; q.lastVisit = s.year - 2; if (q.social17) q.social17.last = t - 14;
      __thought('friend', q); const cur2 = thoughts2771().cur;
      const before = valid2771(cur2); meetingsMenu53(q.id); __click('^Написать'); const still = valid2771(cur2); thoughts2771().cur = null; __close();
      return { acts, w, c0, after, t, before, still };
    });
    check(r3.acts && r3.acts.length && r3.acts.every(a => !a.disabled) && r3.acts.some(a => a.label === 'Написать') && r3.acts.some(a => a.label === 'Созвониться'), '3. мысль о друге далеко — «Написать» и «Созвониться», не окно встреч', r3.acts);
    check(r3.w && !r3.w.btns.some(b => b.disabled), '3. в окне мысли нет серых кнопок', r3.w?.btns);
    check(r3.after && r3.after.cur === null && r3.after.c === r3.t && r3.c0 < r3.t, '3. «Написать» из мысли — контакт, мысль снята', r3);
    check(r3.before === true && r3.still === false, '3. написали из окна «Общение» — висящая мысль о человеке снимается (still2771)', r3);

    // ---------- 4. Мысль о сыне в другой стране: «Созвониться» — дело, разговор состоялся, звонок без платы ----------
    const r4 = await ev(pg, () => {
      const p = __far(__person('Сын', 70, 22, 'm'), 'fr', cities.fr[1]), t = s.clock.ticks;
      p.contactTick05 = t - 6; p.lastVisit = s.year - 1; if (p.social17) p.social17.last = t - 6;
      const made = candidateList2771().filter(c => c.src === 'child' && c.key === 'child:' + p.id);
      const id = __thought('child', p);
      const acts = acts2771(thoughts2771().cur).map(o => ({ label: o.label, disabled: !!o.disabled, hint: o.hint }));
      openThought2771(id); __click('^Созвониться');
      const task = s.clock.tasks.find(x => x.kind === 'talk' && x.targetId === p.id);
      const info = { cur: thoughts2771().cur, task: task ? { call: task.call27543, h: task.hours, d: task.duration, label: task.label } : null };
      if (!task) return { made: made.length, acts, info };
      // Завершение дела: деньги не списываются (у прежнего дела без отметки списались бы 1,5% стоимости жизни).
      task.progress = task.duration; const cash0 = s.cash; finishTask(task);
      const cash1 = s.cash, c1 = contactTick27527(p);
      const log = s.log.slice(0, 5).map(e => e.title);
      // Для сравнения — прежнее дело «Наладить разговор» без отметки.
      const q = __far(__person('Дочь', 70, 22, 'f'), 'fr', cities.fr[1]);
      assign('talk', q.id); const tq = s.clock.tasks.find(x => x.kind === 'talk' && x.targetId === q.id); tq.progress = tq.duration;
      const cash2 = s.cash; finishTask(tq); const cash3 = s.cash;
      return { made: made.length, acts, info, cash0, cash1, c1, t: s.clock.ticks, log, plain: cash2 - cash3, cost: c().cost * .015 };
    });
    check(r4.made === 1, '4. мысль о сыне за границей появляется (candidateList2771)', r4.made);
    check(r4.acts && r4.acts.length === 2 && r4.acts.every(a => !a.disabled) && r4.acts[0].label === 'Созвониться' && /^Съездить в гости · /.test(r4.acts[1].label), '4. мысль о ребёнке далеко — «Созвониться», «Съездить в гости · Город»', r4.acts);
    check(r4.info && r4.info.cur === null && r4.info.task && r4.info.task.call === true && r4.info.task.h === 3 && r4.info.task.d === 2, '4. «Созвониться» — прежнее дело «Наладить разговор» (2 мес., 3 ч/нед.) с отметкой звонка, мысль снята', r4.info);
    check(Number.isFinite(r4.cash0) && Math.abs(r4.cash1 - r4.cash0) < 1e-6 && r4.c1 === r4.t && (r4.log || []).includes('Разговор состоялся'), '4. разговор состоялся, контакт записан, звонок за границу без платы', r4);
    check(Number.isFinite(r4.plain) && Math.abs(r4.plain - r4.cost) < 1e-6, '4. прежнее дело без отметки списывает как раньше (1,5% стоимости жизни)', { plain: r4.plain, cost: r4.cost });

    // ---------- 5. Поездка: та же, что «В гости», цена в подсказке = цена окна поездки ----------
    const r5 = await ev(pg, () => {
      const p = living(__fid);
      meetingsMenu53(p.id); const b = (__grab()?.btns || []).find(x => /^Съездить в гости/.test(x.label));
      __click('^Съездить в гости'); const w = __grab(); __close();
      const d = { country: p.country, city: p.city18, days: travelDays52(p.country).includes(3) ? 3 : 7, comfort: 'standard', companion: null, party53: [], pay53: 'all', visit62: p.id };
      return { b, title: w?.title, text: w?.text || '', price: money(travelQuote52(d)) };
    });
    check(r5.b && r5.b.all.includes(r5.price) && /^Поездка · /.test(r5.title || '') && r5.text.includes(r5.price), '5. «Съездить в гости» — окно поездки, цена в подсказке та же, что в окне', r5);

    // ---------- 6. Другая страна: строка и причина ----------
    const r6 = await ev(pg, () => {
      const p = __far(__person('Мать', 70, 66, 'f'), 'fr', cities.fr[1]);
      meetingsMenu53(p.id); const w = __grab(); __close();
      return { w, why: meetingWhy53(p, 'cinema'), city: p.city18 };
    });
    check(r6.w && r6.w.text.includes('во Франции: ' + r6.city + '.') && !r6.w.btns.some(b => b.disabled), '6. другая страна — «… живёт во Франции: Город.», серых нет', r6.w?.text?.slice(0, 200));
    check(Array.isArray(r6.why) && r6.why.some(x => /живёт во Франции$/.test(x)), '6. причина серой встречи — «Имя живёт во Франции»', r6.why);

    // ---------- 7. Человек в своём городе — прежнее окно встреч и прежняя кнопка мысли ----------
    const r7 = await ev(pg, () => {
      const p = __person('Друг', 70, 34, 'f');
      meetingsMenu53(p.id); const w = __grab(); __close();
      meetingList255(p.id, false); const list = __grab(); __close();
      __thought('friend', p); const acts = acts2771(thoughts2771().cur).map(o => o.label); thoughts2771().cur = null;
      return { w, list, acts, contact: thoughtLabels2771.contact };
    });
    check(r7.w && /^Встречи · /.test(r7.w.title) && r7.w.btns.some(b => b.label === 'Дружеские встречи'), '7. в своём городе — прежнее окно «Встречи · Имя»', r7.w);
    check(r7.list && r7.list.btns.some(b => b.label === 'Сходить в кино' && !b.disabled), '7. в своём городе кино доступно', r7.list?.btns);
    check(r7.acts && r7.acts.length === 1 && r7.acts[0] === r7.contact, '7. мысль о друге в своём городе — прежнее «Связаться»', r7.acts);

    // ---------- 8. Умерший — окна нет; партнёр далеко — и «кто к кому переедет» ----------
    const r8 = await ev(pg, () => {
      const p = __far(__person('Друг', 70, 34, 'm')); p.alive = false;
      meetingsMenu53(p.id); const dead = __grab(); __close();
      return { dead };
    });
    check(r8.dead === null, '8. умерший — окна нет', r8);

    // ---------- 9. Полгода с делами на расстоянии — без NaN ----------
    const r9 = await ev(pg, () => {
      const p = living(__fid); if (typeof call27543 === 'function') call27543(p.id); else assign('talk', p.id);
      __months(6);
      const bad = [];
      for (const q of s.people) for (const k of ['bond', 'contactTick05']) if (q[k] != null && !Number.isFinite(q[k])) bad.push(q.name + ':' + k);
      for (const k of ['cash', 'mood', 'health']) if (!Number.isFinite(s[k])) bad.push(k);
      return { bad };
    });
    check(r9.bad && !r9.bad.length, '9. полгода — без NaN', r9);
    check(!errors.length, '1–9. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();

    // ---------- 10. Подросток: без поездки ----------
    const { pg: pg2, ctx: ctx2, errors: err2 } = await page(browser, { country: 'de', age: '15', seed: 27543 });
    await pg2.evaluate(GRAB);
    const r10 = await ev(pg2, () => {
      __grow(15);
      const p = __far(__person('Друг', 70, 15, 'f'));
      meetingsMenu53(p.id); const w = __grab(); __close();
      return { w };
    });
    check(r10.w && !r10.w.btns.some(b => /^Съездить/.test(b.label)) && r10.w.btns.some(b => b.label === 'Написать') && !r10.w.btns.some(b => b.disabled) && /написать или созвониться\./.test(r10.w.text), '10. в 15 лет — «Написать», «Созвониться», без поездки', r10.w);
    check(!err2.length, '10. без ошибок страницы', err2.slice(0, 3));
    await ctx2.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
