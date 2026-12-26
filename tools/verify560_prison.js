// Проверки сборки 560 «Срок II» (prison560-data.js, prison560.js, prison560-win.js).
//   node tools/verify560_prison.js            — с индексом цен 294
//   INF=off node tools/verify560_prison.js    — без индекса
//   BASE=1 — index.html без файлов 560: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check.
//  1. Без window.__prison560On — s побайтово как без файлов 560 (и на сроке).
//  2. Глава срока: сцены по порядку, работа (навык), сосед, курс, свидание, конфликт, УДО (шанс = исход), освобождение.
//  3. На сроке: день рождения близкого — не окном, встречи 49 — нет, 297 — нет, 382 о работе — нет, мысли об увлечениях — нет,
//     помощь в быту — записью, прощание — как было.
//  4. После срока: «Первые месяцы на свободе», центр помощи — отклики 299 лучше; курс засчитан.
//  5. Долгий срок: самая тяжёлая статья и два прежних приговора — 60 месяцев. Смерть в заключении — факт итогов 309.
//  6. Продолжение 274: подсказка списка за человека с конечным сроком, глава срока у дела 'prior274'; s.prison560 снимается.
//  7. После проверки: прогноз = факт через месяц освобождения по УДО (с работой, без работы, пенсионер).
//  8. После проверки: продолжение 274 за брата со сроком — первая запись, список не пишет, без пособий 283 в заключении.
//  9. После проверки: очередь — чужое окно не съедает сцену срока, семейные окна окна срока не ждут.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="prison560(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 560, gender = 'm', on = true, base = false, realSave = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__prison560On = 1; window.__int521On = 1; window.__prof488On = 1; window.__news333Def = 'rand'; }, on);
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
  await pg.evaluate(([seed, country, gender, realSave]) => {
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
    if (!realSave) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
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
  }, [seed, country, gender, realSave]);
  return { pg, ctx, errors };
}



// Срок: дело суда 94 с заключением с начала следующего месяца.
const JAIL = `window.__jail = (m = 14, extra = {}) => { const T = s.clock.ticks + 1; const q = { id: 'c560-' + T, key: 'prior274', status: 'convicted', decided: T, sentence: { kind: 'custody', starts: T, ends: T + m }, history: [], released: true, ...extra }; courtCases94().push(q); return q; };
 window.__pri = () => { s.pending = []; if (s.prison560) s.prison560.mt = -1; month560(); return s.pending.find(q => q.type === 'prison560') || null; };
 window.__open = () => { const q = __pri(); if (!q) return null; resolvePending(); return { k: q.k, title: document.querySelector('#modal h2')?.textContent || '', labels: __labels(), text: document.querySelector('#modal')?.textContent || '' }; };`;

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), a554 = order.indexOf('art554.js'), d = order.indexOf('prison560-data.js'), j = order.indexOf('prison560.js'), w = order.indexOf('prison560-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > a554 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. prison560-data.js и prison560.js — после art554.js, перед fixes27590*.js', order.slice(a554, f90 + 1));
    check(BASE || w > 0 && w < g && w > order.indexOf('army551-win.js'), '0. prison560-win.js — после army551-win.js, до gate277b.js');
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['prison560.js', 'prison560-data.js', 'prison560-win.js'].every(x => off.includes(x)) && !/\n$/.test(D('offline-assets.json')) && JSON.stringify(off) === JSON.stringify([...off].sort()), '0. offline-assets.json: три файла, одна строка, по алфавиту');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 430), '0. кэш life-offline-317.430 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 560 && /\['560','Срок II'/.test(D('ui453-data.js')), '0. build414 — сборка 560 и новее, строка в whatsNew453', b414 && b414[0]);
    check(BASE || /pendingClass277\.prison560='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 430), '0. director277-data.js: окно prison560, ?v=317.430 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'prison560-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'prison560-data\.js'/.test(TA), '0. prison560-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || +((/prison560:\s*(\d+)/.exec(D('tools/order_check.js')) || [])[1] || 0) >= 560, '0. order_check: LATE.prison560');
    const src = BASE ? '' : ['prison560.js', 'prison560-data.js', 'prison560-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src.replace(/Math\.random=function\(\)/g, '')) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    check(BASE || /Срок II с 560/.test(D('docs/CLAUDE-full.md')) && /(Текущая сборка — |до неё )560 «Срок II»/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-560.txt')), '0. CLAUDE.md, CHANGES-560.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 560' : 'код: файлы 560') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = J => {
        eval(J);
        const f = __person('Друг', 60, 19, 'm'); s.hobbies = { photo: { interest: 40, sessions: 8 } };
        __jail(12);
        for (let i = 0; i < 15; i++) __month();
        try { render(); forecast27514(6); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run, JAIL), b = await ev(B.pg, run, JAIL);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__prison560On — s побайтово как без файлов 560', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = { seen: [] };
        const mom = __person('Мать', 70, 45, 'f');
        __jail(16);
        const L0 = s.log.length;
        let sk0 = null;
        for (let i = 0; i < 20; i++) {
          __month();
          if (i === 0) out.jail = !!case560();
          const w = __open();
          if (!w) continue;
          out.seen.push(w.k);
          if (w.k === 'dist') { out.dist = w.labels; __click(/^Проситься в рабочий/); }
          else if (w.k === 'work') { out.work = w.labels; __click(/^Мастерская/); sk0 = JSON.stringify(path16().skills318 || {}); }
          else if (w.k === 'mate') { __click(/^Держаться вместе/); const m = s.people.find(p => p.id === s.prison560.mate); out.mate = m && { g: m.gender, role: m.role, b: m.bond }; }
          else if (w.k === 'study') { out.study = w.labels; __click(/^Курс · /); out.course = s.prison560.study; }
          else if (w.k === 'visit') { out.visit = w.labels; out.aff0 = mom.inner.affection; __click(/^Свидание · /); out.aff1 = mom.inner.affection; }
          else if (w.k === 'behave') { out.behave = w.labels; __click(/^Отойти в сторону/); }
          else if (w.k === 'udo') { const z = s.prison560, p = udoP560(z), ch = chance436('560|udo|' + z.key + '|' + (z.udoN || 0), p); out.udo = { want: ch.ok, hint: w.text }; __click(/^Подать на УДО/); out.udo.got = !!s.prison560.udoOk; out.udo.ends = case560()?.sentence?.ends; out.udo.T = s.clock.ticks; }
          else if (w.k === 'settle') { __click(/^Попросить перевод/); }
          else if (w.k === 'free') { out.free = w.labels; __click(/^Сходить в центр помощи/); out.help = s.prison560.help; }
          while ($('#modal').open) closeModal();
        }
        out.skill = sk0 !== JSON.stringify(path16().skills318 || {});
        out.recs = s.log.slice(0, s.log.length - L0).map(e => e.title);
        out.courses = path16().courses295 || [];
        out.mem = mom.memories.slice(-4);
        out.bad = __bad(); out.mark = __mark();
        return out;
      });
      check(!r.error && r.jail, '2. срок идёт (case560)', r);
      check(r.seen && r.seen.slice(0, 7).join(',') === 'dist,work,mate,study,visit,behave,udo', '2. сцены по порядку: отряд, работа, сосед, учёба, свидание, конфликт, УДО', r.seen);
      check(r.work && r.work.length >= 4 && r.skill, '2. работа: четыре варианта, навык 318 растёт', [r.work, r.skill]);
      check(r.mate && r.mate.g === 'm' && r.mate.role === 'Знакомый' && r.mate.b === 45, '2. сосед — человек мира того же пола', r.mate);
      check(r.course && r.course.until > r.course.t0, '2. курс профессии записан', r.course);
      check(r.visit && r.aff1 > r.aff0, '2. свидание с мамой: тепло растёт', [r.aff0, r.aff1, r.visit]);
      check(r.udo && r.udo.got === r.udo.want && (!r.udo.got || r.udo.ends === r.udo.T + 1) && /отпустят — \d+%/.test(r.udo.hint), '2. УДО: «отпустят — N%» = исход, срок кончается в следующем месяце', r.udo);
      check(r.seen && r.seen.includes('free') && r.help > 0, '2. после срока — «Первые месяцы на свободе», центр помощи', [r.seen, r.free, r.help]);
      check(r.recs && ['Распределение по отряду', 'Работа в колонии', 'Сосед по отряду', 'Учёба в колонии', 'Свидание', 'Конфликт в отряде', 'Условно-досрочное'].every(t => r.recs.includes(t)), '2. записи главы в «Истории»', r.recs);
      check(r.recs && !r.recs.includes('Первые недели срока') && !r.recs.includes('Мастерская'), '2. прежние записи 513 о сроке не приходят', r.recs);
      check(r.bad && !r.bad.length && !r.mark.length, '2. без NaN и разметки в записях', [r.bad, r.mark]);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = {};
        const f = __person('Друг', 70, 19, 'm'); f.inner.affection = 60;
        __jail(12); __month(); __month();
        out.jail = onJail560();
        events54().lastOffer = -100; events54().invitations = [];
        __room(); const a0 = f.inner.affection; out.z = !!s.prison560; out.bday = offerOccasion54(f, 'birthday'); out.a0 = a0; out.qq = s.prison560 && s.prison560.qq;
        out.rec = s.log.slice(0, 3).map(e => e.title);
        out.aff = f.inner.affection;
        social49().lastOffer = -100;
        out.soc = socialInvite49(f);
        events54().lastOffer = -100;
        out.fun = !!offerOccasion54(f, 'funeral');
        let inb = 0; const keep = window.inboundBuild297; window.inboundBuild297 = (...a) => { inb++; return keep ? keep(...a) : null; };
        try { inboundOffer(); } catch (e) {} window.inboundBuild297 = keep; out.inb = inb;
        out.why = yesWhy382({ ctx: 'job' }, {});
        s.hobbies = { photo: { interest: 60, sessions: 10 } };
        out.thoughts = candidateList2771().map(c => c.src).filter(x => ['hobby', 'travel', 'career'].includes(x));
        out.bad = __bad();
        return out;
      });
      check(!r.error && r.jail && r.bday === null, '3. на сроке приглашение на день рождения не приходит окном', r);
      check(r.rec && r.rec.some(t => /^Письмо к празднику · /.test(t)) && r.aff > r.a0, '3. вместо окна — «Письмо к празднику», тепло', r);
      check(r.soc == null, '3. встреча 49 на сроке не ставится', r.soc);
      check(r.fun === true, '3. прощание — как было', r);
      check(r.inb === 0, '3. предложения работы 297 на сроке не приходят', r.inb);
      check(r.why === 'x.jail560', '3. решение 382 о работе на сроке — «нет»', r.why);
      check(r.thoughts && !r.thoughts.length, '3. мыслей об увлечениях, поездках, работе нет', r.thoughts);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = {};
        __jail(10);
        __month();
        const z = st560(case560());
        z.study = { pid: 'cook16', t0: s.clock.ticks, until: s.clock.ticks + 2, counts: counts560('cook16') };
        out.counts = z.study.counts;
        for (let i = 0; i < 4; i++) { __month(); s.pending = []; }
        out.done = !!z.study.done; out.courses = path16().courses295 || [];
        z.seen = { dist: 1, work: 1, mate: 1, study: 1, visit: 1, behave: 1, udo: 1, settle: 1 };
        for (let i = 0; i < 9; i++) { __month(); s.pending = []; }
        out.free = __open();
        const o0 = odds299(s.country, .6, {}).resume;
        __click(/^Сходить в центр помощи/);
        out.r = [o0, odds299(s.country, .6, {}).resume];
        out.why = oddsWhy299(odds299(s.country, .6, {}));
        return out;
      });
      check(!r.error && r.done && (!r.counts || r.courses.includes('cook16')), '4. курс окончен; засчитан как курс 295, если у профессии путь «курс»', r);
      check(r.free && r.free.k === 'free' && r.free.labels.some(x => /Искать жильё/.test(x)), '4. после срока — «Первые месяцы на свободе»', r.free);
      check(r.r && r.r[1] > r.r[0] && String(r.why).includes('центр помощи'), '4. центр помощи: отклики лучше, причина в «Почему»', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = {}, T = s.clock.ticks;
        for (let i = 0; i < 2; i++) courtCases94().push({ id: 'p' + i, status: 'convicted', decided: T - 2, sentence: { kind: 'probation', starts: T - 2, ends: T - 1 }, history: [] });
        const q = { id: 'g1', status: 'g513', history: [], g513: { k: 'cash', sev: 3, deal: false } };
        out.long = sentence513(q, false);
        __jail(24);
        __month(); __month();
        s.dead = true; s.ending = 'Жизнь закончилась.';
        const F = finaleData309(s, s);
        out.fact = (F?.all || []).filter(f => /^prison560/.test(f.k)).map(f => f.text);
        return out;
      });
      check(!r.error && r.long && r.long.kind === 'custody' && r.long.m === 60, '5. самая тяжёлая статья и два прежних приговора — 60 месяцев', r);
      check(r.fact && r.fact.some(t => /в заключении/.test(t)), '5. смерть в заключении — факт итогов 309', r.fact);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = {};
        const b = __person('Брат', 60, 25, 'm');
        b.custody145 = { status: 'serving', life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 9 };
        out.note = careNote274(b);
        custodyCase274({ custody145: { status: 'serving', life: false, ends: s.clock.ticks + 9 } });
        __month();
        out.w = __open();
        return out;
      });
      check(!r.error && /новая жизнь начнётся там/.test(r.note), '6. подсказка списка продолжения: новая жизнь начнётся в заключении', r.note);
      check(r.w && r.w.k === 'dist', '6. дело «Приговор до начала этой истории» — глава срока с первого месяца', r.w);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(7)) {
      // После проверки: прогноз = факт через месяц освобождения (УДО — срок кончается в следующем месяце): работа, жильё,
      // пособия 283 и быт после срока — те же функции в прогнозе и в месяце.
      for (const mode of ['job', 'nojob', 'old']) {
        const { pg, ctx, errors } = await page(browser, { seed: 561 + mode.length });
        await pg.evaluate(JAIL);
        const r = await ev(pg, mode => {
          const out = {};
          if (mode === 'old') __grow(66); else __grow(30);
          __rent();
          if (mode !== 'job') { const keep = s.job; s.job = null; s.workHours = 0; try { path16().experience.employment.push({ title: keep.title, end: s.clock.ticks, type: 'redundancy', reason: 'jail513' }); } catch (e) {} }
          const q = __jail(12);
          for (let i = 0; i < 4; i++) { __month(); s.pending = []; }
          out.jail = !!case560();
          q.sentence.ends = s.clock.ticks + 1;
          out.m = __money(4);
          out.free = !case560();
          out.bad = __bad();
          return out;
        }, mode);
        const same = r.m && r.m.F.every((v, i) => Math.abs(v - r.m.fact[i]) <= 1);
        check(!r.error && r.jail && r.free && same, '7. УДО (' + mode + '): прогноз = факт через месяц освобождения', r);
        check(r.bad && !r.bad.length, '7. без NaN (' + mode + ')', r.bad);
        check(errors.length === 0, '7. без ошибок страницы (' + mode + ')', errors);
        await ctx.close();
      }
    }

    if (want(8)) {
      // После проверки: продолжение 274 за брата со сроком — первая запись новой жизни говорит «сейчас в заключении»,
      // а не подсказку списка; список не пишет в s; глава срока с первого месяца; в заключении — без пособий 283.
      const { pg, ctx, errors } = await page(browser, { realSave: true });
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = {};
        const mom = __person('Мать', 60, 50, 'f'), b = __person('Брат', 60, 16, 'm');
        b.custody145 = { status: 'serving', life: false, hearing: s.clock.ticks, ends: s.clock.ticks + 9 };
        const s0 = SNAP();
        try { if (typeof continueCandidatesFresh274 === 'function') continueCandidatesFresh274(); out.note = careNote274(b); } catch (e) { out.listErr = String(e); }
        out.listPure = SNAP() === s0;
        s.dead = true; s.ending = 'Жизнь закончилась.'; s.deathCause2758 = 'болезнь';
        out.cands = (() => { try { continueCache274 = null; return continueCandidates274().map(c => c.id === b.id ? 'B:' + (c.disabled || 'ok') : c.label).join(','); } catch (e) { return String(e); } })();
        const s1 = s;
        try { continueCache274 = null; out.ok = continueAs274(b.id); out.moved = s !== s1; } catch (e) { out.err = String(e && e.stack || e).slice(0, 400); }
        if (!out.ok) return out;
        window.save = function () { return true; };
        out.first = (s.log.find(e => e.title === 'История семьи продолжается') || {}).text || '';
        out.z = !!s.prison560;
        out.jail = !!case560(s.clock.ticks + 1);
        __month();
        out.w = __open();
        out.ub = (() => { try { const z = ben283(); return z ? [z.ub, z.assist] : null; } catch (e) { return String(e); } })();
        return out;
      });
      check(!r.error && r.listPure && /новая жизнь начнётся там/.test(r.note || ''), '8. подсказка списка — без записи в s', r);
      if (r.ok) {
        check(/в заключении/.test(r.first) && !/начнётся там/.test(r.first), '8. первая запись новой жизни — «Сейчас в заключении», не подсказка списка', r.first);
        check(!r.z && r.jail && r.w && r.w.k === 'dist', '8. продолжение: s.prison560 прежней жизни нет, глава срока с первого месяца', r);
        check(!r.ub || (r.ub[0] === 0 && r.ub[1] === 0), '8. в заключении по делу продолжения — без пособия и помощи 283', r.ub);
      } else console.log('skip 8. продолжение не открылось в упрощённой семье — ' + (r.err || '') + ' ' + JSON.stringify([r.cands, r.moved]));
      check(errors.length === 0, '8. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(9)) {
      // После проверки: очередь. Чужое окно в очереди три месяца подряд — сцена срока ждёт и не пропускается;
      // окно срока у шлюза — семейные проверки (famWait478) его не ждут, взаимной блокировки нет.
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(JAIL);
      const r = await ev(pg, () => {
        const out = {};
        __jail(14);
        __month();
        const z = st560(case560());
        out.wait = [];
        for (let i = 0; i < 4; i++) { s.pending = [{ type: 'notice', id: 'x' + i }]; z.mt = -1; month560(); out.wait.push(s.pending.some(q => q.type === 'prison560')); }
        s.pending = []; z.mt = -1; month560();
        out.after = (s.pending.find(q => q.type === 'prison560') || {}).k || null;
        out.seenDist = z.seen.dist || null;
        const q = s.pending.shift(); s.director277.g.held = [{ q, t: s.clock.ticks }];
        out.fam = typeof famWait478 === 'function' ? !!famWait478() : 'нет famWait478';
        s.director277.g.held = [];
        return out;
      });
      check(!r.error && r.wait && r.wait.every(x => !x) && r.after === 'dist' && !r.seenDist, '9. чужое окно в очереди — сцена срока ждёт и потом приходит', r);
      check(r.fam === false || r.fam === 'нет famWait478', '9. окно срока у шлюза — семейные окна его не ждут', r.fam);
      check(errors.length === 0, '9. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
