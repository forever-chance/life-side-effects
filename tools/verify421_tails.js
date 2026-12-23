// Проверки сборки 421 «Деньги и работа: хвосты» (fixes421-data.js, fixes421.js).
//   node tools/verify421_tails.js            — с индексом цен 294
//   INF=off node tools/verify421_tails.js    — без индекса
//   BASE=1 — index.html без fixes421*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__fix421On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes421(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'ru', seed = 421, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['fix420', 'fix421', 'money411'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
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
const EXTRA = () => {
  window.__trip = (extra = {}) => ({ country: s.country, city: cities[s.country].filter(c => c !== residenceCity())[0], days: 7, comfort: 'simple', companion: null, party53: [], pay53: 'all', ...extra });
  window.__setup = (o = {}) => { __adult({ age: o.age || 30, cashK: o.cashK ?? 4 }); if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; s.pets = []; __close(); };
  window.__row = (k, id) => { const L = at27514(k, lines27514); return (L.out || []).find(r => r && r.id === id) || null; };
};

const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();

(async () => {
  console.log((BASE ? 'BASE: без fixes421' : 'код: fixes421') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('fixes421-data.js') > at('fixes420.js') && at('fixes421.js') > at('fixes421-data.js') && at('fixes421.js') < at('fixes27590-data.js'), '0. fixes421-data.js и fixes421.js — после fixes420, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(assets.includes('fixes421.js') && assets.includes('fixes421-data.js'), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    const cache = (wk.match(/life-offline-(317\.\d+)/) || [])[1];
    check(cache && new RegExp("cache:'" + cache.replace('.', '\\.') + "'").test(ld), '0. build414.cache = кэш offline-worker.js', cache);
    const code = fs.readFileSync(path.join(ROOT, 'fixes421.js'), 'utf8');
    const ast = acorn.parse(code, { ecmaVersion: 2022 });
    check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. верхних let/var нет (проба 351)');
    check(!/Math\.random\(\)/.test(code), '0. fixes421.js не зовёт Math.random()');
    check(/'fixes421-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. fixes421-data.js — в LIVE_DATA text_audit');
    check(/fixes421: 421/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.fixes421 = 421');
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async (index, flags) => {
        const { pg } = await page(browser, { index: index, flags, country: 'ru', seed: 77, age: '18' });
        await ev(pg, EXTRA);
        const r = await ev(pg, () => {
          __setup({ age: 24, cashK: 6 }); s.job = null;
          bookTravel52(journeyDraft57(__trip())); const tr = travel52().trips.at(-1); if (tr) tr.departure = s.clock.ticks + 2;
          const R = Math.random; Math.random = __calm(seeded269(5));
          try { for (let i = 0; i < 14; i++) { forecast27514(); monthlyBudget(); __month(); } } finally { Math.random = R; }
          return SNAP().replace(/"savedAt":"[^"]*"/g, '"savedAt":0');
        });
        await pg.context().close(); return r;
      };
      const A = await run(NOFILES, ['fix420', 'money411']), Bx = await run(INDEX, ['fix420', 'money411']);
      const diff = (A0, B0) => { const out = []; try { const a = JSON.parse(A0), b = JSON.parse(B0); const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); } catch (e) { out.push(String(e)); } return out; };
      check(typeof A === 'string' && A === Bx, '1. без window.__fix421On — s побайтово как без fixes421* (14 мес., поездка, прогноз)', typeof A === 'string' && typeof Bx === 'string' ? diff(A, Bx) : [A, Bx]);
    }
    const { pg, errors } = await page(browser, {});
    await ev(pg, EXTRA);
    // ---------- 2. Поездка: строка прогноза в месяц отъезда = списание ----------
    {
      const r = await ev(pg, () => {
        __setup({ cashK: 6 }); s.job = null;
        const d = journeyDraft57(__trip()); const ok = bookTravel52(d); const tr = travel52().trips.at(-1);
        if (!ok || !tr) return { fail: 'не забронировалось', ok, why: travelWhy52(d) };
        tr.departure = s.clock.ticks + 2;
        const R = Math.random; Math.random = __calm(seeded269(3));
        const fc = forecast27514(), row1 = __row(1, 'trip421'), row2 = __row(2, 'trip421'), mb = monthlyBudget().trip421 || 0;
        const out = { fee: tr.fee, row1: row1 && row1.v, row2: row2 && row2.v, fcOut2: fc[1] && fc[1].out, fcOut1: fc[0] && fc[0].out, mb };
        try { __month(); out.mb2 = monthlyBudget().trip421 || 0; const c0 = s.cash; __month(); out.status = tr.status; out.paid = tr.paid; out.left = fc[1].left; } finally { Math.random = R; }
        return out;
      });
      check(r.row2 > 0 && Math.abs(r.row2 - r.fee) < 1 && !r.row1, '2. «Поездка · Город» — в прогнозе в месяц отъезда, сумма = цене поездки', r);
      check(r.fcOut2 - r.fcOut1 > r.fee * .9, '2. прогноз: «Уходит» месяца отъезда больше на цену поездки', r);
      check(!r.mb && Math.abs(r.mb2 - r.fee) < 1, '2. monthlyBudget видит поездку в месяц перед отъездом', r);
      check(['away', 'completed'].includes(r.status) && Math.abs(r.paid - r.fee) < 1, '2. при отъезде списано ровно столько же (прогноз = факт)', r);
    }
    // ---------- 2б. Повод близкого: плата при начале дела ----------
    {
      const r = await ev(pg, () => {
        __setup({ cashK: 6 });
        const H = __person('Друг', 80, 30, 'f'); H.role = 'Друг';
        const q = { id: 'occ421', kind: 'birthday', host: H.id, title: 'День рождения · ' + H.name, fee: Math.round(c().cost * .01), status: 'active', local: true, country: s.country, city: residenceCity(), created: s.clock.ticks, expires: s.clock.ticks + 3 };
        events54().invitations.push(q);
        task16('occasion54', q.title, 1, { occasion54: q.id }, 2);
        const row = __row(1, 'occ421'), mb = monthlyBudget().trip421 || 0, c0 = s.cash;
        const R = Math.random; Math.random = __calm(seeded269(4));
        let paid = false; try { __month(); paid = !!q.paid54; } finally { Math.random = R; }
        return { fee: q.fee, row: row && row.v, mb, paid };
      });
      check(r.row > 0 && Math.abs(r.row - r.fee) < 1 && Math.abs(r.mb - r.fee) < 1, '2б. «Повод · …» — строка ближайшего месяца и monthlyBudget = плата повода', r);
      check(r.paid, '2б. в месяце плата повода правда списана', r);
    }
    // ---------- 3. Фоновый поиск: места, на которые по неделе не выйти, не берутся ----------
    {
      const r = await ev(pg, () => {
        __setup({ cashK: 3 }); s.job = null; const x = path16();
        x.search = true; x.searchView78 = { ...(x.view || {}), country: s.country, field: 'service', format: 'any' }; x.lastSearch = -99;
        // Неделя почти занята: свободно около 12 ч — на полную ставку не выйти, на отклик часы есть.
        let free0 = 0; try { free0 = week276().free; } catch (e) {}
        task16('study', 'Курсы', 6, {}, Math.max(1, Math.round(free0 - 12)));
        let full = 0; try { full = week276().free; } catch (e) {}
        const W = typeof weekFits421 === 'function' ? weekFits421 : weekOk420;
        const keep = [window.__char382On, window.__auto325Lvl];
        window.__char382On = true; window.__auto325Lvl = 'some';
        let n0 = x.jobApplications.length, sent = [], live = [];
        try { backgroundJobSearch78(); sent = x.jobApplications.slice(n0).map(a => ({ h: a.vacancy?.hours28 || 40, fit: W(a.vacancy) })); }
        finally { window.__char382On = keep[0]; window.__auto325Lvl = keep[1]; }
        // Живой игрок (без 382): отклики уходят, место он примет через «Неделя не сходится».
        x.jobApplications = x.jobApplications.slice(0, n0); x.lastSearch = -99; x.retry = {};
        backgroundJobSearch78(); live = x.jobApplications.slice(n0);
        return { free0, full, sent, live: live.length };
      });
      check(Array.isArray(r.sent) && r.sent.every(a => a.fit), '3. герой решает сам (382): фоновый поиск не шлёт отклики на места, которые не помещаются в неделю', r);
      check(r.live > 0, '3. живой игрок: отклики уходят (место примет через «Неделя не сходится»)', r);
    }
    // ---------- 3б. «Ждали опыт» — не у курьера ----------
    {
      const r = await ev(pg, () => {
        const v = { id: 'v421', profession: 'courier', country: s.country, minSkill23: 10 };
        const out = []; for (let i = 0; i < 12; i++) out.push(reason299({ id: 'a421-' + i, vacancy: v }));
        return { out, exp: jobs299Texts.why.exp };
      });
      check(Array.isArray(r.out) && r.out.length && !r.out.some(t => r.exp.includes(t)), '3б. курьеру отказ не объясняют нехваткой опыта', r.out);
    }
    // ---------- 4. Своё дело даёт опыт ----------
    {
      const r = await ev(pg, () => {
        __setup({ cashK: 3 }); s.job = null; const x = path16().experience;
        const b = { id: 'bz421', status: 'active', mode263: 'self', specialty: 'food', name: 'Кафе' };
        s.enterprise152 = b;
        const k = bzKind272(b), f0 = x.fields.service || 0, t0 = x.total || 0, j0 = x.jobs.cook16 || 0;
        for (let i = 0; i < 3; i++) { Z421.bx = -1; bizExp421(); s.clock.ticks++; }
        s.enterprise152 = null;
        return { k, df: (x.fields.service || 0) - f0, dt: (x.total || 0) - t0, dj: (x.jobs.cook16 || 0) - j0, map: cfg421.biz.kind[k] };
      });
      check(r.dt >= 2.9 && r.map && (r.map[0] !== 'service' || r.df >= 2.9), '4. три месяца своего дела «сам» — в общий стаж и опыт направления', r);
    }
    // ---------- 5. Прибавка за стаж: месяц = прогноз (каждый месяц на 1–6 вперёд), не выше вилки, без «догоняния» ----------
    for (const sc of ['mid', 'top', 'topgrow', 'trainee', 'old']) {
      const r = await ev(pg, ({ sc }) => {
        __setup({ cashK: 8 }); const j = s.job; j.professionId = 'retail';
        const co = j.company18; co.months = sc === 'old' ? 9 : 5;
        band27524Of(j); if (sc === 'topgrow') j.hireFull27524 = 1;
        const b = band27524Of(j); j.salary = Math.round(b.max * (sc === 'top' || sc === 'topgrow' ? .995 : .8)); delete j.ten421;
        const out = { sc, sal0: j.salary, T0: s.clock.ticks }, pred = {}, act = {};
        const R = Math.random; Math.random = __calm(seeded269(9));
        try {
          if (sc !== 'old') __month();
          if (sc === 'trainee') { j.trainee305 = { start: s.clock.ticks - 40, until: s.clock.ticks + 2, mul: 1, kind: 'job', word: 'ординатура', t0: j.title }; j.ten421 = { t0: s.clock.ticks - 40, n: 0 }; }
          for (let i = 0; i < 26; i++) {
            const T = s.clock.ticks;
            if (sc === 'trainee' && i === 3) delete j.trainee305;
            for (let k = 1; k <= 6; k++) { const v = at27514(k, () => s.job ? s.job.salary : null); (pred[T + k] ??= []).push([k, v]); }
            const pre = s.job?.salary; __month(); act[s.clock.ticks] = s.job?.salary;
            if (sc === 'trainee' && i === 3) out.after = s.job?.salary / pre;
          }
        } finally { Math.random = R; }
        out.mism = [];
        for (const tt of Object.keys(act)) for (const [k, v] of pred[tt] || []) if (v != null && act[tt] != null && Math.abs(v - act[tt]) / act[tt] > .005) out.mism.push({ t: +tt, k, pred: v, act: act[tt] });
        out.trace = Object.values(act).filter((v, i, a) => i === 0 || v !== a[i - 1]);
        out.top = band27524Of(s.job)?.max; out.end = s.job?.salary; out.tag = s.job?.ten421;
        out.recs = s.log.filter(e => e.title === T421.tenTitle).map(e => e.text);
        out.jumps = out.trace.slice(1).map((v, i) => v / out.trace[i]);
        return out;
      }, { sc });
      check(r && Array.isArray(r.mism) && r.mism.length === 0, '5. ' + sc + ': прогноз на 1–6 мес. = факт каждый месяц (≤ 0,5%)', r && (r.mism || r).slice ? (r.mism || []).slice(0, 4) : r);
      if (sc === 'mid') check(r && r.end <= r.top + 1, '5. mid: зарплата не выше верха вилки', r);
      if (sc === 'top') check(r && Array.isArray(r.jumps) && r.jumps[0] < 1.006, '5. top: у верха вилки прибавка — только до верха (индексация 294 — сама по себе)', r);
      if (sc === 'mid') check(Array.isArray(r.recs) && r.recs.length >= 1 && !/1-й год/.test(r.recs.join(' ')), '5. mid: запись «Прибавка за стаж» есть, без «1-й год»', r.recs);
      if (sc === 'trainee') check(r.after < 1.01, '5. trainee: после ординатуры годовщины за годы стажёра не выплачиваются разом', r);
      if (sc === 'old') check(r.tag && r.tag.t0 === r.T0 - 9 && r.tag.n === 2, '5. old: старое сохранение — годовщина от прихода в компанию (до 12 мес.), не на 13-м месяце', r);
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 5));
  } finally { await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
