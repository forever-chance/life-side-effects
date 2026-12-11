// Проверки сборки 326 «Книги: приоритет, архив, судьба» (books326-data.js, books326.js; строки в director277-data.js).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify326_books.js
//   BASE=1 — без books326*.js (видно, что проверки ловят старое поведение).  INF=off — без индекса цен 294.
//   DOCS=1 — пересобрать docs/plans/books/texts-326.md из books326-data.js (DOCS=1 … --docs-only — без браузера).
// Что проверяется:
// • подключение (после autonomy325, перед forks306), офлайн-кэш, LIVE_DATA, классы записей и пункта;
// • приоритет: 2/4/8 ч/нед. — разный срок и качество (8 быстрее и лучше, 2 медленнее и хуже), срок на кнопке ≈ факт;
//   прибавка часов у рукописи в работе идёт через gate276;
// • архив: готовую рукопись можно убрать в архив и достать обратно (туда же), рукопись в работе — на паузу; архив не
//   держит место среди пяти; при пяти незавершённых «Достать из архива» серая с причиной; доработка поднимает качество
//   до обещанного на кнопке и пишет «Доработка закончена»;
// • одна репутация: creative27().reputation = вид от 262, при выходе своей прибавки нет, старые очки — в 262 один раз,
//   вышедшая книга — 1 работа в кривой гонорара 262;
// • деньги: договор новой книги по новой формуле, строка «Авторские · «…»» в «Финансах» (at27514(1)) = то, что пришло
//   за месяц (прогноз = факт), monthlyBudget видит её, база налога 266 растёт на столько же; хвост после договора;
// • события (h2752): хит за 10 лет получает издания, переводы, предложение экранизации; разовые деньги — в базе 266;
//   месяц событий не тратит Math.random; пункт «Экранизация · «…»» → окно → опцион оплачен, запись;
// • судьба книги — строка в «Рукописях и публикациях», в «Законченных работах» и раздел в карточке; отрисовка не пишет;
// • книжный клуб: «На обсуждении · вести разговор» → запись «Вели обсуждение · «…»», настроение +1, «Прочитанное»;
// • старое сохранение: s.books326 нет — первый месяц: снимок судьбы вышедших книг, их договор прежний.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1', INF = process.env.INF === 'off';
const TAGS = /<script src="books326(-data)?\.js[^"]*"><\/script>/g;
let pass = 0, fail = 0;
const check = (label, ok, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 600) }));

async function open(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (INF) await ctx.addInitScript(() => { window.__inf294Off = true; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: BASE && rel === 'index.html' ? fs.readFileSync(f, 'utf8').replace(TAGS, '') : rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(e.message));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, errors, ctx };
}
async function life(pg, country) {
  await pg.evaluate(c => {
    if (!document.querySelector('#country')) intro();
    const e = document.getElementById('country'); e.value = c; e.dispatchEvent(new Event('change', { bubbles: true }));
  }, country);
  await pg.click('text=Родиться'); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal(); s.pending = [];
    window.T = {
      writer() { if (typeof beginBlock61 === 'function') beginBlock61 = () => {}; s.age = Math.max(s.age, 30); s.cash = Math.max(s.cash, 5e6); s.clock.running = false; s.clock.fatigue = 0; s.illness = null; s.mood = 60; path16().experience.skills.media = 60; },
      // Месяц рукописей с постоянным темпом недели (1): так срок зависит только от приоритета.
      bookMonth(n = 1, pace = 1) { const pp = planPace276; planPace276 = () => pace; try { for (let i = 0; i < n; i++) { s.clock.ticks++; creativeMonth27(); } } finally { planPace276 = pp; } },
      book(title, hours = 4, scale = 12) { const p = createBook27(title, 'Роман', scale); if (p) p.hours = hours; return p; },
      ready(title, q = 60) { const p = T.book(title); p.progress = p.scale; p.status = 'ready'; p.quality = q; p.history.push({ tick: s.clock.ticks, text: 'Рукопись завершена' }); return p; },
      // Выход у издателя с заданными бросками (аудитория = рынок·80 + репутация·0,1 + качество·0,1).
      publish(p, market = .9, critics = .8, self = false) { p.status = 'ready'; submitBook27(p.id, self); p.roll = 0; p.marketRoll = market; p.criticsRoll = critics; p.due = s.clock.ticks + 1; T.bookMonth(1); return p; },
      modal() { return $('#modal').innerText.replace(/\s+/g, ' '); },
      close() { if ($('#modal').open) closeModal(); },
      rnd(fn) { const r0 = Math.random; let n = 0; Math.random = () => { n++; return r0(); }; try { fn(); } finally { Math.random = r0; } return n; },
      logs(re) { return s.log.filter(e => re.test(e.title)); }
    };
  });
}

(async () => {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (process.env.DOCS === '1') {
    const vm = require('vm'), ctx = {}; vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'books326-data.js'), 'utf8') + ';this.T=books326T;this.C=books326Cfg;', ctx);
    const lines = ['# 326 «Книги» — тексты для владелицы', '', 'Собрано из books326-data.js (`DOCS=1 node tools/verify326_books.js`). {T} — название книги, {S} — студия, {M} — сумма, {L} — язык, {C} — «в Польше», {D} — дата.', ''];
    const walk = (o, key) => { if (typeof o === 'string') lines.push('- `' + key + '` — ' + o); else if (Array.isArray(o)) { if (o.every(x => typeof x === 'string') && o.length === 2) lines.push('- `' + key + '` — **' + o[0] + '** · ' + o[1]); else o.forEach((x, i) => walk(x, key + '.' + i)); } else for (const [k, v] of Object.entries(o)) walk(v, key ? key + '.' + k : k); };
    walk(ctx.T, '');
    fs.writeFileSync(path.join(ROOT, 'docs/plans/books/texts-326.md'), lines.join('\n') + '\n');
    console.log('docs/plans/books/texts-326.md — ' + lines.length + ' строк');
    if (process.argv.includes('--docs-only')) process.exit(0);
  }
  if (!BASE) {
    const order = ORD.scripts(idx), i = order.indexOf('books326.js'), d = order.indexOf('books326-data.js'), a = order.indexOf('autonomy325.js'), f = order.indexOf('forks306.js'), b = order.indexOf('bootstrap61.js');
    check('0. подключение: books326-data.js, books326.js — после autonomy325, перед forks306/bootstrap61', a >= 0 && d > a && i === d + 1 && f > i && ORD.tail(order, i, b), { a, d, i, f, bad: ORD.bad(order, i, b) });
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check('0. офлайн: файлы в offline-assets.json, кэш поднят', assets.includes('books326.js') && assets.includes('books326-data.js') && /life-offline-317\.(6[6-9]|[7-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')));
    check('0. text_audit видит данные (LIVE_DATA)', /'books326-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')));
  }
  const browser = await chromium.launch();
  const { pg, errors, ctx } = await open(browser);
  await life(pg, 'de');

  if (BASE) {
    const r = await ev(pg, () => {
      T.writer(); const ps = [2, 4, 8].map(h => T.book('Книга ' + h, h)); const out = {};
      for (let k = 0; k < 30; k++) { T.bookMonth(1); for (const p of ps) if (p.status === 'ready' && !out[p.hours]) out[p.hours] = k + 1; }
      return out;
    });
    check('BASE: без файлов приоритет не меняет срок (старое поведение)', !r.error && r[2] === r[4] && r[4] === r[8], r);
    await ctx.close(); await browser.close(); console.log(`\n${pass} ok, ${fail} FAIL`); process.exit(fail ? 1 : 0);
  }

  // 0. Классы записей и пункта.
  const r0 = await ev(pg, () => ({
    a: ['Допечатка · «Х»', 'Новое издание · «Х»', 'Перевод · «Х»', 'Права на экранизацию · «Х»', 'Опцион истёк · «Х»', 'Фильм по книге · «Х»', 'Доработка закончена · «Х»'].map(t => recordClass277(t, 'Творчество', false)),
    lead: recordClass277('Вели обсуждение · «Х»', 'Занятия', false, ['clubMonth19']), cd: cooldownOf277('Перевод · «Х»'), notice: noticeClass277.film326
  }));
  check('0. записи судьбы книги — «ответ» без «раз в полгода»; «Вели обсуждение» — обычное и в месяце клуба; пункт — обычный', !r0.error && r0.a.every(c => c === 'answer') && r0.lead === 'ordinary' && r0.cd === 0 && r0.notice === 'ordinary', r0);

  // 1. Приоритет: срок и качество.
  const r1 = await ev(pg, () => {
    T.writer(); const ps = [2, 4, 8].map(h => T.book('Срок ' + h, h)), out = { fc: {}, m: {}, q: {} };
    for (const p of ps) out.fc[p.hours] = fc326(p, p.hours);
    const pp = planPace276; planPace276 = () => 1; try { for (const p of ps) out.fc[p.hours] = fc326(p, p.hours); } finally { planPace276 = pp; }
    for (let k = 0; k < 30; k++) { T.bookMonth(1); for (const p of ps) if (p.status === 'ready' && !out.m[p.hours]) { out.m[p.hours] = k + 1; out.q[p.hours] = p.quality; } }
    out.err = window.__errors326 || [];
    return out;
  });
  check('1. приоритет: 8 ч/нед. быстрее 4, 4 быстрее 2 (12 мес. при 4 ч)', !r1.error && r1.m[8] < r1.m[4] && r1.m[4] < r1.m[2] && r1.m[4] === 12, r1);
  check('1. приоритет: качество 8 ч выше 4, 4 выше 2', !r1.error && r1.q[8] > r1.q[4] && r1.q[4] > r1.q[2], r1.q);
  check('1. срок на кнопке = факт (тем же темпом)', !r1.error && [2, 4, 8].every(h => r1.fc[h].months === r1.m[h]), r1);

  // 1б. Прибавка часов у рукописи в работе — через окно «Неделя не сходится» (gate276); убавка — сразу.
  const r1b = await ev(pg, () => {
    const p = T.book('Часы', 4), keep = gate276; let asked = null;
    gate276 = item => { asked = item; return false; };
    try { setPri326(p.id, 8); } finally { gate276 = keep; }
    const h8 = p.hours; asked?.go(); const after = p.hours;
    setPri326(p.id, 2); T.close();
    return { asked: asked && { hours: asked.hours, area: asked.area }, h8, after, low: p.hours };
  });
  check('1б. 4 → 8 ч: спрашивает неделю (+4 ч, планы), часы меняются только после «Взять»; 8 → 2 — сразу', !r1b.error && r1b.asked?.hours === 4 && r1b.asked.area === 'plans' && r1b.h8 === 4 && r1b.after === 8 && r1b.low === 2, r1b);

  // 2. Архив и доработка.
  const r2 = await ev(pg, () => {
    T.writer(); const out = {};
    s.creative27.projects = [];
    const ps = [1, 2, 3, 4, 5].map(i => T.ready('Готовая ' + i, 50));
    out.full = createBook27('Шестая', 'Роман', 12) === null;
    archive326(ps[0].id); T.close();
    out.arch = ps[0].status; out.from = ps[0].arch326?.from;
    const six = createBook27('Шестая', 'Роман', 12); out.six = !!six;
    bookMenu27(ps[0].id); out.cardFull = T.modal(); T.close();
    archive326(six.id); T.close(); out.sixArch = six.status;
    restore326(six.id); T.close(); out.sixBack = six.status;
    bookMenu27(ps[0].id); out.cardFull2 = T.modal(); T.close();
    archive326(ps[1].id); T.close();
    restore326(ps[0].id); T.close(); out.back = ps[0].status;
    // Доработка
    s.creative27.projects = []; const p = T.ready('Черновик', 40);
    const plan = revPlan326(p); out.plan = plan;
    const keep = gate276; gate276 = () => true; try { revise326(p.id); } finally { gate276 = keep; } T.close();
    out.revSt = p.status; out.scale = p.scale;
    const n0 = T.logs(/^Доработка закончена/).length;
    for (let k = 0; k < 12 && p.status !== 'ready'; k++) T.bookMonth(1);
    out.q = p.quality; out.after = p.status; out.rec = T.logs(/^Доработка закончена/).length - n0; out.recText = T.logs(/^Доработка закончена/)[0]?.text;
    out.err = window.__errors326 || [];
    return out;
  });
  check('2. пять готовых рукописей закрывают шестую; в архиве — освобождают место', !r2.error && r2.full && r2.arch === 'abandoned' && r2.from === 'ready' && r2.six, r2);
  check('2. при пяти незавершённых «Достать из архива» — с причиной', !r2.error && /Достать из архива.*Незавершённых уже пять/.test(r2.cardFull) && /Достать из архива.*Незавершённых уже пять/.test(r2.cardFull2), r2.cardFull2?.slice(0, 700));
  check('2. из архива — туда, где была: готовая — готовой, в работе — на паузу', !r2.error && r2.back === 'ready' && r2.sixArch === 'abandoned' && r2.sixBack === 'paused', r2);
  check('2. доработка: в работу, масштаб +2…6, качество до обещанного, запись «Доработка закончена»', !r2.error && r2.plan.ok && r2.revSt === 'active' && r2.scale >= 14 && r2.scale <= 18 && r2.after === 'ready' && Math.abs(r2.q - r2.plan.qT) < .01 && r2.q > 40 && r2.rec === 1, r2);

  // 3. Одна репутация.
  const r3 = await ev(pg, () => {
    T.writer(); s.creative27.projects = []; creative47().works = []; const out = {};
    s.reputation262 = { literature: { value: 1.6, last: s.clock.ticks, awards: {} } };
    const p = T.publish(T.ready('Репутация', 70));
    out.view = s.creative27.reputation; out.rep = s.reputation262.literature.value; out.st = p.status;
    creative47();
    out.count = workCount262('literature');
    return out;
  });
  check('3. creative27().reputation — вид от 262 (1,6 → 30), выход книги 262 не двигает', !r3.error && r3.st === 'published' && r3.view === 30 && r3.rep === 1.6, r3);
  check('3. вышедшая книга — 1 работа в кривой 262', !r3.error && r3.count === 1, r3);

  // 4. Деньги: договор, строка «Авторские», прогноз = факт, monthlyBudget, налог.
  const r4 = await ev(pg, () => {
    T.writer(); s.creative27.projects = []; const out = {};
    s.reputation262 = { literature: { value: 1, last: s.clock.ticks, awards: {} } };
    const p = T.publish(T.ready('Деньги', 70), .85, .7);
    out.total = p.contract.total; out.v = p.contract.v326; out.aud = p.audience;
    const W = c().wage, a = p.audience / 100;
    out.want = Math.round(W * (books326Cfg.money.base + books326Cfg.money.k * Math.pow(a, books326Cfg.money.pow)));
    out.line = at27514(1, () => lines27514().inc.find(l => l.id === 'book326:' + p.id)?.v || 0);
    out.mb = monthlyBudget().books326 || 0;
    const tax0 = tax266().creative, i0 = p.income;
    T.bookMonth(1);
    out.paid = p.income - i0; out.tax = tax266().creative - tax0;
    out.tail = (p.seg326 || []).find(g => g.k === 'tail');
    // Конец договора: хвост приходит сразу следующим месяцем, строка его видит.
    p.paidMonths = 24; out.tailLine = at27514(1, () => lines27514().inc.find(l => l.id === 'book326:' + p.id)?.v || 0);
    out.tailWant = p.seg326.find(g => g.k === 'tail')?.t0 === s.clock.ticks + 1 ? p.seg326.find(g => g.k === 'tail').total / 36 : 0;
    return out;
  });
  check('4. договор новой книги — по новой формуле', !r4.error && r4.v === 1 && Math.abs(r4.total - r4.want) <= 1, r4);
  check('4. строка «Авторские» (через месяц) = пришло за месяц = база налога 266; monthlyBudget видит', !r4.error && r4.line > 0 && Math.abs(r4.line - r4.paid) < .01 && Math.abs(r4.tax - r4.paid) < .01 && Math.abs(r4.mb - r4.line) < .01, r4);
  check('4. хвост после договора (аудитория от 50): строка с первого месяца после договора', !r4.error && r4.tail && r4.tail.m === 36, r4.tail);

  // 5. Хит за 10 лет: издания, переводы, экранизация; разовое в базе 266; без Math.random; пункт и окно.
  const r5 = await ev(pg, () => {
    T.writer(); s.creative27.projects = []; const out = {};
    s.reputation262 = { literature: { value: 2.4, last: s.clock.ticks, awards: {} } };
    const p = T.publish(T.ready('Хит', 85), .97, .95), fp = books326Cfg.film.p;
    out.aud = p.audience; out.crit = p.critics;
    let rnd = 0, film = null;
    for (let k = 0; k < 130; k++) {
      s.clock.ticks++; books326Cfg.film.p = k >= 40 && !p.film326 ? .5 : fp; // предложение экранизации — к четвёртому году
      rnd += T.rnd(() => { eventsBook326(p, s.clock.ticks); paySegs326(p, s.clock.ticks); });
      if (p.film326?.st === 'offer' && !film) {
        film = { items: decisionItems24().filter(i => i.ref?.kind === 'film326').map(i => i.title) };
        openDecision24('film326', p.id); film.win = T.modal();
        const c0 = s.cash, t0 = tax266().creative; filmAnswer326(p.id, true); film.paid = s.cash - c0; film.tax = tax266().creative - t0; film.st = p.film326.st; T.close();
      }
    }
    books326Cfg.film.p = fp; out.rnd = rnd; out.film = film; out.segs = (p.seg326 || []).map(g => g.k + (g.lang ? ':' + g.lang : ''));
    out.recs = s.log.filter(e => /^(Допечатка|Новое издание|Перевод|Права на экранизацию|Опцион|Фильм по книге) · /.test(e.title)).map(e => e.title + ' — ' + e.text);
    out.fate = fateLine326(p);
    out.err = window.__errors326 || [];
    return out;
  });
  check('5. хит за 10 лет: переиздание и перевод, предложение экранизации', !r5.error && r5.segs.some(k => /^(paper|anniv)/.test(k)) && r5.segs.some(k => /^tr:/.test(k)) && r5.film, r5);
  check('5. события и выплаты не тратят Math.random', !r5.error && r5.rnd === 0, r5.rnd);
  check('5. пункт «Экранизация · «…»» → окно с опционом; опцион оплачен, база 266 растёт', !r5.error && r5.film && /^Экранизация · «Хит»$/.test(r5.film.items[0]) && /Продать опцион/.test(r5.film.win) && r5.film.paid > 0 && Math.abs(r5.film.tax - r5.film.paid) < .01 && ['option', 'film', 'lapsed'].includes(r5.film.st), r5.film);
  check('5. записи судьбы без мусора', !r5.error && r5.recs.length >= 2 && r5.recs.every(t => !/undefined|NaN|\{[A-Z]\}/.test(t)), r5.recs);
  check('5. строка судьбы: вышла, продано, издания, переводы', !r5.error && /вышла в .* · продано около [\d\s\u00a0\u202f]+ экз\./.test(r5.fate) && /переводы: /.test(r5.fate), r5.fate);
  check('5. ошибок в коде 326 нет', !r5.error && !r5.err.length, r5.err);

  // 6. Отрисовка не пишет: списки, карточки (все состояния), законченные работы, пункт, клуб.
  const r6 = await ev(pg, () => {
    T.writer(); const out = {};
    const snap = () => JSON.stringify(s);
    T.book('В работе'); const ps = s.creative27.projects;
    // Прежние функции заводят своё при первом вызове (creative47() — работы готовых рукописей): прогрев.
    creative47(); if (typeof completedWorks60 === 'function') { completedWorks60(); T.close(); } at27514(1, lines27514); decisionItems24(); monthlyBudget();
    out.dirty = [];
    const step = (name, fn) => { const a = snap(); fn(); T.close(); if (snap() !== a) out.dirty.push(name); };
    step('booksMenu27', () => { booksMenu27(); out.list = T.modal(); });
    for (const p of ps) step('bookMenu27 ' + p.status, () => bookMenu27(p.id));
    if (typeof completedWorks60 === 'function') step('completedWorks60', () => { completedWorks60(); out.works = [...document.querySelectorAll('#modal .fate326')].map(e => e.textContent); });
    step('lines', () => at27514(1, lines27514)); step('items', () => decisionItems24()); step('fate', () => ps.map(fateLine326)); step('read', () => readMenu326());
    step('archMenu', () => archMenu326()); step('budget', () => monthlyBudget());
    out.pure = !out.dirty.length;
    return out;
  });
  check('6. отрисовка «Рукописей», карточек, «Законченных работ», строк «Финансов» ничего не пишет', !r6.error && r6.pure, r6);
  check('6. в «Законченных работах» у книги — строка судьбы', !r6.error && (r6.works || []).some(t => /вышла в /.test(t)), r6.works);

  // 7. Книжный клуб: вести разговор.
  const r7 = await ev(pg, () => {
    T.writer(); const out = {};
    const type = Object.keys(clubsCatalog19).find(t => clubsCatalog19[t].hobby === 'literature' || clubsCatalog19[t].reading53);
    const m = { id: 'club326', type, status: 'active', country: s.country, city: residenceCity(), sessions: 0, joined: s.clock.ticks };
    clubState19().memberships.push(m);
    clubProgramMonth245(m); // первый месяц: книга выбрана, чтение
    clubStanceMenu326('club326'); out.win = T.modal();
    const lead = [...document.querySelectorAll('#modal button')].find(b => /вести разговор/.test(b.textContent)); lead?.click(); T.close();
    out.stance = m.club326;
    const mood0 = s.mood, n0 = T.logs(/^Вели обсуждение/).length;
    s.clock.ticks++; clubProgramMonth245(m);
    out.mood = s.mood - mood0; out.rec = T.logs(/^Вели обсуждение/).length - n0;
    out.read = read326().length;
    return out;
  });
  check('7. книжный клуб: «вести разговор» → запись «Вели обсуждение», настроение +1, книга в «Прочитанном»', !r7.error && /вести разговор/.test(r7.win) && r7.stance === 'lead' && r7.mood === 1 && r7.rec === 1 && r7.read >= 1, r7);

  // 8. Старое сохранение: без s.books326, своя репутация книг и вышедшая книга до 326.
  const r8 = await ev(pg, () => {
    T.writer(); const out = {};
    delete s.books326; s.reputation262 = {};
    s.creative27.reputation = 20;
    const p = T.ready('Старая', 60); p.status = 'published'; p.released = s.clock.ticks - 5; p.critics = 50; p.audience = 40;
    p.contract = { months: 24, total: 1234, country: s.country }; p.paidMonths = 5; p.payments = [];
    T.bookMonth(1);
    out.rep = s.reputation262.literature?.value; out.total = p.contract.total; out.fate = !!p.fate326; out.mig = !!s.books326?.mig;
    return out;
  });
  check('8. старое сохранение: очки репутации книг — в 262 (20 → 1,4), договор прежний, снимок судьбы', !r8.error && Math.abs(r8.rep - 1.4) < 1e-9 && r8.total === 1234 && r8.fate && r8.mig, r8);

  check('9. ошибок на странице нет', errors.length === 0, errors.slice(0, 5));
  await ctx.close(); await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
