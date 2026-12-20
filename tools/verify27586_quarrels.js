// Проверки сборки 275.86 «Отношения II: ссоры и уговоры» (fixes27586-data.js, fixes27586.js, fixes27586-win.js).
//   node tools/verify27586_quarrels.js            — с индексом цен 294
//   INF=off node tools/verify27586_quarrels.js    — без индекса
//   BASE=1 — index.html без fixes27586*.js: проверки нового поведения падают.
//   DOCS=1 — только собрать docs/plans/quarrels/texts-quarrels.md из fixes27586-data.js (без браузера).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit; без Math.random и lookbehind; классы — в director277-data.js.
//  1. Ссора приходит сама: тема — причина роста напряжения (275.47), окно «Ссора · Имя», первая «отдалились» — «Мы вообще видимся?».
//  2. Ссоры не слово в слово: вторая на ту же тему — другая реплика; «Настоять» — число на кнопке = исход.
//  3. Слово: договорились — проверка через 3 месяца; нарушили — запись и всплывает в следующей ссоре; второе — трещина.
//  4. Разговор о привычке и пьяная ссора habits261 — не дословно; «Согласиться сократить» — слово с проверкой.
//  5. «… хочет уйти» вместо факта раз в год: «Уговорить остаться» — числа = исход; пауза; «Отпустить» — конец пары 275.79.
//  6. Переезд партнёра за границу: уговорить остаться, отложить на год, выбрать страну вместе — числа = исход.
//  7. «Уговорить»: повтор раньше трёх месяцев стоит доверия; уступивший помнит — обида всплывает в ссоре.
//  8. Случайные числа игры не тратятся, отрисовка не пишет, NaN нет.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

if (process.env.DOCS === '1') {
  const vm = require('vm'), ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'fixes27586-data.js'), 'utf8') + ';this.T=T27586;this.C=cfg27586;', ctx);
  const T = ctx.T, out = ['# 275.86 «Отношения II: ссоры и уговоры» — тексты', '',
    'Собрано из `fixes27586-data.js` (`DOCS=1 node tools/verify27586_quarrels.js`). Правятся в data-файле без кода.',
    'Разметка: [м|ж] — герой; <м|ж> — человек окна {N}. {M} — «в марте 2031», {X} — номер разговора, {F} — «пить» / «курить», {C} — страна, {Q} — реплика.', ''];
  const dump = (o, pre) => {
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string') out.push(`- **${pre}${k}**: ${v}`);
      else if (Array.isArray(v)) { out.push(`- **${pre}${k}**:`); for (const x of v) out.push(`  - ${x}`); }
      else if (v && typeof v === 'object') dump(v, pre + k + '.');
    }
  };
  for (const [k, v] of Object.entries(T)) { out.push('## ' + k, ''); if (typeof v === 'string') out.push(v); else dump(v, ''); out.push(''); }
  fs.mkdirSync(path.join(ROOT, 'docs/plans/quarrels'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/quarrels/texts-quarrels.md'), out.join('\n') + '\n');
  console.log('docs/plans/quarrels/texts-quarrels.md: ' + out.length + ' строк');
  process.exit(0);
}

const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27586(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 27586, age = '18', gender = 'm', inf = process.env.INF || '' } = {}) {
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
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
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
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * 3; s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { t: b.textContent, d: !!b.disabled } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.win = () => ({ title: document.querySelector('#modal h2')?.textContent || '', text: __modal(), labels: __labels() });
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.mk = (role, bond, o = {}) => { const p = __person(role, bond, o.age ?? 32, o.g || 'f'); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); if (o.trust != null) p.inner.trust = o.trust; if (o.strain != null) p.inner.strain = o.strain; if (o.aff != null) p.inner.affection = o.aff; p.character43 = p.character43 || {}; p.character43.ids = o.traits || []; return p; };
    window.mon = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const got = (s.pending || []).map(q => q.type + ':' + (q.id || '') + ':' + (q.topic || '')); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return got; };
    window.openQ = q => { s.pending.unshift(q); resolvePending(); };
    window.onlyP = P => { for (const q of s.people) if (q.role === 'Партнер' && q !== P) q.alive = false; };
    window.H86 = k => h2752('27586|' + k);
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27586*.js' : 'код: fixes27586*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes27586-data.js'), j = order.indexOf('fixes27586.js'), k = order.indexOf('forks306.js'), p85 = order.indexOf('fixes27585.js');
      const w = order.indexOf('fixes27586-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || d > p85 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. fixes27586-data.js и fixes27586.js — после fixes27585*.js, перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      check(BASE || w > 0 && w < g && w > order.indexOf('fixes27585-win.js'), '0. fixes27586-win.js — до gate277b.js', { w, g });
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['fixes27586.js', 'fixes27586-data.js', 'fixes27586-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-(317\.(5[2-9]|[6-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.52 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(5[2-9]|[6-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js — ?v 317.52 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27586-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27586-data\.js'/.test(ta), '0. fixes27586-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['fixes27586.js', 'fixes27586-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27586/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.86/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27586_quarrels/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      check(BASE || fs.existsSync(path.join(ROOT, 'docs/plans/quarrels/texts-quarrels.md')), '0. тексты для владелицы — docs/plans/quarrels/texts-quarrels.md');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /quarrel27586:'answer'/.test(dd) && /stay27586:'must'/.test(dd) && /quarrel27586:\{tempo:true/.test(dd) && /Слово не сдержано\|/.test(dd), '0. классы окон, записей и частота — строками в director277-data.js');
    }

    const { pg, errors } = await page(browser);
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 32 });
      s.orientation = 'hetero';
      for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
      ensureRelations();
      out.keys = typeof traitKeys2772 === 'object' && !!traitKeys2772['persuade.yield'] && traitFx2772['trait-09']?.['persuade.yield'] > 0;
      // ---- 1. Ссора приходит сама ----
      const P = mk('Партнер', 60, { trust: 60, strain: 45, aff: 60 }); P.partnerSince = s.year - 3; P.cohabit = true;
      onlyP(P);
      let got = null, mth = 0;
      for (let i = 1; i <= 30 && !got; i++) {
        P.inner.strain = Math.max(P.inner.strain, 45);
        P.why27547 = [[s.clock.ticks, 'money', 8]];
        const g = mon(); const q = g.find(x => x.startsWith('quarrel27586')); if (q) { got = q; mth = i; }
      }
      out.p1 = { got, mth, qt: P.q27586?.qt };
      // окно: тема деньги
      const t1 = s.clock.ticks;
      P.q27586 = P.q27586 || {}; P.q27586.qt = t1;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'money', t: t1 });
      out.w1 = win();
      out.firm1 = __btn(/^Настоять на своём$/);
      const V1 = typeof quarrelView86 === 'function' ? quarrelView86({ topic: 'money', t: t1 }, P) : null;
      out.v1 = V1 && { yes: V1.firm.yes, out: V1.firm.out, opener: V1.opener };
      const tr1 = P.inner.trust, st1 = P.inner.strain;
      const rr = __rand(); __click(/^Настоять на своём$/); out.rand1 = rr();
      out.r1 = { how: P.q27586?.th?.money?.how, rec: s.log[0]?.title + ' | ' + s.log[0]?.text, strain: [st1, P.inner.strain] };
      __close();
      // ---- 2. Вторая на ту же тему — другая реплика ----
      s.clock.ticks += 1; const t2 = s.clock.ticks; P.q27586.qt = t2;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'money', t: t2 });
      out.w2 = win();
      __click(/^Отложить разговор$/); __close();
      out.r2 = { n: P.q27586?.th?.money?.n, soon: P.q27586?.soon };
      // «отдалились» впервые — «Мы вообще видимся?»
      s.clock.ticks += 1; const t3 = s.clock.ticks; P.q27586.qt = t3;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'cold', t: t3 });
      out.w3 = win(); __close();
      // ---- 3. Слово: договориться о сверхурочных, нарушить ----
      s.clock.ticks += 1; const t4 = s.clock.ticks; P.q27586.qt = t4;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'work', t: t4 });
      out.w4 = win();
      out.deal4 = __click(/^Договориться: без сверхурочных/); __close();
      out.pr4 = (P.q27586.pr || []).map(p => [p.k, p.st, p.due - s.clock.ticks]);
      const ot = task16('overtime', 'Сверхурочные', 1, {}, 4); ot.progress = ot.duration; try { finishTask(ot); } catch (e) { out.e4 = String(e); }
      const tr4 = P.inner.trust;
      for (let i = 0; i < 3; i++) mon();
      out.r4 = { st: (P.q27586.pr || []).map(p => p.st), rec: s.log.find(e => /^Слово не сдержано · /.test(e.title)), trust: [tr4, P.inner.trust] };
      // всплывает в следующей ссоре
      s.clock.ticks += 1; const t5 = s.clock.ticks; P.q27586.qt = t5;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'home', t: t5 });
      out.w5 = win(); __close();
      // второе нарушенное — трещина и потолок доверия
      s.clock.ticks += 1; const t6 = s.clock.ticks; P.q27586.qt = t6;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'work', t: t6 });
      __click(/^Договориться: без сверхурочных/); __close();
      const ot2 = task16('overtime', 'Сверхурочные', 1, {}, 4); ot2.progress = ot2.duration; finishTask(ot2);
      for (let i = 0; i < 3; i++) mon();
      rel(P, { trust: 60 });
      out.r6 = { cap: P.q27586.cap, trust: P.inner.trust, rec: s.log.find(e => /^Слово не сдержано · /.test(e.title))?.text };
      // сдержанное слово: вечер вдвоём
      s.clock.ticks += 1; const t7 = s.clock.ticks; P.q27586.qt = t7;
      openQ({ type: 'quarrel27586', id: P.id, topic: 'kids', t: t7 });
      __click(/^Договориться: вечер вдвоём/); __close();
      const m = task16('meeting53', 'Встреча · ' + P.name, 1, { person53: P.id, meeting53: 'dateWalk', home53: s.country, city53: residenceCity(), startCostRatio: 0 }, 2);
      m.progress = m.duration; try { finishTask(m); } catch (e) { out.e7 = String(e); }
      for (let i = 0; i < 3; i++) mon();
      out.r7 = { rec: s.log.find(e => /^Слово сдержано · /.test(e.title))?.text || null };
      // ---- 4. Разговор о привычке ----
      const H = habits78(); H.drink.strength = 3; delete H.drink.mode;
      const M = mk('Мать', 70, { age: 60, g: 'f' });
      openQ({ type: 'concern261', kind: 'drink', personId: M.id });
      out.c1 = win(); __click(/^Отмахнуться$/); __close();
      s.clock.ticks += 1;
      openQ({ type: 'concern261', kind: 'drink', personId: M.id });
      out.c2 = win(); __click(/^Согласиться сократить$/); __close();
      out.c2pr = (M.q27586?.pr || []).map(p => [p.k, p.st]);
      delete H.drink.mode; // сорвались
      for (let i = 0; i < 3; i++) mon();
      out.c3rec = s.log.find(e => /^Слово не сдержано · /.test(e.title) && e.title.includes(M.name))?.text || null;
      openQ({ type: 'concern261', kind: 'drink', personId: M.id });
      out.c3 = win(); __close();
      // пьяная ссора
      const R0 = Math.random; s.job = null;
      const drunk = [];
      for (let i = 0; i < 3; i++) { Math.random = () => 0; s.clock.ticks += 7; try { drinkEvent261(H.drink); } catch (e) { out.ed = String(e); } Math.random = R0; drunk.push(s.log[0]?.title + ' | ' + s.log[0]?.text); __room(); }
      out.drunk = drunk;
      out.bad1 = __bad();
      return out;
    });
    if (r.error) { check(false, 'сценарий 1–4 без ошибок', r.error); }
    else {
      note('1. ссора: ' + JSON.stringify(r.p1));
      check(BASE || r.keys, '0. черты: ключи persuade.* и quarrel.* в trait2772');
      check(!BASE ? !!r.p1.got && /:money$/.test(r.p1.got) : !r.p1.got, '1. ссора на тему «деньги» приходит сама (напряжение растёт из-за денег)', r.p1);
      check(BASE || /^Ссора · /.test(r.w1.title) && r.w1.labels.length >= 4 && r.w1.labels.some(l => /^Договориться: тратить скромнее/.test(l)) && r.w1.labels.includes('Извиниться'), '1. окно «Ссора · Имя»: договориться (по теме), извиниться, настоять, отложить', r.w1);
      if (!BASE && r.v1) {
        check(r.firm1 && r.firm1.t.includes('Уступит — ' + Math.round(r.v1.yes * 100) + '%'), '2. «Настоять»: число на кнопке — шанс persuade27586', { b: r.firm1, v: r.v1 });
        check((r.v1.out === 'yes') === (r.r1.how === 'won'), '2. «Настоять»: исход = бросок (число на кнопке)', { v: r.v1, r: r.r1 });
        check(/^Ссора · /.test(r.r1.rec), '2. запись «Ссора · Имя» — реплика и итог', r.r1.rec);
      }
      check(BASE || r.rand1 === 0, '8. окно ссоры и кнопка не тратят случайных чисел игры', r.rand1);
      check(BASE || !r.w2.text.includes(r.v1?.opener || '@@'), '2. вторая ссора на ту же тему — другая реплика, не слово в слово', [r.w1.text.slice(0, 200), r.w2.text.slice(0, 200)]);
      check(BASE || r.r2.n === 2 && r.r2.soon === 1, '2. история: два разговора о деньгах; «Отложить» — вернётся скоро', r.r2);
      check(BASE || /Мы вообще видимся\?/.test(r.w3.title), '1. первая ссора «отдалились» — «Мы вообще видимся?» (раньше это окно не приходило)', r.w3.title);
      check(BASE || r.deal4 && r.pr4.some(p => p[0] === 'work' && p[1] === 'open' && p[2] === 3), '3. «Договориться: без сверхурочных» — слово с проверкой через 3 месяца', r.pr4);
      check(BASE || r.r4.rec && r.r4.st.includes('broken') && r.r4.trust[1] < r.r4.trust[0], '3. сверхурочные — «Слово не сдержано · Имя», доверие ниже', r.r4);
      check(BASE || /Ты обещал/.test(r.w5.text) && /в [а-я]+ \d{4}/.test(r.w5.text), '3. нарушенное слово всплывает в следующей ссоре («Ты обещал … в марте 2031»)', r.w5.text);
      check(BASE || Number.isFinite(r.r6.cap) && r.r6.trust <= r.r6.cap && /Второе нарушенное/.test(r.r6.rec || ''), '3. второе нарушенное слово — трещина: потолок доверия', r.r6);
      check(BASE || !!r.r7.rec, '3. встреча вдвоём после договорённости — «Слово сдержано · Имя»', r.r7);
      check(BASE || r.c1.text !== r.c2.text, '4. разговор о привычке — второй раз другими словами', [r.c1.text.slice(0, 160), r.c2.text.slice(0, 160)]);
      check(BASE || r.c2pr.some(p => p[0] === 'habit'), '4. «Согласиться сократить» — слово с проверкой', r.c2pr);
      check(BASE || !!r.c3rec && /Ты обещал/.test(r.c3.text), '4. сорвались — «Слово не сдержано», следующий разговор: «Ты обещал …»', { rec: r.c3rec, t: r.c3.text.slice(0, 200) });
      check(BASE ? r.drunk.every(t => /Ты опять/.test(t)) : !/опять/.test(r.drunk[0]) && /опять|Опять/.test(r.drunk[1]) && r.drunk[1] !== r.drunk[2], '4. пьяная ссора: «Ты опять» — не с первого раза, дальше другие слова', r.drunk);
      check(r.bad1.length === 0, '8. NaN нет (1–4)', r.bad1);
    }

    // ---------- 5. «… хочет уйти» ----------
    const r5 = await ev(pg, () => {
      const out = {};
      for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
      const run = (tr, st) => {
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const P = mk('Партнер', 30, { trust: tr, strain: st, aff: 40 }); P.partnerSince = s.year - 4; P.cohabit = true;
        s.pending = []; s.lastAnnual = s.year - 1;
        try { annualLife(); } catch (e) { return { e: String(e) }; }
        return { P, role: P.role, q: s.pending.map(x => x.type) };
      };
      const a = run(20, 85);
      out.a = { role: a.role, q: a.q };
      if (a.q.includes('stay27586')) {
        const q = s.pending.find(x => x.type === 'stay27586'); s.pending = [q]; resolvePending();
        out.aw = win();
        const res = persuade27586(a.P, 'stay', { key: q.t });
        out.ares = { yes: res.yes, comp: res.comp, out: res.out, b: __btn(/^Уговорить остаться$/) };
        const rr = __rand(); __click(/^Уговорить остаться$/); out.arand = rr(); __close();
        out.after = { role: a.P.role, stay: a.P.q27586?.stay, rec: s.log[0]?.title, pair: !!a.P.pair27579 };
      }
      // «Отпустить» — конец пары 275.79
      const b = run(20, 85);
      if (b.q.includes('stay27586')) {
        const q = s.pending.find(x => x.type === 'stay27586'); s.pending = [q]; resolvePending();
        __click(/^Отпустить$/); __close();
        out.b = { role: b.P.role, pair: b.P.pair27579?.how, rec: s.log[0]?.title, cohabit: b.P.cohabit };
      } else out.b = { role: b.role, q: b.q };
      // пауза кончилась: напряжение высокое — уходит, спокойное — остаётся
      const c = run(60, 20); c.P.q27586 = { th: {}, pr: [], gr: [], per: {}, cr: 0, stay: { t: s.clock.ticks, how: 'pause', until: s.clock.ticks + 1 } };
      c.P.inner.strain = 90; c.P.inner.trust = 10;
      mon(); mon();
      out.c = { role: c.P.role, rec: s.log.find(e => e.title === c.P.name + ' уходит')?.text || null };
      const d = run(60, 20); d.P.q27586 = { th: {}, pr: [], gr: [], per: {}, cr: 0, stay: { t: s.clock.ticks, how: 'pause', until: s.clock.ticks + 1 } };
      d.P.inner.strain = 30;
      mon(); mon();
      out.d = { role: d.P.role, rec: s.log.find(e => /^После паузы · /.test(e.title))?.title || null };
      out.bad = __bad();
      return out;
    });
    if (r5.error) check(false, 'сценарий 5 без ошибок', r5.error);
    else {
      note('5. ' + JSON.stringify(r5.a) + ' ' + JSON.stringify(r5.ares || {}));
      check(BASE ? r5.a.role === 'Бывший партнер' : r5.a.role === 'Партнер' && r5.a.q.includes('stay27586'), '5. напряжение 85 и доверие 20 — не факт «… уходит», а окно «… хочет уйти»', r5.a);
      if (!BASE) {
        check(/хочет уйти/.test(r5.aw?.title || '') && r5.aw.labels.includes('Пойти к семейному психологу') && r5.aw.labels.includes('Отпустить'), '5. окно: уговорить, психолог, отпустить', r5.aw);
        const res = r5.ares;
        check(res && res.b && res.b.t.includes('Останется — ' + Math.round(res.yes * 100) + '%'), '5. «Уговорить остаться»: число на кнопке — шанс', res);
        const ok = res.out === 'yes' ? r5.after.role === 'Партнер' && r5.after.stay?.how === 'yes' : res.out === 'comp' ? r5.after.role === 'Партнер' && r5.after.stay?.how === 'pause' : r5.after.role === 'Бывший партнер' && r5.after.pair;
        check(ok, '5. исход = бросок (останется / пауза / уйдёт с концом пары)', { res, after: r5.after });
        check(r5.arand === 0, '8. окно «хочет уйти» не тратит случайных чисел игры', r5.arand);
        check(r5.b.role === 'Бывший партнер' && r5.b.pair && / уходит$/.test(r5.b.rec || '') && !r5.b.cohabit, '5. «Отпустить» — «… уходит», конец пары 275.79', r5.b);
        check(r5.c.role === 'Бывший партнер' && !!r5.c.rec, '5. пауза кончилась, напряжение не спало — уходит', r5.c);
        check(r5.d.role === 'Партнер' && !!r5.d.rec, '5. пауза кончилась спокойно — «После паузы», остаётся', r5.d);
      }
      check(r5.bad.length === 0, '8. NaN нет (5)', r5.bad);
    }

    // ---------- 6. Переезд партнёра за границу; 7. повтор и обида ----------
    const r6 = await ev(pg, () => {
      const out = {};
      for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
      const P = mk('Партнер', 70, { trust: 70, strain: 10, aff: 70 }); P.partnerSince = s.year - 3; P.cohabit = true; P.want = 'travel';
      const dest = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.find(k => k !== s.country);
      const q = { type: 'npcMove', id: P.id, destination: dest };
      s.pending = [q]; resolvePending();
      out.w = win();
      const st = persuade27586(P, 'move', { key: dest });
      out.st = { yes: st.yes, comp: st.comp, out: st.out, b: __btn(/^Уговорить остаться$/) };
      const rr = __rand(); __click(/^Уговорить остаться$/); out.rand = rr();
      out.after = { pending: s.pending.map(x => x.type), npcMove: P.npcMove, rec: s.log[0]?.title, w2: win() };
      __close();
      // «Выбрать страну вместе»: подменю и исход
      const P2 = mk('Партнер', 70, { trust: 70, strain: 10, aff: 70 }); for (const x of s.people) if (x.role === 'Партнер' && x !== P2) x.alive = false;
      P2.partnerSince = s.year - 3; P2.want = 'travel';
      const q2 = { type: 'npcMove', id: P2.id, destination: dest };
      s.pending = [q2]; resolvePending();
      __click(/^Выбрать страну вместе$/);
      out.cw = win();
      const cc = typeof moveCountries86 === 'function' ? moveCountries86(q2, P2)[0] : null;
      const cr = cc ? persuade27586(P2, 'country', { key: cc, imp: ccImp86(P2, cc) }) : null;
      out.cres = cr && { yes: cr.yes, out: cr.out, cc, name: countries[cc]?.name };
      if (cc) __click(new RegExp('^' + countries[cc].name + '$'));
      out.cafter = { npcMove: P2.npcMove, pending: s.pending.map(x => x.type), rec: s.log[0]?.title };
      __close();
      // 7. повтор раньше трёх месяцев — доверие −3
      const t0 = P2.inner.trust;
      const again = persuade27586(P2, 'country', { key: cc });
      out.again = { again: again.again, t0 };
      commitPersuade27586(P2, again, cc);
      out.again.t1 = P2.inner.trust;
      // обида уступившего всплывает в ссоре
      P2.q27586.gr.push({ t: s.clock.ticks - 2, what: 'move', x: dest });
      P2.inner.strain = 40;
      s.clock.ticks += 1; P2.q27586.qt = s.clock.ticks;
      s.pending = [{ type: 'quarrel27586', id: P2.id, topic: 'traits', t: s.clock.ticks }]; resolvePending();
      out.gw = win(); __close();
      // отрисовка не пишет
      const A = SNAP(); render(); out.render = SNAP() === A;
      out.bad = __bad();
      return out;
    });
    if (r6.error) check(false, 'сценарий 6–7 без ошибок', r6.error);
    else if (!BASE) {
      note('6. ' + JSON.stringify(r6.st) + ' ' + JSON.stringify(r6.cres));
      check(['Уговорить остаться', 'Отложить переезд на год', 'Выбрать страну вместе'].every(l => r6.w.labels.includes(l)) && r6.w.labels.length >= 6, '6. окно переезда партнёра: уговорить остаться, отложить на год, выбрать страну вместе', r6.w.labels);
      check(r6.st.b && r6.st.b.t.includes('Останется — ' + Math.round(r6.st.yes * 100) + '%'), '6. «Уговорить остаться»: число на кнопке — шанс', r6.st);
      const ok = r6.st.out === 'yes' ? !r6.after.pending.includes('npcMove') && !r6.after.npcMove && /^Не уезжает · /.test(r6.after.rec)
        : r6.st.out === 'comp' ? r6.after.npcMove?.due === undefined || r6.after.npcMove?.due >= 0 && /^Переезд отложен · /.test(r6.after.rec)
          : r6.after.pending.includes('npcMove') && !r6.after.w2.labels.includes('Уговорить остаться');
      check(ok, '6. исход = бросок (остаётся / отложит / окно снова, без этой кнопки)', { st: r6.st, after: r6.after });
      check(r6.rand === 0, '8. ответ на переезд не тратит случайных чисел игры', r6.rand);
      check(/Куда — вместе/.test(r6.cw.title) && r6.cw.labels.length >= 2 && r6.cw.labels.includes('Назад'), '6. «Выбрать страну вместе» — список стран', r6.cw);
      if (r6.cres) check(r6.cres.out === 'yes' ? r6.cafter.npcMove?.country === r6.cres.cc && /^Новая страна · /.test(r6.cafter.rec) : r6.cafter.pending.includes('npcMove'), '6. страна вместе: исход = бросок', { c: r6.cres, a: r6.cafter });
      check(r6.again.again && r6.again.t1 < r6.again.t0, '7. повтор уговора раньше трёх месяцев — доверие ниже', r6.again);
      check(/ради тебя отказал/.test(r6.gw.text), '7. уступивший помнит: обида всплывает в ссоре', r6.gw.text.slice(0, 300));
      check(r6.render, '8. отрисовка не пишет');
      check(r6.bad.length === 0, '8. NaN нет (6–7)', r6.bad);
    } else {
      check(!r6.w.labels.includes('Уговорить остаться'), 'BASE: в окне переезда партнёра прежние три кнопки', r6.w.labels);
    }
    check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 5));
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
