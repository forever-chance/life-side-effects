// Проверки сборки 431 «Родня и отношения: хвосты» (fixes431.js): генетический тест, одна мера близости после встречи,
// родня уезжает за границу, свадьба вместо «живут одной семьёй», «Нет развода»: жильё и финал.
//   node tools/verify431_kin.js            — с индексом цен 294
//   INF=off node tools/verify431_kin.js    — без индекса
//   BASE=1 — index.html без fixes431*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен. Под navigator.webdriver новое включает window.__fix431On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="fixes431(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'es', seed = 431, age = '18', gender = 'f', inf = process.env.INF || '', flags = ['fix431'], index = INDEX } = {}) {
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
};
const NAMES = ['fixes431.js', 'fixes431-data.js'];

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes431*.js' : 'код: fixes431.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const j = order.indexOf('fixes431.js'), d = order.indexOf('fixes431-data.js'), f = order.indexOf('fixes27590.js'), ORD = require('./order_check');
      check(BASE || d >= 0 && d === j - 1 && j < f && j > order.indexOf('fixes420.js') && ORD.tail(order, j, f), '0. fixes431-data.js и fixes431.js — после fixes420, перед fixes27590*.js', order.slice(j - 2, j + 3));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
      check(BASE || NAMES.every(n => off.includes(n)), '0. offline-assets.json: файлы есть');
      const cache = +(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8').match(/life-offline-317\.(\d+)/) || [])[1];
      check(BASE || cache >= 271, '0. кэш 317.271 и новее', cache);
      const b = (fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8').match(/build414=\{name:'(\d+)'[^}]*cache:'317\.(\d+)'/) || []);
      check(BASE || +b[1] >= 431 && +b[2] >= 271, '0. build414 — 431 и новее', b.slice(1));
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'fixes431.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без Math.random, lookbehind и верхних let/var');
      const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(BASE || /Родня и отношения: хвосты с 431/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-431.txt')), '0. CLAUDE.md и CHANGES-431.txt');
    }

    // ---------- 1. Флаг выключен: s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await page(browser, { flags: [], index, country: 'de' });
        await pg.evaluate(EXTRA);
        const r = await ev(pg, () => {
          __adult({ age: 30 });
          const sis = __person('Сестра', 70, 30, 'f'); sis.country = s.country;
          for (let i = 0; i < 30; i++) __mon();
          try { generationPairs58(); } catch (e) {}
          return { snap: SNAP().replace(/"savedAt":"[^"]*"/g, ''), f: !!s.fix431, act: actionCatalog24().some(a => a.id === 'dna431') };
        });
        await ctx.close();
        return { r, errors };
      };
      const a = await run(INDEX0), b = await run(NOFILES);
      check(!a.r.error && !b.r.error && a.r.snap === b.r.snap && !a.r.f && !a.r.act, '1. флаг выключен: s побайтово как без fixes431*.js (30 мес.)', a.r.error || b.r.error || 'diff');
      check(!a.errors.length && !b.errors.length, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', gender: 'm' });
    await pg.evaluate(EXTRA);

    // ---------- 2. Генетический тест ----------
    {
      const r = await ev(pg, () => {
        if (typeof dnaMenu431 !== 'function') return { none: true };
        __adult({ age: 40 });
        const mom = s.people.find(p => p.role === 'Мать') || __person('Мать', 60, 66, 'f'); mom.origins = ['русское', 'татарское'];
        const dad = s.people.find(p => p.role === 'Отец') || __person('Отец', 60, 68, 'm'); dad.origins = ['украинское'];
        const P = __person('Знакомство', 30, 30, 'f');
        const kid = __person('Знакомство', 20, 9, 'm'); kid.blood27585 = 'player'; kid.parentId = P.id; kid.birth49 = { method: 'birth', parents: [P.id] };
        const don = __kid(5, 'f'); don.origin27519 = { via: 'donor', bio: 'player', legal: ['player'] };
        const aunt = s.people.filter(p => p.alive !== false && typeof blood431 === 'function' && blood431(p)).sort((x, y) => (['Мать', 'Отец'].includes(x.role) ? 1 : 0) - (['Мать', 'Отец'].includes(y.role) ? 1 : 0))[0] || __person('Тётя', 50, 55, 'f'); aunt.country = 'de';
        const inlaw = __person('Знакомый', 60, 40, 'm'); inlaw.country = 'de'; inlaw.role = 'Партнер близкого';
        s.secret27585 = s.secret27585 || {}; s.secret27585.past = [{ st: 'wait', at: s.clock.ticks + 30, mother: P.id, born: s.clock.ticks - 200, t: s.clock.ticks, g: 'f' }, { st: 'wait', at: s.clock.ticks + 30, mother: P.id, born: s.clock.ticks + 5, t: s.clock.ticks, g: 'm' }];
        __close();
        const cash0 = s.cash, price = dnaPrice431();
        dnaMenu431();
        const labels = __labels(); const btn = labels.find(l => /^Сдать тест/.test(l));
        const sp = x => String(x || '').replace(/\s+/g, ' '), okLabel = sp(btn) === sp('Сдать тест · ' + money(price));
        __click(/^Сдать тест/);
        const R = s.fix431?.dna, text = __modal();
        const sum = R ? R.o.reduce((a, x) => a + x[1], 0) + R.u : 0;
        const recs = s.log.slice(0, 6).map(e => e.title);
        __close();
        dnaMenu431(); const again = __labels().some(l => /^Сдать тест/.test(l)); const text2 = __modal(); __close();
        return { okLabel, btn, spent: Math.round(cash0 - s.cash), price, sum, u: R?.u, origins: R?.o, kids: R?.kids, kidId: kid.id, past: s.secret27585.past[0].at - s.clock.ticks, past2: s.secret27585.past[1].at - s.clock.ticks, inlawIn: (R?.kin || []).includes(inlaw.id), donor: R?.donor, kin: R?.kin, auntId: aunt.id, recs, text: text.slice(0, 900), again, same: text2.slice(0, 200) === text.slice(0, 200), act: actionCatalog24().some(a => a.id === 'dna431') };
      });
      note(JSON.stringify(r).slice(0, 1500));
      check(!r.error && !r.none && r.okLabel && r.spent === r.price, '2. генетический тест: цена на кнопке = списание', r.error || r);
      check(!r.error && !r.none && r.sum === 100 && r.u >= 3 && r.u <= 14 && r.origins.length >= 2, '2. доли происхождений и «неизвестно откуда» — 100%', r.origins);
      check(!r.error && !r.none && r.kids?.includes(r.kidId) && r.recs.some(t => /^Совпадение · /.test(t)) && r.recs.includes('Генетический тест'), '2. непризнанный ребёнок по крови найден, записи есть', r.recs);
      check(!r.error && !r.none && r.past === 1 && r.past2 === 30, '2. ребёнок из прошлого напишет в следующем месяце (ещё не родившийся — нет)', [r.past, r.past2]);
      check(!r.error && !r.none && !r.inlawIn, '2. в совпадениях — только кровная родня', r.kin);
      check(!r.error && !r.none && r.donor?.length === 1 && /донор/.test(r.text) && r.kin?.includes(r.auntId) && /Германии/.test(r.text), '2. донор и родня за границей в результате', r.text);
      check(!r.error && !r.none && !r.again && r.same && r.act, '2. тест один на жизнь, результат открывается снова; пункт в «Найти действие»');
    }

    // ---------- 3. Встреча: одна мера близости ----------
    {
      const r = await ev(pg, () => {
        __close();
        for (const q of s.people) if (q.role === 'Партнер') q.role = 'Знакомый';
        const p = __person('Партнер', 50, s.age, 'f'); p.inner.affection = 50; p.inner.trust = 50; p.inner.strain = 10; p.bond = 50; p.lastBond = 50; p.cohabit = true;
        const kind = Object.keys(meetingKinds53).find(k => meetingKinds53[k].couple && !meetingKinds53[k].intimate && !meetingKinds53[k].fee) || Object.keys(meetingKinds53)[0];
        const t = { id: 'm431', kind: 'meeting53', label: 'Встреча', state: 'running', progress: 1, duration: 1, hours: 2, person53: p.id, meeting53: kind, home53: s.country, city53: residenceCity() };
        s.clock.tasks.push(t);
        finishTask(t);
        return { kind, cp: currentPartner()?.id === p.id, state: t.state, bond: p.bond, f: Math.round(p.inner.affection * .6 + p.inner.trust * .4), last: p.lastBond };
      });
      note(JSON.stringify(r));
      check(!r.error && r.state === 'completed' && r.bond === r.f && r.last === r.bond, '3. после встречи близость = 0,6 тепла + 0,4 доверия (без второго +2)', r);
    }

    // ---------- 4. Родня уезжает за границу ----------
    {
      const r = await ev(pg, () => {
        __close();
        if (typeof emigrate431 !== 'function') return { none: true };
        const sis = __person('Сестра', 70, 32, 'f'); sis.country = s.country; sis.city18 = residenceCity(); sis.privateCash = 100000;
        const hus = __person('Знакомый', 30, 34, 'm'); hus.country = s.country; hus.city18 = residenceCity();
        adultState55(sis).partner = hus.id; adultState55(hus).partner = sis.id;
        const k = __person('Родственник', 40, 6, 'f'); k.country = s.country; k.bio27 = k.bio27 || {}; k.bio27.parents = [sis.id, hus.id]; k.birth49 = { method: 'birth', parents: [sis.id, hus.id] };
        const cc0 = s.country, cash0 = sis.privateCash, n0 = s.log.length;
        const held = (() => { const keep = s.housing.occupant; s.housing.occupant = sis.id; const h = held431(sis); s.housing.occupant = keep; return h; })();
        const rate = rate431(sis);
        const ok = emigrate431(sis);
        return { held, rate, ok, cc: [sis.country, hus.country, k.country], cc0, cash: sis.privateCash, cash0, fx: fxRate86(cc0, sis.country), job: sis.occupation, last: sis.lastMove, rec: s.log.slice(0, 3).map(e => e.title + ': ' + e.text), city: sis.city18, cities: cities[sis.country] };
      });
      note(JSON.stringify(r).slice(0, 900));
      check(!r.error && !r.none && r.held && r.rate > 0, '4. хозяин вашего жилья не уезжает; шанс в год > 0', r);
      check(!r.error && !r.none && r.ok && r.cc[0] !== r.cc0 && r.cc.every(c => c === r.cc[0]) && r.cities.includes(r.city), '4. сестра уехала вместе с мужем и дочерью, город — из городов страны', r.cc);
      check(!r.error && !r.none && Math.abs(r.cash - r.cash0 * r.fx) < 1 && /^Поиск работы/.test(r.job) && r.last?.to === r.cc[0], '4. деньги по курсу, работа заново, lastMove', r);
      check(!r.error && !r.none && r.rec.some(t => /^Переезд за границу · /.test(t)), '4. о сестре — запись «Переезд за границу»', r.rec);
    }

    // ---------- 5. «Живут одной семьёй» — свадьба, а не брак без неё ----------
    {
      const r = await ev(pg, () => {
        __close();
        const b = __person('Брат', 70, 33, 'm'); b.country = s.country; b.city18 = residenceCity();
        const w = __person('Знакомая', 40, 31, 'f'); w.country = s.country; w.city18 = residenceCity();
        const a = adultState55(b); a.partner = w.id; a.pairedAt = s.clock.ticks - 30; adultState55(w).partner = b.id;
        delete b.npcMarried54; delete w.npcMarried54;
        generationPairs58();
        const u = (s.family27.unions || []).find(u => [u.a, u.b].includes(b.id) && [u.a, u.b].includes(w.id));
        const wed = (s.social270?.weddings || []).find(x => x.host === b.id || x.partner === b.id);
        return { union: !!u, m: [b.npcMarried54, w.npcMarried54], v: u?.v431, wed: wed ? wed.status : null, w359: u?.w359 || null };
      });
      note(JSON.stringify(r));
      check(!r.error && r.union && r.m[0] !== true && r.m[1] !== true && r.v === 1, '5. союз «живут одной семьёй» — без брака до свадьбы', r);
      check(!r.error && (r.wed === 'planned') === !!r.w359, '5. свадьба запланирована по доле страны 359 (или пара живёт без брака)', r);
    }

    // ---------- 6. «Нет развода»: жильё порознь и финал ----------
    {
      const r = await ev(pg, () => {
        __close();
        if (typeof spouseNow341 !== 'function') return { none: true };
        const sp = __person('Бывший партнер', 30, s.age, 'f'); sp.married = true; sp.alive = true;
        s.div3971 = s.div3971 || {}; s.div3971.sep = s.div3971.sep || {}; s.div3971.sep[sp.id] = { t: s.clock.ticks - 60, cc: s.country };
        const id = spouseNow341();
        const H = JSON.parse(JSON.stringify(s)); H.dead = true; H.deathCause2758 = H.deathCause2758 || 'старость';
        let all = []; try { all = (finaleData309(H, H) || {}).all || []; } catch (e) { return { id, spId: sp.id, ferr: String(e) }; }
        const f = all.find(x => x.k === 'nodiv431');
        return { id, spId: sp.id, f: f ? f.text : null };
      });
      note(JSON.stringify(r));
      check(!r.error && !r.none && r.id === r.spId, '6. жильё, купленное порознь, помечается для раздела с супругом (spouseNow341)', r);
      check(!r.error && !r.none && r.f && /так и|Развода так/.test(r.f), '6. финал 309: «так и не развелись»', r);
    }

    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  } catch (e) { check(false, 'сбой теста', String(e.stack || e).slice(0, 800)); }
  await browser.close();
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
