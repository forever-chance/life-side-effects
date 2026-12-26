// Проверки сборки 527 «Праздники мигрантской семьи» (fest527-data.js, fest527.js, fest527-win.js).
//   node tools/verify527_fest.js            — с индексом цен 294
//   INF=off node tools/verify527_fest.js    — без индекса
//   BASE=1 — index.html без файлов 527: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, таблица на все происхождения игры.
//  1. Без window.__fest527On — s побайтово как без файлов 527.
//  2. Ребёнок: «Праздник дома» (школа) — окно в месяц праздника, число на кнопке = исход, запись.
//  3. Взрослый приезжий: «вдали от дома» — «Позвать местных друзей» = списание, звонок родне за границей.
//  4. Второе поколение: «Чей это праздник» — текст по оси trad и адаптации, «Поехать к родителям».
//  5. Когда праздника нет: местное происхождение, главный праздник страны, его месяц, пара 359; месяцы по лунному году.
//  6. Люди мира: «Праздник у друзей · Имя».
//  7. Семейные окна ждут друг друга, продолжение 274 снимает s.fest527.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fest527(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 527, gender = 'f', on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fest527On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    s.orientation = 'hetero';
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => {
      if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) { s.pending = []; while ($('#modal').open) closeModal(); }
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; while ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; p.orientation = 'hetero'; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = 65; } return p; };
    window.__kid = (age, gender, P) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P.id] };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__rent = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 6; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 4; s.workHours = 40; s.hoursJob = s.job.title; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money = (n = 6) => { const F = forecast27514(n); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) }; };
    window.__mark = () => (s.log || []).filter(e => /[{}|]/.test(String(e.title || '') + String(e.text || ''))).map(e => e.title + ': ' + String(e.text || '').slice(0, 80));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), p24 = order.indexOf('people524.js'), d = order.indexOf('fest527-data.js'), j = order.indexOf('fest527.js'), w = order.indexOf('fest527-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > p24 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fest527-data.js и fest527.js — после people524.js, перед fixes27590*.js', order.slice(p24, f90 + 1));
    check(BASE || w > 0 && w < g, '0. fest527-win.js — до gate277b.js');
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['fest527.js', 'fest527-data.js', 'fest527-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по порядку');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 396), '0. кэш life-offline-317.396 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 527, '0. build414 — сборка 527 и новее', b414 && b414[0]);
    check(BASE || /pendingClass277\.fest527='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 396), '0. director277-data.js: окно fest527, ?v=317.396 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'fest527-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'fest527-data\.js'/.test(TA), '0. fest527-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || +((/fest527:\s*(\d+)/.exec(D('tools/order_check.js'))||[])[1]||0) >= 527, '0. order_check: LATE.fest527');
    const src = BASE ? '' : ['fest527.js', 'fest527-data.js', 'fest527-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    // Все происхождения игры: demography165, origins.json, origins17 (и 349), северокорейское 390.
    const vm = require('vm'), cx = {}; vm.createContext(cx);
    vm.runInContext(D('demography165.js') + ';this.dm=demography165;', cx);
    const all = new Set(['северокорейское']);
    for (const v of Object.values(cx.dm)) { for (const k of Object.keys(v.base || {})) all.add(k); for (const c of Object.values(v.cities || {})) for (const k of Object.keys(c)) all.add(k); }
    for (const k of Object.keys(JSON.parse(D('docs/names271/origins.json')))) all.add(k);
    const o17 = /const origins17=(\{[^;]*\});/.exec(D('family17.js')); if (o17) for (const l of Object.values(vm.runInNewContext('(' + o17[1] + ')'))) for (const k of l) all.add(k);
    const o349 = /origins349\s*=\s*(\{[\s\S]*?\});/.exec(D('fixes349-data.js') + D('fixes349.js')); if (o349) try { for (const l of Object.values(vm.runInNewContext('(' + o349[1] + ')'))) for (const k of l) all.add(k); } catch (e) {}
    let rows = {};
    if (!BASE) { vm.runInContext(D('fest527-data.js') + ';this.F=fest527Origin;', cx); rows = cx.F; }
    const known = require('./lib/countries.js').KNOWN || require('./lib/countries.js').ALL;
    const badRow = r => !Array.isArray(r) || !r[0] || !(typeof r[1] === 'number' && r[1] >= 0 && r[1] <= 11 || ['eid', 'kurb', 'cny'].includes(r[1])) || !/^[ABC]$/.test(r[2]) || !String(r[3]).split(' ').filter(Boolean).every(c => c === '*' || known.includes(c));
    check(BASE || [...all].every(o => rows[o] && !badRow(rows[o])), '0. fest527Origin — все происхождения игры, месяц и уверенность', [...all].filter(o => !rows[o] || badRow(rows[o])));
    check(BASE || /(Текущая сборка —|до неё) 527/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Праздники мигрантской семьи с 527/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-527.txt')), '0. CLAUDE.md, CHANGES-527.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 527' : 'код: файлы 527') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const A = await page(browser, { country: 'de', on: false }), B = await page(browser, { country: 'de', on: false, base: true });
      const run = () => {
        __grow(30); __rent(); s.origins = ['турецкое']; s.birthCountry = 'tr';
        const f = __person('Друг', 60, 31, 'm'); f.origins = ['мексиканское'];
        for (let i = 0; i < 14; i++) __month();
        try { render(); forecast27514(6); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__fest527On — s побайтово как без файлов 527', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // Общая подготовка окна: месяц праздника, шанс окна — 1.
    const prep = `window.__fest = () => { cfg527.kidP = 1; cfg527.adultP = 1; const F = heroFest527(); if (!F) return null; s.clock.month = F.m; s.clock.ticks += 1; s.pending = []; month527(); return F; };`;

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(prep);
      const r = await ev(pg, () => {
        const out = {};
        __grow(10); s.origins = ['турецкое']; s.birthCountry = 'de';
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.alive = true; p.country = 'de'; p.city18 = residenceCity(); p.origins = ['турецкое']; }
        s.housing = s.housing || {}; s.housing.mode = 'parents'; s.housing.active = true;
        const par = homeParents298(); out.par = par.length;
        for (const p of s.people) if (['Бабушка', 'Друг', 'Знакомый'].includes(p.role)) p.alive = false;
        const F = __fest(); out.F = F && F.name; out.m = F && F.m;
        const q = (s.pending || []).find(x => x.type === 'fest527'); out.q = q && [q.k, q.sc];
        if (!q) return out;
        resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        const b = __btn(/^Рассказать о празднике/); out.hint = b ? b.innerText : '';
        const key = '527|school|' + q.y, p = (() => { const r0 = cfg527.gen2Born; return Math.max(cfg527.school.lo, Math.min(cfg527.school.hi, cfg527.school.base + (r0 - 50) * cfg527.school.adapt)); })();
        out.pct = Math.round(p * 100); out.expect = h2752(key) < p;
        const m0 = s.mood; out.clicked = __click(/^Рассказать о празднике/); __close();
        const e = s.log.find(x => /^Праздник дома · /.test(x.title)); out.rec = e && e.title; out.text = e && e.text;
        out.ok = e && /напросились в гости/.test(e.text); out.dm = s.mood - m0;
        out.done = !!s.fest527?.y?.[q.y];
        // второй раз в тот же год — окна нет
        s.clock.ticks += 1; s.pending = []; month527(); out.again = (s.pending || []).some(x => x.type === 'fest527');
        out.mark = __mark(); out.bad = __bad(); return out;
      });
      check(r.par > 0 && r.F === 'Курбан-байрам' && r.q && r.q[0] === 'kid' && r.q[1] === 'school', '2. ребёнок турецкой семьи в Германии — окно «Праздник дома» в месяц Курбан-байрама', r);
      check(/Праздник дома · Курбан-байрам/i.test(r.title) && r.hint.includes(r.pct + '%'), '2. окно и шанс на кнопке «Рассказать о празднике в классе»', [r.title, r.hint, r.pct]);
      check(r.clicked && r.ok === r.expect && r.dm === (r.expect ? 2 : -1), '2. число на кнопке = исход: запись и настроение', r);
      check(r.done && !r.again, '2. раз в год', r);
      check(Array.isArray(r.mark) && !r.mark.length && r.bad && !r.bad.length && !errors.length, '2. без разметки рода, NaN и ошибок', [r.mark, r.bad, errors]);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(prep);
      const r = await ev(pg, () => {
        const out = {};
        __grow(32); __rent(); s.origins = ['индийское']; s.birthCountry = 'in';
        for (const p of s.people) if (['Друг', 'Знакомый'].includes(p.role)) p.alive = false;
        const f = __person('Друг', 60, 31, 'm'); f.origins = ['немецкое'];
        const k = __person('Сестра', 70, 35, 'f'); k.country = 'in'; k.city18 = 'Мумбаи';
        out.kin = typeof relative2757 === 'function' && !!relative2757(k);
        const F = __fest(); out.F = F && F.name;
        const q = (s.pending || []).find(x => x.type === 'fest527'); out.k = q && q.k;
        if (!q) return out;
        resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.labels = __labels();
        const cost = Math.max(10, Math.round(c().cost * cfg527.party / 10) * 10); out.cost = cost;
        const c0 = s.cash, fb = f.inner.affection;
        out.clicked = __click(/^Позвать местных друзей/); __close();
        out.spent = Math.round(c0 - s.cash); out.faff = f.inner.affection - fb;
        out.rec = !!s.log.find(e => /· вдали от дома$/.test(e.title));
        // в другой год — звонок родне
        s.year += 1; s.fest527.q = {}; const F2 = __fest(); const q2 = (s.pending || []).find(x => x.type === 'fest527');
        if (q2) { resolvePending(); const kb = k.inner.affection; out.call = __click(/^Позвонить родне · /); __close(); out.kaff = k.inner.affection - kb; }
        out.mark = __mark(); out.bad = __bad(); return out;
      });
      check(r.F === 'Дивали' && r.k === 'g1' && /Дивали · вдали от дома/i.test(r.title), '3. приезжий из Индии в Германии — окно «Дивали · вдали от дома»', r);
      check(r.labels && r.labels.some(l => /^Позвать местных друзей/i.test(l)) && r.labels.some(l => /^Позвонить родне/i.test(l)), '3. кнопки: друзья, звонок родне', r.labels);
      check(r.clicked && r.spent === r.cost && r.faff > 0 && r.rec, '3. «Позвать местных друзей» — списано ровно столько, сколько на кнопке; друг ближе', r);
      check(r.kin && r.call && r.kaff > 0, '3. «Позвонить родне» — сестра за границей ближе', r);
      check(Array.isArray(r.mark) && !r.mark.length && r.bad && !r.bad.length && !errors.length, '3. без разметки, NaN и ошибок', [r.mark, r.bad, errors]);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'uk' });
      await pg.evaluate(prep);
      const r = await ev(pg, () => {
        const out = {};
        __grow(28); __rent(); s.origins = ['пакистанское']; s.birthCountry = 'uk';
        for (const p of s.people) if (['Мать', 'Отец'].includes(p.role)) { p.alive = true; p.country = 'uk'; p.city18 = residenceCity(); }
        const ax0 = heroAxes383;
        window.heroAxes383 = () => ({ trad: .8 }); out.hi = keep527();
        window.heroAxes383 = () => ({ trad: -.8 }); out.lo = keep527();
        const F = __fest(); out.F = F && F.name;
        const q = (s.pending || []).find(x => x.type === 'fest527'); out.k = q && q.k;
        if (!q) return out;
        resolvePending();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.txt = document.querySelector('#modal')?.textContent || '';
        const par = s.people.filter(p => ['Мать', 'Отец'].includes(p.role) && p.alive !== false), b0 = par.map(p => p.inner.affection);
        out.clicked = __click(/^(Поехать к родителям|Отметить с родителями)/); __close();
        out.paff = par.map((p, i) => p.inner.affection - b0[i]);
        window.heroAxes383 = ax0;
        out.mark = __mark(); out.bad = __bad(); return out;
      });
      check(r.F === 'Праздник Ид' && r.k === 'g2' && /Чей это праздник · Праздник Ид/i.test(r.title), '4. второе поколение (Великобритания, пакистанская семья) — «Чей это праздник»', r);
      check(r.hi > r.lo && /скорее праздник родителей/.test(r.txt), '4. ось trad: «свой» праздник у традиционных, «праздник родителей» у свободных', [r.hi, r.lo, String(r.txt).slice(0, 300)]);
      check(r.clicked && r.paff && r.paff.length && r.paff.every(x => x > 0), '4. «Поехать к родителям» — родители ближе', r);
      check(Array.isArray(r.mark) && !r.mark.length && r.bad && !r.bad.length && !errors.length, '4. без разметки, NaN и ошибок', [r.mark, r.bad, errors]);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(30);
        out.ru = festOf527(['русское']);           // Новый год в декабре — месяц Рождества 339
        out.de = festOf527(['немецкое']);          // местное
        out.tr = festOf527(['турецкое'])?.name;
        s.country = 'tr'; out.trInTr = festOf527(['турецкое']); out.arInTr = festOf527(['арабское']); s.country = 'de';
        out.cny = [2024, 2025, 2026, 2027, 2028, 2029, 2030].map(y => fmonth527('cny', y));
        out.eid = [2026, 2030, 2035].map(y => [fmonth527('eid', y), holidayM303('eg', y)]);
        // пара 359: тот же праздник уже ведут «смешанные праздники»
        const P = __person('Партнер', 70, 31, 'm'); P.cohabit = true; P.birthCountry = 'in'; P.partnerSince = s.year - 3;
        s.birthCountry = 'de'; const m = mixPair359(); out.mix = m && m.Q;
        out.inMix = festOf527(['индийское']);
        out.bad = __bad(); return out;
      });
      check(r.ru === null && r.de === null && r.tr === 'Курбан-байрам', '5. русская семья в Германии — нет (месяц Рождества), немецкая — нет (местная), турецкая — Курбан-байрам', r);
      check(r.trInTr === null && r.arInTr === null, '5. в Турции: турецкая семья — местная, арабская — в месяц главного праздника страны', r);
      check(JSON.stringify(r.cny) === JSON.stringify([1, 0, 1, 1, 0, 1, 1]), '5. Новый год по лунному календарю: февраль 2024, январь 2025, февраль 2026–2027, январь 2028, февраль 2029–2030', r.cny);
      check(Array.isArray(r.eid) && r.eid.every(([a, b]) => a === b), '5. Праздник Ид — тот же месяц, что holidayM303', r.eid);
      check(r.mix === 'Дивали' && r.inMix === null, '5. праздник смешанной пары 359 не дублируется', r);
      check(r.bad && !r.bad.length && !errors.length, '5. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(30); __rent(); s.origins = ['немецкое']; s.birthCountry = 'de';
        cfg527.sketch.p = 1;
        const f = __person('Друг', 60, 31, 'f'); f.origins = ['мексиканское']; f.name = 'Тест Мендоса';
        s.clock.month = 10; s.clock.ticks += 1; s.pending = [];
        const a0 = f.inner.affection; month527();
        const e = s.log.find(x => x.title === 'Праздник у друзей · ' + f.name); out.rec = !!e; out.text = e && e.text;
        out.aff = f.inner.affection - a0;
        s.clock.ticks += 1; month527(); out.n = s.log.filter(x => /^Праздник у друзей · /.test(x.title)).length;
        out.mark = __mark(); out.bad = __bad(); return out;
      });
      check(r.rec && /День мёртвых/.test(r.text) && r.aff > 0, '6. друг из мексиканской семьи зовёт на День мёртвых — зарисовка, ближе', r);
      check(r.n === 1, '6. не чаще раза в год', r);
      check(Array.isArray(r.mark) && !r.mark.length && r.bad && !r.bad.length && !errors.length, '6. без разметки, NaN и ошибок', [r.mark, r.bad, errors]);
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(prep);
      const r = await ev(pg, () => {
        const out = {};
        __grow(32); __rent(); s.origins = ['индийское']; s.birthCountry = 'in';
        cfg527.kidP = 1; cfg527.adultP = 1; window.__fix478On = 1;
        const F = heroFest527(); s.clock.month = F.m; s.clock.ticks += 1;
        s.pending = [{ type: 'hol339', n: 'x' }]; month527(); out.waits = !(s.pending || []).some(q => q.type === 'fest527');
        s.pending = [{ type: 'fest527', k: 'g1', o: 'индийское', y: s.year + 9, t: s.clock.ticks }];
        out.fam = typeof cfg478 === 'object' && cfg478.fam.test('fest527');
        out.b339 = typeof busy339 === 'function' ? !!busy339() : null;
        out.b298 = typeof busy298 === 'function' ? !!busy298() : null;
        s.pending = [];
        const F2 = { fest527: { v: 527, y: {} } }, O = {};
        try { transformLife274(F2, O); } catch (e) {}
        out.tr = !('fest527' in F2);
        out.bad = __bad(); return out;
      });
      check(r.waits && r.fam && r.b339 !== false && r.b298 !== false, '7. окно 527 ждёт семейных окон, они ждут его (cfg478.fam)', r);
      check(r.tr, '7. продолжение 274 снимает s.fest527', r);
      check(r.bad && !r.bad.length && !errors.length, '7. без NaN и ошибок', [r.bad, errors]);
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
