// Проверки сборки 377 «Переехать к партнёру» (move377-data.js, move377.js).
//   node tools/verify377_move.js            — с индексом цен 294
//   INF=off node tools/verify377_move.js    — без индекса
//   BASE=1 — index.html без move377*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение (порядок, офлайн-список, кэш, text_audit), без Math.random и lookbehind, классы записей.
//  1. Под webdriver без window.__move377On — s побайтово как без файлов 377 (36 месяцев жизни).
//  2. В своём городе, вы снимаете: окно (не пишет, случайных чисел нет), согласие — число на кнопке = исход, уведомление
//     хозяину по сроку страны (275.76), прогноз на полгода = факт, переезд в начале месяца выезда — жилец у партнёра,
//     запись, строка «Доля за жильё у партнёра».
//  3. У родителей и в своём жилье — переезд сразу; своё жильё остаётся вашим.
//  4. Отказ: запись, повтор — через полгода (серая кнопка с датой); входы — «Разговор», «Обсудить совместную жизнь»,
//     «Быт и договорённости».
//  5. Одна проверка с двух сторон: «Лучше я к тебе» у предложения партнёра съехаться; причины — с родителями, тесно,
//     доверие, под стражей, другая страна без права жить.
//  6. Другой город: согласие → прежний путь переезда (окно «Подтвердить переезд»), переезд делом, дети едут с вами;
//     живёте вместе у партнёра.
//  7. Расставание: до переезда — уведомление отозвано, аренда продолжается; после — 275.79, съезжаете на съёмное.
//  8. Живёте у партнёра: прогноз на полгода = факт; старое сохранение (без s.move377) — всё работает.
//  9. Продолжение 274 снимает s.move377; отрисовка не пишет; NaN нет.
// 10. Правки проверки: доверие упало ниже 45, партнёр умер, переехал в другой город, занят (where278) — переезда нет,
//     аренда продолжается, запись с настоящей причиной и именем, прогноз = факт и без разметки; карточка «Жильё и
//     дорога»; партнёр уехал один — снимаете сами; записи обязательные; z.far снимается; тексты по полу; render.
// 11. Откат на 4c9cffc5 (прежняя сборка, fixes27590-q.js нынешний): уведомление к партнёру снимается, аренда идёт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO377 = INDEX0.replace(/<script src="move377(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO377 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 377, gender = 'f', on = true, index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__move377On = 1; }, on);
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
    window.__pickN = (P, yes, ini = false) => { const z = st377(); const T = s.clock.ticks, x = toPartnerOdds377(P, { ini }).p; for (let n = 0; n < 60; n++) { const r = h2752('377|ask|' + P.id + '|' + T + '|' + n) < x; if (r === yes) { z.n[P.id] = n; return { n, p: x }; } } return null; };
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
  console.log((BASE ? 'BASE: без move377*.js' : 'код: move377*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('move377-data.js'), j = order.indexOf('move377.js'), f75 = order.indexOf('fixes375.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f75 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. move377-data.js и move377.js — после fixes375.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['move377.js', 'move377-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(14[7-9]|1[5-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.147 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'move377-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'move377-data\.js'/.test(D('tools/text_audit.py')), '0. move377-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('move377.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('move377-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.move377/.test(src), '0. продолжение 274 снимает s.move377');
      check(BASE || /destPartner377/.test(D('fixes27590-q.js')) && /fixes27590-q\.js\?v=(37[7-9]|3[89]\d|4\d\d)/.test(INDEX0), '0. прокладка отката в fixes27590-q.js (?v=377 или новее)');
      check(BASE || /Переезд к партнёру\|Теперь живёте вместе\|Пока порознь\|Переезд отменён/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(14[7-9]|1[5-9]\d|[2-9]\d\d)/.test(INDEX0), '0. классы записей — director277-data.js (?v=317.147)');
      check(BASE || /move377/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-377.txt')) && /verify377_move/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-377.txt, release-suite');
    }

    if (want(1)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3771, country: 'de' });
        const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); render(); return { snap: SNAP(), z: !!s.move377 }; });
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO377);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__move377On: 36 месяцев — s побайтово как без файлов 377', dd || a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3772 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(30); if (typeof toPartnerMenu377 !== 'function') return { none: true };
        const P = __partner({ married: true });
        render(); __close();
        const b0 = SNAP(), st = __rand(); toPartnerMenu377(P.id); out.pure = SNAP() === b0; out.diff = out.pure ? [] : __diff(b0, SNAP()); out.rand = st();
        out.text = __modal(); out.labels = __labels();
        const pick = __pickN(P, true); out.pick = pick;
        const x = toPartnerOdds377(P).p; out.p = x;
        out.btn = __btn(/^Предложить переехать$/);
        out.hintPct = (out.text.match(/согласится(?: —)? (\d+)%/ /* 436: «согласится — N%» */) || [])[1];
        out.clicked = __click(/^Предложить переехать$/);
        out.n = s.lease27576 ? { to: s.lease27576.to, pid: s.lease27576.pid === P.id, at: s.lease27576.at - s.clock.ticks, n: s.lease27576.n } : null;
        out.rec = s.log[0]?.title + ': ' + s.log[0]?.text;
        __close();
        out.fc = __fcFact(6);
        out.after = { mode: s.housing.mode, occ: s.housing.occupant === P.id, coh: P.cohabit, notice: !!s.lease27576, rentLabel: (lines27514().out.find(l => l.id === 'rent') || {}).label, deal: !!householdDeal54() };
        out.P = P.name; out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '2. Испания, вы снимаете', r);
      else {
        check(r.pure && r.rand === 0 && /Где[\s\S]*Спален[\s\S]*Ваша аренда[\s\S]*Согласие/i.test(r.text) /* 436: «Масло» пишет подписи заглавными (innerText) */ && r.btn && !r.btn.disabled, '2. окно: где, спальни, аренда, согласие; окно ничего не пишет и случайных чисел не тратит', { pure: r.pure, diff: r.diff, rand: r.rand, text: r.text.slice(0, 600), btn: r.btn });
        check(r.hintPct != null && +r.hintPct === Math.round(r.p * 100), '2. «согласится N%» на кнопке = шанс, по которому решается ответ', { hint: r.hintPct, p: r.p });
        check(r.clicked && r.n && r.n.to === 'partner377' && r.n.pid && r.n.at === r.n.n + 1 && /^Переезд к партнёру · /.test(r.rec) && /уведомление/.test(r.rec), '2. согласие → уведомление хозяину по сроку страны (275.76), запись', { n: r.n, rec: r.rec });
        check(fcOk(r.fc), '2. прогноз на полгода = факт (аренда до срока, переезд к партнёру, залог)', fcShow(r.fc));
        check((r.fc.F || []).some(f => f.notes.some(x => /переезд к партн/.test(x))), '2. прогноз называет месяц переезда', fcShow(r.fc));
        check(r.after.mode === 'host' && r.after.occ && r.after.coh && !r.after.notice && r.after.deal && (r.fc.logs || []).some(L => L.some(t => /^Теперь живёте вместе · /.test(t))), '2. в месяц выезда — жилец у партнёра, живёте вместе, общие расходы пополам, запись', { after: r.after, logs: r.fc.logs });
        check(/^Доля за жильё у партн/.test(r.after.rentLabel || ''), '2. строка «Финансов» — «Доля за жильё у партнёра»', r.after.rentLabel);
        check(!r.bad.length, '2. NaN нет', r.bad);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3773, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(27, { home: false }); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        // а. У родителей: переезд сразу.
        const mom = s.people.find(p => p.alive && p.role === 'Мать');
        if (mom && typeof moveHome === 'function') { mom.inner.trust = 80; moveHome('parents', residenceCity(), 'suburb', null, mom.id); }
        out.mode0 = s.housing.mode; s.cash = c().cost * 3;
        const P = __partner({ age: 30 });
        __pickN(P, true); toPartnerAsk377(P.id); __close();
        out.a = { mode: s.housing.mode, occ: s.housing.occupant === P.id, coh: P.cohabit, rec: s.log[0]?.title, notice: !!s.lease27576 };
        // б. Своё жильё: остаётся вашим.
        endPair27579(P, 'life'); __close();
        const prop = { id: 'prop377', country: s.country, city: residenceCity(), area: s.housing.area, kind: 'flat', price: c().cost * 5, value: c().cost * 5, rooms: 3, year: 2000 };
        s.properties.push(prop); Object.assign(s.housing, { mode: 'own', propertyId: prop.id, active: true, occupant: null });
        const Q = __partner({ age: 31 });
        __pickN(Q, true); toPartnerAsk377(Q.id); __close();
        out.b = { mode: s.housing.mode, occ: s.housing.occupant === Q.id, prop: s.properties.some(p => p.id === 'prop377'), notice: !!s.lease27576 };
        // в. У родителей с питомцем: окно «Питомцы и съезд» (291) — переезд по его кнопке, без повторного вопроса.
        endPair27579(Q, 'life'); __close();
        if (mom) { moveHome('parents', residenceCity(), 'suburb', null, mom.id); __close(); }
        out.c0 = s.housing.mode; s.cash = c().cost * 3;
        if (mom && typeof makePet291 === 'function') makePet291({ key: 'm377', kind: 'cat', owner: 'player', keeper: mom.id, payer: 'player' });
        const R = __partner({ age: 32 });
        __pickN(R, true); toPartnerAsk377(R.id);
        out.c = { win: __modal().slice(0, 80), wait: !!s.move377?.wait, mode: s.housing.mode, rec: s.log[0]?.title };
        __click(/^Переехать$/);
        out.c.after = { mode: s.housing.mode, occ: s.housing.occupant === R.id, coh: R.cohabit, wait: !!s.move377?.wait, recs: s.log.slice(0, 4).map(e => e.title) };
        __close();
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '3. у родителей и своё жильё', r);
      else {
        check(r.mode0 === 'parents' && r.a.mode === 'host' && r.a.occ && r.a.coh && !r.a.notice && r.a.rec && /^Переезд к партнёру · /.test(r.a.rec), '3. у родителей — переезд к партнёру сразу, без уведомления', r);
        check(r.b.mode === 'host' && r.b.occ && r.b.prop && !r.b.notice, '3. своё жильё — переезд сразу, жильё остаётся вашим', r.b);
        check(r.c0 !== 'parents' || (r.c && /Питомцы и съезд/.test(r.c.win) && r.c.wait && r.c.mode === 'parents' && r.c.after.mode === 'host' && r.c.after.occ && r.c.after.coh && !r.c.after.wait && r.c.after.recs.some(t => /^Теперь живёте вместе · /.test(t))), '3. у родителей с питомцем — окно «Питомцы и съезд», переезд по его кнопке, запись «Теперь живёте вместе»', r.c);
        check(!r.bad.length, '3. NaN нет', r.bad);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3774 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(29); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        const P = __partner();
        __pickN(P, false);
        out.ok = toPartnerAsk377(P.id); out.rec = s.log[0]?.title + ': ' + s.log[0]?.text; __close();
        out.why = toPartnerWhy377(P);
        // Входы.
        talk(P.id); __click(/^Обсудить планы и границы сейчас$/); out.talk = __labels(); out.talkBtn = __btn(/^Переехать к партн/); __close();
        familyHouseholdPerson270(P.id); out.fam = __labels(); __close();
        householdMenu54(); out.hh = __labels(); __close();
        // Через полгода — снова можно.
        for (let i = 0; i < 6; i++) __month();
        out.why6 = toPartnerWhy377(P);
        return out;
      });
      if (!r || r.error || r.none) check(false, '4. отказ', r);
      else {
        check(r.ok === false && /^Пока порознь · /.test(r.rec) && /вернуться к разговору|спросить снова/i.test(r.rec), '4. отказ — запись «Пока порознь», когда спросить снова', r.rec);
        check(/просит вернуться к разговору с /.test(r.why) && r.why6 === '', '4. повтор — через полгода, причина с датой', { why: r.why, why6: r.why6 });
        check(r.talk.some(l => /^Переехать к партн/.test(l)) && r.talkBtn && r.talkBtn.disabled, '4. «Разговор · Имя»: «Переехать к партнёру» рядом с «Предложить жить вместе», серая с причиной', { talk: r.talk, btn: r.talkBtn });
        check(r.fam.some(l => /^Переехать к партн/.test(l)) && !r.fam.includes('Переехать к этому человеку'), '4. «Обсудить совместную жизнь»: у партнёра — «Переехать к партнёру»', r.fam);
        check(r.hh.some(l => /^Переехать к партн/.test(l)), '4. «Быт и договорённости»: «Переехать к партнёру»', r.hh);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'pl', seed: 3775 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(30); if (typeof toPartnerWhy377 !== 'function') return { none: true };
        const P = __partner({ age: 32 });
        // Предложение партнёра «съехаться» — ответ «Лучше я к тебе».
        const q = offerInitiative68(P, 'cohabit');
        const id = (q && q.id) || initiatives68().offers.find(x => x.person === P.id && x.kind === 'cohabit' && x.status === 'offered')?.id;
        out.offered = !!id;
        if (id) {
          initiativeMenu68(id); out.iniLabels = __labels(); out.iniBtn = __btn(/^«Лучше я к тебе»$/);
          const pIni = toPartnerOdds377(P, { ini: true }).p, p0 = toPartnerOdds377(P).p; out.iniBoost = pIni > p0;
          __pickN(P, true, true);
          __click(/^«Лучше я к тебе»$/); __close();
          out.ini = { status: initiatives68().offers.find(x => x.id === id)?.status, notice: s.lease27576?.to, rec: s.log[0]?.title };
        }
        // Причины.
        const why = {};
        const Y = __partner({ age: 19 }); P.role = 'Знакомый'; delete s.lease27576;
        why.young = toPartnerWhy377(Y);
        Y.age = 34; Y.home59 = null; why.adult = toPartnerWhy377(Y);
        Y.inner.trust = 30; why.trust = toPartnerWhy377(Y); Y.inner.trust = 90;
        Y.custody145 = { status: 'serving' }; why.jail = toPartnerWhy377(Y); delete Y.custody145;
        // Тесно: дети героя.
        for (let i = 0; i < 4; i++) { const k = person('Ребенок', 5 + i, 'f', s.country); k.city18 = residenceCity(); k.country = s.country; k.bio27 = { parents: ['player'] }; k.birth49 = { method: 'birth', parents: ['player'] }; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = 5 + i; }
        why.rooms = toPartnerWhy377(Y); why.need = need377(Y); why.bedrooms = phome377(Y)?.bedrooms;
        s.people = s.people.filter(p => p.role !== 'Ребенок' || p.age >= 18);
        // Другая страна без права жить.
        Y.country = 'jp'; Y.city18 = cities.jp[0]; why.abroad = toPartnerWhy377(Y);
        out.why = why;
        return out;
      });
      if (!r || r.error || r.none) check(false, '5. две стороны', r);
      else {
        check(r.offered && r.iniLabels && r.iniLabels.includes('«Лучше я к тебе»') && r.iniBtn && !r.iniBtn.disabled && r.iniBoost, '5. предложение партнёра съехаться: ответ «Лучше я к тебе», та же проверка, согласие выше', r);
        check(r.ini && r.ini.status === 'accepted' && r.ini.notice === 'partner377' && /^Переезд к партнёру · /.test(r.ini.rec || ''), '5. «Лучше я к тебе» — предложение закрыто, переезд к партнёру назначен', r.ini);
        check(/с родителями/.test(r.why.young) && r.why.adult === '', '5. 19 лет — живёт с родителями; 34 — переехать можно', r.why);
        check(/Доверие 30/.test(r.why.trust) && /под стражей/.test(r.why.jail), '5. доверие и стража — причины', r.why);
        check(/тесно/.test(r.why.rooms) || r.why.bedrooms >= r.why.need, '5. спален меньше, чем нужно вам с детьми, — «тесно»', r.why);
        check(/разрешение/.test(r.why.abroad), '5. другая страна без права жить — причина', r.why.abroad);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3776 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(33); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        const here = residenceCity(), there = cities[s.country].find(c => c !== here);
        const P = __partner({ city: there, age: 35 });
        const k = person('Ребенок', 8, 'm', s.country); k.city18 = here; k.country = s.country; k.bio27 = { parents: ['player'] }; k.birth49 = { method: 'birth', parents: ['player'] }; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = 8;
        out.why = toPartnerWhy377(P); out.lbl = lbl377(P);
        __pickN(P, true);
        toPartnerAsk377(P.id); out.modal = __modal().slice(0, 400); out.labels = __labels();
        out.far = s.move377?.far && s.move377.far.pid === P.id; out.rec = s.log[0]?.title + ': ' + s.log[0]?.text;
        __close();
        out.queued = queueMove68('family', P.id, 'family');
        for (let i = 0; i < 3 && s.housing.occupant !== P.id; i++) __month();
        out.after = { city: residenceCity(), there, mode: s.housing.mode, occ: s.housing.occupant === P.id, coh: P.cohabit, kid: k.city18, far: !!s.move377?.far, logs: s.log.slice(0, 8).map(e => e.title) };
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '6. другой город', r);
      else {
        check(r.why === '' && /· /.test(r.lbl) && r.far && /^Переезд к партнёру · /.test(r.rec) && /Подтвердить переезд|Бюджет переезда/.test(r.modal), '6. другой город: согласие → прежнее окно переезда', { why: r.why, lbl: r.lbl, rec: r.rec, modal: r.modal, labels: r.labels });
        check(r.queued && r.after.city === r.after.there && r.after.mode === 'host' && r.after.occ && r.after.coh && !r.after.far && r.after.logs.some(t => /^Теперь живёте вместе · /.test(t)), '6. переезд делом прежнего пути: у партнёра в его городе, живёте вместе, запись', r.after);
        check(r.after.kid === r.after.there, '6. ребёнок едет с вами (family270)', r.after);
        check(!r.bad.length, '6. NaN нет', r.bad);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3777 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(31); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        const P = __partner();
        __pickN(P, true); toPartnerAsk377(P.id); __close();
        const sig = s.housing.lease40;
        out.n0 = s.lease27576?.to;
        endPair27579(P, 'life'); __close();
        out.a = { notice: !!s.lease27576, mode: s.housing.mode, rec: s.log.slice(0, 3).map(e => e.title), lease: s.housing.lease40 === sig };
        const Q = __partner({ age: 33 });
        __pickN(Q, true); toPartnerAsk377(Q.id); __close();
        for (let i = 0; i < 5 && s.housing.occupant !== Q.id; i++) __month();
        out.moved = s.housing.mode === 'host' && s.housing.occupant === Q.id;
        endPair27579(Q, 'life'); __close();
        out.b = { mode: s.housing.mode, occ: s.housing.occupant, home: Q.pair27579?.home };
        return out;
      });
      if (!r || r.error || r.none) check(false, '7. расставание', r);
      else {
        check(r.n0 === 'partner377' && !r.a.notice && r.a.mode === 'rent' && r.a.lease && r.a.rec.some(t => /^Переезд отменён · /.test(t)), '7. расстались до переезда — уведомление отозвано, аренда та же, запись', r.a);
        check(r.moved && r.b.mode === 'rent' && !r.b.occ && r.b.home === 'host', '7. расстались после переезда — 275.79: съезжаете на съёмное', r.b);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'fr', seed: 3778, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(35, { home: false }); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        const mom = s.people.find(p => p.alive && p.role === 'Мать'); if (mom) { mom.inner.trust = 80; moveHome('parents', residenceCity(), 'suburb', null, mom.id); }
        // Старое сохранение: s без move377, через JSON.
        delete s.move377; s = JSON.parse(JSON.stringify(s)); render(); __close();
        const P = __partner({ age: 36, married: true });
        __pickN(P, true); toPartnerAsk377(P.id); __close();
        out.mode = s.housing.mode; out.occ = s.housing.occupant === P.id;
        out.fc = __fcFact(6);
        out.still = s.housing.mode === 'host' && s.housing.occupant === P.id && P.cohabit;
        const b0 = SNAP(), st = __rand(); render(); try { financeMenu(); } catch (e) {} __close(); try { talk(P.id); } catch (e) {} __close(); forecast27514(6); monthlyBudget(); out.pure = SNAP() === b0; out.diff = out.pure ? [] : __diff(b0, SNAP()); out.rand = st();
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '8. живёте у партнёра', r);
      else {
        check(r.mode === 'host' && r.occ && r.still, '8. старое сохранение (без s.move377): переезд к партнёру, живёте у него полгода', r);
        check(fcOk(r.fc), '8. живёте у партнёра: прогноз на полгода = факт', fcShow(r.fc));
        check(r.pure && r.rand === 0, '8. отрисовка, «Финансы», «Разговор», прогноз не пишут и не тратят случайных чисел', { diff: r.diff, rand: r.rand });
        check(!r.bad.length, '8. NaN нет', r.bad);
      }
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'it', seed: 3779 });
      const r = await ev(pg, () => {
        __adult(40); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        const P = __partner(); __pickN(P, false); toPartnerAsk377(P.id); __close();
        const had = !!s.move377;
        const F = JSON.parse(JSON.stringify(s)); const B = B377.transformLife274; B377.transformLife274 = () => null; try { transformLife274(F, s); } finally { B377.transformLife274 = B; }
        return { had, after: 'move377' in F };
      });
      if (!r || r.error || r.none) check(false, '9. продолжение 274', r);
      else check(r.had && !r.after, '9. продолжение 274 снимает s.move377', r);
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(10)) {
      const run10 = async (which, country = 'es', seed = 3772) => {
        const { pg, ctx, errors } = await page(browser, { country, seed });
        const r = await ev(pg, (which) => {
          const out = {};
          __adult(30); if (typeof toPartnerAsk377 !== 'function') return { none: true };
          const P = __partner({ married: true });
          __pickN(P, true); toPartnerAsk377(P.id); __close();
          out.notice = s.lease27576?.to; out.pname = P.name;
          if (which === 'trust') P.inner.trust = 40;
          if (which === 'dead') { P.alive = false; P.died54 = s.clock.ticks; }
          if (which === 'moved') { P.city18 = cities[s.country].find(c => c !== residenceCity()); delete P.home59; out.why = toPartnerWhy377(P); }
          if (which === 'busy') { const b = busy278; window.busy278 = (p, tk) => p && p.id === P.id ? 'Уехал в отпуск' : b(p, tk); out.whyBusy = (() => { delete s.lease27576; const w = toPartnerWhy377(P); return w; })(); s.lease27576 = { sig: leaseSig27576(), t0: s.clock.ticks, at: s.clock.ticks + 2, to: 'partner377', pid: P.id, n: 1, cc: s.country }; }
          if (which === 'card') { housingMenu(); out.hm = __modal(); __close(); return out; }
          out.fc = __fcFact(3);
          out.after = { mode: s.housing.mode, notice: !!s.lease27576 };
          out.rec = s.log.find(e => /^Переезд отменён · /.test(e.title));
          out.rec = out.rec ? out.rec.title + ': ' + out.rec.text : null;
          out.notes = out.fc.F.flatMap(f => f.notes).join(' | ');
          out.bad = __bad();
          return out;
        }, which);
        if (r && !r.error) r.errors = errors;
        await ctx.close(); return r;
      };
      const A = await run10('trust');
      check(A && A.notice === 'partner377' && fcOk(A.fc) && A.after.mode === 'rent' && !A.after.notice && /доверие 40 — нужно от 45/.test(A.rec || ''), '10. доверие упало ниже 45 — переезда нет, аренда продолжается, причина в записи, прогноз = факт', A && { rec: A.rec, fc: fcShow(A.fc), after: A.after });
      const B = await run10('dead');
      check(B && fcOk(B.fc) && B.rec && B.rec.includes(B.pname) && /больше нет/.test(B.rec) && !/[{}|]/.test(B.notes) && B.after.mode === 'rent', '10. партнёр умер — «Переезд отменён · Имя», в прогнозе без разметки', B && { rec: B.rec, notes: B.notes });
      const Cm = await run10('moved');
      check(Cm && /переехал[а]? в другой город/.test(Cm.rec || '') && fcOk(Cm.fc) && !/[{}|]/.test(Cm.notes), '10. партнёр переехал в другой город — причина «переехал в другой город»', Cm && { rec: Cm.rec, why: Cm.why, notes: Cm.notes });
      const Bz = await run10('busy');
      check(Bz && Bz.whyBusy === 'Уехал в отпуск' && /отпуск/.test(Bz.rec || '') && fcOk(Bz.fc), '10. партнёр в отъезде (where278) — причина при вопросе и при переезде', Bz && { why: Bz.whyBusy, rec: Bz.rec });
      const K = await run10('card');
      check(K && /к партнёр[уе]ш?е? — /.test(K.hm || '') && !/пока без своего жилья/.test(K.hm || ''), '10. карточка «Жильё и дорога»: «Выезд — к партнёру — Имя»', K && (K.hm || '').slice(0, 600));
      check([A, B, Cm, Bz, K].every(x => x && !(x.errors || []).length && !(x.bad || []).length), '10. ошибок страницы и NaN нет', [A, B, Cm, Bz, K].map(x => x && (x.errors || x.error)));

      const { pg, ctx, errors } = await page(browser, { country: 'es', seed: 3773 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(30); if (typeof toPartnerAsk377 !== 'function') return { none: true };
        // Партнёр уехал один (autonomy55: cohabit=false, occupant=null) — снимаете сами.
        const P = __partner({ married: true });
        __pickN(P, true); toPartnerAsk377(P.id); __close();
        for (let i = 0; i < 4 && s.housing.occupant !== P.id; i++) __month();
        out.moved = s.housing.mode === 'host' && s.housing.occupant === P.id;
        P.city18 = cities[s.country].find(c => c !== residenceCity()); P.cohabit = false; s.housing.occupant = null;
        __month();
        out.D = { mode: s.housing.mode, rec: s.log.find(e => /^Жильё у партнёра · /.test(e.title))?.text || null };
        // Классы записей — обязательные.
        out.cls = ['Теперь живёте вместе · Ян', 'Переезд отменён · Ян', 'Жильё у партнёра · Ян'].map(t => recordClass277(t, 'Отношения', true, [], null));
        out.fam = ['Теперь живёте вместе · Ян', 'Переезд отменён · Ян'].every(t => familyMust277.test(t));
        // z.far снимается, когда партнёр уже в вашем городе.
        endPair27579(P, 'life'); __close();
        const Q = __partner({ age: 33, city: cities[s.country].find(c => c !== residenceCity()), gender: 'f' });
        __pickN(Q, true); toPartnerAsk377(Q.id); __close();
        out.far0 = !!s.move377?.far;
        Q.city18 = residenceCity(); __month();
        out.far1 = !!s.move377?.far;
        // Тексты по полу: «где она будет жить»; подпись 323 «Переехать к партнёрше · Город».
        const W = __partner({ age: 29, gender: 'f' }); Q.role = 'Знакомый'; Q.alive = false;
        const F = person('Друг', 30, 'f', s.country); s.people.push(F); F.role = 'Друг';
        s.housing.occupant = F.id; out.occ = toPartnerWhy377(W); s.housing.occupant = null;
        W.country = 'fr'; W.city18 = cities.fr[0]; W.inner.trust = 90;
        householdMenu54(); out.hh = __labels(); __close();
        // render: при переезде сразу — одна отрисовка.
        W.country = s.country; W.city18 = residenceCity(); delete W.home59;
        const mom = s.people.find(p => p.alive && p.role === 'Мать');
        if (mom) { mom.inner.trust = 80; moveHome('parents', residenceCity(), 'suburb', null, mom.id); __close(); }
        s.cash = c().cost * 3; W.age = 40; out.wwhy = toPartnerWhy377(W); __pickN(W, true);
        let n = 0; const R = render; render = function () { n++; return R.apply(this, arguments); };
        try { toPartnerAsk377(W.id); } finally { render = R; }
        out.renders = n; out.wmode = s.housing.mode; __close();
        return out;
      });
      if (!r || r.error || r.none) check(false, '10. уехал один, классы, far, тексты', r);
      else {
        check(r.moved && r.D.mode === 'rent' && r.D.rec && /один|одна/.test(r.D.rec), '10. партнёр уехал один — режим «снимаете сами», запись «Жильё у партнёра»', r.D);
        check(r.cls.every(c => c === 'must') && r.fam, '10. «Теперь живёте вместе», «Переезд отменён», «Жильё у партнёра» — обязательные (и familyMust277)', r.cls);
        check(r.far0 && !r.far1, '10. согласие на дальний переезд снимается, когда партнёр уже в вашем городе', r);
        check(/где она будет жить/.test(r.occ), '10. «С вами живёт … — где она будет жить» — по полу', r.occ);
        check(r.hh.some(l => /^Переехать к партнёрше · /.test(l)), '10. «Быт и договорённости»: подпись «Переехать к партнёрше · Город» — по полу', r.hh);
        check(r.wmode === 'host' && r.renders <= 1, '10. переезд сразу — без лишних отрисовок внутри moveHome (quiet377)', { renders: r.renders, mode: r.wmode, why: r.wwhy });
      }
      check(!errors.length, '10. ошибок страницы нет (второй прогон)', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(11)) {
      let OLD = null; try { OLD = require('child_process').execSync('git -C ' + ROOT + ' show 4c9cffc5:index.html', { maxBuffer: 1 << 26 }).toString(); } catch (e) { OLD = null; }
      const a = await page(browser, { country: 'es', seed: 3772 });
      const snap = await ev(a.pg, () => { __adult(30); if (typeof toPartnerAsk377 !== 'function') return { none: true }; const P = __partner({ married: true }); __pickN(P, true); toPartnerAsk377(P.id); __close(); return { s: JSON.stringify(s), to: s.lease27576?.to }; });
      await a.ctx.close();
      if (!OLD || !snap || snap.none || snap.error) check(false, '11. откат', snap);
      else {
        const b = await page(browser, { country: 'es', seed: 3772, index: OLD, on: false });
        const r = await ev(b.pg, S => { s = JSON.parse(S); render(); __close(); const fc = forecast27514(3).map(f => f.notes.join('; ')); for (let i = 0; i < 3; i++) __month(); return { fc, mode: s.housing.mode, notice: !!s.lease27576, lost: s.log.some(e => /Аренда закончилась|новый адрес/i.test(e.title) && /без|найти/.test(e.text || '')) }; }, snap.s);
        check(snap.to === 'partner377' && r && r.mode === 'rent' && !r.notice && !r.lost && !r.fc.some(x => /без своего жилья/.test(x)), '11. прежняя сборка 4c9cffc5: уведомление к партнёру снято, аренда продолжается, без «без своего жилья»', r);
        check(!b.errors.length, '11. ошибок страницы нет (прежняя сборка)', b.errors.slice(0, 3));
        await b.ctx.close();
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
