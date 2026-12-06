// Проверки сборки 275.73 «Пачка P1: деньги и работа» (fixes27573-data.js, fixes27573.js).
//   node tools/verify27573_money.js            — с индексом цен 294
//   INF=off node tools/verify27573_money.js    — без индекса
//   BASE=1 — index.html без fixes27573*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: после troupe317.js, сразу перед forks306.js; офлайн-список, кэш, text_audit; без Math.random и lookbehind.
//  1. Предоплата при отмене: курс языка (взрослый), автошкола (payExpense23), курс у подростка (платят родители) —
//     «Отменить» в расписании спрашивает, сумма на кнопке = возврат, деньги вернулись тем, кто платил, запись говорит
//     «вернули»; сбор за разрешение — «не вернут» заранее и не возвращается; начатое дело — без возврата; дело, которое
//     встаёт в расписание после оплаты (push), получает сумму микрозадачей. Отрисовка не пишет, случайные числа не тратятся.
//  2. Конец месяца: NaN/Infinity в s.cash, кошельке, зарплате, долге и глубоко в s исправлены (деньги — последним известным),
//     в консоль — путь поля один раз, в «Историю» — ничего; отрисовка NaN не трогает.
//  3. Праздник близких: подростка не просят платить свою часть (новое приглашение, приглашение до 275.73); взрослого — как было.
//  4. Сокращение в декрете: в Испании выпавшее сокращение откладывается до конца декрета (тот же расход случайных чисел),
//     в первый месяц после — «Должность сокращена» до денег месяца, прогноз = факт; «Декрет закончен» — правда (место ждёт /
//     сокращение впереди / работы нет). В США после 3 месяцев декрета сокращают как раньше.
//  5. Удалённые вакансии другой страны (работодатель берёт только живущих там) не показываются, пустой список объясняет;
//     своя страна — как было.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27573(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27573, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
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
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27573*.js' : 'код: fixes27573*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27573-data.js'), j = order.indexOf('fixes27573.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('troupe317.js') && d > order.indexOf('injury315.js') && d > order.indexOf('biz312.js') && j === d + 1 && (k === j + 1 || order.slice(j + 1, k).every(f => /^(fixes273[89]|fixes27310|fixes2737|fixes27576|fixes27577|fixes27578|mortality2581|fixes2943|fixes27570|fixes27574)(-data)?\.js$/.test(f)) /* 273.8 */),'0. fixes27573-data.js и fixes27573.js — после troupe317.js, сразу перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27573.js') && off.includes('fixes27573-data.js') && JSON.stringify(off) === raw && !/\n/.test(raw) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      check(BASE || /life-offline-(317\.([7-9]|\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.7 или новее)');
      check(BASE || /'fixes27573-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes27573-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27573.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || /__nan27573/.test(fs.readFileSync(path.join(ROOT, 'tools/harness.js'), 'utf8')), '0. tools/harness.js читает счётчик починок __nan27573');
      check(BASE || !/Math\.random/.test(src) && /h2752\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит (h2752), без lookbehind');
      check(BASE || /fixes27573/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.73/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27573_money/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
    }

    // ---------- 1. Предоплата при отмене ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 30 }); s.cash = c().cost * 5;
        // a. языковой курс: spend231 + task16
        const cash0 = s.cash; languageTask16('en', 'course');
        const t = s.clock.tasks.find(t => t.kind === 'pathLanguage');
        out.paid = s.cash - cash0; out.rec = t?.paid27573 ? t.paid27573.p.reduce((n, a) => n + a.amount, 0) : null;
        const before = SNAP(), stop0 = __rand();
        const html = taskList05();
        out.listAsk = t ? html.includes("cancelAsk27573('" + t.id + "')") : false;
        out.listPure = SNAP() === before && stop0() === 0;
        if (typeof cancelAsk27573 === 'function' && t) {
          show('Окно · кто-то', '', []); closeModal(); /* обёртка show из meet277 по заголовку с « · » заводит s.romance18 — не наше */ const b2 = SNAP(); cancelAsk27573(t.id); out.askPure = SNAP() === b2;
          out.ask = { labels: __labels(), text: __modal() };
          out.btnWant = 'Отменить · вернут ' + money(-out.paid);
          const stop = __rand();
          out.clicked = __click(/^Отменить · вернут /);
          out.rand = stop();
        } else if (t) cancelTask(t.id);
        out.back = s.cash - cash0; out.gone = !s.clock.tasks.some(q => q.kind === 'pathLanguage');
        out.log = s.log.slice(0, 3).map(e => e.title + ' | ' + e.text);
        // b. автошкола: payExpense23
        const c1 = s.cash; out.drive = beginDriving56();
        const td = s.clock.tasks.find(t => t.kind === 'driving56'); out.dPaid = s.cash - c1;
        if (td) { if (typeof cancelAsk27573 === 'function') { cancelAsk27573(td.id); out.dLabels = __labels(); __click(/^Отменить/); } else cancelTask(td.id); }
        out.dBack = s.cash - c1; out.dCourse = transportState56().licenseCourse;
        out.dLed = (s.family17?.ledger || []).filter(e => /^expense23:driving56:/.test(e.key)).length;
        const c1b = s.cash; out.drive2 = beginDriving56(); out.dPaid2 = s.cash - c1b; // снова в том же месяце — снова платят
        const td2 = s.clock.tasks.find(t => t.kind === 'driving56'); if (td2) cancelTask(td2.id);
        // c. сбор не возвращают: оплата и дело разрешения
        const c2 = s.cash; spend231(100, 'Оформление разрешения'); const tp = task16('pathPermit', 'Разрешение на работу', 3, { country: s.country }, 2);
        if (typeof cancelAsk27573 === 'function') { cancelAsk27573(tp.id); out.pLabels = __labels(); out.pText = __modal(); __click(/^Отменить всё равно/); } else cancelTask(tp.id);
        out.pDiff = s.cash - c2; out.pLog = s.log[0]?.text || '';
        // d. начатое дело — без возврата
        const c3 = s.cash; languageTask16('de', 'course'); const t3 = s.clock.tasks.find(t => t.kind === 'pathLanguage');
        const paid3 = s.cash - c3; t3.state = 'running'; t3.startedAtTick = s.clock.ticks; t3.progress = 1;
        out.runList = taskList05().includes("cancelTask('" + t3.id + "')");
        const c4 = s.cash; cancelTask(t3.id); out.runBack = s.cash - c4; out.paid3 = paid3;
        // e. дело встаёт в расписание после оплаты (push) — сумма микрозадачей
        spend231(50, 'outcomes'); s.clock.tasks.push({ id: 'adm27573', kind: 'admission', state: 'planned', progress: 0, duration: 1, hours: 4, label: 'Заявка в вуз' });
        await Promise.resolve(); await new Promise(r => setTimeout(r, 0));
        out.push = s.clock.tasks.find(t => t.id === 'adm27573')?.paid27573?.p?.[0]?.amount ?? null;
        // f. чужая оплата делу не достаётся: другой платёж, потом дело того же вида
        spend231(77, 'Ресторан'); const tf = task16('pathCourse295', 'Курс · проверка', 3, {}, 2); out.foreign = tf.paid27573 || null;
        await Promise.resolve(); await new Promise(r => setTimeout(r, 0)); out.foreign2 = tf.paid27573 || null;
        out.foreignList = taskList05().includes("cancelAsk27573('" + tf.id + "')");
        const L1 = s.log[0]; cancelTask(tf.id); out.foreignLog = s.log[0] !== L1 ? s.log[0].text : '';
        // g. бесплатно: языковая практика — без подтверждения и без строки о деньгах
        const cp = s.cash; languageTask16('fr', 'practice'); const tpr = s.clock.tasks.find(t => t.kind === 'pathLanguage' && t.language === 'fr');
        out.freePaid = s.cash - cp; out.freeList = tpr ? taskList05().includes("cancelAsk27573('" + tpr.id + "')") : null;
        if (tpr) { cancelTask(tpr.id); out.freeLog = s.log[0]?.text || ''; }
        // h. пауза до начала — тот же возврат
        const ch = s.cash; languageTask16('it', 'course'); const th = s.clock.tasks.find(t => t.kind === 'pathLanguage' && t.language === 'it');
        if (th) { pauseTask05(th.id); out.pState = th.state; out.pList = taskList05().includes("cancelAsk27573('" + th.id + "')"); cancelTask(th.id); }
        out.pBack = s.cash - ch;
        return out;
      });
      if (r.error) check(false, '1. сценарий', r);
      else {
        check(r.paid < 0 && r.rec != null && Math.abs(r.rec + r.paid) < 1e-6, '1. курс языка: сумма оплаты запомнена на деле', { paid: r.paid, rec: r.rec });
        check(r.listAsk && r.listPure, '1. «Отменить» в расписании открывает подтверждение; отрисовка не пишет и не тратит случайные числа', r);
        check(r.askPure && r.ask?.labels?.[0] === r.btnWant && r.ask.labels.includes('Не отменять') && r.ask.text.includes('вернут'), '1. подтверждение: «' + (r.btnWant || '') + '» — сумма на кнопке = возврат; окно ничего не пишет', r.ask);
        check(r.clicked && Math.abs(r.back) < 1e-6 && r.gone && r.rand === 0, '1. после отмены деньги вернулись до копейки, дела нет, случайных чисел не потрачено', { back: r.back, rand: r.rand });
        check(r.log?.some(l => /^План отменён \|.*Оплату — .* — вернули вам\./.test(l)), '1. запись «План отменён» говорит, что оплату вернули', r.log);
        check(r.drive && r.dPaid < 0 && Math.abs(r.dBack) < 1e-6 && r.dCourse == null && /^Отменить · вернут /.test(r.dLabels?.[0] || ''), '1. автошкола (payExpense23): вернули, курс вождения снят', { p: r.dPaid, b: r.dBack, l: r.dLabels });
        check(r.pLabels?.[0] === 'Отменить всё равно' && /не вернут: сбор за рассмотрение/.test(r.pText) && Math.abs(r.pDiff + 100) < 1e-6 && /не вернули: сбор/.test(r.pLog), '1. сбор за разрешение: заранее «не вернут», деньги не вернулись, запись об этом', { l: r.pLabels, t: r.pText, d: r.pDiff, log: r.pLog });
        check(r.runList && r.paid3 < 0 && Math.abs(r.runBack) < 1e-6, '1. начатое дело: «Прекратить» как было, без возврата', r);
        check(r.push === 50, '1. дело, вставшее в расписание после оплаты (push), получает сумму', r.push);
        check(r.dLed === 0 && r.drive2 && r.dPaid2 < 0, '1. автошкола: запись журнала семьи снята при возврате — повторная запись в том же месяце снова платная', { led: r.dLed, again: r.drive2, paid: r.dPaid2 });
        check(!r.foreign && !r.foreign2 && !r.foreignList && !/Оплат/.test(r.foreignLog), '1. чужая оплата (другое назначение) делу не достаётся', r);
        check(r.freePaid === 0 && r.freeList === false && !/Оплат|не вернут|неизвестно/.test(r.freeLog || ''), '1. бесплатное дело (языковая практика): без подтверждения и без строки о деньгах', { p: r.freePaid, l: r.freeList, log: r.freeLog });
        check(r.pState === 'paused' && r.pList && Math.abs(r.pBack) < 1e-6, '1. пауза до начала: подтверждение и возврат, как у запланированного', r);
      }
      check(!errors.length, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    // подросток: платят родители — и деньги возвращаются им
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', age: '18' });
      const r = await ev(pg, () => {
        __grow(17); const out = {};
        const par = (typeof minorExpenseAdults137 === 'function' ? minorExpenseAdults137() : []).filter(Boolean);
        for (const p of par) p.privateCash = countries[p.country].cost * 3;
        const pc0 = par.map(p => p.privateCash), cash0 = s.cash;
        languageTask16('en', 'course');
        const t = s.clock.tasks.find(t => t.kind === 'pathLanguage');
        out.has = !!t; out.parentsPaid = par.map((p, i) => p.privateCash - pc0[i]); out.cashPaid = s.cash - cash0;
        out.rec = t?.paid27573?.p?.map(a => a.payer !== 'player') || null;
        if (t) { if (typeof cancelAsk27573 === 'function') { cancelAsk27573(t.id); out.text = __modal(); __click(/^Отменить/); } else cancelTask(t.id); }
        out.parentsBack = par.map((p, i) => p.privateCash - pc0[i]); out.cashBack = s.cash - cash0;
        // платил умерший родитель — возврат герою, «вернут вам»
        languageTask16('de', 'course'); const t2 = s.clock.tasks.find(t => t.kind === 'pathLanguage');
        const payers = (t2?.paid27573?.p || []).map(a => a.payer).filter(id => id !== 'player');
        const dead = payers.map(id => s.people.find(p => p.id === id)).filter(Boolean);
        const sum2 = (t2?.paid27573?.p || []).reduce((n, a) => n + a.amount, 0);
        for (const p of dead) p.alive = false;
        const c2 = s.cash;
        if (t2 && typeof cancelAsk27573 === 'function') { cancelAsk27573(t2.id); out.text2 = __modal(); __click(/^Отменить/); }
        out.deadBack = s.cash - c2; out.sum2 = sum2; out.dead = dead.length;
        return out;
      });
      if (r.error) check(false, '1. подросток: сценарий', r);
      else {
        check(r.has && r.parentsPaid.some(x => x < 0) && r.rec?.every(Boolean) && r.parentsBack.every(x => Math.abs(x) < 1e-6) && Math.abs(r.cashBack) < 1e-6 && /вернут тому, кто платил: (мама|папа|отец|мать) — /i.test(r.text || ''), '1. подросток: курс оплатили родители — вернули им («вернут тому, кто платил: мама — Имя»)', r);
        check(r.dead > 0 && Math.abs(r.deadBack - r.sum2) < 1e-6 && /вернут вам\./.test(r.text2 || ''), '1. платил умерший родитель — возврат вам, «вернут вам»', { d: r.dead, back: r.deadBack, sum: r.sum2, t: r.text2 });
      }
      check(!errors.length, '1. подросток: ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Конец месяца: NaN ----------
    {
      const { pg, ctx, errors, warns } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        __adult({ age: 30 }); const out = {};
        __month();
        const cashLast = s.cash, P = s.people.find(p => p.alive && Number.isFinite(p.privateCash) && p.privateCash > 0);
        const pcLast = P?.privateCash, salLast = s.job?.salary;
        // отрисовка не чинит
        s.test27573 = { deep: { v: NaN, cost: [1, Infinity], until: Infinity } }; render(); out.renderKeeps = Number.isNaN(s.test27573.deep.v);
        s.cash = NaN; if (P) P.privateCash = Infinity; if (s.job) s.job.salary = NaN;
        const logN = s.log.length;
        __month();
        out.cashFix = s.cash; out.cashLast = cashLast;
        out.pcFix = P?.privateCash; out.pcLast = pcLast; out.salFix = s.job?.salary; out.salLast = salLast;
        out.deep = s.test27573.deep.v; out.list = s.test27573.deep.cost[1]; out.inf = s.test27573.deep.until;
        out.bad = __bad();
        out.counter = window.__nan27573 ? window.__nan27573.n : 0; out.cpaths = (window.__nan27573?.paths || []).slice(0, 5);
        out.logNaN = s.log.slice(0, Math.max(0, s.log.length - logN) + 5).filter(e => /NaN|не число|Infinity/.test(e.title + e.text)).length;
        s.test27573.deep.v = NaN; __month(); out.deep2 = s.test27573.deep.v;
        if (typeof finCheck27573 === 'function') { const t0 = performance.now(); for (let i = 0; i < 5; i++) finCheck27573(); out.ms = (performance.now() - t0) / 5; }
        return out;
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.renderKeeps, '2. отрисовка ничего не чинит (не пишет)');
        check(Number.isFinite(r.cashFix) && Number.isFinite(r.pcFix) && Number.isFinite(r.salFix) && r.deep === 0 && r.list === 0 && !r.bad.filter(x => !/until$/.test(x)).length, '2. после месяца нет NaN/Infinity: s.cash, кошелёк, зарплата, глубокие поля (NaN — везде, Infinity — у денежных)', r);
        check(r.inf === Infinity, '2. Infinity в неденежном поле («никогда») не трогается', r.inf);
        check(r.cashFix === r.cashLast && r.salFix === r.salLast, '2. деньги и зарплата — последние известные (конец прошлого месяца)', { c: [r.cashFix, r.cashLast], s: [r.salFix, r.salLast], pc: [r.pcFix, r.pcLast] });
        const w = warns.filter(x => /^275\.73: /.test(x));
        check(w.some(x => x.includes('s.cash')) && w.some(x => x.includes('s.test27573.deep.v')) && w.filter(x => x.includes('s.test27573.deep.v')).length === 1 && r.deep2 === 0, '2. в консоль — путь поля, один раз на поле (второй раз то же поле — без нового предупреждения)', w.slice(0, 8));
        check(r.logNaN === 0, '2. в «Историю» ничего не пишется', r.logNaN);
        check(r.counter >= 3 && r.cpaths.includes('s.cash'), '2. под navigator.webdriver — счётчик починок window.__nan27573 (его читает tools/harness.js)', { n: r.counter, p: r.cpaths });
        if (r.ms != null) note('проверка всего s: ' + r.ms.toFixed(1) + ' мс на месяц');
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Праздник: подросток не платит свою часть ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', age: '18' });
      const r = await ev(pg, () => {
        __grow(16); const out = {};
        const pool = occasionHosts54().filter(p => (p.city18 || residenceCity()) === residenceCity() && p.country === s.country);
        const host = pool[0]; out.host = !!host; if (!host) return out;
        events54().lastOffer = -100; events54().invitations = [];
        const q = offerOccasion54(host, 'birthday', false);
        out.q = q ? { paid: q.paid, fee: q.fee, local: q.local } : null;
        const before = SNAP(); occasionMenu54(q.id); out.text = __modal(); __close(); occasionsMenu54(); out.list = __modal(); __close(); out.pure = SNAP() === before;
        s.cash = 0; out.go = respondOccasion54(q.id, true);
        // приглашение до 275.73: «Ваша часть» уже стоит
        events54().lastOffer = -100; const host2 = pool[1] || pool[0]; events54().hosts = {};
        const q2 = offerOccasion54(host2, 'housewarming', false) || offerOccasion54(host2, 'birthday', false);
        if (q2) { q2.paid = false; q2.fee = 14; delete q2.teen27573; const b2 = SNAP(); occasionMenu54(q2.id); out.text2 = __modal(); __close();
          out.note2 = (decisionItems24().find(i => i.ref?.kind === 'occasion54' && i.ref.id === q2.id) || {}).note;
          out.pure2 = SNAP() === b2; out.go2 = respondOccasion54(q2.id, true); out.q2 = { paid: q2.paid, fee: q2.fee }; }
        // прощание (fixes27523 зовёт прежний offerOccasion54 мимо обёртки)
        const kin = s.people.find(p => p.alive && /^(Отец|Мать)$/.test(p.role) && p.country === s.country);
        if (kin && typeof createFuneral27523 === 'function') {
          kin.city18 = residenceCity(); kin.alive = false; kin.died54 = s.clock.ticks; events54().lastOffer = -100;
          const qf = createFuneral27523(kin); out.fun = qf ? { local: qf.local, paid: qf.paid, fee: qf.fee } : 'нет';
          if (qf && qf.local) out.funNote = (decisionItems24().find(i => i.ref?.kind === 'occasion54' && i.ref.id === qf.id) || {}).note || '';
        } else out.fun = 'нет родни';
        return out;
      });
      if (r.error || !r.host) check(false, '3. сценарий', r);
      else {
        check(r.q && r.q.local && r.q.paid === true && r.q.fee === 0, '3. 16 лет: приглашение на праздник — «угощает приглашающий», своя часть 0', r.q);
        check(/Приглашающий угощает/.test(r.text) && !/Ваша часть/.test(r.text) && !/Своя часть/.test(r.list) && r.pure, '3. окно и список: «Приглашающий угощает», без «Ваша часть»; окна ничего не пишут', { t: r.text, p: r.pure });
        check(r.go === true, '3. «Пойти» без своих денег — можно', r.go);
        check(r.note2 === 'Приглашающий угощает', '3. «Ожидают ответа» у прежнего приглашения подростку — «Приглашающий угощает», не «Своя часть»', r.note2);
        if (r.fun && typeof r.fun === 'object' && r.fun.local) check(r.fun.paid === true && r.fun.fee === 0 && !/Своя часть/.test(r.funNote || ''), '3. прощание у подростка (createFuneral27523): без своей части', r);
        else console.log('     прощание: ' + JSON.stringify(r.fun) + ' — не местное, проверка пропущена');
        check(/Приглашающий угощает/.test(r.text2 || '') && r.pure2 && r.go2 === true && r.q2?.paid === true && r.q2?.fee === 0, '3. приглашение до 275.73: на экране — «угощает», при ответе — так и есть', r);
      }
      check(!errors.length, '3. ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', age: '18' });
      const r = await ev(pg, () => {
        __adult({ age: 30 }); const out = {};
        const host = occasionHosts54().find(p => (p.city18 || residenceCity()) === residenceCity() && p.country === s.country); if (!host) return { nohost: true };
        events54().lastOffer = -100; const q = offerOccasion54(host, 'birthday', false);
        out.q = q ? { paid: q.paid, fee: q.fee } : null; occasionMenu54(q.id); out.text = __modal(); __close();
        return out;
      });
      check(!r.error && r.q && r.q.paid === false && r.q.fee > 0 && /Ваша часть/.test(r.text), '3. взрослый: своя часть — как было', r);
      check(!errors.length, '3. взрослый: ошибок нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Сокращение в декрете ----------
    const leaveCase = async (country, steps) => {
      const { pg, ctx, errors } = await page(browser, { country, gender: 'f' });
      const r = await ev(pg, steps);
      await ctx.close();
      return { r, errors };
    };
    {
      const { r, errors } = await leaveCase('es', () => {
        __adult({ age: 32, cashK: 8 }); const out = {};
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        const P = __person('Партнер', 70, 34, 'm'); P.cohabit = true; P.married = true;
        const baby = __kid(0, 'f', P);
        out.leave = beginParentalLeave54(baby.id, 'player', 6); __close();
        const l = family54().leaves.find(l => l.person === 'player' && l.status === 'active'); out.ends = l?.ends - s.clock.ticks;
        __month();
        // выпало сокращение: риск 1 (бросок — тот же Math.random)
        const B = typeof B27573 === 'object' ? B27573 : null, lr = layoffRisk231;
        const fake = () => 1;
        if (B) B.layoffRisk231 = fake; else layoffRisk231 = fake;
        const stop = __rand(); careerIncident18(); out.drawsLeave = stop();
        if (B) B.layoffRisk231 = lr; else layoffRisk231 = lr;
        out.jobAfter = !!s.job; out.flag = !!s.job?.lay27573; out.laidLog = s.log.slice(0, 3).some(e => e.title === 'Должность сокращена');
        // пособие 283: в месяц после декрета прогноз (работа убрана на время расчёта) считает уход «не по своей воле»
        { const x = s.clock, T = x.ticks; try { x.ticks = l.ends; out.why = typeof withoutJob27530 === 'function' && typeof lossReason283 === 'function' ? withoutJob27530(() => lossReason283(l.ends - 1), null, []) : null; } finally { x.ticks = T; } }
        // прогноз до конца декрета и факт
        const F = typeof forecast27514 === 'function' ? forecast27514(6) : [];
        const rand = Math.random; Math.random = __calm(rand); const fact = [], ticks = [], job = [];
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); ticks.push(s.clock.ticks); job.push(!!s.job); } } finally { Math.random = rand; }
        out.F = F.map(f => ({ t: f.tick, cash: f.cash, notes: f.notes })); out.fact = fact; out.ticks = ticks; out.job = job;
        out.laid = s.log.find(e => e.title === 'Должность сокращена')?.text || '';
        out.endTick = l?.ends;
        out.emp = path16().experience.employment.at(-1);
        return out;
      });
      if (r.error) check(false, '4. сценарий', r);
      else {
        check(r.leave && r.ends === 6 && r.drawsLeave >= 1 && r.jobAfter && r.flag && !r.laidLog, '4. в декрете сокращение не случается: работа на месте, отметка «после декрета»; бросок тот же (Math.random ' + r.drawsLeave + ')', r);
        check(r.why === 'fired', '4. пособие 283: в прогнозе отложенное сокращение — «не по своей воле»', r.why);
        const at = r.ticks.findIndex(t => t === r.endTick);
        check(at >= 0 && r.job[at] === false && (at === 0 || r.job[at - 1] === true) && /Сокращение отложили до конца декрета/.test(r.laid) && r.emp?.type === 'redundancy', '4. сокращение — в первый месяц после декрета, запись говорит, что его отложили', { at, job: r.job, laid: r.laid, emp: r.emp });
        const diffs = r.F.map((f, i) => Math.round(f.cash - r.fact[i]));
        check(diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && r.F.some(f => (f.notes || []).includes('сокращение')), '4. прогноз = факт через сокращение (разница ' + diffs.join(', ') + '), в прогнозе пометка «сокращение»', r.F.map((f, i) => f.t + ': ' + Math.round(f.cash) + ' / ' + Math.round(r.fact[i]) + ' ' + (f.notes || []).join(';')));
      }
      check(!errors.length, '4. ошибок нет', errors.slice(0, 3));
    }
    {
      const { r, errors } = await leaveCase('es', () => {
        __adult({ age: 32, cashK: 8 }); const out = {};
        const P = __person('Партнер', 70, 34, 'm'); P.cohabit = true; P.married = true;
        const mk = () => { const b = __kid(0, 'f', P); beginParentalLeave54(b.id, 'player', 6); __close(); return family54().leaves.find(l => l.person === 'player' && l.status === 'active'); };
        // пока сокращение отложено — ни повышения, ни прибавки
        { const co = company18(); s.job.lay27573 = { t: s.clock.ticks, co: co.id }; const n0 = (co.offers || []).length; careerOffer18('salary'); careerOffer18('promotion'); out.offers = (co.offers || []).length - n0; delete s.job.lay27573; const n1 = (co.offers || []).length; careerOffer18('salary'); out.offersFree = (co.offers || []).length - n1; }
        // А: место ждёт
        let l = mk(); endParentalLeave54(l.id); out.a = s.log.find(e => e.title === 'Декрет закончен')?.text || '';
        // Б: сокращение отложено
        l = mk(); s.job.lay27573 = { t: s.clock.ticks, co: s.job.company18.id }; endParentalLeave54(l.id); out.b = s.log.find(e => e.title === 'Декрет закончен')?.text || ''; delete s.job.lay27573;
        // В: срочный договор кончился в декрете
        l = mk(); const j = s.job; path16().experience.employment.push({ title: j.title, end: s.clock.ticks, reason: 'fixed-contract-ended' }); s.job = null;
        endParentalLeave54(l.id); out.c = s.log.find(e => e.title === 'Декрет закончен')?.text || '';
        return out;
      });
      if (r.error) check(false, '4. тексты: сценарий', r);
      else {
        check(!/сохранены/.test(r.a + r.b + r.c), '4. «Декрет закончен» больше не пишет «исходная зарплата и рабочие часы сохранены» там, где это неправда', r);
        check(r.offers === 0 && r.offersFree >= 0, '4. пока сокращение отложено — careerOffer18 (прибавка, повышение) не приходит', { o: r.offers, free: r.offersFree });
        check(/выходите на прежнее место/.test(r.a) && !/закрыть вашу должность/.test(r.a), '4. место ждёт — «вы выходите на прежнее место»', r.a);
        check(/закрыть вашу должность/.test(r.b), '4. сокращение отложено — сказано, что оно впереди', r.b);
        check(/Вернуться на прежнюю работу нельзя: срочный договор закончился/.test(r.c), '4. работы нет — сказано почему', r.c);
      }
      check(!errors.length, '4. тексты: ошибок нет', errors.slice(0, 3));
    }
    {
      const { r, errors } = await leaveCase('us', () => {
        __adult({ age: 32, cashK: 8 }); const out = {};
        const P = __person('Партнер', 70, 34, 'm'); P.cohabit = true; P.married = true;
        const b = __kid(0, 'f', P); beginParentalLeave54(b.id, 'player', 6); __close();
        const B = typeof B27573 === 'object' ? B27573 : null, lr = B ? B.layoffRisk231 : layoffRisk231;
        const run = () => { if (B) B.layoffRisk231 = () => 1; else layoffRisk231 = () => 1; try { careerIncident18(); } finally { if (B) B.layoffRisk231 = lr; else layoffRisk231 = lr; } };
        __month(); run(); out.m1 = !!s.job; out.flag = !!s.job?.lay27573;
        for (let k = 0; k < 3; k++) __month();
        out.m4 = !!s.job; out.onLeave = !!parentalLeave54('player');
        out.text = s.log.find(e => e.title === 'Должность сокращена')?.text || '';
        return out;
      });
      check(!r.error && r.m1 === true && r.flag && r.m4 === false, '4. США: первые 3 месяца декрета (FMLA) не сокращают, после — сокращают и в декрете', r);
      check(/защита кончилась/.test(r.text || '') && !/отложили до конца декрета/.test(r.text || ''), '4. США: текст — защита кончилась, а не «отложили до конца декрета»', r.text);
      check(!errors.length, '4. США: ошибок нет', errors.slice(0, 3));
    }

    // ---------- 5. Удалённые вакансии другой страны ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        __adult({ age: 30 }); const out = {};
        const x = path16();
        x.view.country = 'fr'; x.view.field = 'computing'; x.view.format = 'remote'; x.marketKey = null;
        makeVacancies16();
        out.fr = x.vacancies.filter(v => v.format === 'remote').length;
        out.frBlocked = x.vacancies.filter(v => v.format === 'remote' && !(v.allowedCountries || []).includes(s.country)).length;
        out.html = typeof vacResults2732 === 'function' ? vacResults2732() : '';
        // переехали во Францию (тот же квартал) — вакансии возвращаются
        const cc0 = s.country; s.country = 'fr'; try { makeVacancies16(); out.moved = x.vacancies.filter(v => v.format === 'remote' && v.country === 'fr').length; } finally { s.country = cc0; }
        makeVacancies16(); out.back = x.vacancies.filter(v => v.format === 'remote' && v.country === 'fr').length;
        x.view.country = 'es'; x.marketKey = null; makeVacancies16();
        out.es = x.vacancies.filter(v => v.format === 'remote').length;
        return out;
      });
      if (r.error) check(false, '5. сценарий', r);
      else {
        check(r.frBlocked === 0, '5. удалённые вакансии Франции, куда из Испании не берут, не показываются', r);
        check(/Удалённую работу работодатели во Франции дают только тем, кто живёт там же/.test(r.html), '5. пустой список объясняет почему', r.html.slice(0, 600));
        check(r.moved > 0 && r.back === 0, '5. переехали в страну вакансий — они снова видны (того же квартала); вернулись — снова скрыты', r);
        check(r.es > 0, '5. удалённые вакансии своей страны — как были', r.es);
      }
      check(!errors.length, '5. ошибок нет', errors.slice(0, 3));
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
