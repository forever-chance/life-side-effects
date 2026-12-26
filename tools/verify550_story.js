// Проверки сборки 550 «События и люди II» (story550-data.js, story550.js).
//   node tools/verify550_story.js            — с индексом цен 294
//   INF=off node tools/verify550_story.js    — без индекса
//   BASE=1 — index.html без story550*.js: проверки нового поведения падают. ONLY=1,2… — разделы.
//  0. Подключение.  1. Без window.__story550On — s побайтово как без файлов 550.
//  2. Голос в окнах: «Встречи · Имя», приглашение, просьба — реплика человека; кнопки и choose прежние; s не пишется.
//  3. Сцена и правило: предложения с суммами и сроками — в строке «Условия» (окно из очереди).
//  4. Переломы: «Родина зовёт» и «Год после беды» — повод, окно, варианты, запись.
//  5. Прадеды: строки в досье и древе, s не пишется, Math.random не тратится.
//  6. Черты в ответе на приглашение: застенчивый — реже, общительный — чаще; подсказка 27310 = исход.
//  7. Жизнь 18→35 со всем включённым: без ошибок и NaN.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO550 = INDEX0.replace(/<script src="story550(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO550 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && (!ok || process.env.SHOW) ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 484, gender = 'f', on = true, index = INDEX, money = false, lvl = 'some' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__story550On = 1; window.__fate334On = 1; window.__turn379On = 1; window.__ev542On = 1; }, on);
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



function SETUP() {
  window.__kin = (role, o = {}) => {
    const g = o.gender || (['Сестра', 'Мать', 'Бабушка', 'Подруга'].includes(role) ? 'f' : 'm');
    const P = person(role, o.age ?? 32, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
    P.role = role; P.alive = true; P.gender = g; P.age = o.age ?? 32; P.country = o.country || s.country; P.city18 = residenceCity();
    P.bond = o.bond ?? 80; P.inner.trust = o.trust ?? 80; P.inner.affection = 70; P.inner.strain = 5; P.married = false; P.cohabit = false;
    if (o.ids) P.character43 = { ...(P.character43 || {}), ids: o.ids };
    if (o.parents) P.bio27 = { ...(P.bio27 || {}), parents: o.parents };
    return P;
  };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без story550*.js' : 'код: story550*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('story550-data.js'), j = order.indexOf('story550.js'), f90 = order.indexOf('fixes27590-data.js');
      check(BASE || d > 0 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. story550*.js — перед fixes27590*.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['story550.js', 'story550-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !/\n/.test(raw), '0. offline-assets.json: оба файла, по порядку, одна строка');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 421), '0. кэш 317.421 или новее');
      check(BASE || /LIVE_DATA = \{[^}]*'story550-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'story550-data\.js'/.test(D('tools/text_audit.py')), '0. story550-data.js — в LIVE_DATA и MARKUP_FILES');
      const src = BASE ? '' : D('story550.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/\(\?<[!=]/.test(src) && !/^(let|var) /m.test(src), '0. без lookbehind и верхних let/var');
      check(BASE || !/Math\.random\s*\(\s*\)/.test(src.replace(/const r = R\(\)/, '')), '0. Math.random сам не тратит (только перевод прежнего броска приглашения)');
      check(BASE || /story550: 550/.test(D('tools/order_check.js')), '0. order_check: LATE.story550');
      check(BASE || /\['550',/.test(D('ui453-data.js')) && /name:'(55[0-9]|5[6-9][0-9])'/.test(D('launch414-data.js')), '0. «Что нового» и build414 — 550');
      check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-550.txt')), '0. CHANGES-550.txt');
    }
    if (want(1)) {
      const run = async (index, on) => {
        const b = await page(browser, { index, on, seed: 5501 });
        await b.pg.evaluate(SETUP);
        const r = await ev(b.pg, () => { __adult(40); const m = __kin('Мать', { age: 64 }); __kin('Друг', { age: 38, ids: ['trait-49'] }); for (let i = 0; i < 30; i++) __month(); try { dossierBirthStory87(); treeView90(); } catch (e) {} delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return { r, err: b.errors };
      };
      const a = await run(NO550, false), b = await run(INDEX0, false);
      check(typeof a.r === 'string' && a.r === b.r, '1. без window.__story550On — s побайтово как без файлов 550', typeof a.r === 'string' && typeof b.r === 'string' ? __diffNode(a.r, b.r) : [a.r, b.r]);
      check(!a.err.length && !b.err.length, '1. ошибок страницы нет', [...a.err, ...b.err]);
    }
    if (want(2)) {
      const b = await page(browser, { seed: 5502 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30);
        const F = __kin('Друг', { age: 31, ids: ['trait-25'] }), M = __kin('Мать', { age: 60, ids: ['trait-43'] });
        meetingsMenu53(F.id); __close(); show('Приглашение в поездку · ' + M.name, '', []); __close();
        const s0 = SNAP(), out = {};
        meetingsMenu53(F.id); out.meet = __modal(); out.meetLabels = __labels(); __close();
        show('Приглашение в поездку · ' + M.name, '', [{ label: 'Согласиться', fn: () => {} }]); out.inv = __modal(); __close();
        show('Ссора · ' + F.name, '«Опять ты за своё». Тон резкий.', [{ label: 'А', fn: () => {} }]); out.qu = __modal(); __close();
        const meet2 = (meetingsMenu53(F.id), __modal()); __close();
        const vl = x => (x.match(/[^\n]*: «[^»]*»/) || [''])[0]; out.same = vl(meet2) === vl(out.meet) && !!vl(meet2); if (!out.same) out.m2 = meet2;
        out.clean = SNAP() === s0; if (!out.clean) out.diff = __diff(s0, SNAP());
        out.name = F.name.split(' ')[0]; out.mname = M.name.split(' ')[0];
        return out;
      });
      check(!BASE && r.meet && r.meet.includes(r.name + ': «'), '2. «Встречи · Имя» — реплика человека', r.meet?.slice(0, 600));
      check(!BASE && r.inv && r.inv.includes(r.mname + ': «'), '2. пустое приглашение — реплика зовущего', r.inv?.slice(0, 300));
      check((r.qu.match(/«/g) || []).length === 1, '2. окно, где реплика уже есть, — без второй', r.qu?.slice(0, 300));
      check(r.same, '2. перерисовка — та же реплика', [r.meet, r.m2]);
      check(r.clean, '2. окна s не пишут', r.diff);
      check(Array.isArray(r.meetLabels) && r.meetLabels.length > 0 && !r.meetLabels.some(l => /«/.test(l)), '2. подписи кнопок прежние', r.meetLabels);
      check(!b.errors.length, '2. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    if (want(3)) {
      const b = await page(browser, { seed: 5503 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, async () => {
        __adult(30);
        const out = {};
        const txt = 'Сосед отводит вас в сторону. Обещают около ' + money(c().cost) + ' в месяц, на 6 месяцев. Никто не говорит, что это законно.';
        out.split = typeof split550 === 'function' ? split550('Разговор наедине · Сосед', txt) : null;
        // окно события: показ внутри resolvePending (счётчик story550 Z550.q)
        if (typeof Z550 === 'object') Z550.q++;
        try { show('Разговор наедине · Сосед', txt, [{ label: 'Отказаться', fn: () => {} }]); } finally { if (typeof Z550 === 'object') Z550.q--; }
        await new Promise(r => setTimeout(r, 30));
        out.text = __modal(); out.rule = document.querySelector('#modal .rule550')?.textContent || '';
        __close();
        show('Разговор наедине · Сосед', txt, [{ label: 'Отказаться', fn: () => {} }]);
        await new Promise(r => setTimeout(r, 30));
        out.direct = !!document.querySelector('#modal .rule550'); __close();
        out.quote = typeof split550 === 'function' ? split550('Окно', '«Обещаю 5 месяцев», — сказал он. Подумайте.') : 'none';
        // рассказ с месяцами — не условие
        out.tale = typeof split550 === 'function' ? split550('Год на расстоянии · Нина', 'Вы вместе на расстоянии уже 14 месяцев. Нина звонит реже. Билет стоит ' + money(c().cost / 10) + '.') : null;
        // рамка частого окна 515 узнаётся и после переноса правила
        if (typeof swap515 === 'function' && typeof win2739T === 'object') {
          window.__fix515On = 1;
          const filled = win2739T.cat.E0092.t.replace('{where}', 'В кафе у дома').replace('{N}', 'Нина Орлова').replace('{gap}', 'восемь лет').replace(/\{([^{}|]*)\|([^{}]*)\}/g, '$2');
          const evs = (s.catalog245 ??= {}).events ??= []; const n0 = evs.length;
          for (let i = 0; i < 12 && swap515(filled) === filled; i++) evs.push({ event: 'E0092', status: 'resolved' });
          const want = swap515(filled);
          Z550.q++;
          try { show('Старый друг · Нина Орлова', filled + ' Билет туда стоит ' + money(c().cost / 10) + '.', [{ label: 'Подойти', fn: () => {} }]); } finally { Z550.q--; }
          await new Promise(r => setTimeout(r, 30));
          out.f515 = { changed: want !== filled, ok: (document.querySelector('#modal p')?.textContent || '').includes(want), rule: !!document.querySelector('#modal .rule550') };
          evs.length = n0; __close(); delete window.__fix515On;
        }
        return out;
      });
      check(!BASE && r.split && /в месяц/.test(r.split.rules) && !/в месяц/.test(r.split.scene) && /законно/.test(r.split.scene), '3. сумма и срок — из сцены в правило', r.split);
      check(!BASE && /Условия:/.test(r.rule) && /в месяц/.test(r.rule), '3. окно из очереди — строка «Условия»', r.rule + ' | ' + r.text?.slice(0, 300));
      check(!r.direct, '3. окно не из очереди — без «Условий»');
      check(r.quote === null || BASE, '3. реплика в «ёлочках» — не правило', r.quote);
      check(BASE || (r.tale && /Билет/.test(r.tale.rules) && /14 месяцев/.test(r.tale.scene)), '3. рассказ с месяцами («уже 14 месяцев») — сцена, не условие', r.tale);
      check(BASE || (r.f515 && r.f515.changed && r.f515.ok && r.f515.rule), '3. рамка 515 меняется и при переносе правила', r.f515);
      check(!b.errors.length, '3. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    if (want(4)) {
      const b = await page(browser, { seed: 5504 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(45);
        const out = {}, cc0 = s.country, other = ['de', 'ru', 'us', 'fr'].find(x => x !== cc0);
        // выросли в другой стране, живём здесь 20 лет
        const T = s.clock.ticks;
        s.path16.residenceHistory = [{ country: other, city: (cities[other] || [])[0], from: T - 45 * 12 }, { country: cc0, city: residenceCity(), from: T - 20 * 12 }];
        out.cond = typeof cond379 === 'function' ? cond379('home550') : null;
        out.cc = other;
        out.order = typeof turn379Cfg === 'object' && turn379Cfg.order.includes('home550') && turn379Cfg.order.includes('fate550');
        if (out.cond) { const v = vars379('home550', out.cond); out.vars = v.map(x => x.id); const tk = tok379('home550', out.cond); out.C = tk.C; out.Y = tk.Y; }
        // после арки 334
        s.fate334 = s.fate334 || {}; s.fate334.done = [{ n: 1, t0: T - 30, t: T - 14, g: 'work', what: 'вы потеряли работу', help: [] }];
        const H = __kin('Друг', { age: 44 }); H.stood334 = 1;
        out.fate = cond379('fate550');
        if (out.fate) { out.fvars = vars379('fate550', out.fate).map(x => x.id); out.fN = tok379('fate550', out.fate).N; out.fW = tok379('fate550', out.fate).W; }
        s.fate334.done[0].t = T - 3; out.early = cond379('fate550');
        out.head = turn379T.head.home550; out.rec = turn379T.rec.fate550;
        return out;
      });
      check(!BASE && r.cond && r.cond.cc === r.cc, '4. «Родина зовёт» — повод: выросли в другой стране, живёте здесь 20 лет', r.cond);
      check(!BASE && r.order, '4. виды в порядке 379');
      check(!BASE && Array.isArray(r.vars) && r.vars.includes('back') && r.vars.includes('trip') && r.vars.at(-1) === 'keep', '4. варианты «Родины»', r.vars);
      check(!BASE && r.C && /20 лет/.test(String(r.Y)), '4. страна и годы в тексте', [r.C, r.Y]);
      check(!BASE && r.fate && Array.isArray(r.fvars) && r.fvars.includes('people') && r.fvars.at(-1) === 'keep' && r.fW === 'вы потеряли работу', '4. «Год после беды» — через год после арки, с тем, кто был рядом', [r.fate, r.fvars, r.fN, r.fW]);
      check(BASE || !r.early, '4. раньше года после арки — нет', r.early);
      check(!b.errors.length, '4. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    if (want(5)) {
      const b = await page(browser, { seed: 5505 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30);
        const M = s.people.find(p => p.role === 'Мать') || __kin('Мать', { age: 58 });
        const G = __kin('Бабушка', { age: 82 }); M.bio27 = { ...(M.bio27 || {}), parents: [G.id] };
        const s0 = SNAP(), cnt = __rand();
        const html = dossierBirthStory87(s.dossier87 || {}) + '';
        const tree = treeView90();
        const n = cnt();
        return { html: html.slice(-1500), tree: /gg550/.test(tree), clean: SNAP() === s0, n, list: typeof gg550 === 'function' ? gg550() : null };
      });
      check(!BASE && /Прадеды/.test(r.html) && /родил(ся|ась) около \d{4} года/.test(r.html), '5. досье — прадеды строками', r.html);
      check(!BASE && r.tree, '5. древо — блок «Прадеды»');
      check(r.clean, '5. s не пишется');
      check(r.n === 0, '5. Math.random не тратится', r.n);
      check(BASE || Array.isArray(r.list) && r.list.every(x => x.lines.length === 2), '5. у каждого дедушки и бабушки — отец и мать', r.list);
      check(!b.errors.length, '5. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    if (want(6)) {
      const b = await page(browser, { seed: 5506 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30);
        const shy = __kin('Друг', { age: 30, bond: 30, ids: ['trait-49', 'trait-12'] }), soc = __kin('Друг', { age: 30, bond: 30, ids: ['trait-11', 'trait-48'] }), plain = __kin('Друг', { age: 30, bond: 30, ids: [] });
        const kind = Object.keys(meetingKinds53).find(k => { const c0 = meetingKinds53[k]; return !c0.intimate && !c0.romantic && !c0.fee && !meetingWhy53(shy, k).length && !meetingWhy53(plain, k).length && !meetingWhy53(soc, k).length && !(typeof dateFor316 === 'function' && dateFor316(shy, c0)); }) || 'park255';
        const cfg = meetingKinds53[kind];
        const p = x => typeof meetAccept27310 === 'function' ? meetAccept27310(x, cfg) : null;
        const out = { kind, shy: p(shy), soc: p(soc), plain: p(plain) };
        // исход = число: на многих бросках доля согласий ≈ показанной
        let yes = 0, N = 400; const R = Math.random; let k = 0;
        for (let i = 0; i < N; i++) {
          shy.meetingAfter53 = 0; const before = s.clock.tasks.length;
          Math.random = () => ((i + .5) / N);
          try { planMeeting53(shy.id, kind); } catch (e) {}
          Math.random = R;
          if (s.clock.tasks.length > before) { yes++; s.clock.tasks.pop(); }
        }
        out.rate = yes / N; out.why = meetingWhy53(shy, kind);
        return out;
      });
      check(!BASE && r.shy < r.plain && r.soc > r.plain, '6. застенчивый соглашается реже, общительный — чаще', r);
      check(BASE || Math.abs(r.rate - r.shy) < .02, '6. доля согласий = шансу на кнопке', [r.rate, r.shy, r.kind, r.why]);
      check(!b.errors.length, '6. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
    if (want(7)) {
      const b = await page(browser, { seed: 5507 });
      await b.pg.evaluate(SETUP);
      const r = await ev(b.pg, () => {
        __adult(30); __kin('Мать', { age: 58 }); __kin('Друг', { age: 31, ids: ['trait-49'] });
        for (let i = 0; i < 60; i++) { __month(true); if (s.pending.length) { try { resolvePending(); } catch (e) {} if ($('#modal').open) { const bt = [...document.querySelectorAll('#modal .options button:not([disabled])')]; if (bt.length) bt[bt.length - 1].click(); } __close(); } }
        return { bad: __bad(), age: s.age, dead: !!s.dead };
      });
      check(!r.error && Array.isArray(r.bad) && !r.bad.length, '7. 60 месяцев: без NaN', r);
      check(!b.errors.length, '7. ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();
function __diffNode(A, B) { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; }
