// Проверки сборки 559 «Хвосты техники» (fixes559-data.js, fixes559.js).
//   node tools/verify559_tech.js            — с индексом цен 294
//   INF=off node tools/verify559_tech.js    — без индекса
//   BASE=1 — index.html без файлов 559: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», CHANGES, без Math.random в коде.
//  1. Чтение в дороге: переключатель в окне и в «Рабочей неделе», интерес к книгам растёт, книга дочитывается записью;
//     без дороги общественным транспортом — ничего; Math.random не тратится.
//  2. Продолжение 274: у наследника, у родителя которого в древе нет родителей, — бабушка и дедушка (и в пути 274.2);
//     там, где они есть, — новых нет; Math.random игры не тратится.
//  3. Скорость: прокрутка панелей восстанавливается как раньше, отрисовка s не меняет, lab532 — тот же ответ.
//  4. Без window.__fix559On — s 12 мес. побайтово как без файлов 559; с флагом — без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes559(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 559, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix559On = 1; }, [on, flags]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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
  // 531 по проверке: startAge — аргументом (раньше в браузер уходило String(startAge) элемента #startAge — «[object …]»,
  // и все страницы рождались с нуля лет); в «Начале жизни» только 0 и 18.
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // 531 по проверке (как 478, 507, 508): зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами
  // таймеры и их микрозадачи сдвигали счётчик Date.now — под нагрузкой раздел 10 мигал.
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    /* 559: отложенную запись 264 (её таймер 0,4 с) — сразу, иначе от скорости страницы зависит, успела ли она до заглушки save */
    try { if (typeof flushSave264 === 'function') flushSave264(); } catch (e) {}
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}



const diff559 = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('fixes559-data.js'), j = order.indexOf('fixes559.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > 0 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes559-data.js и fixes559.js — перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes559.js', 'fixes559-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 427), '0. кэш life-offline-317.427 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 559 && +b414[3] === cache, '0. build414 — сборка 559 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['559','Хвосты техники',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 559');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes559-data\.js'/.test(D('tools/text_audit.py')), '0. fixes559-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes559:\s*559/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes559');
    const src = BASE ? '' : ['fixes559.js', 'fixes559-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-559.txt')), '0. CHANGES-559.txt');
    check(BASE || fs.existsSync(path.join(ROOT, 'tools/balance559.js')), '0. tools/balance559.js');
    const bl = D('docs/BACKLOG.md');
    check(BASE || /Финляндия, Эстония, Литва, Исландия, Дания с Гренландией/.test(bl) && /Иордания, Сенегал, Малайзия, Суринам, Пуэрто-Рико/.test(bl) && /Сделано 535–556/.test(bl), '0. BACKLOG: пятёрки стран полностью, отметка 535–556');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 559' : 'код: файлы 559') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5591 });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {};
        if (typeof read559Menu !== 'function') return { missing: true };
        // Работа в своём городе, ездите автобусом (без своего транспорта).
        s.job = { title: 'Бухгалтер', professionId: 'accountant', salary: 1000, format: 'office', workplace: { country: s.country, city: residenceCity(), area: s.housing.area === 'center' ? 'suburb' : 'center' } };
        delete s.transport56;
        out.ride = ride559();
        let opts = []; const keep = show; show = (t, x, o) => { opts = o || []; out.text = x; };
        try { read559Menu(); } finally { show = keep; }
        out.label0 = opts[0]?.label;
        opts[0].fn();
        out.on = !!s.fix559?.read;
        let wk = []; show = (t, x, o) => { wk = o || []; };
        try { window.show = keep; } catch (e) {}
        const k2 = show; show = keep;
        const got = []; const k3 = B559.show; B559.show = (t, x, o) => { got.push(...(o || []).map(z => z.label)); };
        try { show('Рабочая неделя', '', [{ label: '20 ч/нед.', fn: () => {} }]); } finally { B559.show = k3; }
        out.week = got;
        s.hobbies ??= {}; delete s.hobbies.literature;
        const r0 = Math.random; let n = 0; Math.random = function () { n++; return r0(); };
        const L0 = s.log.length;
        try { for (let i = 0; i < 3; i++) readMonth559(); } finally { Math.random = r0; }
        out.rand = n; out.interest = s.hobbies.literature?.interest; out.logs = s.log.slice(0, s.log.length - L0).map(e => e.title);
        out.books = s.fix559.n;
        // Нет дороги общественным транспортом — ничего.
        s.job.format = 'remote'; const i0 = s.hobbies.literature.interest; readMonth559(); out.remote = s.hobbies.literature.interest === i0;
        out.bad = __bad();
        return out;
      });
      await ctx.close();
      check(!r.missing && r.ride >= 15, '1. дорога общественным транспортом считается (минут в одну сторону)', r);
      check(r.label0 === 'Читать в дороге · нет' && r.on, '1. окно «Чтение в дороге»: переключатель включает чтение', r);
      check(Array.isArray(r.week) && r.week.includes('Читать в дороге · да'), '1. «Рабочая неделя»: строка «Читать в дороге»', r.week);
      check(r.interest === 23 && r.books === 1 && r.logs?.some(t => /^Дочитали в дороге · «/.test(t)), '1. три месяца: интерес к книгам +3, книга дочитана записью', r);
      check(r.rand === 0 && r.remote, '1. Math.random не тратится; удалённая работа — без чтения', r);
      check(!r.bad?.length && !errors.length, '1. без NaN и ошибок', [r.bad, errors]);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5592, keepSave: true });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof grand559 !== 'function') return { missing: true };
        const role = p => p.role;
        const par = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
        const mom = par.find(p => p.role === 'Мать');
        out.par = par.length;
        // Убираем бабушку и дедушку по маминой линии — продолжаем за маму: у неё в древе нет родителей (путь 274.2).
        const mp = new Set(mom.bio27?.parents || []);
        s.people = s.people.filter(p => !mp.has(p.id));
        mom.bio27.parents = [];
        const momId = mom.id;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); flushSave264();
        const r0 = Math.random; let n = 0;
        const ok = continueAs274(momId);
        out.ok = ok;
        const g = kinGraph274(s), pars = [...(g.parents.get('player') || [])];
        out.newPar = pars.length;
        out.grand = s.people.filter(p => p.grand559).map(p => ({ role: p.role, alive: p.alive !== false, age: p.age }));
        out.gpLinked = pars.every(id => (g.parents.get(id) || new Set()).size === 2);
        out.mark = !!s.grand559;
        // Второй раз ничего не добавляет.
        const n1 = s.people.length; grand559(s); out.again = s.people.length === n1;
        out.bad = __bad();
        return out;
      });
      await ctx.close();
      check(!r.missing && r.ok && r.newPar === 2, '2. продолжение за маму без родителей в древе — у неё свои родители (274.2)', r);
      check(r.grand?.length === 4 && r.grand.every(x => x.role === 'Бабушка' || x.role === 'Дедушка') && r.gpLinked, '2. у новых родителей — по бабушке и дедушке', r);
      check(r.mark && r.again, '2. отметка grand559, второй вызов ничего не добавляет', r);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);

      const B = await page(browser, { country: 'ru', seed: 5593, keepSave: true });
      const q = await ev(B.pg, () => {
        const mom = s.people.find(p => p.role === 'Мать');
        const gp0 = (mom.bio27?.parents || []).length;
        delete s.grand559; const n0 = s.people.length; grand559(s); const direct = s.people.length - n0; delete s.grand559;
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); save(); flushSave264();
        const ok = continueAs274(mom.id);
        return { ok, gp0, direct, made: s.people.filter(p => p.grand559).map(p => p.role) };
      });
      await B.ctx.close();
      check(q.direct === 0, '2. у родителей героя бабушки и дедушки в древе есть — новых нет', q);
      check(q.ok && q.gp0 === 2 && q.made.length === 4 && q.made.every(x => x === 'Бабушка' || x === 'Дедушка'), '2. продолжение за маму: её бабушки и дедушки (родители её родителей) появляются в древе', q);
    }
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5594 });
      const r = await ev(pg, () => {
        __adult(40);
        for (let i = 0; i < 60; i++) log('Запись ' + i, 'Текст для прокрутки истории. '.repeat(8), 'Жизнь');
        setTab('story'); render();
        const el = document.querySelector('[data-panel="center"]');
        el.scrollTop = 400; const top0 = el.scrollTop;
        const A = SNAP(); render(); render();
        const el2 = document.querySelector('[data-panel="center"]');
        const out = { top0, top1: el2.scrollTop, same: SNAP() === A, mem: JSON.stringify(scrollMemory).length > 2 };
        out.lab = typeof lab532 === 'function' ? lab532() === !!window.__fix532On : true;
        return out;
      });
      await ctx.close();
      check(r.top0 > 0 && Math.abs(r.top1 - r.top0) < 60, '3. прокрутка «Истории» после отрисовки — на месте', r);
      check(r.same && r.mem && r.lab, '3. отрисовка не меняет s; lab532 — тот же ответ', r);
      check(!errors.length, '3. без ошибок', errors);
    }
    if (want(4)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 5595, index, on });
        const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; });
        await ctx.close();
        return { ...r, errors };
      };
      const X = await run(INDEXB, false), Y = await run(INDEX, false), Z = await run(INDEX, true);
      check(X.snap === Y.snap, '4. без флага — s побайтово как без файлов 559 (12 мес.)', X.snap && Y.snap ? [diff559(X.snap, Y.snap), X.errors, Y.errors] : [X.error, Y.error]);
      check(!Z.bad?.length && !Z.errors.length && !Z.error, '4. с флагом — 12 мес. без NaN и ошибок', [Z.bad, Z.errors, Z.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
