// Проверки сборки 502 «Айдол III» (idol502-data.js, idol502.js на движке 354).
//   node tools/verify502_idol.js            — с индексом цен 294
//   INF=off node tools/verify502_idol.js    — без индекса
//   BASE=1 — index.html без idol502*.js: проверки нового поведения падают (так было до 502).
//   ONLY=0,2,… — разделы.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit, order_check), без Math.random и lookbehind, данные, откат.
//  1. Под webdriver без window.__idol502On: s побайтово как без файлов 502 (подросток не в Корее, взрослый в США, группа Кореи).
//  2. Трейни-иностранец: кто получает отбор, «согласятся N%» и «пройти N%» = исход, контракт и переезд семьи прежним путём
//     (заём агентства на переезд — в долг трейни), трейни в Корее, сцены «Язык» и «Тоска по дому», «Остаться или домой».
//  3. После группы: окно «После группы» — «выйдет N%» = исход; сольный договор: строка «Сольные гонорары», monthlyBudget
//     и прогноз на 8 месяцев = то, что пришло (thought277.auto.base=0); конец договора; служба — обычное окно 333.
//  4. Взрослый шоу-путь 448: кастинг с 18 до 26 лет, без «Что скажут дома».
//  5. Отрисовка, карточка, строки, прогноз, неделя и «Обязательства» ничего не пишут; финал 309.
//  6. Длинный прогон с флагами: окна отвечаются, ошибок и NaN нет.
//  7. По проверке: развод и стража (кто едет и платит), заём в карточке и при срыве переезда, возврат домой (повтор через
//     год), взрослый кастинг без «разговора дома», служба сольного артиста — прогноз = месяц.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO502 = INDEX0.replace(/<script src="idol502(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO502 : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 502, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { window.__idol354On = 1; window.__idol367On = 1; window.__idol448On = 1; window.__fix430On = 1; window.__fix415On = 1; if (on) window.__idol502On = 1; }, on);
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.mo = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = 70; } return p; };
    window.__kid = (age = 14) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.job = null; s.cash = 0;
      for (const p of s.people) p.age = Math.max(0, p.age + d);
      s.people = s.people.filter(p => !['Мать', 'Отец', 'Партнер', 'Друг', 'Брат', 'Сестра', 'Ребенок'].includes(p.role));
      const M = __person('Мать', 70, 40, 'f'), F = __person('Отец', 70, 42, 'm');
      try { familyState27(); ensureFamily17(); } catch (e) {}
      for (const p of [M, F]) { p.finance17 ??= { incomeRatio: 1, expenseRatio: .45, obligations: 0, educationPriority: .65 }; p.finance17.incomeRatio = 1; p.privateCash = c().cost * 3; if (p.bio27) p.bio27.job = { legacy: true, title: 'Работа', incomeRatio: 1 }; }
      try { activateHome(); } catch (e) {}
      Object.assign(s.housing, { mode: 'parents', occupant: M.id, city: residenceCity(), active: true, propertyId: null });
      s.school ??= { type: 'public', grades: 70, country: s.country };
      s.hobbies ??= {}; s.hobbies.music = { interest: 70, sessions: 8 };
      s.clock.fatigue = 10; s.health = 90; s.mood = 60;
      if (s.director277) s.director277.y = null;
      return { M, F };
    };
    window.__adult = (age = 22) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый'].includes(p.role));
      s.job = null; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      s.hobbies ??= {}; s.hobbies.music = { interest: 70, sessions: 8 };
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x: String(x || ''), o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, hidden: !!z.hidden, why: z.why || '', fn: z.fn })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } return got; };
    window.__open = (k) => { if ($('#modal').open) closeModal(); const i = s.pending.findIndex(q => /^idolx?354$/.test(q.type) && (!k || q.kind === k)); if (i < 0) return null; const q = s.pending.splice(i, 1)[0]; s.pending.unshift(q); return __cap(() => openWin354(q)); };
    window.__pick = (re) => { const b = [...document.querySelectorAll('#modal .options button, #modal button')].filter(x => !x.disabled).find(x => re.test(x.textContent)); if (!b) return false; b.click(); if ($('#modal').open) closeModal(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
    window.__artist = (o = {}) => {
      const t = s.clock.ticks; s.idol = newZ354(t); const z = s.idol; z.sk = o.sk || 'test502|' + t;
      startTrainee354(z, t, false); startDebut354(z, t, 'Lune 7'); debut354(z, t, 1);
      if (o.p0 != null) z.g.p0 = o.p0; z.next = null; z.wait = null; s.pending = [];
      return z;
    };
    window.__h = k => h2752('354|502|' + k);
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('idol502-data.js'), j = order.indexOf('idol502.js'), f90 = order.indexOf('fixes27590-data.js'), i448 = order.indexOf('idol448.js'), f87 = order.indexOf('fixes487.js');
    check(BASE || d > f87 && d > i448 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. idol502-data.js и idol502.js — после idol448.js и fixes487.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['idol502.js', 'idol502-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !raw.endsWith('\n'), '0. offline-assets.json: два файла, по порядку, одной строкой');
    const V = require('./lib/ver454');
    check(BASE || V.cache(D('offline-worker.js'), 361) && V.dv(INDEX0, 361), '0. имя кэша и ?v у director277-data.js — 317.361 или новее');
    check(BASE || /name:'(50[2-9]|5[1-9]\d)'/.test(D('launch414-data.js')) && /\['502','Айдол III'/.test(D('ui453-data.js')), '0. build414 и «Что нового»');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'idol502-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'idol502-data\.js'/.test(ta) && /ROLE_FILES = \{[^}]*'idol502-data\.js'/.test(ta), '0. idol502-data.js — в LIVE_DATA, MARKUP_FILES и ROLE_FILES text_audit');
    check(BASE || /idol502:\s*(50[2-9]|5[1-9]\d)\b/.test(D('tools/order_check.js')), '0. order_check: LATE.idol502');
    const src = BASE ? '' : D('idol502.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('idol502-data.js')) && !/^(let|var) /m.test(src), '0. новый код случайных чисел игры не бросает, без lookbehind и верхних let/var');
    check(BASE || /idol502/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-502.txt')), '0. CLAUDE.md, CHANGES-502.txt');
    const T = BASE ? null : eval(D('idol502-data.js').replace(/^'use strict';/, '') + ';idol502T');
    check(BASE || Object.keys(T.sc).length === 8 && Object.values(T.sc).every(v => v.t && v.x && v.b.length >= 2 && v.r.length >= 1 && v.th.length === 2), '0. 8 сцен: заголовок, текст, кнопки, записи, две мысли');
    // Откат: прежняя сборка без idol502*.js не ведёт сольный договор как группу и не трогает переезд (fixes27590-q.js).
    {
      const vm = require('vm'), q = D('fixes27590-q.js');
      const mk = (cfg, idol) => { const c = { console, s: { idol }, calls: [] }; c.window = c; vm.createContext(c);
        vm.runInContext('function artistMonth354(z,t){calls.push("a")} function inc354(t,z){return 5} function pay354(t,z){return 3} function hours354(t){return 20}' + (cfg ? ';var idol502Cfg={}' : ''), c); vm.runInContext(q, c); return c; };
      const run = c => vm.runInContext('artistMonth354(s.idol,1);[inc354(1),pay354(1),hours354(1),calls.length]', c);
      const r1 = run(mk(false, { cc: 'kr', stage: 'artist', solo: { k: 'solo', k502: 1 } })), r2 = run(mk(false, { cc: 'kr', stage: 'artist' })), r3 = run(mk(true, { cc: 'kr', stage: 'artist', solo: { k: 'solo', k502: 1 } }));
      check(JSON.stringify(r1) === '[0,0,0,0]' && JSON.stringify(r2) === '[5,3,20,1]' && JSON.stringify(r3) === '[5,3,20,1]', '0. fixes27590-q.js (502): прежняя сборка — сольный договор стоит (доход, долг, часы 0), группа как была; в новой сборке блок не действует', { r1, r2, r3 });
    }
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без idol502*.js' : 'код: idol502*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Без флага — побайтово как без файлов ----------
    if (want(1)) {
      const run = async (index, kind, country, seed) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, country, seed });
        const r = await ev(pg, (kind) => {
          if (kind === 'kid') { __kid(14); if (typeof C502 !== 'undefined') C502.foreign.p = 1; }
          else if (kind === 'adult') { __adult(21); if (typeof C502 !== 'undefined') C502.show.p = 1; }
          else { __adult(24); const z = __artist({ p0: .3 }); z.g.t0 -= 24; }
          for (let i = 0; i < 14; i++) __month();
          return { snap: SNAP(), idol: s.idol ? s.idol.stage : null, on: typeof on502 === 'function' ? on502() : null };
        }, kind);
        await ctx.close(); return { r, errors };
      };
      for (const [kind, cc] of [['kid', 'ru'], ['adult', 'us'], ['group', 'kr']]) {
        const a = await run(INDEX0, kind, cc, 5021), b = await run(NO502, kind, cc, 5021);
        const same = !a.r.error && a.r.snap === b.r.snap;
        let dd = null; if (!same && a.r.snap && b.r.snap) { dd = []; const walk = (x, y, p) => { if (dd.length > 6 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { dd.push(p + ': ' + JSON.stringify(x)?.slice(0, 60) + ' → ' + JSON.stringify(y)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(JSON.parse(a.r.snap), JSON.parse(b.r.snap), 's'); }
        check(same && a.r.on !== true, '1. ' + kind + ' (' + cc + '): без window.__idol502On — s побайтово как без файлов 502', { e: a.r.error, idol: [a.r.idol, b.r.idol], on: a.r.on, diff: dd, len: [a.r.snap?.length, b.r.snap?.length] });
        check(a.errors.length === 0 && b.errors.length === 0, '1. ' + kind + ': без ошибок страницы', a.errors.concat(b.errors));
      }
    }

    // ---------- 2. Трейни-иностранец ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5022, country: 'ru' });
      const r = await ev(pg, () => {
        const out = {};
        // Кто получает отбор: подросток 13–16 не в Корее, с музыкой, живёт с родителями; не взрослый.
        C502.foreign.p = 1;
        const { M, F } = __kid(14); s.idol = null; __month(true);
        out.got = s.idol?.fr502?.from === 'ru' && s.idol.cc === 'kr' && s.pending.some(q => q.kind === 'fau01');
        out.kAgency = idol354Country.kr.agencies.includes(s.idol?.agency);
        const z = s.idol;
        // fau01 → fau02
        const w1 = __open('fau01'); out.w1 = w1 && w1.t; __pick(/^Отправить видео/);
        out.next2 = z.next?.k === 'fau02';
        __month(true);
        const w2 = __open('fau02'); out.w2 = w2 && { t: w2.t, o: w2.o.map(o => o.label) };
        const p2 = allowF502(z, parents354()[0], parents354()[1]), ok2 = __h(z.sk + '|fau02|0') < p2;
        out.lab2 = w2 && w2.o[0].label.includes(Math.round(p2 * 100) + '%');
        __pick(/^Просить разрешения/);
        out.res2 = ok2 ? z.next?.k === 'fau03' && z.stage === 'audition' : z.stage === 'none';
        // Дальше — как если разрешили.
        z.stage = 'audition'; z.next = null; z.wait = null; next354(z, 'fau03', s.clock.ticks + 1); __month(true);
        const w3 = __open('fau03'); out.w3 = w3 && w3.t;
        const p3 = passF502(z, 0), ok3 = __h(z.sk + '|fau03|' + (z.au.n + 1) + '|0') < p3;
        out.lab3 = w3 && w3.o[0].label.includes(Math.round(p3 * 100) + '%');
        __pick(/^Спеть и станцевать/);
        out.res3 = ok3 ? z.next?.k === 'fau04' : z.stage === 'none';
        // Контракт: у родителей нет денег — подписать можно только с займом агентства.
        z.stage = 'audition'; z.next = null; z.wait = null; s.pending = [];
        M.privateCash = 0; F.privateCash = 0;
        push354('fau04'); const w4 = __open('fau04');
        out.w4 = w4 && w4.o.map(o => ({ l: o.label, d: o.disabled, h: o.hidden, hint: o.hint, why: o.why }));
        if ($('#modal').open) closeModal(); s.pending = [];
        const N = moveNeed502(); out.short = N.short;
        signF502(z, true);
        const m = s.family17?.familyMove;
        out.move = !!m && m.country === 'kr' && m.probability === 1 && z.stage === 'fmove' && z.fr502.loan > 0 && !s.pending.some(q => q.type === 'move2781');
        out.recSign = !!__log(/^Контракт трейни · /) && !!__log(/^Долг на переезд · /);
        out.rowsMove = idolRows354(z).map(r => r.label + ': ' + r.value);
        out.loan = z.fr502.loan;
        for (let i = 0; i < 5 && s.country !== 'kr'; i++) __month();
        out.kr = s.country === 'kr' && z.stage === 'trainee' && Math.abs(z.debt - z.fr502.loan - (z.trM > 0 ? 0 : 0)) < z.fr502.loan * 2 + 1;
        out.debt = z.debt; out.loanKeep = Math.abs(z.debt - (z.fr502.loan - (z.fr502.ret || 0))) < .02 && z.debt >= z.fr502.need - .02 && z.debt <= z.fr502.loan + .01;
        out.parentsKr = [M, F].every(p => p.country === 'kr');
        out.recDone = !!__log(/^Трейни в Корее · /);
        out.week = (week276().lines || []).find(l => l.key === 'idol354')?.hours;
        out.rows = idolRows354(z).map(r => r.label);
        // «Язык»: окно и рост корейского.
        const lg = country16.kr[0], ko0 = Number(path16().languages[lg] || 0);
        s.pending = []; push354('flang'); const wl = __open('flang'); out.wl = wl && wl.t; __pick(/^Учить язык каждый вечер/);
        out.ko = Number(path16().languages[lg] || 0) > ko0;
        // «Тоска по дому»: друг остался дома.
        const fr = person('Друг', 15, 'f', 'ru'); fr.country = 'ru'; fr.role = 'Друг'; fr.bond = 70; fr.alive = true; s.people.push(fr);
        out.homeP = homeP502(z)?.id === fr.id;
        s.pending = []; push354('fhome', { n: fr.id }); const wh = __open('fhome'); out.wh = wh && { t: wh.t, o: wh.o.map(o => o.label) }; __pick(/^Созвониться/);
        out.recHome = !!__log(/^Звонок домой · /);
        // Конец контракта до 18 — «Остаться или домой».
        s.pending = []; s.age = 16; endTrainee354(z, 'ren', null);
        out.back = s.pending.some(q => q.kind === 'fback') && !!z.fr502.back;
        const wb = __open('fback'); out.wb = wb && wb.o.map(o => o.label);
        M.privateCash = c().cost * 4; F.privateCash = c().cost * 4;
        __pick(/^Вернуться домой/);
        out.backMove = s.family17?.familyMove?.country === 'ru' || !!__log(/^Пока не вернуться/);
        out.bad = __bad();
        // Взрослый и подросток в Корее — отбора нет.
        return out;
      });
      check(!r.error && r.got && r.kAgency && r.w1 === 'Агентство ищет иностранцев' && r.next2, '2. подросток в России с музыкой и родителями: международный отбор корейского агентства, видео → разговор дома', r);
      check(!r.error && r.w2?.t === 'Что скажут дома' && r.lab2 && r.res2, '2. «Что скажут дома»: «согласятся N%» на кнопке = исход', r.w2);
      check(!r.error && r.w3 === 'Второй этап по видеосвязи' && r.lab3 && r.res3, '2. второй этап: «пройти N%» на кнопке = исход', r);
      check(!r.error && r.w4 && r.w4[0].d && r.w4[0].why && !r.w4[1].h && /агентство одолжит/.test(r.w4[1].hint) && r.short > 0, '2. контракт: родителям не хватает на переезд — «Подписать» серая с причиной, «Подписать и взять в долг» с суммой', r.w4);
      check(!r.error && r.move && r.recSign, '2. подпись: семья начинает переезд прежним путём 275.29 (документы через агентство, без окна «остаться у бабушки»), запись и заём в долг трейни', r);
      check(!r.error && r.kr && r.loanKeep && r.parentsKr && r.recDone && r.week === 22, '2. через несколько месяцев семья в Корее, вы — трейни (22 ч в неделю), долг — то, что из займа ушло на переезд', r);
      check(!r.error && r.rows.includes('Откуда') && r.rowsMove.some(x => /^Переезд:/.test(x)), '2. карточка: «Переезд» во время сборов, «Откуда» у трейни', { a: r.rowsMove, b: r.rows });
      check(!r.error && r.wl === 'Язык' && r.ko && r.homeP && r.wh?.t === 'Тоска по дому' && r.wh.o[0].includes('·') && r.recHome, '2. сцены «Язык» (корейский растёт) и «Тоска по дому» (с близким, который остался дома)', r);
      check(!r.error && r.back && r.wb?.length === 2 && r.backMove, '2. контракт кончился до 18: «Остаться или домой»; «Вернуться домой» — переезд семьи прежним путём', r);
      check(!r.error && r.bad.length === 0, '2. NaN нет', r.bad);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
      // Кому не приходит.
      const { pg: pg2, ctx: ctx2, errors: e2 } = await page(browser, { seed: 5023, country: 'kr' });
      const r2 = await ev(pg2, () => {
        const out = {}; C502.foreign.p = 1;
        __kid(14); s.idol = null; fScout502(s.clock.ticks); out.kr = !!s.idol?.fr502;
        __adult(20); s.idol = null; s.country = 'ru'; fScout502(s.clock.ticks); out.adult = !!s.idol?.fr502;
        return out;
      });
      check(!r2.error && !r2.kr && !r2.adult, '2. подростку в Корее и взрослому — международного отбора нет', r2);
      check(e2.length === 0, '2. без ошибок страницы (вторая жизнь)', e2);
      await ctx2.close();
    }

    // ---------- 3. После группы ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5024, country: 'kr', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(24); try { thought277.auto.base = 0; } catch (e) {}
        const z = __artist({ p0: .9 });
        z.g.t0 -= 20; z.debt = 0;
        endArtist354(z, 'disband', null);
        out.ks = !!z.ks502 && z.stage === 'ex' && s.pending.some(q => q.kind === 'ksolo');
        const w = __open('ksolo'); out.w = w && { t: w.t, o: w.o.map(o => o.label) };
        const p = soloOdds502(z, 0), ok = __h(z.sk + '|ksolo|0') < p;
        out.lab = w && w.o[0].label.includes(Math.round(p * 100) + '%') && w.o.length === 4;
        __pick(/^Сольный контракт/);
        out.res = ok ? z.stage === 'artist' && z.solo?.k === 'solo' && !!__log(/^Новый договор · /) : z.stage === 'ex' && !!__log(/^Не сложилось · /);
        // Прогноз = факт на сольном договоре.
        if (z.stage !== 'artist') { z.ks502.done = 0; startSolo502(z, 'solo', s.clock.ticks); }
        z.solo.until = s.clock.ticks + 30;
        __month();
        const L = at27514(1, lines27514), inc = L.inc.find(l => l.id === 'idol354'), mb = monthlyBudget().idol354;
        const pred = []; for (let k = 1; k <= 8; k++) pred.push(at27514(k, () => inc354(s.clock.ticks, z)));
        const got = []; for (let k = 1; k <= 8; k++) { const e0 = z.earn || 0; __month(); got.push(Math.round(((z.earn || 0) - e0) * 100) / 100); }
        out.solo = { label: inc?.label, inc: inc?.v, mb, pred, got, same: pred.every((x, i) => Math.abs(x - got[i]) < .02), first: inc && Math.abs(inc.v - got[0]) < .02 && Math.abs(mb - got[0]) < .05 };
        out.ratio = (inc?.v || 0) / (countries.kr.wage / 12);
        out.week = (week276().lines || []).find(l => l.key === 'idol354');
        out.svc = idolSvc354();
        out.pop = pop354(s.clock.ticks) === z.solo.p;
        // Конец договора — запись, без нового окна «После группы».
        z.solo.until = s.clock.ticks + 1; z.contract.until = z.solo.until; __month(); __month(true);
        out.end = z.stage === 'ex' && z.end?.why === 'soloEnd' && !!__log(/^Конец договора · /) && !s.pending.some(q => q.kind === 'ksolo');
        out.predEnd = at27514(1, () => inc354(s.clock.ticks, z));
        // Переезд в другую страну и японский выпуск — окна нет.
        const z2 = __artist({ p0: .8 }); endArtist354(z2, 'moved', null); out.moved = !z2.ks502;
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.ks && r.w?.t === 'После группы' && r.lab && r.res, '3. группа распалась: окно «После группы» — «выйдет N%» на кнопке = исход', r);
      check(!r.error && /^Сольные гонорары · /.test(r.solo.label) && r.solo.first && r.solo.same && r.solo.inc > 0, '3. сольный договор: строка «Сольные гонорары», monthlyBudget и прогноз на 8 месяцев = то, что пришло', r.solo);
      check(!r.error && r.ratio > .2 && r.ratio < 1.2 && /^Сцена · /.test(r.week?.label) && r.week.hours === 20, '3. сольный доход ' + r.ratio?.toFixed?.(2) + ' средней месячной зарплаты, неделя «Сцена · …» 20 ч', r.week);
      check(!r.error && r.svc === false && r.pop, '3. служба сольного артиста — обычное окно 333 (не ct-06), популярность — своя', r);
      check(!r.error && r.end && r.predEnd === 0 && r.moved, '3. конец договора — запись, доход 0; при переезде окна «После группы» нет', r);
      check(!r.error && r.bad.length === 0, '3. NaN нет', r.bad);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Взрослый шоу-путь ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5025, country: 'us' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(21); C502.show.p = 1; s.idol = null;
        __month(true);
        const z = s.idol; out.got = !!z && z.au?.adult === 1 && s.pending.some(q => q.kind === 'wau01');
        if (z) { z.au.via = 'self'; }
        const w1 = __open('wau01'); out.x = w1 && w1.x + ' ' + (document.querySelector('#modal')?.innerText || '');
        __pick(/^Подать заявку/);
        out.next = z?.next?.k;
        __month(true);
        const w = __open(); out.t = w && w.t;
        if ($('#modal').open) closeModal();
        __adult(30); s.idol = null; s.pending = []; adultScout502(s.clock.ticks); out.old = !!s.idol;
        return out;
      });
      check(!r.error && r.got && /взрослым/.test(r.x || ''), '4. 21 год, США: кастинг шоу без согласия родителей', r);
      check(!r.error && r.next === 'wau03' && r.t === 'Прослушивание перед жюри', '4. после заявки — сразу прослушивание, без «Что скажут дома»', r);
      check(!r.error && !r.old, '4. в 30 лет кастинга нет', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 5. Отрисовка не пишет; финал ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5026, country: 'kr' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(24); const z = __artist({ p0: .8 }); endArtist354(z, 'end', null); s.pending = []; z.ks502.done = 1; startSolo502(z, 'actor', s.clock.ticks); __month();
        const run = () => { render(); const A = SNAP(); render(); idolMenu354(); if ($('#modal').open) closeModal(); try { lines27514(); monthlyBudget(); forecast27514(6); week276(); items27576(); idolRows354(z); } catch (e) { out.err = String(e); } return __diff(A, SNAP()); };
        out.d1 = run();
        const it = items27576().find(x => x.key === 'idol354'); out.item = it && { label: it.label, exit: it.exit };
        let f = []; try { f = facts309(life309(JSON.parse(JSON.stringify(s)), null)).map(x => x.k); } catch (e) { out.fe = String(e).slice(0, 300); }
        out.fact = f.includes('idolSolo502f') || f.includes('idolSolo502');
        return out;
      });
      check(!r.error && !r.err && r.d1?.length === 0, '5. отрисовка, карточка, строки, прогноз, неделя и «Обязательства» ничего не пишут', r);
      check(!r.error && /^Съёмки · /.test(r.item?.label) && r.item.exit === null, '5. «Обязательства»: «Съёмки · …», без «Подать в суд»', r.item);
      check(!r.error && r.fact, '5. финал 309: «Сольная карьера после группы «…»»', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Длинный прогон ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5027, country: 'th' });
      const r = await ev(pg, () => {
        const out = { kinds: {} };
        C502.foreign.p = 1; __kid(13); s.idol = null;
        for (let i = 0; i < 60; i++) {
          __month(true);
          for (let j = 0; j < 4; j++) {
            const k = s.pending.find(q => /^idolx?354$/.test(q.type))?.kind; if (!k) break;
            out.kinds[k] = (out.kinds[k] || 0) + 1;
            const w = __open(k); if (!w) { s.pending = s.pending.filter(q => q.kind !== k); continue; }
            const b = [...document.querySelectorAll('#modal .options button')].find(x => !x.disabled); if (b) b.click(); if ($('#modal').open) closeModal();
          }
          s.pending = s.pending.filter(q => /^idolx?354$/.test(q.type));
        }
        out.stage = s.idol?.stage; out.country = s.country; out.bad = __bad(); out.err = window.__err502 || window.__err354 || null;
        return out;
      });
      check(!r.error && !r.err && r.bad.length === 0 && r.kinds.fau01 >= 1, '6. 60 месяцев с флагами: окна отвечаются, ошибок и NaN нет (стадия ' + r.stage + ', страна ' + r.country + ')', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. По проверке: развод, стража, заём, возврат, служба сольного ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5028, country: 'ru' });
      const r = await ev(pg, () => {
        const out = {};
        C502.foreign.p = 1;
        // а) Развод: второй родитель (папа) в том же городе с Кореей не едет и за переезд не платит.
        let { M, F } = __kid(14);
        ensureFamily17(); s.family17.separation132 = { caregiverId: M.id, otherParentId: F.id, contact: true, support: false, lastPaidTick: null };
        const half = __person('Брат', 70, 6, 'm'); half.bio27 = half.bio27 || {}; half.bio27.parents = [F.id, 'x502'];
        const full = __person('Сестра', 70, 9, 'f'); full.bio27 = full.bio27 || {}; full.bio27.parents = [M.id, F.id];
        M.privateCash = c().cost * 3; F.privateCash = c().cost * 3; const f0 = F.privateCash;
        s.idol = null; fScout502(s.clock.ticks); const z = s.idol;
        z.stage = 'audition'; z.next = null; z.wait = null; s.pending = [];
        signF502(z, true);
        const m = s.family17?.familyMove;
        out.part = m ? m.participants.map(id => living(id)?.role) : null;
        out.payers = m ? m.parts.map(p => living(p.payer)?.role) : null;
        out.roles = [F.role, half.role];
        out.fKeep = Math.abs(F.privateCash - f0) < 1;
        out.mv = (s.fix415?.mv?.h || []).map(h => living(h.id)?.role);
        // Прогноз = месяц в два месяца сборов (родителям доложили заём, 415 отложил цену): деньги героя-ребёнка.
        try { thought277.auto.base = 0; } catch (e) {}
        { const FC = forecast27514(2), fact = []; for (let k = 0; k < 2; k++) { __month(); fact.push(s.cash); } out.fc = FC.map((f, i) => Math.round(f.cash - fact[i])); }
        for (let i = 0; i < 5 && s.country !== 'kr'; i++) __month();
        out.where = { hero: s.country, M: M.country, F: F.country, half: half.country, full: full.country };
        out.local = parents354().map(p => p.role);
        out.trainee = z.stage === 'trainee';
        // б) Возврат до 18: тот же путь, корейский остаётся; у родителей нет денег — «пока», через год спросят снова.
        const lg = country16.kr[0]; path16().languages[lg] = 2.5;
        s.pending = []; s.age = 16; M.privateCash = 0; endTrainee354(z, 'ren', null);
        __open('fback'); __pick(/^Вернуться домой/);
        out.fail = !s.family17?.familyMove && !!__log(/^Пока не вернуться/) && z.fr502.back.again === s.clock.ticks + C502.foreign.back.again;
        for (let i = 0; i < 12; i++) { __month(true); s.pending = s.pending.filter(q => /^idolx?354$/.test(q.type)); }
        out.again = s.pending.some(q => q.kind === 'fback');
        M.privateCash = c().cost * 4;
        __open('fback'); __pick(/^Вернуться домой/);
        const mb = s.family17?.familyMove;
        out.back = !!mb && mb.country === 'ru' && mb.probability === 1 && !mb.participants.includes(F.id);
        for (let i = 0; i < 5 && s.country !== 'ru'; i++) __month();
        out.home = s.country === 'ru' && M.country === 'ru' && z.stage === 'ex' && Number(path16().languages[lg]) >= 2.5 && s.school?.country === 'ru';
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.part && !r.part.includes('Отец') && r.part.includes('Мать') && r.part.includes('Сестра') && !r.part.includes('Брат') && !r.payers.includes('Отец') && r.fKeep && !r.mv.includes('Отец') && r.roles[0] === 'Отец' && r.roles[1] === 'Брат', '7. развод: переезд ради вас — мама и общая сестра; папа и его сын от другой семьи не едут и не платят (роли целы)', r);
      check(!r.error && r.fc && r.fc.every(d => Math.abs(d) <= 1), '7. сборы к переезду (заём у родителей, отложенное 415): прогноз = месяц', r.fc);
      check(!r.error && r.where?.hero === 'kr' && r.where.M === 'kr' && r.where.F === 'ru' && r.where.half === 'ru' && r.where.full === 'kr' && r.trainee && r.local.includes('Мать'), '7. в Корее: вы с мамой и сестрой, папа дома; мама — «живёт с вами»', r);
      check(!r.error && r.fail && r.again && r.back && r.home, '7. «Вернуться домой»: денег нет — «пока» и через год снова; потом семья возвращается прежним путём, корейский и школа на месте', r);
      check(!r.error && r.bad?.length === 0, '7. NaN нет (развод)', r.bad);
      check(errors.length === 0, '7. без ошибок страницы (развод)', errors);
      await ctx.close();

      const { pg: pg2, ctx: ctx2, errors: e2 } = await page(browser, { seed: 5029, country: 'ru' });
      const r2 = await ev(pg2, () => {
        const out = {};
        C502.foreign.p = 1;
        // в) Папа под стражей: не едет и не платит; заём показан в деньгах страны, где вы сейчас; переезд сорвался — заём назад.
        const { M, F } = __kid(15);
        F.custody145 = { status: 'serving', ends: s.clock.ticks + 60 };
        M.privateCash = 0; F.privateCash = c().cost * 5;
        s.idol = null; fScout502(s.clock.ticks); const z = s.idol;
        z.stage = 'audition'; z.next = null; z.wait = null; s.pending = [];
        const N = moveNeed502(); out.short = N.short > 0;
        const m0 = M.privateCash;
        signF502(z, true);
        const m = s.family17?.familyMove;
        out.part = m ? m.participants.map(id => living(id)?.role) : null;
        out.payers = m ? m.parts.map(p => living(p.payer)?.role) : null;
        const row = idolRows354(z).find(x => x.label === U354.rows.debt);
        out.row = row && row.value; out.rowWant = money354(z.fr502.need * fxRate86('kr', s.country));
        // Переезд сорвался (родителю на дату отъезда не хватило: отложенное 415 потеряно) — заём уходит обратно.
        const dep = z.fr502.dep; out.dep = dep && dep.v > 0;
        if (s.fix415?.mv) { release415(s); }
        s.family17.familyMove = null; s.clock.tasks = s.clock.tasks.filter(t => t.kind !== 'familyMove17');
        const before = M.privateCash; __month();
        out.refund = z.stage === 'none' && z.fr502.st === 'fail' && Math.abs((before - M.privateCash) - Math.min(before, dep.v)) < 1 && !!__log(/^Переезд не состоялся/);
        // ж) Кто-то из семьи на заработках (410): 420 переезд не начнёт — «Подписать» серые с причиной заранее.
        {
          s.country = 'ru'; const k = __kid(14); k.M.privateCash = c().cost * 5;
          s.idol = null; s.pending = []; fScout502(s.clock.ticks); const z2 = s.idol;
          if (z2) { z2.stage = 'audition'; z2.next = null; z2.wait = null; s.pending = []; }
          const e410 = window.episode410, f420 = window.__fix420On;
          window.__fix420On = 1; window.episode410 = (p) => p && p.id === k.F.id;
          try { push354('fau04'); const w4 = __open('fau04'); out.ofw = w4 && w4.o.slice(0, 2).map(o => ({ d: o.disabled, h: o.hidden, why: o.why })); }
          finally { window.episode410 = e410; window.__fix420On = f420; if ($('#modal').open) closeModal(); s.pending = []; }
        }
        // г) Взрослый шоу-путь: подсказка у «Подать заявку» без «разговора дома».
        __adult(21); s.country = 'us'; s.idol = null; s.pending = []; C502.show.p = 1; adultScout502(s.clock.ticks);
        const w = __open('wau01'); out.hint = w && w.o[0].hint;
        out.bad = __bad();
        return out;
      });
      check(!r2.error && r2.short && r2.part && !r2.part.includes('Отец') && !r2.payers.includes('Отец'), '7. папа под стражей: с семьёй не едет и за переезд не платит', r2);
      check(!r2.error && r2.row === r2.rowWant, '7. карточка: долг на переезд — сколько уйдёт на дорогу, в деньгах страны, где вы сейчас', r2);
      check(!r2.error && r2.dep && r2.refund, '7. переезд сорвался — заём агентства уходит из кошелька родителя обратно (денег из ниоткуда нет)', r2);
      check(!r2.error && r2.ofw && r2.ofw[0].d && /заработках/.test(r2.ofw[0].why || '') && (r2.ofw[1].h || r2.ofw[1].d), '7. папа на заработках за границей: «Подписать» серая с причиной заранее (420 переезд не начнёт)', r2.ofw);
      check(!r2.error && r2.hint && !/дома/.test(r2.hint), '7. взрослому кастингу — подсказка без «разговора дома»', r2.hint);
      check(!r2.error && r2.bad?.length === 0, '7. NaN нет (стража)', r2.bad);
      check(e2.length === 0, '7. без ошибок страницы (стража)', e2);
      await ctx2.close();

      const { pg: pg4, ctx: ctx4, errors: e4 } = await page(browser, { seed: 5031, country: 'ru' });
      const r4 = await ev(pg4, () => {
        const out = {};
        C502.foreign.p = 1; try { thought277.auto.base = 0; } catch (e) {}
        // з) Заём с запасом: на переезд ушло меньше — остальное родитель вернул агентству, долг трейни — только ушедшее.
        const { M, F } = __kid(14); M.privateCash = c().cost * .1; F.privateCash = c().cost * .1;
        s.idol = null; fScout502(s.clock.ticks); const z = s.idol;
        z.stage = 'audition'; z.next = null; z.wait = null; s.pending = [];
        const N = moveNeed502(); out.N = { short: N.short, need: N.need, cost: N.cost, pets: N.pets, have: N.have };
        signF502(z, true);
        out.rec = (__log(/^Долг на переезд · /) || {}).text || '';
        const d = z.fr502.dep;
        let m0 = null; for (let i = 0; i < 5 && s.country !== 'kr'; i++) { m0 = M.privateCash; __month(); }
        out.kr = s.country === 'kr' && z.stage === 'trainee';
        out.ret = z.fr502.ret; out.loan = z.fr502.loan; out.need = z.fr502.need; out.debt = z.debt;
        out.done = !!d.done && d.ret > 0;
        out.debtOk = Math.abs(z.debt - (z.fr502.loan - z.fr502.ret)) < .02 && z.fr502.ret > 0 && z.debt < z.fr502.loan;
        out.recBack = !!__log(/^Расчёт с агентством · /);
        // Через месяц переезда: прогноз денег героя = месяц; деньги родителя в прогнозе (карманные, fcPocket67) = месяц.
        const seen = {}; const PA = window.pocketAfter67;
        // Деньги родителя в прогнозе (fcPocket67): с чем прогноз начинает месяц t (после прошлого месяца целиком) = факт.
        window.pocketAfter67 = function (p, cash, t) { if (p && p.id === M.id) seen[t] = cash; return PA.apply(this, arguments); };
        let FC; try { FC = forecast27514(3); } finally { window.pocketAfter67 = PA; }
        const T = s.clock.ticks, fact = [], fM = [];
        for (let k = 0; k < 3; k++) { __month(); fact.push(s.cash); fM.push(M.privateCash); }
        out.fc = FC.map((f, i) => Math.round(f.cash - fact[i]));
        out.par = [[seen[T + 2], fM[0]], [seen[T + 3], fM[1]]];
        out.parOk = out.par.every(([a, b]) => a != null && Math.abs(a - b) <= 1);
        out.again = z.fr502.ret; // второй раз не возвращает
        out.bad = __bad();
        return out;
      });
      check(!r4.error && r4.N.need > 0 && r4.N.need < r4.N.short && /уйдёт на сам переезд/.test(r4.rec) && r4.kr && r4.done && r4.debtOk && r4.recBack, '7. заём с запасом: родитель вернул агентству неистраченное, долг трейни — только ушедшее на переезд', r4);
      check(!r4.error && r4.fc.every(d => Math.abs(d) <= 1) && r4.parOk, '7. через месяц переезда: прогноз денег героя и родителя = месяц', { fc: r4.fc, par: r4.par });
      check(!r4.error && r4.bad?.length === 0, '7. NaN нет (заём)', r4.bad);
      check(e4.length === 0, '7. без ошибок страницы (заём)', e4);
      await ctx4.close();

      const { pg: pg3, ctx: ctx3, errors: e3 } = await page(browser, { seed: 5030, country: 'kr', gender: 'm' });
      const r3 = await ev(pg3, () => {
        const out = {};
        __adult(22); try { thought277.auto.base = 0; } catch (e) {}
        const run = (setup) => {
          const z = __artist({ p0: .9, sk: 'svc502|' + s.clock.ticks }); z.g.t0 -= 20; z.debt = 0;
          endArtist354(z, 'disband', null); s.pending = []; z.ks502.done = 1; startSolo502(z, 'solo', s.clock.ticks);
          __month();
          const T = s.clock.ticks; s.news333 ??= { v: 333 }; setup(T, z);
          const pred = []; for (let k = 1; k <= 8; k++) pred.push(at27514(k, () => inc354(s.clock.ticks, z)));
          const hrs = []; for (let k = 1; k <= 8; k++) hrs.push(at27514(k, () => hours354(s.clock.ticks)));
          const got = [], gh = []; for (let k = 1; k <= 8; k++) { const e0 = z.earn || 0; gh.push(hours354(s.clock.ticks + 1)); __month(); got.push(Math.round(((z.earn || 0) - e0) * 100) / 100); }
          return { pred, got, hrs, gh, same: pred.every((x, i) => Math.abs(x - got[i]) < .02), sameH: hrs.every((x, i) => x === gh[i]), stage: z.stage, why: z.end?.why, svc: !!(s.news333.dr?.serve || s.news333.dr?.done) };
        };
        // д) Служба началась, договор кончается во время неё: прогноз видит продление на месяцы службы.
        out.a = run((T, z) => { s.news333.dr = { serve: { t0: T, m: 4, cc: 'kr', pay: 0 } }; s.news333.young = 1; s.news333.quiet = 0; z.solo.until = T + 2; z.contract.until = T + 2; });
        s.news333.dr = {};
        // е) Повестка (план, служба ещё не началась): прогноз и месяц одинаково не платят за месяцы службы.
        out.b = run((T, z) => { s.news333.dr = { plan: { k: 'draft', t0: T + 2, m: 18, cc: 'kr', pay: 0, until: T + 1 } }; s.news333.young = 1; s.news333.quiet = 0; z.solo.until = T + 40; z.contract.until = T + 40; });
        out.bad = __bad();
        return out;
      });
      check(!r3.error && r3.a?.same && r3.a.got.some(v => v > 0) && r3.a.got.slice(0, 3).every(v => v === 0), '7. сольный артист на службе: прогноз = месяц через конец договора во время службы', r3.a);
      check(!r3.error && r3.b?.same && r3.b.got.slice(1).every(v => v === 0) && r3.b.got[0] > 0 && r3.b.svc, '7. повестка (план службы): прогноз и месяц одинаково не платят за месяцы службы', r3.b);
      check(!r3.error && r3.a?.sameH && r3.b?.sameH, '7. часы сольного артиста в неделе — прогноз = месяц', { a: [r3.a?.hrs, r3.a?.gh], b: [r3.b?.hrs, r3.b?.gh], e: r3.error });
      check(!r3.error && r3.bad?.length === 0, '7. NaN нет (служба)', r3.bad);
      check(e3.length === 0, '7. без ошибок страницы (служба)', e3);
      await ctx3.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
