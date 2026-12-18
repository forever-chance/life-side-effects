// Проверки сборки 292 «Концерты и любимое» (concerts292.js, concerts292-data.js). Без сервера:
//   node tools/verify292_concerts.js        BASE=1 — без concerts292*.js (видно, что проверки ловят старое поведение)
// 1. Данные: 25 стран, ярусы городов, все жанры; data собрана из docs/plans/concerts (--check).
// 2. Концерты месяца по ярусу: A 4–6, B 2–4, C 2–3 в среднем по году; настоящих не больше 6; один артист в одном
//    городе — не чаще раза в 6 месяцев; мировые звёзды — только A и B, не больше 2 дат в стране за год.
// 3. Вымышленные — по зерну: те же имена при повторном расчёте и после перезагрузки, нет совпадений с настоящими,
//    имена не пишутся в сохранение (только id).
// 4. «Сходить на концерт»: окно выбора (● / ○, «Решить на месте»), выбор — в задаче, билет на карточке = списанному
//    startTask05; «Свидание на концерте», приглашение «… зовёт на концерт» — тот же выбор.
// 5. Итог встречи по вкусу героя и спутника: любят оба — лучше, чем не любят оба; запись называет концерт.
// 6. «Любимое» героя — из прожитого (фильмы, книжный клуб, концерты), до 3 каждого, подростковое уходит;
//    у человека — с доверия 50; общее любимое — примечание в карточке и чуть лучший итог встречи.
// 7. Случайные числа игры не тратятся (афиша, любимое, итог по вкусу); 24 месяца без NaN и ошибок.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const strip = html => html.replace(/<script src="concerts292(-data)?\.js[^"]*"><\/script>/g, '');

async function page(browser, { seed = 292, init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(seed => { let a = seed >>> 0; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, seed);
  if (init) await ctx.addInitScript(init.fn, init.arg);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(strip(body.toString('utf8')));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&(document.querySelector('#country')||(typeof s!=='undefined'&&s&&s.clock))");
  return { pg, ctx, errors };
}
async function born(pg, country = 'ru', age = '18') {
  await pg.evaluate(([c, a]) => { for (const [k, v] of [['startAge', a], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, age]);
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await helpers(pg);
}
async function helpers(pg) {
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    window.__still = () => { s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0; };
    window.__month = () => { s.pending = []; if ($('#modal').open) closeModal(); advanceMonth(); if (s.clock.yearDue) { s.pending = []; if ($('#modal').open) closeModal(); rollYear(); } window.__still(); };
    window.__mk = (role = 'Друг', bond = 70, g, age = s.age + 1) => { const p = person(role, age, g, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.inner.trust = bond; p.inner.strain = 5; p.memories = []; return p; };
    window.__btn = () => [...document.querySelectorAll('#modal .options button, #modal button')].map(b => b.textContent.trim()).filter(t => t && t !== '×');
    window.__hints = () => [...document.querySelectorAll('#modal button')].map(b => ({ t: b.textContent.trim(), d: b.disabled, h: b.title || b.getAttribute('data-hint') || '' }));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => re.test(b.textContent)); if (!b) return false; b.click(); return true; };
    window.__plan = (p, label, pickRe) => { p.meetingAfter53 = 0; meetingsMenu53(p.id); __click(/Дружеские встречи/); const r0 = Math.random; Math.random = () => 0.01; try { __click(new RegExp('^' + label)); const win = { h2: $('#modal h2')?.textContent || '', text: $('#modal')?.textContent || '', opts: __btn() }; if (pickRe) __click(pickRe); return win; } finally { Math.random = r0; } };
    window.__finish = t => { t.progress = t.duration; const head = s.log[0]; finishTask(t); const added = []; for (const e of s.log) { if (e === head) break; added.push(e); } return added; };
  });
}
const ev = async (pg, fn, arg) => { try { return await pg.evaluate(fn, arg); } catch (e) { return { err: String(e.message || e).slice(0, 600) }; } };

(async () => {
  // ---------- 1. Данные ----------
  if (!BASE) {
    let ok = true, out = '';
    try { out = cp.execFileSync('python3', [path.join(ROOT, 'tools', 'concerts292_build.py'), '--check'], { encoding: 'utf8' }); } catch (e) { ok = false; out = String(e.stdout || e.message); }
    check(ok, 'concerts292-data.js собран из docs/plans/concerts (concerts292_build.py --check)', out);
  }
  const browser = await chromium.launch();
  const A = await page(browser);
  const { pg, errors } = A;
  await born(pg, 'ru', '18');
  await pg.evaluate(() => { s.age = 24; s.cash = 1e7; s.year = 2031; s.clock.month = 2; });

  const data = await ev(pg, () => {
    const D = concert292Data, cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */;
    return { n: cc.length, tiers: cc.filter(c => !D.tiers[c]), langs: cc.filter(c => !D.roots.country_lang[c]),
      genres: Object.keys(D.genres).length, bad: D.artists.filter(a => !D.genres[a[5]] || !(cc.includes(a[2]) || a[2] === 'xx')).map(a => a[0]),
      ticket: Object.keys(D.ticket), tw: D.artists.find(a => a[0] === 'A0177')?.[3], nj: D.artists.find(a => a[0] === 'A0418')?.[7] };
  });
  check(data.n === require('./lib/countries').ALL.length /* 360: и kz */ && !data.tiers?.length && !data.langs?.length, 'ярусы городов и языки вымышленных — у всех 25 стран', data);
  check(data.genres === 18 && !data.bad?.length, 'жанров 18, у каждого артиста жанр и страна из списка', data);
  check(data.tw === 'Тайвань' && data.nj <= 2026, 'решения ведущего: Jay Chou — «Тайвань», NewJeans — последний год ≤ 2026', data);

  // ---------- 2. Концерты месяца по ярусу; повторы; мировые звёзды ----------
  const tour = await ev(pg, () => {
    const by = {}, gaps = [], world = [], cmax = {};
    for (const cc of ['ru', 'us', 'jp', 'kr', 'nl', 'br', 'ma', 'in']) for (const city of cities292(cc)) {
      const tier = tier292(cc, city), last = {};
      for (let ym = 2030 * 12; ym < 2036 * 12; ym++) {
        const l = concertsMonth292(cc, city, ym);
        (by[tier] ??= []).push(l.length);
        cmax.real = Math.max(cmax.real || 0, l.filter(x => x.real).length);
        for (const x of l) {
          if (last[x.aid] != null && ym - last[x.aid] < 6) gaps.push([cc, city, x.aid, last[x.aid], ym]);
          last[x.aid] = ym;
          if (x.real && x.world && x.foreign) world.push([cc, city, tier, x.aid, Math.floor(ym / 12)]);
        }
      }
    }
    const perCountryYear = {};
    for (const [cc, , , aid, y] of world) { const k = cc + '|' + aid + '|' + y; perCountryYear[k] = (perCountryYear[k] || 0) + 1; }
    const avg = Object.fromEntries(Object.entries(by).map(([t, l]) => [t, +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(2)]));
    const mins = Object.fromEntries(Object.entries(by).map(([t, l]) => [t, Math.min(...l)]));
    // Ранние годы: настоящих в A хватает; поздние (2060) — только вымышленные.
    const early = [...Array(12).keys()].flatMap(m => concertsMonth292('ru', 'Москва', 2028 * 12 + m)), late = concertsMonth292('ru', 'Москва', 2070 * 12 + 4);
    return { avg, mins, maxReal: cmax.real, gaps: gaps.slice(0, 5), nGaps: gaps.length, worldC: world.filter(w => w[2] === 'C').length, worldMax: Math.max(0, ...Object.values(perCountryYear)), worldN: world.length,
      early: early.map(x => [x.real, x.name]), late: late.map(x => [x.real, x.name]) };
  });
  check(tour.avg?.A >= 4 && tour.avg.A <= 6 && tour.avg.B >= 2 && tour.avg.B <= 4 && tour.avg.C >= 2 && tour.avg.C <= 3.2, 'концерты месяца по ярусу: A 4–6, B 2–4, C 2–3 в среднем', tour.avg);
  check(tour.maxReal <= 6, 'настоящих в месяце — не больше 6', tour.maxReal);
  check(tour.nGaps === 0, 'один артист в одном городе — не чаще раза в 6 месяцев', tour.gaps);
  check(tour.worldN > 0 && tour.worldC === 0 && tour.worldMax <= 2, 'мировые звёзды в чужой стране — только A и B, не больше 2 дат в год', { n: tour.worldN, c: tour.worldC, max: tour.worldMax });
  check(tour.early?.some(x => x[0]) && tour.late?.length >= 4 && tour.late.every(x => !x[0]), 'настоящие в 2028 есть, к 2070 — только вымышленные', { early: tour.early, late: tour.late });

  // ---------- 3. Вымышленные по зерну ----------
  const fx = await ev(pg, () => {
    const a = fictPool292('ru').map(x => x.id + '=' + x.name), us = fictPool292('us').map(x => x.name);
    fictPools292.clear(); yearCache292.clear();
    const b = fictPool292('ru').map(x => x.id + '=' + x.name);
    const real = new Set(concert292Data.black), clash = [];
    for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) for (const x of fictPool292(cc)) if (real.has(x.name.toLowerCase())) clash.push(cc + ':' + x.name);
    const one = artist292(fictPool292('kr')[5].id);
    return { n: a.length, same: a.join() === b.join(), uniq: new Set(a.map(x => x.split('=')[1])).size === a.length, clash, us: us.slice(0, 4), ru: a.slice(0, 4), one: one && one.name === fictPool292('kr')[5].name,
      genres: [...new Set((typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */.flatMap(cc => fictPool292(cc).map(x => x.genre)))].every(g => concert292Data.genres[g]) };
  });
  check(fx.n >= 200 && fx.same && fx.uniq && fx.one, 'вымышленные: пул по зерну, тот же при повторном расчёте, имена в стране не повторяются, по id — то же имя', fx);
  check(!fx.clash?.length && fx.genres, 'вымышленные не совпадают с настоящими, жанры — из 18', fx.clash);

  // ---------- 4. «Сходить на концерт»: выбор, задача, билет = списание ----------
  const meet = await ev(pg, () => {
    const p = __mk('Друг', 70, 'f'); window.__p292 = p.id;
    const win = __plan(p, 'Сходить на концерт');
    const opts = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
    const pick = [...document.querySelectorAll('#modal button:not([disabled])')].find(b => /^[●○]/.test(b.textContent.trim()));
    const label = pick?.textContent.trim() || '';
    const html = $('#modal').textContent;
    { const r0 = Math.random; Math.random = () => 0.01; try { pick?.click(); } finally { Math.random = r0; } }  // приглашение принято
    const t = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && t.state !== 'completed');
    const con = t?.concert292?.a ? concertById292(t.concert292.a, t.concert292.cc, t.concert292.city, t.concert292.ym) : null;
    const shown = con ? money(price292(con)) : '';
    // Списание: startTask05 платит c().cost × доля задачи.
    let paid = null; const base = payExpense23;
    payExpense23 = function (fee, label, ...r) { if (String(label).includes('концерт')) paid = fee; return base.call(this, fee, label, ...r); };
    try { if (t) startTask05(t); } finally { payExpense23 = base; }
    return { h2: win.h2, opts, label, task: t?.concert292 || null, hasPrice: html.includes(shown), paid, price: con ? price292(con) : null, state: t?.state, menu: win.text.slice(0, 200) };
  });
  check(/концерт/i.test(meet.h2 || '') && meet.opts?.some(o => /^[●○]/.test(o)) && meet.opts.some(o => o.startsWith('Решить на месте')), '«Сходить на концерт» открывает афишу: ● / ○ и «Решить на месте»', meet);
  check(meet.task?.a && meet.task.r > 0, 'выбор концерта — в задаче встречи (id артиста и доля билета)', meet.task);
  check(meet.hasPrice && meet.paid != null && Math.abs(meet.paid - meet.price) < 1e-6 && meet.state === 'running', 'билет на карточке = списанному при начале встречи', { paid: meet.paid, price: meet.price, has: meet.hasPrice });

  const fin = await ev(pg, () => {
    const p = living(window.__p292), t = s.clock.tasks.find(t => t.kind === 'meeting53' && t.person53 === p.id && t.state !== 'completed');
    const added = __finish(t), e = added.find(e => e.title === 'Сходить на концерт');
    const a = artist292(t.concert292.a);
    return { text: e?.text || '', name: a?.name, seen: !!s.concerts292?.seen?.[t.concert292.a], last: window.__meet277mLast, n: added.length };
  });
  check(fin.text.includes('на концерте: ' + fin.name) && fin.seen, 'итог встречи называет концерт, концерт — в прожитом героя', fin);

  // Свидание на концерте и приглашение «… зовёт на концерт» — тот же выбор.
  const date = await ev(pg, () => {
    const p = __mk('Знакомый', 60, 'f'); p.gender = 'f'; s.gender = 'm'; s.orientation = 'straight'; p.orientation = 'straight';
    meetingList255(p.id, true);
    const has = __btn().includes('Свидание на концерте');
    const hint = [...document.querySelectorAll('#modal button')].find(b => b.textContent.trim().startsWith('Свидание на концерте'));
    let picker = null;
    if (hint && !hint.disabled) { const r0 = Math.random; Math.random = () => .01; try { hint.click(); picker = __btn(); } finally { Math.random = r0; } }
    if ($('#modal').open) closeModal();
    let inv = null;
    if (typeof withFilm2755 === 'function') { withFilm2755('dateConcert255', 'Свидание на концерте', () => {}); inv = __btn(); if ($('#modal').open) closeModal(); }
    const line = typeof dateLine2755 === 'function' ? dateLine2755(p, 'dateConcert255') : '';
    return { has, picker, inv, line };
  });
  check(date.inv?.some(o => /^[●○]/.test(o)), 'приглашение «… зовёт на концерт» (withFilm2755) — через афишу', date);
  check(/билет/.test(date.line || ''), 'строка приглашения на концерт — с ценой билета по афише', date.line);

  // ---------- 5. Итог по вкусу ----------
  const taste = await ev(pg, () => {
    const p = __mk('Друг', 70, 'm'), con = concertsNow292()[0];
    // ключ без «просто не задалось» (4% по зерну): иначе оба исхода одинаковы и проверка мигает
    let key = 'tst|' + p.id; for (let i = 0; h277m('luck|' + key) < 0.04 && i < 50; i++) key = 'tst|' + p.id + '|' + i;
    const ctx = (mfit) => ({ inner: { trust: 70, strain: 5, affection: 60 }, bond: 70, con, mfit, key });
    const t = { id: 'x292' };
    const yes = outcome277m(t, p, 'concert', ctx({ hero: 1, them: 1, sum: 2 })), no = outcome277m(t, p, 'concert', ctx({ hero: -1, them: -1, sum: -2 }));
    // Вкус героя из tastes27522: жанр концерта — «любит».
    const keepSeen = s.concerts292; s.concerts292 = { v: 1, seen: {} };  // любимый артист перевесил бы вкус
    const keep = s.tastes27522; s.tastes27522 = [{ id: con.genre === 'classical' ? 'opera' : con.genre, like: true }];
    const f1 = musicFit292(con, null).hero; s.tastes27522 = [{ id: con.genre === 'classical' ? 'opera' : con.genre, like: false }];
    const f2 = musicFit292(con, null).hero; s.tastes27522 = keep; s.concerts292 = keepSeen;
    const added = tastes27522.filter(x => concert292Data.tasteGenre[x.id]).length;
    return { yes: yes.q, no: no.q, ty: yes.tier, tn: no.tier, f1, f2, added, scene: sceneLine277m('concert', p, { con, key: 'k' }), line: tierLine277m('concert', 'good', p, { con, mfit: { hero: 1, them: 1, sum: 2 }, key: 'k' }) };
  });
  check(taste.yes - taste.no > 0.25, 'итог концерта: любят оба — заметно лучше, чем не любят оба', taste);
  check(taste.f1 === 1 && taste.f2 === -1 && taste.added === 18, 'музыкальные вкусы — в tastes27522 (18 жанров), «любит»/«не выносит» героя меняют итог', taste);
  check(/^Вы и .+ — на концерте: /.test(taste.scene || '') && !/«/.test(taste.line || ''), 'сцена: «Вы и Имя — на концерте: …», итог — только о вас двоих', taste);

  // ---------- 6. Любимое ----------
  const fav = await ev(pg, () => {
    s.age = 30; const now = s.clock.ticks;
    const films = filmCatalog269.slice(0, 6).map(f => f.id);
    s.loves292 = { films: {} };
    films.forEach((id, i) => { s.loves292.films[id] = i < 3 ? [now - 14 * 12, now - 14 * 12, 2] : [now - 12 - i, now - 12 - i, 1]; });
    const real = artists292.filter(a => a.cc === 'ru').slice(0, 5);
    s.concerts292 = { v: 1, seen: {} };
    real.forEach((a, i) => { s.concerts292.seen[a.id] = { f: now - 15 * 12, l: i < 2 ? now - 15 * 12 : now - 6, n: 1, b: 2, w: [] }; });
    const book = catalog245.books.filter(b => b.minAge <= 16).slice(0, 4);
    s.clubs19 ??= { memberships: [] }; s.clubs19.memberships ??= [];
    s.clubs19.memberships.push({ id: 'm292', type: 'book', status: 'left', country: s.country, programHistory245: book.map((b, i) => ({ work: b.id, finished: now - 30 - i })) });
    const F = heroFav292('films'), B = heroFav292('books'), M = heroFav292('artists');
    const html = heroTraitsHTML2772();
    return { F: F.map(x => [x.id, !!x.teen, !!x.school]), B: B.length, M: M.map(x => [x.id, !!x.teen, !!x.school]),
      teenTop: F.filter(x => x.teen && !x.school).length, html: /Любимые фильмы/.test(html) && /Любимые книги/.test(html) && /Любимая музыка/.test(html) };
  });
  check(fav.F?.length === 3 && fav.B === 3 && fav.M?.length === 3, 'любимое героя: до 3 фильмов, 3 книг, 3 артистов — из прожитого', fav);
  check(fav.teenTop <= 1 && fav.html, 'подростковое уходит (остаётся не больше одного), строки «Любимые …» в профиле героя', fav);

  const pf = await ev(pg, () => {
    const p = __mk('Друг', 70, 'f', 32);
    p.inner.trust = 40; personDetail(p.id); const low = $('#modal').innerHTML.includes('Любимое'); closeModal();
    p.inner.trust = 60; personDetail(p.id); const high = $('#modal').innerHTML.includes('Любимое'); closeModal();
    const a1 = JSON.stringify(personFav292(p)); personFavCache292.clear(); const a2 = JSON.stringify(personFav292(p));
    // Общее любимое: артист человека — среди любимых героя.
    const x = personFav292(p).artist;
    if (x) s.concerts292.seen[x.id] = { f: s.clock.ticks - 2, l: s.clock.ticks - 2, n: 3, b: 3, w: [p.id] };
    personFavCache292.clear();
    const sh = shared292(p);
    personDetail(p.id); const note = /общее любимое:/i.test($('#modal').innerHTML); closeModal();
    let key = 'sh|' + p.id; for (let i = 0; h277m('luck|' + key) < 0.04 && i < 50; i++) key = 'sh|' + p.id + '|' + i;  // без «просто не задалось»
    const t = { id: 'y292' }, ctx = { inner: { trust: 60, strain: 5 }, bond: 70, key };
    const withSh = outcome277m(t, p, 'walk', ctx).q;
    const keep = x ? s.concerts292.seen[x.id] : null; if (x) delete s.concerts292.seen[x.id]; personFavCache292.clear();
    const noSh = outcome277m(t, p, 'walk', ctx).q, sh0 = shared292(p).length;
    if (x) s.concerts292.seen[x.id] = keep; personFavCache292.clear();
    return { low, high, same: a1 === a2, film: !!personFav292(p).film, book: !!personFav292(p).book, artist: !!x, sh: sh.length, note, d: +(withSh - noSh).toFixed(3), sh0 };
  });
  check(!pf.low && pf.high, 'любимое человека видно с доверия 50', pf);
  check(pf.same && pf.film && pf.book && pf.artist, 'любимое человека — по зерну: фильм, книга, артист; повторный расчёт — то же', pf);
  check(pf.sh > 0 && pf.note && (pf.sh0 > 0 || Math.abs(pf.d - 0.04) < 0.01), 'общее любимое — «общее любимое: …» в карточке и +0,04 к итогу встречи', pf);

  // ---------- 7. Случайные числа и NaN ----------
  // Правки по рецензии: вкус героя не меняется, когда появляется список вкусов; нет денег — кнопки серые с причиной;
  // «R&B» с заглавными; ярус города без данных — C.
  const rev = await ev(pg, () => {
    const keep = s.tastes27522; delete s.tastes27522;
    const before = [...heroMusic292().like].join() + '/' + [...heroMusic292().no].join(), wrote = 'tastes27522' in s;
    tastes27522q(); const after = [...heroMusic292().like].join() + '/' + [...heroMusic292().no].join();
    s.tastes27522 = keep;
    const p = __mk('Друг', 70, 'f'); p.meetingAfter53 = 0;
    const cash = s.cash; s.cash = 0;
    const why = meetingWhy53(p, 'concert292');
    concertPicker292('Сходить на концерт', p, () => {}); const auto = [...document.querySelectorAll('#modal button')].find(b => b.textContent.trim().startsWith('Решить на месте'));
    const autoOff = !!auto?.disabled; closeModal();
    s.cash = cash;
    return { before, after, wrote, why, autoOff, rb: lc27522('R&B'), pop: lc27522('Поп'), tier: tier292('ru', 'Город, которого нет') };
  });
  check(rev.before === rev.after && !rev.wrote, 'вкус героя к музыке тот же до и после появления списка вкусов, чтение ничего не пишет', rev);
  check(rev.why?.includes('На билет не хватает денег') && rev.autoOff, 'не хватает на самый дешёвый билет — встреча и «Решить на месте» серые с причиной', rev);
  check(rev.rb === 'R&B' && rev.pop === 'поп' && rev.tier === 'C', '«R&B» с заглавными, «поп» строчными; город без яруса — C', rev);

  const rnd = await ev(pg, () => {
    let n = 0; const R = Math.random; Math.random = function () { n++; return R(); };
    try {
      yearCache292.clear(); fictPools292.clear(); personFavCache292.clear(); personMusicCache292.clear();
      for (let ym = s.year * 12; ym < s.year * 12 + 24; ym++) concertsMonth292(s.country, cityNow292(), ym);
      heroFav292('films'); heroFav292('artists'); heroFav292('books'); heroTraitsHTML2772();
      const p = s.people.find(x => x.alive && x.age >= 18); if (p) { personFav292(p); shared292(p); musicFit292(concertsNow292()[0], p); }
      concertPicker292('Сходить на концерт', p, () => {}); closeModal();
    } finally { Math.random = R; }
    return n;
  });
  check(rnd === 0, 'афиша, любимое и вкус не тратят случайные числа игры', rnd);

  const nan = await ev(pg, () => {
    const p = __mk('Друг', 75, 'm');
    s.cash = 1e6;
    for (let i = 0; i < 24; i++) {
      if (i % 3 === 0) { p.meetingAfter53 = 0; const r0 = Math.random; Math.random = () => .01; try { meetingsMenu53(p.id); __click(/Дружеские встречи/); __click(/^Сходить на концерт/); __click(/^Решить на месте/); } finally { Math.random = r0; } if ($('#modal').open) closeModal(); }
      __month();
    }
    const js = JSON.stringify(s);
    const names = fictPool292(s.country).slice(0, 60).map(x => x.name).filter(n => n.length > 5 && JSON.stringify(s.concerts292 || {}).includes(n));
    return { nan: /NaN/.test(js), cash: Number.isFinite(s.cash), seen: Object.keys(s.concerts292?.seen || {}).length, names, err: window.__errors292 || [], ids: Object.keys(s.concerts292?.seen || {}).slice(0, 4) };
  });
  check(!nan.nan && nan.cash && !nan.err.length, '24 месяца с концертами — без NaN и ошибок', nan);
  check(nan.seen > 0 && !nan.names.length, 'в сохранении — только id артистов, не имена вымышленных', nan);

  // Перезагрузка: те же вымышленные (зерно жизни в сохранении).
  const snap = await ev(pg, () => {
    if (typeof flushSave264 === 'function') flushSave264(); save(); if (typeof flushSave264 === 'function') flushSave264();
    const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); }
    return { o, names: fictPool292(s.country).slice(0, 30).map(x => x.name).join('|'), month: concertsNow292().map(x => x.aid).join('|'), seed: s.visualSeed33 };
  });
  const B = await page(browser, { seed: 29, init: { fn: o => { if (sessionStorage.getItem('__seed292')) return; localStorage.clear(); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); sessionStorage.setItem('__seed292', '1'); }, arg: snap.o } });
  const re = await ev(B.pg, () => ({ seed: s?.visualSeed33, names: typeof fictPool292 === 'function' ? fictPool292(s.country).slice(0, 30).map(x => x.name).join('|') : '', month: typeof concertsNow292 === 'function' ? concertsNow292().map(x => x.aid).join('|') : '' }));
  check(re.seed === snap.seed && re.names === snap.names && re.month === snap.month, 'после перезагрузки — те же вымышленные артисты и та же афиша месяца', { a: snap.names?.slice(0, 80), b: re.names?.slice(0, 80) });
  check(!errors.length && !B.errors.length, 'без ошибок страницы', [...errors, ...B.errors].slice(0, 5));

  await browser.close();
  console.log(`\n${pass} прошли, ${fail} не прошли`);
  process.exit(fail ? 1 : 0);
})();
