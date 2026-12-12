// Проверки сборки 275.82 «Завещание и благотворительность» (fixes27582-data.js, fixes27582.js).
//   node tools/verify27582_will.js            — с индексом цен 294
//   INF=off node tools/verify27582_will.js    — без индекса
//   BASE=1 — index.html без fixes27582*.js: проверки нового поведения падают.
//  0. Подключение, таблица 25 стран, без Math.random. 1. Окно «Завещание» только читает; «Сохранить» — запись.
//  2. Исполнение (de): части, жильё одному, фонд, обязательная доля детей и супруга; деньги не теряются.
//  3. uk — всё другу; eg — треть свободно; ru — обязательная только несовершеннолетнему. Питомцы — кому назначено.
//  4. Продолжение 274 и финал 309. 5. Благотворительность: разовое = кнопка; ежемесячное — строка, прогноз = факт,
//     упор в запас 12+ месяцев с образом жизни, пропуск при нехватке.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27582(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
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
    window.__save0 = save; window.__flush0 = typeof flushSave264 === 'function' ? flushSave264 : null; window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; /* 275.89: «привычка сама» 277.1 — вне прогноза (275.44), тесты «прогноз = факт» её выключают */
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
    window.__money6 = out => { const F = forecast27514(6), mb = monthlyBudget(); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes27582*.js' : 'код: fixes27582*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('fixes27582-data.js'), j = order.indexOf('fixes27582.js'), k = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('fixes27581.js') && j === d + 1 && k > j && require('./order_check').tail(order, j, k) /* 275.89: общая проверка порядка (275.75) */ /* 275.83: следующие точечные — между ними */, '0. fixes27582-data.js и fixes27582.js — после fixes27581.js, перед forks306.js', order.slice(Math.max(0, d - 2), k + 2));
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || off.includes('fixes27582.js') && off.includes('fixes27582-data.js') && JSON.stringify(off) === raw.trim(), '0. offline-assets.json: оба файла, одна строка');
      check(BASE || /life-offline-(317\.(4[4-9]|[5-9]\d|1\d\d)|31[89]|3[2-9]\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-317.44 или новее)');
      check(BASE || /director277-data\.js\?v=317\.(4[4-9]|[5-9]\d|1\d\d)/.test(INDEX0), '0. ?v director277-data — 317.44 или новее');
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes27582-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fixes27582-data\.js'/.test(ta), '0. fixes27582-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27582.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src), '0. новый код случайных чисел игры не тратит, без lookbehind');
      const data = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes27582-data.js'), 'utf8');
      const ccs = ['nl', 'rs', 'ru', 'us', 'br', 'jp', 'fr', 'es', 'de', 'uk', 'ca', 'kr', 'cn', 'mx', 'it', 'au', 'tr', 'za', 'th', 'no', 'in', 'id', 'eg', 'ma', 'pl'];
      check(BASE || ccs.every(cc => new RegExp('\\n ' + cc + ':\\{[^}\\n]*c:\'[ABC]\'\\}').test(data)), '0. обязательная доля — все 25 стран с уверенностью');
      check(BASE || /fixes27582/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /275\.82/.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')) && /verify27582_will/.test(fs.readFileSync(path.join(ROOT, 'docs/handoff/release-suite.sh'), 'utf8')), '0. CLAUDE.md, CHANGES-275.txt, release-suite.sh');
    }

    // Семья: супруг, двое детей (24 и 15), подруга; своё жильё и деньги.
    const setup = () => {
      __adult({ age: 52, cashK: 4 });
      const P = __person('Партнер', 70, 54, 'm'); P.partnerSince = s.year - 25; P.married = true; P.cohabit = true; P.privateCash = 0;
      const a = __kid(24, 'f', P), b = __kid(15, 'm', P);
      a.privateCash = 0; b.privateCash = 0;
      const F = __person('Друг', 80, 50, 'f'); F.privateCash = 0;
      familyState27();
      for (const k of [a, b]) { k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; }
      const price = Math.round(c().cost * 6);
      s.properties.push({ id: 'prop27582', price, country: s.country, city: residenceCity(), kind: 'flat', title: 'Квартира', area: 'center', rooms: 2, size: 60 });
      return { P, a, b, F, price };
    };
    const die = () => { s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); estateObserve58(); };

    // ---------- 1–2. Окно и исполнение (Германия) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 27582 });
      const r = await ev(pg, ([setup, die]) => {
        const out = {};
        const { P, a, b, F, price } = eval('(' + setup + ')')();
        render(); __close(); render();
        const S0 = SNAP(), stop = __rand();
        willMenu58(); out.labels0 = __labels(); out.text0 = __modal();
        __close(); out.rand = stop(); out.diff = __diff(S0, SNAP()); out.pure = out.diff.length === 0;
        // Черновик: подруга — 3 части, фонд — 1, жильё — дочери.
        willMenu27582();
        for (let i = 0; i < 3; i++) __click(new RegExp('^' + F.name + ' · '));
        __click(/^Благотворительный фонд · /);
        let guard = 0; while (!(__labels().find(l => /^Жильё — /.test(l)) || '').startsWith('Жильё — ' + a.name) && guard++ < 12) __click(/^Жильё — /);
        out.labels1 = __labels(); out.card = __modal();
        out.saved = __click(/^Сохранить завещание$/);
        out.will = JSON.parse(JSON.stringify(s.will27582 || null));
        out.rec = s.log.find(e => e.title === 'Завещание')?.text || '';
        __close();
        s.cash = c().cost * 4;
        const pc0 = { P: P.privateCash, a: a.privateCash, b: b.privateCash, F: F.privateCash };
        eval('(' + die + ')')();
        const q = estates58().cases.find(q => q.person === 'player');
        out.q = q ? { heirs: q.heirs.map(h => [h.person, Math.round(h.share * 1000) / 1000, h.status]), pays: q.payments.map(p => [p.person, Math.round(p.cash)]), will: q.will27582 ? { vals: q.will27582.vals, forced: q.will27582.forced, T: q.will27582.T, home: q.will27582.home } : null } : null;
        out.ids = { P: P.id, a: a.id, b: b.id, F: F.id };
        out.got = { P: P.privateCash - pc0.P, a: a.privateCash - pc0.a, b: b.privateCash - pc0.b, F: F.privateCash - pc0.F };
        const asset = estates58().assets.find(x => x.type === 'property' && x.property.id === 'prop27582');
        out.home = asset ? asset.owners : null;
        out.ending = s.ending;
        out.estRec = s.log.find(e => e.title === 'Имущество после утраты')?.text || '';
        try { const F9 = finaleData309(s, s); out.facts = (F9.facts || []).map(f => f.text); } catch (e) { out.finErr = String(e); }
        out.note = typeof inheritanceNote274 === 'function' && q ? inheritanceNote274(q, a.id) : '';
        out.bad = __bad();
        return out;
      }, [setup.toString(), die.toString()]);
      if (r.error) check(false, '1–2. сценарий', r);
      else {
        check(r.pure && r.rand === 0, '1. окно «Завещание» только читает и не тратит случайные числа', r.diff);
        check(/Закон/.test(r.text0) && r.labels0.some(l => /^Благотворительный фонд/.test(l)), '1. в окне — закон страны и фонд', { l: r.labels0, t: r.text0.slice(0, 600) });
        check(r.saved && r.will && r.will.rows.length === 1 && r.will.rows[0].parts === 3 && r.will.charity.parts === 1 && r.will.home === r.ids.a && /Вы составили завещание/.test(r.rec), '1. «Сохранить завещание» — s.will27582 и запись', { will: r.will, rec: r.rec, l: r.labels1 });
        const W = r.q?.will, T = W?.T || 0, v = W?.vals || {};
        note('план: ' + JSON.stringify(v) + ' T=' + Math.round(T) + ' обяз.: ' + JSON.stringify(W?.forced));
        check(W && W.home === r.ids.a && r.home && Math.abs((r.home[r.ids.a] || 0) - 1) < 1e-6, '2. жильё целиком — дочери по завещанию', { home: r.home, W });
        check(T > 0 && v[r.ids.b] >= .125 * T - 1 && v[r.ids.P] >= .25 * T - 1, '2. обязательная доля (de): сын не меньше 12,5%, супруг не меньше 25%', { b: v[r.ids.b] / T, P: v[r.ids.P] / T });
        const sum = Object.values(v).reduce((n, x) => n + x, 0);
        check(T > 0 && Math.abs(sum - T) < 1, '2. наследство разделено целиком (' + Math.round(sum) + ' из ' + Math.round(T) + ')');
        check(v.charity27582 > 0 && v[r.ids.F] > v.charity27582 * 2.5, '2. фонд — одна часть, подруга — три (после обязательных долей)', v);
        check(Math.abs(r.got.F - v[r.ids.F]) < 1 && Math.abs(r.got.b - v[r.ids.b]) < 1, '2. деньги дошли: подруге и сыну — по плану', { got: r.got, v });
        check(/По завещанию: /.test(r.ending) && /обязательную долю/.test(r.ending) && /По завещанию/.test(r.estRec), '2. в итоге жизни и записи «Имущество после утраты» — строка завещания', r.ending);
        check(/по завещанию/.test(r.note), '4. продолжение: «Наследство: …, по завещанию»', r.note);
        check(!r.finErr && (r.facts || []).some(t => /^Завещание: /.test(t)), '4. финал 309: факт «Завещание: …»', r.finErr || r.facts);
        check(!r.bad.length, '1–2. NaN и бесконечностей нет', r.bad);
      }
      check(!errors.length, '1–2. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. uk, eg, ru; питомцы ----------
    for (const cc of ['uk', 'eg', 'ru']) {
      const { pg, ctx, errors } = await page(browser, { country: cc, gender: 'm', seed: 27583 });
      const r = await ev(pg, ([setup, die, cc]) => {
        const out = {};
        const { P, a, b, F } = eval('(' + setup + ')')();
        s.properties = [];
        let pet = null;
        if (cc === 'uk') { pet = { id: 'pet27582', kind: 'cat', name: 'Мурка', alive: true, age: 3, notes: [], gender: 'f' }; s.pets.push(pet); }
        s.will27582 = { rows: [{ who: F.id, parts: 1 }], charity: { parts: 0, fund: 'kids' }, home: null, biz: null, pets: cc === 'uk' ? a.id : null, t: s.clock.ticks, cc };
        s.cash = c().cost * 3;
        eval('(' + die + ')')();
        const q = estates58().cases.find(q => q.person === 'player'), W = q?.will27582;
        out.T = W?.T; out.v = W?.vals; out.ids = { P: P.id, a: a.id, b: b.id, F: F.id };
        const rec = pet ? estates58().pets.find(x => x.pet.id === pet.id) : null;
        out.pet = rec ? { owner: rec.owner, status: rec.status } : null;
        out.bad = __bad();
        return out;
      }, [setup.toString(), die.toString(), cc]);
      if (r.error) { check(false, '3. ' + cc + ' сценарий', r); await ctx.close(); continue; }
      const T = r.T || 0, v = r.v || {}, f = x => (v[x] || 0) / (T || 1);
      if (cc === 'uk') {
        check(T > 0 && Math.abs(f(r.ids.F) - 1) < 1e-6, '3. uk: обязательной доли нет — всё подруге', v);
        check(r.pet && r.pet.owner === r.ids.a && r.pet.status === 'owned', '3. питомец — тому, кому назначено', r.pet);
      }
      if (cc === 'eg') check(T > 0 && f(r.ids.F) <= 1 / 3 + 1e-6 && f(r.ids.F) > .3 && f(r.ids.P) >= 1 / 3 - 1e-6, '3. eg: свободно — треть, остальное наследникам по закону', { F: f(r.ids.F), P: f(r.ids.P) });
      if (cc === 'ru') check(T > 0 && f(r.ids.b) >= .125 - 1e-6 && f(r.ids.a) < 1e-6, '3. ru: обязательная доля — несовершеннолетнему сыну, взрослой дочери — нет', { a: f(r.ids.a), b: f(r.ids.b), P: f(r.ids.P), F: f(r.ids.F) });
      check(!r.bad.length && !errors.length, '3. ' + cc + ': без NaN и ошибок', r.bad.concat(errors).slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Продолжение 274 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 27584 });
      const r = await ev(pg, ([setup, die]) => {
        const out = {};
        const { P, a, b, F } = eval('(' + setup + ')')();
        s.properties = [];
        s.will27582 = { rows: [{ who: a.id, parts: 2 }, { who: F.id, parts: 1 }], charity: { parts: 1, fund: 'animals' }, home: null, biz: null, pets: null, t: s.clock.ticks, cc: 'de' };
        s.charity27582 = { m: null, tot: { de: 500 }, n: 1 };
        window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
        eval('(' + die + ')')(); save(); if (typeof flushSave264 === 'function') flushSave264();
        out.ok = continueAs274(a.id);
        out.will = s.will27582 || null; out.ch = s.charity27582 || null;
        const q = (s.estates58?.cases || []).find(q => q.person === s.continuedFrom274?.id);
        out.hasWill = !!q?.will27582;
        return out;
      }, [setup.toString(), die.toString()]);
      if (r.error) check(false, '4. сценарий', r);
      else check(r.ok !== false && !r.will && !r.ch && r.hasWill, '4. продолжение: завещание исполнено, у нового героя своего завещания и пожертвований нет', r);
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Благотворительность ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27585 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, cashK: 3 });
        render(); __close(); render();
        const S0 = SNAP(), stop = __rand();
        charityMenu27582(); out.labels = __labels(); __close();
        out.rand = stop(); out.diff = __diff(S0, SNAP());
        charityMenu27582();
        const lab = __labels().find(l => /^Пожертвовать · /.test(l)), c0 = s.cash;
        __click(/^Пожертвовать · /); out.once = { lab, paid: c0 - s.cash, rec: s.log.find(e => /^Пожертвование · /.test(e.title))?.text || '' };
        const mlab = __labels().filter(l => /^Каждый месяц · /.test(l))[1];
        __click(new RegExp('^' + mlab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'));
        __close();
        out.m = JSON.parse(JSON.stringify(s.charity27582?.m || null));
        const L = at27514(1, lines27514); out.line = (L.out || []).find(l => l.id === 'charity27582') || null;
        const mb = monthlyBudget(); out.mb = mb.cost;
        const tot0 = s.charity27582.tot.es || 0;
        out.f1 = {}; __money6(out.f1);
        out.tot6 = (s.charity27582.tot.es || 0) - tot0;
        // Упор в запас: почти пустой счёт, образ жизни «С размахом», 18 месяцев: строка месяца = перевод месяца.
        if (s.lifestyle282) s.lifestyle282.level = 'lavish';
        out.level = s.lifestyle282?.level || null;
        s.cash = c().cost * .05;
        out.long = [];
        const rand = Math.random; Math.random = __calm(rand);
        try {
          for (let k = 0; k < 18; k++) {
            const line = (at27514(1, lines27514).out || []).find(l => l.id === 'charity27582')?.v || 0, mb = monthlyBudget().cost, t0 = s.charity27582.tot.es || 0;
            __month();
            out.long.push({ line: Math.round(line), paid: Math.round((s.charity27582.tot.es || 0) - t0), cash: Math.round(s.cash) });
            if (k === 5) s.job.salary = Math.round(s.job.salary * .1);
          }
        } finally { Math.random = rand; }
        charityMenu27582(); out.stop = __click(/^Остановить перевод · /); __close();
        out.after = s.charity27582.m;
        out.bad = __bad();
        return out;
      });
      if (r.error) check(false, '5. сценарий', r);
      else {
        check(r.rand === 0 && !r.diff.length, '5. окно «Благотворительность» только читает', r.diff);
        const num = t => Number(String(t).replace(/[^\d]/g, ''));
        check(r.once.paid > 0 && Math.abs(num(r.once.lab) - Math.round(r.once.paid)) <= 1 && /Вы перевели/.test(r.once.rec), '5. разовое: сумма на кнопке = списание, запись', r.once);
        check(r.m && r.line && Math.abs(r.line.v - r.m.amt) < .5, '5. ежемесячный перевод — строка «Пожертвование · …» в «Финансах»', { m: r.m, line: r.line });
        const d1 = (r.f1.F || []).map((f, i) => f - r.f1.fact[i]);
        check(d1.length === 6 && d1.every(d => Math.abs(d) <= 2) && r.tot6 > 0, '5. прогноз = факт с ежемесячным переводом (разница ' + d1.join(', ') + ')', r.f1);
        const L18 = r.long || [];
        check(L18.length === 18 && L18.every(x => x.line === x.paid) && L18.some(x => x.paid > 0) && L18.some(x => x.line === 0), '5. упор в запас: 18 месяцев с почти пустым счётом, образ жизни ' + r.level + ' — строка месяца = перевод, при нехватке пропуск (' + L18.map(x => x.paid).join(', ') + ')', L18);
        check(r.stop && !r.after, '5. «Остановить перевод» — перевода больше нет');
        check(!r.bad.length, '5. NaN и бесконечностей нет', r.bad);
      }
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Проверка: питомец по завещанию не переходит к продолжателю (274, 275.63) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f', seed: 27586 });
      const r = await ev(pg, ([setup, die]) => {
        const out = {};
        const { P, a, b, F } = eval('(' + setup + ')')();
        s.properties = []; s.housing.occupant = P.id;
        const pet = { id: 'pet27586', kind: 'dog', name: 'Бим', alive: true, age: 4, notes: [], gender: 'm' }; s.pets.push(pet);
        s.will27582 = { rows: [{ who: a.id, parts: 1 }], charity: { parts: 0, fund: 'kids' }, home: null, biz: null, pets: a.id, t: s.clock.ticks, cc: 'de' };
        window.save = __save0; if (__flush0) window.flushSave264 = __flush0;
        eval('(' + die + ')')(); save(); if (typeof flushSave264 === 'function') flushSave264();
        const aid = a.id;
        out.ok = continueAs274(P.id);
        out.inHome = (s.pets || []).some(p => p.id === 'pet27586');
        const rec = (s.estates58?.pets || []).find(x => x.pet?.id === 'pet27586');
        out.owner = rec?.owner; out.status = rec?.status; out.aid = aid;
        out.notes = (rec?.pet?.notes || []).slice(-2);
        return out;
      }, [setup.toString(), die.toString()]);
      if (r.error) check(false, '6. сценарий', r);
      else check(r.ok !== false && !r.inHome && r.owner === r.aid && r.status === 'owned' && !r.notes.some(n => /остался дома|живёт дома, с вами/.test(n)), '6. продолжение за супруга: питомец по завещанию остаётся у дочери, одна заметка', r);
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7–9. Доли в жилье в превью; делить нечего; порог перевода в прогнозе ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27587 });
      const r = await ev(pg, ([setup, die]) => {
        const out = {};
        const { P, a, b, F } = eval('(' + setup + ')')();
        // 7. Доля 274 в общем доме (пометка share274 = true) и доля в доме родни — по записям estates58.
        s.properties = [];
        const price = Math.round(c().cost * 5);
        const A = addNPCProperty58(a, { id: 'shared27587', price, country: s.country, city: residenceCity(), kind: 'flat', title: 'Квартира' }, { player: .5, [a.id]: .5 }, 'test');
        s.properties.push({ id: 'shared27587', price, country: s.country, city: residenceCity(), kind: 'flat', title: 'Квартира', familyRecord58: A.id, share274: true });
        const B2 = addNPCProperty58(b, { id: 'kin27587', price, country: s.country, city: residenceCity(), kind: 'house', title: 'Дом' }, { player: .3, [b.id]: .7 }, 'test');
        const E = estateNow27582(), v = typeof propertyValue === 'function' ? propertyValue({ price, country: s.country }) : price;
        out.Vh = E.Vh; out.expect = v * .5 + assetValue58(B2) * .3;
        // 8. Долги больше имущества: строки «По завещанию: .» нет, наследники не вычищены.
        estates58().assets = estates58().assets.filter(x => x !== A && x !== B2); s.properties = [];
        s.will27582 = { rows: [{ who: F.id, parts: 2 }], charity: { parts: 1, fund: 'kids' }, home: null, biz: null, pets: null, t: s.clock.ticks, cc: 'es' };
        s.cash = 0; s.debts.push({ id: 'debt27587', type: 'bank', balance: c().cost * 3, monthly: 10, rate: .05, country: s.country });
        eval('(' + die + ')')();
        const q = estates58().cases.find(q => q.person === 'player');
        out.ending = s.ending; out.heirs = (q?.heirs || []).length;
        out.note = q && typeof inheritanceNote274 === 'function' ? inheritanceNote274(q, F.id) : '';
        out.bad = __bad();
        return out;
      }, [setup.toString(), die.toString()]);
      if (r.error) check(false, '7–8. сценарий', r);
      else {
        check(Math.abs(r.Vh - r.expect) < 1, '7. превью: доля 274 (½ дома) и доля в доме родни (30%) — по записям estates58 (' + Math.round(r.Vh) + ' ≈ ' + Math.round(r.expect) + ')', r);
        check(!/По завещанию: \./.test(r.ending) && !/По завещанию/.test(r.ending) && r.heirs > 0 && !/не входит в круг/.test(r.note), '8. делить нечего: без «По завещанию: .», наследники остаются', r);
        check(!r.bad.length, '7–8. NaN нет', r.bad);
      }
      check(!errors.length, '7–8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'es', gender: 'f', seed: 27588 });
      const r = await ev(pg, () => {
        const out = {};
        __adult({ age: 40, cashK: 3, salary: .45 });
        render(); __close();
        charityMenu27582();
        const mlab = __labels().filter(l => /^Каждый месяц · /.test(l))[2];
        __click(new RegExp('^' + mlab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')); __close();
        const m = s.charity27582.m, thr = m.amt + reserve27582();
        /* 275.83: остаток держится выше месячных расходов — месяц не уводит счёт в минус (долг bill32, min(v, cash)),
           а линейный прогноз уводит: спад без перевода d0 подбирается зарплатой около ⅔ перевода. */
        let F0 = null, d0 = 0;
        for (let i = 0; i < 8; i++) {
          s.cash = c().cost * 2; F0 = forecast27514(6); d0 = (F0[0].cash - F0[5].cash) / 5 - m.amt;
          if (d0 >= m.amt * .3 && d0 <= m.amt * 1.2) break;
          s.job.salary = Math.max(0, Math.round(s.job.salary + (d0 - m.amt * .7) * 12 / .7));
        }
        out.d0 = d0;
        const step = (F0[0].cash - F0[5].cash) / 5; out.step = step;
        s.cash = thr + Math.max(step, m.amt) * 2.5; decide27582();
        // Что прогноз думает о переводе каждого месяца: запись вызовов due27582 по тику.
        const pred = {}, base = due27582;
        window.due27582 = function () { const v = base(); if (Number.isFinite(at27514Cash) || true) pred[s.clock.ticks] = v; return v; };
        const F = forecast27514(6); window.due27582 = base;
        const T0 = s.clock.ticks, fact = [], cash = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 1; k <= 6; k++) { const t0 = s.charity27582.tot.es || 0; __month(); fact.push(Math.round((s.charity27582.tot.es || 0) - t0)); cash.push(Math.round(s.cash)); } } finally { Math.random = rand; }
        out.pred = []; for (let k = 1; k <= 6; k++) out.pred.push(Math.round(pred[T0 + k] ?? -1));
        out.fact = fact; out.F = F.map(f => Math.round(f.cash)); out.cash = cash; out.thr = Math.round(thr);
        return out;
      });
      if (r.error) check(false, '9. сценарий', r);
      else check(Math.min(...r.cash) > 0, '9. остаток не уходит в минус (' + r.cash.join(', ') + ')', r);
      if (!r.error) check(r.pred.join() === r.fact.join() && r.fact.some(x => x > 0) && r.fact.some(x => x === 0), '9. у порога: прогноз решает о переводе каждого месяца так же, как месяц (прогноз ' + r.pred.join(', ') + ' · факт ' + r.fact.join(', ') + ')', r);
      check(!errors.length, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
