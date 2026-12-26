// Проверки сборки 535 «Без адреса — снять жильё» (plans535-data.js, plans535.js).
//   node tools/verify535_noaddress.js            — с индексом цен 294
//   INF=off node tools/verify535_noaddress.js    — без индекса
//   BASE=1 — index.html без plans535*.js: проверки нового поведения падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=0,1,… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, build414, «Что нового», text_audit, без Math.random и верхних let/var.
//  1. Под webdriver без window.__plans535On — s побайтово как без файлов 535 (без адреса, деньги, «заметно», 24 мес.).
//  2. Главное: без адреса при деньгах герой сам задумывает «Снять жильё» (запись, пункт «Свой план»), в месяц шага —
//     строка цены и пометка прогноза, прогноз = факт до единицы на 6 месяцев (шаг и аренда после), снято то объявление.
//  3. Деньги: мало — плана нет; без работы, но со сбережениями на годы — план; без работы и с малым запасом — нет.
//  4. Деньги кончились к шагу — «Не вышло», прогноз = факт и пометка заранее; адрес появился сам — план тихо снят.
//  5. «Самостоятельность» «нет» — ничего; уведомление 275.76, служба 417 — ничего; «Отменить план» — без шага и пауза;
//     блок «Свои планы» 519 знает план; без адреса меньше месяца — ещё не решает.
//  6. (проверка) Партнёр, который живёт с вами без адреса (435), снимает жильё вместе с вами — прогноз = факт и после шага.
//  7. (проверка) Свой план 412 при решении держит (две траты своих планов сразу — нет); «×» у плана снимается, когда
//     плана нет (тема 'plan535' не прячет следующий план); служба со следующего месяца в месяц шага — план тихо уходит.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO535 = INDEX0.replace(/<script src="plans535(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO535 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 535, gender = 'f', on = true, index = INDEX, money = false, lvl = 'much' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__plans535On = 1; } }, on);
  await ctx.addInitScript(l => { window.__auto325Lvl = l; window.__move377On = 1; }, lvl);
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



function SETUP() {
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
  // Без адреса: снятое жильё, выселение (loseAddress42), деньги и работа по заказу.
  window.__noHome = (o = {}) => {
    __adult(o.age ?? 30, { job: o.job === false ? false : undefined });
    s.plans535 = null; s.plans385 = null; s.lease27576 = null; s.move484 = null;
    s.pets = (s.pets || []).filter(p => !(p && p.alive !== false && typeof familyPetMine270 === 'function' && familyPetMine270(p)));
    loseAddress42('Тест.'); __close();
    s.cash = c().cost * (o.cashK ?? 3);
    return s.housing.mode;
  };
  window.__plan535 = (n = 12) => { for (let i = 0; i < n && !s.plans535?.plan; i++) __month(); return s.plans535?.plan || null; };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без plans535*.js' : 'код: plans535*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('plans535-data.js'), j = order.indexOf('plans535.js'), g = order.indexOf('goals534.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > g && j === d + 1 && f90 > j && order.indexOf('plans385.js') < d && order.indexOf('plans519.js') < d && ORD.tail(order, j, f90), '0. plans535-data.js и plans535.js — после goals534 (и plans385, plans519), перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['plans535.js', 'plans535-data.js'].every(x => off.includes(x)) && !raw.endsWith('\n'), '0. offline-assets.json: оба файла, одна строка');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 409), '0. имя кэша поднято (317.409 или новее)');
      check(BASE || /name:'(53[5-9]|5[4-9]\d|[6-9]\d\d)'/.test(D('launch414-data.js')) && /\['535',/.test(D('ui453-data.js')), '0. build414 (не меньше 535) и «Что нового»');
      check(BASE || /LIVE_DATA = \{[^}]*'plans535-data\.js'/.test(D('tools/text_audit.py')), '0. plans535-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : D('plans535.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src), '0. случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.plans535/.test(src), '0. продолжение 274 снимает s.plans535');
      check(BASE || /plans535: (53[5-9]|5[4-9][0-9])/.test(D('tools/order_check.js')), '0. order_check: LATE.plans535');
      check(BASE || /535/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-535.txt')), '0. CLAUDE.md и CHANGES-535.txt');
    }
    // ---------- 1. без флага — побайтово ----------
    if (want(1)) {
      const run = async (index) => {
        const b = await page(browser, { index, on: false, seed: 5351 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => { __noHome({ cashK: 6 }); for (let i = 0; i < 24; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO535), b = await run(INDEX0);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__plans535On — s побайтово как без файлов 535 (без адреса, 24 мес., «заметно»)', typeof a.r === 'string' && typeof b.r === 'string' ? (await (async () => { const bb = await page(browser, { index: INDEX0, on: false }); const d = await ev(bb.pg, ([A, B]) => __diff(A, B), [a.r, b.r]); await bb.ctx.close(); return d; })()) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    // ---------- 2. главное ----------
    if (want(2)) {
      for (const lvl of ['much', 'some']) {
        const b = await page(browser, { lvl, seed: lvl === 'much' ? 53502 : 53512 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => {
          const out = { mode0: __noHome({ cashK: 4 }) };
          const pl = __plan535(); if (!pl) return { ...out, noplan: 1, z: s.plans535, cap: rentCap27525() };
          out.plan = { d: pl.at - s.clock.ticks, id: pl.x.q?.id, rent: pl.x.q?.rent, kind: pl.x.q?.kind };
          out.rec = __titles(40).filter(t => t === 'Вы решили сами · Снять жильё').length;
          out.item = decisionItems24().some(it => it.ref?.kind === 'plan535');
          const T = s.clock.ticks, at = pl.at;
          const rows = forecast27514(6); out.rowNote = rows.find(f => f.tick === at)?.notes || [];
          out.line = at27514(at - T, () => (lines27514().out || []).find(l => l.id === 'plans535')?.v || 0, rows.find(f => f.tick === at - 1)?.cash);
          const F = rows.map(f => f.cash), fact = []; let nw = null;
          for (let k = 0; k < 6; k++) { const L = s.log.length; __month(); fact.push(s.cash); const n = s.log.slice(0, s.log.length - L).find(e => e.title === 'Новый адрес'); if (n) nw = n.text; }
          out.F = F; out.fact = fact; out.nw = nw;
          out.mode = s.housing.mode; out.lid = s.housing.listing41?.id; out.rentNow = s.housing.listing41?.rent;
          out.fail = __titles(80).filter(t => /^Не вышло/.test(t)); out.bad = __bad();
          out.again = (() => { for (let k = 0; k < 6; k++) __month(); return !!s.plans535?.plan; })();
          return out;
        });
        const L = '2' + (lvl === 'much' ? 'а' : 'б') + ' («' + (lvl === 'much' ? 'заметно' : 'немного') + '»). ';
        check(r.mode0 === 'unstable42' && r.plan && r.plan.d === 3 && r.plan.id && r.rec === 1, L + 'без адреса при деньгах: план «Снять жильё» через 3 месяца с объявлением, запись «Вы решили сами»', r);
        check(r.item, L + 'план — пунктом «Свой план · Снять жильё»', r);
        check(r.line > 0 && r.rowNote.includes('свой план: снять жильё'), L + 'в месяц шага — строка цены и пометка прогноза', { line: r.line, note: r.rowNote });
        check(r.F && r.F.every((f, i) => Math.abs(f - r.fact[i]) < 1), L + 'прогноз = факт до единицы на 6 месяцев (шаг и аренда после)', r.F ? r.F.map((f, i) => Math.round(f) + '/' + Math.round(r.fact[i])) : r);
        check(r.mode === 'rent' && r.lid === r.plan?.id && r.rentNow === r.plan?.rent && r.nw, L + 'снято то самое объявление, запись «Новый адрес»', r);
        check(!r.fail?.length && !r.bad?.length && r.again === false, L + 'без «Не вышло», NaN и нового плана, когда адрес есть', r);
        check(!b.errors.length, L + 'ошибок страницы нет', b.errors);
        await b.ctx.close();
      }
    }
    // ---------- 3. деньги ----------
    if (want(3)) {
      const b = await page(browser, { seed: 53503 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __noHome({ cashK: .02 }); const p1 = __plan535(2);
        __noHome({ job: false, cashK: 8 }); const p2 = __plan535(6);
        __noHome({ job: false, cashK: .3 }); const p3 = __plan535(6);
        return { p1: !!p1, p2: p2 ? { rent: p2.x.q.rent, M: c().cost / 12, cash: s.cash } : null, p3: !!p3, bad: __bad() };
      });
      check(r.p1 === false, '3. денег почти нет — плана нет (пока не накопит на переезд, залог и запас)', r);
      check(!!r.p2, '3. без работы, но со сбережениями на годы — план (аренда на 24 месяца в запасе)', r);
      check(r.p3 === false, '3. без работы и с малым запасом — плана нет', r);
      check(!r.bad?.length && !b.errors.length, '3. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    // ---------- 4. не вышло, адрес появился сам ----------
    if (want(4)) {
      const b = await page(browser, { seed: 53504 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __noHome({ cashK: 4 }); const pl = __plan535(); if (!pl) return { noplan: 1 };
        while (s.clock.ticks < pl.at - 1) __month();
        s.cash = c().cost / 12 * .4;
        const rows = forecast27514(3), F = rows.map(f => f.cash), fact = [];
        const note = rows.find(f => f.tick === pl.at)?.notes || [];
        for (let k = 0; k < 3; k++) { __month(); fact.push(s.cash); }
        return { F, fact, note, mode: s.housing.mode, fail: __titles(40).filter(t => t === 'Не вышло · Снять жильё').length, no: s.plans535.no };
      });
      check(!r.noplan && r.F.every((f, i) => Math.abs(f - r.fact[i]) < 1), '4а. денег к шагу не хватает: прогноз = факт', r.F ? r.F.map((f, i) => Math.round(f) + '/' + Math.round(r.fact[i])) : r);
      check(r.mode === 'unstable42' && r.fail === 1 && r.note.includes('свой план «снять жильё» не выйдет') && r.no != null, '4а. «Не вышло · Снять жильё», пометка прогноза заранее, пауза', r);
      const r2 = await ev(b.pg, () => {
        __noHome({ cashK: 4 }); const pl = __plan535(); if (!pl) return { noplan: 1 };
        s.cash = c().cost * 4; moveHome('rent', residenceCity(), 'center'); __close(); const L0 = s.log.length;
        const item = decisionItems24().some(it => it.ref?.kind === 'plan535');
        const rows = forecast27514(6), F = rows.map(f => f.cash), fact = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); }
        return { item, F, fact, plan: s.plans535.plan, fail: s.log.slice(0, s.log.length - L0).filter(e => /^Не вышло/.test(e.title)).length, why: s.plans535.hist.at(-1)?.why };
      });
      check(!r2.noplan && !r2.item && !r2.plan && !r2.fail && r2.why === 'gone' && r2.F.every((f, i) => Math.abs(f - r2.fact[i]) < 1), '4б. адрес появился сам: план тихо снят, без «Не вышло», прогноз = факт', r2);
      check(!b.errors.length, '4. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    // ---------- 5. когда не решает, отмена, 519 ----------
    if (want(5)) {
      const b = await page(browser, { seed: 53505 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const out = {};
        __noHome({ cashK: 4 }); window.__auto325Lvl = 'off'; out.off = !!__plan535(6); window.__auto325Lvl = 'much';
        __noHome({ cashK: 4 }); st535().since = s.clock.ticks - 2; s.illness = null; if (s.incidents56) s.incidents56.injury = null; s.lease27576 = { at: s.clock.ticks + 99 }; s.plans535.mt = null; month535(); out.lease = !!s.plans535.plan; s.lease27576 = null; s.plans535.mt = null; month535(); out.leaseCtl = !!s.plans535.plan; if (!out.leaseCtl) out.dbg = { z: JSON.parse(JSON.stringify(s.plans535)), t: s.clock.ticks, free: free535(s.clock.ticks), busy: busy535(), pick: !!pick535(), lvl: lvl535(), duty: duty535(s.clock.ticks, 3), home: noHome535() };
        __noHome({ cashK: 4 }); const od = window.onDuty417; window.onDuty417 = () => true; out.duty = !!__plan535(4); window.onDuty417 = od;
        __noHome({ cashK: 4 }); __month(); out.first = !!s.plans535?.plan;
        const pl = __plan535(); out.k519 = typeof KINDS519 !== 'undefined' && !!KINDS519.plan535 && list519().some(p => p.kind === 'plan535');
        if (pl) { openDecision24('plan535', pl.id); out.labels = __labels(); __click(/^Отменить план/); __close(); }
        out.cancel = { plan: s.plans535?.plan, no: s.plans535?.no, rec: __titles(10).includes('План отменён · Снять жильё') };
        for (let k = 0; k < 4; k++) __month(); out.after = { mode: s.housing.mode, plan: !!s.plans535?.plan };
        out.bad = __bad();
        return out;
      });
      check(r.off === false, '5. «Самостоятельность» «нет» — не решает', r);
      check(r.lease === false && r.leaseCtl === true && r.duty === false, '5. уведомление 275.76 и служба 417 — не решает', r);
      check(r.first === false, '5. в первый месяц без адреса — ещё не решает', r);
      check(r.k519, '5. блок «Свои планы» 519 знает план 535', r);
      check(!r.cancel.plan && r.cancel.no != null && r.cancel.rec && r.after.mode === 'unstable42' && !r.after.plan, '5. «Отменить план»: шага нет, запись, пауза', r);
      check(!r.bad?.length && !b.errors.length, '5. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    // ---------- 6. партнёр живёт с вами без адреса ----------
    if (want(6)) {
      const b = await page(browser, { seed: 53506 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const out = { mode0: __noHome({ cashK: 5 }) };
        const P = __partner({}); P.cohabit = true; P.separateHome61 = false; P.privateCash = c().cost * 3;
        const z = family54(); if (!z.agreements[P.id]) z.agreements[P.id] = householdDefault54(P);
        out.mate = !!partnerHere2759(P.id);
        const pl = __plan535(); if (!pl) return { ...out, noplan: 1 };
        out.kind = pl.x.q.kind;
        const snap = JSON.stringify([P, s.family54.agreements, s.housing]);
        const rows = forecast27514(6), F = rows.map(f => f.cash), fact = [];
        out.same = JSON.stringify([P, s.family54.agreements, s.housing]) === snap;
        for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); }
        out.F = F; out.fact = fact; out.cohabit = P.cohabit; out.mode = s.housing.mode; out.bad = __bad();
        return out;
      });
      check(r.mode0 === 'unstable42' && r.mate && !r.noplan && r.kind !== 'room', '6. без адреса с партнёром: план — квартира или дом, не комната', r);
      check(r.F && r.F.every((f, i) => Math.abs(f - r.fact[i]) < 1), '6. партнёр живёт с вами: прогноз = факт до единицы на 6 месяцев (и после шага — с его долей общих расходов)', r.F ? r.F.map((f, i) => Math.round(f) + '/' + Math.round(r.fact[i])) : r);
      check(r.same && r.mode === 'rent' && r.cohabit === true && !r.bad?.length && !b.errors.length, '6. прогноз не пишет в партнёра и договорённость; переехали вдвоём', [r, b.errors]);
      await b.ctx.close();
    }
    // ---------- 7. план 412, «×», служба ----------
    if (want(7)) {
      const b = await page(browser, { seed: 53507 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        const out = {};
        __noHome({ cashK: 4 }); st535().since = s.clock.ticks - 2;
        s.plans412 = { v: 412, plan: { id: 'pl412-t', k: 'travel', at: s.clock.ticks + 4, x: {} }, n: {}, no: {}, ok: {}, hist: [] };
        s.plans535.mt = null; month535(); out.p412 = !!s.plans535.plan;
        s.plans412 = null; s.plans535.mt = null; month535(); out.p412off = !!s.plans535.plan;
        const pl = s.plans535.plan;
        if (pl) {
          quickDismiss59('plan535', pl.id);
          out.hidden = !decisionItems24().some(i => i.ref?.kind === 'plan535');
          out.keys = Object.keys(s.notices59?.snoozed || {}).filter(k => /^plan535/.test(k));
          openDecision24('plan535', pl.id); __click(/^Отменить план/); __close();
          s.plans535.mt = null; month535();
          out.keysAfter = Object.keys(s.notices59?.snoozed || {}).filter(k => /^plan535/.test(k));
        }
        // служба со следующего месяца в месяц шага: план тихо уходит, без «Не вышло» и паузы
        __noHome({ cashK: 4 }); const p2 = __plan535(); out.p2 = !!p2;
        if (p2) {
          while (s.clock.ticks < p2.at - 1) __month();
          const od = window.onDuty417, at = p2.at; window.onDuty417 = t => t >= at + 1;
          const L0 = s.log.length; __month(); window.onDuty417 = od;
          out.duty = { plan: s.plans535.plan, no: s.plans535.no, why: s.plans535.hist.at(-1)?.why, fail: s.log.slice(0, s.log.length - L0).filter(e => /^Не вышло/.test(e.title)).length, mode: s.housing.mode };
        }
        out.bad = __bad();
        return out;
      });
      check(r.p412 === false && r.p412off === true, '7. свой план 412 при решении держит, без него — план 535', r);
      check(r.hidden && r.keys?.includes('plan535') && r.keysAfter && !r.keysAfter.length, '7. «×» прячет план, после отмены отсрочка и тема снимаются', r);
      check(r.p2 && r.duty && !r.duty.plan && r.duty.why === 'gone' && !r.duty.fail && r.duty.no == null && r.duty.mode === 'unstable42', '7. служба со следующего месяца в месяц шага — план тихо уходит, без «Не вышло» и паузы', r);
      check(!r.bad?.length && !b.errors.length, '7. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
