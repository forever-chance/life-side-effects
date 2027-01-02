// Проверки сборки 601 «Карточка родителя: их семейное положение» (parents601-data.js, parents601.js).
//   node tools/verify601_parents.js            — с индексом цен 294
//   INF=off node tools/verify601_parents.js    — без индекса
//   BASE=1 — index.html без файлов 601: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш 317.479+, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Родители вместе с начала жизни: «С отцом» / «С матерью» — «В браке», «живут вместе»; в разных городах — «живут
//     в разных городах».
//  2. Развод 132 (ребёнок): «В разводе с <год> года» — год тот же, что в записи «Родители развелись»; «живут отдельно».
//     Новый брак матери (marrySoc270): «новый муж — Имя», в «Сейчас» пара не повторяется.
//  3. Вдовство: отец умер — у матери «Вдова», «Имя умер в <год> году» (год смерти died54).
//  4. Один родитель с рождения (131): «Живут отдельно», «с вашего рождения»; второй неизвестен — «Второй родитель:
//     Неизвестен».
//  5. Союз без брака: решили жить отдельно (changed55) — «Живут отдельно с <год> года»; партнёр умер — «Имя умер…»,
//     «были вместе без брака».
//  6. Отрисовка: карточка не меняет s и не тратит Math.random; на ширине 390 px строка видна, окно без прокрутки вбок.
//  7. Без window.__par601On — s побайтово как без файлов 601 (12 мес. и открытые карточки родителей), строки нет.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="parents601(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 534, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__par601On = 1; }, [on, flags]);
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
    window.__fcFact = (n = 4) => { const F = forecast27514(n), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact }; };
    window.btns = () => [...document.querySelectorAll('#modal button')];
    window.__kid = (age, g = 'm') => { const p = person('Ребенок', age, g); p.id = 'kid544-' + age + g; p.bio27 = { parents: ['player'], educationWish: .4, skill: 30, education: [], ambition: .5, childrenWish: .5, health: 80 }; p.inner = { trust: 60, affection: 60, strain: 0 }; p.city18 = residenceCity(); p.privateCash = 0; p.school = { type: 'public', grades: 65, badTerms: 0, country: s.country, independence: 0 }; s.people.push(p); return p; };
    window.__pet = () => { const p = { id: 'pet544', name: 'Рекс', kind: 'dog', alive: true, age: 3, sex38: 'm', source38: 'shelter', months: 36, withYou: 0, trait: pick(petKinds.dog.traits), bond: 60, life: 150, lastCare: -1, notes: [], art38: typeof petArtFor38 === 'function' ? petArtFor38('dog', null, 'pet544') : null, care39: { strain: 0, condition: 100 } }; s.pets = s.pets || []; s.pets.push(p); try { petHousehold183(p); } catch (e) {} return p; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}



const rowOf = (pg, role) => ev(pg, role => {
  const p = s.people.find(x => x.role === role && x.alive);
  if (!p) return { none: 1 };
  personDetail(p.id);
  const text = $('#modal').innerText;
  closeModal();
  const r = typeof parentsRow601 === 'function' ? parentsRow601(p) : null;
  return { r, text, name: p.name };
}, role);
const has = (x, label, value, note) => !!(x && x.r && x.r.label === label && (value instanceof RegExp ? value.test(x.r.value) : x.r.value === value) && (note == null || (note instanceof RegExp ? note.test(x.r.note) : x.r.note === note)) && x.text.includes(label) && x.text.includes(x.r.value));

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), p93 = order.indexOf('portraits593.js'), d = order.indexOf('parents601-data.js'), j = order.indexOf('parents601.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > p93 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. parents601-data.js и parents601.js — после portraits593, перед fixes27590*.js', order.slice(d - 2, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['parents601.js', 'parents601-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 479), '0. кэш life-offline-317.479 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 601 && +b414[3] === cache, '0. build414 — сборка 601 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['601','Семейное положение родителей',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 601');
    check(BASE || /LIVE_DATA = \{[^}]*'parents601-data\.js'/.test(D('tools/text_audit.py')), '0. parents601-data.js — в LIVE_DATA text_audit');
    check(BASE || /parents601:\s*601/.test(D('tools/order_check.js')), '0. order_check: LATE.parents601');
    check(BASE || ver.fileV(INDEX0, 'parents601.js', 601) && ver.fileV(INDEX0, 'parents601-data.js', 601), '0. ?v у файлов 601');
    const src = BASE ? '' : ['parents601.js', 'parents601-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-601.txt')), '0. CHANGES-601.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 601' : 'код: файлы 601') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Вместе ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 6011, startAge: 0 });
      await ev(pg, () => { for (let i = 0; i < 3; i++) __month(); });
      const m = await rowOf(pg, 'Мать'), f = await rowOf(pg, 'Отец');
      check(has(m, 'С отцом', 'В браке', 'живут вместе'), '1. мать: «С отцом — В браке · живут вместе»', m);
      check(has(f, 'С матерью', 'В браке', 'живут вместе'), '1. отец: «С матерью — В браке · живут вместе»', f);
      await ev(pg, () => { const f = s.people.find(x => x.role === 'Отец'); f.city18 = cities[f.country].find(c => c !== f.city18); });
      const m2 = await rowOf(pg, 'Мать');
      check(has(m2, 'С отцом', 'В браке', 'живут в разных городах'), '1. отец в другом городе — «живут в разных городах»', m2);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 2. Развод и новый брак ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 6011, startAge: 0 });
      const r0 = await ev(pg, () => {
        for (let i = 0; i < 30; i++) __month();
        const u = s.family27.unions.find(u => u.status === 'together' && originalParents132(u));
        const ok = separateParents132(u);
        const e = s.log.find(e => e.title === 'Родители развелись');
        return { ok, year: u.ended132?.year, logYear: e?.year ?? null, logged: !!e, y: s.year };
      });
      check(r0.ok && r0.logged, '2. развод 132 записан', r0);
      const m = await rowOf(pg, 'Мать'), f = await rowOf(pg, 'Отец');
      const rx = new RegExp('^В разводе с ' + r0.year + ' года$');
      check(has(m, 'С отцом', rx, 'живут отдельно') && r0.year === r0.y, '2. мать: «В разводе с <год> года · живут отдельно», год — год записи', { m: m.r, r0 });
      check(has(f, 'С матерью', rx, 'живут отдельно'), '2. отец: то же', f.r);
      const r1 = await ev(pg, () => {
        const mom = s.people.find(x => x.role === 'Мать');
        const x = person('Партнёр близкого', mom.age + 1, 'm', mom.country);
        x.background55 = true; x.city18 = mom.city18; s.people.push(x); enrichPerson(x);
        adultState55(mom).partner = x.id; adultState55(x).partner = mom.id;
        marrySoc270(mom, x);
        return { name: x.name };
      });
      const m3 = await rowOf(pg, 'Мать');
      check(has(m3, 'С отцом', rx, 'живут отдельно · новый муж — ' + r1.name), '2. новый брак матери: «новый муж — Имя»', m3.r);
      check(m3.text && !/в браке: /i.test(m3.text) && m3.text.split(r1.name).length === 2, '2. в «Сейчас» пара не повторяется', m3.text);
      check(!errors.length, '2. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 3. Вдовство ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 6013, startAge: 18 });
      const r0 = await ev(pg, () => {
        __adult(40);
        const f = s.people.find(x => x.role === 'Отец');
        f.alive = false; f.died54 = { tick: s.clock.ticks, year: s.year, age: f.age };
        __month();
        const u = s.family27.unions.find(u => originalParents132(u));
        return { st: u?.status, year: f.died54.year, name: f.name };
      });
      const m = await rowOf(pg, 'Мать');
      check(r0.st === 'widowed' && has(m, 'С отцом', 'Вдова', r0.name + ' умер в ' + r0.year + ' году'), '3. мать: «Вдова · Имя умер в <год> году»', { m: m.r, r0 });
      check(!errors.length, '3. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 4. Один родитель с рождения ----------
    if (want(4)) {
      for (const unknown of [false, true]) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 6014 + (unknown ? 1 : 0), startAge: 0 });
        const r0 = await ev(pg, unknown => { if (!s.family17.childhood131) singleParentStart131(unknown); const c = s.family17.childhood131; return { c: living(c.caregiverId)?.role, o: c.otherParentId && living(c.otherParentId)?.role }; }, unknown);
        const c = await rowOf(pg, r0.c);
        if (!unknown) {
          const o = await rowOf(pg, r0.o);
          const lab = r => r === 'Мать' ? 'С матерью' : 'С отцом';
          check(has(c, lab(r0.o), 'Живут отдельно', 'с вашего рождения') && has(o, lab(r0.c), 'Живут отдельно', 'с вашего рождения'), '4. один родитель с рождения: «Живут отдельно · с вашего рождения» у обоих', { c: c.r, o: o.r });
        } else check(has(c, 'Второй родитель', 'Неизвестен', ''), '4. второй родитель неизвестен: «Второй родитель — Неизвестен»', c.r);
        check(!errors.length, '4. без ошибок', errors);
        await ctx.close();
      }
    }
    // ---------- 5. Союз без брака ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 6016, startAge: 18 });
      const r0 = await ev(pg, () => {
        __adult(35);
        const u = s.family27.unions.find(u => originalParents132(u));
        u.legacy = false; u.status = 'separated'; u.changed55 = s.clock.ticks - 30;
        return { y: travelDate86(s.clock.ticks - 30).year };
      });
      const m = await rowOf(pg, 'Мать');
      check(has(m, 'С отцом', 'Живут отдельно с ' + r0.y + ' года', ''), '5. решили жить отдельно без брака: «Живут отдельно с <год> года»', m.r);
      const r1 = await ev(pg, () => {
        const ids = s.people.filter(x => ['Мать', 'Отец'].includes(x.role)).map(x => x.id), u = s.family27.unions.find(u => ids.includes(u.a) && ids.includes(u.b));
        u.status = 'widowed';
        const f = s.people.find(x => x.role === 'Отец'); f.alive = false; f.died54 = { tick: s.clock.ticks, year: s.year, age: f.age };
        return { name: f.name, year: s.year };
      });
      const m2 = await rowOf(pg, 'Мать');
      check(has(m2, 'С отцом', r1.name + ' умер в ' + r1.year + ' году', 'были вместе без брака'), '5. партнёр без брака умер: «Имя умер в <год> году · были вместе без брака»', m2.r);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 6. Отрисовка ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 6017, startAge: 0 });
      await pg.setViewportSize({ width: 390, height: 800 });
      const r = await ev(pg, () => {
        for (let i = 0; i < 2; i++) __month();
        const a = SNAP(), R = Math.random; let n = 0; Math.random = function () { n++; return R.apply(this, arguments); };
        const ids = s.people.filter(x => ['Мать', 'Отец'].includes(x.role)).map(x => x.id);
        for (const id of ids) { personDetail(id); closeModal(); }
        const n1 = n; n = 0;
        window.__par601On = 0; for (const id of ids) { personDetail(id); closeModal(); } window.__par601On = 1;
        const n0 = n; Math.random = R;
        personDetail(ids[0]);
        const d = $('#modal'), el = [...d.querySelectorAll('*')].find(e => e.children.length === 0 && /^С (отцом|матерью)$/.test(e.textContent.trim()));
        const box = el && el.getBoundingClientRect();
        const out = { same: a === SNAP(), n1, n0, el: !!el, vis: !!box && box.width > 0 && box.right <= window.innerWidth, wide: d.scrollWidth <= d.clientWidth + 1, doc: document.documentElement.scrollWidth <= window.innerWidth + 1 };
        closeModal();
        return out;
      });
      check(r.same, '6. открытие карточек родителей не меняет s', r);
      check(r.n1 === r.n0, '6. Math.random: столько же вызовов, сколько без строки 601', r);
      check(r.el && r.vis && r.wide && r.doc, '6. 390 px: строка видна, прокрутки вбок нет', r);
      check(!errors.length, '6. без ошибок', errors);
      await ctx.close();
    }
    // ---------- 7. Без флага ----------
    if (want(7)) {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 6018, startAge: 0, on: false, index });
        const r = await ev(pg, () => {
          const cards = [];
          for (let i = 0; i < 12; i++) { __month(); if (i % 4 === 0) for (const p of s.people.filter(x => ['Мать', 'Отец'].includes(x.role) && x.alive)) { personDetail(p.id); cards.push($('#modal').innerText.includes('С отцом') || $('#modal').innerText.includes('С матерью')); closeModal(); } }
          return { snap: SNAP(), cards };
        });
        await ctx.close();
        return { ...r, errors };
      };
      const A = await run(INDEX), Bx = await run(INDEXB);
      check(A.snap === Bx.snap, '7. без window.__par601On — s побайтово как без файлов 601', A.snap.length + ' / ' + Bx.snap.length);
      check(!A.cards.some(Boolean), '7. без флага строки 601 на карточке нет', A.cards);
      check(!A.errors.length && !Bx.errors.length, '7. без ошибок', [A.errors, Bx.errors]);
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
