// Проверки сборки 380 «Сверка №23» — стыки 374–379.
//   node tools/verify380_sverka.js            — с индексом цен 294
//   INF=off node tools/verify380_sverka.js    — без индекса
//   BASE=1 — turn379.js из origin/main fdbbd7c1 (до 380) и без fixes380.js: разделы 1, 7 и 8 падают.
// Игра раздаётся с диска; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: ?v=380, кэш, CHANGES-380, release-suite.
//  1. 379 × 378: «Пятьдесят: что останется» — «Деньги — в дело» только без вложений (s.invest378.val — объект, проверка
//     «вложений нет» была всегда истинна); с ней — переход в окно «Вложения».
//  2. 379 × 378: «Скоро пенсия» — «Уйти пораньше» считает накопления со вложениями.
//  3. 377 × 379: «Родители стареют» далеко — «Переехать ближе» открывает переезд «Близкий».
//  4. Продолжение 274 у героя с вложениями и переломами: вложения — в наследство, s.invest378 и s.turn379 новому
//     герою не переходят, год без ошибок и NaN.
//  5. Старое сохранение (сборка 376, до 375): открывается сборкой 380 и идёт два года со всеми флагами 375–379 без
//     ошибок, NaN и «года по кругу» (git: 32646b66; без git — раздел пропускается).
//  6. Аргентина: пять лет с 55 лет со всеми флагами 375–379 и вложениями без ошибок и NaN, цена вложений конечна.
//  7. Пенсия 283: среднее нерегулярного дохода (своё дело, гонорары, практика 343) при переезде — по курсу (было: песо
//     делились на зарплату Нидерландов — стаж в сотни средних зарплат и пенсия ~950 тыс. € в месяц); старое сохранение
//     с невозможным заработком в стаже — потолок при открытии.
//  8. После переезда: закрытие дела (closeEnterprise152) и день рождения (rollYear) до стажа месяца не умножают
//     накопленное второй раз на курс (nl→ar, de→ru); старое сохранение с недавним переездом (среднее в песо, без метки) —
//     срезано при открытии, стаж дальше честный; больничное владельцу 284 сразу после переезда — в новой валюте.
const fs = require('fs'), path = require('path'), os = require('os');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes380\.js[^"]*"><\/script>/g, '') : INDEX0;
const REF = process.env.REF || 'fdbbd7c1';
const git = (args) => { try { return require('child_process').execSync('git -C "' + ROOT + '" ' + args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }); } catch (e) { return null; } };
const OVERRIDE = {};
if (BASE) { const t = git('show ' + REF + ':turn379.js'); if (t) OVERRIDE['turn379.js'] = t; }
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 380, gender = 'f', on = true, index = INDEX, money = false, keepSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__turn379On = 1; window.__mir342On = 1; window.__vol348On = 1; window.__invest378On = 1; window.__move377On = 1; window.__fon375On = 1; window.__prac343On = 1; } }, on);
  await ctx.addInitScript(m => { if (m) window.__money344On = 1; }, money);
  await ctx.addInitScript(k => { if (k) window.__keepSave = 1; }, keepSave);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : OVERRIDE[rel] != null ? OVERRIDE[rel] : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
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
    if (!window.__keepSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

// Внутри страницы: поставить героя в положение перелома k.
function SETUP() {
  window.__setup = (k) => {
    const cc = s.country, other = (cities[cc] || []).find(x => x !== residenceCity()) || residenceCity();
    const kid = (role, age, g) => { const p = person(role, age, g, cc); p.role = role; p.alive = true; p.age = age; p.gender = g; p.country = cc; p.city18 = other; p.bio27 = { parents: ['player'], born: s.clock.ticks - age * 12 }; s.people.push(p); return p; };
    switch (k) {
      case 't30': __adult(30, { job: false }); break;
      case 't40': __adult(42); s.job.tenure = 10; break;
      case 'nest': { __adult(52); const p = kid('Сын', 22, 'm'); s.parents303 = s.parents303 || {}; s.parents303.kids = { [p.id]: { out: s.clock.ticks - 2 } }; __partner({ married: true }); break; }
      case 'par': { __adult(50); const m = person('Мать', 81, 'f', cc); m.role = 'Мать'; m.alive = true; m.age = 81; m.gender = 'f'; m.country = cc; m.city18 = other; m.aging58 = { need: 5 }; s.people = s.people.filter(p => !['Мать', 'Отец'].includes(p.role)); s.people.push(m); break; }
      case 'hp': __adult(46); s.health = 40; s.habits78 = s.habits78 || {}; s.habits78.smoke = { strength: 4, used: s.clock.ticks - 1, mode: 'normal' }; break;
      case 't50': __adult(52); s.cash = c().cost * 2; break;
      case 'ret': __adult(65); break;
    }
    __close(); s.pending = []; s.clock.running = false;
  };
  // Перелом k: план на этот месяц и проход месяца 379 — окно встаёт в очередь, шлюз открывает его.
  window.__turn = (k) => {
    const z = st379(); z.init = 0; z.mt = null; z.plan = { k, t: s.clock.ticks, at: s.clock.ticks }; s.pending = []; __room();
    month379();
    const q = s.pending.find(q => q.type === 'turn379');
    if (q) resolvePending();
    return !!q;
  };
  window.__title = () => (document.querySelector('#modal')?.open ? (document.querySelector('#modal h2, #modal h3')?.textContent || '').trim() : '');
}
const NOW = () => ({ cash: Math.round(s.cash), t: s.clock.ticks });

(async () => {
  const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
  console.log((BASE ? 'BASE: turn379.js из ' + REF : 'код: сборка 380') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      check(/turn379\.js\?v=380/.test(INDEX0), '0. turn379.js ?v=380');
      const ORD = require('./order_check'), order = ORD.scripts(INDEX0), f = order.indexOf('fixes380.js');
      check(f === order.indexOf('turn379.js') + 1 && f < order.indexOf('fixes27590-data.js') && /fixes380\.js\?v=380/.test(INDEX0), '0. fixes380.js ?v=380 — сразу после turn379.js, перед fixes27590*.js');
      const off = JSON.parse(D('offline-assets.json'));
      check(off.includes('fixes380.js') && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. fixes380.js — в offline-assets.json');
      const src = D('fixes380.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(!/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. fixes380.js: без случайных чисел, lookbehind и верхних let/var');
      check(require('./lib/ver454').cache(D('offline-worker.js'), 150), '0. кэш офлайн-версии 317.150 (или новее)');
      check(fs.existsSync(path.join(ROOT, 'CHANGES-380.txt')), '0. CHANGES-380.txt');
      check(/verify380_sverka/.test(D('docs/handoff/release-suite.sh')), '0. verify380 — в release-suite');
      check(/Текущая сборка — (3(8[0-9]|9[0-9])|[45]\d\d)/ /* 402: и четырёхсотые */.test(D('docs/CLAUDE-full.md')) && /380/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]), '0. CLAUDE.md: текущая сборка 380 или новее (382: сборка наверху сменилась)');
    }
    // ---------- 1. «Пятьдесят»: «Деньги — в дело» — только без вложений ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __setup('t50'); s.cash = c().cost * 2;
        const ids = () => vars379('t50', cond379('t50')).map(v => v.id);
        out.none = ids();
        put378('fund', Math.round(c().cost / 2)); s.cash = c().cost * 2;
        out.val = typeof s.invest378.val; out.v = Math.round(value378());
        out.with = ids();
        // без вложений — кнопка ведёт в окно «Вложения»
        s.invest378 = undefined; delete s.invest378; s.cash = c().cost * 2;
        __turn('t50');
        out.title0 = __title();
        out.labels = __labels();
        const lab = vars379('t50', cond379('t50')).find(v => v.id === 'money');
        out.has = !!lab;
        if (lab) { lab.go(); out.title = __title(); }
        return out;
      });
      check(!r.error && r.none.includes('money'), '1. «Пятьдесят»: год расходов на счёте, вложений нет — «Деньги — в дело» есть', r);
      check(!r.error && r.v > 0 && !r.with.includes('money'), '1. со вложениями — «Деньги — в дело» нет (раньше s.invest378.val — объект, «вложений нет» всегда)', r);
      check(!r.error && r.has && /Вложения/.test(r.title || ''), '1. «Деньги — в дело» открывает окно «Вложения»', r);
      check(!errors.length, '1. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 2. «Скоро пенсия»: накопления — счёт и вложения ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __setup('ret');
        const d = cond379('ret'); out.d = !!d;
        if (!d) return out;
        const E = c().cost;
        s.cash = E * 8; put378('fund', E * 7); out.v = Math.round(value378() / E * 10) / 10; out.cash = Math.round(s.cash / E * 10) / 10;
        const v = vars379('ret', d).find(x => x.id === 'early'); out.hint = v && v.hint;
        out.cap = Math.round(capital379() / E * 10) / 10;
        return out;
      });
      check(!r.error && r.d && r.v > 6 && r.cash < 2 && /5|6|7|8/.test(r.hint || '') && r.cap >= 5, '2. «Скоро пенсия»: «Уйти пораньше» видит вложения (на счёте год, во вложениях семь лет)', r);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 3. «Родители стареют»: «Переехать ближе» — переезд «Близкий» ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __setup('par');
        const d = cond379('par'); out.far = d && d.far;
        const v = d ? vars379('par', d).find(x => x.id === 'move') : null; out.has = !!v;
        if (v) { v.go(); out.title = __title(); out.labels = __labels().slice(0, 6); }
        return out;
      });
      check(!r.error && r.far && r.has && /переезд/i.test(r.title || ''), '3. «Родители стареют»: мама в другом городе — «Переехать ближе» открывает переезд «Близкий» (окно переезда в её город)', r);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 4. Продолжение 274: вложения и переломы ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', keepSave: true });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __adult(62); const E = c().cost;
        const kid = person('Ребенок', 34, 'f', s.country); kid.role = 'Ребенок'; kid.alive = true; kid.age = 34; kid.gender = 'f'; kid.country = s.country; kid.city18 = residenceCity(); kid.bio27 = { parents: ['player'], born: s.clock.ticks - 34 * 12 }; s.people.push(kid); try { enrichPerson(kid); } catch (e) {} kid.role = 'Ребенок';
        s.cash = E * 3; put378('fund', E * 2); put378('bond', E); s.cash = E * 3;
        s.turn379 = { v: 379, init: 0, n: 2, done: { t40: [1], t50: [2] }, hist: [{ k: 't40', c: 'prof', a: 41, t: 1 }, { k: 't50', c: 'money', a: 52, t: 2 }] };
        out.v = Math.round(value378()); out.c0 = Math.round(s.cash);
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true);
        try { finalizePlayerEstate58(); } catch (e) { out.err = String(e); }
        out.estate = Math.round(s.invest378?.estate || 0); out.c1 = Math.round(s.cash); out.left = Math.round(value378());
        try { estateObserve58(); } catch (e) {}
        try { out.cands = continueCandidates274().map(c => [c.id === kid.id, c.name || c.label, !!c.disabled, c.why || c.reason || '']).filter(x => x[0]); } catch (e) { out.cands = String(e); }
        try { out.cont = continueAs274(kid.id); } catch (e) { out.err2 = String(e).slice(0, 300); }
        if ($('#modal').open) closeModal();
        out.newHero = s.name; out.inv = !!s.invest378; out.turn = !!s.turn379; out.dead = !!s.dead;
        for (let i = 0; i < 12 && !s.dead; i++) __month();
        out.bad = __bad(); out.t = s.clock.ticks; out.y98 = window.__year27598 || null;
        return out;
      });
      check(!r.error && !r.err && r.v > 0 && Math.abs(r.estate - r.v) <= 2 && r.left === 0, '4. смерть героя: вложения проданы в наследство', r);
      check(!r.error && !r.err2 && r.newHero && !r.dead && !r.inv && !r.turn, '4. продолжение 274: s.invest378 и s.turn379 новому герою не переходят', r);
      check(!r.error && !(r.bad || []).length && !(r.y98 && r.y98.err && r.y98.err.length), '4. год после продолжения — без NaN и «года по кругу»', r);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 5. Старое сохранение сборки 376 (до 375) ----------
    if (want(5)) {
      const OLD_REF = process.env.OLD_REF || '32646b66';
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'v380-'));
      let okTree = false;
      try { require('child_process').execSync('git -C "' + ROOT + '" archive ' + OLD_REF + ' | tar -x -C "' + tmp + '"', { stdio: 'ignore', shell: '/bin/bash' }); okTree = fs.existsSync(path.join(tmp, 'index.html')); } catch (e) {}
      if (!okTree) console.log('skip 5. старое сохранение — нет git ' + OLD_REF);
      else {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; window.__fon375On = 1; window.__move377On = 1; window.__invest378On = 1; window.__turn379On = 1; }, process.env.INF || '');
        await ctx.route('**/*', r => {
          const u = new URL(r.request().url());
          if (u.hostname !== 'game.local') return r.abort();
          let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
          const root = rel.startsWith('old/') ? tmp : ROOT; rel = rel.replace(/^(old|new)\//, '') || 'index.html';
          if (/\.(webp|png|jpg|svg)$/.test(rel)) return r.fulfill({ status: 200, body: '' });
          const f = path.join(root, rel);
          if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
          const body = rel === 'offline-game.js' || rel === 'offline-worker.js' ? '' : root === ROOT && OVERRIDE[rel] != null ? OVERRIDE[rel] : fs.readFileSync(f);
          r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
        });
        await det.install(ctx, { seed: 3805 });
        const errs = [];
        let pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('old: ' + String(e.message).slice(0, 300)));
        await pg.goto('http://game.local/old/index.html');
        await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
        const o = await ev(pg, async () => {
          const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
          set('country', 'ar'); set('startAge', '18'); set('gender', 'f');
          if (window.__detBirth) __detBirth(3805);
          start(); if (window.__detAfter) __detAfter();
          try { if (startupNotice180()) finishStartup180(false); if (tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
          s.clock.running = false; deathChance258 = () => 0; /* жизнь — не про смерть: ей нужно дожить до проверки */
          const step = () => { if ($('#modal').open) closeModal(); s.pending = []; advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); } };
          for (let i = 0; i < 12 * 30 && !s.dead; i++) step();
          s.clock.running = false; flushSave264(); await new Promise(r => setTimeout(r, 300)); if (typeof store304 !== 'undefined' && store304.idle) await store304.idle();
          return { id: s.saveId, age: s.age, t: s.clock.ticks, has: ['fon375', 'move377', 'invest378', 'turn379'].filter(k => s[k]) };
        });
        await pg.close();
        pg = await ctx.newPage(); pg.on('pageerror', e => errs.push('new: ' + String(e.message).slice(0, 300)));
        await pg.goto('http://game.local/new/index.html');
        await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock&&s.saveId", null, { timeout: 60000 });
        const n = await ev(pg, () => {
          const out = { id: s.saveId, age: s.age, t0: s.clock.ticks, win: [], bad: [] };
          s.clock.running = false; deathChance258 = () => 0;
          for (let i = 0; i < 24 && !s.dead; i++) {
            if ($('#modal').open) { out.win.push($('#modal h2')?.textContent || '?'); closeModal(); } s.pending = [];
            advanceMonth(); if ($('#modal').open) { out.win.push($('#modal h2')?.textContent || '?'); closeModal(); } s.pending = [];
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { out.yerr = String(e); } s.pending = []; if ($('#modal').open) closeModal(); }
          }
          const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 40) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) out.bad.push(p + '.' + k); else walk(v, p + '.' + k, d + 1); } };
          walk(s, 's', 0);
          out.t1 = s.clock.ticks; out.age1 = s.age; out.y98 = (window.__year27598 && window.__year27598.err) || [];
          out.has = ['fon375', 'move377', 'invest378', 'turn379'].filter(k => s[k]);
          return out;
        });
        check(!o.error && o.age >= 40 && !o.has.length, '5. сборка 376: жизнь в Аргентине с 18 до 48 лет — без состояний 375–379', o);
        check(!n.error && n.id === o.id && n.t0 === o.t && n.t1 === o.t + 24 && n.age1 === n.age + 2, '5. сборка 380 открывает её и проходит два года', n);
        check(!n.error && !n.bad.length && !n.y98.length && !n.yerr, '5. без NaN и «года по кругу»', n);
        check(!errs.length, '5. без ошибок страницы (обе сборки)', errs.slice(0, 4));
        await ctx.close();
      }
      try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) {}
    }
    // ---------- 6. Аргентина: пять лет со всеми флагами и вложениями ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ar', seed: 3806 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __adult(55, { cashK: 3 }); const E = c().cost;
        put378('fund', Math.round(E)); put378('bond', Math.round(E / 2));
        out.v0 = value378() / E;
        for (let i = 0; i < 60 && !s.dead; i++) __month();
        out.v1 = value378() / E; out.price = [price378('fund', 'ar', s.clock.ticks), price378('bond', 'ar', s.clock.ticks)];
        out.bad = __bad(); out.age = s.age; out.y98 = (window.__year27598 && window.__year27598.err) || [];
        return out;
      });
      check(!r.error && Number.isFinite(r.v1) && r.v1 > 0 && r.price.every(Number.isFinite) && !(r.bad || []).length && !r.y98.length, '6. Аргентина 55→60: вложения конечны, без NaN и «года по кругу»', r);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 7. Пенсия 283: нерегулярный доход при переезде — по курсу ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ar', seed: 3807 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(40, { job: false }); s.job = null;
        const st = st283(); st.rec = {}; const W = c().wage / 12;
        st.irr = { last: irrNow283(), acc: 0, rate: W * 2 };
        const own = owner283; owner283 = () => true;
        try {
          end283(st); out.ar = Math.round(st.rec.ar?.x * 100) / 100;
          s.country = 'nl'; s.housing.city = cities.nl[0];
          end283(st); out.nl = Math.round(st.rec.nl?.x * 100) / 100;
          out.rate = st.irr.rate; out.cc = st.irr.cc; out.Wnl = countries.nl.wage / 12;
        } finally { owner283 = own; }
        // старое сохранение: стаж страны с невозможным заработком — потолок при открытии
        st.rec = { nl: { m: 120, p: 120, x: 120 * 240 }, ar: { m: 60, p: 60, x: 90 } };
        out.fix = typeof penFix380 === 'function' ? penFix380() : null;
        out.after = { nl: st.rec.nl.x, ar: st.rec.ar.x };
        return out;
      });
      check(!r.error && r.ar > 1.5 && r.ar < 2.5, '7. в Аргентине: месяц своего дела с доходом 2 средних зарплаты — в стаж ≈ 2', r);
      check(!r.error && r.nl > 0 && r.nl < 10 && r.cc === 'nl', '7. переезд в Нидерланды: то же среднее — по курсу, в стаж нескольких средних, а не тысяч', r);
      check(!r.error && r.fix === 1 && r.after.nl === 120 * 2 && r.after.ar === 90, '7. старое сохранение: невозможный заработок в стаже (больше 15 средних) — две средних, обычный не тронут', r);
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 8. Переезд и накопленное между ходами, старое сохранение, больничное ----------
    if (want(8)) {
      for (const [FROM, TO] of [['nl', 'ar'], ['de', 'ru']]) for (const how of ['close', 'year']) {
        const { pg, ctx, errors } = await page(browser, { country: FROM, seed: 3808, gender: 'm' });
        const r = await ev(pg, ([TO, how]) => {
          const out = {}; __adult(45, { job: false }); s.job = null;
          const st = st283(); const W = c().wage / 12; const own = owner283; owner283 = () => true;
          try {
            tax266().business = (tax266().business || 0) + W * 6; st.irr = { last: irrNow283(), acc: 0, rate: W };
            end283(st); st.rec = {};
            s.citizenships = [...new Set([...(s.citizenships || [s.citizenship || s.country]), TO])]; s.country = TO; s.housing.city = cities[TO][0];
            if (how === 'close') closeEnterprise152('нет'); else { s.clock.yearDue = true; try { transact('year', rollYear); } catch (e) {} s.pending = []; if ($('#modal').open) closeModal(); }
            end283(st); out.x = Math.round((st.rec[TO]?.x || 0) * 10) / 10; out.cc = st.irr.cc;
          } finally { owner283 = own; }
          return out;
        }, [TO, how]);
        check(!r.error && r.cc === TO && r.x > 0 && r.x < 4, '8. ' + FROM + '→' + TO + ', ' + (how === 'close' ? 'закрытие дела' : 'день рождения') + ' до стажа месяца — прибавка стажа честная (≈ 1–2 средних), без второго курса', r);
        check(!errors.length, '8. без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
      const { pg, ctx, errors } = await page(browser, { country: 'ar', seed: 3809 });
      const r = await ev(pg, () => {
        const out = {}; __adult(40, { job: false }); s.job = null;
        const st = st283(); const War = c().wage / 12; const own = owner283; owner283 = () => true;
        try {
          // старое сохранение: среднее в песо без метки страны, переезд в Нидерланды полгода назад
          st.rec = { ar: { m: 120, p: 120, x: 240 } };
          s.country = 'nl'; s.housing.city = cities.nl[0];
          st.irr = { last: irrNow283(), acc: 0, rate: War * 2 * Math.pow(11 / 12, 6) };
          st.rec.nl = { m: 6, p: 6, x: 6 * War * 2 * 12 / countries.nl.wage };
          out.fix = typeof penFix380 === 'function' ? penFix380() : null; out.cc = st.irr.cc;
          const x0 = st.rec.nl.x; for (let i = 0; i < 6; i++) end283(st);
          out.add = Math.round((st.rec.nl.x - x0) / 6 * 10) / 10;
          // больничное: среднее в песо с меткой 'ar', переезд в Испанию внутри месяца, болезнь — до стажа следующего месяца
          s.country = 'ar'; s.housing.city = cities.ar[0]; st.irr = { last: irrNow283(), acc: 0, rate: War * 2 }; end283(st);
          s.country = 'es'; s.housing.city = cities.es[0]; const Wes = c().wage / 12;
          s.illness = { name: 'Пневмония', severity: 'тяжёлая', left: 2 }; s.lastIllnessTick = s.clock.ticks;
          const rec = startSick284('Пневмония', 'тяжёлая', 2);
          out.sick = rec ? Math.round(fin283(rec.base) / Wes * 10) / 10 : null;
          out.work = irrWork299();
        } finally { owner283 = own; }
        return out;
      });
      check(!r.error && r.fix >= 1 && r.cc === 'nl' && r.add > 0 && r.add < 4, '8. старое сохранение: среднее в песо после переезда срезано при открытии, стаж nl дальше ≈ 2 средних в месяц', r);
      check(!r.error && r.sick != null && r.sick < 5, '8. больничное владельцу сразу после переезда — база в новой валюте (средних, а не миллионы)', r);
      check(!errors.length, '8. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL' + (BASE ? ' (BASE=1)' : ''));
  process.exit(fail ? 1 : 0);
})();
