// Проверки сборки 296 «Мысли-паттерны и цели» (goals296.js, тексты goals296-data.js, классы записей — director277-data.js).
// Без сервера:  node tools/verify296_goals.js        BASE=1 — без goals296*.js (видно, что проверки ловят старое поведение)
// 0. Подключение: goals296-data.js и goals296.js — после мыслей 277.1 и fixes27563.js, перед bootstrap61.js; в офлайн-списке.
// 1. Мысль одной темы три раза за окно — «повторяется»: в окне «Опять …» и «Сделать целью · …», в списке «Мысль · снова».
//    Реже (за окном) — нет; мысли о людях в темы не идут.
// 2. «Сделать целью»: цель в профиле и в окне «Цели» (карточка 273, шаг — кнопка в существующее окно), мысль уходит;
//    отрисовка (профиль, окно, список) ничего не пишет в s; больше трёх целей — нельзя (серая с причиной).
// 3. Сбылось — запись «Цель достигнута · …» (важное) и настроение +8 один раз; срок вышел, стала невозможной, отпустили —
//    настроение −3 один раз, запись «Цель не сбылась · …» / «Цель отпущена · …» (ответ); дальше ничего не горчит.
// 4. «Год без сигарет»: пауза привычки сразу; сорвались — не сбылась; год без — сбылась.
// 5. Деньги цель не трогает; случайные числа игры не тратятся.
// 6. Старое сохранение без s.goals296 открывается, состояние заводится только мыслью темы; продолжение жизни целей не несёт.
// 7. Попутно 296: «давно не ездили» приходит (раньше travel52().lastEnd ставился каждый месяц, и мысль не наступала).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 300) }; } };
const strip = html => html.replace(/<script src="goals296(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 296 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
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
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if (s.clock.yearDue) { s.pending = []; rollYear(); } s.pending = []; if ($('#modal').open) closeModal(); };
    window.__person = (role, bond = 60, age = s.age) => { const p = person(role, age, undefined, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (p.inner) { p.inner.trust = 60; p.inner.strain = 0; } return p; };
    // Мысль появляется, как в месяце: open2771 (со всеми обёртками), тик — текущий.
    window.__think = (th) => { const st = thoughts2771(); st.cur = null; return open2771(st, { text: 'Тест', ...th }, s.clock.ticks); };
    window.__labels = () => [...document.querySelectorAll('#modal button')].map(b => (b.firstChild?.textContent || '').trim()).filter(Boolean);
    window.__click = (re) => { const b = [...document.querySelectorAll('#modal .options button, #modal button')].find(b => re.test((b.firstChild?.textContent || '').trim())); if (!b) return false; b.click(); return true; };
    window.__noOwn = () => { window.__ownStub = []; ownedEnterprises168 = () => window.__ownStub; };
  });
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 0. Подключение ----------
  {
    // Стенды: шаблон работника из calibrate_death.js (283.1: ${WORK_UNTIL}) подставлен в Node, а не уходит в браузер сырым
    const eb = fs.readFileSync(path.join(ROOT, 'tools', 'event_bench.js'), 'utf8');
    const body = (eb.match(/function policyCode\(\) \{([\s\S]*?)\n\}/) || [])[1] || '';
    let W = ''; try { W = new Function('fs', 'path', 'ROOT', body)(fs, path, ROOT).WORKER; } catch (e) { W = 'ERR ' + e.message; }
    check(W.length > 100 && !W.includes('${'), '0. POLICY=full стендов (event_bench, goals296_bench): подстановки шаблона посчитаны', W.slice(0, 120));
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const order = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
    const d = order.indexOf('goals296-data.js'), g = order.indexOf('goals296.js'), b = order.indexOf('bootstrap61.js');
    check(d > 0 && g === d + 1 && g < b && order.indexOf('fixes27563.js') < d && order.indexOf('thoughts2771.js') < d && order.indexOf('fixes27536.js') < d,
      '0. goals296-data.js, goals296.js — после мыслей 277.1 и fixes27563.js, перед bootstrap61.js', order.slice(Math.max(0, d - 2), b + 1));
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('goals296.js') && assets.includes('goals296-data.js'), '0. новые файлы — в offline-assets.json');
    check(/goals296-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools', 'text_audit.py'), 'utf8')), '0. тексты целей — в LIVE_DATA text_audit');
  }

  {
    const { pg, ctx, errors } = await page(browser);
    await born(pg, 'es', '18');
    await pg.evaluate(() => { s.age = 32; s.cash = 1e6; for (let i = 0; i < 2; i++) __month(); __noOwn(); });

    // 1. Паттерн: три раза за окно
    const a = await ev(pg, () => {
      const out = {};
      delete s.goals296;
      const t0 = s.clock.ticks;
      const biz = { src: 'business', key: 'business:', type: Object.keys(enterpriseTypes152)[0] };
      __think(biz); out.p1 = !!__think && !!s.thoughts2771.cur?.pat296;
      s.clock.ticks += 12; __think(biz); out.p2 = !!s.thoughts2771.cur?.pat296;
      s.clock.ticks += 12; const cur = __think(biz); out.p3 = cur?.pat296 || null;
      const items = decisionItems24(); out.note = items.find(i => i.ref.kind === 'thought2771')?.note || '';
      openDecision24('thought2771', cur.id); out.text = $('#modal p')?.textContent || ''; out.labels = __labels();
      closeModal();
      // Редко — нет: три раза за 30 лет при окне поездки 42 мес.
      const trav = { src: 'travel', key: 'travel:' };
      __think(trav); s.clock.ticks += 50; __think(trav); s.clock.ticks += 50; const c2 = __think(trav); out.rare = c2?.pat296 || null;
      // О людях — не тема
      const f = __person('Друг', 70); const fr = { src: 'friend', key: 'friend:' + f.id, pid: f.id };
      for (let i = 0; i < 3; i++) { __think(fr); s.clock.ticks += 2; }
      out.friendKeys = Object.keys(s.goals296?.seen || {}).filter(k => /friend|Друг/.test(k));
      s.thoughts2771.cur = null;
      return out;
    });
    check(!BASE && a.p1 === false && a.p2 === false && a.p3 === 'business', '1. своё дело третий раз за 2 года — мысль повторяется (раньше — нет)', a);
    check(a.note === 'Мысль · снова', '1. в «Ожидают ответа» — «Мысль · снова»', a.note);
    check(/«Тест» (Опять|И снова)/.test(a.text) && a.labels?.some(l => /^Сделать целью · Своё дело$/.test(l)) && a.labels?.at(-1) === 'Отмахнуться', '1. в окне мысли — «Опять …» и «Сделать целью · Своё дело» перед «Отмахнуться»', a);
    check(!BASE && a.rare === null, '1. реже окна (раз в 4 года) — не повторяется', a.rare);
    check(!BASE && a.friendKeys?.length === 0, '1. мысли о людях в темы не идут', a.friendKeys);

    // 2. Сделать целью из окна мысли; отрисовка ничего не пишет
    const b = await ev(pg, () => {
      const out = {};
      const biz = { src: 'business', key: 'business:' };
      const cur = __think(biz); out.pat = cur?.pat296;
      openDecision24('thought2771', cur.id);
      const cash0 = s.cash;
      out.clicked = __click(/^Сделать целью · Своё дело$/);
      out.cur = s.thoughts2771.cur;
      out.goals = (s.goals296?.list || []).map(g => g.kind + ':' + g.status);
      out.cash = s.cash - cash0;
      return out;
    });
    await pg.waitForTimeout(50);
    const b2 = await ev(pg, () => {
      const out = {};
      out.title = $('#modal h2')?.textContent || ''; out.kind = $('#modal')?.dataset?.kind273 || $('#modal [data-kind]')?.dataset?.kind || '';
      out.labels = __labels(); out.html = $('#modal')?.innerText || '';
      closeModal();
      const before = JSON.stringify(s);
      const prof = profile05(); render(); goalsMenu296(); decisionItems24(); closeModal();
      out.same = before === JSON.stringify(s);
      out.prof = /Цели[\s\S]*Своё дело[\s\S]*Цели и мечты/.test(prof.replace(/<[^>]+>/g, ' '));
      return out;
    });
    check(b.clicked && b.cur === null && b.goals?.join() === 'business:active' && b.cash === 0, '2. «Сделать целью» — цель поставлена, мысль ушла, денег не тронуто', b);
    check(b2.title === 'Цели' && b2.labels?.some(l => /^Открыть своё дело$/.test(l)) && b2.labels?.some(l => /^Отпустить цель · Своё дело$/.test(l)), '2. окно «Цели»: шаг — кнопка «Открыть своё дело», «Отпустить цель»', b2);
    check(b2.prof, '2. в профиле — блок «Цели» со своим делом и кнопкой «Цели и мечты»', b2);
    check(b2.same, '2. профиль, окно «Цели» и список ничего не пишут в сохранение');

    // Мысль темы, которая уже цель: «Ваша цель», без кнопки
    const c = await ev(pg, () => {
      const cur = __think({ src: 'business', key: 'business:' });
      openDecision24('thought2771', cur.id); const out = { text: $('#modal p')?.textContent || '', labels: __labels(), note: decisionItems24().find(i => i.ref.kind === 'thought2771')?.note };
      closeModal(); s.thoughts2771.cur = null; return out;
    });
    check(/Это ваша цель с /.test(c.text) && !/Шаг к ней/.test(c.text) && !c.labels?.some(l => /^Сделать целью/.test(l)), '2. мысль о цели — «Это ваша цель с …» (кнопки шага в окне нет — и «Шаг к ней» нет), без «Сделать целью»', c);

    // Больше трёх — нельзя
    const d = await ev(pg, () => {
      const out = {};
      setGoal296('hobby', 'hobby', {}); setGoal296('love', 'love', {});
      out.n = active296().length; out.kinds = active296().map(g => g.kind);
      const tr = { src: 'travel', key: 'travel:' };
      for (let i = 0; i < 3; i++) { s.clock.ticks += 6; __think(tr); }
      const cur = s.thoughts2771.cur; out.pat = cur?.pat296; s.clock.ticks -= 18;
      openDecision24('thought2771', cur.id);
      const b = [...document.querySelectorAll('#modal button')].find(b => /^Сделать целью · Поездка/.test(b.firstChild?.textContent || ''));
      out.disabled = !!b?.disabled; out.hint = b?.querySelector('small')?.textContent || '';
      closeModal();
      out.set = !!setGoal296('travel', 'travel', {});
      s.thoughts2771.cur = null;
      return out;
    });
    check(d.n === 3 && d.pat === 'travel' && d.disabled && /Уже 3 цели/.test(d.hint) && d.set === false, '2. четвёртая цель — серая «Уже 3 цели …»', d);

    // 3. Сбылось / не сбылось / отпустили
    const e = await ev(pg, () => {
      const out = {}, log0 = s.log.length; out.start = active296().map(g => g.kind + ':' + g.until + ':' + s.clock.ticks);
      const r0 = (() => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; })();
      s.mood = 50; s.clock.ticks++; window.__ownStub = [{ id: 'bz' }];
      goalsMonth296();
      out.done = s.goals296.closed[0]?.status; out.mood = s.mood;
      out.rec = s.log.find(x => /^Цель достигнута · Своё дело$/.test(x.title)); out.cls = typeof recordClass277 === 'function' ? recordClass277('Цель достигнута · Своё дело', 'Цели', false, [], null) : '';
      window.__ownStub = [];
      // срок вышел: «Занятие по душе» — год
      const hob = active296().find(g => g.kind === 'hobby'); out.mid = s.goals296.closed.map(g => g.kind + ':' + g.how); if (!hob) return out;
      s.mood = 50; s.clock.ticks = hob.until; goalsMonth296(); out.fail = s.goals296.closed[0]?.status; out.moodFail = s.mood;
      out.recFail = s.log.find(x => /^Цель не сбылась · Занятие по душе$/.test(x.title))?.text || '';
      s.clock.ticks++; goalsMonth296(); out.moodAfter = s.mood;
      // отпустили из окна
      s.mood = 50; goalsMenu296(); out.dropBtn = __click(/^Отпустить цель · Встретить своего человека$/);
      out.moodDrop = s.mood; out.recDrop = !!s.log.find(x => /^Цель отпущена · Встретить своего человека$/.test(x.title));
      out.left = active296().length;
      out.rand = r0();
      out.clsFail = typeof recordClass277 === 'function' ? recordClass277('Цель не сбылась · Поездка', 'Цели', false, [], null) : '';
      if ($('#modal').open) closeModal();
      return out;
    });
    check(e.done === 'done' && e.mood === 58 && e.rec && e.cls === 'important', '3. своё дело открыто — «Цель достигнута · Своё дело» (важное), настроение +8', e);
    check(e.fail === 'failed' && e.moodFail === 47 && e.recFail && e.moodAfter === 47, '3. срок вышел — «Цель не сбылась», настроение −3 один раз', e);
    check(e.dropBtn && e.moodDrop === 47 && e.recDrop && e.left === 0 && e.clsFail === 'answer', '3. «Отпустить цель» — −3, запись «Цель отпущена»; не сбылась — ответ', e);
    check(e.rand === 0, '5. случайные числа игры не тратятся (проверка месяца, запись, окно)', e.rand);

    // Стала невозможной: партнёр ушёл
    const f = await ev(pg, () => {
      const out = {};
      const P = __person('Партнер', 70); P.cohabit = false; P.country = 'fr'; P.city18 = cities.fr[0];
      const g = setGoal296('together:' + P.id, 'together', { pid: P.id }); out.set = !!g;
      s.mood = 50; P.role = 'Бывший партнер'; P.alive = true;
      s.clock.ticks++; goalsMonth296();
      out.st = s.goals296.closed[0]?.status; out.how = s.goals296.closed[0]?.how; out.mood = s.mood;
      out.rec = s.log.find(x => /^Цель не сбылась · Жить вместе$/.test(x.title))?.text || '';
      return out;
    });
    check(f.set && f.st === 'failed' && f.how === 'gone' && f.mood === 47 && /Отношения закончились/.test(f.rec), '3. цель стала невозможной (пара распалась) — разово горчит', f);

    // 4. Год без сигарет
    const h = await ev(pg, () => {
      const out = {}, hs = habits78();
      hs.smoke.strength = 2; hs.smoke.used = s.clock.ticks - 1; delete hs.smoke.mode;
      for (let i = 0; i < 3; i++) { s.clock.ticks += 4; __think({ src: 'tempt', key: 'tempt', kind: 'smoke' }); }
      out.pat = s.thoughts2771.cur?.pat296;
      const g = setGoal296('quit:smoke', 'quit', { habit: 'smoke' }); out.mode = hs.smoke.mode; out.name = name296(g);
      s.clock.ticks += 3; useHabit78('smoke'); s.mood = 50; s.clock.ticks++; goalsMonth296();
      out.fail = s.goals296.closed[0]?.status; out.mood = s.mood; out.closed = s.goals296.closed.slice(0, 3).map(g => g.kind + ':' + g.how + ':' + g.end);
      const g2 = setGoal296('quit:smoke', 'quit', { habit: 'smoke' });
      s.clock.ticks = g2.until; s.mood = 50; goalsMonth296(); out.done = s.goals296.closed[0]?.status; out.mood2 = s.mood;
      out.rec = s.log.find(x => x.title === 'Цель достигнута · Год без сигарет')?.text;
      s.thoughts2771.cur = null;
      return out;
    });
    check(h.pat === 'quit:smoke' && h.mode === 'pause' && h.name === 'Год без сигарет', '4. соблазн три раза — тема «Год без сигарет», цель ставит паузу', h);
    check(h.fail === 'failed' && h.mood === 47 && h.done === 'done' && h.mood2 === 58 && h.rec, '4. сорвались — не сбылось; год без — сбылось', h);

    // 7. Попутно: «давно не ездили»
    const t = await ev(pg, () => {
      const out = {}; const st = thoughts2771();
      s.cash = 1e7; st.since = s.clock.ticks - 40; travel52().lastEnd = s.clock.ticks; travel52().trips = travel52().trips || [];
      out.cand = candidates2771().some(c => c.src === 'travel');
      travel52().trips.push({ id: 'tr296', status: 'completed', closed: s.clock.ticks - 2, departed: s.clock.ticks - 2, days: 5 });
      out.after = candidates2771().some(c => c.src === 'travel');
      out.end = tripEnd2771();
      return out;
    });
    check(t.cand === true && t.after === false, '7. «давно не ездили» приходит, после настоящей поездки — нет (lastEnd больше не мешает)', t);

    // 8. По проверке 296
    const v = await ev(pg, () => {
      const out = {}, T = s.clock.ticks;
      // 8.1 Прощание и повод родни — не «поездка»
      const ft = familyTravel53(); ft.invitations = ft.invitations || [];
      ft.invitations.push({ id: 'inv-fun296', funeral27523: true, status: 'accepted' }, { id: 'inv-occ296', occasion54: 'occ1', status: 'accepted' });
      const e0 = tripEnd2771();
      travel52().trips.push({ id: 'tr-fun296', status: 'completed', closed: T, departed: T, days: 3, invite53: 'inv-fun296' }, { id: 'tr-occ296', status: 'completed', closed: T, departed: T, days: 3, invite53: 'inv-occ296' });
      out.trip = [e0, tripEnd2771()];
      // 8.2 Другое жильё: вторая аренда в том же районе; переезд к партнёру
      const H = s.housing, keep = JSON.stringify(H);
      Object.assign(H, { active: true, mode: 'rent', propertyId: null, occupant: null, listing41: { id: 'L1-296' } });
      let g = setGoal296('home', 'home', { op: 'rent', area: H.area }); out.homeSet = !!g;
      H.listing41 = { id: 'L2-296' }; s.clock.ticks++; goalsMonth296(); out.home2 = s.goals296.closed[0]?.kind + ':' + s.goals296.closed[0]?.status;
      H.listing41 = { id: 'L3-296' }; g = setGoal296('home', 'home', {});
      const P = __person('Партнер', 70); P.cohabit = true;
      Object.assign(H, { mode: 'host', occupant: P.id, listing41: null }); s.clock.ticks++; goalsMonth296();
      out.homeHost = s.goals296.closed[0]?.kind + ':' + s.goals296.closed[0]?.status;
      // шаг «Жильё» — с районом мысли
      const calls = []; const hs0 = housingSearch41, hf0 = typeof housingFilter27525 === 'function' ? housingFilter27525 : null;
      housingSearch41 = op => calls.push(['search', op]); housingFilter27525 = (k, v) => calls.push([k, v]);
      step296({ kind: 'home', ctx: { op: 'buy', area: 'Город|3' } }).fn(); out.step = calls;
      housingSearch41 = hs0; if (hf0) housingFilter27525 = hf0;
      Object.assign(s.housing, JSON.parse(keep));
      P.role = 'Бывший партнер';
      // 8.3 Давняя привычка — не тема; регулярная — тема с первой «это уже привычка»
      const hb = habits78(); hb.drink = { strength: 0, used: s.clock.ticks - 240 };
      out.oldHabit = theme296({ src: 'tempt', kind: 'drink' });
      hb.drink = { strength: 3, used: s.clock.ticks, years261: 2 }; if (s.goals296.rest) delete s.goals296.rest['quit:drink']; delete s.goals296.seen['quit:drink'];
      const hcur = __think({ src: 'habit', key: 'habit:drink', kind: 'drink' }); out.habitPat = hcur?.pat296;
      openDecision24('thought2771', hcur.id); out.habitText = $('#modal p')?.textContent || ''; out.habitLabels = __labels(); closeModal(); s.thoughts2771.cur = null;
      // 8.4 Соблазн при цели «год без» — без «Шаг к ней»
      hb.smoke = { strength: 2, used: s.clock.ticks - 1 };
      const qg = setGoal296('quit:smoke', 'quit', { habit: 'smoke' }); out.quitSet = !!qg;
      const tc = __think({ src: 'tempt', key: 'tempt', kind: 'smoke' });
      openDecision24('thought2771', tc.id); out.temptText = $('#modal p')?.textContent || ''; out.temptLabels = __labels(); closeModal(); s.thoughts2771.cur = null;
      // у занятия кнопка шага («Клубы и секции») в окне мысли есть — тогда «Шаг к ней»
      setGoal296('hobby', 'hobby', {});
      const hc = __think({ src: 'hobby', key: 'hobby:' }); openDecision24('thought2771', hc.id);
      out.hobText = $('#modal p')?.textContent || ''; out.hobStep = [...document.querySelectorAll('#modal button')].some(b => (b.firstChild?.textContent || '').trim() === 'Клубы и секции' && !b.disabled);
      closeModal(); s.thoughts2771.cur = null;
      for (const x of active296()) close296(x, 'drop', { quiet: true });
      // 8.5 Смерть партнёра — тихо
      const Q = __person('Партнер', 70); Q.cohabit = false; Q.country = 'fr'; Q.city18 = cities.fr[0];
      for (const p of s.people) if (p !== Q && p.role === 'Партнер') p.role = 'Бывший партнер';
      const tg = setGoal296('together:' + Q.id, 'together', { pid: Q.id }); out.togSet = !!tg;
      const m0 = s.mood, n0 = s.log.length; Q.alive = false; s.clock.ticks++; goalsMonth296();
      out.death = { st: s.goals296.closed[0]?.status, dm: s.mood - m0, rec: s.log.slice(0, s.log.length - n0).some(e => /^Цель /.test(e.title)) };
      // 8.6 Подписи: без работы — «Найти работу»; ребёнок — «Стать родителем»; блок профиля помнит раскрытие
      const job0 = s.job; s.job = null;
      out.workLabel = setOpt296('work', 'work', {}).label; s.job = job0;
      out.kidsGoal = word296('kids', {}, 'goal');
      setGoal296('hobby', 'hobby', {});
      try { localStorage.setItem('life296-open', '0'); } catch (e) {}
      out.closedBox = !/goals296-box" open/.test(goalsHTML296());
      try { localStorage.removeItem('life296-open'); } catch (e) {}
      out.openBox = /goals296-box" open/.test(goalsHTML296());
      return out;
    });
    check(v.trip?.[0] === v.trip?.[1], '8.1 поездка на прощание и на повод родни — не «поездка» (цель и «давно не ездили»)', v.trip ?? v);
    check(v.homeSet && v.home2 === 'home:done' && v.homeHost === 'home:done', '8.2 другое жильё: вторая аренда в том же районе и переезд к партнёру — сбылось', v);
    check(JSON.stringify(v.step) === JSON.stringify([['search', 'buy'], ['area', 'Город|3']]), '8.2 шаг «Посмотреть жильё» — с видом и районом мысли', v.step);
    check(v.oldHabit === null && v.habitPat === 'quit:drink' && v.habitLabels?.includes('Сделать целью · Год без алкоголя') && !/Опять/.test(v.habitText), '8.3 давняя привычка — не тема; «это уже привычка» — сразу «Сделать целью»', v);
    check(v.quitSet && /Это ваша цель с /.test(v.temptText) && !/Шаг к ней/.test(v.temptText) && v.temptLabels?.includes('Закурить'), '8.4 соблазн при цели «год без» — «Это ваша цель с …» без «Шаг к ней»', v);
    check(v.hobStep === true && /Шаг к ней — кнопкой ниже/.test(v.hobText), '8.4 есть кнопка шага в окне — «Шаг к ней» (занятие)', v);
    check(v.togSet && v.death?.st === 'failed' && v.death.dm === 0 && v.death.rec === false, '8.5 смерть партнёра — цель «Жить вместе» закрыта тихо: без записи и горечи', v.death ?? v);
    check(v.workLabel === 'Сделать целью · Найти работу' && v.kidsGoal === 'Стать родителем' && v.closedBox && v.openBox, '8.6 подписи «Найти работу», «Стать родителем»; блок «Цели» помнит раскрытие в браузере', v);
    check(!errors.length, 'ошибок нет', errors);
    await ctx.close();
  }

  // ---------- 6. Старое сохранение, продолжение ----------
  {
    const { pg, ctx, errors } = await page(browser, { seed: 2961 });
    await born(pg, 'nl', '18');
    await pg.evaluate(() => { s.age = 30; for (let i = 0; i < 2; i++) __month(); delete s.goals296; save(); if (typeof flushSave264 === 'function') flushSave264(); });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
    await helpers(pg);
    const o = await ev(pg, () => {
      const out = {};
      render(); profile05(); out.none = !s.goals296;
      for (let i = 0; i < 6; i++) __month();
      out.age = s.age; out.ok = !s.goals296 || Array.isArray(s.goals296.list);
      // продолжение жизни — цели не переходят
      setGoal296('hobby', 'hobby', {});
      const b = __person('Брат', 70, 28);
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {} save();
      out.cont = continueAs274(b.id); if ($('#modal').open) closeModal();
      out.goalsAfter = s.goals296 ? (s.goals296.list || []).length : 0;
      return out;
    });
    check(o.none && o.ok && o.age >= 30, '6. старое сохранение без s.goals296 открывается, отрисовка его не заводит', o);
    check(o.cont && o.goalsAfter === 0, '6. продолжение жизни целей не несёт', o);
    check(!errors.length, 'старое сохранение: ошибок нет', errors);
    await ctx.close();
  }

  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail${BASE ? ' (BASE=1 — без goals296*.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
