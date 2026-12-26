// Проверки сборки 539 «Ротация дипломатов» (diplo539-data.js, diplo539.js).
//   node tools/verify539_diplo.js           — с индексом цен 294
//   INF=off node tools/verify539_diplo.js   — без индекса
//   BASE=1 — index.html без diplo539*.js: проверки нового поведения падают. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__diplo539On — s побайтово как без файлов 539 (дипломат, 40 мес.).
//  2. Назначение: запись и пункт, окно; согласие — переезд в месяц назначения: работа та же, зарплата по курсу с
//     надбавкой, место работы — страна посольства, работодатель — министерство (emp336), разрешение diplo539, без записи
//     «ушли из-за переезда»; право работать только на министерство; прогноз = факт через месяц переезда.
//  3. Без ответа назначение идёт само; решение героя 382 — тем же окном.
//  4. Возвращение домой: работа та же, зарплата обратно, разрешение закончилось; «Попросить продлить».
//  5. «Попросить остаться дома» (число = исход), «Отказаться»; семья: партнёр едет по ответу 275.78, дети — с вами.
//  6. Работа кончилась за границей — статус ещё три месяца; стыки 484, 402, 495, 333, 513, ПМЖ; продолжение 274.
//  7. Жизнь дипломата 30→45 без ошибок и NaN.
//  8. По проверке: «×» у пункта прячет его; чужой id — не «offered»; питомец едет с вами; экран прогноза — в валюте
//     нынешней страны (сумма там — пометкой); перед пенсией за границу не отправляют, продлить нельзя; новая работа
//     дипломатом после перерыва — первое назначение не сразу; «Работать из другой страны» 336 работу посольства не везёт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO539 = INDEX0.replace(/<script src="diplo539(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO539 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 539, gender = 'f', on = true, index = INDEX, money = false, lvl = 'much' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__diplo539On = 1; } }, on);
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
  window.__dip = (age = 30, o = {}) => {
    __adult(age, o); s.pets = [];
    const j = s.job; j.professionId = 'diplomat'; j.title = 'Второй секретарь'; j.employer = 'Министерство иностранных дел'; j.format = 'office';
    j.workplace = { country: s.country, city: residenceCity(), area: 'center' }; j.salary = Math.round(c().wage * 1.7);
    s.citizenships = [s.country]; s.citizenship = s.country;
    __month(); const z = s.diplo539; if (z) z.next = s.clock.ticks + 1; return z;
  };
  window.__toOffer = (n = 6) => { for (let i = 0; i < n && !(s.diplo539?.offer?.st === 'open'); i++) __month(); return s.diplo539?.offer || null; };
  window.__titles = (n = 60) => s.log.slice(0, n).map(e => e.title);
  window.__dipP = () => path16().permits.filter(p => p.diplo539);
}
const fcShow = r => r && r.F ? r.F.map((f, i) => f.label + ' ' + Math.round(f.cash) + '/' + Math.round(r.fact[i]) + ' ' + f.notes.join(';')) : r;

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без diplo539*.js' : 'код: diplo539*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('diplo539-data.js'), j = order.indexOf('diplo539.js'), g = order.indexOf('goals534.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. diplo539-data.js и diplo539.js — после goals534.js, перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['diplo539.js', 'diplo539-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(raw), '0. offline-assets.json: оба файла, по порядку, одна строка');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 410), '0. имя кэша поднято (317.410 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'diplo539-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'diplo539-data\.js'/.test(D('tools/text_audit.py')), '0. diplo539-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : D('diplo539.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('diplo539-data.js')), '0. случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет');
      check(BASE || /delete F\.diplo539/.test(src), '0. продолжение 274 снимает s.diplo539');
      check(BASE || /diplo539: (539|5[4-9][0-9])/.test(D('tools/order_check.js')), '0. order_check: LATE.diplo539');
      check(BASE || /name:'(539|5[4-9][0-9])'/.test(D('launch414-data.js')) && /\['539',/.test(D('ui453-data.js')), '0. build414 и «Что нового» — 539');
      check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-539.txt')) && /Ротация дипломатов с 539/.test(D('docs/CLAUDE-full.md')), '0. CHANGES-539.txt и раздел CLAUDE.md');
    }
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 5391 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => { __dip(30); for (let i = 0; i < 40; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO539, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__diplo539On — s побайтово как без файлов 539', typeof a.r === 'string' && typeof b.r === 'string' ? 'разные' : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    if (want(2)) {
      const b = await page(browser, { seed: 5392, lvl: 'off' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        const z = __dip(30); const home = s.country, sal0 = s.job.salary, out = { home };
        const o = __toOffer(4); if (!o) return { no: 'offer', z: s.diplo539 };
        out.o = { kind: o.kind, cc: o.cc, dt: o.at - o.t, du: o.until - o.t };
        out.rec = __titles(20).some(t => /^Новое назначение · /.test(t));
        out.item = decisionItems24().some(it => it.ref?.kind === 'diplo539');
        { const e = s.log.find(x => /^Новое назначение · /.test(x.title)); const it = decisionItems24().find(i => i.ref?.kind === 'diplo539'); const m1 = /до конца [а-яё]+ \d+/.exec(e?.text || ''), m2 = /до конца [а-яё]+ \d+/.exec(it?.note || ''); out.dl = [m1 && m1[0], m2 && m2[0]]; }
        openDecision24('diplo539', o.id); out.labels = __labels(); out.modal = __modal();
        out.click = __click(/^Согласиться/); __close();
        out.st = s.diplo539.offer?.st; out.yes = __titles(10).some(t => /^Назначение принято · /.test(t));
        while (s.clock.ticks < o.at - 1) __month();
        const F = forecast27514(3); const L = s.log.length; __month();
        out.fc = { F: Math.round(F[0].cash), fact: Math.round(s.cash), notes: F.map(f => f.notes.join(';')) };
        out.logs = s.log.slice(0, s.log.length - L).map(e => e.title + ': ' + e.text).filter(t => /Переезд/.test(t));
        const fx = fxRate86(home, o.cc);
        out.country = s.country; out.job = s.job?.professionId; out.wp = s.job?.workplace?.country; out.emp = emp336(s.job);
        out.salK = s.job ? s.job.salary / (sal0 * fx * cfg539.mul) : null;
        out.reloc = path16().experience.employment.filter(e => e.reason === 'relocation').length;
        out.perm = __dipP().map(p => ({ cc: p.country, ok: validPermit31(p, p.country) }));
        out.rightsDip = rights31(o.cc, { profession: 'diplomat', country: o.cc }).hours;
        out.rightsOther = rights31(o.cc, { profession: 'waiter', country: o.cc }).hours;
        out.post = s.diplo539.post; out.offer = s.diplo539.offer;
        out.settle = (settlementQuote124(o.cc)?.reasons || []).join('|');
        out.why495 = typeof why495 === 'function' ? why495() : '';
        out.b402 = typeof build402 === 'function' ? build402() : 'x';
        for (let i = 0; i < 3; i++) __month();
        out.paid = s.job?.salary > 0; out.bad = __bad();
        return out;
      });
      check(!BASE && r.o && r.o.kind === 'out' && r.o.cc !== r.home && r.o.dt === 4 && r.o.du === 3 && r.rec && r.item, '2. назначение за границу: запись, пункт, переезд через 4 мес., ответ — 3 мес.', r);
      check(!BASE && r.labels && r.labels.some(l => /^Согласиться/.test(l)) && r.labels.some(l => /^Попросить остаться дома/.test(l)) && r.labels.some(l => /^Отказаться/.test(l)) && /оставят — \d+%/.test(r.modal), '2. окно: согласиться / попросить остаться · оставят — N% / отказаться', [r.labels, r.modal]);
      check(!BASE && r.dl && r.dl[0] && r.dl[0] === r.dl[1], '2. срок ответа в записи — тот же месяц, что в пункте «Ожидают ответа»', r.dl);
      check(!BASE && r.click && r.st === 'go' && r.yes, '2. согласие — запись «Назначение принято»', r);
      check(!BASE && r.country === r.o?.cc && r.job === 'diplomat' && r.wp === r.o?.cc && r.emp === r.home && Math.abs(r.salK - 1) < .01 && r.reloc === 0, '2. переезд: работа та же, зарплата = курс × надбавка, место — страна посольства, работодатель — министерство', r);
      check(!BASE && r.logs?.some(t => /министерство/.test(t)), '2. запись о переезде — своими словами', r.logs);
      check(!BASE && r.perm?.length === 1 && r.perm[0].ok && r.rightsDip > 0 && r.rightsOther === 0, '2. разрешение diplo539: работать можно только на министерство', r);
      check(!BASE && Math.abs(r.fc.F - r.fc.fact) <= Math.max(2, Math.abs(r.fc.fact) * .002) && /назначение: переезд/.test(r.fc.notes[0]) && /по нынешнему месту/.test(r.fc.notes[1] || ''), '2. прогноз = факт через месяц переезда (в деньгах новой страны), пометки', r.fc);
      check(!BASE && r.post && r.post.until - r.post.t0 >= 36 && !r.offer, '2. командировка на 3–4 года', r.post);
      check(!BASE && /Дипломатический статус к постоянному проживанию не ведёт/.test(r.settle) && /дипломатической службе/.test(r.why495) && r.b402 === null, '2. ПМЖ, 495 и 402 видят дипломатическую службу', r);
      check(!r.bad?.length && r.paid, '2. NaN нет, зарплата идёт', r.bad);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    if (want(3)) {
      for (const mode of ['silent', 'char382']) {
        const b = await page(browser, { seed: 5393 + (mode === 'silent' ? 0 : 7), lvl: mode === 'silent' ? 'off' : 'some' });
        if (mode === 'char382') await b.ctx.addInitScript(() => { window.__char382On = 1; });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, (mode) => {
          window.createIncident56 = () => null; if (mode === 'char382') window.__char382On = 1;
          __dip(30); const home = s.country; const o = __toOffer(4); if (!o) return { no: 'offer' };
          const at = o.at, out = {};
          while (s.clock.ticks < at) __month();
          out.st = s.diplo539.offer?.st; out.country = s.country; out.home = home; out.cc = o.cc;
          out.h = s.diplo539.hist; out.self = __titles(40).filter(t => /Вы решили сами|Назначение|Остаться не вышло|Отказ от/.test(t));
          return out;
        }, mode);
        if (mode === 'silent') check(!BASE && r.country === r.cc, '3. без ответа назначение идёт само', r);
        else check(!BASE && r.self?.some(t => /^Вы решили сами · Новое назначение/.test(t)) && r.h?.length && (r.country === r.cc || r.h.some(x => ['stay', 'no'].includes(x.why))), '3. решение 382 — тем же окном (запись «Вы решили сами») (переехали, остались или отказались)', r);
        check(!b.errors.length, '3. ' + mode + ': ошибок нет', b.errors);
        await b.ctx.close();
      }
    }
    if (want(4)) {
      const b = await page(browser, { seed: 5394, lvl: 'off' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __dip(30); const home = s.country, sal0 = s.job.salary, city0 = residenceCity();
        const o = __toOffer(4); if (!o) return { no: 'offer' };
        while (s.clock.ticks < o.at) __month();
        const out = { abroad: s.country, home };
        const z = s.diplo539; z.next = s.clock.ticks + 1;
        const b1 = __toOffer(4); out.b = b1 ? { kind: b1.kind, cc: b1.cc } : null;
        if (!b1) return out;
        openDecision24('diplo539', b1.id); out.labels = __labels(); __close();
        // продлить — подбираем исход: если «да» — командировка дольше
        const p = chance436('539|ext|' + b1.id, stayP539(b1));
        const u0 = z.post.until; answer539(b1.id, p.ok ? 'stayOk' : 'stayNo');
        out.ext = p.ok ? z.post.until - u0 : 'no'; out.st = z.offer?.st;
        if (z.offer) { const at = z.offer.at; while (s.clock.ticks < at) __month(); }
        else { z.next = s.clock.ticks + 1; const b2 = __toOffer(4); if (b2) { answer539(b2.id, 'yes'); while (s.clock.ticks < b2.at) __month(); } }
        out.country = s.country; out.city = residenceCity(); out.city0 = city0; out.wp = s.job?.workplace; out.dip = !!s.job?.dip539;
        out.salK = s.job ? s.job.salary / sal0 : null; out.perm = __dipP().map(p => validPermit31(p, p.country));
        out.post = s.diplo539.post; out.next = s.diplo539.next - s.clock.ticks; out.bad = __bad();
        return out;
      });
      check(!BASE && r.b && r.b.kind === 'back' && r.b.cc === r.home && r.labels?.some(l => /^Вернуться домой/.test(l)) && r.labels?.some(l => /^Попросить продлить командировку/.test(l)), '4. к концу командировки — «Конец командировки»: вернуться, продлить, остаться и уйти', r);
      check(!BASE && (r.ext === 'no' || r.ext === 24), '4. «Попросить продлить» — да: ещё два года', r.ext);
      check(!BASE && r.country === r.home && r.wp?.country === r.home && !r.dip && Math.abs(r.salK - 1) < .02 && r.perm?.every(x => !x) && !r.post && r.next >= 24, '4. возвращение: работа та же, зарплата обратно, статус закончился, следующее назначение через 2–4 года', r);
      check(!r.bad?.length && !b.errors.length, '4. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    if (want(5)) {
      const b = await page(browser, { seed: 5395, lvl: 'off' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        const out = {};
        __dip(32); let o = __toOffer(4);
        // остаться — число на кнопке = исход
        const p = chance436('539|stay|' + o.id, stayP539(o));
        openDecision24('diplo539', o.id); out.hint = __modal(); out.click = __click(/^Попросить остаться дома/); __close();
        out.stayRes = s.diplo539.offer ? (s.diplo539.offer.ask ? 'asked-no' : '?') : 'ok'; out.p = p.ok;
        if (s.diplo539.offer) { out.again = __btn(/^Попросить остаться дома/); openDecision24('diplo539', o.id); out.again = __btn(/^Попросить остаться дома/); __close(); answer539(o.id, 'no'); out.no = s.diplo539.offer; out.noRec = __titles(10).some(t => /^Отказ от назначения/.test(t)); }
        // семья
        const home = s.country; const P = __partner({ trust: 95, strain: 2, married: true }); P.cohabit = true; try { moveHome('rent', residenceCity(), 'center'); } catch (e) {}
        __close(); P.cohabit = true; P.city18 = residenceCity();
        const kid = person('Ребенок', 8, 'f', s.country); kid.role = 'Ребенок'; kid.bio27 = { parents: ['player', P.id] }; kid.city18 = residenceCity(); kid.country = s.country; s.people.push(kid); try { enrichPerson(kid); } catch (e) {} kid.age = 8;
        s.diplo539.offer = null; s.diplo539.next = s.clock.ticks + 1; o = __toOffer(4);
        if (!o) return { ...out, no: 'offer2' };
        openDecision24('diplo539', o.id); out.fam = __modal(); __close();
        answer539(o.id, 'yes'); while (s.clock.ticks < o.at) __month();
        out.moved = s.country === o.cc; out.pc = P.country; out.kc = kid.country; out.cc = o.cc; out.cohabit = P.cohabit; out.bad = __bad();
        return out;
      });
      check(!BASE && r.click && (r.p ? r.stayRes === 'ok' : r.stayRes === 'asked-no'), '5. «Попросить остаться дома»: число на кнопке = исход', r);
      check(!BASE && (r.p || (r.again?.disabled && r.no === null && r.noRec)), '5. второй раз просить нельзя; «Отказаться» — запись, назначения нет', r);
      check(!BASE && /поедет с вами/.test(r.fam || '') && /с вами поедет ребёнок: \S+|дети поедут с вами: \S+/.test(r.fam || ''), '5. в окне — семья: партнёр и дети (по именам)', r.fam);
      check(!BASE && r.moved && r.pc === r.cc && r.kc === r.cc, '5. партнёр (согласен) и ребёнок переехали с вами', r);
      check(!r.bad?.length && !b.errors.length, '5. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    if (want(6)) {
      const b = await page(browser, { seed: 5396, lvl: 'off' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        const out = {};
        __dip(30); let o = __toOffer(4); answer539(o.id, 'yes'); while (s.clock.ticks < o.at) __month();
        out.abroad = s.country !== s.diplo539.post?.from?.cc;
        // работа кончилась — статус ещё три месяца
        const t0 = s.clock.ticks; path16().experience.employment.push({ title: s.job.title, end: t0, reason: 'quit' }); s.job = null; __month();
        out.perm = __dipP().map(p => p.expires - t0); out.lost = __titles(10).some(t => /^Дипломатический статус закончился/.test(t)); out.post = s.diplo539.post;
        return out;
      });
      check(!BASE && r.abroad && r.lost && !r.post && r.perm?.every(x => x === 4), '6. работа кончилась за границей — статус ещё три месяца, запись', r);
      const r2 = await ev(b.pg, () => {
        const out = {};
        __dip(31); const z = s.diplo539; z.post = null; z.offer = null; z.next = s.clock.ticks + 1;
        s.move484 = { v: 484, plan: { id: 'x', k: 'work', at: s.clock.ticks + 5 }, no: {}, hist: [] }; __month(); out.p484 = !!s.diplo539.offer; s.move484 = null;
        z.next = s.clock.ticks + 1; const B = window.banNow341; window.banNow341 = () => true; __month(); out.ban = !!s.diplo539.offer; window.banNow341 = B;
        z.next = s.clock.ticks + 1; __month(); out.free = !!s.diplo539.offer;
        out.plan484 = typeof plan484 === 'function' ? plan484(st484()) : 'x';
        // продолжение 274
        const F = { diplo539: { v: 539 } }; try { transformLife274(F, s); } catch (e) {} out.f274 = 'diplo539' in F;
        return out;
      });
      check(!BASE && !r2.p484 && !r2.ban && r2.free && r2.plan484 === false, '6. стыки: план 484 и запрет выезда 341 — назначения нет; висит назначение — 484 не задумывает', r2);
      check(!BASE && r2.f274 === false, '6. продолжение 274 снимает s.diplo539', r2);
      check(!b.errors.length, '6. ошибок нет', b.errors);
      await b.ctx.close();
    }
    if (want(7)) {
      const b = await page(browser, { seed: 5397, lvl: 'off' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        __dip(30); const seen = new Set(); let moves = 0, c0 = s.country;
        for (let i = 0; i < 180 && !s.dead; i++) { __month(); if (s.country !== c0) { moves++; c0 = s.country; } if (s.diplo539?.offer) seen.add(s.diplo539.offer.kind); }
        return { moves, seen: [...seen], hist: s.diplo539?.hist, bad: __bad(), job: s.job?.professionId };
      });
      check(!BASE && r.moves >= 2 && r.seen.includes('out') && r.seen.includes('back'), '7. 15 лет: туда и обратно', r);
      check(!r.bad?.length && !b.errors.length, '7. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
    if (want(8)) {
      const b = await page(browser, { seed: 5398, lvl: 'off' });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        window.createIncident56 = () => null;
        const out = {};
        __dip(30);
        const P = { id: 'pet539', kind: 'dog', name: 'Рекс', sex38: 'm', age: 3, alive: true, bond: 60, notes: [], source38: 'shelter', life: 150 };
        s.pets.push(P); try { ensurePets38(); petHousehold183(P); } catch (e) {}
        // ребёнок с питомцем, за которым смотрит он сам: питомец «ваш» (270), но не в перевозке 183
        const kid = person('Ребенок', 9, 'm', s.country); kid.role = 'Ребенок'; kid.bio27 = { parents: ['player'] }; kid.city18 = residenceCity(); kid.country = s.country; s.people.push(kid); try { enrichPerson(kid); } catch (e) {} kid.age = 9;
        const K = { id: 'pet539k', kind: 'cat', name: 'Мурка', sex38: 'f', age: 2, alive: true, bond: 60, notes: [], source38: 'shelter', life: 150,
          household183: { owner: kid.id, keeper: kid.id, payer: 'player', country: s.country, city: residenceCity() } };
        s.pets.push(K); try { ensurePets38(); } catch (e) {}
        out.kidPetMine = familyPetMine270(K);
        let o = __toOffer(4); if (!o) return { no: 'offer' };
        // «×»
        const it = decisionItems24().find(i => i.ref?.kind === 'diplo539');
        try { quickDismiss59(it.ref.kind, it.ref.id); } catch (e) { out.qd = String(e); }
        out.snoozed = !decisionItems24().some(i => i.ref?.kind === 'diplo539');
        out.stale = decisionRecord24({ kind: 'diplo539', id: 'nope' });
        out.rec = !!decisionRecord24({ kind: 'diplo539', id: o.id });
        answer539(o.id, 'yes');
        while (s.clock.ticks < o.at - 1) __month();
        const F = forecast27514(3), F2 = forecast27514(3);
        out.same = Math.round(F[0].cash) === Math.round(F2[0].cash);
        const html = budgetHTML27514(plan27514(), F).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
        const cur0 = c().currency, cur1 = countries[o.cc].currency, k = F[0].cash / F[0].fx539;
        out.screen = { has: html.includes((Math.round(k).toLocaleString('ru-RU') + ' ' + cur0).replace(/\s+/g, ' ')), there: /там это около [\d\s\u00a0]+/.test(html) && html.includes(cur1), html: html.slice(-400) };
        const L = s.log.length; __month();
        out.moved = s.country === o.cc; out.pet = petHousehold183(P).country === o.cc; out.kid = kid.country === o.cc;
        // «Работать из другой страны» 336 работу посольства не везёт
        s.job.format = 'remote'; out.ab = typeof abFor336 === 'function' ? abFor336(s.job, s.diplo539.post.from.cc) : 'x'; s.job.format = 'office';
        // продлить перед пенсией нельзя
        const z = s.diplo539; z.next = s.clock.ticks + 1; const age0 = s.age;
        s.age = 65; z.post.until = s.clock.ticks + 4;
        const b1 = __toOffer(3);
        if (b1) { openDecision24('diplo539', b1.id); out.ext = __btn(/^Попросить продлить командировку/); __close(); out.extAns = answer539(b1.id, 'stayOk'); }
        s.age = age0;
        // за границу перед пенсией не отправляют
        const bm0 = s.birthMonth; z.offer = null; z.post = null; s.age = 62;
        s.birthMonth = (s.clock.month + 1) % 12; out.old = blocked539(z, 'out', s.clock.ticks);
        s.birthMonth = s.clock.month; out.young = blocked539(z, 'out', s.clock.ticks); s.age = age0; s.birthMonth = bm0;
        // новая работа дипломатом — первое назначение не сразу
        z.offer = null; z.post = null; z.next = s.clock.ticks - 50; delete s.job.d539; __month(); out.rehire = { offer: !!z.offer, next: z.next - s.clock.ticks };
        out.bad = __bad();
        return out;
      });
      check(!BASE && r.snoozed && r.stale === null && r.rec, '8. «×» прячет пункт; чужой id — не ждёт ответа', r);
      check(!BASE && r.kidPetMine && r.moved && r.pet && r.kid, '8. питомец переехал с вами (и когда у ребёнка свой питомец)', r);
      check(!BASE && r.same && r.screen?.has && r.screen?.there, '8. экран прогноза: суммы в валюте нынешней страны, «там это около …» в месяц переезда', r.screen);
      check(!BASE && r.ab === null, '8. «Работать из другой страны» 336 работу посольства с собой не везёт', r.ab);
      check(!BASE && r.ext?.disabled && r.extAns === false && r.old === 'age' && r.young === '' && r.rehire && !r.rehire.offer && r.rehire.next >= 11, '8. перед пенсией: продлить нельзя, за границу не отправляют; новая работа — назначение не сразу', r);
      check(!r.bad?.length && !b.errors.length, '8. NaN и ошибок нет', [r.bad, b.errors]);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
