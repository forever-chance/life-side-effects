// Проверки сборки 275.53 «Сверка №5» (fixes27553-data.js, fixes27553.js и точечные правки pets291.js, pets291-data.js,
// childhood289-data.js, director277-data.js, fixes27548.js). Без сервера, игра раздаётся с диска:
//   node tools/verify27553_sverka.js
//   BASE=1 — index.html без fixes27553-data.js и fixes27553.js: падают проверки того, что делает файл (точечные правки
//   текстов остаются и проходят и так).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27553(-data)?\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); };
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { error: String(e.message || e).slice(0, 500) }; } };

async function page(browser, { seed = 27553, country = 'de', age = '18', gender = 'f', viewport = { width: 1280, height: 900 }, touch = false } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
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
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await det.beforeBirth(pg);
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
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.inner.trust = 70; familySchoolState(); if (k.school) k.school.grades = 70; childState55(k).fatigue = 30; return k;
    };
    window.__pet = (kind, owner = 'player', extra = {}) => {
      const p = { id: 'tp' + kind + (s.pets || []).length + Math.round(performance.now()), kind, name: ({ cat: 'Мурка', dog: 'Рекс', rabbit: 'Пух' })[kind], sex38: 'f', alive: true, months: 24, life: 200, notes: [], bond: 40, withYou: 0, lastCare: -1, seen2772: 1, owner291: 1, ...extra };
      p.household183 = { owner, keeper: extra.keeper || 'player', payer: extra.payer || 'player', country: s.country, city: residenceCity() };
      delete p.keeper; delete p.payer; s.pets.push(p); return p;
    };
    window.__count = fn => { const R = Math.random; let n = 0; Math.random = () => { n++; return R(); }; try { fn(); } finally { Math.random = R; } return n; };
  }, [seed, country, age, gender]);
  await det.afterBirth(pg);
  return { pg, ctx, errors };
}

(async () => {
  console.log(BASE ? 'BASE: без fixes27553-data.js и fixes27553.js' : 'код: fixes27553-data.js + fixes27553.js');
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  try {
    // ---------- 0. Подключение и тексты-данные ----------
    {
      const order = [...INDEX_RAW.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const i = order.indexOf('fixes27553.js'), d = order.indexOf('fixes27553-data.js');
      check(d >= 0 && i === d + 1 && d > order.indexOf('fixes27552.js') && order.slice(i + 1, order.indexOf('bootstrap61.js')).every(f => /^(fixes27573(-data)?|fixes2738(-data)?|fixes2739(-data)?|fixes27310(-data)?|fixes2737(-data)?|fixes27576(-data)?|fixes27577(-data)?|fixes27578(-data)?|mortality2581(-data)?|fixes2943(-data)?|fixes27574(-data)?|inflation294|prof295|fixes27559|fixes2756\d|pensions2831|goals296|offers297|childhood298|childhood300|jobs299|family301|hours302|fixes27565|parents303|fixes27564|prof305|jobs305|camps307|wallets308|finale309|elder311|reviews313|emigr310|goals314|biz312|injury315|troupe317|romance316|fixes27571|fixes27570|forks306|storage304)(-data)?\.js$/ /* 275.61; 283.1; 296, 297, 298 */ /* 295: и prof295*.js */.test(f)) /* 294: за ним — только inflation294*.js */, '0. fixes27553-data.js и fixes27553.js — после fixes27552.js, последними перед bootstrap61.js (с 294 за ними — только inflation294*.js)', order.slice(-5));
      check(['fixes27553.js', 'fixes27553-data.js', 'pets291.js', 'pets291-data.js', 'childhood289-data.js', 'director277-data.js', 'fixes27548.js'].every(f => new RegExp(f.replace(/\./g, '\\.') + '\\?v=(275\\.53|275\\.6\\d|29[4-9]|3\\d\\d|283\\.1)').test(INDEX_RAW)) /* 294: director277-data.js — ?v=294 */, '0. ?v=275.53 у новых и тронутых файлов (или новее — 294)');
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), list = JSON.parse(assets);
      check(list.includes('fixes27553.js') && list.includes('fixes27553-data.js') && !/\s/.test(assets), '0. offline-assets.json: оба файла, одна строка');
      check(/'life-offline-(293\.[56]|29[4-9](\.\d+)?|3\d\d(\.\d+)?)'/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-293.5 или 293.6 (275.54), с 294 — life-offline-294');
      check(['fixes27553.js', 'fixes27553-data.js'].every(f => !/\(\?<[!=]/.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))), '0. без lookbehind');
      check(/275\.53/.test(fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8')) && /^СБОРКА 275\.53/m.test(fs.readFileSync(path.join(ROOT, 'CHANGES-275.txt'), 'utf8')), '0. CLAUDE.md и CHANGES-275.txt: 275.53');
      const ch = fs.readFileSync(path.join(ROOT, 'childhood289-data.js'), 'utf8');
      const bad = [/От куртки \{N\}/, /Вы позвали \{N\}/, /а \{N\} всё нет/, /мама вашего друга/].filter(r => r.test(ch)).map(String);
      check(!bad.length && /'Позвали домой · \{N\}'/.test(ch) && /мама твоего друга/.test(ch), 'Экран 1, 8. 289: имя не в косвенной позиции, «твоего друга»', bad);
      const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
      check(/SLOT = re\.compile/.test(ta) && /fixes27553-data\.js/.test(ta), 'Экран 1. text_audit: правило «{N} в косвенной позиции», fixes27553-data.js в LIVE_DATA');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(/\^Позвали домой · /.test(dd) && /Питомец переехал\|Поиски прекращены/.test(dd), 'director277-data.js: строки 275.53');
      const pd = fs.readFileSync(path.join(ROOT, 'pets291-data.js'), 'utf8');
      check(/ухаживаешь \{сам\|сама\}/.test(pd) && !/ухаживаешь сам»/.test(pd), 'Экран 6. pets291-data: «ухаживаешь {сам|сама}»');
    }

    // ---------- Стыки 1, 6, экран 5–7, 12, долгие 3 (питомцы 291, de) ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '12', country: 'de', gender: 'f', seed: 5101 });
      const r = await ev(pg, () => {
        const out = {};
        // Стык 1: 3 кошки у родителя, героиня 12 лет живёт у родителей.
        s.pets = [];
        const par = parents17().filter(childLocal55);
        for (let i = 0; i < 3; i++) s.pets.push({ id: 'pc' + i, kind: 'cat', name: 'Кошка' + i, sex38: 'f', alive: true, months: 30, life: 180, familyGift67: true, health: 90, mood: 70, notes: [] });
        out.mode = s.housing?.mode; out.atHome = s.pets.map(p => petAtHome183(p));
        out.home = petsHome46().length; out.cap = petCapReason46('cat');
        s.age = 14; out.teen = par.length ? teenAnswer291({ kind: 'cat', key: 'v27553|1', refused: false }, par[0]) : 'noparent';
        s.pets = [];
        return out;
      });
      check(!r.error && r.mode === 'parents' && r.home === 3 && !!r.cap && r.teen === 'noCap', 'Стык 1. petsHome46 у героини-подростка у родителей видит животных родителя; предел работает', r);

      const r2 = await ev(pg, () => {
        const out = {};
        __grow(40); try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close();
        const P = __person('Партнер', 70, 41, 'm'); P.cohabit = true; P.city18 = residenceCity(); P.country = s.country; P.name = 'Брам Венстра'; P.givenName166 = 'Брам';
        const k = __kid(16, 'f', P); k.name = 'Анна Тест'; k.givenName166 = 'Анна';
        const dog = __pet('dog', k.id); dog.care291 = { child: k.id, status: 'ok', since: s.clock.ticks, check: s.clock.ticks + 3 };
        out.before = { care: !!careChild291(dog), hours: petHours() };
        k.teen289 = k.teen289 || {}; k.teen289.away = { long: true, until: s.clock.ticks + 8, at: 'grand', t: s.clock.ticks };
        out.after = { care: !!careChild291(dog), hours: petHours() };
        delete k.teen289.away;
        // Экран 5: строчная после двоеточия.
        out.hint = hoursHint291('dog');
        // Экран 6, 7, 4: окно «принесла котёнка» — {сам|сама}, личные имена, маленькая картинка.
        s.pets = []; s.cash = c().cost * 5;
        const q = { type: 'petBring291', personId: k.id, kind: 'cat', src: 'street', key: 'v27553', sex38: 'f', art38: petArtFor38('cat', null, 'v27553'), refused: false, cap: false, t: s.clock.ticks };
        s.pending = [q]; resolvePending();
        const btns = [...document.querySelectorAll('#modal .options button')];
        out.labels = btns.map(b => (b.childNodes[0]?.textContent || '').trim());
        out.title = $('#modal h2')?.textContent || '';
        out.all = $('#modal').innerText;
        const art = document.querySelector('#modal .pet-art38'); out.svg = (art?.getAttribute('class') || '') + ' h=' + Math.round(art?.getBoundingClientRect().height || 0);
        out.stamp = st291().bring[k.id] ?? null;
        __close();
        // Экран 12: «Питомцы и съезд» — выбранные с отметкой.
        return out;
      });
      check(!r2.error && r2.before.care && !r2.after.care && r2.after.hours > r2.before.hours, 'Стык 6. ребёнок у бабушки надолго — уход за питомцем на вас', r2.error || [r2.before, r2.after]);
      check(!r2.error && /: у вас \d/.test(r2.hint) && !/: У вас/.test(r2.hint), 'Экран 5. «Уход — … в неделю: у вас …» — строчная после двоеточия', r2.hint);
      check(!r2.error && r2.labels.includes('Оставить · «ухаживаешь сама»'), 'Экран 6. дочери — «ухаживаешь сама»', r2.labels);
      check(!r2.error && /^Анна /.test(r2.title) && !/Анна Тест|Брам Венстра/.test(r2.all), 'Экран 7. окно 291 — личные имена своих (Анна, Брам)', r2.error || [r2.title, r2.all.slice(0, 300)]);
      check(!r2.error && /small27553/.test(r2.svg) && +(r2.svg.split('h=')[1]) <= 150, 'Экран 4. картинка в окне 291 — уменьшенная', r2.svg);
      check(!r2.error && r2.stamp != null, 'Стык 4. окно «принесла» показано — лимит поставлен при показе', r2.stamp);

      const r3 = await ev(pg, () => {
        const out = {};
        // Экран 12: съезд от родителей — у взрослой героини, которая живёт у родителей, 2 питомца.
        s.age = 19; s.birthYear = s.year - 19;
        const par = parents17().filter(p => p.alive);
        par.forEach(p => { p.city18 = residenceCity(); p.country = s.country; });
        s.housing.mode = 'parents'; s.housing.occupant = par[0]?.id || null;
        s.pets = []; __pet('dog', 'player'); __pet('cat', 'player');
        let opened = false;
        leaveMenu291('rent', () => true); opened = $('#modal').open;
        const bs = [...document.querySelectorAll('#modal .options button')].filter(b => /^Забрать с собой/.test(b.childNodes[0]?.textContent || ''));
        out.on = bs.map(b => b.classList.contains('on27553') && b.getAttribute('aria-pressed') === 'true');
        bs[0]?.click();
        out.on2 = [...document.querySelectorAll('#modal .options button')].filter(b => /^Забрать с собой/.test(b.childNodes[0]?.textContent || '')).map(b => b.classList.contains('on27553'));
        out.opened = opened; __close(); leaveDraft291 = null;
        // Долгие 3: героине 47, живёт у мамы 80 лет — «мама принесла котёнка» не приходит.
        __grow(47); s.housing.mode = 'parents';
        const mom = par.find(p => p.role === 'Мать') || par[0]; if (mom) { mom.age = 80; mom.alive = true; s.housing.occupant = mom.id; prefsOwn2772(mom).pets = 'cat'; }
        s.pets = [];
        const st = st291(), N = pets291N.parent, b0 = N.base; N.base = 50; st.parent = -100;
        let made = 0;
        try { for (let i = 0; i < 6; i++) { st.last = -1; s.clock.ticks++; parentMonth291(st); made += s.pending.filter(q => q.type === 'petParent291').length; s.pending = []; } }
        finally { N.base = b0; }
        out.made = made; out.mom = mom?.age;
        return out;
      });
      check(!r3.error && r3.opened && r3.on.length === 2 && r3.on.every(Boolean) && r3.on2.filter(Boolean).length === 1, 'Экран 12. «Питомцы и съезд»: выбранные — с отметкой, снятый — без', r3.error || r3);
      check(!r3.error && r3.made === 0, 'Долгие 3. «Мама принесла котёнка» — не герою 47 лет и не маме 80', r3.error || r3);
      check(!errors.length, 'питомцы: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Стык 4: шлюз уронил окно — 24 месяца не потеряны ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '18', country: 'de', gender: 'f', seed: 5104 });
      const r = await ev(pg, () => {
        __grow(38); try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 5;
        const k = __kid(9, 'm'); s.pets = [];
        const st = st291(); st.bring = {};
        const N = pets291N.bring, b0 = N.base; N.base = 50;
        const g = gate277(); g.calm = tick277() + 12;
        const seen = [];
        try {
          for (let m = 0; m < 5; m++) {
            if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false; s.illness = null;
            advanceMonth();
            seen.push({ held: (gate277().held || []).map(h => h.q?.type), stamp: st.bring[k.id] ?? null });
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } }
            if (m === 0) N.base = b0;
          }
        } finally { N.base = b0; }
        return { seen, gone: gate277().st?.gone, stamp: st.bring[k.id] ?? null };
      });
      const heldOnce = !r.error && r.seen.some(x => x.held.includes('petBring291'));
      check(heldOnce && r.stamp == null, 'Стык 4. окно «ребёнок принёс» отложено и уронено шлюзом — лимит не поставлен', r.error || r);
      check(!errors.length, 'стык 4: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Стык 2: продолжение за ребёнка — питомцы отца дома ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '18', country: 'de', gender: 'f', seed: 29101 });
      const r = await ev(pg, () => {
        __adult({ age: 45 }); window.__err291 = null; s.pets = [];
        const P = __person('Партнер', 70, 45, 'm'); P.cohabit = true; P.married = true; P.city18 = residenceCity(); P.country = s.country;
        prefsOwn2772(P).pets = 'dog'; if (P.character43) P.character43.ids = [];
        const k = __kid(10, 'm', P);
        const z = estates58(); const rpet = { id: 'prab', kind: 'rabbit', name: 'Пух', sex38: 'f', alive: true, months: 30, life: 100, health: 90, mood: 70, notes: [] };
        z.pets.push({ id: 'rec-prab', owner: P.id, pet: rpet, status: 'owned' });
        const st = st291(); st.cohab = null; st.moved = {}; moveInMonth291(st);
        s.housing.occupant = P.id;
        const shared = __pet('dog', 'shared'); shared.household183.with291 = P.id; shared.name = 'Барон';
        const kids = __pet('cat', k.id); kids.name = 'Муся';
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        estateObserve58(); render();
        const dup = estates58().pets.filter(r => r.pet?.id === 'prab').length;
        let ok = false; try { ok = continueAs274(k.id); } catch (e) { return { e: String(e.stack || e) }; }
        if ($('#modal').open) closeModal();
        const pets = (s.pets || []).filter(p => p.alive);
        const recs = (s.estates58?.pets || []).filter(r => r.pet?.id === 'prab');
        const first = s.log.find(e => e.title === 'История семьи продолжается');
        return { ok, dup, pets: pets.map(p => p.name), keepers: pets.map(p => living(p.household183?.keeper)?.role || p.household183?.keeper), home: pets.map(p => petAtHome183(p)),
          recs: recs.map(r => r.status), housing: s.housing.mode, text: first?.text || '', hours: petHours() };
      });
      check(!r.error && !r.e && r.ok && r.housing === 'parents' && ['Пух', 'Барон', 'Муся'].every(n => r.pets.includes(n)) && r.home.every(Boolean), 'Стык 2. продолжение за сына: питомцы отца (Пух, Барон) дома у нового героя', r.error || r.e || r);
      check(!r.error && !r.e && r.dup === 1 && r.recs.length === 1 && r.recs[0] === 'withPlayer291', 'Стык 2. одна запись estates58 на питомца (без дубля withPlayer291 + owned)', r.error || r.e || [r.dup, r.recs]);
      check(!r.error && !r.e && /Пух/.test(r.text) && /Барон/.test(r.text), 'Стык 2. первая запись новой жизни называет питомцев', r.text);
      check(!errors.length, 'стык 2: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Стык 3: декрет и больничный (us), экран 11 (es) ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '18', country: 'us', gender: 'f', seed: 7101 });
      const r = await ev(pg, () => {
        __adult({ age: 32 });
        const baby = __kid(0, 'f'); baby.age = 0;
        family54().leaves.push({ person: 'player', child: baby.id, status: 'active', started: s.clock.ticks, ends: s.clock.ticks + 6, employer: company18()?.id });
        const out = { leave: !!parentalLeave54('player') };
        out.rec = startSick284('Грипп', 'тяжёлая', 4);
        // Больничный, начатый до декрета: декрет его закрывает, место не теряется.
        const leaves = family54().leaves.splice(0);
        s.health284.sick = null;
        const k = startSick284('Пневмония', 'тяжёлая', 6); out.k = !!k;
        family54().leaves.push(...leaves);
        out.month = sickMonth284(s.clock.ticks + 1).days;
        out.ends = sickEnds284();
        __month();
        out.stop = s.health284?.sick?.stop ?? null;
        out.job = !!s.job;
        out.short = sickShort284('es');
        return out;
      });
      check(!r.error && r.leave && r.rec === null, 'Стык 3. болезнь в декрете больничного не открывает', r.error || r);
      check(!r.error && r.k && r.month === 0 && r.ends === false && r.stop != null && r.job, 'Стык 3. больничный, который шёл, закрывается декретом: без урезания зарплаты и конца работы', r.error || r);
      check(!r.error && /, потом \d+%/.test(r.short || ''), 'Экран 11. больничный коротко — ступенями («60%, потом 75%»)', r.short);
      check(!errors.length, 'стык 3: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Стык 5 (вкусы), стык 7 (289), долгие 2, 4, 5, 6, старые реплики и «Где получить диплом» ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '30', country: 'ru', gender: 'f', seed: 5103 });
      const r = await ev(pg, () => {
        const out = {};
        const tk = new Set(); for (const x of surprises27522) for (const k of (x.tk || [])) tk.add(k);
        const mus = new Set(C292.tastes.map(t => t.id));
        let n = 0, hit = 0, m = 0, same = true, draws = 0;
        const keep = s.visualSeed33;
        for (let i = 0; i < 300; i++) {
          delete s.tastes27522; s.visualSeed33 = 'v27553-' + i;
          draws += __count(() => { const a = JSON.stringify(tastesPure292()); const L = tastes27522q(); if (a !== JSON.stringify(L)) same = false; n += L.length; hit += L.filter(x => tk.has(x.id)).length; m += L.filter(x => mus.has(x.id)).length; });
        }
        s.visualSeed33 = keep; delete s.tastes27522;
        out.tastes = { avg: +(n / 300).toFixed(2), known: +(hit / 300).toFixed(2), music: +(m / 300).toFixed(2), same, draws };
        // Стык 7: calm289 — зерно жизни.
        const a1 = calm289(() => Math.random());
        s.visualSeed33 = 'other-life'; const a2 = calm289(() => Math.random()); s.visualSeed33 = keep;
        out.calm = a1 !== a2;
        // Стык 7: беременность героини-подростка — план двойни 287.
        s.age = 16; s.birthYear = s.year - 16;
        const boy = __person('Знакомый', 50, 16, 'm');
        const st = child289(); st.preg = { t: s.clock.ticks, pid: boy.id, boy: false, state: 'late', told: true, reaction: null, decided: null, dad: null };
        s.familyLife ??= {}; delete s.familyLife.birth; if (s.flags) delete s.flags.childPending;
        try { decidePreg289('keep'); } catch (e) { out.pregErr = String(e); }
        out.plan = s.familyLife?.birth?.multi287 || null;
        __close(); delete s.familyLife.birth; st.preg = null;
        s.age = 30; s.birthYear = s.year - 30;
        // Старое: взрослая реплика черты у женщины.
        const w = __person('Друг', 60, 35, 'f');
        w.character43 = w.character43 || {}; w.character43.ids = ['trait-07']; w.character43.quote = { traitId: 'trait-07', text: '«Дедлайн завтра, поэтому я решил переделать всё с нуля.»' }; w.character43.nextAge = 99;
        out.quoteHTML = characterHTML43(w);
        out.quoteRow = personSections42(w).find(x => x.title === 'Характерная реплика')?.rows?.[0]?.value;
        const man = __person('Друг', 60, 35, 'm'); man.character43 = JSON.parse(JSON.stringify(w.character43));
        out.quoteMan = characterHTML43(man);
        // Старое: «Где получить диплом» — каталог программ.
        educationRoute20('medicine', 'bachelor');
        out.route = { section: path16().view.section, field: path16().view.field, level: path16().view.level };
        // Долгие 2: партнёр предлагает расстаться, «Предложить ещё поговорить».
        __grow(40);
        const P = __person('Партнер', 70, 40, 'm'); P.cohabit = true; P.inner.strain = 100;
        const z = initiatives68(); z.offers = []; z.cooldowns = {};
        const q = offerInitiative68(P, 'breakup');
        out.offer = !!q;
        if (q) { respondInitiative68(q.id, false); }
        out.strain = P.inner.strain; out.cd = (z.cooldowns[P.id + ':breakup'] ?? 0) - s.clock.ticks; out.cdDiv = (z.cooldowns[P.id + ':divorce'] ?? 0) - s.clock.ticks;
        // Долгие 4: питомца отдали близкому — запись.
        try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close();
        const mom = __person('Мать', 70, 66, 'f'); mom.inner.trust = 95; mom.city18 = residenceCity(); mom.country = s.country;
        s.pets = []; const pt = __pet('cat', 'player'); pt.name = 'Луна';
        const R0 = Math.random; Math.random = () => 0; let moved;
        try { moved = transferPetToNPC58(pt.id, mom.id); } finally { Math.random = R0; }
        out.moved = moved; out.movedLog = s.log.find(e => /^Питомец переехал · Луна$/.test(e.title))?.text || null;
        // Долгие 5: пропавший питомец — поиски не дольше года.
        const inc = incidents56(); const lp = { id: 'lp1', kind: 'dog', name: 'Шарик', sex38: 'm', alive: true, months: 20, life: 150, notes: [] };
        inc.events.push({ id: 'lpq', kind: 'petEscape', status: 'completed', searchStatus: 'searching', rolls: [.99, .99, .99] });
        inc.missing.push({ id: 'lpq', pet: lp, country: s.country, city: residenceCity(), status: 'searching', started: s.clock.ticks - 12, lastSearch: -1, attempts: 0 });
        inc.lastMonth = -1;
        incidentMonth56();
        out.lost = inc.missing.find(m => m.id === 'lpq')?.status; out.lostLog = s.log.find(e => /^Поиски прекращены · Шарик$/.test(e.title))?.text || null;
        // Долгие 6: «Выбрать имя ребёнку» уходит через 3 месяца.
        const baby = __kid(0, 'm'); baby.age = 0; baby.namePending256 = true; if (baby.bio27) baby.bio27.born = s.clock.ticks - 4; else baby.namePend27553 = s.clock.ticks - 4;
        const baby2 = __kid(0, 'f'); baby2.age = 0; baby2.namePending256 = true; if (baby2.bio27) baby2.bio27.born = s.clock.ticks - 1; else baby2.namePend27553 = s.clock.ticks - 1;
        familyState27();
        for (const [b, d] of [[baby, 4], [baby2, 1]]) b.namePend27553 = s.clock.ticks - d;
        const kid5 = __kid(5, 'f'); kid5.namePending256 = true; /* усыновлённый: отсчёт — с этого месяца */
        out.itemsBefore = decisionItems24().filter(i => i.ref?.kind === 'childName256').length;
        autonomousMonth(); __close();
        out.pend = [baby.namePending256, baby2.namePending256, kid5.namePending256];
        return out;
      });
      check(!r.error && r.tastes && r.tastes.known >= 4 && r.tastes.music >= 1 && r.tastes.music <= 2 && r.tastes.same && r.tastes.draws === 0, 'Стык 5. вкусы: «свои» вкусы сюрприза — как до 292 (≈4,45), музыка — 1–2 довеском, без Math.random', r.error || r.tastes);
      check(!r.error && r.calm === true, 'Стык 7. calm289 зависит от зерна жизни', r.error || r.calm);
      check(!r.error && r.plan && Number.isInteger(r.plan.n), 'Стык 7. беременность героини-подростка — план двойни 287', r.error || [r.plan, r.pregErr]);
      check(!r.error && /я решила переделать/.test(r.quoteHTML || '') && /решила/.test(r.quoteRow || '') && /я решил переделать/.test(r.quoteMan || ''), 'Старое. взрослая реплика черты у женщины — в женском роде, у мужчины прежняя', r.error || [r.quoteHTML, r.quoteRow]);
      check(!r.error && r.route?.section === 'admission58' && r.route.field === 'medicine' && r.route.level === 'bachelor', 'Старое. «Где получить диплом» — каталог программ с направлением и ступенью', r.error || r.route);
      check(!r.error && r.offer && r.strain >= 70 && r.strain <= 90 /* 275.67: −20 × черты партнёра (trait2772 ×0,5…×1,5) — 78,5 у конфликтного */ && r.cd >= 36 && r.cdDiv >= 36, 'Долгие 2. «Предложить ещё поговорить»: напряжение −20, следующий разговор — не раньше чем через 3 года', r.error || [r.offer, r.strain, r.cd, r.cdDiv]);
      check(!r.error && r.moved === true && !!r.movedLog && /Луна теперь живёт у мамы — /.test(r.movedLog), 'Долгие 4. питомец отдан близкому — запись «Питомец переехал · …»', r.error || [r.moved, r.movedLog]);
      check(!r.error && r.lost === 'lost27553' && !!r.lostLog, 'Долгие 5. пропавшего питомца ищут не дольше года — запись «Поиски прекращены»', r.error || [r.lost, r.lostLog]);
      check(!r.error && r.itemsBefore >= 2 && r.pend[0] === false && r.pend[1] === true && r.pend[2] === true, 'Долгие 6. «Выбрать имя ребёнку» уходит через 3 месяца, младший и только что усыновлённый ждут', r.error || [r.itemsBefore, r.pend]);
      check(!errors.length, 'вкусы, 289, партнёр, имена: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Экран 3, 9: окно предложения 293 и «Темы» ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '30', country: 'ru', gender: 'f', seed: 5303 });
      const r = await ev(pg, () => {
        const out = { bad: [], themes: [] };
        s.cash = 5e6; s.job = null;
        const sp = specialtyState46(); for (const k of Object.keys(formats47)) sp.skills[k] = 80;
        for (const track of Object.keys(formats47)) for (const o of creativeMarket47(track).slice(0, 3)) {
          const x = o.plan293?.x293; if (!x) continue;
          offerMenu47(o.id);
          const p = ($('#modal').innerText.split('\nПроект\n')[0] || '').toLowerCase();
          out.n = (out.n || 0) + 1;
          if (x.prestige && p.includes(x.prestige.toLowerCase())) out.bad.push(p.slice(0, 160));
          if (x.plot && p.includes(String(x.plot).split(': ').slice(1).join(': ').slice(0, 20).toLowerCase())) out.bad.push(p.slice(0, 160));
          __close();
        }
        const rows = rows293({ what: 'цикл стихов «Проверка»', kind: '', plot: 'Темы: сны, город, работа.', prestige: '', part: '' });
        out.row = rows.find(x => x.label === 'Темы')?.value;
        return out;
      });
      check(!r.error && r.n >= 5 && !r.bad.length, 'Экран 3. текст окна предложения 293 — без пересказа раздела «Проект»', r.error || r.bad);
      check(!r.error && r.row === 'Сны, город, работа', 'Экран 9. «Темы» в «Проекте» — с заглавной и без точки', r.error || r.row);
      check(!errors.length, 'экран 3: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Экран 2: «Репертуар» — одна главная «Продлить» ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '30', country: 'fr', gender: 'f', seed: 5302, viewport: { width: 390, height: 844 } });
      const r = await ev(pg, () => {
        __grow(30); s.cash = 1e9; s.skill = 60;
        const spec = enterpriseEntries253('culture253').find(([k]) => bzKind272({ type: 'culture253', specialty: k }) === 'theatre')?.[0];
        s.job = null; s.workHours = null; s.clock.fatigue = 0;
        const go = () => startEnterprise152('culture253', 'Проверка', spec, ownedEnterprises168().length > 0);
        if (!(typeof forceRun276 === 'function' ? forceRun276(go) : go())) return { e: 'no theatre', block: enterpriseBlock152(), cash: s.cash, q: enterpriseQuote152('culture253', spec) };
        const b = s.enterprise152; b.mode263 = 'self'; b.cash = 1e7; b.fit263 = 1;
        s.pending = [];
        const st = b.rep286;
        while (st.shows.length) unstage286(b.id, st.shows.at(-1).id);
        const list = pickList286(b, st).filter(x => !x.kids && !playOf286(x).classic);
        for (const p of list.slice(0, Math.min(2, slots286(b)))) stage286(b.id, p.id);
        const shows = st.shows.slice();
        const month = n => { for (let i = 0; i < n; i++) { s.clock.ticks++; s.clock.month = (s.clock.month + 1) % 12; if (s.director277) s.director277.y = null; enterpriseLocationMonth168(b); s.pending = []; } };
        month(Math.max(...shows.map(x => x.prem)) - s.clock.ticks + 3);
        for (const x of shows) x.rev2861 = { done: true, tone: 'rave', shift: 0, n: 1, items: [{ k: 'paper', t: 'rave', who: 'Газета', q: 'Хорошо' }] };
        const offers = shows.filter(x => extOffer2861(b, x)).length;
        b.cash = 1e7;
        repertoireMenu286(b.id);
        const main = [...document.querySelectorAll('#modal .main273 button')].map(x => (x.childNodes[0]?.textContent || x.textContent).trim());
        const all = [...document.querySelectorAll('#modal button')].map(x => (x.childNodes[0]?.textContent || x.textContent).trim());
        __close();
        return { offers, main, ext: all.filter(l => /^Продлить «/.test(l)).length };
      });
      check(!r.error && !r.e && r.offers >= 2 && r.main.filter(l => /^Продлить «/.test(l)).length === 1 && r.ext === r.offers, 'Экран 2. «Репертуар»: одна главная «Продлить», остальные — ниже', r.error || r.e || r);
      check(!errors.length, 'экран 2: без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- Экран 10: «Пробел — пауза» не на сенсорном экране ----------
    {
      const { pg, ctx, errors } = await page(browser, { age: '30', country: 'nl', gender: 'm', seed: 5310, viewport: { width: 390, height: 844 }, touch: true });
      const r = await ev(pg, () => { show('Помощь', 'Справка.', []); const t = $('#modal > p')?.textContent || ''; __close(); return { coarse: matchMedia('(pointer:coarse)').matches, t }; });
      check(!r.error && r.coarse && !/Пробел/.test(r.t), 'Экран 10. «Пробел — пауза…» не показывается на сенсорном экране', r);
      await ctx.close();
      const p2 = await page(browser, { age: '30', country: 'nl', gender: 'm', seed: 5311 });
      const r2 = await ev(p2.pg, () => { show('Помощь', 'Справка.', []); const t = $('#modal > p')?.textContent || ''; __close(); return t; });
      check(/Пробел — пауза/.test(r2 || ''), 'Экран 10. с мышью и клавиатурой — по-прежнему', r2);
      check(!errors.length && !p2.errors.length, 'экран 10: без ошибок страницы', [...errors, ...p2.errors].slice(0, 3));
      await p2.ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nИтог: ${pass} прошло, ${fail} не прошло`);
  process.exit(fail ? 1 : 0);
})();
