// Проверки сборки 275.87 «Отношения II: чувства и повторы» (fixes27587-data.js, fixes27587.js, fixes27587-win.js).
//   node tools/verify27587_feelings.js            — с индексом цен 294
//   INF=off node tools/verify27587_feelings.js    — без индекса
//   BASE=1 — index.html без fixes27587*.js: проверки нового поведения падают.
//   DOCS=1 — только собрать docs/plans/feelings/texts-feelings.md из fixes27587-data.js (без браузера).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit; без Math.random и lookbehind; классы — в director277-data.js.
//  1. Влечение: у родни его нет; входит в шанс симпатии 316 и согласие встречаться; без него человек не зовёт сам;
//     свидание с искрой его поднимает, без искры — опускает; раздел «Чувства» в карточке.
//  2. Убывающая отдача: та же встреча с тем же человеком — меньше тепла, новая — в полную силу; подсказка в списке.
//  3. Ребёнок: бесплатные встречи с тем же человеком — не чаще раза в 2 мес.; «Обозначить границу» — раз в 3 мес.
//  4. Безответная любовь: человек влюблён — окно «Больше, чем дружба?», «Мягко сказать, что вы друзья»;
//     вы влюблены без ответа — окно «Не отпускает», «Отпустить».
//  5. Пара на расстоянии: без связи растёт напряжение, звонки держат; через год — окно «Год на расстоянии»,
//     «Ещё год на расстоянии» — число на кнопке = исход.
//  6. Случайные числа игры не тратятся (окна), отрисовка не пишет, NaN нет.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');

if (process.env.DOCS === '1') {
  const vm = require('vm'), ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'fixes27587-data.js'), 'utf8') + ';this.T=T27587;this.C=cfg27587;', ctx);
  const T = ctx.T, out = ['# 275.87 «Отношения II: чувства и повторы» — тексты', '',
    'Собрано из `fixes27587-data.js` (`DOCS=1 node tools/verify27587_feelings.js`). Правятся в data-файле без кода.',
    'Разметка: [м|ж] — герой; <м|ж> — человек окна {N}. {C} — город, {X} — срок, {M} — «в марте 2031», {D} — «с марта 2031», {S} {Y} {W} {Z} — проценты.', ''];
  const dump = (o, pre) => {
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string') out.push(`- **${pre}${k}**: ${v}`);
      else if (Array.isArray(v)) { out.push(`- **${pre}${k}**:`); for (const x of v) out.push(`  - ${x}`); }
      else if (v && typeof v === 'object') dump(v, pre + k + '.');
    }
  };
  for (const [k, v] of Object.entries(T)) { out.push('## ' + k, ''); if (typeof v === 'string') out.push(v); else dump(v, ''); out.push(''); }
  fs.mkdirSync(path.join(ROOT, 'docs/plans/feelings'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/feelings/texts-feelings.md'), out.join('\n') + '\n');
  console.log('docs/plans/feelings/texts-feelings.md: ' + out.length + ' строк');
  process.exit(0);
}

const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27587(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 27587, age = '18', gender = 'm', inf = process.env.INF || '' } = {}) {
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
    window.win = () => ({ title: document.querySelector('#modal')?.open ? document.querySelector('#modal h2')?.textContent || '' : '', text: __modal(), labels: __labels() });
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.mk = (role, bond, o = {}) => { const p = __person(role, bond, o.age ?? 32, o.g || 'f'); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); if (o.trust != null) p.inner.trust = o.trust; if (o.strain != null) p.inner.strain = o.strain; if (o.aff != null) p.inner.affection = o.aff; p.character43 = p.character43 || {}; p.character43.ids = o.traits || []; p.lastBond = p.bond; return p; };
    window.mon = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const got = (s.pending || []).map(q => q.type + ':' + (q.id || '') + ':' + (q.topic || '')); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return got; };
    window.openQ = q => { s.pending.unshift(q); resolvePending(); };
    window.onlyP = P => { for (const q of s.people) if (q.role === 'Партнер' && q !== P) q.alive = false; };
    window.H87 = k => h2752('27587|' + k);
    window.plan = (p, kind) => { const R = Math.random; Math.random = () => 0; try { planMeeting53(p.id, kind); } finally { Math.random = R; } __close(); return s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && !['completed', 'cancelled'].includes(t.state)) || null; };
    window.meetT = (p, kind) => { p.meetingAfter53 = 0; const t = task16('meeting53', meetingKinds53[kind].name + ' · ' + p.name, 1, { person53: p.id, meeting53: kind, home53: s.country, city53: residenceCity(), startCostRatio: 0 }, 2); t.progress = t.duration; finishTask(t); __close(); return t.state === 'completed'; };
    window.finT = t => { for (let i = 0; i < 4 && t && t.state !== 'completed'; i++) mon(); return t && t.state === 'completed'; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27587*.js' : 'код: fixes27587*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes27587-data.js'), j = order.indexOf('fixes27587.js'), k = order.indexOf('forks306.js'), p86 = order.indexOf('fixes27586.js');
      const w = order.indexOf('fixes27587-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || d > p86 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. fixes27587-data.js и fixes27587.js — после fixes27586*.js, перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      check(BASE || w > 0 && w < g && w > order.indexOf('fixes27586-win.js'), '0. fixes27587-win.js — до gate277b.js', { w, g });
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || ['fixes27587.js', 'fixes27587-data.js', 'fixes27587-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-(317\.(5[6-9]|[6-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.56 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(5[6-9]|[6-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js — ?v 317.56 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27587-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27587-data\.js'/.test(ta), '0. fixes27587-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['fixes27587.js', 'fixes27587-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27587/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.87/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27587_feelings/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      check(BASE || fs.existsSync(path.join(ROOT, 'docs/plans/feelings/texts-feelings.md')), '0. тексты для владелицы — docs/plans/feelings/texts-feelings.md');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /love27587:'answer'/.test(dd) && /dist27587:'answer'/.test(dd) && /feel27587:\{tempo:true/.test(dd) && /Только дружба\|/.test(dd), '0. классы окон, записей и частота — строками в director277-data.js');
    }

    const { pg, errors } = await page(browser);
    // ---------- 1–2 ----------
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 30 });
      s.orientation = 'hetero';
      for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
      ensureRelations();
      // ---- 1. Влечение ----
      const M = s.people.find(p => p.role === 'Мать' && p.alive) || mk('Мать', 70, { age: 58, g: 'f' });
      M.inner.desire = 80;
      const F = mk('Друг', 60, { trust: 60, aff: 60, age: 30, g: 'f' }); F.inner.desire = 85;
      const G = mk('Друг', 60, { trust: 60, aff: 60, age: 30, g: 'f' }); G.inner.desire = 15;
      out.w = { mom: typeof want87 === 'function' ? want87(M) : null, hi: typeof want87 === 'function' ? want87(F) : null };
      const sF = spark316(F, {}), sG = spark316(G, {});
      out.spark = { hi: sF.p, lo: sG.p, f: (sF.f || []).map(x => x[0]).includes('want87') };
      out.pair = { hi: pairOdds316(F).yes, lo: pairOdds316(G).yes };
      out.ini = { hi: initiativeWhy68(F, 'date'), lo: initiativeWhy68(G, 'date') };
      // свидание: влечение растёт после искры, падает без неё
      const d0 = F.inner.desire;
      const t1 = plan(F, 'dateWalk');
      out.t1 = t1 && { ok: t1.rom316?.ok, pr: t1.rom316?.pr };
      const fin1 = finT(t1);
      out.d1 = { fin: fin1, d0, d1: F.inner.desire, ok: t1?.rom316?.ok, crush: s.feel27587?.h?.[F.id]?.v ?? null };
      // раздел «Чувства»
      const secs = personSections42(F) || [];
      out.feel = secs.find(x => x.title === 'Чувства') || null;
      out.feelMom = !!(personSections42(M) || []).find(x => x.title === 'Чувства');
      // ---- 2. Убывающая отдача ----
      const B = mk('Друг', 50, { trust: 50, aff: 50, age: 31, g: 'm', strain: 30 });
      const gains = [];
      for (let i = 0; i < 6; i++) {
        const a0 = B.inner.affection + B.inner.trust, st0 = B.inner.strain;
        const ok = meetT(B, 'board');
        gains.push({ ok, g: Math.round((B.inner.affection + B.inner.trust - a0) * 100) / 100, st: Math.round((st0 - B.inner.strain) * 100) / 100 });
        s.clock.ticks += 1;
      }
      out.gains = gains;
      const a1 = B.inner.affection + B.inner.trust; const okc = meetT(B, 'cinema');
      out.fresh = { ok: okc, g: Math.round((B.inner.affection + B.inner.trust - a1) * 100) / 100 };
      // подсказка в списке
      B.meetingAfter53 = 0; try { meetingList255(B.id, false); out.hint = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(t => /Собраться на настолки/.test(t)) || ''; } catch (e) { out.listErr = String(e); }
      __close();
      out.bad1 = __bad();
      return out;
    });
    if (r.error) check(false, 'сценарий 1–2 без ошибок', r.error);
    else {
      note('1. ' + JSON.stringify({ w: r.w, spark: r.spark, pair: r.pair, ini: r.ini, t1: r.t1, d1: r.d1 }));
      note('2. ' + JSON.stringify(r.gains) + ' новая: ' + JSON.stringify(r.fresh));
      if (!BASE) {
        check(r.w.mom === 0 && r.w.hi === 85, '1. влечение: у мамы его нет (было по вашей ориентации всем), у подруги — прежнее поле', r.w);
        check(r.spark.hi > r.spark.lo && r.spark.f, '1. шанс симпатии 316: с влечением выше, строка «Помогает / Мешает» — want87', r.spark);
        check(r.pair.hi > r.pair.lo, '1. согласие встречаться: с влечением выше', r.pair);
        check(!r.ini.hi && r.ini.lo === 'Нет влечения', '1. без влечения человек сам не зовёт на свидание', r.ini);
        check(r.d1.fin && (r.d1.ok ? r.d1.d1 === r.d1.d0 + 4 : r.d1.d1 === r.d1.d0 - 3), '1. свидание: с искрой влечение +4, без искры −3', r.d1);
        check(r.d1.crush >= 15, '4. ваши чувства: свидание их растит', r.d1);
        check(r.feel && r.feel.rows.length >= 2 && !r.feelMom, '1. раздел «Чувства» в карточке (дружба и влечение — отдельно), у мамы — нет', r.feel);
        const g = r.gains.filter(x => x.ok).map(x => x.g);
        check(g.length >= 4 && g[g.length - 1] < g[0] * .7, '2. та же встреча с тем же человеком — меньше тепла и доверия', r.gains);
        const st = r.gains.filter(x => x.ok).map(x => x.st);
        check(st.length >= 4 && st[st.length - 1] < st[0], '2. и напряжение снимается слабее (одинаковые встречи его не обнуляют)', st);
        check(r.fresh.ok && r.fresh.g > g[g.length - 1], '2. новая встреча — в полную силу', { fresh: r.fresh, last: g[g.length - 1] });
        check(/недавно уже было/.test(r.hint || ''), '2. подсказка в списке встреч: «недавно уже было — тепла прибавится меньше»', r.hint);
      } else {
        const g = r.gains.filter(x => x.ok).map(x => x.g);
        check(g.length >= 2 && g[g.length - 1] >= g[0] - .01, 'BASE: одинаковые встречи прибавляют одинаково', r.gains);
        check(!r.spark.f, 'BASE: влечение не входит в шанс симпатии', r.spark);
      }
      check(r.bad1.length === 0, '6. NaN нет (1–2)', r.bad1);
    }

    // ---------- 3. Ребёнок ----------
    {
      const k = await page(browser, { age: '0', seed: 27588 });
      const r3 = await ev(k.pg, () => {
        const out = {};
        __grow(10);
        __close();
        const K = mk('Друг', 50, { age: 10, g: 'm' }); K.age = 10;
        const t = plan(K, 'play255'); out.ok = finT(t);
        out.why = meetingWhy53(K, 'park255');
        mon(); mon();
        out.why2 = meetingWhy53(K, 'park255');
        // «Обозначить границу»
        const M = s.people.find(p => p.role === 'Мать' && p.alive) || mk('Мать', 70, { age: 40, g: 'f' });
        const D = s.people.find(p => p.role === 'Отец' && p.alive) || mk('Отец', 70, { age: 42, g: 'm' });
        const try1 = id => { __close(); timeBase.talk(id); const b = __btn(/^Обозначить границу$/); let clicked = false; if (b && !b.d) clicked = __click(/^Обозначить границу$/); __close(); return { b, clicked }; };
        out.b1 = try1(M.id);
        mon();
        out.b2 = try1(D.id);
        mon(); mon(); mon();
        out.b3 = try1(D.id);
        out.bad = __bad();
        return out;
      });
      if (r3.error) check(false, 'сценарий 3 без ошибок', r3.error);
      else {
        note('3. ' + JSON.stringify(r3));
        if (!BASE) {
          check(r3.ok && Array.isArray(r3.why) && r3.why.some(x => /Недавно уже виделись — снова можно с /.test(x)), '3. ребёнок: бесплатная встреча с тем же человеком — не чаще раза в 2 мес., причина с датой', r3.why);
          check(Array.isArray(r3.why2) && !r3.why2.some(x => /Недавно уже виделись/.test(x)), '3. через два месяца — снова можно', r3.why2);
          check(r3.b1.clicked && r3.b2.b && r3.b2.b.d && r3.b3.b && !r3.b3.b.d, '3. «Обозначить границу»: раз в 3 мес. (серая с датой, потом снова можно)', r3);
        } else check(r3.ok && !(r3.why || []).some(x => /Недавно уже/.test(x)), 'BASE: встречи ребёнка без паузы', r3.why);
        check(r3.bad.length === 0, '6. NaN нет (3)', r3.bad);
      }
      check(k.errors.length === 0, 'ошибок страницы нет (3)', k.errors.slice(0, 5));
      await k.ctx.close();
    }
    // ---------- 4. Безответная любовь ----------
    const r4 = await ev(pg, () => {
      const out = {};
      for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
      // человек влюблён, вы — нет
      const L = mk('Друг', 65, { trust: 65, aff: 70, age: 30, g: 'f' }); L.inner.desire = 90;
      let got = null;
      for (let i = 1; i <= 80 && !got; i++) {
        L.inner.desire = Math.max(L.inner.desire, 90); L.inner.affection = Math.max(L.inner.affection, 70); L.bond = Math.max(L.bond, 60);
        if (s.feel27587) delete s.feel27587.lw;
        const g = mon(); const q = g.find(x => /^love27587:/.test(x)); if (q) got = { q, i };
      }
      out.got = got;
      if (got) {
        const id = got.q.split(':')[1];
        const P = s.people.find(p => p.id === id);
        out.who = P === L;
        openQ({ type: 'love27587', id, t: s.clock.ticks });
        out.w = win();
        const rr = __rand(); __click(/^Мягко сказать, что вы друзья$/); out.rand = rr();
        out.after = { rec: s.log[0]?.title, no: P.no27584 && P.no27584.until - s.clock.ticks, d: P.inner.desire, ini: initiativeWhy68(P, 'date') };
        __close();
      }
      // вы влюблены без ответа
      const Q = mk('Друг', 60, { trust: 60, aff: 60, age: 31, g: 'f' }); Q.inner.desire = 10;
      let dates = 0;
      for (let i = 0; i < 4; i++) { Q.meetingAfter53 = 0; const t = plan(Q, 'dateWalk'); if (t) { finT(t); dates++; } }
      out.crush = JSON.parse(JSON.stringify(s.feel27587?.h?.[Q.id] || null));
      let cw = null;
      for (let i = 1; i <= 12 && !cw; i++) { const g = mon(); if (g.some(x => x.startsWith('crush27587:' + Q.id))) cw = i; }
      const h = s.feel27587?.h?.[Q.id];
      out.cw = cw; out.h = JSON.parse(JSON.stringify(h || null));
      if (cw && h) {
        delete h.w;
        openQ({ type: 'crush27587', id: Q.id, t: s.clock.ticks, r: h.ref });
        out.cwin = win();
        __click(/^Отпустить$/);
        out.cafter = { rec: s.log[0]?.title, h: JSON.parse(JSON.stringify(s.feel27587.h[Q.id] || null)) };
        __close();
        out.feel = (personSections42(Q) || []).find(x => x.title === 'Чувства') || null;
      }
      out.bad = __bad();
      return out;
    });
    if (r4.error) check(false, 'сценарий 4 без ошибок', r4.error);
    else {
      note('4. ' + JSON.stringify({ got: r4.got, after: r4.after, crush: r4.crush, cw: r4.cw, h: r4.h }));
      if (!BASE) {
        check(!!r4.got && r4.who, '4. человек влюблён, вы — нет: окно приходит само (ход месяца)', r4.got);
        check(r4.w && /^Больше, чем дружба\? · /.test(r4.w.title) && r4.w.labels.includes('Мягко сказать, что вы друзья') && r4.w.labels.includes('Позвать на свидание'), '4. окно «Больше, чем дружба? · Имя»: позвать, мягко сказать, сделать вид', r4.w);
        check(r4.after && /^Только дружба · /.test(r4.after.rec) && r4.after.no >= 20 && r4.after.ini, '4. «Мягко сказать»: запись «Только дружба», человек не зовёт на свидания', r4.after);
        check(r4.rand === 0, '6. окно и кнопка не тратят случайных чисел игры', r4.rand);
        check(r4.crush && r4.crush.v >= 28, '4. ваши чувства растут от свиданий', r4.crush);
        check(!!r4.cw && /^Не отпускает · /.test(r4.cwin?.title || '') && r4.cwin.labels.includes('Отпустить'), '4. вы влюблены без ответа (свидание без искры): окно «Не отпускает · Имя»', { cw: r4.cw, h: r4.h, w: r4.cwin });
        check(r4.cafter && /^Отпустили · /.test(r4.cafter.rec) && r4.cafter.h && r4.cafter.h.let != null, '4. «Отпустить» — запись «Отпустили · Имя»', r4.cafter);
      } else check(!r4.got, 'BASE: окна «Больше, чем дружба?» нет', r4.got);
      check(r4.bad.length === 0, '6. NaN нет (4)', r4.bad);
    }

    // ---------- 5. Пара на расстоянии ----------
    const r5 = await ev(pg, () => {
      const out = {};
      for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
      const P = mk('Партнер', 70, { trust: 70, aff: 70, age: 31, g: 'f', strain: 10 }); P.partnerSince = s.year - 1; P.cohabit = false;
      const far = (cities[s.country] || []).find(c => c !== residenceCity());
      P.city18 = far;
      ensureRelations();
      out.far = far; out.cur = currentPartner()?.id === P.id;
      const st = [];
      let got = null;
      for (let i = 1; i <= 16 && !got; i++) {
        const g = mon(); st.push(Math.round(P.inner.strain));
        if (g.some(x => x.startsWith('dist27587:' + P.id))) got = i;
        P.inner.strain = Math.min(P.inner.strain, 40);
      }
      out.st = st; out.got = got; out.d = JSON.parse(JSON.stringify(s.feel27587?.d || null));
      out.rare = s.log.some(e => /^Видимся редко · /.test(e.title || ''));
      if (got) {
        try { distanceMenu27543(P.id); out.menu = win().text; } catch (e) { out.menuErr = String(e); }
        __close();
        openQ({ type: 'dist27587', id: P.id, t: s.clock.ticks });
        out.w = win();
        out.btn = __btn(/^Ещё год на расстоянии$/);
        const res = persuade27586(P, 'apart87', { key: String(s.feel27587.d.f) });
        out.res = { yes: res.yes, comp: res.comp, out: res.out };
        const rr = __rand(); __click(/^Ещё год на расстоянии$/); out.rand = rr();
        out.after = { rec: s.log[0]?.title, next: s.feel27587.d.next - s.clock.ticks };
        __close();
      }
      // со звонками напряжение от расстояния не растёт
      const st2 = [];
      if (s.feel27587?.d) { s.feel27587.d.next = s.clock.ticks + 50; }
      for (let i = 0; i < 4; i++) { const s0 = P.inner.strain; P.contactTick05 = s.clock.ticks; P.personalLast27527 = s.clock.ticks; if (s.feel27587?.d) s.feel27587.d.seen = s.clock.ticks; mon(); st2.push(Math.round((P.inner.strain - s0) * 10) / 10); }
      out.st2 = st2;
      const A = SNAP(); render(); out.render = SNAP() === A;
      out.bad = __bad();
      return out;
    });
    if (r5.error) check(false, 'сценарий 5 без ошибок', r5.error);
    else {
      note('5. ' + JSON.stringify({ far: r5.far, cur: r5.cur, st: r5.st, got: r5.got, d: r5.d, res: r5.res, after: r5.after, st2: r5.st2 }));
      if (!BASE) {
        check(r5.cur && r5.st.length >= 3 && r5.st[r5.st.length - 1] > r5.st[0], '5. пара на расстоянии без встреч: напряжение растёт', r5.st);
        check(r5.rare, '5. запись «Видимся редко · Имя»');
        check(r5.got >= 11 && r5.got <= 14, '5. через год — окно «Год на расстоянии · Имя»', r5.got);
        check(/Решать, как дальше/.test(r5.menu || ''), '5. «Общение · Имя»: сколько уже врозь и когда решать', r5.menu);
        check(r5.w && /^Год на расстоянии · /.test(r5.w.title) && r5.w.labels.includes('Съехаться · решить, кто к кому') && r5.w.labels.includes('Расстаться'), '5. окно: съехаться, ещё год, расстаться', r5.w);
        check(r5.btn && r5.btn.t.includes('согласится — ' + Math.round(r5.res.yes * 100) + '%'), '5. «Ещё год»: число на кнопке — шанс уговора 275.86', { b: r5.btn, r: r5.res });
        const ok = r5.res.out === 'yes' ? /^Ещё год на расстоянии · /.test(r5.after.rec) && r5.after.next === 12
          : r5.res.out === 'comp' ? /^Ещё год на расстоянии · /.test(r5.after.rec) && r5.after.next === 6
            : /^Так больше не может · /.test(r5.after.rec) && r5.after.next === 3;
        check(ok, '5. исход = бросок (год / полгода / «так больше не может»)', { r: r5.res, a: r5.after });
        check(r5.rand === 0, '6. окно пары на расстоянии не тратит случайных чисел игры', r5.rand);
        check(r5.st2.every(x => x <= .5), '5. звонки и встречи держат: напряжение от расстояния не растёт', r5.st2);
      } else check(!r5.got, 'BASE: окна «Год на расстоянии» нет', r5.got);
      check(r5.render, '6. отрисовка не пишет');
      check(r5.bad.length === 0, '6. NaN нет (5)', r5.bad);
    }
    check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 5));
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
