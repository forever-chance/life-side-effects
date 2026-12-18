// Проверки сборки 275.11 (names27511.js): фамилия младших после переезда семьи.
// 1) семья с первым ребёнком в России (Испании, Бразилии) переехала — младший получает фамилию старших с родом
//    (брат или сестра игрока — makeSibling274, дети пары родни — birthKin27);
// 2) первый ребёнок пары, родившийся в новой стране, — по правилу страны;
// 3) ребёнок игрока после переезда: фамилия старших, в окне «Имя ребёнка» первая строка — «Как у старших братьев и сестёр»;
// 4) 200 рождений по 25 странам (родители разных стран, жена взяла фамилию мужа, переезды) — ни одного повтора
//    из брака; «Нуньес Нуньес» в es/mx, когда у обоих родителей фамилия от рождения, остаётся;
// 4а) рецензия 275.11: смешанная семья без переезда — младший как по правилу страны (род каждой части — по культуре
//    её родителя: «Тревиньо Михайлов», а не «Михайлова»); окно «Имя ребёнка» у старшего — без «Как у старших» от
//    младшего; игрок с введённой фамилией («Лусия Смит», которой нет у родителей) — не старший для братьев и сестёр;
//    фамилии в составной («Гончарова Гончарова», «Ришар-Ришар»);
// 5) своя родня героя при продолжении (274.2, continue2742): подросток родом из России живёт в Испании — братья и сёстры
//    с его фамилией при рождении, без повторов;
// 6) уже рождённые не меняются: сохранение → открытие страницы, имена всех людей те же (и старый повтор остаётся).
// Игра раздаётся с диска, сервер не нужен:  node tools/verify27511_names.js
// BASE=1 — без names27511.js (тег снимается из index.html): видно, какие проверки ловят старое поведение.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra && !ok ? ' — ' + String(extra).slice(0, 900) : '')); };

async function page(browser) {
  const ctx = await browser.newContext();
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const body = rel === 'offline-game.js' ? '' : rel === 'index.html' && BASE ? INDEX.replace(/<script src="names27511\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await inject(pg);
  return { pg, errors, ctx };
}
async function inject(pg) {
  await pg.evaluate(() => {
    window.__calm = () => { if ($('#modal').open) closeModal(); s.pending = []; if (s.clock) s.clock.running = false; };
    window.__born = (country, startAge = '0', gender = 'f', household = 'two', typed = '') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
      set('country', country); set('startAge', startAge); set('name', typed); set('gender', gender); set('familyOrigin17', 'local'); set('familyHousehold131', household);
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      __calm(); s.orientation = 'hetero';
    };
    // Повтор фамилии внутри составной: части и половины через дефис, мужская и женская форма — одно слово.
    window.__key = x => String(genderSurname256(String(x || ''), 'm', 'ru')).toLowerCase().replace(/ё/g, 'е').trim();
    window.__dup = p => {
      if (p.nameStyle271 === 'chain') return false;
      const parts = (p.surnameParts256?.length ? p.surnameParts256 : [p.surname]).flatMap(x => String(x).split('-')).map(__key).filter(Boolean);
      return parts.length !== new Set(parts).size;
    };
    window.__form = (parts, joiner, gender, culture) => parts.map(n => genderSurname256(n, gender, culture)).join(joiner || ' ');
    window.__parents = () => ({ mother: s.people.find(p => p.role === 'Мать'), father: s.people.find(p => p.role === 'Отец') });
    // Пара родни (брат игрока и его жена) со своим союзом: дети — через birthKin27.
    window.__kinPair = country => {
      const a = person('Брат', 30, 'm', country); a.role = 'Брат'; s.people.push(a); enrichPerson(a);
      const b = person('Партнёр близкого', 29, 'f', country); s.people.push(b); enrichPerson(b);
      familyState27();
      for (const p of [a, b]) p.bio27 ??= { parents: [], children: [], history: [], education: [], study: null, job: null, skill: 35, ambition: .5, educationWish: .3, childrenWish: 1, last: s.clock.ticks, born: s.clock.ticks - p.age * 12, health: 90 };
      if (typeof coupleName271 === 'function') coupleName271(b, a, country);
      const u = { id: 'u27511-' + a.id, a: a.id, b: b.id, status: 'together', since: s.clock.ticks - 60 };
      s.family27.unions.push(u);
      return { a, b, u };
    };
    window.__kinBirth = u => { u.due = s.clock.ticks; u.finished = -1; return birthKin27(u); };
    window.__move = (list, cc) => { for (const p of list) { p.country = cc; p.city18 = cities[cc][0]; } };
  });
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors, ctx } = await page(browser);

  // 1. Брат или сестра игрока после переезда семьи (makeSibling274): игрок — старший общий ребёнок.
  const moves = [['ru', 'id'], ['ru', 'es'], ['ru', 'fr'], ['ru', 'eg'], ['ru', 'jp'], ['ru', 'mx'], ['ru', 'br'],
    ['es', 'fr'], ['es', 'id'], ['es', 'eg'], ['es', 'ru'], ['br', 'jp'], ['br', 'de'], ['mx', 'us']];
  const sib = [];
  for (const [from, to] of moves) for (const g of ['f', 'm']) {
    sib.push(await pg.evaluate(([from, to, g]) => {
      __born(from, '0', g === 'f' ? 'm' : 'f');
      const { mother, father } = __parents();
      if (!mother || !father) return { from, to, skip: true };
      const b = s.birthSurname271, culture = b.culture || cultureOf271(s);
      __move([mother, father], to);
      const kid = makeSibling274([mother, father], 0, g, { country: to, city: cities[to][0] });
      const want = __form(b.parts, b.joiner, g, culture);
      return { from, to, g, player: s.name + ' ' + s.surname, kid: kid.name, surname: kid.surname, want, dup: __dup(kid) };
    }, [from, to, g]));
  }
  const sibBad = sib.filter(r => !r.skip && (r.surname !== r.want || r.dup));
  check(sib.filter(r => !r.skip).length >= 20 && !sibBad.length, `брат или сестра после переезда (makeSibling274): фамилия игрока с родом (${sib.filter(r => !r.skip).length} рождений, 14 переездов)`,
    JSON.stringify(sibBad.map(r => `${r.from}→${r.to}: ${r.player} / ${r.kid} (ждём ${r.want})`)));
  console.log('     пример: ' + sib.filter(r => !r.skip && ['es', 'id'].includes(r.to)).slice(0, 3).map(r => `${r.from}→${r.to}: ${r.player} / ${r.kid}`).join('; '));

  // 2. Пара родни (birthKin27): первый ребёнок дома, второй и третий — после переезда; первый ребёнок пары, родившийся
  //    уже в новой стране, — по правилу страны.
  const kin = [];
  for (const [from, to] of [['ru', 'es'], ['ru', 'mx'], ['ru', 'id'], ['ru', 'jp'], ['ru', 'eg'], ['es', 'fr'], ['es', 'ru'], ['fr', 'br'], ['kr', 'us'], ['eg', 'de']]) {
    kin.push(await pg.evaluate(([from, to]) => {
      __born(from, '20', 'f');
      const { a, b, u } = __kinPair(from);
      const c1 = __kinBirth(u);
      __move([a, b], to);
      const c2 = __kinBirth(u), c3 = __kinBirth(u);
      const form = (c, x) => { const st = c.surnameParts256?.length ? c.surnameParts256 : [c.surname]; return __form(st, c.surnameJoiner256 || ' ', x.gender, c.surnameCulture271 || cultureOf271(c)); };
      // Новая пара, которая переехала до первого ребёнка: первый — по правилу новой страны.
      const n = __kinPair(from); __move([n.a, n.b], to);
      const f1 = __kinBirth(n.u), rule = childChoices256({ gender: f1.gender, birthCountry: to, country: to }, [n.a, n.b])[0];
      const f2 = __kinBirth(n.u);
      return { from, to, names: [c1.name, c2.name, c3.name], want: [form(c1, c2), form(c1, c3)], got: [c2.surname, c3.surname],
        dup: [c1, c2, c3, f1, f2].some(__dup), first: f1.name, firstSurname: f1.surname, rule: rule && rule.parts.join(rule.joiner), second: f2.name, secondWant: form(f1, f2), secondGot: f2.surname,
        // Сколько разных фамилий у родителей (жена могла взять фамилию мужа — тогда у ребёнка в Испании одна, без повтора).
        distinct: new Set([n.a, n.b].map(p => __key(inheritedPart256(p)))).size };
    }, [from, to]));
  }
  check(kin.every(r => r.got[0] === r.want[0] && r.got[1] === r.want[1]), 'пара родни (birthKin27): второй и третий ребёнок после переезда — фамилия старшего с родом',
    JSON.stringify(kin.filter(r => r.got[0] !== r.want[0] || r.got[1] !== r.want[1]).map(r => `${r.from}→${r.to}: ${r.names.join(' / ')} (ждём ${r.want.join(', ')})`)));
  const ruleBad = kin.filter(r => !r.rule || r.firstSurname !== r.rule || r.secondGot !== r.secondWant);
  check(!ruleBad.length, 'первый ребёнок пары, родившийся в новой стране, — по правилу страны; следующий — как он',
    JSON.stringify(ruleBad.map(r => `${r.from}→${r.to}: ${r.first} (правило ${r.rule}) / ${r.second} (ждём ${r.secondWant})`)));
  const esFirst = kin.find(r => r.from === 'ru' && r.to === 'es');
  check(esFirst && esFirst.firstSurname.split(' ').length === esFirst.distinct, 'первый ребёнок русской пары в Испании — фамилии обоих родителей, как принято в стране (у одной общей — одна, без повтора)', JSON.stringify(esFirst));
  check(kin.every(r => !r.dup), 'пара родни: ни одного повтора фамилии в составной', JSON.stringify(kin.filter(r => r.dup).map(r => r.names)));
  console.log('     пример: ' + kin.slice(0, 3).map(r => `${r.from}→${r.to}: ${r.names.join(' / ')}`).join('; '));

  // 3. Ребёнок игрока: первый — в России, второй — после переезда в Испанию; окно «Имя ребёнка».
  for (const [from, to] of [['ru', 'es'], ['es', 'fr'], ['ru', 'id']]) {
    const pl = await pg.evaluate(([from, to]) => {
      __born(from, '18', 'f');
      s.age = 28;
      const p1 = person('Партнер', 29, 'm', s.country); s.people.push(p1); enrichPerson(p1);
      Object.assign(p1, { bond: 90, partnerSince: s.year, childrenWish: 'yes', orientation: 'hetero' }); p1.inner.trust = 95; p1.inner.strain = 0; p1.inner.affection = 90;
      const birth = () => { s.familyLife.birth = null; s.flags.childPending = null; startBirth(p1.id, 'birth'); s.familyLife.birth.due = s.clock.ticks; s.familyLife.birth.multi287 = { n: 1, mz: [], g: [], ivf: 0 }; /* 287: один ребёнок — план двойни идёт по зерну жизни */ const before = new Set(s.people.map(p => p.id)); autonomousMonth(); __calm(); return s.people.find(p => !before.has(p.id) && p.role === 'Ребенок'); };
      const c1 = birth();
      s.country = to; p1.country = to; if (s.housing) s.housing.country = to;
      const c2 = birth();
      if (!c1 || !c2) return { fail: 'нет ребёнка' };
      const want = __form(c1.surnameParts256?.length ? c1.surnameParts256 : [c1.surname], c1.surnameJoiner256 || ' ', c2.gender, c1.surnameCulture271 || cultureOf271(c1));
      childNameMenu256(c2.id);
      const opts = [...document.querySelectorAll('#child-family256 option')].map(o => o.textContent);
      const ok = saveChildName256(c2.id, c2.givenName166, 0); __calm();
      return { c1: c1.name, c2: c2.name, c2country: c2.birthCountry || c2.country, surname: c2.surname, want, opts, saved: ok, after: c2.surname, dup: __dup(c2) };
    }, [from, to]);
    check(pl.surname === pl.want && pl.c2country === to && !pl.dup, `ребёнок игрока после переезда ${from}→${to}: фамилия старшего с родом`, JSON.stringify(pl));
    check(/^Как у старших братьев и сестёр · /.test(pl.opts?.[1] || '') && pl.opts[1].endsWith(pl.want) && pl.saved && pl.after === pl.want,
      `окно «Имя ребёнка» (${from}→${to}): первая строка списка — «Как у старших братьев и сестёр», выбор сохраняет фамилию`, JSON.stringify(pl));
    if (from === 'ru') console.log(`     пример: ${pl.c1} / ${pl.c2}`);
  }

  // 4. 200 рождений по 25 странам: родители из разных стран, жена берёт фамилию мужа, переезды — без повторов.
  const many = await pg.evaluate(() => {
    __born('ru', '20', 'f');
    const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */, r = () => cc[Math.floor(Math.random() * cc.length)], out = { n: 0, dups: [], countries: new Set(), byChild: 0 };
    for (let i = 0; i < 100; i++) {
      const home = r(), other = Math.random() < .5 ? home : r();
      const f = person('Знакомый', 30, 'm', home), m = person('Знакомый', 29, 'f', other);
      s.people.push(f, m); enrichPerson(f); enrichPerson(m);
      if (Math.random() < .6 && typeof takeName271 === 'function') takeName271(m, f);
      // Повтор от рождения в es/mx («Нуньес Нуньес») — законный: только если ни у кого из родителей фамилия не от брака.
      const married = [m, f].some(p => p.marriageName271?.prior?.surname && p.marriageName271.prior.surname !== p.surname);
      // Первый ребёнок — там, где живёт пара; второй — после переезда или там же.
      const places = [home, Math.random() < .7 ? r() : home];
      for (const [k, place] of places.entries()) {
        if (k) { f.country = m.country = place; }
        const c = person('Знакомый', 0, Math.random() < .5 ? 'f' : 'm', place); c.birthCountry = place;
        childBirthIdentity166(c, [m, f]); s.people.push(c);
        out.n++; out.countries.add(place);
        if (__dup(c) && (married || !['es', 'mx'].includes(place) && !['es', 'mx'].includes(places[0]))) out.dups.push(`${place}: ${f.name} + ${m.name} → ${c.name}`);
      }
      // Варианты в окне выбора: тоже без повторов.
      const menu = childChoices256({ gender: 'f', birthCountry: places[1], country: places[1] }, [m, f]);
      for (const o of menu) if (o.style !== 'chain' && __dup({ surnameParts256: o.parts }) && (married || !['es', 'mx'].includes(places[1]) && !['es', 'mx'].includes(places[0]))) out.dups.push('вариант ' + o.label + ': ' + o.parts.join(o.joiner));
    }
    return { n: out.n, dups: out.dups, countries: out.countries.size };
  });
  check(many.n === 200 && many.countries >= 20 && !many.dups.length, `200 рождений по ${many.countries} странам: ни одного повтора фамилии из брака в составной (и в вариантах окна)`, JSON.stringify(many.dups.slice(0, 8)));

  // 4а. Рецензия 275.11.
  // Смешанная семья без переезда: второй ребёнок — как по правилу страны (род частей — по культуре их родителей).
  const mixed = await pg.evaluate(() => {
    const res = [];
    for (const [live, dadC, momC] of [['es', 'es', 'ru'], ['es', 'pl', 'ru'], ['mx', 'mx', 'ru'], ['br', 'br', 'ru'], ['br', 'br', 'pl'], ['ru', 'pl', 'ru'], ['ru', 'ru', 'pl'], ['pl', 'pl', 'ru']])
      for (const order of [['f', 'm'], ['m', 'f']]) {
        __born(live, '20', 'f');
        const a = person('Знакомый', 30, 'm', dadC); a.country = live; a.birthCountry = dadC; s.people.push(a); enrichPerson(a);
        const b = person('Знакомый', 29, 'f', momC); b.country = live; b.birthCountry = momC; s.people.push(b); enrichPerson(b);
        const kids = order.map(g => { const c = person('Знакомый', 0, g, live); c.birthCountry = live; childBirthIdentity166(c, [b, a]); s.people.push(c); return c; });
        const rule = childChoices256({ gender: kids[1].gender, birthCountry: live, country: live }, [b, a])[0];
        res.push({ live, dadC, momC, kids: kids.map(c => c.name), got: kids[1].surname, want: rule.parts.join(rule.joiner) });
      }
    return res;
  });
  const mixedBad = mixed.filter(r => r.got !== r.want);
  check(!mixedBad.length, `смешанная семья без переезда (${mixed.length} пар): младший — как по правилу страны, род каждой части по её родителю`,
    JSON.stringify(mixedBad.map(r => `${r.live} (${r.dadC}+${r.momC}): ${r.kids.join(' / ')} (ждём ${r.want})`)));
  // «Нуньес Нуньес»: у обоих родителей первая фамилия от рождения одна — у детей в es и mx повтор остаётся.
  const nunez = await pg.evaluate(() => {
    const res = [];
    for (const live of ['es', 'mx']) {
      __born(live, '20', 'f');
      const a = person('Знакомый', 30, 'm', live), b = person('Знакомый', 29, 'f', live);
      s.people.push(a, b); enrichPerson(a); enrichPerson(b);
      setPersonName256(a, a.givenName166, ['Нуньес', 'Гарсия'], ' '); a.birthSurname256 = a.surname;
      setPersonName256(b, b.givenName166, ['Нуньес', 'Лопес'], ' '); b.birthSurname256 = b.surname;
      const kids = ['f', 'm'].map(g => { const c = person('Знакомый', 0, g, live); c.birthCountry = live; childBirthIdentity166(c, [b, a]); s.people.push(c); return c.surname; });
      res.push({ live, kids });
    }
    return res;
  });
  check(nunez.every(r => r.kids.every(x => x === 'Нуньес Нуньес')), 'es и mx: «Нуньес Нуньес» от рождения у обоих родителей — у детей остаётся', JSON.stringify(nunez));
  // Окно «Имя ребёнка» у старшего: без «Как у старших» от младшего, своя фамилия игрока на месте.
  const older = await pg.evaluate(() => {
    __born('ru', '18', 'f');
    s.age = 28;
    const p1 = person('Партнер', 29, 'm', s.country); s.people.push(p1); enrichPerson(p1);
    Object.assign(p1, { bond: 90, partnerSince: s.year, childrenWish: 'yes', orientation: 'hetero' }); p1.inner.trust = 95; p1.inner.strain = 0; p1.inner.affection = 90;
    const birth = () => { s.familyLife.birth = null; s.flags.childPending = null; startBirth(p1.id, 'birth'); s.familyLife.birth.due = s.clock.ticks; s.familyLife.birth.multi287 = { n: 1, mz: [], g: [], ivf: 0 }; /* 287: один ребёнок — план двойни идёт по зерну жизни */ const before = new Set(s.people.map(p => p.id)); autonomousMonth(); __calm(); return s.people.find(p => !before.has(p.id) && p.role === 'Ребенок'); };
    const c1 = birth();
    for (let i = 0; i < 14; i++) { __calm(); advanceMonth(); }
    __calm();
    const c2 = birth();
    if (!c1 || !c2) return { fail: 'нет ребёнка' };
    const opts = id => { childNameMenu256(id); const o = [...document.querySelectorAll('#child-family256 option')].map(o => o.textContent); __calm(); return o; };
    return { c1: c1.name, c2: c2.name, o1: opts(c1.id), o2: opts(c2.id), own: s.surname };
  });
  check(older.o1 && !older.o1.some(o => /^Как у старших/.test(o)) && older.o1.some(o => /^Ваша фамилия · /.test(o)) && /^Как у старших/.test(older.o2?.[1] || ''),
    'окно «Имя ребёнка» у старшего: без «Как у старших» от младшего, «Ваша фамилия» на месте; у младшего — первая строка', JSON.stringify(older));
  // Игрок ввёл фамилию, которой нет у родителей: брат или сестра — по правилу страны, не «Смит».
  const typed = await pg.evaluate(() => {
    const res = [];
    for (const [cc, name] of [['es', 'Лусия Смит'], ['mx', 'Ана Смит'], ['br', 'Ана Смит'], ['ru', 'Анна Смит']]) {
      __born(cc, '0', 'f', 'two', name);
      const { mother, father } = __parents();
      if (!mother || !father) { res.push({ cc, skip: true }); continue; }
      s.clock.ticks += 14;
      const kid = makeSibling274([mother, father], 0, 'm', { country: cc, city: cities[cc][0] });
      const rule = childChoices256({ gender: 'm', birthCountry: cc, country: cc }, [mother, father])[0];
      res.push({ cc, player: s.name + ' ' + s.surname, mother: mother.name, father: father.name, kid: kid.name, got: kid.surname, want: rule.parts.join(rule.joiner) });
    }
    return res;
  });
  check(typed.filter(r => !r.skip).length >= 3 && typed.every(r => r.skip || r.got === r.want && (r.cc === 'ru' ? r.got === 'Смит' : !/Смит/.test(r.got))), 'игрок с введённой фамилией «Смит»: в es/mx/br (у родителей её нет) брат — по правилу страны, не «Смит»; в ru фамилию получают и родители — брат «Смит»', JSON.stringify(typed));

  // 5. Своя родня героя (274.2): подросток родом из России живёт в Испании, продолжают за него — братья и сёстры с его
  //    фамилией при рождении (с родом), без повторов.
  const own = [];
  // Размер семьи случаен: до 6 попыток на пару стран, пока у героя не появятся братья или сёстры.
  for (const [birth, live] of [['ru', 'es'], ['ru', 'mx'], ['es', 'fr'], ['ru', 'br']]) for (let k = 0; k < 6; k++) {
    const r = await pg.evaluate(([birth, live]) => {
      __born(live, '0', 'f', 'both');
      const shift = 16; s.age = 16; s.year += shift; s.birthYear = s.year - 16; s.clock.ticks += shift * 12;
      for (const p of s.people) p.age += shift;
      const city = residenceCity();
      const t = person('Партнер', 16, 'm', birth);
      t.role = 'Партнер'; t.country = live; t.birthCountry = birth; t.city18 = city; t.teenPair54 = { started: s.clock.ticks - 6, ages: [16, 16] }; t.partnerSince = s.year;
      t.birthYear = s.year - 16; s.people.push(t); enrichPerson(t);
      const hero = { surname: t.surname, parts: [...(t.surnameParts256 || [t.surname])], joiner: t.surnameJoiner256 || ' ', culture: t.surnameCulture271 || cultureOf271(t) };
      s.dead = true; s.ending = 'Конец'; log('Последняя запись', s.ending, 'Конец', true);
      estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
      const ok = continueAs274(t.id);
      const sibs = s.people.filter(p => p.ownKin2742 && ['Брат', 'Сестра'].includes(p.role));
      const all = s.people.filter(p => p.ownKin2742);
      return { birth, live, ok, hero: s.name + ' ' + s.surname, sibs: sibs.map(p => ({ name: p.name, got: p.surname, want: __form(hero.parts, hero.joiner, p.gender, hero.culture) })),
        dups: all.filter(__dup).map(p => p.name) };
    }, [birth, live]);
    own.push(r);
    if (!r.ok || r.sibs.length) break;
  }
  const withSibs = own.filter(r => r.ok && r.sibs.length);
  const ownBad = own.filter(r => !r.ok || r.sibs.some(x => x.got !== x.want) || r.dups.length);
  check(withSibs.length >= 3 && !ownBad.length, `своя родня героя (continue2742): братья и сёстры с фамилией героя при рождении, без повторов (${withSibs.reduce((n, r) => n + r.sibs.length, 0)} братьев и сестёр)`,
    JSON.stringify(ownBad.map(r => ({ ...r, sibs: r.sibs.filter(x => x.got !== x.want) }))));
  if (withSibs[0]) console.log('     пример: ' + withSibs[0].hero + ' / ' + withSibs[0].sibs.map(x => x.name).join(', '));

  // 6. Уже рождённые не меняются: старое сохранение с «Гончарова Гончарова» и младшим по правилу страны — открытие страницы.
  const planted = await pg.evaluate(() => {
    __born('ru', '20', 'f');
    const { a, b, u } = __kinPair('ru');
    const c1 = __kinBirth(u); __move([a, b], 'mx');
    const c2 = __kinBirth(u);
    // Как в сохранении 271–275.10: младший с фамилиями по правилу Мексики и повтором.
    setPersonName256(c2, c2.givenName166, [c1.surname, c1.surname], ' '); c2.birthSurname256 = c2.surname;
    save(); if (typeof flushSave264 === 'function') flushSave264();
    return { id: s.saveId, names: Object.fromEntries(s.people.map(p => [p.id, p.name])), c2: c2.id, c2name: c2.name };
  });
  await pg.reload();
  await pg.waitForFunction("typeof start==='function'&&typeof s!=='undefined'&&s&&s.clock&&document.readyState==='complete'");
  await inject(pg);
  const opened = await pg.evaluate(id => {
    __calm();
    const now = Object.fromEntries(s.people.map(p => [p.id, p.name]));
    for (let i = 0; i < 3; i++) { __calm(); advanceMonth(); }
    __calm();
    return { same: s.saveId === id.id, changed: Object.keys(id.names).filter(k => now[k] !== id.names[k]).map(k => id.names[k] + ' → ' + now[k]),
      later: Object.keys(id.names).filter(k => s.people.find(p => p.id === k) && s.people.find(p => p.id === k).name !== id.names[k]).map(k => id.names[k]),
      c2: s.people.find(p => p.id === id.c2)?.name };
  }, planted);
  check(opened.same && !opened.changed.length && !opened.later.length && opened.c2 === planted.c2name,
    `уже рождённые: после открытия страницы и трёх месяцев имена те же (${Object.keys(planted.names).length} человек, и «${planted.c2name}»)`, JSON.stringify(opened));

  check(!errors.length, 'без ошибок страницы', errors.slice(0, 5).join(' | '));
  await ctx.close();
  await browser.close();
  console.log(`\n${pass}/${pass + fail} ok${BASE ? ' (BASE=1, без names27511.js)' : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
