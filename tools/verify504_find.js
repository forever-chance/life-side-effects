// Проверки сборки 504 «Найденное животное как история» (find504-data.js, find504.js, find504-win.js).
//   node tools/verify504_find.js            — с индексом цен 294
//   INF=off node tools/verify504_find.js    — без индекса
//   BASE=1 — index.html без файлов 504: проверки того, что они делают, падают.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const strip = h => h.replace(/<script src="find504(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX_OFF = strip(INDEX_RAW);
const INDEX = BASE ? INDEX_OFF : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };

async function page(browser, { seed = 50401, country = 'de', index = INDEX, flag = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(f => { if (f) window.__find504On = true; }, flag);
  await det.install(ctx, { seed });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(([seed, country]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', 'f'); set('name', '');
    // Счётчики Date.now и Math.random — заново прямо перед «Родиться», в том же вызове: между двумя pg.evaluate таймеры
    // страницы под нагрузкой успевали сдвинуть Date.now, и зерно жизни (раздел 1 — побайтовая сверка) расходилось.
    if (window.__detBirth) __detBirth(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; try { if (s.director277?.g) s.director277.g.held = []; } catch (e) {} };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); __close();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __close(); }
    };
    // Месяц и окно 504 этого месяца (без чужих окон в очереди).
    window.__m504 = () => {
      __month();
      const c = s.find504?.cur; if (!c) return null;
      s.find504.mt = null; c.q = null; s.pending = [];
      find504.month();
      return s.pending.find(q => q.type === 'find504') || null;
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__adult = () => {
      __grow(34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 2);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 30; s.illness = null;
    };
    window.__labels = () => [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0].textContent.trim());
    window.__btn = l => [...document.querySelectorAll('#modal .options button')].find(b => b.childNodes[0].textContent.trim().toLowerCase().startsWith(l.toLowerCase()));
    window.__click = l => { const b = __btn(l); if (!b || b.disabled) return false; b.click(); return true; };
    window.__info = l => { const b = __btn(l); return b ? { d: b.disabled, h: b.querySelector('small')?.textContent || '' } : null; };
    window.__stray = (o = {}) => ({ type: 'street79', findId: o.id || 'st1', kind: o.kind || 'cat', art38: petArtFor38(o.kind || 'cat', null, o.id || 'st1'), country: s.country, city: residenceCity(), owner: !!o.owner });
    window.__open = q => { __close(); s.pending = [q]; resolvePending(); };
    window.__openQ = q => { if ($('#modal').open) closeModal(); s.pending = [q]; resolvePending(); };
    window.__last = n => s.log.slice(0, n || 6).map(e => e.title + ' | ' + e.text);
    window.__nan = () => { const bad = []; const w = (o, p, d) => { if (d > 7 || o == null) return; if (typeof o === 'number') { if (!Number.isFinite(o)) bad.push(p); return; } if (typeof o !== 'object') return; for (const k of Object.keys(o)) w(o[k], p + '.' + k, d + 1); }; w(s, 's', 0); return bad.slice(0, 5); };
    // Взять найдёныша: owner и chip задаются тестом (chip — после взятия, в истории).
    window.__take = (o = {}) => {
      s.pets = []; delete petFamily79().find; if (s.find504) s.find504.cur = null;
      __open(__stray(o));
      const ok = __click('Забрать к себе, пока ищут хозяина');
      if ($('#modal').open) closeModal();
      const c = s.find504?.cur;
      if (c && o.chip != null) c.chip = !!o.chip;
      if (c && o.owner != null) c.owner = !!o.owner;
      return ok;
    };
  }, [seed, country]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение и сопровождение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('find504.js'), w = order.indexOf('find504-win.js');
      check(i > 0 && order.indexOf('find504-data.js') === i - 1 && i > order.indexOf('fixes516.js') && i > order.indexOf('pets475.js') && i > order.indexOf('fixes27539.js') && i < order.indexOf('fixes27590-data.js') && require('./order_check').tail(order, i, order.indexOf('fixes27590-data.js')), '0. find504-data.js и find504.js — после fixes516 и 475, перед fixes27590*.js', [i]);
      check(w > 0 && w < order.indexOf('gate277b.js'), '0. find504-win.js — до gate277b.js');
      const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(['find504-data.js', 'find504.js', 'find504-win.js'].every(f => assets.includes(f)) && JSON.stringify(assets) === JSON.stringify([...assets].sort()), '0. offline-assets.json: три файла, порядок сортировки');
      const ver = require('./lib/ver454');
      check(ver.cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 372) && ver.dv(INDEX_RAW, 372), '0. кэш и ?v у director277-data.js — не меньше 317.372');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(/pendingClass277\.find504='answer'/.test(dd) && /fn:'find504'/.test(dd) && /fn:'find504s'/.test(dd), '0. director277-data.js: окно find504 и записи find504/find504s');
      const cm = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(/find504/.test(cm) && /(Текущая сборка — |до неё )504 «/.test(cm.split('\n## ')[0]), '0. CLAUDE.md: раздел и сборка 504 наверху');
      check(fs.existsSync(path.join(ROOT, 'CHANGES-504.txt')), '0. CHANGES-504.txt');
      const ui = fs.readFileSync(path.join(ROOT, 'ui453-data.js'), 'utf8');
      check(/\['504','Найденное животное как история'/.test(ui), '0. «Что нового»: строка 504');
      const src = fs.readFileSync(path.join(ROOT, 'find504.js'), 'utf8');
      check(!/Math\.random/.test(src) && !/^(let|var) /m.test(src), '0. find504.js: без Math.random и верхних let/var');
    }

    // ---------- 1. Без флага под webdriver — s побайтово как без файлов ----------
    {
      const run = async (index, flag) => {
        const { pg, ctx, errors } = await page(browser, { index, flag, seed: 50411 });
        const r = await ev(pg, () => { __adult(); __take({ id: 'x1', owner: true }); for (let i = 0; i < 4; i++) __month(); return { s: JSON.stringify(s, (k, v) => k === 'savedAt' ? undefined : v), st: petFamily79().find?.status }; });
        if (process.env.DUMP) fs.writeFileSync('/tmp/claude-0/s/219592233906/scratchpad/s504-' + (index === INDEX_OFF ? 'off' : 'on') + '.json', r.s || '');
        await ctx.close(); return { ...r, errors };
      };
      const a = await run(INDEX_OFF, false), b = await run(INDEX_RAW, false);
      check(a.s && a.s === b.s, '1. без window.__find504On жизнь (взяли найдёныша, 4 месяца) — побайтово как без файлов 504', [a.s?.length, b.s?.length, a.error, b.error]);
      check(!a.errors.length && !b.errors.length, '1. ошибок нет', [a.errors, b.errors]);
    }

    const { pg, ctx, errors } = await page(browser);
    // ---------- 2. Забрали: начинается история ----------
    const r2 = await ev(pg, () => {
      __adult();
      __open(__stray({ id: 'a1', owner: true }));
      const out = { hint: __info('Забрать к себе, пока ищут хозяина') };
      __click('Забрать к себе, пока ищут хозяина'); if ($('#modal').open) closeModal();
      const c = s.find504?.cur, pet = s.pets[0];
      out.c = c ? { stage: c.stage, pid: c.pid, owner: c.owner } : null;
      out.pet = pet?.id; out.st = petFamily79().find?.status; out.log = __last(3);
      out.name = pet?.name;
      // Месяц: прежний ответ службы (275.39) не приходит, новых находок нет.
      const rate = streetAnimals79[s.country];
      __month();
      out.after = { pets: s.pets.length, st: petFamily79().find?.status, rate: streetAnimals79[s.country] === rate, found: s.log.slice(0, 8).some(e => /^Хозяин нашёлся$|^Хозяин не нашёлся$/.test(e.title)) };
      return out;
    });
    check(/хозяина будете искать сами/.test(r2.hint?.h || ''), '2. у «Забрать к себе» подсказка: искать будете сами', r2.hint);
    check(r2.c && r2.c.stage === 'search' && r2.c.pid === r2.pet && r2.st === 'story504', '2. взяли — история (stage search), находка 79 — story504', r2);
    check(r2.log.some(l => /^Поиск хозяев \|/.test(l) && l.includes(r2.name) && /искать сами/.test(l)), '2. запись «Поиск хозяев» своими словами', r2.log);
    check(r2.after && r2.after.pets === 1 && r2.after.st === 'story504' && !r2.after.found && r2.after.rate, '2. через месяц ответ службы 275.39 не пришёл, животное у вас, streetAnimals79 возвращён', r2.after);

    // ---------- 3. Поиск: всё сразу, чип — хозяин нашёлся; вернуть ----------
    const r3 = await ev(pg, () => {
      const out = {};
      __take({ id: 'b1', owner: true, chip: true });
      const q = __m504();
      out.k = q?.k; out.cls = pendingClass277.find504;
      __openQ(q);
      out.title = $('#modal h2')?.textContent; out.labels = __labels();
      out.vetInfo = __info('Сводить к ветеринару');
      const cash0 = s.cash, vet = Math.round(c().cost * cfg504.vet);
      out.clicked = __click('Объявления, группа района');
      out.pay = Math.round(cash0 - s.cash); out.vet = vet;
      out.stage = s.find504.cur?.stage; out.how = s.find504.cur?.ownHow; out.log = __last(2);
      const q2 = __m504();
      out.k2 = q2?.k;
      __openQ(q2);
      out.title2 = $('#modal h2')?.textContent; out.labels2 = __labels(); out.askInfo = __info('Попросить оставить');
      const pid = s.pets[0]?.id, name = s.pets[0]?.name;
      out.back = __click('Вернуть домой');
      out.after = { pets: s.pets.length, cur: s.find504.cur, st: petFamily79().find?.status, rehomed: finance39().rehomed.some(p => p.id === pid),
        reg: (s.pets475?.reg || []).some(r => r.k === 'find504:' + pid && r.how === 'owner'), hist: s.find504.hist.slice(-1)[0]?.how, log: __last(2), name };
      return out;
    });
    check(r3.k === 'search' && r3.cls === 'answer', '3. в месяц после — окно «как искать» (класс ответ)', r3);
    check(/^(Чей он|Чья она)\? · /.test(r3.title || '') && r3.labels?.length === 4, '3. окно «Чей он? · Кличка»: четыре варианта', [r3.title, r3.labels]);
    check(r3.clicked && r3.pay === r3.vet, '3. ветеринар — деньги кнопкой: списано столько, сколько на кнопке', [r3.pay, r3.vet]);
    check(r3.stage === 'owner' && r3.how === 'chip' && r3.log.some(l => /^Ищем хозяина · /.test(l) && /чип есть/.test(l)), '3. чип есть — хозяин нашёлся сразу, запись «Ищем хозяина»', r3);
    check(r3.k2 === 'owner' && /^Хозяин нашёлся · /.test(r3.title2 || '') && /согласится — \d+%/.test(r3.askInfo?.h || ''), '3. окно «Хозяин нашёлся»: «Вернуть домой» и «Попросить оставить» с шансом', [r3.k2, r3.title2, r3.askInfo]);
    check(r3.back && r3.after.pets === 0 && r3.after.cur == null && r3.after.st === 'returned' && r3.after.rehomed && r3.after.reg && r3.after.hist === 'back', '3. «Вернуть домой» — животное ушло (sendBack27539), реестр 475 «owner», история закрыта', r3.after);
    check(r3.after?.log?.some(l => /^Хозяин нашёлся · /.test(l) && /прожил/.test(l) && /по чипу/.test(l)), '3. запись-итог: сколько прожил у вас и как нашёлся хозяин', r3.after?.log);

    // ---------- 4. «Попросить оставить» — число на кнопке = исход ----------
    const r4 = await ev(pg, () => {
      const out = [];
      for (const id of ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']) {
        __take({ id, owner: true, chip: true });
        let q = __m504(); __openQ(q); __click('Сводить к ветеринару');
        q = __m504(); __openQ(q);
        const c = s.find504.cur, p = s.pets[0], pr = find504.keepOdds(c, p), roll = h2752('504|keep|' + c.id + '|' + c.ownT);
        const shown = +((__info('Попросить оставить')?.h || '').match(/(\d+)%/) || [])[1];
        __click('Попросить оставить');
        out.push({ want: roll < pr, kept: s.pets.length === 1, shown, n: Math.round(pr * 100), how: s.find504.hist.slice(-1)[0]?.how, log: s.log[0]?.title });
      }
      return out;
    });
    check(Array.isArray(r4) && r4.every(x => x.want === x.kept && x.shown === x.n), '4. «Попросить оставить»: исход = бросок h2752 по ключу, процент на кнопке = шанс', r4);
    check(Array.isArray(r4) && r4.every(x => x.kept ? x.how === 'keepOwner' && /^Остаётся у вас · /.test(x.log) : x.how === 'backNo' && /^Хозяин нашёлся · /.test(x.log)), '4. согласился — «Остаётся у вас», нет — животное вернулось', r4);

    // ---------- 5. Хозяина нет: сцена привыкания, решение, пристроить знакомым ----------
    const r5 = await ev(pg, () => {
      const out = { titles: [] };
      const fr = __person('Друг', 80, 34, 'f'); fr.role = 'Друг';
      __take({ id: 'd1', owner: false });
      let q = __m504(); __openQ(q); __click('Расклеить объявления');
      for (let i = 0; i < 6 && s.find504.cur; i++) {
        q = __m504(); if (!q) continue;
        __openQ(q); out.titles.push(q.k + ':' + $('#modal h2')?.textContent);
        if (q.k === 'decide') { out.labels = __labels(); break; }
        const b = [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled); b?.click();
      }
      const c = s.find504.cur, pid = s.pets[0]?.id;
      out.months = s.clock.ticks - c.t0;
      const lab = out.labels?.find(l => /^Пристроить знакомым · /.test(l)) || '';
      const pr = giveOdds475(fr, { kind: c.kind }), roll = h2752('504|give|' + c.id + '|' + fr.id + '|0');
      out.want = roll < pr; out.lab = lab;
      __click(lab);
      out.moved = !s.pets.some(p => p.id === pid);
      out.npc = (s.estates58?.pets || []).some(a => a.owner === fr.id && a.pet?.id === pid);
      out.still = !!s.find504.cur; out.modal = $('#modal').open; out.log = __last(2);
      if (out.still) { __click('Оставить насовсем'); out.keep = { cur: s.find504.cur, how: s.find504.hist.slice(-1)[0]?.how, pets: s.pets.length, log: __last(1) }; }
      return out;
    });
    check(r5.titles?.some(t => /^adapt:/.test(t)) && r5.titles?.some(t => /^decide:Хозяин не нашёлся · /.test(t)), '5. по дороге — сцена привыкания, потом «Хозяин не нашёлся»', r5.titles);
    check(r5.months >= 2 && r5.months <= 6, '5. история длится 2–6 месяцев', r5.months);
    check(r5.labels?.[0] === 'Оставить насовсем' && r5.labels.some(l => /^Пристроить знакомым · /.test(l)) && r5.labels.some(l => l === 'Отдать в приют'), '5. решение: оставить, пристроить знакомым, приют', r5.labels);
    check(r5.want ? (r5.moved && r5.npc && !r5.still && r5.log.some(l => /^Новый дом · /.test(l))) : (!r5.moved && r5.still && r5.modal && r5.log.some(l => /^Не смогли взять · /.test(l))), '5. «Пристроить знакомым» — исход = бросок: животное у знакомого (estates58) или отказ и окно снова', r5);
    if (r5.keep) check(r5.keep.cur == null && r5.keep.how === 'keep' && r5.keep.pets === 1 && /^Остаётся у вас · /.test(r5.keep.log[0]) && /хозяин так и не нашёлся/.test(r5.keep.log[0]), '5. «Оставить насовсем» — итог с конкретикой', r5.keep);

    // ---------- 6. Приют ----------
    const r6 = await ev(pg, () => {
      __take({ id: 'e1', owner: false });
      let q = __m504(); __openQ(q); __click('Пока никого не искать');
      const c = s.find504.cur; c.done.adapt = 1; c.done.family = 1; c.decideAt = s.clock.ticks + 1;
      q = __m504(); __openQ(q);
      const pid = s.pets[0]?.id;
      __click('Отдать в приют');
      return { k: q?.k, gone: !s.pets.some(p => p.id === pid), reh: finance39().rehomed.some(p => p.id === pid), reg: (s.pets475?.reg || []).some(r => r.k === 'find504:' + pid && r.how === 'shelter'), st: petFamily79().find?.status, log: __last(1) };
    });
    check(r6.k === 'decide' && r6.gone && r6.reh && r6.reg && r6.st === 'shelter' && /^В приют · /.test(r6.log?.[0] || '') && /хозяина вы не искали/.test(r6.log?.[0] || ''), '6. «Отдать в приют» — реестр 475, находка shelter, запись с тем, как искали', r6);

    // ---------- 7. Семья: партнёр, с которым живёте ----------
    const r7 = await ev(pg, () => {
      const P = __person('Партнер', 80, 34, 'm'); P.role = 'Партнер'; P.cohabit = true; P.married = true; P.city18 = residenceCity();
      const live = typeof livesWith75 === 'function' && livesWith75(P);
      __take({ id: 'f1', owner: false });
      const c = s.find504.cur;
      let q = __m504(); __openQ(q); __click('Пока никого не искать');
      c.done.adapt = 1; c.decideAt = s.clock.ticks + 9;
      q = __m504(); const fk = find504.famKind(c, s.pets[0]);
      __openQ(q);
      const title = $('#modal h2')?.textContent, labels = __labels();
      const b = [...document.querySelectorAll('#modal .options button')][0]; b?.click();
      return { live, k: q?.k, fk: fk?.k, title, labels, done: c.done.family, log: __last(1) };
    });
    check(!r7.live || (r7.k === 'family' && /^(Своё место|Молчаливое согласие|Разговор о найдёныше) · /.test(r7.title || '') && r7.done), '7. партнёр дома — сцена реакции семьи (petView291)', r7);

    // ---------- 8. Без денег — ветеринар серый; NaN; ошибки ----------
    const r8 = await ev(pg, () => {
      __take({ id: 'g1', owner: false });
      const q = __m504(); s.cash = 0; __openQ(q);
      const out = { vet: __info('Сводить к ветеринару'), all: __info('Объявления, группа района'), free: __info('Расклеить объявления') };
      __close(); s.cash = c().cost * 30;
      out.nan = __nan();
      return out;
    });
    check(r8.vet?.d && r8.all?.d && /денег/.test(r8.vet.h) && r8.free && !r8.free.d, '8. без денег ветеринар — серый с причиной, объявления доступны', r8);
    check(!r8.nan?.length, '8. NaN нет', r8.nan);

    // ---------- 9. Проверка 504: время, тексты, обещание, застрявшая история ----------
    const r9 = await ev(pg, () => {
      const out = {};
      // а) окно через шлюз при идущем времени: открылось, ответили — время снова идёт; окно у шлюза — второго нет.
      __take({ id: 'h1', owner: false });
      let q = __m504(); s.pending = []; s.clock.running = true; s.clock.resumeAfterChoice = false; s.clock.choiceActive = false;
      s.pending = [q]; resolvePending();
      out.gateOpen = $('#modal').open && /^Ч(ей|ья) /.test($('#modal h2')?.textContent || '');
      const bs = [...document.querySelectorAll('#modal .options button')], bi = bs.findIndex(b => /^Расклеить/.test(b.textContent));
      if (bi >= 0) choose(bi);
      out.gateAfter = { modal: $('#modal').open, pend: s.pending.length, running: s.clock.running };
      s.clock.running = false;
      const c1 = s.find504.cur; c1.q = 'adapt'; c1.qt = s.clock.ticks; s.director277.g.held = [{ q: { type: 'find504', k: 'adapt', fid: c1.id } }];
      s.find504.mt = null; find504.month(); out.heldNoDup = !s.pending.some(x => x.type === 'find504');
      s.director277.g.held = []; c1.q = null;
      // б) итог сцены пишется и при закрытом лимите зарисовок (класс — обычное, нажатие).
      const d = director277(); d.sk = [s.clock.ticks, s.clock.ticks]; c1.t0 = s.clock.ticks - 2;
      q = __m504(); out.adaptK = q?.k; d.sk = [s.clock.ticks, s.clock.ticks];
      if (q) { __openQ(q); const title = $('#modal h2')?.textContent; [...document.querySelectorAll('#modal .options button')].find(b => !b.disabled)?.click(); out.sceneRec = s.log[0]?.title === title; }
      __close();
      // в) собака с характером «любопытная» — без когтеточки; кот — «кот со двора».
      __take({ id: 'h2', owner: false, kind: 'dog' }); window.__g504 = group475; group475 = () => 'curious';
      const c2 = s.find504.cur; c2.t0 = s.clock.ticks - 1; c2.done.search = 1; c2.srch = 'ads';
      q = __m504(); if (q) __openQ(q); out.dogLabels = __labels().join(' | '); group475 = window.__g504; __close();
      __take({ id: 'h3', owner: false }); s.pets[0].sex38 = 'm';
      const c3 = s.find504.cur; c3.done.search = 1; c3.srch = 'ads'; c3.done.adapt = 1; c3.done.family = 1; c3.stage = 'decide';
      q = __m504(); __openQ(q); __click('Оставить насовсем'); out.catKeep = s.log[0]?.text;
      // г) хозяин нашёлся: «хозяйка» строчной посреди фразы; ваш ребёнок — без напряжения, строка к итогу.
      for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Бывший партнер'; p.cohabit = false; p.married = false; }
      const K = __person('Ребенок', 70, 10, 'f'); K.role = 'Ребенок'; K.bio27 = { parents: ['player'], born: s.clock.ticks - 120 };
      out.kidHome = kidsHome298().some(k => k.id === K.id);
      __take({ id: 'h4', owner: true });
      const c4 = s.find504.cur; c4.t0 = s.clock.ticks - 3; c4.done.search = 1; c4.srch = 'ads'; c4.done.adapt = 1; c4.decideAt = s.clock.ticks + 9;
      q = __m504(); out.famK = q?.k;
      if (q?.k === 'family') { __openQ(q); out.famTitle = $('#modal h2')?.textContent; out.famText = document.querySelector('#modal p')?.textContent; __click('Пообещать'); }
      const st0 = K.inner?.strain ?? 0;
      c4.stage = 'owner'; c4.ownT = s.clock.ticks; c4.ownHow = 'chip'; c4.og = 'f';
      q = __m504(); __openQ(q); out.ownText = document.querySelector('#modal p')?.textContent; out.backHint = __info('Вернуть домой')?.h;
      __click('Вернуть домой'); out.ownRec = s.log[0]?.text; out.kidStrain = (K.inner?.strain ?? 0) - st0;
      // д) «решить поскорее» не отодвигает решение.
      const P = __person('Партнер', 80, 34, 'm'); P.role = 'Партнер'; P.cohabit = true; P.married = true; P.city18 = residenceCity();
      window.__v504 = petView291; petView291 = () => 'against';
      __take({ id: 'h5', owner: false });
      const c5 = s.find504.cur; c5.t0 = s.clock.ticks - 3; c5.done.search = 1; c5.srch = 'ads'; c5.done.adapt = 1; c5.decideAt = s.clock.ticks + 1;
      q = __m504(); const da = c5.decideAt; out.soonK = q?.k;
      if (q?.k === 'family') { __openQ(q); __click('Пообещать решить'); }
      out.soon = { before: da, after: c5.decideAt }; petView291 = window.__v504; P.role = 'Бывший партнер'; P.cohabit = false; P.married = false; __close();
      // е) история застряла (животное всё время не дома) — через maxAge тихо кончается, животное остаётся.
      __take({ id: 'h6', owner: false });
      const c6 = s.find504.cur; s.pets[0].away57 = true; c6.t0 = s.clock.ticks - cfg504.maxAge;
      __month(); out.stuck = { cur: s.find504.cur, how: s.find504.hist.slice(-1)[0]?.how, pets: s.pets.length, st: petFamily79().find?.status };
      s.pets.forEach(p => { p.away57 = false; });
      // ж) окно пришло, когда вас нет дома, — снимается без ошибки, месяц поставит снова.
      __take({ id: 'h7', owner: false });
      q = __m504(); window.__ha504 = heroAway416; heroAway416 = () => ({ why: 'trip' }); __openQ(q);
      out.away = { modal: $('#modal').open, pend: s.pending.length, cq: s.find504.cur?.q }; heroAway416 = window.__ha504; __close();
      return out;
    });
    if (process.env.SHOW) console.log(JSON.stringify(r9, null, 1));
    check(r9.gateOpen && !r9.gateAfter?.modal && r9.gateAfter?.pend === 0 && r9.gateAfter?.running, '9а. окно через шлюз при идущем времени: ответили — время снова идёт', r9);
    check(r9.heldNoDup, '9а. окно 504 у шлюза в отложенных — второе не ставится');
    check(r9.adaptK === 'adapt' && r9.sceneRec, '9б. итог сцены записан и при закрытом лимите зарисовок', [r9.adaptK, r9.sceneRec]);
    check(r9.dogLabels && !/когтеточк/i.test(r9.dogLabels) && /нюхалк/i.test(r9.dogLabels), '9в. собака — без когтеточки', r9.dogLabels);
    check(/кот со двора/.test(r9.catKeep || ''), '9в. кот — «это был кот со двора»', r9.catKeep);
    check(!r9.kidHome || (r9.famK === 'family' && /^Уже своё имя · /.test(r9.famTitle || '')), '9г. ваш ребёнок дома — сцена «Уже своё имя»', [r9.kidHome, r9.famK, r9.famTitle]);
    check(/, и через день хозяйка /.test(r9.ownText || '') && /^хозяйка заберёт/.test(r9.backHint || ''), '9г. «хозяйка» строчной посреди фразы и в подсказке', [r9.ownText, r9.backHint]);
    check(!r9.kidHome || (r9.kidStrain === 0 && /стоял/.test(r9.ownRec || '')), '9г. хозяин забрал — обещание не нарушено: без напряжения, строка к итогу', [r9.kidStrain, r9.ownRec]);
    check(r9.soonK !== 'family' || r9.soon.after <= r9.soon.before, '9д. «решить поскорее» не отодвигает решение', [r9.soonK, r9.soon]);
    check(r9.stuck && r9.stuck.cur == null && r9.stuck.how === 'quiet' && r9.stuck.pets === 1 && r9.stuck.st === 'placed', '9е. застрявшая история тихо кончается, животное остаётся', r9.stuck);
    check(r9.away && !r9.away.modal && r9.away.pend === 0 && r9.away.cq == null, '9ж. окно, пришедшее, когда вас нет дома, снимается', r9.away);
    check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
