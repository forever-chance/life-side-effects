// Проверки сборки 361 «Дни рождения детей и подарки» (birthday361-data.js, birthday361.js, birthday361-win.js).
//   node tools/verify361_bday.js            — с индексом цен 294
//   INF=off node tools/verify361_bday.js    — без индекса
//   BASE=1 — index.html без birthday361*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__bday361On (359 — __wed359On).
//  0. Подключение, офлайн-список, кэш, text_audit, таблица стран, без Math.random и lookbehind, документы.
//  1. Флаг выключен: s побайтово как без файлов (ребёнок, день рождения, год; герой-ребёнок у родителей).
//  2. День рождения ребёнка: пункт, карточка не пишет и случайных чисел не тратит, цена = списание, часы — делом,
//     праздник — запись и реакция; отмена дела — деньги назад.
//  3. Забыли — обида и запись, на следующий год без записи (пауза), младенцу не обидно.
//  4. Ребёнок у второго родителя (275.81): позвонить, подарок издалека.
//  5. Ваш день рождения в детстве: окно «Скоро день рождения» — число на кнопке = исход, платят родители, запись.
//  6. Подарки на ваш день рождения (359): деньги — из кошелька дарителя, ровно столько, сколько пришло вам.
//  7. Подарки на свадьбу 359.  8. Дни рождения близких: подарок, забыли.  9. Старое сохранение — снимок.
//  10. Прогноз = факт (праздник оплачен сразу, пропуск денег не двигает).  NaN и ошибки — нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="birthday361(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 361, age = '18', gender = 'f', inf = process.env.INF || '', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(on => { if (on) { window.__wed359On = true; window.__bday361On = true; } }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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
}const EXTRA = () => {
  window.__mon = () => {
    __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth();
    const pend = [...s.pending]; s.pending = []; if ($('#modal').open) closeModal();
    if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    return pend;
  };
  window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
  window.__mk = (g = 'm', bond = 80, age = 32) => { const P = __person('Партнер', bond, age, g); P.partnerSince = s.year - 3; P.lastVisit = s.year; P.lastBond = P.bond; P.inner.trust = 85; P.inner.strain = 3; P.inner.affection = 85; P.character43 = { ids: [] }; return P; };
  window.__rec = t => s.log.find(e => e.title === t) || null;
  window.__recRe = re => s.log.find(e => re.test(e.title)) || null;
  window.__w = () => decisionItems24().filter(i => i?.ref?.kind === 'w359').map(i => i.title);
  window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
  window.__clear = () => { for (const p of s.people) if (p.role === 'Партнер') { p.role = 'Бывший партнер'; p.married = false; } if (s.wed359) { s.wed359.eng = null; } __close(); };
};
const EXTRA361 = () => {
  window.__b = () => decisionItems24().filter(i => i?.ref?.kind === 'b361');
  window.__bdKid = (age, g = 'f') => { const k = __kid(age, g); k.bio27.born = s.clock.ticks - age * 12; return k; }; // день рождения — в этом месяце
  window.__snapOn = () => { if (!s.bday361) __month(); };
  window.__recAll = re => s.log.filter(e => re.test(e.title));
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без birthday361*.js' : 'код: birthday361*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const w = order.indexOf('birthday361-win.js'), g = order.indexOf('gate277b.js'), d = order.indexOf('birthday361-data.js'), j = order.indexOf('birthday361.js'), k = order.indexOf('forks306.js'), f = order.indexOf('fixes27590.js');
      check(BASE || w >= 0 && w < g && d >= 0 && j === d + 1 && d > order.indexOf('wedding359.js') && j < f && j < k && require('./order_check').tail(order, j, k), '0. birthday361-win.js до gate277b.js; birthday361-data.js и birthday361.js — после 359, перед fixes27590*.js и forks306.js', order.slice(Math.max(0, d - 2), j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['birthday361.js', 'birthday361-data.js', 'birthday361-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-317\.(12[5-9]|1[3-9]\d|[2-9]\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.125 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'birthday361-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'birthday361-data\.js'/.test(ta), '0. birthday361-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['birthday361.js', 'birthday361-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind и верхних let/var');
      check(BASE || /birthday361/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && fs.existsSync(path.join(ROOT, 'CHANGES-361.txt')) && /verify361_bday/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')) && fs.existsSync(path.join(ROOT, 'docs/plans/birthday/texts-361.md')), '0. CLAUDE.md, CHANGES-361.txt, release-suite.sh, тексты для владелицы');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /fn:'bday361a'/.test(dd) && /fn:'bday361s'/.test(dd) && /pendingClass277\.ask361=/.test(dd) && /personKey277=\/\^\((?:[^)]*\|)?Подарок\|Перевод на день рождения\|/.test(dd) /* 380: с 377 перед ними — свои заголовки */, '0. классы записей и окна — строками в director277-data.js');
      if (!BASE) {
        const c = {}; new Function('ctx', fs.readFileSync(path.join(ROOT, 'birthday361-data.js'), 'utf8') + ';ctx.W=bday361Country;ctx.D=bday361Def;ctx.T=T361;')(c);
        const L = require('./lib/countries'), CC = L.ALL.slice();
        check(CC.every(x => c.W[x] && c.W[x].m > 0 && c.W[x].m < 1 && c.W[x].w > 0 && c.W[x].w <= 1 && /^[ABC]$/.test(c.W[x].c)) && Object.keys(c.W).every(x => !L.KNOWN || L.KNOWN.includes(x)) && c.D && c.D.m > 0, '0. таблица страны — на все готовые страны и запасной вариант');
        const all = JSON.stringify(c.T);
        check(!/\{N\} (у|с|к|от|для|о|про|без) /.test(all) && !/(у|с|к|от|для|о|про|без) \{N\}/i.test(all), '0. имя не после предлога (не склоняется)');
      }
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async (index, kid) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, age: kid ? '0' : '18', country: 'ru' });
        await pg.evaluate(EXTRA361);
        const r = await ev(pg, kid => {
          if (kid) { __grow(7); s.birthMonth = (s.clock.month + 2) % 12; for (let k = 0; k < 14; k++) __month(); }
          else {
            __adult({ age: 34 }); const k = __bdKid(6, 'f'); const sib = __person('Сестра', 70, 36, 'f');
            for (let i = 0; i < 14; i++) __month();
          }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), st: !!s.bday361 };
        }, kid);
        await ctx.close();
        return { r, errors };
      };
      for (const kid of [false, true]) {
        const a = await run(INDEX0, kid), b = await run(NOFILES, kid);
        check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.st, '1. флаг выключен: s побайтово как без birthday361*.js — ' + (kid ? 'герой-ребёнок, 14 мес.' : 'ребёнок и сестра, 14 мес.'), a.r.error || b.r.error || (a.r.snap !== b.r.snap ? (() => { const x = JSON.parse(a.r.snap), y = JSON.parse(b.r.snap), out = []; const walk = (u, v, p) => { if (out.length > 8 || u === v) return; if (typeof u !== 'object' || typeof v !== 'object' || !u || !v) { out.push(p + ': ' + JSON.stringify(u)?.slice(0, 60) + ' → ' + JSON.stringify(v)?.slice(0, 60)); return; } for (const k of new Set([...Object.keys(u), ...Object.keys(v)])) walk(u[k], v[k], p + '.' + k); }; walk(x, y, 's'); return out; })() : ''));
        check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'f' });
    await pg.evaluate(EXTRA); await pg.evaluate(EXTRA361);
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 34 });
      if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
      s.birthMonth = (s.clock.month + 7) % 12; // свой день рождения — не в окне проверок
      __month(); out.snap0 = !!s.bday361;
      // 2. День рождения ребёнка.
      const k = __bdKid(6, 'f');
      const items = __b(); out.items = items.map(i => i.title + ' / ' + i.note);
      __close(); render(); __close();
      const A = SNAP(), rnd = __rand();
      if (items[0]) openDecision24('b361', items[0].ref.id);
      out.rand2 = rnd(); const B = SNAP(); out.write2 = __diff(A, B);
      out.labels2 = __labels(); out.modal2 = __modal();
      const lab = out.labels2.find(l => /^Праздник дома · /.test(l)) || '';
      const price = Number((lab.match(/· ([\d\s ]+)/) || [])[1]?.replace(/\D/g, '')) || 0;
      const cash0 = s.cash; out.click2 = __click(/^Праздник дома · /); __close();
      out.spent2 = { price, spent: cash0 - s.cash };
      const task = s.clock.tasks.find(t => t.kind === 'bday361'); out.task2 = task ? { h: task.hours, d: task.duration, label: task.label } : null;
      out.after2 = __b().length;
      const a0 = k.inner.affection; __month();
      out.party2 = { aff: [a0, k.inner.affection], rec: __recRe(/^День рождения · .* · 6 лет$/)?.text || null, task: s.clock.tasks.some(t => t.kind === 'bday361') };
      // Отмена дела — деньги назад, праздника нет.
      const k2 = __bdKid(9, 'm');
      const it2 = __b().find(i => i.ref.id.includes(k2.id));
      openDecision24('b361', it2.ref.id); const c1 = s.cash; __click(/^Тихо, в семье · /); __close();
      const t2 = s.clock.tasks.find(t => t.kind === 'bday361'); const paid = c1 - s.cash;
      if (t2) cancelTask(t2.id); __close();
      out.cancel2 = { paid, back: s.cash - (c1 - paid), task: !!t2 };
      const st0 = k2.inner.strain; __month();
      out.cancel2.strain = [st0, k2.inner.strain]; out.cancel2.rec = !!__recRe(/^День рождения · .* · 9 лет$/);
      // 3. Забыли.
      const k3 = __bdKid(8, 'm'), s3 = k3.inner.strain, a3 = k3.inner.affection;
      __month();
      out.miss3 = { strain: [s3, k3.inner.strain], aff: [a3, k3.inner.affection], rec: __recRe(new RegExp('^Забыли · ' + k3.name + '$'))?.text || null };
      for (let i = 0; i < 11; i++) __month();
      out.miss3.items = __b().filter(i => i.ref.id.includes(k3.id)).length;
      const n3 = __recAll(new RegExp('^Забыли · ' + k3.name + '$')).length, s3b = k3.inner.strain; __month();
      out.miss3.again = { recs: [n3, __recAll(new RegExp('^Забыли · ' + k3.name + '$')).length], strain: [s3b, k3.inner.strain] };
      const kb = __bdKid(1, 'f'), sb = kb.inner.strain; __month();
      out.miss3.baby = [sb, kb.inner.strain, !!__recRe(new RegExp('^Забыли · ' + kb.name + '$'))];
      // 4. Ребёнок у второго родителя.
      const E = __person('Знакомый', 40, 35, 'm'); E.role = 'Бывший партнер';
      const k4 = __bdKid(10, 'm'); k4.bio27.parents = ['player', E.id];
      s.div27581 = s.div27581 || { c: {} }; s.div27581.c = s.div27581.c || {}; s.div27581.c[E.id] = { t: s.clock.ticks - 30, st: 'done', kids: [k4.id], w: E.id, how: 'deal', inc0: 0, cc: s.country, w0: E.id, paid: 0, owed: 0 };
      const it4 = __b().find(i => i.ref.id.includes(k4.id));
      out.ex4 = { note: it4?.note };
      if (it4) { openDecision24('b361', it4.ref.id); out.ex4.labels = __labels(); out.ex4.modal = __modal().slice(0, 300); const c4 = s.cash; __click(/^Отправить подарок · /); out.ex4.spent = c4 - s.cash; __close(); }
      out.ex4.rec = __recRe(/^День рождения · .* · 10 лет$/)?.text || null;
      out.bad = __bad();
      return out;
    });
    note(JSON.stringify(r).slice(0, 4000));
    check(!r.error && r.snap0, '2. первый месяц — снимок состояния', r.error || r.snap0);
    check(r.items && r.items.length === 1 && /^День рождения · /.test(r.items[0]) && /исполняется 6 лет/.test(r.items[0]), '2. пункт «День рождения · Имя» в месяц дня рождения', r.items);
    check(r.rand2 === 0 && r.write2 && r.write2.length === 0, '2. окно не пишет и случайных чисел не тратит', { rand: r.rand2, w: r.write2 });
    check(r.labels2 && r.labels2.some(l => /^Праздник дома · /.test(l)) && r.labels2.some(l => /^Тихо, в семье · /.test(l)) && r.labels2.includes('Не отмечать') && /Чего хочет/i.test(r.modal2 || '') /* 401: «Масло» пишет подписи строк заглавными (text-transform), innerText — тоже */, '2. варианты праздника и «Чего хочет»', r.labels2);
    check(r.spent2 && r.spent2.price > 0 && r.spent2.price === r.spent2.spent, '2. цена на кнопке = списание', r.spent2);
    check(r.task2 && r.task2.h === 4 && r.task2.d === 1, '2. подготовка — дело на месяц с часами', r.task2);
    check(r.after2 === 0, '2. пункт ушёл после выбора', r.after2);
    check(r.party2 && r.party2.rec && r.party2.aff[1] > r.party2.aff[0] && !r.party2.task, '2. праздник прошёл: запись, ребёнок ближе', r.party2);
    check(r.cancel2 && r.cancel2.task && r.cancel2.paid > 0 && r.cancel2.back === r.cancel2.paid && !r.cancel2.rec && r.cancel2.strain[1] > r.cancel2.strain[0], '2. отмена подготовки — деньги вернулись, праздника нет, ребёнок обижен', r.cancel2);
    check(r.miss3 && r.miss3.rec && r.miss3.strain[1] > r.miss3.strain[0] && r.miss3.aff[1] < r.miss3.aff[0], '3. забыли — запись «Забыли · Имя» и обида', r.miss3);
    check(r.miss3 && r.miss3.again && r.miss3.again.recs[0] === r.miss3.again.recs[1] && r.miss3.again.strain[1] > r.miss3.again.strain[0], '3. на следующий год — обида без второй записи', r.miss3 && r.miss3.again);
    check(r.miss3 && r.miss3.baby && r.miss3.baby[0] === r.miss3.baby[1] && !r.miss3.baby[2], '3. младенцу не обидно', r.miss3 && r.miss3.baby);
    check(r.ex4 && /живёт не с вами/.test(r.ex4.note || '') && (r.ex4.labels || []).includes('Позвонить и поздравить') && !(r.ex4.labels || []).some(l => /^Праздник дома/.test(l)) && /мамы|папы/.test(r.ex4.modal || '') && r.ex4.spent > 0 && r.ex4.rec, '4. ребёнок у второго родителя: позвонить, подарок издалека', r.ex4);
    check(r.bad && !r.bad.length, '2–4. NaN нет', r.bad);

    // ---------- 5. Ваш день рождения в детстве ----------
    {
      const P = await page(browser, { country: 'ru', gender: 'm', age: '0' });
      await P.pg.evaluate(EXTRA); await P.pg.evaluate(EXTRA361);
      const r5 = await ev(P.pg, () => {
        const out = {};
        __grow(8); __month();
        bday361Cfg.hero.ask.p = 1; s.birthMonth = (s.clock.month + 2) % 12;
        const pend = __mon(); out.sched = pend.filter(q => q.type === 'ask361').map(q => q.n);
        out.home = homeParents298().map(p => p.role);
        s.pending = [{ type: 'ask361', n: s.age + 1 }];
        resolvePending();
        out.labels = __labels(); out.modal = __modal().slice(0, 400);
        const lab = out.labels.find(l => /^Праздник с друзьями · согласятся \d+%$/.test(l));
        const pct = lab ? +lab.match(/(\d+)%/)[1] : null;
        const roll = h2752('361|ask|' + (s.age + 1) + '|party');
        out.ask = { pct, roll, want: roll < pct / 100 };
        const A = SNAP(); __close(); __click(/^Праздник с друзьями/);
        resolvePending(); if ($('#modal').open) { __click(/^Праздник с друзьями/); }
        out.hk = s.bday361 && s.bday361.hk && s.bday361.hk.ask;
        const ps = homeParents298(), led0 = (s.family17 && s.family17.ledger || []).length;
        __month();
        out.age = s.age;
        out.rec = __recRe(/^Ваш день рождения · 9 лет$/)?.text || null;
        out.led = (s.family17.ledger || []).filter(e => /^expense23:bday361:/.test(e.key)).map(e => e.key);
        out.bad = __bad();
        return out;
      });
      note(JSON.stringify(r5).slice(0, 1500));
      check(!r5.error && r5.sched && r5.sched.length === 1 && r5.sched[0] === 9, '5. окно приходит за месяц до дня рождения', r5.error || r5.sched);
      check(!r5.error && r5.labels && r5.labels.some(l => /^Праздник с друзьями · согласятся \d+%$/.test(l)) && r5.labels.includes('Ничего особенного не надо'), '5. окно «Скоро день рождения» — просьбы с числом на кнопке', r5.error || r5.labels);
      check(r5.hk && r5.hk.age === 9 && r5.hk.want === 'party' && r5.hk.ok === r5.ask.want, '5. число на кнопке = исход (h2752)', { hk: r5.hk, ask: r5.ask });
      check(r5.age === 9 && r5.rec && (r5.hk && r5.hk.ok ? /согласились/.test(r5.rec) : /в другой раз/.test(r5.rec)), '5. день рождения — запись с ответом на просьбу', r5.rec);
      check(r5.led && r5.led.length >= 1, '5. платят родители (payExpense23)', r5.led);
      check(!P.errors.length && r5.bad && !r5.bad.length, '5. ошибок и NaN нет', [P.errors.slice(0, 2), r5.bad]);
      await P.ctx.close();
    }

    // ---------- 10б. Прогноз = факт у героя-ребёнка: день рождения внутри окна, подарки бабушек, деньги подростку ----------
    for (const age of [9, 15]) {
      const P = await page(browser, { country: 'ru', gender: 'm', age: '0' });
      await P.pg.evaluate(EXTRA); await P.pg.evaluate(EXTRA361);
      const rf = await ev(P.pg, age => {
        const out = {};
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        __grow(age); __month(); __month();
        for (const role of ['Бабушка', 'Дедушка']) { const g = __person(role, 70, 66, role === 'Бабушка' ? 'f' : 'm'); g.privateCash = c().cost * 3; }
        s.birthMonth = (s.clock.month + 3) % 12;
        if (age === 15) s.bday361.hk.ask = { age: 16, want: 'money', ok: true, t: s.clock.ticks };
        __month(); // за полгода до дня рождения список подарков бабушек фиксируется
        out.env = s.bday361.hk.env && s.bday361.hk.env.list.length;
        out.mb = monthlyBudget().bday361 || 0;
        const F6 = forecast27514(6); out.note = F6.map(r => (r.notes || []).find(x => /^день рождения \+/.test(x))).filter(Boolean);
        __money6(out);
        out.diff = out.F.map((f, i) => out.fact[i] - f);
        out.rec = (s.log.find(e => /^Ваш день рождения/.test(e.title)) || {}).text || null;
        out.age2 = s.age; out.bad = __bad();
        return out;
      }, age);
      note(JSON.stringify(rf).slice(0, 900));
      check(!rf.error && rf.env >= 2 && rf.note && rf.note.length === 1 && rf.diff && rf.diff.every(d => Math.abs(d) < 1) && rf.age2 === age + 1, '10б. герой-ребёнок ' + age + ' лет: день рождения в окне прогноза — подарки бабушек' + (age === 15 ? ' и деньги вместо подарка' : '') + ', прогноз = факт', rf.error || rf);
      check(!rf.error && (rf.rec == null || /Подарки: /.test(rf.rec)) && !P.errors.length && rf.bad && !rf.bad.length, '10б. запись с подарками, ошибок и NaN нет', rf.error || [rf.rec, P.errors.slice(0, 2), rf.bad]);
      await P.ctx.close();
    }

    // ---------- 6–10 ----------
    const r6 = await ev(pg, () => {
      const out = {};
      for (const p of s.people) if (p.role === 'Бывший партнер') p.alive = false;
      // 6. Подарки на ваш день рождения: праздник 359 с гостями.
      const mom = s.people.find(p => p.alive && p.role === 'Мать') || __person('Мать', 80, 62, 'f');
      mom.bond = 85; mom.privateCash = c().cost * 3; mom.city18 = residenceCity(); mom.country = s.country;
      const fr = __person('Друг', 80, s.age, 'm'); fr.privateCash = c().cost * 2;
      s.birthMonth = (s.clock.month + 1) % 12;
      const v = 0; const okPick = bdPick359('party', s.age + 1, [mom.id, fr.id], bdPrice359('party', 2));
      out.pick = okPick;
      const G = []; const AG = applyGifts361; applyGifts361 = function (list) { const pre = list.map(x => fin361(x.g.privateCash)), c0 = s.cash; const r = AG(list); G.push({ give: list.reduce((n, x, i) => n + (pre[i] - fin361(x.g.privateCash)) * (x.g.country && x.g.country !== s.country ? fxRate86(x.g.country, s.country) : 1), 0), got: s.cash - c0, r }); return r; };
      __month(); applyGifts361 = AG;
      const rec = s.log.find(e => /^Ваш день рождения · /.test(e.title));
      out.bd = { rec: rec?.text || null, G };
      // 7. Свадьба 359.
      const P = __mk('m'); s.cash = c().cost * 6;
      engage359(P, 'hero');
      const W = s.wed359.eng; W.at = s.clock.ticks + 1; W.fmt = 'dinner'; W.guests = [mom.id, fr.id]; W.price = wedQuote27580('dinner', 2).total; W.ok = true;
      __mon();
      const wr = s.log.find(e => e.title === 'Ваша свадьба' || e.title === 'Гражданский союз');
      out.wed = { married: P.married, rec: wr?.text || null };
      // 8. Дни рождения близких.
      const sis = __person('Сестра', 70, s.age + 2, 'f'); sis.birthMonth = s.clock.month; if (sis.bio27) delete sis.bio27.born; s.bday361.cl = null;
      const items = __b().filter(i => i.ref.id.startsWith('c|')); out.close = { items: items.map(i => i.title + ' / ' + i.note) };
      if (items[0]) { openDecision24('b361', items[0].ref.id); out.close.labels = __labels(); const c8 = s.cash; __click(/^Подарок · /); out.close.spent = c8 - s.cash; __close(); out.close.gv = !!(s.bday361.gv[sis.id] != null); }
      const fr2 = __person('Друг', 85, s.age, 'f'); fr2.character43 = { ids: ['trait-24'] }; bday361Cfg.close.hurtTrait = 1; s.bday361.fg = {}; if (s.wed359 && s.wed359.fg) delete s.wed359.fg.rAll; fr2.birthMonth = s.clock.month; if (fr2.bio27) delete fr2.bio27.born; s.bday361.cl = null;
      __month();
      out.close.miss = { mem: (fr2.memories || []).some(m => /не поздравили/.test(m)), rec: !!__recRe(new RegExp('^Забыли · ' + fr2.name + '$')) };
      // 8б. «Забыли» 359 о партнёре: обида как была, запись — не чаще раза в 36 мес.; общий потолок «Забыли» 359 и 361.
      s.wed359.fg = {}; s.bday361.fg = {}; P.character43 = { ids: ['trait-24'] };
      const nf = () => __recAll(new RegExp('^Забыли · ' + P.name + '$')).length, st0 = P.inner.strain, n0 = nf();
      pdMiss359({ key: 'pb|' + P.id + '|1', kind: 'pb', p: P }, false); const n1 = nf(), st1 = P.inner.strain, cap = forgotOk361();
      s.wed359.fg[P.id] -= 13; pdMiss359({ key: 'pb|' + P.id + '|2', kind: 'pb', p: P }, false);
      out.f359 = { recs: [n0, n1, nf()], strain: [st0, st1, P.inner.strain], cap };
      // 9. Старое сохранение — снимок в первый месяц, без обид задним числом.
      const k9 = __bdKid(7, 'm'); delete s.bday361; const s9 = k9.inner.strain;
      __month(); out.old = { st: !!s.bday361, strain: [s9, k9.inner.strain], t0: s.bday361 && s.bday361.t0 };
      // 10. Прогноз = факт: праздник оплачен сразу, пропуск денег не двигает.
      __clear(); s.cash = c().cost * 3;
      const k10 = __bdKid(5, 'f'); const it = __b().find(i => i.ref.id.includes(k10.id));
      openDecision24('b361', it.ref.id); __click(/^Тихо, в семье · /); __close();
      const k10b = __kid(9, 'm'); k10b.bio27.born = s.clock.ticks - 9 * 12 + 2; // день рождения через 2 мес. — забудут
      out.f10 = {}; __money6(out.f10);
      out.bad = __bad();
      return out;
    });
    note(JSON.stringify(r6).slice(0, 3000));
    check(!r6.error && r6.pick && r6.bd && r6.bd.rec && /Подарки: /.test(r6.bd.rec), '6. на ваш день рождения — «Подарки: …» в записи', r6.error || r6.bd);
    check(r6.bd && r6.bd.G.length === 1 && r6.bd.G[0].got > 0 && Math.abs(r6.bd.G[0].got - r6.bd.G[0].give) < 1 && Math.abs(r6.bd.G[0].got - r6.bd.G[0].r) < .01, '6. деньги в подарок — из кошелька дарителя, ровно сколько пришло', r6.bd);
    check(r6.wed && r6.wed.married && /Подарки: /.test(r6.wed.rec || ''), '7. свадьба 359 — подарки в записи', r6.wed);
    check(r6.close && r6.close.items.length >= 1 && (r6.close.labels || []).includes('Поздравить') && r6.close.spent > 0 && r6.close.gv, '8. день рождения сестры: пункт, подарок (цена = списание)', r6.close);
    check(r6.close && r6.close.miss && r6.close.miss.mem && r6.close.miss.rec, '8. злопамятная подруга — забыли: обида и запись', r6.close && r6.close.miss);
    check(r6.f359 && r6.f359.recs[1] === r6.f359.recs[0] + 1 && r6.f359.recs[2] === r6.f359.recs[1] && r6.f359.strain[2] > r6.f359.strain[1] && r6.f359.strain[1] > r6.f359.strain[0] && r6.f359.cap === false, '8б. 359: «Забыли» о партнёре — обида каждый раз, запись реже; общий потолок «Забыли»', r6.f359);
    check(r6.old && r6.old.st && r6.old.strain[0] === r6.old.strain[1], '9. старое сохранение — снимок, без обид задним числом', r6.old);
    check(r6.f10 && JSON.stringify(r6.f10.F) === JSON.stringify(r6.f10.fact), '10. прогноз = факт (праздник оплачен сразу, забытый день рождения денег не двигает)', r6.f10);
    check(r6.bad && !r6.bad.length, '6–10. NaN нет', r6.bad);
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'исключение', String(e && e.stack || e)); }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
