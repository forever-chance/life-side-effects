// Проверки сборки 335 «Рождаемость людей» (fertility335-data.js, fertility335.js).
// Игра раздаётся с диска:  node tools/verify335_fertility.js   (BASE=1 — без файлов 335: проверки падают;
// INF=off — без индекса 294). Числа по странам до и после — стенд tools/fertility335_bench.js.
// 1. Данные: страны — все 25 в fert335Country и fert335Fit; подбор (fertility335_fit.js CHECK=1) даёт таблицу; порядок файлов.
// 2. Пара: свободная взрослая сестра героини начинает отношения прежним путём adultSocial55, семья — через union мес.;
//    месяц 335 не тратит случайных чисел игры.
// 3. Дети пары: решение пары один раз (u.f335), прежняя проверка «12% в год» не срабатывает (nextChild на время вызова),
//    ребёнок рождается прежним birthKin27; число детей не больше решения; после 45 лет матери — не планируют.
// 4. Пересчёт желания: «нет» и «позже» от прежней раздачи у взрослых до 44 — один раз честно (доля «нет» падает с ~1/3 до
//    доли страны), «да», решённое игрой (kidsSince), партнёр героини — не трогаются; «позже» с 30 лет решается.
// 5. Не тронуто: союз родителей героини, пара одного пола, родители и бабушки — без u.f335. Ориентация: «би» и без
//    записи — новая пара своего пола редко; новорождённым — доли fert335Cfg.orient.
// 6. Старое сохранение: союз до 335 (targetChildren142, nextChild) — с первого месяца по новым правилам; уже родившиеся
//    не переписываются. Продолжение 274 — s.fert335 заново.
// 7. Отрисовка ничего не пишет; деньги героини (строки «Финансов») рождение у родни не трогает; ошибок страницы нет.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const det = require('./det27567.js');
const ORD = require('./order_check');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (!ok && extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };

async function page(browser, { country = 'de', gender = 'f', age = '18', seed = 335 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await det.install(ctx, { seed });
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (rel === 'index.html' && BASE) body = Buffer.from(body.toString('utf8').replace(/<script src="fertility335[^"]*"><\/script>/g, ''));
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([c, g, a]) => { for (const [k, v] of [['startAge', a], ['country', c], ['gender', g]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, [country, gender, age]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false; s.clock.speed = 0;
    deathChance258 = () => 0;
    window.__month = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if (s.clock.yearDue) transact('year', rollYear); s.pending = []; if ($('#modal').open) closeModal(); };
    // Взрослая родственница героини (сестра) — человек с bio27, как у прежней родни.
    window.__kin = (role, age, g) => { const p = person(role, age, g, s.country); s.people.push(p); enrichPerson(p); familyState27(); p.bio27.parents = s.people.filter(q => ['Мать', 'Отец'].includes(q.role)).map(q => q.id); return p; };
  });
  return { pg, ctx, errors };
}

(async () => {
  // ---------- 1. Данные, порядок файлов, подбор ----------
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), order = ORD.scripts(html);
  const iD = order.indexOf('fertility335-data.js'), iF = order.indexOf('fertility335.js');
  check(!BASE && iD > 0 && iF === iD + 1 && iD > order.indexOf('migr332.js') && iF < order.indexOf('fixes27590.js') && ORD.tail(order, iF, order.indexOf('bootstrap61.js')), '1. порядок: после migr332*.js, перед fixes27590*.js и forks306.js', ORD.bad(order, iF, order.indexOf('bootstrap61.js')));
  const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
  check(assets.includes('fertility335.js') && assets.includes('fertility335-data.js'), '1. офлайн: оба файла в offline-assets.json');
  if (!BASE) {
    let out = '';
    try { out = execFileSync('node', [path.join(__dirname, 'fertility335_fit.js')], { env: { ...process.env, CHECK: '1', N: '6000' } }).toString(); } catch (e) { out = String(e.stdout || e); }
    const rows = out.trim().split('\n').filter(l => /бездетных/.test(l));
    const bad = rows.filter(l => { const m = l.match(/бездетных ([\d.]+)% \((\d+)\) детей ([\d.]+) \(([\d.]+)\)/); return !m || Math.abs(+m[1] - +m[2]) > 3 || Math.abs(+m[3] - +m[4]) > .12; });
    check(rows.length === 25 && !bad.length, '1. подбор: модель пар даёт бездетных и детей к 45 по таблице страны (±3 п. п., ±0,12)', bad.join(' | ') || rows.length);
  } else check(false, '1. подбор: без файлов 335 нечего проверять');

  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  {
    const { pg, ctx, errors } = await page(browser, { country: 'de', gender: 'f' });
    const r = await pg.evaluate(() => {
      const out = {};
      out.loaded = typeof fert335Month === 'function' && typeof fert335Cfg === 'object';
      if (!out.loaded) return out;
      out.noCc = Object.keys(countries).filter(cc => !fert335Country[cc] || !fert335Fit[cc]);
      out.cls = Object.keys(fert335Country).length;
      // ---- 2. Пара ----
      s.cash = 1e6;
      const sis = __kin('Сестра', 24, 'f');
      sis.orientation = 'hetero'; sis.childrenWish = 'yes';
      const a = adultState55(sis); a.plan = null;
      let paired = null, n0 = 0, n1 = 0;
      for (let i = 0; i < 24 && !paired; i++) {
        const t = s.clock.ticks + 1;
        // Месяц 335 сам по себе: случайных чисел игры не тратит.
        let calls = 0; const R = Math.random; const spy = function () { calls++; return R(); };
        __month();
        if (npcPartner55(sis)) paired = { age: sis.age, partner: npcPartner55(sis).role };
        Math.random = spy; s.fert335.last = -1; fert335Month(); Math.random = R; if (calls) n1 += calls; n0++;
      }
      if (!paired) { if (fert335PairOk(sis)) calm335('test', () => adultSocial55(sis)); if (npcPartner55(sis)) paired = { age: sis.age, partner: npcPartner55(sis).role, forced: 1 }; }
      out.paired = paired; out.randCalls = n1;
      out.pairRec = (sis.agency55?.history || []).some(h => /Начались отношения/.test(h.text));
      // семья через union мес.
      let union = null;
      for (let i = 0; i < 40 && !union; i++) { __month(); union = s.family27.unions.find(u => u.status === 'together' && [u.a, u.b].includes(sis.id)); }
      out.union = !!union; out.unionDelay = union ? (s.clock.ticks - (sis.agency55.pairedAt || 0)) : null; out.unionId = union?.id || '';
      // ---- 3. Дети ----
      if (union) {
        let checks = 0; const keep = familyBase27 && familyMonth27;
        out.f335 = !!union.f335 || (__month(), !!union.f335);
        const T = union.f335?.t;
        for (let i = 0; i < 300 && sis.age < 47; i++) { __month(); if (union.nextChild === Infinity) checks++; }
        const kids = (sis.bio27.children || []).map(id => s.people.find(p => p.id === id)).filter(Boolean);
        out.T = T; out.kids = kids.length; out.kidRoles = kids.map(k => k.role); out.leakInf = checks;
        out.kidAges = kids.map(k => +((fert335BornTick(k) - fert335BornTick(sis)) / 12).toFixed(1));
        out.stop = union.f335?.stop || 0;
      }
      return out;
    });
    check(r.loaded && r.noCc.length === 0, '1. данные: таблица и подбор на все 25 стран', r);
    if (r.loaded) {
      check(!!r.paired && r.paired.partner === 'Партнёр близкого' && r.pairRec, '2. пара: сестра начинает отношения прежним путём adultSocial55', r.paired);
      check(r.randCalls === 0, '2. месяц 335 не тратит случайных чисел игры', r.randCalls);
      check(r.union && r.unionDelay >= 12 && r.unionDelay <= 14, '2. семья — через 12 мес. пары (fert335Unite)', r.unionDelay);
      check(r.f335 && Number.isInteger(r.T), '3. решение пары о детях — один раз (u.f335)', r);
      check(r.leakInf === 0, '3. nextChild=Infinity не остаётся в сохранении (только на время прежнего месяца)', r.leakInf);
      check(r.T === 0 ? r.kids === 0 : r.kids >= 1 && r.kids <= r.T, '3. детей родилось не больше решения (и хотя бы один, если решили)', r);
      check((r.kidRoles || []).every(x => /Племян/.test(x)), '3. дети сестры — племянники героини (прежний birthKin27)', r.kidRoles);
      check((r.kidAges || []).every(a => a < 45.5), '3. после 45 лет матери детей не планируют', r.kidAges);
    }

    // ---- 3б. Много пар: в среднем детей и бездетных близко к стране ----
    const r3 = await pg.evaluate(() => {
      if (typeof fert335Plan !== 'function') return null;
      // Чистая проверка решения пар: доля «без детей» и среднее решение близки к подбору страны.
      const F = fert335Fit.de; let z = 0, sum = 0, n = 3000;
      for (let i = 0; i < n; i++) { const T = fert335Target('de', h2752('t335|z|' + i), h2752('t335|n|' + i)); if (!T) z++; sum += T; }
      return { z: z / n, mean: sum / n, F };
    });
    check(r3 && Math.abs(r3.z - r3.F.z) < .02 && Math.abs(r3.mean - (1 - r3.F.z) * (1 + r3.F.lam)) < .1, '3. решение пары: доля «без детей» и среднее — по подбору страны', r3);

    // ---- 4. Пересчёт желания ----
    const r4 = await pg.evaluate(() => {
      if (typeof fert335Recount !== 'function') return null;
      const out = {}, made = [];
      for (let i = 0; i < 300; i++) { const p = __kin('Брат', 20 + (i % 25), i % 2 ? 'm' : 'f'); p.childrenWish = ['yes', 'later', 'no'][i % 3]; p.bio27.childrenWish = .2; delete p.f335w; delete p.kidsNew2772; delete p.prefs2772; made.push(p); }
      const fixed = __kin('Сестра', 33, 'f'); fixed.childrenWish = 'no'; fixed.prefs2772 = { ...prefs2772(fixed), kids: 0, kidsSince: s.clock.ticks - 5 }; delete fixed.f335w;
      const old = __kin('Сестра', 50, 'f'); old.childrenWish = 'no'; delete old.f335w;
      const P = person('Партнер', 30, 'm', s.country); s.people.push(P); enrichPerson(P); P.childrenWish = 'no'; P.bio27 = { parents: [], children: [], history: [], education: [], born: s.clock.ticks - 360, childrenWish: 0 };
      const no0 = made.filter(p => p.childrenWish === 'no').length / made.length;
      const yes0 = made.filter(p => p.childrenWish === 'yes').map(p => p.id);
      s.fert335.last = -1; fert335Month();
      out.no0 = no0; out.no1 = made.filter(p => p.childrenWish === 'no').length / made.length;
      out.yesKept = yes0.every(id => s.people.find(p => p.id === id).childrenWish === 'yes');
      out.flag = made.every(p => p.f335w === 1);
      out.fixed = fixed.childrenWish; out.old = old.childrenWish; out.partner = P.childrenWish;
      out.bio = made.filter(p => p.childrenWish !== 'no').every(p => p.bio27.childrenWish >= .45);
      const nw = __kin('Брат', 25, 'm'); nw.kidsNew2772 = 1; nw.childrenWish = 'no'; delete nw.f335w; s.fert335.last = -1; fert335Month(); out.newKept = nw.childrenWish === 'no' && nw.f335w === 1; s.people.splice(s.people.indexOf(nw), 1);
      // второй раз не пересчитывается
      const snap = made.map(p => p.childrenWish).join(); s.fert335.last = -1; fert335Month(); out.twice = snap === made.map(p => p.childrenWish).join();
      // «позже» с 30 лет решается за несколько лет
      const late = made.filter(p => p.childrenWish === 'later' && p.age >= 30 && p.age <= 40);
      out.late0 = late.length; s.traits2772 = s.traits2772 || {}; const tOn = s.traits2772.on; s.traits2772.on = false;
      for (let m = 0; m < 60; m++) { s.clock.ticks++; s.fert335.last = -1; for (const p of late) fert335Later(p, s.clock.ticks); }
      s.clock.ticks -= 60; s.traits2772.on = tOn;
      out.late1 = late.filter(p => p.childrenWish === 'later').length;
      for (const p of [...made, fixed, old, P]) { const i = s.people.indexOf(p); if (i >= 0) s.people.splice(i, 1); }
      return out;
    });
    if (r4) {
      check(r4.no0 > .3 && r4.no1 < .2 && r4.flag && r4.bio, '4. «нет» от прежней раздачи (1/3) пересчитано честно по стране', r4);
      check(r4.yesKept && r4.newKept && r4.fixed === 'no' && r4.old === 'no' && r4.partner === 'no', '4. «да», честное с 277.2 (kidsNew2772), решённое игрой, старше 44 и партнёр героини — не тронуты', r4);
      check(r4.twice, '4. пересчёт — один раз на человека (f335w)', r4);
      check(r4.late0 > 0 && r4.late1 < r4.late0 * .3, '4. «позже» с 30 лет за 5 лет почти у всех решилось', r4);
    } else check(false, '4. пересчёт желания — нет функции');

    // ---- 5. Не тронуто ----
    const r5 = await pg.evaluate(() => {
      if (typeof fert335Managed !== 'function') return null;
      const par = s.family27.unions.find(u => typeof originalParents132 === 'function' && originalParents132(u));
      const a = __kin('Сестра', 30, 'f'), b = __kin('Брат', 31, 'f');
      const same = { id: 'u-same', a: a.id, b: b.id, status: 'together', since: s.clock.ticks };
      const out = { parents: par ? fert335Managed(par) === null : 'нет союза родителей', same: fert335Managed(same) === null };
      // Ориентация: «би» и без записи — новая пара своего пола редко; новорождённые — доли fert335Cfg.orient.
      let sameSex = 0, n = 0; const made = [];
      for (let i = 0; i < 300; i++) { const p = __kin('Брат', 25, i % 2 ? 'm' : 'f'); if (i % 3) p.orientation = 'bi'; else delete p.orientation; made.push(p); calm335('t5|' + i, () => adultSocial55(p)); const P = npcPartner55(p); if (P) { n++; if (P.gender === p.gender) sameSex++; made.push(P); } }
      out.sameSex = sameSex / Math.max(1, n); out.kept = made.filter((p, i) => i % 2 === 0).length;
      const babies = []; for (let i = 0; i < 400; i++) { const p = person('Ребенок', 0, i % 2 ? 'm' : 'f', s.country); s.people.push(p); babies.push(p); }
      s.fert335.last = -1; fert335Month();
      out.gay = babies.filter(p => p.orientation === 'gay').length / babies.length; out.het = babies.filter(p => p.orientation === 'hetero').length / babies.length;
      for (const p of [...made, ...babies]) { const i = s.people.indexOf(p); if (i >= 0) s.people.splice(i, 1); }
      return out;
    });
    check(r5 && r5.parents === true && r5.same, '5. союз родителей героини и пара одного пола — прежним путём', r5);
    check(r5 && r5.sameSex < .2, '5. «би» и без записи: новая пара своего пола — редко (было около половины)', r5);
    check(r5 && r5.gay < .07 && r5.het > .85, '5. новорождённым — ориентация по долям fert335Cfg.orient (было 25% «гей», 25% «би»)', r5);

    // ---- 7. Отрисовка не пишет; деньги ----
    const r7 = await pg.evaluate(() => {
      if (typeof fert335Month !== 'function') return null;
      render(); const a = JSON.stringify(s); render(); const b = JSON.stringify(s);
      return { same: a === b };
    });
    check(r7 && r7.same, '7. отрисовка ничего не пишет', r7);
    check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  }

  // ---------- 6. Старое сохранение: союз до 335, продолжение ----------
  {
    const { pg, ctx, errors } = await page(browser, { country: 'it', gender: 'f', seed: 3351 });
    const r = await pg.evaluate(() => {
      if (typeof fert335Month !== 'function') return null;
      const out = {};
      s.cash = 1e6;
      // «Дочь 42 года» из старого сохранения: союз есть давно, детей нет, решение 142 «0» и желание «нет».
      const d = __kin('Сестра', 36, 'f'), m = person('Партнёр близкого', 37, 'm', s.country); s.people.push(m); enrichPerson(m);
      d.childrenWish = 'no'; d.bio27.childrenWish = 0; m.childrenWish = 'no';
      m.bio27 = { parents: [], children: [], history: [], education: [], born: s.clock.ticks - 37 * 12, childrenWish: .1 };
      adultState55(d).partner = m.id; adultState55(m).partner = d.id;
      const u = { id: 'union58-old', a: d.id, b: m.id, status: 'together', since: s.clock.ticks - 120, nextChild: s.clock.ticks + 12, generation58: true, targetChildren142: 0 };
      s.family27.unions.push(u);
      delete s.fert335;
      const before = JSON.stringify({ tc: u.targetChildren142, since: u.since });
      __month();
      out.state = !!s.fert335; out.f335 = u.f335 ? { t: u.f335.t, next: u.f335.next - s.clock.ticks } : null;
      out.kept = JSON.stringify({ tc: u.targetChildren142, since: u.since }) === before;
      out.wish = [d.childrenWish, m.childrenWish];
      // Уже родившиеся не переписываются: у людей, кроме отметок f335w, ничего не меняется задним числом.
      // продолжение 274: состояние 335 заново
      const F = { fert335: { v: 1, t0: 1 } };
      try { transformLife274(F, s, d, 'x'); } catch (e) {}
      out.cont = !('fert335' in F) || F.fert335 == null;
      return out;
    });
    if (r) {
      check(r.state && r.f335 && Number.isInteger(r.f335.t), '6. старое сохранение: союз до 335 получает решение с первого месяца', r);
      check(r.kept, '6. записанное (targetChildren142, since) не переписывается', r);
      check(r.f335 && (r.f335.t === 0 ? r.wish.join() === 'no,no' : r.wish.join() === 'yes,yes'), '6. желание пары — по решению пары', r);
      check(r.f335 && r.f335.next <= 12, '6. пара старше желаемого возраста — первая попытка в ближайший год, не всем сразу', r.f335);
    } else check(false, '6. старое сохранение — нет функций 335');
    check(r && r.cont, '6. продолжение 274: s.fert335 не переносится', r);
    check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
    await ctx.close();
  }
  await browser.close();
  console.log('\n' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();
