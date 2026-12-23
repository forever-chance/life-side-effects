// Проверки сборки 378 «Вложения и траты» (invest378-data.js, invest378.js).
//   node tools/verify378_invest.js            — с индексом цен 294
//   INF=off node tools/verify378_invest.js    — без индекса
//   BASE=1 — index.html без invest378*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit, классы записей), без Math.random и lookbehind, прокладка отката.
//  1. Под webdriver без window.__invest378On — s побайтово как без файлов 378 (36 месяцев жизни, и в 70 лет).
//  2. Окно «Вложения»: не пишет и случайных чисел не тратит; вложить — сразу со счёта, стоимость — по цене тика;
//     цены — чистые (тот же ответ дважды), у фонда есть годы в минусе (рецессии 294), облигации — около вклада.
//  3. Автопополнение и вывод: прогноз на 12 месяцев = факт; вывод приходит в следующем месяце, налог — с прибыли.
//  4. Траты из накоплений в 70 лет: строка, прогноз на 12 месяцев = факт, запись «Тратите накопленное»; выключили —
//     строки нет; пока стоит автопополнение — нет; запас на счёте не трогается.
//  5. Переезд: вложения — в деньгах страны покупки (по курсу), автопополнение остановлено.
//  6. Наследство: вложения — деньгами в дело о наследстве; превью завещания видит их; продолжение 274 снимает s.invest378.
//  7. Мысли 277.1: деньги лежат → «Вложения»; взрослый ребёнок → первый взнос в его кошелёк; ремонт; отрисовка не пишет.
//  8. Настроение 344 — вложения в «запасе» (вложить не хуже, чем держать на счёте), нуждаемость 283 — со вложениями;
//     «Финансы» и «Найти действие»; NaN нет.
// 10. На счёте меньше 3 месяцев, а вложения есть — продаётся до 6 месяцев (в любом возрасте); прогноз = факт.
// 11. Правки по проверке: прогноз видит купленное автопополнением (запас — 6 месяцев); итоги года 277 — капитал целиком;
//     бедность 298 и цель 314 — со вложениями; первый взнос — с 25 лет, ×1,25; настроение 344 без s.invest378; пополнение
//     счёта — запись раз в год и предупреждение на «Вложить»; превью завещания при долгах; ответ на мысль; налог «Вывести».
//  9. Откат на ba84db19 (прежняя сборка, fixes27590-q.js нынешний): вложения проданы по последней стоимости — на счёт;
//     вернулись в 378, снова вложили, снова откат — продаются снова.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO378 = INDEX0.replace(/<script src="invest378(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO378 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 378, gender = 'f', on = true, index = INDEX, money = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__invest378On = 1; }, on);
  await ctx.addInitScript(m => { if (m) window.__money344On = 1; }, money);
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
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}
const fcOk = r => r && r.F && r.F.length === r.fact.length && r.F.every((f, i) => Math.abs(f.cash - r.fact[i]) <= 2);
const fcShow = r => r && r.F ? r.F.map((f, i) => f.label + ' прогноз ' + Math.round(f.cash) + ' факт ' + Math.round(r.fact[i]) + ' · ' + f.notes.join('; ')) : r;



(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без invest378*.js' : 'код: invest378*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('invest378-data.js'), j = order.indexOf('invest378.js'), m77 = order.indexOf('move377.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > m77 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. invest378-data.js и invest378.js — после move377.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['invest378.js', 'invest378-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(14[8-9]|1[5-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.148 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'invest378-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'invest378-data\.js'/.test(D('tools/text_audit.py')), '0. invest378-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('invest378.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('invest378-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.invest378/.test(src), '0. продолжение 274 снимает s.invest378');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /invest378Cfg/.test(D('fixes27590-q.js')) && /fixes27590-q\.js\?v=(37[89]|3[89]\d|4\d\d)/.test(INDEX0), '0. прокладка отката в fixes27590-q.js (?v=378)');
      check(BASE || /Деньги из вложений\|Автопополнение\|Помощь с жильём/.test(D('director277-data.js')) && /thought277\.own\.invest378/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(14[8-9]|1[5-9]\d|[2-9]\d\d)/.test(INDEX0), '0. классы записей и мысль — director277-data.js (?v=317.148)');
      check(BASE || /invest378/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-378.txt')) && /verify378_invest/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-378.txt, release-suite');
    }

    if (want(1)) {
      const run = async (index, old) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3781, country: 'de' });
        const r = await ev(pg, old => { delete s.savedAt; if (old) { __adult(70, { job: false }); s.cash = c().cost * 30; } for (let i = 0; i < (old ? 24 : 36); i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.invest378 }; }, old);
        await ctx.close(); return { r, errors };
      };
      for (const old of [false, true]) {
        const a = await run(INDEX0, old), b = await run(NO378, old);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__invest378On: ' + (old ? '70 лет, 24 месяца' : '36 месяцев') + ' — s побайтово как без файлов 378', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 3782 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(35, { cashK: 4 }); if (typeof investMenu378 !== 'function') return { none: true };
        render(); __close();
        const b0 = SNAP(), st = __rand(); investMenu378(); out.pure = SNAP() === b0; out.diff = out.pure ? [] : __diff(b0, SNAP()); out.rand = st();
        out.text = __modal(); out.labels = __labels();
        const E = c().cost / 12, cash0 = s.cash;
        out.btn = __btn(/^Вложить · /);
        out.clicked = __click(/^Вложить · /);
        out.spent = cash0 - s.cash; out.E = E;
        out.val = value378(); out.basis = basis378();
        out.rec = s.log[0]?.title;
        __close();
        // Цены — чистые: тот же ответ, без записи; ряды за 2030–2100 — у фонда есть годы в минусе, облигации около вклада.
        const p1 = price378('fund', 'us', s.clock.ticks + 30), p2 = price378('fund', 'us', s.clock.ticks + 30);
        out.pure2 = p1 === p2 && Number.isFinite(p1) && p1 > 0;
        const fr = [], br = []; for (let Y = 2030; Y <= 2100; Y++) { fr.push(yearRet378('fund', 'us', Y)); br.push(yearRet378('bond', 'us', Y)); }
        out.neg = fr.filter(x => x < 0).length; out.fmed = fr.slice().sort((a, b) => a - b)[35]; out.bmed = br.slice().sort((a, b) => a - b)[35];
        { const dd = []; for (let Y = 2030; Y <= 2100; Y++) dd.push(typeof dep294 === 'function' ? dep294('us', Y) : 0); out.dmed = dd.sort((a, b) => a - b)[35]; }
        render(); const b1 = SNAP(), st1 = __rand(); render(); out.pure3 = SNAP() === b1; out.rand3 = st1(); try { financeMenu(); } catch (e) {} out.finText = __modal(); __close();
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '2. окно «Вложения»', r);
      else {
        check(r.pure && r.rand === 0 && /Сейчас вложено[\s\S]*Налог/i.test(r.text), '2. окно: вложено, налог; окно не пишет и случайных чисел не тратит', { pure: r.pure, diff: r.diff, rand: r.rand, text: r.text.slice(0, 500) });
        check(r.clicked && r.btn && Math.abs(r.spent - r.basis) < 1 && r.spent > 0 && Math.abs(r.val - r.basis) / r.basis < .02 && /^Вложения · /.test(r.rec), '2. вложить — сразу со счёта, стоимость = вложенному, запись', { spent: r.spent, val: r.val, basis: r.basis, rec: r.rec, btn: r.btn });
        check(r.pure2 && r.neg >= 3 && r.neg <= 25 && r.fmed > r.bmed && (process.env.INF === 'off' || r.bmed >= (r.dmed || 0)), '2. цены чистые; у фонда годы в минусе (' + r.neg + ' из 71), медиана фонда выше облигаций, облигации не ниже вклада (медианы)', { neg: r.neg, fmed: r.fmed, bmed: r.bmed, dmed: r.dmed });
        check(r.pure3 && r.rand3 === 0 && /Вложения/i.test(r.finText), '2. «Финансы» — строка «Вложения»; отрисовка не пишет (financeMenu и без 378 заводит finance32)', { pure: r.pure3, fin: r.finText.slice(0, 400) });
        check(!r.bad.length, '2. NaN нет', r.bad);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3)) {
      for (const [cc, seed] of [['ru', 3783], ['mx', 3793]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed });
        const r = await ev(pg, () => {
          const out = {};
          __adult(40, { cashK: 6 }); if (typeof put378 !== 'function') return { none: true };
          const E = c().cost / 12;
          put378('fund', Math.round(E * 24)); put378('bond', Math.round(E * 12));
          for (let i = 0; i < 14; i++) __month(); // год с лишним — цены ушли от покупки
          setAuto378('fund', Math.round(E * .5));
          const v0 = value378(); out.v0 = v0;
          out378('bond', .5);
          out.wait = s.invest378.w.length;
          out.fc = __fcFact(12);
          out.v1 = value378(); out.auto = s.invest378.auto?.paid;
          out.rec = s.log.slice(0, 40).map(e => e.title).filter(t => /вложени/i.test(t));
          out.tax = s.invest378.tax;
          out.bad = __bad();
          return out;
        });
        if (!r || r.error || r.none) check(false, '3. ' + cc + ': автопополнение и вывод', r);
        else {
          check(fcOk(r.fc), '3. ' + cc + ': прогноз на 12 месяцев = факт (автопополнение, вывод половины облигаций)', fcShow(r.fc));
          check(r.wait === 1 && (r.fc.F[0].notes || []).some(x => /вывод из вложений/.test(x)) && r.rec.some(t => /^Деньги из вложений · /.test(t)), '3. ' + cc + ': вывод — в следующем месяце, прогноз называет его, запись', { notes: r.fc.F[0].notes, rec: r.rec });
          check(r.auto != null && r.tax >= 0 && Number.isFinite(r.v1), '3. ' + cc + ': автопополнение идёт, налог с прибыли посчитан', { auto: r.auto, tax: r.tax, v0: r.v0, v1: r.v1 });
          check(!r.bad.length, '3. ' + cc + ': NaN нет', r.bad);
        }
        check(!errors.length, '3. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3784 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(70, { job: false, cashK: 20 }); if (typeof spendDue378 !== 'function') return { none: true };
        const E = c().cost / 12;
        put378('fund', Math.round(E * 60));
        out.cash0 = s.cash; out.E = E;
        out.line = (lines27514().out.find(l => l.id === 'spend378') || {}).v || 0;
        out.fc = __fcFact(12);
        out.rec = s.log.filter(e => e.title === 'Тратите накопленное').length;
        out.dd = s.invest378.dd;
        out.cashEnd = s.cash;
        const sp1 = () => (at27514(1, lines27514).out.find(l => l.id === 'spend378') || {}).v || 0;
        out.on1 = sp1();
        setSpend378(false); out.off = sp1();
        setSpend378(true); setAuto378('fund', Math.round(E * .25)); out.withAuto = sp1();
        setAuto378('fund', 0);
        // Мало на счёте — запас не трогаем: траты — продажей вложений; без вложений — нет.
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.2); put378('fund', Math.round(E * 60));
        s.cash = E * 10; const pl = at27514(1, spendPlan378); out.low = { cash: pl.cash, net: pl.net, v: pl.v, sells: pl.sells.length };
        out.lowFc = __fcFact(12); out.left = value378();
        const keep = s.invest378.h; s.invest378.h = {}; s.cash = E * 10; out.none = at27514(1, spendDue378); s.invest378.h = keep;
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '4. траты из накоплений', r);
      else {
        check(r.line > 0, '4. в 70 лет при большом капитале — строка «Траты из накоплений»', { line: r.line, E: r.E, cash0: r.cash0 });
        check(fcOk(r.fc), '4. прогноз на 12 месяцев = факт (с тратами из накоплений и образом жизни 282)', fcShow(r.fc));
        check(r.rec === 1 && r.dd > 0, '4. запись «Тратите накопленное» — один раз; потрачено', { rec: r.rec, dd: r.dd });
        check(r.on1 > 0 && r.off === 0 && r.withAuto === 0 && r.none === 0, '4. выключили — нет; пока автопополнение — нет; мало на счёте и нет вложений — нет', { on: r.on1, off: r.off, withAuto: r.withAuto, none: r.none });
        check(r.low.cash === 0 && r.low.net > 0 && r.low.sells > 0 && Math.abs(r.low.v - r.low.net) < 1, '4. на счёте меньше запаса — траты продажей вложений (сначала облигации), запас не трогается', r.low);
        check(fcOk(r.lowFc), '4. прогноз на 12 месяцев = факт, когда траты идут продажей вложений', fcShow(r.lowFc));
        check(!r.bad.length, '4. NaN нет', r.bad);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 3785 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { cashK: 6 }); if (typeof put378 !== 'function') return { none: true };
        const E = c().cost / 12; put378('fund', Math.round(E * 24)); setAuto378('fund', Math.round(E * .5));
        __month();
        out.v0pl = value378(s.clock.ticks, 'pl');
        s.country = 'de'; s.housing.city = cities.de[0];
        out.vde = value378(s.clock.ticks, 'de'); out.fx = fxRate86('pl', 'de');
        __month();
        out.auto = s.invest378.auto; out.rec = s.log.slice(0, 20).map(e => e.title).filter(t => /Автопополнение/.test(t));
        out.cc = Object.keys(s.invest378.h);
        return out;
      });
      if (!r || r.error || r.none) check(false, '5. переезд', r);
      else {
        check(Math.abs(r.vde - r.v0pl * r.fx) / r.vde < .001, '5. вложения — в деньгах страны покупки, после переезда — по курсу', r);
        check(!r.auto && r.rec.includes('Автопополнение остановлено') && r.cc.includes('fund|pl'), '5. переезд в другую страну останавливает автопополнение, вложения остаются', r);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 3786 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(60, { cashK: 6 }); if (typeof put378 !== 'function') return { none: true };
        const E = c().cost / 12; put378('fund', Math.round(E * 30)); __month(); __month();
        out.v = value378(); out.cash = s.cash;
        out.prev = typeof estateNow27582 === 'function' ? estateNow27582().T : null;
        delete s.invest378.h.x;
        const keep = s.invest378; s.invest378 = null; out.prev0 = typeof estateNow27582 === 'function' ? estateNow27582().T : null; s.invest378 = keep;
        // Смерть героя: вложения — деньгами в дело о наследстве.
        out.v2 = value378();
        s.dead = true; try { finalizePlayerEstate58(); } catch (e) { out.err = String(e); }
        const q = (s.estates58?.cases || []).find(q => q.person === 'player');
        out.qcash = q ? q.distributable : null; out.left = Object.keys(s.invest378.h).length; out.est = s.invest378.estate;
        return out;
      });
      if (!r || r.error || r.none) check(false, '6. наследство', r);
      else {
        check(r.prev != null && Math.abs(r.prev - r.prev0 - r.v) < 2, '6. превью завещания видит вложения', r);
        check(!r.err && r.left === 0 && Math.abs(r.est - r.v2) < 1 && r.qcash != null && r.qcash >= r.cash + r.v2 - 2, '6. смерть: вложения — деньгами в дело о наследстве', r);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3787 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(45, { cashK: 60 }); if (typeof thoughtCands378 !== 'function') return { none: true };
        candidateList2771(); render(); /* без 378 первый подбор мыслей заводит s.thoughts2771 и prefs */ const b0 = SNAP(), st = __rand(); const C = candidateList2771(); render(); out.pure = SNAP() === b0; out.rand = st();
        out.subs = C.filter(x => x.src === 'invest378').map(x => x.make().sub);
        const idle = C.find(x => x.src === 'invest378' && x.make().sub === 'idle');
        out.acts = idle ? acts2771({ ...idle.make(), src: 'invest378', key: idle.key }).map(a => a.label) : [];
        // Взрослый ребёнок — первый взнос.
        const k = person('Ребенок', 28, 'm', s.country); s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.alive = true; k.age = 28; k.country = s.country; k.privateCash = 0; k.bio27 = { ...(k.bio27 || {}), parents: ['player'] };
        const g = kidGift378(k); out.g = g;
        const kc = thoughtCands378().find(x => x.make().sub === 'kid'); out.kidText = kc ? kc.make().text : null;
        const a = kc ? acts378({ ...kc.make(), src: 'invest378' }) : [];
        out.kidAct = a.map(x => x.label);
        const cash0 = s.cash; if (a[0]) a[0].fn(); out.paid = cash0 - s.cash; out.pc = k.privateCash; out.rec = s.log[0]?.title + ': ' + s.log[0]?.text;
        out.again = thoughtCands378().some(x => x.make().sub === 'kid');
        // Ремонт — своё жильё.
        s.housing.mode = 'own'; s.housing.active = true;
        const rc = thoughtCands378().find(x => x.make().sub === 'ren'); out.ren = !!rc;
        if (rc) { const m0 = s.mood; acts378({ ...rc.make(), src: 'invest378' })[0].fn(); out.renMood = s.mood - m0; out.renRec = s.log[0]?.title; }
        out.renAgain = thoughtCands378().some(x => x.make().sub === 'ren');
        return out;
      });
      if (!r || r.error || r.none) check(false, '7. мысли', r);
      else {
        check(r.pure && r.rand === 0, '7. подбор мыслей и отрисовка не пишут, случайных чисел не тратят', r);
        check(r.subs.includes('idle') && r.acts.includes('Вложения'), '7. деньги лежат — мысль с кнопкой «Вложения»', r);
        check(r.g > 0 && /^Помочь с первым взносом · /.test(r.kidAct[0] || '') && Math.abs(r.paid - r.g) < 1 && r.pc >= r.g * .99 && /^Помощь с жильём · /.test(r.rec) && !r.again, '7. взрослый ребёнок — первый взнос в его кошелёк, запись, второй раз не предлагается', r);
        check(r.ren && r.renMood > 0 && r.renRec === 'Ремонт дома' && !r.renAgain, '7. своё жильё — ремонт: настроение, запись, не чаще раза в 15 лет', r);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3788, money: true });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { cashK: 6 }); if (typeof put378 !== 'function') return { none: true };
        const m0 = typeof moodMoney344 === 'function' ? moodMoney344().v : 0;
        const E = c().cost / 12; put378('bond', Math.round(E * 30)); s.cash += 0;
        const m1 = typeof moodMoney344 === 'function' ? moodMoney344().v : 0;
        out.m0 = m0; out.m1 = m1;
        s.cash = 10; out.needy = typeof needy283 === 'function' ? needy283() : null;
        out.cat = (actionCatalog24() || []).some(a => a.id === 'invest378');
        out.opts = (financeOpts2734([]) || []).map(o => o.label);
        return out;
      });
      if (!r || r.error || r.none) check(false, '8. настроение и нуждаемость', r);
      else {
        check(r.m0 !== 0 && Math.abs(r.m1 - r.m0) <= .05, '8. настроение от денег 344: вложенное — в «запасе» (вложить не хуже, чем держать на счёте)', r);
        check(r.needy === false, '8. нуждаемость 283 видит вложения', r);
        check(r.cat && r.opts.includes('Вложения'), '8. «Найти действие» и «Финансы» — «Вложения»', r);
      }
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { country: 'uk', seed: 3790 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { cashK: 6 }); if (typeof spendPlan378 !== 'function') return { none: true };
        const E = c().cost / 12; put378('fund', Math.round(E * 20)); put378('bond', Math.round(E * 10));
        s.cash = E * 1;
        const p = at27514(1, spendPlan378); out.p = { v: p.v, net: p.net, fill: p.fill, sells: p.sells.map(x => x.key) };
        out.E = E;
        out.fc = __fcFact(12);
        out.cash = s.cash; out.left = value378(); out.debts = (s.debts || []).filter(d => d.balance > 1).length;
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '10. на счёте пусто — пополнение из вложений', r);
      else {
        check(r.p.v === 0 && r.p.net > 4 * r.E && r.p.sells[0] === 'bond|uk', '10. на счёте меньше 3 месяцев — продаётся столько, чтобы стало 6 (сначала облигации), на жизнь не тратится', r.p);
        check(fcOk(r.fc), '10. прогноз на 12 месяцев = факт (пополнение счёта из вложений)', fcShow(r.fc));
        check(r.cash >= 3 * r.E * .9 && r.debts === 0 && !r.bad.length, '10. в долги не ушли, NaN нет', { cash: r.cash, E: r.E, debts: r.debts, bad: r.bad });
      }
      check(!errors.length, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(11)) {
      // 11. Правки по проверке 378: прогноз видит купленное автопополнением; итоги года 277 — капитал целиком; бедность 298
      //     и цель 314 — со вложениями; первый взнос — с 25 лет, ×1,25; настроение 344 без s.invest378; пополнение счёта —
      //     запись раз в год и предупреждение на «Вложить»; превью завещания при долгах; ответ на мысль 275.36; налог «Вывести».
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3791, money: true });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { job: false, cashK: 1 }); if (typeof put378 !== 'function') return { none: true };
        const E = c().cost / 12;
        // 1. Первое автопополнение без вложений, потом счёт тает — пополнение продаёт купленное в прогнозе.
        out.reserve = invest378Cfg.autoReserve;
        s.cash = Math.round(E) + 6.3 * E; setAuto378('fund', Math.round(E));
        out.fc1 = __fcFact(9); out.fills = out.fc1.logs.flat().filter(t => t === 'Счёт пополнен из вложений').length;
        out.bought = Object.keys(s.invest378.h).length > 0 || s.invest378.put > 0;
        setAuto378('fund', 0);
        // 2. Итоги года: вложить — капитал тот же; траты из накоплений — своя фраза; вывод — не доход года.
        s.cash = 40 * E; const a2 = snap277(); put378('fund', Math.round(24 * E)); const b2 = snap277();
        out.snapSame = Math.abs(b2.cash - a2.cash) < 2;
        out.ph = money277({ cash: 100 * E, dd378: 0 }, { cash: 88 * E, dd378: 12 * E }, 0, 24 * E);
        out.phMore = money277({ cash: 100 * E, dd378: 0 }, { cash: 70 * E, dd378: 12 * E }, 0, 24 * E);
        out.phT = invest378T.year;
        out378('fund', .5); const inc0 = +s.clock.income || 0, c0 = s.cash; __month(); out.incD = (+s.clock.income || 0) - inc0; out.got = s.cash - c0;
        // 3. Бедность 298: автопополнение не обязательный расход; запас — со вложениями.
        s.job = generateJob(); s.job.salary = Math.round(c().wage * .3); s.cash = 60 * E;
        const p0 = povp298(); setAuto378('fund', Math.round(E)); const p1 = povp298(); setAuto378('fund', 0);
        out.pov = { must0: p0.must, must1: p1.must, left0: p0.left, left1: p1.left };
        put378('bond', Math.round(50 * E)); s.cash = .5 * E;
        const pW = povp298(); const keep = s.invest378; s.invest378 = null; const pN = povp298(); s.invest378 = keep;
        out.pov.step = pW.step; out.pov.stepNo = pN.step;
        // 4. Цель 314: накоплено — счёт и вложения.
        out.have = typeof have314 === 'function' ? have314() : null; out.haveWant = s.cash + liq378();
        // 7. Настроение 344 у героя 67+ без s.invest378 — траты из накоплений в расчёт не идут.
        { const keepZ = s.invest378, age0 = s.age, job0 = s.job, cash0 = s.cash; s.age = 70; s.job = null; s.cash = 80 * E;
          s.invest378 = null; moodMemo344 = null; const m1 = moodMoney344();
          s.invest378 = { v: 378, h: {}, w: [], auto: null, n: 0 }; moodMemo344 = null; const m2 = moodMoney344();
          out.spendLine = (at27514(1, lines27514).out.find(l => l.id === 'spend378') || {}).v || 0;
          out.mood = { a: m1.v, b: m2.v, am: m1.parts?.m, bm: m2.parts?.m };
          s.invest378 = keepZ; s.age = age0; s.job = job0; s.cash = cash0; moodMemo344 = null; }
        // 9. Превью завещания при долгах: счёт и вложения вместе, долг — из суммы.
        { const d0 = s.debts; s.cash = E; s.debts = [{ id: 'x378', type: 'bank', balance: 10 * E, country: s.country }];
          const v = value378(); const T = estateNow27582().T; out.will = { T, want: Math.max(0, E + v - 10 * E), cashAfter: s.cash, E }; s.debts = d0; }
        // 8. Пополнение счёта — запись раз в год; «Вложить» с остатком меньше 3 месяцев — предупреждение.
        { s.job = null; const y0 = s.year; s.cash = E; s.invest378.fillY = null; const L = s.log.length; __month(); const r1 = s.log.slice(0, s.log.length - L).filter(e => e.title === 'Счёт пополнен из вложений').length;
          s.cash = E; const L2 = s.log.length; __month(); const r2 = s.log.slice(0, s.log.length - L2).filter(e => e.title === 'Счёт пополнен из вложений').length;
          out.fillRec = { r1, r2, sameYear: s.year === y0 };
          s.cash = 7 * E; investMenu378(); out.putTxt = __modal(); __close(); }
        // 10. Ответ на мысль снимает удвоение 275.36; налог в подсказке «Вывести» — без уже поданной заявки.
        { s.thoughts2771 ??= {}; s.thoughts2771.ign27536 = { 'invest378:idle': 2 }; s.thoughts2771.ignAt27536 = { 'invest378:idle': 1 };
          const a = acts378({ sub: 'idle', src: 'invest378', key: 'invest378:idle' }); a[0].fn(); __close();
          out.ans = !(s.thoughts2771.ign27536 || {})['invest378:idle'];
          s.invest378.w = []; s.cash = 40 * E; put378('fund', Math.round(20 * E));
          for (const h of hold378()) if (h.k === 'fund') h.b *= .5;
          out378('fund', .5);
          const t = s.clock.ticks; let hv = 0, hb = 0;
          for (const h of hold378()) if (h.k === 'fund') { const u = availU378(h); hv += u * price378('fund', h.cc, t); hb += h.b * u / h.u; }
          out.taxWant = money(Math.max(0, (hv - hb) * taxRate378())); out.taxOld = money(Math.max(0, (hv - basis378('fund')) * taxRate378()));
          { const S0 = show; let cap = []; show = function (t, x, o) { cap = o || []; return S0.apply(this, arguments); }; try { investMenu378(); } finally { show = S0; } out.outTxt = cap.filter(o => /^Вывести/.test(o.label)).map(o => o.label + ' — ' + o.hint).join(' | '); } __close(); }
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '11. правки по проверке', r);
      else {
        check(r.reserve === 6 && fcOk(r.fc1) && r.fills >= 1 && r.bought, '11.1 первое автопополнение и пополнение счёта продажей купленного: прогноз на 9 месяцев = факт; запас автопополнения — 6 месяцев', { reserve: r.reserve, fills: r.fills, fc: fcShow(r.fc1) });
        check(r.snapSame && r.ph === r.phT.dd && r.phMore === r.phT.ddMore && r.incD < r.got * .5 && r.got > 0, '11.2 итоги года: вложить — капитал тот же; траты из накоплений — своя фраза; вывод — не доход года', { snapSame: r.snapSame, ph: r.ph, phMore: r.phMore, incD: r.incD, got: r.got });
        check(Math.abs(r.pov.must1 - r.pov.must0) < 1 && Math.abs(r.pov.left1 - r.pov.left0) < 1 && r.pov.stepNo > 0 && r.pov.step < r.pov.stepNo, '11.3 бедность 298: автопополнение не обязательный расход, запас — со вложениями', r.pov);
        check(r.have != null && Math.abs(r.have - r.haveWant) < 2, '11.4 цель 314: накоплено — счёт и вложения', { have: r.have, want: r.haveWant });
        check(r.spendLine > 0 && r.mood.a === r.mood.b && r.mood.am === r.mood.bm, '11.7 настроение 344 у героя 70 лет без s.invest378 — как с пустым s.invest378 (строка трат в расчёт не идёт)', { spendLine: r.spendLine, mood: r.mood });
        check(Math.abs(r.will.T - r.will.want) < 2 && Math.abs(r.will.cashAfter - r.will.E) < .01, '11.9 превью завещания при долгах: счёт и вложения вместе, долг — из суммы; счёт не тронут', r.will);
        check(r.fillRec.r1 === 1 && (r.fillRec.r2 === 0 || !r.fillRec.sameYear) && /продастся обратно/.test(r.putTxt), '11.8 пополнение счёта — запись раз в год; «Вложить» с остатком меньше 3 месяцев — предупреждение', { rec: r.fillRec, txt: r.putTxt.slice(0, 600) });
        check(r.ans && r.outTxt.includes(r.taxWant) && (r.taxWant === r.taxOld || !r.outTxt.includes('около ' + r.taxOld)), '11.10 кнопка мысли — ответ 275.36; налог «Вывести» — без поданной заявки', { ans: r.ans, want: r.taxWant, old: r.taxOld, txt: r.outTxt.slice(0, 900) });
        check(!r.bad.length, '11. NaN нет', r.bad);
      }
      check(!errors.length, '11. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
      // 5. Первый взнос — с 25 лет и ×1,25 к недостающему.
      const b = await page(browser, { country: 'es', seed: 3792 });
      const k5 = await ev(b.pg, () => {
        __adult(52, { cashK: 60 }); if (typeof kidGift378 !== 'function') return { none: true };
        const mk = age => { const k = person('Ребенок', age, 'm', s.country); s.people.push(k); try { enrichPerson(k); } catch (e) {} k.role = 'Ребенок'; k.alive = true; k.age = age; k.country = s.country; k.privateCash = 0; k.bio27 = { ...(k.bio27 || {}), parents: ['player'] }; return k; };
        const y = mk(23), o = mk(28);
        const g23 = kidGift378(y), g = kidGift378(o), x = invest378Cfg.th.kid.extra; invest378Cfg.th.kid.extra = 1; const g1 = kidGift378(o); invest378Cfg.th.kid.extra = x;
        return { g23, g, g1, kidAge: invest378Cfg.th.kid.age[0], cand: thoughtCands378().filter(c => c.make().sub === 'kid').map(c => c.make().pid), y: y.id, o: o.id };
      });
      check(k5 && !k5.none && k5.g23 === 0 && k5.kidAge === 25 && k5.g > 0 && Math.abs(k5.g / k5.g1 - 1.25) < .06 && !k5.cand.includes(k5.y), '11.5 «Помочь с первым взносом» — только с 25 лет, сумма ×1,25 к недостающему', k5);
      check(!b.errors.length, '11.5 ошибок страницы нет', b.errors.slice(0, 3));
      await b.ctx.close();
    }

    if (want(9)) {
      let OLD = null; try { OLD = require('child_process').execSync('git -C ' + ROOT + ' show ba84db19:index.html', { maxBuffer: 1 << 26 }).toString(); } catch (e) { OLD = null; }
      const a = await page(browser, { country: 'it', seed: 3789 });
      const snap = await ev(a.pg, () => { __adult(40, { cashK: 6 }); if (typeof put378 !== 'function') return { none: true }; const E = c().cost / 12; put378('fund', Math.round(E * 24)); setAuto378('fund', Math.round(E * .5)); __month(); __month(); out378('fund', .25); __close(); return { s: JSON.stringify(s), val: s.invest378.val, cash: s.cash }; });
      await a.ctx.close();
      if (!OLD || !snap || snap.none || snap.error) check(false, '9. откат', snap);
      else {
        const b = await page(browser, { country: 'it', seed: 3789, index: OLD, on: false });
        const r = await ev(b.pg, S => { s = JSON.parse(S); const c0 = s.cash; const v = typeof __q378sell === 'function' ? __q378sell() : null; render(); __close(); const fc = forecast27514(3).map(f => f.cash); const c1 = s.cash; for (let i = 0; i < 3; i++) __month(); return { v, c0, c1, h: Object.keys(s.invest378.h || {}).length, auto: s.invest378.auto, gone: s.invest378.gone, fc, cash: s.cash, rec: s.log.some(e => e.title === 'Вложения проданы'), s: JSON.stringify(s) }; }, snap.s);
        check(r && r.v > 0 && Math.abs(r.v - snap.val.v) < 1 && Math.abs(r.c1 - r.c0 - r.v) < 1 && r.h === 0 && !r.auto && r.gone && r.rec, '9. прежняя сборка ba84db19: вложения проданы по последней стоимости — на счёт, запись', { r: { ...r, s: undefined }, val: snap.val });
        check(!b.errors.length, '9. ошибок страницы нет (прежняя сборка)', b.errors.slice(0, 3));
        await b.ctx.close();
        // Вернулись в 378, снова вложили, снова откат — продаются снова (отметка gone выход не запрещает).
        const c = await page(browser, { country: 'it', seed: 3789 });
        const back = await ev(c.pg, S => { s = JSON.parse(S); const E = c().cost / 12; put378('fund', Math.round(E * 6)); __month(); __close(); return { s: JSON.stringify(s), val: s.invest378.val, gone: !!s.invest378.gone }; }, r && r.s);
        await c.ctx.close();
        const d = await page(browser, { country: 'it', seed: 3789, index: OLD, on: false });
        const r2 = await ev(d.pg, S => { s = JSON.parse(S); const c0 = s.cash; const v = __q378sell(); return { v, d: s.cash - c0, h: Object.keys(s.invest378.h || {}).length }; }, back && back.s);
        check(back && !back.gone && back.val && r2 && r2.v > 0 && Math.abs(r2.v - back.val.v) < 1 && Math.abs(r2.d - r2.v) < 1 && r2.h === 0, '9. повторный откат после новых вложений — продаются снова', { back: back && { val: back.val, gone: back.gone }, r2 });
        check(!d.errors.length, '9. ошибок страницы нет (второй откат)', d.errors.slice(0, 3));
        await d.ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
