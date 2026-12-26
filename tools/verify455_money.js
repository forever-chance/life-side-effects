// Проверки сборки 455 «Деньги: уровень жизни и цели» (money455-data.js, money455.js).
//   node tools/verify455_money.js            — с индексом цен 294
//   INF=off node tools/verify455_money.js    — без индекса
//   BASE=1 — index.html без money455*.js: проверки нового поведения падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение, офлайн-список, кэш, text_audit, классы записей, без Math.random, lookbehind и верхних let/var, прокладка отката.
//  1. Под webdriver без window.__money455On — s побайтово как без файлов 455 (30 месяцев со сдачей жилья и партнёром).
//  2. Сдача жилья (простой и ремонт по хешу) и срочный вклад: прогноз на 8 месяцев = факт; налог с аренды = прогнозу.
//  3. Уровень жизни 282 и близкие: напряжение, настроение, мысль, привыкание, потолок здоровья.
//  4. Крупные цели 314: суммы — из функций, которые спишут.
//  5. Доли жилья близких (294.2), цель 314 видит вклады, продолжение 274.
//  6. Окна «Срочный вклад» и «Сдача жилья»; досрочно — без процентов.
//  7. Откат: прежняя сборка возвращает вклады на счёт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO455 = INDEX0.replace(/<script src="money455(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO455 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 455, gender = 'f', on = true, index = INDEX, money = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__money455On = 1; window.__invest378On = 1; } }, on);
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
  console.log((BASE ? 'BASE: без money455*.js' : 'код: money455*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('money455-data.js'), j = order.indexOf('money455.js'), f42 = order.indexOf('fixes442.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f42 && j === d + 1 && f90 > j && k > j, '0. money455-data.js и money455.js — после fixes442.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['money455.js', 'money455-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(31[6-9]|3[2-9]\d|[4-9]\d\d)/.test(D('offline-worker.js')) && /name:'(?:4[5-9]\d|[5-9]\d\d)'/.test(D('launch414-data.js')), '0. имя кэша (317.316 или новее) и build414');
      check(BASE || /LIVE_DATA = \{[^}]*'money455-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'money455-data\.js'/.test(D('tools/text_audit.py')), '0. money455-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('money455.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('money455-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.money455/.test(src), '0. продолжение 274 снимает s.money455');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351)');
      check(BASE || /cfg455/.test(D('fixes27590-q.js')) && (+((/fixes27590-q\.js\?v=(\d+)/.exec(INDEX0)||[])[1]||0) >= 455), '0. прокладка отката в fixes27590-q.js (?v=455)');
      check(BASE || /fn:'money455'/.test(D('director277-data.js')) && /thought277\.own\.money455/.test(D('director277-data.js')), '0. классы записей и мысль — director277-data.js');
      check(BASE || /money455/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-455.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/money/texts-455.md')), '0. CLAUDE.md, CHANGES-455.txt, копия текстов');
    }

    // Общая заготовка: сдаваемое жильё (без объявления — аренда 0,4% стоимости), с простоем в месяц T+vk и ремонтом в T+rk.
    const setupRent = (vk, rk) => {
      const T = s.clock.ticks, E = c().cost / 12, h = k => typeof h2752 === 'function' ? h2752(k) : 1;
      const C = typeof cfg455 !== 'undefined' ? cfg455.rent : { vac: .08, rep: .035 };
      let a = null, b = null;
      for (let i = 0; i < 40000 && (!a || !b); i++) {
        const id = 'home-t455-' + i;
        const vac = t => h('455|vac|' + id + '|' + t) < C.vac, rep = t => vac(t) && h('455|rep|' + id + '|' + t) < C.rep / C.vac;
        if (!a && vac(T + vk) && !rep(T + vk) && [1, 2, 3, 4, 5, 6, 7, 8].filter(k => k !== vk).every(k => !vac(T + k))) a = id;
        if (!b && rep(T + rk) && [1, 2, 3, 4, 5, 6, 7, 8].filter(k => k !== rk).every(k => !vac(T + k))) b = id;
      }
      for (const id of [a, b]) if (id) s.properties.push({ id, country: s.country, city: residenceCity(), area: 'center', kind: 'flat', price: E * 12 * 8, rented: true });
      return { a, b };
    };

    if (want(1)) {
      const run = async (index) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4551, country: 'de' });
        const r = await ev(pg, (src) => { eval(src); delete s.savedAt; __adult(35, { cashK: 6 }); __partner(); setupRent(3, 5); for (let i = 0; i < 30; i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.money455 }; }, 'var setupRent=' + setupRent.toString());
        await ctx.close(); return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NO455);
      let dd = '';
      if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
      check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__money455On: 30 месяцев со сдачей жилья и партнёром — s побайтово как без файлов 455', dd || a.r);
      check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    if (want(2)) {
      for (const [cc, seed] of [['ru', 4552], ['de', 4563]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed });
        const r = await ev(pg, (src) => {
          eval(src);
          const out = {};
          __adult(40, { cashK: 14 }); if (typeof depOpen455 !== 'function') return { none: true };
          const ids = setupRent(3, 6); out.ids = ids;
          const E = c().cost / 12;
          if (typeof tax266 === 'function') tax266().rent = 0;
          const cash0 = s.cash; out.opened = depOpen455(Math.round(E * 6), 12); out.spent = cash0 - s.cash; out.dep = JSON.parse(JSON.stringify(s.money455.dep));
          const d = s.money455.dep[0]; out.rate = d.r;
          d.t1 = s.clock.ticks + 5; // проверка срока — пятый месяц
          out.net = depNet455(d);
          const L = at27514(3, lines27514); out.l3 = L.inc.find(l => l.id === 'rentout')?.v || 0;
          const L6 = at27514(6, lines27514); out.rep6 = L6.out.find(l => l.id === 'rep455')?.v || 0;
          const L5 = at27514(5, lines27514); out.dep5 = L5.inc.find(l => l.id === 'dep455')?.v || 0;
          out.full = at27514(2, rentOut27514); out.prop = s.properties.filter(p => p.id.startsWith('home-t455')).map(p => propertyRental41(p));
          out.fcTax = [1, 2, 3, 4, 5, 6, 7, 8].reduce((n, k) => n + at27514(k, rentOut27514) * .92, 0);
          const mb = monthlyBudget(); out.mb = mb.money455;
          const st = __rand();
          out.fc = __fcFact(8);
          out.rand = st();
          out.tax = typeof tax266 === 'function' ? tax266().rent : 0;
          out.recs = s.log.slice(0, 80).map(e => e.title);
          out.left = s.money455.dep.length;
          out.bad = __bad();
          return out;
        }, 'var setupRent=' + setupRent.toString());
        if (!r || r.error || r.none) { check(false, '2. сдача жилья и срочный вклад · ' + cc, r); await ctx.close(); continue; }
        check(r.ids.a && r.ids.b && r.l3 > 0 && r.l3 < r.full && r.full > 0 && r.rep6 > 0 && r.dep5 > r.dep[0].amt, '2. ' + cc + ': строки — в месяц без арендатора аренды нет, ремонт после жильцов, вклад закрывается в срок', { l3: r.l3, full: r.full, rep6: r.rep6, dep5: r.dep5, ids: r.ids });
        check(r.opened && Math.abs(r.spent - r.dep[0].amt) < 1 && r.rate > 0, '2. ' + cc + ': вклад — сразу со счёта, ставка ' + r.rate, { spent: r.spent, dep: r.dep });
        check(fcOk(r.fc), '2. ' + cc + ': прогноз на 8 месяцев = факт (сдача с простоем и ремонтом, вклад закрылся)', fcShow(r.fc));
        check(r.fc.F.some(f => f.notes.some(n => /без арендатора/.test(n))) && r.fc.F.some(f => f.notes.some(n => /срочный вклад/.test(n))), '2. ' + cc + ': пометки прогноза — месяц без арендатора и вклад', fcShow(r.fc));
        check(Math.abs(r.tax - r.fcTax) < 2, '2. ' + cc + ': база налога с аренды = то, что видит прогноз (' + Math.round(r.tax) + ' / ' + Math.round(r.fcTax) + ')', { tax: r.tax, fc: r.fcTax });
        check(r.recs.includes('Срочный вклад закрыт') && r.recs.some(t => /^Ремонт после жильцов · /.test(t)) && r.recs.includes('Месяц без арендатора') && r.left === 0, '2. ' + cc + ': записи — вклад закрыт, ремонт, месяц без арендатора', r.recs.slice(0, 30));
        check(r.mb && Number.isFinite(r.mb.rent), '2. ' + cc + ': monthlyBudget видит аренду ближайшего месяца', r.mb);
        check(!r.bad.length, '2. ' + cc + ': NaN нет', r.bad);
        check(!errors.length, '2. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4553 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(38, { cashK: 6 }); if (typeof life455 !== 'function') return { none: true };
        const P = __partner(); P.cohabit = true; P.inner.strain = 10;
        const E = c().cost / 12, st = life282();
        const at = (k) => { st.tick = s.clock.ticks; st.paid = E * k; st.country = s.country; };
        at(.6); life455(); out.ex0 = s.money455.ex;
        for (let i = 0; i < 24; i++) { s.clock.ticks++; at(.6); life455(); }
        out.exHi = s.money455.ex; out.ceilHi = healthCeiling259();
        const s0 = P.inner.strain, m0 = s.mood, L0 = s.log.length;
        s.clock.ticks++; at(.1); life455(); out.first = (P.why27547 || []).length;
        s.clock.ticks++; at(.1); life455(); s.clock.ticks++; at(.1); life455();
        out.strain1 = (P.why27547 || []).filter(x => x[1] === 'money').reduce((n, x) => n + x[2], 0); out.why = (P.why27547 || []).map(x => x[1]); out.mood1 = s.mood - m0;
        out.rec = s.log.slice(0, s.log.length - L0).map(e => e.title);
        const w1 = (P.why27547 || []).length; s.clock.ticks++; at(.1); life455(); out.strain2 = (P.why27547 || []).length - w1;
        const tl = s.money455.tl, w2 = (P.why27547 || []).length; life455(); out.guard = s.money455.tl === tl && (P.why27547 || []).length === w2;
        out.cands = typeof candidateList2771 === 'function' ? candidateList2771().filter(c => c.src === 'money455').length : -1;
        for (let i = 0; i < 30; i++) { s.clock.ticks++; at(.1); life455(); }
        out.exLow = s.money455.ex; out.ep = s.money455.ep;
        out.capOk = (s.money455.ds || []).reduce((n, x) => n + x[1], 0) <= cfg455.life.cap;
        const m2 = s.mood; s.clock.ticks++; at(.5); life455(); out.up = s.mood - m2;
        s.money455.r = 0; s.money455.lo = 0; const c0 = healthCeiling259(); s.money455.lo = 7; out.ceilLow = healthCeiling259() - c0; out.ceilHiD = out.ceilHi - c0;
        render(); const b = SNAP(), rr = __rand(); healthCeiling259(); render(); out.pure = SNAP() === b; out.rand = rr();
        return out;
      });
      if (!r || r.error || r.none) check(false, '3. уровень жизни и близкие', r);
      else {
        check(Math.abs(r.exHi - .6) < .01 && r.strain1 > 0 && r.why.includes('money') && r.mood1 < 0 && r.rec.includes('Пришлось ужаться'), '3. уровень резко ниже привычного: напряжение партнёра с причиной «деньги», настроение, запись', r);
        check(r.first === 0 && r.strain2 === 0 && r.cands === 1 && r.guard, '3. спад — по среднему и не в первый же месяц; раз в квартал; мысль 277.1; второй вызов в тот же тик ничего не меняет', r);
        check(r.exLow < .2 && r.ep == null && r.capOk, '3. за год дома привыкают к новому уровню; за год — не больше предела', r);
        check(r.up > 0, '3. уровень выше привычного — коротко радует', r);
        check(r.ceilHiD === 0 && r.ceilLow === -2 && r.pure && r.rand === 0, '3. потолок здоровья: высокий уровень — без прибавки (смертность без прогона не трогаем), полгода впритык −2; чтение не пишет', r);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 4554 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { cashK: 3 }); if (typeof opts455 !== 'function') return { none: true };
        const kid = person('Ребенок', 8, 'f', s.country); kid.role = 'Ребенок'; kid.alive = true; kid.age = 8; s.people.push(kid);
        const kid2 = person('Ребенок', 20, 'm', s.country); kid2.role = 'Ребенок'; kid2.alive = true; kid2.age = 20; kid2.married = false; s.people.push(kid2);
        const mom = person('Мать', 70, 'f', s.country); mom.role = 'Мать'; mom.alive = true; mom.age = 70; s.people.push(mom);
        render(); __close();
        const b = SNAP(), rr = __rand(); const list = options314(); out.pure = SNAP() === b; out.rand = rr();
        const g = w => list.find(o => o.what === w);
        out.list = list.map(o => ({ w: o.what, amt: o.amt, why: o.why, hint: o.hint }));
        const progs = programs16.filter(p => p.country === s.country && p.level === 'bachelor');
        const med = a => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
        const hi = careers.filter(c => c.path === 'Высшее образование' && c.months > 0); out.uniWant = nice314(med(hi.map(c => tuitionFee(c.id, s.country) * c.months)), true);
        out.careWant = nice314(carePlace338(mom) * 12, true);
        out.wedWant = nice314(wedQuote27580('party', 50).total, true);
        const bz = bizOpts385(); out.bizWant = bz.length ? nice314(bz[Math.floor(bz.length / 2)].cost, true) : 0;
        out.uni = g('uni')?.amt; out.care = g('care')?.amt; out.wed = g('wed')?.amt; out.biz = g('biz')?.amt;
        out.set = setSave314(g('care'), 24);
        const goal = active296().find(x => x.key === 'save:care'); out.goalName = goal && name296(goal); out.word = goal && word296('save', goal.ctx, 'goal');
        out.need = goal && need314(goal).need; out.ik = goal?.ctx?.ik;
        out.textKey = textKey314({ what: 'uni' });
        __close();
        return out;
      });
      if (!r || r.error || r.none) check(false, '4. крупные цели', r);
      else {
        check(r.uni === r.uniWant && r.care === r.careWant && r.wed === r.wedWant && r.biz === r.bizWant && r.uni > 0 && r.care > 0 && r.wed > 0 && r.biz > 0, '4. суммы целей — из функций, которые потом спишут (tuitionFee, carePlace338, wedQuote27580, enterpriseQuote152)', r);
        check(r.pure && r.rand === 0, '4. список целей не пишет и случайных чисел не тратит', r);
        check(r.set && r.goalName === 'Уход за родителями' && /Накоплено/.test(r.word || '') && r.ik === 'w' && r.need > 0 && r.textKey === 'saveUni', '4. цель ставится, прогресс «Накоплено N из M», индекс — зарплаты', r);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'tr', seed: 4555 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { cashK: 6 }); if (typeof shares455 !== 'function') return { none: true };
        const mom = person('Мать', 66, 'f', s.country); mom.role = 'Мать'; mom.alive = true; s.people.push(mom); mom.privateCash = c().cost * 5;
        const q = { id: 'h455s', country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: c().cost * 8, rented: false, y294: s.year - 4 };
        const a = addNPCProperty58(mom, q, { [mom.id]: .5, player: .5 }); a.property.y294 = s.year - 4;
        out.k = typeof hRatio294 === 'function' ? hRatio294(a.property) : 1;
        const L = at27514(1, lines27514); out.line = L.out.find(l => l.id === 'shares')?.v || 0;
        out.want = localAmount16(a.property.price * out.k * .0004 * .5, a.property.country);
        const c0 = s.cash, m0 = mom.privateCash; npcAssetsMonth58(); out.paid = c0 - s.cash; out.momPaid = m0 - mom.privateCash; out.price = a.property.price === q.price;
        // наследство и продолжение
        depOpen455(Math.round(c().cost / 12 * 3), 24); const dv = depSum455();
        out.have = have314() - s.cash; out.dv = dv;
        return out;
      });
      if (!r || r.error || r.none) check(false, '5. доли жилья и наследство', r);
      else {
        check(Math.abs(r.line - r.want) < .01 && r.line > 0 && (process.env.INF === 'off' || r.k > 1.001), '5. содержание доли жилья близких — от цены, выросшей с жильём (×' + Math.round(r.k * 1000) / 1000 + ')', r);
        check(r.price && (r.paid === 0 || Math.abs(r.paid - r.want) < .5), '5. месяц платит ту же сумму, цена записи не меняется', r);
        check(Math.abs(r.have - r.dv) < 1 && r.dv > 0, '5. цель 314 видит вклады', r);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4556 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(35, { cashK: 10 }); if (typeof depMenu455 !== 'function') return { none: true };
        render(); __close();
        const b = SNAP(), rr = __rand(); investMenu378(); out.inv = __labels(); __close(); depMenu455(); out.dep = __labels(); out.text = __modal(); __close(); rentMenu455(); out.rent = __modal(); __close();
        out.pure = SNAP() === b; out.rand = rr();
        const c0 = s.cash; depMenu455(); out.click = __click(/^Положить · /); __close(); out.spent = c0 - s.cash;
        const c1 = s.cash; depMenu455(); __click(/^Забрать досрочно · /); out.ask = /Забрать вклад досрочно/.test(__modal()); __click(/^Забрать · /); __close(); out.back = s.cash - c1; out.left = s.money455.dep.length;
        out.recs = s.log.slice(0, 4).map(e => e.title);
        out.find = actionCatalog24().some(a => a.id === 'dep455');
        return out;
      });
      if (!r || r.error || r.none) check(false, '6. окна', r);
      else {
        check(r.inv.includes('Срочный вклад') && r.inv.some(l => /^Сдача жилья/.test(l)) && r.dep.some(l => /^Положить · /.test(l)) && /проценты пропадают/.test(r.text) && /Сдавать нечего/.test(r.rent), '6. «Вложения» — «Срочный вклад» и «Сдача жилья»; окна вклада и сдачи', r);
        check(r.pure && r.rand === 0, '6. окна не пишут и случайных чисел не тратят', r);
        check(r.click && r.spent > 0 && Math.abs(r.back - r.spent) < 1 && r.left === 0 && r.ask && r.recs.includes('Срочный вклад закрыт досрочно') && r.find, '6. положить — со счёта, досрочно — с подтверждением, вернулось целиком без процентов; «Найти действие»', r);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      // B1, M1, M2, M4: настоящие месяцы — сдача с ремонтами, партнёр дома, большой запас; герой у родителей; ремонт без денег.
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4558 });
      const r = await ev(pg, (src) => {
        eval(src);
        const out = {};
        __adult(35, { cashK: 40 }); if (typeof life455 !== 'function') return { none: true };
        const P = __partner(); P.cohabit = true;
        const T = s.clock.ticks, E = c().cost / 12, h = k => h2752(k);
        // жильё с ремонтом в каждом году
        let reps = 0;
        for (let i = 0; i < 3; i++) s.properties.push({ id: 'home-t455-r' + i, country: s.country, city: residenceCity(), area: 'center', kind: 'flat', price: E * 12 * 10, rented: true });
        const L0 = s.log.length;
        for (let i = 0; i < 36; i++) { __month(); reps += s.log.filter(e => /^Ремонт после жильцов/.test(e.title)).length; }
        const logs = s.log.slice(0, s.log.length - L0).map(e => e.title);
        out.reps = logs.filter(t => /^Ремонт после жильцов/.test(t)).length; out.ep = logs.filter(t => t === 'Пришлось ужаться').length;
        out.money = (P.why27547 || []).filter(x => x[1] === 'money').length;
        // M1: месяц не начался (очередь) — уровень жизни не считается
        const tl = s.money455.tl, lo = s.money455.lo; s.pending = [{ type: 'x455test' }]; try { advanceMonth(); } catch (e) {} s.pending = []; out.m1 = s.money455.tl === tl && s.money455.lo === lo;
        // M4: ремонт без денег — счёт, не минус
        s.cash = 5; const id = 'home-t455-m4';
        let tk = null; for (let i = 0; i < 40000 && tk == null; i++) { const t = s.clock.ticks + 1; const q = 'home-t455-m4-' + i; if (h('455|vac|' + q + '|' + t) < cfg455.rent.vac && h('455|rep|' + q + '|' + t) < cfg455.rent.rep / cfg455.rent.vac) tk = q; }
        s.properties = s.properties.filter(p => !p.id.startsWith('home-t455-r'));
        s.properties.push({ id: tk, country: s.country, city: residenceCity(), area: 'center', kind: 'flat', price: E * 12 * 10, rented: true });
        s.job = null; __month();
        out.m4cash = s.cash; out.m4bill = (s.debts || []).some(d => d.type === 'bill32' && /Ремонт после жильцов/.test(d.creditor32 || ''));
        // M2: у родителей без трат на себя — потолок не падает
        s.money455.lo = 0; s.cash = 0; s.housing.mode = 'parents';
        for (let i = 0; i < 8; i++) { s.clock.ticks++; s.lifestyle282.tick = s.clock.ticks; s.lifestyle282.paid = 0; life455(); }
        out.m2 = s.money455.lo;
        out.bad = __bad();
        return out;
      }, 'var setupRent=' + setupRent.toString());
      if (!r || r.error || r.none) check(false, '8. разовые траты и содержание', r);
      else {
        check(r.reps > 0 && r.ep === 0 && r.money === 0, '8. сдача с ремонтами при большом запасе — ни одного «Пришлось ужаться» (ремонтов ' + r.reps + ')', r);
        check(r.m1, '8. месяц не начался (очередь) — уровень жизни не считается', r);
        check(r.m4cash >= 0 && r.m4bill, '8. ремонт без денег — счёт на остаток, не минус на счёте', r);
        check(r.m2 === 0, '8. у родителей «без трат на себя» — не повод для потолка здоровья', r);
        check(!r.bad.length, '8. NaN нет', r.bad);
      }
      check(!errors.length, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(9)) {
      // M3: доля жилья близких — прогноз денег родителя (preMonth301) и monthlyBudget видят ту же цену, что месяц.
      const { pg, ctx, errors } = await page(browser, { country: 'tr', seed: 4559 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(30, { cashK: 6 }); if (typeof shares455 !== 'function') return { none: true };
        const mom = person('Мать', 62, 'f', s.country); mom.role = 'Мать'; mom.alive = true; s.people.push(mom); mom.privateCash = c().cost * 5;
        const q = { id: 'h455m', country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: c().cost * 8, rented: false };
        const a = addNPCProperty58(mom, q, { [mom.id]: .5, player: .5 }); a.property.y294 = s.year - 6;
        const t = s.clock.ticks + 1, m0 = mom.privateCash;
        out.pre = m0 - preMonth301(mom, m0, t);
        const keep = s.cash; npcAssetsMonth58(); out.real = m0 - mom.privateCash; out.heroPaid = keep - s.cash;
        a.lastPay = -1; mom.privateCash = m0; s.cash = keep;
        const b0 = monthlyBudget().cost; out.mbDelta = at27514(1, shares455) - sharesOld455();
        window.__money455On = 0; const b1 = monthlyBudget().cost; window.__money455On = 1;
        out.mb = b0 - b1;
        out.k = hRatio294(a.property);
        out.fc = __fcFact(6);
        return out;
      });
      if (!r || r.error || r.none) check(false, '9. доля жилья близких', r);
      else {
        check(Math.abs(r.pre - r.real) < .5 && r.pre > 0, '9. прогноз денег родителя (preMonth301) = месяц (' + Math.round(r.pre) + ' / ' + Math.round(r.real) + ')', r);
        check((process.env.INF === 'off' ? Math.abs(r.mb) < .5 : r.mb > 0 && r.mb <= r.mbDelta + .5), '9. monthlyBudget — доля по цене с ростом жилья (+' + Math.round(r.mb) + ', часть разницы берёт на себя образ жизни 282)', r);
        check(fcOk(r.fc), '9. прогноз на 6 месяцев = факт с долей жилья близких', fcShow(r.fc));
      }
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7) && !BASE) {
      // Откат: прежняя сборка (без money455*.js), fixes27590-q.js нынешний — вклады возвращаются на счёт.
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4557, index: NO455 });
      const r = await ev(pg, () => {
        s.money455 = { v: 455, n: 1, dep: [{ id: 'd455-1', cc: 'de', amt: 5000, t0: s.clock.ticks, m: 12, r: 3, t1: s.clock.ticks + 12 }] };
        const c0 = s.cash; __month(); return { back: s.cash - c0, left: s.money455.dep.length, rec: s.log.slice(0, 20).map(e => e.title).includes('Срочный вклад закрыт') };
      });
      check(r && r.left === 0 && r.rec && r.back > 4000, '7. откат: прежняя сборка возвращает срочные вклады на счёт (fixes27590-q.js)', r);
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
