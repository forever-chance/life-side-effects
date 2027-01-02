// Проверки сборки 397.1 «Нет развода» (divorce3971-data.js, divorce3971.js).
//   node tools/verify3971_divorce.js            — с индексом цен 294
//   INF=off node tools/verify3971_divorce.js    — без индекса
//   BASE=1 — index.html без divorce3971*.js: проверки нового поведения падают.
//   ONLY=0,1,2,3 — только эти разделы; REF — сборка для сравнения жизней (по умолчанию 25688452 — до 397.1); MONTHS=36.
// Игра раздаётся с диска, сервер не нужен. Под webdriver 397.1 включается window.__divorce3971On; Филиппины ещё не готовы —
// страна открыта window.__countries357All.
//  0. Подключение: порядок файлов, офлайн-список, кэш, ?v=397.1, text_audit, CHANGES-397.1, CLAUDE.md, без Math.random()
//     и lookbehind, строки режиссёра.
//  1. Закон: divorceLaw397 (ph — 'annul', остальные — 'divorce'), шаг «Новостей страны» 333 (вид divorce397) меняет закон,
//     моро — развод, брак с иностранцем — развод (ст. 26).
//  2. Филиппины: «Развестись» серая с причиной; «Расстаться» — пара расстаётся, брак остаётся (раздела жилья 341 нет, дело
//     о детях 275.81 есть), новый брак — серый «вы ещё в браке»; суд — цена = списание, исход = число на кнопке, решение
//     в срок — брак расторгнут, раздел жилья 341; отказ — запись и «снова можно с …»; инициатива партнёра «хочет обсудить
//     развод» — расставание без развода; моро и иностранец — «Развестись» как обычно; прогноз = факт после подачи.
//  3. Жизни ru (с рождения) и de (с 18): MONTHS мес. в REF и в 397.1 — JSON.stringify(s) побайтово, с флагом и без.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', REF = process.env.REF || 'self' /* 454: по умолчанию — та же сборка без divorce3971*.js (жизни с REF 25688452 расходятся из-за 440: рынок «Сервиса» с новыми профессиями); REF=коммит — прежнее сравнение */, INF = process.env.INF || '';
const MONTHS = +(process.env.MONTHS || 36);
const INDEX = BASE ? INDEX0.replace(/<script src="divorce3971(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const run = k => !ONLY || ONLY.has(String(k));
const git = f => { try { return cp.execSync('git show ' + REF + ':' + f, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }).toString(); } catch (e) { return null; } };
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const note = t => console.log('note ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const sh = cmd => { try { return { ok: true, out: cp.execSync(cmd, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).toString() }; } catch (e) { return { ok: false, out: String(e.stdout || '') + String(e.stderr || e.message) }; } };

const cache = {};
const fromRef = rel => { if (!(rel in cache)) cache[rel] = git(rel); return cache[rel]; };
async function page(browser, { country = 'ph', seed = 3971, age = '18', gender = 'f', on = true, all = true, old = false, d341 = on } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(([inf, on, all, d341]) => { if (inf === 'off') window.__inf294Off = true; if (on) window.__divorce3971On = true; if (d341) window.__div341On = true; if (all) window.__countries357All = true; else window.__health409Off = /* 400: сравнение с REF до 409 — прежний риск смерти (409 меняет его нарочно) */ window.__pendingCountries = ['ph', 'pe', 'ng', 'nz', 'mn'] /* 399: Филиппины открыты — жизни других стран сравниваются с REF, где они не готовы */; }, [INF, on, all, d341]);
  const SELF = REF === 'self', OLDINDEX = old ? (SELF ? INDEX0.replace(/<script src="divorce3971(-data)?\.js[^"]*"><\/script>/g, '') : fromRef('index.html')) : null;
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: old ? OLDINDEX : INDEX, headers: { 'content-type': 'text/html' } });
    if (rel === 'offline-game.js') return r.fulfill({ status: 200, body: '', headers: { 'content-type': 'text/javascript' } });
    if (old && !SELF && /\.(js|css|json)$/.test(rel)) { const t = fromRef(rel); if (t != null) return r.fulfill({ status: 200, body: t, headers: { 'content-type': TYPES[path.extname(rel)] || 'text/plain' } }); }
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__plain = () => { if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender, id) => { const p = person(role, age, gender, s.country); if (id) p.id = id; p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; } p.citizenships = [s.country]; p.origins = ['филиппинское']; return p; };
    window.__kid = (age = 5, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = () => {
      __grow(30);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 5; s.illness = null; s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      s.origins = ['филиппинское']; s.citizenships = ['ph']; s.citizenship = 'ph';
    };
    // Супруг с id, у которого исход суда (h2752) известен заранее: want — признают / откажут.
    window.__pickId = (pre, want) => { for (let i = 0; i < 400; i++) { const id = pre + i; if (quote3971({ id }).ok === want) return id; } return pre + 'x'; };
    window.__pair = (id) => {
      const P = __person('Партнер', 70, s.age + 2, s.gender === 'f' ? 'm' : 'f', id); P.partnerSince = s.year - 8; P.lastVisit = s.year; P.lastBond = P.bond;
      P.married = true; P.cohabit = true; s.housing.occupant = P.id; P.occupation = 'Инженер'; P.privateCash = c().cost * 2;
      try { family54().agreements[P.id] = householdDefault54(P); } catch (e) {}
      return P;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => (k === 'choiceActive' || k === 'portrait33' || k === 'appearance49' || k === 'visual49' /* 400: назначение портретов (новые портреты 395.x меняют выбор по хешу, ход жизни — нет) */) ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : typeof v === 'string' ? v.replace(/ё/g, 'е').replace(/Ё/g, 'Е') /* 454: правки «е → ё» в текстах (433 и позже) — не ход жизни */ : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__rec = re => s.log.find(e => re.test(e.title))?.text || '';
    window.__home = () => { const p = { id: 'home3971-' + s.clock.ticks, country: s.country, city: residenceCity(), area: 'suburb', kind: 'flat', price: c().cost * 8, rented: false }; s.properties.push(p); return p; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money6 = out => { const F = forecast27514(6); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const diffs = w => (w?.F || []).map((f, i) => f - w.fact[i]);
const okDiff = w => { const d = diffs(w); return d.length === 6 && d.every(x => Math.abs(x) <= 2); };

(async () => {
  console.log((BASE ? 'BASE: без divorce3971*.js' : 'код: divorce3971*.js') + (INF === 'off' ? ' · INF=off' : ' · с индексом') + ' · REF ' + REF);
  // ---------- 0. Подключение ----------
  if (run(0)) {
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('divorce3971-data.js'), j = order.indexOf('divorce3971.js'), l = order.indexOf('learn403.js'), q = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(!BASE && d > l && l > 0 && j === d + 1 && q > j && k > j && ORD.tail(order, j, q) && ORD.tail(order, l, q), '0. divorce3971-data.js и divorce3971.js — после learn403.js, перед fixes27590*.js и forks306.js (order_check: LATE 403)', order.slice(Math.max(0, d - 2), j + 3));
    check(!BASE && /divorce3971-data\.js\?v=397\.1"/.test(INDEX0) && /divorce3971\.js\?v=397\.1"/.test(INDEX0) && /director277-data\.js\?v=317\.(229|2[3-9]\d|[3-9]\d\d)"/.test(INDEX0), '0. ?v=397.1 у новых файлов, director277-data.js — по кэшу (317.229 и новее)');
    const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
    check(!BASE && off.includes('divorce3971.js') && off.includes('divorce3971-data.js') && JSON.stringify(off) === raw, '0. offline-assets.json: оба файла, одна строка');
    const w = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').match(/life-offline-317\.(\d+)'/);
    check(!BASE && w && Number(w[1]) >= 229, '0. имя кэша — life-offline-317.229 или новее', w && w[0]);
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(!BASE && /LIVE_DATA = \{[^}]*'divorce3971-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'divorce3971-data\.js'/.test(ta), '0. divorce3971-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'divorce3971.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(!BASE && src && !/Math\.random\(\)/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. новый код: без Math.random(), без lookbehind, без верхних let/var');
    const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
    check(!BASE && /fn:'divorce3971'/.test(dir) && /fn:'divorce3971m'/.test(dir) && /Брак признан недействительным/.test(dir), '0. классы записей — строками в director277-data.js');
    const claude = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
    check(!BASE && /397\.1 «Нет развода»/.test(claude.split('\n## ')[0]) && /Нет развода с 397\.1/.test(claude) && fs.existsSync(path.join(ROOT, 'CHANGES-397.1.txt')), '0. CLAUDE.md (сборка наверху и раздел) и CHANGES-397.1.txt');
    const au = BASE ? { ok: false, out: '' } : sh('python3 tools/text_audit.py');
    check(!BASE && au.ok, '0. text_audit.py — без ошибок', au.out.slice(-400));
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Закон ----------
    if (run(1)) {
      const { pg, ctx, errors } = await page(browser, { seed: 39711, age: '18' });
      const r = await ev(pg, () => {
        const o = {};
        o.law = [divorceLaw397('ph', 2025), divorceLaw397('ph', 1940), divorceLaw397('ru', 2025), divorceLaw397('de', 2050), divorceLaw397('ae', 2025)];
        __adult();
        const P = __person('Партнер', 70, 32, 'm'); P.married = true;
        o.local = mode3971(P);
        P.origins = ['моро']; o.moroP = mode3971(P); P.origins = ['филиппинское'];
        s.origins = ['моро']; o.moroHero = mode3971(P); s.origins = ['филиппинское'];
        P.citizenships = ['us']; o.foreign = mode3971(P); P.citizenships = ['ph'];
        s.citizenships = ['us']; s.citizenship = 'us'; o.foreignHero = mode3971(P); s.citizenships = ['ph']; s.citizenship = 'ph';
        o.abroad = mode3971(P, 'ru', 2025);
        // «Новости страны» 333: вид divorce397 только у Филиппин; шаг закона меняет закон с года вступления.
        o.kind = news333Kinds.divorce397 && news333Kinds.divorce397.w._ === 0 && news333Kinds.divorce397.w.ph > 0;
        const e = make333('divorce397', 'ph', { y: 2030, m: 3, i: 0 }, {});
        o.ev = e && { kind: e.kind, ey: e.ey, ay: e.ay };
        o.evNone = make333('divorce397', 'ph', { y: 2030, m: 3, i: 0 }, { div397: 'divorce' });
        o.evRu = make333('divorce397', 'ru', { y: 2030, m: 3, i: 0 }, {});
        const st = {}; apply333(e, st); o.st = st.div397;
        const g0 = gen333; gen333 = cc => cc === 'ph' ? [{ kind: 'divorce397', ey: 2031, ay: 2030, am: 3, em: 0 }] : g0(cc);
        try { o.news = [divorceLaw397('ph', 2030), divorceLaw397('ph', 2031), mode3971(P, 'ph', 2032)]; } finally { gen333 = g0; }
        o.title = ttl333({ kind: 'divorce397', cc: 'ph', v: true });
        o.real = news333('ph', 2025).some(x => x.id === 'r|ph-div24');
        return o;
      });
      check(!r.error && JSON.stringify(r.law) === JSON.stringify(['annul', 'divorce', 'divorce', 'divorce', 'divorce']), '1. divorceLaw397: Филиппины — развода нет (с 1949), остальные страны — развод есть', r.error || r.law);
      check(!r.error && r.local === 'annul' && r.moroP === 'muslim' && r.moroHero === 'muslim' && r.foreign === 'foreign' && r.foreignHero === 'foreign' && r.abroad === 'divorce', '1. кто может развестись: филиппинцы — только суд; моро (вы или супруг) — по мусульманскому праву; брак с иностранцем — ст. 26; живёте в России — развод', r);
      check(!r.error && r.kind && r.ev && r.ev.kind === 'divorce397' && r.ev.ey > 2030 && r.evNone === null && r.evRu === null && r.st === 'divorce', '1. «Новости страны» 333: закон о разводе (divorce397) — только у Филиппин, только пока развода нет; вступает со следующего января или позже', r);
      check(!r.error && JSON.stringify(r.news) === JSON.stringify(['annul', 'divorce', 'divorce']) && Array.isArray(r.title) && /^Развод разрешили/.test(r.title[0]) && /На Филиппинах/.test(r.title[1]), '1. шаг новости меняет закон: до вступления — только суд, после — развод', [r.news, r.title]);
      check(!r.error && r.real, '1. настоящая новость 2024: закон о разводе прошёл только нижнюю палату', r.real);
      check(!errors.length, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 2. Филиппины ----------
    if (run(2)) {
      // 2а–2д: брак, «Развестись», расставание, новый партнёр, суд (признали), раздел жилья, второй суд (отказ).
      {
        const { pg, ctx, errors } = await page(browser, { seed: 39712, age: '18' });
        const r = await ev(pg, () => {
          const o = {};
          __adult(); __month();
          const P = __pair(__pickId('sp3971-', true)), kid = __kid(6, 'f', P), home = __home(); home.w341 = P.id;
          o.pid = P.id; o.hk = home.id;
          // а. «Развод · Имя»
          marriageDialog(P.id);
          const lab = __labels(), b = __btn(/^Развестись$/), cb = __btn(/^Признать брак недействительным/);
          o.win = { lab, text: __modal(), dis: !!b?.disabled, court: !!cb, courtDis: !!cb?.disabled };
          __close();
          // б. «Расстаться»: брак остаётся
          breakup(P.id); o.breakText = __modal(); __click(/^Расстаться$/); __close();
          o.sep = { role: P.role, married: P.married, divorced: !!P.divorced, mark: !!s.div3971?.sep?.[P.id], cohabit: P.cohabit, occ: s.housing.occupant === P.id,
            prop: !!s.div341?.p?.[P.id], w341: home.w341 === P.id, kidCase: !!s.div27581?.c?.[P.id], permit: s.log.some(e => e.title === 'Пересмотр семейного разрешения'),
            rec: __rec(/^Расставание · /), kin: kinLabel2757(P), heir: spouse58('player') };
          o.bio = (bioRows().find(r => r[0] === 'marital') || [])[2];
          o.romance = (() => { romanceMenu(); const l = __labels(); __close(); return l; })();
          __month();
          o.sep.after = { married: P.married, mark: !!s.div3971?.sep?.[P.id] };
          // в. Новый партнёр: брак — нельзя, причина
          const Q = __person('Партнер', 80, 31, P.gender, __pickId('nq3971-', false)); Q.partnerSince = s.year - 3; Q.lastVisit = s.year; Q.inner.trust = 90; Q.inner.strain = 0;
          marriageDialog(Q.id);
          const pb = __btn(/^Сделать предложение/);
          o.prop = { dis: !!pb?.disabled, hint: pb ? (pb.title || pb.innerText) : '', text: __modal() };
          __close();
          o.ini = initiativeWhy68(Q, 'marry');
          // г. Суд: цена = списание, исход = число
          const q = quote3971(P); o.q = q;
          s.cash = q.fee * 3; const cash0 = s.cash;
          marriageDialog(P.id); const cb2 = __btn(/^Признать брак недействительным/);
          o.court = { label: cb2 ? cb2.innerText : '', dis: !!cb2?.disabled, m: money(q.fee) };
          __click(/^Признать брак недействительным/); __close();
          o.paid = cash0 - s.cash; o.case = s.div3971?.c?.[P.id] && { ...s.div3971.c[P.id] }; o.recFile = __rec(/^Суд о браке · /);
          marriageDialog(P.id); const cb3 = __btn(/^Признать брак недействительным/); o.openDis = { dis: !!cb3?.disabled, text: __modal() }; __close();
          // прогноз = факт после подачи (пошлина уже списана — в прогнозе её нет)
          const w = {}; __money6(w); o.money = w;
          for (let i = 0; i < q.months + 2 && P.married; i++) __month();
          o.done = { married: P.married, divorced: !!P.divorced, st: s.div3971?.c?.[P.id]?.st, rec: __rec(/^Брак признан недействительным · /), mark: !!s.div3971?.sep?.[P.id] };
          __month();
          o.done.prop = s.div341?.p?.[P.id] && { st: s.div341.p[P.id].st, amt: s.div341.p[P.id].amt };
          o.done.kidCase = !!s.div27581?.c?.[P.id];
          o.done.heir = spouse58('player');
          // д. Второй брак — теперь можно; суд с Q (вместе) — отказ
          o.afterIni = initiativeWhy68(Q, 'marry');
          Q.married = true;
          const q2 = quote3971(Q); o.q2 = q2; s.cash = q2.fee * 3;
          marriageDialog(Q.id); __click(/^Признать брак недействительным/); __close();
          for (let i = 0; i < q2.months + 2 && !(s.div3971?.c?.[Q.id]?.st === 'no'); i++) __month();
          o.no = { married: Q.married, role: Q.role, st: s.div3971?.c?.[Q.id]?.st, rec: __rec(/^Суд отказал · /) };
          marriageDialog(Q.id); const cb4 = __btn(/^Признать брак недействительным/); o.no.dis = !!cb4?.disabled; o.no.text = __modal(); __close();
          o.bad = __bad();
          return o;
        });
        const R = r.error ? {} : r;
        check(!r.error && R.win.dis && R.win.court && !R.win.courtDis && /развода нет/.test(R.win.text), '2а. «Развод · Имя»: «Развестись» серая, «Признать брак недействительным · суд» — доступна, в окне — закон', r.error || R.win);
        check(!r.error && /Брак при этом не расторгнут/.test(R.breakText) && !/Брак будет расторгнут/.test(R.breakText), '2б. окно «Закончить отношения?» — «брак не расторгнут» вместо «брак будет расторгнут»', R.breakText);
        check(!r.error && R.sep.role === 'Бывший партнер' && R.sep.married && !R.sep.divorced && R.sep.mark && !R.sep.cohabit && !R.sep.occ && R.sep.after.married && R.sep.after.mark, '2б. «Расстаться»: пара расстаётся (роль «Бывший партнер», не живёте вместе), брак остаётся — и после месяца', R.sep);
        check(!r.error && !R.sep.prop && R.sep.w341 && R.sep.kidCase && !R.sep.permit && /не расторгнут/.test(R.sep.rec), '2б. раздела жилья 341 нет (метка жилья цела), дело о детях 275.81 есть, разрешение по браку не пересматривается, запись — «брак не расторгнут»', R.sep);
        check(!r.error && R.sep.kin === (R.sep.role && 'Муж') && R.sep.heir === R.pid && /живёте порознь/.test(R.bio || '') && R.romance.some(l => /^Брак · /.test(l)), '2б. подпись «Муж», «В браке · … · живёте порознь», наследник по закону; в «Личной жизни» — «Брак · Имя»', [R.sep?.kin, R.sep?.heir, R.bio, R.romance]);
        check(!r.error && R.prop.dis && /ещё в браке/.test(R.prop.text + R.prop.hint) && /ещё в браке/.test(R.ini || ''), '2в. новый партнёр: «Сделать предложение» серая с причиной «Вы ещё в браке…», его инициатива брака — та же причина', [R.prop, R.ini]);
        const pct = R.q ? Math.round(R.q.p * 100) : -1;
        check(!r.error && R.q.fee > 0 && R.paid === R.q.fee && R.court.label.includes(R.court.m) && !R.court.dis && R.case && R.case.due - R.case.t0 === R.q.months && R.q.months >= 12 && R.q.months <= 24 && R.q.p >= .6 && R.q.p <= .8 && R.q.fee >= 0, '2г. суд: цена на кнопке = списание (' + (R.q && R.q.fee) + '), срок ' + (R.q && R.q.months) + ' мес., шанс ' + pct + '%', [R.q, R.paid, R.court, R.case]);
        check(!r.error && R.openDis.dis && /Суд о признании брака недействительным идёт/.test(R.openDis.text) && /Это стоило/.test(R.recFile), '2г. пока суд идёт — второй раз подать нельзя, в окне — срок решения; запись «Суд о браке»', R.openDis);
        check(!r.error && okDiff(R.money), '2г. прогноз на полгода = факт после подачи (разница ' + diffs(R.money).join(', ') + ')', R.money);
        check(!r.error && R.q.ok && !R.done.married && R.done.divorced && R.done.st === 'yes' && !!R.done.rec && !R.done.mark, '2г. решение в срок = число на кнопке: брак признан недействительным, запись, отметка «порознь» снята', R.done);
        check(!r.error && R.done.prop && R.done.kidCase && R.done.heir !== R.pid, '2г. дальше — обычный развод: раздел жилья 341 начат, дело о детях 275.81 есть, бывший — не наследник', R.done);
        check(!r.error && !R.afterIni && !R.q2.ok && R.no.st === 'no' && R.no.married && /Снова подать можно/.test(R.no.rec) && R.no.dis && /Снова подать можно|Суд отказал/.test(R.no.text), '2д. после решения новый брак возможен; второй суд (отказ по числу на кнопке) — запись «Суд отказал», брак остаётся, снова — через год', [R.afterIni, R.q2, R.no]);
        check(!r.error && !R.bad.length, '2. без NaN', R.bad);
        check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 2е. Инициатива партнёра «хочет обсудить развод» — расставание без развода.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 39713, age: '18', gender: 'm' });
        const r = await ev(pg, () => {
          __adult(); __month();
          const P = __pair('ini3971'); P.inner.strain = 90;
          initiatives68().offers.forEach(q => q.status = 'expired'); initiatives68().cooldowns = {};
          const q = offerInitiative68(P, 'divorce'); __close();
          const o = { q: !!q };
          if (!q) return o;
          initiativeMenu68(q.id); o.text = __modal(); __close();
          respondInitiative68(q.id, true); __close();
          o.after = { role: P.role, married: P.married, divorced: !!P.divorced, kind: q.kind, mark: !!s.div3971?.sep?.[P.id], rec: s.log.slice(0, 6).map(e => e.title + ': ' + e.text).join(' | ') };
          return o;
        });
        check(!r.error && r.q && /брак останется/.test(r.text) && r.after.role === 'Бывший партнер' && r.after.married && !r.after.divorced && r.after.kind === 'divorce' && r.after.mark && /не расторгнут/.test(r.after.rec), '2е. «… хочет обсудить развод» — согласие: расставание, брак остаётся, в окне и в записи — почему', r.error || r);
        check(!errors.length, '2е. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 2ж. Моро и брак с иностранцем — «Развестись» как обычно.
      for (const [label, fix] of [['моро', 'moro'], ['супруг — иностранец', 'foreign']]) {
        const { pg, ctx, errors } = await page(browser, { seed: 39714, age: '18' });
        const r = await ev(pg, fix => {
          __adult(); __month();
          const P = __pair('mf3971' + fix);
          if (fix === 'moro') { s.origins = ['моро']; P.origins = ['моро']; } else P.citizenships = ['us'];
          marriageDialog(P.id); const b = __btn(/^Развестись$/); const o = { dis: !!b?.disabled, court: !!__btn(/^Признать брак/), text: __modal() };
          __click(/^Развестись$/); for (let i = 0; i < 4 && $('#modal').open; i++) { const x = __btn(/^Оставить|^Вернуть|Оставить свою/) || [...document.querySelectorAll('#modal button')][0]; if (x) x.click(); }
          __close();
          o.married = P.married; o.divorced = !!P.divorced;
          breakup(P.id); __click(/^Расстаться$/); __close();
          o.role = P.role; o.mark = !!s.div3971?.sep?.[P.id];
          return o;
        }, fix);
        check(!r.error && !r.dis && !r.court && !r.married && r.divorced && r.role === 'Бывший партнер' && !r.mark && (fix === 'moro' ? /мусульманскому праву/ : /статья 26/).test(r.text), '2ж. ' + label + ': «Развестись» доступна, брак расторгнут, суда нет', r.error || r);
        check(!errors.length, '2ж. ' + label + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 2и. Проверка 397.1: ультиматум «поженимся», суд и «Начать заново», смерть супруга, наследство в обе стороны,
      // гражданство без записи, однополый брак из-за границы, повторный конец пары, откат.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 39719, age: '18' });
        const r = await ev(pg, () => {
          const o = {};
          __adult(); __month();
          const P = __pair(__pickId('rb3971-', true));
          breakup(P.id); __click(/^Расстаться$/); __close();
          o.again = { pl: endPair27579(P, 'test'), married: P.married };
          o.heirBack = spouse58(P.id);
          // ультиматум 275.85 с новым партнёром
          const Q = __person('Партнер', 80, 31, P.gender, 'nq3971u'); Q.partnerSince = s.year - 6; Q.lastVisit = s.year;
          o.ult = { why: myUltWhy85(Q, 'marry'), made: makeUlt85(Q, 'marry'), };
          marry85(Q); o.ult.married = Q.married;
          // суд, поданный порознь, и «Начать заново»
          Q.role = 'Знакомый';
          const q = quote3971(P); s.cash = q.fee * 3;
          marriageDialog(P.id); __click(/^Признать брак недействительным/); __close();
          const cash1 = s.cash;
          backMenu27584(P.id); o.backText = __modal(); __close();
          P.role = 'Партнер'; delete P.pair27579; P.cohabit = true;
          for (let i = 0; i < q.months + 2 && s.div3971.c[P.id].st === 'open'; i++) __month();
          o.back = { st: s.div3971.c[P.id].st, b: s.div3971.c[P.id].back, married: P.married, rec: __rec(/^Суд прекращён · /), refund: s.cash - cash1 > q.fee / 2 };
          // смерть супруга, с которым живёте порознь: вдовство, починки 275.79/275.83 брак не снимают
          breakup(P.id); __click(/^Расстаться$/); __close();
          P.alive = false; P.died54 = s.clock.ticks; __month();
          o.dead = { mark: s.div3971.sep[P.id], married: P.married };
          wedFix27583(); repair27579();
          o.dead.after = P.married; o.dead.bio = (bioRows().find(r => r[0] === 'marital') || [])[2];
          // откат: прежняя сборка сняла брак — при открытии возвращается
          P.married = false; P.divorced = true; s.fix27579 = s.fix27579 || {}; s.fix27579.wed = [P.id];
          fixSep3971(); o.fix = { married: P.married, divorced: P.divorced, wed: s.fix27579.wed.includes(P.id) };
          // гражданство без записи
          const X = __person('Знакомый', 50, 30, 'm'); delete X.citizenships; X.married = true; X.lastMove = { from: 'us' };
          o.cit1 = mode3971(X); delete X.lastMove; X.residence61 = { t: 1 }; o.cit2 = mode3971(X); delete X.residence61; o.cit3 = mode3971(X);
          // однополый брак из-за границы
          const W = __person('Партнер', 70, 31, s.gender, 'ss3971'); W.married = true;
          o.same = mode3971(W);
          marriageDialog(W.id); o.sameWin = { dis: !!__btn(/^Развестись$/)?.disabled, text: __modal() }; __close();
          o.bad = __bad();
          return o;
        });
        check(!r.error && r.again.pl === null && r.again.married, '2и. повторный конец пары в тот же тик — «нового» конца нет, брак остаётся', r.error || r.again);
        check(!r.error && r.heirBack === 'player', '2и. наследство в обе стороны: умрёт супруг, с которым живёте порознь, — наследник вы', r.heirBack);
        check(!r.error && /ещё в браке/.test(r.ult.why || '') && r.ult.made === null && !r.ult.married, '2и. ультиматум «поженимся» 275.85 при браке без развода — нельзя: причина, ультиматума нет, marry85 молчит', r.ult);
        check(!r.error && /дело прекратят/.test(r.backText) && r.back.st === 'void' && r.back.b === 1 && r.back.married && !!r.back.rec && !r.back.refund, '2и. суд подан порознь, потом снова вместе: в «Начать заново» — строка, к сроку дело прекращено, брак остаётся, деньги не возвращаются', [r.backText, r.back]);
        check(!r.error && r.dead.mark && Number.isFinite(r.dead.mark.dead) && r.dead.married && r.dead.after && /Вдовство/.test(r.dead.bio || ''), '2и. супруг умер, живя порознь: отметка с dead, брак остаётся и после починок 275.79/275.83 — вдовство', r.dead);
        check(!r.error && r.fix.married && r.fix.divorced === undefined && !r.fix.wed, '2и. откат снял брак — при открытии (fixSep3971) брак возвращается, развод снят', r.fix);
        check(!r.error && r.cit1 === 'foreign' && r.cit2 === 'foreign' && r.cit3 === 'annul', '2и. гражданство без записи — как spouseAnchor2756: переехал из другой страны или приехал к вам — иностранец, иначе по паспорту', [r.cit1, r.cit2, r.cit3]);
        check(!r.error && r.same === 'samesex' && !r.sameWin.dis && /пар одного пола не признают/.test(r.sameWin.text), '2и. однополый брак из-за границы: здесь его не признают — расторгают по закону страны брака, «Развестись» доступна', [r.same, r.sameWin]);
        check(!r.error && !r.bad.length, '2и. без NaN', r.bad);
        check(!errors.length, '2и. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      // 2з. Без флага (под webdriver) на Филиппинах — всё как раньше.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 39715, age: '18', on: false });
        const r = await ev(pg, () => { __adult(); __month(); const P = __pair('off3971'); marriageDialog(P.id); const o = { dis: !!__btn(/^Развестись$/)?.disabled, court: !!__btn(/^Признать брак/) }; __close(); breakup(P.id); __click(/^Расстаться$/); __close(); o.married = P.married; o.st = !!s.div3971; o.news = !!news333Kinds.divorce397 || news333Real.some(e => e.id === 'ph-div24'); return o; });
        check(!r.error && !r.dis && !r.court && !r.married && !r.st && !r.news, '2з. без window.__divorce3971On — «Развестись» и расставание как до 397.1, новостей 397.1 нет', r.error || r);
        check(!errors.length, '2з. ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
    // ---------- 3. Жизни других стран побайтово ----------
    if (run(3)) {
      if (REF !== 'self' && !git('index.html')) check(false, '3. REF ' + REF + ' недоступен (git show)');
      else for (const [country, age, gender, seed, on] of [['ru', '0', 'f', 39716, false], ['de', '18', 'm', 39717, false], ['ru', '18', 'm', 39718, true]]) {
        const runLife = async old => {
          const { pg, ctx, errors } = await page(browser, { old, seed, country, age, gender, on: old ? false : on, all: false, d341: false });
          const snaps = await pg.evaluate(n => { const out = [SNAP()]; for (let i = 0; i < n; i++) { __plain(); if (i % 12 === 11 || i === n - 1) out.push(SNAP()); } return out; }, MONTHS).catch(e => ['ERR ' + e.message]);
          await ctx.close(); return { snaps, errors };
        };
        const a = await runLife(true), b = await runLife(false);
        const same = a.snaps.length === b.snaps.length && a.snaps.every((x, i) => x === b.snaps[i]);
        let where = '';
        if (!same) { const i = a.snaps.findIndex((x, k) => x !== b.snaps[k]); const x = a.snaps[i] || '', y = b.snaps[i] || ''; let k = 0; while (k < x.length && x[k] === y[k]) k++; where = 'снимок ' + i + ', символ ' + k + ': …' + x.slice(Math.max(0, k - 120), k + 80) + ' ⇄ ' + y.slice(Math.max(0, k - 120), k + 80); }
        check(same && !/^ERR/.test(a.snaps[0]) && a.snaps[0].length > 1000, '3. ' + country + ', ' + age + ' лет' + (on ? ' (флаг включён)' : '') + ': ' + MONTHS + ' мес. в REF и в 397.1 — JSON.stringify(s) побайтово (' + a.snaps.length + ' снимков)', where || a.snaps[0].slice(0, 200));
        check(!a.errors.length && !b.errors.length, '3. ' + country + ': без ошибок страницы', [a.errors.slice(0, 2), b.errors.slice(0, 2)]);
      }
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
