// Проверки сборки 334 «Удары судьбы и арки» (fate334-data.js, fate334.js, fate334-win.js).
//   node tools/verify334_fate.js            — с индексом цен 294
//   INF=off node tools/verify334_fate.js    — без индекса
//   BASE=1 — index.html без fate334*.js: проверки нового поведения падают (так было до 334).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director), text_audit, без Math.random и lookbehind, документы.
//  1. Под webdriver без window.__fate334On система выключена (тесты прежних сборок живут как раньше).
//  2. Учёт крупных ударов по хранимому (331, сокращение, уход партнёра, смерть ребёнка, 281, 315), потолок «два за
//     десять лет»: бедствия 331 и удары по делу 312 при полном потолке — 0, свой удар — нет.
//  3. Шанс: база жизни 3–6%, состояние ×0,5…×2, «пониже» — ×0,6, «давно ничего» — выше, чужие удары — добор меньше.
//  4. Свои удары: банкротство (сокращение прежним путём, поиск 305 сам), мошенники (окно, шанс на кнопке = исход),
//     иск (договориться — списание = кнопка), несчастный случай (перелом), болезнь родителя. Подготовка — тяжесть меньше,
//     арка короче, «Помогло: …».
//  5. Арка: открывается прежним ударом, шаги — окнами через очередь; «Попросить помощи» — шанс на кнопке = исход, деньги из
//     кошелька близкого; итог «Тот год, когда …»: кто помог — тепло и отметка, кто не появился — напряжение и память,
//     партнёр — ближе; факт для финала 309.
//  6. Прогноз = факт (рассрочка иска в «Долгах», арка идёт), thought277.auto.base=0.
//  7. Старое сохранение — снимок без арок задним числом; продолжение 274 снимает s.fate334.
//  DOCS=1 — собрать тексты для владелицы (docs/plans/fate/texts-334.md) из fate334-data.js.
//  8. Отрисовка и окна не пишут, месяц и окна не тратят Math.random, NaN нет; удача — наследство: на кнопке = на счёт.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const fate334Cfg_floor = .6; // fate334Cfg.quiet.floor
const INDEX = BASE ? INDEX0.replace(/<script src="fate334(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// DOCS=1 — собрать docs/plans/fate/texts-334.md из fate334-data.js и выйти.
if (process.env.DOCS === '1') {
const src=fs.readFileSync(path.join(ROOT,'fate334-data.js'),'utf8');
const T=eval(src.replace(/^'use strict';/,'')+';({fate334Cfg,fate334T})').fate334T;
const L=[];const p=x=>L.push(x);
p('# Тексты сборки 334 «Удары судьбы и арки»');p('');
p('Источник — fate334-data.js (таблица fate334T). Правки — там же; этот файл собран из неё. Разметка: [м|ж] — род героя, <м|ж> — род человека {N}; {N} — личное имя (только именительный), {P}/{p} — «Мама»/«мама» (или «Папа»/«папа»), {W} — что случилось, {K} — сумма, {M} — месяцев, {Q} — шанс в процентах, {X} — список.');
const walk=(o,pre,d)=>{for(const [k,v] of Object.entries(o)){const key=pre?pre+'.'+k:k;if(typeof v==='string')p('- `'+key+'` — '+v);else if(Array.isArray(v)){p('- `'+key+'`:');v.forEach(x=>p('  - '+x));}else{if(d<1){p('');p('## '+key);p('');}walk(v,key,d+1);}}};
walk(T,'',0);
fs.writeFileSync(path.join(ROOT,'docs/plans/fate/texts-334.md'),L.join('\n')+'\n');
console.log('docs/plans/fate/texts-334.md');process.exit(0);
}
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'de', seed = 334, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__fate334On = 1; }, on);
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
    window.__adult = (age = 32) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__click = re => { const b = [...document.querySelectorAll('#modal .options button')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__partner = (o = {}) => { const P = __person('Партнер', 80, s.age, o.g || 'm'); P.partnerSince = s.year - 2; P.cohabit = true; P.inner.trust = o.trust ?? 70; P.inner.strain = o.strain ?? 10; return P; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без fate334*.js' : 'код: fate334*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const m = order.indexOf('migr332.js'), d = order.indexOf('fate334-data.js'), j = order.indexOf('fate334.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const nw = order.indexOf('news333.js');
      check(BASE || d > m && (nw < 0 || d > nw) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k) && ORD.tail(order, m, d), '0. fate334-data.js и fate334.js — после migr332*.js и news333*.js, перед fixes27590*.js, fixes27591.js и forks306.js', order.slice(m - 1, k + 1));
      const w = order.indexOf('fate334-win.js'), g = order.indexOf('gate277b.js');
      check(BASE || w > 0 && w < g, '0. fate334-win.js — до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['fate334.js', 'fate334-data.js', 'fate334-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, по алфавиту, одна строка');
      check(BASE || /life-offline-317\.(8[7-9]|9\d|1\d\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.87 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /pendingClass277\.arc334='answer'/.test(dd) && /pendingClass277\.fate334='answer'/.test(dd) && /freqTable277\.fate334=\{tempo:false,heavy:\(\)=>true\}/.test(dd) && /director277-data\.js\?v=317\.(8[7-9]|9\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: окна 334 — ответ, источник частоты fate334; ?v= поднят');
      check(BASE || !/heavyNow277=new Set\(\[[^\]]*(arc334|fate334)|heavyNow277\.add\('(arc334|fate334)/.test(dd), '0. окна арки — не heavyNow277 (без лишнего затишья)');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'fate334-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'fate334-data\.js'/.test(ta), '0. fate334-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /fate334:\s*334/.test(D('tools/order_check.js')), '0. order_check: LATE.fate334');
      const src = BASE ? '' : D('fate334.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fate334-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.fate334/.test(src), '0. продолжение 274 снимает s.fate334');
      check(BASE || /fate334/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-334.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/fate/texts-334.md')), '0. CLAUDE.md, CHANGES-334.txt, texts-334.md');
    }

    // ---------- 1. Под webdriver без флага — выключено ----------
    {
      const { pg, ctx } = await page(browser, { on: false, seed: 3341 });
      const r = await ev(pg, () => {
        __adult(40); fate334Cfg.base = [1, 1];
        for (let i = 0; i < 30; i++) __month();
        const t = s.clock.ticks;
        return { st: s.fate334 === undefined, on: on334(), dis: JSON.stringify(disPlan331(t)) === JSON.stringify(B334.disPlan331(t)), full: full334() };
      });
      check(r && r.st && !r.on && r.dis && !r.full, '1. без window.__fate334On под webdriver: s.fate334 не заводится, шансы 331 прежние', r);
      await ctx.close();
    }

    // ---------- 2. Учёт и потолок ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3342 });
      const r = await ev(pg, () => {
        __adult(40); __month(); __month();
        const z = s.fate334, t = s.clock.ticks, out = {};
        out.snap = z && z.t0 != null;
        const before = majors334().length;
        // Прежние удары: тяжёлое бедствие 331 и сокращение — в окне десяти лет.
        s.country331 ??= { v: 331, t0: t - 100, last: -999, n: 0, dis: null, hist: [], div: null };
        s.country331.hist.push({ t: t - 20, kind: 'fire', sev: 2, mode: 'own', pick: 'now' });
        s.country331.hist.push({ t: t - 10, kind: 'fire', sev: 1, mode: 'own', pick: 'now' });
        path16().experience.employment.push({ type: 'redundancy', title: 'X', end: t - 30, employerId: 'c-x' });
        path16().experience.employment.push({ type: 'job', title: 'Y', end: t - 40, employerId: 'c-y' });
        const list = majors334();
        out.src = list.map(x => x.src).sort();
        out.n = count334(t, list); out.full = full334();
        // Полный потолок: тяжёлое бедствие 331 (тяжесть 2, своё или съёмное) — без плана, тяжёлые удары 312 — не в выборе; лёгкое идёт.
        const keepP = C331.dis.sev.p; C331.dis.sev.p = [0, 0];
        out.dis0 = disPlan331(t); out.disBase = !!B334.disPlan331(t) && B334.disPlan331(t).sev === 2;
        C331.dis.sev.p = [1, 0]; out.disLight = !!disPlan331(t) && disPlan331(t).sev === 0; C331.dis.sev.p = [0, 0];
        const keepK = B334.shockKinds312; B334.shockKinds312 = () => [...fate334Cfg.bizHeavy, 'light334'];
        out.shock0 = shockKinds312({}); out.shockBase = B334.shockKinds312({}).length;
        // Свой удар при полном потолке — нет.
        fate334Cfg.base = [1, 1]; z.last = -999; z.t0 = t - 100; ownMonthP334 = () => 1;
        const own0 = z.own.length; ownMonth334(z, t); out.ownFull = z.own.length - own0;
        // Освободили место: прежний шанс 331 возвращается, свой удар — есть.
        s.country331.hist = s.country331.hist.filter(h => h.sev !== 2);
        out.dis1 = !!disPlan331(t) && disPlan331(t).sev === 2 && shockKinds312({}).length === out.shockBase;
        C331.dis.sev.p = keepP; B334.shockKinds312 = keepK;
        ownMonth334(z, t); out.ownFree = z.own.length - own0;
        // Уход партнёра и смерть ребёнка, диагноз 281, перелом 315 — тоже крупные.
        const ex = __person('Бывший партнер', 40); ex.pair27579 = { t: t - 5, how: 'partner', wed: 0, home: '' };
        const ex2 = __person('Бывший партнер', 40); ex2.pair27579 = { t: t - 6, how: 'player', wed: 0, home: '' };
        const kid = __person('Сын', 50, 10); kid.alive = false; kid.died54 = { tick: t - 2, year: s.year, age: 10 };
        s.ill281 = { v: 1, plan: { id: 'lung', n: 1, dxT: t - 1, st: 'treat' }, hist: [], chronic: [], n: 1 };
        s.injury315 = { v: 1, hist: [{ t: t - 3, sev: 3, name: 'Перелом' }, { t: t - 4, sev: 2, name: 'Растяжение связок' }] };
        out.all = majors334().map(x => x.src).sort();
        out.before = before;
        return out;
      });
      check(r && r.snap && r.src && r.src.includes('dis') && r.src.includes('job') && r.src.filter(x => x === 'dis').length === 1 && r.src.filter(x => x === 'job').length === 1, '2. учёт: тяжёлое бедствие 331 и сокращение — крупные; лёгкое бедствие и обычный уход с работы — нет', r);
      check(r && r.n === 2 && r.full, '2. два крупных за десять лет — потолок полон', r);
      check(r && r.dis0 === null && r.disBase && r.disLight && JSON.stringify(r.shock0) === '["light334"]' && r.shockBase > 1, '2. при полном потолке тяжёлое бедствие 331 и тяжёлый удар по делу 312 не случаются, лёгкие — идут (бросок тот же)', r);
      check(r && r.ownFull === 0 && r.ownFree === 1 && r.dis1, '2. свой удар при полном потолке — нет, после — есть; тяжёлое 331 и 312 — снова как было', r);
      check(r && r.all && ['left', 'death', 'ill', 'inj'].every(k => r.all.includes(k)) && r.all.filter(x => x === 'left').length === 1 && r.all.filter(x => x === 'inj').length === 1, '2. ушёл партнёр (не вы), смерть ребёнка, диагноз 281, перелом 315 — крупные; ваш уход и растяжение — нет', r);
      await ctx.close();
    }

    // ---------- 3. Шанс ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3343 });
      const r = await ev(pg, () => {
        __adult(35); __month(); __month();
        const t = s.clock.ticks, out = {};
        out.base = base334();
        out.y0 = ownYear334(t, []);
        out.st0 = state334();
        s.habits78 ??= {}; s.habits78.drink = { strength: 6 }; s.habits78.smoke = { strength: 6 }; s.clock.fatigue = 90; s.cash = 0;
        s.habits2811 ??= {}; s.habits2811.burn = { on: true };
        out.stHi = state334();
        s.habits78.drink.strength = 0; s.habits78.smoke.strength = 0; s.clock.fatigue = 10; s.cash = c().cost; s.habits2811.burn.on = false;
        const g = s.director277.g; g.fate = 'low'; out.yLow = ownYear334(t, []); g.fate = 'normal';
        out.yQuiet = ownYear334(t + 22 * 12, []);
        const keepB = fate334Cfg.base; fate334Cfg.base = [.001, .001]; out.yFloor = ownYear334(t + 25 * 12, []); out.yFloor0 = ownYear334(t, []); fate334Cfg.base = keepB;
        const ex = [1, 2, 3].map(i => ({ t: t - i * 10, key: 'x' + i, g: 'work', src: 'job', own: false }));
        out.yFill = ownYear334(t, ex);
        return out;
      });
      check(r && r.base >= .02 && r.base <= .04, '3. база жизни — 2–4% в год', r);
      check(r && r.st0 >= .5 && r.st0 <= 2 && r.stHi > r.st0 && r.stHi <= 2, '3. состояние ×0,5…×2: привычки, выгорание, усталость, бедность — выше, но не дальше ×2', r);
      check(r && Math.abs(r.yLow / r.y0 - .6) < 1e-6, '3. «Удары судьбы · пониже» — ×0,6', r);
      check(r && r.yQuiet > r.y0 * 1.5, '3. давно ничего не случалось — шанс выше', r);
      check(r && r.yFloor0 < .01 && Math.abs(r.yFloor - Math.min(.5, fate334Cfg_floor)) < 1e-9, '3. двадцать с лишним лет без удара — не ниже 60% в год даже у самой спокойной жизни', r);
      check(r && r.yFill < r.y0 * .5, '3. прежние удары уже набрали шанс — свой меньше (добор)', r);
      await ctx.close();
    }

    // ---------- 4. Свои удары и подготовка ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3344 });
      const r = await ev(pg, () => {
        __adult(40); __month(); __month();
        const z = s.fate334, out = {}, t = () => s.clock.ticks, mc = c().cost / 12;
        // Без подготовки: мошенники.
        s.cash = mc * 2.5; s.people.forEach(p => { if (['Мать', 'Отец', 'Брат', 'Сестра'].includes(p.role)) p.city18 = 'Нигде'; });
        const p0 = prep334('money'); out.m0 = p0.m;
        let c0 = s.cash; ownBlow334(z, t(), 'fraud');
        out.fraudRec = !!__log(/^Мошенники$/); out.lost = Math.round(c0 - s.cash); out.win = z.win && z.win.k;
        out.arcLen0 = z.arc.until - z.arc.t0;
        const W = z.win;
        const cap = __cap(() => { s.pending = [{ type: 'fate334', n: W.n, since: t() }]; resolvePending(); }, /Мошенники/);
        out.fraudOpts = cap && cap.o.map(o => o.label);
        const want = h334('fr|' + W.n) < W.pw;
        out.fraudLabel = cap && cap.o[0].label.includes(Math.round(W.pw * 100) + '%') && cap.o[0].label.includes(money(W.back));
        s.pending = [{ type: 'fate334', n: W.n, since: t() }]; resolvePending(); c0 = s.cash; __click(/^Заявить в банк/);
        out.fraudOutcome = (Math.round(s.cash - c0) === (want ? W.back : 0)) && !z.win;
        // С подготовкой: запас на год, двое близких в городе.
        z.arc = null; z.win = null;
        s.cash = mc * 13; const f1 = __person('Друг', 75), f2 = __person('Друг', 72);
        const p1 = prep334('money'); out.m1 = p1.m; out.why = p1.why;
        ownBlow334(z, t(), 'lawsuit');
        out.arcLen1 = z.arc.until - z.arc.t0;
        out.helpedText = /Легче, чем могло быть/.test(__log(/^Иск$/)?.text || '');
        const L = z.win;
        const capL = __cap(() => { s.pending = [{ type: 'fate334', n: L.n, since: t() }]; resolvePending(); }, /Иск/);
        out.lawOpts = capL && capL.o.map(o => o.label);
        s.pending = [{ type: 'fate334', n: L.n, since: t() }]; resolvePending(); c0 = s.cash; __click(/^Договориться миром/);
        out.deal = Math.round(c0 - s.cash) === L.deal && !!__log(/^Иск · договорились$/);
        // Банкротство работодателя: сокращение прежним путём, поиск 305 включается сам.
        z.arc = null; z.win = null;
        s.job = generateJob(); s.job.salary = Math.round(c().wage * 1.4); company18();
        if (path16().search) toggleSearch16();
        ownBlow334(z, t(), 'work');
        const e = path16().experience.employment.at(-1);
        out.bank = !s.job && e && e.type === 'redundancy' && e.bankrupt334 === 1 && !!__log(/^Работодатель обанкротился$/);
        __month(); out.search = !!path16().search;
        out.notTwice = majors334().filter(x => x.src === 'job').length === 0;
        // Несчастный случай и болезнь родителя.
        z.arc = null; s.illness = null;
        ownBlow334(z, t(), 'accident'); { const top = s.log[0]; out.acc = s.illness && s.illness.name === 'Перелом' && (top.title === 'Несчастный случай' || top.title === 'Скорая помощь' && fate334T.blow.accident.text.some(x => top.text.startsWith(x))) && s.log.filter(e => e.title === 'Скорая помощь' || e.title === 'Несчастный случай').length === 1; }
        z.arc = null;
        const mom = s.people.find(p => p.role === 'Мать' && p.alive) || __person('Мать', 60, 68, 'f');
        mom.age = Math.max(mom.age, 60); mom.parentHealth143 = null;
        ownBlow334(z, t(), 'family'); out.par = s.people.some(p => p.parentHealth143 && p.parentHealth143.status === 'active' && p.parentHealth143.fate334 === t());
        out.arcFam = z.arc && z.arc.g === 'family';
        out.bad = __bad();
        return out;
      });
      check(r && r.fraudRec && r.lost > 0 && r.win === 'fraud', '4. мошенники: деньги уходят сразу, запись и окно', r);
      check(r && r.fraudLabel && r.fraudOutcome, '4. «Заявить в банк»: на кнопке — сколько вернут и шанс; исход = шанс (h2752)', r);
      check(r && r.m1 < r.m0 && r.arcLen1 < r.arcLen0 && r.why && r.why.length >= 2 && r.helpedText, '4. подготовка (запас, близкие рядом) — тяжесть меньше, арка короче, «Легче, чем могло быть: …»', r);
      check(r && r.deal, '4. иск: «Договориться миром · N» — списано ровно N', r);
      check(r && r.bank && r.search && r.notTwice, '4. банкротство: сокращение прежним путём, поиск 305 сам, в учёте — один раз (свой)', r);
      check(r && r.acc && r.par && r.arcFam, '4. несчастный случай — перелом; болезнь родителя — parentHealth143 и арка «семья»', r);
      check(r && r.bad && !r.bad.length, '4. NaN нет', r);
      await ctx.close();
    }

    // ---------- 5. Арка ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3345 });
      const r = await ev(pg, () => {
        __adult(38); __month(); __month();
        const z = s.fate334, out = {};
        fate334Cfg.base = [0, 0]; fate334Cfg.luck.p = 0;
        const P = __partner({ g: 'm' });
        const fr = __person('Друг', 78, 38, 'f'); fr.privateCash = c().cost * 2;
        const ab = __person('Друг', 62, 38, 'm'); ab.inner.trust = 60;
        for (const p of s.people) if (!['Партнер', 'Друг'].includes(p.role)) p.city18 = 'Нигде';
        const aff0 = P.inner.affection, st0 = ab.inner.strain;
        // Прежний удар: сокращение в этом месяце.
        const t = s.clock.ticks;
        path16().experience.employment.push({ type: 'redundancy', title: s.job.title, end: t, employerId: 'c-z' }); s.job = null;
        __month(true);
        out.arc = z.arc && { g: z.arc.g, src: z.arc.src, steps: z.arc.at.length, len: z.arc.until - z.arc.t0 };
        out.steps = 0; out.asks = []; out.texts = [];
        for (let i = 0; i < 30 && z.arc; i++) {
          const q = s.pending.find(q => q.type === 'arc334');
          if (q) {
            s.pending = [q, ...s.pending.filter(x => x !== q)];
            const A = z.arc;
            const cap = __cap(() => resolvePending());
            out.steps++; out.texts.push(cap && cap.x);
            s.pending = [q]; resolvePending();
            const b = [...document.querySelectorAll('#modal .options button')].find(x => /^Попросить помощи · /.test(x.textContent) && !x.disabled);
            if (b) {
              const name = b.textContent.split(' · ')[1], p = s.people.find(x => x.alive && name334(x) === name), pr = askOdds334(p, A);
              const pct = +b.textContent.match(/(\d+)%/)[1];
              const want = h334('ask|' + A.n + '|' + p.id) < pr, amt = askMoney334(p, A), c0 = s.cash, pc0 = p.privateCash;
              b.click();
              out.asks.push({ pct, pr: Math.round(pr * 100), want, got: !!A.help[p.id], money: amt > 0 ? Math.round(s.cash - c0) === amt && p.privateCash < pc0 : true });
            } else { __click(/^Справиться самим/); }
            if ($('#modal').open) closeModal();
          }
          __month(true);
          s.pending = s.pending.filter(q => q.type === 'arc334');
        }
        const end = __log(/^Тот год, когда /);
        out.end = end && end.title; out.endText = end && end.text;
        out.done = z.done.length;
        out.absentStrain = ab.inner.strain - st0; out.absentMem = (ab.memories || []).some(m => /Не появил/.test(m));
        out.pair = P.inner.affection > aff0;
        out.helperMark = s.people.some(p => p.stood334 > 0);
        out.fact = (facts309(life309(JSON.parse(JSON.stringify(s)), null)) || []).find(f => f.k === 'arc334')?.text || null;
        return out;
      });
      check(r && r.arc && r.arc.src === 'job' && r.arc.g === 'work' && r.arc.steps >= 2 && r.arc.steps <= 4 && r.arc.len >= 6 && r.arc.len <= 24, '5. прежний удар (сокращение) открывает арку: 2–4 шага, 6–24 месяца', r && r.arc);
      check(r && r.steps === (r.arc && r.arc.steps), '5. шаги приходят окнами через очередь', r);
      check(r && r.asks && r.asks.length && r.asks.every(a => a.pct === a.pr && a.want === a.got && a.money), '5. «Попросить помощи · Имя · N%» — шанс на кнопке = исход, деньги — из кошелька близкого', r && r.asks);
      check(r && r.end && r.done === 1, '5. итог арки — запись «Тот год, когда …»', r && [r.end, r.endText]);
      check(r && r.absentStrain > 0 && r.absentMem, '5. близкий в городе, который не появился, — напряжение и строка памяти', r);
      check(r && r.pair && r.helperMark, '5. партнёр, с которым это пережили, — ближе; кто помог — отметка', r);
      check(r && r.fact && /^Тот год, когда/.test(r.fact), '5. факт для финала 309', r && r.fact);
      await ctx.close();
    }

    // ---------- 6. Прогноз = факт ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3346 });
      const r = await ev(pg, () => {
        __adult(36); __month(); __month();
        if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        const z = s.fate334;
        s.cash = c().cost * 3;
        fate334Cfg.base = [0, 0]; fate334Cfg.luck.p = 0;
        // Иск — проигран: рассрочка в «Долгах»; арка идёт.
        ownBlow334(z, s.clock.ticks, 'lawsuit');
        apply334(z.win, 'late', true);
        __month();
        const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); }
        return { F, fact, debt: (s.debts || []).some(d => d.billKind32 === 'fate334'), arc: !!z.arc || z.done.length > 0 };
      });
      const close = r && r.F && r.F.every((v, k) => Math.abs(v - r.fact[k]) <= Math.max(2, Math.abs(v) * 1e-6));
      check(r && r.debt && r.arc && close, '6. прогноз = факт: рассрочка иска и арка (thought277.auto.base=0)', r);
      await ctx.close();
    }

    // ---------- 6б. Прогноз, пока окно ждёт: иск без ответа — рассрочка, наследство без ответа — принято ----------
    for (const kind of ['lawsuit', 'inherit']) {
      const { pg, ctx } = await page(browser, { seed: kind === 'lawsuit' ? 33461 : 33462 });
      const r = await ev(pg, (kind) => {
        __adult(36); __month(); __month();
        if (typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
        const z = s.fate334;
        s.cash = c().cost * 3;
        fate334Cfg.base = [0, 0]; fate334Cfg.luck.p = 0;
        if (kind === 'lawsuit') ownBlow334(z, s.clock.ticks, 'lawsuit');
        else { z.win = { n: ++z.n, k: 'inherit', t: s.clock.ticks, until: s.clock.ticks + 3, K: Math.round(c().cost), cc: s.country }; }
        s.pending = [];
        const F = forecast27514(6).map(f => Math.round(f.cash)), fact = [];
        for (let k = 0; k < 6; k++) { __month(); fact.push(Math.round(s.cash)); }
        return { F, fact, kind, debt: (s.debts || []).some(d => d.billKind32 === 'fate334'), win: !!z.win };
      }, kind);
      const close = r && r.F && r.F.every((v, k) => Math.abs(v - r.fact[k]) <= Math.max(2, Math.abs(v) * 1e-6));
      check(r && !r.win && (kind !== 'lawsuit' || r.debt) && close, '6б. прогноз = факт, пока окно ждёт (' + kind + ': решение срока — в прогнозе)', r);
      await ctx.close();
    }

    // ---------- 7. Старое сохранение и продолжение ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3347 });
      const r = await ev(pg, () => {
        __adult(50); __month();
        delete s.fate334;
        const t = s.clock.ticks;
        path16().experience.employment.push({ type: 'redundancy', title: 'Старая', end: t - 24, employerId: 'c-old' });
        path16().experience.employment.push({ type: 'redundancy', title: 'Свежая', end: t, employerId: 'c-new' });
        __month();
        const z = s.fate334;
        return { t0: z && z.t0 != null, old: z && z.old, arc: z && z.arc, n: count334(), seen: z && Object.keys(z.seen).length };
      });
      check(r && r.t0 && r.old && !r.arc && r.n === 2 && r.seen >= 2, '7. старое сохранение: первый месяц — снимок, прошлые удары в счёте, арок задним числом нет', r);
      await ctx.close();
    }

    // ---------- 8. Отрисовка, окна, случайные числа, удача ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3348 });
      const r = await ev(pg, () => {
        __adult(40); __month(); __month();
        const z = s.fate334, out = {};
        const fr = __person('Друг', 80); fr.privateCash = c().cost;
        ownBlow334(z, s.clock.ticks, 'fraud');
        const A = z.arc, W = z.win;
        out.render = []; out.randRender = 0;
        for (const q of [{ type: 'arc334', n: A.n, i: 0, since: s.clock.ticks }, { type: 'fate334', n: W.n, since: s.clock.ticks }]) {
          s.pending = [q]; render(); const a = SNAP(); const stop = __rand();
          resolvePending(); closeModal(); render(); ownYear334(); majors334(); state334(); count334();
          out.randRender += stop(); out.render.push(...__diff(a, SNAP()));
        }
        let stop;
        // Месяц 334 случайные числа игры не тратит (удар и удача — по h2752, новые люди — под calm334).
        z.arc = null; z.win = null; s.pending = []; z.last = -999; fate334Cfg.base = [1, 1]; fate334Cfg.luck.p = 1;
        let n = 0;
        for (let i = 0; i < 6; i++) { z.mt = null; z.arc = null; z.win = null; z.last = -999; z.luck = []; stop = __rand(); month334(); n += stop(); s.clock.ticks++; }
        out.randMonth = n;
        // Удача: наследство — на кнопке = на счёт.
        fate334Cfg.base = [0, 0]; z.win = null; z.luck = []; z.last = -999; fate334Cfg.luck.kinds = { inherit: 1, meet: 0, ticket: 0 };
        z.mt = null; month334();
        const L = z.win;
        out.inherit = L && L.k === 'inherit';
        if (L) {
          const cap = __cap(() => { s.pending = [{ type: 'fate334', n: L.n, since: s.clock.ticks }]; resolvePending(); });
          out.label = cap && cap.o[0].label;
          s.pending = [{ type: 'fate334', n: L.n, since: s.clock.ticks }]; resolvePending(); const c0 = s.cash; __click(/^Принять наследство/);
          out.took = Math.round(s.cash - c0) === L.K && out.label.includes(money(L.K));
        }
        out.bad = __bad();
        return out;
      });
      check(r && r.render && !r.render.length, '8. отрисовка и окна 334 сохранение не меняют', r && r.render);
      check(r && r.randRender === 0 && r.randMonth === 0, '8. окна и месяц 334 не тратят случайные числа игры', r);
      check(r && r.inherit && r.took, '8. наследство от дальней родни: сумма на кнопке = пришло на счёт', r);
      check(r && r.bad && !r.bad.length, '8. NaN нет', r);
      await ctx.close();
    }

    // ---------- 9. После проверки ----------
    {
      const { pg, ctx } = await page(browser, { seed: 3349 });
      const r = await ev(pg, () => {
        __adult(40); __month(); __month();
        const z = s.fate334, t = s.clock.ticks, out = {};
        fate334Cfg.base = [0, 0]; fate334Cfg.luck.p = 0; fate334Cfg.came.p = 1;
        // Тяжёлое бедствие с ответом позже — один удар (ключ — месяц бедствия).
        s.country331 ??= { v: 331, t0: t - 100, last: -999, n: 0, dis: null, hist: [], div: null };
        s.country331.hist.push({ t: t - 3, t0: t - 5, kind: 'fire', sev: 2, mode: 'rent', pick: 'parts' });
        s.country331.hist.push({ t: t - 8, kind: 'fire', sev: 2, mode: 'other', pick: 'other' });
        out.dis = majors334().filter(x => x.src === 'dis').map(x => x.t);
        // Ушли с работы из-за травмы через год после неё — тот же удар.
        s.injury315 = { v: 1, hist: [{ t: t - 20, sev: 3, name: 'Перелом' }] };
        path16().experience.employment.push({ type: 'redundancy', reason: 'injury315', title: 'И', end: t - 8, employerId: 'c-i' });
        path16().experience.employment.push({ type: 'redundancy', reason: 'illness284', title: 'Б', end: t - 60, employerId: 'c-b' });
        out.job = majors334().filter(x => x.src === 'job').map(x => x.t);
        // Родитель с деменцией (стабилизация, ремиссия) — не для «болезни родителя».
        const mom = s.people.find(p => p.role === 'Мать' && p.alive) || __person('Мать', 60, 70, 'f');
        mom.age = 70; mom.parentHealth143 = { kind: 'illness', name: 'Деменция', status: 'stable' };
        out.par = parents334().includes(mom);
        // 18 лет — по месяцам: возраст +1 мес. сдвигает границу на месяц, а не на год.
        const a0 = adultT334(); s.clock.month = (s.clock.month + 1) % 12; const a1 = adultT334(); s.clock.month = (s.clock.month + 11) % 12;
        out.adult = a1 - a0;
        // Арка: кто живёт с вами, дети до 18, отказавшие и партнёр арки не «пришли сами» и не «так и не появились».
        const P = __partner({ g: 'm' }); P.bond = 90;
        const kid = __person('Сын', 90, 16, 'm'); kid.bio27 = { parents: ['player', P.id] };
        const fr = __person('Друг', 90); const no = __person('Друг', 90);
        const A = openArc334(z, { key: 'x', g: 'work', src: 'job', who: null }, t);
        A.no[no.id] = t; came334(A, t);
        out.came = Object.keys(A.came); out.absent = absent334(A, t).map(p => p.id);
        out.ids = { P: P.id, kid: kid.id, fr: fr.id, no: no.id };
        // Арка «семья»: родитель умер — закрывается своим текстом.
        z.arc = null; mom.parentHealth143 = null;
        const B = openArc334(z, { key: 'y', g: 'family', src: 'family', who: mom.id }, t);
        mom.alive = false; arcMonth334(z, t + 1);
        out.died = !z.arc && /не стало/.test((__log(/^Тот год, когда /) || {}).text || '');
        // Арка «расставание»: начали заново — закрывается.
        const ex = __person('Бывший партнер', 70, s.age, 'f');
        openArc334(z, { key: 'w', g: 'left', src: 'left', who: ex.id }, t);
        ex.role = 'Партнер'; arcMonth334(z, t + 1);
        out.back = !z.arc && /начать заново/.test(s.log[0].text);
        out.bad = __bad();
        return out;
      });
      check(r && r.dis && r.dis.length === 1, '9. тяжёлое бедствие с ответом позже — один удар; у родителей, у близкого — не крупный', r && r.dis);
      check(r && r.job && r.job.length === 1, '9. ушли с работы из-за травмы в пределах двух лет — тот же удар, давний уход по болезни — свой', r && r.job);
      check(r && r.par === false, '9. родитель с деменцией (стабилизация, ремиссия) — не для «болезни родителя»', r);
      check(r && r.adult === -1, '9. 18 лет — по месяцам, без годовой ступеньки', r && r.adult);
      check(r && r.ids && r.came.includes(r.ids.fr) && ![r.ids.P, r.ids.kid, r.ids.no].some(id => r.came.includes(id) || r.absent.includes(id)), '9. приходят сами и «не появились» — не партнёр, не дети до 18, не отказавшие', r);
      check(r && r.died && r.back, '9. арка «семья» закрывается со смертью родителя, «расставание» — когда начали заново', r);
      check(r && r.bad && !r.bad.length, '9. NaN нет', r && r.bad);
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
