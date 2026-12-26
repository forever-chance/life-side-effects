// Проверки сборки 548 «Деньги и работа III» (money548-data.js, money548.js).
//   node tools/verify548_money.js            — с индексом цен 294
//   INF=off node tools/verify548_money.js    — без индекса
//   BASE=1 — index.html без файлов 548: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Доля в деле знакомого: вложение, отказ, выплаты, прогноз = факт, закрытие дела.
//  2. Продать долю обратно (из кошелька человека) и выкуп после смерти; наследство героя.
//  3. «Банк» одним окном: вход в «Найти действие» и «Финансах», пять кнопок.
//  4. Кошельки людей мира: переезд мимо пересчёта — по курсу; переезд 431 — без двойного пересчёта.
//  5. Без window.__money548On — s побайтово как без файлов 548 (12 мес.); с ним — 12 мес. без NaN и ошибок.
//  6. Ревью: кошельки — партнёр едет с вами (275.78 joinMate27578) и дети при переезде 68 (finishMove16) — без второго
//     пересчёта; ребёнок, которого вернули ко второму родителю, — деньги в валюте его страны; переезд между месяцами —
//     пересчёт в начале хода (доход месяца не пересчитывается второй раз).
//  7. Ревью: доля в деле живёт ценами страны дела (294) — прогноз = факт через январь (Аргентина); проверки вложения
//     (пауза после отказа, одна доля на человека); продать долю умершему нельзя; записи о закрытии — обязательные.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="money548(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 548, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__money548On = 1; }, [on, flags]);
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
    const order = ORD.scripts(INDEX0), a = order.indexOf('people543.js'), d = order.indexOf('money548-data.js'), j = order.indexOf('money548.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > a && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. money548-data.js и money548.js — после people543, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['money548.js', 'money548-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 419), '0. кэш life-offline-317.419 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 548 && +b414[3] === cache, '0. build414 — сборка 548 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['548','Деньги и работа III',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 548');
    check(BASE || /LIVE_DATA = \{[^}]*'money548-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'money548-data\.js'/.test(D('tools/text_audit.py')), '0. money548-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || +(/money548:\s*(\d+)/.exec(D('tools/order_check.js')) || [0, 0])[1] >= 548, '0. order_check: LATE.money548 (548 и новее)');
    const src = BASE ? '' : ['money548.js', 'money548-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-548.txt')), '0. CHANGES-548.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 548' : 'код: файлы 548') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // Друг с делом: роль «Друг», близость 70, ваш город.
  const FRIEND = () => {
    window.__friend = (cc = s.country, cash = 0) => {
      const p = socialPerson115('Друг', 40, s.country);
      if (!s.people.includes(p)) s.people.push(p);
      p.role = 'Друг'; p.bond = 70; p.inner = Object.assign(p.inner || {}, { trust: 70 }); p.country = cc; p.alive = true; p.age = 40; p.privateCash = cash;
      return p;
    };
  };
  try {
    // ---------- 1. Доля: вложение, выплаты, прогноз = факт, закрытие ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5481 });
      await pg.evaluate(FRIEND);
      const r = await ev(pg, () => {
        __adult(40); s.cash = c().cost * 5; const out = {};
        const p = __friend();
        out.can = typeof canPerson548 === 'function' && canPerson548(p);
        if (!out.can) return out;
        out.inCands = cands548().includes(p);
        const amt = Math.round(c().cost / 2), c0 = s.cash;
        out.refuse = stakeOpen548(p.id, amt, false) === false && s.cash === c0 && !!s.money548.no[p.id];
        s.money548.no = {};
        out.open = stakeOpen548(p.id, amt, true);
        out.paid = Math.abs(c0 - s.cash - amt) < 1;
        const d = s.money548.st.find(x => x.st === 'on');
        d.end = null; // без закрытия на время проверки выплат
        // Прогноз: 8 месяцев вперёд — то же, что придёт.
        const fc = [];
        for (let k = 1; k <= 8; k++) fc.push(at27514(k, () => dueSum548()));
        const got = [];
        for (let k = 1; k <= 8; k++) { const g0 = d.got; __month(); got.push(d.got - g0); }
        out.fc = fc.map(Math.round); out.got = got.map(Math.round);
        out.match = fc.every((v, i) => Math.abs(v - got[i]) < 1);
        out.warm = fc.slice(0, cfg548.stake.warm).every(v => v === 0) && fc.slice(cfg548.stake.warm).some(v => v > 0);
        // Строка «Финансов» в месяц выплаты.
        const L = at27514(1, () => lines27514());
        out.line = (L.inc || []).some(l => l.id === 'stake548' && /^Доля в деле · /.test(l.label));
        const mb = monthlyBudget();
        out.mb = Math.abs((mb.money548 || 0) - at27514(1, () => dueSum548())) < 1;
        // Закрытие через два месяца.
        d.end = s.clock.ticks + 2;
        // Ревью 548: возврат растёт с индексом цен страны дела (294) — сверяем прогноз с фактом, а сумму — снизу.
        const fb = at27514(2, () => backAt548(d, s.clock.ticks)), back = d.amt * d.res * fx548(d.cc);
        __month(); __month();
        out.closed = d.st === 'closed';
        out.back = Math.abs(d.out - fb) < 1 && d.out >= back * .999;
        out.rec = s.log.slice(0, 20).some(e => /^Дело закрылось · /.test(e.title));
        // Риск закрытия: из 400 долей в России за 5 лет закрывается от 10% до 40%.
        let n = 0; for (let i = 0; i < 400; i++) { const e = closeAt548('t' + i, 'ru', 0); if (e != null && e <= 60) n++; }
        out.share5 = n / 400;
        return out;
      });
      check(r.can && r.inCands, '1. друг с близостью 70 — в списке «Можно вложить»', r);
      check(r.refuse, '1. отказ — денег не берут, снова позже', r);
      check(r.open && r.paid, '1. вложение — сумма списана сразу', r);
      check(r.warm, '1. первые месяцы без выплат, потом выплаты', r);
      check(r.match, '1. прогноз выплат на 8 месяцев = факт', [r.fc, r.got]);
      check(r.line && r.mb, '1. строка «Доля в деле · Имя» и monthlyBudget', r);
      check(r.closed && r.back && r.rec, '1. закрытие дела: возврат доли (прогноз = факт) и запись', r);
      check(r.share5 > .1 && r.share5 < .4, '1. за 5 лет закрывается 10–40% дел (Россия)', r.share5);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 2. Продажа, смерть, наследство ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5482 });
      await pg.evaluate(FRIEND);
      const r = await ev(pg, () => {
        __adult(40); s.cash = c().cost * 5; const out = {};
        const p = __friend('ru', 0);
        if (typeof stakeOpen548 !== 'function') return out;
        const amt = Math.round(c().cost / 2);
        stakeOpen548(p.id, amt, true);
        const d = s.money548.st[0];
        out.why = !!sellWhy548(d);
        p.privateCash = amt * 2;
        out.why2 = sellWhy548(d) === '';
        const c0 = s.cash, pc = p.privateCash;
        out.sold = stakeSell548(d.id) && Math.abs(s.cash - c0 - amt * cfg548.stake.sell) < 1 && Math.abs(pc - p.privateCash - amt * cfg548.stake.sell) < 1;
        // Смерть друга: наследники выкупают.
        const q = __friend('ru', 0); s.cash = c().cost * 5; s.money548.no = {};
        stakeOpen548(q.id, amt, true);
        const e = s.money548.st.find(x => x.st === 'on');
        q.alive = false; const c1 = s.cash, expD = at27514(1, () => deadPrice548(e)); __month();
        out.dbg = [e.st, s.cash - c1, expD, s.log.slice(0, 6).map(x => x.title)];
        out.sellDead = !!sellWhy548(e) || e.st === 'dead';
        out.dead = e.st === 'dead' && Math.abs(e.out - expD) < 1 && s.log.slice(0, 20).some(x => /^Доля выкуплена · /.test(x.title));
        // Наследство героя: доля — деньгами.
        q.alive = true; s.money548.no = {}; stakeOpen548(q.id, amt, true);
        out.value = Math.abs(value548() - amt * cfg548.stake.sell) < 1;
        return out;
      });
      check(r.why && r.why2, '2. продать можно, только если у человека есть деньги', r);
      check(r.sold, '2. продажа: деньги из кошелька человека вам', r);
      check(r.dead, '2. смерть человека: наследники выкупают долю', r);
      check(r.sellDead, '2. продать долю умершему нельзя', r);
      check(r.value, '2. в наследство доля идёт по цене выкупа', r);
      check(!errors.length, '2. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 3. Банк ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5483 });
      const r = await ev(pg, () => {
        __adult(35); const out = {};
        out.act = actionCatalog24().some(a => a.id === 'bank548');
        out.fin = (financeOpts2734([]) || []).some(o => o.label === 'Банк');
        if (typeof bankMenu548 !== 'function') return out;
        bankMenu548();
        out.win = $('#modal').open && /Банк/.test($('#modal').textContent);
        out.btn = ['Взять кредит', 'Срочный вклад', 'Кредитная история', 'Вложения', 'Доли в делах'].every(w => $('#modal').textContent.toLowerCase().includes(w.toLowerCase()));
        closeModal();
        stakeMenu548(); out.stake = $('#modal').open; closeModal();
        return out;
      });
      check(r.act && r.fin, '3. «Банк» — в «Найти действие» и «Финансах»', r);
      check(r.win && r.btn && r.stake, '3. окно «Банк» — кредит, вклад, кредитная история, вложения, доли', r);
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 4. Кошельки ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5484 });
      await pg.evaluate(FRIEND);
      const r = await ev(pg, () => {
        __adult(40); const out = {};
        const p = __friend('ru', 100000);
        __month();
        out.tag = p.cc548 === 'ru';
        p.country = 'de'; p.privateCash = 100000; const v0 = p.privateCash;
        wallets548();
        out.conv = Math.abs(p.privateCash - v0 * fxRate86('ru', 'de')) < Math.max(1, v0 * fxRate86('ru', 'de') * .01) && p.cc548 === 'de';
        // Переезд 431 — пересчитывает сам: без второго пересчёта.
        if (typeof moveOne431 === 'function') {
          const v1 = p.privateCash; moveOne431(p, 'fr', null, s.clock.ticks, true);
          const v2 = p.privateCash; wallets548();
          out.dbg = [p.cc548, v1, v2, p.privateCash, fxRate86('de', 'fr')];
          out.once = p.cc548 === 'fr' && Math.abs(p.privateCash - v2) < Math.max(1, v2 * .05) && Math.abs(v2 - v1 * fxRate86('de', 'fr')) < 1;
        } else out.once = true;
        return out;
      });
      check(r.tag, '4. отметка валюты кошелька', r);
      check(r.conv, '4. переезд мимо пересчёта — деньги по курсу', r);
      check(r.once, '4. переезд 431 — пересчёт один раз', r);
      check(!errors.length, '4. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 5. Без флага — побайтово ----------
    if (want(5) && !BASE) {
      const run = async (index, on) => { const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5485, index, on }); const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; }); await ctx.close(); return { ...r, errors }; };
      const a = await run(INDEXB, false), b = await run(INDEX0, false), c2 = await run(INDEX0, true);
      check(a.snap === b.snap, '5. без флага — s побайтово как без файлов 548 (12 мес.)', a.snap && b.snap ? 'разное' : [a.error, b.error]);
      check(!c2.bad?.length && !c2.errors.length && !c2.error, '5. с флагом — 12 мес. без NaN и ошибок', [c2.bad, c2.errors, c2.error]);
    }
    // ---------- 6. Кошельки: без второго пересчёта ----------
    if (want(6) && !BASE) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5486 });
      const r = await ev(pg, () => {
        __adult(40); s.cash = c().cost * 20; const out = {};
        const mk = (role, age) => { const p = socialPerson115(role, age, s.country); if (!s.people.includes(p)) s.people.push(p); p.role = role; p.alive = true; p.country = 'ru'; p.age = age; return p; };
        const P = mk('Партнер', 40); P.privateCash = 500000;
        __month();
        out.tag0 = P.cc548 === 'ru';
        // Партнёр едет с вами: joinMate27578 пересчитывает сам — конец месяца второй раз не пересчитывает.
        if (typeof joinMate27578 === 'function') {
          const keep = s.country; s.country = 'de';
          const v0 = P.privateCash; joinMate27578(P); const v1 = P.privateCash; wallets548(); const v2 = P.privateCash;
          out.join = Math.abs(v1 - v0 * fxRate86('ru', 'de')) < 1 && Math.abs(v2 - v1) < 1e-6 && P.cc548 === 'de';
          out.joinDbg = [v0, v1, v2, P.cc548];
          s.country = keep; P.country = 'ru'; P.cc548 = 'ru';
        } else out.join = true;
        // Дети при переезде 68: finishMove16 пересчитывает их сам (relocation68) — отметка; ребёнок, которого вернули ко
        // второму родителю (страна прежняя), — деньги обратно в валюте его страны; страна сменилась без пересчёта — конец месяца.
        out.wrapped = String(finishMove16).includes('retagMove548');
        const K1 = mk('Ребенок', 10), K2 = mk('Ребенок', 12), K3 = mk('Ребенок', 14);
        for (const k of [K1, K2, K3]) { k.privateCash = 30000; k.cc548 = 'ru'; }
        const r = fxRate86('ru', 'de'), keep = s.country;
        retagMove548(() => { s.country = 'de'; K1.privateCash *= r; K1.country = 'de'; K2.privateCash *= r; K3.country = 'de'; });
        out.k1 = K1.cc548 === 'de' && Math.abs(K1.privateCash - 30000 * r) < 1e-6;
        out.k2 = K2.country === 'ru' && Math.abs(K2.privateCash - 30000) < 1e-6;
        out.k3 = K3.cc548 === 'ru';
        wallets548();
        out.k1b = Math.abs(K1.privateCash - 30000 * r) < 1e-6;
        out.k3b = K3.cc548 === 'de' && Math.abs(K3.privateCash - 30000 * r) < 1e-6;
        s.country = keep; for (const k of [K1, K2, K3]) { k.country = 'ru'; k.cc548 = 'ru'; k.privateCash = 30000; }
        // Переезд между месяцами (кнопкой, в rollYear) — пересчёт в начале хода: доход месяца — уже в новой валюте.
        P.country = 'de'; const pv = P.privateCash, rate = fxRate86('ru', 'de');
        const orig = B548.advanceMonth; let atStart = null;
        B548.advanceMonth = function (...a) { atStart = { tag: P.cc548, v: P.privateCash }; return orig.apply(this, a); };
        try { __month(); } finally { B548.advanceMonth = orig; }
        out.startPass = !!atStart && atStart.tag === 'de' && Math.abs(atStart.v - pv * rate) < 1e-6;
        out.moved = P.cc548 === 'de';
        out.movedDbg = [pv, atStart, P.privateCash, pv * rate];
        out.bad = __bad();
        return out;
      });
      check(r.tag0, '6. отметка валюты кошелька', r);
      check(r.join, '6. партнёр едет с вами (joinMate27578) — пересчёт один раз', r);
      check(r.wrapped && r.k1 && r.k1b, '6. дети при переезде 68 — пересчёт один раз', r);
      check(r.k2, '6. ребёнок остался у второго родителя — деньги в валюте его страны', r);
      check(r.k3 && r.k3b, '6. страна сменилась без пересчёта — пересчёт в конце месяца', r);
      check(r.startPass && r.moved, '6. переезд между месяцами — пересчёт в начале хода', r);
      check(!r.bad?.length && !errors.length, '6. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
    // ---------- 7. Индекс цен, проверки вложения, записи ----------
    if (want(7) && !BASE) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5487 });
      await pg.evaluate(FRIEND);
      const r = await ev(pg, () => {
        __adult(40); s.cash = c().cost * 30; const out = {};
        // Дело в Аргентине: выплаты растут с ценами страны дела — прогноз 14 месяцев (через январь) = факт.
        const p = __friend('ar', 0);
        out.can = canPerson548(p);
        stakeOpen548(p.id, Math.round(c().cost), true);
        const d = s.money548.st.find(x => x.st === 'on' && x.pid === p.id);
        out.p0 = !!d && d.p0 > 0;
        d.end = null;
        const fc = []; for (let k = 1; k <= 14; k++) fc.push(at27514(k, () => dueSum548()));
        const got = []; for (let k = 1; k <= 14; k++) { const g0 = d.got; __month(); got.push(d.got - g0); }
        out.match = fc.every((v, i) => Math.abs(v - got[i]) < 1);
        out.fc = fc.map(Math.round); out.got = got.map(Math.round);
        out.grow = grow548(d);
        // Проверки вложения: одна доля на человека; после отказа — пауза.
        out.twice = stakeOpen548(p.id, 100, true) === false;
        const q = __friend(); s.money548.no[q.id] = s.clock.ticks + 5;
        out.paused = stakeOpen548(q.id, 100, true) === false && !s.money548.st.some(x => x.pid === q.id);
        s.money548.no = {};
        // Две закрытые доли в одном месяце — обе записи (обязательные, ключ — весь заголовок).
        const q2 = __friend(); stakeOpen548(q.id, 100, true); stakeOpen548(q2.id, 100, true);
        const t = s.clock.ticks; for (const x of s.money548.st) if (x.st === 'on' && [q.id, q2.id].includes(x.pid)) x.end = t + 1;
        __month();
        out.recs = s.log.slice(0, 30).filter(e => /^Дело закрылось · /.test(e.title)).length;
        out.bad = __bad();
        return out;
      });
      check(r.can && r.p0, '7. доля в деле в Аргентине — индекс цен на день вложения', r);
      check(r.match, '7. прогноз выплат через январь (индекс цен 294) = факт', [r.fc, r.got]);
      check(process.env.INF === 'off' ? Math.abs(r.grow - 1) < 1e-9 : r.grow > 1, '7. выплаты растут с ценами страны дела' + (process.env.INF === 'off' ? ' (INF=off — без индекса)' : ''), r.grow);
      check(r.twice && r.paused, '7. вложить второй раз в того же или после отказа — нельзя', r);
      check(r.recs >= 2, '7. две закрытые доли в одном месяце — обе записи', r.recs);
      check(!r.bad?.length && !errors.length, '7. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
