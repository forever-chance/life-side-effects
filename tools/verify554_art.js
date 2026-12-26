// Проверки сборки 554 «Творчество — тоже работа» (art554-data.js, art554.js).
//   node tools/verify554_art.js            — с индексом цен 294
//   INF=off node tools/verify554_art.js    — без индекса
//   BASE=1 — index.html без файлов 554: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Актриса 22 лет без найма, с заявками на кастинги: поиск 305 сам не включается, «без работы» 277.1 нет, перерыв 299 — 0,
//     профиль «Творческая карьера»; окно мамы «это не работа»; без кастингов 2 года — снова обычная безработная.
//  2. Кастинг в полный метр в подборке: частота по репутации (прогон по кварталам), шанс заявки актёра без имени = пробы 327.
//  3. Фоновые кастинги: подают заявку тем же applyCreative47; не подают, когда вы болеете; блок в «Работе».
//  4. Агент приносит кастинг: пункт «Ожидают ответа», окно с шансом «без агента», заявка; окно агента — «за полгода»;
//     множитель агента у кино и музыки.
//  5. Прогон 36 мес.: актриса с фоновыми кастингами — с агентом и без (число заявок и утверждений).
//  7. Агенты по направлениям: театральный, кино, музыкальный — отдельно; старый агент — по направлению; комиссия по заказу.
//  6. Без window.__art554On — s побайтово как без файлов 554 (12 мес.); с ним — 12 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="art554(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 554, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__art554On = 1; }, [on, flags]);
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
    const order = ORD.scripts(INDEX0), d = order.indexOf('art554-data.js'), j = order.indexOf('art554.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > 0 && j === d + 1 && f90 === j + 1 && ORD.tail(order, j, f90), '0. art554-data.js и art554.js — перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['art554.js', 'art554-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 421), '0. кэш life-offline-317.421 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 554 && +b414[3] === cache, '0. build414 — сборка 554 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['554','Творчество — тоже работа',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 554');
    check(BASE || /LIVE_DATA = \{[^}]*'art554-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'art554-data\.js'/.test(D('tools/text_audit.py')), '0. art554-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /art554:\s*55[45]/.test(D('tools/order_check.js')), '0. order_check: LATE.art554');
    const src = BASE ? '' : ['art554.js', 'art554-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-554.txt')), '0. CHANGES-554.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 554' : 'код: файлы 554') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const prep = pg => pg.evaluate(() => {
    window.__cast = (tr = 'theatre', back = 1, st = 'rejected') => { const x = creative47(); const id = 'tst' + x.applications.length; x.applications.push({ id, offer: { id: 'o' + id, track: tr, kind: 'casting', title: 'Проба ' + id, country: s.country, fee: 100, hours: 4, duration: 2, skill: 0, samples: 0, quality: 0, language: 0 }, status: st, tick: s.clock.ticks - back }); };
    window.__actress = () => { __adult(22); s.gender = 'f'; for (const t of ['theatre', 'cinema', 'music']) { try { specialtyState46().skills[t] = 80; } catch (e) {} } };
  });
  try {
    // ---------- 1. Актриса по кастингам ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5541 });
      await prep(pg);
      const r = await ev(pg, () => {
        __actress(); const x = path16(), out = {};
        __cast('theatre', 1);
        out.c0 = typeof creative554 === 'function' ? !!creative554() : null;
        for (let i = 0; i < 5; i++) { if (i % 2 === 0) __cast('cinema', 0); __month(); }
        out.search = !!x.search; out.jobless = s.thoughts2771?.jobless ?? null; out.gap = gapMonths299();
        const rows = bioRows(); const w = rows.find(q => q && q[0] === 'work'); out.prof = w ? w[2] : '';
        // окно мамы
        try { cfg554.fam.p = 50; s.art554.fam.next = 0; } catch (e) {}
        __month(true);
        out.q = (s.pending || []).find(q => q.type === 'fam497') || null;
        if (out.q) { s.pending = [out.q]; resolvePending(); out.title = $('#modal h2')?.textContent || $('#modal')?.innerText.split('\n')[0]; out.txt = $('#modal')?.innerText || ''; closeModal(); s.pending = []; }
        try { cfg554.fam.p = .09; } catch (e) {}
        // без кастингов два года
        creative47().applications = []; for (let i = 0; i < 24; i++) __month();
        out.c2 = typeof creative554 === 'function' ? !!creative554() : null; out.search2 = !!x.search; out.gap2 = gapMonths299();
        const w2 = bioRows().find(q => q && q[0] === 'work'); out.prof2 = w2 ? w2[2] : '';
        out.bad = __bad();
        return out;
      });
      check(r.c0 === true, '1. заявка на кастинг — творческая карьера (creative554)', r);
      check(r.search === false, '1. поиск работы 305 сам не включился за 5 мес.', r);
      check(r.jobless == null && r.gap === 0, '1. «без работы» 277.1 нет, перерыв 299 — 0', [r.jobless, r.gap]);
      check(/Творческая карьера/.test(r.prof || '') && /актриса/.test(r.prof), '1. профиль: «Творческая карьера · актриса (кастинги)»', r.prof);
      check(r.q && r.q.k === 'art' && /Разговор о работе/.test(r.title || '') && /не работа|какая это работа/i.test(r.txt) && /Объяснить, что кастинги — тоже работа/i.test(r.txt) && /поймёт — \d+%/i.test(r.txt) && /Пообещать найти подработку/i.test(r.txt) && /Это моё дело/i.test(r.txt), '1. окно мамы — «это не работа», три ответа', [r.q, r.title, r.txt]);
      check(r.c2 === false && r.search2 === true && r.gap2 > 0 && !/Творческая/.test(r.prof2), '1. без кастингов два года — снова обычная безработная (поиск включился)', r);
      check(!r.bad?.length && !errors.length && !r.error, '1. без NaN и ошибок', [r.bad, errors, r.error]);
      await ctx.close();
    }
    // ---------- 2. Полный метр в подборке ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5542 });
      await prep(pg);
      const r = await ev(pg, () => {
        __actress(); const out = { per: {} }, T0 = s.clock.ticks;
        s.reputation262 ??= {}; s.reputation262.cinema = { value: 1.45 };
        const cc0 = s.country;
        let n = 0, tot = 0, exp = 0;
        for (const cc of ['ru', 'de', 'fr', 'us', 'jp', 'kr']) {
          s.country = cc; let k = 0;
          for (let i = 0; i < 14; i++) { s.clock.ticks = T0 + 3 * (i + 1); const L = creativeMarket47('cinema'); k += L.filter(o => o.cast554).length; exp += typeof fullP554 === 'function' ? fullP554() : 0; }
          out.per[cc] = k; n += k; tot++;
        }
        s.country = cc0; s.clock.ticks = T0 + 60;
        out.avg = n / tot; out.exp = exp / tot;
        // заявка на полный метр — шанс = пробы 327 (в портфолио — короткий метр)
        creative47().works.push({ id: 'w554', title: 'Короткий метр', track: 'cinema', quality: 60, tick: s.clock.ticks - 2, kind: 'paid', country: s.country, specialty184: 'acting', level184: 1 });
        let o = creativeMarket47('cinema').find(o => o.cast554);
        for (let i = 0; !o && i < 40; i++) { s.clock.ticks += 3; o = creativeMarket47('cinema').find(o => o.cast554); }
        out.o = o ? { v327: !!o.v327, probe: o.probe554, fee: o.fee, kind: o.kind } : null;
        if (o) { const q = creativeCheck47(o); out.p = q.probability; out.probe = probeOdds327(o); out.why = q.why; const ok = applyCreative47(o.id); const a = creative47().applications.find(a => a.offer.id === o.id); out.app = a ? { v327: !!a.offer.v327, p: a.probability } : null; out.ok = ok; }
        out.bad = __bad();
        return out;
      });
      console.log('     прогон: полный метр в подборке за 14 кварталов (3,5 года) при репутации 1,45 — по странам ' + JSON.stringify(r.per) + ', в среднем ' + (r.avg ?? 0).toFixed(2) + ' (ожидание ' + (r.exp ?? 0).toFixed(2) + ')');
      check(r.avg >= 1 && r.avg <= 3, '2. полный метр в подборке: 1–3 за 3,5 года при репутации 1,45', r);
      check(r.o && r.o.v327 && r.o.kind === 'casting' && r.o.fee > 0, '2. кастинг в полный метр — makeFull327 (этапы, гонорар)', r.o);
      check(r.app && r.app.v327 && Math.abs(r.app.p - r.probe) < 1e-9, '2. заявка актрисы без имени — шанс = пробы probeOdds327', [r.app, r.probe, r.why]);
      check(!r.bad?.length && !errors.length && !r.error, '2. без NaN и ошибок', [r.bad, errors, r.error]);
      await ctx.close();
    }
    // ---------- 3. Фоновые кастинги ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5543 });
      await prep(pg);
      const r = await ev(pg, () => {
        __actress(); const out = {};
        st554().bg.on = true; st554().bg.last = -99;
        out.html = (typeof searchBlock2732 === 'function' ? searchBlock2732() : '');
        s.illness = { name: 'Грипп', severity: 'средняя', left: 3, recovery23: 3, treated: false };
        const n0 = creative47().applications.length;
        __month(); out.sick = creative47().applications.length - n0;
        s.illness = null; st554().bg.last = -99;
        __month(); __month();
        const A = creative47().applications.filter(a => a.bg554);
        out.bgn = A.length; out.tracks = A.map(a => a.offer.track); out.roll = A.map(a => typeof a.roll);
        out.c = !!creative554();
        out.bad = __bad();
        return out;
      });
      check(/Фоновые кастинги: включены/.test(r.html || '') && /bgMenu554/.test(r.html), '3. в «Работе» рядом с фоновым поиском — блок «Фоновые кастинги»', (r.html || '').slice(-400));
      check(r.sick === 0, '3. пока болеете — не подают', r);
      check(r.bgn >= 1 && r.roll.every(x => x === 'number'), '3. фоновые кастинги подали заявку прежним applyCreative47 (с броском)', r);
      check(r.c === true, '3. включённые фоновые кастинги — творческая карьера', r);
      check(!r.bad?.length && !errors.length && !r.error, '3. без NaN и ошибок', [r.bad, errors, r.error]);
      await ctx.close();
    }
    // ---------- 4. Агент ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5544 });
      await prep(pg);
      const r = await ev(pg, () => {
        __actress(); const out = {};
        s.reputation262 ??= {}; s.reputation262.theatre = { value: 1.3 }; s.reputation262.music = { value: 1.2 }; s.reputation262.cinema = { value: 1.3 };
        const g0 = { pct: .1, cc: s.country, t0: s.clock.ticks - 1 };
        st328().ag = { ...g0, name: 'Тест', tr: 'theatre' }; st328().ags554 = { cinema: { ...g0, name: 'Кино', tr: 'cinema' }, music: { ...g0, name: 'Звук', tr: 'music' } };
        st554().ag = {};
        __month(true);
        const it = decisionItems24().find(i => i.ref?.kind === 'art554');
        out.item = it ? it.title : null;
        if (it) {
          openDecision24('art554', it.ref.id); out.txt = $('#modal')?.innerText || '';
          const btn = [...document.querySelectorAll('#modal button')].find(b => /Пойти на кастинг/i.test(b.innerText));
          if (btn) btn.click(); if ($('#modal').open) closeModal();
          out.app = creative47().applications.some(a => a.agent554);
        }
        const mk = creative47().offers;
        const m = mk.find(o => o.track === 'music'), c = mk.find(o => o.track === 'cinema');
        out.mus = m ? odds554(m) : null; out.cin = c ? odds554(c) : null;
        agentMenu328(); out.agTxt = $('#modal')?.innerText || ''; closeModal();
        s.country = s.country === 'ru' ? 'de' : 'ru'; agentMenu328(); out.agAway = $('#modal')?.innerText || ''; closeModal();
        out.bad = __bad();
        return out;
      });
      check(/^Агент нашёл кастинг · «/.test(r.item || ''), '4. пункт «Агент нашёл кастинг · «Проект»»', r.item);
      check(/без агента — \d+%/i.test(r.txt || '') && r.app === true, '4. окно: шанс «утвердят — N% (без агента — M%)», заявка подана', [r.txt, r.app]);
      check(r.mus && r.mus.w > r.mus.wo && r.cin && r.cin.w > r.cin.wo, '4. множитель агента — у музыки и кино', [r.mus, r.cin]);
      check(/За полгода агент принёс кастингов: \d+/i.test(r.agTxt || ''), '4. окно агента — что он сделал за полгода', r.agTxt);
      check(/больше не живёте/i.test(r.agAway || ''), '4. агент в другой стране — так и сказано', r.agAway);
      check(!r.bad?.length && !errors.length && !r.error, '4. без NaN и ошибок', [r.bad, errors, r.error]);
      await ctx.close();
    }
    // ---------- 5. Прогон 36 мес.: с агентом и без ----------
    if (want(5)) {
      const run = async ag => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5545 });
        await prep(pg);
        const r = await ev(pg, ag => {
          __actress(); s.reputation262 ??= {}; s.reputation262.theatre = { value: 1.3 }; s.reputation262.cinema = { value: 1.3 };
          st554().bg.on = true;
          if (ag) { st328().ag = { name: 'Тест', pct: .1, cc: s.country, t0: s.clock.ticks, tr: 'theatre' }; st328().ags554 = { cinema: { name: 'Кино', pct: .1, cc: s.country, t0: s.clock.ticks, tr: 'cinema' } }; }
          let finds = 0;
          for (let i = 0; i < 36; i++) {
            __month(true);
            const it = decisionItems24().find(i => i.ref?.kind === 'art554');
            if (it) { finds++; openDecision24('art554', it.ref.id); const b = [...document.querySelectorAll('#modal button')].find(b => /Пойти на/i.test(b.innerText)); if (b && !b.disabled) b.click(); }
            if ($('#modal').open) closeModal(); s.pending = [];
            for (const a of creative47().applications) if (a.status === 'offered') a.status = 'declined';
          }
          const A = creative47().applications;
          return { apps: A.length, yes: A.filter(a => ['offered', 'declined', 'active', 'completed'].includes(a.status)).length, finds, bad: __bad() };
        }, ag);
        await ctx.close();
        return { ...r, errors };
      };
      const N = await run(false), Y = await run(true);
      console.log('     прогон 36 мес.: без агента — заявок ' + N.apps + ', утверждений ' + N.yes + '; с агентом — заявок ' + Y.apps + ' (из них принёс агент ' + Y.finds + '), утверждений ' + Y.yes);
      check(Y.apps >= 1.5 * N.apps && Y.yes >= N.yes, '5. с агентом заявок заметно больше (≈ вдвое)', [N, Y]);
      check(!N.bad?.length && !Y.bad?.length && !N.errors.length && !Y.errors.length, '5. без NaN и ошибок', [N.errors, Y.errors]);
    }
    // ---------- 7. Агенты по направлениям ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5547 });
      await prep(pg);
      const r = await ev(pg, () => {
        __actress(); const out = {};
        s.reputation262 ??= {}; s.reputation262.theatre = { value: 1.5 }; s.reputation262.cinema = { value: 1.35 };
        st328().ag = { name: 'Старый', pct: .12, cc: s.country, t0: s.clock.ticks - 1 };
        __month();
        out.tr = s.stage328.ag.tr;
        const c = creativeMarket47().find(o => o.track === 'cinema');
        out.c0 = c ? odds554(c) : null;
        stage328Cfg.agent.base = 5; stage328Cfg.agent.hi = 1;
        out.hire = agHire554('cinema');
        out.main = s.stage328.ag.name; out.cin = s.stage328.ags554?.cinema?.tr;
        out.c1 = c ? odds554(c) : null;
        if (c) { const n = creative47().applications.length; applyCreative47(c.id); const a = creative47().applications[n]; out.pct = a ? a.ag328 : null; out.cinPct = s.stage328.ags554.cinema.pct; }
        agentMenu328(); out.menu = $('#modal')?.innerText || ''; closeModal();
        agFire554('theatre'); out.after = s.stage328.ag ? { tr: s.stage328.ag.tr, name: s.stage328.ag.name } : null; out.rest = Object.keys(s.stage328.ags554 || {});
        out.bad = __bad();
        return out;
      });
      check(r.tr === 'theatre', '7. старый агент без направления — агент того направления, где имя (театр)', r.tr);
      check(r.c0 && Math.abs(r.c0.w - r.c0.wo) < 1e-9 && r.c1 && r.c1.w > r.c1.wo, '7. театральный агент не помогает в кино; нанятый киноагент — помогает', [r.c0, r.c1]);
      check(r.hire === true && r.main === 'Старый' && r.cin === 'cinema', '7. киноагент нанят отдельно, главный (для прежней сборки) — прежний', r);
      check(r.pct === r.cinPct, '7. заявка в кино — комиссия киноагента', [r.pct, r.cinPct]);
      check(/Театральный агент/i.test(r.menu || '') && /Киноагент/i.test(r.menu) && /Музыкальный агент/i.test(r.menu), '7. окно агентов — по направлениям', r.menu);
      check(r.after && r.after.tr === 'cinema' && !r.rest.includes('cinema'), '7. ушёл главный — главным стал киноагент', r);
      check(!r.bad?.length && !errors.length && !r.error, '7. без NaN и ошибок', [r.bad, errors, r.error]);
      await ctx.close();
    }
    // ---------- 6. Без флага побайтово, с флагом — без ошибок ----------
    if (want(6)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5546, index, on });
        await prep(pg);
        const r = await ev(pg, () => { __actress(); __cast('theatre', 1); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; });
        await ctx.close();
        return { ...r, errors };
      };
      const A = await run(INDEXB, false), B = await run(INDEX, false), C = await run(INDEX, true);
      check(A.snap === B.snap, '6. без флага — s побайтово как без файлов 554 (12 мес.)', A.snap && B.snap ? '' : [A.error, B.error]);
      check(!C.bad?.length && !C.errors.length && !C.error, '6. с флагом — 12 мес. без NaN и ошибок', [C.bad, C.errors, C.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();

