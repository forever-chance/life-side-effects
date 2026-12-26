// Проверки сборки 449 «События каталога I» (events449.js): почти мёртвые события каталога, у которых причина —
// условие или привязка: E0037 и E0038 по новым увлечениям, E0031 и E0038 подросткам, E0040 → E0036/E0039 — рисование
// и театр, E0092 от четырёх встреч, E0095 без клуба, E0081 у молодой собаки. Частота — до и после (BASE=1).
//   node tools/verify449_events.js            — с индексом цен 294
//   INF=off node tools/verify449_events.js    — без индекса
//   BASE=1 — index.html без events449*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__ev449On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="events449(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['fix425', 'ev449'], index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true; window.__auto325Lvl = flags.includes('char382') ? 'some' : undefined; }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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
const EXTRA = () => {
  window.__mon = () => { __month(); };
  window.__friend = (bond = 70) => { const p = __person('Друг', bond, s.age, 'f'); p.role = 'Друг'; p.country = s.country; p.social17 = { meetings: 8, circles: ['work:x449'], last: s.clock.ticks }; return p; };
  window.__force = v => { const R = Math.random; Math.random = () => v; return () => { Math.random = R; }; };
  window.__clearCat = () => { const f = catalogState245(); f.events = []; f.cooldowns = {}; f.lastOffer = {}; };
  // Частота: сколько раз событие предлагается за N месяцев (тик идёт, окна и откаты не копятся).
  window.__rate = (id, N = 240) => { let n = 0; const st = catalogState245(); const t0 = s.clock.ticks; const R = Math.random; let x = 449; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
    try { for (let i = 0; i < N; i++) { s.clock.ticks = t0 + i; st.events = []; st.cooldowns = {}; st.lastMonth = -1; catalogMonth245(); if (st.events.some(q => q.event === id)) n++; } } finally { Math.random = R; s.clock.ticks = t0; st.events = []; st.cooldowns = {}; }
    return n; };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без events449*.js' : 'код: events449.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('events449.js'), d = order.indexOf('events449-data.js'), f = order.indexOf('fixes27590.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && j < f && j > order.indexOf('fixes425.js') && j > order.indexOf('fixes2739.js') && ORD.tail(order, j, f), '0. events449-data.js и events449.js — после fixes425 и fixes2739, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('events449.js') && off.includes('events449-data.js'), '0. offline-assets.json: файлы есть');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 309), '0. кэш 317.309 и новее');
      check(BASE || /name:'(?:(449|4[5-9]\d)|[5-9]\d\d)',title:'[^']+',cache:'317\.(309|3[1-9]\d|[4-9]\d\d)'/.test(fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8')), '0. build414 — 449 и новее');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'events449.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /События каталога I с 449/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-449.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/events/catalog-449.md')), '0. CLAUDE.md, CHANGES-449.txt и таблица событий');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['fix425'], index, country: 'de' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __adult({ age: 30 }); const fr = __friend();
          s.hobbies = s.hobbies || {}; for (const k of ['music', 'art', 'theatre', 'literature']) s.hobbies[k] = { interest: 80, sessions: 6, skill: 30 };
          for (let i = 0; i < 24; i++) { for (const it of decisionItems24().filter(x => x?.ref?.kind === 'catalog245')) { try { openDecision24('catalog245', it.ref.id); const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); } catch (e) {} __close(); } __mon(); }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), sup: typeof supplies250 !== 'undefined' ? supplies250.music : 'нет' };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && a.r.sup === undefined, '1. флаг выключен: s побайтово как без events449*.js (24 мес., увлечения и друг)', a.r.error || b.r.error || 'diff');
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(EXTRA);
    const freq = [];

    // ---------- 2. E0037 и E0038 — по новым увлечениям ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat();
        s.hobbies = { music: { interest: 80, sessions: 6, skill: 30 }, literature: { interest: 70, sessions: 5, skill: 20 } };
        const out = { e37: eligiblePractice250('E0037', 'music'), e38: eligiblePractice250('E0038', 'literature'), r37: __rate('E0037') };
        { const keep = s.hobbies; s.hobbies = { literature: keep.literature }; out.r38 = __rate('E0038'); s.hobbies = keep; }
        const q = catalogOffer245('E0037', { hobby: 'music' }); out.off = !!q;
        if (q) { out.label = workshopLabel249(q); out.text = extraText27522(q);
          let back = __force(0); catalogChoice245(q.id, 'E0037_C01'); back();
          s.cash = c().cost; catalogChoice245(q.id, 'acceptTerms'); out.sup = s.hobbies.music.supply250 === q.id; out.det = practiceDetails250('music'); }
        __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 700));
      freq.push(['E0037 · музыка', r.r37], ['E0038 · литература', r.r38]);
      check(!r.error && r.e37 === true && r.e38 === true, '2. E0037 с музыкой и E0038 с литературой — подходят (было — нет)', r);
      check(!r.error && (BASE || r.off && /Струны/.test(r.label || '') && /струн/.test(r.text || '')), '2. E0037: окно про струны', r);
      check(!r.error && (BASE || r.sup && /Струны/.test(r.det || '')), '2. купленный материал — на следующее занятие', r);
      check(!r.error && r.r37 > 0 && r.r38 > 0, '2. события приходят (за 240 мес.)', r);
    }

    // ---------- 3. Подростки: E0031 и E0038 с 14 лет ----------
    {
      const r = await ev(pg, () => {
        __grow(15); s.job = null; __clearCat(); s.cash = 0;
        s.hobbies = { music: { interest: 80, sessions: 6, skill: 30 } };
        const out = { r31: __rate('E0031'), r38: __rate('E0038') };
        const b = typeof teenBind449 === 'function' ? teenBind449('E0031') : null;
        const q = b && catalogOffer245('E0031', b); out.off = !!q; out.valid = q && catalogValid245(q);
        if (q) { try { openDecision24('catalog245', q.id); out.win = __modal(); } catch (e) { out.err = String(e); } __close(); }
        __clearCat(); __grow(13); out.r13 = __rate('E0031', 120); __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 700));
      freq.push(['E0031 · подросток 15', r.r31], ['E0038 · подросток 15', r.r38]);
      check(!r.error && r.r31 > 0 && r.r38 > 0, '3. в 15 лет с увлечением приходят мастер-класс и смежная техника (было — с 18)', r);
      check(!r.error && (BASE || r.off && r.valid && /мастер-класс/i.test(r.win || '')), '3. окно мастер-класса открывается', r);
      check(!r.error && r.r13 === 0, '3. в 13 лет — нет', r.r13);
    }

    // ---------- 4. E0040 → E0036, E0039: рисование и театр ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat(); const fr = __friend();
        s.hobbies = { art: { interest: 80, sessions: 6, skill: 30 }, theatre: { interest: 80, sessions: 6, skill: 30 } };
        const out = { art: practiceEligible248('E0040', 'art'), th: practiceEligible248('E0040', 'theatre'), r40: __rate('E0040') };
        const q = catalogOffer245('E0040', { person: fr.id, hobby: 'art' }); out.off = !!q;
        if (!q) return out;
        out.text = extraText27522(q);
        let back = __force(0); catalogChoice245(q.id, 'E0040_C01'); back();
        for (let i = 0; i < 3 && q.status === 'scheduled'; i++) { s.clock.fatigue = 10; __mon(); }
        out.done = s.log.slice(0, 40).filter(e => /Совместн|фото/i.test(e.title + e.text)).map(e => e.title + ' | ' + e.text);
        __clearCat(); const b36 = workshopBinding249('E0036'); out.b36 = b36;
        const q36 = b36 && catalogOffer245('E0036', b36); out.t36 = q36 && extraText27522(q36);
        __clearCat(); const b39 = workshopBinding249('E0039'); const q39 = b39 && catalogOffer245('E0039', b39); out.t39 = q39 && extraText27522(q39);
        __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 900));
      freq.push(['E0040 · рисование и театр', r.r40]);
      check(!r.error && r.art === true && r.th === true && r.r40 > 0, '4. E0040 — рисование и театр подходят, событие приходит', r);
      check(!r.error && (BASE || /нарисовать серию/.test(r.text || '')), '4. текст E0040 — про рисунки', r.text);
      check(!r.error && (BASE || r.done && r.done.some(t => /рисунков готова к выставке/.test(t)) && !r.done.some(t => /фото/i.test(t))), '4. итог — серия рисунков, без фото', r.done);
      check(!r.error && (BASE || r.b36?.hobby === 'art' && /художников-любителей/.test(r.t36 || '') && /Раньше это занятие не приносило дохода/.test(r.t39 || '')), '4. конкурс и первый заказ — про рисунки', r);
    }

    // ---------- 5. E0092: давняя дружба от четырёх встреч ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 40 }); __clearCat();
        for (const p of s.people) if (p.role === 'Друг') p.role = 'Знакомый';
        const p = __person('Друг', 40, 40, 'm'); p.role = 'Друг'; p.social17 = { meetings: 4, circles: [], last: s.clock.ticks - 50, inactive: true };
        return { old: oldFriend248(p), r92: __rate('E0092') };
      });
      note(JSON.stringify(r));
      freq.push(['E0092 · четыре встречи', r.r92]);
      check(!r.error && r.old === true && r.r92 > 0, '5. друг с четырьмя встречами в прошлом — «бывший друг», событие приходит (было — от шести)', r);
    }

    // ---------- 6. E0095 без клуба ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat();
        for (const p of s.people) if (['Друг', 'Знакомый'].includes(p.role)) p.role = 'Коллега';
        const T = __friend(); const A = __friend(); A.role = 'Знакомый'; const B = __friend(); B.role = 'Знакомый';
        const out = { r95: __rate('E0095') };
        const b = typeof secretBind449 === 'function' ? secretBind449() : null; out.b = !!b;
        const q = b && catalogOffer245('E0095', b); out.off = !!q;
        if (!q) return out;
        out.text = extraText27522(q);
        openDecision24('catalog245', q.id); out.win = __modal(); __close();
        const back = __force(0); catalogChoice245(q.id, 'E0095_C02'); back();
        const fr = living(q.person); out.mem = (fr.memories || []).map(m => typeof m === 'string' ? m : m.text).slice(-3);
        __clearCat();
        return out;
      });
      note(JSON.stringify(r).slice(0, 900));
      freq.push(['E0095 · своя компания', r.r95]);
      check(!r.error && r.r95 > 0, '6. секрет друга приходит и без клуба (общий круг)', r);
      check(!r.error && (BASE || r.off && /просит никому не пересказывать/.test(r.text || '') && !/клуб/i.test(r.text || '') && !/В разговоре речь о человеке/.test(r.win || '')), '6. текст — без клуба, без служебной строки', r);
      check(!r.error && (BASE || r.mem && r.mem.some(m => /пересказали другим/.test(m)) && !r.mem.some(m => /В клубе/.test(m))), '6. память друга — без клуба', r.mem);
    }

    // ---------- 7. E0081: молодая собака учится сама ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat();
        const k = petKinds.dog; const p = { id: 'pet449', kind: 'dog', name: 'Бим', sex38: 'm', months: 18, withYou: 6, trait: k.traits[0], bond: 60, alive: true, life: 150, lastCare: -1, notes: [] };
        s.pets = [p]; try { petHousehold183(p); } catch (e) {}
        return { home: petAtHome183(p), r81: __rate('E0081'), old: (p.months = 90, __rate('E0081', 120)) };
      });
      note(JSON.stringify(r));
      freq.push(['E0081 · собака 1,5 года', r.r81]);
      check(!r.error && r.home && r.r81 > 0 && r.old === 0, '7. молодая собака дома: «освоил команду» приходит и без дрессировки; взрослая — нет', r);
    }

    console.log('\nЧастота за 240 мес. (контрольная жизнь, ответы не копятся): ' + freq.map(([k, v]) => k + ' ' + v).join(' · '));
    const bad = await ev(pg, () => __bad());
    check(Array.isArray(bad) && !bad.length, 'нет NaN и бесконечностей в s', bad);
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'сбой теста', String(e.stack || e).slice(0, 800)); }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
