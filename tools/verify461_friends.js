// Проверки сборки 461 «Дружба как живая система» (friends461-data.js, friends461.js, friends461-win.js).
//   node tools/verify461_friends.js            — с индексом цен 294
//   INF=off node tools/verify461_friends.js    — без индекса
//   BASE=1 — index.html без файлов 461: проверки нового поведения падают.   ONLY=0,2 — разделы.   DOCS=1 — копия текстов.
//  0. Подключение, кэш и build414, director, text_audit, order_check, без Math.random и верхних let/var.
//  1. Под webdriver без window.__fr461On — s побайтово как без файлов 461 (взрослый с друзьями, 24 месяца).
//  2. Друг просит: потеря работы и утрата партнёра замечаются по снимку; окно — «Побыть рядом» / «Позвонить» /
//     «Одолжить» (заём 344) / «Не сейчас»; ответ помнится; Math.random не тратится.
//  3. Не пришли — близость тает быстрее; помогли — таяние 347 молчит.
//  4. Удары 334: кому помогали — согласится охотнее и придёт сам.
//  5. Взаимность: друг звал дважды, вы — ни разу — обида, первым не зовёт; позвали сами — снова зовёт.
//  6. Старая компания: три друга одного круга — окно раз в год со своим местом; два пропуска — собираются без вас.
//  7. Размолвка: «Позвонить первым · помиритесь — N%» = исход, «Отпустить» — роль «Знакомый» и запись с причиной.
//  8. Разошлись после переезда; отрисовка не пишет в s; продолжение 274 снимает состояние.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="friends461(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

if (process.env.DOCS === '1') {
  const vm = require('vm'), ctx = {}; vm.createContext(ctx);
  vm.runInContext(D('friends461-data.js') + ';this.T=T461;', ctx);
  const T = ctx.T, out = ['# Тексты сборки 461 «Дружба как живая система»', '', 'Собрано из friends461-data.js (`DOCS=1 node tools/verify461_friends.js`). Разметка: [м|ж] — герой, <м|ж> — друг, {N} — имя.', ''];
  const walk = (o, p) => { if (typeof o === 'string') out.push('- **' + p + '**: ' + o); else if (Array.isArray(o)) o.forEach((x, i) => walk(x, p + ' ' + (i + 1))); else for (const k of Object.keys(o)) walk(o[k], p ? p + '.' + k : k); };
  walk(T, '');
  fs.mkdirSync(path.join(ROOT, 'docs/plans/friends'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/plans/friends/texts-461.md'), out.join('\n') + '\n');
  console.log('docs/plans/friends/texts-461.md'); process.exit(0);
}

async function page(browser, { country = 'ru', seed = 461, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__fr461On = 1; window.__money344On = 1; } }, on);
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
  // 461: зерно и счётчики — в том же вызове, что start(): иначе между вызовами асинхронные ответы хранилища и браузера
  // успевают взять случайные числа основного потока, и под нагрузкой жизнь (имя героя) выходила другой.
  await pg.evaluate(async () => { try { if (typeof store304 !== 'undefined' && store304.idle) await store304.idle(); } catch (e) {} });
  await pg.evaluate(([sd, at]) => {
    if (window.__detBirth) window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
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
    window.__win = kind => { s.pending = s.pending.filter(q => q.type === 'fr461' && (!kind || q.k === kind)); return s.pending[0] || null; };
    window.__friend = (o = {}) => {
      const p = person('Друг', o.age || 34, o.gender || 'f', s.country); p.country = s.country; p.city18 = o.city || residenceCity();
      s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = 'Друг'; p.alive = true; p.age = o.age || 34;
      p.bond = o.bond ?? 72; p.inner = p.inner || {}; p.inner.trust = o.trust ?? 72; p.inner.affection = 70; p.inner.strain = 5;
      p.social17 = { meetings: 9, last: s.clock.ticks, circles: [] };
      if (o.ctx) p.contexts48 = { [o.ctx]: 'peer' };
      return p;
    };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('friends461-data.js'), j = order.indexOf('friends461.js'), w = order.indexOf('friends461-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > order.indexOf('kids452.js') && j === d + 1 && f90 > j && ORD.tail(order, j, f90) && w >= 0 && w < g && order.indexOf('money344.js') < d && order.indexOf('fate334.js') < d && order.indexOf('circles347.js') < d && order.indexOf('chance436.js') < d && order.indexOf('fixes27527.js') < d, '0. friends461 — после систем 27527/334/344/347/436, перед fixes27590*.js; -win — до gate277b.js', order.slice(d - 2, j + 3));
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['friends461.js', 'friends461-data.js', 'friends461-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: три файла, по порядку, одна строка');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || cache >= 322, '0. кэш life-offline-317.322 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 461 && +b414[3] === cache, '0. build414 — сборка 461 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    const dd = D('director277-data.js');
    check(BASE || /\['answer',\{fn:'fr461'\}\]/.test(dd) && /\['ordinary',\{fn:'fr461o'\}\]/.test(dd) && /pendingClass277\.fr461='answer'/.test(dd) && /freqTable277\.fr461/.test(dd), '0. director277-data.js: записи, окно, частота 461');
    check(BASE || /LIVE_DATA = \{[^}]*'friends461-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'friends461-data\.js'/.test(D('tools/text_audit.py')), '0. friends461-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /friends461:\s*461/.test(D('tools/order_check.js')), '0. order_check: LATE.friends461');
    const src = BASE ? '' : ['friends461.js', 'friends461-win.js', 'friends461-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/Math\.random = (keep|function)/g, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || /461/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-461.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/friends/texts-461.md')) && /'461'/.test(D('ui453-data.js')), '0. CLAUDE.md, CHANGES-461.txt, тексты, «Что нового»');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 461' : 'код: файлы 461') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = () => { __adult(); const a = __friend({ ctx: 'school:x' }), b = __friend({ ctx: 'school:x', gender: 'm' }); __friend({ ctx: 'school:x' }); for (let i = 0; i < 24; i++) { if (i === 3 && a.agency55) a.agency55.job = null; __month(); } return SNAP(); };
      const A = await page(browser, { on: false }); const a = await ev(A.pg, run);
      const B = await page(browser, { on: false, base: true }); const b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__fr461On — s побайтово как без файлов 461 (24 мес.)', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4612 });
      const r = await ev(pg, () => {
        if (typeof openWin461 !== 'function') return { none: 1 };
        __adult({ cashK: 6 });
        const f = __friend({ bond: 90 }), g = __friend({ gender: 'm', city: 'Нигде' });
        try { adultState55(f); adultState55(g); } catch (e) {}
        f.agency55.job = { title: 'Бухгалтер', incomeRatio: 1 };
        const partner = __friend({ gender: 'm' }); partner.role = 'Знакомый'; g.agency55.partner = partner.id;
        __month();
        const z0 = !!s.fr461 && !!s.fr461.sn[f.id];
        cfg461.ask.p = 1; cfg461.ask.pClose = 1; cfg461.gap = [0, 0];
        f.agency55.job = null; partner.alive = false;
        const done = __rand();
        s.fr461.mt = null; s.pending = []; s.fr461.last = null;
        month461();
        const evs = JSON.parse(JSON.stringify(s.fr461.ev));
        const q = s.pending.find(x => x.type === 'fr461' && x.k === 'ask');
        if (!q) { done(); return { noWin: 1, evs, z0 }; }
        s.pending = [q];
        resolvePending();
        const title = document.querySelector('#modal h2')?.textContent || '';
        const labels = __labels();
        const who = person461(q.n);
        let money = null;
        if (q.w === 'job') {
          const b = __btn(/^Одолжить ·/); const cash0 = s.cash, amt = money461Amt(who);
          if (b && !b.disabled) { b.click(); money = { spent: Math.round(cash0 - s.cash), amt: Math.round(amt), lent: (s.money344?.lent || []).filter(l => l.pid === who.id).length, h: (who.fr461.h || []).length }; }
          else money = { disabled: b && b.disabled, why: b && b.title, labels };
        } else __btn(/^Позвонить и поддержать$/).click();
        const rand = done();
        // второй — «Не сейчас»
        s.fr461.last = null; s.fr461.mt = null; s.pending = [];
        month461();
        const q2 = s.pending.find(x => x.type === 'fr461' && x.k === 'ask');
        let no = null;
        if (q2) { s.pending = [q2]; resolvePending(); const p2 = person461(q2.n); __btn(/^Не сейчас$/).click(); no = { n: (p2.fr461.n || []).length, rec: s.log.slice(0, 3).map(e => e.title), w: q2.w }; }
        return { z0, evs, w: q.w, title, labels, money, rand, no, fWho: q.n === f.id };
      });
      check(r && !r.none && r.z0 && r.evs && Object.values(r.evs).some(e => e.w === 'job') && Object.values(r.evs).some(e => e.w === 'loss'), '2. снимок замечает потерю работы и утрату партнёра друга', r);
      check(r && !r.noWin && /просит · /.test(r.title) && r.labels.some(l => /^Позвонить и поддержать$/i.test(l)) && r.labels.some(l => /^Не сейчас$/i.test(l)), '2. окно «Друг просит · Имя» с вариантами', r);
      check(r && r.money && r.money.spent === r.money.amt && r.money.lent === 1 && r.money.h === 1, '2. «Одолжить · сумма» — заём 344, списание = кнопке, помощь помнится', r);
      check(r && r.rand === 0, '2. месяц 461 и окно не тратят Math.random', r);
      check(r && r.no && r.no.n === 1 && r.no.rec.some(t => /^Не смогли · /.test(t)), '2. «Не сейчас» — запись и память отказа', r);
      check(errors.length === 0, '2. без ошибок', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4613 });
      const r = await ev(pg, () => {
        if (typeof fadeNo461 !== 'function') return { none: 1 };
        __adult(); const a = __friend(), b = __friend({ gender: 'm' }), c0 = __friend();
        __month();
        const T = Math.ceil((s.clock.ticks + 1) / 3) * 3;
        a.fr461 = { n: [T - 2] }; a.social17.last = T - 6; a.bond = 70;
        fadeNo461(T); const aBond = a.bond;
        b.fr461 = { h: [T - 2] }; b.social17.last = T - 18; b.bond = 70; c0.social17.last = T - 18; c0.bond = 70;
        fade347(T);
        return { aBond, bBond: b.bond, cBond: c0.bond };
      });
      check(r && !r.none && r.aBond === 69, '3. не пришли — ещё −1 к близости в квартал', r);
      check(r && !r.none && r.bBond === 70 && r.cBond === 69, '3. помогли — таяние 347 не трогает', r);
      check(errors.length === 0, '3. без ошибок', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4614 });
      const r = await ev(pg, () => {
        if (typeof openWin461 !== 'function') return { none: 1 };
        __adult(); const f = __friend(); __month();
        const A = { n: 7, i: 0, who: 'nobody', p0: null, help: {}, no: {}, came: {}, cameBy: [], g: 'work' };
        const p0 = askOdds334(f, A);
        f.fr461 = { h: [s.clock.ticks - 1] };
        const p1 = askOdds334(f, A);
        f.fr461 = { n: [s.clock.ticks - 1] };
        const p2 = askOdds334(f, A);
        f.fr461 = { h: [s.clock.ticks - 1] };
        cfg461.arc.came = 1;
        came334(A, s.clock.ticks);
        return { p0, p1, p2, came: A.came[f.id] != null, by: A.cameBy[0] };
      });
      check(r && !r.none && r.p1 > r.p0 && r.p2 < r.p0, '4. 334: помогали — согласие выше, отказали — ниже', r);
      check(r && r.came && (r.by || []).length >= 1, '4. 334: друг, которому помогали, приходит сам', r);
      check(errors.length === 0, '4. без ошибок', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4615 });
      const r = await ev(pg, () => {
        if (typeof recipMonth461 !== 'function') return { none: 1 };
        __adult(); const f = __friend(); __month();
        const z = s.fr461; z.t0 = s.clock.ticks - 30; s.social49 = s.social49 || { invitations: [], hosts: {}, lastOffer: -100 };
        s.social49.hosts = s.social49.hosts || {};
        const T = s.clock.ticks;
        s.social49.hosts[f.id] = { last: T - 10, count: 1 }; recipMonth461(z, T);
        s.social49.hosts[f.id] = { last: T - 4, count: 2 }; recipMonth461(z, T);
        s.social49.hosts[f.id] = { last: T, count: 3 }; recipMonth461(z, T);
        const hurt = f.fr461?.hurt === T, rec = s.log[0]?.title;
        const inHosts = socialHosts49().some(p => p.id === f.id);
        const keep = B461.planMeeting53; B461.planMeeting53 = () => true;
        try { planMeeting53(f.id, 'coffee'); } finally { B461.planMeeting53 = keep; }
        const back = !f.fr461.cool && z.my[f.id] === T;
        return { hurt, rec, inHosts, back, inv: z.inv[f.id] };
      });
      check(r && !r.none && r.hurt && /^Всё время зову я · /.test(r.rec || ''), '5. друг звал, а вы нет — обида и запись', r);
      check(r && !r.none && r.inHosts === false, '5. обиделся — первым не зовёт (socialHosts49)', r);
      check(r && r.back, '5. позвали сами — обида снята', r);
      check(errors.length === 0, '5. без ошибок', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4616 });
      const r = await ev(pg, () => {
        if (typeof meetMonth461 !== 'function') return { none: 1 };
        __adult({ cashK: 5 }); const F = [__friend({ ctx: 'school:ru:x:public' }), __friend({ ctx: 'school:ru:x:public', gender: 'm' }), __friend({ ctx: 'school:ru:x:public' })];
        __month();
        const z = s.fr461, T0 = s.clock.ticks; let q = null, T = T0;
        for (let i = 0; i < 12 && !q; i++) { T = T0 + i; s.pending = []; if (meetMonth461(z, T)) q = s.pending[0]; }
        if (!q) return { noWin: 1, groups: groups461() };
        resolvePending();
        const title = document.querySelector('#modal h2')?.textContent || '', labels = __labels(), cash0 = s.cash;
        const go = __btn(/^Прийти ·/); go.click();
        const g = z.grp[q.g], spent = Math.round(cash0 - s.cash), fee = Math.round(nice461(c().cost * cfg461.meet.fee));
        const after = { n: g.n, place: g.place, rec: s.log[0]?.title };
        // два пропуска подряд
        for (let k = 0; k < 2; k++) { g.last = null; s.pending = []; let q2 = null; for (let i = 0; i < 24 && !q2; i++) { if (meetMonth461(z, T + 12 * (k + 1) + i - 6)) q2 = s.pending[0]; } if (!q2) return { noWin2: k, after }; resolvePending(); __btn(/^В этот раз без меня$/).click(); }
        return { title, labels, spent, fee, after, off: g.off, rec: s.log[0]?.title };
      });
      check(r && !r.none && !r.noWin && /^Старая компания · /.test(r.title) && r.labels.some(l => /^Прийти ·/i.test(l)), '6. окно «Старая компания · …» для трёх друзей одного круга', r);
      check(r && r.after && r.after.n === 1 && r.after.place && r.spent === r.fee, '6. «Прийти · сумма» — списание = кнопке, своё место', r);
      check(r && r.off === true && /^Собираются без вас · /.test(r.rec || ''), '6. два пропуска подряд — собираются без вас', r);
      check(errors.length === 0, '6. без ошибок', errors);
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4617 });
      const r = await ev(pg, () => {
        if (typeof quarrelMonth461 !== 'function') return { none: 1 };
        __adult(); const f = __friend(), g = __friend({ gender: 'm' }); __month();
        const z = s.fr461, T = Math.ceil((s.clock.ticks + 1) / 3) * 3;
        f.fr461 = { n: [T - 1] }; g.fr461 = { n: [T - 1] }; cfg461.q.p = 1;
        s.pending = []; quarrelMonth461(z, T); const q = s.pending[0];
        if (!q) return { noWin: 1 };
        const p = person461(q.n);
        resolvePending();
        const btn = __btn(/^Позвонить первым/), txt = btn ? btn.textContent : '';
        const want = chance436('461|mend|' + p.id + '|' + q.t, mendOdds461(p));
        const shown = +((/(\d+)%/.exec(txt) || [])[1]);
        const done = __rand(); btn.click(); const rand = done();
        const rec = s.log[0]?.title;
        // второй друг — «Отпустить»
        const other = p.id === f.id ? g : f; other.fr461.qt = null; s.pending = []; quarrelMonth461(z, T + 3);
        const q2 = s.pending[0]; let end = null;
        if (q2) { resolvePending(); __btn(/^Отпустить$/).click(); end = { role: other.role, why: other.fr461.end?.why, rec: s.log[0]?.title }; }
        return { r: q.r, shown, wantN: want.n, wantOk: want.ok, rec, rand, end };
      });
      check(r && !r.none && !r.noWin && r.r === 'help' && r.shown === r.wantN && (r.wantOk ? /^Помирились · /.test(r.rec) : /^Не помирились · /.test(r.rec)), '7. размолвка (тема — отказ в помощи): «помиритесь — N%» = исход', r);
      check(r && r.rand === 0, '7. выбор не тратит Math.random', r);
      check(r && r.end && r.end.role === 'Знакомый' && r.end.why === 'quarrel' && /^Разошлись · /.test(r.end.rec), '7. «Отпустить» — роль «Знакомый», запись с причиной', r);
      check(errors.length === 0, '7. без ошибок', errors);
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4618 });
      const r = await ev(pg, () => {
        if (typeof driftMonth461 !== 'function') return { none: 1 };
        __adult(); const f = __friend(); __month();
        const z = s.fr461, T = Math.ceil((s.clock.ticks + 1) / 3) * 3;
        f.country = s.country === 'de' ? 'fr' : 'de'; f.fr461 = { mv: T - 14 }; f.social17.last = T - 15; delete f.contactTick05; delete f.personalLast27527; delete f.return27527; delete f.lastVisit; f.since27527 = T - 20; f.bond = 40; z.dr = null;
        driftMonth461(z, T);
        const drift = { role: f.role, why: f.fr461.end?.why, rec: s.log[0]?.title, city: f.city18, rc: residenceCity(), cc: [f.country, s.country], inS: s.people.includes(f), fr: JSON.stringify(f.fr461), bond: f.bond, z: z.dr };
        // отрисовка не пишет
        render(); const a = SNAP(); render(); render(); const b = SNAP();
        // продолжение 274
        const keep = B461.transformLife274; B461.transformLife274 = () => null;
        const F = { fr461: { v: 461 }, people: [{ id: 'x', fr461: { h: [1] } }] };
        try { transformLife274(F, {}); } finally { B461.transformLife274 = keep; }
        return { drift, same: a === b, dif: a === b ? null : __diff(a, b), q: quiet461(f, T), far: farFromYou27527(f), cont: !('fr461' in F) && !('fr461' in F.people[0]) };
      });
      check(r && !r.none && r.drift.role === 'Знакомый' && r.drift.why === 'move' && /^Разошлись · /.test(r.drift.rec || ''), '8. переехал и замолчал — «Разошлись · Имя» с причиной', r);
      check(r && r.same, '8. отрисовка не пишет в s', r);
      check(r && r.cont, '8. продолжение 274 снимает s.fr461 и p.fr461', r);
      check(errors.length === 0, '8. без ошибок', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
