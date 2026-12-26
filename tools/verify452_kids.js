// Проверки сборки 452 «Дети: своя воля» (kids452-data.js, kids452.js, kids452-win.js).
//   node tools/verify452_kids.js            — с индексом цен 294
//   INF=off node tools/verify452_kids.js    — без индекса
//   BASE=1 — index.html без файлов 452: проверки нового поведения падают.   ONLY=0,2 — разделы.
//  0. Подключение, кэш и build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__kids452On — s побайтово как без файлов 452 (семья с подростком, 24 месяца).
//  2. Просьба подростка: окно через очередь, «Разрешить · сумма» = списание, «уговор выполнит — N%» = исход
//     (итог через 3 месяца), Math.random не тратится.
//  3. Телефон: тариф — строка «Финансов», monthlyBudget, прогноз = факт на полгода; после 18 тарифа нет.
//  4. Память: три отказа — «Перестал спрашивать», окно «Тайком», «Поговорить спокойно · станет честнее — N%» = исход.
//  5. Взрослые дети: «Обратно домой» (состояние 303), «Знакомство с парой», деньги на жильё — просьба 344 со своим текстом.
//  6. Ранний выход из школы: герой-ребёнок (родители согласятся — N%), школьных часов нет, без аттестата в вуз нельзя;
//     ребёнок героя — окно, работа серая там, где обязаны учиться.
//  7. Отрисовка не пишет в s; продолжение 274 снимает s.kids452.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="kids452(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 452, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__kids452On = 1; window.__money344On = 1; } }, on);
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
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.textContent.trim()) || re.test(b.textContent));
    window.__grow = (to = 42) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.mood = 60; s.clock.fatigue = 10; for (const p of s.people) p.age += d; try { ensureRelations(); } catch (e) {} };
    window.__adult = (o = {}) => {
      __grow(o.age || 42);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * (o.cashK ?? 3); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
    };
    window.__kid = (age = 14, gender = 'm') => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player'] };
      k.bond = 70; s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.age = age; k.alive = true;
      if (k.inner) { k.inner.trust = 60; k.inner.strain = 5; k.inner.affection = 60; }
      k.school = { type: 'public', grades: 65, badTerms: 0, country: s.country, independence: 0 };
      try { familyState27(); } catch (e) {} k.bio27 = k.bio27 || {}; k.bio27.parents = ['player']; k.bio27.education ??= [];
      return k;
    };
    window.__win = kind => { s.pending = s.pending.filter(q => q.type === 'kids452' && (!kind || q.k === kind)); return s.pending[0] || null; };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('kids452-data.js'), j = order.indexOf('kids452.js'), w = order.indexOf('kids452-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > order.indexOf('views445.js') && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g && order.indexOf('mirror342.js') < d && order.indexOf('parents303.js') < d && order.indexOf('money344.js') < d && order.indexOf('chance436.js') < d && order.indexOf('student320.js') < d, '0. kids452 — после views445.js и систем 303/320/342/344/436, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['kids452.js', 'kids452-data.js', 'kids452-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: три файла, по порядку, одна строка');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 310, '0. кэш life-offline-317.310 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 452 && +b414[3] === cache, '0. build414 — сборка 452 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'kids452'\}\]/.test(dd) && /pendingClass277\.kids452='answer'/.test(dd) && /freqTable277\.kids452/.test(dd), '0. director277-data.js: записи, окно, частота 452');
    check(BASE || /LIVE_DATA = \{[^}]*'kids452-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'kids452-data\.js'/.test(D('tools/text_audit.py')), '0. kids452-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /kids452:\s*452/.test(D('tools/order_check.js')), '0. order_check: LATE.kids452');
    const src = BASE ? '' : ['kids452.js', 'kids452-win.js', 'kids452-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/Math\.random = (keep|function)/g, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    const ccs = require('./lib/countries').ALL, data = BASE ? '' : D('kids452-data.js');
    check(BASE || ccs.every(cc => new RegExp('[\\s{,]' + cc + ':\\{age:\\d+,work:(true|false),c:\'[ABC]\'\\}').test(data)), '0. ранний выход из школы — все страны реестра с уверенностью');
    check(BASE || /452/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-452.txt')) && /verify452_kids/.test(D('docs/handoff/release-suite.sh')) && fs.existsSync(path.join(ROOT, 'docs/plans/kids/texts-452.md')), '0. CLAUDE.md, CHANGES-452.txt, release-suite, тексты');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 452' : 'код: файлы 452') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); __kid(14, 'm'); __kid(26, 'f'); for (let i = 0; i < 24; i++) __month(); return SNAP(); };
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__kids452On — s побайтово как без файлов 452 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4522 });
      const r = await ev(pg, () => {
        if (typeof openWin452 !== 'function') return { none: 1 };
        __adult(); const k = __kid(15, 'm');
        __month();
        cfg452.p = 1; s.kids452.last = null; s.kids452.kid = {};
        cfg452.order = ['concert']; s.kids452.mt = null; s.pending = [];
        month452();
        const q = __win('ask'); if (!q) return { noWin: 1, pend: s.pending.map(x => x.type + ':' + x.k) };
        const done = __rand();
        resolvePending();
        const labels = __labels();
        const yes = __btn(/^Разрешить ·/), cond = __btn(/^Разрешить с уговором/);
        const txt = cond ? cond.textContent : '';
        const want = chance436('452|cond|' + k.id + '|concert|' + q.t, keepOdds452(k));
        const price = price452('concert'), cash0 = s.cash;
        const shown = (/(\d+)%/.exec(txt) || [])[1];
        cond.click();
        const spent = Math.round(cash0 - s.cash);
        const rand = done();
        const c = s.kids452.cond[0];
        for (let i = 0; i < 4; i++) __month();
        const rec = s.log.slice(0, 12).map(e => e.title);
        return { labels, title: document.querySelector('#modal h2')?.textContent, shown: +shown, wantN: want.n, wantOk: want.ok, ok: c && c.ok, price: Math.round(price), spent, rand, rec, yesTxt: yes && yes.textContent, kept: kid452(k.id).kept, broke: kid452(k.id).broke };
      });
      check(r && !r.none && !r.noWin && r.labels.some(l => /^Разрешить ·/.test(l)) && r.labels.includes('Отказать'), '2. окно просьбы подростка: «Разрешить · сумма», уговор, «Отказать»', r);
      check(r && !r.none && !r.noWin && r.shown === r.wantN && r.ok === r.wantOk, '2. «уговор выполнит — N%» = исход chance436', r);
      check(r && r.spent === r.price && r.price > 0, '2. разовая цена на кнопке = списание', r);
      check(r && r.rand === 0, '2. окно и выбор не тратят Math.random', r);
      check(r && (r.ok ? r.kept === 1 && r.rec.some(t => /^Уговор соблюдён · /.test(t)) : r.broke === 1 && r.rec.some(t => /^Уговор не соблюдён · /.test(t))), '2. итог уговора через 3 месяца — запись и память', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4523 });
      const r = await ev(pg, () => {
        if (typeof due452 !== 'function') return { none: 1 };
        __adult({ cashK: 4 }); const k = __kid(13, 'f');
        __month();
        const z = s.kids452, t = s.clock.ticks;
        kid452(k.id).phone = { t0: t, until: t + 3, paid: null };
        const L = at27514(1, lines27514), row = (L.out || []).find(x => String(x.id).startsWith('phone452:'));
        const mb = monthlyBudget();
        const F = forecast27514(6);
        const rand = Math.random; Math.random = __calm(rand); const fact = [];
        try { for (let i = 0; i < 6; i++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        return { row: row && { label: row.label, v: Math.round(row.v) }, tariff: Math.round(tariff452()), mb: Math.round(mb.phone452 || 0), F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round), paid: kid452(k.id).phone.paid, until: t + 3 };
      });
      check(r && !r.none && r.row && /^Тариф телефона · /.test(r.row.label) && r.row.v === r.tariff && r.mb === r.tariff, '3. тариф — строка «Финансов» и monthlyBudget', r);
      check(r && r.F && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= 1), '3. прогноз = факт на полгода (тариф кончается на 18-летии)', r);
      check(r && !r.none && r.paid === r.until, '3. последний платёж — в месяц срока', r);
      check(errors.length === 0, '3. без ошибок', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4524 });
      const r = await ev(pg, () => {
        if (typeof openWin452 !== 'function') return { none: 1 };
        __adult(); const k = __kid(15, 'm');
        __month();
        cfg452.p = 1; cfg452.again = 0; cfg452.gap = [0, 0];
        const titles = [];
        for (let i = 0; i < 3; i++) {
          s.kids452.last = null; s.kids452.mt = null;
          month452(); const q = __win('ask'); if (!q) return { noAsk: i };
          resolvePending(); __btn(/^Отказать$/).click(); titles.push(s.log[0]?.title);
        }
        const kk = kid452(k.id), sneak = kk.sneak;
        const sneakRec = s.log.slice(0, 4).some(e => /^Перестала? спрашивать · /.test(e.title));
        cfg452.sneak.p = 1; s.kids452.last = null; s.kids452.mt = null; s.pending = [];
        month452(); const q = __win('caught'); if (!q) return { noCaught: 1, pend: s.pending.map(x => x.k), sneak };
        resolvePending();
        const talk = __btn(/^Поговорить спокойно/), shown = +((/(\d+)%/.exec(talk.textContent) || [])[1]);
        const want = chance436('452|open|' + k.id + '|' + q.t, openOdds452(k));
        talk.click();
        return { titles, sneak, sneakRec, shown, wantN: want.n, ok: want.ok, after: kid452(k.id).sneak, rec: s.log[0]?.title };
      });
      check(r && !r.none && r.sneak != null && r.sneakRec, '4. три отказа — «Перестал спрашивать», ребёнок скрытнее', r);
      check(r && r.shown === r.wantN && (r.ok ? r.after == null : r.after != null) && /^Тайком · /.test(r.rec || ''), '4. «Тайком»: «станет честнее — N%» = исход', r);
      check(errors.length === 0, '4. без ошибок', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4525 });
      const r = await ev(pg, () => {
        if (typeof openWin452 !== 'function') return { none: 1 };
        __adult({ age: 52, cashK: 6 }); const k = __kid(26, 'f');
        __month();
        const t = s.clock.ticks, P = st303(); P.kids[k.id] = { out: t - 20, boom: null };
        cfg452.back.p = 1; s.kids452.last = null; s.kids452.mt = null; s.pending = [];
        month452(); const q = __win('back'); if (!q) return { noBack: 1, pend: s.pending.map(x => x.k) };
        resolvePending(); const bl = __labels();
        __btn(/^Конечно, возвращайся/).click();
        const back = { out: P.kids[k.id].out, plan: P.kids[k.id].plan, t: s.clock.ticks, rec: s.log[0]?.title };
        // Знакомство с парой.
        const pt = person('Партнер', 27, 'm', s.country); s.people.push(pt); try { enrichPerson(pt); } catch (e) {}
        k.agency55 = k.agency55 || {}; k.agency55.partner = pt.id;
        cfg452.meet.p = 1; cfg452.back.p = 0; s.kids452.last = null; s.kids452.mt = null; s.pending = [];
        month452(); const m = __win('meet'); if (!m) return { back, noMeet: 1, pend: s.pending.map(x => x.k) };
        resolvePending(); const ml = __labels(); const aff0 = pt.inner.affection;
        __btn(/^Принять тепло/).click();
        const meet = { ml, met: s.kids452.met[pt.id], aff: pt.inner.affection - aff0, rec: s.log[0]?.title };
        // Деньги на свадьбу — просьба 344.
        k.inner.trust = 80; cfg452.meet.p = 0; cfg452.money.p = 1; s.kids452.last = null; s.kids452.mt = null; s.pending = [];
        if (s.money344) s.money344.req = null;
        month452();
        const req = s.money344?.req;
        let text = '';
        if (req) { __close(); lendMenu344(req.id); text = document.querySelector('#modal')?.innerText || ''; __close(); }
        return { bl, back, meet, req: req && { why: req.why452, amt: req.amt, n: req.n }, text: text.slice(0, 400) };
      });
      check(r && !r.none && r.back && r.back.out === null && r.back.plan > r.back.t && /^Обратно домой · /.test(r.back.rec || ''), '5. «Обратно домой»: ребёнок снова живёт с вами (303), запись', r);
      check(r && r.meet && r.meet.met != null && r.meet.aff > 0 && /^Знакомство с парой · /.test(r.meet.rec || ''), '5. «Знакомство с парой»: тепло к паре, один раз', r);
      check(r && r.req && r.req.why === 'wed' && r.req.n === 12 && /свадьб/i.test(r.text), '5. деньги на свадьбу — просьба 344 со своим текстом', r);
      check(errors.length === 0, '5. без ошибок', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4526, age: '0' });
      const r = await ev(pg, () => {
        if (typeof openWin452 !== 'function') return { none: 1 };
        for (let i = 0; i < 3; i++) __month();
        __grow(15); familySchoolState(); s.school.grades = 40;
        __month();
        const before = schedule23().study;
        cfg452.drop.hero.p = 1; s.kids452.last = null; s.kids452.mt = null; s.pending = [];
        month452(); const q = __win('hdrop'); if (!q) return { noWin: 1, age: s.age, hp: typeof homeParents298 === 'function' ? homeParents298().length : -1, pend: s.pending.map(x => x.k), sch: !!s.school };
        resolvePending();
        const labels = __labels();
        const col = __btn(/^Пойти в колледж/), work = __btn(/^Пойти работать/);
        const shown = +((/(\d+)%/.exec(col.textContent) || [])[1]), want = chance436('452|hdrop|college|' + q.t, heroOdds452('college'));
        const workDis = !!work && (work.disabled || work.getAttribute('aria-disabled') === 'true');
        col.click();
        const left = s.school.left452, after = schedule23().study;
        const prog = { level: 'bachelor', field: Object.keys(fields16)[0], language: country16[s.country][0], minLanguage: 0, selectivity: 0, country: s.country };
        const why = left ? admission16(prog).why.join('; ') : '';
        return { labels, shown, wantN: want.n, ok: want.ok, left: !!left, before, after, why, workDis, heroSchool: heroSchool320() };
      });
      check(r && !r.none && !r.noWin && r.labels.some(l => /^Пойти в колледж/.test(l)) && r.labels.includes('Остаться в школе'), '6. окно «Уйти из школы?» герою 15 лет', r);
      check(r && !r.none && !r.noWin && r.shown === r.wantN && r.ok === r.left, '6. «родители согласятся — N%» = исход', r);
      check(r && r.workDis, '6. в России работать вместо учёбы с 15 нельзя — кнопка серая', r);
      check(r && !r.none && !r.noWin && (!r.left || r.before === 30 && r.after === 0 && /аттестата/.test(r.why) && r.heroSchool === false), '6. ушли — школьных часов нет, без аттестата в вуз нельзя', r);
      check(errors.length === 0, '6. без ошибок', errors);
      await ctx.close();
      const B = await page(browser, { seed: 4527, country: 'us' });
      const k = await ev(B.pg, () => {
        if (typeof openWin452 !== 'function') return { none: 1 };
        __adult(); const k = __kid(16, 'm'); k.school.grades = 35;
        __month();
        cfg452.drop.kid.p = 1; cfg452.p = 0; s.kids452.last = null; s.kids452.mt = null; s.pending = [];
        month452(); const q = __win('kdrop'); if (!q) return { noWin: 1 };
        resolvePending(); const labels = __labels(); const w = __btn(/^Отпустить работать/);
        const dis = w.disabled || w.getAttribute('aria-disabled') === 'true';
        w.click();
        return { labels, dis, left: k.school.left452, occ: k.occupation, rec: s.log[0]?.title };
      });
      check(k && !k.none && !k.noWin && !k.dis && k.left && k.left.how === 'work' && /^Из школы — на работу · /.test(k.rec || ''), '6. ребёнок героя в США в 16 — можно уйти работать', k);
      check(B.errors.length === 0, '6. без ошибок (ребёнок)', B.errors);
      await B.ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4528 });
      const r = await ev(pg, () => {
        if (typeof openWin452 !== 'function') return { none: 1 };
        __adult(); const k = __kid(14, 'f');
        for (let i = 0; i < 3; i++) __month();
        kid452(k.id).phone = { t0: s.clock.ticks, until: s.clock.ticks + 40, paid: null };
        const a = SNAP(); render(); try { lines27514(); monthlyBudget(); forecast27514(3); } catch (e) {} const b = SNAP();
        const O = s, F = JSON.parse(JSON.stringify(s));
        const keep = B452.transformLife274; B452.transformLife274 = () => null;
        try { transformLife274(F, O); } catch (e) {} finally { B452.transformLife274 = keep; }
        return { same: a === b, diff: a === b ? [] : __diff(a, b), had: !!O.kids452, gone: !F.kids452 };
      });
      check(r && !r.none && r.same, '7. отрисовка, строки и прогноз не пишут в s', r);
      check(r && r.had && r.gone, '7. продолжение 274 снимает s.kids452', r);
      check(errors.length === 0, '7. без ошибок', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
