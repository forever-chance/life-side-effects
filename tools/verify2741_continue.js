// Проверки сборки 274.1 (continue2741.js): при продолжении за ребёнка — та же школа, кружки, образование и память умершего.
// node tools/verify2741_continue.js; BASE=1 — без continue2741.js.
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1', QUICK = process.env.QUICK === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra ? ' — ' + extra : '')); };

async function page(browser, opts = {}) {
  const ctx = await browser.newContext(opts);
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || ''); /* 294: INF=off — без индекса цен и вклада */
  await ctx.addInitScript(v => { if (v === 'off') window.__store304Off = true; }, process.env.STORE || ''); /* 304: STORE=off — сохранения в localStorage, как до 304 */
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    // 274: index.html уже подключает continue274.js; при BASE=1 или CONTINUE274 тег вырезается.
    const strip = rel === 'index.html' && BASE;
    const body = rel === 'offline-game.js' ? '' : strip ? INDEX.replace(/<script src="continue2741\.js[^"]*"><\/script>/, '') : fs.readFileSync(f);
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage();
  const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  // Общие помощники страницы.
  await pg.evaluate(() => {
    // 287: беременность героя — один ребёнок, у родни — без двоен (план twins287 идёт по зерну жизни, а оно от Date.now).
    if (typeof plan287 === 'function') { const p287 = plan287; window.plan287 = function (b, task) { p287(b, task); if (b && b.multi287) b.multi287 = { ...b.multi287, n: 1, mz: [] }; }; }
    if (typeof npcPlan287 === 'function') window.npcPlan287 = () => null;
    window.__born = (country, startAge = '0', household = 'random') => {
      try { localStorage.clear(); } catch (e) {}
      s = null; intro();
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
      set('country', country); set('startAge', startAge); set('name', ''); set('familyHousehold131', household);
      start();
      try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
      if ($('#modal').open) closeModal();
      s.pending = [];
    };
    window.__months = n => {
      for (let i = 0; i < n && !s.dead; i++) {
        s.pending = []; if ($('#modal').open) closeModal();
        s.clock.running = false; advanceMonth();
        s.pending = []; if ($('#modal').open) closeModal();
        /* 279.1.1: если в месяц дня рождения было окно, advanceMonth (clock.js) откладывает год (yearDue), а игра проводит его
           после ответа (pulse); без этого год пропадал и через 18 лет вам было 17. */
        if (s.clock.yearDue && !s.dead && typeof rollYear === 'function') { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
      }
    };
    window.__bad = () => {
      const out = [];
      for (const k of ['cash', 'health', 'mood', 'age', 'year']) if (!Number.isFinite(Number(s[k]))) out.push(k + '=' + s[k]);
      for (const p of s.people) if (!Number.isFinite(Number(p.age)) || p.privateCash !== undefined && !Number.isFinite(Number(p.privateCash))) out.push(p.name + ':' + p.age + '/' + p.privateCash);
      return out;
    };
  });
  return { pg, errors, ctx };
}

(async () => {
  const browser = await chromium.launch();
  const { pg, errors } = await page(browser);
  // Мать 40 лет в Риме, муж жив, сын 10 лет: частная школа, две секции, общие воспоминания; у матери бакалавриат.
  const r = await pg.evaluate(() => {
    __born('it', '18', 'both');
    const P = s; P.gender = 'f'; P.age = 40; P.year += 22; P.birthYear = P.year - 40; P.clock.ticks += 22 * 12;
    for (const p of s.people) p.age += 22;
    Object.assign(s.housing, { country: 'it', city: 'Рим' });
    const ticks = P.clock.ticks;
    const spouse = person('Партнер', 42, 'm', 'it'); spouse.city18 = 'Рим'; spouse.married = true; spouse.role = 'Партнер'; spouse.cohabit = true; s.people.push(spouse);
    familyState27();
    const kid = person('Ребенок', 10, 'm', 'it'); kid.city18 = 'Рим'; kid.role = 'Ребенок'; kid.birthYear = s.year - 10;
    if (typeof childBirthIdentity166 === 'function') childBirthIdentity166(kid, [s, spouse]);
    s.people.push(kid); familyState27();
    kid.bio27.parents = ['player', spouse.id]; kid.bio27.born = ticks - 120;
    spouse.bio27 && !spouse.bio27.children.includes(kid.id) && spouse.bio27.children.push(kid.id);
    kid.school = { type: 'private', grades: 78, badTerms: 0, country: 'it' };
    const a = childState55(kid);
    for (const type of ['kidsArt23', 'kidsSport23']) a.clubs.push({ id: id16('child-club'), type, country: 'it', city: 'Рим', status: 'active', joined: ticks - 20, lastPaid: -1, sessions: 31 });
    a.clubs.push({ id: id16('child-club'), type: 'kidsBook23', country: 'it', city: 'Рим', status: 'paused', joined: ticks - 30, lastPaid: -1, sessions: 4 });
    kid.memories = kid.memories || [];
    remember(kid, 'ходили в зоопарк'); remember(kid, 'вы помогли с уроками'); remember(kid, 'первый матч секции');
    s.path16.diplomas = [{ id: 'd1', field: Object.keys(fields16)[0], level: 'bachelor', program46: null, title: 'x', university: '', country: 'it', year: s.year - 18, grade: 80, quality: 60, employment: 60 }];
    s.cash = countries.it.cost * 4;
    s.dead = true; s.ending = 'Жизнь закончилась раньше, чем закончились все планы.';
    log('Последняя запись', s.ending, 'Конец', true);
    estateObserve58(); save(); if (typeof flushSave264 === 'function') flushSave264(); render();
    const ok = continueAs274(kid.id);
    const D = s.people.find(p => p.died274);
    const ms = (s.clubs19?.memberships || []).filter(m => m.status === 'active');
    return { ok, age: s.age, school: s.school ? { ...s.school } : null, clubs: ms.map(m => m.type), sessions: ms.map(m => m.sessions), roster: ms.map(m => (m.roster || []).length),
      edu: D?.bio27?.education || [], mem: D?.memories || [], deadRole: D?.role };
  });
  check(r.ok && r.age === 10, 'продолжение за сына 10 лет', JSON.stringify([r.ok, r.age]));
  check(r.school?.type === 'private' && r.school.grades === 78, 'школа та же: частная, успеваемость 78', JSON.stringify(r.school));
  check(r.clubs.length === 2 && r.clubs.includes('kidsArt23') && r.clubs.includes('kidsSport23'), 'обе активные секции перешли, секция на паузе — нет', JSON.stringify(r.clubs));
  check(r.sessions.every(n => n === 31), 'число встреч в секциях сохранилось', JSON.stringify(r.sessions));
  check(r.edu.length === 1 && r.edu[0].level === 'bachelor', 'у матери — образование из её диплома', JSON.stringify(r.edu));
  check(r.mem.some(m => /зоопарк/.test(m)) && r.mem.some(m => /матч/.test(m)) && !r.mem.some(m => /вы помогли/.test(m)), 'у матери — общие воспоминания с сыном, без записей от её лица', JSON.stringify(r.mem));
  const before = errors.length;
  const y = await pg.evaluate(() => { __months(12); return { bad: __bad(), school: s.school.type, budgetLog: s.log.some(e => e.title === 'Семейный бюджет изменился'), clubs: (s.clubs19?.memberships || []).map(m => m.type + ':' + m.status) }; });
  check(!y.bad.length && errors.length === before, 'год игры без ошибок и NaN', JSON.stringify(y.bad) + ' ' + errors.slice(before, before + 3).join(' | '));
  check(y.school === 'private' || y.budgetLog, 'частная школа держится, а если семье не по силам — запись «Семейный бюджет изменился»', JSON.stringify(y));
  // Сохранение → перезагрузка страницы: та же школа и секции.
  const k = await pg.evaluate(() => { save(); if (typeof flushSave264 === 'function') flushSave264(); return { school: s.school.type, clubs: (s.clubs19?.memberships || []).map(m => m.type + ':' + m.status).sort().join() }; });
  await pg.reload(); await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  const k2 = await pg.evaluate(() => ({ school: s.school.type, clubs: (s.clubs19?.memberships || []).map(m => m.type + ':' + m.status).sort().join(), mem: (s.people.find(p => p.died274)?.memories || []).length }));
  check(k2.school === k.school && k2.clubs === k.clubs && k2.mem > 0, 'после перезагрузки — та же школа, секции и память матери', JSON.stringify([k, k2]));
  console.log(`\n${pass}/${pass + fail}`);
  await browser.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
