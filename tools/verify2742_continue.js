// Проверки сборки 274.2 (continue2742.js): у того, за кого продолжили (вдова, вдовец), появляется своя родня —
// родители, братья и сёстры, их пары и дети; за ребёнка умершего ничего лишнего не создаётся.
// node tools/verify2742_continue.js; BASE=1 — без continue2742.js.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js'); // 275.67: общая заготовка детерминизма (таймеры, Date.now, performance.now, pulse)
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

async function page(browser) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */
  // 275.44: зерно — размер семьи (familySizeRoll274) случаен: «у большинства есть братья или сёстры» без зерна иногда
  // выходило 4 из 8. Таймеры берут случайные числа из своего потока (как verify27514), чтобы зерно не сбивалось.
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
  }, +(process.env.SEED || 2742));
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="continue2742\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await inject(pg);
  return { pg, errors };
}
async function inject(pg) {
  await pg.evaluate(() => {
    // 287: беременность героя — один ребёнок, у родни — без двоен (план twins287 идёт по зерну жизни, а оно от Date.now).
    if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
    if (typeof npcPlan287 === 'function') window.npcPlan287 = () => null;
    window.__born = (country, startAge = '0', household = 'random') => {
      if (window.__detBirth) __detBirth(); /* 275.67 */
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', startAge); set('name', ''); set('familyHousehold131', household);
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = [];
      if (window.__detAfter) __detAfter(); /* 275.67 */
    };
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    window.__bad = () => {
      const out = [];
      for (const k of ['cash', 'health', 'mood', 'age', 'year']) if (!Number.isFinite(Number(s[k]))) out.push(k + '=' + s[k]);
      for (const p of s.people) if (!Number.isFinite(Number(p.age)) || !Number.isFinite(Number(p.bond)) || p.privateCash !== undefined && !Number.isFinite(Number(p.privateCash))) out.push(p.name + ':' + p.age + '/' + p.bond + '/' + p.privateCash);
      return out;
    };
    // Умерший персонаж `age` лет, супруг(а) `spouseAge` (берёт фамилию умершего, если так принято), сын 20 лет.
    window.__family = (country, age, spouseAge) => {
      __born(country, '18', 'both');
      const P = s, shift = age - 18;
      P.gender = 'm'; P.age = age; P.year += shift; P.birthYear = P.year - age; P.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (['Мать', 'Отец', 'Бабушка', 'Дедушка', 'Брат', 'Сестра'].includes(p.role) && p.age > 75) p.alive = false; }
      const ticks = P.clock.ticks, city = cities[country][0];
      Object.assign(s.housing, { country, city });
      const spouse = person('Партнер', spouseAge, 'f', country); spouse.city18 = city; spouse.married = true; spouse.role = 'Партнер'; spouse.cohabit = true;
      spouse.birthYear = s.year - spouseAge; s.people.push(spouse); enrichPerson(spouse);
      const maiden = spouse.surname;
      if (typeof takeName271 === 'function' && !['es', 'mx', 'eg', 'kr', 'cn'].includes(country)) takeName271(spouse, s);
      familyState27();
      const kid = person('Ребенок', 20, 'm', country); kid.city18 = city; kid.role = 'Ребенок';
      if (typeof childBirthIdentity166 === 'function') childBirthIdentity166(kid, [s, spouse]);
      kid.birthYear = s.year - 20; s.people.push(kid); familyState27();
      kid.bio27.parents = ['player', spouse.id]; kid.bio27.born = ticks - 240;
      if (spouse.bio27 && !spouse.bio27.children.includes(kid.id)) spouse.bio27.children.push(kid.id);
      s.cash = countries[country].cost * 3;
      s.dead = true; s.ending = 'Жизнь закончилась раньше, чем закончились все планы.';
      log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      return { spouse: spouse.id, kid: kid.id, maiden, married: spouse.surname, spouseParts: [...(spouse.marriageName271?.prior?.parts || spouse.surnameParts256 || [spouse.surname])], deadName: playerFullName274(s) };
    };
    // Своя родня героя: кто появился и как связан по древу.
    window.__kin = () => {
      const g = kinGraph274(s), out = [];
      for (const p of s.people) {
        if (!p.ownKin2742) continue;
        const rel = kinRelation274(g, 'player', p.id);
        out.push({ id: p.id, name: p.name, surname: p.surname, parts: p.surnameParts256 || [p.surname], given: p.givenName166, gender: p.gender, age: p.age, alive: p.alive !== false, role: p.role, label: p.kin274 || '',
          rel: rel ? rel.kind + ':' + rel.role : null, born: p.birthYear, city: p.city18, country: p.country, inherited: !!p.inherited274, bond: p.bond, died: p.died54 || null,
          parents: (p.bio27?.parents || []).slice(), married: !!p.npcMarried54 });
      }
      return out;
    };
  });
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);

  // 1. Вдова в России, 48 лет: родители, братья и сёстры, фамилия отца — её девичья.
  const runs = [];
  const cases = [['ru', 50, 48], ['es', 40, 36], ['it', 80, 78], ['eg', 55, 50], ['jp', 60, 58], ['br', 45, 42], ['ru', 35, 33], ['in', 52, 47]];
  for (const [country, age, spouseAge] of cases) {
    const r = await pg.evaluate(([country, age, spouseAge]) => {
      const fam = __family(country, age, spouseAge);
      const before = s.people.length;
      const ok = continueAs274(fam.spouse);
      const kin = __kin();
      const names = s.people.filter(p => p.alive !== false).map(p => p.name);
      const heroFull = s.name + ' ' + s.surname;
      return { country, ok, fam, kin, hero: { age: s.age, name: s.name, surname: s.surname, parts: s.surnameParts256 || [s.surname], year: s.year, city: residenceCity(), country: s.country },
        dupes: names.filter((n, i) => names.indexOf(n) !== i || n === heroFull), mark: s.ownKin2742 || null, siblingsState: s.siblings274 || null, firstLog: s.log.find(e => e.title === 'История семьи продолжается')?.text || '', logs: s.log.filter(e => e.title !== 'Предыстория').length /* 275.68: запись «Предыстория» под первой — не о родне (поправлено в 305) */, prehistory: s.log.filter(e => e.title === 'Предыстория').length, bad: __bad(), added: s.people.length - before };
    }, [country, age, spouseAge]);
    runs.push(r);
    const parents = r.kin.filter(k => ['Мать', 'Отец'].includes(k.role)), sibs = r.kin.filter(k => ['Брат', 'Сестра'].includes(k.role));
    const show = r.kin.map(k => (k.label || k.role) + ' ' + k.name + ' ' + k.age + (k.alive ? '' : '†') + ' ' + (k.city || '')).join('; ');
    console.log(`     ${r.country}: героиня ${r.hero.name} ${r.hero.surname}, ${r.hero.age} — ${show}`);
    check(r.ok && parents.length === 2 && parents.every(k => k.rel === 'blood:' + k.role), r.country + ': у героини двое родителей, роли по древу', JSON.stringify(parents.map(k => [k.role, k.rel])));
    const mother = parents.find(k => k.role === 'Мать'), father = parents.find(k => k.role === 'Отец');
    const at = k => (k.born ?? 0) - (r.hero.year - r.hero.age);
    check(mother && father && -at(mother) >= 18 && -at(mother) <= 44 && -at(father) >= 18 && -at(father) <= 62,
      r.country + ': возраст родителей при рождении героини правдоподобный', JSON.stringify([mother && -at(mother), father && -at(father)]));
    const deadOk = parents.every(k => k.alive || k.died && k.died.age === k.age && k.died.year <= r.hero.year && k.age >= -at(k));
    check(deadOk, r.country + ': умершие родители — с годом и возрастом смерти', JSON.stringify(parents.map(k => [k.alive, k.age, k.died])));
    const mb = mother && (mother.born ?? 0);
    check(sibs.every(k => k.rel === 'blood:' + k.role && k.parents.includes(mother.id) && k.parents.includes(father.id) && (k.born - mb) >= 18 && (k.born - mb) <= 45),
      r.country + ': братья и сёстры — дети тех же родителей, мать родила их в 18–45', JSON.stringify(sibs.map(k => [k.role, k.age, k.born - mb])));
    check(r.kin.every(k => !k.inherited && k.rel), r.country + ': вся новая родня связана с героиней по древу и не помечена как круг умершего');
    check(!r.dupes.length, r.country + ': полных тёзок нет', JSON.stringify(r.dupes));
    check(!r.bad.length, r.country + ': без NaN', JSON.stringify(r.bad));
    // Фамилии: у отца — фамилия героини при рождении (девичья), а не фамилия умершего мужа.
    if (r.country === 'ru') {
      const want = r.fam.spouseParts[0], dad = father && father.surname;
      check(dad && dad.replace(/а$/, '') === want.replace(/а$/, '') && dad !== r.fam.married.replace(/а$/, '') || r.fam.married === r.fam.maiden && dad.replace(/а$/, '') === want.replace(/а$/, ''),
        'ru: фамилия отца — девичья фамилия героини (в мужской форме), а не фамилия мужа', JSON.stringify({ dad, maiden: r.fam.maiden, married: r.fam.married }));
      check(sibs.filter(k => !k.married).every(k => k.surname.replace(/а$/, '') === dad.replace(/а$/, '')), 'ru: у неженатых братьев и незамужних сестёр — та же фамилия', JSON.stringify(sibs.map(k => k.surname)));
    }
    if (r.country === 'es') {
      const hp = r.hero.parts;
      check(father && mother && father.parts[0] === hp[0] && mother.parts[0] === hp[1], 'es: первая фамилия отца и первая фамилия матери — две фамилии героини', JSON.stringify({ hero: hp, father: father?.parts, mother: mother?.parts }));
    }
    if (r.country === 'eg') {
      const hp = r.hero.parts;
      check(father && father.given === hp[0], 'eg: имя отца — первое звено цепочки героини', JSON.stringify({ hero: hp, father: father?.name }));
    }
    if (r.country === 'jp') check(father && mother && (mother.surname === father.surname || !mother.alive), 'jp: у родителей общая фамилия', JSON.stringify([father?.surname, mother?.surname]));
  }
  const withSibs = runs.filter(r => r.kin.some(k => ['Брат', 'Сестра'].includes(k.role))).length;
  check(withSibs >= Math.ceil(runs.length * 0.6), 'у большинства героинь есть братья или сёстры', withSibs + ' из ' + runs.length);
  const nephews = runs.filter(r => r.kin.some(k => /Племянни/.test(k.role) && k.alive)).length;
  const inlaws = runs.filter(r => r.kin.some(k => k.role === 'Партнёр близкого')).length;
  check(nephews >= 2 && inlaws >= 2, 'у братьев и сестёр — пары и дети (племянники)', 'с племянниками ' + nephews + ', с парами ' + inlaws);
  check(runs.every(r => r.mark && r.siblingsState?.own2742 && r.siblingsState.adult), 'отметка ownKin2742 и состояние братьев и сестёр взрослого героя');
  check(runs.every(r => r.firstLog && r.logs === 1 && r.prehistory <= 1), 'в «Истории» — только первая запись новой жизни, отдельной записи о родне нет', JSON.stringify(runs.map(r => r.logs)));

  // 2. Россия, вдова 48: 3 года игры, смерть → продолжать есть за кого; продолжение ещё раз; перезагрузка.
  let picked = null;
  for (let i = 0; i < 6 && !picked; i++) {
    const r = await pg.evaluate(() => {
      const fam = __family('ru', 50, 48);
      continueAs274(fam.spouse);
      return { kin: __kin(), save: s.saveId };
    });
    if (r.kin.some(k => k.alive && ['Брат', 'Сестра'].includes(k.role))) picked = r;
  }
  check(!!picked, 'вдова 48 лет: за несколько попыток — живые братья или сёстры');
  if (picked) {
    const before = errors.length;
    const y = await pg.evaluate(() => { __months(36); return { age: s.age, bad: __bad(), dead: s.dead, kin: __kin().filter(k => k.alive).length }; });
    check(!y.bad.length && errors.length === before && y.age >= 50, '3 года игры без ошибок и NaN', JSON.stringify(y) + ' ' + errors.slice(before, before + 3).join(' | '));
    const snap = await pg.evaluate(() => { save(); if (typeof flushSave264 === 'function') flushSave264(); return { id: s.saveId, kin: __kin().map(k => k.id + ':' + k.name + ':' + k.alive).sort().join('|') }; });
    await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock"); await inject(pg);
    const snap2 = await pg.evaluate(() => ({ id: s.saveId, kin: __kin().map(k => k.id + ':' + k.name + ':' + k.alive).sort().join('|') }));
    check(snap.id === snap2.id && snap.kin === snap2.kin && snap.kin.length > 0, 'после перезагрузки — те же люди', snap.kin.length + ' / ' + snap2.kin.length);
    // Смерть героини: в списке продолжения есть её живые родные.
    const d = await pg.evaluate(() => {
      s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      const own = new Set(s.people.filter(p => p.ownKin2742).map(p => p.id));
      const list = continueCandidates274();
      const mine = list.filter(c => own.has(c.id) && !c.disabled);
      const pick = mine.find(c => ['Брат', 'Сестра'].includes(c.rel.role)) || mine.find(c => /Племянни/.test(c.rel.role)) || mine[0];
      return { n: list.length, mine: mine.map(c => c.label + ' ' + c.age), pick: pick && { id: pick.id, label: pick.label } };
    });
    check(d.mine.length > 0, 'после смерти героини продолжать есть за кого — за её родных', JSON.stringify(d.mine));
    if (d.pick) {
      const before2 = errors.length;
      const c = await pg.evaluate(id => {
        const prev = s.people.length;
        const ok = continueAs274(id);
        const par = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
        __months(12);
        return { ok, again: !!s.ownKin2742, fresh: s.people.filter(p => p.ownKin2742 && !p.ownKin2742.since).length, parents: par.map(p => p.name + (p.alive ? '' : '†')), prev, now: s.people.length, bad: __bad(),
          from: s.continuedFrom274?.label };
      }, d.pick.id);
      check(c.ok && c.parents.length >= 1 && !c.again, 'продолжение ещё раз — за ' + d.pick.label + ': родители уже есть, новых не создаётся', JSON.stringify(c));
      check(!c.bad.length && errors.length === before2, 'и год после второго продолжения без ошибок', errors.slice(before2, before2 + 3).join(' | '));
    }
  }

  // 3. За ребёнка умершего (родитель — вдова — есть в древе): ничего лишнего.
  const k = await pg.evaluate(() => {
    const fam = __family('ru', 50, 48);
    const before = s.people.length;
    const ok = continueAs274(fam.kid);
    return { ok, mark: !!s.ownKin2742, own: s.people.filter(p => p.ownKin2742).length, diff: s.people.length - before, mother: s.people.find(p => p.id === fam.spouse)?.role };
  });
  check(k.ok && !k.mark && k.own === 0 && k.diff <= 1 && k.mother === 'Мать', 'за ребёнка умершего: мать есть — новой родни нет', JSON.stringify(k));

  // 5. Вдовец в России (умершая — женщина, у мужа своя фамилия): род фамилий родителей, братьев и сестёр; культура
  // фамилии героя — из его записи, а не от рождения-заготовки start().
  const wd = await pg.evaluate(() => {
    const rows = [];
    for (let i = 0; i < 20; i++) {
      __born('ru', '18', 'both');
      const shift = 32; s.gender = 'f'; s.age = 50; s.year += shift; s.birthYear = s.year - 50; s.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (p.age > 75) p.alive = false; }
      const h = person('Партнер', 52, 'm', 'ru'); h.role = 'Партнер'; h.married = true; h.city18 = residenceCity(); h.birthYear = s.year - 52; s.people.push(h); enrichPerson(h);
      const sc = h.surnameCulture271, st = h.nameStyle271;
      s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      continueAs274(h.id);
      const kin = s.people.filter(p => p.ownKin2742 && ['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role));
      const bad = kin.filter(p => (p.gender === 'm' && /(ов|ев|ин)а$/.test(p.surname)) || (p.gender === 'f' && /(ов|ев|ин)$/.test(p.surname) && !p.marriageName271));
      rows.push({ bad: bad.map(p => p.role + ' ' + p.name), sc: s.surnameCulture271, want: sc, style: s.nameStyle271, wantStyle: st });
    }
    return rows;
  });
  const wdBad = wd.filter(r => r.bad.length);
  check(!wdBad.length, 'ru, вдовец: у родителей, братьев и сестёр фамилия своего рода', wdBad.length + ' из ' + wd.length + ' ' + JSON.stringify(wdBad.slice(0, 2)));
  check(wd.every(r => r.sc === r.want && r.style === r.wantStyle), 'культура фамилии и стиль имени героя — из его записи, не от рождения-заготовки', JSON.stringify(wd.filter(r => r.sc !== r.want).slice(0, 3)));

  // 6. Подростковая пара умершего (16 лет): в списке — «Будет жить с родителями»; после продолжения — тот же город,
  // живёт у родителя, родители живы.
  const teens = [];
  for (const country of ['ru', 'de', 'fr', 'br', 'jp', 'it']) {
    teens.push(await pg.evaluate(country => {
      __born(country, '0', 'both');
      const shift = 16; s.age = 16; s.year += shift; s.birthYear = s.year - 16; s.clock.ticks += shift * 12;
      for (const p of s.people) p.age += shift;
      const city = residenceCity();
      const t = person('Партнер', 16, s.gender === 'f' ? 'm' : 'f', country);
      t.role = 'Партнер'; t.city18 = city; t.teenPair54 = { started: s.clock.ticks - 6, ages: [16, 16] }; t.partnerSince = s.year;
      t.birthYear = s.year - 16; s.people.push(t); enrichPerson(t);
      s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      const said = continueCandidates274().find(c => c.id === t.id)?.minor?.text || '';
      const ok = continueAs274(t.id);
      const occ = s.people.find(p => p.id === s.housing.occupant);
      const par = s.people.filter(p => ['Мать', 'Отец'].includes(p.role));
      const sibs = s.people.filter(p => p.ownKin2742 && ['Брат', 'Сестра'].includes(p.role) && p.alive && p.age < 18);
      return { country, ok, said, before: city, after: s.housing.city, mode: s.housing.mode, occ: occ && occ.role, alive: par.filter(p => p.alive).length,
        sibsApart: sibs.filter(p => !par.some(q => q.alive && q.city18 === p.city18)).map(p => p.city18) };
    }, country));
  }
  check(teens.every(r => r.said === 'Будет жить с родителями'), 'подростковая пара: в списке продолжения — «Будет жить с родителями»', JSON.stringify(teens.map(r => r.said)));
  check(teens.every(r => r.ok && r.after === r.before && r.mode === 'parents' && ['Мать', 'Отец'].includes(r.occ) && r.alive === 2),
    'подросток остаётся в своём городе и живёт у родителя, оба родителя живы', JSON.stringify(teens.map(r => [r.country, r.before, r.after, r.mode, r.occ, r.alive])));

  // 7. Взрослый герой 20 лет: несовершеннолетние братья и сёстры живут в городе родителя; 8. пары братьев и сестёр
  // от 67 лет — на пенсии (пенсия в bio27), а не без работы и без пенсии.
  const mx = await pg.evaluate(() => {
    const out = { minors: [], partners: [] };
    const fam = (country, age, spouseAge) => {
      __born(country, '18', 'both');
      const shift = age - 18; s.gender = 'm'; s.age = age; s.year += shift; s.birthYear = s.year - age; s.clock.ticks += shift * 12;
      for (const p of s.people) { p.age += shift; if (p.age > 75) p.alive = false; }
      const w = person('Партнер', spouseAge, 'f', country); w.role = 'Партнер'; w.married = true; w.city18 = residenceCity(); w.birthYear = s.year - spouseAge; s.people.push(w); enrichPerson(w);
      s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      continueAs274(w.id);
    };
    for (let i = 0; i < 15; i++) {
      fam('ru', 24, 20);
      const par = s.people.filter(p => p.ownKin2742 && ['Мать', 'Отец'].includes(p.role) && p.alive);
      for (const p of s.people.filter(p => p.ownKin2742 && ['Брат', 'Сестра'].includes(p.role) && p.alive && p.age < 18))
        out.minors.push({ age: p.age, city: p.city18, parents: par.map(q => q.city18), apart: !par.some(q => q.city18 === p.city18) });
    }
    for (let i = 0; i < 10; i++) {
      fam('it', 80, 76);
      for (const p of s.people.filter(p => p.ownKin2742 && p.role === 'Партнёр близкого' && p.alive && p.age >= 67))
        out.partners.push({ age: p.age, occ: p.occupation, job: !!p.bio27?.job, pension: p.bio27?.pension ?? null });
    }
    return out;
  });
  check(mx.minors.length > 0 && mx.minors.every(m => !m.apart), 'несовершеннолетние братья и сёстры живут в городе родителя', mx.minors.length + ' ' + JSON.stringify(mx.minors.filter(m => m.apart).slice(0, 3)));
  check(mx.partners.length > 0 && mx.partners.every(p => !p.job && p.pension > 0 && p.occ === 'Пенсия'), 'пары братьев и сестёр от 67 лет — на пенсии', mx.partners.length + ' ' + JSON.stringify(mx.partners.filter(p => !(p.pension > 0)).slice(0, 3)));

  // 4. Старое продолжение (сделано до 274.2): после загрузки задним числом никто не появляется.
  const old = await pg.evaluate(() => {
    const fam = __family('ru', 50, 48);
    const keep = finishTransform274;
    finishTransform274 = typeof continueBase2742 === 'object' ? continueBase2742.finishTransform274 : keep;
    let ok;
    try { ok = continueAs274(fam.spouse); } finally { finishTransform274 = keep; }
    const n = s.people.length;
    save(); if (typeof flushSave264 === 'function') flushSave264();
    loadCharacter(s.saveId);
    __months(12);
    return { ok, own: s.people.filter(p => p.ownKin2742).length, parents: s.people.filter(p => ['Мать', 'Отец'].includes(p.role)).length, grew: s.people.length - n };
  });
  check(old.ok && old.own === 0 && old.parents === 0, 'продолжение до 274.2: родня задним числом не появляется', JSON.stringify(old));

  console.log(`\n${pass}/${pass + fail}`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
