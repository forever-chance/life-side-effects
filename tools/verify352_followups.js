// Проверки сборки 352 «Продолжения событий» (followups352-data.js, followups352.js).
//   node tools/verify352_followups.js            — с индексом цен 294
//   INF=off node tools/verify352_followups.js    — без индекса
//   BASE=1 — index.html без followups352*.js: проверки нового поведения падают (так было до 352).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=2,3 — разделы.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind.
//  1. Под webdriver без window.__fu352On — состояния нет, записей нет.
//  2. Старое сохранение: то, что закрылось до первого месяца, не взводится (ничего задним числом).
//  3. Взведённое доставляется ровно раз (и после того, как журнал «увиденного» потерян).
//  4. Недоставляемое не выдаётся: редакторский запрет, «сирота», условие не выполнено при доставке, нет следа эффекта.
//  5. Не больше одного продолжения из источника в месяц; второе ждёт и приходит позже.
//  6. Событие каталога (друг помог с переездом) — зарисовка с именем.
//  7. Режиссёр 277 — класс по источнику 'fu352'; отрисовка не пишет; Math.random не тратится; NaN нет; продолжение 274.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="followups352(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 352, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fu352On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; return p; };
    window.__adult = (age = 30) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.job = null; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 8; s.pending = []; s.clock.running = false; s.illness = null;
      if (s.director277) s.director277.y = null;
    };
    // Своё дело: тот же путь, что у стенда событий (calibrate_death WORKER).
    window.__biz = () => {
      const q = enterpriseQuote152('services', 'hair'); s.cash += q.fee + q.reserve + 1000;
      const run = typeof forceRun276 === 'function' ? forceRun276 : f => f();
      run(() => startEnterprise152('services', 'Мастерская', 'hair', null, s.enterprise152?.status === 'active'));
      __close(); const b = s.enterprise152; if (b) b.cash = 1e6; return b;
    };
    // Закрытое дело 254 — как его оставляет businessApply254.
    window.__case = (b, { kind, op, ok = true, ci = 0, cust = true, mod = null, event = null }) => {
      const st = businessState254(b), T = s.clock.ticks;
      const e = event ? { id: event, kind } : businessEvents254.find(e => e.kind === kind);
      const q = { id: b.id + '-case254-' + (++st.serial), business: b.id, specialty: b.specialty, country: b.country, city: b.city, event: e.id, tick: T, expires: T + 2, status: 'resolved', unit: 10,
        entity: { id: b.id + '-operation254-' + st.serial, kind, status: ok ? 'completed' : 'unresolved' }, plan: { op, cost: 0, revenue: 0, p: .5, months: 1 }, choiceIndex: ci, finished: T };
      if (cust) { const p = person('Клиент', 40, undefined, b.country, b.city); p.city18 = b.city; s.people.push(p); (b.clients154 ??= []).push(p.id); q.customer = p.id; }
      if (mod) st.modifiers.push({ case: q.id, until: T + 3, demand: mod });
      st.cases.push(q); return q.id;
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = o => { const bad = []; const walk = (x, p) => { if (!x || typeof x !== 'object') return; for (const k of Object.keys(x)) { const v = x[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k); } }; walk(o, 's.fu352'); return bad; };
    window.__count = re => (s.log || []).filter(e => re.test(String(e.title))).length;
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без followups352*.js' : 'код: followups352*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('followups352-data.js'), j = order.indexOf('followups352.js'), f50 = order.indexOf('fixes350.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f50 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. followups352-data.js и followups352.js — после fixes350.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['followups352.js', 'followups352-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, по порядку');
      check(BASE || /life-offline-317\.(11[4-9]|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.114 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /fn:'fu352',g:'Своё дело'/.test(dd) && /director277-data\.js\?v=317\.(11[4-9]|1[2-9]\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: классы источника fu352, ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'followups352-data\.js'/.test(D('tools/text_audit.py')), '0. followups352-data.js — в LIVE_DATA text_audit');
      check(BASE || /followups352: 352/.test(D('tools/order_check.js')), '0. order_check.js: LATE.followups352 = 352');
      const src = BASE ? '' : D('followups352.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\bchance\(|\bpick\(|\brnd\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('followups352-data.js')), '0. новый код случайных чисел игры не бросает, lookbehind нет');
      check(BASE || /delete F\.fu352/.test(src), '0. продолжение 274 снимает s.fu352');
      check(BASE || /followups352/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-352.txt')), '0. CLAUDE.md, CHANGES-352.txt');
    }

    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { on: false });
      const r = await ev(pg, () => { __adult(30); const b = __biz(); __month(); __case(b, { kind: 'competition', op: 'advertise', ok: true, mod: 1.12 }); for (let i = 0; i < 8; i++) __month(); return { st: !!s.fu352, n: __count(/^После рекламы · /) }; });
      check(!BASE && r && r.st === false && r.n === 0, '1. без window.__fu352On состояния нет и продолжений нет', r);
      check(errors.length === 0, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3521 });
    const r0 = await ev(pg, () => { __adult(30); const b = __biz(); return { b: !!b, id: b?.id }; });
    check(r0 && r0.b, '   своё дело открыто для проверок', r0);

    if (want(2)) {
      const r = await ev(pg, () => {
        const b = s.enterprise152;
        const id = __case(b, { kind: 'competition', op: 'advertise', ok: true, mod: 1.12 });
        __month(); // первый месяц: снимок
        const z = s.fu352; const first = z ? { t0: z.t0, seen: !!z.seen['b:' + id], arm: z.arm.length } : null;
        for (let i = 0; i < 7; i++) __month();
        return { first, n: __count(/^После рекламы · /), armed: (s.fu352?.arm || []).some(a => a.r === id) };
      });
      check(!BASE && r && r.first && r.first.seen && r.first.arm === 0 && r.n === 0 && !r.armed, '2. закрытое до первого месяца — только в снимок: ни взведено, ни выдано', r);
    }

    if (want(3)) {
      const r = await ev(pg, () => {
        if (!s.fu352) __month(); const b = s.enterprise152, id = __case(b, { kind: 'competition', op: 'advertise', ok: true, mod: 1.12 }), T = s.clock.ticks;
        __month();
        const a = (s.fu352.arm || []).find(a => a.r === id), at = a?.at, cond = a ? JSON.stringify(a.x) : null;
        for (let i = 0; i < 7; i++) __month();
        const n1 = __count(/^После рекламы · /), e = (s.log || []).find(e => /^После рекламы · /.test(e.title));
        // журнал увиденного потерян (откат, порча) — тот же итог второй раз не взводится
        s.fu352.seen = {}; s.fu352.mt = -9; month352();
        const again = (s.fu352.arm || []).some(x => x.r === id);
        for (let i = 0; i < 6; i++) __month();
        return { at, T, cond, n1, n2: __count(/^После рекламы · /), again, title: e?.title, text: e?.text, tag: e?.tag, done: s.fu352.n.done };
      });
      check(!BASE && r && r.at >= r.T + 4 && r.at <= r.T + 5, '3. взведено со сроком 4–5 месяцев (после конца эффекта рекламы)', r);
      check(!BASE && r && r.n1 === 1 && r.n2 === 1 && !r.again, '3. продолжение выдано ровно раз', r);
      check(!BASE && r && /^После рекламы · /.test(r.title || '') && r.text && !/\{|\}|\[|\]|undefined|NaN/.test(r.text) && r.tag === 'Своё дело', '3. запись — с названием дела, без разметки', r);
    }

    if (want(4)) {
      const r = await ev(pg, () => {
        if (!s.fu352) __month(); const b = s.enterprise152, z0 = JSON.stringify(s.fu352.n);
        const ids = {
          deny: __case(b, { kind: 'stock', op: 'writeoff', ok: true }),
          orph: __case(b, { kind: 'competition', op: 'advertise', ok: true, mod: 1.12, event: 'E9999' }),
          nomod: __case(b, { kind: 'competition', op: 'advertise', ok: true, mod: null }),
          gone: __case(b, { kind: 'complaint', op: 'repair', ok: true }),
          mgr: __case(b, { kind: 'complaint', op: 'repair', ok: true })
        };
        b.cases254.cases.find(q => q.id === ids.mgr).manager277c = { tick: s.clock.ticks, how: 'skip' };
        // клиент умер до срока — продолжение «Отзыв» взводится, но при доставке уходит без записи
        const q = b.cases254.cases.find(q => q.id === ids.gone), p = living(q.customer); if (p) { p.alive = false; }
        const before = __count(/^Отзыв · /), arm0 = s.fu352.n.arm;
        __month();
        const armedGone = s.fu352.n.arm > arm0;
        const armed = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, (s.fu352.arm || []).some(a => a.r === id)]));
        for (let i = 0; i < 6; i++) __month();
        // каталог: отменённое и событие с запретом
        const f = __person('Друг', 70, 30, 'f');
        const st = catalogState245(), T = s.clock.ticks;
        st.events.push({ id: 'catalog245-t352a', event: 'E0091', status: 'cancelled', tick: T, committed: T, finished: T, choice: 'E0091_C01', outcome: 'E0091_C01_primary', person: f.id, country: s.country, city: residenceCity() });
        st.events.push({ id: 'catalog245-t352b', event: 'E0020', status: 'resolved', tick: T, committed: T, choice: 'E0020_C03', outcome: 'x', country: s.country, city: residenceCity() });
        __month();
        const catArm = (s.fu352.arm || []).filter(a => /t352[ab]/.test(a.r)).length;
        return { armed, n0: JSON.parse(z0), n: s.fu352.n, otz: __count(/^Отзыв · /) - before, catArm, armedGone };
      });
      check(!BASE && r && !r.armed.deny && r.n.deny > (r.n0?.deny ?? 0), '4. редакторский запрет (списание партии — закупка уже в расходах) — не взводится', r);
      check(!BASE && r && !r.armed.orph && r.n.orph > (r.n0?.orph ?? 0), '4. «сирота» (события нет в игре) — не взводится', r);
      check(!BASE && r && !r.armed.nomod, '4. нет следа эффекта (модификатора спроса) — не взводится', r);
      check(!BASE && r && !r.armed.mgr, '4. решение управляющего 277c — без продолжения', r);
      check(!BASE && r && r.armedGone && r.otz === 0 && (r.n.void.cust || 0) >= 1, '4. условие при доставке не выполнено (клиента нет) — уходит без записи', r);
      check(!BASE && r && r.catArm === 0, '4. каталог: отменённое и итог, который пишет сама система (E0020), — не взводятся', r);
    }

    if (want(5)) {
      const r = await ev(pg, () => {
        if (!s.fu352) __month(); const b = s.enterprise152;
        const a1 = __case(b, { kind: 'complaint', op: 'repair', ok: true }), a2 = __case(b, { kind: 'season', op: 'price', ok: true, cust: false });
        b.prices156 = 'high';
        const z = s.fu352, T = s.clock.ticks;
        scan352(z, T, false);
        for (const a of z.arm) if (a.r === a1 || a.r === a2) a.at = T + 1;
        z.src = {}; z.ls = {}; z.d = []; z.sc = {};
        const d0 = z.n.done;
        __month();
        const after1 = z.n.done - d0, left1 = z.arm.filter(a => a.r === a1 || a.r === a2).length;
        for (let i = 0; i < 4; i++) __month();
        return { after1, left1, total: z.n.done - d0, left: z.arm.filter(a => a.r === a1 || a.r === a2).length, void: z.n.void };
      });
      check(!BASE && r && r.after1 === 1 && r.left1 === 1, '5. два продолжения одного дела в один месяц — выдано одно, второе ждёт', r);
      check(!BASE && r && r.total === 2 && r.left === 0, '5. второе пришло позже, в пределах ожидания', r);
    }

    if (want(6)) {
      const r = await ev(pg, () => {
        if (!s.fu352) __month(); const f = __person('Друг', 70, 30, 'f'); f.name = 'Нина'; try { socialTouch17(f); } catch (e) {} s.fu352.src = {}; s.fu352.d = []; const st = catalogState245(), T = s.clock.ticks;
        st.events.push({ id: 'catalog245-t352c', event: 'E0091', status: 'resolved', tick: T - 1, committed: T - 1, finished: T, choice: 'E0091_C01', outcome: 'E0091_C01_primary', person: f.id, country: s.country, city: residenceCity(), hours: 0 });
        for (let i = 0; i < 6; i++) __month();
        const e = (s.log || []).filter(e => /^Новоселье · /.test(e.title));
        return { void: s.fu352.n.void, arm: s.fu352.arm.map(a => a.s), n: e.length, title: e[0]?.title, text: e[0]?.text, cls: e[0] ? recordClass277(e[0].title, e[0].tag, false, ['fu352']) : null };
      });
      check(!BASE && r && r.n === 1 && r.title === 'Новоселье · Нина' && /Нина/.test(r.text || '') && !/\{|\}/.test(r.text || ''), '6. друг, которому помогли с переездом, — одна зарисовка с именем', r);
      check(!BASE && r && r.cls === 'sketch', '6. класс — зарисовка', r);
    }

    if (want(7)) {
      const r = await ev(pg, () => {
        if (!s.fu352) __month(); const cls = [recordClass277('После рекламы · Мастерская', 'Своё дело', false, ['fu352']), recordClass277('Новоселье · Нина', 'Отношения', false, ['fu352'])];
        const b = s.enterprise152, id = __case(b, { kind: 'complaint', op: 'repair', ok: true });
        __month();
        const z = s.fu352; for (const a of z.arm) a.at = s.clock.ticks; z.src = {}; z.ls = {}; z.d = [];
        const A = SNAP(); render(); const B = SNAP();
        z.mt = -9; __room(); const stop = __rand(); month352(); const nr = stop();
        return { cls, renderDiff: __diff(A, B), nr, bad: __bad(s.fu352), wrap: typeof B352 !== 'undefined' && !!B352.transformLife274, err: window.__err352 || null };
      });
      check(!BASE && r && r.cls[0] === 'ordinary' && r.cls[1] === 'sketch', '7. режиссёр 277: о деле — обычное, о людях — зарисовка', r);
      check(!BASE && r && r.renderDiff.length === 0, '7. отрисовка ничего не пишет', r && r.renderDiff);
      check(!BASE && r && r.nr === 0, '7. месяц 352 (взвести и выдать) Math.random не тратит', r);
      check(!BASE && r && r.bad.length === 0 && !r.err, '7. NaN и ошибок в s.fu352 нет', r);
      check(!BASE && r && r.wrap, '7. продолжение 274 снимает s.fu352', r);
    }
    check(errors.length === 0, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
