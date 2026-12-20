// Проверки сборки 275.90 «Сверка №13» (fixes27590-data.js, fixes27590.js, fixes27590-q.js и точечные правки 275.90).
//   node tools/verify27590_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27590_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27590*.js: проверки нового поведения файлов падают (точечные правки старых файлов BASE не
//   выключает).
// Номера — по отчётам сверки: 1 — сохранения, 2 — деньги и время, 3 — экран и тексты, 4 — стыки.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27590(-data|-q)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27590, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await require('./det27567.js').install(ctx);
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__now0) window.__now0();
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; } return p; };
    window.__adult = (age = 32) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__kid = (age = 10) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок', 'Бабушка', 'Дедушка'].includes(p.role));
      const M = __person('Мать', 70, 38, 'f'), F = __person('Отец', 70, 40, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      delete s.clubs19;
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__vac = (p, k = 'vac', len = 2) => { const st = s.where278 ??= { v: 1, t: -1, list: [], done: {}, loc: {} }; st.list ??= []; st.list.push({ id: p.id, k, a: s.clock.ticks, b: s.clock.ticks + len, cc: 'pt', city: 'Лиссабон' }); };
    window.__flush = () => new Promise(r => setTimeout(r, 0));
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27590*.js' : 'код: fixes27590*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes27590-data.js'), j = order.indexOf('fixes27590.js'), q = order.indexOf('fixes27590-q.js'), k = order.indexOf('forks306.js');
      check(d > 0 && j === d + 1 && q === j + 1 && q < k && ORD.tail(order, q, k), '0. fixes27590-data.js, fixes27590.js, fixes27590-q.js — подряд, последними перед forks306.js', order.slice(d - 1, k + 1));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(['fixes27590-data.js', 'fixes27590.js', 'fixes27590-q.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      const sw = D('offline-worker.js');
      check(/life-offline-317\.(6[5-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(sw), '0. имя кэша поднято (life-offline-317.65 или новее)');
      const ta = D('tools/text_audit.py');
      check(/LIVE_DATA = \{[^}]*'fixes27590-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27590-data\.js'/.test(ta), '0. fixes27590-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = ['fixes27590.js', 'fixes27590-q.js'].map(D).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(/275\.90/.test(D('CLAUDE.md')) && /275\.90/.test(D('CHANGES-275.txt')), '0. CLAUDE.md и CHANGES-275.txt — раздел 275.90');
      // 1.1б. Сервис-воркер: прежним сборкам из офлайн-кэша — защита очереди перед bootstrap61.js.
      const m = sw.match(/function inject27590\(html\) \{[\s\S]*?\n\}/), g = sw.match(/const guard27590 = '([^']+)'/);
      let inj = null;
      try { inj = m && g ? new Function('guard27590', m[0] + '; return inject27590;')(g[1]) : null; } catch (e) { inj = null; }
      const old = '<html><script src="a.js"></script><script src="bootstrap61.js?v=147"></script></html>';
      const out = inj ? inj(old) : '';
      check(!!inj && /<script src="fixes27590-q\.js\?v=275\.90"><\/script><script src="bootstrap61\.js/.test(out) && inj(out) === out && inj(INDEX0) === INDEX0,
        '1.1б сервис-воркер: защиту очереди — в index.html прежней сборки перед bootstrap61.js (один раз; нынешнюю не трогает)', out);
      check(/guard27590\]/.test(sw) && /storeBoot304, guard27590/.test(sw), '1.1б сервис-воркер: файл защиты — в кэше установки и отдаётся без сети', '');
      // Файл защиты — самостоятельный (только то, что есть во всех сборках).
      const qsrc = D('fixes27590-q.js');
      check(!/cfg27590|T27590|\?\?|\?\.|=>/.test(qsrc.replace(/\/\/.*$/gm, '')), '1.1б fixes27590-q.js — без новых функций и синтаксиса (подходит прежним сборкам)');
    }

    // ---------- 1. Сохранения ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 275901 });
      const r = await ev(pg, async () => {
        const out = {};
        // 1.4: новая жизнь сразу с состоянием пенсии и подростковых знакомств.
        out.born = { pen: !!s.pension283, teen: !!s.teenRomance54 };
        __adult(34);
        // 1.1: окно неизвестного вида снимается, месяц идёт.
        __room(); s.pending = [{ type: 'zzz27590', t: s.clock.ticks }];
        const t0 = s.clock.ticks;
        resolvePending();
        await __flush();
        out.drop = { left: s.pending.length, list: (window.__drop27590 || []).slice(), modal: !!$('#modal').open };
        __month();
        out.drop.moved = s.clock.ticks > t0;
        // Окно известного вида не снимается.
        const Pn = __person('Партнер', 80, 34, 'm');
        const q = { type: 'npcMove', id: Pn.id, destination: 'fr', t: s.clock.ticks };
        __room(); s.pending = [q];
        resolvePending();
        const sync = { open: !!$('#modal').open, n: s.pending.length, held: (s.director277?.g?.held || []).length, title: document.querySelector('#modal h2')?.textContent || '' };
        await __flush();
        out.known = { open: !!$('#modal').open, head: s.pending[0] === q, sync, drop: (window.__drop27590 || []).slice() };
        __close(); s.people = s.people.filter(p => p !== Pn);
        // 1.4: «Общение · Имя» не двигает счётчик id.
        const other = (cities[s.country] || []).find(c => c !== residenceCity());
        const F = __person('Друг', 75, 33, 'f'); F.city18 = other;
        const ser = s.path16?.serial;
        meetingsMenu53(F.id); __close();
        out.serial = [ser, s.path16?.serial];
        // 1.3: продолжение 274 возвращает людям деньги незавершённых дел 323.
        const O = JSON.parse(JSON.stringify(s));
        const P = O.people.find(p => p.id === F.id);
        P.privateCash = 1000;
        O.clock.tasks = [{ id: 't1', kind: 'guest323', state: 'planned', guest323: F.id, gfare323: 120, gcc323: s.country },
          { id: 't2', kind: 'inviteMove', state: 'running', far323: 1, personId: F.id, fee323: 300, feeCc323: s.country }];
        if (typeof refund90 === 'function') refund90(O);
        out.refund = { cash: P.privateCash, marks: [O.clock.tasks[0].back323, O.clock.tasks[1].feeBack323] };
        if (typeof refund90 === 'function') refund90(O);
        out.refund.twice = P.privateCash;
        return out;
      });
      if (r.error) check(false, '1. сценарий', r.error);
      else {
        check(BASE ? true : r.born.pen && r.born.teen, '1.4 новая жизнь — состояние пенсии 283 и знакомств 54 сразу (не первым показом «Планов»)', r.born);
        check(!BASE && r.drop.left === 0 && r.drop.list.includes('zzz27590') && r.drop.moved, '1.1 окно неизвестного вида снято, месяц идёт', r.drop);
        check(r.known.sync.open && r.known.open && r.known.head && !r.known.drop.includes('npcMove'), '1.1 окно известного вида открывается и не снимается', r.known);
        check(BASE || r.serial[0] === r.serial[1], '1.4 «Общение · Имя» не двигает счётчик id (s.path16.serial)', r.serial);
        check(!BASE && r.refund.cash === 1420 && r.refund.twice === 1420 && r.refund.marks.every(Boolean), '1.3 продолжение: сбор за переезд и дорога гостя — людям (один раз)', r.refund);
      }
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2. Деньги ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 275902 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(36);
        try { thought277.auto.base = 0; } catch (e) {}
        // 2.2: занятие по записи — строка прогноза в ближайший месяц, прогноз = факт.
        const t = task16('x27590', 'Кофе · проверка', 1, { startCostRatio: .002 }, 1);
        const L = lines27514(), row = L.out.find(x => x.id === 'start27590');
        out.row = { v: row?.v, want: c().cost * .002 };
        const F = forecast27514(2).map(f => f.cash);
        const k2 = at27514(2, () => lines27514().out.some(x => x.id === 'start27590'));
        __month();
        const got1 = s.cash; __month();
        out.fc = { F, got: [got1, s.cash], k2, started: t.state !== 'planned' };
        // 2.1: гости отменили после начала визита — дорогу гостю не возвращают.
        const other = (cities[s.country] || []).find(c => c !== residenceCity());
        const G = __person('Друг', 80, 35, 'f'); G.city18 = other; G.privateCash = 5000;
        const gt = task16('guest323', 'Гости · ' + G.name, 1, { guest323: G.id, cost323: 0, fare323: 0, gfare323: 300, gcc323: s.country, t0323: s.clock.ticks, cc323: s.country }, 0);
        gt.state = 'running'; gt.progress = .5; gt.startedAtTick = s.clock.ticks;
        cancelTask(gt.id);
        out.guest = { cash: G.privateCash };
        const g2 = task16('guest323', 'Гости · ' + G.name, 1, { guest323: G.id, cost323: 0, fare323: 0, gfare323: 300, gcc323: s.country, t0323: s.clock.ticks, cc323: s.country }, 0);
        cancelTask(g2.id);
        out.guest.before = G.privateCash;
        // 2.4: «к бабушке» в месяц отъезда — оплаченная няня этого месяца возвращается.
        const T = s.clock.ticks, tr = { id: 'lang-x', nanny27577: T };
        s.family17 ??= {}; s.family17.ledger ??= [];
        s.family17.ledger.push({ key: 'expense23:lang-x:nanny:' + T, tick: T, parts: [{ payer: 'player', amount: 200 }], country: s.country });
        const c0 = s.cash; nannyBack2781(tr); nannyBack2781(tr);
        out.nanny = { back: Math.round(s.cash - c0), led: s.family17.ledger.some(e => e.key === 'expense23:lang-x:nanny:' + T) };
        return out;
      });
      if (r.error) check(false, '2. сценарий', r.error);
      else {
        check(!BASE && Math.abs(r.row.v - r.row.want) < .01, '2.2 «Занятия по записи» — строка ближайшего месяца (то, что спишет startTask05)', r.row);
        check(!BASE && r.fc.k2 === false && r.fc.F.every((x, i) => Math.abs(x - r.fc.got[i]) < 1.5) && r.fc.started, '2.2 прогноз = факт на два месяца с занятием по записи', r.fc);
        check(r.guest.cash === 5000 && r.guest.before === 5300, '2.1 гости: после начала визита дорогу не возвращают, до начала — возвращают', r.guest);
        check(r.nanny.back === 200 && !r.nanny.led, '2.4 «к бабушке» в месяц отъезда: няня этого месяца возвращается (один раз)', r.nanny);
      }
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Экран и тексты ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 275903 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(35);
        // 3.8: «Встречи · Имя» у человека в отпуске.
        const F = __person('Друг', 80, 34, 'f'); __vac(F);
        out.meet = __cap(() => meetingsMenu53(F.id), /^Встречи · /);
        // 3.2: гость умер — свой текст.
        const other = (cities[s.country] || []).find(c => c !== residenceCity());
        const G = __person('Друг', 80, 35, 'm'); G.city18 = other;
        const gt = task16('guest323', 'Гости · ' + G.name, 1, { guest323: G.id, cost323: 10, fare323: 0, gfare323: 0, gcc323: s.country, t0323: s.clock.ticks, cc323: s.country }, 0);
        G.alive = false; gt.progress = gt.duration; __room(); finishTask(gt);
        out.dead = s.log.find(e => /^Гости не приехали/.test(e.title))?.text || '';
        // 3.13: «Общение · Имя» — кнопка без имени, в тексте «позвать к себе».
        const H = __person('Друг', 80, 35, 'f'); H.city18 = other; H.inner.trust = 90;
        out.dist = __cap(() => meetingsMenu53(H.id));
        // 3.9: пустое «Подробнее» не показывается (гости).
        guestMenu323(H.id);
        const more = document.querySelector('#modal details.more273');
        out.more = { has: !!more, hidden: more ? more.hidden : null, sub: (document.querySelector('#modal .sub273')?.textContent || '').slice(0, 60),
          infos: more?.querySelector('.infos273')?.textContent?.slice(0, 80), oh: more?.querySelector('.others-h273')?.hidden, all: more?.querySelector('.all273')?.hidden, others: more?.querySelector('.others273')?.innerHTML?.slice(0, 200), orig: more?.querySelector('.orig273')?.innerHTML?.slice(0, 300) };
        __close();
        // 3.10: «нужно согласие · согласие N%» — без повтора.
        out.fam = __cap(() => householdMenu54());
        // 3.17/3.20: тексты данных.
        out.t = { into: typeof intoCountry27536 === 'function' ? intoCountry27536('de') : '', mv: where2781T.mv.text, keep: Object.keys(mirror324T.quit.keepText || {}), meet: auto325T.meetTitle, yo: yoText269('Съемка ночного города') };
        // 3.6: «живёт в другой стране» — со страной.
        const Z = __person('Друг', 70, 30, 'f'); Z.country = 'fr'; Z.city18 = (cities.fr || [])[0];
        out.far = where278(Z).text;
        return out;
      });
      if (r.error) check(false, '3. сценарий', r.error);
      else {
        const cats = (r.meet?.o || []).filter(o => ['Дружеские встречи', 'Свидания'].includes(o.label));
        check(!BASE && /в отпуске/.test(r.meet?.x || '') && cats.length && cats.every(o => o.disabled && /в отпуске/.test(o.why)), '3.8 «Встречи · Имя»: человек в отпуске — причина наверху, встречи серые', r.meet);
        check(/умерл?а?\. Деньги за угощение вернулись/.test(r.dead) && !/человека больше нет/.test(r.dead), '3.2 гость умер — «Встречи не будет: Имя умер(ла)»', r.dead);
        const gb = (r.dist?.o || []).find(o => /^Позвать к себе в гости$/.test(o.label));
        check(!!gb && /позвать к себе/.test(r.dist?.x || ''), '3.13 «Общение · Имя»: «Позвать к себе в гости», в тексте — «позвать к себе»', r.dist);
        check(!BASE && r.more.has && r.more.hidden === true && /живёт далеко/.test(r.more.sub), '3.9 гости: вводный текст наверху, пустое «Подробнее» скрыто', r.more);
        const fo = (r.fam?.o || []).find(o => o.label === 'Пригласить переехать к себе');
        check(!fo || !/нужно согласие · согласие/.test(fo.hint), '3.10 «нужно согласие · согласие N%» — без повтора', fo);
        check(/семья переезжает \{C\}/.test(r.t.mv) && r.t.keep.join() === 'grades,money,tired' && /^Знакомство на занятиях/.test(r.t.meet) && r.t.yo === 'Съёмка ночного города',
          '3.5/3.7/3.19/4.P4 тексты: страна с предлогом, реплика «Секция остаётся» по причине, «Знакомство на занятиях», «Съёмка»', r.t);
        check(/живёт во Франции/.test(r.far), '3.20 «живёт во Франции», а не «в другой стране»', r.far);
      }
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3.3–3.5, 4.P2-1. Герой-ребёнок: переезд семьи ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 275904 });
      const r = await ev(pg, () => {
        const out = {};
        const { M, F } = __kid(12);
        const G = __person('Бабушка', 75, 66, 'f');
        try { familyState27(); } catch (e) {}
        // 3.3/3.5: окно «Семья переезжает» — мама ролью, страна с предлогом.
        s.where2781 = { v: 1, away: {}, told: {}, back: {}, kids: {}, asked: {}, mv: null };
        s.family17.familyMove = null;
        beginFamilyMove(M, 'de');
        const m = s.family17.familyMove;
        out.began = !!m;
        if (m && s.pending.some(q => q.type === 'move2781')) {
          const q = s.pending.find(q => q.type === 'move2781');
          out.win = __cap(() => moveMenu2781(q), /^Семья переезжает/);
        }
        s.pending = []; s.family17.familyMove = null; if (s.where2781) s.where2781.mv = null;
        // 4.P2-1: родитель под стражей переезд не начинает.
        F.custody145 = { status: 'serving', ends: s.clock.ticks + 60 };
        beginFamilyMove(F, 'de');
        out.jailMove = !!s.family17.familyMove;
        s.family17.familyMove = null;
        // 4.P2-1: ребёнок под опекой бабушки — семья (мама) уезжает без него.
        placeChild140(G, M.id, 'relative', 'loss');
        M.privateCash = c().cost * 20; F.privateCash = c().cost * 20;
        beginFamilyMove(M, 'de');
        const mm = s.family17.familyMove;
        out.part = mm ? mm.participants.includes(F.id) : null;
        if (mm) { mm.roll = 0; mm.probability = 1; completeFamilyMove17({ moveId: mm.id }); }
        out.after = { cc: s.country, occ: s.housing.occupant === G.id, mode: s.housing.mode, rec: s.log.find(e => e.title === 'Семья уехала')?.text || '', moved: !!s.log.find(e => e.title === 'Семья переехала' && e.tick === s.clock.ticks) };
        return out;
      });
      if (r.error) check(false, '3.3/4.P2-1 сценарий', r.error);
      else {
        if (r.win) {
          const st = (r.win.o || []).find(o => /^Остаться у /.test(o.label));
          check(/^(Мама|Папа) говорит, что семья переезжает в Германию/.test(r.win.x) && (!st || /^шанс, что (мама|папа) отпустит/.test(st.hint)), '3.3/3.5 «Семья переезжает»: родитель ролью, страна с предлогом', r.win);
        } else check(false, '3.3 окно «Семья переезжает» не пришло', r);
        check(!BASE && r.jailMove === false, '4.P2-1 родитель под стражей переезд семьи не начинает', r.jailMove);
        check(!BASE && r.part === false, '4.P2-1 второй родитель под стражей с семьёй не уезжает', r.part);
        check(!BASE && r.after.cc === 'es' && r.after.occ && /Семья уехала в Германию. Вы остаётесь/.test(r.after.rec), '4.P2-1 ребёнок под опекой бабушки остаётся, запись «Семья уехала»', r.after);
      }
      check(!errors.length, '3.3/4.P2-1 без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Стыки ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'eg', seed: 275905, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(38);
        const other = (cities[s.country] || []).find(c => c !== residenceCity());
        // 4.P2-2: вторая жена — «Пригласить переехать к себе» серая, при приезде не жилец.
        const W1 = __person('Партнер', 80, 36, 'f'); W1.married = true; W1.cohabit = true; W1.wife27588 = { n: 1, t: s.clock.ticks - 50, cc: s.country };
        const W2 = __person('Партнер', 80, 30, 'f'); W2.married = true; W2.city18 = other; W2.wife27588 = { n: 2, t: s.clock.ticks - 5, cc: s.country };
        out.wife = { cur: currentPartner()?.id === W1.id, why: followWhy61(W2, familyDestination61()) };
        const it = task16('inviteMove', 'Переезд · ' + W2.name, 1, { personId: W2.id, country: s.country, city: residenceCity(), follow61: 1 }, 0);
        it.progress = it.duration; __room(); finishTask(it);
        out.wife.occ = s.housing.occupant === W2.id; out.wife.rec = s.log[0]?.title;
        // 4.P3-2: партнёр издалека — за время сборов отношения испортились.
        s.people = s.people.filter(p => p.role !== 'Партнер');
        const P = __person('Партнер', 80, 37, 'f'); P.city18 = other; P.privateCash = 0;
        const ft = task16('inviteMove', 'Переезд · ' + P.name, 3, { personId: P.id, country: s.country, city: residenceCity(), far323: 1, fee323: 500, feeCc323: s.country }, 0);
        P.inner.trust = 30; P.inner.strain = 80;
        ft.progress = ft.duration; __room(); finishTask(ft);
        out.cool = { rec: s.log[0]?.title, text: s.log[0]?.text, cash: P.privateCash, co: !!P.cohabit };
        // 4.P3-1: помощник в отъезде — не «рядом»; журнал видит дело помощи.
        const A = __person('Друг', 70, 38, 'm');
        out.near0 = nearMe320(A); __vac(A); out.near1 = nearMe320(A);
        const B = __person('Друг', 70, 38, 'm');
        task16('help320', 'Помощь', 2, { helper320: B.id }, 2);
        out.comm = committed278(B, s.clock.ticks, s.clock.ticks + 2);
        // 4.P3-4: окна 278.1 в очереди — 298/300/303/311 ждут.
        s.pending = [{ type: 'kid2781', personId: 'x', tripId: 'y', t: s.clock.ticks }];
        out.busy = ['busy298', 'busy300', 'busy303', 'busy311'].map(k => typeof window[k] === 'function' ? !!window[k]() : null);
        s.pending = [];
        // 4.P3-5: родителю нужен уход — без отпусков.
        const Mo = __person('Мать', 70, 80, 'f'); Mo.aging58 = { need: 5 };
        out.odds = Object.fromEntries(odds278(Mo, s.clock.ticks + 1, false));
        Mo.aging58 = { need: 0 };
        out.odds0 = Object.fromEntries(odds278(Mo, s.clock.ticks + 1, false));
        // 4.P3-8: возвращения — не больше max на человека.
        const Cf = where2781Cfg, keep = { ...Cf }; Cf.chance = 1; Cf.gap = 0; Cf.gapAll = 0;
        const R = __person('Друг', 90, 36, 'f'); let n = 0;
        for (let i = 0; i < 8; i++) { s.clock.ticks += 7; s.director277 && (s.director277.y = null); __room(); if (w278Return({ p: R, id: R.id, k: 'vac', a: s.clock.ticks - 2, b: s.clock.ticks, cc: 'pt', city: 'Лиссабон' })) n++; }
        Object.assign(Cf, keep);
        out.ret = { n, max: Cf.max };
        // 4.P4: прибавка 325 в месяц конца работы не принимается.
        window.__auto325Lvl = 'much';
        const j = s.job; j.company18 = { id: 'co27590', grade: 1, offers: [], history: [] };
        j.company18.offers.push({ kind: 'salary', status: 'offered', expires: s.clock.ticks + 6, employerId: 'co27590', oldTitle: j.title, oldSalary: j.salary, oldGrade: 1, title: j.title, salary: j.salary + 100, department: 'x', grade: 1 });
        out.raise0 = !!raiseOffer325();
        const CE = contractEnds27530; contractEnds27530 = () => true; // работа кончается в этом месяце (договор, сокращение, травма…)
        try { out.raise1 = !!raiseOffer325(); } finally { contractEnds27530 = CE; }
        delete window.__auto325Lvl;
        return out;
      });
      if (r.error) check(false, '4. сценарий', r.error);
      else {
        check(r.wife.cur && /первой/.test(r.wife.why || ''), '4.P2-2 вторая жена: «Пригласить переехать к себе» — серая с причиной', r.wife);
        check(!r.wife.occ && /^Переезд не состоялся/.test(r.wife.rec || ''), '4.P2-2 вторая жена жильцом не въезжает', r.wife);
        check(/^Переезд не состоялся/.test(r.cool.rec || '') && /отдалились/.test(r.cool.text || '') && r.cool.cash === 500 && !r.cool.co, '4.P3-2 партнёр издалека: отношения испортились — не въезжает, сбор вернулся', r.cool);
        check(!BASE && r.near0 === true && r.near1 === false, '4.P3-1 помощник в отпуске — не «рядом»', [r.near0, r.near1]);
        check(!BASE && r.comm === true, '4.P3-1 журнал 278 видит дело помощи (helper320)', r.comm);
        check(!BASE && r.busy.every(x => x === true), '4.P3-4 окна 298/300/303/311 ждут окна 278.1', r.busy);
        check(!BASE && r.odds.vac === 0 && r.odds.biz === 0 && r.odds.long === 0 && r.odds0.vac > 0, '4.P3-5 родитель с нуждой в уходе — без отпусков журнала 278', [r.odds, r.odds0]);
        check(r.ret.n === r.ret.max, '4.P3-8 записи о возвращениях одного человека — не больше max', r.ret);
        check(!BASE && r.raise0 && !r.raise1, '4.P4 прибавка 325 в месяц конца работы не принимается', [r.raise0, r.raise1]);
      }
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Герой-ребёнок: секция, ночёвка, лагерь, 324 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 275906 });
      const r = await ev(pg, () => {
        const out = {};
        const { M, F } = __kid(10);
        // 4.P2-3: дома «тяжело», родители уже сказали «нет денег» — та же причина, что у 298.
        const type = Object.entries(clubsCatalog19).find(([id, cfg]) => !cfg.language53 && cfg.fee > 0 && clubAge23(id) && (cfg.minAge ?? 18) <= 10)?.[0];
        const P0 = pov298; pov298 = () => ({ step: 2 });
        try {
          clubOut298(type, 'no');
          out.poor = clubWhy323(type);
          s.child298.clubAsk = {};
          s.mirror323 = { v: 1, guest: {}, kids: {}, club: {} };
          // «да» в 323 — окно 298 второй раз не спрашивает.
          let tries = 0, joined = false;
          for (; tries < 40 && !joined; tries++) {
            s.clock.ticks++; delete s.mirror323.club[type]; s.child298.clubAsk = {};
            const P = main298(), ok = h2752('323|club|' + type + '|' + s.clock.ticks) < clubOdds323(type, P);
            if (!ok) continue;
            clubAsk323(type);
            out.ask = s.child298.clubAsk?.[type]?.out; out.win = $('#modal').open ? document.querySelector('#modal h2')?.textContent : null;
            joined = (s.clubs19?.memberships || []).some(m => m.type === type && m.status === 'active');
            if ($('#modal').open) closeModal();
          }
          out.joined = joined;
        } finally { pov298 = P0; }
        // 4.P3-3: мама в больнице — на ночёвку отпускает папа.
        M.bond = 95; F.bond = 50;
        __vac(M, 'hosp', 3);
        out.sleep = sleepParent323()?.id === F.id;
        // 4.P3-1: родитель в отъезде за ребёнка не решает (324).
        out.kid324 = kidFit324('tutor', M);
        // 4.P3-7: после смены — следующая не раньше чем через полгода.
        s.camps307 ??= { v: 1, hero: { plans: [], last: null } }; s.camps307.hero ??= { plans: [] };
        s.camps307.hero.last = { t: s.clock.ticks - 1, kind: 'sport', name: 'x', out: 'ok' };
        const sh = { fmt: 'day', kind: 'sport', t: s.clock.ticks + 2 };
        out.camp = campWhy323(sh);
        return out;
      });
      if (r.error) check(false, '4. сценарий героя-ребёнка', r.error);
      else {
        check(/нет денег на взнос/i.test(r.poor || ''), '4.P2-3 «тяжело» и «нет денег» в этом году — серая с причиной 298', r.poor);
        check(r.joined && r.ask === 'yes' && !r.win, '4.P2-3 «да» в 323 — записаны, окно 298 «Взнос до пятницы» не спрашивает второй раз', r);
        check(r.sleep, '4.P3-3 мама в больнице — на ночёвку отпускает папа', r.sleep);
        check(r.kid324 == null, '4.P3-1 родитель в больнице за ребёнка (репетитор) не решает', r.kid324);
        check(/^Снова в лагерь — не раньше /.test(r.camp || ''), '4.P3-7 лагерь героя-ребёнка: после смены — пауза', r.camp);
      }
      check(!errors.length, '4. ребёнок: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 5. Длинные жизни (пятый отчёт) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 275907 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40);
        // 5.1: партнёр подруги — не родня; мама — родня; о малознакомом партнёре подруги возвращение не пишется.
        const Fr = __person('Друг', 70, 40, 'f'), Pf = __person('Партнер близкого', 20, 41, 'm'), Mo = __person('Мать', 70, 68, 'f');
        try { (Fr.agency55 ??= {}).partner = Pf.id; } catch (e) {}
        out.kin = { pf: typeof kinTree27590 === 'function' ? kinTree27590(Pf) : null, mo: typeof kinTree27590 === 'function' ? kinTree27590(Mo) : null, close: close2781(Pf) };
        // 5.2: продолженная жизнь с чужой «фамилией при рождении» — при открытии запись снимается.
        const keep = { c: s.continuedFrom274, b6: s.birthSurname256, b1: s.birthSurname271 };
        s.continuedFrom274 = { id: 'life274-x' }; s.birthSurname256 = 'Шмидт'; s.birthSurname271 = { surname: 'Грей', parts: ['Грей'] };
        if (typeof birthFix27590 === 'function') birthFix27590();
        out.birth = s.birthSurname271 ? s.birthSurname271.surname : null;
        Object.assign(s, { continuedFrom274: keep.c, birthSurname256: keep.b6, birthSurname271: keep.b1 });
        // 5.4/5.5: классы и лимит.
        out.cls = recordClass277('Созвон · Нина', 'Общение', false, ['auto27590soc'], null);
        out.free = [free277('Гости · Нина', 'Общение'), free277('Гости не приехали · Нина', 'Общение')];
        // 5.6: уведомление о выезде — гостя не позвать.
        s.lease27576 = { at: s.clock.ticks + 1 };
        out.lease = heroHomeWhy323();
        delete s.lease27576;
        // 5.9: пропущенная мечта — без удвоения.
        s.thoughts2771 ??= {}; s.thoughts2771.own ??= {}; s.thoughts2771.own['dream324:any'] = s.clock.ticks;
        ignored27536({ src: 'dream324', key: 'dream324:any', t: s.clock.ticks });
        out.dream = s.thoughts2771.ign27536?.['dream324:any'] ?? 0;
        // 5.2 (324): звонок ребёнка — это связь.
        const K = __person('Ребенок', 70, 40, 'm');
        const c0 = typeof contactTick27527 === 'function' ? contactTick27527(K) : null;
        s.clock.ticks += 30; touch324(K);
        out.touch = [c0, typeof contactTick27527 === 'function' ? contactTick27527(K) : null, s.clock.ticks];
        s.clock.ticks -= 30;
        out.txt = { more: mirror324T.old.moreNo.join(' '), meet: auto325T.meetText, far: Array.isArray(mirror324T.old.textFar.weak) && mirror324T.old.textFar.weak.length > 1 && Array.isArray(mirror324T.old.text.weak) && mirror324T.old.text.weak.length > 1, sleep: typeof T27590 !== 'undefined' ? (T27590.sleep || []).length : 0 };
        return out;
      });
      if (r.error) check(false, '5. сценарий', r.error);
      else {
        check(!BASE && r.kin.pf === false && r.kin.mo === true && r.kin.close === false, '5.1 родня — по древу: партнёр подруги не родня (и о его возвращении не пишут), мама — родня', r.kin);
        check(!BASE && r.birth === null, '5.2 продолжение: чужая «фамилия при рождении» снимается при открытии', r.birth);
        check(!BASE && r.cls === 'routine', '5.4 итог встречи, на которую 325 согласилось само, — рутина', r.cls);
        check(!BASE && r.free.every(Boolean), '5.5 «Гости · Имя» и «Гости не приехали» — мимо лимита 12 в год', r.free);
        check(/съезжаете/.test(r.lease || ''), '5.6 уведомление о выезде — гостя не позвать', r.lease);
        check(!BASE && !r.dream, '5.9 пропущенная мечта близкого не удваивает срок', r.dream);
        check(r.touch[1] === r.touch[2], '5.2 (324) звонок и ответ ребёнка в «Заботе» — связь (contactTick27527)', r.touch);
        check(!/отвёла/.test(r.txt.more) && /\{отвёл\|отвела\}/.test(r.txt.more) && !/^\{H\} сводит/.test(r.txt.meet) && r.txt.far && (BASE || r.txt.sleep >= 4), '5.7/5.8 тексты: «отвела», «Занятия сводят людей», «Забота» — несколько вариантов и свой у далёкого ребёнка, ночёвка — несколько итогов', r.txt);
      }
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 6. После проверки (Опус xhigh) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 275908 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(36);
        try { thought277.auto.base = 0; } catch (e) {}
        const row = () => (lines27514().out.find(x => x.id === 'start27590') || {}).v || 0;
        const mc0 = typeof monthCost314 === 'function' ? monthCost314() : 0;
        // 6.1: концерт — билет выбранного концерта, а не доля по умолчанию.
        const t1 = task16('x27590', 'Концерт · проверка', 1, { startCostRatio: .0012 }, 1);
        t1.concert292 = { a: 'X1', cc: s.country, city: residenceCity(), ym: 0, sc: 'stadium', r: .0075 };
        out.concert = { v: row(), want: c().cost * .0075 };
        // 6.4: образ жизни видит строку; цель «Накопить запас» её не умножает.
        out.life = typeof lifestyleBase282 === 'object' ? lifestyleBase282.lines27514().out.some(x => x.id === 'start27590') : null;
        out.goal = typeof monthCost314 === 'function' ? [mc0, monthCost314()] : null;
        t1.state = 'cancelled'; s.clock.tasks = s.clock.tasks.filter(x => x !== t1);
        // 6.2: встреча, которую startTask05 не начнёт, — без строки.
        const t2 = task16('socialVisit49', 'Кофе · проверка', 1, { startCostRatio: .002, socialInvite49: 'нет-такого' }, 1);
        out.blocked = row();
        s.clock.tasks = s.clock.tasks.filter(x => x !== t2);
        // 6.4: прогноз = факт с образом жизни и занятием по записи.
        const t3 = task16('x27590', 'Кофе · проверка', 1, { startCostRatio: .003 }, 1);
        const F = forecast27514(2).map(f => f.cash); __month(); const g1 = s.cash; __month();
        out.fc = { F, got: [g1, s.cash], started: t3.state !== 'planned' };
        // 6.5: продолжение — дорога гостя, который уже в пути, не возвращается.
        const O = JSON.parse(JSON.stringify(s)), G = O.people.find(p => p.alive !== false && p.id !== 'player');
        G.privateCash = 1000;
        O.clock.tasks = [{ id: 'g1', kind: 'guest323', state: 'running', progress: .5, startedAtTick: O.clock.ticks, guest323: G.id, gfare323: 120, gcc323: s.country }];
        if (typeof refund90 === 'function') refund90(O);
        out.started = G.privateCash;
        // 6.3: продолжение 275.90 — фамилию при рождении шаг открытия не трогает.
        const keep = { c: s.continuedFrom274, b6: s.birthSurname256, b1: s.birthSurname271, m: s.bs27590 };
        s.continuedFrom274 = { id: 'life274-x' }; s.birthSurname256 = 'Петров'; s.birthSurname271 = { surname: 'Шмидт', parts: ['Шмидт'] }; s.bs27590 = 1;
        if (typeof birthFix27590 === 'function') birthFix27590();
        out.kept = s.birthSurname271?.surname || null;
        Object.assign(s, { continuedFrom274: keep.c, birthSurname256: keep.b6, birthSurname271: keep.b1, bs27590: keep.m });
        return out;
      });
      if (r.error) check(false, '6. сценарий', r.error);
      else {
        check(!BASE && Math.abs(r.concert.v - r.concert.want) < .01, '6.1 «Занятия по записи»: концерт — по билету выбранного концерта', r.concert);
        check(!BASE && r.life === true && r.goal && Math.abs(r.goal[0] - r.goal[1]) < .01, '6.4 строку видит образ жизни 282, цель «Накопить запас» её не умножает', [r.life, r.goal]);
        check(!BASE && r.blocked === 0, '6.2 встреча, которую не начнут (недоступна), — без строки', r.blocked);
        check(!BASE && r.fc.started && r.fc.F.every((x, i) => Math.abs(x - r.fc.got[i]) < 1.5), '6.4 прогноз = факт с образом жизни и занятием по записи', r.fc);
        check(!BASE && r.started === 1000, '6.5 продолжение: гостю, который уже в пути, дорогу не возвращают', r.started);
        check(!BASE && r.kept === 'Шмидт', '6.3 продолжение 275.90: шаг открытия фамилию при рождении не трогает', r.kept);
      }
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 6.3. Настоящее продолжение: имя с фамилией введено при создании, продолжаем за отца ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 275909, gender: 'm' });
      const r = await ev(pg, () => {
        intro();
        const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
        set('country', 'ru'); set('startAge', '18'); set('gender', 'm'); set('name', 'Иван Петров');
        Math.random = seeded269(91); start();
        try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
        __close(); s.clock.running = false;
        const dad = parents17().find(p => p.role === 'Отец');
        if (!dad) return { nodad: true };
        dad.alive = true; dad.age = Math.min(dad.age, 55);
        const want = dad.birthSurname271?.surname || dad.birthSurname256 || dad.surname;
        const D = deathChance258; deathChance258 = () => 1;
        try { for (let i = 0; i < 14 && !s.dead; i++) __month(); } finally { deathChance258 = D; }
        if (!s.dead) return { alive: true };
        const c = (continueCandidates274() || []).find(x => x.id === dad.id && !x.disabled);
        if (!c) return { nocand: (continueCandidates274() || []).map(x => x.label) };
        lifeStored274 = () => true; // save() в тесте заглушён — проверка записи продолжения не про это
        const okc = continueAs274(dad.id); __close();
        if (!okc || s.dead) return { nocont: true };
        const b1 = s.birthSurname271?.surname || null;
        s.birthSurname256 = 'Неверная'; // после ввода имени birthSurname256 бывает неверной — запись 275.90 всё равно цела
        if (typeof birthFix27590 === 'function') birthFix27590();
        return { want, sur: s.surname, b1, b2: s.birthSurname271?.surname || null, mark: s.bs27590, fn: typeof birthSurname271 === 'function' ? birthSurname271()?.surname : null };
      });
      if (r.error || r.nodad || r.alive || r.nocand || r.nocont) check(false, '6.3 сценарий продолжения за отца', r);
      else check(!BASE && r.mark === 1 && r.b1 === r.b2 && r.fn === r.want, '6.3 продолжение за отца (имя с фамилией введено): фамилия при рождении — отца, шаг открытия её не стирает', r);
      check(!errors.length, '6.3 без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
