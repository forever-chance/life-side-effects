// Проверки сборки 425 «События: хвосты» (fixes425.js): E0040/E0036/E0039 по увлечениям, E0020 при висящем оффере,
// рутина «В гости приедет», «Гости подождут» и свиданий с партнёром, слова «Вы решили сами», учёба на паузе.
//   node tools/verify425_events.js            — с индексом цен 294
//   INF=off node tools/verify425_events.js    — без индекса
//   BASE=1 — index.html без fixes425*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__fix425On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes425(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 425, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['fix425', 'fix408', 'char382'], index = INDEX } = {}) {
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
  window.__friend = () => { const p = __person('Друг', 70, s.age, 'f'); p.role = 'Друг'; p.country = s.country; return p; };
  window.__force = v => { const R = Math.random; Math.random = () => v; return () => { Math.random = R; }; };
  window.__clearCat = () => { const f = catalogState245(); f.events = []; f.cooldowns = {}; f.lastOffer = {}; };
};

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes425*.js' : 'код: fixes425.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('fixes425.js'), d = order.indexOf('fixes425-data.js'), f = order.indexOf('fixes27590.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && j < f && j > order.indexOf('fixes420.js') && ORD.tail(order, j, f), '0. fixes425-data.js и fixes425.js — после fixes420, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || off.includes('fixes425.js') && off.includes('fixes425-data.js'), '0. offline-assets.json: файлы есть');
      check(BASE || require('./lib/ver454').cache(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), 265), '0. кэш 317.265');
      check(BASE || /name:'(?:4[2-9]\d|[5-9]\d\d)',title:'[^']+',cache:'317\.(26[5-9]|2[7-9]\d|[3-9]\d\d)'/.test(fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8')), '0. build414 — 425');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes425.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /События: хвосты с 425/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-425.txt')), '0. CLAUDE.md и CHANGES-425.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: ['fix408', 'char382'], index, country: 'de' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __adult({ age: 30 }); const fr = __friend();
          s.hobbies = s.hobbies || {}; s.hobbies.garden = { interest: 80, sessions: 6, skill: 30 }; s.hobbies.music = { interest: 70, sessions: 4, skill: 20 };
          for (let i = 0; i < 24; i++) { for (const it of decisionItems24().filter(x => x?.ref?.kind === 'catalog245')) { try { openDecision24('catalog245', it.ref.id); const b = document.querySelector('#modal .options button:not([disabled])'); if (b) b.click(); } catch (e) {} __close(); } __mon(); }
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), f: !!s.fix425 };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.f, '1. флаг выключен: s побайтово как без fixes425*.js (24 мес., увлечения и друг)', a.r.error || b.r.error || 'diff');
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru' });
    await pg.evaluate(EXTRA);

    // ---------- 2. E0040 и цепочка «выставки» по увлечению ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 30 }); __clearCat(); const fr = __friend();
        s.hobbies = { garden: { interest: 80, sessions: 6, skill: 30 } };
        const out = { elig: practiceEligible248('E0040', 'garden'), sport: (s.hobbies.sport = { interest: 50, sessions: 6, skill: 10 }, practiceEligible248('E0040', 'sport')) };
        delete s.hobbies.sport;
        const b = friendBinding247('E0040'); out.bind = b && b.hobby;
        const q = catalogOffer245('E0040', { person: fr.id, hobby: 'garden' }); out.offered = !!q;
        if (!q) return out;
        out.text = extraText27522(q);
        let back = __force(0); catalogChoice245(q.id, 'E0040_C01'); back();
        out.st = q.status;
        for (let i = 0; i < 3 && q.status === 'scheduled'; i++) { s.clock.fatigue = 10; __mon(); }
        out.done = s.log.slice(0, 40).filter(e => /Совместн|фото/i.test(e.title + e.text)).map(e => e.title + ' | ' + e.text);
        out.works = (s.hobbies.garden.exhibitions249 || []).length;
        out.photoWorks = !!s.hobbies.photo;
        // E0036 — конкурс.
        __clearCat(); const b36 = workshopBinding249('E0036'); out.b36 = b36;
        if (!b36) return out;
        const q36 = catalogOffer245('E0036', b36); out.v36 = q36 && catalogValid245(q36);
        out.t36 = q36 && extraText27522(q36); out.l36 = q36 && workshopLabel249(q36);
        back = __force(0); catalogChoice245(q36.id, 'E0036_C01'); back();
        for (let i = 0; i < 2 && q36.status === 'scheduled'; i++) __mon();
        out.jury = s.log.slice(0, 20).filter(e => /Жюри/.test(e.text)).map(e => e.title + ' | ' + e.text); out.contest = !!(s.hobbies.garden.exhibitions249 || [])[0]?.contest;
        // E0039 — первый заказ.
        __clearCat(); const b39 = workshopBinding249('E0039'); out.b39 = b39;
        const q39 = b39 && catalogOffer245('E0039', b39); out.v39 = q39 && catalogValid245(q39); out.t39 = q39 && extraText27522(q39);
        return out;
      });
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && r.elig === true && r.sport === false, '2. E0040: садоводство подходит, «Движение» — нет', r);
      check(!r.error && r.bind === 'garden' && r.offered, '2. E0040 предлагается с увлечением «Растения» (было — только фото)', r);
      check(!r.error && /композицию из растений/.test(r.text || '') && !/снимк|фото/i.test(r.text || ''), '2. текст E0040 — про растения, не про снимки', r.text);
      check(!r.error && r.done && r.done.some(t => /Совместная композиция собрана для выставки/.test(t)) && !r.done.some(t => /фото/i.test(t)), '2. итог — «Совместная композиция собрана для выставки», без фото', r.done);
      check(!r.error && r.works === 1 && !r.photoWorks, '2. готовая работа — у «Растений», фотографии не появилось', r);
      check(!r.error && r.b36 && r.b36.hobby === 'garden' && r.v36 && /садоводов/.test(r.t36 || '') && /^Композиция с выставки/.test(r.l36 || ''), '2. E0036: конкурс садоводов', r);
      check(!r.error && r.contest && r.jury && r.jury.length && !r.jury.some(t => /фото/i.test(t)) && /^Итог конкурса \| .*композици/.test(r.jury[0]), '2. итог конкурса — запись «Итог конкурса» про композицию (раньше терялась как повтор заголовка)', r);
      check(!r.error && r.b39 && r.b39.hobby === 'garden' && r.v39 && /Раньше это занятие не приносило дохода/.test(r.t39 || ''), '2. E0039: первый заказ по садоводству', r);
    }

    // ---------- 3. E0020: висящий оффер того же направления ----------
    {
      const r = await ev(pg, () => {
        __adult({ age: 32 }); __clearCat();
        const j = s.job; if (!profession16(j.professionId)) { const p0 = professions16.find(p => p.id === 'accountant') || professions16[0]; j.professionId = p0.id; j.title = p0.title; j.workplace = { country: s.country, city: residenceCity() }; j.format = 'far'; j.language = (country16[s.country] || [])[0]; j.allowedCountries = [s.country]; }
        const f = profession16(j.professionId)?.field;
        const other = professions16.find(p => p.field === f && p.id !== j.professionId) || profession16(j.professionId);
        const v = { id: 'v425', title: other.title, profession: other.id, employer: 'Фирма «Север»', salary: j.salary * 1.3, country: s.country, city: residenceCity(), format: 'office', hours: 40, language: j.language, allowedCountries: [s.country] };
        const apps = path16().jobApplications; const a = { id: 'a425', status: 'offered', expires: s.clock.ticks + 3, vacancy: v };
        apps.push(a);
        const why = jobEligibility16(v).why;
        const bind = binding246('E0020');
        let n = 0; const N = 160;
        const R = Math.random; let x = 7; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
        try {
          for (let i = 0; i < N; i++) {
            __clearCat(); a.status = 'offered'; a.expires = s.clock.ticks + 3;
            const st = catalogState245(); st.lastMonth = -1;
            catalogMonth245();
            if (st.events.some(q => q.event === 'E0020')) n++;
          }
        } finally { Math.random = R; }
        return { same: other.id === j.professionId, why, bind: !!bind, rate: n / N };
      });
      note(JSON.stringify(r));
      check(!r.error && (r.why || []).length === 0, '3. заготовка: оффер проходит по требованиям', r.why);
      check(!r.error && r.bind, '3. E0020 видит оффер того же направления' + (r.same ? ' (та же профессия)' : ', другой профессии'), r);
      check(!r.error && r.rate > .25, '3. при висящем оффере E0020 приходит часто (около 45% в месяц)', r.rate);
    }

    // ---------- 4. Повторяющиеся записи ----------
    {
      const r = await ev(pg, () => {
        __close(); if (s.director277) s.director277.y = null;
        const n0 = s.log.length; log('В гости приедет · Нина', 'Нина приедет в ближайший месяц.', 'Общение');
        const guest = s.log.length > n0 && s.log[0].title === 'В гости приедет · Нина';
        log('Гости подождут · Нина', 'Нина ответила: «Тогда в другой раз».', 'Общение');
        const wait = s.log[0].title === 'Гости подождут · Нина';
        log('Гости · Нина', 'Нина гостила у вас неделю.', 'Общение');
        const arrive = s.log[0].title === 'Гости · Нина';
        for (const p of s.people) if (p.role === 'Партнер') p.role = 'Бывший партнер';
        const P = __person('Партнер', 80, s.age, 'm'); P.cohabit = true;
        const m0 = s.log[0]; log('Свидание на прогулке', P.name + ': провели время вместе.', 'Встречи'); const d1 = s.log[0] !== m0;
        const m1 = s.log[0]; log('Свидание в ресторане', P.name + ': провели время вместе.', 'Встречи'); const d2 = s.log[0] !== m1;
        s.clock.ticks += 13; const m2 = s.log[0]; log('Свидание на прогулке', P.name + ': провели время вместе.', 'Встречи'); const d3 = s.log[0] !== m2;
        return { guest, wait, arrive, d1, d2, d3 };
      });
      note(JSON.stringify(r));
      check(!r.error && !r.guest && !r.wait && r.arrive, '4. «В гости приедет» и «Гости подождут» — без записи, «Гости · Имя» — запись', r);
      check(!r.error && r.d1 && !r.d2 && r.d3, '4. свидание с партнёром, с которым живёте, — запись раз в 12 мес.', r);
    }

    // ---------- 5. «Вы решили сами» ----------
    {
      const r = await ev(pg, () => {
        const notes = []; for (let i = 0; i < 24; i++) { s.clock.ticks++; notes.push(selfNote408('деньги позволяли', 'catalog245:x' + i)); }
        const leads = [];
        for (let i = 0; i < 16; i++) { s.clock.ticks++; if (s.director277) s.director277.y = null; const h = s.log[0]; write382('Вы решили сами · Проверка ' + i, 'Вы согласились.', 'Решение'); if (s.log[0] !== h) leads.push(s.log[0].text); }
        return { notes, leads };
      });
      const rep = a => a.some((x, i) => i && x === a[i - 1]);
      const uniq = a => new Set(a).size;
      note('приписок разных: ' + uniq(r.notes || []) + ', начал разных: ' + uniq((r.leads || []).map(t => t.split(' ')[0])));
      check(!r.error && uniq(r.notes) >= 6 && !rep(r.notes), '5. приписка «Решили сами» — не меньше шести вариантов, без повтора подряд', r.notes);
      check(!r.error && r.leads.length >= 8 && uniq(r.leads) >= 4 && !rep(r.leads) && r.leads.every(t => /(^| )вы согласились\.|^Вы согласились\./.test(t)), '5. короткая запись начинается по-разному, без повтора подряд', r.leads);
    }

    // ---------- 6. Учёба на паузе ----------
    {
      const r = await ev(pg, () => {
        const x = path16(), T = () => s.clock.ticks;
        const p = programs16.find(p => p.country === s.country && p.city === residenceCity() && p.level === 'bachelor') || programs16.find(p => p.country === s.country && p.city === residenceCity());
        if (!p) return { noProg: true };
        const mk = o => { const t = Object.assign({ id: 'st425' + Math.floor(T()), program: p.id, status: 'paused', progress: 10, grades: 60 }, o); x.study = t; return t; };
        const out = {};
        // (а) выезд прежней сборки в отпуске: поля leave нет, отпуск начался раньше выезда.
        let t = mk({ leave29: { started: T() - 20, review: T() + 4 }, away97: { t: T() - 5, city: p.city } });
        studyMonth97(); out.a = { st: t.status, away: !!t.away97 };
        // (б) вернулись в отпуск — срок не короче показанного в отъезде.
        t = mk({ leave29: { started: T() - 22, review: T() }, away97: { t: T() - 2, city: p.city, leave: true } });
        const shown = frozenEnd97(t, 'away'); studyMonth97(); out.b = { shown, after: frozenEnd97(t, 'leave'), st: t.status };
        // (в) выезды подряд: возвращение помнит, сколько длился выезд; новый выезд — с остатком.
        t = mk({ away97: { t: T() - 7, city: p.city, leave: false }, leave29: { started: T() - 7, review: T() + 5 } });
        studyMonth97(); out.c1 = { st: t.status, u: t.away425?.u };
        t.status = 'paused'; t.away97 = { t: T() + 1, city: p.city, leave: false }; t.leave29 = { started: T() + 1, review: T() + 13 };
        out.c2 = { end: frozenEnd97(t, 'away'), start: T() + 1 };
        x.study = null;
        return out;
      });
      note(JSON.stringify(r));
      check(!r.error && !r.noProg && r.a.st === 'paused' && !r.a.away, '6. выезд прежней сборки в академическом отпуске: вернулись — отпуск продолжается', r.a);
      check(!r.error && r.b && r.b.after >= r.b.shown, '6. вернулись в отпуск — срок не короче показанного в отъезде', r.b);
      check(!r.error && r.c1 && r.c1.st === 'active' && r.c1.u === 7 && r.c2.end - r.c2.start <= 6, '6. выезды подряд: семь месяцев прошлого выезда засчитаны (осталось пять, а не двенадцать)', r);
    }

    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'сбой теста', String(e.stack || e).slice(0, 800)); }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
