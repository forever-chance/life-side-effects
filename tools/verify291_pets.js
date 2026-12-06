// Проверки сборки 291 «Питомцы и семья» (pets291.js, pets291-data.js, pets291-win.js; классы — director277-data.js).
//   node tools/verify291_pets.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без pets291*.js: проверки того, что делает сборка, падают (видно, что они ловят).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="pets291(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 29101, country = 'de', age = '18', gender = 'f' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    if (!s.traits2772) s.traits2772 = {}; s.traits2772.on = true;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 2));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 30;
    };
    window.__kid = (age = 9, gender = 'm', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.inner.trust = 70; familySchoolState(); if (k.school) k.school.grades = 70; childState55(k).fatigue = 30; return k;
    };
    window.__pet = (kind, owner = 'player', extra = {}) => {
      const p = { id: 'tp' + Math.round(performance.now() * 1000) + kind + (s.pets || []).length, kind, name: ({ cat: 'Мурка', dog: 'Рекс', rabbit: 'Пух' })[kind], sex38: 'f', alive: true, months: 24, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1, ...extra };
      p.household183 = { owner, keeper: extra.keeper || 'player', payer: extra.payer || 'player', country: s.country, city: residenceCity() };
      delete p.keeper; delete p.payer; s.pets.push(p); return p;
    };
    // Партнёр с заданным отношением к виду: подбираем id, при котором зерно даёт нужный исход (prefs — для любви и «против»).
    window.__partnerView = (kind, want, pr) => {
      let P = currentPartner(); if (!P) { P = __person('Партнер', 70, s.age, s.gender === 'f' ? 'm' : 'f'); }
      P.cohabit = true; P.city18 = residenceCity(); P.country = s.country; P.role = 'Партнер'; P.alive = true;
      if (P.character43) P.character43.ids = [];
      prefsOwn2772(P).pets = pr;
      const base = P.id; for (let i = 0; i < 400 && petView291(P, kind) !== want; i++) P.id = base + 'v' + i;
      for (const x of s.people) if (x.parentId === base) x.parentId = P.id;
      return P;
    };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const w = order.indexOf('pets291-win.js'), g = order.indexOf('gate277b.js'), tw = order.indexOf('traits2772-win.js');
      const d = order.indexOf('pets291-data.js'), p = order.indexOf('pets291.js'), b = order.indexOf('bootstrap61.js');
      check(w > tw && w < g, '0. pets291-win.js — после traits2772-win.js, до gate277b.js', [tw, w, g]);
      check(d > order.indexOf('twins287.js') && p === d + 1 && p < b && order.slice(p + 1, b).every(f => /^(fixes275[4-7]\d(-data)?|fixes273[89](-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|mortality2581(-data)?|fixes2943(-data)?|[a-z]+(28[89]|29\d|2831|30\d|31\d)(-[a-z]+)?)\.js$/ /* 283.1; 273.8: и 31x, 2757x, 2738 */.test(f)) /* batch2: за ним — только 29x и точечные 2754x; 288: и districts288 */, '0. pets291-data.js и pets291.js — последними перед bootstrap61.js (за ними только 29x и 2754x)', order.slice(-5));
      check(/pets291\.js\?v=(291|275\.5[3-9])/ /* 275.53: точечные правки */.test(INDEX_RAW) && /pets291-data\.js\?v=(291|275\.5[3-9])/.test(INDEX_RAW) && /pets291-win\.js\?v=291/.test(INDEX_RAW) && /director277-data\.js\?v=(29[1-9]|3\d\d|275\.5[3-9]|275\.6\d|283\.1)/ /* 283.1 */ /* batch2: ?v поднимается при слиянии */.test(INDEX_RAW), '0. ?v=291 у новых файлов и director277-data.js');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(['pets291.js', 'pets291-data.js', 'pets291-win.js'].every(f => list.includes(f)) && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту, без \\n');
      check(/'life-offline-(29[1-9]|3\d\d)[.\da-z]*'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-291');
      check(['pets291.js', 'pets291-data.js', 'pets291-win.js'].every(f => !/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))), '0. без lookbehind');
      check(/pets291-data\.js/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. text_audit: pets291-data.js в LIVE_DATA');
      check(/291/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /pets291/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')), '0. CLAUDE.md: абзац о 291');
      check(fs.existsSync(path.join(ROOT, 'CHANGES-291.txt')), '0. CHANGES-291.txt');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(/petBring291:'important'/.test(dd) && /petSplit291:'answer'/.test(dd) && /pet291:'answer'/.test(dd) && /pets291:\{tempo:true/.test(dd), '0. director277-data.js: классы окон, пункта и частоты');
    }

    const { pg, ctx, errors } = await page(browser, { country: 'de', age: '18', gender: 'f' });

    // ---------- 1. Ребёнок приносит животное ----------
    const r1 = await ev(pg, () => {
      __adult({ age: 38 }); window.__err291 = null;
      const out = {};
      const P = __partnerView('cat', 'silent', 'indiff');
      const k = __kid(10, 'm', P); s.pets = [];
      out.ok = typeof bringMonth291 === 'function';
      // Частота: то же зерно, без отказа и при отказе / полном доме — чаще; случайных чисел не тратит.
      const st = st291(), T0 = s.clock.ticks, R = Math.random; let n = 0; Math.random = () => { n++; return R(); };
      // Отказ «свежий» в каждом месяце прогона (отказ действует 12 месяцев).
      const count = (rq) => { let c = 0; for (let t = T0; t < T0 + 1200; t++) { s.clock.ticks = t; if (rq) { rq.answered = t; rq.created = t; } st.bring = {}; s.pending = []; bringMonth291(st); if (s.pending.length) c++; } s.clock.ticks = T0; s.pending = []; return c; };
      try {
        out.plain = count();
        const rq = { id: 'rq-refused', person: k.id, kind: 'pet', petKind: 'cat', status: 'answered', choice: 'forbid', created: T0, answered: T0, expires: T0 + 3 };
        childhood55().requests.push(rq);
        out.refused = count(rq);
        childhood55().requests = childhood55().requests.filter(q => q.id !== 'rq-refused');
        s.pets = ['dog', 'cat', 'rabbit'].map(kd => __pet(kd));
        out.cap = count();
        s.pets = [];
      } finally { Math.random = R; }
      out.draws = n;
      // Окно: «Оставить».
      const cash0 = s.cash;
      s.pending = [{ type: 'petBring291', personId: k.id, kind: 'cat', src: 'street', key: k.id + '|t1', sex38: 'f', art38: petArtFor38('cat', null, 'x'), refused: true, cap: false, t: T0 }];
      resolvePending();
      out.title = $('#modal h2')?.textContent; out.text = $('#modal').textContent;
      out.labels = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      const trust0 = k.inner.trust;
      let n2 = 0; Math.random = () => { n2++; return R(); };
      try { const i = out.labels.indexOf('Оставить'); choose(i); } finally { Math.random = R; }
      out.drawsKeep = n2;
      const pet = s.pets.find(p => p.bring291?.child === k.id);
      out.pet = pet ? { owner: pet.household183.owner, keeper: pet.household183.keeper, kind: pet.kind, months: pet.months } : null;
      out.paid = Math.round(cash0 - s.cash); out.cost = Math.round(c().cost * petKinds.cat.adopt);
      out.trust = Math.round(k.inner.trust - trust0); out.pending = s.pending.length;
      __close();
      // «Вернуть, где взяли».
      const t1 = k.inner.trust;
      s.pending = [{ type: 'petBring291', personId: k.id, kind: 'dog', src: 'street', key: k.id + '|t2', sex38: 'm', art38: '', refused: false, cap: false, t: T0 }];
      resolvePending(); const lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      choose(lb.indexOf('Вернуть, где взяли'));
      out.backTrust = Math.round(k.inner.trust - t1); out.backLog = s.log[0]?.title; out.dogs = s.pets.filter(p => p.kind === 'dog').length;
      __close();
      // «Пристроить знакомым».
      const fr = __person('Друг', 60, 36, 'f');
      s.pending = [{ type: 'petBring291', personId: k.id, kind: 'rabbit', src: 'litter', key: k.id + '|t3', sex38: 'm', art38: '', refused: false, cap: false, t: T0 }];
      resolvePending(); const lf = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      out.rabbitSearch = lf.includes('Пока ищем хозяина');
      choose(lf.indexOf('Пристроить знакомым'));
      out.friendsLog = s.log[0]?.title + ' | ' + s.log[0]?.text;
      __close();
      // «Пока ищем хозяина» — механика 275.39.
      petFamily79().find = null;
      s.pending = [{ type: 'petBring291', personId: k.id, kind: 'cat', src: 'street', key: k.id + '|t4', sex38: 'm', art38: '', refused: false, cap: false, t: T0 }];
      resolvePending(); const ls = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      choose(ls.indexOf('Пока ищем хозяина'));
      const z = petFamily79().find;
      out.search = z ? { taken: z.taken27539, status: z.status, pet: !!s.pets.find(p => p.id === z.petId27539) } : null;
      __close();
      out.err = window.__err291;
      return out;
    });
    check(r1.ok === true, '1. pets291.js загружен', r1);
    check(r1.refused > r1.plain && r1.cap > r1.plain && r1.plain > 0, '1. ребёнок приносит животное; чаще после отказа и при полном доме', [r1.plain, r1.refused, r1.cap]);
    check(r1.draws === 0, '1. решение «принёс» не тратит случайных чисел', r1.draws);
    check(/принёс котёнка/.test(r1.title || '') && /уже говорили «нет»/.test(r1.text || ''), '1. окно: «… принёс котёнка», фраза об отказе', [r1.title, r1.text]);
    check(['Оставить', 'Оставить · «ухаживаешь сам»', 'Вернуть, где взяли', 'Пристроить знакомым', 'Пока ищем хозяина'].every(l => r1.labels?.includes(l)), '1. кнопки окна', r1.labels);
    check(r1.pet && r1.pet.owner !== 'player' && r1.pet.keeper === 'player' && r1.pet.kind === 'cat' && r1.pet.months === 2, '1. «Оставить»: котёнок дома, владелец — ребёнок, живёт с вами', r1.pet);
    check(r1.paid === r1.cost && r1.trust > 0 && r1.pending === 0, '1. «Оставить»: обустройство списано, доверие ребёнка +, очередь пуста', [r1.paid, r1.cost, r1.trust, r1.pending]);
    check(r1.drawsKeep === 0, '1. «Оставить» не тратит случайных чисел игры', r1.drawsKeep);
    check(r1.backTrust < 0 && /^Отнесли обратно · /.test(r1.backLog || '') && r1.dogs === 0, '1. «Вернуть, где взяли»: доверие −, запись, щенка нет', [r1.backTrust, r1.backLog, r1.dogs]);
    check(r1.rabbitSearch === false && /^Животное пристроили · /.test(r1.friendsLog || ''), '1. крольчонок из помёта: без «ищем хозяина»; «Пристроить знакомым» — запись', [r1.rabbitSearch, r1.friendsLog]);
    check(r1.search && r1.search.taken === true && r1.search.status === 'checking' && r1.search.pet, '1. «Пока ищем хозяина»: животное у вас, служба проверяет (275.39)', r1.search);
    check(!r1.err, '1. без ошибок pets291', r1.err);

    // ---------- 1б. Зеркально: подросток и родитель ----------
    const { pg: pg2, ctx: ctx2, errors: errors2 } = await page(browser, { country: 'ru', age: '12', gender: 'm' });
    const r1b = await ev(pg2, () => {
      const out = {}; __close(); __grow(12); __close(); s.pets = []; window.__err291 = null;
      const par = parents17().filter(childLocal55); out.parents = par.length; out.mode = s.housing.mode;
      const st = st291(), T0 = s.clock.ticks, R = Math.random; let n = 0; Math.random = () => { n++; return R(); };
      let teen = 0, parent = 0;
      try {
        for (let t = T0; t < T0 + 3000; t++) { s.clock.ticks = t; st.teen = -100; s.pending = []; teenMonth291(st); if (s.pending.length) teen++; }
        s.clock.ticks = T0;
      } finally { Math.random = R; }
      out.teen = teen; out.draws = n;
      // Окно подростка: «Принести домой» — ответ родителей по их предпочтениям.
      const answers = {};
      for (let i = 0; i < 40; i++) {
        s.pets = []; s.pending = [{ type: 'petTeen291', kind: 'cat', key: 'teen|x' + i, sex38: 'f', art38: '', src: 'street', refused: false, cap: false, t: T0 }];
        resolvePending(); const lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
        if (i === 0) out.labels = lb;
        choose(lb.indexOf('Принести домой'));
        const kept = s.pets.length; answers[kept ? 'yes' : 'no'] = (answers[kept ? 'yes' : 'no'] || 0) + 1;
        if (kept && !out.kept) { const p = s.pets[0]; out.kept = { owner: p.household183.owner, keeper: p.household183.keeper, payer: p.household183.payer, home: petAtHome183(p) }; out.keptLog = s.log[0]?.title; }
        if (!kept && !out.noText) out.noText = $('#modal p')?.textContent;
        __close();
      }
      out.answers = answers;
      // Родитель приносит сам.
      s.pets = []; const mom = par[0]; prefsOwn2772(mom).pets = 'cat';
      let pc = 0;
      for (let t = T0; t < T0 + 2400 && !pc; t++) { s.clock.ticks = t; st.parent = -100; s.pending = []; parentMonth291(st); if (s.pending.length) pc = t; }
      out.parentQ = s.pending[0]?.type; out.parentPet = s.pets[0] ? { owner: s.pets[0].household183.owner === mom.id || par.some(p => p.id === s.pets[0].household183.owner), by: !!s.pets[0].parent291 } : null;
      out.parentLog = s.log[0]?.title;
      out.heroHours = petHours();
      s.clock.ticks = T0;
      if (s.pending[0]) { resolvePending(); out.parentLabels = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent); __close(); }
      out.err = window.__err291;
      return out;
    });
    check(r1b.parents > 0 && r1b.mode === 'parents', '1б. герой-подросток живёт с родителями', r1b);
    check(r1b.teen > 0 && r1b.draws === 0, '1б. подросток приносит животное (по зерну, без случайных чисел)', [r1b.teen, r1b.draws]);
    check(r1b.labels?.includes('Принести домой') && (r1b.answers?.yes || 0) > 0 && (r1b.answers?.no || 0) > 0, '1б. «Принести домой»: родители то разрешают, то нет', r1b.answers);
    check(r1b.kept && r1b.kept.owner === 'player' && r1b.kept.keeper !== 'player' && r1b.kept.home === true && /^Новый жилец · /.test(r1b.keptLog || ''), '1б. разрешили: питомец ваш, живёт у родителей, дома; запись «Новый жилец»', [r1b.kept, r1b.keptLog]);
    check(/Нет\./.test(r1b.noText || ''), '1б. отказ: «Нет. Неси обратно…»', r1b.noText);
    check(r1b.parentQ === 'petParent291' && r1b.parentPet?.owner && r1b.parentPet.by && /^Новый жилец · /.test(r1b.parentLog || ''), '1б. родитель приносит сам: питомец родителя, запись, окно реакции', r1b);
    check(r1b.heroHours === 0, '1б. питомец, которого принёс родитель, — его уход (у героя 0 ч)', r1b.heroHours);
    check(['Обрадоваться', 'Промолчать', 'Сказать, что вы против'].every(l => r1b.parentLabels?.includes(l)), '1б. окно реакции на питомца от родителя', r1b.parentLabels);
    check(!r1b.err && !errors2.length, '1б. без ошибок', [r1b.err, errors2.slice(0, 2)]);
    await ctx2.close();

    // ---------- 2. Партнёр и часы ухода ----------
    const r2 = await ev(pg, () => {
      __close(); s.pets = []; window.__err291 = null;
      const out = {};
      const h = kd => { s.pets = [__pet(kd, 'shared')]; return petHours(); };
      let P = __partnerView('dog', 'love', 'dog'); out.love = h('dog');
      P = __partnerView('dog', 'silent', 'indiff'); out.silent = h('dog');
      P = __partnerView('dog', 'nohelp', 'indiff'); out.nohelp = h('dog');
      P = __partnerView('dog', 'forbid', 'none'); out.forbid = h('dog');
      P.cohabit = false; out.alone = h('dog'); P.cohabit = true;
      // Питомец партнёра — его уход.
      s.pets = [__pet('dog', P.id, { keeper: P.id, payer: P.id })]; out.partnerOwn = petHours();
      // Окно «завести»: «напрочь против» — серая с причиной и «Завести всё равно».
      s.pets = [];
      petAcquireMenu38(petOffer38('dog'));
      out.acq = [...document.querySelectorAll('#modal .options button')].map(b => ({ l: b.childNodes[0]?.textContent, d: b.disabled, h: b.querySelector('small')?.textContent }));
      __close();
      P = __partnerView('dog', 'love', 'dog');
      petAcquireMenu38(petOffer38('dog'));
      out.acqLove = [...document.querySelectorAll('#modal .options button')].map(b => ({ l: b.childNodes[0]?.textContent, d: b.disabled, h: b.querySelector('small')?.textContent }));
      __close();
      // Заведённый при любящем партнёре — общий.
      const pet = adoptNow291('shared-test', { kind: 'dog', sex38: 'm', art38: '', source38: 'shelter', price: petKinds.dog.adopt, months: 12 });
      out.sharedOwner = pet?.household183?.owner; out.sharedWith = pet?.household183?.with291 === P.id;
      petDetails(pet.id); out.detail = $('#modal').textContent; __close();
      // Неделя 276: строка «Питомцы» = petHours.
      const L = week276(); out.weekPets = (L.lines.find(l => l.id === 'pets')?.hours) ?? 0; out.petHours = petHours();
      out.err = window.__err291;
      return out;
    });
    check(r2.love === 0, '2. партнёр-собачник, живёте вместе: у героя 0 ч', r2.love);
    check(r2.silent === 3.5 && r2.nohelp === 7 && r2.forbid === 7 && r2.alone === 7, '2. «промолчит» — пополам; «не поможет» и «запретит» — всё на герое; без партнёра — всё', r2);
    check(r2.partnerOwn === 0, '2. питомец партнёра — его уход', r2.partnerOwn);
    const acqF = (r2.acq || []).find(o => o.l === 'Подготовить переезд домой'), any = (r2.acq || []).find(o => o.l === 'Завести всё равно');
    check(acqF?.d === true && /напрочь против собаки/.test(acqF?.h || '') && any && !any.d && /ссора/i.test(any.h || ''), '2. «запретит»: серая кнопка с причиной и «Завести всё равно» (ссора)', r2.acq);
    const acqL = (r2.acqLove || []).find(o => o.l === 'Подготовить переезд домой');
    check(acqL && !acqL.d && /любит собак — уход возьмёт на себя/.test(acqL.h || '') && /у вас 0 ч/.test(acqL.h || ''), '2. подсказка: отношение партнёра и часы', acqL);
    check(r2.sharedOwner === 'shared' && r2.sharedWith && /ВладелецОбщий — вы и /.test(r2.detail || ''), '2. заведённый вместе — общий, в карточке «общий — вы и …»', [r2.sharedOwner, r2.detail]);
    check(Math.abs(r2.weekPets - r2.petHours) < .01, '2. неделя 276: строка «Питомцы» = часы героя', [r2.weekPets, r2.petHours]);
    check(!r2.err, '2. без ошибок pets291', r2.err);

    // ---------- 3. Уход как условие ----------
    const r3 = await ev(pg, () => {
      __close(); s.pets = []; window.__err291 = null;
      const out = {};
      const P = __partnerView('cat', 'nohelp', 'indiff');
      const k = s.people.find(p => p.role === 'Ребенок' && p.alive) || __kid(10, 'm', P); k.age = 10; k.inner.trust = 70; childState55(k).fatigue = 30;
      childhood55().requests = []; childState55(k).nextRequest = 0;
      const q = childOffer55(k, 'pet'); q.petKind = 'cat';
      childRequestMenu55(q.id);
      out.labels = [...document.querySelectorAll('#modal .options button')].map(b => ({ l: b.childNodes[0]?.textContent, d: b.disabled, h: b.querySelector('small')?.textContent }));
      const self = out.labels.findIndex(o => o.l === 'Согласиться с условием · «ухаживаешь сам»');
      choose(self);
      out.cond = q.cond291; out.status = q.status;
      __month();
      const pet = s.pets.find(p => p.child55 === k.id);
      out.pet = pet ? { owner: pet.household183.owner === k.id, care: pet.care291?.status } : null;
      out.heroHours = petHours(); out.kidWeek = childWeek27526(k).pet291; out.line = weekLine27526(k, childWeek27526(k));
      // Проверка раз в квартал: рано или поздно перестаёт ухаживать.
      const c = pet.care291; let stopAt = null;
      for (let i = 0; i < 40 && c.status === 'ok'; i++) { s.clock.ticks++; c.check = Math.min(c.check, s.clock.ticks); careMonth291(); if (c.status === 'stopped') stopAt = i; }
      out.stopped = c.status;
      out.heroHoursStopped = petHours();
      const items = decisionItems24().filter(i => i.ref?.kind === 'pet291');
      out.item = items[0] ? { title: items[0].title, note: items[0].note } : null;
      openDecision24('pet291', pet.id);
      out.stopTitle = $('#modal h2')?.textContent; out.stopLabels = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      const tr0 = k.inner.trust, f0 = childState55(k).fatigue;
      choose(out.stopLabels.indexOf('Настоять'));
      out.insist = { status: c.status, trust: Math.round(k.inner.trust - tr0), tired: Math.round(childState55(k).fatigue - f0) };
      // Без ответа: часы снова на взрослых, близость −.
      c.status = 'stopped'; c.until = s.clock.ticks; const tr1 = k.inner.trust;
      careMonth291(); out.expire = { status: c.status, trust: Math.round(k.inner.trust - tr1), hours: petHours() };
      // «Пристроить животное».
      c.status = 'stopped'; c.until = s.clock.ticks + 2; openDecision24('pet291', pet.id);
      const lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      choose(lb.indexOf('Пристроить животное'));
      out.rehome = { inPets: s.pets.some(p => p.id === pet.id), log: s.log[0]?.title };
      // Возраст: собака — с 10, кошка — с 8.
      k.age = 7; out.ageWhy = selfWhy291(k, 'cat'); k.age = 9; out.dogWhy = selfWhy291(k, 'dog'); k.age = 10;
      out.err = window.__err291;
      return out;
    });
    const sl = (r3.labels || []).find(o => o.l === 'Согласиться с условием · «ухаживаешь сам»'), pl = (r3.labels || []).find(o => /^Согласиться с условием · оценки не ниже \d+( до конца четверти)?$/ /* 275.61: порог на выбор, срок — в подсказке */.test(o.l || ''));
    check(sl && !sl.d && /в неделе ребёнка, у вас 0 ч/.test(sl.h || '') && pl, '3. в просьбе: «ухаживаешь сам» и «оценки не ниже N до конца четверти»', r3.labels);
    check(r3.cond === 'self' && r3.pet?.owner && r3.pet.care === 'ok', '3. «ухаживаешь сам»: питомец ребёнка, уговор действует', r3);
    check(r3.heroHours === 0 && r3.kidWeek === 2 && /уход за питомцем 2 ч/.test(r3.line || ''), '3. часы ухода — в неделе ребёнка, у героя 0', [r3.heroHours, r3.kidWeek, r3.line]);
    check(r3.stopped === 'stopped' && r3.heroHoursStopped === 2, '3. перестал ухаживать — уход снова у взрослых (без партнёра-помощника — всё на вас)', [r3.stopped, r3.heroHoursStopped]);
    check(/^Перестал ухаживать · /.test(r3.item?.title || '') && /^Перестал ухаживать · /.test(r3.stopTitle || '') && ['Взять уход на себя', 'Настоять', 'Пристроить животное'].every(l => r3.stopLabels?.includes(l)), '3. пункт «Ожидают ответа» и окно «Перестал ухаживать»', [r3.item, r3.stopTitle, r3.stopLabels]);
    check(r3.insist?.status === 'ok' && r3.insist.trust < 0 && r3.insist.tired > 0, '3. «Настоять»: уговор снова, близость −, усталость ребёнка +', r3.insist);
    check(r3.expire?.status === 'parent' && r3.expire.trust < 0 && r3.expire.hours === 2, '3. без ответа: уход на взрослых, близость −', r3.expire);
    check(r3.rehome && !r3.rehome.inPets && /^Животное пристроили · /.test(r3.rehome.log || ''), '3. «Пристроить животное»: питомца нет, запись', r3.rehome);
    check(/с 8 лет/.test(r3.ageWhy || '') && /с 10 лет/.test(r3.dogWhy || ''), '3. самому ухаживать: кошка с 8, собака с 10', [r3.ageWhy, r3.dogWhy]);
    check(!r3.err, '3. без ошибок pets291', r3.err);

    // ---------- 3б. Уговор об оценках ----------
    const r3b = await ev(pg, () => {
      __close(); s.pets = []; window.__err291 = null;
      const out = {};
      const k = s.people.find(p => p.role === 'Ребенок' && p.alive); k.age = 11; k.school.grades = 70;
      const mk = () => { childhood55().requests = []; const q = childOffer55(k, 'pet'); q.petKind = 'cat'; return q; };
      // Выполнил — «Завести кошку».
      let q = mk(); promise291(q.id); const st = st291(), pr = st.promises.at(-1);
      out.min = pr.min; out.qStatus = q.status;
      k.school.grades = pr.min + 1; pr.due = s.clock.ticks; s.pending = []; promiseMonth291(st);
      out.q1 = s.pending[0]?.type; out.ok1 = s.pending[0]?.ok;
      resolvePending(); let lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent); out.okLabels = lb; out.okTitle = $('#modal h2')?.textContent;
      choose(lb.indexOf('Завести кошку'));
      out.planned = pr.status;
      __month();
      const pet = s.pets.find(p => p.id === pr.pet);
      out.kept = { status: pr.status, owner: pet?.household183?.owner === k.id };
      // Выполнил, а питомца не завели — близость сильно −.
      q = mk(); promise291(q.id); const pr2 = st.promises.at(-1); k.school.grades = pr2.min + 2; pr2.due = s.clock.ticks; s.pending = []; promiseMonth291(st);
      resolvePending(); lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      const t0 = k.inner.trust; choose(lb.indexOf('Не заводить'));
      out.broken = { status: pr2.status, trust: Math.round(k.inner.trust - t0), log: s.log[0]?.title };
      // Не выполнил — отказ без ссоры или ещё попытка.
      q = mk(); promise291(q.id); const pr3 = st.promises.at(-1); k.school.grades = pr3.min - 5; pr3.due = s.clock.ticks; s.pending = []; promiseMonth291(st);
      out.ok3 = s.pending[0]?.ok; resolvePending(); lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent); out.failLabels = lb;
      choose(lb.indexOf('Ещё одна попытка')); out.retry = { status: pr3.status, due: pr3.due - s.clock.ticks };
      pr3.due = s.clock.ticks; s.pending = []; promiseMonth291(st); resolvePending(); lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      const t1 = k.inner.trust; choose(lb.indexOf('Отказать: уговор есть уговор'));
      out.failed = { status: pr3.status, trust: Math.round(k.inner.trust - t1), log: s.log[0]?.title };
      out.err = window.__err291;
      return out;
    });
    check(r3b.qStatus === 'answered' && r3b.min >= 40, '3б. уговор об оценках записан', r3b);
    check(r3b.q1 === 'petPromise291' && r3b.ok1 === true && /^Уговор выполнен · /.test(r3b.okTitle || '') && r3b.okLabels?.includes('Завести кошку'), '3б. выполнил — окно «Уговор выполнен»', [r3b.okTitle, r3b.okLabels]);
    check(r3b.planned === 'planned' && r3b.kept?.status === 'kept' && r3b.kept.owner, '3б. «Завести кошку» — питомец появился, он ребёнка', r3b.kept);
    check(r3b.broken?.status === 'broken' && r3b.broken.trust <= -10 && /^Обещание не выполнено · /.test(r3b.broken.log || ''), '3б. выполнил, а не завели — близость сильно −, запись', r3b.broken);
    check(r3b.ok3 === false && r3b.failLabels?.includes('Ещё одна попытка') && r3b.retry?.status === 'active' && r3b.retry.due === 3 && r3b.failed?.status === 'failed' && r3b.failed.trust === 0, '3б. не выполнил — «ещё одна попытка» или отказ без ссоры', [r3b.failLabels, r3b.retry, r3b.failed]);
    check(!r3b.err, '3б. без ошибок pets291', r3b.err);

    // ---------- 4. Съезд от родителей ----------
    const { pg: pg4, ctx: ctx4, errors: errors4 } = await page(browser, { country: 'nl', age: '18', gender: 'f' });
    const r4 = await ev(pg4, () => {
      const out = {}; __close(); s.pets = []; window.__err291 = null;
      __grow(20); s.job = generateJob(); s.job.salary = Math.round(c().wage * 2); s.cash = c().cost * 4;
      const mom = parents17().find(childLocal55) || __person('Мать', 70, 50, 'f'); mom.inner.trust = 70; mom.city18 = residenceCity();
      try { activateHome(); moveHome('parents', residenceCity(), 'center', null, mom.id); } catch (e) { out.e1 = String(e); }
      __close();
      out.mode = s.housing.mode;
      const own = __pet('dog', 'player');
      const fam = __pet('cat', mom.id, { keeper: mom.id, payer: mom.id, familyGift67: true });
      out.home = petsAtParents291().map(p => p.name);
      // Друг, у которого можно пожить.
      const fr = __person('Друг', 70, 21, 'f'); fr.inner.trust = 80;
      out.why = { own: takeWhy291(own, 'host'), famDorm: takeWhy291(fam, 'dorm') };
      moveHome('host', residenceCity(), 'center', null, fr.id);
      out.title = $('#modal h2')?.textContent;
      out.labels = [...document.querySelectorAll('#modal .options button')].map(b => ({ l: b.childNodes[0]?.textContent, d: b.disabled, h: b.querySelector('small')?.textContent }));
      out.modeBefore = s.housing.mode;
      // Кошка остаётся (по умолчанию семейный — у родителей), собаку забираем.
      const go = out.labels.findIndex(o => o.l === 'Переехать'); choose(go);
      finishLeave291();
      out.modeAfter = s.housing.mode;
      out.own = s.pets.some(p => p.id === own.id) ? { owner: own.household183.owner, keeper: own.household183.keeper, home: petAtHome183(own) } : null;
      out.famIn = s.pets.some(p => p.id === fam.id);
      out.famNpc = estates58().pets.some(a => a.pet?.id === fam.id && a.owner === mom.id && a.status === 'owned');
      out.hours = petHours(); out.dogH = petKinds.dog.hours;
      out.budget = Math.round(((lines27514().out.find(l => l.id === 'pets') || {}).v) || 0); out.dogCost = Math.round(petMonthly98('dog'));
      out.stayLog = s.log.find(e => /^Остаётся у родителей · /.test(e.title))?.title;
      out.card = (personSections42(mom) || []).some(sec => (sec.rows || sec.facts || []).some(r => r && (r.value === fam.name || r.v === fam.name)));
      // Без окна (из хода месяца): свой — с вами, семейный — у родителей; в общежитие — никого.
      s.pets = []; moveHome('parents', residenceCity(), 'center', null, mom.id); __close();
      const own2 = __pet('rabbit', 'player'), fam2 = __pet('dog', mom.id, { keeper: mom.id, payer: mom.id });
      pets291InMonth = 1; try { moveHome('host', residenceCity(), 'center', null, fr.id); } finally { pets291InMonth = 0; }
      out.noWindow = !$('#modal').open; finishLeave291();
      out.def = { own: s.pets.some(p => p.id === own2.id), fam: s.pets.some(p => p.id === fam2.id) };
      out.err = window.__err291;
      return out;
    });
    check(r4.mode === 'parents' && r4.home?.length === 2, '4. взрослый герой живёт у родителей с двумя питомцами', r4);
    check(r4.title === 'Питомцы и съезд' && (r4.labels || []).some(o => o.l === 'Забрать с собой · Рекс') && (r4.labels || []).some(o => o.l === 'Забрать с собой · Мурка') && r4.modeBefore === 'parents', '4. перед съездом — окно «Питомцы и съезд» с «Забрать с собой · Кличка»', r4.labels);
    check(/В общежитие заселяются без питомцев/.test(r4.why?.famDorm || '') && r4.why?.own === '', '4. общежитие — серая с причиной', r4.why);
    check(r4.modeAfter === 'host' && r4.own && r4.own.owner === 'player' && r4.own.keeper === 'player' && r4.own.home, '4. забрали — живёт с вами', r4.own);
    check(r4.famIn === false && r4.famNpc === true && /^Остаётся у родителей · /.test(r4.stayLog || ''), '4. оставили — у мамы (питомец близкого), не ваш; запись', [r4.famIn, r4.famNpc, r4.stayLog]);
    check(r4.hours === r4.dogH && r4.budget === r4.dogCost, '4. часы и расходы — только забранного', [r4.hours, r4.budget, r4.dogCost]);
    check(r4.card === true, '4. оставленный виден в карточке мамы', r4.card);
    check(r4.noWindow && r4.def?.own === true && r4.def?.fam === false, '4. без окна: свой — с вами, семейный — у родителей', r4.def);
    check(!r4.err && !errors4.length, '4. без ошибок', [r4.err, errors4.slice(0, 2)]);
    await ctx4.close();

    // ---------- 5. Свои и общие, расставание ----------
    const r5 = await ev(pg, () => {
      __close(); s.pets = []; window.__err291 = null;
      const out = {};
      const P = __partnerView('dog', 'love', 'dog');
      const shared = __pet('dog', 'shared'); shared.household183.with291 = P.id;
      const mine = __pet('cat', 'player');
      const theirs = __pet('rabbit', P.id, { keeper: P.id, payer: P.id, fromPartner291: P.id });
      // Расставание.
      P.role = 'Бывший партнер'; P.cohabit = false; s.pending = [];
      splitMonth291();
      out.q = s.pending.map(q => q.type);
      out.theirsGone = !s.pets.some(p => p.id === theirs.id) && estates58().pets.some(a => a.pet?.id === theirs.id && a.owner === P.id);
      out.mineStays = s.pets.some(p => p.id === mine.id) && mine.household183.owner === 'player';
      out.ownLog = s.log.find(e => /^Питомец после расставания · /.test(e.title))?.text;
      s.pending = s.pending.filter(q => q.type === 'petSplit291');
      resolvePending();
      out.title = $('#modal h2')?.textContent; out.labels = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      choose(out.labels.indexOf('Отдать'));
      out.gave = !s.pets.some(p => p.id === shared.id) && estates58().pets.some(a => a.pet?.id === shared.id && a.owner === P.id);
      // «Оставить себе».
      const sh2 = __pet('dog', 'shared'); sh2.household183.with291 = P.id; s.pending = []; splitMonth291(); resolvePending();
      const lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      choose(lb.indexOf('Оставить себе'));
      out.kept = { owner: sh2.household183.owner, log: s.log[0]?.title };
      // Новый партнёр переезжает к вам со своим питомцем (из estates58).
      const Q = __person('Партнер', 70, s.age, 'm'); Q.cohabit = false;
      const st = st291(); st.cohab = null; moveInMonth291(st);
      const npcPet = { id: 'npc-dog-291', kind: 'dog', name: 'Барон', sex38: 'm', alive: true, months: 40, life: 160, notes: [], bond: 50, withYou: 0, lastCare: -1 };
      estates58().pets.push({ id: 'fp291', owner: Q.id, pet: npcPet, status: 'owned' });
      Q.cohabit = true; Q.city18 = residenceCity(); P.role = 'Бывший партнер';
      const h0 = petHours(); moveInMonth291(st);
      const moved = s.pets.find(p => p.id === 'npc-dog-291');
      out.moveIn = moved ? { owner: moved.household183.owner === Q.id, keeper: moved.household183.keeper === Q.id, payer: moved.household183.payer === Q.id, dh: petHours() - h0, log: s.log[0]?.title } : null;
      out.budgetPets = Math.round(((lines27514().out.find(l => l.id === 'pets') || {}).v) || 0);
      out.playerPets = Math.round(s.pets.filter(p => p.alive && petHousehold183(p).payer === 'player').reduce((n, p) => n + petMonthly98(p.kind), 0));
      // Старый сожитель (до 291) — ничего задним числом.
      s.pets291 = null; const st2 = st291(); out.oldCohab = st2.cohab === Q.id;
      out.err = window.__err291;
      return out;
    });
    check(r5.q?.includes('petSplit291') && /^Кто забирает «Рекс»$/.test(r5.title || '') && ['Оставить себе', 'Отдать', 'Договориться видеться'].every(l => r5.labels?.includes(l)), '5. расставание: окно «Кто забирает «Кличка»»', [r5.q, r5.title, r5.labels]);
    check(r5.theirsGone && /забирает своего питомца/.test(r5.ownLog || ''), '5. свой питомец партнёра уходит с ним', [r5.theirsGone, r5.ownLog]);
    check(r5.mineStays, '5. ваш питомец остаётся вашим', r5.mineStays);
    check(r5.gave === true, '5. «Отдать» — общий питомец у бывшего партнёра', r5.gave);
    check(r5.kept?.owner === 'player' && /^Питомец после расставания · /.test(r5.kept.log || ''), '5. «Оставить себе» — ваш, запись', r5.kept);
    check(r5.moveIn && r5.moveIn.owner && r5.moveIn.keeper && r5.moveIn.payer && r5.moveIn.dh === 0 && /^Новый жилец · /.test(r5.moveIn.log || ''), '5. партнёр переезжает со своим питомцем: его, часы у героя не растут', r5.moveIn);
    check(r5.budgetPets === r5.playerPets, '5. «Финансы»: питомцы — только те, за кого платите вы', [r5.budgetPets, r5.playerPets]);
    check(r5.oldCohab === true, '5. сожитель из сохранения до 291 животных задним числом не привозит', r5.oldCohab);
    check(!r5.err, '5. без ошибок pets291', r5.err);

    // ---------- 6. Бюджет = прогноз = факт, NaN, случайные числа ----------
    const r6 = await ev(pg, () => {
      __close(); window.__err291 = null;
      const out = {};
      s.cash = c().cost * 5;
      const P = __partnerView('dog', 'silent', 'indiff');
      const k = s.people.find(p => p.role === 'Ребенок' && p.alive);
      s.pets = [__pet('dog', 'shared'), __pet('cat', k.id), __pet('rabbit', P.id, { keeper: P.id, payer: P.id })];
      s.pets[1].care291 = { child: k.id, since: s.clock.ticks, check: s.clock.ticks + 3, status: 'ok', checks: 0, insist: 0 };
      const line = (lines27514().out.find(l => l.id === 'pets') || {}).v || 0;
      const fc = forecast27514(1); out.fcOk = Array.isArray(fc) || typeof fc === 'object';
      const tick = s.clock.ticks + 1;
      __month();
      const rec = finance39().receipts.filter(q => q.kind === 'pets' && q.tick === tick).reduce((n, q) => n + (q.due || 0), 0);
      out.line = Math.round(line); out.fact = Math.round(rec);
      const L = week276(); out.weekFinite = L.lines.every(l => Number.isFinite(l.hours)) && Number.isFinite(petHours()) && Number.isFinite(capacity());
      const w = childWeek27526(k); out.kidFinite = ['free', 'slack', 'rest', 'eq', 'f', 'target', 'pet291'].every(x => Number.isFinite(w[x]));
      const b = monthlyBudget(); out.budgetFinite = Object.values(b).every(v => typeof v !== 'number' || Number.isFinite(v));
      // Год жизни: месяцы питомцев 291 не тратят случайных чисел (month291 отдельно).
      const R = Math.random; let n = 0; Math.random = () => { n++; return R(); };
      try { for (let i = 0; i < 24; i++) { s.clock.ticks++; s.pets291.last = -1; month291(); s.pending = []; } } finally { Math.random = R; }
      out.draws = n;
      out.err = window.__err291;
      return out;
    });
    check(r6.line === r6.fact && r6.line > 0, '6. бюджет = факт: строка «Питомцы» = списание месяца', [r6.line, r6.fact]);
    check(r6.weekFinite && r6.kidFinite && r6.budgetFinite && r6.fcOk, '6. без NaN: неделя, неделя ребёнка, бюджет, прогноз', r6);
    check(r6.draws === 0, '6. месяц 291 не тратит случайных чисел игры', r6.draws);
    check(!r6.err && !errors.length, '6. без ошибок страницы', [r6.err, errors.slice(0, 3)]);

    // ---------- 7. По проверке: окна, сроки, «отложить», смерть ----------
    const r7 = await ev(pg, () => {
      __close(); s.pets = []; window.__err291 = null;
      const out = {};
      const P = __partnerView('dog', 'nohelp', 'indiff');
      const k = s.people.find(p => p.role === 'Ребенок' && p.alive); k.age = 10;
      // Устаревшее окно при пустой очереди отпускает время.
      s.clock.running = false; s.clock.resumeAfterChoice = true;
      s.pending = [{ type: 'petBring291', personId: 'nobody', kind: 'cat', src: 'street', key: 'x|1', t: s.clock.ticks }];
      resolvePending();
      out.stale = { pending: s.pending.length, modal: $('#modal').open, running: s.clock.running };
      __close(); s.clock.running = false;
      // Пункт «перестал ухаживать»: срок на самом объекте.
      const pet = __pet('cat', k.id); pet.care291 = { child: k.id, since: s.clock.ticks, check: s.clock.ticks, status: 'ok', checks: 0, insist: 0 };
      let n = 0; while (pet.care291.status === 'ok' && n++ < 60) { s.clock.ticks++; pet.care291.check = s.clock.ticks; careMonth291(); }
      out.expires = pet.care291.expires === pet.care291.until && Number.isFinite(pet.care291.until);
      // «Взять уход на себя» — через окно «Неделя не сходится», если не помещается.
      s.workHours = 80; const g0 = window.gate276; let gated = null;
      window.gate276 = item => { gated = item; return false; };
      try { openDecision24('pet291', pet.id); const lb = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent); choose(lb.indexOf('Взять уход на себя')); } finally { window.gate276 = g0; }
      out.gate = { label: gated?.label, hours: gated?.hours, status: pet.care291.status };
      s.workHours = 30; __close();
      // «Отложить» при серой «Завести».
      pet.care291.status = 'ended'; /* 275.61: ребёнок, бросивший уход за своим питомцем, нового не просит */
      childhood55().requests = []; const q = childOffer55(k, 'pet'); q.petKind = 'cat'; promise291(q.id); const pr = st291().promises.at(-1);
      k.school.grades = 99; pr.due = s.clock.ticks; s.pending = []; promiseMonth291(st291());
      const cash = s.cash; s.cash = 0; resolvePending();
      const lb2 = [...document.querySelectorAll('#modal .options button')].map(b => ({ l: b.childNodes[0]?.textContent, d: b.disabled }));
      out.later = lb2;
      const iL = lb2.findIndex(o => o.l === 'Отложить'); if (iL >= 0) choose(iL);
      out.laterState = { status: pr.status, passed: pr.passed, due: pr.due - s.clock.ticks };
      k.school.grades = 10; pr.due = s.clock.ticks; s.pending = []; promiseMonth291(st291()); out.laterOk = s.pending[0]?.ok; s.pending = []; s.cash = cash; __close();
      // Улица: «Завести всё равно» — после прежних вариантов.
      const Pf = __partnerView('cat', 'forbid', 'none');
      s.pending = [{ type: 'street79', findId: 'st291', kind: 'cat', art38: '', country: s.country, city: residenceCity(), owner: false }];
      streetDecision79(s.pending[0]);
      out.street = [...document.querySelectorAll('#modal .options button')].map(b => b.childNodes[0]?.textContent);
      __close();
      out.err = window.__err291;
      return out;
    });
    check(r7.stale && r7.stale.pending === 0 && !r7.stale.modal && r7.stale.running === true, '7. устаревшее окно при пустой очереди отпускает время', r7.stale);
    check(r7.expires, '7. пункт «перестал ухаживать»: срок на самом объекте (quickDismiss59)', r7);
    check(r7.gate?.hours > 0 && r7.gate.status === 'stopped', '7. «Взять уход на себя» — через окно «Неделя не сходится»', r7.gate);
    check((r7.later || []).some(o => o.l === 'Отложить' && !o.d) && r7.laterState?.status === 'active' && r7.laterState.passed && r7.laterState.due === 1 && r7.laterOk === true, '7. «Завести» серая — «Отложить»: уговор в силе, оценки больше не проверяются', [r7.later, r7.laterState, r7.laterOk]);
    check(Array.isArray(r7.street) && r7.street.slice(0, 3).join('|') === 'Сообщить местной службе|Забрать к себе, пока ищут хозяина|Пройти мимо' && r7.street[3] === 'Завести всё равно', '7. улица: «Завести всё равно» — после прежних вариантов', r7.street);
    check(!r7.err, '7. без ошибок pets291', r7.err);
    await ctx.close();

    // ---------- 8. Смерть с общим питомцем → продолжение за партнёра ----------
    const { pg: pg8, ctx: ctx8, errors: errors8 } = await page(browser, { country: 'de', age: '18', gender: 'f' });
    const r8 = await ev(pg8, () => {
      __adult({ age: 45 }); window.__err291 = null; s.pets = [];
      const P = __partnerView('dog', 'love', 'dog'); P.married = true; s.housing.occupant = P.id; P.cohabit = true;
      const k = __kid(10, 'm', P);
      const shared = __pet('dog', 'shared'); shared.household183.with291 = P.id; shared.name = 'Барон';
      const kids = __pet('cat', k.id); kids.name = 'Муся';
      s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      const rec = estates58().pets.map(r => ({ name: r.pet?.name, owner: r.owner === P.id ? 'P' : r.owner }));
      let ok = false; try { ok = continueAs274(P.id); } catch (e) { return { e: String(e) }; }
      if ($('#modal').open) closeModal();
      return { ok, rec, pets: (s.pets || []).filter(p => p.alive).map(p => p.name), err: window.__err291 };
    });
    check(r8.ok && (r8.rec || []).some(x => x.name === 'Барон' && x.owner === 'P') && (r8.rec || []).some(x => x.name === 'Муся'), '8. смерть: общий — партнёру, питомец ребёнка — через наследство (предложение близким)', r8);
    check((r8.pets || []).includes('Барон') && (r8.pets || []).includes('Муся'), '8. продолжение за партнёра: общий питомец и питомец ребёнка дома', r8);
    check(!r8.err && !errors8.length, '8. без ошибок', [r8.err, errors8.slice(0, 2)]);
    await ctx8.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
