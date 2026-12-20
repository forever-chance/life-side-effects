// Проверки сборки 275.85 «Тайное и последствия» (fixes27585-data.js, fixes27585.js, fixes27585-win.js).
//   node tools/verify27585_secrets.js            — с индексом цен 294
//   INF=off node tools/verify27585_secrets.js    — без индекса
//   BASE=1 — index.html без fixes27585*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, text_audit; без Math.random и lookbehind; записи и классы — в director277-data.js.
//  1. P1: случайная регулярная связь — журнал, слот не перезаписывается, раскрытие не отодвигается навсегда.
//  2. P1: партнёр знает о связи, а она идёт — детей, брак, «съехаться» не предлагает, напряжение не ниже порога, ультиматум.
//  3. P1: тайный партнёр стал основным — не тайный, ревность не считает дважды; связь без основного партнёра — «Больше не тайна».
//  4. Подозрение: три скрытые связи — первый вопрос через 4–12 мес.; окно «Вопрос», «Соврать» — число = исход.
//  5. Раскрытие: одно окно на все связи, все имена; «Попросить прощения» — число = исход.
//  6. Ультиматум: срок; выполнили — запись; не выполнили — уход; пункт «Ожидают ответа».
//  7. Связи партнёра: правда, «Прямой вопрос», окно «Правда».
//  8. Беременность на стороне: шанс за раз, ребёнок живёт у мамы, алименты делом 275.81 (строка = списание).
//  9. Героиня: «Растить как общего» — кровь другого; прерывание по закону страны.
// 10. Ребёнок из прошлого: человек — только когда узнали; «Встретиться и признать» — ребёнок у мамы.
// 11. Тест на отцовство: «не ваш» — «Остаться отцом», «Оспорить» серая, если ребёнок живёт с вами.
// 12. Договорённость и открытые отношения: в открытых тайны нет.
// 13. Миграция старого сохранения: слот, раскрытая идущая связь — отложенный разговор с ультиматумом.
// 14. Случайные числа игры не тратятся, отрисовка не пишет, NaN нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27585(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27580, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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


const mkPrelude = () => {
  window.mk = (role, bond, o = {}) => { const p = __person(role, bond, o.age ?? 32, o.g || 'f'); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); if (o.trust != null) p.inner.trust = o.trust; if (o.strain != null) p.inner.strain = o.strain; if (o.aff != null) p.inner.affection = o.aff; if (o.traits) { p.character43 = p.character43 || {}; p.character43.ids = o.traits; } return p; };
  window.H85 = k => h2752('27585|' + k);
  window.mon = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const got = (s.pending || []).map(q => q.type + ':' + (q.id || '')); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return got; };
  window.meet = (p, kind = 'benefits') => { const t = task16('meeting53', 'Встреча · ' + p.name, 1, { person53: p.id, meeting53: kind, home53: s.country, city53: residenceCity(), startCostRatio: 0 }, 2); if (!t) return 'no task'; t.progress = t.duration; try { finishTask(t); } catch (e) { return String(e); } return t.state; };
  window.side = (P, Z) => { saveSideRelationships63([...activeSideRelationships63(), { partnerId: P.id, otherId: Z.id, startedTick: s.clock.ticks, discovered: false }]); return sideRelationship63(Z.id); };
  window.win = () => ({ title: document.querySelector('#modal h2')?.textContent || '', text: __modal(), labels: __labels() });
  window.btnText = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { t: b.textContent, d: !!b.disabled } : null; };
  window.openQ = q => { s.pending.unshift(q); resolvePending(); };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27585*.js' : 'код: fixes27585*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes27585-data.js'), j = order.indexOf('fixes27585.js'), k = order.indexOf('forks306.js'), sk = order.indexOf('skills318.js');
      const w = order.indexOf('fixes27585-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || d > sk && j === d + 1 && k > j && ORD.tail(order, j, k), '0. fixes27585-data.js и fixes27585.js — после pedagogy319*.js, перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      check(BASE || w > 0 && w < g && w > order.indexOf('fixes27571-win.js'), '0. fixes27585-win.js — до gate277b.js', { w, g });
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || ['fixes27585.js', 'fixes27585-data.js', 'fixes27585-win.js'].every(f => off.includes(f)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту');
      check(BASE || /life-offline-(317\.(4[8-9]|[5-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.48 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(4[8-9]|[5-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js — ?v 317.48 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27585-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27585-data\.js'/.test(ta), '0. fixes27585-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['fixes27585.js', 'fixes27585-win.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит (свой генератор только подменяет Math.random на время), без lookbehind');
      check(BASE || /fixes27585/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.85/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27585_secrets/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /sus27585:'answer'/.test(dd) && /preg27585:'must'/.test(dd) && /ult27585:'ordinary'/.test(dd) && /Секрет перестал быть секретом\|Измена/.test(dd) && /secrets85:\{/.test(dd), '0. классы окон, пунктов, записей и частота — строками в director277-data.js');
    }

    // ---------- Взрослый мужчина: 1–8, 10–14 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'm' });
      await pg.evaluate(mkPrelude);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 32 });
        s.orientation = 'hetero';
        s.people.filter(p => p.role === 'Партнер').forEach(p => p.alive = false);
        ensureRelations(); s.familyLife.contraception = true;
        // ---- 1. Случайная связь: журнал, слот не перезаписывается, раскрытие приходит ----
        const P = mk('Партнер', 70, { trust: 70, strain: 10, aff: 70 }); P.partnerSince = s.year - 3; P.cohabit = true;
        const X = mk('Знакомый', 60, { aff: 70 });
        out.m1 = [];
        let revealed = null, asked = null;
        for (let i = 0; i < 40 && !revealed; i++) {
          if (i % 2 === 0) out.m1.push(meet(X, 'benefits'));
          const got = mon();
          if (!asked && got.some(x => x.startsWith('sus27585'))) asked = i + 1;
          if (s.log.some(e => /^Секрет перестал быть секретом · /.test(e.title))) revealed = i + 1;
        }
        out.p1 = { revealed, asked, slot: s.familyLife.affair, fl: (s.secret27585?.fl || []).length, sus: P.sus27585, know: !!P.know27585 };
        // ---- 2. P1-2: партнёр знает о связи, она идёт ----
        const P2 = P.role === 'Партнер' ? P : mk('Партнер', 70, { trust: 60, strain: 10, aff: 70 });
        if (P2 !== P) { P2.partnerSince = s.year - 3; P2.cohabit = true; }
        const Z = mk('Знакомый', 60, { aff: 70 });
        const L = side(P2, Z);
        L.k27585 = 1; P2.know27585 = { t: s.clock.ticks, how: 'old', ids: [Z.id], n: 1, react: 'talk' };
        P2.inner.strain = 5;
        out.p2 = { why: ['children', 'marry', 'cohabit'].map(k => initiativeWhy68(P2, k)) };
        s.pending = []; queueOnce({ type: 'npcChildren', id: P2.id }); out.p2.npc = s.pending.filter(q => q.type === 'npcChildren').length;
        const g2 = mon();
        out.p2.after = { strain: P2.inner.strain, ult: (s.secret27585?.ult || []).filter(u => u.pid === P2.id).map(u => [u.kind, u.st, u.until - s.clock.ticks]), q: g2 };
        // Пункт «Ожидают ответа» по ультиматуму, срок — вышел: связь идёт — уход (или «без последствий»).
        out.p2.item = decisionItems24().filter(i => i.ref?.kind === 'ult27585').map(i => i.title + ' — ' + i.note);
        const u = (s.secret27585?.ult || []).find(u => u.pid === P2.id);
        for (let i = 0; i < 3; i++) mon();
        out.p2.end = { st: u?.st, role: P2.role, rec: s.log.find(e => /^(Расставание|Ультиматум без последствий) · /.test(e.title))?.title || null };
        // ---- 3. P1-3: связь пережила расставание; тайный партнёр стал основным ----
        for (const q of s.people) if (q.role === 'Партнер') q.role = 'Бывший партнер';
        const P3 = mk('Партнер', 70); P3.partnerSince = s.year - 2;
        const Y = mk('Знакомый', 60, { aff: 70 }); side(P3, Y);
        const Y2 = mk('Знакомый', 60, { aff: 70 }); side(P3, Y2);
        try { endPair27579(P3, 'player'); } catch (e) { out.e3 = String(e); }
        const g3 = mon();
        out.p3 = { free: g3.filter(x => x.startsWith('free27585')).length };
        // человек стал партнёром любым путём (окно romance clock.js)
        Y.role = 'Партнер'; Y.partnerSince = s.year;
        let err = null; try { jealousyMonth255(); } catch (e) { err = String(e); }
        mon();
        out.p3.y = { side: !!sideRelationship63(Y.id), label: typeof relationshipLabel255 === 'function' ? relationshipLabel255(Y) : null, err, auto: s.log.some(e => e.title === 'Больше не тайна · ' + Y.name) };
        // окно «Больше не тайна»: кнопки и число
        s.pending = [];
        Y.role = 'Бывший партнер'; for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const Y3 = mk('Знакомый', 60, { aff: 70 }); Y3.romance18 = { dates: 3, mutual: true, after: 0 };
        saveSideRelationships63([{ partnerId: 'nobody', otherId: Y3.id, startedTick: s.clock.ticks - 5, discovered: false }]);
        openQ({ type: 'free27585', id: Y3.id, t: s.clock.ticks });
        out.p3.win = win();
        out.p3.hint = btnText(/^Стать парой$/);
        out.p3.click = __click(/^Стать парой$/);
        __close();
        out.p3.res = { side: !!sideRelationship63(Y3.id), role: Y3.role };
        // ---- 4. Подозрение: три скрытые связи — первый вопрос ----
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        out.p4 = [];
        for (let k = 0; k < 6; k++) {
          for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
          try { saveSideRelationships63([]); } catch (e) {}
          const P4 = mk('Партнер', 65, { trust: 60, strain: 10, aff: 65, traits: [] }); P4.partnerSince = s.year - 3; P4.cohabit = k % 2 === 0;
          for (let j = 0; j < 3; j++) { const W = mk('Знакомый', 60, { aff: 70 }); side(P4, W); }
          let first = null;
          for (let i = 1; i <= 24 && first == null; i++) {
            for (const l of activeSideRelationships63()) { const W = person85(l.otherId); if (W && i % 2) W.contactTick05 = s.clock.ticks; }
            const got = mon(); if (got.some(x => x.startsWith('sus27585') || x.startsWith('reveal27585'))) first = i;
            if (P4.know27585) first = first ?? i;
          }
          out.p4.push(first);
        }
        // окно «Вопрос»: «Соврать» — число = исход
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        try { saveSideRelationships63([]); } catch (e) {}
        const P5 = mk('Партнер', 65, { trust: 60, strain: 10, aff: 65 }); P5.partnerSince = s.year - 3;
        const W5 = mk('Знакомый', 60); side(P5, W5); P5.sus27585 = { v: 40 };
        const q5 = { type: 'sus27585', id: P5.id, t: s.clock.ticks };
        openQ(q5);
        out.p5 = { win: win(), lie: btnText(/^Соврать$/) };
        const odds = typeof lieOdds85 === 'function' ? lieOdds85(P5) : null, roll = H85('lie|' + P5.id + '|' + q5.t);
        const v0 = P5.sus27585.v;
        const rr = __rand(); __click(/^Соврать$/); out.p5.rand = rr(); __close();
        out.p5.res = { odds, roll, v0, v1: P5.sus27585.v, believed: s.log[0]?.title };
        // ---- 5. Раскрытие: все имена, «Попросить прощения» — число = исход ----
        const W6 = mk('Знакомый', 60); side(P5, W6);
        const snapR = SNAP();
        const rv = reveal85(P5, 'noticed');
        /* 365: при ярости и уходе (react 'rage', left) за записью раскрытия сразу идёт «Расставание» — запись раскрытия ищем среди новых, а не s.log[0] (исход зависит от тика: с индексом 294 и без он разный) */
        const e6 = s.log.slice(0, 4).find(e => /^Секрет перестал быть секретом · /.test(e?.title || '')) || s.log[0];
        out.p6 = { rv, rec: e6?.title + ' | ' + e6?.text, names: [W5.name, W6.name].every(n => (e6?.text || '').includes(n)), left: !!(rv && rv.left) };
        const qR = s.pending.find(q => q.type === 'reveal27585');
        if (qR) {
          s.pending = [qR]; resolvePending();
          out.p6.win = win(); out.p6.sorry = btnText(/^Попросить прощения и закончить$/);
          const pr = stay85(P5, qR.react), r2 = H85('stay|' + P5.id + '|' + qR.t + '|sorry');
          __click(/^Попросить прощения и закончить$/); __close();
          out.p6.res = { pr, r2, role: P5.role, links: activeSideRelationships63().filter(l => l.partnerId === P5.id).length };
        }
        // ---- 7. Связь партнёра ----
        for (const q of s.people) if (q.role === 'Партнер') q.alive = false;
        const P7 = mk('Партнер', 65, { trust: 60, strain: 10, aff: 65 }); P7.partnerSince = s.year - 3; P7.cohabit = true;
        P7.aff27585 = { t0: s.clock.ticks - 2, end: s.clock.ticks + 6, kind: 'long', where: 'work', known: 0 };
        s.secret27585.sus[P7.id] = 40;
        out.p7 = { cands: (candidateList2771() || []).filter(c => /27585$/.test(c.src)).map(c => c.src) };
        heard85(P7, 'confess');
        const qh = s.pending.find(q => q.type === 'heard27585');
        out.p7.rec = s.log[0]?.title + ' | ' + s.log[0]?.text;
        if (qh) { s.pending = [qh]; resolvePending(); out.p7.win = win(); __click(/^Простить$/); __close(); }
        out.p7.res = { known: P7.aff27585.known, end: P7.aff27585.end - s.clock.ticks, rec: s.log[0]?.title };
        // «Прямой вопрос» без связи — ответ, запись
        delete P7.aff27585;
        try { askMenu85(P7); } catch (e) { out.e7 = String(e); }
        out.p7.ask = s.log[0]?.title; __close();
        out.bad = __bad();
        return out;
      });
      if (r.error) { check(false, 'взрослый мужчина: выполнение', r.error); }
      else {
        check(BASE || r.p1.slot == null && r.p1.fl >= 2, '1. P1: близость — в журнал, один слот s.familyLife.affair не пишется', r.p1);
        check(BASE || r.p1.revealed != null || r.p1.asked != null, '1. P1: регулярная связь не остаётся тайной навсегда — вопрос или раскрытие приходят', r.p1);
        note('связь раз в 2 мес.: вопрос через ' + r.p1.asked + ' мес., раскрытие через ' + r.p1.revealed + ' мес.');
        check(BASE || r.p2.why.every(Boolean) && r.p2.npc === 0, '2. P1: пока известная связь идёт — детей, брак, «съехаться» не предлагает', r.p2);
        check(BASE || r.p2.after.strain >= 40 && r.p2.after.ult.length === 1 && r.p2.after.q.some(x => x.startsWith('ult27585')), '2. P1: напряжение не ниже порога, приходит ультиматум со сроком', r.p2.after);
        check(BASE || r.p2.item.length === 1 || r.p2.after.q.length, '2. пункт «Ожидают ответа» по ультиматуму', r.p2.item);
        check(BASE || r.p2.end.st === 'fail' && r.p2.end.rec, '2. срок вышел, связь идёт — уход или «без последствий»', r.p2.end);
        check(BASE || r.p3.free === 2 && !r.e3, '3. связи пережили расставание — «Больше не тайна» в очередь (две)', r.p3);
        check(BASE || !r.p3.y.side && r.p3.y.label !== 'Тайный партнёр' && !r.p3.y.err && r.p3.y.auto, '3. P1: тайный партнёр стал основным — не тайный, ревность не падает', r.p3.y);
        check(BASE || /^Больше не тайна · /.test(r.p3.win.title) && /«Да» — \d+%/.test(r.p3.hint?.t || '') && !r.p3.res.side, '3. окно «Больше не тайна»: «Стать парой» с числами, связь снята', r.p3);
        const med = r.p4.filter(x => x != null).sort((a, b) => a - b);
        check(BASE || med.length >= 4 && med[Math.floor(med.length / 2)] >= 3 && med[Math.floor(med.length / 2)] <= 12, '4. три скрытые связи — первый вопрос медианно через 4–12 мес.', r.p4);
        note('три связи, первый вопрос (мес.): ' + r.p4.join(', '));
        check(BASE || /^Вопрос · /.test(r.p5.win.title) && /Поверит: \d+%/.test(r.p5.lie?.t || '') && r.p5.rand === 0, '4. окно «Вопрос»: «Соврать» с шансом, Math.random не тратится', r.p5);
        check(BASE || (r.p5.res.roll < r.p5.res.odds) === (r.p5.res.v1 < r.p5.res.v0), '4. «Соврать»: исход = бросок', r.p5.res);
        check(BASE || r.p6.names && /^Секрет перестал быть секретом · /.test(r.p6.rec), '5. раскрытие: одна запись, все имена', r.p6);
        check(BASE || !r.p6.res || (r.p6.res.r2 < r.p6.res.pr) === (r.p6.res.role === 'Партнер') && r.p6.res.links === 0, '5. «Попросить прощения»: связи закончились, исход = число на кнопке', r.p6);
        check(BASE || r.p7.cands.includes('sus27585'), '7. мысль «опять задерживается» при связи партнёра', r.p7.cands);
        check(BASE || /^Измена · /.test(r.p7.rec) && r.p7.win && /^Правда · /.test(r.p7.win.title) && r.p7.res.end <= 0, '7. правда о партнёре: запись, окно «Правда», «Простить» — связь кончилась', r.p7);
        check(BASE || /^Прямой вопрос · /.test(r.p7.ask || ''), '7. «Прямой вопрос» без связи — ответ записью', r.p7.ask);
        check(!r.bad.length, '14. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'взрослый мужчина: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Взрослый мужчина: 6, 8, 10–14 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'm', seed: 27585 });
      await pg.evaluate(mkPrelude);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 33 });
        s.orientation = 'hetero';
        s.people.filter(p => p.role === 'Партнер').forEach(p => p.alive = false);
        ensureRelations();
        // ---- 13. Миграция старого сохранения ----
        const P = mk('Партнер', 70, { trust: 60, strain: 10, aff: 70 }); P.partnerSince = s.year - 4; P.cohabit = true;
        const X = mk('Знакомый', 60), Z = mk('Знакомый', 60), Q = mk('Знакомый', 60);
        s.familyLife.affair = { partnerId: P.id, otherId: X.id, due: s.clock.ticks + 2 };
        s.familyLife.sideRelationships63 = [{ partnerId: P.id, otherId: Z.id, startedTick: s.clock.ticks - 40, discovered: true }, { partnerId: 'old-ex', otherId: Q.id, startedTick: s.clock.ticks - 50, discovered: false }];
        s.familyLife.sideDiscoveries63 = [{ partnerId: P.id, otherId: Z.id, due: s.clock.ticks - 30 }];
        delete s.secret27585;
        const g13 = mon();
        out.m13 = { slot: s.familyLife.affair, fl: (s.secret27585?.fl || []).map(f => f.k), links: activeSideRelationships63().map(l => [l.otherId === Z.id, !!l.k27585]), disc: (s.familyLife.sideDiscoveries63 || []).length, ult: (s.secret27585?.ult || []).map(u => u.kind + ':' + u.st), rec: s.log.some(e => e.title === 'Отложенный разговор · ' + P.name), g13 };
        // ---- 6. Ультиматум: привычка — выполнили ----
        s.secret27585.ult = []; P.know27585 = null; saveSideRelationships63([]); P.inner.strain = 20;
        const H = habits78(); H.drink.strength = 3; delete H.drink.mode; H.drink.used = s.clock.ticks - 1;
        const u = makeUlt85(P, 'habit', { f: 'drink' });
        const qU = s.pending.find(q => q.type === 'ult27585');
        s.pending = [qU]; resolvePending();
        out.m6 = { win: win(), u: !!u };
        __click(/^Бросить · режим «Пауза»$/); __close();
        out.m6.mode = H.drink.mode;
        out.m6.item = decisionItems24().filter(i => i.ref?.kind === 'ult27585').length;
        for (let i = 0; i < 3; i++) mon();
        out.m6.st = u.st; out.m6.rec = s.log.some(e => e.title === 'Ультиматум выполнен · ' + P.name);
        // ---- 12. Договорённость и открытые отношения ----
        s.secret27585.ult = [];
        P.inner.strain = 10;
        personDetail(P.id);
        out.m12 = { btn: !!document.querySelector('#modal [data-k27585="pact"]') };
        __close();
        pactMenu85(P.id);
        out.m12.win = win();
        __close();
        const V = mk('Знакомый', 60, { traits: ['trait-16'] });
        out.m12.loyal = (() => { const L = mk('Партнер', 60, { traits: ['trait-16'] }); L.partnerSince = s.year - 3; const w = openWhy85(L); L.alive = false; return w; })();
        P.pact27585 = { k: 'open', t: s.clock.ticks, by: 'player' };
        for (let j = 0; j < 3; j++) side(P, mk('Знакомый', 60));
        const g12 = []; for (let i = 0; i < 12; i++) g12.push(...mon());
        out.m12.open = { q: g12.filter(x => /27585/.test(x)), sus: P.sus27585?.v || 0, know: !!P.know27585, role: P.role };
        saveSideRelationships63([]); delete P.pact27585;
        // ---- 8. Беременность на стороне ----
        s.familyLife.contraception = false;
        const W = mk('Знакомый', 60, { age: 26 });
        let n = 0; const base = pregnant85; pregnant85 = function (...a) { n++; };
        for (let i = 0; i < 60; i++) { s.clock.ticks++; try { pregRoll85(W, 'ons'); } catch (e) { out.e8 = String(e); } }
        pregnant85 = base;
        out.m8 = { n, af: [ageF85(25), ageF85(40), ageF85(46)], cfg: [cfg27585.preg.none, cfg27585.preg.with] };
        // окно «Новость» → «Помогать деньгами» → ребёнок у мамы, алименты делом 275.81
        P.alive = false;
        const M = mk('Знакомый', 60, { age: 27 });
        const qn = { type: 'preg27585', id: M.id, side: 'm', kind: 'ons', t: s.clock.ticks, dec: 'keep', pid: null };
        openQ(qn);
        out.m8.win = win();
        __click(/^Понятно$/); __close();
        planMenu85(M, qn.t);
        out.m8.plan = win(); out.m8.money = btnText(/^Помогать деньгами, жить отдельно$/);
        __click(/^Помогать деньгами, жить отдельно$/); __close();
        out.m8.kb = (s.secret27585.kb || []).map(b => b.plan + ':' + (b.due - s.clock.ticks));
        out.m8.before = s.people.filter(p => p.side27585).length;
        for (let i = 0; i < 10; i++) mon();
        const K = s.people.find(p => p.side27585 && p.side27585.mom === M.id);
        out.m8.kid = K ? { role: K.role, par: K.birth49?.parents, w: typeof with27581 === 'function' ? with27581(K)?.id === M.id : null, local: typeof childLocal55 === 'function' ? childLocal55(K) : null } : null;
        const c = s.div27581?.c?.[M.id];
        out.m8.case = c ? { st: c.st, w: c.w === M.id, kids: c.kids.length } : null;
        const L = lines27514();
        const row = (L.out || []).find(x => x.id === 'alim27581:' + M.id);
        out.m8.row = row ? row.v : null;
        const z = c ? alimCase27581(M.id, c) : null; out.m8.z = z ? z.out : null;
        const cash0 = s.cash; mon(); out.m8.paid = c ? c.paid === s.clock.ticks : null;
        out.m8.rec = s.log.find(e => /^Ребёнок родился · /.test(e.title))?.title || null;
        // «Не признавать» → суд → тест → признан
        const M2 = mk('Знакомый', 60, { age: 28 });
        s.secret27585.kb.push({ mother: M2.id, t0: s.clock.ticks - 9, due: s.clock.ticks, plan: 'deny', g: 'm', court: true });
        for (let i = 0; i < 4; i++) mon();
        out.m8.court = s.log.find(e => /^Суд об отцовстве · /.test(e.title))?.text || null;
        // ---- 10. Ребёнок из прошлого ----
        const M3 = mk('Знакомый', 50, { age: 40 });
        s.secret27585.past.push({ mother: M3.id, t: s.clock.ticks - 9 - 144, born: s.clock.ticks - 144, g: 'f', at: s.clock.ticks, st: 'wait' });
        const n0 = s.people.length;
        const g10 = mon();
        const C10 = s.people.slice(n0).find(p => p.side27585?.past);
        out.m10 = { q: g10.filter(x => x.startsWith('past27585')).length, kid: C10 ? { role: C10.role, age: C10.age, par: [...(C10.birth49?.parents || [])] } : null };
        if (C10) {
          openQ({ type: 'past27585', id: C10.id, kind: 'mom', t: s.clock.ticks, Q: 'тест', mom: M3.id });
          out.m10.win = win();
          __click(/^Встретиться и признать$/); __close();
          out.m10.after = { role: C10.role, par: C10.birth49?.parents, w: typeof with27581 === 'function' ? with27581(C10)?.id === M3.id : null };
        }
        // ---- 11. Тест на отцовство: «не ваш», ребёнок живёт с вами ----
        const P11 = mk('Партнер', 70); P11.partnerSince = s.year - 6; P11.cohabit = true;
        const K11 = __kid(4, 'm', P11); K11.blood27585 = 'other';
        testMenu85(K11.id); out.m11 = { menu: win() }; __close();
        s.secret27585.test.push({ cid: K11.id, mom: P11.id, t: s.clock.ticks, due: s.clock.ticks + 1, mode: 'priv' });
        const g11 = mon();
        out.m11.q = g11.filter(x => x.startsWith('test27585')).length;
        out.m11.rec = s.log.find(e => /^Тест на отцовство · /.test(e.title))?.text || null;
        openQ({ type: 'test27585', id: K11.id, tid: s.clock.ticks, yes: 0, mom: P11.id });
        out.m11.win = win(); out.m11.contest = btnText(/^Оспорить в суде$/);
        __click(/^Остаться отцом · /); __close();
        out.m11.after = { par: K11.birth49?.parents, rec: s.log[0]?.title };
        // ---- 5б. Реакция по характеру, тайный партнёр, беременность партнёрши ----
        const P5b = mk('Партнер', 60, { traits: ['trait-19', 'trait-05'] }); P5b.partnerSince = s.year - 3;
        out.m5b = { rage: react85(P5b, 'noticed', 'x1'), conf: [1, 2, 3, 4, 5, 6].map(i => react85(P5b, 'confess', 'x' + i)).filter(x => x === 'rage').length };
        P5b.alive = false;
        const L5 = mk('Знакомый', 60); const P5c = mk('Партнер', 60); P5c.partnerSince = s.year - 3; side(P5c, L5);
        openQ({ type: 'lover27585', id: L5.id, kind: 'ult', t: s.clock.ticks, Q: '«Выбирай.»' });
        out.m5b.lover = win(); __close();
        P5c.childrenWish = 'yes';
        openQ({ type: 'unexpectedPregnancy', id: P5c.id });
        out.m5b.up = win(); __close();
        saveSideRelationships63([]); P5c.alive = false;
        // ---- 14. Случайные числа и отрисовка ----
        const Ps = mk('Знакомый', 60); side(P11, Ps); P11.sus27585 = { v: 20 };
        const rr = __rand(); try { month85(); } catch (e) { out.e14 = String(e); } out.m14 = { rand: rr() };
        s.pending = []; __close(); render(); personDetail(P11.id); __close(); render();
        const snap = SNAP(); render(); personDetail(P11.id); __close(); pactMenu85(P11.id); __close(); decisionItems24(); candidateList2771();
        out.m14.d = __diff(snap, SNAP());
        out.bad = __bad();
        return out;
      });
      if (r.error) { check(false, 'взрослый мужчина 2: выполнение', r.error); }
      else {
        check(BASE || r.m13.slot == null && r.m13.fl.includes('old') && r.m13.disc === 0, '13. миграция: слот — в журнал, очередь раскрытий снята', r.m13);
        check(BASE || r.m13.links.length === 1 && r.m13.links[0][0] && r.m13.links[0][1] && r.m13.rec && r.m13.ult.some(x => /^affair:/.test(x)), '13. миграция: связь чужой пары снята тихо; раскрытая идущая — «Отложенный разговор» и ультиматум', r.m13);
        check(BASE || /^Ультиматум · /.test(r.m6.win.title) && r.m6.win.labels.includes('Бросить · режим «Пауза»') && /Срок: до конца /.test(r.m6.win.text), '6. окно ультиматума: что нужно, срок, прямое действие', r.m6.win);
        check(BASE || r.m6.mode === 'pause' && r.m6.item === 1 && r.m6.st === 'done' && r.m6.rec, '6. «Бросить» — режим «Пауза», пункт «Ожидают ответа», в срок — «Ультиматум выполнен»', r.m6);
        check(BASE || r.m12.btn && /^Договорённость · /.test(r.m12.win.title) && r.m12.win.labels.includes('Предложить открытые отношения'), '12. карточка партнёра — «Договорённость · Имя»', r.m12);
        check(BASE || /только вдвоём/.test(r.m12.loyal || ''), '12. «Верный» — открытые отношения недоступны, причина', r.m12.loyal);
        check(BASE || !r.m12.open.q.length && !r.m12.open.know && r.m12.open.sus === 0, '12. открытые отношения: связи не тайна — ни вопросов, ни раскрытий', r.m12.open);
        check(BASE || r.m8.n <= 8 && r.m8.af[0] === 1 && r.m8.af[1] < .5 && r.m8.af[2] === 0 && r.m8.cfg[0] <= .05, '8. шанс беременности за раз — несколько процентов (было 30%), с возрастом ниже', r.m8);
        note('60 близостей без контрацепции, 26 лет: беременностей ' + r.m8.n);
        check(BASE || /^Новость · /.test(r.m8.win.title) && /^Новость · /.test(r.m8.plan.title) && /Алименты/.test(r.m8.money?.t || ''), '8. окно «Новость» и выбор: «Помогать деньгами» с суммой', { w: r.m8.win, p: r.m8.plan });
        check(BASE || r.m8.kid && r.m8.kid.role === 'Ребенок' && r.m8.kid.w === true && r.m8.kid.local === false && r.m8.case?.w, '8. ребёнок родился и живёт у мамы (дело 275.81), не с вами', r.m8);
        check(BASE || r.m8.row != null && Math.abs(r.m8.row - r.m8.z) < 1 && r.m8.paid, '8. алименты: строка «Финансов» = расчёт дела, списание в месяце', r.m8);
        check(BASE || /Отцовство подтверждено/.test(r.m8.court || ''), '8. «Не признавать» — суд, тест, отцовство подтверждено', r.m8.court);
        check(BASE || r.m10.q === 1 && r.m10.kid && r.m10.kid.role === 'Знакомство' && r.m10.kid.age === 12 && !r.m10.kid.par.includes('player'), '10. ребёнок из прошлого: человек заводится, когда о нём узнали, — пока не ваш', r.m10);
        check(BASE || r.m10.after && r.m10.after.role === 'Ребенок' && r.m10.after.par.includes('player') && r.m10.after.w === true, '10. «Встретиться и признать» — ваш ребёнок, живёт у мамы', r.m10);
        check(BASE || /Согласие на тест · /.test(r.m11.menu.labels.join('|')), '11. тест в Германии — с согласием мамы', r.m11.menu.labels);
        check(BASE || r.m11.q === 1 && /вы не отец/.test(r.m11.rec || ''), '11. результат теста — запись и окно', r.m11);
        check(BASE || r.m11.contest?.d && r.m11.after.par.includes('player') && /^Остаётесь отцом · /.test(r.m11.after.rec || ''), '11. «не ваш»: «Оспорить» серая (ребёнок живёт с вами), «Остаться отцом»', r.m11);
        check(BASE || r.m5b.rage === 'rage' && r.m5b.conf === 0, '5. реакция по характеру: конфликтный и импульсивный — ярость; после признания — не ярость', r.m5b);
        check(BASE || /^Ультиматум · /.test(r.m5b.lover.title) && r.m5b.lover.labels.includes('Попросить ещё время') && r.m5b.lover.labels.includes('Закончить тайные отношения'), '6. ультиматум тайного партнёра', r.m5b.lover);
        check(BASE || /^Разговор о беременности · /.test(r.m5b.up.title) && r.m5b.up.labels.includes('Растить вместе') && !/в этой модели/.test(r.m5b.up.text), '8. беременность партнёрши — без «этой модели»', r.m5b.up);
        check(BASE || r.m14.rand === 0, '14. месяц тайного случайных чисел игры не тратит', r.m14);
        check(BASE || !r.m14.d.length, '14. отрисовка, карточка, окно договорённости, пункты и мысли ничего не пишут', r.m14.d);
        check(!r.bad.length, '14. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'взрослый мужчина 2: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Героиня ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 27586 });
      await pg.evaluate(mkPrelude);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 30 });
        s.orientation = 'hetero';
        s.people.filter(p => p.role === 'Партнер').forEach(p => p.alive = false);
        ensureRelations();
        const P = mk('Партнер', 70, { g: 'm' }); P.partnerSince = s.year - 3; P.cohabit = true;
        const K = mk('Знакомый', 60, { g: 'm' });
        const q = { type: 'preg27585', id: K.id, side: 'f', kind: 'ons', t: s.clock.ticks, two: true, blood: K.id, pid: P.id };
        openQ(q);
        out.win = win();
        __click(/^Растить как общего · /); __close();
        out.birth = s.familyLife.birth ? { parent: s.familyLife.birth.parentId === P.id, blood: s.familyLife.birth.blood27585 === K.id } : null;
        for (let i = 0; i < 10; i++) mon();
        const kid = s.people.find(p => p.birth49 && p.age === 0 && p.blood27585);
        out.kid = kid ? { blood: kid.blood27585 === K.id, par: kid.birth49.parents.includes(P.id) } : null;
        out.law = ['de', 'eg', 'ma', 'br'].map(cc => abortLaw85(cc));
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'героиня: выполнение', r.error);
      else {
        check(BASE || r.win.title === 'Беременность' && /Отцом может быть/.test(r.win.text) && r.win.labels.some(l => /^Растить как общего · /.test(l)), '9. героиня: «Отцом может быть …» — «Сказать правду», «Растить как общего», «Прервать»', r.win);
        check(BASE || r.birth?.parent && r.birth?.blood && r.kid?.blood && r.kid?.par, '9. «Растить как общего»: в документах — партнёр, по крови — другой', r);
        check(BASE || r.law[0] === 'ok' && r.law[1] === 'ban' && r.law[2] === 'health' && r.law[3] === 'health', '9. прерывание — по закону страны', r.law);
        check(!r.bad.length, '14. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'героиня: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- По проверке Опус xhigh: п. 1–9 и мелочи ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'm', seed: 27587 });
      await pg.evaluate(mkPrelude);
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 });
        s.orientation = 'hetero';
        s.people.filter(p => p.role === 'Партнер').forEach(p => p.alive = false);
        ensureRelations(); s.familyLife.contraception = false;
        const P = mk('Партнер', 70, { trust: 60, strain: 10, aff: 70 }); P.partnerSince = s.year - 3; P.cohabit = true;
        // 1. Своя партнёрша — прежняя беременность пары, не «на стороне»; при идущей беременности — ничего.
        s.pending = []; pregnant85(P, 'benefits');
        out.p1 = { q: s.pending.map(q => q.type), kb: (s.secret27585?.kb || []).length, past: (s.secret27585?.past || []).length };
        s.pending = []; s.familyLife.birth = { parentId: P.id, method: 'birth', due: s.clock.ticks + 5 }; pregnant85(P, 'benefits');
        out.p1.busy = s.pending.length; s.familyLife.birth = null; s.pending = [];
        // 2. Непризнанный ребёнок — не романтический кандидат.
        const K = mk('Знакомство', 50, { age: 25 }); K.blood27585 = 'player'; K.side27585 = { mom: P.id, t: s.clock.ticks, past: 1 };
        out.p2 = { comp: compatible(K), elig: typeof romanceEligible18 === 'function' ? romanceEligible18(K) : false, cand: affairCandidates54().some(x => x.id === K.id) };
        // 3. Сцена ревнивого партнёра (запись со сроком сейчас) — раскрытие; тайные отношения не ставят «через 3 месяца».
        const Z = mk('Знакомый', 60); side(P, Z);
        s.familyLife.sideDiscoveries63 = [{ partnerId: P.id, otherId: Z.id, due: s.clock.ticks }];
        mon();
        out.p3 = { know: !!P.know27585, rec: s.log.some(e => e.title === 'Секрет перестал быть секретом · ' + P.name) };
        const Z2 = mk('Знакомый', 65, { aff: 70 }); Z2.romance18 = { dates: 3, mutual: true, after: 0 }; Z2.relationshipBridge63 = true;
        let acc = null; try { acc = acceptSideRelationship63(Z2.id, P.id); } catch (e) { out.e3 = String(e); }
        out.p3.acc = acc; out.p3.disc = (s.familyLife.sideDiscoveries63 || []).filter(x => x.otherId === Z2.id).length;
        saveSideRelationships63([]); P.know27585 = null; s.secret27585.ult = []; s.pending = [];
        // 4. Измена партнёра — не ваша «та связь».
        P.why27547 = []; P.aff27585 = { t0: s.clock.ticks - 1, end: s.clock.ticks + 3, kind: 'long', where: 'gym', known: 0 };
        heard85(P, 'confess'); s.pending = [];
        out.p4 = { affair: typeof sums27547 === 'function' ? (sums27547(P).affair || 0) : 0 };
        delete P.aff27585;
        // 5. «Пообещать — и посмотреть»: число на кнопке = исход в срок.
        const Zb = mk('Знакомый', 60); side(P, Zb);
        const u5 = makeUlt85(P, 'affair', { k: Zb.id, quiet: true }); const q5 = s.pending.find(q => q.type === 'ult27585');
        s.pending = [q5]; resolvePending(); out.p5 = { hint: btnText(/^Пообещать — и посмотреть$/)?.t || '', pr: Math.round(cfg27585.ult.leave.bluff * 100) };
        __click(/^Пообещать — и посмотреть$/); __close();
        const r5 = H85('uf|' + u5.id);
        for (let i = 0; i < 3; i++) mon();
        out.p5.res = { r5, left: P.role !== 'Партнер', st: u5.st };
        // Вернуть партнёра для следующих проверок.
        if (P.role !== 'Партнер') { P.role = 'Партнер'; P.pair27579 = null; } saveSideRelationships63([]); P.know27585 = null; s.secret27585.ult = [];
        // 6. Отметка новорождённому — только ребёнку героя.
        const b0 = { parentId: P.id, method: 'birth', due: s.clock.ticks, blood27585: 'zzz' };
        s.familyLife.birth = null;
        let n0 = s.people.length; const nep = __person('Ребенок', 0, 'f'); nep.birth49 = { method: 'birth', parents: ['aaa', 'bbb'] };
        birthMark85(b0, n0); out.p6 = { nep: nep.blood27585 || null };
        n0 = s.people.length; const own = __kid(0, 'm', P); birthMark85(b0, n0); out.p6.own = own.blood27585 || null;
        // 8. Связь прежней пары при новом партнёре — снимается тихо, без окна.
        const Q8 = mk('Знакомый', 60);
        saveSideRelationships63([{ partnerId: 'old-ex', otherId: Q8.id, startedTick: s.clock.ticks - 5, discovered: false }]);
        const g8 = mon();
        out.p8 = { side: !!sideRelationship63(Q8.id), q: g8.filter(x => x.startsWith('free27585')).length };
        saveSideRelationships63([{ partnerId: 'old-ex', otherId: Q8.id, startedTick: s.clock.ticks - 5, discovered: false }]);
        openQ({ type: 'free27585', id: Q8.id, t: s.clock.ticks }); out.p8.win = document.querySelector('#modal')?.open ? win().title : ''; __close();
        saveSideRelationships63([]);
        // 9. Ребёнок от уже известной связи — имя в окне есть.
        const W9 = mk('Знакомый', 60, { age: 28 }); st85().fl.push({ id: W9.id, t: s.clock.ticks, k: 'ons', pid: P.id, n: 1, kn: 1 });
        reveal85(P, 'child', [W9.id]);
        const rq = s.pending.find(q => q.type === 'reveal27585');
        out.p9 = { rec: s.log.find(e => e.title === 'Секрет перестал быть секретом · ' + P.name)?.text || '', q: rq ? rq.Q + ' ' + rq.H : 'ушла сразу', name: W9.name, ids: (P.know27585?.ids || []).includes(W9.id) };
        s.pending = []; P.know27585 = null;
        if (P.role !== 'Партнер') { P.role = 'Партнер'; P.pair27579 = null; P.married = false; }
        // Мелочи: отказ рожать — без раскрытия партнёру; выбор — окном из очереди.
        const W10 = mk('Знакомый', 60, { age: 29 }); st85().fl.push({ id: W10.id, t: s.clock.ticks, k: 'ons', pid: P.id, n: 1 });
        openQ({ type: 'preg27585', id: W10.id, side: 'm', kind: 'ons', t: s.clock.ticks, dec: 'no', pid: P.id });
        __click(/^Понятно$/); __close();
        out.m1 = { know: !!P.know27585 };
        const W11 = mk('Знакомый', 60, { age: 29 });
        const q11 = { type: 'preg27585', id: W11.id, side: 'm', kind: 'ons', t: s.clock.ticks, dec: 'keep', pid: null };
        openQ(q11); out.m2 = { labels: __labels() };
        if ($('#modal').open) closeModal();
        out.m2.stays = s.pending[0] === q11;
        s.pending = [];
        // «Уйти» в окне «Правда» — одна запись «Расставание».
        P.aff27585 = { t0: s.clock.ticks - 1, end: s.clock.ticks + 3, kind: 'long', where: 'work', known: 0 };
        heard85(P, 'gossip'); const qh = s.pending.find(q => q.type === 'heard27585'); s.pending = [qh]; resolvePending();
        const nl = s.log.length; __click(/^Уйти$/); __close();
        out.m3 = { n: s.log.slice(0, s.log.length - nl).filter(e => /^Расставание · /.test(e.title)).length, texts: s.log.slice(0, 2).map(e => e.text) };
        // Ультиматум «работа» — срок не короче ответа руководителя 302.
        const P2 = mk('Партнер', 70); P2.partnerSince = s.year - 4;
        const u12 = makeUlt85(P2, 'work', { g: 40 }); s.pending = [];
        out.m4 = { m: u12 ? u12.until - s.clock.ticks : null, ans: (typeof jobs299 === 'object' && jobs299[s.country]?.flex?.ans) || 1 };
        // Дело 275.81 мамы, где дети живут с вами, — новорождённый отдельно, у мамы.
        const M = mk('Бывший партнер', 50, { age: 30 }); const k0 = __kid(5, 'f', M);
        s.div27581 = { c: { [M.id]: { t: s.clock.ticks, st: 'done', kids: [k0.id], n: 0, w: 'player', how: 'deal', done: s.clock.ticks } } };
        st85().kb.push({ mother: M.id, t0: s.clock.ticks - 9, due: s.clock.ticks, plan: 'money', g: 'm' });
        mon();
        const nb = s.people.find(p => p.side27585 && p.side27585.mom === M.id && p.age === 0);
        out.m5 = nb ? { own: !!nb.side27585.own, w: with27581(nb)?.id === M.id, k0: with27581(k0) == null, kids: s.div27581.c[M.id].kids.length } : null;
        // Перепроверка 1: дело мамы ещё решается — новорождённый входит в него (решение одно на всех).
        const M2 = mk('Бывший партнер', 50, { age: 31 }); const k2 = __kid(4, 'm', M2);
        s.div27581.c[M2.id] = { t: s.clock.ticks, st: 'open', kids: [k2.id], n: 0, prev: null };
        st85().kb.push({ mother: M2.id, t0: s.clock.ticks - 9, due: s.clock.ticks, plan: 'money', g: 'f' });
        mon();
        const nb2 = s.people.find(p => p.side27585 && p.side27585.mom === M2.id && p.age === 0);
        out.r1 = nb2 ? { own: !!nb2.side27585.own, inCase: (s.div27581.c[M2.id]?.kids || []).includes(nb2.id) } : null;
        // Перепроверка 2: ребёнок у мамы вне дела, мама умерла — переезжает к вам, запись.
        const nbM = s.people.find(p => p.side27585 && p.side27585.mom === M.id && p.age === 0);
        if (nbM) { nbM.city18 = 'Другой город'; M.alive = false; mon(); out.r2 = { own: !!nbM.side27585.own, city: nbM.city18 === residenceCity(), country: nbM.country === s.country, rec: s.log.some(e => e.title === 'Дети теперь с вами · ' + M.name) }; }
        // Перепроверка 4: раскрытая связь — discovered (affair2772 её не видит); раскрывать нечего — strain −2, trust +2.
        const Z4 = mk('Знакомый', 60); side(P2, Z4); reveal85(P2, 'confess', [Z4.id]); s.pending = [];
        out.r4 = { disc: !!sideRelationship63(Z4.id)?.discovered, a2772: typeof affair2772 === 'function' ? affair2772(P2) : 'no' };
        saveSideRelationships63([]);
        P2.inner.trust = 50; P2.inner.strain = 30; s.familyLife.sideDiscoveries63 = [{ partnerId: P2.id, otherId: Z4.id, due: s.clock.ticks }];
        discoveries85(); out.r4.rel = [P2.inner.trust, P2.inner.strain];
        // Перепроверка 3: миграция — «через 3 месяца» от начала связи с наступившим сроком не раскрывается.
        if (P2.role === 'Партнер') {
          const Z3 = mk('Знакомый', 60); P2.know27585 = null;
          s.familyLife.sideRelationships63 = [{ partnerId: P2.id, otherId: Z3.id, startedTick: s.clock.ticks - 3, discovered: false }];
          s.familyLife.sideDiscoveries63 = [{ partnerId: P2.id, otherId: Z3.id, due: s.clock.ticks }];
          s.secret27585.mig = 0;
          migrate85(); discoveries85();
          out.r3 = { know: !!P2.know27585, left: (s.familyLife.sideDiscoveries63 || []).length };
          s.familyLife.sideRelationships63 = [];
        }
        // Отложенный «Вопрос» после раскрытия — не приходит.
        openQ({ type: 'sus27585', id: P2.id, t: s.clock.ticks });
        out.m6 = { open: !!document.querySelector('#modal')?.open && /^Вопрос · /.test(document.querySelector('#modal h2')?.textContent || '') }; __close();
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, 'по проверке: выполнение', r.error);
      else {
        check(BASE || r.p1.q.includes('unexpectedPregnancy') && !r.p1.q.includes('preg27585') && r.p1.kb === 0 && r.p1.past === 0 && r.p1.busy === 0, 'п.1 близость со своей партнёршей — беременность пары, не «на стороне»; при идущей — ничего', r.p1);
        check(BASE || !r.p2.comp && !r.p2.elig && !r.p2.cand, 'п.2 непризнанный ребёнок — не романтический кандидат', r.p2);
        check(BASE || r.p3.know && r.p3.rec && r.p3.disc === 0, 'п.3 сцена ревнивого партнёра — раскрытие; тайные отношения без «через 3 месяца»', r.p3);
        check(BASE || r.p4.affair === 0, 'п.4 измена партнёра — не причина «ваша связь» (275.47)', r.p4);
        check(BASE || r.p5.hint.includes(r.p5.pr + '%') && (r.p5.res.r5 < r.p5.pr / 100) === r.p5.res.left, 'п.5 «Пообещать — и посмотреть»: число на кнопке = исход', r.p5);
        check(BASE || r.p6.nep == null && r.p6.own === 'zzz', 'п.6 отметка крови — только ребёнку героя', r.p6);
        check(BASE || /O\?\.secret27585\?\.mode/.test(fs.readFileSync(path.join(ROOT, 'fixes27585.js'), 'utf8')), 'п.7 продолжение 274 переносит настройку «Тайное у партнёра»');
        check(BASE || !r.p8.side && r.p8.q === 0 && !r.p8.win, 'п.8 связь прежней пары при новом партнёре — снимается тихо, окна нет', r.p8);
        check(BASE || r.p9.ids && !/или\s*,|, или я/.test(r.p9.rec.replace(r.p9.name, 'X')) && !/«[^»]*или\s+,/.test(r.p9.rec + r.p9.q), 'п.9 ребёнок от уже известной связи — человек в списке раскрытия, реплика без пустого имени', r.p9);
        check(BASE || !r.m1.know, 'мелочь: отказалась рожать — партнёр не узнаёт', r.m1);
        check(BASE || r.m2.labels.includes('Помогать деньгами, жить отдельно') && r.m2.stays, 'мелочь: выбор — в окне из очереди, закрытие его не теряет', r.m2);
        check(BASE || r.m3.n === 1 && r.m3.texts.every(t => !/:\s{2}/.test(t)), 'мелочь: «Уйти» — одна запись «Расставание», без пустой реплики', r.m3);
        check(BASE || r.m4.m >= r.m4.ans + 1, 'мелочь: срок ультиматума «работа» не короче ответа руководителя 302', r.m4);
        check(BASE || r.m5 && r.m5.own && r.m5.w && r.m5.k0 && r.m5.kids === 1, 'мелочь: дело мамы, где дети с вами, — новорождённый отдельно, у мамы', r.m5);
        check(BASE || !r.m6.open, 'мелочь: отложенный «Вопрос» без тайн не приходит', r.m6);
        check(BASE || r.r1 && !r.r1.own && r.r1.inCase, 'перепроверка 1: дело мамы ещё решается — новорождённый в деле, не «отдельно»', r.r1);
        check(BASE || r.r2 && !r.r2.own && r.r2.city && r.r2.country && r.r2.rec, 'перепроверка 2: мама умерла — ребёнок переезжает к вам, запись', r.r2);
        check(BASE || r.r3 && !r.r3.know && r.r3.left === 0, 'перепроверка 3: миграция — старое «через 3 месяца» на границе не раскрывается', r.r3);
        check(BASE || r.r4.disc && r.r4.a2772 == null && r.r4.rel[0] === 52 && r.r4.rel[1] === 32, 'перепроверка 4: раскрытая связь — discovered; раскрывать нечего — как обещает кнопка сцены', r.r4);
        check(!r.bad.length, '14. NaN и бесконечности — нет', r.bad);
      }
      check(!errors.length, 'по проверке: ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
