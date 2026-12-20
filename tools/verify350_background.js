// Проверки сборки 350 «Фон жизни» (fixes350-data.js, fixes350.js).
//   node tools/verify350_background.js            — с индексом цен 294
//   INF=off node tools/verify350_background.js    — без индекса
//   BASE=1 — index.html без fixes350*.js: проверки нового поведения падают (так было до 350).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind.
//  1. Под webdriver без window.__bg350On — как было.
//  2. Городские зарисовки: набор жизни из cfg350.notes.n, каждая — раз за жизнь.
//  3. Мелочи близких: «дом» — только домоседам, тема по чертам и желанию, карточка — не больше perLife за жизнь.
//  4. Переезды родни: реже с возрастом, около половины — назад; запись — только о близких.
//  5. «Животное на улице» — не чаще 30–36 месяцев.
//  6. События семьи 340 — записи только о самых близких.
//  7. Рождение внука — обязательная запись (и при низкой близости).
//  8. Пары людей круга — только близкие и потолок; ссоры в долгой паре — не чаще 18 месяцев при низком напряжении.
//  9. Вехи детства — тексты по достатку и числу детей.
// 10. Продолжение 274 снимает s.bg350; отрисовка не пишет; NaN нет.
// Прогон «до/после» на длинных жизнях — tools/diversity/bg350_lives.js (числа — в CHANGES-350.txt).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes350(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 350, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__bg350On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 30, job = false) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = job ? generateJob() : null;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));

  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fixes350*.js' : 'код: fixes350*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('fixes350-data.js'), j = order.indexOf('fixes350.js'), f97 = order.indexOf('fixes27597.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > f97 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. fixes350-data.js и fixes350.js — после fixes27597.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['fixes350.js', 'fixes350-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(11[2-9]|1[2-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.112 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /Родился внук\|Родилась внучка\|Родились внуки/.test(dd) && /director277-data\.js\?v=317\.(11[2-9]|1[2-9]\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: заголовки о внуках в familyMust277, ?v=317.112');
      check(BASE || /LIVE_DATA = \{[^}]*'fixes350-data\.js'/.test(D('tools/text_audit.py')), '0. fixes350-data.js — в LIVE_DATA text_audit');
      const src = BASE ? '' : D('fixes350.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\bchance\(|\bpick\(|\brnd\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes350-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.bg350/.test(src), '0. продолжение 274 снимает s.bg350');
      check(BASE || /fixes350/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-350.txt')), '0. CLAUDE.md, CHANGES-350.txt');
    }

    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { on: false });
      const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 4; i++) __month(); const p = __person('Друг', 60); p.character43 = { ids: ['trait-30'] }; p.agency55 = p.agency55 || {}; p.agency55.interests = []; s.moments59 = null; const rows = momentCandidates59().filter(r => r.actor === p.id).map(r => r.card[1]); return { st: !!s.bg350, home: rows.includes('home') }; });
      check(!BASE && r && r.st === false && r.home === true, '1. без window.__bg350On состояние не заводится, мелочи «дома» — у всех, как было', r);
      check(errors.length === 0, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3501 });
    await ev(pg, () => { __adult(30); __month(); });

    if (want(2)) {
      const r = await ev(pg, () => {
        const set = noteSet350(), all = generalNotes277.map(n => n[0]), seen = {};
        s.lifeNote105 = null;
        for (let i = 0; i < 900; i++) {
          s.clock.ticks += 3; if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; }
          const h = s.log[0]; lifeNote105(); const e = s.log[0];
          if (e && e !== h && all.includes(e.title)) seen[e.title] = (seen[e.title] || 0) + 1;
        }
        return { n: set.length, all: all.length, seen, inSet: Object.keys(seen).every(t => set.includes(t)), max: Math.max(0, ...Object.values(seen)), restored: generalNotes277.length };
      });
      check(r && r.n === 9 && r.all === 28 && r.restored === 28, '2. набор жизни — 9 из 28, общий список не тронут', r);
      check(r && r.inSet && r.max === 1 && Object.keys(r.seen).length >= 6, '2. городские зарисовки — только из набора жизни, каждая — один раз', r);
    }

    if (want(3)) {
      const r = await ev(pg, () => {
        s.people = s.people.filter(p => p.role !== 'Друг');
        const mk = (ids, want) => { const p = __person('Друг', 70); p.age = 35; p.character43 = { ids }; p.agency55 = p.agency55 || {}; p.agency55.interests = []; p.want = want; return p; };
        const home = mk(['trait-45']), book = mk(['trait-30']), trav = mk([], 'travel');
        s.moments59 = null;
        const rows = momentCandidates59(), of = p => [...new Set(rows.filter(r => r.actor === p.id).map(r => r.card[1]))];
        const out = { home: of(home), book: of(book), trav: of(trav) };
        st350().mc.socks = 2;
        out.socks = momentCandidates59().some(r => r.card[0] === 'socks');
        return out;
      });
      check(r && r.home.join() === 'home' && r.book.join() === 'books' && r.trav.join() === 'outdoors', '3. тема мелочей — по чертам и желанию; «дом» — только домоседу', r);
      check(r && r.socks === false, '3. карточка, показанная perLife раз, больше не предлагается', r);
    }

    if (want(4)) {
      const r = await ev(pg, () => {
        const cc = s.country, list = cities[cc], here = residenceCity();
        const run = (age, back) => {
          let moved = 0, home = 0;
          for (let i = 0; i < 200; i++) {
            const p = __person('Брат', 40, age); p.city18 = list[2] || list[1]; p.privateCash = 1e9; p.npcMove = undefined; delete p.npcMove;
            if (back) p.lastMove = { from: list[3] || list[0], to: p.city18 };
            const a = adultState55(p); a.plan = { id: 'test350-' + age + '-' + back + '-' + i, kind: 'home', status: 'active', home: p.country, started: s.clock.ticks, due: s.clock.ticks };
            const c0 = p.city18; finishAdultPlan55(p);
            if (p.city18 !== c0) { moved++; if (back && p.city18 === (list[3] || list[0])) home++; }
            s.people = s.people.filter(x => x !== p);
          }
          return { moved, home };
        };
        const y = run(25, false), o = run(70, false), b = run(25, true);
        const far = __person('Знакомый', 20); far.name = 'Тест Дальний350';
        const near = __person('Брат', 30); near.name = 'Тест Брат350';
        const kf = kinChange277('Тест Дальний350: своя жизнь', 'Переезд по собственному решению: А → Б. Обустройство оплачено своими деньгами.', 'Жизнь близких');
        const kn = kinChange277('Тест Брат350: своя жизнь', 'Переезд по собственному решению: А → Б. Обустройство оплачено своими деньгами.', 'Жизнь близких');
        return { y, o, b, kf, kn, here };
      });
      check(r && r.y.moved > 80 && r.y.moved < 140 && r.o.moved < 35, '4. переезжают реже, и чем старше, тем реже (25 лет — около 55%, 70 — около 10%)', r);
      check(r && r.b.home > r.b.moved * .35 && r.b.home < r.b.moved * .75, '4. около половины переездов — назад, туда, где жили', r);
      check(r && r.kf === false && r.kn === 'Переезд', '4. запись о переезде — только о близких', r);
    }

    if (want(5)) {
      const r = await ev(pg, () => {
        __close(); s.petFamily79 = { lastFind: -999, litters: [] }; const finds = [];
        for (let i = 0; i < 800; i++) { s.clock.ticks++; s.pending = []; petFamilyMonth79(); if (s.pending.some(q => q.type === 'street79')) finds.push(s.clock.ticks); }
        const gaps = finds.slice(1).map((t, i) => t - finds[i]);
        return { n: finds.length, min: Math.min(...gaps), rate: streetAnimals79[s.country] };
      });
      check(r && r.n >= 3 && r.n <= 12 && r.min >= 30 && r.rate === .12, '5. «Животное на улице» — не чаще 30–36 месяцев, реже прежнего (за 66 лет в России)', r);
    }

    if (want(6)) {
      const r = await ev(pg, () => {
        let called = 0; const keep = B350.told340; B350.told340 = () => { called++; };
        const far = __person('Знакомый', 30); const mom = __person('Мать', 30, 58, 'f'); const fr = __person('Друг', 65);
        const z = st340(), out = {};
        for (const [k, p] of [['far', far], ['mom', mom], ['fr', fr]]) { called = 0; told340(z, { k: 'jub', who: p.id, hero: 'no', id: 'x' + k }, null, null, s.clock.ticks); out[k] = called; }
        B350.told340 = keep; return out;
      });
      check(r && r.far === 0 && r.mom === 1 && r.fr === 1, '6. события семьи 340 — записи только о самых близких', r);
    }

    if (want(7)) {
      const r = await ev(pg, () => {
        familyState27();
        const son = __person('Сын', 10, 30, 'm'); son.bio27 = son.bio27 || {}; son.bio27.parents = ['player']; son.bio27.children = son.bio27.children || []; son.bio27.history = son.bio27.history || [];
        const wife = __person('Партнёр близкого', 10, 29, 'f'); wife.bio27 = wife.bio27 || { parents: [], children: [], history: [] }; wife.bio27.children = wife.bio27.children || []; wife.bio27.history = wife.bio27.history || [];
        const u = { id: 'u350', a: son.id, b: wife.id, status: 'together', since: 0, due: s.clock.ticks };
        s.family27.unions.push(u);
        if (s.director277) { s.director277.y = { age: s.age, start: s.clock.ticks, n: 30, sk: 9, list: [] }; }
        const p = birthKin27(u);
        const e = (s.log || []).find(x => /^(Родился внук|Родилась внучка) · /.test(x.title));
        return { born: !!p, rec: e && [e.title, e.text] };
      });
      check(r && r.born && r.rec && /стал отцом/.test(r.rec[1]), '7. рождение внука — запись (и при полном годе записей, близость 10)', r);
    }

    if (want(8)) {
      const r = await ev(pg, () => {
        const out = {};
        const a = __person('Знакомый', 20), b = __person('Знакомый', 20); a.social17 = { meetings: 2 }; b.social17 = { meetings: 2 };
        const c1 = __person('Друг', 75), d1 = __person('Знакомый', 20); c1.social17 = { meetings: 2 }; d1.social17 = { meetings: 2 };
        const cnt = () => s.log.filter(e => /^Теперь пара · /.test(e.title)).length;
        if (s.director277) { s.director277.y = null; s.director277.sk = []; }
        st347().pairT = -99; const n0 = cnt(); pair347(a, b); out.far = cnt() - n0;
        st347().pairT = -99; s.clock.ticks += 1; if (s.director277) { s.director277.y = null; s.director277.sk = []; } pair347(c1, d1); out.near = cnt() - n0;
        // ссоры
        const P = __person('Партнер', 70, s.age, 'm'); P.married = true; P.cohabit = true; P.inner.strain = 40;
        let q = 0; const keep = B350.quarrelMonth86; B350.quarrelMonth86 = () => { q++; };
        const x = q86(P); x.qt = s.clock.ticks - 10; quarrelMonth86(); out.low = q;
        P.inner.strain = 70; quarrelMonth86(); out.high0 = q;
        x.qt = s.clock.ticks - 13; quarrelMonth86(); out.high = q;
        P.inner.strain = 40; x.qt = s.clock.ticks - 20; quarrelMonth86(); out.late = q;
        B350.quarrelMonth86 = keep;
        return out;
      });
      check(r && r.far === 0 && r.near === 1, '8. «Теперь пара» — только у близких', r);
      check(r && r.low === 0 && r.high0 === 0 && r.high === 1 && r.late === 2, '8. ссора в браке: при низком напряжении — не раньше 18 месяцев после прошлой, при высоком — 12', r);
    }

    if (want(9)) {
      const r = await ev(pg, () => {
        const out = {};
        s.milestones166 = {}; s.background = 'low';
        queueMilestone166(16, ...ageMilestones166[16], false);
        const n = (life61().notices || []).find(x => x.title === 'Первые свои деньги');
        out.low = n && n.note;
        const ag = s.age; s.age = 2; const h = s.log[0]; log('Собственное «нет»', 'Оказывается, этим словом можно остановить целую кухню. Ненадолго.', 'Детство'); out.no = s.log[0] !== h ? s.log[0].text : null; s.age = ag;
        return out;
      });
      const low = BASE ? [] : eval(D('fixes350-data.js').replace(/^'use strict';/, '') + ';T350.ms["Первые свои деньги"].low');
      check(r && r.low && low.some(t => r.low.startsWith(t)) && /Теперь можно искать подработку/.test(r.low), '9. «Первые свои деньги» в бедной семье — своя первая фраза, то, что можно, остаётся', r);
      check(r && typeof r.no === 'string' && r.no.length > 10, '9. «Собственное «нет»» — текст из вариантов', r);
    }

    if (want(10)) {
      const P2 = await page(browser, { country: 'ru', seed: 3502 });
      const r = await ev(P2.pg, () => {
        __adult(30); for (let i = 0; i < 6; i++) __month();
        render(); const A = SNAP(); render(); const B = SNAP();
        let gone = null; const keep = B350.transformLife274; B350.transformLife274 = () => 1; const F = { bg350: { v: 1 } }; transformLife274(F, {}); gone = !('bg350' in F); B350.transformLife274 = keep;
        return { same: A === B, diff: A === B ? [] : __diff(A, B), gone, bad: __bad() };
      });
      check(r && r.same, '10. отрисовка ничего не пишет', r && r.diff);
      check(r && r.gone, '10. продолжение 274 снимает s.bg350', r);
      check(r && r.bad && r.bad.length === 0, '10. NaN нет', r && r.bad);
      check(errors.length === 0 && P2.errors.length === 0, '10. ошибок страницы нет', [...errors, ...P2.errors].slice(0, 3));
      await P2.ctx.close();
    }
    await ctx.close();
  } catch (e) { fail++; console.log('FAIL исключение', String(e && e.stack || e).slice(0, 800)); }
  finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
