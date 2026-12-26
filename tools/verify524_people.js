// Проверки сборки 524 «Здоровье и смерть людей мира по стране и полу» (people524-data.js, people524.js).
//   node tools/verify524_people.js            — с индексом цен 294
//   INF=off node tools/verify524_people.js    — без индекса
//   BASE=1 — index.html без people524*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__people524On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="people524(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['people524'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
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
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
const { execFileSync } = require('child_process');

(async () => {
  console.log((BASE ? 'BASE: без people524' : 'код: people524') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение, правила, стенд ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('people524-data.js') > at('grey513.js') && at('people524.js') > at('people524-data.js') && at('people524.js') < at('fixes27590-data.js'), '0. people524-data.js и people524.js — после последних сборок, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['people524.js', 'people524-data.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const ver = require('./lib/ver454');
    check(ver.cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 386) && ver.dv(ix, 386), '0. кэш и ?v director277-data.js — 317.386+');
    for (const f of ['people524.js', 'people524-data.js']) {
      const code = fs.readFileSync(path.join(ROOT, f), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
      check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. ' + f + ': верхних let/var нет (проба 351)');
    }
    { const c = fs.readFileSync(path.join(ROOT, 'people524.js'), 'utf8').replace(/pao524[^]*?\n\}\n/, '');
      check(!/Math\.random\(\)/.test(c), '0. people524.js сам Math.random не зовёт (кроме копии parentAnnualOutcome143 — тот же бросок)'); }
    check(+((/people524:\s*(\d+)/.exec(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8'))||[])[1]||0) >= 524, '0. LATE.people524 не меньше 524');
    check(/LIVE_DATA = \{[^}]*'people524-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. people524-data.js — в LIVE_DATA');
    check(/(Текущая сборка —|до неё) 524/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. CLAUDE.md: 524 в верхней строке');
    { // pao524 — копия parentAnnualOutcome143 из events54.js с множителем F: при F=1 текст функции тот же
      const strip = t => t.replace(/\s+/g, '').replace(/\*F/g, '').replace(/[()]/g, '');
      const orig = fs.readFileSync(path.join(ROOT, 'events54.js'), 'utf8').match(/function parentAnnualOutcome143\(p\)\{[^]*?\n\}\n/)[0].replace('function parentAnnualOutcome143(p)', '');
      const mine = fs.readFileSync(path.join(ROOT, 'people524.js'), 'utf8').match(/function pao524\(p, F\) \{[^]*?\n\}\n/)?.[0].replace('function pao524(p, F) ', '') || '';
      check(!!mine && strip(orig) === strip(mine), '0. pao524 — та же parentAnnualOutcome143 (без множителя)');
    }
    if (!BASE) {
      let ok = true, out = '';
      try { out = execFileSync('node', [path.join(__dirname, 'people524_bench.js')], { env: { ...process.env, N: '1500' } }).toString(); } catch (e) { ok = false; out = String(e.stdout || e); }
      check(ok, '0. стенд: средний возраст смерти доживших до 16 — цель 409 у всех стран и полов', out.split('\n').slice(-3).join(' '));
    }
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов; с флагом — мир живёт ----------
    {
      const run = async (index, flags) => {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5241, gender: 'f', flags, index });
        const r = await ev(pg, () => {
          __grow(52); for (const p of s.people) if (p.age >= 60) p.age += 18;
          for (let i = 0; i < 36; i++) __month();
          return { snap: SNAP(), dead: s.people.filter(p => !p.alive).length, bad: __bad(), z: s.people524 || null };
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES, []), B = BASE ? A : await run(process.env.SAME ? NOFILES : INDEX0, []);
      check(!A.r.error && !B.r.error && A.r.snap === B.r.snap, '1. без window.__people524On — s побайтово как без файлов 524 (36 мес., пожилая родня)', A.r.error || B.r.error || __safe(A, B));
      const C = await run(INDEX0, ['people524']);
      check(!C.r.error && C.r.z && C.r.z.y0 === C.r.z.y0 && C.r.dead > 0 && !C.r.bad.length, '1. с флагом — состояние s.people524, люди умирают, без NaN', C.r.error || C.r);
      check(!A.errors.length && !B.errors.length && !C.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors, ...C.errors]);
    }
    // ---------- 2. Риск по стране и полу, тот же бросок ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5242, gender: 'm' });
      const r = await ev(pg, () => {
        const o = {}; const P = (cc, g, age, role = 'Знакомый') => ({ id: 'x' + cc + g + age, country: cc, gender: g, age, role, bio27: { health: 80 } });
        o.w = typeof w524 === 'function' ? w524() : null;
        const f = cc => [mortalityAnnual54(P(cc, 'm', 75)), mortalityAnnual54(P(cc, 'f', 75))];
        o.ru = f('ru'); o.jp = f('jp'); o.ke = f('ke');
        o.kid = [mortalityAnnual54(P('ke', 'f', 10)), mortalityAnnual54(P('jp', 'f', 10))];
        o.noCc = mortalityAnnual54({ age: 75, bio27: { health: 80 } });
        o.player = mortalityAnnual54({ id: 'player', age: 75, country: 'ke', gender: 'm' });
        o.sick = mortalityAnnual54({ ...P('jp', 'f', 75), bio27: { health: 20 } }) / mortalityAnnual54(P('jp', 'f', 75));
        // бросок: у не-родителя parentAnnualOutcome143 тратит ровно один Math.random
        const stop = __rand(); parentAnnualOutcome143(P('ke', 'm', 75)); parentAnnualOutcome143(P('jp', 'f', 30)); o.draws = stop();
        // болезни родителей по стране
        o.ill = [ill524({ country: 'jp' }), ill524({ country: 'ru' }), ill524({ country: 'ke' }), ill524({ country: 'xx' })];
        o.pao = typeof PAO524 !== 'undefined' && PAO524 === true;
        // прогоны: средний возраст смерти доживших до 16 — тем же mortalityAnnual54
        const R = seeded269(77); const mean = (cc, g) => { let sum = 0, n = 3000; for (let i = 0; i < n; i++) { let x = 16; for (;;) { x++; if (x > 111 || R() < mortalityAnnual54(P(cc, g, x))) break; } sum += x; } return sum / n; };
        o.mc = { jpf: mean('jp', 'f'), jpm: mean('jp', 'm'), rum: mean('ru', 'm'), kem: mean('ke', 'm') };
        o.T = { jpf: target409('jp', 'f'), jpm: target409('jp', 'm'), rum: target409('ru', 'm'), kem: target409('ke', 'm') };
        render(); const a = SNAP(); render(); mortalityAnnual54(P('ru', 'm', 70)); o.pure = a === SNAP();
        return o;
      });
      check(!r.error && r.w === 1, '2. новая жизнь — новые риски сразу (w524 = 1)', r.error || r.w);
      check(!r.error && r.ru[0] > r.ru[1] && r.jp[0] > r.jp[1] && r.ke[0] > r.ke[1], '2. в 75 лет мужчины умирают чаще женщин', r);
      check(!r.error && r.jp[1] < r.ru[1] && r.ru[1] < r.ke[1] && r.jp[0] < r.ru[0], '2. в Японии реже, чем в России, в Кении чаще', r);
      check(!r.error && r.kid[0] === r.kid[1] && r.noCc === r.kid[0] * 0 + r.noCc && r.player > 0, '2. до 17 лет — прежняя таблица у всех стран', r.kid);
      check(!r.error && Math.abs(r.sick - 1.4) < 1e-9, '2. плохое здоровье человека — риск ×1,4, как было', r.sick);
      check(!r.error && r.draws === 2, '2. у не-родителя бросок тот же — один Math.random', r.draws);
      check(!r.error && r.pao, '2. до 524 parentAnnualOutcome143 никто не оборачивал — копия pao524 включена (PAO524)', r.pao);
      check(!r.error && r.ill[0] < 1 && r.ill[1] > 1 && r.ill[2] > r.ill[1] && r.ill[2] <= 1.3 && r.ill[3] === 1, '2. болезни пожилых: в Японии реже, в России и Кении чаще, в пределах', r.ill);
      check(!r.error && Object.keys(r.T).every(k => Math.abs(r.mc[k] - r.T[k]) < 1.2), '2. прогон в игре: средний возраст смерти доживших до 16 ≈ цель 409', r.error || [r.mc, r.T]);
      check(!r.error && r.mc.jpf > r.mc.jpm + 4 && r.mc.jpm > r.mc.rum + 8, '2. японки дольше японцев, японцы дольше россиян', r.mc);
      check(!r.error && r.pure, '2. расчёт и отрисовка не пишут в s');
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Старое сохранение и продолжение — без скачка ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 5243, gender: 'm' });
      const r = await ev(pg, () => {
        const o = {}; const P = { id: 'y1', country: 'jp', gender: 'f', age: 80, role: 'Знакомый', bio27: { health: 80 } };
        delete s.people524; o.w0 = w524();
        const base = (() => { const k = s.people524; delete s.people524; const v = mortalityAnnual54(P); if (k) s.people524 = k; return v; })();
        __month(); o.z = s.people524 && s.people524.y0; o.w1 = w524(); o.r1 = mortalityAnnual54(P); o.base = base;
        s.year += 2; o.w2 = w524(); o.r2 = mortalityAnnual54(P);
        s.year += 10; o.w3 = w524(); o.r3 = mortalityAnnual54(P); o.full = rate524('jp', 'f', 80);
        s.year -= 12;
        // продолжение 274: мир прежней жизни — с её ступенью; прежняя без 524 — с года продолжения
        const keepB = B524.transformLife274; B524.transformLife274 = () => 'ok';
        const F1 = { year: 2050 }, F2 = { year: 2050 };
        transformLife274(F1, { people524: { v: 524, y0: 2001 } }); transformLife274(F2, {});
        B524.transformLife274 = keepB; o.F1 = F1.people524; o.F2 = F2.people524;
        return o;
      });
      check(!r.error && r.w0 === 0 && r.z && r.w1 === 0 && Math.abs(r.r1 - r.base) < 1e-12, '3. старое сохранение: в первый месяц риск прежний', r.error || r);
      check(!r.error && r.w2 > 0 && r.w2 < 1 && r.r2 < r.base && r.r2 > r.full, '3. через 2 года — между прежним и новым', r);
      check(!r.error && r.w3 === 1 && Math.abs(r.r3 - r.full) < 1e-12, '3. через 12 лет — новый целиком', r);
      check(!r.error && r.F1 && r.F1.y0 === 2001 && r.F2 && r.F2.y0 === 2050, '3. продолжение 274: ступень прежней жизни или постепенно с года продолжения', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 4. Родители героя-ребёнка — прибавка вполовину (сирот меньше) ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'za', seed: 5244, gender: 'f', age: '0' });
      const r = await ev(pg, () => {
        const o = {}; const P = (role, cc, g, age, id) => ({ id: id || ('z' + role + cc + g + age), country: cc, gender: g, age, role, bio27: { health: 80 } });
        const keep = s.age; s.age = 10;
        const base = q => { const k = s.people524; delete s.people524; const v = mortalityAnnual54(q); s.people524 = k; return v; };
        const fa = P('Отец', 'za', 'm', 42), stranger = P('Знакомый', 'za', 'm', 42), jpMa = P('Мать', 'jp', 'f', 45);
        o.k = cfg524.kid && cfg524.kid.k; o.r = base(fa); o.n = rate524('za', 'm', 42);
        o.father = mortalityAnnual54(fa); o.stranger = mortalityAnnual54(stranger); o.jp = mortalityAnnual54(jpMa); o.jpN = rate524('jp', 'f', 45);
        s.family17 = s.family17 || {}; const c0 = s.family17.care136; s.family17.care136 = { ...(c0 || {}), caregiverId: 'zgran' };
        o.carer = mortalityAnnual54(P('Бабушка', 'za', 'm', 42, 'zgran')); if (c0) s.family17.care136 = c0; else delete s.family17.care136;
        s.age = 18; o.adult = mortalityAnnual54(fa); s.age = keep;
        return o;
      });
      check(!r.error && r.k > 0 && r.k < 1 && Math.abs(r.father - (r.r + (r.n - r.r) * r.k)) < 1e-12 && r.father < r.n && r.father > r.r, '4. герою 10 лет: отцу в ЮАР — прежний риск + половина прибавки', r.error || r);
      check(!r.error && Math.abs(r.carer - r.father) < 1e-12, '4. опекуну (care136) — так же', r);
      check(!r.error && Math.abs(r.stranger - r.n) < 1e-12 && Math.abs(r.adult - r.n) < 1e-12, '4. чужим людям и родителям взрослого героя — новый риск целиком', r);
      check(!r.error && Math.abs(r.jp - r.jpN) < 1e-12, '4. где новый риск ниже прежнего (мать в Японии) — новый', r);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
function __safe(A, B) { if (!A.r.snap || !B.r.snap) return ''; const a = JSON.parse(A.r.snap), b = JSON.parse(B.r.snap), out = []; const walk = (x, y, p) => { if (out.length > 6 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; }
