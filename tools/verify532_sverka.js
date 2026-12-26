// Проверки сборки 532 «Сверка №33» (fixes532-data.js, fixes532.js, fixes532.css).
//   node tools/verify532_sverka.js            — с индексом цен 294
//   INF=off node tools/verify532_sverka.js    — без индекса
//   BASE=1 — index.html без файлов 532: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var; тесты 27516, 2733, 27574.
//  1. Семейные окна: сборки со своими списками видят окна других сборок (cfg478.fam) — и не своё.
//  3. Отрисовка «Людей» не пишет в s (enrichPerson не выбирает работу Math.random).
//  4. Карточка программы колледжа: одна строка «Колледж».
//  6. 531: уезжает один второй родитель — записи о нём одном.
// 11. 412: в месяц шага поездки отрисовка и прогноз не зовут travelWhy52 десятки раз.
// 12. 527: «Чей это праздник» — повторный праздник с друзьями без «первый раз».
// 13. Новая фамилия после свадьбы не делает полного тёзку.
// 15. 410: пока ждут ребёнка — не уезжают.  17. Практика — с 16 лет.  18. Повторы.  19. Тексты.
// 20. 513: прогноз = факт через приговор (штраф, конец работы).  22. 411: повод 54 в прогнозе решения героя.
// 23. «Папа уехал»: с бабушкой.  24. 411: варианты повода — как в окне.  25. 410: seg410 — правило шага.
// 26–27. 513: прогноз = факт на полгода (срок и залог 43; условно, мало денег, долг).  28. 412: цена плана в ходе месяца.
// 10. Без window.__fix532On — s побайтово как без файлов 532 (24 мес.); с ним — 24 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes532(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
const ALL = (() => { const fl = new Set(); for (const m of INDEX0.match(/src="[^"?]+\.js/g) || []) { try { for (const x of D(m.slice(5)).match(/window\.__[a-zA-Z0-9]+On\b/g) || []) fl.add(x.slice(7)); } catch (e) {} } for (const x of ['__learn403On', '__ui453On', '__fix532On']) fl.delete(x); return [...fl]; })(); /* 532: все флаги сборок, кроме обучения 403 и интерфейса 453 */
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 532, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__fix532On = 1; }, [on, flags]);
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

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), j31 = order.indexOf('fixes531.js'), d = order.indexOf('fixes532-data.js'), j = order.indexOf('fixes532.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > j31 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes532-data.js и fixes532.js — после fixes531.js, перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || /fixes528\.css[^>]*>\s*<link rel="stylesheet" href="fixes532\.css\?v=532">/.test(INDEX0) || /href="fixes532\.css\?v=532"/.test(INDEX0), '0. fixes532.css подключён');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes532.js', 'fixes532-data.js', 'fixes532.css'].every(x => off.includes(x)) && JSON.stringify(off) === raw, '0. offline-assets.json: три файла, одна строка');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 402), '0. кэш life-offline-317.402 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 532 && +b414[3] === cache, '0. build414 — сборка 532 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || require('./lib/ver454').dv(INDEX0, 405), '0. director277-data.js — ?v не меньше своего номера (541: кэш поднимают и без правки таблиц)');
    check(BASE || /\['532','Сверка №33',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 532');
    const ta = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes532-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes532-data\.js'/.test(ta), '0. fixes532-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /fixes532:\s*(53[2-9]|5[4-9][0-9])/.test(D('tools/order_check.js')), '0. order_check: LATE.fixes532');
    const src = BASE ? '' : ['fixes532.js', 'fixes532-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src) && !/\beval\(/.test(src), '0. без Math.random, eval, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-532.txt')) && fs.existsSync(path.join(ROOT, 'docs/handoff/claude-532.md')), '0. CHANGES-532.txt и docs/handoff/claude-532.md');
    check(BASE || /\.tl518/.test(D('tools/verify2733_study.js')) && /Изменить рабочие часы\\s\*сейчас \(\[\^\\n\]\*\)\/i/.test(D('tools/verify27516_hours.js')) && /4fb23f2/.test(D('tools/verify27574_saves.js')), '0. тесты 2733 (лента 518 — навигация), 27516 (/i), 27574 (OLD_REF 4fb23f2)');
    check(BASE || /Партнерств:'Партнёрств'/.test(D('display269.js')), '0. display269: ё в «партнёрств»');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 532' : 'код: файлы 532') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Семейные окна ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: 5321 });
      const r = await ev(pg, () => {
        s.director277 = s.director277 || {}; s.director277.g = s.director277.g || {};
        const P = {};
        const fn = n => { try { return eval(n); } catch (e) { return null; } };
        for (const k of ['famWaits390', 'famWaits410', 'famWaits459', 'famWaits494', 'famWaits495', 'famWait497', 'famWait520']) { const f = fn(k); if (typeof f === 'function') P[k] = () => !!f(); }
        for (const k of ['busyRe363', 'busyRe446', 'busyRe498']) { const f = fn(k); if (typeof f === 'function') P[k] = () => { const r = f(); return (s.director277.g.held || []).some(h => r.test(h.q.type)); }; }
        for (const [w, r] of [['waitsRe342', 'famRe342'], ['waitsRe379', 'famRe379'], ['waitsRe477', 'famRe477'], ['waits499a', 'famRe499a'], ['waits504', 'cfg504.fam']]) { const f = fn(w), R = fn(r); if (typeof f === 'function' && R) P[w] = () => !!f(R); }
        const out = {}, test = t => { const o = {}; for (const [n, f] of Object.entries(P)) { s.pending = []; s.director277.g.held = [{ q: { type: t }, t: 0 }]; try { o[n] = f(); } catch (e) { o[n] = 'E'; } } s.director277.g.held = []; return o; };
        out.kids452 = test('kids452'); out.grey513 = test('grey513'); out.nk390 = test('nk390'); out.fam = String(cfg478.fam);
        return out;
      });
      const miss = r.kids452 ? Object.entries(r.kids452).filter(([, v]) => v !== true).map(([k]) => k) : ['?'];
      check(!miss.length, '1. окно 452 у шлюза видят все сборки со своими списками', [miss, r.error]);
      const miss2 = r.grey513 ? Object.entries(r.grey513).filter(([, v]) => v !== true).map(([k]) => k) : ['?'];
      check(!miss2.length, '1. окно 513 у шлюза видят все сборки со своими списками', miss2);
      check(r.nk390 && r.nk390.famWaits390 === false, '1. своё окно (nk390 у famWaits390) — не помеха', r.nk390);
      check(BASE || /ofw495/.test(r.fam || '') && /adopt499/.test(r.fam || ''), '1. cfg478.fam: ofw495 и adopt499');
      check(!errors.length, '1. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 3. «Люди» не пишут в s ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 5323, startAge: 18 });
      const r = await ev(pg, () => {
        for (let i = 0; i < 3; i++) __month();
        const ad = s.people.filter(p => p.alive !== false && p.age >= 18);
        for (const p of ad) delete p.careerVariety;
        const A = SNAP(); setTab('people'); render(); render(); const B = SNAP();
        return { same: A === B, n: ad.length, diff: A === B ? [] : __diff(A, B) };
      });
      check(r.n > 0 && r.same, '3. отрисовка «Людей» не меняет s', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 4, 5. Карточки учёбы ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: 5324, startAge: 18, country: 'de' });
      const r = await ev(pg, () => {
        const p = programs16.find(p => p.country === s.country && p.c505) || programs16.find(p => p.country === s.country && p.level === 'vocational');
        if (!p) return { none: 1 };
        programDetails16(p.id);
        const rows = [...document.querySelectorAll('#modal dt')].map(d => d.textContent.trim());
        closeModal();
        return { n: rows.filter(x => /^Колледж$/i.test(x)).length, rows };
      });
      check(r.n <= 1, '4. карточка программы колледжа — не больше одной строки «Колледж»', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 6. Переезд одного второго родителя ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, '__fix531On'], seed: 5326, startAge: 10 });
      const r = await ev(pg, () => {
        const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
        if (!mom || !dad) return { none: 1 };
        s.family17 = s.family17 || ensureFamily17();
        s.family17.separation132 = { otherParentId: dad.id, caregiverId: mom.id };
        s.housing.mode = 'parents'; s.housing.occupant = mom.id;
        for (const p of [mom, dad]) { p.country = s.country; p.privateCash = c().cost * 20; }
        const to = s.country === 'de' ? 'nl' : 'de';
        beginFamilyMove(dad, to);
        const m = s.family17.familyMove, prep = { t: s.log[0]?.title, x: s.log[0]?.text };
        if (m) completeFamilyMove17({ moveId: m.id });
        return { m: !!m, prep, gone: { t: s.log[0]?.title, x: s.log[0]?.text }, dadCc: dad.country, to };
      });
      check(r.m && /Папа/.test(r.prep.x || '') && !/^Родители готовят/.test(r.prep.x || ''), '6. «готовит переезд» — о папе одном', r.prep);
      check(r.m && /^Папа уехал/.test(r.gone.t || ''), '6. запись «Папа уехал», а не «Семья уехала»', r.gone);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 11. 412: проверки поездки ----------
    if (want(11)) {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, '__plans385On', '__plans412On'], seed: 5331, startAge: 18, country: 'us' });
      const r = await ev(pg, () => {
        window.__auto325Lvl = 'much'; s.cash = 5e6;
        for (let i = 0; i < 6; i++) __month();
        const z = st412(); try { setGoal296('travel', 'travel', {}); } catch (e) {}
        const c0 = travelCand412(z); if (!c0) return { noc: 1 };
        const T = t412(); z.plan = { id: 'pl412-travel-' + T, k: 'travel', at: T + 1, t0: T, w: c0.w, top: 0, cc: s.country, x: c0.x };
        /* 538: проверки приглашения в поездку, которое решит герой (прогноз 538), — не 412: считаются отдельно (n8) и тоже не десятки */
        let n = 0, n8 = 0; const tw = travelWhy52, lim = Error.stackTraceLimit; Error.stackTraceLimit = 200; /* весь стек: иначе кадр fixes538.js глубже десятого не виден */ travelWhy52 = function () { if (/fixes538\.js/.test(new Error().stack || '')) n8++; else n++; return tw.apply(this, arguments); };
        render(); render(); render(); const nr = n, nr8 = n8; n = 0; n8 = 0; try { forecast27514(); } catch (e) {} const nf = n, nf8 = n8;
        travelWhy52 = tw; Error.stackTraceLimit = lim; return { nr, nf, nr8, nf8 };
      });
      check(r.noc || r.nr <= 3 && r.nf <= 3, '11. три отрисовки и прогноз в месяц перед шагом — travelWhy52 не больше трёх раз', r);
      check(r.noc || r.nr8 + r.nf8 <= 12, '11. и проверки приглашения в поездку (538) — не десятки', r);
      check(!errors.length, '11. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 12, 13, 15, 17, 18, 19, 22 ----------
    if (want(12)) {
      const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: 5332, startAge: 18 });
      const r = await ev(pg, () => {
        const o = {};
        // 12
        if (typeof T527 === 'object' && T527.gen2) { s.fest527 = s.fest527 || {}; const a = T527.gen2.rParty; s.fest527.p532 = 1; o.party = T527.gen2.rParty !== a && T527.gen2.rParty === T532.rParty2; delete s.fest527.p532; }
        // 13
        const live = s.people.filter(p => p.alive !== false && p.age >= 18);
        const x = live.find(p => p.gender === 'f'), y = live.find(p => p.gender === 'm' && p !== x && p.surname !== x?.surname);
        if (x && y) {
          const J = JSON.stringify(s), xi = s.people.indexOf(x), yi = s.people.indexOf(y);
          takeName271(x, y); const nn = x.name;
          s = JSON.parse(J); const X = s.people[xi], Y = s.people[yi];
          const z = JSON.parse(JSON.stringify(X)); z.id = 'clone532'; z.name = nn; s.people.push(z);
          const n0 = X.name, r2 = takeName271(X, Y);
          o.tz = { n0, nn, after: X.name, r2, same: nn === n0 };
        }
        // 15
        const p410 = live.find(p => p !== x && p !== y);
        if (p410 && typeof goOk410 === 'function') {
          const T = s.clock.ticks; s.family27 = s.family27 || {}; s.family27.unions = s.family27.unions || [];
          s.family27.unions.push({ id: 'u532', a: p410.id, b: 'zz', status: 'together', due: T + 4 });
          o.go410 = goOk410(p410, T);
        }
        // 17
        const age0 = s.age; s.age = 15; const n0 = s.clock.tasks.length; try { skillTask16(Object.keys(fields16)[0]); } catch (e) { o.e17 = String(e); } o.skill = s.clock.tasks.length - n0; s.clock.tasks.length = n0; s.age = age0;
        // 18
        const st = new Set(); if (typeof T477 === 'object' && T477.sc?.stay?.r) for (let i = 0; i < 40; i++) { s.clock.ticks++; st.add(T477.sc.stay.r.go); } o.stay = st.size;
        // 19
        o.d455 = typeof date455 === 'function' ? date455(s.clock.ticks + 24) : '';
        s.log.unshift({ title: 'Тест 532', text: 'Сходили в кино Решили сами: давно хотелось.', tick: s.clock.ticks }); try { tidyLog532(); } catch (e) {} o.tidy = s.log[0].text; s.log.shift();
        s.log.unshift({ title: 'Тест 532', text: 'Она сказала: «Ты опять» Потом ушла.', tick: s.clock.ticks }); try { tidyLog532(); } catch (e) {} o.quote = s.log[0].text; s.log.shift();
        o.yo = typeof yoText269 === 'function' ? yoText269('Менеджер партнерств') : '';
        // 22
        o.occ = typeof PK411 === 'object' && PK411.has('occasion');
        return o;
      });
      check(r.party === true, '12. 527: повторный праздник с друзьями — без «первый раз»', r.party);
      check(!r.tz || r.tz.after === r.tz.n0 && r.tz.r2 === false, '13. новая фамилия не делает полного тёзку — остаётся прежняя', r.tz);
      check(r.go410 === false, '15. 410: пока в паре ждут ребёнка — не уезжают', r.go410);
      check(r.skill === 0, '17. практика по направлению — не раньше 16 лет', r);
      check(r.stay >= 3, '18. 477 «Уезжать не хотелось» — разные слова', r.stay);
      check(/^[а-яё]+ \d{4}$/.test(r.d455 || ''), '19. дата вклада — «декабря 2076»', r.d455);
      check(/кино\. Решили сами/.test(r.tidy || ''), '19. точка перед припиской «Решили сами»', r.tidy);
      check(/«Ты опять»\. Потом/.test(r.quote || ''), '19. точка после реплики в кавычках', r.quote);
      check(/партнёрств/.test(r.yo || ''), '19. «Менеджер партнёрств» с ё', r.yo);
      check(r.occ === true, '22. 411: повод 54 — среди развилок прогноза', r.occ);
      check(!errors.length, '12. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 20. 513: прогноз = факт через приговор ----------
    if (want(20)) {
      const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: 11, startAge: 18 });
      const r = await ev(pg, () => {
        const out = {};
        for (let i = 0; i < 3; i++) __month();
        const d = 30 - s.age; s.age = 30; s.birthYear -= d; s.health = 90; s.illness = null;
        try { thought277.auto.base = 0; } catch (e) {}
        s.job = generateJob(); s.job.salary = Math.round(c().wage); s.job.tenure = 24; s.workHours = 40;
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close(); s.cash = c().cost * 3; __month();
        s.grey512 = s.grey512 || {}; s.grey512.kn = s.grey512.kn || {};
        if (typeof caught513 !== 'function') return { none: 1 };
        caught513({ k: 'papers', got: c().cost * .5, cc: s.country, pid: null }, s.grey512);
        const q = cases513()[0]; if (!q) return { noq: 1 };
        q.g513.st = 'charged'; q.g513.due = s.clock.ticks + 1;
        const F = forecast27514(2).map(f => Math.round(f.cash)), fact = [];
        for (let k = 0; k < 2; k++) { __month(true); __close(); fact.push(Math.round(s.cash)); }
        return { F, fact, st: q.status, sent: q.sentence && q.sentence.kind };
      });
      const ok = r.F && r.fact && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * .002));
      check(ok, '20. 513: прогноз на 2 месяца = факт через приговор', r);
      check(!errors.length, '20. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 23. «Папа уехал»: с кем остаётесь — по роли ----------
    if (want(23)) {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, '__fix531On'], seed: 5326, startAge: 10 });
      const r = await ev(pg, () => {
        const mom = s.people.find(p => p.role === 'Мать' && p.alive), dad = s.people.find(p => p.role === 'Отец' && p.alive);
        if (!mom || !dad) return { none: 1 };
        let gm = s.people.find(p => p.role === 'Бабушка' && p.alive);
        if (!gm) { gm = person('Бабушка', 64, 'f', s.country); s.people.push(gm); }
        gm.alive = true; gm.gender = 'f'; gm.country = s.country; gm.city18 = residenceCity();
        mom.alive = false;
        s.family17 = s.family17 || ensureFamily17();
        s.family17.care136 = { caregiverId: gm.id, kind: 'relative' };
        s.housing.mode = 'parents'; s.housing.occupant = gm.id;
        dad.country = s.country; dad.privateCash = c().cost * 20;
        const to = s.country === 'de' ? 'nl' : 'de';
        beginFamilyMove(dad, to);
        const m = s.family17.familyMove; if (!m) return { nom: 1, t: s.log[0]?.title, x: s.log[0]?.text };
        m.roll = 0; completeFamilyMove17({ moveId: m.id });
        return { t: s.log[0]?.title, x: s.log[0]?.text };
      });
      check(/^Папа уехал/.test(r.t || '') && /с бабушкой/.test(r.x || '') && !/с мамой/.test(r.x || ''), '23. «Папа уехал»: опекун — бабушка, «Вы остаётесь с бабушкой» (не «с мамой»)', r);
      check(!errors.length, '23. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 24. 411: варианты повода 54 в прогнозе — как в окне ----------
    if (want(24)) {
      const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: 5334, startAge: 18 });
      const r = await ev(pg, () => {
        __adult(30);
        const host = s.people.find(p => p.alive !== false && p.age >= 18); if (!host) return { nohost: 1 };
        const z = events54(), T = s.clock.ticks, mk = (id, kind, o = {}) => { const q = { id, kind, local: true, fee: Math.round(c().cost * .01), paid: false, country: s.country, city: residenceCity(), status: 'offered', host: host.id, created: T, expires: T + 2, title: 'Тест 532 · ' + kind, ...o }; z.invitations.push(q); return q; };
        mk('oc532a', 'birthday'); mk('oc532b', 'funeral'); mk('oc532c', 'birthday', { city: 'Нигдеград' });
        const out = {};
        window.fix532Opts = id => occOpts532({ it: { ref: { id } } }).map(o => (o.dis ? '-' : '+') + o.label);
        s.cash = 0; out.poor = fix532Opts('oc532a');
        s.cash = c().cost * 6; out.rich = fix532Opts('oc532a'); out.funeral = fix532Opts('oc532b'); out.away = fix532Opts('oc532c');
        const a0 = s.age; s.age = 16; out.teen = fix532Opts('oc532a'); s.age = a0;
        out.W = typeof fam340T === 'object' ? [fam340T.inv.call, fam340T.inv.gift] : null;
        return out;
      });
      const W = r.W || [];
      check(Array.isArray(r.poor) && r.poor.includes('-Пойти') && r.poor.some(x => x === '-' + W[1]), '24. 411: без денег — «Пойти» и подарок серые', r);
      check(Array.isArray(r.rich) && r.rich.includes('+Пойти') && r.rich.some(x => x === '+' + W[1]), '24. с деньгами — «Пойти» и подарок можно', r.rich);
      check(Array.isArray(r.funeral) && r.funeral.length === 2 && r.funeral[1] === '+Отказаться', '24. прощание — без звонка и подарка', r.funeral);
      check(Array.isArray(r.away) && r.away[0] === '-Пойти', '24. повод в другом городе — «Пойти» серая', r.away);
      check(Array.isArray(r.teen) && !r.teen.some(x => x.slice(1) === W[1]), '24. до 18 лет — без подарка', r.teen);
      check(!errors.length, '24. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 25. 410: где человек — то же правило, что шаг (ждут ребёнка, болен) ----------
    if (want(25)) {
      const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: 5335, startAge: 18 });
      const r = await ev(pg, () => {
        const p = s.people.find(x => x.alive !== false && x.age >= 21); if (!p || typeof seg410 !== 'function') return { none: 1 };
        const T = s.clock.ticks, c0 = { id: p.id, st: 'leave', v1: T + 2, len: 24, vac: 2, ren: true }, o = {};
        p.illness = null; o.well = seg410(c0, T + 3);
        p.illness = { name: 'Тест', left: 4 }; o.ill = seg410(c0, T + 3); o.illLeave = seg410(c0, T + 1);
        window.__fix532On = 0; o.off = seg410(c0, T + 3); window.__fix532On = 1;
        p.illness = null;
        return o;
      });
      check(r.well === 'abroad' && r.ill === 'home' && r.illLeave === 'leave' && r.off === 'abroad', '25. 410: после отпуска болеющий — «дома» (как решит шаг), здоровый — снова за границей; без флага — прежнее', r);
      check(!errors.length, '25. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 26–27. 513: прогноз = факт на полгода через приговор ----------
    if (want(26) || want(27)) {
      const run = async o => {
        const { pg, ctx, errors } = await page(browser, { flags: ALL, seed: o.seed, startAge: 18, country: o.cc });
        const r = await ev(pg, o => {
          for (let i = 0; i < 3; i++) __month();
          __adult(30);
          s.job = generateJob(); s.job.salary = Math.round(c().wage); s.job.tenure = 24; s.workHours = 40;
          try { activateHome(); s.cash = c().cost * 3; moveHome('rent', residenceCity(), 'center'); } catch (e) {}
          if (o.d43 && s.housing.mode === 'rent') s.housing.deposit43 = { id: 'd532', ...depositTerms43(s.country) };
          __close(); s.cash = c().cost * o.cash; __month();
          s.grey512 = s.grey512 || {}; s.grey512.kn = s.grey512.kn || {};
          if (typeof caught513 !== 'function') return { none: 1 };
          caught513({ k: o.k, got: c().cost * o.got, cc: s.country, pid: null }, s.grey512);
          const q = cases513()[0]; if (!q) return { noq: 1 };
          q.g513.st = 'deal'; q.g513.deal = true; q.g513.sev = o.sev; q.g513.due = s.clock.ticks + 1;
          if (o.debt) bill513(c().cost * o.debt);
          const P = window.fix532.plan513(q), dep0 = s.housing.deposit, mode0 = s.housing.mode;
          const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [];
          for (let k = 0; k < 6; k++) { __month(true); __close(); fact.push(Math.round(s.cash)); }
          return { P, F, fact, sent: q.sentence && q.sentence.kind, mode0, mode: s.housing.mode, dep0, job: !!s.job, deps: (finance43().deposits || []).map(x => ({ due: x.due, st: x.status })), bills: (s.debts || []).filter(d => d.billKind32 === 'grey513').length };
        }, o);
        await ctx.close(); return { r, errors };
      };
      const ok = r => r && r.F && r.fact && r.F.every((v, i) => Math.abs(v - r.fact[i]) <= Math.max(5, Math.abs(r.fact[i]) * .002));
      if (want(26)) {
        const { r, errors } = await run({ seed: 5336, cc: 'de', k: 'papers', sev: 6, got: .5, cash: 12, d43: true });
        check(r.P && r.P.home && r.sent === 'custody' && r.mode0 === 'rent' && r.mode !== 'rent' && r.deps.some(x => x.st === 'settled'), '26. 513: срок, съёмное жильё теряется, залог по договору 43 рассчитан', r);
        check(ok(r), '26. 513: прогноз на полгода = факт (штраф, конец работы, жильё, залог через срок)', r);
        check(!errors.length, '26. без ошибок страницы', errors);
      }
      if (want(27)) {
        const { r, errors } = await run({ seed: 5337, cc: 'ru', k: 'papers', sev: 2, got: 1.5, cash: 1.2, debt: .1 });
        check(r.P && !r.P.fired && r.sent === 'probation' && r.job && r.bills >= 2, '27. 513: условно, штраф не помещается — остаток в рассрочку, работа остаётся', r);
        check(ok(r), '27. 513: прогноз на полгода = факт (штраф после образа жизни и платежа по долгу, рассрочка)', r);
        check(!errors.length, '27. без ошибок страницы', errors);
      }
    }

    // ---------- 28. 412: цена «по ценам месяца шага» в ходе месяца = из спокойного состояния ----------
    if (want(28)) {
      const { pg, ctx, errors } = await page(browser, { flags: [...ALL, '__plans412On'], seed: 5338, startAge: 18 });
      const r = await ev(pg, () => {
        if (typeof costAt412 !== 'function') return { none: 1 };
        for (let i = 0; i < 3; i++) __month();
        const fn = () => ({ m: s.clock.month, t: s.clock.ticks, y: s.year }), T = s.clock.ticks, out = [];
        for (const L of [6, 11]) {
          const A = costAt412(L + 1, fn);
          const x = s.clock, t0 = x.ticks, ph = phase278; x.ticks = T + 1; phase278 = 1;
          let B; try { B = costAt412(L, fn); } finally { x.ticks = t0; phase278 = ph; }
          out.push({ L, A, B });
        }
        return out;
      });
      check(Array.isArray(r) && r.every(x => x.A.m === x.B.m && x.A.t === x.B.t && x.A.y === x.B.y), '28. 412: план в ходе месяца считает цену того же месяца, что бронь (сезон поездки)', r);
      check(!errors.length, '28. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 10. Без флага — побайтово ----------
    if (want(10)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { index, on, seed: 5320, startAge: 10 });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const A = await run(INDEX0, false), B = await run(INDEXB, false), C = await run(INDEX0, true);
      check(!BASE && typeof A.s === 'string' && A.s === B.s, '10. без window.__fix532On — s побайтово как без файлов 532', A.s && B.s ? (() => { let i = 0; while (i < A.s.length && A.s[i] === B.s[i]) i++; return [A.s.length, B.s.length, A.s.slice(Math.max(0, i - 200), i + 100), B.s.slice(Math.max(0, i - 200), i + 100)]; })() : [A.error, B.error]);
      check(typeof C.s === 'string' && !C.bad.length && !C.errors.length, '10. с флагом — 24 мес. без NaN и ошибок', [C.bad, C.errors, C.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
