// Проверки сборки 275.99 «Сверка №19» (fixes27599-data.js, fixes27599.js и точечные правки 275.99 в 350–354, 273, 269, 273.10).
//   node tools/verify27599_sverka.js          — с индексом цен 294
//   INF=off node tools/verify27599_sverka.js  — без индекса
//   BASE=1 — index.html без fixes27599*.js: проверки нового поведения падают. ONLY=1,2 — только эти разделы.
// Разделы: 0 — подключение, тексты, файлы; 1 — «Что изменилось» 351: строки на T+1 (увольнение 353, артист 354);
// 2 — 354: сторона родителя только о своём ребёнке, продолжение за трейни (месяцы и долг), окна и карточка агентства;
// 3 — 350: зарисовки наследника, вехи «большой семьи», внуки; 4 — деньги к 18 в прогнозе (Корея, 17 лет у родителей),
// 283 без «Без пособия» при уходе на принятый оффер; 5 — экран: «?» у панелей нажатием, панели младенца, «Встречи»,
// «Разговор», справка, ё.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const det = require('./det27567.js');
const ORD = require('./order_check');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27599(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const on = n => !ONLY || ONLY.has(String(n));
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ALLFLAGS = ['__fam340On', '__div341On', '__mir342On', '__prac343On', '__money344On', '__fate334On', '__remote336On', '__career337On', '__elder338On', '__kin339On', '__bg350On', '__chg351On', '__fu352On', '__w353On', '__idol354On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1500) }));
async function page(browser, { country = 'es', seed = 1717, age = '18', gender = 'f', inf = process.env.INF || '', flags = ALLFLAGS, index = INDEX, news = false, files = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, flags, news]) => { if (inf === 'off') window.__inf294Off = true; for (const f of flags) window[f] = 1; if (news) window.__news333Def = news; }, [inf, flags, news]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    if (files[rel] != null) return r.fulfill({ status: 200, body: files[rel], headers: { 'content-type': 'text/javascript' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    window.__born = (cc = country, g = gender, a = age) => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', cc); set('startAge', a); set('gender', g); set('name', '');
      if (window.__detBirth) __detBirth(seed);
      start(); if (window.__detAfter) __detAfter();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = []; s.clock.running = false;
    };
    __born();
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.__save0 = window.save; window.__flush0 = window.flushSave264; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => {
      if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = bond; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      if (o.job === false) s.job = null; else { s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5)); }
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; if (s.job) { s.hoursJob = s.job.title; const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium'; }
      if (s.character43) s.character43.ids = [];
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      return s.job;
    };
    window.__pair = (o = {}) => {
      const P = __person('Партнер', o.bond ?? 70, s.age + 2, o.g || (s.gender === 'f' ? 'm' : 'f')); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      return P;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__split = P => { s.energy = 9; render(); s.energy = 9; breakup(P.id); __click(/^Расстаться$/); __close(); while ($('#modal').open) closeModal(); s.pending = []; };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 12) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев против факта: остаток на счёте после каждого месяца.
    window.__fc = (n = 6, every) => {
      const F = forecast27514(n), mb = monthlyBudget();
      const rand = Math.random; Math.random = __calm(rand); const fact = [], notes = [];
      try { for (let k = 0; k < n; k++) { if (every) every(k); __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
      return { F: F.map(f => Math.round(f.cash)), fact, inc: F.map(f => Math.round(f.inc)), out: F.map(f => Math.round(f.out)), notes: F.map(f => (f.notes || []).join('; ')), mb: { income: Math.round(mb.income), cost: Math.round(mb.cost), debt: Math.round(mb.debt), free: Math.round(mb.free) } };
    };
    window.__home = (price) => { const p = { id: 'home341-' + s.clock.ticks + '-' + Math.random().toString(36).slice(2, 5), country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: price ?? c().cost * 8, rented: false }; s.properties.push(p); return p; };
    window.__rec = t => s.log.find(e => e.title === t || (t instanceof RegExp && t.test(e.title)));
    window.__start343 = (pid, h = 20, price = 'mid', plat = false) => { const d = draftFor343(pid); d.h = h; d.price = price; d.plat = plat; return start343(pid); };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27599*.js' : 'код: fixes27599*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const done = async (ctx, errors, n) => { const e = errors.filter(x => !/Failed to load resource/.test(x)); check(!e.length, n + '. без ошибок страницы', e.slice(0, 3)); await ctx.close(); };
  // 354: трейни и артист без прохождения пути (как verify354).
  const idol = async pg => ev(pg, () => {
    window.__trainee = (sk = 'test') => { const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = sk + '|' + t; startTrainee354(z, t, false); z.next = null; z.wait = null; s.pending = []; return z; };
    window.__artist = (o = {}) => { const z = __trainee(o.sk || 'art'), t = s.clock.ticks; startDebut354(z, t, 'Lune 7'); debut354(z, t, 1); if (o.debt != null) z.debt = o.debt; if (o.p0 != null) z.g.p0 = o.p0; z.next = null; z.wait = null; s.pending = []; return z; };
  });
  try {
    // ---------- 0. Подключение ----------
    if (on(0)) {
      const order = ORD.scripts(INDEX0);
      const i3 = order.indexOf('idol354.js'), d = order.indexOf('fixes27599-data.js'), j = order.indexOf('fixes27599.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(i3 >= 0 && d === i3 + 1 && j === d + 1 && q > j && k > q && ORD.tail(order, j, order.indexOf('bootstrap61.js')), '0. fixes27599-data.js, fixes27599.js — после idol354.js, перед fixes27590*.js и forks306.js', order.slice(i3, q + 1));
      const off = JSON.parse(D('offline-assets.json'));
      check(['fixes27599-data.js', 'fixes27599.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(D('offline-assets.json')), '0. offline-assets.json: оба файла, по алфавиту, одна строка');
      check(/life-offline-317\.(11[89]|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. кэш 317.118 или новее');
      check(['fixes351.js', 'fixes351-data.js', 'fixes353.js', 'fixes353-data.js', 'idol354.js', 'idol354-data.js', 'fixes350.js', 'followups352-data.js', 'windows273.js', 'display269.js', 'fixes27310.js', 'fixes27310-data.js'].every(x => new RegExp(x.replace(/\./g, '\\.') + '\\?v=(27599|3[5-9]\\d|[4-9]\\d\\d)\\b').test(INDEX0)), '0. ?v=27599 у правленых файлов');
      const src = D('fixes27599.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var)\s/m.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind и верхних let/var');
      check(/Сверка №19 с 275\.99/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-275.99.txt')), '0. CLAUDE.md и CHANGES-275.99.txt');
      check(!fs.existsSync(path.join(ROOT, 'atkc.out')) && !fs.existsSync(path.join(ROOT, 'atke.out')), '0. atkc.out и atke.out убраны из репозитория');
      const rs = D('docs/handoff/release-suite.sh');
      check(['verify350_background', 'verify351_changes', 'verify352_followups', 'verify354_idol', 'verify27599_sverka'].every(x => rs.includes('tools/' + x + '.js')), '0. release-suite: 350, 351, 352, 354 и 275.99');
      const id = D('idol354-data.js'), fu = D('followups352-data.js'), w = D('fixes353-data.js'), m = D('fixes351-data.js');
      check(/\[пятым\|пятой\]/.test(id) && /\[третьим\|третьей\]/.test(id) && /\[прежнего\|прежнюю\] меня/.test(id) && /<Третьим\|Третьей>/.test(id) && /втянет в историю и <его\|её>/.test(id) && /подпись <вторым\|второй>/.test(id), '0. 354: род героя и человека — разметкой');
      check(!/\{X\} (лет|недель)/.test(id) && !/Тебя могут убрать|Не смотри вниз|триместр|тройки|дрейфует/.test(id) && /поёт не хуже вас/.test(id) && /ex02:\{t:"Дебют · \{N\}"/.test(id) && /не знаете ответа/.test(id) && /звонок домой — раз в неделю/.test(id), '0. 354: числа через plural354, менеджер на «вы», мелкие тексты');
      check(!/правую ногу/.test(id), '0. 354: tr-06 — одна нога');
      check(!/про «\{H\}»|группу по «\{H\}»|продолжает «\{H\}»/.test(fu), '0. 352: {H} — в именительном');
      check(/не чаще раза в месяц/.test(w) && /на кнопке шанс, что уступят/.test(w) && /посещений: \{S\}/.test(w) && /ответа ждали к началу/.test(w) && /зарплату за нынешний месяц уже не заплатят/.test(w), '0. 353: тексты');
      check(!/возвращается[^']*возвращается/.test(m.match(/sub:'[^']*обычному уровню[^']*'/)?.[0] || 'возвращается возвращается') && !/разницы/.test(m), '0. 351: подпись «Почему настроение такое» без двойного «возвращается», без «% разницы»');
    }

    // ---------- 1. «Что изменилось» 351: строки месяца — на тике, который его спишет ----------
    if (on(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 9901 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ salary: 1.5, cashK: 4 });
        __month(); __month();
        const sal = s.job.title;
        quitLater353(); __close();
        __month();
        const M = s.chg351?.cash || {};
        out.quit = { gone: !s.job, inc: (M.inc || []).map(x => x[0]), other: (M.other || []).map(x => x[0] + ':' + Math.round(x[1])), d: M.d };
        out.salLine = (M.inc || []).some(x => /^Зарплата/.test(x[0]));
        out.calc = (M.other || []).filter(x => x[0] === T351.calc && Math.abs(x[1]) >= 1).map(x => Math.round(x[1]));
        return out;
      });
      if (r.error) check(false, '1. увольнение', r.error);
      else {
        check(r.quit.gone && !r.salLine, '1. месяц, в начале которого исполнилось «Уволиться в конце месяца», — без строки «Зарплата»', r.quit);
        check(!r.calc.length, '1. «Обычный месяц» сходится со строками (без расхождения)', r);
      }
      await done(ctx, errors, 1);
    }
    if (on(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 9902, gender: 'f' });
      await idol(pg);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ job: false, cashK: 4 }); s.age = 20;
        const z = __artist({ p0: .8 }); __close();
        const e0 = z.earn || 0;
        __month();
        const M = s.chg351?.cash || {};
        out.earn = Math.round(((z.earn || 0) - e0) * 100) / 100;
        out.inc = (M.inc || []).map(x => [x[0], x[1]]);
        out.calc = (M.other || []).filter(x => x[0] === T351.calc).map(x => x[1]);
        return out;
      });
      if (r.error) check(false, '1. артист', r.error);
      else {
        const g = (r.inc || []).find(x => /^Гонорары/.test(x[0]));
        check(g && Math.abs(g[1] - Math.round(r.earn)) <= 1, '1. артист 354: строка «Гонорары» = зачислено за месяц', r);
        check(!r.calc.some(v => Math.abs(v) >= 1), '1. артист 354: «Обычный месяц» ≈ 0', r);
      }
      await done(ctx, errors, 1);
    }

    // ---------- 2. 354 ----------
    if (on(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 9903, gender: 'f' });
      await idol(pg);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ job: false, cashK: 4, age: 42 });
        // а) сторона родителя: трейни — ваш ребёнок (запись «Снова дома») и брат после продолжения 274 (тихо)
        const mk = (role) => { const K = __kid(15, 'f'); K.role = role; K.idol354 = { st: 'ask', t0: s.clock.ticks, a: 'Нури Ent.' }; kidSign354(K, s.clock.ticks); K.idol354.end = s.clock.ticks + 1; K.idol354.call = null; K.idol354.deb = 0; return K; };
        const A = mk('Ребенок');
        __month();
        out.own = { st: A.idol354.st, rec: !!s.log.find(e => /^Снова дома · /.test(e.title)) };
        const B = mk('Брат'); B.bio27.parents = ['x-dead']; delete B.parentId; s.log = s.log.filter(e => !/^Снова дома · |^Дебют · /.test(e.title));
        __month();
        out.sib = { st: B.idol354.st, rec: !!s.log.find(e => /^Снова дома · |^Дебют · /.test(e.title)) };
        // pa03 о брате окна не даёт
        B.idol354.st = 'trainee'; out.pa03 = W354.pa03({ n: B.id }, z354()) === null; B.idol354.st = 'done';
        return out;
      });
      if (r.error) check(false, '2а. сторона родителя', r.error);
      else {
        check(r.own.st === 'done' && r.own.rec, '2а. свой ребёнок вернулся из трейни — запись «Снова дома»', r.own);
        check(r.sib.st === 'done' && !r.sib.rec && r.pa03, '2а. продолжение 274 за брата трейни: без «Снова дома», без звонка pa-03', r);
      }
      // б) продолжение за саму трейни: месяцы в зале, долг и контракт — прежние
      const r2 = await ev(pg, () => {
        const out = {}; s.age = 15; s.birthYear = s.year - 15; s.country = 'kr'; const T = s.clock.ticks;
        s.idol = { v: 354, stage: 'carry', from: { st: 'trainee', a: 'Нури Ent.', t0: T - 20, endT: T + 10, deb: 0, B: 'Lune 7' } };
        mt354.t = null; try { month354(); } catch (e) { out.err = String(e); }
        const z = z354(); out.stage = z.stage; out.trM = z.trM; out.debt = z.debt; out.from = z.contract?.from; out.sign = z.tr?.sign; out.ren = z.tr?.ren; out.T = T;
        out.per = C354.money.tr * countries.kr.cost / 12;
        return out;
      });
      if (r2.error) check(false, '2б. продолжение за трейни', r2.error);
      else check(r2.stage === 'trainee' && r2.trM === 20 && r2.from === r2.T - 20 && r2.sign === r2.T - 20 && r2.ren >= r2.T && (r2.ren - (r2.T - 20)) % 12 === 0 && Math.abs(r2.debt - r2.trM * r2.per) <= r2.per * .2 + 1, '2б. продолжение 274 за саму трейни: месяцы в зале и долг перенесены, контракт с прежнего начала', r2);
      // в) окна: остальные варианты — внизу; карточка агентства; «Уйти из трейни?» — подтверждение
      const r3 = await ev(pg, () => {
        const out = {}; __close(); s.age = 15; const z = __trainee('win');
        push354('tr02'); const q = s.pending.find(x => x.kind === 'tr02'); s.pending = [q];
        openWin354(q);
        const d = document.getElementById('modal');
        out.main = [...d.querySelectorAll('.main273 button')].length;
        out.foot = [...d.querySelectorAll('.foot273 button')].map(b => optLabel273(b));
        out.footHidden = !!d.querySelector('.foot273')?.hidden;
        out.others = [...d.querySelectorAll('.orig273 button, .others273 button')].length;
        __close();
        z.debt = 0; z.paid = 0;
        idolMenu354();
        out.rows = [...document.querySelectorAll('#modal .row273')].map(r => r.querySelector('dt').textContent + ': ' + r.querySelector('dd').textContent);
        const b = [...document.querySelectorAll('#modal button')].find(x => optLabel273(x) === 'Уйти из трейни');
        b && b.click();
        out.askTitle = document.querySelector('#modal h2')?.textContent || document.querySelector('#modal .title273')?.textContent;
        out.askRows = [...document.querySelectorAll('#modal .row273')].map(r => r.querySelector('dt').textContent);
        out.stage1 = z354().stage;
        const y = [...document.querySelectorAll('#modal button')].find(x => optLabel273(x) === 'Уйти из трейни');
        y && y.click();
        out.stage2 = z354().stage;
        out.plural = [plural354(2, U354.years), plural354(5, U354.years), plural354(1, U354.weeks), plural354(3, U354.weeks)];
        return out;
      });
      if (r3.error) check(false, '2в. окна', r3.error);
      else {
        check(r3.main >= 1 && r3.foot.length >= 1 && !r3.footHidden && r3.others === 0, '2в. окно 354: остальные варианты — видимым рядом внизу, не в «Подробнее»', r3);
        check(r3.rows.includes('Долг агентству: пока нет') && r3.rows.includes('В неделю: 22 ч'), '2в. «Агентство и сцена»: долг у нового — «пока нет», «В неделю: 22 ч»', r3.rows);
        check(/Уйти из трейни\?/.test(r3.askTitle || '') && r3.stage1 === 'trainee' && r3.askRows.includes('Потеряется') && r3.stage2 === 'ex', '2в. «Уйти из трейни» — через подтверждение с тем, что потеряется', r3);
        check(JSON.stringify(r3.plural) === JSON.stringify(['2 года', '5 лет', '1 неделю', '3 недели']), '2в. числительные 354 — plural354', r3.plural);
      }
      await done(ctx, errors, 2);
    }

    // ---------- 3. 350 ----------
    if (on(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 9904, age: '0' });
      const r = await ev(pg, () => {
        const out = {};
        out.key = heroKeys27568.includes('2752|350|note|');
        const a = noteSet350().join('|'); s.heir27568 = { rid: 'heir-x1' }; const b = noteSet350().join('|'); delete s.heir27568;
        out.heirOwn = a !== b;
        // «большая семья» — только со старшим братом или сестрой
        s.background = 'mid';
        const sib = (age, role) => { const p = __person(role, 60, age); return p; };
        s.people = s.people.filter(p => !['Брат', 'Сестра'].includes(p.role));
        const y1 = sib(0, 'Брат'), y2 = sib(0, 'Сестра'); s.age = 3;
        const titles = Object.keys(T350.ms).filter(k => T350.ms[k].big);
        out.young = titles.filter(t => T350.ms[t].big.some(x => (msGroup350(t) || '').startsWith(x)));
        y1.age = 9; y2.age = 7;
        out.old = titles.filter(t => T350.ms[t].big.some(x => (msGroup350(t) || '').startsWith(x)));
        // внуки-двойня: одна запись, в сохранении — заголовок, а не запись
        s.age = 64; const C = __kid(36, 'f'); const g1 = __person('Внучка', 60, 0, 'f'), g2 = __person('Внук', 60, 0, 'm');
        for (const g of [g1, g2]) { g.bio27 = g.bio27 || {}; g.bio27.parents = [C.id]; }
        s.bg350 = { v: 1 }; grandRec350(g1, false); grandRec350(g2, false);
        out.gt = s.bg350.gt; out.recs = s.log.filter(e => /^Родил(ась внучка|ся внук|ись внуки) · /.test(e.title)).map(e => e.title);
        out.json = JSON.stringify(s.bg350.gt).length < 200;
        return out;
      });
      if (r.error) check(false, '3. 350', r.error);
      else {
        check(r.key && r.heirOwn, '3. наследник 274: свой набор городских зарисовок 350 (ключ в heroKeys27568)', r);
        check(r.young.length === 0 && r.old.length > 0, '3. вехи детства: «большая семья» — только со старшим братом или сестрой', r);
        check(r.recs.length === 1 && /^Родились внуки · /.test(r.recs[0]) && r.gt && !('r' in r.gt) && typeof r.gt.h === 'string' && r.json, '3. внуки-двойня: одна запись; в s.bg350.gt — заголовок, а не объект записи', r);
      }
      await done(ctx, errors, 3);
    }

    // ---------- 4. Деньги к 18 в прогнозе; 283 без «Без пособия» при уходе на принятый оффер ----------
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 9905, age: '0', gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        const d = 17 - s.age; s.age = 17; s.birthYear = s.year - 17; for (const p of s.people) p.age += d; s.background = 'mid';
        try { ensureRelations(); } catch (e) {}
        for (let i = 0; i < 3; i++) __month();
        const ps = typeof minorExpenseAdults137 === 'function' ? minorExpenseAdults137() : parents17();
        for (const p of ps) p.privateCash = countries[p.country].cost * 12;
        s.cash = c().cost * 2; out.ps = ps.length;
        s.birthMonth = (s.clock.month + 3) % 12;
        out.plan = typeof gift18Plan27567 === 'function' ? Math.round(at27514(4, () => gift18Plan27567().give)) : null;
        const fc = __fc(6);
        out.fc = fc; out.age = s.age; out.g = s.gift18_27567;
        return out;
      });
      if (r.error) check(false, '4. деньги к 18', r.error);
      else {
        check(r.age === 18 && r.g && r.g.give > 0, '4. 18 лет исполнилось, деньги к 18 пришли', { age: r.age, g: r.g });
        check(r.fc.F.every((v, i) => Math.abs(v - r.fc.fact[i]) <= 2), '4. прогноз = факт через 18-летие (Корея, у родителей): деньги к 18 — в месяц дня рождения', r.fc);
        check(r.fc.notes.some(n => /деньги к 18 /.test(n)), '4. пометка «деньги к 18» в прогнозе', r.fc.notes);
      }
      const r2 = await ev(pg, () => {
        const out = {};
        __born('kr', 'f', '0'); const d = 17 - s.age; s.age = 17; s.birthYear = s.year - 17; for (const p of s.people) p.age += d; s.background = 'mid';
        __month(); s.birthMonth = (s.clock.month + 1) % 12;
        for (const p of (typeof minorExpenseAdults137 === 'function' ? minorExpenseAdults137() : parents17())) p.privateCash = countries[p.country].cost * 12;
        const mb = monthlyBudget(); out.mb = mb.gift18 || 0; const c0 = s.cash;
        const fc = forecast27514(1)[0];
        { const b0 = typeof B27599 === 'object' ? B27599.monthlyBudget() : mb; out.inc = Math.abs((mb.income || 0) - (b0.income || 0)) + Math.abs((mb.free || 0) - (b0.free || 0)); }
        try { financeMenu(); out.row = [...document.querySelectorAll('#modal .row273')].some(x => /^В ближайший месяц/.test(x.textContent) && /деньги к 18/.test(x.textContent)); } catch (e) { out.row = String(e); }
        __close();
        __month(); out.got = s.gift18_27567?.give || 0; out.fcGift = fc.gift18 || 0;
        return out;
      });
      if (r2.error) check(false, '4. monthlyBudget', r2.error);
      else check(r2.got > 0 && Math.abs(r2.mb - r2.got) <= 1 && Math.abs(r2.fcGift - r2.got) <= 1 && r2.inc === 0 && r2.row, '4. monthlyBudget: 18 на T+1 — поле gift18 (не доход и не «Остаётся»), в детской карточке — «В ближайший месяц»', r2);
      await done(ctx, errors, 4);
    }
    // Обычные жизни, деньги взрослых не подменяются: прогноз = факт до месяца 18-летия включительно (дальше прогноз,
    // сделанный в 17, не знает доли быта нового взрослого у родителей — договорённость заводит конец месяца 18-летия; не 275.99).
    for (const [cc, bg, gm] of [['de', 'mid', false], ['us', 'high', false], ['ru', 'mid', true], ['ru', 'high', true], ['eg', 'mid', false], ['eg', 'high', false]]) {
      if (!on(4)) break;
      const { pg, ctx, errors } = await page(browser, { country: cc, seed: 9910 + cc.charCodeAt(0), age: '0', gender: 'm' });
      const r = await ev(pg, ([bg, gm]) => {
        const out = {};
        const d = 17 - s.age; s.age = 17; s.birthYear = s.year - 17; for (const p of s.people) p.age += d; s.background = bg;
        try { ensureRelations(); } catch (e) {}
        if (gm) {
          let G = s.people.find(p => p.alive && p.role === 'Бабушка');
          if (!G) { G = __person('Бабушка', 70, 68, 'f'); }
          G.bond = 70; G.city18 = residenceCity(); G.country = s.country;
          if (bg === 'high') { G.bio27 = G.bio27 || {}; G.bio27.pension = .7; G.bio27.job = null; G.privateCash = countries[G.country].cost * .35; } // бабушка с пенсией и небольшим запасом: деньги к 18 — из того, что накопится за месяцы до дня рождения
          placeChild140(G, parents17()[0]?.id, 'relative', 'longTerm'); out.guard = s.family17?.care136?.caregiverId === G.id && minorExpenseAdults137()[0] === G;
        }
        for (let i = 0; i < 2; i++) __month();
        s.birthMonth = (s.clock.month + 3) % 12;
        const fc = __fc(6);
        out.fc = fc; out.g = s.gift18_27567; out.age = s.age;
        return out;
      }, [bg, gm]);
      if (r.error) check(false, '4. ' + cc + ' ' + bg, r.error);
      else check(r.age === 18 && (!gm || r.guard) && r.fc.F.slice(0, 3).every((v, i) => Math.abs(v - r.fc.fact[i]) <= 2) && (!(r.g?.give >= 1) || /деньги к 18 /.test(r.fc.notes[2])), '4. прогноз = факт до 18-летия включительно (месяц, после которого приходят деньги к 18) — ' + cc + ' ' + bg + (gm ? ', опекун — бабушка' : '') + ' (деньги взрослых идут своим ходом; деньги к 18: ' + Math.round(r.g?.give || 0) + ')', r);
      await done(ctx, errors, 4);
    }
    if (on(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 9906 });
      const r = await ev(pg, () => {
        const out = {};
        const run = (offer) => {
          __born('us', 'f', '18'); __adult({ salary: 1.4, cashK: 4 }); for (let i = 0; i < 14; i++) __month();
          const x = path16(); x.jobApplications = x.jobApplications || [];
          if (offer) { x.view.country = s.country; x.view.format = 'near'; makeVacancies16(); const v0 = x.vacancies.find(v => !jobEligibility16(v).why.length); const v = { ...v0 }; if (offer === 'far') v.country = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.find(k => k !== s.country); x.jobApplications.push({ id: 'acc99', status: 'accepted', expires: s.clock.ticks + 6, vacancy: v }); }
          quitLater353(); __close(); const n0 = s.log.length;
          __month();
          return { job: !!s.job, recs: s.log.slice(0, s.log.length - n0 + 2).map(e => e.title).filter(t => /пособи/i.test(t)) };
        };
        out.ctrl = run(false); out.offer = run(true); out.far = run('far');
        return out;
      });
      if (r.error) check(false, '4. 283', r.error);
      else check(r.ctrl.recs.includes('Без пособия по безработице') && !r.offer.recs.includes('Без пособия по безработице') && !r.offer.job && r.far.recs.includes('Без пособия по безработице'), '4. 283: уходите на принятый оффер — без записи «Без пособия по безработице» (без оффера и с оффером, на который не выйти, — запись есть)', r);
      await done(ctx, errors, 4);
    }

    // ---------- 5. Экран ----------
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 9907 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({});
        const P = __pair(); const F = __person('Друг', 60, 34, 'f');
        render();
        // а) «?» у панелей — нажатием
        const qs = [...document.querySelectorAll('#app .help-q351')];
        out.q = qs.length; out.attention = !!document.querySelector('#app section.attention58') ? !!document.querySelector('#app section.attention58 .help-q351') : 'нет панели';
        const q0 = qs[0]; let err = null; try { q0 && q0.click(); } catch (e) { err = String(e); }
        out.helpOpen = document.getElementById('modal').open; out.helpTitle = document.querySelector('#modal h2')?.textContent || ''; out.eyebrow = document.querySelector('#modal .eyebrow')?.textContent || ''; out.err = err;
        __close();
        // б) «Встречи · Имя»: друг — дружеские встречи, наверху тепло и близость, без повтора в «Все условия»
        meetingsMenu53(F.id);
        const d = document.getElementById('modal');
        out.meetF = { main: [...d.querySelectorAll('.main273 button')].map(optLabel273), rows: [...d.querySelectorAll('.top273 dt')].map(x => x.textContent), all: d.querySelector('details.all273')?.hidden };
        __close();
        meetingsMenu53(P.id);
        out.meetP = { main: [...d.querySelectorAll('.main273 button')].map(optLabel273) };
        __close();
        // в) «Разговор · Имя»: без повтора в «Все условия», «своё пространство» — внизу, подсказка в несколько строк — блоком
        talk(F.id); choose(1);
        out.talk = { all: d.querySelector('details.all273')?.hidden, foot: [...d.querySelectorAll('.foot273 button')].map(optLabel273),
          ml: [...d.querySelectorAll('.main273 small')].filter(x => /\n/.test(x.textContent)).every(x => x.classList.contains('ml27599') && getComputedStyle(x, '::before').content === 'none') };
        __close();
        // г) «Почему настроение такое»: колонка подписей шире, слова не рвутся
        moodMenu351();
        out.mood = [...d.querySelectorAll('.row273')].length > 0 && [...d.querySelectorAll('.row273')].every(x => x.classList.contains('w351'));
        out.moodSub = d.textContent.includes('тянется обратно');
        __close();
        // д) «Что изменилось»: значения и разница одной точности
        out.num = [numRow351('Настроение', { a: 68.6, b: 68.2, d: -.4, src: [] }).value, numRow351('Настроение', { a: 68.4, b: 69.6, d: 1.2, src: [] }).value];
        // е) подсказка 351 у родни: «Мама — Имя»
        const M = __person('Мать', 70, 60, 'f'); out.who = who351(M);
        // ж) «… · возраст и помощь»: число в подписи не повторяется в подсказке
        M.age = 82; M.city18 = residenceCity(); M.country = s.country; updateAging58(M); M.aging58.need = Math.max(2, M.aging58.need);
        elderMenu58(M.id);
        out.elder = [...d.querySelectorAll('#modal button')].filter(b => /^Помогать сам|^Нанять помощника/.test(optLabel273(b))).map(b => [optLabel273(b), b.querySelector('small')?.textContent || '']);
        __close();
        return out;
      });
      if (r.error) check(false, '5. экран', r.error);
      else {
        check(r.q > 0 && r.helpOpen && /^Как это устроено · /.test(r.helpTitle) && r.eyebrow === 'Справка' && !r.err, '5а. «?» у панели открывает справку нажатием; подпись окна — «Справка»', r);
        check(r.attention === true, '5а. «?» и у «Ожидают ответа»', r.attention);
        check(r.meetF.main[0] === 'Дружеские встречи' && !r.meetF.main.includes('Близость и время пары') && r.meetF.rows.join() === 'Тепло,Близость' && r.meetF.all !== false, '5б. «Встречи» с другом: главные — дружеские, наверху «Тепло» и «Близость», без повтора в «Все условия»', r.meetF);
        check(r.meetP.main.includes('Свидания'), '5б. «Встречи» с партнёром: главные — свидания', r.meetP);
        check(r.talk.all !== false && r.talk.foot.includes('Обозначить своё пространство') && r.talk.ml, '5в. «Разговор»: без повтора в «Все условия», «Обозначить своё пространство» — внизу (ё на экране), подсказка в несколько строк — без « ·»', r.talk);
        check(r.mood && r.moodSub, '5г. «Почему настроение такое»: подписи не рвутся, текст без двойного «возвращается»', r);
        check(r.num[0] === '68,6 → 68,2 · ↓0,4' && r.num[1] === '68 → 70 · ↑2', '5д. «Что изменилось»: значения и разница одной точности', r.num);
        check(/^Мама — \S+$/.test(r.who), '5е. подсказка 351 у родни: «Мама — Имя»', r.who);
        check(r.elder.length >= 1 && r.elder.every(([l, h]) => !(/(\d+ ч\/нед\.)/.test(l) && h.includes(l.match(/(\d+ ч\/нед\.)/)[1]))), '5ж. «возраст и помощь»: число из подписи кнопки не повторяется в подсказке', r.elder);
      }
      await done(ctx, errors, 5);
    }
    if (on(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 9908, age: '0' });
      const r = await ev(pg, () => {
        const out = {}; render();
        const vis = el => !!el && getComputedStyle(el).display !== 'none';
        const app = document.getElementById('app');
        out.plus = [...app.querySelectorAll('section.home-panel59 .panel-plus70')].map(vis);
        out.hub = [...app.querySelectorAll('.action-hub65 button')].filter(b => /financeHub65|travelHub65/.test(b.getAttribute('onclick') || '')).map(vis);
        out.bal = [...app.querySelectorAll('.profile-balance188')].map(vis);
        return out;
      });
      if (r.error) check(false, '5. младенец', r.error);
      else check([...r.plus, ...r.hub, ...r.bal].length > 0 && [...r.plus, ...r.hub, ...r.bal].every(v => v === false), '5з. младенец: «+» у «Дома», «Поездки и переезд», «Деньги и имущество», «Накопления» не видны', r);
      await done(ctx, errors, 5);
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
