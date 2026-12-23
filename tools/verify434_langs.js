// Проверки сборки 434 «Языки: хвосты» (fixes434-data.js, fixes434.js и точечные правки).
//   node tools/verify434_langs.js            — с индексом цен 294
//   INF=off node tools/verify434_langs.js    — без индекса
//   BASE=1 — index.html без fixes434*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__fix434On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes434(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['fix434'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true;  }, flags);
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
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
// Эмигрант: родной русский, живёт в Германии, немецкий A1, французский B2 со школы (не в ходу).
const EXTRA = () => {
  window.__emig = (o = {}) => {
    __adult({ age: o.age || 32 });
    const x = path16(); s.birthCountry = 'ru'; x.native = ['ru'];
    x.languages = { ru: 6, de: o.de ?? 1.4, fr: o.fr ?? 4.2, en: o.en ?? 2.2 };
    s.job.language = o.job || 'de';
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    __close();
  };
};

(async () => {
  console.log((BASE ? 'BASE: без fixes434' : 'код: fixes434') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('fixes434-data.js') > at('fixes430.js') && at('fixes434.js') > at('fixes434-data.js') && at('fixes434.js') < at('fixes27590-data.js'), '0. fixes434-data.js и fixes434.js — после fixes430, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes434.js') && assets.includes('fixes434-data.js'), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 281 && !!bm && +bm[1] >= 434 && !!lm && lm[1] === cm[1], '0. кэш 317.281+ и build414 — 434+', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    for (const f of ['language-clubs53.js', 'school-languages73.js'])
      { const m = ix.match(new RegExp('src="' + f.replace('.', '\\.') + '\\?v=(\\d+)')); check(!!m && +m[1] >= 434, '0. ?v=434+ у ' + f, m && m[0]); }
    const code = fs.readFileSync(path.join(ROOT, 'fixes434.js'), 'utf8');
    const ast = acorn.parse(code, { ecmaVersion: 2022 });
    check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. верхних let/var нет (проба 351)');
    check(!/Math\.random\(\)/.test(code), '0. fixes434.js не зовёт Math.random()');
    check(/'fixes434-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes434-data.js — в LIVE_DATA text_audit');
    check(/fixes434: 434/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.fixes434 = 434');
    const txt = fs.readFileSync(path.join(ROOT, 'language-clubs53.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'school-languages73.js'), 'utf8');
    check(!/Изученное в школе сохраняется|выученные языки сохраняются/.test(txt), '1. тексты больше не обещают вечного знания');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4341, flags: [], index });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => { __emig(); for (let i = 0; i < 30; i++) __month(); const sv = s.savedAt; delete s.savedAt; const out = SNAP(); s.savedAt = sv; return out; });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = await run(INDEX0);
      if (typeof A.r === 'string' && typeof B.r === 'string' && A.r !== B.r) { const a = JSON.parse(A.r), b = JSON.parse(B.r), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); note('1. разница: ' + out.join(' | ')); }
      check(typeof A.r === 'string' && A.r === B.r, '1. без __fix434On — s побайтово как без файлов (30 мес.)', [A.r && A.r.error, B.r && B.r.error]);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [A.errors, B.errors]);
    }
    // ---------- 2. Язык среды ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4342 });
      const r = await ev(pg, () => ({
        de: envLang434('life', 'de', 'Берлин'), bcn: envLang434('life', 'es', 'Барселона'), mtl: envLang434('life', 'ca', 'Монреаль'),
        tor: envLang434('life', 'ca', 'Торонто'), kz: envLang434('docs', 'kz', null), cad: envLang434('docs', 'ca', null), work: envLang434('work', 'kz', 'Алматы')
      }));
      check(!r.error && r.de.join() === 'de' && r.bcn[0] === 'cat' && r.bcn.includes('es') && r.mtl[0] === 'fr' && r.mtl.includes('en') && r.tor.join() === 'en', '2. язык быта: Берлин — немецкий, Барселона — каталанский и испанский, Монреаль — французский и английский, Торонто — английский', r);
      check(!r.error && r.kz.join() === 'kk,ru' && r.cad.join() === 'en,fr' && r.work.includes('ru'), '2. язык документов: Казахстан — казахский и русский, Канада — английский и французский', r);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Забывание ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4343 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __emig(); __month();
        const z = s.lang434, snap = z && z.t0 != null && ['ru', 'de', 'fr', 'en'].every(l => z.L[l] && z.L[l].t === s.clock.ticks);
        const fr0 = path16().languages.fr;
        for (let i = 0; i < 30; i++) __month();
        const fr30 = path16().languages.fr;
        z.L.fr.t = s.clock.ticks - 40; z.L.en.t = s.clock.ticks - 40;
        for (let i = 0; i < 12; i++) __month();
        const fr42 = path16().languages.fr, en42 = path16().languages.en;
        // Долго без практики — не ниже пика × 0,65.
        z.L.fr.t = -999; path16().languages.fr = z.L.fr.pk * .65 + .03; for (let i = 0; i < 6; i++) __month();
        const frLow = path16().languages.fr;
        const html = languagesView16();
        return { snap, fr0, fr30, fr42, en42, de: path16().languages.de, ru: path16().languages.ru, frLow, pk: z.L.fr.pk, use: { de: use434('de'), ru: use434('ru'), fr: use434('fr') }, html: html.slice(html.indexOf('lang434')), bad: __bad() };
      });
      note('3. ' + JSON.stringify(r).slice(0, 600));
      check(!r.error && r.snap, '3. первый месяц — снимок: все языки как недавние', r);
      check(!r.error && Math.abs(r.fr30 - r.fr0) < 1e-9, '3. 30 месяцев без практики — ещё не забывается', r);
      check(!r.error && r.fr42 < r.fr30 - .1 && r.en42 < 2.2, '3. дольше трёх лет без практики — французский и английский сползают', r);
      check(!r.error && r.ru === 6 && r.use.ru === 'native' && r.use.de === 'env', '3. родной не забывается, немецкий в Германии — в ходу', r);
      check(!r.error && r.frLow >= r.pk * .65 - 1e-6, '3. не ниже пика × 0,65', r);
      check(!r.error && Math.abs(r.frLow - r.pk * .65) < 1e-6, '3. сползает до пика × 0,65 и останавливается', r);
      check(!r.error && /Как держатся языки/.test(r.html) && /спит с/.test(r.html) && /в ходу/.test(r.html), '3. «Языки»: «в ходу» и «спит с …»', r.html && r.html.slice(0, 400));
      check(!r.error && !(r.bad || []).length, '3. без NaN', r.bad);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Бюрократия и круг ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4344 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __emig({ de: 1.4 }); __month();
        const t1 = task16('pathPermit', 'x', 3, { country: 'de' }, 0);
        path16().languages.de = 3.2;
        const t2 = task16('pathPermit', 'y', 3, { country: 'de' }, 0);
        s.clock.tasks = s.clock.tasks.filter(t => t !== t1 && t !== t2);
        path16().languages.de = 1.4;
        let mig = 0; const N = 40;
        for (let i = 0; i < N; i++) { const p = socialPerson115('Знакомый', 30, 'de', residenceCity(), 'local'); s.people.push(p); if (p.birthCountry === 'ru') mig++; }
        path16().languages.de = 4.5; let mig2 = 0;
        for (let i = 0; i < N; i++) { const p = socialPerson115('Знакомый', 30, 'de', residenceCity(), 'local'); s.people.push(p); if (p.birthCountry === 'ru') mig2++; }
        path16().languages.de = 0.2;
        const t3 = task16('workRenew45', 'z', 3, { application: 'nope' }, 2), t4 = task16('studyRenew68', 'z', 2, { application: 'nope' }, 0);
        const ap = { id: 'ap434', kind: 'study', country: 'de', status: 'submitted' }; path16().permitApplications.push(ap);
        const t5 = task16('pathPermit', 'v', 3, { application: 'ap434' }, 0);
        const card = typeof relocationCard68 === 'function' ? String(relocationCard68({ kind: 'work', id: 'x', country: 'de' }) || '') : '';
        s.clock.tasks = s.clock.tasks.filter(t => ![t3, t4, t5].includes(t)); path16().permitApplications.pop();
        s.job.subject26 = 'english'; s.job.language = 'de'; const teach = use434('en'); s.job.subject26 = null;
        return { d1: t1.duration, d2: t2.duration, d3: t3.duration, d4: t4.duration, d5: t5.duration, mig, mig2, teach, about: about434(1) + '|' + about434(2), card: /пять календарных месяцев/.test(card) || !/календарн/.test(card) };
      });
      note('4. ' + JSON.stringify(r));
      check(!r.error && r.d1 === 4 && r.d2 === 3, '4. немецкий A1 — разрешение на месяц дольше, B1 — как было', r);
      check(!r.error && r.d3 === 3 && r.d4 === 2 && r.d5 === 3, '4. продления (рабочее, учебное) и учебная виза — без удлинения', r);
      check(!r.error && r.teach === 'work' && r.about === 'месяца|двух месяцев' && r.card, '4. учитель английского — английский в ходу; «около месяца», «около двух месяцев»; карточка переезда — правдивый срок', r);
      check(!r.error && r.mig >= 16 && r.mig2 <= 4, '4. язык ниже B1 — новые знакомые чаще из вашей страны', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 5. Семейный язык детей ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 4345 });
      await pg.evaluate(EXTRA);
      const r = await ev(pg, () => {
        __emig(); const A = __kid(5, 'f'), B = __kid(8, 'm'); A.country = B.country = 'de';
        __month();
        const a0 = (A.lang434 || {}).ru;
        B.country = 'fr'; B.city18 = (cities.fr || [])[0]; B.lang434 = { ru: 3 };
        for (let i = 0; i < 12; i++) __month();
        const C = __kid(9, 'f'); C.country = 'ru'; C.city18 = (cities.ru || [])[0]; C.lang434 = { ru: 3 };
        for (let i = 0; i < 6; i++) __month();
        return { c6: C.lang434.ru, a0, a12: (A.lang434 || {}).ru, b12: (B.lang434 || {}).ru, kl: kidLangs422(A).ru, html: languagesView16().includes('дома') };
      });
      note('5. ' + JSON.stringify(r));
      check(!r.error && r.a12 > r.a0 && r.a12 <= 4 && r.kl === r.a12, '5. ребёнок за границей, живёт с вами — держит русский (kidLangs422 его видит)', r);
      check(!r.error && r.b12 < 3, '5. ребёнок, который живёт не с вами, — теряет семейный язык', r);
      check(!r.error && r.html, '5. «Языки» — строка о детях', r);
      check(!r.error && r.c6 === 3, '5. ребёнок там, где семейный язык — язык быта, его не теряет', r);
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
