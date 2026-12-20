// Проверки сборки 379 «Возрастные переломы» (turn379-data.js, turn379.js, turn379-win.js).
//   node tools/verify379_turn.js            — с индексом цен 294
//   INF=off node tools/verify379_turn.js    — без индекса
//   BASE=1 — index.html без turn379*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=1,2… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш, text_audit, классы записей и окна, без Math.random, lookbehind и верхних let/var.
//  1. Под webdriver без window.__turn379On — s побайтово как без файлов 379 (36 месяцев с 18 лет и 30 месяцев в 44 года).
//  2. Каждый перелом: условия, окно (через шлюз), каждый вариант ведёт куда надо (окно, цель 296), запись, журнал 306.
//  3. Лимиты: при показе; между переломами — пауза, за жизнь — не больше пяти, вид — один раз; повод ушёл — окна нет;
//     окно и отрисовка не пишут и случайных чисел не тратят; семейные окна ждут перелом.
//  4. Мысль-предвестник 277.1: пока перелом в плане — мысль; кнопка открывает окно сразу.
//  5. Обычный ход времени: в 29 лет без пары и работы перелом приходит сам (план → окно через шлюз).
//  6. Черты 277.2 (тон, частота), финал 309 (факт), запись — «важное», фраза в «Итогах года».
//  7. «Год спустя»: через 12–18 месяцев — запись о том, что вышло из выбора (цель сбылась / нет / оставили как есть).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO379 = INDEX0.replace(/<script src="turn379(-data|-win)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO379 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 379, gender = 'f', on = true, index = INDEX, money = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__turn379On = 1; window.__mir342On = 1; window.__vol348On = 1; window.__invest378On = 1; window.__prac343On = 1; } }, on);
  await ctx.addInitScript(m => { if (m) window.__money344On = 1; }, money);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без turn379*.js' : 'код: turn379*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('turn379-data.js'), j = order.indexOf('turn379.js'), i78 = order.indexOf('invest378.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const w = order.indexOf('turn379-win.js'), g = order.indexOf('gate277b.js'), w63 = order.indexOf('step363-win.js');
      check(BASE || d > i78 && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. turn379-data.js и turn379.js — после invest378.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      check(BASE || w > w63 && w < g, '0. turn379-win.js — после step363-win.js, до gate277b.js');
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['turn379.js', 'turn379-data.js', 'turn379-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(149|1[5-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.149 или новее)');
      check(BASE || /LIVE_DATA = \{[^}]*'turn379-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'turn379-data\.js'/.test(D('tools/text_audit.py')), '0. turn379-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /turn379: 379/.test(D('tools/order_check.js')), '0. LATE.turn379 = 379 в order_check.js');
      const src = BASE ? '' : D('turn379.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('turn379-data.js')) && !/\(\?<[!=]/.test(D('turn379-win.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
      check(BASE || /delete F\.turn379/.test(src), '0. продолжение 274 снимает s.turn379');
      const dd = D('director277-data.js');
      check(BASE || /pendingClass277\.turn379='answer'/.test(dd) && /\['important',\{fn:'turn379'\}\]/.test(dd) && /thought277\.own\.turn379/.test(dd) && /freqTable277\.turn379/.test(dd) && /director277-data\.js\?v=317\.(149|1[5-9]\d|[2-9]\d\d)/.test(INDEX0), '0. классы окна, записей, мысли и частоты — director277-data.js (?v=317.149)');
      check(BASE || /turn379/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-379.txt')) && /verify379_turn/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-379.txt, release-suite');
    }

    if (want(1)) {
      const run = async (index, mid) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 3791, country: 'ru' });
        await pg.evaluate(SETUP);
        const r = await ev(pg, mid => { delete s.savedAt; if (mid) { __setup('t40'); } for (let i = 0; i < (mid ? 30 : 36); i++) __month(); render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP(), z: !!s.turn379 }; }, mid);
        await ctx.close(); return { r, errors };
      };
      for (const mid of [false, true]) {
        const a = await run(INDEX0, mid), b = await run(NO379, mid);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && a.r.snap === b.r.snap && a.r.z === false, '1. без window.__turn379On: ' + (mid ? '44 года, 30 месяцев' : 'с 18 лет, 36 месяцев') + ' — s побайтово как без файлов 379', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      // Каждый перелом: окно, подписи, и каждый вариант — куда ведёт. Вариант → [регулярка окна, ключ цели или null].
      const EXP = {
        t30: { head: /^Тридцать: пора определяться/, rec: 'Тридцать лет', v: { love: [/./, 'love'], work: ['sec', 'work'], keep: [null, null] } },
        t40: { head: /^Сорок: то ли это/, rec: 'Сорок лет', v: { prof: ['sec', 'work'], own: [/./, null], year: [/./, 'travel'], keep: [null, null] } },
        nest: { head: /^Пустое гнездо/, rec: 'Дети выросли', v: { pair: [/./, 'travel'], hobby: [/./, 'hobby'], vol: [/./, null], keep: [null, null] } },
        par: { head: /^Мама: годы берут своё/, rec: 'Родители стареют', v: { move: [/./, null], see: [/./, 'see342:'], keep: [null, null] } },
        hp: { head: /^Звонок от здоровья/, rec: 'Звонок от здоровья', v: { quit: [/./, 'quit:smoke'], less: [/./, null], body: [/./, 'hobby'], keep: [null, null] } },
        t50: { head: /^Пятьдесят: что останется/, rec: 'Пятьдесят лет', v: { dream: [/./, 'travel'], teach: [/./, null], money: [/./, null], keep: [null, null] } },
        ret: { head: /^Скоро пенсия/, rec: 'Скоро пенсия', v: { early: [/./, null], side: [/./, null], vol: [/./, null], keep: [null, null] } }
      };
      for (const [k, E] of Object.entries(EXP)) {
        const cc = k === 'ret' ? 'de' : 'ru';
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 3792 });
        await pg.evaluate(SETUP);
        const r = await ev(pg, ([k, vars]) => {
          const out = { v: {} };
          __setup(k);
          if (typeof st379 !== 'function') return { none: true };
          out.cond = !!cond379(k);
          const snap = SNAP();
          out.queued = __turn(k); out.head = __title(); out.labels = __labels(); out.text = __modal();
          out.z = { n: s.turn379.n, done: (s.turn379.done[k] || []).length, plan: s.turn379.plan };
          for (const id of Object.keys(vars)) {
            s = JSON.parse(snap); __close();
            __turn(k);
            // Найти кнопку варианта по id379: варианты окна в той же последовательности, что vars379.
            const d = cond379(k), vs = vars379(k, d), i = vs.findIndex(v => v.id === id);
            if (i < 0) { out.v[id] = { missing: true, have: vs.map(v => v.id) }; continue; }
            const lab = build379(k, d).opts[i].label;
            const L0 = s.log.length, m0 = s.mood;
            const clicked = __click(new RegExp('^' + lab.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
            const goals = (s.goals296?.list || []).map(g => g.key);
            out.v[id] = { lab, clicked, title: __title(), rec: s.log.length > L0 ? s.log[0].title : null, recText: s.log.length > L0 ? s.log[0].text : '', goals, sec: s.path16?.view?.section, hist: s.turn379.hist.at(-1), mood: s.mood - m0, fork: (s.forks306?.list || []).some(f => f.kind === 'turn379') };
            __close();
          }
          out.bad = __bad();
          return out;
        }, [k, E.v]);
        if (!r || r.error || r.none) { check(false, '2. ' + k, r); await ctx.close(); continue; }
        if (process.env.DUMP) console.log('\n— ' + k + ' —\n' + r.text + '\n' + Object.values(r.v).map(x => '  [' + x.lab + '] → ' + x.recText).join('\n') + '\n');
        check(r.cond && r.queued && E.head.test(r.head) && r.z.n === 1 && r.z.done === 1 && r.z.plan === null, '2. ' + k + ': повод есть, окно через очередь — «' + r.head + '», лимиты при показе', { cond: r.cond, queued: r.queued, head: r.head, z: r.z, text: r.text.slice(0, 300) });
        for (const [id, [re, goal]] of Object.entries(E.v)) {
          const x = r.v[id];
          const ok = x && !x.missing && x.clicked && x.rec === E.rec && x.hist?.c === id && (re === 'sec' ? /^(vacancies58|admission58)$/.test(x.sec || '') : re ? re.test(x.title) && !E.head.test(x.title) : !x.title) && (!goal || x.goals.some(g => g.startsWith(goal))) && x.fork;
          check(ok, '2. ' + k + ' · ' + (x?.lab || id) + ' → ' + (re === 'sec' ? 'раздел «' + (x?.sec || '') + '»' : re ? 'окно «' + (x?.title || '') + '»' : 'без окна') + (goal ? ', цель ' + goal : '') + ', запись «' + E.rec + '»', x);
        }
        check(!r.bad.length, '2. ' + k + ': NaN нет', r.bad);
        check(!errors.length, '2. ' + k + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3793 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __setup('t50'); if (typeof st379 !== 'function') return { none: true };
        // Окно и отрисовка не пишут, случайных чисел не тратят.
        const z = st379(); z.init = 0;
        const d = cond379('t50');
        { const b0 = SNAP(), st = __rand(); build379('t50', d); cond379('t40'); out.pureB = SNAP() === b0; out.randB = st(); }
        { const st = __rand(); z.mt = null; month379(); out.randM = st(); }
        __turn('t50');
        { render(); const b1 = SNAP(), st = __rand(); render(); out.pureR = SNAP() === b1; out.randR = st(); }
        // Окно закрыли «×» и открыли снова — лимит второй раз не ставится.
        const n1 = s.turn379.n; closeModal(); out.stillQ = s.pending.some(q => q.type === 'turn379'); if (out.stillQ) resolvePending(); out.n2 = s.turn379.n === n1; __close();
        // Семейные окна ждут перелом: пока он в очереди, busy311/busy324 — истина.
        s.pending = [{ type: 'turn379', k: 't40', t: s.clock.ticks }];
        out.busy = ['busy311', 'busy324', 'busy303'].filter(f => typeof window[f] === 'function').map(f => !!window[f]());
        s.pending = [];
        // Пауза между переломами: сразу после показа план не ставится, даже если повод есть.
        s.job.tenure = 10; s.age = 44; z.mt = null; for (const k of Object.keys(turn379Cfg.p)) turn379Cfg.p[k] = 1;
        month379(); out.gapPlan = s.turn379.plan;
        // После паузы — ставится (сорок; пятьдесят уже был).
        s.turn379.last = s.clock.ticks - 60; z.mt = null; month379(); out.afterGap = s.turn379.plan?.k;
        // Вид — один раз; за жизнь — не больше пяти.
        s.turn379.plan = null; s.turn379.n = 5; s.turn379.last = s.clock.ticks - 99; z.mt = null; month379(); out.maxPlan = s.turn379.plan;
        s.turn379.n = 1; s.age = 52; z.mt = null; s.job.tenure = 1; s.turn379.done = { t50: [1] }; month379(); out.oncePlan = s.turn379.plan;
        // Повод ушёл к показу — окна нет, лимит не тратится.
        __setup('t30'); s.turn379.n = 0; s.turn379.done = {}; s.turn379.last = null; s.turn379.plan = null;
        s.job = generateJob(); __partner(); s.pending = [{ type: 'turn379', k: 't30', t: s.clock.ticks }]; __room(); resolvePending();
        out.goneOpen = !!document.querySelector('#modal')?.open; out.goneN = s.turn379.n; out.goneQ = s.pending.length;
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '3. лимиты', r);
      else {
        check(r.pureB && r.randB === 0 && r.randM === 0 && r.pureR && r.randR === 0, '3. окно, условия, месяц и отрисовка не пишут лишнего и случайных чисел не тратят', r);
        check(r.stillQ && r.n2, '3. окно закрыли и открыли снова — лимит при первом показе, один раз', r);
        check(r.busy.length >= 2 && r.busy.every(Boolean), '3. пока перелом в очереди, семейные окна (311, 324, 303) ждут', r.busy);
        check(r.gapPlan === null && r.afterGap === 't40', '3. между переломами — пауза 3–4 года; после неё — следующий', { gapPlan: r.gapPlan, after: r.afterGap });
        check(r.maxPlan === null && (r.oncePlan === null || r.oncePlan?.k !== 't50'), '3. за жизнь не больше пяти, вид — один раз', { max: r.maxPlan, once: r.oncePlan });
        check(!r.goneOpen && r.goneN === 0 && r.goneQ === 0, '3. повод ушёл к показу (пара, работа есть) — окна нет, лимит не потрачен', r);
        check(!r.bad.length, '3. NaN нет', r.bad);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3794 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __setup('t40'); if (typeof st379 !== 'function') return { none: true };
        const z = st379(); z.init = 0; z.plan = { k: 't40', t: s.clock.ticks, at: s.clock.ticks + 2 };
        const c = candidateList2771().filter(x => x.src === 'turn379');
        out.cand = c.map(x => x.key); const m = c[0]?.make(); out.text = m?.text;
        const cur = { ...m, src: 'turn379', key: c[0]?.key };
        out.still = still2771(cur);
        const a = acts2771(cur); out.acts = a.map(x => x.label);
        a[0]?.fn(); out.head = __title(); out.n = s.turn379.n; out.plan = s.turn379.plan; out.stillAfter = still2771(cur);
        out.pend = s.pending.filter(q => q.type === 'turn379').length;
        return out;
      });
      if (!r || r.error || r.none) check(false, '4. мысль-предвестник', r);
      else {
        check(r.cand.length === 1 && r.cand[0] === 'turn379:t40' && r.text && r.still, '4. перелом в плане — мысль 277.1 (источник turn379): «' + r.text + '»', r);
        check(r.acts[0] === 'Подумать об этом' && /^Сорок: то ли это/.test(r.head) && r.n === 1 && r.plan === null && r.stillAfter === false && r.pend === 0, '4. «Подумать об этом» — окно сразу, план снят, мысль уходит', r);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3795 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = { log: [] };
        __setup('t30'); s.age = 29; if (typeof st379 !== 'function') return { none: true };
        let got = null;
        for (let i = 0; i < 60 && !got; i++) {
          __room(); s.clock.running = false; s.illness = null; advanceMonth();
          if (s.turn379?.plan && out.plan == null) out.plan = { ...s.turn379.plan, age: s.age };
          if (document.querySelector('#modal')?.open && /^Тридцать: пора/.test(__title())) got = { head: __title(), m: i, age: s.age };
          else { if ($('#modal').open) closeModal(); s.pending = s.pending.filter(q => q.type === 'turn379'); if (s.pending.length) resolvePending(); if (/^Тридцать: пора/.test(__title())) got = { head: __title(), m: i, age: s.age }; else { if ($('#modal').open) closeModal(); s.pending = []; } }
          if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!got) { s.pending = s.pending.filter(q => q.type === 'turn379'); if ($('#modal').open) closeModal(); } }
        }
        out.got = got; out.z = s.turn379 && { n: s.turn379.n, init: s.turn379.init };
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '5. обычный ход времени', r);
      else check(r.got && r.plan && r.got.m >= 1 && r.z.n === 1, '5. 29 лет, ни пары, ни работы: первый месяц — снимок, потом план и окно «Тридцать» через ' + (r.got?.m ?? '—') + ' мес.', r);
      check(!errors.length, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3796 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __adult(45); if (typeof st379 !== 'function') return { none: true };
        s.traits2772 = s.traits2772 || {}; s.traits2772.on = true;
        s.character43 = s.character43 || {}; s.character43.ids = ['trait-21']; out.dark = tone379();
        s.character43.ids = ['trait-25']; out.light = tone379();
        s.character43.ids = ['trait-03']; out.often = tr379('turn.often');
        s.character43.ids = ['trait-37']; out.rare = tr379('turn.rare');
        s.character43.ids = []; out.plain = tone379();
        // Финал 309: факт о переломах.
        s.turn379 = { v: 379, init: 0, n: 2, done: { t40: [1], t50: [2] }, hist: [{ k: 't40', c: 'prof', a: 41, t: 1 }, { k: 't50', c: 'will', a: 52, t: 2 }] };
        try { const H = JSON.parse(SNAP()); H.dead = true; const dd = finaleData309(H, H); out.fact = (dd?.all || []).find(x => x.k === 'turn379')?.text || ''; out.shown = (dd?.facts || []).some(x => x.k === 'turn379'); } catch (e) { out.factErr = String(e).slice(0, 200); }
        out.fork = typeof forkView309 === 'function' ? forkView309({ H: s, W: s }, { kind: 'turn379', pick: { k: 't40', c: 'prof' } }) : 'нет';
        // Записи — класс «важное», фраза в итогах года.
        out.cls = (() => { ctx277.push('turn379'); try { return recordClass277('Сорок лет', 'Жизнь', true, ctx277, null); } finally { ctx277.pop(); } })();
        out.phrase = typeof phrase277 === 'function' ? phrase277({ t: 'Сорок лет' })?.text : '';
        return out;
      });
      if (!r || r.error || r.none) check(false, '6. черты, финал, итоги года', r);
      else {
        check(r.dark === 'dark' && r.light === 'light' && r.plain === 'plain' && r.often > 1 && r.rare < 1, '6. черты 277.2: тревожный — тёмный тон, оптимист — светлый; авантюрный — чаще, консервативный — реже', r);
        check(/^На переломах жизни вы останавливались и выбирали: в 41 — сменить профессию, в 52 — подумать о наследстве\.$/.test(r.fact) && r.fork === null, '6. финал 309: факт о переломах, развилки нет (честного «что было бы» нет)', r);
        check(r.cls === 'important' && /в сорок спросили себя/i.test(r.phrase || ''), '6. запись — «важное», фраза в «Итогах года»', r);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3797 });
      await pg.evaluate(SETUP);
      const r = await ev(pg, () => {
        const out = {};
        __setup('t30'); if (typeof st379 !== 'function') return { none: true };
        __turn('t30'); __click(/^Всерьёз искать пару/); __close();
        const e = s.turn379.hist.at(-1); out.at = e.at - e.t; out.g = !!e.g;
        __partner();
        // Цель «встретить человека» сбылась в месяце, «Год спустя» — в свой месяц.
        e.at = s.clock.ticks + 1;
        for (let i = 0; i < 3; i++) __month();
        out.rec = s.log.find(x => /^Год спустя · /.test(x.title)); out.how = e.how;
        // «Оставить как есть» — свой текст.
        __setup('t40'); s.turn379.done = {}; s.turn379.last = null; s.turn379.n = 0;
        __turn('t40'); __click(/^Остаться там, где есть/); __close();
        const e2 = s.turn379.hist.at(-1); e2.at = s.clock.ticks + 1;
        for (let i = 0; i < 2; i++) __month();
        out.rec2 = s.log.find(x => /^Год спустя · Сорок лет/.test(x.title)); out.how2 = e2.how;
        out.bad = __bad();
        return out;
      });
      if (!r || r.error || r.none) check(false, '7. «Год спустя»', r);
      else {
        check(r.at >= 12 && r.at <= 18 && r.g && r.how === 'yes' && r.rec && /^Год спустя · Тридцать лет$/.test(r.rec.title) && /искать пару\. Получилось/.test(r.rec.text), '7. через 12–18 месяцев — «Год спустя»: цель сбылась — «получилось»', r);
        check(r.how2 === 'keep' && r.rec2 && /остаться там, где есть/.test(r.rec2.text), '7. «оставить как есть» — свой текст год спустя', r);
        check(!r.bad.length, '7. NaN нет', r.bad);
      }
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
