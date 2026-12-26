// Проверки сборки 275.46 «Просьба о питомце и сцена партнёра» (fixes27546.js и точечные правки prefs2772.js, pets260.js).
//   node tools/verify27546_pets.js   — без сервера, игра раздаётся с диска
//   BASE=1 — index.html без fixes27546.js: просьба ребёнка о питомце приходит и при полном доме, сценой petPair из очереди
//   старого сохранения управляет прежняя prefs2772 (правка petNew2772 остаётся в файле, её проверки проходят и так).
//   Проверки того, что делает fixes27546.js, падают.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27546\.js[^"]*"><\/script>/, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 400) }; } };

async function page(browser, { seed = 27536, country = 'de', age = '18', gender = 'f', viewport = { width: 390, height: 844 } } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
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
    window.__seed = seed;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__months = n => { for (let i = 0; i < n && !s.dead; i++) __month(); };
    window.__calm = () => { const r0 = seeded269(seed + 9); Math.random = () => .5 + .49 * r0(); };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    // Взрослый с работой и съёмным жильём (как сценарии сверки «деньги и время»).
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 2));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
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
      const i = order.indexOf('fixes27546.js');
      check(i > order.indexOf('fixes27544.js') && i > order.indexOf('prefs2772.js') && i < order.indexOf('bootstrap61.js'), '0. fixes27546.js — после fixes27544.js и prefs2772.js, до bootstrap61.js', order.slice(-6));
      check(/fixes27546\.js\?v=275\.46/.test(INDEX_RAW) && /prefs2772\.js\?v=(275\.46|28\d|29\d)/ /* 288: и новее */.test(INDEX_RAW) && /pets260\.js\?v=275\.46/.test(INDEX_RAW), '0. index.html: ?v=275.46 у fixes27546, prefs2772, pets260');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27546.js') && !/\s/.test(assets) && JSON.stringify(list) === JSON.stringify([...list].sort()), '0. offline-assets.json: fixes27546.js, одна строка, по алфавиту, без \\n');
      check(/'life-offline-(275\.(4[6-9]|[5-9]\d)|2[89]\d|3\d\d)(\.\d+)*'/ /* и новее, с точкой (287.2) */.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-275.46');
      check(!/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, 'fixes27546.js'), 'utf8')), '0. без lookbehind');
      const cm = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8');
      check(/275\.46/.test(cm) && /fixes27546/.test(cm), '0. CLAUDE.md: абзац о 275.46');
      const ch = fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8');
      check(/^СБОРКА 275\.46/m.test(ch), '0. CHANGES-275.txt: раздел 275.46');
      check(/petNew2772/.test(fs.readFileSync(path.join(ROOT, 'prefs2772.js'), 'utf8')) && !/pushScene2772\('petPair'/.test(fs.readFileSync(path.join(ROOT, 'prefs2772.js'), 'utf8')), '0. prefs2772.js: petPair больше не ставится');
    }

    // ---------- 1. Просьба ребёнка о питомце ----------
    const { pg, ctx, errors } = await page(browser, { country: 'nl', age: '34', gender: 'f', viewport: { width: 1280, height: 900 } });
    const r1 = await ev(pg, () => {
      window.mkPet46 = (i, kd) => ({ id: 'pt46' + i, kind: kd, name: 'П' + i, sex38: 'm', alive: true, notes: [], months: 24, life: 200, seen2772: 1 });
      __grow(34); __close(); __calm();
      if (!s.traits2772) s.traits2772 = {}; s.traits2772.on = true;
      const P = __person('Партнер', 70, 35, 'm'); P.cohabit = true; P.city18 = residenceCity();
      const k = person('Ребенок', 8, 'f'); k.parentId = P.id; k.birth49 = { method: 'birth', parents: ['player', P.id] }; k.bond = 75; k.city18 = residenceCity(); k.country = s.country; s.people.push(k); enrichPerson(k); familySchoolState();
      const out = { on: traitsOn2772() };
      const ask = (pets, pref) => {
        s.pets = pets.map((kd, i) => mkPet46(i, kd));
        const z = childhood55(); z.requests = z.requests.filter(q => q.person !== k.id);
        prefs2772(k).pets = pref;
        const R = Math.random; let n = 0; Math.random = () => { n++; return R(); };
        let q, kinds;
        try { kinds = childKinds55(k); q = childOffer55(k, 'pet'); } finally { Math.random = R; }
        const res = { has: !!q, kind: q?.petKind, inKinds: kinds.includes('pet'), draws: n };
        if (q) { z.requests = z.requests.filter(x => x.id !== q.id); }
        return res;
      };
      out.full = ask(['dog', 'dog', 'cat', 'cat'], 'dog');
      out.fullCat = ask(['dog', 'dog', 'cat', 'cat'], 'cat');
      out.twoDogs = ask(['dog', 'dog'], 'dog');
      out.twoDogsRabbit = ask(['dog', 'dog'], 'rabbit');
      out.twoDogsCat = ask(['dog', 'dog'], 'cat');
      out.oneCat = ask(['cat'], 'dog');
      out.oneCatCat = ask(['cat'], 'cat');
      out.three = ask(['dog', 'cat', 'rabbit'], 'dog');
      out.none = ask([], 'dog');
      s.pets = [];
      return out;
    });
    check(r1.on === true, '1. «Характер» включён', r1);
    check(r1.full?.has === false && r1.full.inKinds === false && r1.fullCat?.has === false, '1. 2 собаки + 2 кошки: просьбы о питомце нет (ни собаку, ни кошку)', [r1.full, r1.fullCat]);
    check(r1.twoDogs?.has === false, '1. 2 собаки, ребёнок любит собак: просьбы нет', r1.twoDogs);
    check(r1.twoDogsRabbit?.has === true && r1.twoDogsRabbit.kind === 'rabbit' && r1.twoDogsCat?.has === true && r1.twoDogsCat.kind === 'cat', '1. 2 собаки, ребёнок любит кролика или кошку: просьба есть (вид по любимому)', [r1.twoDogsRabbit, r1.twoDogsCat]);
    check(r1.oneCat?.has === true && r1.oneCat.kind === 'dog' && r1.oneCatCat?.has === true, '1. 1 кошка: просьба есть', [r1.oneCat, r1.oneCatCat]);
    check(r1.three?.has === false, '1. 3 животных любого вида: просьбы нет', r1.three);
    check(r1.none?.has === true, '1. животных нет: просьба есть', r1.none);
    check([r1.full, r1.twoDogs, r1.oneCat, r1.none].every(x => x?.draws === 0 || x?.draws === 1), '1. проверка не тратит случайных чисел (одно — roll самой просьбы)', [r1.full, r1.twoDogs, r1.oneCat, r1.none]);

    // Помощник и просьба героя-ребёнка (pets260.js): при полном доме отказ без броска.
    const r1b = await ev(pg, () => {
      const out = {};
      s.pets = ['dog', 'dog', 'cat'].map((kd, i) => mkPet46(i, kd));
      out.r3 = petCapReason46('rabbit'); out.rDog = petCapReason46('dog');
      s.pets = ['dog', 'cat'].map((kd, i) => mkPet46(i, kd));
      out.rOk = petCapReason46('dog'); out.n = petsHome46().length;
      s.pets = []; return out;
    });
    check(!!r1b.r3 && !!r1b.rDog && r1b.rOk === null && r1b.n === 2, '1. petCapReason46: 3 животных — причина; 2 разных — можно', r1b);
    check(/petCapReason46/.test(fs.readFileSync(path.join(ROOT, 'pets260.js'), 'utf8')), '1. pets260.js читает общий помощник (не дублирует правило)');

    // ---------- 2. Сцена «Собака или кошка?» ----------
    const r2 = await ev(pg, () => {
      __close(); s.pending = []; __calm();
      const out = {};
      const P = currentPartner() || __person('Партнер', 70, 35, 'm'); P.cohabit = true; P.alive = true; P.role = 'Партнер';
      s.pets = []; prefs2772(s).pets = 'cat';
      prefs2772(P).pets = 'dog';
      s.pets.push({ id: 'pc46', kind: 'cat', name: 'Муся', sex38: 'f', alive: true, months: 1, life: 150, notes: [], bond: 50 });
      petNew2772();
      out.pend = s.pending.map(q => q.type);
      out.scene = typeof scenes2772.petPair === 'function' ? scenes2772.petPair({ petId: 'pc46', want: 'dog' }, P, sceneText2772.petPair) : 'nofn';
      // Старое сохранение: сцена уже лежит в очереди — тихо отпадает.
      s.pending = [{ type: 'petPair2772', personId: P.id, petId: 'pc46', want: 'dog', t: s.clock.ticks }];
      let thrown = null; try { resolvePending(); } catch (e) { thrown = String(e); }
      out.afterOld = s.pending.map(q => q.type); out.modal = $('#modal').open; out.thrown = thrown;
      if ($('#modal').open) closeModal(); s.pending = [];
      // Партнёр, который не хочет животных вовсе, — как было.
      prefs2772(P).pets = 'none'; const st0 = P.inner.strain;
      s.pets.push({ id: 'pc47', kind: 'dog', name: 'Бим', sex38: 'm', alive: true, months: 1, life: 150, notes: [], bond: 50 });
      const m0 = s.mood; prefs2772(s).pets = 'dog'; petNew2772();
      out.noPetStrain = Math.round(P.inner.strain - st0); out.fav = s.mood - m0;
      return out;
    });
    check(!r2.pend.includes('petPair2772') && r2.pend.length === 0, '2. новый питомец при партнёре-собачнике: сцены petPair нет', r2.pend);
    check(r2.scene === null, '2. scenes2772.petPair возвращает null', r2.scene);
    check(r2.afterOld.length === 0 && !r2.modal && !r2.thrown, '2. petPair в очереди старого сохранения тихо отпадает (без окна и ошибок)', [r2.afterOld, r2.modal, r2.thrown]);
    check(r2.noPetStrain >= 3 && r2.fav === 2, '2. партнёр «не хочет животных»: напряжение +3; любимое животное героя: настроение +2 — как было', [r2.noPetStrain, r2.fav]);

    check(!errors.length, '1–2. без ошибок страницы', errors.slice(0, 3));
    await ctx.close();
  } finally {
    await browser.close();
  }
  console.log(`\n${pass} ok, ${fail} FAIL${BASE ? ' (BASE=1)' : ''}`);
  process.exit(fail ? 1 : 0);
})();
