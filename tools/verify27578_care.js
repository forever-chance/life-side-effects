// Проверки сборки 275.78 «Пачка P1: забота и переезды» (fixes27578-data.js, fixes27578.js).
//   node tools/verify27578_care.js            — с индексом цен 294
//   INF=off node tools/verify27578_care.js    — без индекса
//   BASE=1 — index.html без fixes27578*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit, director277-data; без Math.random и lookbehind.
//  1. Диагноз родителя: деменция в 66 даёт потребность в уходе (updateAging58 = need27561 = строка 275.61 = месяц); окно
//     уведомления — «Приехать», «Позвонить», «Организовать уход», «Прочитано»; окно ничего не пишет и не тратит случайных
//     чисел; «Организовать уход» открывает «… · возраст и помощь»; «всегда оплачивать» — прогноз = факт.
//  2. «Помогать самому» не молчит: нет денег на помощника и не тот город — всплывающая причина; часы не помещаются —
//     окно «Неделя не сходится»; помещаются по неделе 276 — договорённость ставится.
//  3. Окно переезда: «Что изменится» (работа, дети и школа, секции, клубы, залог, уход) и ряд «Партнёр»; отрисовка
//     ничего не пишет. Переезд: партнёр едет вместе (запись, работа осталась там) или прощание; дети — новая школа.
//  4. Родитель-пенсионер, переехавший к вам, — «Пенсия», не «Поиск работы после переезда»; старое сохранение — месяцем.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27578(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27578, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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
  await det.install(ctx);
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
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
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
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27578*.js' : 'код: fixes27578*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27578-data.js'), j = order.indexOf('fixes27578.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes2737.js') && d > order.indexOf('fixes27577.js') && d > order.indexOf('fixes27576.js') && d > order.indexOf('mortality2581.js') && j === d + 1 && (k === j + 1 || require('./order_check').tail(order, j, k) /* 275.89: общая проверка порядка (275.75) */) && order.indexOf('storage304.js') > k, '0. fixes27578-data.js и fixes27578.js — последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27578.js') && off.includes('fixes27578-data.js') && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка без перевода, по алфавиту');
      check(BASE || /life-offline-(317\.(39|[4-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.39 или новее)');
      check(BASE || /'fixes27578-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes27578-data.js — в LIVE_DATA text_audit');
      check(BASE || /Переезд вдвоём/.test(fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8')), '0. запись «Переезд вдвоём» — строкой в director277-data.js');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27578.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27578/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.78/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27578_care/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
    }

    // ---------- 1. Диагноз ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40 });
        let M = s.people.find(p => p.alive && p.role === 'Мать');
        if (!M) M = __person('Мать', 70, 66, 'f');
        M.age = 66; M.alive = true; M.country = s.country; M.city18 = residenceCity(); if (M.bio27) M.bio27.health = 90;
        if (M.inner) { M.inner.trust = 70; M.inner.strain = 5; }
        out.before = updateAging58(M).need;
        M.parentHealth143 = { kind: 'illness', name: 'Деменция', status: 'active', due: s.clock.ticks + 9 };
        out.after = updateAging58(M).need;
        out.pure = typeof need27561 === 'function' ? need27561(M) : null;
        const q = notice61('parentCare136', 'Поставили диагноз', M.name + ' · Деменция.', { personId: M.id });
        __close();
        const snap0 = SNAP(), stop = __rand();
        openDecision24('life61', q.id);
        out.labels = __labels(); out.text = __modal(); out.title = document.querySelector('#modal h2')?.textContent || '';
        out.samePure = SNAP() === snap0; out.rand = stop();
        out.organize = __click(/^Организовать уход/);
        out.after2 = document.querySelector('#modal h2')?.textContent || '';
        out.status = q.status;
        __close();
        // «Всегда оплачивать» (275.61): строка «Уход за родными» видит ту же потребность, что поставит месяц
        s.cash = c().cost * 6;
        if (typeof payFee27561 === 'function') { M.elder27561 = { mode: 'pay', tick: s.clock.ticks }; out.fee = payFee27561(M); }
        __month();
        out.month = M.aging58?.need; out.care = M.aging58?.care ? M.aging58.care.mode + ':' + M.aging58.care.hours : '';
        out.paid = M.aging58?.care ? localAmount16(M.aging58.care.fee, M.aging58.care.country) : 0;
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '1. сценарий', r.error);
      else {
        check(r.before === 0 && r.after >= 5, '1. деменция в 66 — помощь в быту ' + r.after + ' ч/нед. (без диагноза — ' + r.before + ')', r);
        check(r.pure === r.after, '1. та же потребность без записи (need27561 — прогноз и строка «Уход за родными»)', r);
        check(['Приехать', 'Позвонить', 'Организовать уход', 'Прочитано'].every(l => r.labels.some(x => x.startsWith(l))), '1. окно диагноза: «Приехать», «Позвонить», «Организовать уход», «Прочитано»', r.labels);
        check(BASE || r.samePure && r.rand === 0, '1. окно диагноза ничего не пишет и случайных чисел не тратит', r);
        check(r.organize && /возраст и помощь/.test(r.after2) && r.status !== 'offered', '1. «Организовать уход» → «… · возраст и помощь», уведомление прочитано', r);
        check(r.month >= 5, '1. месяц: потребность держится (' + r.month + ' ч/нед.)', r);
        check(r.fee === undefined || r.care === 'servicePlayer:' + r.month && Math.abs(r.fee - r.paid) < 0.01, '1. «всегда оплачивать»: строка (' + r.fee + ') = договорённость месяца (' + r.paid + ', ' + r.care + ')', r);
        check(!r.bad?.length, '1. без NaN', r.bad);
      }
      check(errors.length === 0, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 2. «Помогать самому» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, async () => {
        const out = {};
        __adult({ age: 45 });
        let M = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 70, 72, 'f');
        M.age = 80; M.alive = true; M.country = s.country; M.city18 = residenceCity(); if (M.bio27) M.bio27.health = 60;
        if (M.inner) { M.inner.trust = 70; M.inner.strain = 5; }
        const a = updateAging58(M); out.need = a.need;
        const btn = fn => { const b = document.createElement('button'); b.onclick = fn; document.body.append(b); b.click(); b.remove(); };
        const toastText = () => document.querySelector('.toast')?.textContent || '';
        s.cash = 0; document.querySelector('.toast')?.remove();
        btn(() => { out.payOk = setElderCare58(M.id, 'servicePlayer'); });
        await new Promise(res => setTimeout(res, 30));
        out.payToast = toastText();
        s.cash = c().cost * 3; const city = M.city18; M.city18 = cities[s.country].find(x => x !== residenceCity()); document.querySelector('.toast')?.remove();
        btn(() => { out.farOk = setElderCare58(M.id, 'self'); });
        await new Promise(res => setTimeout(res, 30));
        out.farToast = toastText(); M.city18 = city;
        __close();
        out.free = week276().free;
        document.querySelector('.toast')?.remove();
        btn(() => { out.selfOk = setElderCare58(M.id, 'self'); });
        out.care = M.aging58.care ? M.aging58.care.mode + ':' + M.aging58.care.status : '';
        return out;
      });
      const r2 = r.error ? null : await new Promise(res => setTimeout(res, 50)).then(() => ev(pg, () => ({ modal: __modal().slice(0, 300), toast: document.querySelector('.toast')?.textContent || '' })));
      if (r.error) check(false, '2. сценарий', r.error);
      else {
        check(r.need > 0, '2. помощь в быту нужна: ' + r.need + ' ч/нед.', r);
        check(!r.payOk && /не хватает/i.test(r.payToast), '2. «Нанять помощника» без денег — причина всплывает', r);
        check(!r.farOk && /другом городе|разных городах/.test(r.farToast), '2. «Помогать самому» из другого города — причина всплывает', r);
        check(r.selfOk === true && r.care === 'self:active' || r.free < r.need && /Неделя не сходится/.test(r2?.modal || ''), '2. часы помещаются — договорённость ставится; нет — окно «Неделя не сходится» (свободно ' + Math.round(r.free) + ' ч)', { r, r2 });
      }
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. Переезд: что изменится, партнёр, дети ----------
    for (const mode of ['go', 'stay']) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: mode === 'go' ? 27578 : 27579 });
      const r = await ev(pg, (mode) => {
        const out = {};
        __adult({ age: 34 });
        s.cash = c().cost * 12;
        const P = __person('Партнер', mode === 'go' ? 90 : 45, 34, 'm');
        P.cohabit = true; P.country = s.country; P.city18 = residenceCity(); P.married = mode === 'go';
        if (P.inner) { P.inner.trust = mode === 'go' ? 90 : 40; P.inner.strain = mode === 'go' ? 0 : 40; P.inner.affection = mode === 'go' ? 90 : 45; }
        P.bio27 = P.bio27 || { parents: [], children: [], history: [], education: [] }; P.bio27.job = { title: 'Инженер' };
        const k = __kid(9, 'f', P);
        k.school = { type: 'public', grades: 70, badTerms: 0, country: s.country, independence: 0 };
        const type = Object.keys(clubsCatalog19).find(t => clubsCatalog19[t].fee > 0) || Object.keys(clubsCatalog19)[0];
        childState55(k).clubs.push({ id: 'cl78', type, status: 'active', country: s.country, city: residenceCity(), joined: s.clock.ticks - 3, sessions: 4 });
        const from = residenceCity(), to = cities[s.country].find(x => x !== from);
        const x = path16();
        x.jobApplications.push({ id: 'ja78', status: 'accepted', vacancy: { id: 'v78', country: s.country, city: to, title: 'Новая работа', salary: s.job.salary, format: 'office', professionId: s.job.professionId } });
        __close(); render(); ownChildren55(); moveConfirm68('work', 'ja78', 'room'); __close(); // ленивые заготовки прежнего кода (familyState27, romance18)
        const snap0 = SNAP(), stop = __rand();
        moveConfirm68('work', 'ja78', 'room');
        out.text = __modal(); out.labels = __labels();
        const snap1 = SNAP(); out.pure = snap1 === snap0; out.rand = stop(); out.diff = out.pure ? [] : __diff(snap0, snap1);
        __close();
        out.queued = queueMove68('work', 'ja78', 'room', null, []);
        __close();
        const t = s.clock.tasks.find(t => t.kind === 'pathMove');
        out.plan = t?.mate27578 || null;
        const L0 = s.log[0];
        out.moved = t ? finishMove16(t) : false;
        const logs = s.log.slice(0, Math.max(0, s.log.indexOf(L0)));
        out.logs = logs.map(e => e.title + ' — ' + e.text);
        out.city = residenceCity(); out.to = to;
        out.P = { city: P.city18, cohabit: !!P.cohabit, role: P.role, job: !!P.bio27?.job, at: P.job27578?.at ?? null, now: s.clock.ticks };
        out.kid = { city: k.city18, grades: k.school.grades };
        out.bad = __bad();
        return out;
      }, mode);
      if (r.error) { check(false, '3' + mode + '. сценарий', r.error); await ctx.close(); continue; }
      if (mode === 'go') {
        check(/Что изменится/i.test(r.text) /* 454: подпись строки карточки 273 в «Масле» прописными */ && /нов(ая|ую) школ/.test(r.text) && /[Зз]алог/.test(r.text), '3. окно переезда: «Что изменится» — школа детей, жильё и залог', r.text.slice(0, 1500));
        check(/секции детей встанут/i.test(r.text), '3. окно переезда: секции детей встанут', r.text.slice(0, 1500));
        check(r.labels.some(l => /^Вместе · /.test(l)) && r.labels.some(l => /^Без партнёра · /.test(l)), '3. ряд «Партнёр»: «Вместе» и «Без партнёра»', r.labels);
        check(BASE || r.pure && r.rand === 0, '3. окно переезда ничего не пишет и случайных чисел не тратит', { rand: r.rand, diff: r.diff });
        check(r.queued && r.moved && r.city === r.to, '3. переезд состоялся', r);
        check(r.plan && r.plan.plan === 'go', '3. выбор партнёра — в задаче переезда', r.plan);
        check(r.P.city === r.to && r.P.cohabit && r.logs.some(l => /^Переезд вдвоём · /.test(l)) && (r.P.job ? r.logs.some(l => /сохраняет/.test(l)) : r.P.at > r.P.now && r.P.at <= r.P.now + 3 && r.logs.some(l => /найдёт примерно через/.test(l))), '3. партнёр едет с вами: живёте вместе, работу сохранил или найдёт по профессии через 1–3 мес., прежняя работа осталась там, запись', { P: r.P, logs: r.logs });
        check(r.kid.city === r.to, '3. ребёнок переехал с вами (familyWithMove270)', r.kid);
        check(r.kid.grades < 70 && r.logs.some(l => /новой школ|скучает|освоил|привыкает|обижен/.test(l)), '3. новая школа: оценки ниже, реакция — в записи', { kid: r.kid, logs: r.logs });
      } else {
        check(r.queued && r.moved && r.city === r.to, '3. (без партнёра) переезд состоялся', r);
        const farewell = r.logs.find(l => /^Живёте раздельно|^Расставание перед переездом/.test(l)) || '';
        check(r.P.city !== r.to && /Прощание|отношения закончились/.test(farewell), '3. партнёр не поехал: прощание или расставание — в записи', { P: r.P, logs: r.logs });
      }
      check(!r.bad?.length, '3' + mode + '. без NaN', r.bad);
      check(errors.length === 0, '3' + mode + '. без ошибок страницы', errors);
      await ctx.close();
    }


    // ---------- 5. Помощь больше не нужна: договорённость снимается, прогноз = факт ----------
    for (const mode of ['servicePlayer', 'self']) {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, (mode) => {
        const out = {};
        __adult({ age: 34 }); s.cash = c().cost * 20;
        let M = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 70, 60, 'f');
        M.alive = true; M.country = s.country; M.city18 = residenceCity(); M.age = 60; if (M.inner) M.inner.trust = 80; if (M.bio27) M.bio27.health = 90;
        M.parentHealth143 = { kind: 'injury', name: 'Серьёзное падение', status: 'active', due: s.clock.ticks + 2 };
        __close();
        out.ok = forceRun276(() => setElderCare58(M.id, mode)); __close();
        const charges = [], pe = payExpense23;
        payExpense23 = function (amt, purpose, key, ...rest) { const ok = pe.call(this, amt, purpose, key, ...rest); if (/пожилому/.test(purpose)) charges.push({ t: s.clock.ticks, amt, ok }); return ok; };
        out.rows = [];
        for (let i = 0; i < 4; i++) {
          const L = at27514(1, lines27514), line = L.out.find(l => l.id === 'elder')?.v || 0;
          __month();
          const paid = charges.filter(c => c.t === s.clock.ticks && c.ok).reduce((n, c) => n + c.amt, 0);
          out.rows.push({ line: Math.round(line), paid: Math.round(paid), need: M.aging58.need, care: M.aging58.care ? M.aging58.care.mode : null, selfH: elderSelfHours58() });
        }
        out.logs = s.log.slice(0, 12).map(e => e.title);
        return out;
      }, mode);
      if (r.error) check(false, '5' + mode + '. сценарий', r.error);
      else {
        const last = r.rows.at(-1);
        check(r.ok && last.need === 0 && last.care === null && last.selfH === 0 && r.rows.slice(2).every(x => x.paid === 0), '5. ' + mode + ': травма прошла — договорённость снята, часов и списаний нет', r.rows);
        check(r.rows.every(x => x.line === x.paid), '5. ' + mode + ': строка «Уход за родными» = списание месяца (и в месяц конца травмы)', r.rows);
        check(r.logs.some(l => /^Помощь больше не нужна · /.test(l)), '5. ' + mode + ': запись «Помощь больше не нужна»', r.logs);
      }
      check(errors.length === 0, '5' + mode + '. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. «Вернуться к родителям» и старая задача переезда — партнёра не решаем за игрока ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 }); s.cash = c().cost * 20;
        const here = residenceCity(), other = cities[s.country].find(x => x !== here);
        let M = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 80, 62, 'f');
        M.alive = true; M.country = s.country; M.city18 = other; if (M.inner) M.inner.trust = 85; M.age = 62;
        const P = __person('Партнер', 20, 34, 'm');
        P.cohabit = true; P.country = s.country; P.city18 = here; P.married = false; if (P.inner) { P.inner.trust = 30; P.inner.strain = 70; }
        s.housing.occupant = P.id; __close();
        out.k = ans27578(P, { country: s.country, city: other }).k;
        returnParentsMenu();
        const L0 = s.log[0];
        __click(new RegExp('^' + M.name)); __close();
        out.logs = s.log.slice(0, Math.max(0, s.log.indexOf(L0))).map(e => e.title + ' — ' + e.text);
        out.P = { role: P.role, city: P.city18 };
        return out;
      });
      if (r.error) check(false, '6. сценарий', r.error);
      else check(r.P.role === 'Партнер' && r.logs.some(l => /^Живёте раздельно — Прощание/.test(l)) && !r.logs.some(l => /^(Переезд вдвоём|Расставание перед переездом)/.test(l)), '6. «Вернуться к родителям»: партнёр не едет и не расстаётся (ответ «' + r.k + '») — только прощание', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4. Родитель-пенсионер переехал к вам ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 45 });
        const M = __person('Мать', 70, 72, 'f');
        M.country = 'fr'; M.city18 = cities.fr[0];
        const a = agingPerson58(M); a.retired = true; a.pensionRatio = .4; M.occupation = 'Пенсия';
        const t = { id: 'im78', kind: 'inviteMove', label: 'Переезд', personId: M.id, country: s.country, city: residenceCity(), state: 'active', progress: 3, duration: 3, hours: 0 };
        s.clock.tasks.push(t);
        finishTask(t);
        out.occ = M.occupation; out.country = M.country;
        const F = __person('Отец', 70, 74, 'm'); agingPerson58(F).retired = true; F.occupation = 'Поиск работы после переезда';
        __month();
        out.old = F.occupation;
        return out;
      });
      if (r.error) check(false, '4. сценарий', r.error);
      else {
        check(r.country === 'es' && r.occ === 'Пенсия', '4. пенсионерка переехала к вам — «Пенсия», а не «Поиск работы после переезда»', r);
        check(r.old === 'Пенсия', '4. старое сохранение: занятие пенсионера поправил месяц', r);
      }
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }
  } catch (e) {
    check(false, 'исключение', String(e && e.stack || e));
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
