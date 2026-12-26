// Проверки сборки 546 «Деньги и работа II» (money546-data.js, money546.js, money546-win.js).
//   node tools/verify546_money.js            — с индексом цен 294
//   INF=off node tools/verify546_money.js    — без индекса
//   BASE=1 — index.html без файлов 546: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Ставка аспиранта по найму — уже «на руки» (k 456 — как все зарплаты игры): налог второй раз не вычитается,
//     в «Финансах» у строки ставки — пометка «налог уже удержан»; стипендия — без пометки.
//  2. Пересдача единого экзамена взрослым: окно, курс сразу, дело, лучший балл; подсказка у проходного балла.
//  3. Защита диссертации — запись при окончании PhD.
//  4. Дружба 461: темы «партнёр» и «занятость», мысли о друге.
//  5. Мастер-класс за границей: окно, дело, гонорар и педагогика.
//  6. Ремонт своего жилья поднимает цену; итоги 309 — вложения и ремонт.
//  7. Без window.__money546On — s побайтово как без файлов 546 (12 мес.); с ним — 12 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="money546(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 546, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__money546On = 1; }, [on, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  // 531 по проверке: startAge — аргументом (раньше в браузер уходило String(startAge) элемента #startAge — «[object …]»,
  // и все страницы рождались с нуля лет); в «Начале жизни» только 0 и 18.
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // 531 по проверке (как 478, 507, 508): зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами
  // таймеры и их микрозадачи сдвигали счётчик Date.now — под нагрузкой раздел 10 мигал.
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), a = order.indexOf('people543.js'), d = order.indexOf('money546-data.js'), j = order.indexOf('money546.js'), f90 = order.indexOf('fixes27590-data.js'), w = order.indexOf('money546-win.js'), g = order.indexOf('gate277b.js');
    check(BASE || d > a && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. money546-data.js и money546.js — после people543, перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || w > 0 && w < g, '0. money546-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['money546.js', 'money546-data.js', 'money546-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 417), '0. кэш life-offline-317.417 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 546 && +b414[3] === cache, '0. build414 — сборка 546 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || new RegExp('director277-data\\.js\\?v=317\\.' + cache + '"').test(INDEX0), '0. director277-data.js — ?v по номеру кэша');
    check(BASE || /\['546','Деньги и работа II',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 546');
    check(BASE || /LIVE_DATA = \{[^}]*'money546-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'money546-data\.js'/.test(D('tools/text_audit.py')), '0. money546-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /money546:\s*546/.test(D('tools/order_check.js')), '0. order_check: LATE.money546');
    const src = BASE ? '' : ['money546.js', 'money546-data.js', 'money546-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || /function phdPay456[\s\S]{0,700}return payAt456\(t,p\)/.test(D('study456.js')), '0. phdPay456 считает через payAt456 по имени (обёртка 546 видна строке и зачислению)');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-546.txt')), '0. CHANGES-546.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 546' : 'код: файлы 546') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Налог со ставки аспиранта ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5461 });
      const r = await ev(pg, () => {
        const P = { country: 'de' }, k = .7;
        const job = payAt456({ phd456: { pay: { k, kind: 'job' } } }, P), stip = payAt456({ phd456: { pay: { k, kind: 'stip' } } }, P);
        const net = Math.round(k * countries.de.wage / 12);
        const x = path16(), keep = x.study, L = () => ({ inc: [{ id: 'phd456', label: 'Ставка аспиранта', v: job, note: '' }] });
        let noteJob = null, noteStip = null;
        try {
          x.study = { id: 'st546', status: 'active', phd456: { pay: { k, kind: 'job' } } };
          noteJob = typeof phdNote546 === 'function' ? phdNote546(L()).inc[0].note : '';
          x.study = { id: 'st546', status: 'active', phd456: { pay: { k, kind: 'stip' } } };
          noteStip = typeof phdNote546 === 'function' ? phdNote546(L()).inc[0].note : '';
        } finally { x.study = keep; }
        return { job, stip, net, noteJob, noteStip };
      });
      check(r.stip === r.net && r.job === r.net, '1. ставка аспиранта — «на руки», как у 456: налог второй раз не вычитается', r);
      check(/налог уже удержан/.test(r.noteJob || '') && !r.noteStip, '1. «Финансы»: у ставки по найму — пометка «налог уже удержан», у стипендии — нет', r);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 2. Пересдача ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 5462 });
      const r = await ev(pg, () => {
        __adult(19);
        const out = {};
        s.school = s.school || {};
        s.school.final320 = { score: 45, s: {}, t: s.clock.ticks - 6, cc: 'kr', y: s.year };
        s.cash = c().cost * 2;
        out.why = typeof retakeWhy546 === 'function' ? retakeWhy546() : 'нет';
        out.act = actionCatalog24().some(a => a.id === 'retake546');
        if (typeof retakeMenu546 !== 'function') return out;
        retakeMenu546(); out.win = $('#modal').open && /Пересдача ·/.test($('#modal').textContent); closeModal();
        const c0 = s.cash, fee = retakeFee546();
        out.started = startRetake546();
        out.paid = Math.abs(c0 - s.cash - fee) < 1;
        const t = s.clock.tasks.find(x => x.kind === 'retake546');
        out.task = !!t;
        out.busy = retakeWhy546();
        if (t) { t.progress = t.duration; t.state = 'active'; finishTask(t); }
        out.score = s.school.final320.score;
        out.t = s.school.final320.t === s.clock.ticks;
        out.rec = s.log.slice(0, 10).some(e => /^Пересдача · [А-ЯЁ]/.test(e.title));
        out.done = !s.clock.tasks.some(x => x.kind === 'retake546' && x.state !== 'completed');
        // 546 по проверке: балл, который уже не действует (456: cut.years лет), — пересдачи нет (новый балл снова включил бы
        // проходной); идёт пересдача 494 или ещё действует бонус «Года подготовки» 299 — тоже.
        const ex = s.school.final320, keepT = ex.t, cash0 = s.cash;
        s.cash = c().cost * 2;
        ex.t = s.clock.ticks - 30; out.old = retakeWhy546();
        ex.t = s.clock.ticks - 1;
        s.exam494 = { re: { st: 'on' } }; out.re494 = retakeWhy546(); delete s.exam494;
        const x = path16(), pr = x.prep299; x.prep299 = { field: 'it', until: s.clock.ticks + 12 }; out.prep = retakeWhy546(); x.prep299 = pr;
        ex.t = keepT; s.cash = cash0;
        // Пока идёт подготовка к пересдаче — «Год подготовки» 299 не начать.
        const p = programs16.find(q => q.country === 'kr' && q.level === 'bachelor');
        x.applications.push({ id: 'app546', program: p.id, status: 'rejected' });
        out.prepFree = prepWhy299(p);
        s.clock.tasks.push({ id: 'rt546', kind: 'retake546', state: 'running', progress: 0, duration: 4, hours: 6, label: 'x' });
        out.prepBusy = prepWhy299(p);
        s.clock.tasks = s.clock.tasks.filter(q => q.id !== 'rt546'); x.applications = x.applications.filter(a => a.id !== 'app546');
        // За время подготовки переехали в другую страну — пересдачи нет, балл прежний.
        const sc0 = ex.score, mv = { id: 'rt546m', kind: 'retake546', state: 'running', progress: 4, duration: 4, hours: 6, label: 'x', re546: { cc: 'kr', old: 40, t0: s.clock.ticks } };
        const cc0 = s.country; s.country = 'jp'; finishTask(mv); s.country = cc0;
        out.moved = mv.state === 'cancelled' && ex.score === sc0 && /Пересдача не состоялась/.test(s.log[0]?.title || '');
        out.bad = __bad();
        return out;
      });
      check(r.why === '' && r.act, '2. пересдача доступна взрослому с баллом этой страны, в «Найти действие»', r);
      check(r.win, '2. окно «Пересдача · …»', r);
      check(r.started && r.paid && r.task && r.busy, '2. курс оплачен сразу, дело подготовки идёт, вторая — нельзя', r);
      check(r.score > 45 && r.t && r.rec && r.done, '2. сдали — лучший балл, новый срок, запись (экзамен в заголовке — с заглавной)', r);
      check(/не действует/.test(r.old || '') && /идёт/.test(r.re494 || '') && /Года подготовки/.test(r.prep || ''), '2. балл уже не действует, пересдача 494 или бонус 299 — пересдачи нет', r);
      check(r.prepFree === '' && /идёт/.test(r.prepBusy || ''), '2. пока идёт подготовка к пересдаче — «Год подготовки» 299 не начать', r);
      check(r.moved, '2. переехали за время подготовки — пересдачи нет, балл прежний', r);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 3. Защита ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 5463 });
      const r = await ev(pg, () => {
        __adult(30);
        if (typeof defense546 !== 'function') return { none: 1 };
        const x = path16(); x.educationHistory = x.educationHistory || [];
        x.educationHistory.push({ id: 'phd546', status: 'completed', program: 'x' });
        const ok = defense546('phd546', { topic: 'Сорта тюльпанов', sup: null, pubs: 2 });
        const again = defense546('phd546', { topic: 'Сорта тюльпанов', sup: null, pubs: 2 });
        const e = s.log.slice(0, 5).find(e => /^Защита диссертации · /.test(e.title));
        // 546 по проверке: одно событие — одна запись. «Диплом получен» того же месяца — защита дописывается к нему.
        x.educationHistory.push({ id: 'phd546b', status: 'completed', program: 'x' });
        const top = s.log[0];
        log('Диплом получен', 'Доктор наук · Биология · Университет.', 'Образование', true);
        const n0 = s.log.length;
        defense546('phd546b', { topic: 'Сорта роз', sup: null, pubs: 1 }, true, top);
        const d = s.log.find(q => q.title === 'Диплом получен');
        return { ok, again, rec: e ? [e.title, e.text] : null, merged: d ? d.text : null, one: s.log.length === n0 && !s.log.slice(0, 3).some(q => /Сорта роз/.test(q.title)) };
      });
      check(r.ok && r.again === false && r.rec && /Сорта тюльпанов/.test(r.rec[0]) && /публикаций: 2/.test(r.rec[1]), '3. защита — одна запись с темой и публикациями', r);
      check(r.one && /Защита прошла/.test(r.merged || '') && /публикаций: 1/.test(r.merged || ''), '3. «Диплом получен» в тот же месяц — защита дописана к нему, своей записи нет', r);
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 4. Дружба ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5464, flags: ['__fr461On'] });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        const fr = socialPerson115('Друг'); fr.role = 'Друг'; fr.age = 30; fr.alive = true; fr.bond = 60; fr.inner = fr.inner || {}; s.people.push(fr);
        fr.social17 = fr.social17 || {}; fr.lastVisit = s.year - 2; fr.contactTick27527 = s.clock.ticks - 20;
        window.contactTick27527 = () => s.clock.ticks - 20;
        const t = s.clock.ticks;
        s.job = null;
        const P = { id: 'pt546', role: 'Партнер', alive: true, partnerSince: s.year, gender: 'm', name: 'Иван Петров' };
        s.people.push(P); window.currentPartner = () => P;
        out.partner = topic461(fr, t);
        out.ptext = !!T461.q.text[out.partner];
        window.currentPartner = () => null;
        s.job = { title: 'Инженер', professionId: 'engineer', salary: 1000 }; s.workHours = 55;
        out.job = topic461(fr, t);
        out.jtext = !!T461.q.text[out.job];
        fr.fr461 = { h: [t - 5] };
        out.th = typeof frCands546 === 'function' ? frCands546().map(c => c.key) : [];
        const c0 = typeof frCands546 === 'function' ? frCands546()[0] : null;
        out.thText = c0 ? c0.make().text : '';
        out.acts = c0 ? acts2771({ src: 'fr546', pid: fr.id }).map(a => a.label) : [];
        // 546 по проверке: студент без работы — не «друг без работы»; ищет работу — да.
        s.workHours = 40; fr.agency55 = { job: null }; fr.occupation = 'Учится в университете';
        out.student = topic461(fr, t);
        fr.occupation = 'Поиск работы'; out.seeker = topic461(fr, t);
        // «Позвонить первым?» — не сразу после размолвки; после встречи — нет, а к концу «Дать время» дружба не кончается.
        fr.fr461 = { qt: t, qw: t + 3 }; out.waitNow = frCands546().filter(c => c.key === 'fr546:' + fr.id).length;
        fr.fr461 = { qt: t - 2, qw: t + 1 }; out.waitLater = frCands546().filter(c => c.key === 'fr546:' + fr.id).length;
        fr.personalLast27527 = t - 1; out.waitMet = frCands546().filter(c => c.key === 'fr546:' + fr.id).length;
        fr.fr461.qw = t; waitMonth461(t);
        out.kept = fr.role === 'Друг' && !fr.fr461.qw && !fr.fr461.end;
        return out;
      });
      check(r.partner === 'partner546' && r.ptext, '4. размолвка «пропали в паре» — своя тема и текст', r);
      check(r.job === 'job546' && r.jtext, '4. размолвка «вечно на работе» — своя тема и текст', r);
      check(r.th?.length && r.thText.length > 20 && r.acts?.length === 1, '4. мысль о друге, которому вы тогда помогли, — с кнопкой «Встречи»', r);
      check(r.student !== 'jobF546' && r.seeker === 'jobF546', '4. «друг без работы» — только тот, кто ищет работу (не студент)', r);
      check(r.waitNow === 0 && r.waitLater === 1 && r.waitMet === 0 && r.kept, '4. «позвонить первым» — через пару месяцев, после встречи мысли нет и дружба не кончается', r);
      check(!errors.length, '4. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 5. Мастер-класс за границей ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 5465 });
      const r = await ev(pg, () => {
        __adult(35);
        if (typeof mcMonth546 !== 'function') return { none: 1 };
        const out = {};
        window.fame443 = () => ({ lv: 2 }); window.teachingProfile194 = () => true;
        const z = st546(); let q = null;
        for (let i = 0; i < 400 && !q; i++) { z.mcT = null; s.pending = []; mcMonth546(z, s.clock.ticks + i); q = s.pending.find(x => x.type === 'mc546'); }
        out.q = q ? { cc: q.mc.cc, city: q.mc.city, fee: q.mc.fee } : null;
        if (!q) return out;
        out.abroad = q.mc.cc !== s.country;
        q.t = s.clock.ticks; s.pending = [q];
        resolvePending();
        out.win = $('#modal').open && /Мастер-класс за границей ·/.test($('#modal').textContent);
        const btn = [...$('#modal').querySelectorAll('button')].find(b => /Поехать/i.test(b.textContent));
        if (btn) btn.click();
        if ($('#modal').open) closeModal();
        const t = s.clock.tasks.find(x => x.kind === 'mc546');
        out.task = !!t;
        const c0 = s.cash;
        if (t) { t.progress = t.duration; t.state = 'active'; finishTask(t); }
        out.fee = Math.round(s.cash - c0) === Math.round(q.mc.fee);
        out.rec = s.log.slice(0, 5).some(e => /^Мастер-класс за границей · /.test(e.title));
        // 546 по проверке: к сроку вас нет дома (служба, стража…) — мастер-класса нет, гонорара тоже.
        const t2 = task16('mc546', 'Мастер-класс · X', 1, { mc546: { ...q.mc } }, 4);
        const keepAway = window.heroAway416; window.heroAway416 = () => ({ why: 'service', text: 'на службе' });
        const c1 = s.cash; t2.progress = t2.duration; t2.state = 'running'; s.clock.tasks = s.clock.tasks.filter(x => x !== t2); finishTask(t2);
        window.heroAway416 = keepAway;
        out.awayNoFee = s.cash === c1 && t2.state === 'cancelled' && /не состоялся/.test(s.log[0]?.text || '');
        out.bad = __bad();
        return out;
      });
      check(r.q && r.abroad && r.q.fee > 0, '5. приглашение из другой страны с гонораром', r);
      check(r.win && r.task, '5. окно «Мастер-класс за границей» и дело подготовки', r);
      check(r.fee && r.rec, '5. гонорар при окончании и запись', r);
      check(r.awayNoFee, '5. к сроку вас нет дома — мастер-класс не состоялся, без гонорара', r);
      check(!r.bad?.length && !errors.length, '5. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 6. Ремонт и итоги ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5466, flags: ['__invest378On'] });
      const r = await ev(pg, () => {
        __adult(45);
        const out = {};
        const pr = { id: 'p546', country: s.country, city: residenceCity(), price: 300000, type: 'apartment', y294: s.year };
        s.properties = s.properties || []; s.properties.push(pr);
        s.housing.mode = 'own'; s.housing.propertyId = 'p546';
        s.cash = 1e6;
        const v0 = propertyValue(pr), v = 20000;
        out.ok = renovate378(v);
        out.up = Math.round(propertyValue(pr) - v0);
        out.exp = Math.round(v * .6);
        if (typeof st546 === 'function') { const z = st546(); z.inv = { m: 60, pk: 30 }; z.ren = 2; }
        const F = facts309(life309(s, s));
        out.facts = F.filter(f => /546/.test(f.k)).map(f => [f.k, f.text]);
        return out;
      });
      check(r.ok && Math.abs(r.up - r.exp) <= 2, '6. ремонт своего жилья поднимает цену на долю потраченного', r);
      check(r.facts?.some(f => f[0] === 'invest546') && r.facts.some(f => f[0] === 'ren546' && /2 раза/.test(f[1])), '6. итоги 309: вложения и ремонт («2 раза»)', r);
      check(!errors.length, '6. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 7. Флаг ----------
    if (want(7) && !BASE) {
      const run = async (index, on) => { const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5467, index, on }); const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; }); await ctx.close(); return { ...r, errors }; };
      const a = await run(INDEXB, false), b = await run(INDEX0, false), c2 = await run(INDEX0, true);
      check(a.snap === b.snap, '7. без флага — s побайтово как без файлов 546 (12 мес.)', a.snap && b.snap ? 'разное' : [a.error, b.error]);
      check(!c2.bad?.length && !c2.errors.length && !c2.error, '7. с флагом — 12 мес. без NaN и ошибок', [c2.bad, c2.errors, c2.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
