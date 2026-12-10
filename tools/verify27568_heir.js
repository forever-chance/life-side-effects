// Проверки сборки 275.68 «Бесшовный наследник» (fixes27568.js): что игра показывала о человеке как о близком, у героя
// после продолжения (continueAs274) — то же.
//   node tools/verify27568_heir.js          — с индексом цен 294
//   INF=off node tools/verify27568_heir.js  — без индекса
//   DUMP=1 — таблица аудита: было у близкого → стало у героя.
//   BASE=1 — index.html без fixes27568.js: проверки файла падают (видно, что терялось).
// Сценарии (аудит): сын 27 лет (nl), жена (ru), дочь 15 лет (jp), брат (br), сын 10 лет (de) — герой 52 лет, 14 месяцев
// жизни родни, смерть, продолжение за близкого.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const BASE = process.env.BASE === '1', DUMP = process.env.DUMP === '1';
const INDEX_RAW = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const INDEX = BASE ? INDEX_RAW.replace(/<script src="fixes27568\.js[^"]*"><\/script>/g, '') : INDEX_RAW;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

async function page(browser, { seed, country, gender }) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; window.__now0 = v => { d = v; }; });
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
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')&&typeof s!=='undefined'");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); __now0(1764000000000 + seed * 1000);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

// Всё, что сравнивается: близкий (до) и герой (после). Выполняется в странице.
function scenario(who) {
  const close = () => { for (let i = 0; i < 4 && $('#modal').open; i++) closeModal(); s.pending = []; };
  const months = n => { for (let i = 0; i < n && !s.dead; i++) { close(); s.clock.running = false; s.illness = null; advanceMonth(); close(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } close(); } } };
  s.age = 52; s.birthYear = s.year - 52; for (const p of s.people) p.age += 34;
  s.job = generateJob(); s.cash = c().cost * 3;
  try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} close();
  const mk = (role, age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); enrichPerson(p); p.role = role; p.age = age; p.birthYear = s.year - age; p.bond = 72; if (p.inner) { p.inner.trust = 72; p.inner.affection = 75; } return p; };
  const partner = mk('Партнер', 53, s.gender === 'f' ? 'm' : 'f'); partner.married = true; partner.cohabit = true; partner.partnerSince = s.year - 25;
  const son = mk('Ребенок', 27, 'm'); son.birth49 = { method: 'birth', parents: ['player', partner.id] };
  const dau = mk('Ребенок', 15, 'f'); dau.birth49 = { method: 'birth', parents: ['player', partner.id] };
  const kid = mk('Ребенок', 9, 'm'); kid.birth49 = { method: 'birth', parents: ['player', partner.id] };
  const bro = mk('Брат', 49, 'm');
  familyState27();
  for (const k of [son, dau, kid]) if (k.bio27) k.bio27.parents = ['player', partner.id];
  const given = son.givenName166 || son.name.split(' ')[0];
  son.memories = ['Вы вместе чинили велосипед на даче.', 'Сын поступил в университет.', 'Вы помогли ' + given + ' с переездом.'];
  // Тёзка сына (п. 3): записи о нём не должны попасть в «Предысторию» сына.
  const twin = mk('Друг', 40, 'm'); twin.name = given + ' Чужойфамильев'; twin.givenName166 = given;
  log('Ссора · ' + given + ' Чужойфамильев', 'Вы поссорились с ' + given + ' из-за денег.', 'Люди');
  if (son.agency55) son.agency55.interests = [...new Set([...(son.agency55.interests || []), 'photo'])];
  months(14);
  // П. 4: год начала работы — из записи «Новая работа: …» (months family27 растут годом).
  if (son.bio27 && !son.bio27.job) { const pj = professions16.find(j => !j.license && j.id !== 'teacher'); son.bio27.job = { profession: pj.id, title: pj.title, incomeRatio: .9, months: 0 }; son.occupation = pj.title; }
  const job4 = son.bio27?.job;
  if (job4 && son.bio27) { job4.months = 36; /* 275.89: прежние «Новая работа: <то же название>» убираются — иначе берётся поздняя (сын мог устроиться в ходе months) */ const jt4 = 'Новая работа: ' + String(job4.title).split(' · ')[0]; son.bio27.history = [...(son.bio27.history || []).filter(h => !String(h?.text || '').startsWith(jt4)), { tick: s.clock.ticks - 30, text: 'Новая работа: ' + String(job4.title).split(' · ')[0] }]; }
  const jobYear = /(\d{4})$/.exec(dateLabel86(s.clock.ticks - 30))?.[1] || null;
  // П. 7: концерт с братом (не с наследником) — его любимый артист учитывает этот концерт.
  if (typeof artists292 !== 'undefined') { const a = artists292.find(x => (x.cc === bro.country || x.world) && x.start <= s.year && x.last >= s.year - bro.age + 14); if (a) { const x = concerts292s(); x.seen[a.id] = { f: s.clock.ticks, l: s.clock.ticks, n: 1, b: 3, w: [bro.id] }; } }
  // П. 1: кино прежней жизни заведено (зерно вымышленных премьер).
  films269();
  const R = { son, partner, daughter15: dau, kid10: kid, brother: bro }[who];
  R.inner.trust = 80;
  const old = s, oldSeed = s.visualSeed33;
  const prem = () => { const out = []; for (let ym = 2028 * 12 + 2; ym < 2031 * 12; ym += 5) for (const f of futureMonth269(ym) || []) out.push(f.id + ' ' + f.title); return out.join('|'); };
  const prem0 = prem(), fseed0 = s.films269?.seed;
  const death0 = visualHash49('death2758:natural'), kind0 = h2752('291|heroKind|' + (s.visualSeed33 || ''));
  const school0 = R.age < 18 && typeof schoolProgram73 === 'function' ? schoolProgram73(R.country, R.school?.type || 'public', schoolIdentity73(R), R.city18)?.second ?? null : undefined;
  // Близкий — как его показывала карточка.
  const card = () => { personDetail(R.id); for (const d of document.querySelectorAll('#modal details')) d.open = true; const t = $('#modal').innerText; close(); return t; };
  const pf = R.age >= 12 ? personFav292(R) : {}, pm = personMusic292(R);
  const before = {
    card: card(), fav: { films: pf.film?.id || null, books: pf.book?.id || null, artists: pf.artist?.id || null },
    favText: R.age >= 12 ? personFavText292(R) : '',
    music: { like: [...pm.like].sort(), no: [...pm.no].sort() },
    prefs: JSON.stringify(prefs2772(R)), values: values2772(R).join(','),
    quote: typeof displayQuote27541 === 'function' ? displayQuote27541(R) : null, adultQuote: R.character43?.quote?.text || null,
    traits: (R.character43?.ids || []).join(','), portrait: R.portrait33?.id || null,
    hobbies: [...new Set([...(R.agency55?.interests || []), ...(R.interests18 || [])])].filter(id => hobbies[id]).sort(),
    inner: { ...R.inner }, langs: R.schoolLanguages73?.languages ? { ...R.schoolLanguages73.languages } : null,
    want: R.want && personalWants[R.want] || '', job: R.bio27?.job?.title || '', health: R.bio27?.health,
    born: R.birthYear ?? (s.year - R.age), name: R.name
  };
  const others = s.people.filter(p => p.alive && p.id !== R.id && p.age >= 12).map(p => ({ id: p.id, fav: personFavText292(p), values: values2772(p).join(','), music: (() => { const m = personMusic292(p); return [...m.like].sort().join(',') + '/' + [...m.no].sort().join(','); })() }));
  s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
  estateObserve58(); render();
  let ok = false; try { ok = continueAs274(R.id); } catch (e) { return { e: String(e.stack || e).slice(0, 800) }; }
  close();
  if (!ok || s === old) return { e: 'продолжение не вышло' };
  {
    const x = s.heir27568, pastText = x ? JSON.stringify(x.past) : '';
    const death1 = visualHash49('death2758:natural'), kind1 = h2752('291|heroKind|' + (s.visualSeed33 || ''));
    const keep = s.heir27568; delete s.heir27568; const death2 = visualHash49('death2758:natural'); s.heir27568 = keep;
    const school1 = school0 === undefined ? undefined : schoolProgram73(s.country, s.school?.type || 'public', schoolIdentity73(null), R.city18)?.second ?? null;
    const workRow = x?.past?.rows?.find(r => r[0] === 'Работа')?.[1] || '';
    window.__fix27568 = { fseed0, fseed1: s.films269?.seed, from271: s.films269?.from271, prem0, prem1: prem(), death0, death1, death2, kind0, kind1, school0, school1,
      twin: /Чужойфамильев/.test(pastText), workRow, jobYear, dots: /\.\./.test(pastText + s.log.map(e => e.text).join(' ')),
      low: typeof low27568 === 'function' ? low27568('PhD · магистратура') : null, vy: /(^|[^А-Яа-яЁё])[Вв]ы(?=[^А-Яа-яЁё]|$)|(^|[^А-Яа-яЁё])ваш/.test(JSON.stringify([x?.past?.rows?.filter(r => /^С |^Общая история/.test(r[0])), x?.past?.log])),
      memRow: x?.past?.rows?.find(r => /^С |^Общая история/.test(r[0])) || null, given: R.givenName166 || String(R.name).split(' ')[0] };
  }
  // Отрисовка не пишет в s. Первая отрисовка после продолжения обновляет снимок «Важного» (changes68.baseline.hs.kind —
  // так и до 275.68, BASE=1 то же), поэтому сравнение — со второй.
  render(); setTab('people'); setTab('story');
  /* 275.75: открытое окно (275.76: вкладка «Обязательства» открывает карточку) ставит s.clock.choiceActive — это не запись отрисовки, как в verify27576 */
  const J68 = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
  const j0 = J68();
  for (const t of ['story', 'people', 'plans', 'world', 'trajectory']) { try { setTab(t); for (const d of document.querySelectorAll('#app details')) d.open = true; } catch (e) {} }
  let prof = ''; try { prof = heroTraitsHTML2772(); } catch (e) { prof = 'ERR ' + e; }
  const j1 = J68();
  if (j0 !== j1) { const A = JSON.parse(j0), B = JSON.parse(j1); const d = []; const walk = (x, y, p) => { if (d.length > 8) return; if (JSON.stringify(x) === JSON.stringify(y)) return; if (x && y && typeof x === 'object' && typeof y === 'object') { for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); } else d.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); }; walk(A, B, 's'); window.__diff27568 = d; }
  // Список разовых занятий («Хобби и общение» → «Разовое занятие»: прежний hobbyMenu everyday.js).
  try { (typeof clubBase19 === 'object' && clubBase19.hobbyMenu ? clubBase19.hobbyMenu : hobbyMenu)(); } catch (e) {} const hobbyText = $('#modal').open ? $('#modal').innerText : ''; close();
  const hm = heroMusic292(), D = s.people.find(p => p.id === s.continuedFrom274.id);
  const after = {
    fav: { films: heroFav292('films').map(x => x.id), books: heroFav292('books').map(x => x.id), artists: heroFav292('artists').map(x => x.id) },
    music: { like: [...hm.like].sort(), no: [...hm.no].sort() },
    prefs: JSON.stringify(prefs2772(s)), values: values2772(s).join(','),
    quote: typeof displayQuote27541 === 'function' ? displayQuote27541(s) : null, adultQuote: s.character43?.quote?.text || null,
    traits: (s.character43?.ids || []).join(','), portrait: s.portrait33?.id || null,
    hobbies: Object.keys(s.hobbies || {}).sort(), inner: D?.inner || null,
    langs: { ...(path16().languages || {}) }, job: s.job?.title || '', health: s.health,
    seed: s.visualSeed33 === oldSeed, films269: s.films269 ? { fav: s.films269.fav, score: s.films269.favScore } : null,
    log: s.log.slice(0, 3).map(e => ({ t: e.title, x: e.text, c: !!e.continued274 })), prof, hobbyText, write: j0 === j1, diff: window.__diff27568 || null, heir: !!s.heir27568
  };
  const othersAfter = others.map(o => { const p = s.people.find(x => x.id === o.id); return p ? { ...o, fav2: personFavText292(p), values2: values2772(p).join(','), music2: (() => { const m = personMusic292(p); return [...m.like].sort().join(',') + '/' + [...m.no].sort().join(','); })() } : null; }).filter(Boolean);
  // Без случайных чисел игры: снимок, «Любимое», «Предыстория» и подсказка увлечений — при Math.random, который бросает.
  const rnd = Math.random; let noRandom = true;
  Math.random = () => { noRandom = false; return rnd(); };
  try { heroFav292('films'); heroFav292('books'); heroFav292('artists'); heroTraitsHTML2772(); if (typeof snap27568 === 'function') snap27568(old, old.people.find(p => p.id === R.id) || R); characterSeed43(s); } finally { Math.random = rnd; }
  // Любимый фильм «Кино»: новый вытесняет его по обычному правилу filmSeen269 (оценка выше favScore).
  let displaced = null;
  if (s.films269?.fav && typeof filmSeen269 === 'function') {
    const f0 = s.films269.fav, pool = filmCatalog269.filter(f => f.id !== f0 && f.year <= s.year);
    const keep = Math.random; Math.random = () => .999;
    try { filmSeen269(pool[0], '', 0); } finally { Math.random = keep; }
    displaced = { was: f0, now: s.films269.fav, other: pool[0].id, inTop: heroFav292('films').map(x => x.id) };
  }
  // Старое продолжение (без отметки) — ничего не дописывается.
  const keepHeir = s.heir27568; delete s.heir27568;
  let oldLife = ''; try { oldLife = heroTraitsHTML2772(); } catch (e) { oldLife = 'ERR'; }
  s.heir27568 = keepHeir;
  // Год после продолжения: «Предыстория» не попадает в «Итоги прожитого года», запись остаётся в «Истории».
  months(13);
  const sum = s.log.find(e => e.title === 'Итоги прожитого года');
  const year = { sum: sum ? sum.text : null, kept: s.log.some(e => e.title === 'Предыстория'), dead: !!s.dead };
  return { before, after, others: othersAfter, noRandom, displaced, oldLife: /Предыстория/.test(oldLife), year, fix: window.__fix27568 };
}

(async () => {
  const browser = await chromium.launch();
  const cases = [
    { seed: 1, country: 'nl', gender: 'f', who: 'son' },
    { seed: 2, country: 'ru', gender: 'm', who: 'partner' },
    { seed: 3, country: 'jp', gender: 'f', who: 'daughter15' },
    { seed: 6, country: 'br', gender: 'm', who: 'brother' }, /* 275.70: с зерном 4 брат умирал за 14 месяцев (выбор хозяина праздника меняет ход жизни) */
    { seed: 5, country: 'de', gender: 'f', who: 'kid10' },
  ];
  const table = [];
  for (const c of cases) {
    const { pg, ctx, errors } = await page(browser, c);
    let r; try { r = await pg.evaluate(scenario, c.who); } catch (e) { r = { e: String(e.message || e).slice(0, 600) }; }
    const L = c.who + ' (' + c.country + ')';
    if (r?.e) { check(false, L + ': сценарий', r.e); await ctx.close(); continue; }
    const b = r.before, a = r.after;
    const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    if (b.fav.films || b.fav.books || b.fav.artists) {
      for (const k of ['films', 'books', 'artists']) if (b.fav[k]) check(a.fav[k].includes(b.fav[k]), L + ': любимое (' + k + ') человека — в «Любимом» героя', { was: b.fav[k], now: a.fav[k] });
    } else check(!a.fav.films.length || c.who === 'kid10', L + ': любимого у человека не было — у героя не выдумано', a.fav);
    check(same(b.music, a.music), L + ': музыкальные вкусы героя — как у человека (personMusic292 → heroMusic292)', { was: b.music, now: a.music });
    check(b.prefs === a.prefs, L + ': предпочтения (дети, животные, жильё, климат) — те же', { was: b.prefs, now: a.prefs });
    check(b.values === a.values, L + ': ценности — те же', { was: b.values, now: a.values });
    check(b.traits === a.traits && b.adultQuote === a.adultQuote, L + ': черты и взрослая реплика — те же');
    check(b.quote === a.quote, L + ': реплика по возрасту (275.41) — та же', { was: b.quote, now: a.quote });
    check(b.portrait === a.portrait, L + ': портрет — тот же');
    check(b.hobbies.every(h => a.hobbies.includes(h)), L + ': увлечения человека — увлечения героя', { was: b.hobbies, now: a.hobbies });
    if (b.hobbies.length) check(/Увлечение с прежних лет/.test(a.hobbyText), L + ': в «Чем хочется заняться?» — «Увлечение с прежних лет»', a.hobbyText.slice(0, 300));
    check(a.inner && Math.round(a.inner.trust) === Math.round(b.inner.trust) && Math.round(a.inner.affection) === Math.round(b.inner.affection) && Math.round(a.inner.strain) === Math.round(b.inner.strain), L + ': отношения с умершим — как были в карточке', { was: b.inner, now: a.inner });
    if (b.langs) check(Object.entries(b.langs).every(([l, n]) => (a.langs[l] || 0) >= Math.min(6, n) - 1e-9), L + ': языки из школы — у героя', { was: b.langs, now: a.langs });
    check(a.seed, L + ': зерно жизни — прежнее');
    const changed = r.others.filter(o => o.fav !== o.fav2 || o.values !== o.values2 || o.music !== o.music2);
    check(!changed.length, L + ': у остальных людей любимое, ценности и музыка не поменялись (' + r.others.length + ' чел.)', changed.slice(0, 2));
    const log = a.log, i0 = log.findIndex(e => e.c);
    check(i0 >= 0 && log[i0 + 1]?.t === 'Предыстория' && log[i0 + 1].x.includes(String(b.born)), L + ': запись «Предыстория» — сразу под «История семьи продолжается»', log.map(e => e.t));
    if (b.want && c.who !== 'kid10') check(log[i0 + 1]?.x.includes(b.want), L + ': в «Предыстории» — желание человека', log[i0 + 1]?.x);
    if (b.job) check(log[i0 + 1]?.x.includes(b.job.split(' · ')[0]), L + ': в «Предыстории» — работа человека', log[i0 + 1]?.x);
    check(/Предыстория/.test(a.prof) && a.prof.includes(String(b.born)), L + ': раздел «Предыстория» в профиле героя');
    if (/Общая история[\s\S]*Вы вместе чинили велосипед/.test(b.card)) check(a.prof.includes('Вместе чинили велосипед'), L + ': общая история с умершим — в «Предыстории»');
    check(a.write, L + ': отрисовка и окна не пишут в s', a.diff);
    check(r.noRandom, L + ': без случайных чисел игры');
    check(!r.oldLife, L + ': продолжение без отметки (старое) — без «Предыстории»');
    if (r.displaced) check(r.displaced.was === b.fav.films && r.displaced.now === r.displaced.other && r.displaced.inTop.includes(r.displaced.was), L + ': любимый фильм «Кино» вытесняет новый по правилу filmSeen269, прежний остаётся в «Любимом»', r.displaced);
    const fx = r.fix || {};
    check(fx.fseed0 != null && fx.fseed1 === fx.fseed0 && fx.prem1 === fx.prem0 && fx.from271 != null, L + ': п.1 кино: зерно и вымышленные премьеры прежней жизни (from271 есть)', { s0: fx.fseed0, s1: fx.fseed1, from271: fx.from271, same: fx.prem1 === fx.prem0 });
    check(fx.death1 !== fx.death0 && fx.death2 === fx.death0 && fx.kind1 !== fx.kind0, L + ': п.2 причина смерти и вид питомца героя — свои броски (без отметки — прежние)', fx);
    if (c.who === 'son') check(!fx.twin, L + ': п.3 тёзка не попадает в «Предысторию»');
    if (c.who === 'son') check(fx.jobYear && fx.workRow.endsWith('с ' + fx.jobYear + ' года'), L + ': п.4 год начала работы — из записи «Новая работа»', { row: fx.workRow, year: fx.jobYear });
    check(!fx.dots, L + ': п.5 без «..»');
    check(/^PhD/.test(fx.low || ''), L + ': п.6 аббревиатура не понижается', fx.low);
    if (fx.school0 !== undefined) check(fx.school0 === fx.school1, L + ': п.8 второй язык школы — тот же', { was: fx.school0, now: fx.school1 });
    check(!fx.vy, L + ': п.9 «Общая история» и «В истории семьи» — в третьем лице, без «вы»', fx.memRow);
    if (c.who === 'son') check(fx.memRow && /^С (матерью|отцом) \(/.test(fx.memRow[0]) && fx.memRow[1].some(l => /^Помогл?а? с переездом/.test(l)) && !fx.memRow[1].join(' ').includes(fx.given), L + ': п.9 «С матерью (Имя)»: «Помогла с переездом», без имени героя', fx.memRow);
    if (!r.year.dead) check(r.year.kept && !/Предыстори|Родились/.test(r.year.sum || ''), L + ': через год «Предыстория» в «Истории», в итогах года её нет', r.year);
    check(!errors.length, L + ': без ошибок страницы', errors.slice(0, 3));
    table.push([L,
      ['любимое', b.favText || '—', a.fav.films.length + a.fav.books.length + a.fav.artists.length ? 'есть' : 'пусто'],
      ['музыка', b.music.like.join('+') + '/' + b.music.no.join('+'), a.music.like.join('+') + '/' + a.music.no.join('+')],
      ['увлечения', b.hobbies.join(',') || '—', a.hobbies.join(',') || '—'],
      ['отношения с умершим', JSON.stringify(b.inner), JSON.stringify(a.inner)],
      ['языки', JSON.stringify(b.langs), JSON.stringify(a.langs)],
      ['реплика', b.quote ?? b.adultQuote, a.quote ?? a.adultQuote],
      ['другие: изменилось у', '', changed.length + ' из ' + r.others.length]]);
    await ctx.close();
  }
  if (DUMP) for (const [L, ...rows] of table) { console.log('  ' + L); for (const [k, x, y] of rows) console.log('     ' + k + ': ' + String(x).slice(0, 160) + '  →  ' + String(y).slice(0, 160)); }
  await browser.close();
  console.log((fail ? 'FAIL ' : 'OK ') + pass + ' ok, ' + fail + ' fail' + (BASE ? ' (BASE=1: без fixes27568.js)' : ''));
  process.exit(fail ? 1 : 0);
})();
