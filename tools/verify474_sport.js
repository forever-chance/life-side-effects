// Проверки сборки 474 «Спорт и школы по районам» (sport474-data.js, sport474.js, sport474-win.js).
//   node tools/verify474_sport.js            — с индексом цен 294
//   INF=off node tools/verify474_sport.js    — без индекса
//   BASE=1 — index.html без файлов 474: проверки нового поведения падают.   ONLY=0,2 — разделы.
//  0. Подключение, кэш и build414, director, text_audit, order_check, словарь 290, без Math.random и верхних let/var.
//  1. Под webdriver без window.__sport474On — s побайтово как без файлов 474 (герой с рождения и взрослый с ребёнком).
//  2. Герой-ребёнок: приглашение в спортшколу окном, «родители согласятся — N%» = исход; часы недели; взнос платят
//     родители — тот же список секций, что видит прогноз их денег (clubList411), и запись в журнале family17.
//  3. Ребёнок героя: «Отдать в спортшколу · N/мес.»; взнос — строка «Секции детей», monthlyBudget, прогноз = факт.
//  4. Просмотр в 17 («возьмут — N%» = исход), в 18 — предложение «Профессиональный спортсмен», выход на работу;
//     вакансий этой профессии нет; травма 315 — группа «спорт»; «Известность» 443 — вклад спорта.
//  5. Школы по районам: 1–3 школы с рейтингом, школа по району дома, переезд — новая школа и запись, старое
//     сохранение — школа как была; рейтинг — оценки за четверть и поступление; фильтр объявлений и строка карточки.
//  6. Отрисовка не пишет в s; продолжение 274 снимает s.sport474.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="sport474(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

// DOCS=1 — собрать копию текстов для владелицы (docs/plans/sport/texts-474.md) из sport474-data.js и выйти.
if (process.env.DOCS === '1') {
  const vm = require('vm'), sb = {}; vm.createContext(sb); vm.runInContext(D('sport474-data.js') + ';this.T474=T474;', sb);
  const out = ['# Тексты 474 «Спорт и школы по районам»', '', 'Источник — sport474-data.js (T474); копия собирается `DOCS=1 node tools/verify474_sport.js`. Разметка: [м|ж] — герой, <м|ж> — ребёнок, {N} — имя, {M} — сумма, {L} — уровень соревнований, {P} — место, {S} — школа, {W}/{Q} — оценка школы, {D} — срок.', ''];
  const flat = v => Array.isArray(v) ? v.map(flat).join(' · ') : String(v).replace(/\n/g, ' / ');
  const walk = (o, pre) => { for (const [k, v] of Object.entries(o)) { const key = pre ? pre + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v)) walk(v, key); else out.push('- **' + key + '**: ' + flat(v)); } };
  walk(sb.T474, '');
  fs.writeFileSync(path.join(ROOT, 'docs/plans/sport/texts-474.md'), out.join('\n') + '\n');
  console.log('docs/plans/sport/texts-474.md'); process.exit(0);
}

async function page(browser, { country = 'ru', seed = 474, gender = 'm', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__sport474On = 1; window.__money411On = 1; window.__fame443On = 1; } }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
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
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    try { thought277.auto.base = 0; } catch (e) {}
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x).slice(0, 120) + ' ≠ ' + JSON.stringify(y).slice(0, 120)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, ''); return out; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()) || re.test(b.textContent));
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()) + ' | ' + b.textContent.trim());
    window.__grow = (to = 42) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.mood = 60; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__adult = (o = {}) => {
      __grow(o.age || 40);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * (o.cashK ?? 3); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
    };
    window.__kid = (age = 9, gender = 'm') => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] };
      k.bond = 70; s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.age = age; k.alive = true;
      if (k.inner) { k.inner.trust = 60; k.inner.strain = 5; k.inner.affection = 60; }
      k.school = { type: 'public', grades: 65, badTerms: 0, country: s.country, independence: 0 };
      try { familyState27(); } catch (e) {} k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; k.bio27.education ??= [];
      const a = childState55(k); a.clubs = a.clubs || [];
      a.clubs.push({ id: 'club-t474-' + k.id, type: 'athletics67', status: 'active', sessions: 30, joined: s.clock.ticks - 20, country: s.country, city: residenceCity(), lastPaid: -1 });
      return k;
    };
    window.__win = kind => { s.pending = s.pending.filter(q => q.type === 'sport474' && (!kind || q.k === kind)); return s.pending[0] || null; };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('sport474-data.js'), j = order.indexOf('sport474.js'), w = order.indexOf('sport474-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > 0 && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g && ['prof441.js', 'money411.js', 'fame443.js', 'fame444.js', 'districts288.js', 'student320.js', 'chance436.js', 'injury315.js'].every(f => order.indexOf(f) >= 0 && order.indexOf(f) < d), '0. sport474 — после 288, 315, 320, 411, 436, 441, 443/444, перед fixes27590*.js; окно — до gate277b.js', [d, j, w, g, f90]);
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['sport474.js', 'sport474-data.js', 'sport474-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: три файла, по порядку, одна строка');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 323, '0. кэш life-offline-317.323 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 474 && +b414[3] === cache, '0. build414 — сборка 474 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'sport474'\}\]/.test(dd) && /pendingClass277\.sport474='answer'/.test(dd) && /freqTable277\.sport474/.test(dd) && /thought277\.own\.sport474/.test(dd), '0. director277-data.js: записи, окно, частота, мысли 474');
    check(BASE || /LIVE_DATA = \{[^}]*'sport474-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'sport474-data\.js'/.test(D('tools/text_audit.py')), '0. sport474-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /sport474:\s*474/.test(D('tools/order_check.js')), '0. order_check: LATE.sport474');
    check(BASE || /sport474-data\.js/.test(D('tools/prof290_build.py')) && /'athlete':\{|"athlete":\{|athlete:\{/.test(D('prof290-data.js')) && /"id": "athlete"/.test(D('docs/prof290/professions.json')), '0. словарь 290: профессия «Профессиональный спортсмен», сборщик читает sport474-data.js');
    check(BASE || /athlete:'pe'/.test(D('skills318-data.js')) && /athlete:\{k:'sport'/.test(D('injury315-data.js')) && /'athlete'/.test(D('fixes27590-q.js')), '0. навык 318, группа 315 и шим отката');
    const src = BASE ? '' : ['sport474.js', 'sport474-win.js', 'sport474-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/Math\.random=(keep|function)/g, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || /474/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-474.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/sport/texts-474.md')) && /'474'/.test(D('ui453-data.js')), '0. CLAUDE.md, CHANGES-474.txt, тексты, «Что нового»');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 474' : 'код: файлы 474') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const runA = () => { __adult(); const k = __kid(9, 'm'); k.school.grades = 70; for (let i = 0; i < 18; i++) __month(); const x = path16(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, runA), b = await ev(B.pg, runA);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__sport474On — s побайтово как без файлов 474 (взрослый с ребёнком, 18 мес.)', dif);
      const C = await page(browser, { on: false, age: '0', seed: 4741 }), E = await page(browser, { on: false, base: true, age: '0', seed: 4741 });
      const runC = () => { for (let i = 0; i < 30; i++) __month(); return SNAP(); };
      const c1 = await ev(C.pg, runC), c2 = await ev(E.pg, runC);
      check(typeof c1 === 'string' && c1 === c2, '1. без window.__sport474On — s побайтово (герой с рождения, 30 мес.)', typeof c1 === 'string' && typeof c2 === 'string' ? await ev(C.pg, ([x, y]) => __diff(x, y), [c1, c2]) : [c1, c2]);
      check(A.errors.length === 0 && B.errors.length === 0 && C.errors.length === 0 && E.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors, ...C.errors, ...E.errors]);
      for (const o of [A, B, C, E]) await o.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { age: '0', seed: 4742 });
      const r = await ev(pg, () => {
        if (typeof openWin474 !== 'function') return { none: 1 };
        for (let i = 0; i < 110 && s.age < 9; i++) __month();
        if (s.age < 9 || !s.school) return { grow: s.age, school: !!s.school };
        const st = clubState19(); st.memberships.push({ id: 'club-h474', type: 'sport', country: s.country, city: residenceCity(), language: country16[s.country][0], status: 'active', joined: s.clock.ticks - 30, progress: 0, sessions: 30, totalPaid: 0, lastPaid: s.clock.ticks + 1, lastProcessed: -1, lastRoster: s.clock.ticks, roster: [] });
        cfg474.inv.tal = 0; cfg474.inv.p = 1; s.sport474.last = -99;
        __month(true);
        const q = __win('inv'); if (!q) return { noWin: 1, z: s.sport474, par: homeParents298().length, age: s.age, club: !!heroClub474(), ses: heroSessions474(), mem: clubState19().memberships.map(m => [m.type, m.status, m.blocked]), err: window.__err474, pend: s.pending.map(q => q.type) };
        resolvePending();
        const labels = __labels(), b = __btn(/^Попроситься в спортшколу/);
        const p = consent474(), exp = chance436('474|inv|' + q.t, p).ok;
        b.click();
        const me = s.sport474.me;
        const out = { labels, p, exp, st: me && me.st, hasPct: /родители согласятся — \d+%/.test(labels.join(' ')) };
        // взнос: при школе — список секций для прогноза денег родителей и списание в журнале
        if (!me || me.st !== 'school') { s.sport474.me = null; s.sport474.me = { st: 'school', t0: s.clock.ticks - 1, until: s.clock.ticks + 60, rank: 20, comp: s.clock.ticks, sp: 'athletics67' }; }
        const t = s.clock.ticks + 1;
        const L = clubList411(t).filter(x => x.id === 'sport474');
        const sch = schedule23().sport474;
        __month();
        const led = ensureFamily17().ledger.some(e => e.key === 'expense23:sport474:' + t);
        const paid = s.sport474.me.paid;
        return { ...out, list: L.length && Math.round(L[0].v), fee: Math.round(cfg474.fee * c().cost), sch, led, paid, t, st2: s.sport474.me.st };
      });
      check(r && !r.none && r.hasPct && (r.exp ? r.st === 'school' : r.st === 'no'), '2. окно «Спортшкола зовёт»: «родители согласятся — N%», число = исход', r);
      check(r && r.sch === 10, '2. десять часов в неделю в неделе 276', r);
      check(r && r.list === r.fee && r.fee > 0, '2. взнос — в списке секций, который видит прогноз денег родителей (clubList411)', r);
      check(r && (r.led && r.paid === r.t || r.st2 === 'hold'), '2. взнос платят родители (журнал family17) или спортшкола встаёт на паузу', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4743 });
      const r = await ev(pg, () => {
        if (typeof openWin474 !== 'function') return { none: 1 };
        __adult({ cashK: 6 }); const k = __kid(10, 'f');
        __month();
        cfg474.inv.tal = 0; cfg474.inv.p = 1; s.sport474.last = -99;
        __month(true);
        const q = __win('invk'); if (!q) return { noWin: 1, z: s.sport474 };
        resolvePending();
        const labels = __labels(); __btn(/^Отдать в спортшколу/).click();
        const z = s.sport474.k[k.id];
        const kc0 = kidClubs27514();
        const L = at27514(1, lines27514), row = (L.out || []).find(x => x.id === 'kidclubs');
        const mb = monthlyBudget();
        const F = forecast27514(6);
        const rand = Math.random; Math.random = __calm(rand); const fact = [];
        try { for (let i = 0; i < 6; i++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { labels, st: z && z.st, row: row && Math.round(row.v), fee: Math.round(cfg474.fee * c().cost), F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), paid: z.paid, kc0: Math.round(kc0) };
      });
      check(r && !r.none && r.st === 'school' && r.labels.some(l => /^Отдать в спортшколу · /.test(l)), '3. «Отдать в спортшколу · N/мес.» — ребёнок в спортшколе', r);
      check(r && r.row >= r.fee && r.fee > 0, '3. взнос — в строке «Секции детей» ближайшего месяца', r);
      check(r && r.F && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= 1), '3. прогноз = факт на полгода', r);
      check(errors.length === 0, '3. без ошибок', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4744 });
      const r = await ev(pg, () => {
        if (typeof openWin474 !== 'function') return { none: 1 };
        __grow(17); s.job = null; s.pending = []; s.clock.running = false;
        s.school = s.school || { type: 'public', grades: 70, badTerms: 0, country: s.country, independence: 0 };
        __month();
        s.sport474.fresh = 1;
        s.sport474.me = { st: 'school', t0: s.clock.ticks - 30, until: s.clock.ticks + 12, rank: 80, comp: s.clock.ticks, sp: 'volley67' };
        cfg474.trial.lo = cfg474.trial.hi = 1;
        __month(true);
        const q = __win('trial'); if (!q) return { noWin: 1, z: s.sport474 };
        resolvePending();
        const labels = __labels(); __btn(/^Пойти на просмотр/).click();
        const tr = s.sport474.me.tr;
        __grow(18); __month(true);
        const app = path16().jobApplications.find(a => a.sport474);
        if (!app) return { noApp: 1, tr, me: s.sport474.me };
        acceptJob16(app.id); if ($('#modal').open) closeModal();
        const st1 = app.status;
        try { startJob16(app.id); } catch (e) {}
        if ($('#modal').open) { const b = __btn(/^Взять|Продолжить|Всё равно/); if (b) b.click(); if ($('#modal').open) closeModal(); }
        const job = s.job && s.job.professionId;
        const fame = fame443();
        makeVacancies16(); const x = path16();
        const vac = (x.vacancies || []).filter(v => v.profession === 'athlete').length;
        // С6: доля ставки контракта — 1 (полная неделя профессионала), «попросить 40 ч» не даёт +33%
        const frac = s.job && s.job.fraction28, fullH = s.job && s.job.fullHours28;
        // С3: набор работодателей 271 у спортсмена — тот же, что у другого героя (город не из кэша)
        const cc = 'de', key = cities.de[cities.de.length - 1], pick = R => JSON.stringify(R);
        org271.rosters.delete(cc + '|' + key);
        const r1 = pick(orgRoster271(cc, key));
        org271.rosters.delete(cc + '|' + key);
        const job0 = s.job; s.job = null; const r2 = pick(orgRoster271(cc, key)); s.job = job0;
        __month(); const st474 = s.sport474.me.st;
        return { labels, tr, app: { st: st1, sal: app.vacancy.salary, lg: app.vacancy.sport474 }, job, fame: fame.parts.sport, vac, kind: typeof kindOf315 === 'function' ? kindOf315('athlete') : null, title: profession16('athlete') && profession16('athlete').title, frac, fullH, roster: r1 === r2, rkey: key, st474 };
      });
      check(r && !r.none && r.tr && r.tr.ok === true && r.labels.some(l => /возьмут — \d+%/.test(l)), '4. просмотр: «возьмут — N%» = исход', r);
      check(r && r.app && r.app.sal > 0 && r.app.lg != null, '4. в 18 — предложение контракта с зарплатой по лиге', r);
      check(r && r.job === 'athlete' && r.title === 'Профессиональный спортсмен', '4. выход на работу «Профессиональный спортсмен»', r);
      check(r && r.vac === 0, '4. вакансий профессии в выдаче нет', r);
      check(r && r.kind === 'sport', '4. травма и конец карьеры — 315, группа «спорт»', r);
      check(r && r.fame > 0, '4. «Известность» 443 — вклад спорта', r);
      check(r && r.frac === 1 && r.fullH === 30, '4. С6: контракт — полная ставка (fullHours28 = часам профессионала)', r);
      check(r && r.roster === true, '4. С3: набор работодателей 271 у спортсмена тот же, что без него', r);
      check(r && r.st474 === 'job', '4. М7: после подписания — «играет за клуб», а не «ждёт контракта»', r);
      check(errors.length === 0, '4. без ошибок', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4745 });
      const r = await ev(pg, () => {
        if (typeof schools474 !== 'function') return { none: 1 };
        __adult({ cashK: 6 }); const k = __kid(10, 'm');
        s.sport474 = { v: 474, fresh: 1 };
        const city = residenceCity(), areas = cityAreas288(city);
        const lists = areas.map(a => schools474(a.id));
        const ok = lists.every(L => L.length >= 1 && L.length <= 3 && L.every(x => x.r >= 1 && x.r <= 5 && x.n));
        __month();
        const d0 = k.school.d474 && { ...k.school.d474 };
        // переезд в другой район
        const other = areas.find(a => a.id !== s.housing.area && bestPub474(a.id) > 0);
        s.housing.area = other.id; __month(true);
        const d1 = k.school.d474 && { ...k.school.d474 };
        const rec = s.log.slice(0, 6).some(e => /^Новая школа · /.test(e.title));
        // старое сохранение: школа как была
        const k2 = __kid(11, 'f'); delete s.sport474; __month();
        const old = k2.school.d474 && k2.school.d474.old;
        // рейтинг в оценках
        k.school.d474.r = 5; k.school.grades = 60; const rr = Math.random; Math.random = () => .5; let g;
        try { gradeTerm(k.school, k.id, 'school'); g = k.school.grades; } finally { Math.random = rr; }
        k.school.d474.r = 1; k.school.grades = 60; Math.random = () => .5; let g1;
        try { gradeTerm(k.school, k.id, 'school'); g1 = k.school.grades; } finally { Math.random = rr; }
        const good = areas.filter(a => areaIn288(a.id, 'school474')).every(a => bestPub474(a.id) >= cfg474.school.good);
        const opts = areaOptions288(city).some(o => o[0] === 'school474');
        return { ok, n: lists.map(L => L.length), d0, d1, rec, old, g, g1, good, opts };
      });
      check(r && !r.none && r.ok, '5. у районов 1–3 школы с рейтингом 1–5', r);
      check(r && r.d0 && Number.isFinite(r.d0.r) && r.d1 && r.d1.a !== r.d0.a && r.rec, '5. школа по району дома, переезд — новая школа и запись', r);
      check(r && r.old === 1, '5. старое сохранение — школа как была', r);
      check(r && r.g > r.g1, '5. рейтинг школы сдвигает оценки за четверть', r);
      check(r && r.good && r.opts, '5. «Где хорошая школа» в фильтре района объявлений', r);
      const r2 = await ev(pg, () => {
        s.school = { type: 'public', grades: 60, country: s.country, d474: { a: 'x', i: 0, n: 'Школа', r: 5 } }; s.age = 17;
        const p = programs16.find(p => p.level === 'bachelor'); const a = admGrade320(p);
        s.school.d474.r = 3; const b = admGrade320(p);
        return { a: a && a.g, b: b && b.g };
      });
      check(r2 && r2.a > (r2.b ?? 60), '5. рейтинг школы — прибавка при поступлении', r2);
      check(errors.length === 0, '5. без ошибок', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4746 });
      const r = await ev(pg, () => {
        if (typeof sportMenu474 !== 'function') return { none: 1 };
        __adult(); const k = __kid(10, 'f'); __month();
        s.sport474.k = { [k.id]: { st: 'school', t0: s.clock.ticks - 2, until: s.clock.ticks + 80, rank: 30, comp: s.clock.ticks, sp: 'athletics67' } };
        const a = SNAP(); render(); try { lines27514(); monthlyBudget(); forecast27514(3); sportMenu474(); closeModal(); fame443(); schoolMenu(k.id); closeModal(); } catch (e) { return { err: String(e) }; } const b = SNAP();
        const F = JSON.parse(JSON.stringify(s)); try { transformLife274(F, s, k, 'player'); } catch (e) { delete F.__never; }
        return { same: a === b, diff: a === b ? [] : __diff(a, b), gone: !('sport474' in F) };
      });
      check(r && !r.none && r.same, '6. отрисовка, прогноз и окна не пишут в s', r);
      check(r && r.gone, '6. продолжение 274 снимает s.sport474', r);
      check(errors.length === 0, '6. без ошибок', errors);
      await ctx.close();
    }
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4747 });
      const r = await ev(pg, () => {
        if (typeof grow474 !== 'function') return { none: 1 };
        __adult({ cashK: 6 }); const k = __kid(10, 'm'); s.sport474 = { v: 474, fresh: 1 }; __month();
        const rr = Math.random; Math.random = () => .5;
        const run = (r, sport, g0, n) => { k.school.type = 'public'; k.school.d474 = { a: 'x', i: 0, n: 'Школа', r }; k.school.grades = g0;
          s.sport474.k = sport ? { [k.id]: { st: 'school', t0: 0, until: 1e6, rank: 30, comp: 0 } } : {};
          for (let i = 0; i < n; i++) gradeTerm(k.school, k.id, 'school'); return Math.round(k.school.grades * 10) / 10; };
        let o;
        try {
          o = { r5: run(5, false, 60, 200), r2: run(2, false, 90, 200), sp: run(2, true, 46, 200), sp5: run(5, true, 60, 200) };
          // М3: частная школа — рейтинг прежней государственной не действует
          k.school.type = 'private'; k.school.d474 = { a: 'x', i: 0, n: 'Школа', r: 5 }; k.school.grades = 60; s.sport474.k = {};
          const pg0 = k.school.grades; gradeTerm(k.school, k.id, 'school'); o.priv = Math.round((k.school.grades - pg0 - (schools.private.bonus || 0)) * 10) / 10;
          k.school.type = 'public';
        } finally { Math.random = rr; }
        // С2: рост уровня убывает к потолку
        const a = { rank: 20 }, b = { rank: 95 }; grow474(a, .9, 40); grow474(b, .9, 40);
        o.dLow = Math.round((a.rank - 20) * 100) / 100; o.dHigh = Math.round((b.rank - 95) * 100) / 100;
        // С5: ребёнок 18+ — взнос не идёт, состояние закрывается
        const k2 = __kid(17, 'f'); s.sport474.k[k2.id] = { st: 'school', t0: s.clock.ticks - 30, until: s.clock.ticks + 20, rank: 40, comp: s.clock.ticks, tr: { ok: false } };
        k2.age = 18; o.due18 = kidDue474(k2.id, s.clock.ticks + 1); __month(); o.st18 = s.sport474.k[k2.id].st;
        // С4: «тень» 444 действует и с вкладом спорта
        s.job = { professionId: 'athlete', title: 'x' }; s.sport474.me = { st: 'job', lg: 2, job: 1 };
        window.__fame444On = 1; const F1 = fame443();
        const keep = shadeK444; shadeK444 = () => .5; let F2; try { F2 = fame443(); } finally { shadeK444 = keep; }
        s.job = null;
        o.f1 = F1.score; o.f2 = F2.score; o.sport = F2.parts.sport; o.shade = !!F2.shade;
        return o;
      });
      check(r && !r.none && r.r5 >= 70 && r.r5 <= 76 && r.r2 >= 55 && r.r2 <= 61, '7. С1: оценки подтягиваются к уровню школы, а не уходят к 0/100 (рейтинг 5 — около 73, 2 — около 58)', r);
      check(r && r.sp >= 45 && r.sp5 < r.r5 && r.r5 - r.sp5 < 5, '7. С1: спортшкола — немного ниже и не ниже 45 из-за неё', r);
      check(r && Math.abs(r.priv) < .01, '7. М3: в частной школе рейтинг района не действует', r);
      check(r && r.dLow > r.dHigh * 4 && r.dHigh < .2, '7. С2: рост уровня спортшколы убывает к потолку', r);
      check(r && r.due18 === false && r.st18 === 'done', '7. С5: ребёнку 18+ взнос не идёт, спортшкола позади', r);
      check(r && r.shade && r.sport > 0 && Math.abs(r.f2 - r.f1 * .5) <= .3, '7. С4: «Уйти в тень» 444 режет и вклад спорта', r);
      check(errors.length === 0, '7. без ошибок', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
