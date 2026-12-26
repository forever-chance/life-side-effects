// Проверки сборки 551 «Служба II» (army551-data.js, army551.js, army551-win.js).
//   node tools/verify551_army.js            — с индексом цен 294
//   INF=off node tools/verify551_army.js    — без индекса
//   BASE=1 — index.html без файлов 551: проверки нового поведения падают. ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, director, text_audit, order_check.
//  1. Без window.__army551On — s побайтово как без файлов 551 (и на службе).
//  2. Глава службы: сцены по порядку, сослуживцы и круг, увольнительная, звание (шанс = исход), «После службы», контракт.
//  3. На службе: приглашение на день рождения — не окном, а «Поздравили издалека»; встречи 49 — нет; прощание — как было.
//  4. (учёт 451 зовётся прямо — окна событий 451 в тест не нужны) Увлечения на службе не гаснут, «Увлечение угасло» не приходит; после — «За службу отвыкли» / «Снова потянуло».
//  5. Страна без призыва — ничего; продолжение 274 снимает s.army551.
//  6. (проверка) На службе: 382 не откликается и не выходит на работу, перерыва 299 нет (после — от конца службы), 297 не приходит,
//     день рождения своего ребёнка без ответа — без обиды, просьба о помощи в быту — без пункта, «Вечер с увлечением» — нет,
//     окно «Сослуживцы» не пишет в s.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="army551(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 551, gender = 'm', on = true, base = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__army551On = 1; window.__int521On = 1; window.__prof488On = 1; window.__news333Def = 'rand'; }, on);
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


// Служба: s.news333.dr.serve — как поставит draftMonth333 в месяц начала.
const SVC = `window.__svc = (m = 12, cc = s.country) => { const st = s.news333; st.young = 1; st.quiet = 0; st.dr = { serve: { k: 1, t0: s.clock.ticks + 1, m, cc, pay: .2, part: 0 }, n: 1 }; };
 window.__army = () => { s.pending = []; if (s.army551) s.army551.mt = -1; month551(); return s.pending.find(q => q.type === 'army551') || null; };
 window.__open = () => { const q = __army(); if (!q) return null; resolvePending(); return { k: q.k, title: document.querySelector('#modal h2')?.textContent || '', labels: __labels() }; };`;

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), p543 = order.indexOf('people543.js'), d = order.indexOf('army551-data.js'), j = order.indexOf('army551.js'), w = order.indexOf('army551-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > p543 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. army551-data.js и army551.js — после people543.js, перед fixes27590*.js', order.slice(p543, f90 + 1));
    check(BASE || w > 0 && w < g, '0. army551-win.js — до gate277b.js');
    const off = JSON.parse(D('offline-assets.json'));
    check(BASE || ['army551.js', 'army551-data.js', 'army551-win.js'].every(x => off.includes(x)) && !/\n$/.test(D('offline-assets.json')), '0. offline-assets.json: три файла, одна строка');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 422), '0. кэш life-offline-317.422 или новее');
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 551 && /\['551','Служба II'/.test(D('ui453-data.js')), '0. build414 — сборка 551 и новее, строка в whatsNew453', b414 && b414[0]);
    check(BASE || /pendingClass277\.army551='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 422), '0. director277-data.js: окно army551, ?v=317.422 или новее');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'army551-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'army551-data\.js'/.test(TA), '0. army551-data.js — в LIVE_DATA и MARKUP_FILES');
    check(BASE || +((/army551:\s*(\d+)/.exec(D('tools/order_check.js')) || [])[1] || 0) >= 551, '0. order_check: LATE.army551');
    const src = BASE ? '' : ['army551.js', 'army551-data.js', 'army551-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\(\)/.test(src.replace(/Math\.random=function\(\)/g, '')) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random игры, верхних let/var и lookbehind');
    check(BASE || /Служба II с 551/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-551.txt')), '0. CLAUDE.md, CHANGES-551.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 551' : 'код: файлы 551') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const A = await page(browser, { on: false }), B = await page(browser, { on: false, base: true });
      const run = svc => {
        eval(svc);
        const f = __person('Друг', 60, 19, 'm'); s.hobbies = { photo: { interest: 40, sessions: 8 } };
        __svc(10);
        for (let i = 0; i < 13; i++) __month();
        try { render(); forecast27514(6); } catch (e) {}
        return SNAP();
      };
      const a = await ev(A.pg, run, SVC), b = await ev(B.pg, run, SVC);
      const dif = typeof a === 'string' && typeof b === 'string' ? await ev(A.pg, ([x, y]) => __diff(x, y), [a, b]) : [a, b];
      check(typeof a === 'string' && a === b, '1. без window.__army551On — s побайтово как без файлов 551', dif);
      check(A.errors.length === 0 && B.errors.length === 0, '1. без ошибок страницы', [...A.errors, ...B.errors]);
      await A.ctx.close(); await B.ctx.close();
    }

    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(SVC);
      const r = await ev(pg, () => {
        const out = { seen: [], recs: [] };
        const mom = __person('Мать', 70, 45, 'f'), dad = __person('Отец', 70, 47, 'm');
        __svc(12);
        const L0 = s.log.length;
        for (let i = 0; i < 16; i++) {
          __month();
          if (i === 0) out.svcOn = !!svc551();
          const w = __open();
          if (!w) continue;
          out.seen.push(w.k);
          if (w.k === 'oath') { out.oath = w.labels; __click(/^Выкладываться/); }
          else if (w.k === 'unit') { const z = s.army551, p = unitP551(z), ch = chance436('551|unit|' + z.sv, p); out.unit = { want: ch.ok ? 'tech' : 'line', hint: __labels().join('|') }; __click(/^Попроситься к технике/); out.unit.got = s.army551.dist; }
          else if (w.k === 'mates') { __click(/^Держаться вместе/); const M = mates551(s.army551); out.mates = M.map(p => ({ n: p.name, g: p.gender, role: p.role, c: (p.circles19 || []).map(c => c.key), b: p.bond })); }
          else if (w.k === 'duty') { out.duty = w.labels; __click(/^Отработать честно/); }
          else if (w.k === 'leave') { out.leave = w.labels; out.aff0 = mom.inner.affection; __click(/^К родителям/); out.aff1 = mom.inner.affection; }
          else if (w.k === 'rank') { const z = s.army551; z.eff = 3; const ch = chance436('551|rank|' + z.sv, rankP551(z)); out.rank = { want: ch.ok ? 1 : 0 }; __click(/^Согласиться/); out.rank.got = s.army551.rank; }
          else if (w.k === 'dembel') { out.dembel = w.labels; out.dem = document.querySelector('#modal')?.textContent || ''; __click(/^Остаться по контракту/); out.offer = (path16().jobApplications || []).filter(a => a.army551).map(a => a.status + ':' + a.vacancy.profession); }
          while ($('#modal').open) closeModal();
        }
        out.recs = s.log.slice(0, s.log.length - L0).map(e => e.title);
        out.mem = mom.memories.slice(-4);
        out.bad = __bad(); out.mark = __mark();
        return out;
      });
      check(!r.error && r.svcOn, '2. служба идёт (svc551)', r);
      check(r.seen && r.seen.join(',') === 'oath,unit,mates,duty,leave,rank,dembel', '2. сцены по порядку: учебка, распределение, сослуживцы, наряд, увольнительная, звание, после службы', r.seen);
      check(r.oath && r.oath.some(x => /Выкладываться/.test(x)) && r.oath.length >= 3, '2. «Учебка и присяга» — три варианта', r.oath);
      check(r.unit && r.unit.got === r.unit.want, '2. распределение: «возьмут — N%» = исход', r.unit);
      check(r.mates && r.mates.length === 2 && r.mates.every(m => m.g === 'm' && m.role === 'Знакомый' && m.c.some(k => /^army551:/.test(k))), '2. сослуживцы — люди мира того же пола, в круге «Сослуживцы»', r.mates);
      check(r.leave && r.aff1 > r.aff0, '2. увольнительная к родителям: тепло мамы растёт', [r.aff0, r.aff1, r.leave]);
      check(r.rank && r.rank.got === r.rank.want, '2. звание: «дадут — N%» = исход', r.rank);
      check(r.dembel && r.dembel.some(x => /Остаться по контракту/.test(x)) && r.dembel.some(x => /^Домой/.test(x)) && /Служили/.test(r.dem), '2. «После срочной службы»: контракт, домой, итоги службы', r.dembel);
      check(r.offer && r.offer.includes('offered:soldier'), '2. контракт — предложение soldier 488 в «Ожидают ответа»', r.offer);
      check(r.recs && ['Учебка и присяга', 'Распределение', 'Сослуживцы', 'Наряд', 'Увольнительная', 'Первое звание', 'После срочной службы'].every(t => r.recs.includes(t)), '2. записи главы в «Истории»', r.recs);
      check(r.mem && r.mem.some(m => /присягу|увольнительную|ждали со службы/.test(m)), '2. память у мамы', r.mem);
      check(r.bad && !r.bad.length && !r.mark.length, '2. без NaN и разметки в записях', [r.bad, r.mark]);
      check(errors.length === 0, '2. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(SVC);
      const r = await ev(pg, () => {
        const out = {};
        const f = __person('Друг', 70, 19, 'm'); f.inner.affection = 60;
        __svc(12); __month(); __month();
        out.svc = !!svc551();
        events54().lastOffer = -100; events54().invitations = [];
        out.bday = offerOccasion54(f, 'birthday');
        out.rec = s.log.slice(0, 3).map(e => e.title);
        out.aff = f.inner.affection;
        events54().lastOffer = -100; events54().invitations = []; events54().hosts = {};
        const g = __person('Друг', 70, 19, 'f');
        out.auto = offerOccasion54();
        out.rec2 = s.log.slice(0, 3).map(e => e.title);
        social49().lastOffer = -100;
        out.soc = socialInvite49(f);
        events54().lastOffer = -100;
        out.fun = !!offerOccasion54(f, 'funeral');
        out.pend = (s.pending || []).map(q => q.type);
        return out;
      });
      check(!r.error && r.svc && r.bday === null, '3. на службе приглашение на день рождения не приходит окном', r);
      check(r.rec && r.rec.some(t => /^Поздравили издалека · /.test(t)) && r.aff > 60, '3. вместо окна — «Поздравили издалека», тепло', r);
      check(r.auto === null && r.rec2 && r.rec2.filter(t => /^Поздравили издалека · /.test(t)).length >= 1, '3. повод, который выбрала бы сама функция, — тоже издалека', r);
      check(r.soc == null, '3. встреча 49 на службе не ставится', r.soc);
      check(r.fun === true, '3. прощание с самыми близкими — как было', r);
      check(errors.length === 0, '3. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(SVC);
      const r = await ev(pg, () => {
        const out = {};
        s.hobbies = { photo: { interest: 52, sessions: 12 } };
        __month(); __month();
        s.int521.pk.photo = 70;
        s.ev451 = { v: 1, t0: s.clock.ticks, def: [], hs: { photo: { n: 12, t: s.clock.ticks - 30 } }, loan: -100 };
        s.hobbies.photo.interest = 31;
        const L0 = s.log.length;
        __svc(12);
        for (let i = 0; i < 12; i++) { __month(); hobbyTrack451(); __army(); s.pending = []; }
        out.during = s.hobbies.photo.interest;
        out.svc = !!svc551();
        for (let i = 0; i < 4; i++) { __month(); hobbyTrack451(); __army(); s.pending = []; }
        out.after = s.hobbies.photo.interest;
        out.recs = s.log.slice(0, s.log.length - L0).map(e => e.title + ': ' + String(e.text || '').slice(0, 60));
        return out;
      });
      check(!r.error && r.during === 31, '4. на службе интерес к увлечению не гаснет', r);
      check(r.recs && !r.recs.some(t => /^Увлечение угасло/.test(t)), '4. «Увлечение угасло» из-за службы не приходит', r.recs);
      check(r.recs && r.recs.some(t => /^За службу отвыкли · Фотография/.test(t)) && r.after < 31, '4. после службы — «За службу отвыкли» с объяснением', r);
      check(errors.length === 0, '4. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de' });
      await pg.evaluate(SVC);
      const r = await ev(pg, () => {
        for (let i = 0; i < 4; i++) { __month(); }
        const none = !s.army551 && !s.pending.some(q => q.type === 'army551');
        __svc(6); __month();
        const F = { army551: s.army551 }; try { transformLife274(F, s); } catch (e) {}
        return { none, kept: 'army551' in F };
      });
      check(!r.error && r.none, '5. без службы (страна без призыва) — ничего', r);
      check(r.kept === false, '5. продолжение 274 снимает s.army551', r);
      check(errors.length === 0, '5. без ошибок страницы', errors);
      await ctx.close();
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, {});
      await pg.evaluate(SVC);
      const r = await ev(pg, () => {
        const out = {};
        __svc(12); __month(); __month();
        out.svc = !!svc551();
        // 382: собеседование на службе — «да» нельзя
        try { out.why382 = yesWhy382({ ctx: 'job', key: 'interview' }, { q: { vacancy: {} } }); } catch (e) { out.why382 = 'ERR ' + e.message; }
        // 299: на службе перерыва нет
        try { out.gapOn = gapMonths299(); } catch (e) { out.gapOn = 'ERR ' + e.message; }
        // 297: не приходит
        const x = path16(); x.lastInbound = -999; const n0 = (x.jobApplications || []).length;
        const rnd = Math.random; Math.random = () => 0; try { inboundOffer(); } catch (e) {} Math.random = rnd;
        out.inbound = (x.jobApplications || []).length - n0;
        // 361: ребёнок, день рождения без ответа на службе
        const P = __person('Знакомый', 70, 24, 'f'); const k = __kid(6, 'f', P); const st0 = k.inner.strain;
        try { out.hurt = kidHurt361({ p: k, k: 6, key: 'k|' + k.id + '|' + s.year }, 'miss'); } catch (e) { out.hurt = 'ERR ' + e.message; }
        out.strain = [st0, k.inner.strain];
        // 58: просьба о помощи в быту
        const mom = __person('Мать', 70, 84, 'f'); if (mom.bio27) mom.bio27.health = 20;
        const L0 = s.log.length;
        try { updateAging58(mom); mom.aging58.lastRequest = -999; elderCareMonth58(mom); } catch (e) { out.elderErr = e.message; }
        out.elderNeed = mom.aging58?.need;
        out.elderReq = generations58().requests.filter(q => q.person === mom.id).length;
        out.elderItems = decisionItems24().filter(i => i.ref?.kind === 'elder58').length;
        out.elderRec = s.log.slice(0, s.log.length - L0).map(e => e.title + ': ' + e.text);
        // 273.9: вечер с увлечением
        try { out.hobby = quiet2739('hobby', 'Увлечение на свободный вечер', ''); } catch (e) { out.hobby = 'ERR ' + e.message; }
        // окно «Сослуживцы» не пишет в s
        const z = s.army551; z.seen.oath = 'skip'; z.seen.unit = 'skip'; z.last = -99; z.t0 = s.clock.ticks - 4; s.pending = []; z.mt = -1;
        const q = __army(); out.q = q && q.k;
        const A = SNAP(); if (q) { resolvePending(); } const B = SNAP(); out.dif = __diff(A, B).filter(d => !/\.pending|ui05|choice|notices59|eventAudit/.test(d));
        while ($('#modal').open) closeModal();
        // после службы перерыв — от конца службы
        s.pending = []; s.army551.seen = { oath: 1, unit: 1, mates: 1, duty: 1, leave: 1, rank: 1 }; s.army551.t0 = s.news333.dr.serve.t0;
        for (let i = 0; i < 13; i++) __month();
        out.done = s.news333.dr?.done; out.gapAfter = gapMonths299(); out.svcAfter = !!svc551();
        return out;
      });
      check(!r.error && r.svc && r.why382 === 'x.svc551', '6. 382 на службе не откликается и не выходит на работу', r);
      check(r.gapOn === 0, '6. на службе перерыва в работе нет (299)', r.gapOn);
      check(r.inbound === 0, '6. предложения работы 297 на службе не приходят', r.inbound);
      check(r.hurt === false && r.strain && r.strain[0] === r.strain[1], '6. день рождения своего ребёнка без ответа на службе — без обиды', r);
      check(r.elderReq === 0 && r.elderItems === 0 && (r.elderNeed > 0 ? r.elderRec.some(t => /на службе/.test(t)) : true), '6. просьба о помощи в быту на службе — запись без пункта', r);
      check(r.hobby === null, '6. «Вечер с увлечением» на службе не пишется', r.hobby);
      check(r.q === 'mates' && r.dif && !r.dif.length, '6. окно «Сослуживцы» не пишет в s', r);
      check(r.done && r.done.how === 'served' && !r.svcAfter && Number.isFinite(r.gapAfter) && r.gapAfter < 6, '6. после службы перерыв — от конца службы', r);
      check(errors.length === 0, '6. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\nok ${pass}, FAIL ${fail}`);
  process.exit(fail ? 1 : 0);
})();
