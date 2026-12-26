// Проверки сборки 275.92 «Сверка №14» (fixes27592-data.js, fixes27592.js и точечные правки 275.92).
//   node tools/verify27592_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27592_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27592*.js: проверки нового поведения файлов падают (точечные правки старых файлов BASE не
//   выключает).
// Номера — по отчётам сверки №14: 1 — сохранения, 2 — деньги и время, 3 — экран и тексты, 4 — стыки, 5 — длинные жизни.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27592(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx, { seed: 27592 }); // 275.92.1: Math.random по зерну — ядро 263 и события дела иначе мигали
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
  await pg.evaluate(([country, gender]) => {
    for (const [k, v] of [['startAge', '18'], ['country', country], ['gender', gender]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }
  }, [country, gender]);
  await det.beforeBirth(pg, { seed: 27592 });
  await pg.click('text=Родиться');
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&!document.querySelector('#country')");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__adult = (age = 35) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 4; s.workHours = 40; s.illness = null;
      __close();
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } catch (e) { got = { error: String(e.message || e) }; } finally { show = old; } return got; };
  });
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27592*.js' : 'код: fixes27592*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение, тексты, тесты ----------
    {
      const order = ORD.scripts(INDEX0);
      const i281 = order.indexOf('illness281.js'), d = order.indexOf('fixes27592-data.js'), j = order.indexOf('fixes27592.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(d === i281 + 1 && j === d + 1 && q > j && k > q && ORD.tail(order, j, k), '0. fixes27592-data.js, fixes27592.js — сразу после illness281.js, перед fixes27590*.js и forks306.js', order.slice(i281, k + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(['fixes27592-data.js', 'fixes27592.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту');
      check(require('./lib/ver454').cache(D('offline-worker.js'), 76), '0. имя кэша поднято (life-offline-317.76 или новее)');
      check(/LIVE_DATA = \{[^}]*'fixes27592-data\.js'/.test(D('tools/text_audit.py')), '0. fixes27592-data.js — в LIVE_DATA text_audit');
      const src = D('fixes27592.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(/275\.92/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-275.92.txt')), '0. CLAUDE.md и CHANGES-275.92.txt');
      check(fs.existsSync(path.join(ROOT, 'CHANGES-275.91.txt')) && /Пиноккио/.test(D('CHANGES-275.91.txt')), '4.P3-4 CHANGES-275.91.txt заведён');
      check(!/OLD_REF \|\| 'origin\/main'/.test(D('tools/verify27574_saves.js')), '1.P3-2 verify27574_saves: откат по умолчанию — закреплённая прежняя сборка, не origin/main');
      const v327 = D('tools/verify327_cinema.js');
      check(/det27567/.test(v327) && /C8\.rate = 0/.test(v327), '4.P2-3 verify327_cinema: det27567, без кризиса и агента на время приглашения');
      check(/zzImportant277' && !\$\('#modal'\)\.open\) \{ show\(/.test(D('tools/verify277b_gate.js')), '4.P3-5 verify277b_gate: у тестового окна своё открытие (незнакомое окно с 275.90 снимается)');
      check(/drop\(q, t0\)/.test(D('fixes27590-q.js')) && /s\.clock\.ticks !== t0/.test(D('fixes27590-q.js')), '5.P3-1 fixes27590-q.js: окно не снимается, если за это время прошёл месяц');
      check(/'?Тендер выигран/.test(D('docs/plans/business/texts-330.md')) && /Билет на спектакль/.test(D('docs/plans/business/texts-329.md')) && /Сходили к врачу/.test(D('docs/plans/health/texts-281.md')) && /не дождалась ответа/.test(D('docs/plans/books/texts-326.md')) && /Студии/.test(D('docs/plans/books/texts-326.md')),
        '3.P3-11 копии текстов для владелицы пересобраны (330 — тендер, 329 — билеты, 281 — целиком, 326 — «не дождалась ответа» и студии)');
      // Тексты 3.P2-1: слово-носитель у названий в «ёлочках».
      const st = D('stage328-data.js'), cn = D('cinema327-data.js'), bk = D('books326-data.js');
      check(/репетировать спектакль \{Q\}/.test(st) && /премьера спектакля \{Q\}/.test(st) && /опцион на сценарий \{Q\}/.test(cn) && /о сценарии \{Q\}/.test(cn) && /от сценария \{Q\}/.test(cn) && /по сценарию \{Q\}/.test(cn) &&
        /к сценарию \{Q\}/.test(cn) && /версия сценария \{Q\}/.test(cn) && /в фильме \{Q\}/.test(cn) && /из проекта \{Q\}/.test(cn) && /показе фильма \{Q\}/.test(cn) && /к книге «\{T\}»/.test(bk) &&
        /забрать дело «'\+b\.title/.test(D('biz330.js')) && /забрать дело «'\+b\.title/.test(D('business272.js')), '3.P2-1 названия в «ёлочках» — со словом-носителем (спектакль, сценарий, фильм, проект, книга, дело)');
      check(/самостоятельно/.test(D('biz330-data.js')) && !/самим'/.test(D('biz330-data.js')) && /kitChef:'Встать к плите'/.test(D('biz329-data.js')), '3.P3-5 кнопки без «самим» / «Сами у плиты»');
      check(/expKind:'Подход'/.test(st) && /Ходит давно/.test(D('biz330-data.js')) && !/Свой человек: приводит/.test(D('biz330-data.js')) && !/спектакле \{T\} спорят/.test(D('biz330-data.js')) && !/· сейчас'/.test(D('biz329-data.js')),
        '3.P3-8 повторы: «Подход», «Ходит давно», без двойного двоеточия и «спорят/спор», без двух «сейчас»');
      check(/charAt\(0\)\.toUpperCase\(\)\+T326\.clubW/.test(D('books326.js')) && /toLowerCase\(\)\+x\[1\]\.slice\(1\)/.test(D('biz329.js')) && /card:'Ассортимент и акции'/.test(D('biz329-data.js')) && /'Роль · «'\+w\.title\+'»'/.test(D('catalog245.js')),
        '3.P3-9 регистр и подписи: кнопки клуба, список ассортимента, «Ассортимент и акции», «Роль · «…»»');
      check(/buzz:\.5/.test(D('biz329-data.js')), '3.P3-10 акция 329: всплеск внимания ×0,5 (скидка 30% больше не лучше всех при свободных местах)');
      check(/ok\('hol-03',36\)/.test(D('parents303.js')), '5.P3-2 «Праздник прошёл» (hol-03) — с лимитом, как hol-01/02');
      check(/\|\|\{\}\)\.title\|\|'Событие дела'/.test(D('business-events254.js')), '1.P3-1 пункт события дела не падает, пока данные 330 не подключены (режим ls)');
      check(/function taxBase266/.test(D('taxes266.js')) && /taxBase266\(t,0,rentTax\)/.test(D('fixes27514.js')) && /taxBase266\(null,acc\)/.test(D('books326.js')) && /'free330','back327'/.test(D('fixes27512.js')),
        '2.P2-1/2 налог: одна база taxBase266 (год, прогноз, авторские 326), free330 и вычет 327 — с пересчётом при переезде');
    }

    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f' });
    // ---------- 2. Деньги и время ----------
    {
      const r = await ev(pg, () => {
        __adult(40); const out = {};
        const t = tax266(); t.creative = 1000; t.business = 0; t.rent = 0; t.free330 = 0; delete t.back327;
        s.cash = 1e9; s.cinema327 ??= {};
        payBack327(5000, { country: s.country, v327: { studio: 'Студия' } });
        out.cr = t.creative; out.back = t.back327; out.base = taxBase266(t); out.tb = s.cinema327.taxBack ?? null;
        // Вычет прежней сборки — в базу.
        s.cinema327.taxBack = 300; taxBackMonth327(); out.mig = t.back327; out.tb2 = s.cinema327.taxBack ?? null;
        // Переезд: free330 и вычет — по курсу.
        t.free330 = 100; t.back327 = 50; t.country = 'de'; const keep = s.country; s.country = 'ru'; const r0 = fxRate86('de', 'ru'); const x = tax266(); out.fx = [x.free330 / 100, x.back327 / 50, r0]; s.country = keep; tax266();
        return out;
      });
      check(!BASE && !r.error && r.cr === 1000 && r.back === 5000 && r.base === 0 && r.tb == null, '2.P2-1 аванс 327 вернули: гонорары года (creative) не урезаны, вычет — поле back327, база налога 0', r);
      check(!BASE && !r.error && r.mig === 5300 && r.tb2 == null, '2.P2-1 вычет прежней сборки (s.cinema327.taxBack) переходит в базу один раз', r);
      check(!r.error && r.fx && Math.abs(r.fx[0] - r.fx[2]) < 1e-6 && Math.abs(r.fx[1] - r.fx[2]) < 1e-6, '2.P2-2 переезд: free330 и вычет 327 — в валюте новой страны', r);
    }
    {
      const r = await ev(pg, () => {
        const id = Object.keys(illness281List).find(k => illness281List[k].kind === 'organ' || illness281List[k].kind === 'vessel');
        const T = s.clock.ticks; s.ill281 = { v: 1, plan: { id, st: 'treat', win: true, end: T + 1, n: 1, dxT: T - 2, die: T + 100, how: 'insurance', pr: .5 }, hist: [], chronic: [], n: 1 };
        const a = maint281(T + 3), ch = s.ill281.chronic.length;
        const b = maint281(T); s.ill281 = null;
        return { id, a: a.length, ch, b: b.length };
      });
      check(!BASE && !r.error && r.a > 0 && r.ch === 0 && r.b === 0, '2.P3-1 стабилизация 281 видна в прогнозе с месяца после курса (исход известен), хроники в s не прибавилось', r);
      const r2 = await ev(pg, () => ({ k: typeof KIND27563 === 'object' && KIND27563.businessOffer254, w: String(businessOffer254).includes('stops27563') }));
      check(!BASE && r2.k === 'business254' && r2.w, '2.P3-2 событие дела 254 держит время списком stop27563 (keepRun27563)', r2);
    }
    // ---------- 1. Сохранения ----------
    {
      const r = await ev(pg, () => {
        const b = { id: 'b9', status: 'active', title: 'Тест', country: s.country, city: residenceCity(), cases254: { cases: [{ id: 'q9', event: 'X1', status: 'offered', expires: s.clock.ticks + 2, business: 'b9' }] } };
        const keep = ownedEnterprises168, act = decisionActive24; ownedEnterprises168 = () => [b];
        let ok = true; try { decisionItems24(); } catch (e) { ok = String(e.message); } finally { ownedEnterprises168 = keep; }
        // Новая работа портфолио: сведения карточки — при создании.
        const x = creative47(); const n = x.works.length;
        const fake = { id: 'w9', track: 'cinema', kind: 'sample', title: 'Короткий метр', quality: 60, tick: s.clock.ticks };
        const F = finishTask; const t9 = { id: 't9', kind: 'zz9', state: 'running', progress: 1, duration: 1 };
        let had = null;
        const inner = B27592.finishTask; B27592.finishTask = function (t) { if (t === t9) { x.works.push(fake); return; } return inner.apply(this, arguments); };
        try { finishTask(t9); had = !!fake.details60; } finally { B27592.finishTask = inner; x.works.splice(n); }
        return { ok, had };
      });
      check(r.ok === true, '1.P3-1 «Ожидают ответа» с событием дела, которого нет в индексе, — без ошибки', r);
      check(!BASE && !r.error && r.had === true, '1.P3-4 новая работа портфолио получает сведения карточки (details60) сразу, а не первой отрисовкой', r);
    }
    // ---------- 4. Стыки: «тяжело болен сейчас» ----------
    {
      const r = await ev(pg, () => {
        __adult(35); const T = s.clock.ticks, out = {};
        s.job = { ...s.job, professionId: 'stageactor', employer: 'Театр «Проба»', title: 'Актёр театра' };
        out.home0 = typeof home325 === 'function' ? home325() : null;
        s.ill281 = { v: 1, plan: { id: 'lung', st: 'treat', end: T + 4, n: 1, dxT: T - 1, die: T + 60, how: 'insurance', pr: .4 }, hist: [], chronic: [], n: 1 };
        out.sick = typeof sickNow92 === 'function' ? sickNow92() : null;
        out.home = home325(); out.cand = cand327(); out.agent = agentWhy328(); out.at = heroAt278().at; out.away = heroAway278();
        const b = { id: 'bz', country: s.country, city: residenceCity(), status: 'active' }; out.present = businessPresent263(b);
        s.ill281.plan.st = 'pal'; out.homePal = home325(); out.atPal = heroAt278().at;
        s.ill281 = null; out.atNo = heroAt278().at;
        // Сезон штатного актёра: нет права работать — сезон ждёт; после распределения «Попросить роль» не показывается.
        delete s.stage328; staffMonth328(); const k1 = s.stage328?.tr?.cur?.k;
        s.workRight2756 = { status: 'suspended', since: T, until: T + 3 }; s.clock.ticks++; staffMonth328(); const k2 = s.stage328?.tr?.cur?.k;
        delete s.workRight2756; s.clock.ticks++; staffMonth328(); const k3 = s.stage328?.tr?.cur?.k;
        const w = __cap(() => seasonMenu328(), /Сезон/); __close();
        out.k = [k1, k2, k3]; out.late = (w?.o || []).filter(o => o.why === T328.askWhy.late).length; out.asks = (w?.o || []).filter(o => /^Попросить роль/.test(o.label)).length;
        s.clock.ticks = T;
        return out;
      });
      check(!BASE && !r.error && r.sick === 'treat' && r.home === false && r.cand === null && /лечитесь/.test(r.agent) && r.at === 'hospital' && !!r.away && r.present === false && r.homePal === false && r.atPal === 'home' && r.atNo === 'home',
        '4.P2-2 лечение 281: без самостоятельности 325, приглашений 327, агента 328, «на месте» 263; где герой — «на лечении» (в паллиативе — дома)', r);
      check(!BASE && !r.error && r.k[0] === 1 && r.k[1] === 1 && r.k[2] === 2, '4.P2-1 сезон штатного актёра ждёт, пока нет права работать (и на больничном, лечении 281, под стражей)', r);
      check(!BASE && !r.error && r.late === 0 && r.asks === 0, '3.P3-7 «Сезон в труппе» после распределения — без серых «Попросить роль»', r);
    }
    {
      const r = await ev(pg, () => {
        __adult(35); const T = s.clock.ticks, out = {};
        // Перенос премьеры 330 — дело своей постановки 328 идёт до новой даты.
        // (внутри advanceMonth: clock.js убирает законченное дело из расписания раньше finishTask)
        const ds = dirShow328; dirShow328 = () => ({ prem: T + 4 });
        const t = { id: 'tdir', kind: 'direct328', label: 'Своя постановка', state: 'running', progress: 1.9, duration: 2, hours: 1, start328: T - 1, biz328: 'x', show328: 'y', startedAtTick: T - 1 };
        s.clock.tasks.push(t);
        try { __close(); s.clock.running = false; advanceMonth(); __close(); } finally { dirShow328 = ds; }
        out.dur = t.duration; out.state = t.state; out.inList = s.clock.tasks.includes(t); s.clock.tasks = s.clock.tasks.filter(x => x !== t);
        // Больничный поверх идущего: место держат от первого начала.
        s.health284 = null; st284();
        const a = startSick284('Перелом', 'тяжёлая', 10); const f0 = a?.first;
        s.clock.ticks = T + 2; const b = startSick284('Пневмония', 'тяжёлая', 3); out.first = [f0, b?.first]; s.clock.ticks = T;
        // Срок ответа на событие дела — датой.
        out.dl = decisionDeadline24({ business: 'b', event: 'E0001', expires: T + 2 });
        return out;
      });
      check(!BASE && !r.error && r.dur === 5 && r.inList, '4.P3-1 премьеру перенесли — дело «своя постановка» продлено до новой даты (в ходе месяца)', r);
      check(!BASE && !r.error && r.first[0] != null && r.first[0] === r.first[1], '4.P3-6 больничный поверх идущего держит место от первого начала', r);
      check(!BASE && !r.error && /^Ответить до конца /.test(r.dl), '3.P3-12 событие дела: «Ответить до конца …», а не «в течение N мес.»', r);
    }
    // ---------- 5. Длинные жизни: своё дело (внутри месяца) ----------
    {
      const r = await ev(pg, () => {
        __adult(40); const out = {};
        s.job = null; s.skill = 60; s.illness = null;
        const open = () => { s.cash = Math.max(s.cash, 1e7); const spec = Object.keys(enterpriseSpecialties153.services || {}).find(k => k !== 'school196') || null; if (!startEnterprise152('services', 'Проверка', spec, ownedEnterprises168().length > 0)) return null; const b = s.enterprise152; b.mode263 = 'self'; b.staff155 = []; b.fit263 = 1; s.pending = []; __close(); return b; };
        const month = () => { __close(); s.clock.running = false; if (s.director277) s.director277.y = null; advanceMonth(); __close(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __close(); } };
        const b = open(); if (!b) return { none: true };
        for (let i = 0; i < 3; i++) month();
        // Покрытие: срок — этот месяц, денег хватает.
        const T = s.clock.ticks; b.cash = -Math.round(c().cost / 24 / fxRate86(b.country)); const F0 = b.final272 = { at: T - 3, until: T + 1 };
        s.cash = c().cost * 5;
        const F = forecast27514(2); const mb = monthlyBudget();
        out.fcLine = (F[0]?.out || []).some ? null : null;
        const L = at27514(1, lines27514); out.line = (L.out || []).find(x => /из ваших денег/.test(x.label))?.v || 0;
        const h0 = (b.history || []).length, c0 = s.cash;
        month();
        out.cov = { status: b.status, cash: b.cash, fin: b.final272 === F0, ran: (b.history || []).length > h0, rec: s.log.some(e => e.title === 'Долг дела закрыли сами'), need: Math.round((ensureFamily17().ledger.find(e => /^expense23:debt27592:/.test(e.key || ''))?.parts || []).reduce((n, p) => n + (p.amount || 0), 0)) };
        out.cost = mb && mb.cost; out.fc = F.map(x => Math.round(x.cash));
        // Ничтожный долг.
        const T2 = s.clock.ticks; b.cash = -1; const F2 = b.final272 = { at: T2 - 2, until: T2 + 1 }; month();
        out.tiny = { status: b.status, fin: b.final272 === F2, rec: s.log.some(e => e.title === 'Долг дела списан') };
        // Деньги владельца: пункт «На счёте дела N», кнопка «Перевести себе».
        const b3 = { id: 'b3', status: 'active', title: 'Ромашка', country: s.country, city: residenceCity(), cash: c().cost * 10 };
        const ko = ownedEnterprises168, kr = reserve92; ownedEnterprises168 = () => [b3]; reserve92 = () => 0;
        s.cash = 0; const it = decisionItems24().find(i => i.ref?.kind === 'bzcash27592');
        s.cash = c().cost * 2; const it2 = decisionItems24().find(i => i.ref?.kind === 'bzcash27592');
        ownedEnterprises168 = ko; reserve92 = kr;
        out.item = it ? it.title : null; out.item2 = !!it2;
        return out;
      });
      check(!BASE && !r.error && !r.none && r.cov.status === 'active' && !r.cov.fin && r.cov.ran && r.cov.rec, '5.P2-5 недостачу по сроку покрывают ваши деньги: месяц дела идёт, запись «Долг дела закрыли сами» в «Истории» (тег «Своё дело»)', r);
      check(!BASE && !r.error && !r.none && Math.abs(r.line - r.cov.need) <= Math.max(2, r.cov.need * .02), '5.P2-5 прогноз и monthlyBudget видят покрытие: строка месяца срока — недостача без расхода этого месяца', r);
      check(!BASE && !r.error && !r.none && r.tiny.status === 'active' && !r.tiny.fin && r.tiny.rec, '5.P2-5 ничтожный долг по сроку — списан, запись в «Истории»', r);
      check(!BASE && !r.error && /^На счёте дела /.test(r.item || '') && !r.item2, '5.P2-3 деньги на счёте дела, а у вас пусто — пункт «На счёте дела N»; деньги есть — пункта нет', r);
    }
    // ---------- 5. Гонорары и возраст ----------
    {
      const r = await ev(pg, () => {
        __adult(40); const out = {};
        const o = { track: 'theatre', fee: c().wage * 5, duration: 3, hours: 8, country: s.country }; feeCap92(o);
        out.cap = o.fee / c().wage; out.capOk = Math.abs(out.cap - cfg27592.fee.rate / 12 * 3 * 8 / 40) < 1e-3;
        const lit = { track: 'literature', fee: c().wage * 5, duration: 3, hours: 8, country: s.country }; feeCap92(lit); out.lit = lit.fee / c().wage;
        const n40 = creativeMarket47().filter(o => ['theatre', 'cinema', 'music'].includes(o.track)).length;
        s.age = 76; const n76 = creativeMarket47().filter(o => ['theatre', 'cinema', 'music'].includes(o.track)).length; out.k76 = ageK92(); s.age = 40;
        out.n = [n40, n76];
        return out;
      });
      check(!BASE && !r.error && r.capOk && r.lit === 5, '5.P2-4 потолок ставки проекта театра/кино/музыки — к зарплате страны за те же часы (книги и прочее не трогает)', r);
      check(!BASE && !r.error && r.k76 <= .25 && r.n[1] < r.n[0], '5.P2-4 после 60 лет ролей и заказов сцены меньше', r);
      const r2 = await ev(pg, () => ['clientInvitation50', 'cinemaInvitation191', 'creativeBridge193'].map(k => { const f = String(window[k]); return /base\.apply\(this,\s*r\)/.test(f) && !/return null;\}catch/.test(f); })) /* 562: внешняя обёртка с 479 — потолок fixes479 (тоже зовёт base всегда); правило 275.92 сверяется по тексту fixes27592.js */;
      if (Array.isArray(r2)) { const src92 = require('fs').readFileSync(require('path').join(__dirname, '..', 'fixes27592.js'), 'utf8'); r2.push(/C92\.fee\.tracks\.includes\(a\.offer\.track\)/.test(src92) && /base\.apply\(this,r\)/.test(src92)); }
      check(!BASE && !r2.error && r2.every(Boolean), '5.P2-4 приглашения 50/191/193: спад только у сцены, сама функция зовётся всегда (её броски не пропадают)', r2);
    }
    // ---------- 5. Финал 309 ----------
    {
      const r = await ev(pg, () => {
        const L = { H: s, cc: s.country, male: false, child: false, ageAt: () => 50, yearAt: () => 2060 };
        const id = Object.keys(illness281List).find(k => !['frail'].includes(illness281List[k].kind) && illness281List[k].kind !== 'tb');
        const r1 = { kind: 'ill281', t: 0, a: 50, y: 2060, pick: { id, how: 'insurance', pr: .15, n: 1 }, alt: [{ how: 'clinic', pr: .45 }, { how: 'pal' }] };
        const v1 = forkView309(L, r1);
        const r2 = { ...r1, alt: [{ how: 'clinic', pr: .16 }, { how: 'pal' }] }; const v2 = forkView309(L, r2);
        const f = forkView309(L, { kind: 'film326', t: 0, a: 45, y: 2055, pick: { id: 'p1', T: 'Книга', S: 'Студия «Свет»', fee: 1000, rest: 2000, cc: s.country, yes: 1 } });
        const o = forkView309(L, { kind: 'opt327', t: 0, a: 45, y: 2055, pick: { id: 'w1', T: 'Окно', S: 'Студия «Свет»', fee: 1000, cc: s.country, yes: 0 } });
        return { alt: v1?.alt, v2: v2 === null, f: f && [f.pick, f.what], o: o && [o.pick, o.alt[0]] };
      });
      check(!BASE && !r.error && Array.isArray(r.alt) && r.alt.length === 1 && /^Могли выбрать: .+; .+\.$/.test(r.alt[0]), '5.P2-1 финал: «Диагноз» — «Могли выбрать: …; …»', r);
      check(!BASE && !r.error && r.v2, '5.P3-3 финал: «Диагноз», где выбор почти не менял шанс, — не развилка', r);
      check(!BASE && !r.error && r.f && /экранизацию «Книга»/.test(r.f[0]) && r.f[1] && r.o && /сценарий «Окно» себе/.test(r.o[0]) && /Студия «Свет»/.test(r.o[1]), '5.P2-2 финал: развилки экранизации 326 и опциона 327', r);
      const r2 = await ev(pg, () => {
        const H = JSON.parse(JSON.stringify(s)); H.dead = true; H.age = 79;
        H.creative27 = { projects: Array.from({ length: 12 }, (_, i) => ({ id: 'p' + i, title: 'Книга ' + i, status: 'published', seg326: i < 3 ? [{ k: 'tr' }] : [], film326: i === 0 ? { st: 'film' } : null })) };
        H.creative47 = { works: Array.from({ length: 34 }, (_, i) => ({ id: 'r' + i, track: i % 2 ? 'theatre' : 'cinema', kind: 'paid', quality: 50 + i, title: 'Роль', story189: { title: 'Фильм ' + i }, v327: i === 5 ? { lv: 4, role: 'acting' } : null })), applications: [] };
        const d = finaleData309(H, H);
        return { all: (d?.all || []).map(f => f.k), titles: (d?.titles || []).map(t => t.text), facts: (d?.facts || []).map(f => f.text) };
      });
      check(!BASE && !r2.error && r2.all.includes('books92') && r2.all.includes('roles92') && r2.titles.concat(r2.facts).some(x => /книг/i.test(x)), '5.P2-2 финал видит творческую жизнь: книги, роли, титул', r2);
    }
    // ---------- 5. Повторы и вечные пункты ----------
    {
      const r = await ev(pg, async () => {
        __adult(35); const out = {}, T = s.clock.ticks;
        // «Подвернули ногу»: текст по-своему, второй раз за два года не приходит.
        const z = incidents56(); z.lastEvent = -999; z.events = []; z.injury = null; delete s.fix27592;
        const q1 = createIncident56('ankle'); out.t1 = q1?.text || null;
        if (q1) q1.status = 'answered'; z.lastEvent = -999; z.injury = null;
        const q2 = createIncident56('ankle'); out.q2 = !!q2;
        // 275.92.1: через два года нога снова может подвернуться; без ответа «Помощь организована с задержкой» — не дольше, чем без помощи (273.9).
        z.lastEvent = -999; z.injury = null; s.clock.ticks = T + 25;
        const q3 = createIncident56('ankle'); out.q3 = !!q3;
        if (q3 && z.injury) { const nat = z.injury.ends; s.clock.ticks = q3.expires + 1; incidentBegin56(); out.late = { nat, end: z.injury ? z.injury.ends : null, st: q3.status }; }
        z.injury = null; z.events = []; s.clock.ticks = T;
        // «Вечер с увлечением»: показанный текст не повторяется.
        s.hobbies = { art: { sessions: 5 } }; const n1 = hobbyNote2739(T);
        (s.fix27592 ??= {}).hob = [hk92(n1.text)]; const n2 = hobbyNote2739(T);
        out.hob = [n1?.text, n2?.text];
        // «стало трудно по хозяйству» — одному человеку не чаще раза в пять лет.
        const L0 = s.log.length; log('Зоя: стало трудно по хозяйству', 'Текст.', 'Семья'); log('Зоя: стало трудно по хозяйству', 'Текст.', 'Семья'); out.el = s.log.filter(e => e.title === 'Зоя: стало трудно по хозяйству').length;
        // Гражданство: у рождённого в стране — пункта нет.
        s.citizenships = []; const n = citizenshipState231(), need = naturalizationQuote45().required; s.birthCountry = s.country;
        n.since = T - need - 2; out.citNew = adminItems45().some(q => q.type === 'citizenship');
        n.since = T - need - 13; out.cit = adminItems45().some(q => q.type === 'citizenship');
        // Защита очереди 275.90: месяц прошёл — окно не снимается.
        s.pending = [{ type: 'zzNone92' }]; resolvePending(); s.clock.ticks++; await new Promise(r => setTimeout(r, 0));
        out.keep = s.pending.length === 1; s.clock.ticks = T; s.pending = [{ type: 'zzNone92' }]; resolvePending(); await new Promise(r => setTimeout(r, 0)); out.drop = s.pending.length === 0;
        s.pending = [];
        return out;
      });
      check(!BASE && !r.error && r.t1 && !/^Нога болит/.test(r.t1) && r.q2 === false, '5.P3-2 «Подвернули ногу»: свой текст и не чаще раза в два года', r);
      check(!r.error && r.q3 && r.late && r.late.end != null && r.late.end <= r.late.nat, '5.P3-2 нога через два года — снова; без ответа «Помощь организована с задержкой» не дольше, чем без помощи (273.9)', r);
      check(!BASE && !r.error && r.hob[0] && r.hob[1] && r.hob[0] !== r.hob[1], '5.P3-2 «Вечер с увлечением»: показанный текст не повторяется', r);
      check(!BASE && !r.error && r.el === 1, '5.P3-2 «Имя: стало трудно по хозяйству» — не каждый год одному человеку', r);
      check(!BASE && !r.error && r.cit === false && r.citNew === true, '5.P3-4 «Гражданство · Можно начать процедуру» — показывается (и рождённому в стране негражданину), через год после появления уходит', r);
      check(!r.error && r.keep && r.drop, '5.P3-1 защита очереди: окно, которое шлюз вернёт позже (месяц прошёл), не снимается; незнакомое в том же месяце — снимается', r);
    }
    // ---------- 3. Экран ----------
    {
      const r = await ev(pg, async () => {
        __adult(35); const out = {}, T = s.clock.ticks;
        // Отмена полного метра с авансом: без «Вернётся», потеря — гонорар.
        const a = { id: 'a92', adv327: 100, status: 'accepted', offer: { fee: 1000, v327: { studio: 'Студия' } } }; creative47().applications.push(a);
        const t = { id: 't92', kind: 'creativeWork47', v327: { st: [{ m: 2 }, { m: 2 }, { m: 2 }], i: 0 }, application47: 'a92', progress: 0, duration: 6, state: 'planned', hours: 4 };
        const rows = cancelRows27576(t).rows; out.rows = rows.map(x => x.label + ': ' + x.value);
        creative47().applications = creative47().applications.filter(x => x !== a);
        // Опцион 327: главные кнопки — над таблицей.
        const w = { id: 'w92', track: 'cinema', kind: 'sample', kind327: 'script', quality: 60, tick: T, story189: { title: 'Окно на север' }, own327: { st: 'optOffer', until: T + 3, studio: 'Студия «Свет»', opt: { fee: 100, rights: 200, go: .5, goRoll: .3, months: 12, prod: 6 } } };
        creative47().works.push(w); optMenu327('w92'); await new Promise(r => setTimeout(r, 0));
        const d = $('#modal'), kids = [...d.children], io = kids.findIndex(e => e.classList.contains('options')), idt = kids.findIndex(e => e.classList.contains('detail20'));
        out.lift = [io, idt]; out.text = d.textContent.includes('по сценарию «Окно на север»'); __close();
        creative47().works = creative47().works.filter(x => x !== w);
        return out;
      });
      check(!BASE && !r.error && !r.rows.some(x => /^Вернётся/.test(x)) && r.rows.some(x => /^Аванс/.test(x)) && r.rows.some(x => /^Потеряется: гонорар/.test(x)), '3.P2-4 отмена полного метра с авансом: «Аванс — вернёте», «Потеряется: гонорар», без «денег не брали»', r);
      check(!BASE && !r.error && r.lift[0] >= 0 && r.lift[1] >= 0 && r.lift[0] < r.lift[1], '3.P2-3 «Студия хочет опцион»: кнопки над таблицей', r);
      check(!r.error && r.text, '3.P2-1 «…право снять фильм по сценарию «…»»', r);
    }
    check(!errors.length, 'ошибок на странице нет', errors.slice(0, 5));
    await ctx.close();
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
