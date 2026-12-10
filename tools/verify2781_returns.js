// Проверки сборки 278.1 «Отъезды, возвращения, переезд родителей» (where2781-data.js, where2781.js, where2781-win.js).
//   node tools/verify2781_returns.js            — с индексом цен 294
//   INF=off node tools/verify2781_returns.js    — без индекса
//   BASE=1 — index.html без where2781*.js: проверки нового поведения падают (так было до 278.1).
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение, офлайн-список, кэш, director ?v, text_audit, без Math.random и lookbehind.
//  1. Возвращения (строка 35 плана, 3.9 «Отъезды и возвращения как события»): «Вернулась · Нина» — только близким, через
//     w278Return, не чаще раза в gap мес. на человека, иногда с привезённым; мысль «позвать» (back2781) с кнопкой встречи.
//  2а. Языковая программа: ребёнка 6–17 спрашивают заранее («Пока вас не будет · Имя»), у родных — это и присмотр 275.77,
//     дома без взрослого младшему — серая с кнопкой «С кем останутся дети»; пока вы там — where278 «живёт у бабушки»;
//     при возвращении — дописка к записи.
//  2б. Переезд семьи героя-ребёнка (Оч-36): «Семья переезжает · Страна» — поехать или остаться у бабушки; отпустили —
//     семья уезжает, вы остаётесь у бабушки (опека 'relative', reason 'stay2781'); не отпустили — едете с семьёй.
//  3. Отрисовка не пишет, случайные числа игры не тратятся, NaN нет, продолжение 274 не переносит s.where2781.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="where2781(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 2781, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => {
      if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__adult = (o = {}) => {
      __grow(o.age || 32);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      if (s.character43) s.character43.ids = [];
    };
    window.__mk = (role, bond = 70, o = {}) => {
      const p = person(role, o.age ?? 33, o.g || 'f', s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p);
      try { enrichPerson(p); } catch (e) {}
      p.role = role; p.bond = bond; p.age = o.age ?? 33; p.alive = true; if (o.g) p.gender = o.g; if (p.inner) { p.inner.trust = o.trust ?? 70; p.inner.strain = 5; }
      if (o.occ) p.occupation = o.occ;
      return p;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = (re) => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent));
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без where2781*.js' : 'код: where2781*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const w = order.indexOf('where278.js'), d = order.indexOf('where2781-data.js'), j = order.indexOf('where2781.js'), k = order.indexOf('forks306.js');
      const wi = order.indexOf('where2781-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || d === w + 1 && j === d + 1 && k > j && ORD.tail(order, j, k), '0. where2781-data.js и where2781.js — сразу после where278.js, последними перед forks306.js', order.slice(Math.max(0, w - 1), k + 2));
      check(BASE || wi > order.indexOf('fixes27588-win.js') && wi < g, '0. where2781-win.js — после fixes27588-win.js, до gate277b.js');
      check(BASE || ORD.tail(order, order.indexOf('where278.js'), k), '0. order_check: 278.1 вышла после 278 (LATE), тест 278 не падает');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['where2781.js', 'where2781-data.js', 'where2781-win.js'].every(f => off.includes(f)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(6[1-9]|[7-9]\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.61 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(6[1-9]|[7-9]\d)/.test(INDEX0), '0. director277-data.js ?v=317.61 или новее');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'where2781-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'where2781-data\.js'/.test(ta), '0. where2781-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : ['where2781.js', 'where2781-win.js'].map(D).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /where2781/.test(D('CLAUDE.md')) && /278\.1/.test(D('CHANGES-278.txt')) && /verify2781_returns/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-278.txt (278.1), release-suite.sh');
      const dd = D('director277-data.js');
      check(BASE || /kid2781:'answer',move2781:'answer'/.test(dd) && /back2781:\d/.test(dd) && /personKey277=\/\^\(Вернулся\|Вернулась/.test(dd), '0. director277-data.js: окна kid2781/move2781 — ответ, мысль back2781, ключ записи по человеку');
    }

    // ---------- 1, 2а, 3: взрослая героиня ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 34 });
        const T0 = s.clock.ticks;
        if (typeof where2781Cfg !== 'undefined') { where2781Cfg.chance = 1; where2781Cfg.gapAll = 0; }
        const A = __mk('Друг', 75), W = __mk('Знакомый', 40), M = __mk('Мать', 70, { age: 63 });
        const city = (cities.pt || ['Лиссабон'])[0];
        s.where278 = s.where278 || { v: 1, t: -1, list: [], done: {}, loc: {} };
        const add = (p, k, a, b) => s.where278.list.push({ id: p.id, k, a, b, cc: 'pt', city });
        add(A, 'vac', T0 + 1, T0 + 2); add(W, 'vac', T0 + 1, T0 + 2); add(M, 'hosp', T0 + 1, T0 + 2);
        for (const p of [A, W, M]) s.where278.done[p.id] = T0 + 12;
        out.away = [];
        // Месяц зовёт точку w278Return (шпион); сама запись — в лимит зарисовок 277 (одна в месяц): её проверяем вызовом точки
        // с местом для зарисовки — тем же, что делает месяц.
        const calls = [], W0 = typeof w278Return === 'function' ? w278Return : null;
        if (W0) w278Return = function (e) { calls.push({ id: e.p.id, k: e.k, a: e.a, b: e.b, cc: e.cc, city: e.city }); return null; };
        __month(); out.away.push(__W1(A));
        __month();
        if (W0) w278Return = W0;
        out.calls = calls.map(x => x.id === A.id ? 'A' : x.id === M.id ? 'M' : x.id === W.id ? 'W' : '?');
        const n0 = s.log.length;
        for (const x of calls) { __room(); W0({ ...x, p: living(x.id) }); }
        const fresh = s.log.slice(0, s.log.length - n0);
        out.recA = fresh.find(e => e.title === 'Вернулась · ' + A.name) || null;
        out.recW = fresh.some(e => e.title.includes(W.name));
        out.recM = fresh.find(e => e.title === 'Выписалась · ' + M.name) || null;
        out.cls = typeof recordClass277 === 'function' ? recordClass277('Вернулась · ' + A.name, 'Общение', false, []) : null;
        out.key = typeof titleKey277 === 'function' ? [titleKey277('Вернулась · ' + A.name), titleKey277('Вернулась · ' + M.name)] : null;
        // Мысль «позвать».
        let c = [];
        try { c = candidateList2771().filter(x => x.src === 'back2781'); } catch (e) { out.cErr = String(e); }
        out.th = c.map(x => { const m = x.make(); return { pid: m.pid, text: m.text, acts: acts2771({ ...m, src: x.src, key: x.key }).map(a => a.label) }; });
        // Повтор: снова уезжает и возвращается через 3 мес. — записи нет (gap).
        const T1 = s.clock.ticks;
        add(A, 'biz', T1 + 1, T1 + 2); s.where278.done[A.id] = T1 + 12;
        const n1 = s.log.length;
        __month(); __month();
        out.recAgain = s.log.slice(0, s.log.length - n1).some(e => e.title.includes(A.name) && /^Вернул/.test(e.title));
        // Случайные числа: точка w278Return и мысль их не тратят.
        { const r0 = __rand(); try { w278Return({ p: W, id: W.id, k: 'vac', a: s.clock.ticks - 1, b: s.clock.ticks, cc: 'pt', city }); candidateList2771(); } catch (e) {} out.rand = r0(); }
        // Отрисовка не пишет.
        const sn = SNAP(); render(); try { personDetail(A.id); closeModal(); } catch (e) {} out.read = SNAP() === sn; out.readD = __diff(sn, SNAP());
        out.bad = __bad();
        return out;
        function __W1(p) { const w = where278(p); return w && w.at; }
      });
      if (r.error) check(false, '1. сценарий возвращений', r.error);
      else {
        note('месяц позвал w278Return: ' + JSON.stringify(r.calls));
        note('запись: ' + (r.recA ? r.recA.title + ' — ' + r.recA.text : 'нет') + ' | ' + (r.recM ? r.recM.title + ' — ' + r.recM.text : 'нет'));
        check(r.away[0] === 'trip', '1. журнал 278: друг в отъезде', r.away);
        check(r.calls.includes('A') && r.calls.includes('M') && r.calls.includes('W'), '1. месяц возвращения зовёт w278Return для всех вернувшихся из журнала', r.calls);
        check(!!r.recA && /вернулась/.test(r.recA.text) && r.recA.text.includes(r.recA.title.split(' · ')[1]), '1. «Вернулась · Нина»: «Нина вернулась из отпуска — Город»', r.recA);
        check(!!r.recM && /больниц/.test(r.recM.text), '1. мать из больницы — «Выписалась · Мина»', r.recM);
        check(!r.recW, '1. знакомый с близостью 40 — без записи (только близкие)');
        check(r.cls === 'sketch', '1. класс записи — зарисовка (свой лимит)', r.cls);
        check(r.key && r.key[0] !== r.key[1], '1. ключ записи — у каждого человека свой (personKey277)', r.key);
        check(r.th.length >= 1 && r.th.some(t => t.acts.some(l => /^Позвать · /.test(l))), '1. мысль «позвать» (back2781) с кнопкой встречи', r.th);
        check(!r.recAgain, '1. второе возвращение через 2 мес. — без записи (не чаще раза в 12 мес. на человека)');
        check(r.rand === 0, '1. точка w278Return и мысли не тратят случайных чисел игры', r.rand);
        check(r.read, '3. отрисовка и карточка человека не пишут', r.readD);
        check(!r.bad.length, '3. NaN нет', r.bad);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2а. Языковая программа: ребёнок 6–17 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27811 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 38 });
        const T0 = s.clock.ticks;
        const K = __mk('Ребенок', 80, { age: 9, g: 'f' }), Tn = __mk('Ребенок', 80, { age: 15, g: 'm' }), G = __mk('Мать', 80, { age: 64, trust: 95 });
        K.bio27 = { ...(K.bio27 || {}), parents: ['player'] }; Tn.bio27 = { ...(Tn.bio27 || {}), parents: ['player'] };
        for (const p of s.people) if (p.role === 'Партнер') p.alive = false;
        s.languageStays53 = s.languageStays53 || { trips: [] };
        s.languageStays53.trips = s.languageStays53.trips || [];
        const tr = { id: 'lang-x', status: 'visa', country: 'fr', language: 'fr', months: 3, review: T0 + 3, roll: .1, fee: 0, created: T0, home: s.country, homeCity: residenceCity(), attended: 0 };
        s.languageStays53.trips.push(tr);
        __month(true);
        out.queued = s.pending.filter(q => q.type === 'kid2781').map(q => q.personId);
        out.qKid = out.queued.includes(K.id); out.qTeen = out.queued.includes(Tn.id);
        // Окно младшей.
        s.pending = s.pending.filter(q => q.type === 'kid2781');
        s.pending.sort((a, b) => (a.personId === K.id ? -1 : 1));
        resolvePending();
        out.title = document.querySelector('#modal h2')?.textContent || '';
        out.text = document.querySelector('#modal')?.textContent?.slice(0, 600) || '';
        out.labels = __labels();
        const home = __btn(/^Остаться дома/);
        out.homeDisabled = !!home?.disabled;
        out.cover = !!__btn(/^С кем останутся дети/);
        const rel = __btn(/^Пожить у /);
        out.relLabel = rel ? (typeof optLabel273 === 'function' ? optLabel273(rel) : rel.textContent) : '';
        if (rel && !rel.disabled) rel.click();
        if ($('#modal').open) closeModal();
        out.plan = s.where2781?.kids?.[K.id] || null;
        out.cover77 = s.trips27577?.kids?.who || null;
        // Повторно не спрашивают.
        s.pending = []; __month(true);
        out.again = s.pending.some(q => q.type === 'kid2781' && q.personId === K.id);
        // Подросток: «Остаться дома» доступна (взрослых дома нет — справится сам).
        s.pending = [{ type: 'kid2781', personId: Tn.id, tripId: tr.id, t: s.clock.ticks }];
        resolvePending();
        const h2 = __btn(/^Остаться дома/);
        out.teenHome = h2 ? !h2.disabled : null;
        if (h2 && !h2.disabled) h2.click();
        if ($('#modal').open) closeModal();
        out.teenPlan = s.where2781?.kids?.[Tn.id]?.how || null;
        // Отъезд: пока вы на программе — где ребёнок.
        tr.status = 'away'; tr.departed = s.clock.ticks; tr.ends = s.clock.ticks + 3;
        const w = where278(K);
        out.where = w ? { at: w.at, text: w.text } : null;
        out.busy = busy278(K);
        // Возвращение: дописка к записи.
        tr.status = 'returned'; tr.ended = s.clock.ticks;
        s.log.unshift({ title: 'Возвращение с языковых курсов', text: 'Программа закончилась.', tag: 'Учёба' });
        if (typeof langBack2781 === 'function') langBack2781(tr, null);
        out.back = s.log[0].text;
        out.planAfter = !!s.where2781?.kids?.[K.id];
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '2а. сценарий языковой программы', r.error);
      else {
        note('окно: ' + r.title + ' | ' + r.labels.join(' / '));
        note('дописка: ' + r.back);
        check(r.qKid && r.qTeen, '2а. после заявки — окно каждому ребёнку 6–17 (9 и 15 лет)', r.queued);
        check(/^Пока вас не будет · /.test(r.title), '2а. «Пока вас не будет · Имя»', r.title);
        check(r.homeDisabled && r.cover, '2а. младшей «Остаться дома» без взрослого — серая, есть «С кем останутся дети» (275.77)', r.labels);
        check(/^Пожить у (бабушки|родных) · /.test(r.relLabel), '2а. «Пожить у бабушки · Имя»', r.relLabel);
        check(r.plan?.how === 'rel' && r.cover77 && r.cover77 !== 'nanny', '2а. выбор — план и присмотр 275.77 (setKids27577) у бабушки', [r.plan, r.cover77]);
        check(!r.again, '2а. второй раз о той же программе не спрашивают');
        check(r.teenHome === true && r.teenPlan === 'home', '2а. подростку «Остаться дома» доступна', [r.teenHome, r.teenPlan]);
        check(r.where?.at === 'rel2781' && /у (бабушки|родных)/.test(r.where.text) && !r.busy, '2а. пока вы на программе — where278: «живёт у бабушки — Имя»', r.where);
        check(/жила у (бабушки|родных)/.test(r.back) && !r.planAfter, '2а. возвращение — дописка к записи, план закрыт', r.back);
        check(!r.bad.length, '2а. NaN нет', r.bad);
      }
      check(!errors.length, '2а. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2б. Переезд семьи героя-ребёнка ----------
    for (const yes of [true, false]) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'm', age: '0', seed: yes ? 27812 : 27813 });
      const r = await ev(pg, (yes) => {
        const out = {};
        __grow(12);
        try { ensureHome(); } catch (e) {}
        out.mode0 = s.housing?.mode;
        const P = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && p.role === 'Отец');
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.privateCash = c().cost * 20; p.age = Math.min(p.age, 50); }
        const G = __mk('Бабушка', 80, { age: 66, trust: 90 });
        if (typeof where2781Cfg !== 'undefined') { where2781Cfg.stay.lo = yes ? 1 : 0; where2781Cfg.stay.hi = yes ? 1 : 0; }
        const cc0 = s.country;
        beginFamilyMove(P, 'de');
        const m = s.family17?.familyMove;
        out.move = !!m;
        out.queued = s.pending.some(q => q.type === 'move2781');
        s.pending = s.pending.filter(q => q.type === 'move2781');
        if (s.pending.length) resolvePending();
        out.title = document.querySelector('#modal h2')?.textContent || '';
        out.labels = __labels();
        const b = __btn(/^Остаться у /);
        if (b) b.click();
        if ($('#modal').open) closeModal();
        out.plan = s.where2781?.mv || null;
        out.recAsk = s.log.slice(0, 4).map(e => e.title);
        // День переезда.
        const t = s.clock.tasks.find(x => x.kind === 'familyMove17' && x.moveId === m?.id);
        if (m) m.roll = 0;
        if (t) completeFamilyMove17(t);
        out.country = s.country; out.cc0 = cc0;
        out.mode = s.housing?.mode; out.occ = s.housing?.occupant === G.id;
        out.care = s.family17?.care136 ? { kind: s.family17.care136.kind, reason: s.family17.care136.reason } : null;
        out.parents = s.people.filter(p => ['Мать', 'Отец'].includes(p.role) && p.alive).map(p => p.country);
        out.recs = s.log.slice(0, 5).map(e => e.title + ': ' + e.text);
        out.bad = __bad();
        return out;
      }, yes);
      const tag = yes ? '2б (отпустили)' : '2б (не отпустили)';
      if (r.error) check(false, tag + ': сценарий', r.error);
      else {
        note(tag + ': ' + r.title + ' | ' + r.labels.join(' / ') + ' | ' + r.recs.slice(0, 2).join(' || '));
        check(r.move, tag + ': переезд семьи начат', r);
        check(r.queued && /^Семья переезжает · /.test(r.title) && r.labels.includes('Поехать с семьёй') && r.labels.some(l => /^Остаться у бабушки · /.test(l)), tag + ': окно «Семья переезжает» — поехать или остаться у бабушки', [r.title, r.labels]);
        if (yes) {
          check(r.country === r.cc0 && r.mode === 'host' && r.occ && r.care?.reason === 'stay2781' && r.parents.every(c => c === 'de'), tag + ': семья уехала, вы остались у бабушки (опека relative, stay2781)', r);
          check(r.recs.some(x => /^Семья уехала: /.test(x)) && r.recAsk.some(x => /^Остаётесь здесь · /.test(x)), tag + ': записи «Остаётесь здесь» и «Семья уехала»', r.recs);
        } else {
          check(r.country === 'de', tag + ': не отпустили — едете с семьёй', r.country);
          check(r.recAsk.some(x => /^Едете с семьёй · /.test(x)), tag + ': запись «Едете с семьёй · Мама»', r.recAsk);
        }
        check(!r.bad.length, tag + ': NaN нет', r.bad);
      }
      check(!errors.length, tag + ': ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Продолжение 274 ----------
    {
      const src = D('where2781.js');
      check(BASE || /transformLife274[\s\S]{0,300}delete F\.where2781/.test(src), '3. продолжение 274 не переносит s.where2781');
    }
  } finally {
    await browser.close();
  }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
