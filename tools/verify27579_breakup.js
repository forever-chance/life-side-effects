// Проверки сборки 275.79 «Расставание: один выход» (fixes27579-data.js, fixes27579.js).
//   node tools/verify27579_breakup.js            — с индексом цен 294
//   INF=off node tools/verify27579_breakup.js    — без индекса
//   BASE=1 — index.html без fixes27579*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен.
//  0. Подключение: последними перед forks306.js; офлайн-список, кэш, text_audit; без Math.random и lookbehind.
//  1. «Расстаться» с супругом, который живёт у вас: окно говорит, что будет, и ничего не пишет; после — брак расторгнут,
//     жилец съехал, договорённость о быте снята, одна запись «Расставание · Имя» с итогом; в браке никто.
//  2. «… уходит» (annualLife) у партнёра, у которого вы живёте: съезжаете на съёмное, запись с итогом.
//  3. Ревность посреди месяца: окна нет, партнёр уходит сам — запись «Расставание · Имя».
//  4. «Остаться друзьями»: в окне — согласие по h2752 (шанс на кнопке = исход); потом — в «Личной жизни» один раз.
//  5. Декрет бывшего не закрывает уход за ребёнком дома; общие дети — в карточке бывшего.
//  6. Старое сохранение: полуразорванная пара чинится при открытии без новых полей у людей, развод — первым месяцем.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27579(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 27579, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27579*.js' : 'код: fixes27579*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27579-data.js'), j = order.indexOf('fixes27579.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27578.js') && d > order.indexOf('fixes27575.js') && j === d + 1 && k > j && require('./order_check').tail(order, j, k) /* 275.85: общая проверка порядка — за ними skills318*.js и fixes27585*.js */ /* 275.80: следующие точечные — между ними */, '0. fixes27579-data.js и fixes27579.js — последними перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27579.js') && off.includes('fixes27579-data.js') && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      check(BASE || /life-offline-(317\.(4[1-9]|[5-9]\d|1\d\d|[2-9]\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.41 или новее)');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27579-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27579-data\.js'/.test(ta), '0. fixes27579-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27579.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      check(BASE || /fixes27579/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8')) && /275\.79/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27579_breakup/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
    }

    const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f' });
    const r = await ev(pg, () => {
      const out = {};
      __adult({ age: 34 });
      const mk = (bond, g = 'm') => { const P = __person('Партнер', bond, 35, g); P.partnerSince = s.year - 3; P.lastVisit = s.year; P.lastBond = P.bond; return P; };
      const recOf = t => s.log.find(e => e.title === t);
      // 1. Супруг живёт у вас.
      let P = mk(70); P.married = true; P.cohabit = true; s.housing.occupant = P.id;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      s.energy = 9; render(); s.energy = 9;
      const A = SNAP(); breakup(P.id); const B = SNAP();
      out.text1 = __modal(); out.labels1 = __labels(); out.write1 = __diff(A, B);
      out.click1 = __click(/^Расстаться$/);
      if ($('#modal').open) closeModal();
      out.p1 = { role: P.role, married: !!P.married, divorced: !!P.divorced, cohabit: !!P.cohabit, occ: s.housing.occupant, ag: !!s.family54?.agreements?.[P.id], wed: s.people.filter(x => x.married).length, cur: currentPartner()?.id || null };
      out.rec1 = recOf('Расставание · ' + P.name)?.text || null;
      // 2. Вы живёте у партнёра, он уходит сам (annualLife).
      const Q = mk(40); Q.cohabit = true; s.housing.mode = 'host'; s.housing.occupant = Q.id;
      Q.inner.strain = 90; Q.inner.trust = 10; s.lastAnnual = s.year - 1;
      try { annualLife(); } catch (e) { out.err2 = String(e); }
      if ($('#modal').open) closeModal();
      // 275.86: вместо факта «… уходит» — окно «… хочет уйти» (fixes27586.js); «Отпустить» — тот же конец пары.
      { const q86 = (s.pending || []).find(q => q.type === 'stay27586'); if (q86) { s.pending = [q86]; resolvePending(); __click(/^Отпустить$/); if ($('#modal').open) closeModal(); } }
      s.pending = [];
      out.p2 = { role: Q.role, occ: s.housing.occupant, mode: s.housing.mode, cohabit: !!Q.cohabit };
      out.rec2 = recOf(Q.name + ' уходит')?.text || null;
      // 3. Ревность посреди месяца.
      const R = mk(50), X = __person('Знакомый', 50, 33, 'm');
      R.inner.trust = 5; R.inner.strain = 90; R.jealousyTick255 = -100; X.jealousyTick255 = -100; s.familyLife.jealousyTick255 = -1;
      const keep = [window.activeSideRelationships63, window.sideRelationship63, window.endSideRelationship63], MR = Math.random;
      activeSideRelationships63 = () => [{ otherId: X.id }]; sideRelationship63 = id => id === X.id ? { otherId: X.id } : null; endSideRelationship63 = () => {};
      Math.random = () => 0;
      // 275.85: ревность social255 (jealousyMonth255) заменена подозрением (fixes27585.js) — уход «из ревности» посреди
      // месяца проверяем тем же путём 275.79 (breakup внутри jealousyMonth255).
      try { if (typeof reveal85 === 'function') { jeal27579++; try { breakup(R.id); } finally { jeal27579--; } } else jealousyMonth255(); } catch (e) { out.err3 = String(e); }
      Math.random = MR; [activeSideRelationships63, sideRelationship63, endSideRelationship63] = keep;
      out.modal3 = $('#modal').open ? __modal().slice(0, 200) : '';
      if ($('#modal').open) closeModal();
      out.p3 = { role: R.role, cur: currentPartner()?.id || null };
      out.rec3 = recOf('Расставание · ' + R.name)?.text || null;
      // 4. Остаться друзьями — в окне.
      const F = mk(100); F.inner.trust = 100; F.inner.strain = 0; s.energy = 9;
      breakup(F.id); out.labels4 = __labels(); out.hint4 = [...document.querySelectorAll('#modal button')].map(b => b.textContent).find(t => /предложить дружбу/.test(t)) || '';
      const pr = typeof frChance27579 === 'function' ? frChance27579(F, 'player') : null;
      out.click4 = __click(/^Расстаться, но предложить дружбу/);
      if ($('#modal').open) closeModal();
      out.p4 = { fr: F.pair27579?.fr || null, t: F.pair27579?.t, pr, want: F.pair27579 ? (h2752('27579|fr|' + F.id + '|' + F.pair27579.t) < pr ? 'yes' : 'no') : null };
      // … и потом, в «Личной жизни» — для R (ушёл из ревности).
      romanceMenu(); out.labels4b = __labels();
      out.click4b = __click(new RegExp('^Остаться друзьями · ' + R.name));
      if ($('#modal').open) closeModal();
      out.p4b = { fr: R.pair27579?.fr || null, rec: s.log[0]?.title };
      romanceMenu(); out.again4 = __labels().some(l => l.startsWith('Остаться друзьями · ' + R.name)); if ($('#modal').open) closeModal();
      // 5. Декрет бывшего и общие дети.
      const L = mk(70); L.cohabit = true; s.housing.mode = 'rent'; s.housing.occupant = L.id;
      const k = __kid(0, 'f', L);
      family54().leaves.push({ id: 'l27579', person: L.id, child: k.id, status: 'active', ends: s.clock.ticks + 6 });
      out.care5a = careLoad54(); out.lp5a = leaveParents54(k).map(p => p.id).includes(L.id);
      s.energy = 9; breakup(L.id); out.text5 = __modal(); __click(/^Расстаться$/); if ($('#modal').open) closeModal();
      out.care5b = careLoad54(); out.lp5b = leaveParents54(k).map(p => p.id).includes(L.id);
      let card = null; try { card = personBuild2731(L, {}); } catch (e) { out.err5 = String(e); }
      out.rows5 = (card?.rows || []).map(r => r.label + ': ' + r.value);
      out.kid5 = k.name;
      // 7. Вы живёте у супруга, принимаете его инициативу развестись: occupant снимает сам respondInitiative68.
      const H = mk(60); H.married = true; H.cohabit = true; s.housing.mode = 'host'; s.housing.occupant = H.id;
      let perm = 0; const rp = window.reviewFamilyPermit174; window.reviewFamilyPermit174 = function (...x) { if (x[0] === H) perm++; return rp ? rp.apply(this, x) : undefined; };
      const z68 = initiatives68(); z68.offers = z68.offers.filter(q => q.status !== 'offered');
      z68.offers.push({ id: 'i27579', person: H.id, kind: 'divorce', status: 'offered', created: s.clock.ticks, expires: s.clock.ticks + 4 });
      try { out.ok7 = respondInitiative68('i27579', true); } catch (e) { out.err7 = String(e); }
      window.reviewFamilyPermit174 = rp;
      out.p7 = { role: H.role, mode: s.housing.mode, occ: s.housing.occupant, perm, rec: (s.log.find(e => e.title === 'Брак завершён') || {}).text || null };
      s.pending = []; __close();
      // 8. «Договориться о доме · Кличка» у супруга возвращает в «Закончить отношения?», а не в «Развод».
      const W = mk(60); W.married = true; W.cohabit = true; s.housing.mode = 'rent'; s.housing.occupant = W.id;
      s.pets = s.pets || []; s.pets.push({ id: 'pet27579', name: 'Рекс27579', alive: true, kind: 'dog' });
      const ps = window.petSeparationOptions183; window.petSeparationOptions183 = () => [{ label: 'Договориться о доме · Рекс27579', fn: () => {} }];
      breakup(W.id); out.c8a = __click(/^Договориться о доме · Рекс27579/);
      const back = typeof T75 === 'function' ? T75().petSepBack : null;
      out.c8b = back ? __click(new RegExp('^' + back.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')) : false;
      out.m8 = __modal().slice(0, 200); out.p8 = { role: W.role, married: !!W.married };
      window.petSeparationOptions183 = ps; s.pets = s.pets.filter(x => x.id !== 'pet27579'); __close();
      s.energy = 9; breakup(W.id); __click(/^Расстаться$/); __close();
      // 9. Завершённая жизнь не чинится; повторное открытие и законный жилец-бывший не трогаются.
      const D = mk(50); D.role = 'Бывший партнер'; D.married = true;
      s.dead = true; if (s.fix27579) delete s.fix27579.rep; try { repair27579(); } catch (e) {} s.dead = false;
      out.p9a = !!D.married; D.married = false;
      const E2 = mk(50); E2.role = 'Бывший партнер'; s.housing.mode = 'rent'; s.housing.occupant = E2.id;
      try { repair27579(); } catch (e) {}
      out.p9b = s.housing.occupant === E2.id; s.housing.occupant = null;
      // 6. Старое сохранение: полуразорванная пара.
      if (s.fix27579) delete s.fix27579.rep;
      const O = mk(50); O.role = 'Бывший партнер'; O.married = true; O.cohabit = true; s.housing.mode = 'rent'; s.housing.occupant = O.id;
      const keys = Object.keys(O).join(',');
      if (s.forks306?.snap) { s.forks306.snap.wed = [...(s.forks306.snap.wed || []), O.id]; }
      out.snap6 = !!s.forks306?.snap;
      out.step6 = typeof open27569 !== 'undefined' && open27569.some(x => x[0] === 'fixes27579.js');
      try { if (typeof repair27579 === 'function') repair27579(); else lifeOpened27569(); } catch (e) { out.err6 = String(e); }
      out.p6 = { married: !!O.married, cohabit: !!O.cohabit, occ: s.housing.occupant, same: Object.keys(O).join(',') === keys, wed: (s.fix27579?.wed || []).includes(O.id) };
      __month();
      out.p6b = { divorced: !!O.divorced, wed: (s.fix27579?.wed || []).length };
      out.fork6 = (s.forks306?.list || []).filter(f => f.kind === 'divorce' && (f.who || []).includes(O.id)).length;
      out.fx6 = JSON.stringify(s.fix27579); out.rep6 = (() => { const O2 = mk(50); O2.role = 'Бывший партнер'; O2.married = true; if (typeof repair27579 === 'function') repair27579(); else lifeOpened27569(); const m = !!O2.married; O2.married = false; return m; })();
      out.bad = __bad();
      return out;
    });
    if (r.error) { check(false, 'сценарий выполнился', r.error); }
    else {
      check(/Брак будет расторгнут/.test(r.text1) && /съедет, жильё останется за вами/.test(r.text1) && /долю общих расходов/.test(r.text1), '1. окно «Закончить отношения?» говорит, что будет: брак, жилец, доля расходов', r.text1.slice(0, 400));
      check(r.labels1.includes('Расстаться') && r.labels1.includes('Расстаться, но предложить дружбу') && r.labels1.includes('Остаться и поговорить позже'), '1. варианты: «Расстаться», «… остаться друзьями», «Остаться и поговорить позже»', r.labels1);
      check(r.write1.filter(x => !x.startsWith('s.energy')).length === 0, '1. окно ничего не пишет', r.write1);
      check(r.click1 && r.p1.role === 'Бывший партнер' && !r.p1.married && r.p1.divorced && !r.p1.cohabit && r.p1.occ == null && !r.p1.ag && r.p1.wed === 0 && r.p1.cur == null, '1. после «Расстаться»: брак расторгнут, жилец съехал, договорённость снята, в браке никто', r.p1);
      check(r.rec1 && /Брак расторгнут/.test(r.rec1) && /съезжает/.test(r.rec1), '1. запись «Расставание · Имя» с итогом', r.rec1);
      check(r.p2.role === 'Бывший партнер' && r.p2.occ == null && r.p2.mode === 'rent' && !r.p2.cohabit, '2. «… уходит»: жили у партнёра — съезжаете на съёмное', r.p2);
      check(r.rec2 && /Вы съезжаете/.test(r.rec2), '2. к записи «… уходит» дописан итог', r.rec2);
      check(!r.modal3 && r.p3.role === 'Бывший партнер' && r.p3.cur == null && !r.err3, '3. ревность посреди месяца — без окна, партнёр уходит сам', { m: r.modal3, p: r.p3, e: r.err3 });
      check(r.rec3 && /делить вас/.test(r.rec3), '3. запись «Расставание · Имя» о ревности', r.rec3);
      check(r.click4 && r.p4.fr && r.p4.fr === r.p4.want && new RegExp('согласие ' + Math.round(r.p4.pr * 100) + '%').test(r.hint4), '4. «… предложить дружбу»: согласие на кнопке = исход по h2752', { p: r.p4, h: r.hint4 });
      check(r.click4b && r.p4b.fr && /^(Остались друзьями|Пока без дружбы) · /.test(r.p4b.rec || '') && !r.again4, '4. потом — «Остаться друзьями · Имя» в «Личной жизни», один раз', { b: r.p4b, again: r.again4, labels: r.labels4b });
      check(r.lp5a && r.care5a.help > 0 && /в декрете/.test(r.text5) && !r.lp5b && r.care5b.help === 0, '5. декрет бывшего не закрывает уход за ребёнком дома', { a: r.care5a, b: r.care5b, lpa: r.lp5a, lpb: r.lp5b, t: r.text5.slice(0, 300) });
      check(r.rows5.some(x => x.startsWith('Общие дети: ') && x.includes(r.kid5)), '5. карточка бывшего: «Общие дети»', { rows: r.rows5, e: r.err5 });
      check(!r.p6.married && !r.p6.cohabit && r.p6.occ == null && r.p6.same && r.p6.wed && r.step6, '6. старое сохранение: пара закрыта при открытии, полей у человека не прибавилось', { p: r.p6, e: r.err6, step: r.step6 });
      check(r.p6b.divorced && r.p6b.wed === 0, '6. развод отмечен первым месяцем', r.p6b);
      check(r.ok7 && r.p7.role === 'Бывший партнер' && r.p7.mode === 'rent' && r.p7.occ == null && /Вы съезжаете/.test(r.p7.rec || '') && r.p7.perm > 0, '7. жили у супруга, приняли его инициативу развестись — съезжаете на съёмное, итог в записи, разрешение по браку пересмотрено', { p: r.p7, e: r.err7 });
      check(r.c8a && r.c8b && /Закончить отношения\?/.test(r.m8) && r.p8.role === 'Партнер' && r.p8.married, '8. «Договориться о доме · Кличка» у супруга — назад в «Закончить отношения?», пара не теряется', { m: r.m8, p: r.p8, a: r.c8a, b: r.c8b });
      check(r.p9a, '9. завершённая жизнь при открытии не чинится (брак не теряется в финале и продолжении)');
      check(r.p9b, '9. бывший, которого позвали жить к себе, при открытии не выселяется');
      check(r.snap6 ? r.fork6 === 0 : true, '6. журнал 306: починенный брак — без ложной развилки «развод»', { snap: r.snap6, n: r.fork6 });
      check(r.rep6, '6. починка — один раз на жизнь (второй раз брак не трогается)', [r.rep6, r.fx6]);
      check(!r.bad.length, 'NaN и бесконечности в сохранении — нет', r.bad);
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
