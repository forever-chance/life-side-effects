// Проверки сборки 325 «Самостоятельность» (autonomy325-data.js, autonomy325.js).
//   node tools/verify325_autonomy.js            — с индексом цен 294
//   INF=off node tools/verify325_autonomy.js    — без индекса
//   BASE=1 — index.html без autonomy325*.js: проверки нового поведения падают (так было до 325).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение (порядок, офлайн-список, кэш, director), text_audit, без Math.random и lookbehind, документы.
//  1. Уровень: новая жизнь — «немного», старое сохранение — «нет» (снимок в первом месяце), «Настройки» —
//     строка и окно, выбор пишет только кнопка; отрисовка окна не пишет.
//  2. Свободный вечер с увлечением: без работы — дело hobby без денег, «Свободный вечер · …» (рутина), новое
//     увлечение — запись «Новое увлечение · …»; с работой на «немного» и на «нет» — ничего.
//  3. Приглашение друга, на которое не ответили месяц: «Согласились · Имя», дело встречи; в первый месяц — нет;
//     спрятанное шлюзом — нет; кофе — только на «заметно».
//  4. Знакомство на занятиях: новый «Знакомство» с met325, запись; друзей много — нет; не чаще раза в год.
//  5. «Заметно»: прибавка без новых часов принимается сама (зарплата, запись с пометкой); на «немного» и повышение — нет.
//  6. Черты: ключи auto.* в trait2772 (по одному знаку), домосед реже, «только подписи» — без поправки.
//  7. Деньги: на «немного» месяц самостоятельности ничего не списывает; прогноз месяца = факт.
//  8. Месяц и окно не тратят Math.random; NaN нет; продолжение 274 переносит уровень; скорость прохода (мир 300+).
//  9. Десять лет без работы на «немного»: вечеров, встреч и знакомств — в меру.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="autonomy325(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 325, gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  // Под webdriver новая жизнь — «нет» (сидированные тесты прежних сборок); этот тест просит уровень жизни как у игрока.
  await ctx.addInitScript(() => { window.__auto325Def = 'some'; });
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
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; } return p; };
    // Взрослый без работы: своё съёмное жильё, деньги на полгода, учёбы нет.
    window.__idle = (age = 34) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = null; s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      try { const x = path16(); x.study = null; x.applications = []; } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.clock.tasks = [];
      s.hobbies = {};
      if (s.director277) s.director277.y = null;
    };
    window.__work = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.workHours = 40; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Приглашение друга (social49): hostRole, kind; создано на тике t.
    window.__invite = (kind = 'walk') => { const x = social49(); x.lastOffer = -100; x.invitations = x.invitations.filter(q => !['offered', 'active'].includes(q.status)); const f = __person('Друг', 70); x.hosts = {}; const q = socialInvite49(f, kind); if ($('#modal').open) closeModal(); return { q, f }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

// Месяц самостоятельности отдельно (без остального месяца): шансы задаются числами.
const PREP = () => {
  window.__set = (o = {}) => { const C = auto325Cfg; C.hobby.some = o.hobby ?? 0; C.hobby.much = o.hobby ?? 0; C.hobby.work = o.hobbyWork ?? 0; C.invite.some = o.invite ?? 0; C.invite.much = o.invite ?? 0; C.meet.some = o.meet ?? 0; C.meet.much = o.meet ?? 0; C.hobby.newTry.some = o.newTry ?? .25; C.hobby.newTry.much = o.newTry ?? .35; C.invite.cap = o.cap ?? .95; C.meet.cap = o.cap ?? .8; };
  window.__m325 = () => { s.auto325 && (s.auto325.mt = null); s.clock.ticks++; month325(); };
  // Начало месяца для прибавки «заметно» (как в advanceMonth: тик новый, до денег).
  window.__rb = (inc = true) => { if (inc) s.clock.ticks++; adv325 = 1; try { raiseBegin325(); } finally { adv325 = 0; } };
  // Закончить дела hobby325 (как месяц: finishTask).
  window.__finish = () => { const out = []; for (const t of [...s.clock.tasks]) if (t.kind === 'hobby325' && t.auto325) { t.state = 'running'; t.progress = 1; s.clock.tasks = s.clock.tasks.filter(x => x !== t); finishTask(t); out.push(t); } return out; };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без autonomy325*.js' : 'код: autonomy325*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const m4 = order.indexOf('mirror324.js'), d = order.indexOf('autonomy325-data.js'), j = order.indexOf('autonomy325.js'), k = order.indexOf('forks306.js');
      check(BASE || d === m4 + 1 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. autonomy325-data.js и autonomy325.js — сразу после mirror324.js, последними перед forks306.js', order.slice(Math.max(0, m4 - 1), k + 2));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['autonomy325.js', 'autonomy325-data.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(6[4-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.64 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(6[4-9]|[7-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js ?v=317.64 или новее');
      const dd = D('director277-data.js');
      check(BASE || ["['routine',{fn:'auto325',re:/^Свободный вечер · /}]", "['ordinary',{fn:'auto325',re:/^(Новое увлечение|Новое знакомство|Знакомство на занятиях) · /}]" /* 275.90 */, "['sketch',{fn:'auto325',re:/^Согласились · /}]", "['must',{fn:'auto325',re:/^Прибавка · /}]"].every(x => dd.includes(x)), '0. director277-data.js: классы записей 325 — только у своих записей (источник auto325)');
      check(BASE || !/Появился новый знакомый/.test(dd), '0. мёртвой фразы итогов года для «Новое знакомство» нет (её ловит прежняя)');
      const dt = D('autonomy325-data.js');
      check(BASE || !/вы \[|Вы \[/.test(dt) && !/\[сам\|сама\]/.test(dt), '0. при «вы» глагол во множественном («вы взялись», «вы сами») — без разметки рода героя');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'autonomy325-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'autonomy325-data\.js'/.test(ta), '0. autonomy325-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('autonomy325.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /transformLife274=function/.test(src), '0. продолжение 274 — своя обёртка');
      check(BASE || /autonomy325/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-325.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/autonomy/plan-325.md')) && fs.existsSync(path.join(ROOT, 'docs/plans/autonomy/texts-325.md')), '0. CLAUDE.md, CHANGES-325.txt, plan-325.md, texts-325.md');
    }

    // ---------- 1–6, 8 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        // --- 1. уровень ---
        out.fresh = s.auto325?.lvl ?? null;
        __idle(34);
        const R0 = __rand();
        const snap0 = SNAP();
        const set = __cap(() => settings277(), /^Настройки$/);
        const snap1 = SNAP(); out.setDiff = snap1 !== snap0 ? __diff(snap0, snap1) : null;
        out.row = set?.o.map(o => o.label).find(l => /^Самостоятельность/.test(l)) || null;
        const menu = __cap(() => autoMenu325(), /^Самостоятельность$/);
        out.menu = menu && { x: menu.x, o: menu.o.map(o => o.label + ' | ' + o.hint) };
        out.menuWrites = SNAP() !== snap1; out.menuDiff = out.menuWrites ? __diff(snap1, SNAP()) : null; out.menuRand = R0();
        // выбор «Заметно» пишет
        const mu = menu?.o.find(o => /Заметно/.test(o.label)); if (mu) { mu.fn(); }
        out.picked = s.auto325?.lvl;
        s.auto325.lvl = 'some';
        // старое сохранение: нет s.auto325 — «нет», первый месяц заводит состояние без событий
        const keep = s.auto325; delete s.auto325;
        out.oldLvl = lvl325();
        __set({ hobby: 1, invite: 1, meet: 1 });
        const n0 = s.clock.tasks.length; __m325();
        out.oldState = s.auto325 && { lvl: s.auto325.lvl }; out.oldTasks = s.clock.tasks.length - n0;
        s.auto325 = keep; s.auto325.lvl = 'some';
        // --- 2. свободный вечер ---
        s.clock.tasks = []; __set({ hobby: 1 });
        const cash0 = s.cash, R1 = __rand(); __m325(); out.monthRand = R1();
        const t = s.clock.tasks.find(x => x.kind === 'hobby325');
        out.task = t && { label: t.label, cost: t.startCostRatio, hours: t.hours, auto: !!t.auto325, state: t.state };
        // прежние «Чем хочется заняться?» не заблокированы вечером 325
        out.hobbyMenuFree = !s.clock.tasks.some(x => x.kind === 'hobby');
        out.cashMonth = s.cash - cash0;
        const logN = s.log.length, R2 = __rand(); const fin = __finish(); out.finRand = R2();
        const added = s.log.slice(0, s.log.length - logN).map(e => e.title);
        out.added = added; out.hob = t && { ...s.hobbies[t.hobby] };
        out.freeLog = s.log.some(e => /^Свободный вечер · /.test(e.title));
        // второй вечер того же увлечения — без записи «Новое увлечение»
        __set({ hobby: 1, newTry: 0 }); __m325(); const t2 = s.clock.tasks.find(x => x.kind === 'hobby325');
        const logN2 = s.log.length; __finish(); out.second = { same: t2?.hobby === t?.hobby, added: s.log.slice(0, s.log.length - logN2).map(e => e.title) };
        // работа на «немного» и уровень «нет» — ничего
        __work(); s.clock.tasks = []; __m325(); out.workSome = s.clock.tasks.length;
        s.auto325.lvl = 'much'; __set({ hobbyWork: 1 }); __m325(); out.workMuch = s.clock.tasks.filter(x => x.kind === 'hobby325').length;
        s.job = null; s.clock.tasks = []; s.auto325.lvl = 'off'; __set({ hobby: 1 }); __m325(); out.offTasks = s.clock.tasks.length;
        s.auto325.lvl = 'some';
        // болезнь, усталость — ничего
        s.illness = { name: 'Простуда', left: 1 }; __m325(); out.ill = s.clock.tasks.length; s.illness = null;
        s.clock.fatigue = 90; __m325(); out.tired = s.clock.tasks.length; s.clock.fatigue = 10;
        s.clock.tasks = [];
        // --- 3. приглашение ---
        __set({ invite: 1 });
        const { q, f } = __invite('walk');
        out.q = q && { status: q.status, kind: q.kind, fee: q.feeRatio };
        if (q) {
          s.auto325.mt = null; month325(); out.sameMonth = q.status;
          const logI = s.log.length; __m325(); out.nextMonth = q.status; out.invTask = s.clock.tasks.some(x => x.kind === 'socialVisit49' && x.socialInvite49 === q.id);
          out.invLog = s.log.slice(0, s.log.length - logI).map(e => e.title + ': ' + e.text);
        }
        s.clock.tasks = [];
        // спрятанное шлюзом
        { const { q: q2 } = __invite('walk'); if (q2) { s.director277.g.hide['social49:' + q2.id] = s.clock.ticks; __m325(); out.hidden = q2.status; q2.status = 'declined'; } }
        // кофе — только «заметно»
        { const { q: q3 } = __invite('coffee'); if (q3) { out.coffeeFee = q3.feeRatio; __m325(); out.coffeeSome = q3.status; s.auto325.lvl = 'much'; s.auto325.mt = null; month325(); out.coffeeMuch = q3.status; s.auto325.lvl = 'some'; } }
        s.clock.tasks = [];
        // --- 4. знакомство ---
        s.people = s.people.filter(p => !['Друг', 'Знакомый', 'Знакомство'].includes(p.role));
        s.social49.invitations = [];
        __set({ hobby: 1, meet: 1 }); delete s.auto325.met;
        /* 275.92: шанс 1 — и потолок 1: иначе вечер и знакомство зависели от h2752 месяца (потолки .9/.8) и тест падал на части зёрен */
        const cap0 = [auto325Cfg.hobby.cap, auto325Cfg.meet.cap]; auto325Cfg.hobby.cap = 1; auto325Cfg.meet.cap = 1;
        __m325(); { const tk = s.clock.tasks.find(x => x.kind === 'hobby325'); if (tk) { tk.hobby = 'sport'; tk.act325 = 'Поплавать в бассейне'; } }
        const nP = s.people.length, logM = s.log.length; const R3 = __rand(); __finish(); out.meetRand = R3();
        const np = s.people.slice(nP);
        out.met = np.map(p => ({ role: p.role, met: !!p.met325, age: p.age, country: p.country === s.country, mem: (p.memories || []).length }));
        out.metLog = s.log.slice(0, s.log.length - logM).map(e => e.title + ': ' + e.text);
        // не чаще раза в год
        __m325(); { const tk = s.clock.tasks.find(x => x.kind === 'hobby325'); if (tk) { tk.hobby = 'sport'; tk.act325 = 'Поплавать в бассейне'; } } const nP2 = s.people.length; __finish(); out.metAgain = s.people.length - nP2;
        // друзей много — нет
        delete s.auto325.met; for (let i = 0; i < 6; i++) __person('Друг', 60);
        __m325(); { const tk = s.clock.tasks.find(x => x.kind === 'hobby325'); if (tk) { tk.hobby = 'sport'; tk.act325 = 'Поплавать в бассейне'; } } const nP3 = s.people.length; __finish(); out.metMany = s.people.length - nP3; [auto325Cfg.hobby.cap, auto325Cfg.meet.cap] = cap0;
        // --- 5. прибавка ---
        __work(); const c18 = company18(); c18.offers = [];
        const mk = () => { const j = s.job, c = company18(); const o = { id: id16('career-offer'), employerId: c.id, kind: 'salary', status: 'offered', expires: s.clock.ticks + 6, oldTitle: j.title, oldSalary: j.salary, oldGrade: c.grade, title: j.title, salary: Math.round(j.salary * 1.05), grade: c.grade, department: j.department || 'Основная команда' }; c.offers.push(o); return o; };
        const o = mk(); out.offer = o && { kind: o.kind, from: o.oldSalary, to: o.salary };
        s.auto325.lvl = 'some'; __rb(); __rb(); out.raiseSome = o?.status;
        s.auto325.lvl = 'much'; s.auto325.mt = null; const sal0 = s.job.salary, hrs0 = s.workHours, logR = s.log.length;
        // первый месяц — ждёт; дальше — сама
        o.status = 'declined'; c18.offers = []; const o2 = mk(); __rb(false); out.raiseFirst = o2.status;
        __rb(); out.raiseMuch = o2.status; out.salary = [sal0, s.job.salary, o2.salary]; out.hours = [hrs0, s.workHours];
        out.raiseLog = s.log.slice(0, s.log.length - logR).map(e => e.title + ': ' + e.text);
        // повышение — не само
        c18.offers = []; const o3 = { ...o2, id: 'x325', kind: 'promotion', status: 'offered', expires: s.clock.ticks + 5, oldSalary: s.job.salary, oldTitle: s.job.title, oldGrade: c18.grade, salary: s.job.salary * 1.2, title: s.job.title }; c18.offers.push(o3); __rb(); __rb(); out.promo = o3.status;
        out.year = s.auto325.y;
        const yl = __cap(() => autoMenu325(), /^Самостоятельность$/); out.yearText = yl?.x;
        // --- 6. черты ---
        out.keys = ['auto.out', 'auto.home', 'auto.hobby', 'auto.idle'].map(k => traitKeys2772[k] ? traitKeys2772[k].type : null);
        const signs = {}; for (const [id, fx] of Object.entries(traitFx2772)) for (const k of ['auto.out', 'auto.home', 'auto.hobby', 'auto.idle']) if (fx[k] != null) (signs[k] ??= new Set()).add(Math.sign(fx[k] - 1));
        out.signs = Object.fromEntries(Object.entries(signs).map(([k, v]) => [k, [...v]]));
        characterData43(s); const ids0 = [...s.character43.ids];
        s.character43.ids = ['trait-45']; out.homebody = trait2772(s, 'auto.home');
        s.character43.ids = ['trait-11']; out.social = trait2772(s, 'auto.out');
        traits2772().on = false; out.offTrait = trait2772(s, 'auto.out'); traits2772().on = true;
        s.character43.ids = ids0;
        // --- 8. NaN, скорость ---
        out.bad = __bad();
        s.job = null;
        while (s.people.length < 320) { const p = person('Знакомый', 30 + s.people.length % 40); s.people.push(p); }
        __set({ hobby: .3, invite: .5, meet: .2 });
        const tm = performance.now(); for (let i = 0; i < 50; i++) { s.auto325.mt = null; s.clock.ticks++; month325(); s.clock.tasks = []; } out.ms = (performance.now() - tm) / 50;
        return out;
      }));
      if (r.error) check(false, '1–8. страница', r.error);
      else {
        note('окно: ' + JSON.stringify(r.menu));
        note('записи вечера: ' + JSON.stringify(r.added) + ' · знакомство: ' + JSON.stringify(r.metLog) + ' · приглашение: ' + JSON.stringify(r.invLog));
        note('прибавка: ' + JSON.stringify(r.raiseLog) + ' · год: ' + JSON.stringify(r.year) + ' · ' + r.yearText);
        check(r.fresh === 'some', '1. новая жизнь — «немного»', r.fresh);
        check(r.row === 'Самостоятельность · немного', '1. «Настройки» — строка «Самостоятельность · немного»', r.row);
        check(r.menu && r.menu.o.length === 3 && /Немного/.test(r.menu.o[1]) && /^✓ Немного/.test(r.menu.o[1]), '1. окно: нет / немного / заметно, выбрано «немного»', r.menu);
        if (r.setDiff) note('«Настройки» (прежние) пишут: ' + JSON.stringify(r.setDiff));
        check(!r.menuWrites && r.menuRand === 0, '1. окно «Самостоятельность» не пишет и не тратит Math.random', [r.menuDiff, r.menuRand]);
        check(r.picked === 'much', '1. кнопка «Заметно» ставит уровень', r.picked);
        check(r.oldLvl === 'off' && r.oldState?.lvl === 'off' && r.oldTasks === 0, '1. старое сохранение — «нет»; первый месяц — снимок без событий', [r.oldLvl, r.oldState, r.oldTasks]);
        check(r.task && /^Свободный вечер · /.test(r.task.label) && r.task.cost === 0 && r.task.hours === 2 && r.task.auto && r.task.state === 'planned' && r.hobbyMenuFree, '2. без работы — дело «Свободный вечер · …», 2 ч/нед., без денег', r.task);
        check(r.cashMonth === 0, '2. месяц самостоятельности денег не тратит', r.cashMonth);
        check(r.added.some(t => /^Новое увлечение · /.test(t)) && !r.freeLog && r.hob?.sessions === 1 && r.hob.interest >= 45 && r.hob.interest <= 95, '2. новое увлечение: запись, «Свободный вечер» — рутина, занятие +1', [r.added, r.freeLog, r.hob]);
        check(r.second.same && !r.second.added.some(t => /^Новое увлечение/.test(t)), '2. второй вечер того же увлечения — без «Новое увлечение»', r.second);
        check(r.workSome === 0 && r.workMuch === 1 && r.offTasks === 0, '2. с работой на «немного» — ничего, на «заметно» — да; «нет» — ничего', [r.workSome, r.workMuch, r.offTasks]);
        check(r.ill === 0 && r.tired === 0, '2. болеете или вымотаны — ничего', [r.ill, r.tired]);
        check(r.q && r.sameMonth === 'offered' && r.nextMonth === 'active' && r.invTask && r.invLog.some(t => /^Согласились · /.test(t)), '3. приглашение: в первый месяц ждёт, через месяц — «Согласились · Имя», дело встречи', r);
        check(r.hidden === 'offered', '3. спрятанное шлюзом — не трогается', r.hidden);
        check(r.coffeeFee > 0 && r.coffeeSome === 'offered' && r.coffeeMuch === 'active', '3. кофе (с расходами) — только на «заметно»', [r.coffeeFee, r.coffeeSome, r.coffeeMuch]);
        check(r.met.length === 1 && r.met[0].role === 'Знакомство' && r.met[0].met && r.met[0].country && r.met[0].mem > 0 && r.metLog.some(t => /^(Новое знакомство|Знакомство на занятиях) · /.test(t)), '4. знакомство на занятиях — человек, память, запись', [r.met, r.metLog]);
        check(r.meetRand === 0 && r.finRand === 0 && r.monthRand === 0, '4. вечер, знакомство и месяц не тратят Math.random игры', [r.monthRand, r.finRand, r.meetRand]);
        check(r.metAgain === 0 && r.metMany === 0, '4. знакомство — не чаще раза в год и не при шести друзьях', [r.metAgain, r.metMany]);
        check(r.offer && r.raiseSome === 'offered', '5. на «немного» прибавка ждёт вашего ответа', r.raiseSome);
        check(r.raiseFirst === 'offered' && r.raiseMuch === 'accepted' && r.salary[1] === r.salary[2] && r.salary[1] > r.salary[0] && r.hours[0] === r.hours[1] && r.raiseLog.some(t => /^Прибавка · .*: Руководитель предложил прибавку: .* часы те же\. Вы согласились сами/.test(t)) && !r.raiseLog.some(t => /^Новые условия/.test(t)), '5. «заметно»: через месяц прибавка принята сама в начале месяца, часы те же, своя запись «Прибавка · …» (прежней нет)', [r.raiseFirst, r.raiseMuch, r.salary, r.hours, r.raiseLog]);
        check(r.promo === 'offered', '5. повышение в должности — не само', r.promo);
        check(r.year && r.year.h >= 2 && r.year.i >= 1 && r.year.m === 1 && r.year.r === 1 && /(В этом году вы сами|Сами за этот год): /.test(r.yearText || '') /* 275.90 */, '5. счёт за год и строка в окне', [r.year, r.yearText]);
        check(r.keys.every(k => k === 'mul') && Object.values(r.signs).every(v => v.length === 1), '6. ключи auto.* в trait2772, у каждого один знак', [r.keys, r.signs]);
        check(r.homebody < 1 && r.social > 1 && r.offTrait === 1, '6. домосед реже, общительный чаще; «только подписи» — без поправки', [r.homebody, r.social, r.offTrait]);
        check(!r.bad.length, '8. NaN нет', r.bad);
        check(r.ms < 4, '8. месяц самостоятельности на мире 320 человек — ' + (r.ms || 0).toFixed(2) + ' мс', r.ms);
      }
      check(!errors.length, '1–8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Деньги: прогноз = факт; 8. продолжение 274 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3251 });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = { months: [] };
        __idle(40); thought277.auto.base = 0;
        __set({ hobby: 1, invite: 1, meet: 1 });
        __invite('walk');
        s.pending = []; s.clock.running = false;
        let F = null; try { F = forecast27514(6); } catch (e) { out.fErr = String(e).slice(0, 200); }
        const rand = Math.random; Math.random = (r => () => .1 + .89 * r())(rand);
        try {
          for (let i = 0; i < 6; i++) {
            const c0 = s.cash; __month();
            out.months.push({ want: F?.[i]?.cash != null ? Math.round(F[i].cash) : null, got: Math.round(s.cash), d: Math.round(s.cash - c0), tasks: s.clock.tasks.map(t => t.kind).join(',') });
          }
        } finally { Math.random = rand; }
        out.y = s.auto325?.y; out.err = window.__err325 || null;
        // продолжение 274: уровень переходит
        s.auto325.lvl = 'much';
        // Только своя обёртка: прежняя цепочка продолжения на время вызова — пустая.
        const tb = B325.transformLife274; B325.transformLife274 = () => null;
        try {
          const N1 = { clock: { ticks: 1 } }; transformLife274(N1, s); out.cont = N1.auto325?.lvl ?? null;
          const N2 = { clock: { ticks: 1 } }; const O = JSON.parse(JSON.stringify(s)); delete O.auto325; transformLife274(N2, O); out.contOld = N2.auto325?.lvl ?? null;
        } catch (e) { out.tErr = String(e).slice(0, 200); } finally { B325.transformLife274 = tb; }
        out.bad = __bad();
        return out;
      }));
      if (r.error) check(false, '7. страница', r.error);
      else {
        note('месяцы: ' + JSON.stringify(r.months) + ' · год: ' + JSON.stringify(r.y));
        const cmp = r.months.filter(m => m.want != null);
        check(cmp.length >= 3 && cmp.every(m => Math.abs(m.want - m.got) <= 1), '7. прогноз месяца = факт при самостоятельности «немного»', r.months);
        check(r.y && r.y.h >= 1, '7. за полгода — вечера с увлечением в обычном ходе месяца', r.y);
        check(!r.err, '7. без ошибок в месяце 325', r.err);
        check(r.cont === 'much' && r.contOld === 'off', '8. продолжение 274: уровень переходит, старая жизнь без него — «нет»', [r.cont, r.contOld, r.tErr]);
        check(!r.bad.length, '8. NaN нет (полгода)', r.bad);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 10. После проверки (находки Опус xhigh) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3261 });
      const r = await ev(pg, PREP).then(() => ev(pg, () => {
        const out = {};
        // 10.1 под webdriver новая жизнь — «нет», пока тест не попросил своё
        const keepDef = window.__auto325Def; delete window.__auto325Def; out.defOff = def325(); window.__auto325Def = 'some'; out.defSome = def325(); window.__auto325Def = keepDef;
        // 10.3 прогноз = факт на «заметно» при висящем предложении прибавки
        __idle(40); thought277.auto.base = 0; __work();
        const c = company18(); c.offers = []; c.months = 24;
        __set({}); s.auto325.lvl = 'much';
        const mk = () => { const j = s.job; const o = { id: id16('career-offer'), employerId: c.id, kind: 'salary', status: 'offered', expires: s.clock.ticks + 6, oldTitle: j.title, oldSalary: j.salary, oldGrade: c.grade, title: j.title, salary: Math.round(j.salary * 1.08), grade: c.grade, department: j.department || 'Основная команда' }; c.offers.push(o); return o; };
        const o = mk(); out.sal0 = s.job.salary;
        s.pending = []; s.clock.running = false;
        let F = null; try { F = forecast27514(4); } catch (e) { out.fErr = String(e).slice(0, 200); }
        const mb = monthlyBudget(); out.mbInc = Math.round(mb.income || 0);
        let mbNext = null;
        out.months = [];
        const rand = Math.random; Math.random = (q => () => .1 + .89 * q())(rand);
        // 10.2 «Новые условия вступили в силу» под «раз в полгода» — своя запись всё равно пишется
        const d = director277(); d.last ??= {}; d.last['Новые условия вступили в силу'] = s.clock.ticks - 1; d.last['Прибавка'] = s.clock.ticks - 1;
        const n0 = s.log.length;
        try { for (let i = 0; i < 4; i++) { __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } } out.months.push({ want: F?.[i]?.cash != null ? Math.round(F[i].cash) : null, got: Math.round(s.cash), sal: s.job?.salary, st: o.status }); if (i === 0) mbNext = 1; } } finally { Math.random = rand; }
        out.logs = s.log.slice(0, s.log.length - n0).map(e => e.title).filter(t => /Прибавка|Новые условия/.test(t));
        out.offer = o.status; out.sal1 = s.job.salary; out.offerSal = o.salary;
        // monthlyBudget видит прибавку с месяца принятия: новое предложение, прогноз на следующий месяц
        c.offers = []; const o2 = mk(); const salBefore = s.job.salary;
        const b1 = monthlyBudget(); const inc1 = b1.income; o2.status = 'declined'; const b0 = monthlyBudget(); o2.status = 'offered';
        out.mbDelta = Math.round((inc1 || 0) - (b0.income || 0)); out.mbExpect = Math.round((o2.salary - salBefore) / 12);
        c.offers = [];
        // 10.5 прежние «Новое знакомство · Имя» (social17, clubs19) — своего класса; 325 — только с источником auto325
        out.clsOld = recordClass277('Новое знакомство · Нина', 'Общение', true, [], null);
        out.clsOwn = recordClass277('Знакомство на занятиях · Нина', 'Общение', false, ['auto325'], null); // 275.90: свой заголовок
        out.clsRaise = recordClass277('Прибавка · Бариста', 'Карьера', false, ['auto325'], null);
        // 10.7 травма и обострение старой травмы — «не дома»
        s.job = null; s.auto325.lvl = 'some'; s.clock.tasks = []; s.clock.fatigue = 10; s.illness = null;
        out.home0 = home325();
        incidents56().injury = { id: 'x', name: 'Перелом', status: 'recovering', ends: s.clock.ticks + 3 }; out.homeInj = home325();
        incidents56().injury = null;
        s.injury315 ??= {}; const ch = s.injury315.chronic; s.injury315.chronic = { part: 'knee', fl: 2 }; out.homeFlare = home325(); s.injury315.chronic = ch;
        out.home1 = home325();
        // 10.8 приглашение — только если после встречи остаётся запас часов
        traits2772().on = false; __set({ invite: 1, cap: 1 });
        const { q } = __invite('group');
        const cap = capacity; capacity = () => totalHours() + 3; __m325(); out.invTight = q?.status; capacity = cap; s.clock.ticks--;
        out.invDbg = { mode: mode325(s.auto325.lvl), lvl: s.auto325.lvl, free: free325(), t: s.clock.ticks + 1, c: q?.created, e: q?.expires, kind: q?.kind, fee: q?.feeRatio, home: home325(), inj: s.incidents56?.injury };
        __m325(); out.invFree = q?.status; s.clock.tasks = [];
        // 10.8 знакомство — только после занятия на людях; человек — вашего города
        __set({ meet: 1, cap: 1 }); s.people = s.people.filter(p => !['Друг', 'Знакомый', 'Знакомство'].includes(p.role)); delete s.auto325.met;
        const home = { id: 'hobby325-x1', kind: 'hobby325', state: 'running', hobby: 'cooking', label: 'Свободный вечер · Испечь хлеб', act325: 'Испечь хлеб', duration: 1, progress: 1, hours: 2, auto325: { t: s.clock.ticks, mode: 'idle' } };
        const np0 = s.people.length; finishTask(home); out.metHome = s.people.length - np0;
        s.clock.ticks++;
        const outT = { id: 'hobby325-x2', kind: 'hobby325', state: 'running', hobby: 'sport', label: 'Свободный вечер · Поплавать в бассейне', act325: 'Поплавать в бассейне', duration: 1, progress: 1, hours: 2, auto325: { t: s.clock.ticks, mode: 'idle' } };
        const np1 = s.people.length; finishTask(outT); const nps = s.people.slice(np1);
        out.metOut = nps.map(p => ({ city: p.city18 === residenceCity(), cc: p.country === s.country }));
        // 10.8 «Отменить» вечер — «План отменён»; прежнее «Чем хочется заняться?» не заблокировано
        __set({ hobby: 1 }); s.clock.tasks = []; __m325(); const tk = s.clock.tasks.find(x => x.kind === 'hobby325');
        const nl = s.log.length; if (tk) cancelTask(tk.id); out.cancel = s.log.slice(0, s.log.length - nl).map(e => e.title);
        out.bad = __bad(); out.err = window.__err325 || null;
        return out;
      }));
      if (r.error) check(false, '10. страница', r.error);
      else {
        note('10: ' + JSON.stringify({ months: r.months, logs: r.logs, mb: [r.mbDelta, r.mbExpect], cls: [r.clsOld, r.clsOwn, r.clsRaise] }));
        check(r.defOff === 'off' && r.defSome === 'some', '10.1 под webdriver новая жизнь — «нет», если тест не задал __auto325Def', [r.defOff, r.defSome]);
        check(r.offer === 'accepted' && r.sal1 === r.offerSal && r.logs.includes('Прибавка · ' + (r.logs.find(t => /^Прибавка · /.test(t)) || '').slice(11)) && r.logs.some(t => /^Прибавка · /.test(t)), '10.2 прибавка в настоящем месяце — своя запись «Прибавка · …» (обязательная) и при занятом ключе', [r.offer, r.sal0, r.sal1, r.logs]);
        const cmp = r.months.filter(m => m.want != null);
        check(cmp.length >= 3 && cmp.every(m => Math.abs(m.want - m.got) <= 1), '10.3 «заметно» с висящим предложением: прогноз 4 месяцев = факт', r.months);
        check(Math.abs(r.mbDelta - r.mbExpect) <= 1 && r.mbExpect > 0, '10.3 monthlyBudget видит прибавку со следующего месяца (+' + r.mbDelta + ')', [r.mbDelta, r.mbExpect]);
        check(r.clsOld !== 'ordinary' && r.clsOwn === 'ordinary' && r.clsRaise === 'must', '10.5 правило «Новое знакомство» — только у записей 325; «Прибавка» — обязательное', [r.clsOld, r.clsOwn, r.clsRaise]);
        check(r.home0 && !r.homeInj && !r.homeFlare && r.home1, '10.7 травма (incidents56) и обострение старой травмы (315) — без вечеров и приглашений', [r.home0, r.homeInj, r.homeFlare, r.home1]);
        check(r.invTight === 'offered' && r.invFree === 'active', '10.8 приглашение — только если после встречи остаётся запас часов', [r.invTight, r.invFree, r.invDbg]);
        check(r.metHome === 0 && r.metOut.length === 1 && r.metOut[0].city && r.metOut[0].cc, '10.8 знакомство — после занятия на людях, человек — вашего города', [r.metHome, r.metOut]);
        check(r.cancel.includes('План отменён'), '10.8 «Отменить» вечер — «План отменён»', r.cancel);
        check(!r.bad.length && !r.err, '10. NaN и ошибок 325 нет', [r.bad, r.err]);
      }
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Десять лет без работы на «немного» (обычные числа) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3252, gender: 'm' });
      const r = await ev(pg, () => {
        __idle(55); s.cash = c().cost * 20; deathChance258 = () => 0;
        for (let i = 0; i < 2; i++) __person('Друг', 70);
        let hob = 0, inv = 0, met = 0, newH = 0;
        for (let i = 0; i < 120 && !s.dead; i++) {
          s.job = null; s.cash = Math.max(s.cash, c().cost * 5);
          const n0 = s.log.length; __month();
          const add = s.log.slice(0, s.log.length - n0).map(e => e.title);
          newH += add.filter(t => /^Новое увлечение/.test(t)).length;
          met += add.filter(t => /^(Новое знакомство|Знакомство на занятиях)/.test(t)).length;
        }
        const y = s.auto325?.y;
        return { hobbies: Object.fromEntries(Object.entries(s.hobbies || {}).map(([k, v]) => [k, v.sessions])), newH, met, people: s.people.filter(p => p.met325).length, acc: (s.social49?.invitations || []).filter(q => q.auto325 != null).length, err: window.__err325 || null, dead: s.dead };
      });
      if (r.error) check(false, '9. страница', r.error);
      else {
        note('10 лет: ' + JSON.stringify(r));
        const ses = Object.values(r.hobbies).reduce((a, b) => a + b, 0);
        check(ses >= 15 && ses <= 60, '9. вечеров с увлечением за 10 лет — в меру (15…60): ' + ses, r.hobbies);
        check(r.people <= 10, '9. знакомств на занятиях за 10 лет — не больше 10: ' + r.people, r);
        check(!r.err, '9. без ошибок в месяце 325', r.err);
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
