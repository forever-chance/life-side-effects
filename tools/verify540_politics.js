// Проверки сборки 540 «Политика как карьера и кухня по вере» (politics540-data.js, politics540.js, politics540-win.js).
//   node tools/verify540_politics.js            — с индексом цен 294
//   INF=off node tools/verify540_politics.js    — без индекса
//   BASE=1 — index.html без файлов 540: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check, таблица на все страны, без Math.random.
//  1. Без window.__pol540On — s побайтово как без файлов 540.
//  2. Выборы: день выборов по стране, кто может выдвинуться, шанс на кнопке = исход, деньги = кнопка, итог в месяц выборов.
//  3. В совете: часы недели, сцена «Голосование в совете», известность 443, напряжение партнёра с причиной pol540.
//  4. Кухня по вере: верующему мусульманину нет свинины и вина ни в «Приготовить ужин вместе», ни в блюде праздника 527.
//  5. Продолжение 274 снимает s.pol540; страна без выборов — нет пути.
//  6. (проверка 540) Правила diet540 на текстах блюд: кириллица без \b, «сало», «ром», «в красном вине», раки; печенье и
//     фаршированный перец — не мясо; маскарпоне — не карп; конский окорок — не свинина; «к пиву» — не алкоголь.
//  7. (проверка 540) Строки карточки «Местные выборы» видны; под стражей кандидатуру снимают и из совета выводят.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="politics540(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 527, gender = 'f', on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__pol540On = 1; window.__view383On = 1; window.__fame443On = 1; window.__fame486On = 1; window.__fest527On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    s.orientation = 'hetero';
    window.__close = () => { while ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => {
      if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) { s.pending = []; while ($('#modal').open) closeModal(); }
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; while ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; p.orientation = 'hetero'; if (p.inner) { p.inner.trust = 70; p.inner.strain = 5; p.inner.affection = 65; } return p; };
    window.__kid = (age, gender, P) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P.id] };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P.id]; k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__rent = () => { s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5); s.cash = c().cost * 6; try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} __close(); s.cash = c().cost * 4; s.workHours = 40; s.hoursJob = s.job.title; };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__btn = re => [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = __btn(re); if (!b || b.disabled) return false; b.click(); return true; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__money = (n = 6) => { const F = forecast27514(n); const rand = Math.random; Math.random = __calm(rand); const fact = []; try { for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; } return { F: F.map(f => Math.round(f.cash)), fact: fact.map(Math.round) }; };
    window.__mark = () => (s.log || []).filter(e => /[{}|]/.test(String(e.title || '') + String(e.text || ''))).map(e => e.title + ': ' + String(e.text || '').slice(0, 80));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g4 = order.indexOf('goals534.js'), d = order.indexOf('politics540-data.js'), j = order.indexOf('politics540.js'), w = order.indexOf('politics540-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g4 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. politics540-data.js и politics540.js — после goals534.js, перед fixes27590*.js', order.slice(g4, f90 + 1));
    check(BASE || w > 0 && w < g, '0. politics540-win.js — до gate277b.js');
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['politics540.js', 'politics540-data.js', 'politics540-win.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по порядку');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 411), '0. кэш life-offline-317.411 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 540, '0. build414 — сборка 540 и новее', b414 && b414[0]);
    check(BASE || /pendingClass277\.pol540='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 411), '0. director277-data.js: окно pol540, ?v=317.411 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'politics540-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'politics540-data\.js'/.test(TA), '0. politics540-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || +((/politics540:\s*(\d+)/.exec(D('tools/order_check.js')) || [])[1] || 0) >= 540, '0. order_check: LATE.politics540');
    check(BASE || /'540'/.test(D('ui453-data.js')), '0. строка в whatsNew453');
    const src = BASE ? '' : ['politics540.js', 'politics540-data.js', 'politics540-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    const vm = require('vm'), cx = {}; vm.createContext(cx);
    let cc = {};
    if (!BASE) { vm.runInContext(D('politics540-data.js') + ';this.C=cfg540;this.DI=diet540;', cx); cc = cx.C.cc; }
    const known = require('./lib/countries.js').KNOWN;
    check(BASE || known.every(k => cc[k] && cc[k].term >= 2 && /^[ABC]$/.test(cc[k].c)), '0. cfg540.cc — на все страны реестра', known.filter(k => !cc[k]));
    check(BASE || /(Текущая сборка —|до неё) 540/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Политика как карьера и кухня по вере с 540/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-540.txt')), '0. CLAUDE.md, CHANGES-540.txt');
  }

  if (want(6) && !BASE) {
    const vm = require('vm'), cx = {}; vm.createContext(cx);
    vm.runInContext(D('politics540-data.js') + ';this.DI=diet540;', cx);
    const R = cx.DI.rules, T = (k, s) => R[k].test(s);
    const yes = [['pork', 'Сало с чесноком — солёное сало с чёрным хлебом'], ['pork', 'Борщ украинский — свекольный суп с фасолью, салом и пампушками'], ['pork', 'Лечон — поросёнок, зажаренный целиком'],
      ['alcohol', 'Ромовый кекс — плотный рождественский кекс с ромом'], ['alcohol', 'Кок-о-вен — курица, тушённая в красном вине с грибами'], ['alcohol', 'Кайпиринья — напиток из лайма и тростниковой водки'], ['alcohol', 'Кранахан — десерт со сливками и виски'],
      ['shell', 'Лейпцигская смесь — овощное рагу с раками'], ['shell', 'Клэм-чаудер — суп с моллюсками'], ['beef', 'Гуляш — густое мясное рагу с паприкой'], ['meat', 'Альбондигас — фрикадельки в томатном соусе'], ['meat', 'Хинкали — сочные пельмени'],
      ['fish', 'Байкальская уха — уха из сига или омуля'], ['fish', 'Арсик — карп в острой жёлтой пасте']];
    const no = [['meat', 'Спекулос — пряное хрустящее печенье'], ['meat', 'Фаршированный перец с сыром — перец, фаршированный сыром'], ['fish', 'Тирамису — кофейный десерт с маскарпоне'], ['pork', 'Жая — копчёный и запечённый конский окорок'],
      ['fish', 'Сом там — салат из зелёной папайи'], ['alcohol', 'Ромео и Джульетта — белый сыр с гуавовой пастой'], ['alcohol', 'Винегрет — салат из свёклы'], ['alcohol', 'Аромат — ароматный чай'], ['meat', 'Сушки — к чаю'], ['meat', 'Мандус по-эмиратски — рыба на гриле'], ['meat', 'Нипс и татис — пюре к хаггису']];
    const badY = yes.filter(([k, s]) => !T(k, s)), badN = no.filter(([k, s]) => T(k, s));
    check(!badY.length, '6. diet540: запретное находится (сало, ром, в вине, раки, уха…)', badY);
    check(!badN.length, '6. diet540: нормальные блюда не выкидываются (печенье, фаршированный сыром перец, маскарпоне, конский окорок…)', badN);
    const known = new Set(Object.keys(vm.runInContext(D('meet277-data.js') + ';meet277Data', vm.createContext({})).cuisines));
    check(cx.DI.halal.every(k => known.has(k)) && cx.DI.halal.includes('che'), '6. diet540.halal — только кухни meet277', cx.DI.halal.filter(k => !known.has(k)));
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 540' : 'код: файлы 540') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const A = await page(browser, { country: 'de', on: false }), B = await page(browser, { country: 'de', on: false, base: true });
      const run = () => {
        __grow(30); __rent();
        for (let i = 0; i < 14; i++) __month();
        try { render(); forecast27514(6); dishesFor277m(null); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run), b = await ev(B.pg, run);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__pol540On — s побайтово как без файлов 540', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    // Подвести время к окну выдвижения (не больше 80 месяцев).
    const toWindow = `window.__toWin = () => { for (let i = 0; i < 80; i++) { if (typeof why540 === 'function' && !why540()) return i; __month(); } return -1; };`;

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(toWindow);
      const r = await ev(pg, () => {
        const out = {};
        __grow(20); __rent();
        out.young = typeof why540 === 'function' ? why540() : 'нет функции';
        __grow(30); __rent(); s.citizenships = ['de']; s.citizenship = 'de';
        cfg540.inv.p = 0; cfg540.scene.p = 0;
        out.el1 = elAfter540('de', 2030 * 12); out.el2 = elAfter540('de', 2030 * 12);
        out.term = (elAfter540('de', out.el1 + 1) - out.el1) / 12;
        out.wait = __toWin();
        if (out.wait < 0) return out;
        out.why = why540();
        polMenu540();
        out.title = document.querySelector('#modal h2')?.innerText || '';
        out.rows = /Как вас знают в городе/i.test(document.querySelector('#modal')?.innerText || '');
        const b = __btn(/^Выдвинуться · скромно/i); out.hint = b ? b.innerText : '';
        const el = nextEl540(), p = odds540(0); out.pct = Math.round(p * 100); out.expect = h2752('540|win|de|' + el) < p;
        const cost = Math.max(10, Math.round(c().cost * cfg540.lv[0].money / 10) * 10);
        s.cash = cost * 5; s.workHours = 20; const c0 = s.cash;
        out.clicked = __click(/^Выдвинуться · скромно/i); __close();
        out.spent = Math.round(c0 - s.cash); out.cost = cost;
        out.run = s.pol540?.run ? { el: s.pol540.run.el, ok: s.pol540.run.ok, h: s.pol540.run.h } : null;
        out.recRun = !!s.log.find(e => /^Выдвижение · /.test(e.title));
        out.sch = schedule23().pol540; const wk = week276(); out.week = !!wk.lines.find(l => l.key === 'pol540');
        out.again = why540();
        for (let i = 0; i < 12 && s.pol540?.run; i++) __month();
        out.done = !s.pol540?.run;
        out.won = !!s.pol540?.seat;
        out.rec = (s.log.find(e => /^(Победа на выборах|Выборы проиграны) · /.test(e.title)) || {}).title || '';
        out.bad = __bad(); out.mark = __mark();
        return out;
      });
      check(r.young && /21/.test(r.young), '2. до 21 года выдвинуться нельзя', r.young);
      check(r.el1 === r.el2 && r.term === 5, '2. день выборов у страны один и тот же, раз в 5 лет (de)', [r.el1, r.el2, r.term]);
      check(r.wait >= 0 && r.why === '' && /Местные выборы/.test(r.title), '2. окно выдвижения открывается, «Местные выборы»', r);
      check(r.rows, '2. строки карточки («Как вас знают в городе») видны', r.rows);
      check(new RegExp('пройдёте — ' + r.pct + '%').test(r.hint), '2. шанс на кнопке «Выдвинуться · скромно»', [r.hint, r.pct]);
      check(r.clicked && r.spent === r.cost && r.run && r.run.ok === r.expect && r.recRun, '2. деньги = кнопка, исход = бросок по ключу выборов', r);
      check(r.sch > 0 && r.week && /кампанию/.test(r.again || ''), '2. часы кампании — в неделе, второй раз не выдвинуться', [r.sch, r.week, r.again]);
      check(r.done && r.won === r.expect && (r.expect ? /^Победа/ : /^Выборы проиграны/).test(r.rec), '2. итог в месяц выборов — как на кнопке', r);
      check(!r.bad?.length && !r.mark?.length && !errors.length, '2. без NaN, разметки и ошибок', [r.bad, r.mark, errors]);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(35); __rent(); s.citizenships = ['de'];
        cfg540.inv.p = 0; cfg540.scene.p = 1; cfg540.scene.scandalP = 0;
        const C = residenceCity(), ym = nowYM333();
        s.pol540 = { v: 540, t0: s.clock.ticks, hist: [], ask: {}, seat: { t0: s.clock.ticks, el0: ym, until: ym + 60, cc: 'de', city: C, rep: 50, n: 1, sc: s.clock.ticks - 20, y0: s.clock.ticks - 40 } };
        out.h = hours540(); out.sch = schedule23().pol540;
        const F = fame443(s.clock.ticks); out.fame = F.parts && F.parts.pol540;
        // партнёр живёт с вами, нагрузка большая
        const P = __person('Партнер', 80, 34, 'm'); P.cohabit = true; s.housing.occupant = null; P.inner.strain = 5;
        s.workHours = 45;
        let q = null;
        for (let i = 0; i < 40 && !q; i++) { __month(true); q = (s.pending || []).find(x => x.type === 'pol540' && x.k === 'vote'); if (!q) { s.pending = []; while ($('#modal').open) closeModal(); } }
        out.q = q && q.v;
        out.cause = (P.why27547 || []).some(x => x[1] === 'pol540');
        if (q) {
          s.pending = [q]; resolvePending();
          out.title = document.querySelector('#modal h2')?.innerText || '';
          { const b = __btn(/^Воздержаться/i); out.abst = !!b && !b.closest('details:not([open])'); }
          out.clicked = __click(/^Голосовать за/i); __close();
          out.rec = !!s.log.find(e => /^Голосование в совете · /.test(e.title));
        }
        out.bad = __bad(); out.mark = __mark();
        return out;
      });
      check(r.h === 6 && r.sch === 6, '3. в совете — 6 ч в неделю', r);
      check(r.fame > 0, '3. известность 443: часть pol540', r.fame);
      check(r.q && /Голосование в совете/.test(r.title || '') && r.clicked && r.rec, '3. сцена «Голосование в совете» и запись', r);
      check(r.abst, '3. «Воздержаться» — на виду, не в закрытом «Подробнее»', r.abst);
      check(r.cause, '3. партнёру — напряжение с причиной pol540', r);
      check(!r.bad?.length && !r.mark?.length && !errors.length, '3. без NaN, разметки и ошибок', [r.bad, r.mark, errors]);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(30); __rent();
        // (проверка 540) «к пиву» / «к вину» — не алкоголь: проверяем тем же dishBad540, что фильтр.
        const R = diet540.rules, bad = d => dishBad540([d.id, d.name, d.what], d.key, ['pork', 'alcohol']);
        const AX = heroAxes383;
        // Немецкий герой без веры: свинина бывает.
        s.origins = ['немецкое']; heroAxes383 = () => ({ ...AX(), faith: -.5 });
        let porkSeen = 0;
        for (let i = 0; i < 40; i++) { s.clock.ticks++; if (dishesFor277m(null).some(bad)) porkSeen++; }
        out.free = porkSeen;
        // Верующий мусульманин (турецкая семья): ни свинины, ни вина.
        s.origins = ['турецкое']; heroAxes383 = () => ({ ...AX(), faith: .8 });
        out.bans = banned540(s);
        let hit = 0, n = 0;
        for (let i = 0; i < 60; i++) { s.clock.ticks++; const L = dishesFor277m(null); n += L.length; if (L.some(bad)) hit++; }
        out.hit = hit; out.n = n;
        // Гость — верующий мусульманин, герой немец без веры.
        s.origins = ['немецкое']; heroAxes383 = () => ({ ...AX(), faith: -.5 });
        const G = __person('Друг', 60, 30, 'm'); G.origins = ['марокканское'];
        const PA = personAxes383; personAxes383 = p => p === G ? { ...PA(p), faith: .9 } : PA(p);
        let gh = 0; for (let i = 0; i < 40; i++) { s.clock.ticks++; if (dishesFor277m(G).some(bad)) gh++; }
        out.guest = gh;
        personAxes383 = PA;
        // Блюдо праздника 527 у верующего.
        s.origins = ['турецкое']; heroAxes383 = () => ({ ...AX(), faith: .8 });
        out.dish = typeof dish527 === 'function' ? dish527('немецкое', 2030) : '';
        out.dishBad = R.pork.test(out.dish);
        out.beer = [dishBad540(['x', 'Обатцда с хлебом', 'мягкий сыр, взбитый с паприкой, к пиву'], 'de', ['alcohol']), dishBad540(['x', 'Кок-о-вен', 'курица, тушённая в красном вине'], 'fr', ['alcohol']), dishBad540(['x', 'Казы', 'конская колбаса'], 'kz', ['sausage']), dishBad540(['x', 'Карривурст', 'жареная колбаса'], 'de', ['sausage'])];
        // Хранимое блюдо находится всегда.
        const D = data277m(); let pid = null; for (const [k, c] of Object.entries(D.cuisines)) for (const row of c[2]) if (!pid && R.pork.test(row[1])) pid = row[0];
        out.byId = !!dishById277m(pid);
        heroAxes383 = AX;
        out.restored = Object.values(data277m().cuisines).reduce((a, c) => a + c[2].length, 0);
        return out;
      });
      check(r.free > 0, '4. без веры — свинина в списке бывает', r.free);
      check(Array.isArray(r.bans) && r.bans.includes('pork') && r.bans.includes('alcohol') && r.hit === 0 && r.n > 0, '4. верующему мусульманину — ни свинины, ни вина', r);
      check(r.guest === 0, '4. гостю-мусульманину тоже не предлагают', r.guest);
      check(r.dish && !r.dishBad, '4. блюдо праздника 527 — без свинины', r.dish);
      check(JSON.stringify(r.beer) === '[false,true,false,true]', '4. «к пиву» — не алкоголь, «в красном вине» — алкоголь; казы (halal) — можно, карривурст — нет', r.beer);
      check(r.byId && r.restored > 1000, '4. кухни возвращаются, хранимые блюда находятся', r);
      check(!errors.length, '4. без ошибок', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'cn' });
      const r = await ev(pg, () => {
        __grow(35); s.citizenships = ['cn'];
        const out = { why: typeof why540 === 'function' ? why540() : '' };
        polMenu540(); out.labels = __labels(); __close();
        const F = { pol540: { v: 540 } }, O = JSON.parse(JSON.stringify(s));
        try { transformLife274(F, O); } catch (e) {}
        out.cleared = !('pol540' in F);
        return out;
      });
      check(/самим не выбирают/.test(r.why || '') && !(r.labels || []).some(l => /^Выдвинуться/i.test(l)), '5. Китай — выдвинуться нельзя, кнопок нет', r);
      check(r.cleared, '5. продолжение 274 снимает s.pol540', r);
      check(!errors.length, '5. без ошибок', errors);
      await ctx.close();
    }
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      const r = await ev(pg, () => {
        const out = {};
        __grow(35); __rent(); s.citizenships = ['de'];
        cfg540.inv.p = 0; cfg540.scene.p = 0;
        const C = residenceCity(), ym = nowYM333();
        s.pol540 = { v: 540, t0: s.clock.ticks, hist: [], ask: {}, run: { el: ym + 4, cc: 'de', city: C, lv: 0, h: 5, cost: 100, p: .5, ok: true, t0: s.clock.ticks, again: true }, seat: { t0: s.clock.ticks, el0: ym, until: ym + 4, cc: 'de', city: C, rep: 50, n: 1, sc: s.clock.ticks, y0: s.clock.ticks } };
        const HA = heroAway416; heroAway416 = t => ({ why: 'jail', until: t + 24, text: 'под стражей' });
        out.h = hours540();
        __month();
        heroAway416 = HA;
        out.run = !!s.pol540.run; out.seat = !!s.pol540.seat;
        out.recs = s.log.filter(e => /^(Снялись с выборов|Совет без вас) · /.test(e.title)).map(e => e.title + ': ' + e.text);
        out.mark = __mark();
        return out;
      });
      check(r.h === 0 && !r.run && !r.seat && r.recs?.length === 2, '7. под стражей — кандидатуру сняли, из совета вывели (две записи), часов нет', r);
      check(!r.mark?.length && !errors.length, '7. без разметки и ошибок', [r.mark, errors]);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
