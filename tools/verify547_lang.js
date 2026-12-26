// Проверки сборки 547 «Страны и языки» (lang547-data.js, lang547.js).
//   node tools/verify547_lang.js            — с индексом цен 294
//   INF=off node tools/verify547_lang.js    — без индекса
//   BASE=1 — index.html без файлов 547: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Лечение при языке ниже B1: price284 × (1 + k) взрослому; строка «Язык» в окне болезни; счёт = сумма на кнопке;
//     от B1, ребёнку и без флага — прежняя цена.
//  2. «Как переехать · Страна»: шаги по основанию, разрешению, деньгам, языку; окно не пишет в s; входы — «Найти
//     действие», кнопка у основания в «Документах и переезде», «Как переехать сюда» в «Жизни в стране».
//  3. Без window.__lang547On — s побайтово как без файлов 547 (12 мес.); с ним — 12 мес. без NaN и ошибок.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="lang547(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 547, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__lang547On = 1; }, [on, flags]);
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
    const order = ORD.scripts(INDEX0), d = order.indexOf('lang547-data.js'), j = order.indexOf('lang547.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > 0 && j === d + 1 && f90 === j + 1 && ORD.tail(order, j, f90), '0. lang547-data.js и lang547.js — перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['lang547.js', 'lang547-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 418), '0. кэш life-offline-317.418 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 547 && +b414[3] === cache, '0. build414 — сборка 547 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['547','Страны и языки',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 547');
    check(BASE || /LIVE_DATA = \{[^}]*'lang547-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'lang547-data\.js'/.test(D('tools/text_audit.py')), '0. lang547-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /lang547:\s*547/.test(D('tools/order_check.js')), '0. order_check: LATE.lang547');
    const src = BASE ? '' : ['lang547.js', 'lang547-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-547.txt')), '0. CHANGES-547.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 547' : 'код: файлы 547') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Лечение ниже B1 ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5471 });
      const r = await ev(pg, () => {
        __adult(35);
        const out = {}, prof = careOf284('Грипп', 'средняя'), x = path16();
        const raw = () => { const t = tab284(s.country), W = W284(s.country); return fin284(W * (fin284(prof.v) * t.care.visit + fin284(prof.d) * t.care.dayHospital + fin284(prof.o) * t.care.surgery)); };
        x.languages.de = 6; out.k6 = typeof treatK547 === 'function' ? treatK547() : null; out.p6 = price284(prof); out.raw = raw();
        x.languages.de = 1; out.k1 = typeof treatK547 === 'function' ? treatK547() : null; out.p1 = price284(prof);
        const snap0 = SNAP();
        s.illness = { name: 'Грипп', severity: 'средняя', left: 2, recovery23: 2, treated: false };
        s.lastIllnessTick = s.clock.ticks;
        const W = illnessWindow284(s.illness);
        const c = W.card && W.card.build ? W.card.build() : { rows: [] };
        out.row = (c.rows || []).find(r => r.label === 'Язык') || null;
        const Q = quote284(prof);
        out.qP = Q.P;
        const paid = W.opts.find(o => /^Платная клиника · /.test(o.label));
        out.paidLbl = paid ? paid.label : '';
        const bills0 = (st284().bills || []).length;
        if (paid && !paid.disabled) { s.cash = Q.P * 10; paid.fn(); }
        const b = (st284().bills || []).slice(bills0)[0];
        out.bill = b ? b.amt : null; out.paidAmt = Q.paid ? Q.paid.pay : null;
        s.illness = null;
        out.bad1 = __bad();
        return out;
      });
      const u = await ev(pg, () => {
        const out = {}, prof = careOf284('Грипп', 'средняя'), x = path16();
        s.country = 'us'; s.job = null; x.languages.en = 1;
        out.k = treatK547 ? treatK547() : 1;
        s.illness = { name: 'Грипп', severity: 'средняя', left: 2, recovery23: 2, treated: false };
        s.lastIllnessTick = s.clock.ticks;
        const W = illnessWindow284(s.illness), Q = quote284(prof);
        const o = W.opts.find(o => /^Обратиться к врачу · |^Платная клиника · /.test(o.label));
        const amt = o && /^Платная/.test(o.label) ? Q.paid.pay : Q.P;
        out.lbl = o ? o.label : ''; out.amt = amt; out.inLbl = o ? o.label.replace(/\s/g, '').includes(money(amt).replace(/\s/g, '')) : false;
        const n0 = (st284().bills || []).length;
        s.cash = amt * 10;
        if (o) o.fn();
        const b = (st284().bills || []).slice(n0)[0];
        out.bill = b ? b.amt : null;
        return out;
      });
      r.u = u;
      const r2 = await ev(pg, () => {
        const out = {}, prof = careOf284('Грипп', 'средняя');
        // 547 по проверке: окно «Диагноз» 281 — та же строка «Язык», цена платной клиники = quote281 (через price284).
        try {
          const P = { id: 'lung', die: s.clock.ticks + 24, c: .5, st: 'dx', t0: s.clock.ticks };
          const v = win281(P), c = v && v.card ? v.card.build() : { rows: [] };
          out.dxRow = (c.rows || []).find(r => r.label === 'Язык') || null;
          const cl = v && v.opts.find(o => /^Платная клиника · /.test(o.label)), cq = quote281(P, 'clinic');
          out.dxClinic = cl ? cl.label.replace(/\s/g, '').includes(money(cq.pay).replace(/\s/g, '')) : null;
          out.dxK = cq.Q ? Math.abs(cq.Q.P - price284(profOf281(P, 'std'))) < 0.01 : null;
        } catch (e) { out.dxErr = String(e.message || e); }
        const a0 = s.age; s.age = 16;  out.kKid = typeof treatK547 === 'function' ? treatK547() : null; out.pKid = price284(prof); s.age = a0;
        out.bad = __bad();
        return out;
      });
      Object.assign(r, r2);
      check(r.k6 === 1 && r.p6 === r.raw, '1. язык от B1 — цена прежняя', r);
      check(r.k1 > 1 && Math.abs(r.p1 - r.raw * r.k1) < 1 && r.qP === r.p1, '1. язык ниже B1 — цена лечения × (1 + k), quote284 видит её', r);
      check(r.row && /ниже B1/.test(r.row.value) && /дороже на 25%/.test(r.row.note), '1. окно болезни — строка «Язык»', r.row);
      check(r.u && r.u.k > 1 && r.u.amt > 0 && r.u.inLbl && Math.abs(r.u.bill - r.u.amt) < 0.01, '1. США без страховки: счёт = сумма на кнопке (с поправкой языка)', r.u);
      check(r.dxRow && /ниже B1/.test(r.dxRow.value) && r.dxClinic !== false && r.dxK !== false && !r.dxErr, '1. окно «Диагноз» 281 — строка «Язык», клиника по той же цене', [r.dxRow, r.dxClinic, r.dxK, r.dxErr]);
      check(r.kKid === 1, '1. ребёнку — без поправки языка', r);
      check(!r.bad1?.length && !errors.length, '1. без NaN и ошибок', [r.bad1, errors]);
      await ctx.close();
    }
    // ---------- 2. Маршрут переезда ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5472, flags: ['__fix427On'] /* 427: окно с « · » в заголовке не заводит s.romance18 */ });
      const r = await ev(pg, () => {
        __adult(30);
        const out = {}, x = path16();
        x.languages.de = 1;
        x.jobApplications.push({ id: 't547', status: 'accepted', vacancy: { id: 'v547', country: 'de', city: cities.de[0], title: 'Тестовая должность', professionId: 'accountant', salary: 3000, hours: 40, format: 'office' }, expires: s.clock.ticks + 6 });
        if (typeof routeData547 !== 'function') return { none: 1 };
        const snap0 = SNAP();
        const D = routeData547('de');
        out.rows = D.rows.map(r => [r.key, r.state, r.value]);
        out.pure1 = SNAP() === snap0;
        route547('de');
        out.win = $('#modal').open && /Как переехать · Германия/.test($('#modal').textContent);
        out.btns = [...$('#modal').querySelectorAll('button')].map(b => b.textContent.trim());
        closeModal();
        out.pure2 = (() => { const a = JSON.parse(SNAP()), b = JSON.parse(snap0); delete a.clock; delete b.clock; return JSON.stringify(a) === JSON.stringify(b); })();
        out.diff = __diff(snap0, SNAP());
        pick547(); out.pick = $('#modal').open && [...$('#modal').querySelectorAll('button')].some(b => /Германия/.test(b.textContent) && /есть основание/i.test(b.textContent)); closeModal();
        const card = relocationCard68({ kind: 'work', id: 't547', country: 'de', city: cities.de[0], label: 'Работа · Тест' });
        out.card = /route547\('de'\)/.test(card);
        countryLife391('de'); out.life = [...$('#modal').querySelectorAll('button')].some(b => /Как переехать сюда/i.test(b.textContent)); closeModal();
        countryLife391('ru'); out.lifeHome = [...$('#modal').querySelectorAll('button')].some(b => /Как переехать сюда/i.test(b.textContent)); closeModal();
        out.act = actionCatalog24().some(a => a.id === 'route547');
        // Без основания — шаг «нужно» и кнопки поиска.
        const D2 = routeData547('fr');
        out.fr = D2.rows.find(r => r.key === 'basis');
        // 547 по проверке: расчёт зовёт функции, которые заводят своё (personCity62 — p.city18, petHousehold183 —
        // household183 у питомца, moveQuote68 — students68) — после расчёта s прежний.
        const mom = s.people.find(p => p.alive !== false && p.role === 'Мать') || s.people.find(p => p.alive !== false);
        if (mom) { mom.country = 'fr'; mom.city18 = 'Нигде'; mom.inner = mom.inner || {}; mom.inner.trust = 80; }
        s.pets = s.pets || []; s.pets.push({ id: 'pet547', alive: true, kind: 'cat', name: 'Мурка', age: 3 });
        delete s.students68;
        const snap3 = SNAP();
        const D3 = routeData547('fr');
        out.pure3 = SNAP() === snap3; out.diff3 = __diff(snap3, SNAP());
        out.fam = D3.rows.find(r => r.key === 'basis');
        pick547(); out.pure4 = SNAP() === snap3; out.diff4 = __diff(snap3, SNAP()); closeModal();
        out.permitTxt = (D.rows.find(r => r.key === 'permit') || {}).value;
        // Для сведения: без pure547 расчёт по пути заводил бы своё (что именно — печатается ниже).
        try {
          if (mom) mom.city18 = 'Нигде'; delete s.students68; for (const p of s.pets) if (p.id === 'pet547') delete p.household183;
          const sn = SNAP(); routeDataRaw547('fr'); out.rawDiff = __diff(sn, SNAP());
        } catch (e) { out.rawDiff = [String(e.message || e)]; }
        s.pets = s.pets.filter(p => p.id !== 'pet547');
        out.bad = __bad();
        return out;
      });
      const row = k => (r.rows || []).find(x => x[0] === k) || [];
      check(row('basis')[1] === 'done' && /Тестовая должность/.test(row('basis')[2]), '2. основание — принятое место работы', r.rows);
      check(row('permit')[1] === 'todo' && /нужно оформить/.test(row('permit')[2]), '2. разрешение — нужно оформить, цена и срок', r.rows);
      check(row('money')[0] === 'money' && row('lang')[1] === 'todo' && row('work')[1] === 'done', '2. деньги, язык ниже B1 — «нужно», работа — «место уже есть»', r.rows);
      check(r.pure1 === true && r.pure2 === true, '2. расчёт и окно маршрута не пишут в s', r.diff);
      check(r.win && r.btns.some(b => /Документы и переезд/i.test(b)) && r.btns.some(b => /Как там живут/i.test(b)), '2. окно «Как переехать · Германия» с прежними кнопками', r.btns);
      check(r.pick && r.card && r.life && !r.lifeHome && r.act, '2. входы: «Найти действие», кнопка у основания, «Как переехать сюда» (не у своей страны)', r);
      check(r.fr && r.fr.state === 'todo', '2. без основания — шаг «нужно»', r.fr);
      console.log('     для сведения — без pure547 расчёт записал бы: ' + JSON.stringify(r.rawDiff || []).slice(0, 400));
      check(r.pure3 === true && r.pure4 === true, '2. маршрут и выбор страны не пишут в s и при питомце без household183, близком с устаревшим городом, без students68', [r.diff3, r.diff4]);
      check(r.fam && r.fam.state === 'done' && /\(мама — /i.test(r.fam.value), '2. семейное основание — «семейное основание (мама — Имя)»', r.fam);
      check(/около \d+ месяц/.test(r.permitTxt || '') && !/около [2-4] месяца(?![а-яё])/.test(r.permitTxt) && !/около [05-9] месяц(?![а-яё])/.test(r.permitTxt), '2. срок разрешения — родительный после «около»', r.permitTxt);
      check(!r.bad?.length && !errors.length, '2. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 3. Без флага побайтово, с флагом — без ошибок ----------
    if (want(3)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5473, index, on });
        const r = await ev(pg, () => { __adult(30); path16().languages.de = 1; for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; });
        await ctx.close();
        return { ...r, errors };
      };
      const A = await run(INDEXB, false), B = await run(INDEX, false), C = await run(INDEX, true);
      check(A.snap === B.snap, '3. без флага — s побайтово как без файлов 547 (12 мес.)', A.snap && B.snap ? '' : [A.error, B.error]);
      check(!C.bad?.length && !C.errors.length && !C.error, '3. с флагом — 12 мес. без NaN и ошибок', [C.bad, C.errors, C.error]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
